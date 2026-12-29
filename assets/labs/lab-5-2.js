/* Lab 5.2 Prompt Ping-Pong: a scripted conversation tree. Replies are pre-written illustrations. */
AWO.registerLab('5.2', function (ui, api) {
  'use strict';

  var FIRST = 'Write a short explanation of why some schools have moved to later start times.';

  /* id: first letter = branch (R is the root). Every reply is hand-written, not from a live model. */
  var N = {
    R: { you: FIRST,
      reply: 'Some schools have moved to later start times because of how sleep changes during the teen years. Many teenagers’ body clocks shift later, so they get sleepy later at night and wake up later in the morning. If school starts very early, many students end up short on sleep. Supporters of a later start argue that rested students can pay better attention and may feel better during the day. Districts that make the change also have to rework bus routes, sports schedules, and after-school jobs.',
      note: 'This is the first draft. About 85 words, middle reading level, one angle. Now iterate.',
      next: [['A', 'Make it shorter'], ['B', 'Explain it like I’m 12'], ['C', 'What is the strongest objection?'], ['D', 'Ask me questions before answering']] },
    A: { you: 'Make it shorter.',
      reply: 'Teen body clocks tend to shift later, so very early starts can leave students short on sleep. Some schools start later to help, though it means reworking buses and schedules.',
      note: 'Length: about 85 words down to about 30. What got lost: the “supporters argue” framing and the list of costs. Shorter replies keep the main claim and drop the nuance.',
      next: [['A1', 'Add one concrete example'], ['A2', 'Make it one sentence']] },
    A1: { you: 'Add one concrete example.',
      reply: 'Teen body clocks tend to shift later, so very early starts can leave students short on sleep. For example, picture a student who naturally falls asleep around midnight. If school starts at 7:30, she may get only about six and a half hours of sleep. (That student is invented for illustration. It is not data.)',
      note: 'The model made up a student. That is fine for illustration, but an invented example is never evidence. Also notice the “about six and a half hours” is simple arithmetic you can check yourself.',
      next: [] },
    A2: { you: 'Make it one sentence.',
      reply: 'Some schools start later because teenagers’ body clocks run late, so early starts can leave them short on sleep.',
      note: 'The shortest version. The tradeoffs disappeared completely. When you compress, ask what the shorter version quietly stopped saying.',
      next: [] },
    B: { you: 'Explain it like I’m 12.',
      reply: 'Imagine your body has an alarm clock inside it. When you become a teenager, that inner alarm gets set later, so you feel sleepy later at night and wake up later in the morning. If school starts really early, it can feel like being woken up in the middle of your night. Some schools decided to start later so students could sleep a bit more. The tricky part is that buses and sports have to move too.',
      note: 'The reading level dropped and an analogy appeared. Where the analogy breaks: there is no literal alarm clock, and “woken up in the middle of your night” is an exaggeration for effect.',
      next: [['B1', 'What is the strongest objection?'], ['B2', 'Is that actually true? How do I check?']] },
    B1: { you: 'What is the strongest objection?',
      reply: 'In plain words: starting later means school also ends later. That can crash into sports practice, jobs, and taking care of younger brothers and sisters. And buses have to run on a new schedule, which costs money. People who disagree with the change say those problems can outweigh the sleep benefit. Others say they can be solved.',
      note: 'The kid-friendly reading level stayed, because the conversation remembers your earlier request. Same follow-up as another branch, different answer: the earlier turns shape the reply.',
      next: [] },
    B2: { you: 'Is that actually true? How do I check?',
      reply: 'Good question. I wrote that from general patterns, not from a particular study, so please do not quote me. To check it, look up what a sleep or pediatric health organization says about teen sleep, and look for results from a school district that actually changed its start time. Notice who ran each study and when.',
      note: 'A well-behaved reply admits it is not a source. Not every chatbot will, so ask it directly, and then go verify. This is the move from Chapter 3 in one line.',
      next: [] },
    C: { you: 'What is the strongest objection?',
      reply: 'The strongest objection is practical. A later start means a later end, which can collide with sports practices, after-school jobs, and family responsibilities, and bus schedules can be costly to redo. Supporters respond that these are scheduling problems that can be solved, while critics worry the cost and disruption are real. How much the sleep benefit outweighs them is something people still debate, so do not treat my summary as the final word.',
      note: 'A different angle, not just a different style. Treat the answer as a sample of how people argue, not a ruling on who is right.',
      next: [['C1', 'How would a supporter reply?'], ['C2', 'Put both sides in a table']] },
    C1: { you: 'How would a supporter reply?',
      reply: 'A supporter would say the problems are real but solvable. Some districts adjust bus routes, move practices, or stagger start times across schools. They would add that a one-time scheduling cost should be weighed against years of student sleep. A critic would answer that not every district has the money or space to adjust. Check your own district’s numbers before picking a side.',
      note: 'The model argued the other side of its own previous reply. Useful for testing an argument, but it is still generated text and not a source.',
      next: [] },
    C2: { you: 'Put both sides in a table.',
      reply: 'SIDE            MAIN POINT                               HARDEST QUESTION FOR IT\nFor later       Teen body clocks run late, so early      How much does it help in\nstarts          starts can shortchange sleep             practice?\nAgainst         Later ends clash with sports, jobs,      Can scheduling solve the\n                and buses                                costs?',
      mono: true,
      note: 'Same content, new shape. A table forces short, parallel entries, which is handy for comparing and can also hide nuance.',
      next: [['C2a', 'Turn it into a 60-second speech outline']] },
    C2a: { you: 'Turn it into a 60-second speech outline.',
      reply: '1. Hook: ask the room how many hours they slept last night.\n2. Claim: teen body clocks run late, so very early starts cost sleep.\n3. Counter: later starts disrupt buses, sports, and jobs.\n4. Answer: those are scheduling problems a district can plan for.\n5. Close: ask your district to look at its own data.',
      note: 'A third-level follow-up: a brand new task built on the previous reply. Check the claims before you say them out loud.',
      next: [] },
    D: { you: 'Ask me questions before answering.',
      reply: 'Happy to tailor this. Three quick questions: 1) Who is this for: a class talk, a paper, or just curiosity? 2) Do you want one side or both? 3) How long should it be?',
      note: 'No explanation yet. The model is collecting what you did not say, which is what “make it ask you questions first” does.',
      next: [['D1', 'I answer: a 3-minute class talk, arguing in favor'], ['D2', 'I answer: not sure, just curious']] },
    D1: { you: 'A 3-minute class talk, and I am arguing in favor.',
      reply: 'Got it. For a 3-minute talk in favor, lead with the sleep science in one sentence, give one memorable example, and then answer the biggest objection (later end times) before your audience raises it. Aim for about 400 spoken words. Want an outline?',
      note: 'Now the reply is fitted to you: audience, side, and length. Compare it with the generic first draft.',
      next: [['D1a', 'Make it shorter']] },
    D1a: { you: 'Make it shorter.',
      reply: 'For a 3-minute talk in favor: one sentence on sleep, one example, then answer the later-end objection. About 400 words. Want an outline?',
      note: 'Third level deep: the shortening kept your audience, side, and length. That memory of the conversation is why follow-ups beat starting over.',
      next: [] },
    D2: { you: 'I am not sure which side. I am just curious.',
      reply: 'Then here is a balanced version. The main argument for later starts is that teen body clocks tend to shift later. The main argument against is practical: later ends affect sports, jobs, and buses. How much it helps is something you can look up. I would start with a sleep organization and a district that changed its schedule.',
      note: 'Because you said “just curious,” the reply stayed balanced and pointed you at places to check.',
      next: [] }
  };

  var path = ['R'];
  var visited = (api.get('visited') || []).filter(function (id) { return id !== 'R' && N[id]; });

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
  function branches() {
    var s = {};
    visited.forEach(function (id) { s[id.charAt(0)] = 1; });
    return Object.keys(s).length;
  }
  function progress() {
    return visited.length + (visited.length === 1 ? ' follow-up' : ' follow-ups') + ' tried across ' + branches() + ' branch' + (branches() === 1 ? '' : 'es') + '. Goal: at least 3 follow-ups across at least 2 branches.';
  }

  var log = el('div', { class: 'p52-log', role: 'log', 'aria-label': 'Conversation' });
  var optsBox = el('div', { class: 'p52-opts' });
  var undo = el('button', { type: 'button', class: 'btn', text: 'Undo last follow-up' });
  var restart = el('button', { type: 'button', class: 'btn', text: 'Start over' });
  var prog = el('p', { class: 'lab-label p52-prog' });

  ui.appendChild(el('p', { class: 'lab-label', text: 'Scripted conversation, pre-written replies' }));
  ui.appendChild(el('p', { text: 'The replies below are hand-written illustrations, not output from a live model. Pick a follow-up and watch what changes. Then undo or start over and try a different branch.' }));
  ui.appendChild(log);
  ui.appendChild(el('p', { class: 'lab-label', text: 'Choose your next follow-up' }));
  ui.appendChild(optsBox);
  ui.appendChild(el('div', { class: 'lab-row' }, [undo, restart]));
  ui.appendChild(prog);

  function turn(who, text, cls) {
    return el('div', { class: 'p52-turn ' + cls }, [el('span', { class: 'lab-label', text: who }), el('p', { class: 'p52-text', text: text })]);
  }

  function render(focusLast) {
    log.textContent = '';
    var lastEl = null;
    path.forEach(function (id) {
      var n = N[id];
      log.appendChild(turn('You', n.you, 'p52-you'));
      var r = turn('Model (pre-written)', n.reply, n.mono ? 'p52-bot p52-mono' : 'p52-bot');
      r.setAttribute('tabindex', '-1');
      log.appendChild(r);
      lastEl = r;
      lastEl.appendChild(el('p', { class: 'p52-note', text: 'What changed: ' + n.note }));
    });
    var cur = N[path[path.length - 1]];
    optsBox.textContent = '';
    if (cur.next.length) {
      cur.next.forEach(function (o) {
        var b = el('button', { type: 'button', class: 'btn', text: o[1] });
        b.addEventListener('click', function () { choose(o[0], o[1]); });
        optsBox.appendChild(b);
      });
    } else {
      optsBox.appendChild(el('p', { class: 'p52-end', text: 'This path ends here. Undo to go back one step, or start over to try another branch.' }));
    }
    undo.disabled = path.length <= 1;
    prog.textContent = progress();
    if (focusLast && lastEl) { try { lastEl.focus(); } catch (e) { /* ignore */ } }
  }

  function choose(id, label) {
    path.push(id);
    if (visited.indexOf(id) < 0) { visited.push(id); api.set('visited', visited); }
    render(true);
    var msg = 'Follow-up chosen: ' + label + '. The reply is shown above. ' + progress();
    if (visited.length >= 3 && branches() >= 2) {
      msg = 'Follow-up chosen: ' + label + '. You have now tried ' + visited.length + ' follow-ups across ' + branches() + ' branches.';
      api.result(msg);
      api.complete({ followups: visited.length, branches: branches() });
    } else api.result(msg);
  }

  undo.addEventListener('click', function () {
    if (path.length > 1) { path.pop(); render(false); api.result('Went back one step. ' + progress()); }
  });
  restart.addEventListener('click', function () {
    path = ['R'];
    render(false);
    api.result('Back at the first reply. ' + progress());
  });

  render(false);
  api.result(visited.length ? 'Welcome back. ' + progress() : 'Pick a follow-up to start. ' + progress());
});
