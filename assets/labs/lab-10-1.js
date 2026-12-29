/* Capstone 10.1: Boss Fight, Your Personal AI Charter.
   Everything is local. Drafts are saved with api.set (this browser only). The typed name is kept in memory only:
   it is never written to api storage. The printable page is built on the device and printed with window.print. */
AWO.registerLab('10.1', function (ui, api) {
  'use strict';

  // ---- minimums (also shown in the UI, so keep the text and the numbers in step) ----
  var MIN1_WORDS = 30, MIN1_SENT = 3, MAX1_SENT = 4;
  var MIN2_WORDS = 6;   // per charter line
  var MIN3_WORDS = 40;

  var CHARTER = [
    { k: 'use',  lead: 'I will use AI to…',       hint: 'Think of jobs where AI helps you learn or work: explaining, quizzing, brainstorming, checking.',
      ph: 'e.g. quiz me on vocabulary and explain steps I got wrong, after I have tried them first.' },
    { k: 'not',  lead: 'I will not use AI to…',   hint: 'Name the lines you will not cross, including anything your teacher or school has ruled out.',
      ph: 'e.g. write anything I hand in as my own, or answer a test or quiz I am supposed to do alone.' },
    { k: 'chk',  lead: 'I will always check…',    hint: 'What gets verified every time: facts, numbers, quotes, sources, code, anything with consequences.',
      ph: 'e.g. every fact, date, and quote against a source I opened myself.' },
    { k: 'disc', lead: 'I will disclose by…',      hint: 'How and where you say you used AI: a note, a log, a line in the bibliography, asking first.',
      ph: 'e.g. adding a short note saying which tool I used, what for, and what I changed.' }
  ];

  // ---- state: drafts persist, name does not ----
  var saved = api.get('draft');
  var draft = (saved && typeof saved === 'object') ? saved : {};
  var name = '';          // memory only, by design
  var built = false;      // has the printable charter been generated in this visit?
  var lastOk = { p1: null, p2: null, p3: null };
  var saveTimer = 0;
  var printRoot = null;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    if (attrs) for (k in attrs) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  function words(s) { var m = String(s || '').trim().split(/\s+/); return m[0] === '' ? 0 : m.length; }
  function sentences(s) {
    var m = String(s || '').match(/[^.!?\n]+[.!?]*/g) || [];
    return m.filter(function (x) { return /[A-Za-z0-9]/.test(x); }).length;
  }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  // ---- evaluation: returns { ok, msg } per part. Hints are suggestions, not scolding. ----
  function eval1() {
    var t = draft.p1 || '', w = words(t), s = sentences(t);
    var base = 'So far: ' + plural(s, 'sentence') + ', ' + plural(w, 'word') + '. ';
    if (!w) return { ok: false, msg: 'Empty so far. Try: what goes in, what the machine does with it, what comes out. ' + MIN1_WORDS + ' words minimum, 3 or 4 sentences.' };
    if (s < MIN1_SENT) return { ok: false, msg: base + 'Aim for 3 sentences (4 is fine). One idea each: what goes in, what it does, what comes out.' };
    if (s > MAX1_SENT) return { ok: false, msg: base + 'That is more than about 3. Squeeze it down to 3 or 4; a ten-year-old will thank you.' };
    if (w < MIN1_WORDS) return { ok: false, msg: base + 'A little thin. Add a comparison a ten-year-old would know (' + (MIN1_WORDS - w) + ' more words gets you there).' };
    return { ok: true, msg: base + 'That meets the minimum.' };
  }
  function lineStatus(c) {
    var w = words(draft[c.k]);
    return { w: w, ok: w >= MIN2_WORDS };
  }
  function eval2() {
    var missing = CHARTER.filter(function (c) { return !lineStatus(c).ok; });
    if (!missing.length) return { ok: true, msg: 'All four lines have real content.' };
    return { ok: false, msg: 'Still to fill in: ' + missing.map(function (c) { return '“' + c.lead + '”'; }).join(', ') + '. About ' + MIN2_WORDS + ' words each is enough.' };
  }
  function eval3() {
    var w = words(draft.p3 || '');
    var base = 'So far: ' + plural(w, 'word') + '. ';
    if (!w) return { ok: false, msg: 'Empty so far. Walk through it: where you will look, how many sources, what you do if they disagree or you cannot find one. ' + MIN3_WORDS + ' words minimum.' };
    if (w < MIN3_WORDS) return { ok: false, msg: base + 'Add the steps in order (' + (MIN3_WORDS - w) + ' more words). Where will you look, and what will you do when you cannot confirm a claim?' };
    return { ok: true, msg: base + 'That meets the minimum.' };
  }

  // ---- layout ----
  ui.appendChild(el('p', { class: 'c10-privacy' }, [
    el('b', { text: 'Private by design. ' }),
    'Nothing here is sent anywhere. Your drafts are saved in this browser so you can come back (they are part of the progress file if you export one from the Trophy Case, so treat that file as private). The name you type for the printout is never saved at all.'
  ]));

  var status = el('ol', { class: 'c10-status', 'aria-label': 'Progress on the three parts' });
  var sItems = [0, 1, 2].map(function (i) {
    var li = el('li'); status.appendChild(li); return li;
  });
  ui.appendChild(status);

  function counter() { return el('p', { class: 'c10-count', 'aria-live': 'off' }); }

  // Part 1
  var f1 = el('fieldset', { class: 'c10-part' });
  f1.appendChild(el('legend', { text: 'Part 1 of 3: Explain a chatbot to a 10-year-old' }));
  f1.appendChild(el('p', { class: 'c10-prompt', text: 'In about three sentences, explain how a chatbot works to a ten-year-old. No jargon you would have to explain next. Minimum ' + MIN1_WORDS + ' words, 3 or 4 sentences (counted by . ! ? marks).' }));
  var t1 = el('textarea', { id: 'c10-p1', rows: '5', maxlength: '1200', 'aria-describedby': 'c10-p1-h', 'aria-label': 'Explain how a chatbot works to a ten-year-old, in about three sentences' });
  var h1 = el('p', { class: 'c10-hint', id: 'c10-p1-h' });
  f1.appendChild(t1); f1.appendChild(h1);
  ui.appendChild(f1);

  // Part 2
  var f2 = el('fieldset', { class: 'c10-part' });
  f2.appendChild(el('legend', { text: 'Part 2 of 3: My AI charter' }));
  f2.appendChild(el('p', { class: 'c10-prompt', text: 'Your own rules for when you will and will not use AI. Finish each line in your own words (about ' + MIN2_WORDS + ' words each). Your school’s rules come first; this is what you add on top.' }));
  var tf = {}, hf = {};
  CHARTER.forEach(function (c) {
    var id = 'c10-' + c.k;
    var wrap = el('div', { class: 'c10-line' });
    wrap.appendChild(el('label', { for: id, class: 'lab-label', text: c.lead }));
    var t = el('textarea', { id: id, rows: '3', maxlength: '600', placeholder: c.ph, 'aria-describedby': id + '-h' });
    var h = el('p', { class: 'c10-hint', id: id + '-h' });
    wrap.appendChild(t); wrap.appendChild(h);
    f2.appendChild(wrap);
    tf[c.k] = t; hf[c.k] = h;
  });
  var freeWrap = el('div', { class: 'c10-line' });
  freeWrap.appendChild(el('label', { for: 'c10-free', class: 'lab-label', text: 'Anything else (optional)' }));
  var tFree = el('textarea', { id: 'c10-free', rows: '3', maxlength: '800', placeholder: 'e.g. what I will do if a friend asks me to share my AI-written answers.' });
  freeWrap.appendChild(tFree);
  f2.appendChild(freeWrap);
  ui.appendChild(f2);

  // Part 3
  var f3 = el('fieldset', { class: 'c10-part' });
  f3.appendChild(el('legend', { text: 'Part 3 of 3: My plan to verify AI claims' }));
  f3.appendChild(el('p', { class: 'c10-prompt', text: 'Before an AI claim goes into schoolwork, what exactly will you do? Steps, in order. Minimum ' + MIN3_WORDS + ' words.' }));
  var t3 = el('textarea', { id: 'c10-p3', rows: '6', maxlength: '1500', 'aria-describedby': 'c10-p3-h', 'aria-label': 'My plan to verify any AI claim before it goes into schoolwork' });
  var h3 = el('p', { class: 'c10-hint', id: 'c10-p3-h' });
  f3.appendChild(t3); f3.appendChild(h3);
  ui.appendChild(f3);

  // Build + export
  var fb = el('fieldset', { class: 'c10-part' });
  fb.appendChild(el('legend', { text: 'Build the printable page' }));
  fb.appendChild(el('p', { class: 'c10-prompt', text: 'Type the name you want on it (leave it blank to sign by hand). It is used to draw the page and then forgotten. If you have a teacher who asked for this, print it or save it as a PDF and hand it in the way your class does. This site never sends it anywhere.' }));
  var nameRow = el('div', { class: 'c10-line' });
  nameRow.appendChild(el('label', { for: 'c10-name', class: 'lab-label', text: 'Name on the page (not saved)' }));
  var nameIn = el('input', { type: 'text', id: 'c10-name', maxlength: '60', autocomplete: 'off', spellcheck: 'false' });
  nameRow.appendChild(nameIn);
  fb.appendChild(nameRow);
  var row = el('div', { class: 'lab-row' });
  var buildBtn = el('button', { type: 'button', class: 'btn', text: 'Build my charter page' });
  var clearBtn = el('button', { type: 'button', class: 'btn', text: 'Clear my drafts' });
  row.appendChild(buildBtn); row.appendChild(clearBtn);
  fb.appendChild(row);
  ui.appendChild(fb);

  var out = el('div', { class: 'c10-out', hidden: '' });
  var preview = el('div', { class: 'c10-preview', 'aria-label': 'Preview of the printable charter', role: 'region' });
  var outRow = el('div', { class: 'lab-row' });
  var printBtn = el('button', { type: 'button', class: 'btn', text: 'Print / save as PDF' });
  var copyBtn = el('button', { type: 'button', class: 'btn', text: 'Copy as text' });
  outRow.appendChild(printBtn); outRow.appendChild(copyBtn);
  var fallbackWrap = el('div', { class: 'c10-fallback', hidden: '' });
  fallbackWrap.appendChild(el('label', { for: 'c10-fallback', class: 'lab-label', text: 'Your browser blocked copying. Select all and copy by hand:' }));
  var fallback = el('textarea', { id: 'c10-fallback', rows: '8', readonly: '' });
  fallbackWrap.appendChild(fallback);
  out.appendChild(preview); out.appendChild(outRow); out.appendChild(fallbackWrap);
  ui.appendChild(out);

  // ---- rendering the status ----
  function paintStatus() {
    var e1 = eval1(), e2 = eval2(), e3 = eval3();
    var ev = [e1, e2, e3], names = ['Part 1: chatbot explanation', 'Part 2: charter', 'Part 3: verification plan'];
    ev.forEach(function (e, i) {
      sItems[i].textContent = (e.ok ? '[done] ' : '[to do] ') + names[i] + (e.ok ? ': meets the minimum' : ': keep going');
      sItems[i].className = e.ok ? 'ok' : '';
    });
    h1.textContent = e1.msg; h3.textContent = e3.msg;
    CHARTER.forEach(function (c) {
      var s = lineStatus(c);
      hf[c.k].textContent = s.ok ? plural(s.w, 'word') + '. Good.' : plural(s.w, 'word') + ' of about ' + MIN2_WORDS + '. ' + c.hint;
    });
    // announce a part flipping to done (once per flip), without chattering while typing
    var cur = { p1: e1.ok, p2: e2.ok, p3: e3.ok };
    ['p1', 'p2', 'p3'].forEach(function (k, i) {
      if (lastOk[k] === false && cur[k]) api.result(names[i] + ' meets the minimum.');
      lastOk[k] = cur[k];
    });
    return ev;
  }

  function queueSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { saveTimer = 0; api.set('draft', draft); }, 500);
  }
  function flushSave() { if (saveTimer) { clearTimeout(saveTimer); saveTimer = 0; api.set('draft', draft); } }

  function bind(node, key) {
    node.addEventListener('input', function () {
      draft[key] = node.value;
      if (built) { built = false; out.hidden = true; }   // edits invalidate a built page until it is rebuilt
      queueSave();
      paintStatus();
    });
    node.addEventListener('blur', flushSave);
  }

  t1.value = draft.p1 || ''; t3.value = draft.p3 || ''; tFree.value = draft.free || '';
  CHARTER.forEach(function (c) { tf[c.k].value = draft[c.k] || ''; });
  bind(t1, 'p1'); bind(t3, 'p3'); bind(tFree, 'free');
  CHARTER.forEach(function (c) { bind(tf[c.k], c.k); });
  nameIn.addEventListener('input', function () { name = nameIn.value; });   // memory only

  // ---- the document, as data, then as DOM and as text ----
  function today() { try { return new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return ''; } }
  function clean(s) { return String(s || '').replace(/\s+$/g, '').replace(/^\s+/g, ''); }

  function docModel() {
    var who = clean(name);
    return {
      title: 'My AI Charter',
      meta: (who ? who : 'Name: ______________________') + '   ·   ' + today(),
      sections: [
        { h: '1. How a chatbot works (for a ten-year-old)', body: [clean(draft.p1)] },
        { h: '2. My rules for using AI', lines: CHARTER.map(function (c) { return { lead: c.lead, text: clean(draft[c.k]) }; }), extra: clean(draft.free) },
        { h: '3. How I will verify AI claims before they go into schoolwork', body: [clean(draft.p3)] }
      ],
      foot: 'Written by me, on my own device. Made with Autocomplete With Opinions, a free learning site that does not collect anything. My school’s rules come first.'
    };
  }

  function docDom(m, cls) {
    var root = el('div', { class: cls || 'c10-doc' });
    root.appendChild(el('h1', { class: 'c10-doc-title', text: m.title }));
    root.appendChild(el('p', { class: 'c10-doc-meta', text: m.meta }));
    m.sections.forEach(function (s) {
      root.appendChild(el('h2', { class: 'c10-doc-h', text: s.h }));
      (s.body || []).forEach(function (b) { root.appendChild(el('p', { class: 'c10-doc-p', text: b })); });
      if (s.lines) {
        s.lines.forEach(function (l) {
          root.appendChild(el('p', { class: 'c10-doc-p' }, [el('b', { text: l.lead + ' ' }), l.text]));
        });
        if (s.extra) root.appendChild(el('p', { class: 'c10-doc-p' }, [el('b', { text: 'Also: ' }), s.extra]));
      }
    });
    root.appendChild(el('p', { class: 'c10-doc-sign', text: 'Signed: ______________________' }));
    root.appendChild(el('p', { class: 'c10-doc-foot', text: m.foot }));
    return root;
  }

  function docText(m) {
    var out = [m.title.toUpperCase(), m.meta, ''];
    m.sections.forEach(function (s) {
      out.push(s.h);
      (s.body || []).forEach(function (b) { out.push(b); });
      if (s.lines) {
        s.lines.forEach(function (l) { out.push(l.lead + ' ' + l.text); });
        if (s.extra) out.push('Also: ' + s.extra);
      }
      out.push('');
    });
    out.push(m.foot);
    return out.join('\n');
  }

  // ---- print: draw a print-only copy, hide the rest of the page while printing, clean up after ----
  function ensurePrintStyle() {
    if (document.getElementById('awo-c10-print-style')) return;
    var st = document.createElement('style');
    st.id = 'awo-c10-print-style';
    st.textContent =
      '@media screen { .awo-c10-root { display: none !important; } }' +
      '@media print {' +
      ' body.awo-c10-printing > *:not(.awo-c10-root) { display: none !important; }' +
      ' body.awo-c10-printing .awo-c10-root { display: block !important; padding: 0; color: #000; background: #fff; }' +
      ' .awo-c10-root .c10-doc-title { font: 600 22pt/1.2 var(--sans); margin: 0 0 6pt; }' +
      ' .awo-c10-root .c10-doc-meta { font: 400 10pt/1.4 var(--mono); margin: 0 0 18pt; padding-bottom: 8pt; border-bottom: 2pt solid #000; }' +
      ' .awo-c10-root .c10-doc-h { font: 600 13pt/1.3 var(--sans); margin: 16pt 0 5pt; }' +
      ' .awo-c10-root .c10-doc-p { font: 400 11.5pt/1.55 var(--sans); margin: 0 0 7pt; white-space: pre-wrap; }' +
      ' .awo-c10-root .c10-doc-sign { font: 400 11pt/1.4 var(--mono); margin: 28pt 0 8pt; }' +
      ' .awo-c10-root .c10-doc-foot { font: 400 9pt/1.4 var(--mono); border-top: 1pt solid #000; padding-top: 6pt; margin: 0; }' +
      '}';
    document.head.appendChild(st);
  }
  function cleanupPrint() {
    document.body.classList.remove('awo-c10-printing');
    if (printRoot && printRoot.parentNode) printRoot.parentNode.removeChild(printRoot);
    printRoot = null;
  }
  window.addEventListener('afterprint', cleanupPrint);

  function doPrint() {
    ensurePrintStyle();
    cleanupPrint();
    printRoot = docDom(docModel(), 'awo-c10-root c10-doc');
    document.body.appendChild(printRoot);
    document.body.classList.add('awo-c10-printing');
    try { window.print(); } catch (e) { cleanupPrint(); api.result('Printing is blocked here. Use “Copy as text” instead.'); return; }
    setTimeout(cleanupPrint, 30000);
  }

  function showCopyFallback(text) {
    fallbackWrap.hidden = false;
    fallback.value = text;
    fallback.focus();
    fallback.select();
    api.result('Copying was blocked, so the text is selected below. Press Ctrl+C (Cmd+C on a Mac).');
  }
  function doCopy() {
    var text = docText(docModel());
    function fail() { showCopyFallback(text); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { fallbackWrap.hidden = true; api.result('Copied the charter as plain text.'); }, fail);
    } else fail();
  }

  // ---- build + goal state ----
  function doBuild() {
    flushSave();
    var ev = paintStatus();
    var bad = [];
    if (!ev[0].ok) bad.push('Part 1 (' + ev[0].msg + ')');
    if (!ev[1].ok) bad.push('Part 2 (' + ev[1].msg + ')');
    if (!ev[2].ok) bad.push('Part 3 (' + ev[2].msg + ')');
    if (bad.length) {
      api.result('Not quite ready to build. ' + bad.join(' '));
      return;
    }
    preview.textContent = '';
    preview.appendChild(docDom(docModel(), 'c10-doc'));
    out.hidden = false;
    built = true;
    var first = api.complete({ parts: 3, p1Words: words(draft.p1), p1Sentences: sentences(draft.p1) });
    api.result(first ? 'Boss defeated. Your charter page is below. Print it, save it as a PDF, or copy it as text.' : 'Charter page rebuilt below. Print it, save it as a PDF, or copy it as text.');
  }

  var clearArmed = false, clearTimer = 0;
  clearBtn.addEventListener('click', function () {
    if (!clearArmed) {
      clearArmed = true;
      clearBtn.textContent = 'Click again to erase drafts';
      api.result('This erases your drafts in this browser. Click the button again within five seconds to confirm.');
      clearTimer = setTimeout(function () { clearArmed = false; clearBtn.textContent = 'Clear my drafts'; }, 5000);
      return;
    }
    clearTimeout(clearTimer); clearArmed = false; clearBtn.textContent = 'Clear my drafts';
    draft = {};
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = 0; }
    api.set('draft', null);
    [t1, t3, tFree].forEach(function (t) { t.value = ''; });
    CHARTER.forEach(function (c) { tf[c.k].value = ''; });
    name = ''; nameIn.value = '';
    built = false; out.hidden = true; fallbackWrap.hidden = true; preview.textContent = '';
    lastOk = { p1: null, p2: null, p3: null };
    paintStatus();
    api.result('Drafts erased from this browser.');
  });

  buildBtn.addEventListener('click', doBuild);
  printBtn.addEventListener('click', function () { if (!built) { doBuild(); if (!built) return; } doPrint(); });
  copyBtn.addEventListener('click', function () { if (!built) { doBuild(); if (!built) return; } doCopy(); });

  // initial paint (no announcements on load)
  var first = paintStatus();
  lastOk = { p1: first[0].ok, p2: first[1].ok, p3: first[2].ok };
  if (api.done()) api.result('You have already finished the boss fight. Your drafts are loaded; rebuild the page any time.');
});
