/* Lab 7.3 Lateral Reading Walkthrough: a scripted, branching scenario. Everything in it is fictional (the site, the town,
   the people, the claim). No real browsing. Reaching any ending completes the lab. The "Lateral Thinker" flag is set only if
   the FIRST action was a lateral move (leaving the page to check the source or the claim). */
AWO.registerLab('7.3', function (ui, api) {
  'use strict';

  var ACTIONS = {
    read:     { t: 'Read the article closely, top to bottom.', lat: false, to: 'n_read', move: 'On the page: you read deeper.' },
    comments: { t: 'Scroll down to the comments.', lat: false, to: 'n_comments', move: 'On the page: you read the comments.' },
    about:    { t: 'Click the site\'s "About" link.', lat: false, to: 'n_about', move: 'On the site: you read what the site says about itself.' },
    site:     { t: 'Open a new tab and search the site\'s name: who runs it?', lat: true, to: 'n_site', move: 'Lateral: you left the page to ask who is behind it.' },
    claim:    { t: 'Open a new tab and search the claim in your own words.', lat: true, to: 'n_claim', move: 'Lateral: you left the page to see who else reports it.' },
    trace:    { t: 'Check the quote, the named board chair, and the photo, each in a new tab.', lat: true, to: 'n_trace', move: 'Lateral: you traced the pieces back toward an origin.' },
    share:    { t: 'Share it with the group chat right now.', lat: false, to: 'E_SHARE', move: 'You shared before checking.' },
    believe:  { t: 'Decide it is true: it reads like news.', lat: false, to: 'E_BELIEVE', move: 'You decided from the page alone.' },
    skip:     { t: 'Close the tab and move on.', lat: false, to: 'E_SKIP', move: 'You closed the tab.' },
    reply:    { t: 'Reply to your cousin with what you found.', lat: false, to: null, move: 'You replied with what you found.' }
  };

  var NODES = {
    start: { title: 'The page', opts: ['read', 'comments', 'about', 'site', 'claim', 'share', 'skip'],
      text: ['Your cousin Dale (fictional) sends you a link with the message: "THIS IS INSANE. Share before they take it down." This is the page, in full:'],
      page: ['THE PRAIRIE PUDDING GAZETTE (fictional site)',
             'BRINDLEWICK SCHOOLS BAN CHICKEN NUGGETS, CITING "CRISPINESS CONCERNS"',
             'By Staff Reporter. Updated 2 hours ago.',
             'The Brindlewick Board of Education voted 5-2 last night to remove chicken nuggets from every school cafeteria, effective Monday. "Crispiness is a slippery slope," Board Chair Odalys Finch-Lund (fictional) told reporters. [Photo: a crowd holding hand-lettered signs.] Parents were furious. "It is a dark day for lunch," said one. A district spokesperson was unavailable for comment.'] },
    n_read: { title: 'You read it closely', opts: ['comments', 'about', 'site', 'claim', 'share', 'believe', 'skip'],
      text: ['You read it top to bottom. It has a vote count, a named official, a quote from a parent, and a photo. It is well put together. Everything in it agrees with everything else, and nothing on the page says where the story came from.', 'A close read tells you what the page wants you to know. It cannot tell you what the page is leaving out.'] },
    n_comments: { title: 'The comments', opts: ['read', 'about', 'site', 'claim', 'share', 'believe', 'skip'],
      text: ['There are 212 comments. The top one: "This is why I homeschool." The second: "lol is this real??" The third: "it is satire, look at the site name." Someone replied to that one: "source?" Nobody answered.', 'The crowd is split, and nobody in the thread has shown any evidence. Comments are people reacting to the page, not people checking it.'] },
    n_about: { title: 'The About page', opts: ['read', 'comments', 'site', 'claim', 'share', 'believe', 'skip'],
      text: ['The About page says: "The Prairie Pudding Gazette: Brindlewick\'s trusted voice since 1897. Our award-winning reporters bring you the stories that matter." No awards are named, no editor is named, and it does not say a word about humor.', 'Every site describes itself kindly. That is why a site\'s own About page rarely settles anything. You learned what they want you to think of them.'] },
    n_site: { title: 'New tab: who runs this?', opts: ['claim', 'trace', 'reply', 'share', 'skip'],
      text: ['You open a new tab and search the site\'s name. Top results:', '1. An entry in The Open Reference (fictional encyclopedia): "The Prairie Pudding Gazette is a satirical website that publishes invented news stories about the fictional county of Brindlewick, and has since 2015."', '2. The Gazette\'s own home page.', '3. A post on Fact Fridays (fictional fact-check blog): "We get this one every year: no, nobody is banning nuggets. It is a Gazette joke."', 'About a minute, and you now have two outside voices on who is behind the page. Notice that the answer did not come from the page, or from Dale.'] },
    n_claim: { title: 'New tab: who else says so?', opts: ['site', 'trace', 'reply', 'share', 'skip'],
      text: ['You search the claim in your own words: "Brindlewick school board nuggets ban." Top results:', '1. The district\'s lunch page (fictional): "Friday: chicken nuggets, apple slices."', '2. The Brindlewick Courier (fictional local paper), summary of last night\'s board meeting: no vote on any lunch item.', '3. Dozens of copies of the story, and every one links back to the Gazette.', 'A real 5-2 vote to ban a popular lunch would be in the local paper and on the district page. Instead: nothing there, and lots of copies of one source.'] },
    n_trace: { title: 'Tracing the pieces', opts: ['site', 'claim', 'reply', 'share', 'skip'],
      text: ['You check three details in new tabs. The quote "Crispiness is a slippery slope" appears only on the Gazette and copies of it. The named board chair does not appear on the district\'s board roster page (fictional). The photo, in a reverse image search, shows up elsewhere with a caption about a crowd at a county fair (fictional).', 'The pieces do not lead to an original because there is no original. The joke is the origin.'] }
  };

  var ENDINGS = {
    E_SHARE: { title: 'Ending: shared first', good: false,
      text: ['You share it. Within ten minutes three friends reply: a laugh, an angry face, and "wait is this real??" Priya (fictional) forwards it to her mom. By evening a link to the joke is going around in the replies, and you are the one explaining.', 'Nothing terrible happened. But you were the delivery system for a claim nobody had checked, including you. Stop is the first move in SIFT because it is the only one that costs nothing.'] },
    E_BELIEVE: { title: 'Ending: believed it from the page', good: false,
      text: ['You decide it is true and bring it up at dinner. The next morning Dale posts a sheepish follow-up: it was a joke site.', 'Reading closely did not help, because everything you read came from the page that wanted you to believe it. A well-made fake can feel more convincing the harder you read it.'] },
    E_SKIP: { title: 'Ending: closed the tab', good: null,
      text: ['You close the tab. You did not share it and you did not check it, so you still do not know whether it is true.', 'That is a fair place to stop when nothing depends on it. If you were about to share it, cite it, or act on it, you would want more than this.'] },
    E_SATIRE: { title: 'Ending: source checked, it is satire', good: true,
      text: ['You tell Dale: "That site is satire. Here is the reference entry and a fact-check." You investigated the source, and you did it by leaving the page.', 'For this claim, one lateral move was enough. If you also wanted to know whether any real version of the story exists, the next move is better coverage.'] },
    E_NOCOV: { title: 'Ending: no one else reports it', good: true,
      text: ['You tell Dale: "The district page and the local paper say nothing about this." That is better coverage, and the absence is strong evidence.', 'It does not tell you why the story exists, though. The source check would have: it is a humor site.'] },
    E_TRACED: { title: 'Ending: traced it', good: true,
      text: ['You send Dale two links: a reference entry saying the site is satire, and the district\'s lunch page. You investigated the source and found better coverage in a few minutes, without reading the article twice.', 'Dale replies "ha, got me." That is the kind word for it.'] }
  };

  var trail, firstLat, visited, node, ended;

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

  var root = h('div', { class: 'l73' });
  ui.appendChild(root);
  root.appendChild(h('p', { class: 'l73-note', text: 'Fictional scenario. The website, the town, the school board, and every person in this lab are invented, and the claim is made up. You do not need to browse anywhere: choose what you would do next, and the lab shows what you would have found.' }));
  var stage = h('div', { class: 'l73-stage' });
  root.appendChild(stage);
  var trailEl = h('ol', { class: 'l73-trail', 'aria-label': 'Your moves so far' });
  var trailBox = h('div', { class: 'l73-trailbox', hidden: '' }, [h('p', { class: 'lab-label', text: 'Your moves so far' }), trailEl]);
  root.appendChild(trailBox);

  function reset() {
    trail = []; firstLat = null; visited = {}; node = 'start'; ended = false;
    render(false);
    api.result('A viral post has landed in your inbox. What do you do first?');
  }

  function choose(id) {
    if (ended || visited[id]) return;
    var a = ACTIONS[id];
    if (firstLat === null) firstLat = !!(a.lat);
    visited[id] = true;
    trail.push({ t: a.t, move: a.move });
    var to = a.to;
    if (id === 'reply') to = visited.site && visited.claim ? 'E_TRACED' : visited.site ? 'E_SATIRE' : 'E_NOCOV';
    if (id === 'trace' && !visited.site && !visited.claim) { /* trace is only offered from lateral nodes */ }
    node = to;
    if (to.indexOf('E_') === 0) { finish(to); return; }
    render(true);
    api.result(a.move + ' ' + NODES[to].title + '.');
  }

  function finish(key) {
    ended = true;
    render(true);
    var e = ENDINGS[key];
    var line = 'Ending reached: ' + e.title.replace('Ending: ', '') + '.';
    if (firstLat) { api.flag('lateral-thinker'); line += ' Your first move was lateral: Lateral Thinker earned.'; }
    else line += ' Your first move stayed on the page, so Lateral Thinker is still locked. You can start over and try leaving the page first.';
    api.result(line);
    api.complete({ ending: key, firstLateral: !!firstLat, moves: trail.length });
  }

  function render(focus) {
    stage.textContent = '';
    var n = ended ? ENDINGS[node] : NODES[node];
    var head = h('h4', { class: 'l73-title', tabindex: '-1', text: n.title });
    stage.appendChild(head);
    if (!ended && node === 'start') {
      stage.appendChild(h('p', { text: n.text[0] }));
      var pg = h('blockquote', { class: 'l73-page' });
      pg.appendChild(h('p', { class: 'l73-site', text: n.page[0] }));
      pg.appendChild(h('p', { class: 'l73-head', text: n.page[1] }));
      pg.appendChild(h('p', { class: 'l73-by', text: n.page[2] }));
      pg.appendChild(h('p', { text: n.page[3] }));
      stage.appendChild(pg);
    } else {
      n.text.forEach(function (t) { stage.appendChild(h('p', { text: t })); });
    }
    if (!ended) {
      stage.appendChild(h('p', { class: 'lab-label', text: 'What do you do next?' }));
      var ul = h('ul', { class: 'l73-opts' });
      NODES[node].opts.forEach(function (id) {
        var b = h('button', { type: 'button', class: 'btn l73-opt', text: ACTIONS[id].t });
        if (visited[id]) { b.disabled = true; b.textContent = ACTIONS[id].t + ' (done)'; }
        b.addEventListener('click', function () { choose(id); });
        ul.appendChild(h('li', {}, [b]));
      });
      stage.appendChild(ul);
    } else {
      stage.appendChild(h('p', { class: 'l73-sum', text: summaryText() }));
      var again = h('button', { type: 'button', class: 'btn', text: 'Start over' });
      again.addEventListener('click', function () { reset(); var t = stage.querySelector('.l73-title'); if (t) t.focus(); });
      stage.appendChild(h('div', { class: 'lab-row' }, [again]));
    }
    trailEl.textContent = '';
    trail.forEach(function (s) { trailEl.appendChild(h('li', {}, [s.t + ' ', h('span', { class: 'l73-mv', text: s.move })])); });
    trailBox.hidden = trail.length === 0;
    if (focus) head.focus();
  }

  function summaryText() {
    var parts = [];
    parts.push(firstLat ? 'First move: lateral (you left the page).' : 'First move: on the page, or a share or skip.');
    var m = [];
    if (visited.site) m.push('Investigate the source');
    if (visited.claim) m.push('Find better coverage');
    if (visited.trace) m.push('Trace the claim');
    parts.push('SIFT moves you used: ' + (m.length ? m.join(', ') : 'none beyond reading') + '.');
    return parts.join(' ');
  }

  reset();
  if (api.done()) api.result('You have completed this lab before. Choose a different path and see where it ends.');
});
