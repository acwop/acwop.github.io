/* Lab 3.2 The Next-Word Slot Machine.
   Canned, invented probability tables (a TOY, not measured from any real model).
   Temperature is applied as p_i proportional to p_i^(1/T), then renormalized. */
AWO.registerLab('3.2', function (ui, api) {
  'use strict';

  /* Table format: 'word:weight>group'. Weights are percentages. Group '#end' finishes the sentence. */
  function T(spec) {
    return spec.split(',').map(function (s) {
      s = s.trim();
      var gi = s.indexOf('>'), grp = gi > -1 ? s.slice(gi + 1) : 'fin', head = gi > -1 ? s.slice(0, gi) : s;
      var ci = head.lastIndexOf(':');
      return { w: head.slice(0, ci), p: parseFloat(head.slice(ci + 1)), g: grp };
    });
  }

  var STARTERS = [
    { id: 'cat', text: 'The cat sat on the', tables: {
      start: T('mat:38>loc, sofa:24>loc, windowsill:16>loc, keyboard:12>loc, roof:7>loc, moon:3>loc'),
      loc: T('and:34>and, .:28>#end, quietly:16>adv, forever:12>adv, again:10>adv'),
      adv: T('.:52>#end, and:34>and, then:14>and'),
      and: T('purred:40>fin, stared:24>fin, judged:18>fin, slept:14>fin, plotted:4>fin'),
      fin: T('again:40>fin2, .:36>#end, today:24>fin2'),
      fin2: T('.:88>#end, !:12>#end') } },
    { id: 'subject', text: 'My favorite subject in school is', tables: {
      start: T('math:30>sub, history:22>sub, lunch:20>sub, biology:16>sub, gym:9>sub, napping:3>sub'),
      sub: T('.:26>#end, because:44>bec, probably:18>bec, obviously:12>bec'),
      bec: T('it\'s:36>adj, the:24>noun, my:22>noun, everything:18>adj'),
      adj: T('fun:34>fin, easy:30>fin, weirdly:20>fin, spooky:16>fin'),
      noun: T('teacher:34>fin, class:28>fin, cafeteria:18>fin, homework:14>fin, vending:6>fin'),
      fin: T('.:60>#end, again:22>fin2, lately:18>fin2'),
      fin2: T('.:90>#end, !:10>#end') } },
    { id: 'robot', text: 'Once upon a time, a robot', tables: {
      start: T('woke:30>up, learned:26>learn, found:20>found, wanted:18>want, sneezed:6>tail'),
      up: T('up:64>tail, slowly:22>tail, confused:14>tail'),
      learn: T('to:58>inf, that:24>tail, nothing:18>tail'),
      inf: T('dance:30>tail, bake:24>tail, paint:22>tail, juggle:16>tail, tango:8>tail'),
      found: T('a:60>art, the:30>art, nothing:10>tail'),
      art: T('friend:38>tail, way:26>tail, problem:22>tail, sandwich:14>tail'),
      want: T('to:62>inf, a:38>art'),
      tail: T('and:40>act, .:34>#end, again:14>fin, forever:12>fin'),
      act: T('smiled:34>fin, waved:26>fin, rebooted:24>fin, levitated:16>fin'),
      fin: T('.:86>#end, !:14>#end') } },
    { id: 'exam', text: 'After the exam, I felt', tables: {
      start: T('relieved:34>tail, exhausted:26>tail, hungry:18>tail, confident:12>tail, like:10>like'),
      like: T('a:100>art'),
      art: T('winner:30>tail, ghost:28>tail, potato:26>tail, wizard:16>tail'),
      tail: T('and:36>and, .:28>#end, but:22>but, until:14>until'),
      and: T('tired:36>fin, hungry:28>fin, ready:22>fin, dizzy:14>fin'),
      but: T('nervous:40>fin, hungry:26>fin, sleepy:22>fin, suspicious:12>fin'),
      until: T('lunch:50>fin, Friday:28>fin, midnight:22>fin'),
      fin: T('today:38>fin2, .:36>#end, again:26>fin2'),
      fin2: T('.:90>#end, !:10>#end') } },
    { id: 'sandwich', text: 'To make a good sandwich, first', tables: {
      start: T('slice:34>obj, toast:26>obj, wash:18>hands, choose:14>obj, panic:8>tail'),
      obj: T('the:58>noun, some:24>noun, your:18>noun'),
      noun: T('bread:44>tail, tomatoes:26>tail, cheese:20>tail, lettuce:10>tail'),
      hands: T('your:70>hnd, the:30>hnd'),
      hnd: T('hands:78>tail, knife:14>tail, cat:8>tail'),
      tail: T('then:38>then, .:30>#end, and:20>then, carefully:12>then'),
      then: T('add:34>fin, stack:26>fin, taste:22>fin, shout:8>fin, smile:10>fin'),
      fin: T('.:60>#end, carefully:22>fin2, slowly:18>fin2'),
      fin2: T('.:90>#end, !:10>#end') } },
    { id: 'weather', text: 'The weather forecast says tomorrow will be', tables: {
      start: T('sunny:32>tail, rainy:26>tail, cloudy:20>tail, windy:14>tail, mostly:8>mostly'),
      mostly: T('sunny:40>tail, cloudy:30>tail, damp:20>tail, purple:10>tail'),
      tail: T('with:34>with, .:30>#end, and:24>and, except:12>exc'),
      with: T('a:70>art, some:30>sc'),
      art: T('breeze:36>fin, rainbow:26>fin, drizzle:24>fin, umbrella:14>fin'),
      sc: T('clouds:45>fin, sunshine:35>fin, drizzle:20>fin'),
      and: T('warm:34>fin, cold:26>fin, windy:24>fin, humid:16>fin'),
      exc: T('tonight:50>fin, later:30>fin, Thursday:20>fin'),
      fin: T('.:62>#end, though:22>fin2, probably:16>fin2'),
      fin2: T('.:90>#end, !:10>#end') } }
  ];

  var LOW = 0.4, HIGH = 1.4, NEED = 4;

  /* seeded PRNG (mulberry32) so spins are repeatable; correctness never depends on which word lands */
  var seed = 20261117;
  function rnd() {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /* p_i proportional to p_i^(1/T), computed in log space for stability */
  function reshape(table, temp) {
    var logs = table.map(function (r) { return Math.log(r.p) / temp; });
    var m = Math.max.apply(null, logs);
    var ex = logs.map(function (l) { return Math.exp(l - m); });
    var s = ex.reduce(function (a, b) { return a + b; }, 0);
    return ex.map(function (e) { return e / s; });
  }
  function sample(probs) {
    var r = rnd(), c = 0, i;
    for (i = 0; i < probs.length; i++) { c += probs[i]; if (r < c) return i; }
    return probs.length - 1;
  }
  function pct(x) { var v = x * 100; return (v < 0.1 && v > 0 ? '<0.1' : v >= 10 ? v.toFixed(0) : v.toFixed(1)) + '%'; }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function isPunct(w) { return w === '.' || w === '!'; }

  /* ---- state ---- */
  var st = { starter: 0, picks: [], group: 'start', spunLow: !!api.get('low'), spunHigh: !!api.get('high'), built: !!api.get('built'), temp: 1.0 };

  /* ---- DOM ---- */
  ui.appendChild(el('p', 'sm-note', 'This is a toy. The word lists and percentages below were invented for this page. A real model scores tens of thousands of possible next tokens at every step, not five or six.'));

  var r1 = el('div', 'lab-row');
  var sl = el('label', 'lab-label', 'Sentence starter'); sl.setAttribute('for', 'sm-start-' + api.id);
  var sel = el('select'); sel.id = 'sm-start-' + api.id;
  STARTERS.forEach(function (s, i) { var o = el('option', null, s.text + ' …'); o.value = String(i); sel.appendChild(o); });
  var selWrap = el('div'); selWrap.appendChild(sl); selWrap.appendChild(sel);
  r1.appendChild(selWrap); ui.appendChild(r1);

  var tl = el('label', 'lab-label'); tl.setAttribute('for', 'sm-temp-' + api.id);
  var tlText = document.createTextNode('Temperature: ');
  var tv = el('span', 'sm-tv', '1.0');
  tl.appendChild(tlText); tl.appendChild(tv);
  var rng = el('input'); rng.type = 'range'; rng.id = 'sm-temp-' + api.id; rng.min = '0.1'; rng.max = '2.0'; rng.step = '0.1'; rng.value = '1.0';
  var ends = el('div', 'sm-ends'); ends.appendChild(el('span', null, '0.1 careful and boring')); ends.appendChild(el('span', null, '2.0 wild'));
  ui.appendChild(tl); ui.appendChild(rng); ui.appendChild(ends);

  var sentence = el('p', 'sm-sentence'); sentence.setAttribute('aria-label', 'Your sentence so far');
  ui.appendChild(sentence);

  var tbl = el('table', 'sm-table');
  var cap = el('caption', 'sm-cap');
  var thead = el('thead'), hr = el('tr');
  ['Next word', 'Chance', 'Bar', 'Choose'].forEach(function (h) { var th = el('th', null, h); th.setAttribute('scope', 'col'); hr.appendChild(th); });
  thead.appendChild(hr); tbl.appendChild(cap); tbl.appendChild(thead);
  var tbody = el('tbody'); tbl.appendChild(tbody);
  ui.appendChild(tbl);

  var acts = el('div', 'lab-row');
  var spin = el('button', 'btn', 'Spin'); spin.type = 'button';
  var spin20 = el('button', 'btn', 'Spin 20 times (tally only)'); spin20.type = 'button';
  var undo = el('button', 'btn', 'Undo last word'); undo.type = 'button';
  var reset = el('button', 'btn', 'Start over'); reset.type = 'button';
  [spin, spin20, undo, reset].forEach(function (b) { acts.appendChild(b); });
  ui.appendChild(acts);

  var tally = el('p', 'sm-tally'); ui.appendChild(tally);
  var prog = el('p', 'sm-prog'); ui.appendChild(prog);

  /* ---- logic ---- */
  function cur() { return STARTERS[st.starter]; }
  function table() { return st.group === '#end' ? null : cur().tables[st.group]; }
  function wordCount() { return st.picks.filter(function (w) { return !isPunct(w); }).length; }

  function draw() {
    var S = cur(), tab = table(), temp = st.temp;
    tv.textContent = temp.toFixed(1) + (temp <= LOW ? ' (low)' : temp >= HIGH ? ' (high)' : '');
    sentence.textContent = '';
    sentence.appendChild(document.createTextNode(S.text));
    var pick = el('strong', 'sm-new');
    pick.textContent = st.picks.map(function (w) { return (isPunct(w) ? '' : ' ') + w; }).join('');
    sentence.appendChild(pick);
    if (tab) sentence.appendChild(el('span', 'sm-cursor', ' …?'));
    tbody.innerHTML = '';
    if (!tab) {
      cap.textContent = 'Sentence finished. Press Start over, or Undo last word to try a different ending.';
      var tr0 = el('tr'); var td0 = el('td', 'sm-empty', 'No more words to pick.'); td0.colSpan = 4; tr0.appendChild(td0); tbody.appendChild(tr0);
      spin.disabled = spin20.disabled = true;
    } else {
      spin.disabled = spin20.disabled = false;
      var probs = reshape(tab, temp), top = 0;
      probs.forEach(function (p, i) { if (p > probs[top]) top = i; });
      cap.textContent = 'Chances for the next word at temperature ' + temp.toFixed(1) + ' (the bars and the percentages show the same numbers)';
      tab.forEach(function (r, i) {
        var tr = el('tr'), th = el('th', 'sm-w', r.w); th.setAttribute('scope', 'row');
        if (i === top) th.appendChild(el('span', 'sm-top', ' most likely'));
        var tdp = el('td', 'sm-p', pct(probs[i]));
        var tdb = el('td', 'sm-bar'); var bar = el('span', 'sm-fill'); bar.style.width = (probs[i] * 100).toFixed(1) + '%'; bar.setAttribute('aria-hidden', 'true'); tdb.appendChild(bar);
        var tdc = el('td'); var b = el('button', 'btn sm-pickbtn', 'Pick'); b.type = 'button'; b.setAttribute('aria-label', 'Pick the word ' + r.w);
        b.addEventListener('click', function () { choose(i, false); });
        tdc.appendChild(b);
        tr.appendChild(th); tr.appendChild(tdp); tr.appendChild(tdb); tr.appendChild(tdc); tbody.appendChild(tr);
      });
    }
    undo.disabled = st.picks.length === 0;
    prog.textContent = 'Goal progress: ' + Math.min(wordCount(), NEED) + ' of ' + NEED + ' words in one sentence. Spun at low temperature (' + LOW.toFixed(1) + ' or below): ' + (st.spunLow ? 'yes' : 'not yet') + '. Spun at high temperature (' + HIGH.toFixed(1) + ' or above): ' + (st.spunHigh ? 'yes' : 'not yet') + '.';
  }

  function noteSpin() {
    if (st.temp <= LOW && !st.spunLow) { st.spunLow = true; api.set('low', true); }
    if (st.temp >= HIGH && !st.spunHigh) { st.spunHigh = true; api.set('high', true); }
  }
  function check() {
    if (wordCount() >= NEED && !st.built) { st.built = true; api.set('built', true); }
    if (st.built && st.spunLow && st.spunHigh) api.complete({ words: wordCount() });
  }

  function choose(i, spun) {
    var tab = table(); if (!tab) return;
    var r = tab[i], probs = reshape(tab, st.temp);
    st.picks.push(r.w); st.group = r.g;
    var top = 0; probs.forEach(function (p, j) { if (p > probs[top]) top = j; });
    var msg = (spun ? 'Spun: ' : 'Picked: ') + '“' + r.w + '”, which had a ' + pct(probs[i]) + ' chance at temperature ' + st.temp.toFixed(1) + '.';
    if (spun && i !== top) msg += ' The most likely word was “' + tab[top].w + '” (' + pct(probs[top]) + ').';
    tally.textContent = '';
    if (spun) noteSpin();
    draw();
    api.result(msg + (table() ? '' : ' The sentence is finished.'));
    check();
    // keep keyboard focus on a sensible control
    if (!spin.disabled) spin.focus(); else reset.focus();
  }

  spin.addEventListener('click', function () {
    var tab = table(); if (!tab) return;
    choose(sample(reshape(tab, st.temp)), true);
  });
  spin20.addEventListener('click', function () {
    var tab = table(); if (!tab) return;
    var probs = reshape(tab, st.temp), counts = tab.map(function () { return 0; }), n;
    for (n = 0; n < 20; n++) counts[sample(probs)]++;
    noteSpin();
    var parts = [];
    tab.forEach(function (r, i) { if (counts[i]) parts.push('“' + r.w + '” × ' + counts[i]); });
    tally.textContent = '20 spins at temperature ' + st.temp.toFixed(1) + ': ' + parts.join(', ') + '.';
    draw();
    api.result('Tally of 20 spins at temperature ' + st.temp.toFixed(1) + ': ' + parts.join(', ') + '. Nothing was added to your sentence.');
    check();
  });
  undo.addEventListener('click', function () {
    if (!st.picks.length) return;
    st.picks.pop(); replay(); tally.textContent = ''; draw(); api.result('Removed the last word.');
  });
  reset.addEventListener('click', function () {
    st.picks = []; st.group = 'start'; tally.textContent = ''; draw(); api.result('Started over with “' + cur().text + '”.');
  });
  /* Recompute the current group after an undo by replaying picks from the start. */
  function replay() {
    var picks = st.picks.slice(); st.group = 'start';
    picks.forEach(function (w) {
      var tab = cur().tables[st.group];
      for (var i = 0; i < tab.length; i++) { if (tab[i].w === w) { st.group = tab[i].g; break; } }
    });
  }
  sel.addEventListener('change', function () {
    st.starter = +sel.value; st.picks = []; st.group = 'start'; tally.textContent = ''; draw();
    api.result('New starter: “' + cur().text + '”.');
  });
  rng.addEventListener('input', function () {
    st.temp = parseFloat(rng.value); tally.textContent = ''; draw();
  });
  rng.addEventListener('change', function () {
    var probs = table() ? reshape(table(), st.temp) : null;
    if (probs) api.result('Temperature ' + st.temp.toFixed(1) + ': the most likely word now has ' + pct(Math.max.apply(null, probs)) + '.');
  });

  draw();
  api.result('Pick a starter, move the temperature, and press Spin. Build a sentence of at least ' + NEED + ' words, and spin once at low and once at high temperature.');
});
