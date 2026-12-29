/* Lab 3.1 Tokenizer Playground.
   A SIMPLIFIED demo vocabulary (about 300 entries), not any real model's tokenizer.
   Greedy longest match inside each chunk; unknown non-ASCII characters fall back to raw UTF-8 bytes. */
AWO.registerLab('3.1', function (ui, api) {
  'use strict';

  var WORDS = ('the a an and or but if so of to in on at by for with from as into over under up down out off it its is are was were be been am do does did have has had not no yes i you he she we they me him her us them my your his our their this that these those there here ' +
    'what which who when where why how all some any many much more most one two three can could will would should may might must just very too also than then now again ' +
    'cat dog bird fish horse mouse house home school class teacher student book pen paper phone game music song movie food lunch dinner pizza bread water tea coffee ' +
    'day night time year week morning today tomorrow weather rain sun sunny cloud wind snow friend family people person man woman boy girl kid ' +
    'good bad big small new old long short fast slow happy sad hot cold easy hard fun best great little first last next ' +
    'go went going come came make made get got give take took see saw look say said think thought know knew want need like love use work play read write run walk eat sleep help try ask tell feel find ' +
    'sat sit mat sofa roof door window table chair room city town world country water tree flower hat shoe ' +
    'math science history art gym english question answer word words sentence token chatbot robot computer model data ' +
    'because while after before about around through again never always every ' +
    'cats dogs birds days nights times friends books games').split(' ');

  var PIECES = ('un re pre dis mis over under out anti inter sub super non ' +
    'ing ed er est ly ness ment tion sion able ably ible ful less ous ious ish ism ist ity ive al ate ize ise ify ' +
    'believ establish arian ment ation thing any body ever ex con com pro per ter ten ing ' +
    'ab ac ad al am an ap ar as at ba be bi bo ca ce ch ci co cu da de di do du ea ec ed ee el em en er es et ex fa fe fi fo ga ge gi go ha he hi ho id ig il im in io ir is it la le li lo ma me mi mo na ne ni no ob oc od of ol om on op or os ot ou pa pe ph pi po qu ra re ri ro sa sc se sh si so sp st su ta te th ti to tr tu ul um un up ur us ut va ve vi vo wa we wh wi wo').split(' ');

  var VOCAB = Object.create(null), MAXLEN = 1, i, k, w, ch;
  function add(s) { VOCAB[s] = 1; if (s.length > MAXLEN) MAXLEN = s.length; }
  for (i = 0; i < WORDS.length; i++) { w = WORDS[i]; if (w) { add(w); add(' ' + w); } }
  for (i = 0; i < PIECES.length; i++) { w = PIECES[i]; if (w) { add(w); add(' ' + w); } }
  for (k = 32; k < 127; k++) { ch = String.fromCharCode(k); add(ch); if (ch !== ' ') add(' ' + ch); }
  var VOCAB_SIZE = Object.keys(VOCAB).length;

  var enc = (typeof TextEncoder !== 'undefined') ? new TextEncoder() : null;
  function bytesOf(cp) {
    if (enc) return Array.prototype.slice.call(enc.encode(cp));
    var c = cp.codePointAt(0);
    if (c < 0x80) return [c];
    if (c < 0x800) return [0xC0 | (c >> 6), 0x80 | (c & 63)];
    if (c < 0x10000) return [0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)];
    return [0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)];
  }
  function hex(n) { var s = n.toString(16).toUpperCase(); return s.length < 2 ? '0' + s : s; }

  var MAX_CHARS = 600;

  /* Returns {tokens:[{t,bytes}], words, chars, truncated}. */
  function tokenize(text) {
    var truncated = false;
    if (text.length > MAX_CHARS) { text = text.slice(0, MAX_CHARS); truncated = true; }
    var chunks = text.match(/ ?[A-Za-z]+|(?:\r\n|\r|\n)|\t| ?\d| ?[^\sA-Za-z\d]|\s/gu) || [];
    var tokens = [];
    chunks.forEach(function (chunk) {
      var low = chunk.toLowerCase(), pos = 0;
      while (pos < chunk.length) {
        var best = 0, n;
        for (n = Math.min(MAXLEN, chunk.length - pos); n > 0; n--) {
          if (VOCAB[low.substr(pos, n)]) { best = n; break; }
        }
        if (best > 0) {
          tokens.push({ t: chunk.substr(pos, best), bytes: false });
          pos += best;
        } else {
          var cp = String.fromCodePoint(chunk.codePointAt(pos));
          var bs = bytesOf(cp);
          bs.forEach(function (b) { tokens.push({ t: '<' + hex(b) + '>', bytes: true }); });
          pos += cp.length;
        }
      }
    });
    var words = text.trim() ? text.trim().split(/\s+/).length : 0;
    return { tokens: tokens, words: words, chars: Array.from(text).length, truncated: truncated };
  }

  var EXAMPLES = [
    ['Ordinary sentence', 'The cat sat on the mat.'],
    ['Long word', 'antidisestablishmentarianism'],
    ['Made-up word', 'xqzvj blorptastic'],
    ['Spanish', 'Hola, ¿cómo estás?'],
    ['Japanese', 'こんにちは'],
    ['Digits', '3141592653']
  ];

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* ---- state (persisted: the set of inputs tried and whether a high-ratio one was seen) ---- */
  var seen = api.get('seen') || [];
  var high = !!api.get('high');
  var HIGH_RATIO = 2;

  /* ---- DOM ---- */
  var note = el('p', 'tk-note');
  note.appendChild(el('b', null, 'This is a toy. '));
  note.appendChild(document.createTextNode('The vocabulary below has about ' + (Math.round(VOCAB_SIZE / 100) * 100).toLocaleString('en-US') + ' entries and was invented for this page. Real models learn vocabularies of tens of thousands of pieces, so their splits will differ. Capital letters are ignored here to keep it simple.'));
  ui.appendChild(note);

  var form = el('form', 'tk-form');
  form.setAttribute('novalidate', '');
  var lab = el('label', 'lab-label', 'Type some text (up to ' + MAX_CHARS + ' characters)');
  lab.setAttribute('for', 'tk-input-' + api.id);
  var input = el('input'); input.type = 'text'; input.id = 'tk-input-' + api.id; input.className = 'tk-input';
  input.setAttribute('autocomplete', 'off'); input.setAttribute('spellcheck', 'false'); input.maxLength = MAX_CHARS;
  input.value = 'The cat sat on the mat.';
  var go = el('button', 'btn', 'Tokenize'); go.type = 'submit';
  var row = el('div', 'lab-row tk-entry'); row.appendChild(input); row.appendChild(go);
  form.appendChild(lab); form.appendChild(row);
  ui.appendChild(form);

  var exLab = el('span', 'lab-label', 'Or try an example');
  ui.appendChild(exLab);
  var exRow = el('div', 'lab-row');
  exRow.setAttribute('role', 'group'); exRow.setAttribute('aria-label', 'Example inputs');
  EXAMPLES.forEach(function (ex) {
    var b = el('button', 'btn', ex[0]); b.type = 'button';
    b.addEventListener('click', function () { input.value = ex[1]; run(true); input.focus(); });
    exRow.appendChild(b);
  });
  ui.appendChild(exRow);

  var out = el('div', 'tk-out');
  var chips = el('ol', 'tk-chips'); chips.setAttribute('aria-label', 'Tokens');
  var stats = el('p', 'tk-stats');
  var splits = el('div', 'tk-splits');
  var det = el('details', 'tk-plain'); var sum = el('summary', null, 'Show tokens as a plain list'); var plain = el('p', 'tk-plaintext');
  det.appendChild(sum); det.appendChild(plain);
  out.appendChild(chips); out.appendChild(stats); out.appendChild(splits); out.appendChild(det);
  ui.appendChild(out);

  var legend = el('p', 'tk-legend');
  legend.textContent = 'Reading the chips: each chip is one token. Numbers count tokens in order, the border style and tint alternate so neighbors are easy to tell apart, a dot (·) marks a leading space, and <E6> style chips are single raw bytes.';
  ui.appendChild(legend);

  var prog = el('p', 'tk-prog');
  ui.appendChild(prog);

  function updateProg() {
    prog.textContent = 'Goal progress: ' + Math.min(seen.length, 3) + ' of 3 different inputs tokenized. Input with at least ' + HIGH_RATIO + ' tokens per word: ' + (high ? 'found.' : 'not yet.');
  }

  function render(res) {
    chips.innerHTML = '';
    var n = res.tokens.length, numbered = n <= 150;
    res.tokens.forEach(function (tk, idx) {
      var li = el('li', 'tk-chip tk-s' + (idx % 4) + (tk.bytes ? ' tk-byte' : ''));
      var shown = tk.t.replace(/^ /, '·').replace(/ /g, '·').replace(/\n|\r/g, '↵').replace(/\t/g, '⇥');
      if (shown === '') shown = '·';
      li.appendChild(document.createTextNode(shown));
      if (numbered) li.appendChild(el('sup', 'tk-num', String(idx + 1)));
      var sr = el('span', 'tk-sr', ' (token ' + (idx + 1) + (tk.bytes ? ', raw byte' : '') + ')');
      li.appendChild(sr);
      chips.appendChild(li);
    });
    var tpw = res.words ? n / res.words : 0, tpc = res.chars ? n / res.chars : 0;
    stats.textContent = '';
    [['Tokens', String(n)], ['Words', String(res.words)], ['Tokens per word', res.words ? tpw.toFixed(2) : 'n/a'], ['Tokens per character', res.chars ? tpc.toFixed(2) : 'n/a']].forEach(function (p) {
      var s = el('span', 'tk-stat'); s.appendChild(el('span', 'lab-label', p[0])); s.appendChild(el('strong', null, p[1])); stats.appendChild(s);
    });
    plain.textContent = res.tokens.map(function (t) { return t.t.replace(/ /g, '·'); }).join(' | ');
    splits.innerHTML = '';
    var byteCount = res.tokens.filter(function (t) { return t.bytes; }).length;
    var lines = [];
    // group tokens into whitespace-delimited words
    var groups = [], g = [];
    res.tokens.forEach(function (t) {
      if (/^\s/.test(t.t) && t.t.trim() !== '' && g.length) { groups.push(g); g = []; }
      if (t.t.trim() === '') { if (g.length) { groups.push(g); g = []; } return; }
      g.push(t);
    });
    if (g.length) groups.push(g);
    groups.forEach(function (gr) {
      if (gr.length > 2) lines.push(gr.map(function (t) { return t.t.trim(); }).join(' | ') + '  (' + gr.length + ' tokens)');
    });
    if (lines.length) {
      splits.appendChild(el('span', 'lab-label', 'Words that cost 3 or more tokens'));
      var ul = el('ul', 'tk-split-list');
      lines.slice(0, 6).forEach(function (l) { ul.appendChild(el('li', null, l)); });
      splits.appendChild(ul);
    }
    if (byteCount) {
      splits.appendChild(el('p', 'tk-bytes', byteCount + ' of these tokens are raw bytes. This toy vocabulary has no entry for those characters, so each one is spelled out one byte at a time (accented letters take 2 bytes, many other scripts take 3, emoji take 4).'));
    }
    if (res.truncated) splits.appendChild(el('p', 'tk-bytes', 'Long input: only the first ' + MAX_CHARS + ' characters were used.'));
    return { tpw: tpw, n: n };
  }

  function run(count) {
    var text = input.value;
    if (!text.trim()) { api.result('Type something first, or press an example button.'); chips.innerHTML = ''; stats.textContent = ''; splits.innerHTML = ''; plain.textContent = ''; return; }
    var res = tokenize(text), info = render(res);
    var msg = info.n + ' tokens for ' + res.words + (res.words === 1 ? ' word' : ' words') + ' (' + info.tpw.toFixed(2) + ' tokens per word).';
    if (!count) { api.result('Live preview: ' + msg + ' Press Tokenize to count this input toward the goal.'); return; }
    var key = text.trim().toLowerCase();
    var isNew = seen.indexOf(key) === -1;
    if (isNew) { seen.push(key); if (seen.length > 20) seen.shift(); api.set('seen', seen); }
    var isHigh = res.words > 0 && info.tpw >= HIGH_RATIO;
    if (isHigh && !high) { high = true; api.set('high', true); }
    updateProg();
    api.result(msg + (isNew ? '' : ' (You already tried this input.)') + (isHigh ? ' That is a high ratio.' : ''));
    if (seen.length >= 3 && high) {
      api.complete({ inputs: seen.length });
    }
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); run(true); });
  var t = null;
  input.addEventListener('input', function () {
    if (t) clearTimeout(t);
    t = setTimeout(function () { run(false); }, 250);
  });

  updateProg();
  var first = tokenize(input.value); render(first);
  api.result('Press Tokenize, or pick an example. Try at least three different inputs, including one that costs at least ' + HIGH_RATIO + ' tokens per word.');
});
