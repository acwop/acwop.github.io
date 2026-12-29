/* Lab 4.1 Pick Your Tool: ten scenarios, pick a kind of tool and a safeguard.
   The "best fit" is always a category plus a habit, never a product. */
AWO.registerLab('4.1', function (ui, api) {
  'use strict';

  var CATS = [
    ['chat', 'Chat assistant'],
    ['search', 'Search and research tool'],
    ['writing', 'Writing and feedback tool'],
    ['coding', 'Coding helper'],
    ['media', 'Image, audio, or video generator'],
    ['study', 'Study tool (flashcards, tutor, notes)'],
    ['math', 'Math or science helper'],
    ['translate', 'Translation or accessibility tool'],
    ['none', 'No AI needed']
  ];
  var SAFE = [
    ['verify', 'Check key facts against my notes, a textbook, or a second source'],
    ['run', 'Run it and test it myself'],
    ['open', 'Open every source and confirm it says that'],
    ['private', 'Leave out private details before pasting'],
    ['expert', 'Have a person who knows the language or subject check it'],
    ['rules', 'Check the class rules or ask the teacher first'],
    ['redo', 'Redo one step by hand to confirm'],
    ['mine', 'Keep the thinking mine: ask for comments, not a rewrite']
  ];
  var catName = {}, safeName = {};
  CATS.forEach(function (c) { catName[c[0]] = c[1]; });
  SAFE.forEach(function (s) { safeName[s[0]] = s[1]; });

  /* All scenarios are fictional and neutral. best = best-fit category, alt = other reasonable categories,
     safe = best safeguard, okSafe = other reasonable safeguards. */
  var SCEN = [
    { t: 'I need to understand why the Treaty of Versailles mattered, for a unit review.',
      best: 'chat', alt: ['search', 'study'], safe: 'verify', okSafe: ['open'],
      trap: 'A fluent summary can sound settled when the order of causes is still argued about, and it can get a date or a detail slightly wrong. Check whatever will end up on your test against your textbook.' },
    { t: 'My Python loop prints the same number forever and I do not know why.',
      best: 'coding', alt: ['chat'], safe: 'run', okSafe: ['redo', 'private'],
      trap: 'A suggested fix can look right and quietly change what the program does, and a fix you paste in without understanding leaves you stuck again next week. Run it with a few test inputs, and never paste passwords or keys.' },
    { t: 'I need to translate an email for my grandmother, who reads Spanish. It mentions a family member’s health.',
      best: 'translate', alt: ['chat'], safe: 'private', okSafe: ['expert'],
      trap: 'Two traps. The health news is private, so leave out names and details before pasting anything. And machine translation can miss tone or idiom, so a warm note can read cold. If you can, have a Spanish speaker look it over.' },
    { t: 'I need three reliable sources for a report on how honeybees communicate.',
      best: 'search', alt: [], safe: 'open', okSafe: ['verify'],
      trap: 'A tool can produce citations that look real but do not exist, or do not say what it claims. Open every link and find the actual sentence. A chat assistant that only talks gives you nothing to open.' },
    { t: 'I have a draft essay and want to know where my argument gets muddy.',
      best: 'writing', alt: ['chat'], safe: 'mine', okSafe: ['rules'],
      trap: 'The easy slide from "show me where it is muddy" to "rewrite it for me." A rewrite in the tool’s voice is not your essay, and your teacher may have rules about it. Ask for comments, not new sentences.' },
    { t: 'I want flashcards from my biology notes for Friday’s quiz.',
      best: 'study', alt: ['chat'], safe: 'verify', okSafe: ['expert'],
      trap: 'A card with a wrong fact is worse than no card, because you will memorize it. Read each card against your notes before you study from it.' },
    { t: 'I need to solve 2x² − 5x − 3 = 0 and see how it is done.',
      best: 'math', alt: ['chat'], safe: 'redo', okSafe: ['verify'],
      trap: 'You can copy the steps without understanding any of them, and a chat assistant can slip on arithmetic while sounding sure. Plug each answer back into the equation to see whether it works.' },
    { t: 'I need a picture for the school bake sale poster.',
      best: 'media', alt: [], safe: 'rules', okSafe: ['mine'],
      trap: 'Words inside a generated picture can come out wrong, so add the date and price yourself and proofread everything. Skip real people’s faces. And check whether your school or club wants AI-made images labeled.' },
    { t: 'I need to know what format my teacher wants for the lab report, and when it is due.',
      best: 'none', alt: [], safe: 'rules', okSafe: [],
      trap: 'A chatbot has never seen your assignment sheet and will guess a format anyway. The real answer is on the sheet or with your teacher, and asking costs one sentence.' },
    { t: 'A classmate who is hard of hearing needs captions for our group video.',
      best: 'translate', alt: [], safe: 'expert', okSafe: ['verify'],
      trap: 'Automatic captions stumble on names, jargon, and anything said fast or over music. Have a person read through them before you share, because the point is that they actually work for your classmate.' }
  ];

  var saved = api.get('answers') || {};
  var answers = {};   // index -> {cat, safe}
  var rows = [];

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
  function select(id, label, opts) {
    var s = el('select', { id: id });
    s.appendChild(el('option', { value: '', text: 'Choose one' }));
    opts.forEach(function (o) { s.appendChild(el('option', { value: o[0], text: o[1] })); });
    return el('div', { class: 'p41-field' }, [el('label', { class: 'lab-label', 'for': id, text: label }), s]);
  }

  function count() { return Object.keys(answers).length; }

  function judgeCat(sc, c) { return c === sc.best ? 'best' : (sc.alt.indexOf(c) >= 0 ? 'ok' : 'miss'); }
  function judgeSafe(sc, s) { return s === sc.safe ? 'best' : (sc.okSafe.indexOf(s) >= 0 ? 'ok' : 'miss'); }
  var CWORD = { best: 'Best fit.', ok: 'Also reasonable.', miss: 'Not the best fit here.' };
  var SWORD = { best: 'Best safeguard.', ok: 'Also a good habit.', miss: 'Does not match the main risk.' };

  function renderFeedback(i) {
    var sc = SCEN[i], a = answers[i], box = rows[i].fb;
    box.textContent = '';
    var jc = judgeCat(sc, a.cat), js = judgeSafe(sc, a.safe);
    box.appendChild(el('p', null, [el('b', { text: 'Your tool: ' }), catName[a.cat] + '. ' + CWORD[jc]]));
    box.appendChild(el('p', null, [el('b', { text: 'Your safeguard: ' }), safeName[a.safe] + '. ' + SWORD[js]]));
    var alts = sc.alt.map(function (c) { return catName[c]; });
    var fit = 'Best fit: ' + catName[sc.best] + (alts.length ? ' (also reasonable: ' + alts.join('; ') + ')' : '') + ', with this safeguard: ' + safeName[sc.safe] + '.';
    box.appendChild(el('p', null, [el('b', { text: 'Why: ' }), fit]));
    box.appendChild(el('p', null, [el('b', { text: 'The trap: ' }), sc.trap]));
    box.hidden = false;
    rows[i].status.textContent = 'Answered';
  }

  function progressText() { return count() + ' of ' + SCEN.length + ' scenarios answered.'; }

  function check(i) {
    var cat = rows[i].cat.value, safe = rows[i].safe.value;
    if (!cat || !safe) {
      api.result('Scenario ' + (i + 1) + ': choose both a kind of tool and a safeguard first. ' + progressText());
      return;
    }
    answers[i] = { cat: cat, safe: safe };
    api.set('answers', answers);
    renderFeedback(i);
    if (count() === SCEN.length) {
      var bestCat = 0, bestSafe = 0;
      SCEN.forEach(function (sc, k) {
        if (judgeCat(sc, answers[k].cat) === 'best') bestCat++;
        if (judgeSafe(sc, answers[k].safe) === 'best') bestSafe++;
      });
      api.result('All ten answered. You matched the best-fit tool on ' + bestCat + ' of 10 and the best safeguard on ' + bestSafe + ' of 10. Several scenarios had more than one reasonable answer.');
      api.complete({ bestCat: bestCat, bestSafe: bestSafe });
    } else {
      api.result('Scenario ' + (i + 1) + ' checked. ' + progressText());
    }
  }

  ui.appendChild(el('p', { class: 'lab-label', text: 'Toy model: simplified categories, fictional scenarios' }));
  ui.appendChild(el('p', { text: 'For each job, pick the kind of tool you would reach for and the one safeguard you would use. Real tools overlap, so the answers here are about the category and the habit, never a product.' }));

  var list = el('ol', { class: 'p41-list' });
  SCEN.forEach(function (sc, i) {
    var fs = el('fieldset', { class: 'p41-item' });
    fs.appendChild(el('legend', { text: 'Scenario ' + (i + 1) + ' of ' + SCEN.length }));
    fs.appendChild(el('p', { class: 'p41-scn', text: sc.t }));
    var f1 = select('p41-cat-' + i, 'Kind of tool', CATS);
    var f2 = select('p41-safe-' + i, 'Safeguard', SAFE);
    var btn = el('button', { type: 'button', class: 'btn', text: 'Check my pick' });
    var status = el('span', { class: 'lab-label p41-status', text: 'Not answered' });
    var fb = el('div', { class: 'p41-fb', 'aria-live': 'polite' });
    fb.hidden = true;
    fs.appendChild(el('div', { class: 'lab-row' }, [f1, f2]));
    fs.appendChild(el('div', { class: 'lab-row' }, [btn, status]));
    fs.appendChild(fb);
    var row = { cat: f1.querySelector('select'), safe: f2.querySelector('select'), fb: fb, status: status };
    rows.push(row);
    btn.addEventListener('click', function () { check(i); });
    list.appendChild(el('li', null, [fs]));
  });
  ui.appendChild(list);

  /* restore earlier answers (display only; completion needs a fresh check click) */
  Object.keys(saved).forEach(function (k) {
    var i = +k, a = saved[k];
    if (!(i >= 0 && i < SCEN.length) || !a || !catName[a.cat] || !safeName[a.safe]) return;
    answers[i] = { cat: a.cat, safe: a.safe };
    rows[i].cat.value = a.cat;
    rows[i].safe.value = a.safe;
    renderFeedback(i);
  });
  if (count()) api.result('Welcome back. ' + progressText());
  else api.result(progressText());
});
