/* Lab 6.1 Workflow Builder: order and tag the steps of a fictional two-page history essay, then compare
   with ONE reasonable recommended workflow. Teachers differ; each step says what facts would change the call. */
AWO.registerLab('6.1', function (ui, api) {
  'use strict';

  var TAGS = [['human', 'Human only'], ['ai', 'AI-assisted'], ['off', 'Off-limits']];
  var tagName = {};
  TAGS.forEach(function (t) { tagName[t[0]] = t[1]; });

  /* rec = recommended tag. why = why that tag. change = facts that would change it. */
  var STEPS = [
    { id: 'ask', t: 'Read the assignment sheet and ask your teacher what AI use is allowed on this one.', rec: 'human',
      why: 'Every other call depends on this answer, and only your teacher can give it. A chatbot has never seen your assignment sheet.',
      change: 'If the sheet already states the rule clearly, this shrinks to "read it." If it is silent, this step becomes more important, not less.' },
    { id: 'orient', t: 'Ask a chatbot for a short overview of the Reformation, so you know the names and the timeline.', rec: 'ai',
      why: 'Getting oriented is a low-stakes use: you are building a rough map, not producing anything you will hand in. The map can be wrong, which is why the next steps exist.',
      change: 'If your teacher bans AI for research, or you cannot check what it says, make this human only and use your textbook or an encyclopedia instead.' },
    { id: 'sources', t: 'Find and read three sources in your library catalog or textbook and take notes in your own words.', rec: 'human',
      why: 'This is where your evidence comes from, and reading is the part that teaches you something. A chatbot summary is not a source you can cite.',
      change: 'Some classes allow an AI tool that searches and links to real documents. You would still open and read each document yourself.' },
    { id: 'check', t: 'Check each date and fact from the chatbot overview against your sources.', rec: 'human',
      why: 'The checker needs checking. Chapter 7 is about why: fluent text can contain slips, and only your sources can tell you which sentences are the slips.',
      change: 'Almost nothing. If you skipped step 2, you can skip this one, but then you have no map at all, and that is a different problem.' },
    { id: 'thesis', t: 'Write your thesis, the one-sentence answer to the question, yourself.', rec: 'human',
      why: 'The thesis is the thinking. Hand it off and the rest of the essay is decoration around someone else\'s idea.',
      change: 'Some teachers allow AI help finding a thesis. If yours does, "AI-assisted" is defensible, as long as the final claim is a choice you can defend out loud.' },
    { id: 'argue', t: 'Ask a chatbot to argue against your thesis and list the strongest objections.', rec: 'ai',
      why: 'A sparring partner that never gets tired is useful. You still decide which objections are fair and answer them in your own words.',
      change: 'If brainstorming and idea help are banned, make this human only and ask a classmate or your teacher for objections instead.' },
    { id: 'outline', t: 'Make an outline, then ask a chatbot to point out gaps and weak links (comments only, no rewriting).', rec: 'ai',
      why: 'Asking for comments keeps the structure yours. Asking for a new outline would hand the structure off, which is a bigger step.',
      change: 'Teachers who allow only idea generation may not allow feedback on structure. Teachers who allow more may allow an AI-suggested outline. Ask which.' },
    { id: 'draft', t: 'Write the first draft yourself, even the ugly parts.', rec: 'human',
      why: 'Drafting is where you find out what you actually think. It is also the skill the assignment is trying to build.',
      change: 'Only a teacher who explicitly assigns a collaborative AI draft changes this, and then the assignment itself is different and disclosure is part of it.' },
    { id: 'paste', t: 'Ask a chatbot to write the body paragraphs, then paste them into your draft.', rec: 'off',
      why: 'This is ghostwriting. It removes the thinking and the practice, and most teachers would not accept it as your work. It also invites invented facts into your essay.',
      change: 'Only if the teacher assigns it, for example "critique an AI-written paragraph," with disclosure. Without that, assume no.' },
    { id: 'feedback', t: 'Paste your finished draft into a chatbot and ask for feedback on clarity and structure: comments, not rewrites.', rec: 'ai',
      why: 'A reader that responds in seconds is handy for catching confusing spots. Comments leave the sentences yours.',
      change: 'Many classes allow this, but some do not. If yours does not say, ask. If your school has rules about pasting your work into outside tools, follow them.' },
    { id: 'revise', t: 'Decide which feedback to use and revise in your own words.', rec: 'human',
      why: 'Accepting and rejecting advice is the editing skill. Pasting in the tool\'s rewrite skips it.',
      change: 'None. This step is yours in nearly every version of the rules.' },
    { id: 'cites', t: 'Ask a chatbot to write your bibliography from memory and paste it in without opening the sources.', rec: 'off',
      why: 'Chatbots can invent references that look real. A citation you never opened is a claim you never checked (Chapter 7 has a lab on this).',
      change: 'A citation-formatting tool is fine in many classes, but only for sources you already found, opened, and read.' },
    { id: 'log', t: 'Write your AI-use log: date, tool, what you asked, what you changed, what you verified.', rec: 'human',
      why: 'A log is the honest record of what you did. It is easy to write while the details are fresh and hard to reconstruct a week later.',
      change: 'If your teacher asks for a different disclosure format, use theirs. The log is still a good habit for yourself.' }
  ];
  var byId = {};
  STEPS.forEach(function (s) { byId[s.id] = s; });

  /* "a must come before b" pairs, in plain words. Order is only checked among these, so there are many fine orders. */
  var DEPS = [
    ['ask', 'orient', 'Ask your teacher before you use any AI, or you may be breaking a rule you could have checked.'],
    ['orient', 'sources', 'A rough map first makes the reading go faster.'],
    ['orient', 'check', 'You cannot check an overview that does not exist yet.'],
    ['sources', 'check', 'You need the sources in hand before you can check anything against them.'],
    ['sources', 'thesis', 'Take a position after you have read, not before.'],
    ['check', 'draft', 'Fix the facts before they end up in a draft.'],
    ['thesis', 'argue', 'You need a claim before something can argue against it.'],
    ['argue', 'outline', 'Objections should shape the outline, not arrive after it is done.'],
    ['thesis', 'outline', 'The outline serves the thesis.'],
    ['outline', 'draft', 'Plan, then write.'],
    ['draft', 'feedback', 'Feedback needs something finished to react to.'],
    ['feedback', 'revise', 'Revise after the feedback arrives.'],
    ['revise', 'log', 'Log what you actually did, after you did it.']
  ];

  var START = ['feedback', 'cites', 'thesis', 'log', 'orient', 'draft', 'paste', 'check', 'ask', 'revise', 'outline', 'sources', 'argue'];
  var order = (api.get('order') || []).slice();
  var valid = order.length === STEPS.length && STEPS.every(function (s) { return order.indexOf(s.id) > -1; });
  if (!valid) order = START.slice();
  var tags = api.get('tags') || {};
  Object.keys(tags).forEach(function (k) { if (!byId[k] || !tagName[tags[k]]) delete tags[k]; });
  var moved = !!api.get('moved') || (JSON.stringify(order) !== JSON.stringify(START));
  var compared = false;
  var focusKey = null;
  var dragId = null;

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

  var root = h('div', { class: 'w61' });
  ui.appendChild(root);

  var intro = h('div', { class: 'w61-intro' }, [
    h('p', { class: 'lab-label', text: 'The assignment (fictional)' }),
    h('p', { text: 'Your 10th-grade history teacher assigns a two-page essay: "To what extent did the printing press cause the Protestant Reformation to spread?" Three sources are required. It is due in a week. The sheet says only: "See the class AI statement." You have not seen one.' }),
    h('p', { class: 'w61-note', text: 'Thirteen steps are listed in a scrambled order. Put them in the order you would do them with the move buttons (or drag), and tag every step. The recommended workflow is one reasonable option. Teachers differ, and your teacher\'s rules beat it.' }),
    h('ul', { class: 'w61-legend' }, [
      h('li', {}, [h('b', { text: 'Human only: ' }), 'you do it, no AI.']),
      h('li', {}, [h('b', { text: 'AI-assisted: ' }), 'AI helps, and you decide and do the thinking.']),
      h('li', {}, [h('b', { text: 'Off-limits: ' }), 'do not do it this way.'])
    ])
  ]);
  root.appendChild(intro);

  var list = h('ol', { class: 'w61-list', 'aria-label': 'Workflow steps, in your current order' });
  root.appendChild(list);

  var actions = h('div', { class: 'lab-row w61-actions' });
  var cmpBtn = h('button', { type: 'button', class: 'btn', text: 'Compare with the recommended workflow' });
  var status = h('span', { class: 'w61-status', 'aria-hidden': 'true' });
  actions.appendChild(cmpBtn);
  actions.appendChild(status);
  root.appendChild(actions);

  var out = h('div', { class: 'w61-out', hidden: '' });
  root.appendChild(out);

  function save() { api.set('order', order); api.set('tags', tags); api.set('moved', moved); }

  function taggedCount() { return Object.keys(tags).length; }

  function updateStatus() {
    var n = taggedCount(), total = STEPS.length;
    var ready = n === total && moved;
    status.textContent = n + ' of ' + total + ' tagged' + (moved ? '' : ' · move at least one step');
    cmpBtn.disabled = !ready;
    cmpBtn.setAttribute('aria-disabled', ready ? 'false' : 'true');
  }

  function move(id, delta) {
    var i = order.indexOf(id), j = i + delta;
    if (i < 0 || j < 0 || j >= order.length) return;
    order.splice(i, 1);
    order.splice(j, 0, id);
    moved = true;
    save();
    focusKey = id + (delta < 0 ? ':up' : ':down');
    api.result('Moved to position ' + (j + 1) + ' of ' + order.length + ': ' + byId[id].t);
    clearCompare();
    render();
  }

  function dropBefore(srcId, targetId) {
    if (!srcId || srcId === targetId) return;
    var i = order.indexOf(srcId);
    order.splice(i, 1);
    var j = order.indexOf(targetId);
    order.splice(j, 0, srcId);
    moved = true;
    save();
    focusKey = srcId + ':up';
    api.result('Moved to position ' + (order.indexOf(srcId) + 1) + ' of ' + order.length + '.');
    clearCompare();
    render();
  }

  function clearCompare() { if (compared) { compared = false; out.hidden = true; out.textContent = ''; } }

  function render() {
    list.textContent = '';
    order.forEach(function (id, idx) {
      var s = byId[id];
      var li = h('li', { class: 'w61-item', 'data-id': id, draggable: 'true' });
      var head = h('div', { class: 'w61-head' }, [
        h('span', { class: 'w61-pos', 'aria-hidden': 'true', text: String(idx + 1) }),
        h('span', { class: 'w61-grip', 'aria-hidden': 'true', title: 'Drag to reorder', text: '::' }),
        h('span', { class: 'w61-text', text: s.t })
      ]);
      var up = h('button', { type: 'button', class: 'btn w61-mv', 'data-k': id + ':up', 'aria-label': 'Move up (now position ' + (idx + 1) + '): ' + s.t, text: 'Move up' });
      var dn = h('button', { type: 'button', class: 'btn w61-mv', 'data-k': id + ':down', 'aria-label': 'Move down (now position ' + (idx + 1) + '): ' + s.t, text: 'Move down' });
      if (idx === 0) up.disabled = true;
      if (idx === order.length - 1) dn.disabled = true;
      up.addEventListener('click', function () { move(id, -1); });
      dn.addEventListener('click', function () { move(id, 1); });
      var fs = h('fieldset', { class: 'w61-tags' }, [h('legend', { class: 'sr-only w61-sr', text: 'Tag for: ' + s.t })]);
      TAGS.forEach(function (t) {
        var inp = h('input', { type: 'radio', name: 'w61-' + id, value: t[0] });
        if (tags[id] === t[0]) inp.checked = true;
        inp.addEventListener('change', function () {
          tags[id] = t[0];
          save();
          clearCompare();
          updateStatus();
          api.result('Tagged "' + tagName[t[0]] + '". ' + taggedCount() + ' of ' + STEPS.length + ' steps tagged.');
        });
        fs.appendChild(h('label', { class: 'w61-opt' }, [inp, h('span', { text: t[1] })]));
      });
      li.appendChild(head);
      li.appendChild(h('div', { class: 'w61-ctl' }, [up, dn, fs]));
      li.addEventListener('dragstart', function (e) {
        dragId = id;
        try { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; } catch (x) { /* ignore */ }
      });
      li.addEventListener('dragover', function (e) { if (dragId) e.preventDefault(); });
      li.addEventListener('drop', function (e) { e.preventDefault(); var d = dragId; dragId = null; dropBefore(d, id); });
      li.addEventListener('dragend', function () { dragId = null; });
      list.appendChild(li);
    });
    if (focusKey) {
      var b = list.querySelector('button[data-k="' + focusKey + '"]');
      if (!b || b.disabled) {
        var base = focusKey.split(':')[0];
        b = list.querySelector('button[data-k="' + base + ':down"]:not([disabled])') || list.querySelector('button[data-k="' + base + ':up"]:not([disabled])');
      }
      if (b) b.focus();
      focusKey = null;
    }
    updateStatus();
  }

  function compare() {
    if (taggedCount() !== STEPS.length || !moved) return;
    var pos = {};
    order.forEach(function (id, i) { pos[id] = i; });
    var bad = DEPS.filter(function (d) { return pos[d[0]] > pos[d[1]]; });
    var good = DEPS.length - bad.length;
    var match = STEPS.filter(function (s) { return tags[s.id] === s.rec; }).length;

    out.textContent = '';
    out.appendChild(h('p', { class: 'lab-label', text: 'Your workflow against the recommended one' }));
    out.appendChild(h('p', { class: 'w61-score', text: 'Order: ' + good + ' of ' + DEPS.length + ' "this before that" dependencies respected. Tags: ' + match + ' of ' + STEPS.length + ' match.' }));
    out.appendChild(h('p', { class: 'w61-note', text: 'A mismatch is not automatically a mistake. Where your tag is stricter than the recommendation, you may be right for your class. Where it is looser, check the "what would change it" note.' }));

    if (bad.length) {
      var ul = h('ul', { class: 'w61-bad' });
      bad.forEach(function (d) {
        ul.appendChild(h('li', {}, [h('b', { text: 'Out of order: ' }), '"' + short(byId[d[0]].t) + '" should come before "' + short(byId[d[1]].t) + '." ' + d[2]]));
      });
      out.appendChild(h('p', { class: 'lab-label', text: 'Order differences' }));
      out.appendChild(ul);
    } else {
      out.appendChild(h('p', { text: 'Every dependency is in order. Plenty of different orders do that, so yours does not have to match the recommended list line by line.' }));
    }

    var tbl = h('table', { class: 'w61-tbl' });
    tbl.appendChild(h('thead', {}, [h('tr', {}, [h('th', { scope: 'col', text: 'Step' }), h('th', { scope: 'col', text: 'You' }), h('th', { scope: 'col', text: 'Recommended' }), h('th', { scope: 'col', text: 'Why, and what would change it' })])]));
    var tb = h('tbody');
    STEPS.forEach(function (s) {
      var same = tags[s.id] === s.rec;
      tb.appendChild(h('tr', {}, [
        h('td', { text: short(s.t) }),
        h('td', { text: tagName[tags[s.id]] + (same ? ' (match)' : ' (differs)') }),
        h('td', { text: tagName[s.rec] }),
        h('td', {}, [s.why + ' ', h('i', { text: 'What would change it: ' + s.change })])
      ]));
    });
    tbl.appendChild(tb);
    out.appendChild(tbl);

    var rl = h('ol', { class: 'w61-rec' });
    recOrder().forEach(function (s) { rl.appendChild(h('li', { text: short(s.t) + ' [' + tagName[s.rec] + ']' })); });
    out.appendChild(h('p', { class: 'lab-label', text: 'One reasonable order (the two off-limits steps have no place in it)' }));
    out.appendChild(rl);

    out.hidden = false;
    compared = true;
    api.result('Compared. ' + good + ' of ' + DEPS.length + ' order dependencies respected, ' + match + ' of ' + STEPS.length + ' tags match the recommendation.');
    api.complete({ deps: good, tags: match });
  }

  function recOrder() {
    var ids = ['ask', 'orient', 'sources', 'check', 'thesis', 'argue', 'outline', 'draft', 'feedback', 'revise', 'log'];
    return ids.map(function (i) { return byId[i]; });
  }

  function short(t) { return t.length > 78 ? t.slice(0, 75).replace(/\s+\S*$/, '') + '...' : t; }

  cmpBtn.addEventListener('click', compare);
  render();
  api.result(api.done() ? 'You have completed this lab before. Reorder and tag again any time.' : 'Tag all thirteen steps and move at least one, then compare.');
});
