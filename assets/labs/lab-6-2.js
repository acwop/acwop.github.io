/* Lab 6.2 Study Plan Builder: a plain planner, no AI involved. Deterministic: the schedule depends only on the
   starting date, the test date, and the topics with their confidence. It is a heuristic, not a prescription. */
AWO.registerLab('6.2', function (ui, api) {
  'use strict';

  var MAX_TOPICS = 6;
  var CONF = [['shaky', 'Shaky'], ['okay', 'Okay'], ['solid', 'Solid']];
  var topics = (api.get('topics') || []).filter(function (t) { return t && typeof t.name === 'string' && t.name; }).slice(0, MAX_TOPICS);
  var plan = null;       // last generated plan
  var opener = null;     // element to return focus to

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

  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function parse(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return null;
    var t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    return isNaN(t) ? null : t;
  }
  var DAY = 86400000;
  function blocks(n) { return n + (n === 1 ? ' study block' : ' study blocks'); }
  function days(n) { return n + (n === 1 ? ' day' : ' days'); }
  function fmt(t) { return new Date(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }); }

  /* ---------- the scheduling rule (documented in the Explain text) ---------- */
  function baseSessions(w) { return w >= 28 ? 5 : w >= 10 ? 4 : w >= 5 ? 3 : w >= 2 ? 2 : 1; }

  function sessionsFor(w, conf) {
    var n = baseSessions(w);
    if (conf === 'shaky') n += 1;
    if (conf === 'solid') n -= 1;
    n = Math.min(n, w, 6);
    var floor = w >= 2 ? 2 : 1;
    return Math.max(floor, n);
  }

  /* Expanding gaps: first block on day 0, last block the day before the test, the rest on a curve that bunches
     early and spreads later. Odd-numbered topics are nudged one day later where there is room, so days are not all identical. */
  function daysFor(w, n, topicIndex) {
    var days = [];
    var last = w - 1, i, d;
    if (n === 1) return [0];
    for (i = 0; i < n; i++) {
      d = Math.round(last * Math.pow(i / (n - 1), 1.5));
      if (i > 0 && d <= days[i - 1]) d = days[i - 1] + 1;
      days.push(Math.min(d, last));
    }
    // if bumping pushed things past the last day, squeeze back
    for (i = n - 1; i >= 0; i--) { if (days[i] > last - (n - 1 - i)) days[i] = last - (n - 1 - i); }
    if (topicIndex % 2 === 1) {
      for (i = 0; i < n - 1; i++) { if (days[i] + 1 < days[i + 1]) days[i] += 1; }
    }
    return days;
  }

  function activity(i, n, conf) {
    if (n === 1) return 'One pass: quiz yourself from memory first, then check your notes and fix what you missed.';
    if (i === 0) return 'Learn it: read and make notes, then close the notes and write down what you remember.';
    if (i === n - 1) return 'Final check: quiz yourself on only the things you missed earlier. Keep it light, then stop.';
    var mid = ['Quiz yourself from memory (no notes), then check and mark what you missed.',
               'Explain it back out loud in your own words, then check it against your notes.',
               'Practice questions, mixed in with another topic, then check your answers.'];
    var k = (i - 1) % mid.length;
    if (conf === 'shaky' && i === 1) return 'Quiz yourself from memory (no notes), then re-learn what you missed and quiz again.';
    return mid[k];
  }

  function build(startStr, testStr, minutes) {
    var s = parse(startStr), t = parse(testStr);
    if (s === null) return { error: 'Pick a starting date.' };
    if (t === null) return { error: 'Pick a test date.' };
    var w = Math.round((t - s) / DAY);
    if (w < 1) return { error: 'The test date has to be after the starting date. Pick a later test date, or move the starting date earlier.' };
    if (!topics.length) return { error: 'Add at least one topic first.' };
    var rows = [];
    topics.forEach(function (tp, ti) {
      var n = sessionsFor(w, tp.conf);
      var days = daysFor(w, n, ti);
      days.forEach(function (d, i) { rows.push({ day: d, topic: tp.name, what: activity(i, n, tp.conf), min: minutes, order: ti }); });
    });
    rows.sort(function (a, b) { return a.day - b.day || a.order - b.order; });
    var notes = [];
    if (w === 1) notes.push('Only one day before the test. Spacing needs days, and one day cannot give you any. The best use of it: quiz yourself instead of rereading, then sleep. This plan is a single block per topic.');
    else if (w <= 3) notes.push('A short window: only ' + days(w) + '. Spacing works best when the gaps are bigger than this, so this plan squeezes in two blocks per topic. It is still better than one long block.');
    else if (w > 45) notes.push('A long window. Nothing says you have to start now: the plan below still uses only a handful of blocks per topic, spread across the whole stretch. Starting closer to the test works too.');
    if (rows.length / w > 3) notes.push('That is about ' + Math.ceil(rows.length / w) + ' blocks a day for ' + topics.length + ' topics in ' + days(w) + '. If that is too much, start with the shakiest topics.');
    return { w: w, start: s, test: t, rows: rows, notes: notes, minutes: minutes };
  }

  /* ---------- UI ---------- */
  var root = h('div', { class: 'sp62' });
  ui.appendChild(root);
  root.appendChild(h('p', { class: 'lab-label', text: 'A plain planner (no AI inside)' }));

  var today = iso(new Date());
  var startIn = h('input', { type: 'date', id: 'sp62-start', value: api.get('start') || today });
  var testIn = h('input', { type: 'date', id: 'sp62-test', value: api.get('test') || '' });
  var minSel = h('select', { id: 'sp62-min' }, [20, 30, 45, 60].map(function (m) { return h('option', { value: String(m), text: m + ' minutes' }); }));
  minSel.value = String(api.get('min') || 30);

  root.appendChild(h('div', { class: 'lab-row sp62-fields' }, [
    h('div', {}, [h('label', { class: 'lab-label', for: 'sp62-start', text: 'Starting date (today by default)' }), startIn]),
    h('div', {}, [h('label', { class: 'lab-label', for: 'sp62-test', text: 'Test date' }), testIn]),
    h('div', {}, [h('label', { class: 'lab-label', for: 'sp62-min', text: 'One study block is about' }), minSel])
  ]));

  var tIn = h('input', { type: 'text', id: 'sp62-topic', maxlength: '60', autocomplete: 'off', placeholder: 'for example: the Reformation, or quadratics' });
  var cSel = h('select', { id: 'sp62-conf', 'aria-label': 'How confident are you about this topic?' }, CONF.map(function (c) { return h('option', { value: c[0], text: c[1], selected: c[0] === 'okay' ? 'selected' : null }); }));
  cSel.value = 'okay';
  var addBtn = h('button', { type: 'button', class: 'btn', text: 'Add topic' });
  root.appendChild(h('div', { class: 'lab-row sp62-fields' }, [
    h('div', { class: 'sp62-grow' }, [h('label', { class: 'lab-label', for: 'sp62-topic', text: 'Topic (up to ' + MAX_TOPICS + ')' }), tIn]),
    h('div', {}, [h('label', { class: 'lab-label', for: 'sp62-conf', text: 'How it feels now' }), cSel]),
    h('div', {}, [addBtn])
  ]));

  var tList = h('ul', { class: 'sp62-topics', 'aria-label': 'Topics added' });
  root.appendChild(tList);

  var buildBtn = h('button', { type: 'button', class: 'btn', text: 'Build my schedule' });
  var clearBtn = h('button', { type: 'button', class: 'btn', text: 'Clear topics' });
  root.appendChild(h('div', { class: 'lab-row' }, [buildBtn, clearBtn]));

  var out = h('div', { class: 'sp62-out', hidden: '' });
  root.appendChild(out);

  function saveInputs() {
    api.set('topics', topics);
    api.set('start', startIn.value);
    api.set('test', testIn.value);
    api.set('min', +minSel.value);
  }

  function renderTopics() {
    tList.textContent = '';
    topics.forEach(function (tp, i) {
      var rm = h('button', { type: 'button', class: 'btn', 'aria-label': 'Remove topic: ' + tp.name, text: 'Remove' });
      rm.addEventListener('click', function () {
        topics.splice(i, 1);
        saveInputs();
        renderTopics();
        api.result('Removed. ' + topics.length + ' topic' + (topics.length === 1 ? '' : 's') + ' left.');
      });
      tList.appendChild(h('li', { class: 'lab-row' }, [h('span', { class: 'sp62-tname', text: tp.name }), h('span', { class: 'sp62-conf', text: 'feels ' + tp.conf }), rm]));
    });
  }

  function addTopic() {
    var name = tIn.value.replace(/\s+/g, ' ').trim();
    if (!name) { api.result('Type a topic first.'); tIn.focus(); return; }
    if (topics.length >= MAX_TOPICS) { api.result('That is the maximum of ' + MAX_TOPICS + ' topics. Remove one to add another.'); return; }
    topics.push({ name: name.slice(0, 60), conf: cSel.value });
    tIn.value = '';
    saveInputs();
    renderTopics();
    api.result('Added "' + name.slice(0, 60) + '". ' + topics.length + ' topic' + (topics.length === 1 ? '' : 's') + ' so far.');
    tIn.focus();
  }

  function schedTable(p, forPrint) {
    var tbl = h('table', { class: 'sp62-tbl' });
    var hr = [h('th', { scope: 'col', text: 'Date' }), h('th', { scope: 'col', text: 'Topic' }), h('th', { scope: 'col', text: 'What to do' }), h('th', { scope: 'col', text: 'Min' })];
    if (forPrint) hr.push(h('th', { scope: 'col', text: 'Done' }));
    tbl.appendChild(h('thead', {}, [h('tr', {}, hr)]));
    var tb = h('tbody'), prev = -1;
    p.rows.forEach(function (r) {
      var left = p.w - r.day;
      var dateTxt = r.day === prev ? '' : fmt(p.start + r.day * DAY) + ' (' + left + ' day' + (left === 1 ? '' : 's') + ' to go)';
      prev = r.day;
      var tr = [h('td', { text: dateTxt }), h('td', { text: r.topic }), h('td', { text: r.what }), h('td', { text: String(r.min) })];
      if (forPrint) tr.push(h('td', { class: 'sp62-box', text: '[  ]' }));
      tb.appendChild(h('tr', { class: dateTxt ? 'sp62-newday' : '' }, tr));
    });
    var testRow = [h('td', { text: fmt(p.test) + ' (test day)' }), h('td', { text: 'All topics' }), h('td', { text: 'Look over your missed-items list for ten minutes, then go. No new material today.' }), h('td', { text: '10' })];
    if (forPrint) testRow.push(h('td', { class: 'sp62-box', text: '[  ]' }));
    tb.appendChild(h('tr', { class: 'sp62-newday' }, testRow));
    tbl.appendChild(tb);
    return tbl;
  }

  function show() {
    saveInputs();
    var p = build(startIn.value, testIn.value, +minSel.value);
    out.textContent = '';
    if (p.error) {
      plan = null;
      out.hidden = false;
      out.appendChild(h('p', { class: 'sp62-err', text: p.error }));
      api.result(p.error);
      return;
    }
    plan = p;
    var total = p.rows.reduce(function (a, r) { return a + r.min; }, 10);
    out.hidden = false;
    out.appendChild(h('p', { class: 'lab-label', text: 'Your schedule' }));
    out.appendChild(h('p', { class: 'sp62-sum', text: days(p.w) + ' until the test, ' + topics.length + ' topic' + (topics.length === 1 ? '' : 's') + ', ' + blocks(p.rows.length) + ', about ' + total + ' minutes in all (including ten on test day).' }));
    p.notes.forEach(function (n) { out.appendChild(h('p', { class: 'sp62-note', text: n })); });
    out.appendChild(schedTable(p, false));
    var pBtn = h('button', { type: 'button', class: 'btn', text: 'Open printable view' });
    pBtn.addEventListener('click', function () { openPrint(pBtn); });
    out.appendChild(h('div', { class: 'lab-row' }, [pBtn]));
    api.result('Schedule built: ' + blocks(p.rows.length) + ' over ' + days(p.w) + '. ' + (topics.length >= 2 ? 'Open the printable view to finish the lab.' : 'Add a second topic and rebuild to finish the lab.'));
  }

  /* ---------- printable view: an in-page full-screen sheet; print CSS hides everything else ---------- */
  function openPrint(from) {
    if (!plan) return;
    opener = from;
    closePrint(true);
    var ov = h('div', { class: 'sp62-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Printable study plan', tabindex: '-1' });
    var closeBtn = h('button', { type: 'button', class: 'btn', text: 'Close' });
    var printBtn = h('button', { type: 'button', class: 'btn', text: 'Print this page' });
    var bar = h('div', { class: 'lab-row sp62-bar' }, [printBtn, closeBtn]);
    var sheet = h('div', { class: 'sp62-sheet' }, [
      h('h2', { class: 'sp62-h', text: 'Study plan: test on ' + fmt(plan.test) }),
      h('p', { text: 'Topics: ' + topics.map(function (t) { return t.name + ' (feels ' + t.conf + ')'; }).join('; ') + '.' }),
      h('p', { class: 'sp62-small', text: 'Plan made on ' + fmt(plan.start) + '. Quiz yourself before you re-read. Mark each block done. Move a block if life happens, but try to keep a gap between blocks for the same topic. A plan, not a promise.' })
    ].concat(plan.notes.map(function (n) { return h('p', { class: 'sp62-small', text: n }); })));
    sheet.appendChild(schedTable(plan, true));
    ov.appendChild(bar);
    ov.appendChild(sheet);
    document.body.appendChild(ov);
    document.documentElement.classList.add('sp62-printing');
    printBtn.addEventListener('click', function () { try { window.print(); } catch (e) { api.result('Printing is not available here. Use your browser menu to print this page.'); } });
    closeBtn.addEventListener('click', function () { closePrint(false); });
    ov.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closePrint(false); return; }
      if (e.key === 'Tab') {
        var f = [printBtn, closeBtn], i = f.indexOf(document.activeElement);
        if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    closeBtn.focus();
    api.result('Printable view open. Press Print this page, or Escape to close.');
    if (topics.length >= 2) {
      api.complete({ topics: topics.length, days: plan.w, blocks: plan.rows.length });
    } else {
      api.result('Printable view open. The lab needs a schedule with at least two topics: close this, add another topic, and rebuild.');
    }
  }

  function closePrint(silent) {
    var ov = document.querySelector('.sp62-overlay');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    document.documentElement.classList.remove('sp62-printing');
    if (!silent) {
      if (opener && document.body.contains(opener)) opener.focus();
      api.result('Printable view closed.');
    }
  }

  addBtn.addEventListener('click', addTopic);
  tIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addTopic(); } });
  buildBtn.addEventListener('click', show);
  clearBtn.addEventListener('click', function () { topics = []; plan = null; out.hidden = true; out.textContent = ''; saveInputs(); renderTopics(); api.result('Topics cleared.'); });
  [startIn, testIn, minSel].forEach(function (el) { el.addEventListener('change', saveInputs); });

  renderTopics();
  api.result(api.done() ? 'You have completed this lab before. Plan another test any time.' : 'Pick a test date, add at least two topics, build the schedule, then open the printable view.');
});
