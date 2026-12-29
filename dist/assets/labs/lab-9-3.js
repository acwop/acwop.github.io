/* Lab 9.3 Write Your AI Use Statement: a form that turns honest answers into a short disclosure paragraph.
   The statement is only as honest as the answers. Follow your teacher's own format if they gave one. */
AWO.registerLab('9.3', function (ui, api) {
  'use strict';

  var USES = [
    ['brainstorm', 'brainstorm ideas or topics'],
    ['explain', 'explain a concept I did not understand'],
    ['grammar', 'check grammar and spelling in text I wrote'],
    ['feedback', 'give me feedback on my own draft'],
    ['sources', 'suggest sources for me to look up'],
    ['practice', 'make practice questions to study from'],
    ['code', 'explain or debug code I wrote'],
    ['draft', 'draft or rewrite text that appears in my submission']
  ];
  var DID = [
    ['own', 'I wrote the final text myself, in my own words'],
    ['rewrote', 'I rewrote anything I took from it in my own words'],
    ['facts', 'I checked its factual claims against other sources'],
    ['sourcesreal', 'I confirmed that every source it suggested exists and says what it claimed'],
    ['tested', 'I tested any code myself and can explain how it works'],
    ['rejected', 'I rejected or changed suggestions I disagreed with']
  ];
  var TOOLS = ['ChatGPT (OpenAI)', 'Gemini (Google)', 'Claude (Anthropic)', 'Microsoft Copilot', 'An AI tool inside my school account', 'Other (type it below)'];

  var copiedOrSelected = false, generated = false, finished = false;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    if (attrs) for (k in attrs) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function field(id, label, node, hint) {
    var w = el('div', { class: 's93-field' }, [el('label', { for: id, class: 'lab-label', text: label })]);
    if (hint) w.appendChild(el('p', { class: 's93-hint', text: hint }));
    w.appendChild(node); return w;
  }

  ui.appendChild(el('p', null, [
    el('b', { text: 'HONEST IN, HONEST OUT. ' }),
    'This form only writes down what you tell it. It cannot make a statement true, and it cannot replace your teacher’s own format. If your teacher gave you a template, use theirs. Do not paste real personal details.'
  ]));

  // Did you use AI?
  var fsUse = el('fieldset', { class: 's93-fs' }, [el('legend', { class: 'lab-label', text: 'Did you use generative AI for this assignment?' })]);
  var rYes = el('input', { type: 'radio', name: 's93-used', id: 's93-yes', value: 'yes' });
  var rNo = el('input', { type: 'radio', name: 's93-used', id: 's93-no', value: 'no' });
  fsUse.appendChild(el('label', { for: 's93-yes', class: 's93-opt' }, [rYes, ' Yes, I used it for some part of the work']));
  fsUse.appendChild(el('label', { for: 's93-no', class: 's93-opt' }, [rNo, ' No, I did not use it']));
  ui.appendChild(fsUse);

  var iAssign = el('input', { type: 'text', id: 's93-assign', maxlength: '120', autocomplete: 'off' });
  ui.appendChild(field('s93-assign', 'Assignment (optional, for example “Essay 2, The Great Depression”)', iAssign));

  var yesBox = el('div', { class: 's93-yes', hidden: 'hidden' });
  ui.appendChild(yesBox);

  var selTool = el('select', { id: 's93-tool' });
  selTool.appendChild(el('option', { value: '', text: 'Choose a tool' }));
  TOOLS.forEach(function (t) { selTool.appendChild(el('option', { value: t, text: t })); });
  yesBox.appendChild(field('s93-tool', 'Tool (these are examples as of November 2026, not a ranking)', selTool));
  var iOther = el('input', { type: 'text', id: 's93-other', maxlength: '80', autocomplete: 'off' });
  yesBox.appendChild(field('s93-other', 'Tool name or model, if you picked Other (or if you know the model, add it here)', iOther));
  var iDates = el('input', { type: 'text', id: 's93-dates', maxlength: '80', autocomplete: 'off' });
  yesBox.appendChild(field('s93-dates', 'When (a date or dates, for example “Nov. 10” or “Nov. 8 to Nov. 12”)', iDates));

  var fsWhat = el('fieldset', { class: 's93-fs' }, [el('legend', { class: 'lab-label', text: 'What did you use it for? (check all that are true)' })]);
  var useBoxes = {};
  USES.forEach(function (u) {
    var cb = el('input', { type: 'checkbox', id: 's93-u-' + u[0], value: u[0] }); useBoxes[u[0]] = cb;
    fsWhat.appendChild(el('label', { for: 's93-u-' + u[0], class: 's93-opt' }, [cb, ' ' + u[1]]));
  });
  yesBox.appendChild(fsWhat);

  var iAsked = el('textarea', { id: 's93-asked', maxlength: '300', rows: '3' });
  yesBox.appendChild(field('s93-asked', 'What did you ask it? (a sentence or two; optional)', iAsked));
  var iWhere = el('input', { type: 'text', id: 's93-where', maxlength: '120', autocomplete: 'off' });
  yesBox.appendChild(field('s93-where', 'Which part of your work did it touch? (optional, for example “the outline” or “paragraph 3”)', iWhere));

  var fsDid = el('fieldset', { class: 's93-fs' }, [el('legend', { class: 'lab-label', text: 'What did you do yourself? (check only what is true)' })]);
  var didBoxes = {};
  DID.forEach(function (d) {
    var cb = el('input', { type: 'checkbox', id: 's93-d-' + d[0], value: d[0] }); didBoxes[d[0]] = cb;
    fsDid.appendChild(el('label', { for: 's93-d-' + d[0], class: 's93-opt' }, [cb, ' ' + d[1]]));
  });
  yesBox.appendChild(fsDid);

  rYes.addEventListener('change', function () { if (rYes.checked) { yesBox.removeAttribute('hidden'); api.result('Fill in the details, then make the statement.'); } });
  rNo.addEventListener('change', function () { if (rNo.checked) { yesBox.setAttribute('hidden', 'hidden'); api.result('Ready. Make the statement.'); } });

  var row = el('div', { class: 'lab-row' });
  var bGen = el('button', { type: 'button', class: 'btn', text: 'Make my statement' });
  row.appendChild(bGen); ui.appendChild(row);

  var outBox = el('div', { class: 's93-out', hidden: 'hidden' });
  var ta = el('textarea', { id: 's93-text', rows: '8', readonly: 'readonly', 'aria-label': 'Your AI use statement' });
  var row2 = el('div', { class: 'lab-row' });
  var bCopy = el('button', { type: 'button', class: 'btn', text: 'Copy to clipboard' });
  var bSel = el('button', { type: 'button', class: 'btn', text: 'Select the text' });
  row2.appendChild(bCopy); row2.appendChild(bSel);
  outBox.appendChild(el('p', { class: 'lab-label', text: 'Your statement' }));
  outBox.appendChild(ta); outBox.appendChild(row2);
  outBox.appendChild(el('p', { class: 's93-hint', text: 'Read it once more before you paste it. Fix anything that is not exactly true. If copying does not work in your browser, use Select the text and press Ctrl+C (Command+C on a Mac).' }));
  ui.appendChild(outBox);

  function list(arr) {
    if (arr.length <= 1) return arr.join('');
    if (arr.length === 2) return arr[0] + ' and ' + arr[1];
    return arr.slice(0, -1).join(', ') + ', and ' + arr[arr.length - 1];
  }
  function clean(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  function build() {
    var assign = clean(iAssign.value), forWhat = assign ? ' for “' + assign + '”' : ' for this assignment';
    if (rNo.checked) {
      return 'AI use statement. I did not use generative AI tools' + forWhat + '. The ideas, the research, and the writing are my own.';
    }
    var tool = selTool.value, other = clean(iOther.value);
    if (!tool && !other) return { err: 'Choose a tool, or type its name.' };
    var name = (tool && tool.indexOf('Other') !== 0) ? tool : other;
    if (tool && tool.indexOf('Other') !== 0 && other) name = tool + ', ' + other;
    if (!name) return { err: 'You picked Other, so type the tool’s name.' };
    var uses = USES.filter(function (u) { return useBoxes[u[0]].checked; }).map(function (u) { return u[1]; });
    if (!uses.length) return { err: 'Check at least one thing you used it for.' };
    var dates = clean(iDates.value), asked = clean(iAsked.value), where = clean(iWhere.value);
    var did = DID.filter(function (d) { return didBoxes[d[0]].checked; });
    var drafted = useBoxes.draft.checked;
    var t = 'AI use statement. I used ' + name + (dates ? ' on ' + dates : '') + forWhat + '. I used it to ' + list(uses) + '.';
    if (asked) t += ' What I asked it: “' + asked.replace(/[“”"]+/g, '') + '”.';
    if (where) t += ' It touched: ' + where + '.';
    if (drafted) t += ' Some text in my submission came from the AI or was reworded by it' + (where ? ' (' + where + ')' : '') + ', and I am marking that text as AI-assisted.';
    else if (didBoxes.own.checked) t += ' I wrote the final text myself, in my own words.';
    var rest = did.filter(function (d) { return d[0] !== 'own'; }).map(function (d) { return d[1].replace(/^I /, ''); });
    if (rest.length) t += ' I also ' + list(rest) + '.';
    if (!did.length) t += ' I have not checked or changed what it gave me.';
    t += ' I am responsible for everything in this submission.';
    return t;
  }

  bGen.addEventListener('click', function () {
    if (!rYes.checked && !rNo.checked) { api.result('Pick Yes or No first.'); return; }
    var r = build();
    if (r && r.err) { api.result(r.err); return; }
    ta.value = r; outBox.removeAttribute('hidden'); generated = true;
    api.result('Statement made. Copy it or select it to finish.');
    check();
  });

  function done(msg) { copiedOrSelected = true; api.result(msg); check(); }
  function check() {
    if (generated && copiedOrSelected && !finished) { finished = true; api.complete({ used: rYes.checked ? 'yes' : 'no' }); }
  }

  bSel.addEventListener('click', function () { ta.focus(); ta.select(); done('Text selected. Press Ctrl+C (Command+C on a Mac) to copy it.'); });
  bCopy.addEventListener('click', function () {
    var text = ta.value;
    function fallback() {
      try {
        ta.focus(); ta.select();
        var ok = document.execCommand && document.execCommand('copy');
        done(ok ? 'Copied to the clipboard.' : 'Selected. Press Ctrl+C (Command+C on a Mac) to copy.');
      } catch (e) { ta.focus(); ta.select(); done('Selected. Press Ctrl+C (Command+C on a Mac) to copy.'); }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done('Copied to the clipboard.'); }, fallback);
      } else fallback();
    } catch (e) { fallback(); }
  });

  api.result('Choose Yes or No to begin.');
});
