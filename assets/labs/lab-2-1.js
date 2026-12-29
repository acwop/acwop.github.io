/* Lab 2.1: Train a Pet Classifier. k-nearest neighbors on two made-up features.
   Fictional toy world: real cat and dog photos have far more than two features. Deterministic. */
AWO.registerLab('2.1', function (ui, api) {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var GRID = 32;                         // map is GRID x GRID cells over 0..10
  var W = 440, H = 380, PL = 52, PT = 12, PW = 376, PH = 316; // plot box inside the viewBox

  // canned test pets: not part of the training data. truth is what they are in this toy world.
  var TESTS = [
    { id: 'M', name: 'Mochi', x: 8, y: 2.5, truth: 'cat' },
    { id: 'W', name: 'Waffles', x: 7, y: 3.5, truth: 'cat' },
    { id: 'R', name: 'Rex', x: 3, y: 8, truth: 'dog' },
    { id: 'P', name: 'Pepper', x: 4, y: 6.5, truth: 'dog' },
    { id: 'B', name: 'Biscuit', x: 8, y: 6, truth: 'dog' },
    { id: 'X', name: 'Pixel', x: 5, y: 3, truth: 'cat' }
  ];

  var points = [];      // { x, y, label: 'cat'|'dog', wrong: bool }
  var K = 3;
  var done = false;

  function el(tag, props, kids) {
    var e = document.createElement(tag), k;
    props = props || {};
    for (k in props) { if (k === 'text') e.textContent = props[k]; else if (k === 'cls') e.className = props[k]; else e.setAttribute(k, props[k]); }
    (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function sv(tag, props) {
    var e = document.createElementNS(NS, tag), k;
    for (k in (props || {})) e.setAttribute(k, props[k]);
    return e;
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function count(label, list) { return (list || points).filter(function (p) { return p.label === label; }).length; }

  // ---- k-nearest neighbors ----
  function predict(x, y, list, k) {
    if (!list.length) return null;
    var ds = list.map(function (p, i) { return { d: (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y), i: i, l: p.label }; });
    ds.sort(function (a, b) { return a.d - b.d || a.i - b.i; });
    var use = Math.min(k, ds.length), cats = 0, dogs = 0, j;
    for (j = 0; j < use; j++) { if (ds[j].l === 'cat') cats++; else dogs++; }
    if (cats === dogs) return ds[0].l;
    return cats > dogs ? 'cat' : 'dog';
  }
  function bothClasses(list) { return count('cat', list) > 0 && count('dog', list) > 0; }
  function mapOf(list) {
    var m = [], r, c;
    for (r = 0; r < GRID; r++) for (c = 0; c < GRID; c++) {
      m.push(bothClasses(list) ? predict((c + 0.5) * 10 / GRID, (r + 0.5) * 10 / GRID, list, K) : null);
    }
    return m;
  }

  // ---- coordinate helpers (data 0..10, y up) ----
  function sx(x) { return PL + x / 10 * PW; }
  function sy(y) { return PT + PH - y / 10 * PH; }

  // ---- UI ----
  var labelChoice = 'cat';
  ui.appendChild(el('p', { cls: 'lab-label', text: 'In this toy world every pet has two numbers: ear pointiness (0 floppy to 10 pointy) and weight (0 light to 10 heavy). Cats tend to be lighter with pointier ears. Tend to.' }));

  var radioWrap = el('fieldset', { cls: 'l21-fs' }, [el('legend', { cls: 'lab-label', text: 'Step 1: pick a label, then click the map or use the number boxes' })]);
  ['cat', 'dog'].forEach(function (lab) {
    var id = 'l21-lab-' + lab;
    var inp = el('input', { type: 'radio', name: 'l21-label', id: id, value: lab });
    if (lab === 'cat') inp.checked = true;
    inp.addEventListener('change', function () { if (inp.checked) labelChoice = lab; });
    radioWrap.appendChild(el('label', { 'for': id, cls: 'l21-opt' }, [inp, el('span', { text: lab === 'cat' ? 'Cat (circle)' : 'Dog (square)' })]));
  });
  ui.appendChild(radioWrap);

  var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Empty plot.', 'class': 'l21-plot' });
  svg.style.cursor = 'crosshair';
  svg.style.maxWidth = '100%';
  ui.appendChild(svg);
  var mapG = sv('g'), ptsG = sv('g'), testG = sv('g');
  (function buildFrame() {
    var defs = sv('defs');
    var pCat = sv('pattern', { id: 'l21-cat', width: '8', height: '8', patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
    pCat.appendChild(sv('line', { x1: '0', y1: '0', x2: '0', y2: '8', stroke: 'var(--muted)', 'stroke-width': '1.4' }));
    var pDog = sv('pattern', { id: 'l21-dog', width: '8', height: '8', patternUnits: 'userSpaceOnUse' });
    pDog.appendChild(sv('circle', { cx: '4', cy: '4', r: '1.3', fill: 'var(--muted)' }));
    defs.appendChild(pCat); defs.appendChild(pDog);
    svg.appendChild(defs);
    svg.appendChild(sv('rect', { x: PL, y: PT, width: PW, height: PH, fill: 'var(--paper)', stroke: 'var(--rule)', 'stroke-width': '1.5' }));
    svg.appendChild(mapG);
    var t, i;
    for (i = 0; i <= 10; i += 2) {
      t = sv('text', { x: sx(i), y: PT + PH + 16, 'text-anchor': 'middle', 'font-size': '11', fill: 'var(--muted)', 'font-family': 'var(--mono)' });
      t.textContent = i; svg.appendChild(t);
      t = sv('text', { x: PL - 8, y: sy(i) + 4, 'text-anchor': 'end', 'font-size': '11', fill: 'var(--muted)', 'font-family': 'var(--mono)' });
      t.textContent = i; svg.appendChild(t);
    }
    t = sv('text', { x: PL + PW / 2, y: H - 8, 'text-anchor': 'middle', 'font-size': '11', fill: 'var(--ink)', 'font-family': 'var(--mono)' });
    t.textContent = 'EAR POINTINESS'; svg.appendChild(t);
    t = sv('text', { x: 12, y: PT + PH / 2, 'text-anchor': 'middle', 'font-size': '11', fill: 'var(--ink)', 'font-family': 'var(--mono)', transform: 'rotate(-90 12 ' + (PT + PH / 2) + ')' });
    t.textContent = 'WEIGHT'; svg.appendChild(t);
    svg.appendChild(ptsG);
    svg.appendChild(testG);
  })();

  svg.addEventListener('click', function (ev) {
    var pt = svg.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    var m = svg.getScreenCTM();
    if (!m) return;
    var p = pt.matrixTransform(m.inverse());
    var x = (p.x - PL) / PW * 10, y = (PT + PH - p.y) / PH * 10;
    if (x < 0 || x > 10 || y < 0 || y > 10) return;
    addPoint(Math.round(x * 10) / 10, Math.round(y * 10) / 10);
  });

  var xIn = el('input', { type: 'number', id: 'l21-x', min: '0', max: '10', step: '0.5', value: '5' });
  var yIn = el('input', { type: 'number', id: 'l21-y', min: '0', max: '10', step: '0.5', value: '5' });
  var addBtn = el('button', { type: 'button', cls: 'btn', text: 'Add point' });
  ui.appendChild(el('div', { cls: 'lab-row' }, [
    el('label', { 'for': 'l21-x', cls: 'lab-label', text: 'Ears (0 to 10)' }), xIn,
    el('label', { 'for': 'l21-y', cls: 'lab-label', text: 'Weight (0 to 10)' }), yIn, addBtn
  ]));

  var kSel = el('select', { id: 'l21-k' });
  [1, 3, 5].forEach(function (k) { var o = el('option', { value: String(k), text: 'k = ' + k }); if (k === 3) o.selected = true; kSel.appendChild(o); });
  var undoBtn = el('button', { type: 'button', cls: 'btn', text: 'Undo last point' });
  var clearBtn = el('button', { type: 'button', cls: 'btn', text: 'Clear all' });
  ui.appendChild(el('div', { cls: 'lab-row' }, [
    el('label', { 'for': 'l21-k', cls: 'lab-label', text: 'How many neighbors vote' }), kSel, undoBtn, clearBtn
  ]));

  var wrongBox = el('input', { type: 'checkbox', id: 'l21-wrong' });
  ui.appendChild(el('div', { cls: 'lab-row' }, [
    el('label', { 'for': 'l21-wrong', cls: 'l21-opt' }, [wrongBox,
      el('span', { text: 'Step 3: mislabel on purpose. The next point I add gets the opposite of what the map predicts there.' })])
  ]));

  var status = el('p', { cls: 'l21-status' });
  ui.appendChild(status);
  ui.appendChild(el('p', { cls: 'lab-label', text: 'Legend: hatched background = the map says cat. Dotted background = the map says dog. Circle = your cat. Square = your dog. Ring around a point = mislabeled on purpose. Letter diamonds = test pets the model has never seen.' }));
  var testOut = el('div');
  ui.appendChild(testOut);
  var listOut = el('details', {}, [el('summary', { text: 'List of my points' })]);
  var listBody = el('div');
  listOut.appendChild(listBody);
  ui.appendChild(listOut);

  var lastChanged = 0;

  function withoutWrong(list) { return list.filter(function (p) { return !p.wrong; }); }
  function changedCells() {
    if (!points.some(function (p) { return p.wrong; })) return 0;
    var a = mapOf(points), b = mapOf(withoutWrong(points)), n = 0, i;
    for (i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
    return n;
  }

  function drawMap() {
    mapG.textContent = '';
    var m = mapOf(points), cw = PW / GRID, ch = PH / GRID, r, c, start, cur;
    for (r = 0; r < GRID; r++) {
      c = 0;
      while (c < GRID) {
        cur = m[r * GRID + c]; start = c;
        while (c < GRID && m[r * GRID + c] === cur) c++;
        if (cur) {
          // data y grows upward; row 0 is the bottom of the data range
          mapG.appendChild(sv('rect', { x: PL + start * cw, y: PT + PH - (r + 1) * ch, width: (c - start) * cw + 0.4, height: ch + 0.4,
            fill: 'url(#l21-' + cur + ')', opacity: '0.85' }));
        }
      }
    }
  }
  function drawPoints() {
    ptsG.textContent = '';
    points.forEach(function (p, i) {
      var g = sv('g');
      if (p.label === 'cat') g.appendChild(sv('circle', { cx: sx(p.x), cy: sy(p.y), r: 6.5, fill: 'var(--paper)', stroke: 'var(--ink)', 'stroke-width': '2.2' }));
      else g.appendChild(sv('rect', { x: sx(p.x) - 6, y: sy(p.y) - 6, width: 12, height: 12, fill: 'var(--ink)', stroke: 'var(--ink)', 'stroke-width': '2' }));
      if (p.wrong) g.appendChild(sv('circle', { cx: sx(p.x), cy: sy(p.y), r: 11, fill: 'none', stroke: 'var(--accent)', 'stroke-width': '2.2', 'stroke-dasharray': '3 3' }));
      ptsG.appendChild(g);
    });
  }
  function drawTests() {
    testG.textContent = '';
    TESTS.forEach(function (t) {
      var g = sv('g');
      var cx = sx(t.x), cy = sy(t.y);
      g.appendChild(sv('path', { d: 'M' + cx + ' ' + (cy - 9) + ' L' + (cx + 9) + ' ' + cy + ' L' + cx + ' ' + (cy + 9) + ' L' + (cx - 9) + ' ' + cy + ' Z', fill: 'var(--paper)', stroke: 'var(--accent)', 'stroke-width': '2' }));
      var tx = sv('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', 'font-size': '10', 'font-weight': '600', fill: 'var(--accent)', 'font-family': 'var(--mono)' });
      tx.textContent = t.id;
      g.appendChild(tx);
      testG.appendChild(g);
    });
  }

  function renderTests() {
    testOut.textContent = '';
    if (!bothClasses(points)) return;
    var right = 0, rows = TESTS.map(function (t) {
      var pr = predict(t.x, t.y, points, K), ok = pr === t.truth;
      if (ok) right++;
      return el('tr', {}, [el('td', { text: t.id }), el('td', { text: t.name + ' (ears ' + t.x + ', weight ' + t.y + ')' }),
        el('td', { text: t.truth }), el('td', { text: pr }), el('td', { text: ok ? 'right' : 'WRONG' })]);
    });
    testOut.appendChild(el('p', { cls: 'lab-label', text: 'Step 2: the test pets (fictional). Truth is hidden from the model.' }));
    testOut.appendChild(el('div', { cls: 'tablewrap' }, [el('table', {}, [
      el('thead', {}, [el('tr', {}, ['', 'Pet', 'Truth', 'Model says', 'Result'].map(function (h) { return el('th', { scope: 'col', text: h }); }))]),
      el('tbody', {}, rows)])]));
    testOut.appendChild(el('p', { text: 'Test score: ' + right + ' of ' + TESTS.length + ' right.' }));
    return right;
  }

  function renderList() {
    listBody.textContent = '';
    if (!points.length) { listBody.appendChild(el('p', { text: 'No points yet.' })); return; }
    var rows = points.map(function (p, i) {
      return el('tr', {}, [el('td', { text: String(i + 1) }), el('td', { text: p.label }), el('td', { text: String(p.x) }), el('td', { text: String(p.y) }), el('td', { text: p.wrong ? 'mislabeled on purpose' : '' })]);
    });
    listBody.appendChild(el('div', { cls: 'tablewrap' }, [el('table', {}, [
      el('thead', {}, [el('tr', {}, ['#', 'Label', 'Ears', 'Weight', 'Note'].map(function (h) { return el('th', { scope: 'col', text: h }); }))]),
      el('tbody', {}, rows)])]));
  }

  function refresh(msg) {
    drawMap(); drawPoints(); drawTests(); renderList();
    var nc = count('cat'), nd = count('dog');
    var right = renderTests();
    lastChanged = changedCells();
    var hasWrong = points.some(function (p) { return p.wrong; });
    var parts = ['Placed so far: ' + nc + ' cat' + (nc === 1 ? '' : 's') + ' and ' + nd + ' dog' + (nd === 1 ? '' : 's') + ' (you need at least 3 of each).'];
    if (nc >= 3 && nd >= 3) {
      parts.push(hasWrong
        ? 'The mislabeled point changed ' + lastChanged + ' of ' + (GRID * GRID) + ' map cells at k = ' + K + '.' + (lastChanged ? '' : ' Try k = 1: small k trusts every single point.')
        : 'Boundary is drawn. Now tick the mislabel box and add one more point.');
    }
    status.textContent = parts.join(' ');
    svg.setAttribute('aria-label', 'Plot with ' + nc + ' cat points and ' + nd + ' dog points. ' + (right !== undefined ? 'Test pets right: ' + right + ' of ' + TESTS.length + '.' : 'Add both kinds to see a boundary.'));
    var ready = nc >= 3 && nd >= 3 && hasWrong && lastChanged > 0;
    api.result((msg ? msg + ' ' : '') + status.textContent + (right !== undefined ? ' Test pets right: ' + right + ' of ' + TESTS.length + '.' : ''));
    if (ready && !done) {
      done = true;
      api.complete({ cats: nc, dogs: nd, changedCells: lastChanged, k: K });
    }
  }

  function addPoint(x, y) {
    x = clamp(+x, 0, 10); y = clamp(+y, 0, 10);
    if (isNaN(x) || isNaN(y)) { api.result('Type numbers from 0 to 10.'); return; }
    if (points.length >= 60) { api.result('That is plenty of points (60). Try "Undo last point" or "Clear all".'); return; }
    var label = labelChoice, wrong = false;
    if (wrongBox.checked) {
      if (!bothClasses(points)) { api.result('Add at least one cat and one dog first, so the map has something to be wrong about.'); return; }
      var pr = predict(x, y, points, K);
      label = pr === 'cat' ? 'dog' : 'cat';
      wrong = true;
      wrongBox.checked = false;
    }
    points.push({ x: x, y: y, label: label, wrong: wrong });
    refresh((wrong ? 'Added a mislabeled ' + label : 'Added a ' + label) + ' at ears ' + x + ', weight ' + y + '.');
  }

  addBtn.addEventListener('click', function () { addPoint(xIn.value === '' ? NaN : xIn.value, yIn.value === '' ? NaN : yIn.value); });
  [xIn, yIn].forEach(function (i) { i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addBtn.click(); } }); });
  kSel.addEventListener('change', function () { K = +kSel.value || 3; refresh('Now ' + K + ' neighbor' + (K === 1 ? '' : 's') + ' vote.'); });
  undoBtn.addEventListener('click', function () { if (points.length) { points.pop(); refresh('Removed the last point.'); } else api.result('Nothing to undo.'); });
  clearBtn.addEventListener('click', function () { points = []; refresh('Cleared.'); });

  refresh('');
  api.result('Place at least 3 cats and 3 dogs. The map will start coloring in as soon as it has one of each.');
});
