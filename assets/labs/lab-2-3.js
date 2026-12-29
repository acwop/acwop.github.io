/* Lab 2.3: Neuron Dials. A toy network: 2 inputs, 2 hidden neurons, 1 output.
   It "predicts" whether a made-up student feels ready for a quiz. Ten invented students. A toy, not a study. Deterministic. */
AWO.registerLab('2.3', function (ui, api) {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  // invented students: [hours studied (0 to 6), hours slept (3 to 10), felt ready (1) or not (0)]
  var DATA = [
    [0.5, 9, 0], [1.5, 7, 0], [2, 4, 0], [3, 5, 0], [2, 8, 0],
    [3, 8, 1], [4, 6, 1], [5, 5, 1], [5.5, 4, 1], [6, 6, 1]
  ];
  var TARGET = 0.05;          // loss below this counts as "learned"
  var LIMIT = 8;              // weights stay inside this range so the dials can show them
  var MAX_STEPS = 1500, LR = 8;
  // weights: [in1->h1, in2->h1, in1->h2, in2->h2, h1->out, h2->out]; biases: [h1, h2, out]
  var START_W = [1, -1, -1, 1, 1, -1];
  var START_B = [0.5, -0.5, -0.5];
  var W = START_W.slice(), B = START_B.slice();
  var NAMES = ['studied → neuron A', 'slept → neuron A', 'studied → neuron B', 'slept → neuron B', 'neuron A → verdict', 'neuron B → verdict'];

  function sig(z) { return 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, z)))); }
  function forward(w, b, studied, slept) {
    var x1 = studied / 6, x2 = slept / 10;
    var h1 = sig(w[0] * x1 + w[1] * x2 + b[0]), h2 = sig(w[2] * x1 + w[3] * x2 + b[1]);
    return { x1: x1, x2: x2, h1: h1, h2: h2, o: sig(w[4] * h1 + w[5] * h2 + b[2]) };
  }
  function loss(w, b) {
    var t = 0;
    DATA.forEach(function (r) { var o = forward(w, b, r[0], r[1]).o; t += (o - r[2]) * (o - r[2]); });
    return t / DATA.length;
  }
  function trainStep(w, b) {
    var g = [0, 0, 0, 0, 0, 0], gb = [0, 0, 0], n = DATA.length;
    DATA.forEach(function (r) {
      var f = forward(w, b, r[0], r[1]), d = 2 * (f.o - r[2]) * f.o * (1 - f.o) / n;
      var d1 = d * w[4] * f.h1 * (1 - f.h1), d2 = d * w[5] * f.h2 * (1 - f.h2);
      g[4] += d * f.h1; g[5] += d * f.h2; gb[2] += d;
      g[0] += d1 * f.x1; g[1] += d1 * f.x2; gb[0] += d1;
      g[2] += d2 * f.x1; g[3] += d2 * f.x2; gb[1] += d2;
    });
    var i;
    for (i = 0; i < 6; i++) w[i] = Math.max(-LIMIT, Math.min(LIMIT, w[i] - LR * g[i]));
    for (i = 0; i < 3; i++) b[i] = Math.max(-LIMIT, Math.min(LIMIT, b[i] - LR * gb[i]));
  }

  // ---- DOM helpers ----
  function el(tag, props, kids) {
    var e = document.createElement(tag), k;
    props = props || {};
    for (k in props) { if (k === 'text') e.textContent = props[k]; else if (k === 'cls') e.className = props[k]; else e.setAttribute(k, props[k]); }
    (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function sv(tag, props) { var e = document.createElementNS(NS, tag), k; for (k in (props || {})) e.setAttribute(k, props[k]); return e; }
  function stext(x, y, s, size, fill, anchor) {
    var t = sv('text', { x: x, y: y, 'font-size': size || 11, fill: fill || 'var(--muted)', 'font-family': 'var(--mono)', 'text-anchor': anchor || 'middle' });
    t.textContent = s; return t;
  }

  ui.appendChild(el('p', { cls: 'lab-label', text: 'A toy. Two inputs, two small "neurons", one verdict, ten invented students. It is not a real study of sleep or studying.' }));

  // student sliders
  var studied = el('input', { type: 'range', id: 'l23-st', min: '0', max: '6', step: '0.5', value: '4' });
  var slept = el('input', { type: 'range', id: 'l23-sl', min: '3', max: '10', step: '0.5', value: '7' });
  var stOut = el('output', { 'for': 'l23-st' }), slOut = el('output', { 'for': 'l23-sl' });
  ui.appendChild(el('p', { cls: 'lab-label', text: 'The student you are asking about' }));
  ui.appendChild(el('div', { cls: 'l23-grid' }, [
    el('label', { 'for': 'l23-st', cls: 'lab-label', text: 'Hours studied' }), studied, stOut,
    el('label', { 'for': 'l23-sl', cls: 'lab-label', text: 'Hours slept' }), slept, slOut
  ]));

  // diagram
  var svg = sv('svg', { viewBox: '0 0 440 230', role: 'img', 'aria-label': 'Network diagram.', 'class': 'l23-svg' });
  ui.appendChild(svg);
  var P = { i1: [60, 70], i2: [60, 160], h1: [220, 70], h2: [220, 160], o: [380, 115] };
  var lines = [], labels = [];
  [['i1', 'h1'], ['i2', 'h1'], ['i1', 'h2'], ['i2', 'h2'], ['h1', 'o'], ['h2', 'o']].forEach(function (pair, i) {
    var a = P[pair[0]], b = P[pair[1]];
    var ln = sv('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'var(--ink)', 'stroke-linecap': 'round' });
    svg.appendChild(ln); lines.push(ln);
    var t = stext((a[0] * 0.62 + b[0] * 0.38), (a[1] * 0.62 + b[1] * 0.38) - (i === 1 || i === 2 ? -12 : 6), '', 11, 'var(--accent)');
    t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke', 'var(--paper)'); t.setAttribute('stroke-width', '4');
    svg.appendChild(t); labels.push(t);
  });
  var nodeFill = {};
  Object.keys(P).forEach(function (k) {
    var c = sv('circle', { cx: P[k][0], cy: P[k][1], r: 20, fill: 'var(--paper)', stroke: 'var(--ink)', 'stroke-width': '2.2' });
    svg.appendChild(c);
    nodeFill[k] = c;
  });
  svg.appendChild(stext(P.i1[0], P.i1[1] + 4, 'study', 10, 'var(--ink)'));
  svg.appendChild(stext(P.i2[0], P.i2[1] + 4, 'sleep', 10, 'var(--ink)'));
  svg.appendChild(stext(P.h1[0], P.h1[1] + 4, 'A', 12, 'var(--ink)'));
  svg.appendChild(stext(P.h2[0], P.h2[1] + 4, 'B', 12, 'var(--ink)'));
  var oText = stext(P.o[0], P.o[1] + 4, '', 11, 'var(--ink)');
  svg.appendChild(oText);
  svg.appendChild(stext(60, 205, 'INPUTS', 10, 'var(--muted)'));
  svg.appendChild(stext(220, 205, 'HIDDEN LAYER', 10, 'var(--muted)'));
  svg.appendChild(stext(380, 205, 'VERDICT', 10, 'var(--muted)'));
  svg.appendChild(stext(220, 222, 'Thick line = big weight. Dashed line = negative weight (a vote against).', 10, 'var(--muted)'));

  var verdict = el('p', { cls: 'l23-verdict' });
  var meter = el('div', { cls: 'l23-meter', role: 'presentation' }, [el('div', { cls: 'l23-fill' })]);
  ui.appendChild(verdict);
  ui.appendChild(meter);

  // weight sliders
  var wIn = [], wOut = [];
  ui.appendChild(el('p', { cls: 'lab-label', text: 'Step 1: move any weight dial yourself and watch the verdict and the loss change' }));
  var wGrid = el('div', { cls: 'l23-grid' });
  NAMES.forEach(function (nm, i) {
    var id = 'l23-w' + i;
    var s = el('input', { type: 'range', id: id, min: String(-LIMIT), max: String(LIMIT), step: '0.1', value: String(W[i]) });
    var o = el('output', { 'for': id });
    wGrid.appendChild(el('label', { 'for': id, cls: 'lab-label', text: 'Weight: ' + nm }));
    wGrid.appendChild(s); wGrid.appendChild(o);
    wIn.push(s); wOut.push(o);
  });
  ui.appendChild(wGrid);

  var lossP = el('p', { cls: 'l23-loss' });
  ui.appendChild(lossP);

  var trainBtn = el('button', { type: 'button', cls: 'btn', text: 'Step 2: Train', disabled: 'disabled' });
  var resetBtn = el('button', { type: 'button', cls: 'btn', text: 'Reset dials' });
  ui.appendChild(el('div', { cls: 'lab-row' }, [trainBtn, resetBtn, el('span', { cls: 'lab-label', id: 'l23-hint', text: 'Train unlocks after you move a weight.' })]));
  var hint = ui.querySelector('#l23-hint');

  // loss chart
  var CW = 440, CH = 170, CL = 44, CT = 10, CPW = 380, CPH = 110;
  var chart = sv('svg', { viewBox: '0 0 ' + CW + ' ' + CH, role: 'img', 'aria-label': 'Loss during training. Empty until you press Train.', 'class': 'l23-svg' });
  chart.appendChild(sv('rect', { x: CL, y: CT, width: CPW, height: CPH, fill: 'var(--paper)', stroke: 'var(--rule)', 'stroke-width': '1.5' }));
  chart.appendChild(stext(6, CT + 8, 'LOSS', 10, 'var(--ink)', 'start'));
  chart.appendChild(stext(CL + CPW / 2, CT + CPH + 18, 'TRAINING STEPS', 10, 'var(--ink)', 'middle'));
  var tgtY = CT + CPH - (TARGET / 0.4) * CPH;
  chart.appendChild(sv('line', { x1: CL, x2: CL + CPW, y1: tgtY, y2: tgtY, stroke: 'var(--ok)', 'stroke-width': '1.5', 'stroke-dasharray': '5 4' }));
  chart.appendChild(stext(CL + CPW - 4, tgtY - 4, 'goal: below ' + TARGET, 10, 'var(--ok)', 'end'));
  chart.appendChild(stext(CL - 6, CT + 10, '0.4', 10, 'var(--muted)', 'end'));
  chart.appendChild(stext(CL - 6, CT + CPH, '0', 10, 'var(--muted)', 'end'));
  var lossLine = sv('polyline', { fill: 'none', stroke: 'var(--accent)', 'stroke-width': '2.4', 'stroke-linejoin': 'round' });
  chart.appendChild(lossLine);
  ui.appendChild(chart);

  var tbl = el('details', {}, [el('summary', { text: 'The ten invented students and what the network says about each' })]);
  var tblBody = el('div');
  tbl.appendChild(tblBody);
  ui.appendChild(tbl);

  var moved = false, training = false, finished = false;

  function pct(v) { return Math.round(v * 100); }
  function refresh(announce) {
    var i, f = forward(W, B, +studied.value, +slept.value), L = loss(W, B);
    stOut.textContent = studied.value + ' h'; slOut.textContent = slept.value + ' h';
    for (i = 0; i < 6; i++) {
      wOut[i].textContent = (W[i] >= 0 ? '+' : '') + W[i].toFixed(1);
      wIn[i].value = String(W[i]);
      lines[i].setAttribute('stroke-width', String(Math.max(0.8, Math.min(9, Math.abs(W[i]) * 1.1))));
      lines[i].setAttribute('stroke-dasharray', W[i] < 0 ? '6 5' : '');
      labels[i].textContent = (W[i] >= 0 ? '+' : '') + W[i].toFixed(1);
    }
    nodeFill.h1.setAttribute('stroke-width', String(1.6 + f.h1 * 3.4));
    nodeFill.h2.setAttribute('stroke-width', String(1.6 + f.h2 * 3.4));
    oText.textContent = pct(f.o) + '%';
    var v = 'Verdict for this student (' + studied.value + ' h studied, ' + slept.value + ' h slept): ' + pct(f.o) + '% "feels ready". ' + (f.o >= 0.5 ? 'Reads as ready.' : 'Reads as not ready.');
    verdict.textContent = v;
    meter.firstChild.style.width = pct(f.o) + '%';
    lossP.textContent = 'Loss on the ten students: ' + L.toFixed(3) + ' (0 would be perfect; goal is below ' + TARGET + ').';
    svg.setAttribute('aria-label', 'Network with six weights: ' + W.map(function (w) { return w.toFixed(1); }).join(', ') + '. Verdict ' + pct(f.o) + ' percent ready.');
    // example table
    var rows = DATA.map(function (r) {
      var o = forward(W, B, r[0], r[1]).o;
      return el('tr', {}, [el('td', { text: String(r[0]) }), el('td', { text: String(r[1]) }), el('td', { text: r[2] ? 'felt ready' : 'did not' }), el('td', { text: pct(o) + '%' })]);
    });
    tblBody.textContent = '';
    tblBody.appendChild(el('div', { cls: 'tablewrap' }, [el('table', {}, [
      el('thead', {}, [el('tr', {}, ['Hours studied', 'Hours slept', 'Real answer', 'Network says'].map(function (h) { return el('th', { scope: 'col', text: h }); }))]),
      el('tbody', {}, rows)])]));
    if (announce) api.result(announce + ' ' + v + ' Loss ' + L.toFixed(3) + '.');
    return L;
  }

  function drawLoss(hist) {
    var max = 0.4, pts = hist.map(function (L, i) {
      var x = CL + (hist.length > 1 ? i / (hist.length - 1) : 0) * CPW;
      var y = CT + CPH - Math.min(L, max) / max * CPH;
      return x.toFixed(1) + ',' + y.toFixed(1);
    });
    lossLine.setAttribute('points', pts.join(' '));
  }

  function finishTraining(hist) {
    training = false;
    trainBtn.disabled = !moved;
    var L = refresh('');
    chart.setAttribute('aria-label', 'Loss during training fell from ' + hist[0].toFixed(3) + ' to ' + L.toFixed(3) + '.');
    if (L < TARGET) {
      api.result('Trained. Loss fell from ' + hist[0].toFixed(3) + ' to ' + L.toFixed(3) + ', below the goal of ' + TARGET + '. Look at the weights it chose: nobody typed those in.');
      if (moved && !finished) { finished = true; api.complete({ startLoss: +hist[0].toFixed(3), endLoss: +L.toFixed(3) }); }
    } else {
      api.result('Training got stuck at loss ' + L.toFixed(3) + '. Dials pushed far to one extreme can leave the network on a flat patch where nothing improves. Press "Reset dials" or nudge a few dials toward zero, then train again.');
    }
  }

  function train() {
    if (training) return;
    if (!moved) { api.result('Move at least one weight dial first.'); return; }
    training = true; trainBtn.disabled = true;
    var hist = [loss(W, B)], step = 0, CHUNK = 4;
    drawLoss(hist);
    function run(n) {
      var i;
      for (i = 0; i < n && step < MAX_STEPS; i++) { trainStep(W, B); step++; }
      hist.push(loss(W, B));
      drawLoss(hist);
      return hist[hist.length - 1] < TARGET * 0.8 || step >= MAX_STEPS;
    }
    if (api.reducedMotion) {
      while (!run(CHUNK)) { /* keep going */ }
      finishTraining(hist);
      return;
    }
    api.result('Training...');
    function frame() {
      var finishedNow = run(CHUNK);
      refresh('');
      if (finishedNow) { finishTraining(hist); return; }
      window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  wIn.forEach(function (s, i) {
    s.addEventListener('input', function () {
      if (training) { s.value = String(W[i]); return; }
      W[i] = +s.value;
      moved = true; trainBtn.disabled = false;
      hint.textContent = 'Train is unlocked. Press it when you are ready.';
      refresh('Weight "' + NAMES[i] + '" is now ' + W[i].toFixed(1) + '.');
    });
  });
  [studied, slept].forEach(function (s) { s.addEventListener('input', function () { refresh(''); }); });
  trainBtn.addEventListener('click', train);
  resetBtn.addEventListener('click', function () {
    if (training) return;
    W = START_W.slice(); B = START_B.slice();
    lossLine.setAttribute('points', '');
    refresh('Dials reset.');
  });

  refresh('');
  api.result('Move a weight dial. The verdict and the loss change live.');
});
