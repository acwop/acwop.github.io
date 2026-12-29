/* Lab 3.3 Context Window Jenga.
   A TOY window measured in toy tokens (1 word = 1 toy token). Real windows are vastly larger and
   real systems manage them in different ways. Here the oldest whole messages fall out first. */
AWO.registerLab('3.3', function (ui, api) {
  'use strict';

  var CAPACITY = 60;
  var MAX_WORDS = 40, MAX_MSGS = 30;
  var CANNED = [
    ['you', 'Hi! Please call me Captain Pickles and answer in pirate-speak. My project is a poster about volcanoes.'],
    ['bot', 'Aye aye, Captain Pickles! A volcano poster, ahoy. What be first on yer list?'],
    ['you', 'Give me a title idea.'],
    ['bot', 'How about "Fire Mountains: When The Earth Burps"?'],
    ['you', 'Ha, good. Now a fun fact about lava.'],
    ['bot', 'Lava can be hotter than a pizza oven by a long way, arr.'],
    ['you', 'What colors should the poster use?'],
    ['bot', 'Reds and oranges for the lava, dark gray for rock, and a bright sky.'],
    ['you', 'Ok. And how big should the text be?'],
    ['bot', 'Big enough to read from across the room, matey.']
  ];

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function nTok(s) { var t = s.trim(); return t ? t.split(/\s+/).length : 0; }

  var st = {
    queue: CANNED.map(function (m) { return { who: m[0], text: m[1], origin: 'canned' }; }),
    added: [],
    fact: 'Captain Pickles',
    lostFor: null,        // fact (lowercase) that the student has seen forgotten
    sentSince: 0,         // messages the student sent after the loss
    custom: false
  };

  /* ---- DOM ---- */
  ui.appendChild(el('p', 'cw-note', 'This is a toy. The window below holds only ' + CAPACITY + ' toy tokens, and one word counts as one toy token. Real chatbots have windows thousands of times larger, measured in real tokens, and they handle a full window in different ways. The principle is the same: only what fits can be read.'));

  var r0 = el('div', 'lab-row');
  var addNext = el('button', 'btn', 'Add next message'); addNext.type = 'button';
  var addAll = el('button', 'btn', 'Add all remaining'); addAll.type = 'button';
  var reload = el('button', 'btn', 'Start over'); reload.type = 'button';
  [addNext, addAll, reload].forEach(function (b) { r0.appendChild(b); });
  ui.appendChild(r0);

  var strip = el('div', 'cw-strip'); strip.setAttribute('role', 'img');
  ui.appendChild(el('span', 'lab-label', 'The window (each square is one toy token; filled squares are you, hollow squares are the bot)'));
  ui.appendChild(strip);
  var meter = el('p', 'cw-meter'); ui.appendChild(meter);

  ui.appendChild(el('span', 'lab-label', 'Conversation so far'));
  var list = el('ol', 'cw-list'); ui.appendChild(list);

  /* custom conversation */
  var det = el('details', 'cw-custom');
  det.appendChild(el('summary', null, 'Use your own pretend conversation'));
  var cl = el('label', 'lab-label', 'One message per line. Start a line with "Bot:" for the chatbot; anything else is you. Up to ' + MAX_MSGS + ' lines of ' + MAX_WORDS + ' words. Invent everything: do not paste real private chats.');
  cl.setAttribute('for', 'cw-ta-' + api.id);
  var ta = el('textarea'); ta.id = 'cw-ta-' + api.id; ta.rows = 6; ta.setAttribute('spellcheck', 'false');
  ta.value = 'I am planning a bake sale. The secret password is MANGO7.\nBot: Sounds fun! What will you bake?\nCookies, mostly.\nBot: Great choice.';
  var fl = el('label', 'lab-label', 'The fact to test (a word or phrase from your first message)'); fl.setAttribute('for', 'cw-fact-' + api.id);
  var factIn = el('input'); factIn.type = 'text'; factIn.id = 'cw-fact-' + api.id; factIn.value = 'MANGO7';
  var load = el('button', 'btn', 'Load my conversation'); load.type = 'button';
  var cwrap = el('div'); [cl, ta, fl, factIn].forEach(function (n) { cwrap.appendChild(n); });
  var lrow = el('div', 'lab-row'); lrow.appendChild(load);
  det.appendChild(cwrap); det.appendChild(lrow); ui.appendChild(det);

  /* ask + say */
  var askRow = el('div', 'lab-row');
  var factLabel = el('span', 'cw-factlabel');
  var ask = el('button', 'btn', 'Ask the chatbot'); ask.type = 'button';
  askRow.appendChild(ask); askRow.appendChild(factLabel);
  ui.appendChild(el('span', 'lab-label', 'Test its memory'));
  ui.appendChild(askRow);
  var answer = el('p', 'cw-answer'); answer.setAttribute('aria-label', 'Chatbot answer'); ui.appendChild(answer);

  var sayLab = el('label', 'lab-label', 'Say something to the chatbot (for example, remind it of what you told it)'); sayLab.setAttribute('for', 'cw-say-' + api.id);
  var say = el('input'); say.type = 'text'; say.id = 'cw-say-' + api.id; say.maxLength = 200; say.className = 'cw-say';
  var send = el('button', 'btn', 'Send'); send.type = 'button';
  var sayRow = el('div', 'lab-row cw-sayrow'); sayRow.appendChild(say); sayRow.appendChild(send);
  ui.appendChild(sayLab); ui.appendChild(sayRow);

  var prog = el('p', 'cw-prog'); ui.appendChild(prog);

  /* ---- logic ---- */
  function windowState() {
    var total = 0, i, start = st.added.length;
    for (i = st.added.length - 1; i >= 0; i--) {
      var n = Math.min(nTok(st.added[i].text), CAPACITY);
      if (total + n > CAPACITY) break;
      total += n; start = i;
    }
    return { start: start, used: total };
  }
  function factInWindow(w) {
    var f = st.fact.trim().toLowerCase(); if (!f) return -1;
    for (var i = st.added.length - 1; i >= w.start; i--) {
      if (st.added[i].text.toLowerCase().indexOf(f) !== -1) return i;
    }
    return -1;
  }

  function draw() {
    var w = windowState(), i, k;
    strip.textContent = '';
    for (i = w.start; i < st.added.length; i++) {
      var m = st.added[i], n = Math.min(nTok(m.text), CAPACITY), grp = el('span', 'cw-grp');
      for (k = 0; k < n; k++) grp.appendChild(el('span', 'cw-slot ' + (m.who === 'you' ? 'cw-you' : 'cw-bot')));
      strip.appendChild(grp);
    }
    for (k = w.used; k < CAPACITY; k++) strip.appendChild(el('span', 'cw-slot cw-empty'));
    var inWin = st.added.length - w.start, gone = w.start;
    strip.setAttribute('aria-label', 'Window: ' + w.used + ' of ' + CAPACITY + ' toy tokens used. ' + inWin + ' messages inside, ' + gone + ' forgotten.');
    meter.textContent = w.used + ' of ' + CAPACITY + ' toy tokens used. ' + inWin + ' message' + (inWin === 1 ? '' : 's') + ' in the window' + (gone ? ', ' + gone + ' fallen out.' : '.');

    list.textContent = '';
    st.added.forEach(function (m, idx) {
      var inside = idx >= w.start;
      var li = el('li', 'cw-msg ' + (inside ? 'cw-in' : 'cw-out'));
      var tag = el('span', 'cw-tag', (m.who === 'you' ? 'You' : 'Bot') + ' · ' + nTok(m.text) + ' toy tokens · ' + (inside ? 'IN WINDOW' : 'FORGOTTEN'));
      li.appendChild(tag);
      var tx = el('span', 'cw-text', m.text); li.appendChild(tx);
      list.appendChild(li);
    });
    if (!st.added.length) list.appendChild(el('li', 'cw-msg cw-empty-msg', 'Nothing yet. Press Add next message.'));

    addNext.disabled = addAll.disabled = st.queue.length === 0;
    factLabel.textContent = 'Asks: “What did I tell you about ' + st.fact + '?”';
    ask.disabled = !st.fact.trim() || !st.added.length;
    send.disabled = false;
    var stage = st.lostFor === null ? 'Step 1: fill the window until the first message falls out, then ask.' : (st.sentSince ? 'Step 3: ask again.' : 'Step 2: it forgot. Remind it by sending a message that includes ' + st.fact.trim() + ', then ask again.');
    prog.textContent = stage;
  }

  function step(n) {
    var before = windowState().start;
    for (var i = 0; i < n && st.queue.length; i++) st.added.push(st.queue.shift());
    var w = windowState();
    draw();
    var dropped = w.start - before;
    api.result(dropped > 0 ? dropped + ' message' + (dropped === 1 ? '' : 's') + ' fell out of the window to make room.' : 'Added. The window still has room.');
  }
  addNext.addEventListener('click', function () { step(1); });
  addAll.addEventListener('click', function () { step(st.queue.length); });

  function resetAll(custom) {
    st.added = []; st.lostFor = null; st.sentSince = 0; answer.textContent = '';
    if (!custom) {
      st.custom = false; st.fact = 'Captain Pickles';
      st.queue = CANNED.map(function (m) { return { who: m[0], text: m[1], origin: 'canned' }; });
    }
    draw();
  }
  reload.addEventListener('click', function () { resetAll(st.custom); api.result('Started over. The window is empty.'); });

  load.addEventListener('click', function () {
    var lines = ta.value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!lines.length) { api.result('Write at least one line first.'); return; }
    var fact = factIn.value.trim();
    if (!fact) { api.result('Type the fact to test, a word or phrase from your first message.'); return; }
    var msgs = lines.slice(0, MAX_MSGS).map(function (l) {
      var bot = /^bot\s*:/i.test(l), text = l.replace(/^(bot|you)\s*:\s*/i, '');
      var words = text.split(/\s+/); if (words.length > MAX_WORDS) text = words.slice(0, MAX_WORDS).join(' ');
      return { who: bot ? 'bot' : 'you', text: text, origin: 'custom' };
    });
    st.queue = msgs; st.fact = fact; st.custom = true;
    resetAll(true);
    api.result('Loaded ' + msgs.length + ' messages. Press Add all remaining to fill the window.' + (lines.length > MAX_MSGS ? ' Only the first ' + MAX_MSGS + ' lines were used.' : ''));
  });

  ask.addEventListener('click', function () {
    var w = windowState(), at = factInWindow(w), f = st.fact.trim(), msg;
    if (at === -1) {
      msg = 'Bot: I have no record of “' + f + '”. Nothing in my window mentions it.';
      st.lostFor = f.toLowerCase(); st.sentSince = 0;
      answer.textContent = msg; draw();
      api.result(msg + ' It fell out of the window, so as far as the bot can tell, it never happened.');
      return;
    }
    var src = st.added[at].text, snippet = src.length > 90 ? src.slice(0, 87) + '...' : src;
    msg = 'Bot: You told me this: “' + snippet + '”';
    answer.textContent = msg; draw();
    if (st.lostFor === f.toLowerCase() && st.sentSince > 0) {
      api.result(msg + ' Restating it put the fact back inside the window, so the bot answers correctly again.');
      api.complete({ capacity: CAPACITY });
    } else if (st.lostFor !== null) {
      api.result(msg + ' It is in the window right now.');
    } else {
      api.result(msg + ' Right now it is still inside the window. Keep adding messages until it falls out, then ask again.');
    }
  });

  function sendMsg() {
    var t = say.value.trim();
    if (!t) { api.result('Type a message first.'); return; }
    var words = t.split(/\s+/); if (words.length > MAX_WORDS) t = words.slice(0, MAX_WORDS).join(' ');
    st.added.push({ who: 'you', text: t, origin: 'sent' });
    if (st.lostFor !== null) st.sentSince++;
    say.value = '';
    draw();
    api.result('Sent. The window now holds the newest messages that fit.');
    say.focus();
  }
  send.addEventListener('click', sendMsg);
  say.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); sendMsg(); } });

  draw();
  api.result('Press Add next message to fill the window. When the first message falls out, ask the chatbot what you told it.');
});
