/* Lab 8.3 The Footprint Reality Check: sourced per-prompt estimates, their ranges, and why they disagree.
   Every number below was read on the linked page in November 2026. There is deliberately no "your chat cost X" calculator. */
AWO.registerLab('8.3', function (ui, api) {
  'use strict';

  var ACCESSED = 'November 2026';
  var SRC = {
    google: { name: 'Google Cloud blog, “How much energy does Google’s AI use? We did the math” (Aug 21, 2025)', url: 'https://cloud.google.com/blog/products/infrastructure/measuring-the-environmental-impact-of-ai-inference' },
    openai: { name: 'Sam Altman, “The Gentle Singularity” (blog post, 2025)', url: 'https://blog.samaltman.com/the-gentle-singularity' },
    epoch: { name: 'Epoch AI, “How much energy does ChatGPT use?” (Feb 7, 2025)', url: 'https://epoch.ai/gradient-updates/how-much-energy-does-chatgpt-use' },
    li: { name: 'Li et al., “Making AI Less Thirsty” (arXiv v5, Mar 2025; Communications of the ACM)', url: 'https://arxiv.org/abs/2304.03271' },
    mistral: { name: 'Simon Willison’s summary of Mistral’s life-cycle analysis (Jul 2025)', url: 'https://simonwillison.net/2025/Jul/22/mistral-environmental-standard/' }
  };

  // who: company | indep | peer.  scope: chips | system | wide | unstated.
  var DATA = [
    { m: 'energy', id: 'g1', name: 'Google, chips only', v: 0.10, who: 'company', scope: 'chips', src: 'google',
      note: 'Median Gemini text prompt, counting only the chips doing the math. Google itself calls this count “optimistic at best.”' },
    { m: 'energy', id: 'g2', name: 'Google, full system', v: 0.24, who: 'company', scope: 'system', src: 'google',
      note: 'Median Gemini text prompt (May 2025 data). Adds idle machines kept ready, host computers and memory, and data center cooling and power overhead. Google says the figures are not independently verified.' },
    { m: 'energy', id: 'o1', name: 'OpenAI CEO, average query', v: 0.34, who: 'company', scope: 'unstated', src: 'openai',
      note: 'Stated in a blog post as the average ChatGPT query. The post does not say what is counted or how it was measured.' },
    { m: 'energy', id: 'e1', name: 'Epoch AI, typical GPT-4o query', v: 0.3, lo: 0.1, hi: 4, who: 'indep', scope: 'system', src: 'epoch', epoch: true,
      note: 'An outside estimate built from assumed model size, hardware, and a 500-token answer. Epoch’s own range under different assumptions: about 0.1 to 4 Wh.' },
    { m: 'energy', id: 'd1', name: 'Older estimate (2023)', v: 3, who: 'indep', scope: 'system', src: 'epoch',
      note: 'The widely quoted “3 watt-hours” figure, as described by Epoch AI. Epoch says it assumed much longer answers and older chips, and now considers it about ten times too high for typical queries.' },
    { m: 'energy', id: 'l1', name: 'Li et al., assumed input', v: 4, who: 'peer', scope: 'system', src: 'li',
      note: 'Not a measurement: the paper assumes 0.004 kWh of server energy per medium-length request, calls that conservative, and says real use could be several times higher.' },

    { m: 'water', id: 'wg1', name: 'Google, chips only', v: 0.12, who: 'company', scope: 'chips', src: 'google',
      note: 'The narrower of Google’s two counts for a median Gemini text prompt.' },
    { m: 'water', id: 'wg2', name: 'Google, full system', v: 0.26, who: 'company', scope: 'system', src: 'google',
      note: 'Water consumed for cooling at the data center, per median Gemini text prompt. Does not count water used by power plants.' },
    { m: 'water', id: 'wo1', name: 'OpenAI CEO, average query', v: 0.32, who: 'company', scope: 'unstated', src: 'openai',
      note: 'The post says 0.000085 gallons (about one fifteenth of a teaspoon); converted here to milliliters. What is counted is not stated.' },
    { m: 'water', id: 'wl1', name: 'Li et al., U.S. average', v: 16.9, who: 'peer', scope: 'wide', src: 'li',
      note: 'Includes water evaporated for cooling plus water used to generate the electricity, and it rests on the 4 Wh assumption above. The paper’s headline is about 500 mL per 10 to 50 medium responses, depending on where and when the model runs.' },
    { m: 'water', id: 'wm1', name: 'Mistral, life-cycle analysis', v: 45, who: 'company', scope: 'wide', src: 'mistral',
      note: 'The marginal impact of one 400-token reply from Mistral’s assistant in a life-cycle analysis, excluding users’ own devices. Training is counted separately, so this is not a like-for-like comparison with the others.' }
  ];
  var EPOCH_LEN = {
    typ: { v: 0.3, lo: 0.1, hi: 4, name: 'Epoch AI, typical GPT-4o query', extra: '' },
    '10k': { v: 2.5, name: 'Epoch AI, 10,000-token input', extra: ' Here the question includes a pasted document of about 10,000 tokens.' },
    '100k': { v: 40, name: 'Epoch AI, 100,000-token input', extra: ' Here the question includes a very long document of about 100,000 tokens ("almost 40 Wh" in the article).' }
  };

  var WHO = { company: 'Company-reported', indep: 'Independent estimate', peer: 'Peer-reviewed paper' };
  var SCOPE = { chips: 'Counts: chips only', system: 'Counts: whole serving system', wide: 'Counts: wider (power plant water or life cycle)', unstated: 'Counts: not stated' };
  var SCOPE_LABEL = { any: 'Any (show all)', chips: 'Just the chips doing the math', system: 'The whole serving system', wide: 'Wider: power plants or life cycle', unstated: 'The source does not say' };

  var st = { m: 'energy', who: { company: true, indep: true, peer: true }, scope: 'any', len: 'typ' };
  var seen = {}, seenN = 0, panelOpened = false, done = false;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    if (attrs) for (k in attrs) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function fmt(v) { if (v >= 10) return String(Math.round(v * 10) / 10).replace(/\.0$/, ''); if (v >= 1) return String(Math.round(v * 100) / 100); return String(Math.round(v * 100) / 100); }

  ui.appendChild(el('p', null, [
    el('b', { text: 'READ THIS FIRST. ' }),
    'This lab does not tell you what your chat cost, because nobody can say that reliably. It shows the published estimates for one ordinary text prompt, lets you change what you count, and shows how far apart the numbers land. All of them were read on the linked pages in ' + ACCESSED + ', and all of them may be out of date by the time you read this.'
  ]));

  // ---- controls ----
  var controls = el('div');
  ui.appendChild(controls);

  var selMeasure = el('select', { id: 'f83-measure', 'aria-label': 'What to measure' });
  [['energy', 'Electricity per text prompt (watt-hours, Wh)'], ['water', 'Water per text prompt (milliliters, mL)']].forEach(function (o) {
    selMeasure.appendChild(el('option', { value: o[0], text: o[1] }));
  });
  selMeasure.addEventListener('change', function () { st.m = selMeasure.value; render(true); });
  controls.appendChild(el('div', { class: 'lab-row' }, [el('label', { for: 'f83-measure', class: 'lab-label', text: 'Measure' }), selMeasure]));

  var fsWho = el('fieldset', { class: 'f83-fs' }, [el('legend', { class: 'lab-label', text: 'Who produced the number' })]);
  var whoBoxes = {};
  Object.keys(WHO).forEach(function (k) {
    var cb = el('input', { type: 'checkbox', id: 'f83-who-' + k }); cb.checked = true;
    cb.addEventListener('change', function () { st.who[k] = cb.checked; render(true); });
    whoBoxes[k] = cb;
    fsWho.appendChild(el('label', { for: 'f83-who-' + k, class: 'f83-opt' }, [cb, ' ' + WHO[k]]));
  });
  controls.appendChild(fsWho);

  var fsScope = el('fieldset', { class: 'f83-fs' }, [el('legend', { class: 'lab-label', text: 'What is counted' })]);
  var scopeRadios = {};
  Object.keys(SCOPE_LABEL).forEach(function (k) {
    var r = el('input', { type: 'radio', name: 'f83-scope', id: 'f83-scope-' + k, value: k }); if (k === 'any') r.checked = true;
    r.addEventListener('change', function () { if (r.checked) { st.scope = k; render(true); } });
    scopeRadios[k] = r;
    fsScope.appendChild(el('label', { for: 'f83-scope-' + k, class: 'f83-opt' }, [r, ' ' + SCOPE_LABEL[k]]));
  });
  controls.appendChild(fsScope);

  var fsLen = el('fieldset', { class: 'f83-fs' }, [el('legend', { class: 'lab-label', text: 'How long is the question? (changes only the Epoch AI energy estimate, the only source that gave long-input figures)' })]);
  var lenRadios = {};
  [['typ', 'An ordinary chat message'], ['10k', 'A pasted document (about 10,000 tokens)'], ['100k', 'A very long document (about 100,000 tokens)']].forEach(function (o) {
    var r = el('input', { type: 'radio', name: 'f83-len', id: 'f83-len-' + o[0], value: o[0] }); if (o[0] === 'typ') r.checked = true;
    r.addEventListener('change', function () { if (r.checked) { st.len = o[0]; render(true); } });
    lenRadios[o[0]] = r;
    fsLen.appendChild(el('label', { for: 'f83-len-' + o[0], class: 'f83-opt' }, [r, ' ' + o[1]]));
  });
  controls.appendChild(fsLen);

  // presets
  var presetRow = el('div', { class: 'lab-row', role: 'group', 'aria-label': 'Quick assumption sets' });
  presetRow.appendChild(el('span', { class: 'lab-label', text: 'Quick sets' }));
  function setState(m, who, scope, len) {
    st.m = m; st.who = { company: who.indexOf('company') >= 0, indep: who.indexOf('indep') >= 0, peer: who.indexOf('peer') >= 0 }; st.scope = scope; st.len = len;
    syncControls(); render(true);
  }
  [
    ['Company numbers only', function () { setState(st.m, ['company'], 'any', 'typ'); }],
    ['Outside estimates only', function () { setState(st.m, ['indep', 'peer'], 'any', 'typ'); }],
    ['Narrowest count', function () { setState(st.m, ['company', 'indep', 'peer'], 'chips', 'typ'); }],
    ['Widest count', function () { setState(st.m, ['company', 'indep', 'peer'], st.m === 'water' ? 'wide' : 'system', 'typ'); }],
    ['Long document', function () { setState('energy', ['company', 'indep', 'peer'], 'any', '100k'); }]
  ].forEach(function (p) {
    var b = el('button', { type: 'button', class: 'btn', text: p[0] }); b.addEventListener('click', p[1]); presetRow.appendChild(b);
  });
  controls.appendChild(presetRow);

  function syncControls() {
    selMeasure.value = st.m;
    Object.keys(whoBoxes).forEach(function (k) { whoBoxes[k].checked = !!st.who[k]; });
    Object.keys(scopeRadios).forEach(function (k) { scopeRadios[k].checked = (st.scope === k); });
    Object.keys(lenRadios).forEach(function (k) { lenRadios[k].checked = (st.len === k); });
  }

  // ---- output ----
  var summary = el('p', { class: 'f83-summary' });
  var plot = el('div', { class: 'f83-plot' });
  var progress = el('p', { class: 'f83-progress' });
  ui.appendChild(el('p', { class: 'lab-label', text: 'What the published numbers say under these assumptions' }));
  ui.appendChild(summary);
  ui.appendChild(plot);

  var why = el('div', { class: 'f83-why', id: 'f83-why', hidden: 'hidden' });
  var bWhy = el('button', { type: 'button', class: 'btn', 'aria-expanded': 'false', 'aria-controls': 'f83-why', text: 'Why do the numbers differ?' });
  bWhy.addEventListener('click', function () {
    var open = why.hasAttribute('hidden');
    if (open) { why.removeAttribute('hidden'); panelOpened = true; } else why.setAttribute('hidden', 'hidden');
    bWhy.setAttribute('aria-expanded', open ? 'true' : 'false');
    bWhy.textContent = open ? 'Hide the explanation' : 'Why do the numbers differ?';
    check(); progressText();
  });
  ui.appendChild(el('div', { class: 'lab-row' }, [bWhy]));
  ui.appendChild(why);
  [
    ['Different things are counted.', 'Chips only, the whole serving system, the power plant, or the entire life cycle are four different questions. Google’s own two counts differ by more than a factor of two.'],
    ['Different words for “a query.”', 'A median, an average, and a typical query are not the same number, and a short question is not a 100,000-token document. Epoch AI’s estimate grows from about 0.3 Wh to about 40 Wh as the input grows.'],
    ['Different models and hardware.', 'Model size, chips, and how busy the machines are all move the answer, and the labs mostly do not publish them. Outside estimates have to assume them.'],
    ['Measured versus assumed.', 'Company figures are reported by the company, and Google says its own are not independently verified. Outside estimates start from assumptions, and the older and larger numbers often assumed longer answers and older chips.'],
    ['Water is slippery.', 'Water used for cooling on site and water used to make electricity are different totals, and the second depends on the local power grid and the weather. “Withdrawn” and “consumed” are also different.'],
    ['Training versus answering.', 'Per-prompt figures mostly cover answering. Training a model is a large one-time cost that nobody agrees how to spread across prompts.'],
    ['Everything changes.', 'Google reports its median prompt energy fell about 33 times in one year. Numbers from 2023 may describe a world that no longer exists.']
  ].forEach(function (p) { why.appendChild(el('p', null, [el('b', { text: p[0] + ' ' }), p[1]])); });

  var ctx = el('p', { class: 'f83-ctx' }, [
    el('b', { text: 'Zoom out. ' }),
    'The International Energy Agency estimates all data centres together used about 415 TWh of electricity in 2024 (about 1.5% of the world’s electricity) and projects about 945 TWh by 2030 in its base case, with real uncertainty about how much people will use AI. That covers every data centre job, not only chatbots. Source: ',
    el('a', { href: 'https://www.scientificamerican.com/article/ai-will-drive-doubling-of-data-center-energy-demand-by-2030/', text: 'Scientific American, reporting the IEA’s “Energy and AI” report (2025)' }),
    ', accessed ' + ACCESSED + '.'
  ]);
  ui.appendChild(ctx);
  ui.appendChild(progress);

  // ---- logic ----
  function currentPoints() {
    var pts = [];
    DATA.forEach(function (d) {
      if (d.m !== st.m) return;
      if (!st.who[d.who]) return;
      if (st.scope !== 'any' && d.scope !== st.scope) return;
      var p = {}, k; for (k in d) p[k] = d[k];
      if (d.epoch) { var e = EPOCH_LEN[st.len]; p.v = e.v; p.lo = e.lo; p.hi = e.hi; p.name = e.name; p.note = d.note + e.extra; if (st.len !== 'typ') { p.note = 'An outside estimate built from assumed model size and hardware, for a long input.' + e.extra; } }
      pts.push(p);
    });
    pts.sort(function (a, b) { return a.v - b.v; });
    return pts;
  }

  var LO = Math.log(0.05), HI = Math.log(100);
  function pos(v) { return Math.max(0, Math.min(100, (Math.log(v) - LO) / (HI - LO) * 100)); }
  var unit = function () { return st.m === 'energy' ? 'Wh' : 'mL'; };

  function render(userChange) {
    var pts = currentPoints();
    plot.textContent = '';
    if (!pts.length) {
      summary.textContent = 'No published number fits these assumptions. That is not a bug: it means nobody has published one that matches, at least not in the sources read for this lab.';
    } else {
      var lo = pts[0].v, hi = pts[pts.length - 1].v;
      pts.forEach(function (p) { if (p.lo !== undefined && p.lo < lo) lo = p.lo; if (p.hi !== undefined && p.hi > hi) hi = p.hi; });
      if (pts.length === 1 && lo === hi) summary.textContent = 'One number fits: ' + fmt(pts[0].v) + ' ' + unit() + ' per prompt.';
      else summary.textContent = 'Range across ' + pts.length + ' published number' + (pts.length === 1 ? '' : 's') + ': ' + fmt(lo) + ' to ' + fmt(hi) + ' ' + unit() + ' per prompt, a spread of about ' + (Math.round(hi / lo) >= 2 ? Math.round(hi / lo) + '×' : 'under 2×') + '. Not a prediction, a spread.';
    }
    // axis
    var axis = el('div', { class: 'f83-axis', 'aria-hidden': 'true' });
    [0.1, 1, 10, 100].forEach(function (t) {
      var tk = el('span', { class: 'f83-tick', text: String(t) }); tk.style.left = pos(t) + '%'; if (t === 100) tk.style.transform = 'translateX(-100%)'; axis.appendChild(tk);
    });
    plot.appendChild(el('p', { class: 'f83-scalenote', text: 'Log scale, each gridline is 10× the one before, in ' + unit() + ' per prompt.' }));
    plot.appendChild(axis);
    pts.forEach(function (p) {
      var row = el('div', { class: 'f83-row' });
      var head = el('p', { class: 'f83-head' }, [el('b', { text: p.name + ': ' + fmt(p.v) + ' ' + unit() }), (p.lo !== undefined ? ' (their range ' + fmt(p.lo) + ' to ' + fmt(p.hi) + ')' : '')]);
      var track = el('div', { class: 'f83-track', 'aria-hidden': 'true' });
      if (p.lo !== undefined) { var wh = el('span', { class: 'f83-whisker' }); wh.style.left = pos(p.lo) + '%'; wh.style.width = (pos(p.hi) - pos(p.lo)) + '%'; track.appendChild(wh); }
      var mk = el('span', { class: 'f83-mark' }); mk.style.left = pos(p.v) + '%'; track.appendChild(mk);
      var tags = el('p', { class: 'f83-tags' }, [WHO[p.who] + ' · ' + SCOPE[p.scope] + ' · ', el('a', { href: SRC[p.src].url, text: SRC[p.src].name }), ', accessed ' + ACCESSED]);
      row.appendChild(head); row.appendChild(track); row.appendChild(tags); row.appendChild(el('p', { class: 'f83-note', text: p.note }));
      plot.appendChild(row);
    });

    if (userChange !== false) {
      var key = JSON.stringify([st.m, st.who.company, st.who.indep, st.who.peer, st.scope, st.m === 'energy' ? st.len : 'n']);
      if (!seen[key] && pts.length) { seen[key] = true; seenN++; }
    }
    progressText();
    api.result((pts.length ? summary.textContent : 'No published number fits these assumptions.') + ' Assumption sets viewed: ' + seenN + ' (goal: 3).');
    check();
  }

  function progressText() {
    progress.textContent = 'Progress: ' + seenN + ' different assumption sets viewed (goal: 3). Explanation panel ' + (panelOpened ? 'opened' : 'not opened yet') + '.';
  }
  function check() {
    if (!done && seenN >= 3 && panelOpened) { done = true; api.complete({ sets: seenN }); }
  }

  syncControls();
  render(true);
});
