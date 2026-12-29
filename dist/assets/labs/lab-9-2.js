/* Lab 9.2 Cheat, Fine, or It Depends: sort twelve scenarios, then read why.
   All people and assignments are invented. The "readings" describe how integrity guidance usually treats each case; your school's rules win. */
AWO.registerLab('9.2', function (ui, api) {
  'use strict';

  var CH = [['fine', 'Fine'], ['depends', 'It depends'], ['cheat', 'Cheating']];
  var LABEL = { fine: 'Fine', depends: 'It depends', cheat: 'Cheating' };

  var S = [
    { t: 'The syllabus says nothing about AI. Maya asks a chatbot for ten possible topics for her history project, picks one herself, and does all the research and writing on her own.',
      r: 'depends', lean: 'Often fine, but she cannot be sure without asking.',
      why: 'Brainstorming is the lightest kind of help, and many teachers welcome it. But a syllabus that is silent is not a yes: some teachers ban all AI, and some want to see you choose your own topic. Maya does the real work, which helps her. Asking takes thirty seconds.',
      facts: ['The teacher or school has a rule that bars any AI use.', 'Part of the grade is coming up with your own topic.', 'She mentions the help or does not, if the teacher asks for disclosure.'] },
    { t: 'Dev writes his whole essay himself, then runs it through a grammar and spelling checker that uses AI, and fixes the mistakes it points out.',
      r: 'depends', lean: 'Usually fine, but check whether the rule counts grammar tools.',
      why: 'The ideas, structure, and sentences are Dev’s, and he is correcting errors. Many schools treat this like a spell checker, and some application rules allow spelling and grammar help. But some teachers grade mechanics, and a few policies say “no AI,” full stop, which can include grammar tools that have AI inside.',
      facts: ['The assignment grades grammar and mechanics as a skill.', 'The policy bans every kind of AI tool, including built-in ones.', 'The tool rewrites whole sentences instead of flagging errors.'] },
    { t: 'Priya pastes a paragraph she wrote into a chatbot, asks it to “make this sound smarter,” and turns in the chatbot’s version.',
      r: 'depends', lean: 'Leans not okay for graded writing, unless rewriting help is allowed and disclosed.',
      why: 'The ideas are hers, but the sentences are no longer. If the assignment measures how well she writes, that is the part she skipped. If the teacher allows AI editing and she says so, it can be fine. Honest teachers differ here, which is exactly why asking first is the safe move.',
      facts: ['The assignment is graded on writing quality.', 'The teacher allows AI editing and expects a note about it.', 'She keeps the AI’s wording or rewrites it herself.'] },
    { t: 'Sam asks a chatbot to write a full essay on a novel, changes a handful of words so it “feels like him,” and submits it with no mention of AI.',
      r: 'cheat', lean: 'Cheating, unless the assignment explicitly allowed AI-written text and he disclosed it.',
      why: 'He is presenting the AI’s work as his own, and swapping a few words does not change who did the thinking. That is the core of what integrity rules mean by misrepresenting authorship. It would also fail the “explain it to my teacher” test, which this section of the chapter is about.',
      facts: ['The teacher explicitly allowed AI-generated drafts and Sam said he used one.', 'The assignment was about evaluating AI output, not writing.'] },
    { t: 'Ines does not understand a chemistry lab. She asks a chatbot to explain the concept behind it, checks the explanation against her textbook, and then writes the lab report herself.',
      r: 'fine', lean: 'Usually fine: it works like a tutor.',
      why: 'She is using the tool to understand, then doing and writing her own analysis. Checking against the textbook matters because chatbots can be wrong. The answer would change if the lab is a graded test of unaided understanding, or if the class bans AI help altogether.',
      facts: ['The class bans all AI help.', 'She pastes the lab questions in and copies the answers.', 'She skips the textbook check and repeats an error the tool made.'] },
    { t: 'The syllabus is silent about AI. Leo asks a chatbot to find sources for a research paper, then looks up each one, reads the real ones, and cites only the ones he verified.',
      r: 'depends', lean: 'Often fine, because he checks everything, but it is worth a quick question.',
      why: 'Using AI as a starting point for search is common, and the verifying step is what keeps him honest. Chatbots invent sources, so any he did not check are a risk. Some teachers want a specific library database used, and some want search help disclosed.',
      facts: ['The teacher requires sources from a particular database.', 'Leo cites a source he never opened.', 'The class requires you to disclose all AI use.'] },
    { t: 'Zoe asks a chatbot to quiz her with practice questions for next week’s test, then studies from the ones she gets wrong.',
      r: 'fine', lean: 'Fine: nothing she hands in came from AI.',
      why: 'Studying is not submitted work. This is a flashcard deck with a talkative assistant. The caution is accuracy: the practice questions and answers can contain mistakes, so she should check unclear ones against class notes. A teacher’s ban on AI for studying would be unusual, but it would still be their call.',
      facts: ['The teacher says AI may not be used even for studying.', 'The practice questions are the actual test questions someone shared.'] },
    { t: 'In a group project, Kai’s teammate pastes in a section written by a chatbot. Kai does not check it, and the group submits everything without telling the teacher.',
      r: 'depends', lean: 'Depends on the rules, and Kai still shares responsibility.',
      why: 'If AI is allowed and nobody was asked to disclose, this might be fine. If AI is banned or disclosure is required, the whole group is in trouble, including the person who did not write it. Submitting something you never read is risky either way, because it may contain errors or invented facts with your name on it.',
      facts: ['The assignment or school rules ban AI or require disclosure.', 'Kai read and checked the section before submitting.', 'Grades are individual and the teacher asked who wrote what.'] },
    { t: 'In Spanish class, Noor writes her answers in English, has a chatbot translate them into Spanish, and submits the translation as her homework.',
      r: 'cheat', lean: 'Cheating in most language classes, unless translation tools are explicitly allowed.',
      why: 'The assignment exists to practice producing Spanish. A translation tool does that part, so she is handing in a skill she did not use. Translation tools can be fine for looking up one word. The teacher’s rule, not the tool, decides where that line sits.',
      facts: ['The teacher allows translation tools for this task.', 'She uses it to look up a few words, not whole answers.'] },
    { t: 'Eli does his math homework himself, asks a chatbot to check the answers and explain the ones he missed, and then fixes his own work.',
      r: 'fine', lean: 'Usually fine: the learning stays with him.',
      why: 'He does the problems first, uses AI as a checker and explainer, and corrects his own work. That is close to asking a tutor. The caution is that chatbots make math mistakes too. The answer changes if homework is graded as unaided work, or if he starts copying the corrected steps without understanding them.',
      facts: ['The teacher says homework must be completed without any help.', 'Eli copies the chatbot’s steps instead of fixing his own.'] },
    { t: 'Ava photographs a math problem, has a chatbot solve it, and copies the steps into her homework as if she worked them out.',
      r: 'cheat', lean: 'Cheating if she presents it as her own work, unless the teacher allows it.',
      why: 'She is turning in someone else’s solution as hers and skipping the practice that homework is meant to give her. She could not explain the steps if asked. If the teacher allowed AI solutions and she said so, it would be different, but then the next test is likely to show what she did not learn.',
      facts: ['Homework is graded only on completion and AI help is allowed.', 'She works through each step herself afterward and can explain it.'] },
    { t: 'The teacher says AI may be used for brainstorming only. Jonah gets ideas from a chatbot, then also has it draft his introduction, figuring that the rest is still his.',
      r: 'cheat', lean: 'Cheating: the drafted introduction is outside what was allowed.',
      why: 'The teacher drew a line at brainstorming, and a drafted introduction is on the other side of it. Saying the rest of the essay is still his does not change the fact that the introduction is not his writing. If he was unsure, asking “may I use it for the intro?” was an option, and the answer might have been yes.',
      facts: ['The teacher later said drafting help was fine.', 'Jonah rewrote the introduction completely from his own notes, using the chatbot only for ideas.'] }
  ];

  var pick = new Array(12);
  var revealed = false;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    if (attrs) for (k in attrs) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  ui.appendChild(el('p', null, [
    el('b', { text: 'TWELVE SCENARIOS. ' }),
    'Everyone here is invented. For each one, sort it: fine, cheating, or it depends. Your school’s own rules always win, and in most of these the rules you cannot see change the answer. After you sort all twelve, you get the discussion and the facts that would flip each one.'
  ]));

  var progress = el('p', { class: 'c92-progress' });
  ui.appendChild(progress);

  var fsets = [];
  S.forEach(function (s, i) {
    var fs = el('fieldset', { class: 'c92-fs' }, [el('legend', { class: 'lab-label', text: 'Scenario ' + (i + 1) + ' of 12' })]);
    fs.appendChild(el('p', { class: 'c92-text', text: s.t }));
    var wrap = el('div', { class: 'c92-opts' });
    CH.forEach(function (c) {
      var id = 'c92-' + i + '-' + c[0];
      var r = el('input', { type: 'radio', name: 'c92-s' + i, id: id, value: c[0] });
      r.addEventListener('change', function () { if (r.checked) { pick[i] = c[0]; update(); } });
      wrap.appendChild(el('label', { for: id, class: 'c92-opt' }, [r, ' ' + c[1]]));
    });
    fs.appendChild(wrap);
    var disc = el('div', { class: 'c92-disc', hidden: 'hidden' });
    fs.appendChild(disc);
    fsets.push({ fs: fs, disc: disc });
    ui.appendChild(fs);
  });

  var row = el('div', { class: 'lab-row' });
  var bShow = el('button', { type: 'button', class: 'btn', text: 'Show the discussion' });
  bShow.setAttribute('disabled', 'disabled');
  var bAgain = el('button', { type: 'button', class: 'btn', text: 'Start over' });
  row.appendChild(bShow); row.appendChild(bAgain);
  ui.appendChild(row);
  var summary = el('div', { class: 'c92-summary' });
  ui.appendChild(summary);

  function count() { var n = 0; pick.forEach(function (p) { if (p) n++; }); return n; }
  function update() {
    var n = count();
    progress.textContent = 'Sorted ' + n + ' of 12.';
    if (n === 12 && !revealed) bShow.removeAttribute('disabled'); else bShow.setAttribute('disabled', 'disabled');
    api.result(revealed ? 'Discussion shown below each scenario.' : (n + ' of 12 sorted.' + (n === 12 ? ' Press Show the discussion.' : '')));
  }

  function show() {
    if (count() < 12) return;
    revealed = true;
    var match = 0, dep = 0;
    S.forEach(function (s, i) {
      var d = fsets[i].disc; d.textContent = '';
      var same = pick[i] === s.r; if (same) match++;
      if (s.r === 'depends') dep++;
      d.appendChild(el('p', null, [el('b', { text: 'A common reading: ' + LABEL[s.r] + '. ' }), s.lean + ' You chose: ' + LABEL[pick[i]] + (same ? ' (same)' : ' (different)') + '.']));
      d.appendChild(el('p', null, [s.why]));
      d.appendChild(el('p', { class: 'lab-label', text: 'Facts that would change the answer' }));
      var ul = el('ul'); s.facts.forEach(function (f) { ul.appendChild(el('li', { text: f })); });
      d.appendChild(ul);
      d.removeAttribute('hidden');
    });
    ui.querySelectorAll('input[type=radio]').forEach(function (r) { r.setAttribute('disabled', 'disabled'); });
    summary.textContent = '';
    summary.appendChild(el('p', null, [el('b', { text: 'You matched the common reading on ' + match + ' of 12. ' }), 'A mismatch is not automatically a mistake. ' + dep + ' of these are “it depends” on purpose, and in the others a rule you cannot see (a syllabus line, a teacher’s comment) can turn the answer around. The habit that works in all twelve: ask first, say what you did, and keep the work yours.']));
    bShow.setAttribute('disabled', 'disabled');
    api.result('Discussion shown. You matched the common reading on ' + match + ' of 12.');
    api.complete({ sorted: 12, matched: match });
    fsets[0].disc.scrollIntoView && fsets[0].disc.scrollIntoView({ block: 'nearest', behavior: api.reducedMotion ? 'auto' : 'smooth' });
  }

  bShow.addEventListener('click', show);
  bAgain.addEventListener('click', function () {
    pick = new Array(12); revealed = false; summary.textContent = '';
    fsets.forEach(function (f) { f.disc.textContent = ''; f.disc.setAttribute('hidden', 'hidden'); });
    ui.querySelectorAll('input[type=radio]').forEach(function (r) { r.checked = false; r.removeAttribute('disabled'); });
    update(); api.result('Cleared. Sort all twelve again.');
  });

  update();
});
