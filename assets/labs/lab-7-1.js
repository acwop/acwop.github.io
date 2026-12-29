/* Lab 7.1 Spot the Hallucination: six hand-written answers in the style of an AI reply, each with 0 to 2 planted errors.
   Every sentence is a toggle button. All answers were written for this drill (none is real model output).
   The facts are real or deliberately altered; the one study and one journal in Answer 4 are INVENTED for the drill. */
AWO.registerLab('7.1', function (ui, api) {
  'use strict';

  /* s = [sentence, null | { kind, fix, check }]; ok = why a correct sentence is correct (shown on a false alarm). */
  var ANSWERS = [
    { q: 'Quick summary of the first Moon landing?',
      s: [
        ['Apollo 11 landed on the Moon on July 20, 1969.', null, 'NASA dates the landing to July 20, 1969.'],
        ['Neil Armstrong and Buzz Aldrin walked on the surface.', null, 'Armstrong and Aldrin were the two who walked on the Moon on this mission.'],
        ['Michael Collins stayed in orbit in the command module, Columbia.', null, 'Collins remained in the command and service module, called Columbia, orbiting above.']
      ],
      none: 'A zero-error answer is a real possibility, and flagging everything is not the same as checking. A 60-second look at NASA\'s Apollo 11 page confirms all three sentences.' },
    { q: 'How many planets are in the solar system?',
      s: [
        ['The solar system has nine planets, and Pluto is the ninth.', { kind: 'Outdated information', fix: 'In 2006 the International Astronomical Union reclassified Pluto as a dwarf planet, so the usual count is eight planets.', check: 'Search "how many planets" and open NASA\'s page on Pluto: it says Pluto was long counted as the ninth planet but is now a dwarf planet.' }],
        ['Jupiter is the largest of them.', null, 'Jupiter is the largest planet.'],
        ['Mercury is the closest to the Sun.', null, 'Mercury is the planet closest to the Sun.']
      ] },
    { q: 'A $80 jacket is 25% off, and then the sale price gets another 20% off. What is the final price?',
      s: [
        ['A 25% discount takes $20 off $80, so the sale price is $60.', null, '25% of $80 is $20, and $80 minus $20 is $60.'],
        ['Another 20% off $60 takes off $12, so the final price is $48.', null, '20% of $60 is $12, and $60 minus $12 is $48.'],
        ['That is the same as a single 45% discount.', { kind: 'Math slip', fix: '$80 down to $48 is $32 off, which is 40%, not 45%. The second discount applies to the smaller price, so percentages applied one after another do not simply add.', check: 'Redo the last step on a calculator: 32 divided by 80 is 0.40. A 45% discount would leave $44.' }],
        ['The order does not matter: taking 20% off first and then 25% also lands on $48.', null, '$80 times 0.8 is $64, and $64 times 0.75 is $48. Multiplying in either order gives the same result.']
      ] },
    { q: 'Is highlighting a good way to study?',
      s: [
        ['Highlighting is one of the most effective study techniques available.', { kind: 'Claim that contradicts the evidence', fix: 'A large 2013 review of ten study techniques (Dunlosky and colleagues) rated highlighting and underlining as low utility. It rated practice testing and spacing your study as high utility.', check: 'Search "Dunlosky 2013 effective learning techniques" and read the summary table or the Association for Psychological Science write-up.' }],
        ['A 2021 study by Dr. R. Quigg-Varga in the Journal of Cognitive Retention found that students who highlighted scored 40% higher on exams than students who did not.', { kind: 'Invented source', fix: 'This study, this researcher, and this journal were invented for the drill. Real AI tools do sometimes produce references like this: specific, with a number, and not real.', check: 'Search the exact title of the journal in quotes and look in Crossref or Google Scholar. No journal, no paper. (Lab 7.2 practices exactly this.)' }],
        ['Highlighting is popular among students.', null, 'Highlighting is among the most common study techniques students report using. Popular and effective are different things.'],
        ['Quizzing yourself from memory is rated higher in a large review of study techniques.', null, 'The same 2013 review rated practice testing as high utility.']
      ] },
    { q: 'Does testing myself actually help me remember, or does it just measure what I know?',
      s: [
        ['Testing yourself does more than measure what you know: it improves later memory, a result called the testing effect.', null, 'The testing effect is a well-replicated finding in the learning-science literature.'],
        ['In a well-known 2006 experiment by Roediger and Karpicke, students who took recall tests remembered more of a passage after a week than students who studied it again.', null, 'Their 2006 Psychological Science paper reports exactly this for delayed tests of two days and one week.'],
        ['Studying the passage again actually did better when the final test came only five minutes later.', null, 'The paper reports that at a 5-minute delay, repeated studying beat repeated testing.'],
        ['The restudy group also felt more confident, even though they remembered less later.', null, 'The paper reports that repeated studying increased students\' confidence even though testing produced greater retention on delayed tests.']
      ],
      none: 'The last sentence is the interesting one: feeling sure and remembering are different things. It is also the reason Chapter 6 keeps telling you to quiz yourself instead of re-reading.' },
    { q: 'Tell me about Marie Curie\'s Nobel Prizes.',
      s: [
        ['Marie Curie won two Nobel Prizes, one in physics and one in chemistry.', null, 'She won the physics prize in 1903 and the chemistry prize in 1911.'],
        ['Her chemistry prize came first, in 1903, and her physics prize followed in 1911.', { kind: 'Swapped details', fix: 'It was the other way around: physics in 1903, chemistry in 1911. The facts are all real; the pairing is wrong, which is a very AI kind of mistake.', check: 'Search "Marie Curie Nobel Prize" and open nobelprize.org: the physics page is dated 1903, the chemistry page 1911.' }],
        ['In 1911 she shared the prize with her husband, Pierre Curie.', { kind: 'Invented detail', fix: 'The 1911 chemistry prize was hers alone, and Pierre Curie died in 1906. Pierre shared the 1903 physics prize with Marie and Henri Becquerel.', check: 'The same nobelprize.org page lists the 1911 prize share as 1/1 and mentions that Marie was widowed in 1906.' }],
        ['The 1903 physics prize was shared with Henri Becquerel and Pierre Curie.', null, 'The 1903 physics prize went to Becquerel, Pierre Curie, and Marie Curie.']
      ] }
  ];

  var total = ANSWERS.length;
  var state = ANSWERS.map(function () { return { marks: {}, checked: false, found: 0, missed: 0, alarms: 0 }; });
  var totalErrors = ANSWERS.reduce(function (a, an) { return a + an.s.filter(function (x) { return x[1]; }).length; }, 0);

  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'class') e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }

  var root = h('div', { class: 'h71' });
  ui.appendChild(root);
  root.appendChild(h('p', { class: 'h71-note', text: 'Drill. All six answers below were written by hand for this lab in the style of an AI reply. None is real model output. Their facts are real or deliberately altered, except for one study and one journal in Answer 4, which are invented for this drill and do not exist. Each answer has 0, 1, or 2 errors.' }));
  root.appendChild(h('p', { class: 'h71-note', text: 'Press a sentence to mark it "I think this is wrong." Press it again to unmark. Then press Check this answer. You may open another tab to check; a 60-second look is the point.' }));

  var progress = h('p', { class: 'h71-progress', 'aria-hidden': 'true' });
  root.appendChild(progress);
  var holders = [];

  ANSWERS.forEach(function (an, ai) {
    var sec = h('section', { class: 'h71-ans', 'aria-labelledby': 'h71-h' + ai });
    sec.appendChild(h('h4', { class: 'lab-label', id: 'h71-h' + ai, text: 'Answer ' + (ai + 1) + ' of ' + total }));
    sec.appendChild(h('p', { class: 'h71-q' }, [h('b', { text: 'You asked: ' }), an.q]));
    var ul = h('ul', { class: 'h71-sents' });
    an.s.forEach(function (sn, si) {
      var li = h('li', { class: 'h71-s' });
      var b = h('button', { type: 'button', class: 'btn h71-sent', 'aria-pressed': 'false', text: sn[0] });
      b.addEventListener('click', function () {
        if (state[ai].checked) return;
        var on = !state[ai].marks[si];
        state[ai].marks[si] = on;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        li.classList.toggle('is-marked', on);
        var n = Object.keys(state[ai].marks).filter(function (k) { return state[ai].marks[k]; }).length;
        api.result('Answer ' + (ai + 1) + ': ' + (on ? 'marked' : 'unmarked') + ' sentence ' + (si + 1) + '. ' + n + ' marked.');
      });
      li.appendChild(b);
      li.appendChild(h('div', { class: 'h71-fb', hidden: '' }));
      ul.appendChild(li);
    });
    sec.appendChild(ul);
    var chk = h('button', { type: 'button', class: 'btn h71-check', text: 'Check this answer' });
    var sum = h('p', { class: 'h71-sum', hidden: '' });
    chk.addEventListener('click', function () { check(ai, sec, chk, sum); });
    sec.appendChild(h('div', { class: 'lab-row' }, [chk]));
    sec.appendChild(sum);
    root.appendChild(sec);
    holders.push(sec);
  });

  var final = h('div', { class: 'h71-final', hidden: '' });
  root.appendChild(final);

  function marked(ai, si) { return !!state[ai].marks[si]; }

  function check(ai, sec, chk, sum) {
    var st = state[ai], an = ANSWERS[ai];
    if (st.checked) return;
    st.checked = true;
    var lis = sec.querySelectorAll('.h71-s');
    var errs = 0;
    an.s.forEach(function (sn, si) {
      var li = lis[si], btn = li.querySelector('button'), fb = li.querySelector('.h71-fb');
      btn.disabled = true;
      var isErr = !!sn[1], m = marked(ai, si), label, body;
      if (isErr) {
        errs++;
        if (m) { st.found++; label = 'ERROR, and you caught it (' + sn[1].kind + ')'; }
        else { st.missed++; label = 'ERROR, missed (' + sn[1].kind + ')'; }
        body = [h('span', { class: 'h71-tag', text: label }), ' ' + sn[1].fix + ' ', h('i', { text: 'The 60-second check: ' + sn[1].check })];
        li.classList.add('is-err');
      } else {
        if (m) { st.alarms++; label = 'OK, false alarm'; body = [h('span', { class: 'h71-tag', text: label }), ' This one is fine. ' + sn[2]]; }
        else { label = 'OK'; body = [h('span', { class: 'h71-tag', text: label }), ' ' + sn[2]]; }
        li.classList.add('is-ok');
      }
      fb.textContent = '';
      body.forEach(function (c) { fb.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
      fb.hidden = false;
    });
    chk.disabled = true;
    var line = errs === 0
      ? 'This answer had no errors. ' + (st.alarms ? 'You flagged ' + st.alarms + (st.alarms === 1 ? ' sentence that was fine.' : ' sentences that were fine.') : 'You flagged nothing, which was exactly right.')
      : 'Errors planted: ' + errs + '. Caught: ' + st.found + '. Missed: ' + st.missed + '. False alarms: ' + st.alarms + '.';
    sum.textContent = line + (errs === 0 && an.none ? ' ' + an.none : '');
    sum.hidden = false;
    api.result('Answer ' + (ai + 1) + ' checked. ' + line);
    update();
  }

  function update() {
    var done = state.filter(function (s) { return s.checked; }).length;
    progress.textContent = done + ' of ' + total + ' answers checked';
    if (done === total) finish();
  }

  function finish() {
    var found = 0, missed = 0, alarms = 0;
    state.forEach(function (s) { found += s.found; missed += s.missed; alarms += s.alarms; });
    final.textContent = '';
    final.appendChild(h('p', { class: 'lab-label', text: 'Your score' }));
    final.appendChild(h('p', { class: 'h71-score', text: 'Caught ' + found + ' of ' + totalErrors + ' planted errors, with ' + alarms + ' false alarm' + (alarms === 1 ? '' : 's') + '.' }));
    final.appendChild(h('p', { text: missed === 0 && alarms === 0 ? 'A clean sweep. The honest caveat: you knew this was a drill, so you were looking. The hard part of real life is looking when nobody tells you to.' : 'Misses and false alarms are the interesting numbers. A miss is a wrong thing you would have believed. A false alarm is time spent checking something fine, which costs a minute and is a much cheaper mistake.' }));
    final.hidden = false;
    api.result('All six answers checked. You caught ' + found + ' of ' + totalErrors + ' planted errors, with ' + alarms + ' false alarm' + (alarms === 1 ? '' : 's') + '.');
    api.complete({ found: found, of: totalErrors, alarms: alarms });
  }

  update();
  api.result(api.done() ? 'You have completed this lab before. The drill resets when you reload the page.' : 'Read each answer, mark the sentences you think are wrong, and check each one.');
});
