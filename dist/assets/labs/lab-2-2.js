/* Lab 2.2: The Overfit Lab. 24 canned, made-up measurements; 12 for training, 12 held back for testing.
   The model is a polynomial fit by plain least squares (Chebyshev basis for numerical stability). Deterministic. */
AWO.registerLab('2.2', function (ui, api) {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  // canned data: a gentle wave plus noise. x runs 0.4 to 9.6. Y values are made up.
  var X = [0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 2.8, 3.2, 3.6, 4.0, 4.4, 4.8, 5.2, 5.6, 6.0, 6.4, 6.8, 7.2, 7.6, 8.0, 8.4, 8.8, 9.2, 9.6];
  var Y = [4.08, 5.58, 5.27, 6.2, 6.84, 5.31, 5.83, 6.31, 5.64, 5.19, 5.45, 3.9, 3.5, 2.87, 2.93, 2.75, 1.74, 0.62, 2.01, 1.34, 2.09, 1.8, 1.88, 3.01];
  var TRAIN_IDX = [0, 1, 2, 3, 5, 7, 10, 11, 12, 17, 18, 23];
  var TEST_IDX = [4, 6, 8, 9, 13, 14, 15, 16, 19, 20, 21, 22];
  var MAXD = 11;

  function pick(arr, idx) { return idx.map(function (i) { return arr[i]; }); }
  var trX = pick(X, TRAIN_IDX), trY = pick(Y, TRAIN_IDX), teX = pick(X, TEST_IDX), teY = pick(Y, TEST_IDX);

  // ---- least squares ----
  function cheb(k, t) {
    var a = 1, b = t, i, c;
    if (k === 0) return 1;
    for (i = 1; i < k; i++) { c = 2 * t * b - a; a = b; b = c; }
    return b;
  }
  function basis(x, n) { var t = x / 5 - 1, out = [], k; for (k = 0; k < n; k++) out.push(cheb(k, t)); return out; }
  function fit(xs, ys, deg) {
    var n = deg + 1, A = [], B = [], i, j, r, c, k, f, p, tmp, phi;
    for (i = 0; i < n; i++) { A.push(new Array(n).fill(0)); B.push(0); }
    for (r = 0; r < xs.length; r++) {
      phi = basis(xs[r], n);
      for (i = 0; i < n; i++) { B[i] += phi[i] * ys[r]; for (j = 0; j < n; j++) A[i][j] += phi[i] * phi[j]; }
    }
    for (i = 0; i < n; i++) A[i][i] += 1e-9;           // tiny ridge so the algebra never divides by zero
    var M = A.map(function (row, i2) { return row.concat([B[i2]]); });
    for (c = 0; c < n; c++) {
      p = c;
      for (r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      tmp = M[c]; M[c] = M[p]; M[p] = tmp;
      for (r = c + 1; r < n; r++) { f = M[r][c] / M[c][c]; for (k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    var w = new Array(n).fill(0);
    for (i = n - 1; i >= 0; i--) {
      var s = M[i][n];
      for (j = i + 1; j < n; j++) s -= M[i][j] * w[j];
      w[i] = s / M[i][i];
    }
    return w;
  }
  function evalPoly(w, x) { var phi = basis(x, w.length), s = 0, k; for (k = 0; k < w.length; k++) s += w[k] * phi[k]; return s; }
  function rmse(w, xs, ys) {
    var s = 0, i, d;
    for (i = 0; i < xs.length; i++) { d = evalPoly(w, xs[i]) - ys[i]; s += d * d; }
    return Math.sqrt(s / xs.length);
  }

  var FITS = [], TRAIN_ERR = [], TEST_ERR = [], d;
  for (d = 1; d <= MAXD; d++) {
    var w = fit(trX, trY, d);
    FITS[d] = w; TRAIN_ERR[d] = rmse(w, trX, trY); TEST_ERR[d] = rmse(w, teX, teY);
  }
  var bestD = 1;
  for (d = 2; d <= MAXD; d++) if (TEST_ERR[d] < TEST_ERR[bestD]) bestD = d;
  var MIN_TEST = TEST_ERR[bestD];
  function zone(deg) {
    var t = TEST_ERR[deg];
    if (t <= MIN_TEST * 1.25) return 'sweet';
    if (deg < bestD && t >= MIN_TEST * 2) return 'under';
    if (deg > bestD && t >= MIN_TEST * 5) return 'over';
    return 'between';
  }
  var ZONE_TEXT = {
    sweet: 'Sweet spot: flexible enough to follow the wave, not so flexible it chases noise.',
    under: 'Underfit: too stiff. It misses the pattern even on the points it studied.',
    over: 'Overfit: it memorized the training points, wiggles and all, and does badly on the test points.',
    between: 'In between. Keep sliding and watch the test number.'
  };
  function fmt(v) { return v >= 1000 ? 'over 1000' : v.toFixed(2); }

  // ---- DOM helpers ----
  function el(tag, props, kids) {
    var e = document.createElement(tag), k;
    props = props || {};
    for (k in props) { if (k === 'text') e.textContent = props[k]; else if (k === 'cls') e.className = props[k]; else e.setAttribute(k, props[k]); }
    (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function sv(tag, props) { var e = document.createElementNS(NS, tag), k; for (k in (props || {})) e.setAttribute(k, props[k]); return e; }
  function txt(x, y, s, size, fill, anchor, extra) {
    var t = sv('text', { x: x, y: y, 'font-size': size || 11, fill: fill || 'var(--muted)', 'font-family': 'var(--mono)', 'text-anchor': anchor || 'start' });
    if (extra) for (var k in extra) t.setAttribute(k, extra[k]);
    t.textContent = s; return t;
  }

  ui.appendChild(el('p', { cls: 'lab-label', text: 'Made-up measurements with noise. Circles are the 12 points the model studies. Diamonds are 12 the model never sees; they are its exam.' }));

  // main plot
  var W = 440, H = 300, PL = 40, PT = 10, PW = 388, PH = 250, YMIN = -1, YMAX = 9;
  function px(x) { return PL + x / 10 * PW; }
  function py(y) { return PT + PH - (y - YMIN) / (YMAX - YMIN) * PH; }
  var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Scatterplot of 24 points with a fitted curve.', 'class': 'l22-plot' });
  var defs = sv('defs'), clip = sv('clipPath', { id: 'l22-clip' });
  clip.appendChild(sv('rect', { x: PL, y: PT, width: PW, height: PH }));
  defs.appendChild(clip); svg.appendChild(defs);
  svg.appendChild(sv('rect', { x: PL, y: PT, width: PW, height: PH, fill: 'var(--paper)', stroke: 'var(--rule)', 'stroke-width': '1.5' }));
  var tick;
  for (tick = 0; tick <= 10; tick += 2) svg.appendChild(txt(px(tick), PT + PH + 16, String(tick), 11, 'var(--muted)', 'middle'));
  for (tick = 0; tick <= 8; tick += 2) svg.appendChild(txt(PL - 6, py(tick) + 4, String(tick), 11, 'var(--muted)', 'end'));
  svg.appendChild(txt(PL + PW / 2, H - 6, 'INPUT', 11, 'var(--ink)', 'middle'));
  var curve = sv('path', { fill: 'none', stroke: 'var(--accent)', 'stroke-width': '2.6', 'stroke-linejoin': 'round', 'clip-path': 'url(#l22-clip)' });
  svg.appendChild(curve);
  TRAIN_IDX.forEach(function (i) { svg.appendChild(sv('circle', { cx: px(X[i]), cy: py(Y[i]), r: 5, fill: 'var(--ink)', stroke: 'var(--paper)', 'stroke-width': '1' })); });
  TEST_IDX.forEach(function (i) {
    var cx = px(X[i]), cy = py(Y[i]);
    svg.appendChild(sv('path', { d: 'M' + cx + ' ' + (cy - 7) + ' L' + (cx + 7) + ' ' + cy + ' L' + cx + ' ' + (cy + 7) + ' L' + (cx - 7) + ' ' + cy + ' Z', fill: 'var(--paper)', stroke: 'var(--ink)', 'stroke-width': '2' }));
  });
  ui.appendChild(svg);

  // slider
  var slider = el('input', { type: 'range', id: 'l22-deg', min: '1', max: String(MAXD), step: '1', value: '6', 'aria-describedby': 'l22-zone' });
  var degLabel = el('label', { 'for': 'l22-deg', cls: 'lab-label' });
  ui.appendChild(degLabel);
  ui.appendChild(slider);
  ui.appendChild(el('p', { cls: 'lab-label', text: 'Left: a stiff straight line. Right: a curve flexible enough to pass through every training point.' }));

  // live numbers
  var trOut = el('span', { cls: 'l22-num' }), teOut = el('span', { cls: 'l22-num' });
  ui.appendChild(el('div', { cls: 'l22-nums' }, [
    el('div', {}, [el('span', { cls: 'lab-label', text: 'Training error (circles)' }), trOut]),
    el('div', {}, [el('span', { cls: 'lab-label', text: 'Test error (diamonds)' }), teOut])
  ]));
  var zoneP = el('p', { id: 'l22-zone', cls: 'l22-zone' });
  ui.appendChild(zoneP);

  // error-vs-complexity chart
  var CW = 440, CH = 210, CL = 48, CT = 10, CPW = 380, CPH = 150, LMIN = Math.log(0.05), LMAX = Math.log(300);
  function cx(deg) { return CL + (deg - 1) / (MAXD - 1) * CPW; }
  function cy(v) { return CT + CPH - (Math.log(Math.max(v, 0.05)) - LMIN) / (LMAX - LMIN) * CPH; }
  var chart = sv('svg', { viewBox: '0 0 ' + CW + ' ' + CH, role: 'img', 'aria-label': 'Chart of training and test error for each degree.', 'class': 'l22-plot' });
  chart.appendChild(sv('rect', { x: CL, y: CT, width: CPW, height: CPH, fill: 'var(--paper)', stroke: 'var(--rule)', 'stroke-width': '1.5' }));
  [0.1, 1, 10, 100].forEach(function (v) {
    chart.appendChild(sv('line', { x1: CL, x2: CL + CPW, y1: cy(v), y2: cy(v), stroke: 'var(--hair)', 'stroke-width': '1' }));
    chart.appendChild(txt(CL - 6, cy(v) + 4, String(v), 11, 'var(--muted)', 'end'));
  });
  for (d = 1; d <= MAXD; d += 2) chart.appendChild(txt(cx(d), CT + CPH + 16, String(d), 11, 'var(--muted)', 'middle'));
  chart.appendChild(txt(CL + CPW / 2, CT + CPH + 34, 'MODEL COMPLEXITY (DEGREE)', 11, 'var(--ink)', 'middle'));
  chart.appendChild(txt(6, CT + 8, 'ERROR (log scale)', 11, 'var(--ink)', 'start', { transform: 'rotate(90 6 ' + (CT + 8) + ')' }));
  var trLine = [], teLine = [];
  for (d = 1; d <= MAXD; d++) { trLine.push(cx(d) + ',' + cy(TRAIN_ERR[d])); teLine.push(cx(d) + ',' + cy(TEST_ERR[d])); }
  chart.appendChild(sv('polyline', { points: trLine.join(' '), fill: 'none', stroke: 'var(--ink)', 'stroke-width': '2' }));
  chart.appendChild(sv('polyline', { points: teLine.join(' '), fill: 'none', stroke: 'var(--accent)', 'stroke-width': '2.4', 'stroke-dasharray': '6 4' }));
  for (d = 1; d <= MAXD; d++) {
    chart.appendChild(sv('circle', { cx: cx(d), cy: cy(TRAIN_ERR[d]), r: 3.5, fill: 'var(--ink)' }));
    chart.appendChild(sv('rect', { x: cx(d) - 3.5, y: cy(TEST_ERR[d]) - 3.5, width: 7, height: 7, fill: 'var(--paper)', stroke: 'var(--accent)', 'stroke-width': '2' }));
  }
  var marker = sv('line', { y1: CT, y2: CT + CPH, stroke: 'var(--ink)', 'stroke-width': '2', 'stroke-dasharray': '2 3' });
  chart.appendChild(marker);
  chart.appendChild(txt(CL + 8, CT + 16, 'solid line + circles: training error', 11, 'var(--ink)'));
  chart.appendChild(txt(CL + 8, CT + 32, 'dashed line + squares: test error', 11, 'var(--accent)'));
  ui.appendChild(chart);

  // goal checklist
  var list = el('ul', { cls: 'l22-goals' });
  var gUnder = el('li'), gOver = el('li'), gSweet = el('li');
  list.appendChild(gUnder); list.appendChild(gOver); list.appendChild(gSweet);
  ui.appendChild(el('p', { cls: 'lab-label', text: 'Goal checklist' }));
  ui.appendChild(list);

  var seen = { under: false, over: false };
  var finished = false;

  function drawCurve(deg) {
    var w = FITS[deg], pts = [], i, x;
    for (i = 0; i <= 200; i++) { x = i / 20; pts.push((i ? 'L' : 'M') + px(x).toFixed(1) + ' ' + py(evalPoly(w, x)).toFixed(1)); }
    curve.setAttribute('d', pts.join(' '));
  }
  function line(li, ok, label) { li.textContent = (ok ? 'Done: ' : 'Not yet: ') + label; }

  function update(fromUser) {
    var deg = +slider.value, z = zone(deg);
    if (fromUser) { if (z === 'under') seen.under = true; if (z === 'over') seen.over = true; }
    degLabel.textContent = 'Model complexity: degree ' + deg + (deg === 1 ? ' (a straight line)' : ' (up to ' + (deg - 1) + ' bends)');
    drawCurve(deg);
    trOut.textContent = fmt(TRAIN_ERR[deg]);
    teOut.textContent = fmt(TEST_ERR[deg]);
    zoneP.textContent = ZONE_TEXT[z];
    marker.setAttribute('x1', cx(deg)); marker.setAttribute('x2', cx(deg));
    line(gUnder, seen.under, 'visit an underfit setting (too stiff)');
    line(gOver, seen.over, 'visit an overfit setting (test error shoots up)');
    line(gSweet, z === 'sweet' && seen.under && seen.over, 'land on the sweet spot (test error near its lowest) after seeing both extremes');
    var msg = 'Degree ' + deg + '. Training error ' + fmt(TRAIN_ERR[deg]) + ', test error ' + fmt(TEST_ERR[deg]) + '. ' + ZONE_TEXT[z];
    if (z === 'sweet' && seen.under && seen.over) {
      msg = 'Training error always goes down. Test error does not. That gap is the whole lesson. (Degree ' + deg + ': training ' + fmt(TRAIN_ERR[deg]) + ', test ' + fmt(TEST_ERR[deg]) + '.)';
      api.result(msg);
      if (!finished) { finished = true; api.complete({ degree: deg, train: +TRAIN_ERR[deg].toFixed(3), test: +TEST_ERR[deg].toFixed(3) }); }
      return;
    }
    api.result(msg);
  }

  slider.addEventListener('input', function () { update(true); });
  update(false);
  api.result('Slide the complexity control. Find too stiff, too wiggly, and the spot in between.');
});
