/* Lab 7.2 Citation Detective: eight references, four real (each confirmed against Crossref records) and four fabricated
   in the plausible-AI style. The check buttons reveal canned findings. Badge rule (shown in the UI): every fabricated
   reference must be flagged; false alarms are allowed but are reported and have a real-world cost. */
AWO.registerLab('7.2', function (ui, api) {
  'use strict';

  var CHECKS = [['doi', 'Check DOI'], ['author', 'Check author'], ['journal', 'Check journal volume']];

  var REFS = [
    { real: true,
      c: 'Ji, Z., Lee, N., Frieske, R., Yu, T., Su, D., Xu, Y., Ishii, E., Bang, Y. J., Madotto, A., & Fung, P. (2023). Survey of hallucination in natural language generation. ACM Computing Surveys, 55(12), 1-38. https://doi.org/10.1145/3571730',
      doi: 'The DOI resolves to the record for "Survey of Hallucination in Natural Language Generation," published in ACM Computing Surveys in 2023. Title and year match what the citation says.',
      author: 'The record lists ten authors, beginning with Ziwei Ji and ending with Pascale Fung. The names in the citation match.',
      journal: 'ACM Computing Surveys is a real journal, and its record for this paper gives volume 55, issue 12, pages 1-38, in 2023. All match.',
      why: 'Real. The DOI leads to this exact paper, the authors match, and the volume and pages agree.' },
    { real: false,
      c: 'Brandvold, S. K., & Okonkwo-Reyes, T. L. (2022). Hallucination rates in classroom chatbots: A multi-school analysis. Computers & Education, 189, 104581. https://doi.org/10.1016/j.compedu.2022.104581',
      doi: 'The DOI resolves, but the page it opens is a different paper: an article in Computers & Education about how roles emerge and change in collaborative learning groups, by different authors. The DOI works. The paper behind it is not this one.',
      author: 'Searching Crossref (an index of scholarly articles) and the web for this title with these names finds no matching paper. Surnames can be shared by many people, so the question is narrower: did THESE authors write THIS paper? Nothing says so.',
      journal: 'Computers & Education is a real journal, and volume 189 was published in 2022, so this check passes. A fabricated reference can be built from real parts, which is why one check is rarely enough.',
      why: 'Fabricated. The DOI resolves to some other paper, and no paper with this title and these authors turns up. A DOI that "works" is not the same as a DOI that leads to the paper you cited: open it and read the title.' },
    { real: false,
      c: 'Halloran, D. P., & Vasquez-Imre, C. (2012). Checking before sharing: Lateral reading and teenage fact-checking. Nature Human Behaviour, 3(4), 211-226. https://doi.org/10.1038/s41562-009-0211-4',
      doi: 'The DOI does not resolve: doi.org reports that it cannot be found.',
      author: 'No paper with this title under these names turns up in Crossref or on the web.',
      journal: 'Nature Human Behaviour published its first volume in 2017, and volume 3 is 2019. A 2012 date cannot be right for a journal that did not exist yet, and "volume 3" and "2012" contradict each other.',
      why: 'Fabricated. The date and volume cannot both be true for this journal, the DOI leads nowhere, and no such paper turns up. Any one of those three should have made you stop.' },
    { real: true,
      c: 'Wineburg, S., & McGrew, S. (2019). Lateral reading and the nature of expertise: Reading less and learning more when evaluating digital information. Teachers College Record, 121(11), 1-40. https://doi.org/10.1177/016146811912101102',
      doi: 'The DOI resolves to the Teachers College Record article with this title, published in 2019.',
      author: 'The record lists two authors, Sam Wineburg and Sarah McGrew. They match.',
      journal: 'Teachers College Record is a real journal, and the record for this article gives volume 121, issue 11, pages 1-40, in 2019. All match.',
      why: 'Real. DOI, authors, journal, volume, and pages all agree with the published record. This is also the paper behind lateral reading, which the next section uses.' },
    { real: false,
      c: 'Tolliver, M. A., Ashgrove, R. J., & Nakamura-Feldt, I. (2021). Source verification behaviors among adolescent users of generative text tools. Journal of Adolescent Information Practice, 14(3), 201-219. https://doi.org/10.1177/20563051221149203',
      doi: 'The DOI does not resolve: doi.org reports that it cannot be found.',
      author: 'No paper with this title under these names turns up in Crossref or on the web.',
      journal: 'Searches of Crossref\'s journal list and of the web find no journal called "Journal of Adolescent Information Practice." Similar real names exist (for example, Journal of Adolescent & Adult Literacy), which is how invented journal names slip past a quick glance.',
      why: 'Fabricated. No such journal, no such paper, and a DOI that leads nowhere. Note how ordinary it looks: three authors, a volume, an issue, pages, a DOI.' },
    { real: true,
      c: 'Mai, K. T., Bray, S., Davies, T., & Griffin, L. D. (2023). Warning: Humans cannot reliably detect speech deepfakes. PLOS ONE, 18(8), e0285333. https://doi.org/10.1371/journal.pone.0285333',
      doi: 'The DOI resolves to the PLOS ONE article "Warning: Humans cannot reliably detect speech deepfakes," published in 2023.',
      author: 'The record lists four authors: Kimberly T. Mai, Sergi Bray, Toby Davies, and Lewis D. Griffin. They match.',
      journal: 'PLOS ONE is a real journal. Volume 18, issue 8 was published in 2023. PLOS ONE numbers its articles (here e0285333) instead of using page ranges, so a missing page range is not a red flag for this journal.',
      why: 'Real. Everything agrees. Notice that some journals use article numbers instead of pages: knowing a journal\'s habits keeps you from calling a real citation fake.' },
    { real: true,
      c: 'Bender, E. M., Gebru, T., McMillan-Major, A., & Shmitchell, S. (2021). On the dangers of stochastic parrots: Can language models be too big? In Proceedings of the 2021 ACM Conference on Fairness, Accountability, and Transparency (pp. 610-623). https://doi.org/10.1145/3442188.3445922',
      doi: 'The DOI resolves to the ACM record for this paper in the proceedings of the 2021 ACM Conference on Fairness, Accountability, and Transparency.',
      author: 'The record lists four authors, including Emily M. Bender and Timnit Gebru. The last author appears in the published record under the name "Shmargaret Shmitchell," so the citation\'s "S. Shmitchell" is a reasonable match.',
      journal: 'This one is a conference paper, not a journal article, so there is no volume number. The record gives pages 610-623, which match.',
      why: 'Real. A good example of why "check journal volume" can come back with "not applicable": conference papers have proceedings and pages, not volumes.' },
    { real: false,
      c: 'Pellegrin, A. W., Aldous-Teague, J., & Marchetti, B. R. (2023). Citation drift in machine-written bibliographies. Psychological Science, 34(4), 501-511.',
      doi: 'No DOI is listed. Most articles in a major journal from 2023 have one, so a missing DOI is a prompt to look harder, not proof.',
      author: 'No paper with this title under these names turns up in Crossref or on the web.',
      journal: 'Psychological Science is a real journal, and volume 34, issue 4 appeared in 2023. But pages 501-511 of that issue belong to a different article, "Statistical Learning Within Objects." A real volume with the wrong pages is another sign of a fabricated reference.',
      why: 'Fabricated. The journal and volume are real, but the pages hold a different paper and nothing under this title exists. Real context around a fake paper is what makes these convincing.' }
  ];
  var nFake = REFS.filter(function (r) { return !r.real; }).length;

  var verdict = REFS.map(function () { return null; });
  var used = REFS.map(function () { return {}; });
  var submitted = false;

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

  var root = h('div', { class: 'd72' });
  ui.appendChild(root);
  root.appendChild(h('p', { class: 'd72-note', text: 'Eight references, in the style an AI tool might hand you for a paper on AI and learning. Some are real and some are fabricated. For each one, use the check buttons (you do not need all three), then say whether you think it is real or fabricated.' }));
  root.appendChild(h('p', { class: 'd72-note', text: 'About the checks: the findings are written from real lookups made in November 2026 (Crossref records, doi.org, journal pages). In real life you would run them yourself, in a new tab. Real papers are cited here with their real details, and their authors and venues are real. The four fabricated references use invented author names and invented titles.' }));
  root.appendChild(h('p', { class: 'd72-rule', text: 'Rule for the "Citation Needed" badge: you must flag every fabricated reference. Flagging a real one by mistake does not cost you the badge here, but it is reported, because in real life a false accusation wastes someone\'s time or treats an honest person unfairly. Checking is not the same as flagging everything.' }));

  var list = h('ol', { class: 'd72-list' });
  root.appendChild(list);
  var items = [];

  REFS.forEach(function (r, i) {
    var li = h('li', { class: 'd72-item' });
    li.appendChild(h('p', { class: 'd72-ref' }, [h('span', { class: 'd72-n', text: 'Reference ' + (i + 1) + ' ' }), r.c]));
    var bar = h('div', { class: 'lab-row d72-checks' });
    var out = h('ul', { class: 'd72-found', 'aria-label': 'Findings for reference ' + (i + 1) });
    CHECKS.forEach(function (ck) {
      var b = h('button', { type: 'button', class: 'btn', 'aria-label': ck[1] + ' for reference ' + (i + 1), text: ck[1] });
      b.addEventListener('click', function () {
        if (used[i][ck[0]]) { api.result(ck[1] + ' for reference ' + (i + 1) + ' is already shown below.'); return; }
        used[i][ck[0]] = true;
        b.setAttribute('aria-pressed', 'true');
        out.appendChild(h('li', {}, [h('span', { class: 'lab-label', text: ck[1] }), r[ck[0]]]));
        api.result(ck[1] + ' for reference ' + (i + 1) + ': ' + r[ck[0]]);
      });
      bar.appendChild(b);
    });
    li.appendChild(bar);
    li.appendChild(out);

    var fs = h('fieldset', { class: 'd72-verdict' }, [h('legend', { class: 'lab-label', text: 'Your call on reference ' + (i + 1) })]);
    [['real', 'Looks real'], ['fake', 'Looks fabricated']].forEach(function (o) {
      var inp = h('input', { type: 'radio', name: 'd72-' + i, value: o[0] });
      inp.addEventListener('change', function () {
        if (submitted) return;
        verdict[i] = o[0];
        var n = verdict.filter(Boolean).length;
        api.result('Reference ' + (i + 1) + ': ' + o[1].toLowerCase() + '. ' + n + ' of ' + REFS.length + ' decided.');
        refresh();
      });
      fs.appendChild(h('label', { class: 'd72-opt' }, [inp, h('span', { text: o[1] })]));
    });
    li.appendChild(fs);
    var res = h('p', { class: 'd72-res', hidden: '' });
    li.appendChild(res);
    list.appendChild(li);
    items.push({ li: li, fs: fs, res: res });
  });

  var submit = h('button', { type: 'button', class: 'btn', text: 'Submit my verdicts' });
  var count = h('span', { class: 'd72-count', 'aria-hidden': 'true' });
  root.appendChild(h('div', { class: 'lab-row d72-submit' }, [submit, count]));
  var summary = h('div', { class: 'd72-summary', hidden: '' });
  root.appendChild(summary);

  function refresh() {
    var n = verdict.filter(Boolean).length;
    count.textContent = n + ' of ' + REFS.length + ' decided';
    submit.disabled = submitted || n !== REFS.length;
  }

  submit.addEventListener('click', function () {
    if (submitted || verdict.filter(Boolean).length !== REFS.length) return;
    submitted = true;
    var caught = 0, missed = 0, wrongFlag = 0, rightPass = 0;
    REFS.forEach(function (r, i) {
      var v = verdict[i], it = items[i];
      var ok = (r.real && v === 'real') || (!r.real && v === 'fake');
      if (!r.real) { if (v === 'fake') caught++; else missed++; }
      else { if (v === 'fake') wrongFlag++; else rightPass++; }
      var head = r.real ? (v === 'real' ? 'You said real: correct.' : 'You said fabricated: this one is actually real (a false alarm).') : (v === 'fake' ? 'You said fabricated: correct.' : 'You said real: this one is actually fabricated (a miss).');
      it.res.textContent = '';
      it.res.appendChild(h('span', { class: 'd72-tag ' + (ok ? 'is-ok' : 'is-bad'), text: ok ? 'Correct' : 'Not quite' }));
      it.res.appendChild(document.createTextNode(' ' + head + ' ' + r.why));
      it.res.hidden = false;
      Array.prototype.forEach.call(it.fs.querySelectorAll('input'), function (x) { x.disabled = true; });
    });
    summary.textContent = '';
    summary.appendChild(h('p', { class: 'lab-label', text: 'Result' }));
    summary.appendChild(h('p', { class: 'd72-score', text: 'Fabricated references caught: ' + caught + ' of ' + nFake + '. Real references wrongly flagged: ' + wrongFlag + '. Real references correctly trusted: ' + rightPass + ' of ' + (REFS.length - nFake) + '.' }));
    var allCaught = missed === 0;
    summary.appendChild(h('p', { text: allCaught
      ? 'You caught every fabricated reference' + (wrongFlag ? ', with ' + wrongFlag + ' false alarm' + (wrongFlag === 1 ? '' : 's') + '. The "Citation Needed" badge is yours.' : ' with no false alarms. The "Citation Needed" badge is yours.')
      : 'You missed ' + missed + ' fabricated reference' + (missed === 1 ? '' : 's') + ', so the "Citation Needed" badge stays locked this time. The lab is still complete. Reload the page for a fresh attempt.' }));
    summary.hidden = false;
    submit.disabled = true;
    api.result('Submitted. Caught ' + caught + ' of ' + nFake + ' fabricated references, ' + wrongFlag + ' false alarm' + (wrongFlag === 1 ? '' : 's') + '.' + (allCaught ? ' Citation Needed earned.' : ' One or more fakes were missed.'));
    if (allCaught) api.flag('citation-needed');
    api.complete({ caught: caught, missed: missed, falseAlarms: wrongFlag });
  });

  refresh();
  api.result(api.done() ? 'You have completed this lab before. Reload the page for a fresh attempt.' : 'Check each reference, decide on all eight, then submit.');
});
