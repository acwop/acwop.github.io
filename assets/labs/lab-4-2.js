/* Lab 4.2 Tool Report Card: grade any tool on five criteria, save locally, show a printable version. */
AWO.registerLab('4.2', function (ui, api) {
  'use strict';

  var CRIT = [
    ['privacy', 'Privacy', 'Did I read what happens to what I type? Can I opt out of my chats being used for training? Would I be fine with it read aloud in the cafeteria?'],
    ['accuracy', 'Accuracy', 'When I checked three of its answers against a reliable source, how many held up?'],
    ['citations', 'Citations', 'Does it point to specific sources I can open, and do those sources really say what it claims?'],
    ['cost', 'Cost', 'What does it cost in money, limits, or data, and is that okay with me and my family?'],
    ['fit', 'Fit for school', 'Is it allowed in my class? Does it help me learn, or does it help me skip the learning?']
  ];
  var GRADES = [
    ['A', 'A: strong, and I checked'],
    ['B', 'B: good, one small worry'],
    ['C', 'C: mixed, or I only half checked'],
    ['D', 'D: weak'],
    ['F', 'F: a problem I would not accept']
  ];
  var gradeText = {};
  GRADES.forEach(function (g) { gradeText[g[0]] = g[1]; });

  var card = { tool: '', use: '', grades: {}, notes: {} };
  var saved = api.get('card');
  if (saved && typeof saved === 'object') {
    card.tool = String(saved.tool || '').slice(0, 120);
    card.use = String(saved.use || '').slice(0, 200);
    CRIT.forEach(function (c) {
      var g = saved.grades && saved.grades[c[0]];
      if (g && gradeText[g]) card.grades[c[0]] = g;
      var n = saved.notes && saved.notes[c[0]];
      if (typeof n === 'string') card.notes[c[0]] = n.slice(0, 300);
    });
  }
  var shown = false;

  function el(tag, props, kids) {
    var n = document.createElement(tag), k;
    if (props) for (k in props) {
      if (k === 'text') n.textContent = props[k];
      else if (k === 'class') n.className = props[k];
      else n.setAttribute(k, props[k]);
    }
    (kids || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function save() { api.set('card', card); }
  function graded() { return CRIT.filter(function (c) { return card.grades[c[0]]; }).length; }
  function named() { return card.tool.trim().length > 0; }
  function progress() {
    return (named() ? 'Tool named. ' : 'Name your tool. ') + graded() + ' of 5 criteria graded.';
  }
  function today() {
    try { return new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }); }
    catch (e) { return ''; }
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- form ---------- */
  var nameIn = el('input', { type: 'text', id: 'p42-tool', maxlength: '120', autocomplete: 'off' });
  var useIn = el('input', { type: 'text', id: 'p42-use', maxlength: '200', autocomplete: 'off' });
  nameIn.value = card.tool;
  useIn.value = card.use;
  nameIn.addEventListener('input', function () { card.tool = nameIn.value; save(); });
  useIn.addEventListener('input', function () { card.use = useIn.value; save(); });

  ui.appendChild(el('p', { class: 'lab-label', text: 'Fillable grid. Saved in this browser only.' }));
  ui.appendChild(el('div', { class: 'lab-row' }, [
    el('div', { class: 'p42-field' }, [el('label', { class: 'lab-label', 'for': 'p42-tool', text: 'Tool name' }), nameIn]),
    el('div', { class: 'p42-field' }, [el('label', { class: 'lab-label', 'for': 'p42-use', text: 'What I use it for' }), useIn])
  ]));
  ui.appendChild(el('p', { class: 'p42-key', text: 'Grading key: A strong and checked, B good with one small worry, C mixed or only half checked, D weak, F a problem you would not accept. If you have not checked, leave it ungraded and go look.' }));

  var form = el('div', { class: 'p42-grid' });
  CRIT.forEach(function (c) {
    var key = c[0];
    var fs = el('fieldset', { class: 'p42-crit' });
    fs.appendChild(el('legend', { text: c[1] }));
    fs.appendChild(el('p', { class: 'p42-q', text: c[2] }));
    var grp = el('div', { class: 'lab-row p42-grades' });
    GRADES.forEach(function (g) {
      var id = 'p42-' + key + '-' + g[0];
      var r = el('input', { type: 'radio', name: 'p42-' + key, id: id, value: g[0], 'aria-label': c[1] + ': ' + g[1] });
      if (card.grades[key] === g[0]) r.checked = true;
      r.addEventListener('change', function () {
        card.grades[key] = g[0];
        save();
        api.result(c[1] + ' graded ' + g[0] + '. ' + progress());
      });
      grp.appendChild(el('label', { 'for': id, class: 'p42-opt', title: g[1] }, [r, el('span', { text: ' ' + g[0] })]));
    });
    fs.appendChild(grp);
    var note = el('input', { type: 'text', id: 'p42-note-' + key, maxlength: '300', autocomplete: 'off' });
    note.value = card.notes[key] || '';
    note.addEventListener('input', function () { card.notes[key] = note.value; save(); });
    fs.appendChild(el('div', { class: 'p42-field' }, [
      el('label', { class: 'lab-label', 'for': 'p42-note-' + key, text: 'What did I check? (evidence)' }), note
    ]));
    form.appendChild(fs);
  });
  ui.appendChild(form);

  var showBtn = el('button', { type: 'button', class: 'btn', 'aria-expanded': 'false', text: 'Show printable version' });
  var clearBtn = el('button', { type: 'button', class: 'btn', text: 'Clear the card' });
  ui.appendChild(el('div', { class: 'lab-row' }, [showBtn, clearBtn]));

  /* ---------- printable sheet (in the page; no pop-up needed) ---------- */
  var sheet = el('section', { class: 'p42-sheet', id: 'p42-sheet', 'aria-label': 'Printable tool report card' });
  sheet.hidden = true;
  ui.appendChild(sheet);

  function renderSheet() {
    sheet.textContent = '';
    sheet.appendChild(el('p', { class: 'lab-label', text: 'Tool report card' }));
    sheet.appendChild(el('h4', { class: 'p42-h', text: card.tool.trim() || '(unnamed tool)' }));
    sheet.appendChild(el('p', { class: 'p42-meta', text: 'Used for: ' + (card.use.trim() || 'not filled in') + '. Graded on ' + today() + '.' }));
    var tbl = el('table');
    var head = el('tr');
    ['Criterion', 'Grade', 'What I checked'].forEach(function (h) { head.appendChild(el('th', { scope: 'col', text: h })); });
    tbl.appendChild(el('thead', null, [head]));
    var body = el('tbody');
    CRIT.forEach(function (c) {
      var g = card.grades[c[0]];
      body.appendChild(el('tr', null, [
        el('th', { scope: 'row', text: c[1] }),
        el('td', { text: g ? gradeText[g] : 'Not graded' }),
        el('td', { text: (card.notes[c[0]] || '').trim() || 'Nothing written' })
      ]));
    });
    tbl.appendChild(body);
    sheet.appendChild(tbl);
    sheet.appendChild(el('p', { class: 'p42-meta', text: 'These grades are my own judgment on one day. Tools, terms, and prices change, so re-check before relying on them.' }));
    var pbtn = el('button', { type: 'button', class: 'btn p42-printbtn', text: 'Print or save as PDF' });
    pbtn.addEventListener('click', doPrint);
    sheet.appendChild(pbtn);
  }

  function sheetHtml() {
    var rows = CRIT.map(function (c) {
      var g = card.grades[c[0]];
      return '<tr><th scope="row">' + esc(c[1]) + '</th><td>' + esc(g ? gradeText[g] : 'Not graded') + '</td><td>' +
        esc((card.notes[c[0]] || '').trim() || 'Nothing written') + '</td></tr>';
    }).join('');
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Tool report card</title>' +
      '<style>body{font:16px/1.5 "Segoe UI",Helvetica,Arial,sans-serif;color:#000;background:#fff;margin:32px;max-width:46rem}' +
      'h1{font-size:22px;margin:0 0 4px}p{margin:6px 0}table{border-collapse:collapse;width:100%;margin:16px 0}' +
      'th,td{border:1px solid #000;padding:8px;text-align:left;vertical-align:top}.m{font-size:13px}</style></head><body>' +
      '<p class="m">TOOL REPORT CARD</p><h1>' + esc(card.tool.trim() || '(unnamed tool)') + '</h1>' +
      '<p>Used for: ' + esc(card.use.trim() || 'not filled in') + '. Graded on ' + esc(today()) + '.</p>' +
      '<table><thead><tr><th scope="col">Criterion</th><th scope="col">Grade</th><th scope="col">What I checked</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="m">These grades are my own judgment on one day. Tools, terms, and prices change, so re-check before relying on them.</p>' +
      '<p class="m">Use your browser’s print command (Ctrl+P or Cmd+P) to print or save as PDF.</p></body></html>';
  }

  function doPrint() {
    var w = null;
    try {
      var blob = new Blob([sheetHtml()], { type: 'text/html' });
      var u = URL.createObjectURL(blob);
      w = window.open(u, '_blank');
      if (w) {
        w.addEventListener('load', function () { try { w.focus(); w.print(); } catch (e) { /* user can print manually */ } });
        setTimeout(function () { try { URL.revokeObjectURL(u); } catch (e) { /* ignore */ } }, 60000);
        api.result('Opened the report card in a new tab. Use its print dialog, or Ctrl+P.');
        return;
      }
    } catch (e) { w = null; }
    /* pop-ups blocked: print just the on-page sheet */
    sheet.hidden = false;
    var st = document.createElement('style');
    st.textContent = '@media print{body *{visibility:hidden!important}#p42-sheet,#p42-sheet *{visibility:visible!important}' +
      '#p42-sheet{position:absolute;left:0;top:0;width:100%;background:#fff;color:#000}#p42-sheet *{color:#000!important}.p42-printbtn{display:none!important}}';
    document.head.appendChild(st);
    var cleanup = function () { if (st.parentNode) st.parentNode.removeChild(st); };
    window.addEventListener('afterprint', cleanup, { once: true });
    setTimeout(cleanup, 120000);
    api.result('Your browser blocked the pop-up, so printing the report card on this page instead.');
    try { window.print(); } catch (e) { cleanup(); api.result('Printing is not available here. The printable report card is shown below, and you can copy it.'); }
  }

  showBtn.addEventListener('click', function () {
    if (shown) {
      shown = false;
      sheet.hidden = true;
      showBtn.setAttribute('aria-expanded', 'false');
      showBtn.textContent = 'Show printable version';
      api.result('Printable version hidden. ' + progress());
      return;
    }
    renderSheet();
    shown = true;
    sheet.hidden = false;
    showBtn.setAttribute('aria-expanded', 'true');
    showBtn.textContent = 'Hide printable version';
    if (named() && graded() === CRIT.length) {
      api.result('Report card ready for ' + card.tool.trim() + '. Use "Print or save as PDF" to keep a copy.');
      api.complete({ tool: card.tool.trim().slice(0, 40), graded: graded() });
    } else {
      api.result('Here is the printable version, but it is not finished yet. ' + progress() + ' Grade all five to finish the lab.');
    }
  });

  clearBtn.addEventListener('click', function () {
    card = { tool: '', use: '', grades: {}, notes: {} };
    save();
    nameIn.value = '';
    useIn.value = '';
    Array.prototype.forEach.call(form.querySelectorAll('input'), function (i) {
      if (i.type === 'radio') i.checked = false; else i.value = '';
    });
    shown = false;
    sheet.hidden = true;
    showBtn.setAttribute('aria-expanded', 'false');
    showBtn.textContent = 'Show printable version';
    api.result('Card cleared. Your earlier XP is kept. ' + progress());
  });

  api.result(progress());
});
