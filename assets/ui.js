/* Site-wide UI: Ctrl+K search, reading and accessibility settings, read aloud.
   Preferences live in their own key (awo:prefs), separate from progress. Nothing leaves the device. */
(function () {
  'use strict';

  var M = { base: '' };
  try { M = JSON.parse(document.getElementById('awo-manifest').textContent); } catch (e) { /* defaults */ }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var root = document.documentElement;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    for (k in (attrs || {})) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  /* ================= preferences ================= */
  var PKEY = 'awo:prefs', prefs = {};
  function loadPrefs() {
    try { prefs = JSON.parse(localStorage.getItem(PKEY) || '{}') || {}; } catch (e) { prefs = {}; }
    if (prefs.acc && currentPresetId() === null) delete prefs.acc; /* only the presets are offered now */
  }
  function currentPresetId() { for (var i = 0; i < PRESETS.length; i++) { var p = PRESETS[i]; if (p.acc && prefs.acc && p.acc.l[0] === prefs.acc.l[0]) return p.id; } return null; }
  function savePrefs() { try { localStorage.setItem(PKEY, JSON.stringify(prefs)); } catch (e) { /* storage blocked: preferences last for this page view */ } }

  function darkNow() {
    if (prefs.theme === 'dark' || prefs.theme === 'hc') return true;
    if (prefs.theme === 'light') return false;
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function setAttr(n, v) { if (v == null) root.removeAttribute(n); else root.setAttribute(n, v); }
  function setVar(n, v) { if (v == null || v === '') root.style.removeProperty(n); else root.style.setProperty(n, v); }

  function applyPrefs() {
    setAttr('data-theme', prefs.theme && prefs.theme !== 'auto' ? prefs.theme : null);
    setAttr('data-font', prefs.font && prefs.font !== 'default' ? prefs.font : null);
    setAttr('data-motion', prefs.motion === 'off' ? 'off' : null);
    setVar('--fs', prefs.size);
    setVar('--lhm', prefs.lh);
    setVar('--ls', prefs.ls ? prefs.ls + 'em' : null);
    setVar('--measure', prefs.width ? prefs.width + 'rem' : null);
    var a = prefs.acc && prefs.theme !== 'hc' ? (darkNow() ? prefs.acc.d : prefs.acc.l) : null;
    setVar('--accent', a ? a[0] : null);
    setVar('--accent-fill', a ? a[1] : null);
  }

  var PRESETS = [
    { id: 'herbal', name: 'Herbal green', hex: '#4F9D6B', acc: null },
    { id: 'teal', name: 'Teal', hex: '#2A94B0', acc: { l: ['#0E7490', '#2A94B0'], d: ['#7DD3E8', '#7DD3E8'] } },
    { id: 'blue', name: 'Blue', hex: '#3C82D6', acc: { l: ['#1D5FB4', '#3C82D6'], d: ['#8FBAF2', '#8FBAF2'] } },
    { id: 'amber', name: 'Amber', hex: '#B87A0A', acc: { l: ['#8A5A00', '#B87A0A'], d: ['#F2C265', '#F2C265'] } },
    { id: 'rose', name: 'Rose', hex: '#D1547A', acc: { l: ['#B02A52', '#D1547A'], d: ['#F59BB5', '#F59BB5'] } },
    { id: 'graphite', name: 'Graphite', hex: '#6B7378', acc: { l: ['#3D4348', '#6B7378'], d: ['#C9CED1', '#C9CED1'] } }
  ];

  /* ================= dialogs ================= */
  var lastOpener = null;
  function makeDialog(id, title, cls) {
    var d = el('dialog', { id: id, class: 'dlg ' + (cls || ''), 'aria-labelledby': id + '-t' });
    var head = el('div', { class: 'dlg-head' }, [
      el('h2', { class: 'dlg-title', id: id + '-t', text: title }),
      el('button', { type: 'button', class: 'dlg-x', 'aria-label': 'Close', text: '×' })
    ]);
    $('.dlg-x', head).addEventListener('click', function () { d.close(); });
    var body = el('div', { class: 'dlg-body' });
    d.appendChild(head); d.appendChild(body);
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    document.body.appendChild(d);
    return { d: d, body: body };
  }
  function openDialog(d, opener) {
    lastOpener = opener || document.activeElement;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  }

  /* ================= search ================= */
  var SX = null, index = null, indexState = 'idle', results = [], active = -1;

  function buildSearch() {
    var dlg = makeDialog('search-dlg', 'Search the whole site');
    var input = el('input', { type: 'search', class: 'sx-input', id: 'sx-q', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'sx-list', 'aria-autocomplete': 'list', 'aria-label': 'Search every chapter, the glossary, sources, and the teachers page', placeholder: 'Search any word', autocomplete: 'off', spellcheck: 'false' });
    var meta = el('p', { class: 'sx-meta', id: 'sx-meta', role: 'status', 'aria-live': 'polite' });
    var list = el('ul', { class: 'sx-list', id: 'sx-list', role: 'listbox', 'aria-label': 'Search results' });
    var hint = el('p', { class: 'sx-hint', text: 'Up and Down to move, Enter to open, Esc to close.' });
    dlg.body.appendChild(input); dlg.body.appendChild(meta); dlg.body.appendChild(list); dlg.body.appendChild(hint);
    SX = { dlg: dlg.d, input: input, meta: meta, list: list };

    var t = 0;
    input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(runSearch, 80); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); go(active >= 0 ? active : 0); }
    });
    list.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (a) { e.preventDefault(); go(+a.getAttribute('data-i')); }
    });
  }

  function loadIndex(cb) {
    if (indexState === 'ready') return cb();
    if (indexState === 'loading') return;
    indexState = 'loading';
    SX.meta.textContent = 'Loading the search index...';
    fetch((M.base || '') + '/assets/search-index.json').then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (d) { index = d.map(function (e) { e.l = (e.t + ' ' + e.s + ' ' + e.c).toLowerCase(); e.tl = e.t.toLowerCase(); return e; }); indexState = 'ready'; cb(); })
      .catch(function () { indexState = 'idle'; SX.meta.textContent = 'The search index could not be loaded. Reload the page and try again.'; });
  }

  function words(q) { return q.toLowerCase().replace(/[^\p{L}\p{N}'\s-]+/gu, ' ').split(/\s+/).filter(Boolean); }

  function runSearch() {
    var q = SX.input.value.trim();
    SX.list.textContent = ''; results = []; active = -1;
    SX.input.setAttribute('aria-expanded', 'false'); SX.input.removeAttribute('aria-activedescendant');
    if (!q) { SX.meta.textContent = ''; return; }
    if (indexState !== 'ready') { loadIndex(runSearch); return; }
    var toks = words(q), ql = q.toLowerCase();
    if (!toks.length) { SX.meta.textContent = 'Type a word or two.'; return; }
    var scored = [], partial = [];
    index.forEach(function (e) {
      var hit = 0, sc = 0;
      toks.forEach(function (t) {
        var i = e.l.indexOf(t);
        if (i > -1) {
          hit++; sc += 1;
          if (new RegExp('(^|[^\\p{L}\\p{N}])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^\\p{L}\\p{N}]|$)', 'u').test(e.l)) sc += 2;
        }
      });
      if (!hit) return;
      if (e.tl.indexOf(ql) > -1) sc += 6;
      if (e.h) sc += 5;
      if (e.s && e.s.toLowerCase().indexOf(ql) > -1) sc += 2;
      toks.forEach(function (t) { var n = e.tl.split(t).length - 1; if (n > 1) sc += Math.min(3, n - 1); });  /* repeated mentions */
      sc += Math.max(0, 2 - e.t.length / 220);                                                                /* dense, short blocks */
      if (e.u.split('#')[0] === location.pathname) sc += 1.5;                                                  /* the page you are on */
      (hit === toks.length ? scored : partial).push({ e: e, s: sc });
    });
    var exact = scored.length > 0, arr = exact ? scored : partial;
    arr.sort(function (a, b) { return b.s - a.s; });
    results = arr.slice(0, 40).map(function (x) { return x.e; });
    if (!results.length) { SX.meta.textContent = 'Nothing matches “' + q + '”. Try a different word.'; return; }
    SX.meta.textContent = (exact ? '' : 'No page has all your words. Showing partial matches. ') + arr.length + ' result' + (arr.length === 1 ? '' : 's') + (arr.length > 40 ? ', showing the top 40' : '') + '.';
    results.forEach(function (e, i) {
      var a = el('a', { href: e.u, 'data-i': i, tabindex: '-1' }, [
        el('span', { class: 'sx-where', text: e.c + (e.s && e.s !== e.t ? ' › ' + e.s : '') }),
        snippet(e.t, toks)
      ]);
      SX.list.appendChild(el('li', { class: 'sx-item', role: 'option', id: 'sx-i' + i, 'aria-selected': 'false' }, [a]));
    });
    SX.input.setAttribute('aria-expanded', 'true');
    setActive(0);
  }

  function snippet(text, toks) {
    var low = text.toLowerCase(), first = -1;
    toks.forEach(function (t) { var i = low.indexOf(t); if (i > -1 && (first < 0 || i < first)) first = i; });
    var start = Math.max(0, first - 70), end = Math.min(text.length, start + 190);
    var seg = text.slice(start, end), segLow = seg.toLowerCase(), marks = [];
    toks.forEach(function (t) { var from = 0, i; while ((i = segLow.indexOf(t, from)) > -1) { marks.push([i, i + t.length]); from = i + t.length; } });
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var out = el('span', { class: 'sx-snip' }), pos = 0;
    if (start > 0) out.appendChild(document.createTextNode('…'));
    marks.forEach(function (m) {
      if (m[0] < pos) return;
      out.appendChild(document.createTextNode(seg.slice(pos, m[0])));
      out.appendChild(el('mark', { text: seg.slice(m[0], m[1]) }));
      pos = m[1];
    });
    out.appendChild(document.createTextNode(seg.slice(pos)));
    if (end < text.length) out.appendChild(document.createTextNode('…'));
    return out;
  }

  function setActive(i) {
    var items = $$('.sx-item', SX.list);
    if (active >= 0 && items[active]) { items[active].setAttribute('aria-selected', 'false'); $('a', items[active]).classList.remove('on'); }
    active = i;
    if (i >= 0 && items[i]) {
      items[i].setAttribute('aria-selected', 'true'); $('a', items[i]).classList.add('on');
      SX.input.setAttribute('aria-activedescendant', items[i].id);
      items[i].scrollIntoView({ block: 'nearest' });
    }
  }
  function move(d) { if (!results.length) return; setActive((active + d + results.length) % results.length); }
  function go(i) {
    var e = results[i];
    if (!e) return;
    var here = location.pathname + location.search;
    var target = e.u.split('#')[0];
    SX.dlg.close();
    if (target === location.pathname || target === here) { location.hash = e.u.indexOf('#') > -1 ? e.u.split('#')[1] : ''; }
    else location.href = e.u;
  }
  function openSearch(opener) {
    if (!SX) buildSearch();
    openDialog(SX.dlg, opener);
    SX.input.focus(); SX.input.select();
    if (indexState === 'idle') loadIndex(runSearch);
  }

  /* ================= read aloud ================= */
  var ra = { queue: [], i: 0, playing: false, rate: 1, supported: 'speechSynthesis' in window };
  function raBlocks() {
    var main = $('#main'); if (!main) return [];
    return $$('h1, h2, h3, p, li, figcaption, summary', main).filter(function (n) {
      if (n.closest('.lab-ui, .check, .complete, nav, .pop, .tc-actions, .sr, .gl-list') ) return false;
      if (n.closest('#trophy')) return false;
      return n.textContent.trim().length > 1;
    });
  }
  function raText(n) {
    var c = n.cloneNode(true);
    $$('.pop, .sr, svg', c).forEach(function (x) { x.remove(); });
    return c.textContent.replace(/\s+/g, ' ').trim();
  }
  function raStatus(t) { var s = $('#ra-status'); if (s) s.textContent = t; }
  function raClear() { $$('.reading').forEach(function (n) { n.classList.remove('reading'); }); }
  function raSpeak() {
    if (!ra.playing || ra.i >= ra.queue.length) { ra.playing = false; raClear(); raStatus(ra.i >= ra.queue.length && ra.queue.length ? 'Finished.' : 'Stopped.'); return; }
    var n = ra.queue[ra.i];
    raClear(); n.classList.add('reading');
    var r = n.getBoundingClientRect();
    if (r.top < 90 || r.bottom > window.innerHeight - 20) n.scrollIntoView({ block: 'center', behavior: root.getAttribute('data-motion') === 'off' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth' });
    var u = new SpeechSynthesisUtterance(raText(n));
    u.rate = ra.rate; u.lang = document.documentElement.lang || 'en';
    var myI = ra.i;
    u.onend = function () { if (ra.playing && ra.i === myI) { ra.i++; raSpeak(); } };
    u.onerror = function (e) { if (e.error === 'canceled' || e.error === 'interrupted') return; ra.playing = false; raStatus('Read aloud stopped: this browser could not speak.'); };
    window.speechSynthesis.speak(u);
  }
  function raStart() {
    if (!ra.supported) { raStatus('This browser does not support reading aloud.'); return; }
    window.speechSynthesis.cancel();
    ra.queue = raBlocks();
    ra.i = 0;
    for (var k = 0; k < ra.queue.length; k++) { if (ra.queue[k].getBoundingClientRect().bottom > 80) { ra.i = k; break; } }
    ra.playing = true; raStatus('Reading from here.'); raSpeak();
  }
  function raPause() {
    if (!ra.playing) return;
    ra.playing = false; window.speechSynthesis.cancel(); raStatus('Paused. Press Resume to continue.');
  }
  function raResume() {
    if (!ra.queue.length || ra.i >= ra.queue.length) return raStart();
    ra.playing = true; raStatus('Reading.'); raSpeak();
  }
  function raStop() { ra.playing = false; ra.queue = []; ra.i = 0; if (ra.supported) window.speechSynthesis.cancel(); raClear(); raStatus('Stopped.'); }

  /* ================= settings panel ================= */
  var ST = null;
  function seg(group, opts, current, onPick) {
    var wrap = el('div', { class: 'seg', role: 'group', 'aria-label': group });
    opts.forEach(function (o) {
      var b = el('button', { type: 'button', class: 'btn', 'aria-pressed': String(o.v === current), text: o.t });
      b.addEventListener('click', function () {
        $$('.btn', wrap).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true'); onPick(o.v);
      });
      wrap.appendChild(b);
    });
    return wrap;
  }
  function group(title, kids) { var f = el('fieldset', { class: 'st-group' }, [el('legend', { text: title })]); kids.forEach(function (k) { f.appendChild(k); }); return f; }
  function note(t) { return el('p', { class: 'st-note', text: t }); }
  function set(k, v) { if (v === null || v === undefined || v === '') delete prefs[k]; else prefs[k] = v; savePrefs(); applyPrefs(); }

  function currentPreset() {
    if (!prefs.acc) return 'herbal';
    for (var i = 0; i < PRESETS.length; i++) { var p = PRESETS[i]; if (p.acc && p.acc.l[0] === prefs.acc.l[0]) return p.id; }
    return 'herbal';
  }

  function buildSettings() {
    var dlg = makeDialog('settings-dlg', 'Reading and accessibility settings', 'right');
    var b = dlg.body;

    b.appendChild(group('Theme', [
      seg('Theme', [{ t: 'Auto', v: 'auto' }, { t: 'Light', v: 'light' }, { t: 'Dark', v: 'dark' }, { t: 'High contrast', v: 'hc' }], prefs.theme || 'auto', function (v) { set('theme', v === 'auto' ? null : v); }),
      note('Auto follows your device. High contrast is white on black and ignores the accent color.')
    ]));

    var size = el('input', { type: 'range', min: '85', max: '170', step: '5', id: 'st-size', 'aria-label': 'Text size in percent' });
    size.value = Math.round((prefs.size || 1) * 100);
    var sizeOut = el('output', { for: 'st-size', text: size.value + '%' });
    size.addEventListener('input', function () { sizeOut.textContent = size.value + '%'; set('size', +size.value === 100 ? null : +size.value / 100); });
    b.appendChild(group('Text size', [el('div', { class: 'st-range' }, [size, sizeOut])]));

    b.appendChild(group('Spacing', [
      el('p', { class: 'st-note', text: 'Line spacing' }),
      seg('Line spacing', [{ t: 'Tight', v: 0.9 }, { t: 'Normal', v: 1 }, { t: 'Roomy', v: 1.15 }, { t: 'Extra', v: 1.3 }], prefs.lh || 1, function (v) { set('lh', v === 1 ? null : v); }),
      el('p', { class: 'st-note', text: 'Letter spacing' }),
      seg('Letter spacing', [{ t: 'Normal', v: 0 }, { t: 'Wide', v: 0.03 }, { t: 'Wider', v: 0.06 }], prefs.ls || 0, function (v) { set('ls', v || null); }),
      el('p', { class: 'st-note', text: 'Reading width' }),
      seg('Reading width', [{ t: 'Narrow', v: 34 }, { t: 'Standard', v: 42 }, { t: 'Wide', v: 52 }], prefs.width || 42, function (v) { set('width', v === 42 ? null : v); })
    ]));

    b.appendChild(group('Reading font', [
      seg('Reading font', [{ t: 'Default', v: 'default' }, { t: 'Hyperlegible', v: 'hyper' }, { t: 'OpenDyslexic', v: 'dyslexic' }], prefs.font || 'default', function (v) { set('font', v === 'default' ? null : v); }),
      note('Atkinson Hyperlegible was designed for low vision. OpenDyslexic is built for readers with dyslexia. Studies on dyslexia-specific fonts have mixed results, so use whichever feels easiest, and try the spacing options too.')
    ]));

    var osReduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    b.appendChild(group('Motion', [
      seg('Animations', [{ t: 'Follow my device', v: 'auto' }, { t: 'Turn off animations', v: 'off' }], prefs.motion === 'off' ? 'off' : 'auto', function (v) { set('motion', v === 'off' ? 'off' : null); }),
      note(osReduced ? 'Your device asks for reduced motion, and this site already honors that.' : 'Turns off bar animations and smooth scrolling everywhere on the site.')
    ]));

    var sws = el('div', { class: 'swatches', role: 'group', 'aria-label': 'Accent color presets' });
    var cur = currentPreset();
    PRESETS.forEach(function (p) {
      var bt = el('button', { type: 'button', class: 'sw', 'aria-pressed': String(cur === p.id), 'aria-label': p.name, title: p.name });
      bt.style.setProperty('--sw', p.hex);
      bt.addEventListener('click', function () {
        $$('.sw', sws).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        bt.setAttribute('aria-pressed', 'true');
        if (p.acc) { prefs.acc = p.acc; savePrefs(); applyPrefs(); } else set('acc', null);
      });
      sws.appendChild(bt);
    });
    b.appendChild(group('Accent color', [
      sws,
      note('Used for links, progress, and highlights. All of these keep text readable in every theme.')
    ]));

    var rate = el('input', { type: 'range', min: '0.7', max: '1.6', step: '0.1', id: 'st-rate', 'aria-label': 'Reading speed' });
    rate.value = prefs.rate || 1; ra.rate = +rate.value;
    var rateOut = el('output', { for: 'st-rate', text: rate.value + 'x' });
    rate.addEventListener('input', function () { ra.rate = +rate.value; rateOut.textContent = rate.value + 'x'; set('rate', ra.rate === 1 ? null : ra.rate); });
    var btns = el('div', { class: 'st-actions' }, [
      el('button', { type: 'button', class: 'btn', id: 'ra-play', text: 'Read from here' }),
      el('button', { type: 'button', class: 'btn', id: 'ra-pause', text: 'Pause' }),
      el('button', { type: 'button', class: 'btn', id: 'ra-stop', text: 'Stop' })
    ]);
    $('#ra-play', btns).addEventListener('click', function () { raStart(); dlg.d.close(); });
    $('#ra-pause', btns).addEventListener('click', function () { var p = $('#ra-pause', btns); if (ra.playing) { raPause(); p.textContent = 'Resume'; } else { raResume(); p.textContent = 'Pause'; } });
    $('#ra-stop', btns).addEventListener('click', function () { raStop(); $('#ra-pause', btns).textContent = 'Pause'; });
    b.appendChild(group('Read aloud', [
      btns,
      el('div', { class: 'st-range' }, [rate, rateOut]),
      el('p', { class: 'st-status', id: 'ra-status', role: 'status', 'aria-live': 'polite', text: ra.supported ? '' : 'This browser does not support reading aloud.' }),
      note('Uses your device’s built-in voices. Nothing is sent anywhere. Reading starts at the top of what you can see. The site is built with standard headings, landmarks, and labels so screen readers such as NVDA, JAWS, VoiceOver, and TalkBack should work with it, but it has not been tested with all of them. If something does not work, please tell us.')
    ]));

    var reset = el('button', { type: 'button', class: 'btn', text: 'Reset all settings' });
    reset.addEventListener('click', function () {
      prefs = {}; try { localStorage.removeItem(PKEY); } catch (e) { /* nothing to remove */ }
      applyPrefs(); raStop(); dlg.d.close(); ST = null; dlg.d.remove();
      $('#settings-btn').focus();
    });
    b.appendChild(group('Reset', [el('div', { class: 'st-actions' }, [reset])]));

    ST = dlg.d;
  }
  function openSettings(opener) { if (!ST) buildSettings(); openDialog(ST, opener); var f = $('.seg .btn', ST); if (f) f.focus(); }

  /* ================= wiring ================= */
  loadPrefs(); applyPrefs();
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(applyPrefs);
  }
  var sb = $('#search-btn'), gb = $('#settings-btn');
  if (sb) sb.addEventListener('click', function () { openSearch(sb); });
  if (gb) gb.addEventListener('click', function () { openSettings(gb); });
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); openSearch(document.activeElement); return; }
    if (k === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var t = e.target, tag = t && t.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
      e.preventDefault(); openSearch(document.activeElement);
    }
  });
  window.addEventListener('pagehide', function () { if (ra.supported) window.speechSynthesis.cancel(); });

  /* the top bar slides away after 80px of downward scrolling and returns after 80px back up (or on focus) */
  (function () {
    var bar = $('.bar');
    if (!bar) return;
    var last = window.scrollY, anchor = last, dir = 0, hidden = false, queued = false;
    function set(h) { if (h === hidden) return; hidden = h; bar.classList.toggle('hide', h); root.classList.toggle('bar-hidden', h); }
    function step() {
      queued = false;
      var y = window.scrollY;
      if (y < 100) { set(false); anchor = y; last = y; dir = 0; return; }
      if (y > last) { if (dir !== 1) { dir = 1; anchor = last; } if (y - anchor > 80) set(true); }
      else if (y < last) { if (dir !== -1) { dir = -1; anchor = last; } if (anchor - y > 80) set(false); }
      last = y;
    }
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(step); } }, { passive: true });
    bar.addEventListener('focusin', function () { set(false); });
  })();
})();
