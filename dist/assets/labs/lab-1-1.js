/* Lab 1.1: Rules vs Learning. Canned, fictional messages. Deterministic.
   The "learned" filter is a tiny word-counting model trained on 38 other canned messages. A toy. */
AWO.registerLab('1.1', function (ui, api) {
  'use strict';

  // ---- the 20 test messages (all fictional). s: 1 = spam, 0 = real ----
  var MSGS = [
    { t: 'CONGRATULATIONS! You have been selected to win a $500 gift card. Click here to claim your prize.', s: 1 },
    { t: 'Friday’s first period is FREE for everyone because of the assembly. Please bring your permission slip to Ms. Alvarez.', s: 0 },
    { t: 'Your account has been locked. Verify your password at the link below within 24 hours to avoid closure.', s: 1 },
    { t: 'Can you send me the chemistry notes? I was out sick and I am totally lost on moles. Thanks!', s: 0 },
    { t: 'Hi Sam, I saw your profile and found a way to earn $300 a day from your couch. No experience needed.', s: 1 },
    { t: 'Your password was changed successfully. If this was not you, visit the school help desk in person.', s: 0 },
    { t: 'Dear friend, I am a prince with four million dollars and I need your help moving it. Reply with your bank details.', s: 1 },
    { t: 'Congratulations on making the team! First practice is Monday at 3:30 on the east field.', s: 0 },
    { t: 'Your package could not be delivered. Pay a small fee at the link to schedule a new delivery.', s: 1 },
    { t: 'Mom says dinner is at six. Can you pick up milk on the way home? Reply when you see this.', s: 0 },
    { t: 'Hey! Long time no talk. Check out my new store, everything is 90% off today only.', s: 1 },
    { t: 'The school store has hoodies on sale, 20% off for students through Friday.', s: 0 },
    { t: 'Lose ten pounds in one week with this one weird trick that doctors hate.', s: 1 },
    { t: 'Win or lose, I am proud of the band tonight. Pizza at my place after?', s: 0 },
    { t: 'FREE phone upgrade waiting for you. Act now, this offer ends tonight!!!', s: 1 },
    { t: 'Your library hold is ready for pickup at the front desk until Thursday afternoon.', s: 0 },
    { t: 'Your invoice 88213 is attached. Open the file to see the charges for your recent purchase.', s: 1 },
    { t: 'Group project: I made a shared doc, so please click the link in our class chat and add your slides by Wednesday.', s: 0 },
    { t: 'Practice moved to the east field today because the gym floor is being waxed. Bring water. Coach Reyes', s: 0 },
    { t: 'Reminder: the science fair sign-up form is in room 114. Entry fee is waived for all students.', s: 0 }
  ];
  var SPAM_TOTAL = MSGS.filter(function (m) { return m.s; }).length;

  // ---- 38 other canned messages the toy filter learns from. s: 1 = spam ----
  var TRAIN = [
    ['You have won a gift card! Click here to claim your free prize now.', 1],
    ['Act now! Limited offer, free bonus for the first hundred people who reply.', 1],
    ['Your bank account is suspended. Verify your details at this link to avoid closing.', 1],
    ['Earn $200 a day working from home, no experience required, start today.', 1],
    ['Urgent: I am a lawyer with a fortune to transfer and need your bank details.', 1],
    ['Your parcel is held at customs. Pay the small fee at this link to release it.', 1],
    ['Huge sale, 80% off everything, today only. Visit my store before it ends!', 1],
    ['Lose 15 pounds fast with this one simple trick doctors do not want you to know.', 1],
    ['Congratulations winner! Claim your cash prize now, no purchase needed.', 1],
    ['Make money fast from your couch, easy and guaranteed, no experience needed.', 1],
    ['Verify your password now or your account will be locked within 24 hours.', 1],
    ['Dear friend, I have a business deal for you. Send your bank details to receive funds.', 1],
    ['Hot singles near you want to chat, click this link and see who is waiting.', 1],
    ['Cheap meds with no prescription needed, order today and save 70% on everything.', 1],
    ['Final notice: your delivery is waiting, pay a fee at the link below to claim it.', 1],
    ['Exclusive trick to lose weight in seven days, this one weird secret works for everyone.', 1],
    ['You are a lucky winner, act now and click here to get your free gift card.', 1],
    ['Do you have time to talk after class? I want to ask about the history essay.', 0],
    ['Dinner is at seven tonight. Can you grab bread on the way home?', 0],
    ['Free period tomorrow because of the assembly, so bring your book to the library.', 0],
    ['Your tutoring session is moved to Thursday at four. Same room as last time.', 0],
    ['Congratulations on your score! The whole class did better on this quiz than the last one.', 0],
    ['Your password reset was completed. If this was not you, please see the help desk in person.', 0],
    ['The bake sale is Friday, cookies are two dollars each. Please bring cash if you can.', 0],
    ['Team practice is at 3:30 on the field. Bring water and your jersey.', 0],
    ['I attached the chemistry notes. Let me know if anything is unclear, and good luck!', 0],
    ['Your order of two notebooks has shipped and should arrive on Tuesday.', 0],
    ['Can you come over to work on the group slides? I can click through the draft with you.', 0],
    ['We win some and lose some, but the show was great. See you at rehearsal on Monday!', 0],
    ['The school play tickets are on sale, ten percent off for students this week.', 0],
    ['Please return your library books by Friday. There is no fee if they are back on time.', 0],
    ['Long time no talk! How was your trip? Send pictures when you get a chance.', 0],
    ['Reminder: bring your permission slip for the field trip to Ms. Alvarez on Wednesday.', 0],
    ['Your delivery of lunch menus arrives in the front office on Monday morning.', 0],
    ['Open the shared doc and add your part of the presentation before class tomorrow.', 0],
    ['Lunch is at noon. I saved you a seat near the window, come find me.', 0],
    ['The science club meets on Tuesday. Everyone is welcome, no experience needed.', 0],
    ['Winner of the art contest will be announced Friday. Good luck to everyone who entered!', 0]
  ];

  // ---- toy learned filter: count which words show up in spam vs real, then add up evidence ----
  function tokens(s) {
    return String(s).toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 1; });
  }
  var model = (function () {
    var c = [{}, {}], n = [0, 0], vocab = {};
    TRAIN.forEach(function (r) {
      var seen = {};
      n[r[1]]++;
      tokens(r[0]).forEach(function (w) {
        if (seen[w]) return;
        seen[w] = 1;
        c[r[1]][w] = (c[r[1]][w] || 0) + 1;
        vocab[w] = 1;
      });
    });
    return { c: c, n: n, vocab: vocab };
  })();
  function wordWeight(w) {
    var ps = ((model.c[1][w] || 0) + 1) / (model.n[1] + 2), ph = ((model.c[0][w] || 0) + 1) / (model.n[0] + 2);
    return Math.log(ps / ph);
  }
  function learnedFlags(text) {
    var s = Math.log(model.n[1] / model.n[0]), seen = {};
    tokens(text).forEach(function (w) {
      if (seen[w] || !model.vocab[w]) return;
      seen[w] = 1;
      s += wordWeight(w);
    });
    return s > 0;
  }
  var STOP = ' the of on it if can to a an in is you your for and at as be or are was this that with we my me our by from so do not no '.split(' ');
  function topWords(sign, k) {
    var out = [];
    Object.keys(model.vocab).forEach(function (w) {
      var total = (model.c[0][w] || 0) + (model.c[1][w] || 0);
      if (total < 3 || STOP.indexOf(w) !== -1) return;
      out.push({ w: w, v: wordWeight(w) });
    });
    out.sort(function (a, b) { return sign * (b.v - a.v) || (a.w < b.w ? -1 : 1); });
    return out.slice(0, k).map(function (o) { return o.w; });
  }
  var LEARNED = MSGS.map(function (m) { return learnedFlags(m.t); });

  // ---- scoring ----
  function runRules(rules) {
    var flags = MSGS.map(function (m) {
      var low = m.t.toLowerCase();
      return rules.some(function (r) { return low.indexOf(r) !== -1; });
    });
    return flags;
  }
  function tally(flags) {
    var caught = 0, falseAlarms = 0, flagged = 0;
    MSGS.forEach(function (m, i) {
      if (flags[i]) { flagged++; if (m.s) caught++; else falseAlarms++; }
    });
    return { flagged: flagged, caught: caught, missed: SPAM_TOTAL - caught, falseAlarms: falseAlarms,
      precision: flagged ? Math.round(100 * caught / flagged) + '%' : 'n/a (nothing flagged)' };
  }
  function verdict(m, flagged) {
    if (m.s && flagged) return 'caught';
    if (m.s && !flagged) return 'MISSED spam';
    if (!m.s && flagged) return 'FALSE ALARM';
    return 'ok, passed';
  }

  // ---- DOM helpers ----
  function el(tag, props, kids) {
    var e = document.createElement(tag), k;
    props = props || {};
    for (k in props) { if (k === 'text') e.textContent = props[k]; else if (k === 'cls') e.className = props[k]; else e.setAttribute(k, props[k]); }
    (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }

  var saved = api.get('rules');
  var draft = Array.isArray(saved) ? saved.slice(0, 5) : [];
  while (draft.length < 5) draft.push('');

  var inputs = [];
  var fs = el('fieldset', { cls: 'l11-rules' }, [el('legend', { text: 'Your rules (up to 5). A message is flagged as spam if it contains ANY of them, anywhere, ignoring capitals.' })]);
  draft.forEach(function (v, i) {
    var id = 'l11-rule-' + i;
    var inp = el('input', { type: 'text', id: id, maxlength: '40', autocomplete: 'off', spellcheck: 'false' });
    inp.value = String(v || '').slice(0, 40);
    inputs.push(inp);
    fs.appendChild(el('div', { cls: 'lab-row' }, [el('label', { 'for': id, cls: 'lab-label', text: 'Rule ' + (i + 1) + ': flag if it contains' }), inp]));
  });
  ui.appendChild(fs);

  var runBtn = el('button', { type: 'button', cls: 'btn', text: 'Run my filter' });
  var clearBtn = el('button', { type: 'button', cls: 'btn', text: 'Clear rules' });
  ui.appendChild(el('div', { cls: 'lab-row' }, [runBtn, clearBtn]));
  ui.appendChild(el('p', { cls: 'lab-label', text: 'Tip: it matches pieces of words too, so "win" also matches "window". Test messages are fictional.' }));

  var out = el('div', { 'aria-live': 'off' });
  ui.appendChild(out);
  var learnRow = el('div', { cls: 'lab-row' });
  var learnBtn = el('button', { type: 'button', cls: 'btn', text: 'Show the learned filter', disabled: 'disabled' });
  learnRow.appendChild(learnBtn);
  ui.appendChild(learnRow);
  var cmp = el('div');
  ui.appendChild(cmp);

  var last = null;       // { rules, flags, t }
  var revealed = false;

  function getRules() {
    var seen = {}, rules = [];
    inputs.forEach(function (inp) {
      var r = inp.value.trim().toLowerCase().slice(0, 40);
      if (r && !seen[r]) { seen[r] = 1; rules.push(r); }
    });
    return rules;
  }
  function saveDraft() { api.set('rules', inputs.map(function (i) { return i.value.slice(0, 40); })); }

  function renderTable(withLearned) {
    var head = ['#', 'Message', 'Truth', 'Your filter'];
    if (withLearned) head.push('Learned filter');
    var thead = el('tr', {}, head.map(function (h) { return el('th', { scope: 'col', text: h }); }));
    var body = MSGS.map(function (m, i) {
      var cells = [
        el('td', { text: String(i + 1) }),
        el('td', { text: m.t }),
        el('td', { text: m.s ? 'SPAM' : 'real' }),
        el('td', { text: verdict(m, last.flags[i]) })
      ];
      if (withLearned) cells.push(el('td', { text: verdict(m, LEARNED[i]) }));
      return el('tr', {}, cells);
    });
    return el('div', { cls: 'tablewrap' }, [el('table', {}, [el('thead', {}, [thead]), el('tbody', {}, body)])]);
  }

  function summaryLine(label, t) {
    return label + ': flagged ' + t.flagged + ', caught ' + t.caught + ' of ' + SPAM_TOTAL + ' spam, missed ' + t.missed +
      ', false alarms ' + t.falseAlarms + ', precision ' + t.precision + '.';
  }

  function render() {
    out.textContent = '';
    cmp.textContent = '';
    if (!last) return;
    var mine = tally(last.flags);
    out.appendChild(el('p', { cls: 'lab-label', text: 'Your filter on the 20 test messages' }));
    out.appendChild(el('p', { text: summaryLine('Yours', mine) }));
    out.appendChild(renderTable(revealed));
    if (revealed) {
      var lt = tally(LEARNED);
      cmp.appendChild(el('p', { cls: 'lab-label', text: 'Side by side' }));
      cmp.appendChild(el('p', { text: summaryLine('Yours', mine) }));
      cmp.appendChild(el('p', { text: summaryLine('Toy learned filter', lt) }));
      cmp.appendChild(el('p', { cls: 'lab-label', text: 'What the learned filter picked up (words seen at least 3 times in its 38 training messages)' }));
      cmp.appendChild(el('p', { text: 'Leans spam: ' + topWords(1, 7).join(', ') + '.' }));
      cmp.appendChild(el('p', { text: 'Leans real: ' + topWords(-1, 7).join(', ') + '.' }));
      cmp.appendChild(el('p', { text: 'Why it did better: it adds up the evidence from every word instead of tripping on one. "Free" leans a little spam, but "period", "assembly", "permission", and "slip" lean real and outvote it, while "weird", "trick", and "couch" gave away spam that has none of the usual trigger words, because those words showed up in the spam it was shown. It is a toy and not perfect: look at the invoice message.' }));
    }
  }

  function afterRun(rules) {
    last = { rules: rules, flags: runRules(rules) };
    saveDraft();
    render();
    var mine = tally(last.flags);
    learnBtn.disabled = false;
    api.result('Your filter flagged ' + mine.flagged + ', caught ' + mine.caught + ' of ' + SPAM_TOTAL + ' spam, missed ' + mine.missed +
      ', and raised ' + mine.falseAlarms + ' false alarm' + (mine.falseAlarms === 1 ? '' : 's') + '. Precision: ' + mine.precision + '.' +
      (revealed ? '' : ' Now try "Show the learned filter".'));
  }

  runBtn.addEventListener('click', function () {
    var rules = getRules();
    if (!rules.length) {
      api.result('Type at least one keyword rule first. Try a word you think spam always uses.');
      inputs[0].focus();
      return;
    }
    afterRun(rules);
    if (revealed) {
      var lt = tally(LEARNED), mine = tally(last.flags);
      api.result('Updated. ' + summaryLine('Yours', mine) + ' ' + summaryLine('Learned', lt));
    }
  });
  clearBtn.addEventListener('click', function () {
    inputs.forEach(function (i) { i.value = ''; });
    saveDraft();
    last = null;
    revealed = false;
    render();
    learnBtn.disabled = true;
    api.result('Rules cleared. Write some and run the filter again.');
    inputs[0].focus();
  });
  learnBtn.addEventListener('click', function () {
    if (!last || !last.rules.length) { api.result('Run at least one rule of your own first.'); return; }
    revealed = true;
    render();
    var mine = tally(last.flags), lt = tally(LEARNED);
    api.result(summaryLine('Yours', mine) + ' ' + summaryLine('Learned', lt));
    api.complete({ rules: last.rules.length, yourCaught: mine.caught, yourFalseAlarms: mine.falseAlarms });
  });

  if (api.done()) api.result('You already finished this lab. Change the rules and run it again if you like.');
});
