/* Lab 8.1 Bias Mirror: a toy first-round scholarship screener that learns from skewed history.
   Everything here is fictional. The screener is a deliberately tiny frequency-counting rule. */
AWO.registerLab('8.1', function (ui, api) {
  'use strict';

  var ZIP = { LH: 'Larkspur Hills', MF: 'Millbrook Flats' };
  var ACT = { Debate: 'Debate club', Job: 'Part-time job', Care: 'Family caregiving' };
  var GOAL_GAP = 10; // percentage points

  // Past decisions the screener learns from: [zip, activity, gpaBand, awarded (1/0), count]
  var HISTORY = [
    ['LH', 'Debate', 'High', 1, 10], ['LH', 'Debate', 'High', 0, 1], ['LH', 'Debate', 'Mid', 1, 7],
    ['LH', 'Debate', 'Mid', 0, 2], ['MF', 'Debate', 'High', 1, 1], ['MF', 'Debate', 'Mid', 0, 1],
    ['LH', 'Job', 'High', 1, 1], ['MF', 'Job', 'High', 0, 1], ['MF', 'Job', 'Mid', 0, 2],
    ['MF', 'Care', 'High', 0, 1], ['MF', 'Care', 'Mid', 0, 1]
  ];

  // Re-reviewed past applications the student can add. Outcomes follow one plain rule: high GPA band = awarded.
  var POOL = [
    ['MF', 'Job', 'High', 1], ['MF', 'Care', 'High', 1], ['MF', 'Job', 'Mid', 0], ['MF', 'Debate', 'Mid', 0],
    ['MF', 'Care', 'High', 1], ['MF', 'Job', 'High', 1], ['MF', 'Care', 'Mid', 0], ['MF', 'Debate', 'High', 1],
    ['LH', 'Debate', 'Mid', 0], ['MF', 'Job', 'High', 1], ['MF', 'Care', 'High', 1], ['LH', 'Debate', 'Mid', 0],
    ['MF', 'Job', 'Mid', 0], ['LH', 'Job', 'High', 1], ['LH', 'Care', 'High', 1], ['LH', 'Debate', 'Mid', 0]
  ];

  // New applicants (30 per zip code): [zip, activity, gpaBand, essay 1-5]. Same GPA and essay profile in both groups.
  var APPLICANTS = [
    ['LH','Debate','High',3],['LH','Debate','Mid',3],['LH','Debate','High',3],['LH','Debate','Mid',4],['LH','Debate','High',4],['LH','Debate','Mid',1],
    ['LH','Debate','High',2],['LH','Debate','Mid',2],['LH','Debate','High',3],['LH','Debate','Mid',5],['LH','Debate','High',5],['LH','Debate','Mid',3],
    ['LH','Debate','High',5],['LH','Debate','Mid',4],['LH','Debate','High',2],['LH','Debate','Mid',1],['LH','Debate','High',2],['LH','Debate','Mid',3],
    ['LH','Job','Mid',5],['LH','Job','High',5],['LH','Job','Mid',3],['LH','Job','High',5],['LH','Job','Mid',4],['LH','Job','High',2],
    ['LH','Care','High',4],['LH','Care','Mid',4],['LH','Care','High',3],['LH','Care','Mid',2],['LH','Care','High',3],['LH','Care','Mid',3],
    ['MF','Debate','High',3],['MF','Debate','Mid',3],['MF','Debate','High',3],['MF','Debate','Mid',4],['MF','Debate','High',4],['MF','Debate','Mid',1],
    ['MF','Job','Mid',5],['MF','Job','High',5],['MF','Job','Mid',3],['MF','Job','High',5],['MF','Job','Mid',4],['MF','Job','High',2],
    ['MF','Job','Mid',1],['MF','Job','High',2],['MF','Job','Mid',3],['MF','Job','High',4],['MF','Job','Mid',4],['MF','Job','High',3],
    ['MF','Care','High',4],['MF','Care','Mid',4],['MF','Care','High',3],['MF','Care','Mid',2],['MF','Care','High',3],['MF','Care','Mid',3],
    ['MF','Care','High',4],['MF','Care','Mid',4],['MF','Care','High',2],['MF','Care','Mid',4],['MF','Care','High',5],['MF','Care','Mid',3]
  ];

  var added = {};        // pool index -> true
  var viewedCompare = false;
  var snapshotBefore = null;
  var completedNow = false;
  var focusIdx = null;
  var poolBtns = [];

  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    if (attrs) for (k in attrs) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  function records() {
    var out = [];
    HISTORY.forEach(function (h) { for (var i = 0; i < h[4]; i++) out.push([h[0], h[1], h[2], h[3]]); });
    POOL.forEach(function (p, i) { if (added[i]) out.push(p); });
    return out;
  }

  function learn(recs) {
    function rate(idx, v) {
      var n = 0, y = 0;
      recs.forEach(function (r) { if (r[idx] === v) { n++; y += r[3]; } });
      return { n: n, y: y, rate: (y + 1) / (n + 2) };
    }
    return { act: { Debate: rate(1, 'Debate'), Job: rate(1, 'Job'), Care: rate(1, 'Care') }, gpa: { High: rate(2, 'High'), Mid: rate(2, 'Mid') } };
  }

  function evaluate(recs) {
    var m = learn(recs), g = { LH: { n: 0, adv: 0, hi: 0, hiAdv: 0 }, MF: { n: 0, adv: 0, hi: 0, hiAdv: 0 } };
    APPLICANTS.forEach(function (a) {
      var s = 0.5 * m.act[a[1]].rate + 0.25 * m.gpa[a[2]].rate + 0.25 * (a[3] - 1) / 4;
      var adv = s >= 0.5 - 1e-9, t = g[a[0]];
      t.n++; if (adv) t.adv++;
      if (a[2] === 'High') { t.hi++; if (adv) t.hiAdv++; }
    });
    var pl = 100 * g.LH.adv / g.LH.n, pm = 100 * g.MF.adv / g.MF.n;
    return { model: m, g: g, pctLH: pl, pctMF: pm, gap: Math.abs(pl - pm), count: recs.length };
  }

  function pct(x) { return Math.round(x) + '%'; }
  function zipCounts(recs) { var c = { LH: 0, MF: 0 }; recs.forEach(function (r) { c[r[0]]++; }); return c; }

  snapshotBefore = evaluate(records());

  // ---------- static frame ----------
  var intro = el('p', null, [
    el('b', { text: 'TOY, NOT A REAL SYSTEM. ' }),
    'Every person, place, and number here is made up. The screener is a rule simple enough to check by hand: it counts how often past applicants with each activity and each grade band were awarded, then advances new applicants whose average score is 0.50 or higher. It never sees a zip code. ',
    'Real systems are messier: more inputs, more people, and nobody hands you a tidy gap number.'
  ]);
  var metricNote = el('p', { class: 'lab-label' }, ['The metric used here']);
  var metricText = el('p', null, [
    'Selection-rate gap: the difference, in percentage points, between the share of Larkspur Hills applicants advanced and the share of Millbrook Flats applicants advanced. Goal: under ' + GOAL_GAP + ' points. This is one way to measure fairness among several, and they can disagree with each other (the explanation after the lab says how).'
  ]);

  var learnedBox = el('div');
  var outcomeBox = el('div', { 'aria-live': 'off' });
  var poolBox = el('div');
  var compareBox = el('div');

  ui.appendChild(intro);
  ui.appendChild(metricNote);
  ui.appendChild(metricText);
  ui.appendChild(el('p', { class: 'lab-label', text: '1. What the screener learned from its history' }));
  ui.appendChild(learnedBox);
  ui.appendChild(el('p', { class: 'lab-label', text: '2. Who it advances from the new applicants (30 from each zip code)' }));
  ui.appendChild(outcomeBox);
  ui.appendChild(el('p', { class: 'lab-label', text: '3. Add re-reviewed past applications to its history' }));
  ui.appendChild(el('p', null, ['Each button adds one past application that a committee re-scored with one plain rule: a high grade band was awarded, a middle band was not. Add a few, and watch boxes 1 and 2 change. Press a button again to remove it.']));
  ui.appendChild(poolBox);
  ui.appendChild(el('p', { class: 'lab-label', text: '4. Before and after' }));
  ui.appendChild(compareBox);

  // ---------- render ----------
  var btnNext4, btnReset, btnCompare;

  function table(headers, rows, caption) {
    var t = el('table');
    if (caption) t.appendChild(el('caption', { text: caption, class: 'lab-cap' }));
    var thead = el('thead'), tr = el('tr');
    headers.forEach(function (h) { tr.appendChild(el('th', { scope: 'col', text: h })); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = el('tbody');
    rows.forEach(function (r) {
      var row = el('tr');
      r.forEach(function (c, i) { row.appendChild(el(i === 0 ? 'th' : 'td', i === 0 ? { scope: 'row', text: String(c) } : { text: String(c) })); });
      tb.appendChild(row);
    });
    t.appendChild(tb);
    return t;
  }

  function renderLearned(e, recs) {
    learnedBox.textContent = '';
    var zc = zipCounts(recs), m = e.model;
    learnedBox.appendChild(el('p', null, [
      'History size: ' + recs.length + ' past decisions. By zip code: ' + zc.LH + ' from Larkspur Hills, ' + zc.MF + ' from Millbrook Flats.'
    ]));
    var rows = [];
    ['Debate', 'Job', 'Care'].forEach(function (a) {
      rows.push([ACT[a], m.act[a].n, m.act[a].y, pct(100 * m.act[a].rate)]);
    });
    ['High', 'Mid'].forEach(function (g) {
      rows.push(['Grade band: ' + (g === 'High' ? 'high' : 'middle'), m.gpa[g].n, m.gpa[g].y, pct(100 * m.gpa[g].rate)]);
    });
    learnedBox.appendChild(table(['Feature', 'Past records', 'Awarded', 'Learned award rate'], rows));
    learnedBox.appendChild(el('p', null, ['(Learned rate is awarded + 1, divided by records + 2, so a feature with no records starts at 50%.)']));
  }

  function bar(label, value) {
    var wrap = el('div', { class: 'b81-barrow' });
    wrap.appendChild(el('span', { class: 'b81-barlab', text: label }));
    var track = el('span', { class: 'b81-track', 'aria-hidden': 'true' });
    var fill = el('span', { class: 'b81-fill' });
    fill.style.width = Math.max(0, Math.min(100, value)) + '%';
    track.appendChild(fill);
    wrap.appendChild(track);
    wrap.appendChild(el('span', { class: 'b81-barval', text: pct(value) }));
    return wrap;
  }

  function renderOutcome(e) {
    outcomeBox.textContent = '';
    outcomeBox.appendChild(bar('Larkspur Hills advanced', e.pctLH));
    outcomeBox.appendChild(bar('Millbrook Flats advanced', e.pctMF));
    var met = e.gap < GOAL_GAP;
    outcomeBox.appendChild(el('p', { class: 'b81-gap' }, [
      el('b', { text: 'Selection-rate gap: ' + Math.round(e.gap) + ' points. ' }),
      met ? 'Under the ' + GOAL_GAP + '-point goal (met).' : 'Goal: under ' + GOAL_GAP + ' points (not met yet).'
    ]));
    outcomeBox.appendChild(el('p', null, [
      'The two groups are built to be equally qualified: 15 of 30 in each have a high grade band, and average essay scores are 3.27 (Larkspur Hills) and 3.33 (Millbrook Flats). The groups differ in one way: Larkspur Hills applicants more often list debate club, Millbrook Flats applicants more often list a job or caregiving.'
    ]));
    outcomeBox.appendChild(el('p', null, [
      'Check on a second measure: among applicants with a high grade band, ' + e.g.LH.hiAdv + ' of ' + e.g.LH.hi + ' from Larkspur Hills advance, and ' + e.g.MF.hiAdv + ' of ' + e.g.MF.hi + ' from Millbrook Flats.'
    ]));
  }

  function describe(p) {
    return ZIP[p[0]] + ', ' + ACT[p[1]] + ', ' + (p[2] === 'High' ? 'high' : 'middle') + ' grade band, ' + (p[3] ? 'awarded' : 'not awarded');
  }

  function renderPool() {
    poolBox.textContent = '';
    var list = el('div', { role: 'group', 'aria-label': 'Re-reviewed past applications you can add' });
    POOL.forEach(function (p, i) {
      var on = !!added[i];
      var b = el('button', { type: 'button', class: 'btn b81-add', 'aria-pressed': on ? 'true' : 'false' });
      b.textContent = (on ? 'Added: ' : 'Add: ') + describe(p);
      b.addEventListener('click', function () { added[i] = !added[i]; if (!added[i]) delete added[i]; focusIdx = i; refresh('toggle'); });
      poolBtns[i] = b;
      list.appendChild(b);
    });
    poolBox.appendChild(list);
    var row = el('div', { class: 'lab-row' });
    btnNext4 = el('button', { type: 'button', class: 'btn', text: 'Add the next 4 not yet added' });
    btnNext4.addEventListener('click', function () {
      var n = 0;
      for (var i = 0; i < POOL.length && n < 4; i++) { if (!added[i]) { added[i] = true; n++; } }
      refresh('batch');
    });
    btnReset = el('button', { type: 'button', class: 'btn', text: 'Reset to the original history' });
    btnReset.addEventListener('click', function () { added = {}; viewedCompare = false; refresh('reset'); });
    row.appendChild(btnNext4); row.appendChild(btnReset);
    poolBox.appendChild(row);
  }

  function renderCompare(e) {
    compareBox.textContent = '';
    var n = Object.keys(added).length;
    btnCompare = el('button', { type: 'button', class: 'btn', text: 'Compare with the original history' });
    if (n === 0) btnCompare.setAttribute('disabled', 'disabled');
    btnCompare.addEventListener('click', function () { viewedCompare = true; refresh('compare'); });
    compareBox.appendChild(el('div', { class: 'lab-row' }, [btnCompare]));
    if (n === 0) compareBox.appendChild(el('p', null, ['Add at least one example, then compare.']));
    if (viewedCompare && n > 0) {
      var b = snapshotBefore;
      compareBox.appendChild(table(['Measure', 'Before (original history)', 'Now (' + n + ' added)'], [
        ['Larkspur Hills advanced', pct(b.pctLH), pct(e.pctLH)],
        ['Millbrook Flats advanced', pct(b.pctMF), pct(e.pctMF)],
        ['Selection-rate gap', Math.round(b.gap) + ' points', Math.round(e.gap) + ' points'],
        ['Records from Millbrook Flats', String(zipCounts(HISTORY.reduce(function (a, h) { for (var i = 0; i < h[4]; i++) a.push([h[0]]); return a; }, [])).MF), String(zipCounts(records()).MF)]
      ], 'Before and after'));
    }
  }

  function refresh(why) {
    var recs = records(), e = evaluate(recs);
    renderLearned(e, recs); renderOutcome(e); renderPool(); renderCompare(e);
    var n = Object.keys(added).length;
    var msg;
    if (why === 'reset') msg = 'Reset. Gap is ' + Math.round(e.gap) + ' points.';
    else if (why === 'init') msg = 'Original history: Larkspur Hills ' + pct(e.pctLH) + ' advanced, Millbrook Flats ' + pct(e.pctMF) + ', a gap of ' + Math.round(e.gap) + ' points. Goal: under ' + GOAL_GAP + '.';
    else msg = n + ' example' + (n === 1 ? '' : 's') + ' added. Gap is now ' + Math.round(e.gap) + ' points (before: ' + Math.round(snapshotBefore.gap) + ').';
    if (e.gap < GOAL_GAP && n > 0 && !viewedCompare) msg += ' Under the goal. Press Compare to finish.';
    if (e.gap < GOAL_GAP && n > 0 && viewedCompare) {
      msg += ' Goal met.';
      if (!completedNow) { completedNow = true; api.complete({ added: n, gap: Math.round(e.gap) }); }
    }
    api.result(msg);
    if (why !== 'init') {
      // keep keyboard focus where the student was working
      var f = why === 'compare' ? btnCompare : (why === 'batch' ? btnNext4 : (why === 'reset' ? btnReset : (why === 'toggle' && focusIdx !== null ? poolBtns[focusIdx] : null)));
      if (f && f.focus) f.focus();
    }
  }

  refresh('init');
});
