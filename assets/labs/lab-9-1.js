/* Lab 9.1 Detector Roulette: guess five short passages, then compare with a SCRIPTED toy detector.
   The passages are invented for this lesson. The detector's scores are canned, not computed. */
AWO.registerLab('9.1', function (ui, api) {
  'use strict';

  var CHOICES = [['human', 'Written by a person'], ['ai', 'Written by an AI'], ['mixed', 'A mix of both']];
  var NAME = { human: 'Written by a person', ai: 'Written by an AI', mixed: 'A mix of both' };

  // Fictional class: Ms. Park’s grade 10 English, prompt "Should our school start later?"
  var P = [
    { text: 'School should start later. First, students need more sleep. Sleep is important for health and learning. Second, students will be less tired in class. Tired students cannot pay attention. Third, students will arrive safely. It is dark in the morning. In conclusion, school should start later because it is better for students.',
      truth: 'human', score: 84,
      how: 'A student who is still learning English wrote this by following a classroom template: short sentences, common words, and a fixed order. That is exactly the kind of plain, predictable writing a detector reads as “machine-like.” This is a false positive: a real person, wrongly flagged.' },
    { text: 'Beginning the school day later presents a compelling opportunity to support adolescent well-being. Proponents argue that additional sleep can improve attention, mood, and academic engagement. Furthermore, a delayed schedule may reduce tardiness while fostering a healthier overall school climate. Although logistical considerations such as transportation deserve careful attention, the potential benefits merit serious consideration.',
      truth: 'ai', score: 93,
      how: 'Smooth, balanced, full of stock phrases (“furthermore,” “merit serious consideration”), with no personal detail. Typical of unedited chatbot output, and the toy detector catches it. A correct call, though a high score is still a probability, not proof.' },
    { text: 'My alarm goes off at 5:40, a time I did not know existed until ninth grade. By second period I have read the same sentence in my history book four times. I am not saying a later bell fixes everything. I am saying my brain would show up at the same time as my body.',
      truth: 'human', score: 11,
      how: 'Specific details, an uneven rhythm, and a joke with a point. The toy detector scores it as human, which is correct. Notice that a confident human voice is not a guarantee either: this is just one passage.' },
    { text: 'I think our start time is too early, and my bus driver agrees. Moreover, a delayed schedule can foster improved alertness, enhanced engagement, and a more positive school climate for all stakeholders. Plus, my little brother cries every morning, which is not a statistic, but it is real.',
      truth: 'mixed', score: 47,
      how: 'The first and last sentences were written by a person, and the middle one came from a chatbot. The toy detector lands in the unclear zone, which is honest: detectors are much worse at mixed text, and a single score cannot say which sentences are whose.' },
    { text: 'ok so honestly? early start = zombie mode. everybody is yawning by first bell, even the teachers. push it back an hour and maybe we would actually learn stuff instead of just surviving until lunch lol',
      truth: 'ai', score: 22,
      how: 'A chatbot wrote this in a casual voice, and the toy detector scored it as probably human. This is a miss. Detectors lean on how predictable text is, and short, casual text gives them little to measure.' }
  ];

  var guess = [null, null, null, null, null];
  var ran = false;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    if (attrs) for (k in attrs) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function band(s) { return s >= 70 ? 'Likely AI' : (s < 30 ? 'Likely human' : 'Unclear'); }

  ui.appendChild(el('p', null, [
    el('b', { text: 'TOY, WITH SCRIPTED SCORES. ' }),
    'These five passages were invented for this lesson. They answer a made-up prompt: “Should our school start later?” Decide for each one who wrote it. After you guess all five, a toy detector gives its scores. Those scores are canned, not computed from the text, and the errors in them are deliberate. Five hand-picked passages are not a test of any real product.'
  ]));

  var fsets = [];
  P.forEach(function (p, i) {
    var fs = el('fieldset', { class: 'd91-fs' }, [el('legend', { class: 'lab-label', text: 'Passage ' + (i + 1) + ' of 5' })]);
    fs.appendChild(el('blockquote', { class: 'd91-quote', text: p.text }));
    CHOICES.forEach(function (c) {
      var id = 'd91-' + i + '-' + c[0];
      var r = el('input', { type: 'radio', name: 'd91-p' + i, id: id, value: c[0] });
      r.addEventListener('change', function () { if (r.checked) { guess[i] = c[0]; updateState(); } });
      fs.appendChild(el('label', { for: id, class: 'd91-opt' }, [r, ' ' + c[1]]));
    });
    fsets.push(fs);
    ui.appendChild(fs);
  });

  var row = el('div', { class: 'lab-row' });
  var bRun = el('button', { type: 'button', class: 'btn', text: 'Run the toy detector' });
  bRun.setAttribute('disabled', 'disabled');
  var bAgain = el('button', { type: 'button', class: 'btn', text: 'Start over' });
  row.appendChild(bRun); row.appendChild(bAgain);
  ui.appendChild(row);
  var out = el('div', { class: 'd91-out' });
  ui.appendChild(out);

  function count() { return guess.filter(function (g) { return g; }).length; }
  function updateState() {
    var n = count();
    if (n === 5) bRun.removeAttribute('disabled'); else bRun.setAttribute('disabled', 'disabled');
    api.result(ran ? 'Detector results shown below.' : (n + ' of 5 guessed.' + (n === 5 ? ' Press Run the toy detector.' : '')));
  }

  function run() {
    if (count() < 5) return;
    ran = true;
    out.textContent = '';
    var mine = 0, det = 0, unclear = 0;
    var t = el('table');
    t.appendChild(el('caption', { class: 'lab-cap', text: 'Your guesses, the truth, and the toy detector' }));
    var head = el('tr'); ['Passage', 'Truth', 'Your guess', 'Toy detector (chance it is AI)', 'Detector verdict'].forEach(function (h) { head.appendChild(el('th', { scope: 'col', text: h })); });
    t.appendChild(el('thead', null, [head]));
    var tb = el('tbody');
    P.forEach(function (p, i) {
      var g = guess[i], okMine = (g === p.truth); if (okMine) mine++;
      var b = band(p.score), verdict;
      if (b === 'Unclear') { verdict = (p.truth === 'mixed') ? 'Unclear (fair, for mixed text)' : 'Unclear'; unclear++; }
      else if (b === 'Likely AI') { if (p.truth === 'ai' || p.truth === 'mixed') { verdict = 'Right'; det++; } else verdict = 'Wrong: false positive'; }
      else { if (p.truth === 'human') { verdict = 'Right'; det++; } else verdict = 'Wrong: missed AI text'; }
      var tr = el('tr');
      tr.appendChild(el('th', { scope: 'row', text: String(i + 1) }));
      tr.appendChild(el('td', { text: NAME[p.truth] }));
      tr.appendChild(el('td', { text: NAME[g] + (okMine ? ' (match)' : ' (differs)') }));
      tr.appendChild(el('td', { text: p.score + '% · ' + b }));
      tr.appendChild(el('td', { text: verdict }));
      tb.appendChild(tr);
    });
    t.appendChild(tb); out.appendChild(t);
    out.appendChild(el('p', null, [el('b', { text: 'You matched the truth on ' + mine + ' of 5. The toy detector was right on ' + det + ', unclear on ' + unclear + ', and wrong on ' + (5 - det - unclear) + '. ' }), 'Do not read that as a real detector’s accuracy. These passages and errors were chosen to show what errors look like. The lesson is the shape of the mistakes, not the percentage.']));
    out.appendChild(el('p', { class: 'lab-label', text: 'What happened in each passage' }));
    var ol = el('ol');
    P.forEach(function (p) { ol.appendChild(el('li', null, [p.how])); });
    out.appendChild(ol);
    out.appendChild(el('p', null, ['Two things to take away. A detector gives a probability, never a verdict. And a person can be flagged for writing plainly, which is why a score alone should never decide anything.']));
    bRun.setAttribute('disabled', 'disabled');
    api.result('Compared. You matched ' + mine + ' of 5; the toy detector was wrong on ' + (5 - det - unclear) + ' (one false positive, one miss), unclear on ' + unclear + '.');
    api.complete({ mine: mine, detectorRight: det });
  }

  bRun.addEventListener('click', run);
  bAgain.addEventListener('click', function () {
    guess = [null, null, null, null, null]; ran = false; out.textContent = '';
    ui.querySelectorAll('input[type=radio]').forEach(function (r) { r.checked = false; });
    updateState(); api.result('Cleared. Guess all five again.');
  });

  updateState();
});
