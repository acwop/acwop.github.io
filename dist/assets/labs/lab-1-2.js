/* Lab 1.2: AI or Not AI? Twelve everyday things, three bins. Simplified on purpose:
   real products vary by brand and version, so honest "it depends" answers are accepted. */
AWO.registerLab('1.2', function (ui, api) {
  'use strict';

  var BINS = { ml: 'Uses machine learning', no: 'Does not', mix: 'It’s complicated' };
  var ORDER = ['ml', 'no', 'mix'];

  // best: the answer I would give. ok: every answer I think is defensible.
  var ITEMS = [
    { n: 'A heating thermostat on a fixed schedule (heat on at 6:30, off at 8:00)', best: 'no', ok: ['no'],
      why: 'A clock and two numbers someone typed in. No examples, no learning. (A "learning thermostat" that adapts to your habits is a different product.)' },
    { n: 'Face unlock on a phone', best: 'ml', ok: ['ml'],
      why: 'Turning a face into a set of numbers and comparing it with yours is done with neural networks. At least one major phone maker says so in its own documentation.' },
    { n: 'A pocket calculator', best: 'no', ok: ['no'],
      why: 'Arithmetic has exactly one right answer and a known recipe. Nothing to learn from examples.' },
    { n: 'Phone autocorrect and next-word suggestions', best: 'ml', ok: ['ml', 'mix'],
      why: 'Modern keyboards usually predict from a model trained on lots of text, so "uses ML" is the best answer. Older or simpler autocorrect just compares your typo with a dictionary, so "complicated" is fair too.' },
    { n: 'A spellchecker that only compares words with a fixed dictionary', best: 'no', ok: ['no'],
      why: 'It looks each word up in a list. If the word is not on the list, it gets underlined. Rules plus a lookup table.' },
    { n: 'A video or music recommendation feed', best: 'ml', ok: ['ml'],
      why: 'Ranking millions of items for each person from what people watched, skipped, and liked is a job for learned models. The exact recipe is the company’s secret.' },
    { n: 'A chess engine', best: 'mix', ok: ['mix', 'ml', 'no'],
      why: 'Classic engines such as Deep Blue searched moves with hand-tuned scoring. Many modern engines add a learned neural network to judge positions, and some learn purely by playing themselves. It depends on which engine, so every answer has a defense.' },
    { n: 'A robot vacuum', best: 'mix', ok: ['mix'],
      why: 'Basic models run sensor-driven routines: bump, turn, repeat. Some newer models use a camera and a learned model to recognize things like cables and socks. Which one you own decides the answer.' },
    { n: 'A translation app', best: 'ml', ok: ['ml'],
      why: 'Translation moved from an older phrase-based approach to neural networks trained on huge amounts of translated text. It is one of the clearest everyday cases.' },
    { n: 'The enemy that chases you in a video game', best: 'no', ok: ['no', 'mix'],
      why: 'Almost always scripted: "if the player is close, chase; if hurt, flee." That is hand-written rules. A few games do use learned behavior, so "complicated" is defensible.' },
    { n: 'An email spam filter at a big email provider', best: 'ml', ok: ['ml', 'mix'],
      why: 'Learned models do most of the heavy lifting, usually alongside hand-written rules and blocklists. "Mostly ML, plus rules" is why "complicated" also counts.' },
    { n: 'A maps app estimating your arrival time', best: 'mix', ok: ['mix'],
      why: 'Finding a route is a classic search algorithm. Predicting how slow traffic will be often uses learned models. One app, two kinds of tools. (Design varies by app; as of November 2026 this is the typical split.)' }
  ];

  function el(tag, props, kids) {
    var e = document.createElement(tag), k;
    props = props || {};
    for (k in props) { if (k === 'text') e.textContent = props[k]; else if (k === 'cls') e.className = props[k]; else e.setAttribute(k, props[k]); }
    (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }

  var answers = new Array(ITEMS.length);
  var checked = false;
  var rows = [];

  ui.appendChild(el('p', { cls: 'lab-label', text: 'Sort each one. These are simplified: real products differ by brand and version.' }));

  ITEMS.forEach(function (it, i) {
    var legend = el('legend', { text: (i + 1) + '. ' + it.n });
    var fs = el('fieldset', { cls: 'l12-item' }, [legend]);
    var opts = el('div', { cls: 'l12-opts' });
    ORDER.forEach(function (key) {
      var id = 'l12-' + i + '-' + key;
      var inp = el('input', { type: 'radio', name: 'l12-' + i, id: id, value: key });
      inp.addEventListener('change', function () {
        if (checked) return;
        answers[i] = key;
        update();
      });
      opts.appendChild(el('label', { 'for': id, cls: 'l12-opt' }, [inp, el('span', { text: BINS[key] })]));
    });
    fs.appendChild(opts);
    var fb = el('p', { cls: 'l12-fb', hidden: 'hidden' });
    fs.appendChild(fb);
    ui.appendChild(fs);
    rows.push({ fs: fs, fb: fb });
  });

  var count = el('p', { cls: 'lab-label', text: '0 of ' + ITEMS.length + ' sorted' });
  var checkBtn = el('button', { type: 'button', cls: 'btn', text: 'Check my sorting', disabled: 'disabled' });
  var resetBtn = el('button', { type: 'button', cls: 'btn', text: 'Start over' });
  ui.appendChild(count);
  ui.appendChild(el('div', { cls: 'lab-row' }, [checkBtn, resetBtn]));

  function sortedCount() { return answers.filter(function (a) { return !!a; }).length; }

  function update() {
    var n = sortedCount();
    count.textContent = n + ' of ' + ITEMS.length + ' sorted';
    checkBtn.disabled = n < ITEMS.length;
    api.result(n === ITEMS.length ? 'All ' + ITEMS.length + ' sorted. Press "Check my sorting".' : n + ' of ' + ITEMS.length + ' sorted.');
  }

  checkBtn.addEventListener('click', function () {
    if (sortedCount() < ITEMS.length) { api.result('Sort all ' + ITEMS.length + ' first.'); return; }
    checked = true;
    var score = 0;
    ITEMS.forEach(function (it, i) {
      var good = it.ok.indexOf(answers[i]) !== -1;
      if (good) score++;
      var r = rows[i];
      r.fb.hidden = false;
      var head = good
        ? (answers[i] === it.best ? 'Right. ' : 'Defensible. My own answer: "' + BINS[it.best] + '". ')
        : 'Not quite. You said "' + BINS[answers[i]] + '"; my answer: "' + BINS[it.best] + '". ';
      r.fb.textContent = head + it.why;
      r.fb.className = 'l12-fb ' + (good ? 'l12-good' : 'l12-bad');
    });
    api.result('Score: ' + score + ' of ' + ITEMS.length + ' with a defensible answer. Read the explanations: the "complicated" ones are the point.');
    api.complete({ score: score });
  });

  resetBtn.addEventListener('click', function () {
    checked = false;
    answers = new Array(ITEMS.length);
    ui.querySelectorAll('input[type=radio]').forEach(function (r) { r.checked = false; });
    rows.forEach(function (r) { r.fb.hidden = true; r.fb.textContent = ''; });
    count.textContent = '0 of ' + ITEMS.length + ' sorted';
    checkBtn.disabled = true;
    api.result('Cleared. Sort them again.');
  });
});
