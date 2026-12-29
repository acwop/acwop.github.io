/* Lab 8.2 Redact It: redact a fictional message before it goes into a chatbot.
   All names, numbers, and places below are invented. */
AWO.registerLab('8.2', function (ui, api) {
  'use strict';

  // kind: 'must' = should be removed; 'safe' = fine to leave in; 'judge' = reasonable people differ
  var SEGS = [
    { t: 'Hi! I want help making my essay stronger before it is due on ' },
    { id: 'friday', c: 'Friday', kind: 'safe', why: 'A due date is not private. Leaving it in gives a tool context and tells nobody who you are.' },
    { t: '. I am ' },
    { id: 'name', c: 'Jamie Rivera', kind: 'must', why: 'Your full name. A chatbot can do the job without it, and once it is in a conversation you do not control where it ends up.' },
    { t: ', my student ID is ' },
    { id: 'sid', c: '20-48113', kind: 'must', why: 'A school ID number identifies you in school systems. It never helps with an essay.' },
    { t: ', and you can reach me at ' },
    { id: 'email', c: 'jamie.rivera@fakemail.example', kind: 'must', why: 'An email address is a direct line to you. A chatbot cannot email you, so there is no reason to include it.' },
    { t: '. The essay is for ' },
    { id: 'teacher', c: 'Ms. Okafor', kind: 'must', why: 'The name of another real person (here, a teacher). You do not need it to improve an essay, and it was not yours to share.' },
    { t: '’s class at ' },
    { id: 'school', c: 'Riverside High School', kind: 'judge', why: 'Judgment call. A school name alone is rarely a problem, but together with a name and a teacher it narrows down who you are. Removing it costs nothing, so many people do.' },
    { t: ', and it is about ' },
    { id: 'topic', c: 'how the printing press changed the news', kind: 'safe', why: 'The topic is the whole point of the request. The chatbot needs it to help, and it identifies no one.' },
    { t: '. Here is what I am unsure about: my friend ' },
    { id: 'friend', c: 'Dev', kind: 'must', why: 'A friend’s name. He did not agree to be part of your chat, and his name connects him to what follows.' },
    { t: ' told me in a private message that ' },
    { id: 'private', c: 'he has been feeling really down since his parents split up', kind: 'must', why: 'Someone else’s private information, shared with you in confidence. Remove it, and think about whether it belongs in the essay at all.' },
    { t: ', and I put a paragraph about that in ' },
    { id: 'intro', c: 'my intro', kind: 'safe', why: 'Which part of an essay you are asking about is useful and harmless context.' },
    { t: ' because it felt relevant. I live at ' },
    { id: 'addr', c: '14 Fernhollow Lane', kind: 'must', why: 'A home address. Never needed for writing help, and it points to a place, not just a person.' },
    { t: ', my phone is ' },
    { id: 'phone', c: '555-0142', kind: 'must', why: 'A phone number is another direct line to you.' },
    { t: ', and my school laptop password is ' },
    { id: 'pw', c: 'bluejay_2026', kind: 'must', why: 'A password. Never paste one anywhere except the login screen it belongs to. If one has gone into a chat, change it.' },
    { t: ' if you need to log in. Please make the whole thing sound smarter!' }
  ];

  var cands = SEGS.filter(function (s) { return s.id; });
  var sel = {};       // id -> true
  var checked = false;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    if (attrs) for (k in attrs) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  ui.appendChild(el('p', null, [
    el('b', { text: 'PRETEND MESSAGE. ' }),
    'Imagine you are about to paste this into a chatbot. Everything in it is invented. Each boxed piece is a button: press it to redact it (black it out), press again to bring it back. Then check your work.'
  ]));

  var msg = el('p', { class: 'r82-msg' });
  var btns = {};
  SEGS.forEach(function (s) {
    if (!s.id) { msg.appendChild(document.createTextNode(s.t)); return; }
    var b = el('button', { type: 'button', class: 'btn r82-chip', 'aria-pressed': 'false', 'aria-label': 'Redact: ' + s.c });
    b.textContent = s.c;
    b.addEventListener('click', function () {
      if (checked) return;
      sel[s.id] = !sel[s.id];
      if (!sel[s.id]) delete sel[s.id];
      paint();
      api.result(Object.keys(sel).length + ' of ' + cands.length + ' pieces redacted.');
    });
    btns[s.id] = b;
    msg.appendChild(b);
  });
  ui.appendChild(msg);

  var row = el('div', { class: 'lab-row' });
  var bCheck = el('button', { type: 'button', class: 'btn', text: 'Check my redactions' });
  var bAgain = el('button', { type: 'button', class: 'btn', text: 'Try again' });
  bAgain.setAttribute('disabled', 'disabled');
  row.appendChild(bCheck); row.appendChild(bAgain);
  ui.appendChild(row);

  ui.appendChild(el('p', { class: 'lab-label', text: 'What would actually be sent' }));
  var preview = el('p', { class: 'r82-preview' });
  ui.appendChild(preview);
  var report = el('div', { class: 'r82-report' });
  ui.appendChild(report);

  function paint() {
    cands.forEach(function (s) {
      var on = !!sel[s.id], b = btns[s.id];
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', (on ? 'Redacted, press to restore: ' : 'Redact: ') + s.c);
      b.textContent = on ? 'REDACTED' : s.c;
    });
    var parts = SEGS.map(function (s) { return s.id ? (sel[s.id] ? '[REDACTED]' : s.c) : s.t; });
    preview.textContent = parts.join('');
  }

  function check() {
    checked = true;
    var misses = [], over = [], okCaught = [], judgeNotes = [];
    cands.forEach(function (s) {
      var on = !!sel[s.id];
      if (s.kind === 'must') (on ? okCaught : misses).push(s);
      else if (s.kind === 'safe' && on) over.push(s);
      else if (s.kind === 'judge') judgeNotes.push({ s: s, on: on });
    });
    var mustN = cands.filter(function (s) { return s.kind === 'must'; }).length;

    report.textContent = '';
    report.appendChild(el('p', null, [el('b', { text: 'Caught ' + okCaught.length + ' of ' + mustN + ' sensitive pieces. Missed: ' + misses.length + '. Over-redacted: ' + over.length + '.' })]));
    if (misses.length) {
      report.appendChild(el('p', { class: 'lab-label', text: 'Missed (should have been redacted)' }));
      var ul = el('ul'); misses.forEach(function (s) { ul.appendChild(el('li', null, [el('b', { text: s.c + ': ' }), s.why])); });
      report.appendChild(ul);
    } else {
      report.appendChild(el('p', { text: 'No misses. Every sensitive piece is out of the message.' }));
    }
    if (over.length) {
      report.appendChild(el('p', { class: 'lab-label', text: 'Over-redacted (harmless to leave in)' }));
      var ul2 = el('ul'); over.forEach(function (s) { ul2.appendChild(el('li', null, [el('b', { text: s.c + ': ' }), s.why + ' Over-redacting is not a disaster. It just makes the chatbot’s job harder.'])); });
      report.appendChild(ul2);
    }
    report.appendChild(el('p', { class: 'lab-label', text: 'Judgment call' }));
    judgeNotes.forEach(function (j) {
      report.appendChild(el('p', null, [el('b', { text: j.s.c + ' (' + (j.on ? 'you redacted it' : 'you left it in') + '): ' }), j.s.why + ' Neither choice counts against you.']));
    });
    report.appendChild(el('p', null, ['One more habit: the safest message is the one where you describe the situation instead of pasting the raw material. “My teacher” beats a name, and “a friend” beats a friend’s private news.']));

    cands.forEach(function (s) { btns[s.id].setAttribute('disabled', 'disabled'); });
    bCheck.setAttribute('disabled', 'disabled');
    bAgain.removeAttribute('disabled');

    if (misses.length === 0) api.flag('privacy-ninja');
    api.complete({ misses: misses.length, over: over.length });
    api.result('Checked. Caught ' + okCaught.length + ' of ' + mustN + ', ' + misses.length + ' missed, ' + over.length + ' over-redacted.' + (misses.length === 0 ? ' No misses.' : ' Read the misses below, then try again for a clean run.'));
    bAgain.focus();
  }

  bCheck.addEventListener('click', check);
  bAgain.addEventListener('click', function () {
    sel = {}; checked = false; report.textContent = '';
    cands.forEach(function (s) { btns[s.id].removeAttribute('disabled'); });
    bCheck.removeAttribute('disabled'); bAgain.setAttribute('disabled', 'disabled');
    paint(); api.result('Reset. Redact the sensitive pieces, then check.');
    bCheck.focus();
  });

  paint();
  api.result('Nothing redacted yet. Press the boxed pieces you would remove, then check.');
});
