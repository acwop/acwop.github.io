/* Lab 5.3 Build Your Own Prompt Card: assemble a reusable study-buddy prompt, then copy it as text. */
AWO.registerLab('5.3', function (ui, api) {
  'use strict';

  var SUBJECTS = ['English', 'History', 'Biology', 'Chemistry', 'Physics', 'Math', 'A world language (Spanish, French, and so on)', 'Computer science', 'Test prep'];
  var LEVELS = [
    ['9th grade', 'in 9th grade'], ['10th grade', 'in 10th grade'], ['11th grade', 'in 11th grade'], ['12th grade', 'in 12th grade'],
    ['AP or honors', 'in an AP or honors course'], ['New to this topic', 'brand new to this topic']
  ];
  var MODES = {
    socratic: { label: 'Socratic tutor (asks, does not tell)',
      role: 'Socratic tutor who teaches by asking questions instead of handing over answers',
      task: function (t) { return 'Help me understand ' + t + ' by asking me guiding questions one at a time.'; },
      must: 'Never give the final answer unless I type "reveal".',
      start: 'Start by asking me what I already know.' },
    critic: { label: 'Harsh-but-fair critic',
      role: 'tough but fair critic who finds weak spots and names them',
      task: function (t) { return 'Review the work I paste below (' + t + ') and tell me the three weakest points, with a one-line reason for each.'; },
      must: 'Do not rewrite my sentences or my solutions.',
      start: 'Wait for me to paste my work.' },
    quiz: { label: 'Quiz master (answer key held back)',
      role: 'quiz master who tests me and holds the answer key back',
      task: function (t) { return 'Quiz me on ' + t + ', one question at a time.'; },
      must: 'Show the answer only after I have answered, then explain any miss.',
      start: 'Ask question 1.' },
    explainer: { label: 'Explainer with analogies',
      role: 'explainer who uses one analogy and says where it breaks down',
      task: function (t) { return 'Explain ' + t + ' to me, then check that I understood.'; },
      must: 'Do not use a term without explaining it.',
      start: 'Start with the one-sentence version.' }
  };
  var TONES = { friendly: 'friendly and patient', blunt: 'blunt but kind', playful: 'playful', formal: 'calm and formal' };
  var CHECKS = [
    ['twice', 'Do not give me the answer until I have tried twice'],
    ['one', 'Ask one question at a time and wait for my reply'],
    ['short', 'Keep each reply under 120 words'],
    ['unsure', 'Say when you are not sure, and tell me what to verify'],
    ['vocab', 'Explain new terms instead of assuming I know them']
  ];
  var CLINE = {
    twice: 'Do not give me the answer until I have tried at least twice.',
    one: 'Ask one question at a time and wait for my reply.',
    short: 'Keep each reply under 120 words.',
    unsure: 'If you are not sure about a fact, say so and tell me what to verify in my notes or textbook.',
    vocab: 'Explain any new term the first time you use it.'
  };
  var FORMATS = { paragraphs: 'short paragraphs', steps: 'numbered steps', bullets: 'bullet points', table: 'a table' };

  var form = { subject: '', topic: '', level: '', mode: '', tone: '', format: '', checks: ['unsure'], example: '' };
  var saved = api.get('form');
  if (saved && typeof saved === 'object') {
    ['subject', 'topic', 'level', 'mode', 'tone', 'format', 'example'].forEach(function (k) { if (typeof saved[k] === 'string') form[k] = saved[k].slice(0, 400); });
    if (Array.isArray(saved.checks)) form.checks = saved.checks.filter(function (c) { return CLINE[c]; });
  }
  var copied = false;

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
  function field(id, label, control) {
    return el('div', { class: 'p53-field' }, [el('label', { class: 'lab-label', 'for': id, text: label }), control]);
  }
  function sel(id, opts) {
    var s = el('select', { id: id });
    s.appendChild(el('option', { value: '', text: 'Choose one' }));
    opts.forEach(function (o) { s.appendChild(el('option', { value: o[0], text: o[1] })); });
    return s;
  }

  var subj = sel('p53-subject', SUBJECTS.map(function (s) { return [s, s]; }));
  var topic = el('input', { type: 'text', id: 'p53-topic', maxlength: '120', autocomplete: 'off', placeholder: 'Optional, such as the American Revolution' });
  var level = sel('p53-level', LEVELS.map(function (l) { return [l[0], l[0]]; }));
  var mode = sel('p53-mode', Object.keys(MODES).map(function (k) { return [k, MODES[k].label]; }));
  var tone = sel('p53-tone', [['friendly', 'Friendly and patient'], ['blunt', 'Blunt but kind'], ['playful', 'Playful'], ['formal', 'Calm and formal']]);
  var fmt = sel('p53-format', [['paragraphs', 'Short paragraphs'], ['steps', 'Numbered steps'], ['bullets', 'Bullet points'], ['table', 'A table']]);
  var example = el('textarea', { id: 'p53-example', rows: '3', maxlength: '400', placeholder: 'Optional: paste a sample question, or show what a good reply looks like.' });
  var out = el('textarea', { id: 'p53-out', rows: '14', readonly: 'readonly', 'aria-label': 'Your assembled prompt card. Read only. Select it to copy.' });
  var copyBtn = el('button', { type: 'button', class: 'btn', text: 'Copy prompt' });
  var checkInputs = {};

  var fs = el('fieldset', { class: 'p53-checks' }, [el('legend', { class: 'lab-label', text: 'Constraints (pick any)' })]);
  CHECKS.forEach(function (c) {
    var id = 'p53-c-' + c[0];
    var cb = el('input', { type: 'checkbox', id: id, value: c[0] });
    checkInputs[c[0]] = cb;
    fs.appendChild(el('label', { 'for': id, class: 'p53-check' }, [cb, el('span', { text: ' ' + c[1] })]));
  });

  ui.appendChild(el('p', { class: 'lab-label', text: 'Prompt card builder. Nothing is sent anywhere.' }));
  ui.appendChild(el('div', { class: 'lab-row' }, [field('p53-subject', 'Subject', subj), field('p53-topic', 'Topic or unit', topic)]));
  ui.appendChild(el('div', { class: 'lab-row' }, [field('p53-level', 'Level', level), field('p53-mode', 'Study-buddy style', mode)]));
  ui.appendChild(el('div', { class: 'lab-row' }, [field('p53-tone', 'Tone', tone), field('p53-format', 'Reply format', fmt)]));
  ui.appendChild(fs);
  ui.appendChild(field('p53-example', 'Example (optional)', example));
  ui.appendChild(el('label', { class: 'lab-label', 'for': 'p53-out', text: 'Your prompt card' }));
  ui.appendChild(out);
  ui.appendChild(el('div', { class: 'lab-row' }, [copyBtn]));

  function missing() {
    var m = [];
    if (!form.subject) m.push('subject');
    if (!form.level) m.push('level');
    if (!form.mode) m.push('study-buddy style');
    if (!form.tone) m.push('tone');
    if (!form.format) m.push('reply format');
    return m;
  }

  function assemble() {
    var md = MODES[form.mode];
    var lv = null;
    LEVELS.forEach(function (l) { if (l[0] === form.level) lv = l; });
    var subject = form.subject || '[choose a subject]';
    var topicText = form.topic.trim() ? form.topic.trim() : 'the topic I describe below';
    var lines = [];
    lines.push('ROLE: You are a ' + (form.tone ? TONES[form.tone] + ' ' : '') + (md ? md.role : '[choose a style]') + ', helping a student who is studying ' + subject + '.');
    lines.push('TASK: ' + (md ? md.task(topicText) : '[choose a study-buddy style]'));
    lines.push('CONTEXT: I am ' + (lv ? lv[1] : '[choose a level]') + ' and I am studying ' + subject + (form.topic.trim() ? ', on ' + form.topic.trim() : '') + '. I am using you to learn and study, not to get my work done for me.');
    var cons = [];
    if (md) cons.push(md.must);
    CHECKS.forEach(function (c) { if (form.checks.indexOf(c[0]) >= 0) cons.push(CLINE[c[0]]); });
    lines.push('CONSTRAINTS: ' + (cons.length ? cons.join(' ') : '[pick at least one]'));
    lines.push('FORMAT: Reply in ' + (form.format ? FORMATS[form.format] : '[choose a format]') + '.');
    if (form.example.trim()) lines.push('EXAMPLE: ' + form.example.trim());
    if (md) lines.push(md.start);
    return lines.join('\n');
  }

  function refresh() { out.value = assemble(); }
  function persist() { api.set('form', form); }

  function bind(node, key, ev) {
    node.addEventListener(ev || 'change', function () { form[key] = node.value; persist(); refresh(); copied = false; });
  }
  bind(subj, 'subject'); bind(level, 'level'); bind(mode, 'mode'); bind(tone, 'tone'); bind(fmt, 'format');
  bind(topic, 'topic', 'input'); bind(example, 'example', 'input');
  Object.keys(checkInputs).forEach(function (k) {
    checkInputs[k].addEventListener('change', function () {
      form.checks = CHECKS.map(function (c) { return c[0]; }).filter(function (c) { return checkInputs[c].checked; });
      persist(); refresh(); copied = false;
    });
  });

  subj.value = form.subject; topic.value = form.topic; level.value = form.level; mode.value = form.mode; tone.value = form.tone; fmt.value = form.format;
  example.value = form.example;
  Object.keys(checkInputs).forEach(function (k) { checkInputs[k].checked = form.checks.indexOf(k) >= 0; });
  refresh();

  function afterCopy(how) {
    var miss = missing();
    var verb = how === 'copied' ? 'Copied to your clipboard.' : 'Selected the prompt. Press Ctrl+C (Cmd+C on a Mac) to copy it.';
    if (miss.length) {
      api.result(verb + ' The card still needs: ' + miss.join(', ') + '. Fill those in to finish the lab.');
      return;
    }
    copied = true;
    api.result(verb + ' Paste it into your chat tool, and change anything that is not you.');
    api.complete({ mode: form.mode, subject: form.subject, how: how });
  }

  function selectFallback() {
    var ok = false;
    try {
      out.focus();
      out.select();
      out.setSelectionRange(0, out.value.length);
      ok = !!(document.execCommand && document.execCommand('copy'));
    } catch (e) { ok = false; }
    return ok;
  }

  copyBtn.addEventListener('click', function () {
    var text = out.value;
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { afterCopy('copied'); }, function () { afterCopy(selectFallback() ? 'copied' : 'selected'); });
    } else {
      afterCopy(selectFallback() ? 'copied' : 'selected');
    }
  });

  api.result(missing().length ? 'Fill in the subject, level, style, tone, and format to build your card.' : 'Your card is ready. Use the Copy button.');
});
