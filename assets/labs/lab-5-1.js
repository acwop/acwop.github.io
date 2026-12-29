/* Lab 5.1 Prompt Surgery: rewrite five weak prompts; a transparent keyword rubric checks for the six parts.
   No live AI. The sample outputs are pre-written illustrations. */
AWO.registerLab('5.1', function (ui, api) {
  'use strict';

  var RN = '(?:tutor|teacher|coach|critic|editor|reviewer|mentor|expert|historian|scientist|mathematician|programmer|partner|quiz ?master|examiner|professor|buddy|guide|instructor|assistant)';
  var TASKV = '(?:explain|write|give|list|create|make|quiz|summari[sz]e|critique|review|find|compare|identify|suggest|draft|generate|check|walk|ask|show|tell|teach|help|point|describe|analy[sz]e|outline|rewrite|solve|test|grade|evaluate|guide|coach|name|diagnose|look|read|explore|break|brainstorm|practice|predict|tutor|lead|figure|understand|debug|trace|fix|improve|revise|edit|proofread|translate|simplify|clarify|define|discuss|respond|answer|find)';

  function hitsOf(text, res) {
    var out = [];
    res.forEach(function (r) {
      var m = text.match(r);
      if (m) out.push('“' + m[0].trim().slice(0, 40) + '”');
    });
    return out;
  }

  /* Each part: label, what the rubric looks for (shown to the student), and a test returning {ok, hits}. */
  var PARTS = [
    { id: 'role', label: 'Role',
      look: 'Phrases like “you are a”, “act as”, “be my tutor”, “as a coach”, “pretend you”, or a line starting “Role:”.',
      test: function (t) {
        var h = hitsOf(t, [
          /\byou(?:'re|’re| are) (?:now )?(?:an?|my|the)\b/i,
          /\b(?:act|acting|behave|respond|answer|speak) (?:as|like) (?:an?|my|the)\b/i,
          /\b(?:pretend|imagine) (?:that )?you\b/i,
          new RegExp('\\bbe (?:an?|my|the) (?:[a-z-]+ ){0,2}' + RN + '\\b', 'i'),
          new RegExp('\\bas (?:an?|my|the) (?:[a-z-]+ ){0,2}' + RN + '\\b', 'i'),
          /\brole\s*:/i, /\bplay (?:the role|an?)\b/i
        ]);
        return { ok: h.length > 0, hits: h };
      } },
    { id: 'task', label: 'Task',
      look: 'A task verb (explain, critique, quiz, outline, check, and about 60 more) inside a sentence of 7 or more words, or a line starting “Task:”.',
      test: function (t) {
        var hits = [];
        if (/\btask\s*:/i.test(t)) hits.push('“Task:” label');
        var re = new RegExp('\\b' + TASKV + '\\b', 'i');
        t.split(/[.!?\n]+/).forEach(function (s) {
          var words = s.match(/[A-Za-z0-9'’]+/g) || [];
          var m = s.match(re);
          if (m && words.length >= 7 && hits.length < 3) hits.push('“' + m[0] + '” in a ' + words.length + '-word sentence');
        });
        return { ok: hits.length > 0, hits: hits };
      } },
    { id: 'context', label: 'Context',
      look: 'At least two kinds of situation detail: your grade or level, the class or assignment, what you already know or are stuck on, or the purpose or deadline. A “Context:” label counts as one.',
      test: function (t) {
        var kinds = [];
        var g = [
          ['level', /\b(?:\d{1,2}(?:st|nd|rd|th)[ -]grade|grade \d+|(?:9|10|11|12)th|freshman|sophomore|junior|senior|high school|middle school|\bAP\b|honors|intro(?:ductory)?|beginner|first[- ]year|second[- ]year)\b/i],
          ['class or assignment', /\b(?:class|course|unit|chapter|assignment|homework|quiz|test|exam|essay|presentation|project|report|lesson|textbook|rubric|teacher|worksheet|lab|novel|talk|algebra|geometry|calculus|biology|chemistry|physics|english|history|spanish|french|python|java|science|math|poem|book)\b/i],
          ['what I know or where I am stuck', /\b(?:i (?:already )?(?:know|understand|learned|tried|keep|get|mix|struggle|can|usually|tend|don'?t|do not|am|have|feel)|i'm|i’m|i've|i’ve|so far|but i|because|we (?:just |are |were |have )?(?:learn\w*|study\w*|start\w*)|we've|we’ve|struggl\w+|confus\w+|stuck|mix(?:ed)? up|trouble|shaky|not sure)\b/i],
          ['purpose or deadline', /\b(?:for (?:a|an|my|the|our) [a-z]+|so that|in order to|purpose|audience|due|deadline|friday|monday|tomorrow|next week|before)\b/i]
        ];
        var hits = [];
        g.forEach(function (k) {
          var m = t.match(k[1]);
          if (m) { kinds.push(k[0]); hits.push(k[0] + ': “' + m[0].trim().slice(0, 30) + '”'); }
        });
        if (/\bcontext\s*:/i.test(t)) { hits.push('“Context:” label'); kinds.push('label'); }
        return { ok: kinds.length >= 2, hits: hits };
      } },
    { id: 'constraints', label: 'Constraints',
      look: 'Limits or fences: “under 150 words”, “no more than”, “do not”, “avoid”, “without”, “one question at a time”, “only”, a number of sentences or steps, or a line starting “Constraints:”.',
      test: function (t) {
        var h = hitsOf(t, [
          /\b(?:under|fewer than|less than|no more than|at most|at least|maximum|max\.?|minimum|up to|within|limit|exactly|keep it|keep each|keep your)\b/i,
          /\b\d+\s*(?:words?|sentences?|bullets?|points?|questions?|minutes?|paragraphs?|steps?|examples?|lines?|hints?)\b/i,
          /\b(?:do not|don'?t|don’t|never|avoid|without|must|should not|shouldn'?t)\b/i,
          /\bone (?:question|step|hint|thing|at a time)\b/i, /\bat a time\b/i, /\bunless\b/i, /\binstead of\b/i,
          /\bconstraints?\s*:/i, /\bonly\b/i
        ]);
        return { ok: h.length > 0, hits: h.slice(0, 4) };
      } },
    { id: 'format', label: 'Format',
      look: 'A shape for the reply: table, bullets, numbered steps, paragraphs, outline, checklist, labeled parts, “start with”, “followed by”, or a line starting “Format:”.',
      test: function (t) {
        var h = hitsOf(t, [
          /\b(?:reply|respond|answer|write|give it|present it) (?:in|with|as)\b/i, /\bper (?:message|reply|turn)\b/i, /\bshort (?:reply|replies|answer|answers|message|messages)\b/i,
          /\b(?:table|bullet(?:s|ed)?|bulleted|numbered|lists?|paragraphs?|outline|checklist|headings?|format|columns?|flashcards?|steps?|sentences?|labeled|labelled|template|code block|answer key|then give|followed by|start with|end with|one line|short answer|summary|script|email|diagram|chart)\b/i
        ]);
        return { ok: h.length > 0, hits: h };
      } },
    { id: 'examples', label: 'Examples',
      look: 'A sample of what you want: “for example”, “such as”, “like this”, “Example:”, “in the style of”, “Input: / Output:”, or a quoted sample of 4 or more words.',
      test: function (t) {
        var h = hitsOf(t, [
          /\b(?:for example|for instance|e\.g\.|such as|like this|like these|here(?:'s| is) an example|something like|in the style of|model answer|sample)\b/i,
          /\bexamples?\s*(?::|\d)/i, /\binput\s*:/i, /\boutput\s*:/i,
          /["“][^"”\n]{20,}["”]/,
          /^\s*(?:q|question)\s*:.*\n\s*(?:a|answer)\s*:/im
        ]);
        return { ok: h.length > 0, hits: h.slice(0, 3) };
      } }
  ];

  function score(text) {
    var t = String(text || '').slice(0, 4000);
    var rows = PARTS.map(function (p) { var r = p.test(t); return { part: p, ok: r.ok, hits: r.hits }; });
    return { n: rows.filter(function (r) { return r.ok; }).length, rows: rows };
  }

  /* ---------- the five cases (all fictional) ---------- */
  var CASES = [
    { subject: 'English',
      situation: 'You are in 10th grade. Your teacher assigned a five-paragraph argument essay on whether the narrator of your class novel can be trusted. Your thesis feels shaky. You want feedback on the thesis only, and you do not want it rewritten for you.',
      weak: 'Help me with my essay.',
      weakOut: 'Sure! I would be happy to help with your essay. Could you tell me more about it? In general, a good essay has a clear introduction, body paragraphs with evidence, and a strong conclusion. Make sure to proofread for grammar and spelling. Let me know what you would like help with!',
      strongPrompt: 'ROLE: You are a tough but fair English teacher.\nTASK: Critique the thesis statement of my essay and tell me the one change that would help most.\nCONTEXT: I am in 10th grade. The assignment is a five-paragraph argument about whether the narrator of our class novel can be trusted. My thesis feels shaky.\nCONSTRAINTS: Do not rewrite my sentences. Quote the words you are criticizing. Under 120 words.\nFORMAT: Three labeled parts: Working, Vague, Fix this first.\nEXAMPLE of the tone I want: "You call the narrator unreliable, but unreliable how? Name one specific thing he hides."\nMY THESIS: [paste it here]',
      strongOut: 'WORKING: Your claim is arguable, and the narrator is a good thing to build an essay on.\nVAGUE: You wrote that the narrator is "somewhat unreliable." Somewhat how? The word "somewhat" lets you off the hook.\nFIX THIS FIRST: Name one specific thing the narrator hides or gets wrong, and make that the center of your claim. Everything else in the essay can then work as evidence for it.' },
    { subject: 'Biology',
      situation: 'You are in 9th grade biology with a quiz on Friday. You know the overall equation for photosynthesis, but you keep mixing up the light reactions and the Calvin cycle. You want to understand the difference, not read a textbook paragraph.',
      weak: 'Explain photosynthesis.',
      weakOut: 'Photosynthesis is the process by which plants, algae, and some bacteria convert light energy into chemical energy stored in glucose. It occurs in the chloroplasts and involves the light-dependent reactions and the Calvin cycle. The overall equation is 6CO2 + 6H2O + light energy -> C6H12O6 + 6O2.',
      strongPrompt: 'ROLE: You are a patient biology tutor.\nTASK: Explain the difference between the light reactions and the Calvin cycle, then check that I understood.\nCONTEXT: I am in 9th grade and I have a quiz on Friday. I know the overall photosynthesis equation but I mix up the two stages.\nCONSTRAINTS: Use one analogy and say where it breaks down. Do not use a term without explaining it. Under 150 words.\nFORMAT: Two short paragraphs, then two numbered questions for me to answer.',
      strongOut: 'Think of a factory with two buildings. The light reactions are the power plant: light hits the thylakoid membranes, water is split (that is where the oxygen comes from), and the cell makes two energy carriers called ATP and NADPH. The Calvin cycle is the assembly line, in the stroma: it uses that ATP and NADPH to build sugar from carbon dioxide.\nThe analogy breaks because the "buildings" are not separate. Both run at the same time and feed each other.\nCheck yourself: 1) Which stage needs light directly? 2) Where does the carbon in glucose come from?' },
    { subject: 'History',
      situation: 'You are in 10th grade history and need a 3-minute class presentation on how World War II affected ordinary people on the United States home front. You need a starting outline, and you plan to check the facts in your textbook.',
      weak: 'Tell me about World War 2.',
      weakOut: 'World War II (1939 to 1945) was a global conflict involving most of the world’s nations. It began with the German invasion of Poland in 1939 and ended in 1945 with the surrender of Germany and Japan. It involved many battles and events across several regions. Would you like to know about a specific part?',
      strongPrompt: 'ROLE: Act as a history teacher helping a student plan a talk.\nTASK: Give me an outline of how World War II changed daily life for ordinary people on the United States home front.\nCONTEXT: I am in 10th grade history. This is for a 3-minute class presentation, so I need the main points only.\nCONSTRAINTS: No more than five points, under 20 words each. Tell me which facts I should verify in my textbook.\nFORMAT: A numbered list.',
      strongOut: '1. Rationing: some goods, such as sugar and gasoline, were limited so supplies could go to the war.\n2. Factories switched to war production, and many women took jobs in them.\n3. War bonds and posters pushed people to support the effort.\n4. Families were separated as relatives left for service.\n5. Japanese Americans on the West Coast were forced from their homes into camps.\nVerify in your textbook: the specific rationed goods and the dates of each policy.' },
    { subject: 'Math',
      situation: 'You are in Algebra 1 and just started solving systems of equations by elimination. You got stuck on the one below. You want to learn the method, so you do not want the answer handed to you.',
      weak: 'Solve x + y = 7 and x - y = 1.',
      weakOut: 'x = 4, y = 3.',
      strongPrompt: 'ROLE: You are a math tutor who guides instead of telling.\nTASK: Help me solve the system x + y = 7 and x - y = 1 by elimination.\nCONTEXT: I am in Algebra 1 and just learned elimination. I get stuck deciding which step comes first.\nCONSTRAINTS: Do not give the answer. Ask one guiding question at a time and wait for my reply. Give a hint only if I am stuck twice.\nFORMAT: One short question per message.',
      strongOut: 'Look at the two equations. In the first one the y term is +y, and in the second it is -y. What do you get if you add the two equations together, left side to left side and right side to right side? Try it and tell me what you find.' },
    { subject: 'Computer science',
      situation: 'You are in an intro Python class. The loop below should add the numbers 1 through 10, so you expected 55, but it prints 45. You want to understand the bug, not just see fixed code.\n\ntotal = 0\nfor i in range(1, 10):\n    total += i\nprint(total)',
      weak: 'Fix my code.',
      weakOut: 'Here is the corrected code:\n\ntotal = 0\nfor i in range(1, 11):\n    total += i\nprint(total)\n\nThis prints 55.',
      strongPrompt: 'ROLE: You are a patient programming mentor.\nTASK: Help me find out why my loop prints 45 when I expected 55.\nCONTEXT: I am in an intro Python class. My loop should add the numbers 1 through 10, but I do not see why it comes up short. The code is: total = 0, then for i in range(1, 10): total += i, then print(total).\nCONSTRAINTS: Do not give me the fixed code. Ask one question that leads me to the bug.\nFORMAT: Two sentences at most, then wait for my reply.',
      strongOut: 'What numbers does range(1, 10) actually produce? Try print(list(range(1, 10))) and look at the last number. Then ask yourself: does the loop ever see 10? Tell me what you find and we will go from there.' }
  ];

  /* ---------- state ---------- */
  var drafts = api.get('drafts') || [];
  var scored = api.get('scored') || [];
  var latest = [];            // latest score n per case, or null
  var panels = [];
  for (var i0 = 0; i0 < CASES.length; i0++) {
    drafts[i0] = typeof drafts[i0] === 'string' ? drafts[i0].slice(0, 2000) : '';
    scored[i0] = !!scored[i0];
    latest[i0] = null;
  }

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
  function pre(text, cls) { return el('pre', { class: cls || 'p51-out', text: text }); }

  function scoredCount() { return scored.filter(Boolean).length; }
  function passCount() { return latest.filter(function (n) { return n !== null && n >= 5; }).length; }
  function summary() {
    return scoredCount() + ' of 5 rewrites scored. ' + passCount() + ' at 5 of 6 parts or better.';
  }

  function showResult(i, final) {
    var p = panels[i], c = CASES[i];
    var res = score(drafts[i]);
    latest[i] = res.n;
    var box = p.out;
    box.textContent = '';
    var bar = res.n >= 5 ? 'Strong: ' + res.n + ' of 6 parts found.' : 'Not there yet: ' + res.n + ' of 6 parts found. Aim for 5 or more.';
    box.appendChild(el('p', { class: 'p51-score', text: bar }));
    var tbl = el('table');
    var head = el('tr');
    ['Part', 'Result', 'What the rubric looks for', 'What it matched'].forEach(function (h) { head.appendChild(el('th', { scope: 'col', text: h })); });
    tbl.appendChild(el('thead', null, [head]));
    var body = el('tbody');
    res.rows.forEach(function (r) {
      body.appendChild(el('tr', null, [
        el('th', { scope: 'row', text: r.part.label }),
        el('td', { text: r.ok ? 'Found' : 'Not found' }),
        el('td', { text: r.part.look }),
        el('td', { text: r.hits.length ? r.hits.join(', ') : 'Nothing' })
      ]));
    });
    tbl.appendChild(body);
    box.appendChild(el('div', { class: 'tablewrap' }, [tbl]));
    var wk = score(c.weak);
    box.appendChild(el('p', { class: 'p51-note', text: 'For comparison, the original weak prompt scores ' + wk.n + ' of 6 on this same rubric. Remember: this is a keyword check. It can miss a good rewrite that words things differently, and it can credit a weak one that happens to contain the right words.' }));
    var cols = el('div', { class: 'p51-cols' }, [
      el('div', null, [el('span', { class: 'lab-label', text: 'Output from the weak prompt (pre-written)' }), pre(c.weakOut)]),
      el('div', null, [el('span', { class: 'lab-label', text: 'Output from a strong prompt (pre-written)' }), pre(c.strongOut)])
    ]);
    box.appendChild(cols);
    var det = el('details', { class: 'p51-ref' }, [
      el('summary', { text: 'See one strong rewrite (not the only good one)' }),
      pre(c.strongPrompt, 'p51-out p51-prompt'),
      el('p', { class: 'p51-note', text: 'Both outputs here were written by hand to illustrate the difference. A real chatbot would word things differently each time, and it can still be wrong.' })
    ]);
    box.appendChild(det);
    box.hidden = false;
    p.status.textContent = res.n >= 5 ? 'Scored: ' + res.n + ' of 6 (passes the bar)' : 'Scored: ' + res.n + ' of 6';
    return res;
  }

  function finish(i, announce) {
    var allScored = scoredCount() === CASES.length;
    var msg = 'Prompt ' + (i + 1) + ' (' + CASES[i].subject + '): ' + latest[i] + ' of 6 parts. ' + summary();
    if (allScored) {
      var allStrong = passCount() === CASES.length;
      if (allStrong) api.flag('prompt-surgeon');
      var sum = latest.reduce(function (a, b) { return a + (b || 0); }, 0);
      msg += allStrong ? ' All five reached 5 of 6 or better.' : ' For a stricter goal, bring all five to 5 of 6 or better.';
      if (announce) api.result(msg);
      api.complete({ total: sum, strong: passCount() });
    } else if (announce) {
      api.result(msg);
    }
  }

  function scoreCase(i) {
    var text = panels[i].ta.value.trim();
    if (text.length < 10) { api.result('Prompt ' + (i + 1) + ': write your rewrite first. It needs to be longer than a few words.'); return; }
    if (text === CASES[i].weak) { api.result('Prompt ' + (i + 1) + ': that is still the weak prompt. Rewrite it with more of the six parts.'); return; }
    drafts[i] = panels[i].ta.value.slice(0, 2000);
    scored[i] = true;
    api.set('drafts', drafts);
    api.set('scored', scored);
    showResult(i, true);
    finish(i, true);
  }

  /* ---------- build the UI ---------- */
  ui.appendChild(el('p', { class: 'lab-label', text: 'Keyword rubric, no live AI, five weak prompts' }));
  ui.appendChild(el('p', { text: 'Rewrite each weak prompt using the six parts: role, task, context, constraints, format, examples. You get a point for each part the rubric finds, and it shows you exactly which words it looked for. Aim for 5 of 6 on every prompt. Examples are the easiest part to skip.' }));

  CASES.forEach(function (c, i) {
    var fs = el('fieldset', { class: 'p51-case' });
    fs.appendChild(el('legend', { text: 'Prompt ' + (i + 1) + ' of 5 · ' + c.subject }));
    fs.appendChild(el('p', { class: 'p51-sit' }, [el('b', { text: 'The situation. ' }), c.situation.split('\n\n')[0]]));
    if (c.situation.indexOf('\n\n') > -1) fs.appendChild(pre(c.situation.split('\n\n')[1], 'p51-out p51-code'));
    fs.appendChild(el('p', { class: 'p51-weak' }, [el('span', { class: 'lab-label', text: 'The weak prompt' }), el('code', { text: c.weak })]));
    var ta = el('textarea', { id: 'p51-ta-' + i, rows: '6', maxlength: '2000', placeholder: 'Write your rewrite here.' });
    ta.value = drafts[i];
    ta.addEventListener('input', function () { drafts[i] = ta.value.slice(0, 2000); api.set('drafts', drafts); });
    fs.appendChild(el('label', { class: 'lab-label', 'for': 'p51-ta-' + i, text: 'Your rewrite' }));
    fs.appendChild(ta);
    var btn = el('button', { type: 'button', class: 'btn', text: 'Score my rewrite' });
    var status = el('span', { class: 'lab-label p51-status', text: 'Not scored yet' });
    fs.appendChild(el('div', { class: 'lab-row' }, [btn, status]));
    var out = el('div', { class: 'p51-res', 'aria-live': 'polite' });
    out.hidden = true;
    fs.appendChild(out);
    btn.addEventListener('click', function () { scoreCase(i); });
    panels.push({ ta: ta, out: out, status: status });
    ui.appendChild(fs);
  });

  /* restore earlier work (display only; XP and the badge need a fresh Score click) */
  for (var i = 0; i < CASES.length; i++) {
    if (scored[i] && drafts[i].trim()) showResult(i, false); else scored[i] = false;
  }
  api.result(scoredCount() ? 'Welcome back. ' + summary() : summary());
});
