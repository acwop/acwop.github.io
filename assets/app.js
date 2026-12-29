/* Autocomplete With Opinions: shell, progress, checkpoint, glossary.
   All state is local. One key, one write path (commit). Reading never depends on this file. */
(function () {
  'use strict';

  var M;
  try { M = JSON.parse(document.getElementById('awo-manifest').textContent); } catch (e) { return; }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- state ---------------- */
  var KEY = 'awo:v1', canStore = true, saveTimer = 0, S;

  function fresh() { return { v: 1, created: Date.now(), sec: {}, lab: {}, q: {}, cp: {}, done: {}, aside: {}, badge: {}, flags: {}, labdata: {}, log: [] }; }
  function migrate(o) {
    if (!o || o.v !== 1) return null;
    var f = fresh();
    for (var k in f) if (o[k] === undefined) o[k] = f[k]; /* fill fields added after first release */
    return o;
  }
  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) { var o = migrate(JSON.parse(raw)); if (o) return o; }
    } catch (e) { canStore = false; }
    return fresh();
  }
  function save() {
    saveTimer = 0;
    if (!canStore) return;
    try { window.localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { canStore = false; showNote(); }
  }
  function flush() { if (saveTimer) { clearTimeout(saveTimer); save(); } }
  function note(msg) { S.log.push({ t: Date.now(), m: msg }); if (S.log.length > 100) S.log.shift(); }

  /* the one write path */
  function commit(fn) {
    fn(S);
    settleChapters();
    if (!saveTimer) saveTimer = setTimeout(save, 250);
    render();
  }

  function showNote() {
    if ($('.store-note')) return;
    var p = document.createElement('p');
    p.className = 'store-note';
    p.setAttribute('role', 'status');
    p.textContent = 'Your browser is blocking storage, so progress will not be remembered after you close this tab. Everything else works.';
    var bar = $('.bar');
    bar.parentNode.insertBefore(p, bar.nextSibling);
  }

  /* ---------------- derived numbers ---------------- */
  function chapter(n) { return M.chapters[n]; }
  function secKey(n, id) { return n + '/' + id; }

  function stats(c) {
    var n = c.n, secDone = 0, labDone = 0, cp = 0, i;
    for (i = 0; i < c.sections.length; i++) { var s = S.sec[secKey(n, c.sections[i])]; if (s && s.read) secDone++; }
    for (i = 0; i < c.labs.length; i++) if (S.lab[c.labs[i].id]) labDone++;
    if (c.cp && S.cp[n] && S.cp[n].passed) cp = 1;
    var total = c.sections.length + c.labs.length + (c.cp ? 1 : 0);
    var got = secDone + labDone + cp;
    return {
      secDone: secDone, labDone: labDone, cp: cp, total: total, got: got,
      frac: total ? got / total : 0,
      complete: secDone === c.sections.length && labDone === c.labs.length && (!c.cp || cp === 1)
    };
  }
  function chapterXP(c) {
    var n = c.n, x = 0, i;
    for (i = 0; i < c.sections.length; i++) { var s = S.sec[secKey(n, c.sections[i])]; if (s && s.read) x += M.xp.section; }
    for (i = 0; i < c.labs.length; i++) if (S.lab[c.labs[i].id]) x += c.labs[i].xp;
    var qs = S.q[n] || {};
    for (var k in qs) if (qs[k] && qs[k].pts) x += qs[k].pts;
    if (S.done[n]) x += M.xp.chapter;
    return x;
  }
  function totalXP() { var t = 0; M.chapters.forEach(function (c) { t += chapterXP(c); }); return t; }
  function levelOf(xp) {
    var i = 0;
    for (var k = 0; k < M.levels.length; k++) if (xp >= M.levels[k][1]) i = k;
    var cur = M.levels[i][1], nxt = i + 1 < M.levels.length ? M.levels[i + 1][1] : null;
    return { i: i, name: M.levels[i][0], p: nxt === null ? 100 : clamp(((xp - cur) / (nxt - cur)) * 100, 0, 100) };
  }
  /* chapter bonus is sticky: once earned it stays even if content later grows */
  function solvedCount(n) { var qs = S.q[n] || {}, c = 0; for (var k in qs) if (qs[k] && qs[k].ok) c++; return c; }
  function attemptedCount(n) { var qs = S.q[n] || {}, c = 0; for (var k in qs) if (qs[k] && qs[k].tries > 0) c++; return c; }
  function settleChapters() {
    M.chapters.forEach(function (c) {
      if (c.cp && !(S.cp[c.n] && S.cp[c.n].passed) && attemptedCount(c.n) >= c.q) { S.cp[c.n] = { passed: true, t: Date.now() }; note('Completed checkpoint ' + c.n); }
      if (!S.done[c.n] && stats(c).complete) { S.done[c.n] = Date.now(); note('Completed chapter ' + c.n + ': ' + c.title); }
    });
    M.badges.forEach(function (b) {
      if (!S.badge[b.id] && badgeOK(b.rule)) { S.badge[b.id] = Date.now(); note('Badge earned: ' + b.name); }
    });
  }

  function asidesOpened(n) { var c = 0, p = n + '/'; for (var k in S.aside) if (k.indexOf(p) === 0) c++; return c; }
  function firstTryCount(n) { var qs = S.q[n] || {}, c = 0; for (var k in qs) if (qs[k] && qs[k].ok && qs[k].first) c++; return c; }
  function badgeOK(r) {
    switch (r.t) {
      case 'done': return !!S.done[r.n];
      case 'cp': return !!(S.cp[r.n] && S.cp[r.n].passed);
      case 'lab': return !!S.lab[r.id];
      case 'flag': return !!S.flags[r.id];
      case 'perfect': return M.chapters.some(function (c) { return c.cp && c.q > 0 && firstTryCount(c.n) === c.q; });
      case 'asides': return M.chapters.some(function (c) { return c.asides > 0 && asidesOpened(c.n) >= c.asides; });
      case 'alllabs': return M.chapters.every(function (c) { return c.labs.every(function (l) { return !!S.lab[l.id]; }); });
      case 'allchapters': return M.chapters.every(function (c) { return !!S.done[c.n]; });
    }
    return false;
  }

  /* ---------------- render (single pass, one tick) ---------------- */
  function render() {
    var xp = totalXP(), lv = levelOf(xp);

    var chip = $('.xp');
    if (chip) {
      $('.xp-lv', chip).textContent = 'LV ' + (lv.i + 1);
      $('.xp-n', chip).textContent = xp + ' XP';
      $('.xp-bar', chip).style.setProperty('--p', lv.p);
      chip.setAttribute('title', lv.name);
      chip.setAttribute('aria-label', 'Level ' + (lv.i + 1) + ', ' + lv.name + ', ' + xp + ' XP. Open the Trophy Case.');
    }

    $$('.ch[data-n]').forEach(function (li) {
      var c = chapter(+li.getAttribute('data-n')), st = stats(c);
      li.style.setProperty('--p', Math.round(st.frac * 100));
      $('.chbar i', li).style.setProperty('--p', Math.round(st.frac * 100));
      li.setAttribute('data-done', S.done[c.n] ? '1' : '0');
    });

    $$('.allchap li[data-n]').forEach(function (li) {
      var c = chapter(+li.getAttribute('data-n')), st = stats(c), t = $('.tick', li);
      li.setAttribute('data-done', S.done[c.n] ? '1' : '0');
      t.textContent = S.done[c.n] ? 'done' : (st.got ? st.got + '/' + st.total : '');
    });

    if (M.cur >= 0) {
      var cc = chapter(M.cur), n = cc.n;
      $$('[data-gsec]').forEach(function (g) {
        var id = g.getAttribute('data-gsec'), s = S.sec[secKey(n, id)], p = s ? (s.read ? 100 : (s.p || 0)) : 0;
        var live = tracked[id] ? tracked[id].depth : 0;
        if (!(s && s.read)) p = Math.max(p, live);
        g.style.setProperty('--p', Math.round(p));
        g.setAttribute('data-state', s && s.read ? 'read' : (p > 0 ? 'part' : 'none'));
        $('.sr', g).textContent = s && s.read ? 'read' : (p > 0 ? 'in progress' : 'not read');
      });
      $$('[data-glab]').forEach(function (g) {
        var done = !!S.lab[g.getAttribute('data-glab')];
        g.setAttribute('data-state', done ? 'read' : 'none');
        $('.sr', g).textContent = done ? 'done' : 'not done';
      });
      $$('[data-gcheck]').forEach(function (g) {
        var done = !!(S.cp[n] && S.cp[n].passed);
        g.setAttribute('data-state', done ? 'read' : 'none');
        $('.sr', g).textContent = done ? 'complete' : 'not complete';
      });
      $$('[data-lab-status]').forEach(function (el) {
        var done = !!S.lab[el.getAttribute('data-lab-status')];
        el.setAttribute('data-done', done ? '1' : '0');
        el.textContent = done ? 'Completed' : '';
      });
      renderComplete(cc);
      $$('.check').forEach(renderCheckSummary);
      updateMarkBtn();
    }
  }

  function renderComplete(c) {
    var box = $('.complete');
    if (!box) return;
    var st = stats(c), done = !!S.done[c.n];
    box.hidden = false;
    box.setAttribute('data-done', done ? '1' : '0');
    var left = st.total - st.got, xp = chapterXP(c);
    var html = '';
    if (done) {
      html += '<b>Chapter complete</b><p>You earned ' + xp + ' of ' + c.xp + ' XP here.';
      var nx = box.getAttribute('data-next-href');
      if (nx) html += ' Next up: <a href="' + nx + '">' + box.getAttribute('data-next-title') + '</a>.';
      html += '</p>';
      var earned = M.badges.filter(function (b) {
        var r = b.rule, mine = (r.t === 'done' || r.t === 'cp') ? r.n === c.n : (r.t === 'lab' ? c.labs.some(function (l) { return l.id === r.id; }) : b.ch === c.n);
        return mine && S.badge[b.id];
      }).map(function (b) { return b.name; });
      if (earned.length) html += '<p>Badge' + (earned.length > 1 ? 's' : '') + ' earned in this chapter: ' + earned.join(', ') + '.</p>';
    } else {
      html += '<b>Chapter progress</b><p>' + left + ' of ' + st.total + ' parts left (sections' + (c.labs.length ? ', labs' : '') + (c.cp ? ', checkpoint' : '') + '). ' + xp + ' of ' + c.xp + ' XP so far.</p>';
    }
    box.innerHTML = html;
  }

  /* ---------------- section tracking + scroll-spy ---------------- */
  var tracked = {}, secs = [], spyLinks = [], activeLink = null, raf = 0, sideEl = $('.side');

  function initTracking() {
    if (M.cur < 0) return;
    var n = M.cur;
    $$('section[data-sec]').forEach(function (el) {
      var id = el.getAttribute('data-sec'), old = S.sec[secKey(n, id)] || {};
      var o = {
        id: id, el: el, end: $('.sec-end', el),
        need: clamp((+el.getAttribute('data-words') || 0) / 10, 3, 90),
        dwell: 0, reached: false, vis: false, depth: old.read ? 100 : (old.p || 0), saved: old.p || 0
      };
      tracked[id] = o; secs.push(o);
    });
    $$('.toc a[href^="#"]').forEach(function (a) {
      var t = document.getElementById(a.getAttribute('href').slice(1));
      if (t) spyLinks.push({ a: a, t: t });
    });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    setInterval(tick, 1000);
    schedule();
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(measure); }

  function measure() {
    raf = 0;
    var vh = window.innerHeight, i;
    for (i = 0; i < secs.length; i++) {
      var s = secs[i], r = s.el.getBoundingClientRect();
      s.vis = r.bottom > 64 && r.top < vh;
      if (r.height > 0) {
        var d = clamp(((vh * 0.85 - r.top) / r.height) * 100, 0, 100);
        if (d > s.depth) { s.depth = d; s.dirty = true; }
      }
      if (s.end && s.end.getBoundingClientRect().top < vh) s.reached = true;
    }
    var act = null;
    for (i = 0; i < spyLinks.length; i++) { if (spyLinks[i].t.getBoundingClientRect().top <= 150) act = spyLinks[i]; }
    if (!act && spyLinks.length) act = spyLinks[0];
    setActive(act);
    paintDepth();
  }

  var paintTimer = 0;
  function paintDepth() {
    if (paintTimer) return;
    paintTimer = setTimeout(function () {
      paintTimer = 0;
      $$('[data-gsec]').forEach(function (g) {
        var id = g.getAttribute('data-gsec'), t = tracked[id];
        if (!t || g.getAttribute('data-state') === 'read') return;
        g.style.setProperty('--p', Math.round(t.depth));
        g.setAttribute('data-state', t.depth > 0 ? 'part' : 'none');
      });
    }, 120);
  }

  function setActive(act) {
    if (act === activeLink) return;
    if (activeLink) { activeLink.a.classList.remove('on'); activeLink.a.removeAttribute('aria-current'); }
    $$('.toc li.open').forEach(function (n) { n.classList.remove('open'); });
    activeLink = act;
    if (act) {
      var oli = act.a.closest('li');
      while (oli && oli.closest('.toc')) { oli.classList.add('open'); oli = oli.parentElement ? oli.parentElement.closest('li') : null; }
      act.a.classList.add('on');
      act.a.setAttribute('aria-current', 'location');
      if (sideEl && getComputedStyle(sideEl).position === 'sticky') {
        var sr = sideEl.getBoundingClientRect(), ar = act.a.getBoundingClientRect();
        if (ar.top < sr.top + 40) sideEl.scrollTop -= (sr.top + 40 - ar.top);
        else if (ar.bottom > sr.bottom - 80) sideEl.scrollTop += (ar.bottom - sr.bottom + 80);
      }
    }
    updateMarkBtn();
  }

  function currentSection() {
    if (!activeLink) return null;
    var host = activeLink.t.closest('section[data-sec]');
    return host ? tracked[host.getAttribute('data-sec')] : null;
  }

  var lastCommit = 0;
  function tick() {
    if (document.visibilityState !== 'visible') return;
    var n = M.cur, readNow = [], dirty = [], i;
    for (i = 0; i < secs.length; i++) {
      var s = secs[i], rec = S.sec[secKey(n, s.id)];
      if (rec && rec.read) continue;
      if (s.vis) s.dwell += 1;
      if (s.reached && s.dwell >= s.need) readNow.push(s);
      else if (s.dirty && s.depth - s.saved >= 5) dirty.push(s);
    }
    if (readNow.length || (dirty.length && Date.now() - lastCommit > 2000)) {
      lastCommit = Date.now();
      commit(function (st) {
        readNow.forEach(function (s) {
          st.sec[secKey(n, s.id)] = { p: 100, read: true, t: Date.now() };
          s.depth = 100; note('Read: ' + (s.el.getAttribute('data-title') || s.id));
        });
        dirty.forEach(function (s) { var r = st.sec[secKey(n, s.id)] || {}; r.p = Math.round(s.depth); st.sec[secKey(n, s.id)] = r; s.saved = s.depth; s.dirty = false; });
      });
    }
  }

  function updateMarkBtn() {
    var b = $('.markread');
    if (!b) return;
    var cur = currentSection(), rec = cur ? S.sec[secKey(M.cur, cur.id)] : null;
    var disabled = !cur || !!(rec && rec.read);
    b.disabled = disabled;
    b.textContent = !cur ? 'Nothing to mark here' : (rec && rec.read ? 'Section read' : 'Mark section read');
  }
  function bindMarkBtn() {
    var b = $('.markread');
    if (!b) return;
    b.addEventListener('click', function () {
      var cur = currentSection();
      if (!cur) return;
      commit(function (st) { st.sec[secKey(M.cur, cur.id)] = { p: 100, read: true, t: Date.now(), manual: 1 }; cur.depth = 100; note('Marked read: ' + (cur.el.getAttribute('data-title') || cur.id)); });
    });
  }

  /* ---------------- checkpoint ---------------- */
  function renderCheckSummary(box) {
    var n = +box.getAttribute('data-ch'), done = !!(S.cp[n] && S.cp[n].passed), sum = $('.check-sum', box);
    if (sum && done && !sum.textContent) sum.textContent = 'Checkpoint complete.';
  }
  function initCheckpoint() {
    $$('.check').forEach(function (box) {
      var n = +box.getAttribute('data-ch');
      $$('.q', box).forEach(function (q) {
        var i = +q.getAttribute('data-i'), res = $('.q-result', q), btn = $('.btn', q);
        var rec = (S.q[n] || {})[i];
        if (rec && rec.ok) { res.setAttribute('data-ok', '1'); res.innerHTML = '<b>Correct.</b> +' + rec.pts + ' XP. ' + esc(q.getAttribute('data-why')); }
        btn.addEventListener('click', function () {
          var sel = $('input:checked', q);
          if (!sel) { res.setAttribute('data-ok', ''); res.textContent = 'Pick an answer first.'; return; }
          var right = +sel.value === +q.getAttribute('data-correct'), why = esc(q.getAttribute('data-why'));
          var cur = ((S.q[n] || {})[i]) || { tries: 0, ok: false };
          if (right && !cur.ok) {
            var first = cur.tries === 0, pts = first ? M.xp.q1 : M.xp.q2;
            commit(function (st) {
              st.q[n] = st.q[n] || {};
              st.q[n][i] = { tries: cur.tries + 1, ok: true, first: first, pts: pts };
              note('Question ' + (i + 1) + ' correct (+' + pts + ' XP)');
            });
            res.setAttribute('data-ok', '1');
            res.innerHTML = '<b>Correct.</b> +' + pts + ' XP. ' + why;
          } else if (right) {
            res.setAttribute('data-ok', '1');
            res.innerHTML = '<b>Correct.</b> ' + why;
          } else {
            if (!cur.ok) { commit(function (st) { st.q[n] = st.q[n] || {}; st.q[n][i] = { tries: cur.tries + 1, ok: false }; }); }
            res.setAttribute('data-ok', '0');
            res.innerHTML = '<b>Not quite.</b> ' + why + (cur.ok ? ' Your earlier correct answer still counts.' : ' Try again.');
          }
        });
      });
    });
  }
  function esc(s) { var d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; }

  /* ---------------- glossary popovers ---------------- */
  var openWrap = null;
  function setPop(wrap, show) {
    var btn = $('.term', wrap), pop = $('.pop', wrap);
    if (!pop) return;
    if (show) {
      if (openWrap && openWrap !== wrap) setPop(openWrap, false);
      pop.hidden = false; pop.style.left = '0px';
      var r = pop.getBoundingClientRect();
      if (r.right > window.innerWidth - 8) pop.style.left = (window.innerWidth - 8 - r.right) + 'px';
      btn.setAttribute('aria-expanded', 'true'); openWrap = wrap;
    } else {
      pop.hidden = true; btn.setAttribute('aria-expanded', 'false');
      if (openWrap === wrap) openWrap = null;
    }
  }
  function initGlossary() {
    var hoverOK = window.matchMedia && window.matchMedia('(hover: hover)').matches;
    $$('.term-wrap').forEach(function (w) {
      var btn = $('.term', w);
      btn.addEventListener('click', function (e) { e.stopPropagation(); setPop(w, $('.pop', w).hidden); });
      if (hoverOK) {
        w.addEventListener('mouseenter', function () { setPop(w, true); });
        w.addEventListener('mouseleave', function () { if (!w.contains(document.activeElement)) setPop(w, false); });
      }
      btn.addEventListener('focus', function () { setPop(w, true); });
      w.addEventListener('focusout', function (e) { if (!e.relatedTarget || !w.contains(e.relatedTarget)) setPop(w, false); });
    });
    document.addEventListener('click', function (e) { if (openWrap && !openWrap.contains(e.target)) setPop(openWrap, false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && openWrap) { var w = openWrap; setPop(w, false); var b = $('.term', w); if (w.contains(document.activeElement)) b.focus(); }
    });
  }

  /* ---------------- contents sheet (narrow screens) ---------------- */
  function initSheet() {
    var btn = $('.toc-btn');
    if (!btn || !sideEl) return;
    function set(open) {
      sideEl.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { var a = $('.toc a.on') || $('.toc a'); if (a) a.focus(); }
    }
    btn.addEventListener('click', function () { set(!sideEl.classList.contains('open')); });
    sideEl.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.toc a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sideEl.classList.contains('open')) { set(false); btn.focus(); } });
    document.addEventListener('click', function (e) { if (sideEl.classList.contains('open') && !sideEl.contains(e.target) && e.target !== btn) set(false); });
  }

  /* ---------------- labs: lazy loader + API ----------------
     A lab file calls AWO.registerLab('1.1', function (ui, api) { ... }).
     ui  = the .lab-ui element (empty, yours to fill)
     api = result(text) | complete(info) | flag(name) | done() | get(k) | set(k, v) | reveal() | reducedMotion | base */
  var labFns = {};
  function registerLab(id, fn) { labFns[id] = fn; }

  function makeApi(root, id) {
    var res = $('.lab-result', root), ex = $('.lab-explain', root), xp = +root.getAttribute('data-xp');
    function reveal() { ex.hidden = false; }
    var api = {
      id: id, xp: xp, base: M.base, reducedMotion: reduced,
      done: function () { return !!S.lab[id]; },
      result: function (t) { res.textContent = t; },
      reveal: reveal,
      complete: function (info) {
        reveal();
        if (S.lab[id]) return false;
        commit(function (st) { st.lab[id] = { t: Date.now(), info: info || null }; note('Lab ' + id + ' complete (+' + xp + ' XP)'); });
        return true;
      },
      flag: function (name) { if (!S.flags[name]) commit(function (st) { st.flags[name] = Date.now(); }); },
      get: function (k) { return (S.labdata[id] || {})[k]; },
      set: function (k, v) { commit(function (st) { st.labdata[id] = st.labdata[id] || {}; st.labdata[id][k] = v; }); }
    };
    if (S.lab[id]) reveal();
    return api;
  }

  function mountLab(root) {
    var id = root.getAttribute('data-lab'), fn = labFns[id], ui = $('.lab-ui', root);
    if (!fn) { $('.lab-result', root).textContent = 'This lab did not register itself. The rest of the chapter still works.'; return; }
    ui.innerHTML = '';
    try { fn(ui, makeApi(root, id)); }
    catch (e) { $('.lab-result', root).textContent = 'This lab hit an error and stopped. The rest of the chapter still works.'; if (window.console) console.error(e); }
  }

  function initLabs() {
    $$('.lab[data-lab]').forEach(function (root) {
      var js = root.getAttribute('data-js'), started = false;
      if (!js) return;
      function start() {
        if (started) return; started = true;
        var css = root.getAttribute('data-css');
        if (css) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = css; document.head.appendChild(l); }
        var s = document.createElement('script');
        s.src = js; s.onload = function () { mountLab(root); };
        s.onerror = function () { $('.lab-result', root).textContent = 'This lab failed to load. The rest of the chapter still works.'; };
        document.head.appendChild(s);
      }
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); } }, { rootMargin: '600px' });
        io.observe(root);
      } else start();
    });
  }

  /* ---------------- asides + hidden joke ---------------- */
  function initAsides() {
    if (M.cur < 0) return;
    $$('details.aside[data-aside]').forEach(function (d) {
      var key = M.cur + '/' + d.getAttribute('data-aside');
      d.addEventListener('toggle', function () { if (d.open && !S.aside[key]) commit(function (st) { st.aside[key] = 1; }); });
    });
    $$('.joke').forEach(function (b) {
      b.addEventListener('click', function () {
        b.textContent = 'You found it. A badge is waiting in the Trophy Case.';
        b.disabled = true;
        commit(function (st) { if (!st.flags.joke) st.flags.joke = Date.now(); });
      });
    });
  }

  /* ---------------- labs on their own pages: remember where you were reading ---------------- */
  var RET = 'awo:ret';
  function initReturn() {
    $$('a[data-lab-open]').forEach(function (l) {
      l.addEventListener('click', function () {
        try { sessionStorage.setItem(RET, JSON.stringify({ path: location.pathname, y: window.scrollY || 0, t: Date.now() })); } catch (e) { /* the back button falls back to the lab's anchor */ }
      });
    });
    $$('a[data-back]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        var ret = null, ref = '';
        try { ret = JSON.parse(sessionStorage.getItem(RET) || 'null'); } catch (x) { ret = null; }
        try { ref = document.referrer ? new URL(document.referrer).pathname : ''; } catch (x) { ref = ''; }
        if (ret && ref === ret.path && window.history.length > 1) { e.preventDefault(); window.history.back(); return; }
        if (ret) {
          e.preventDefault();
          try { sessionStorage.setItem(RET + ':go', JSON.stringify(ret)); } catch (x) { /* anchor fallback */ }
          location.href = ret.path;
        }
      });
    });
    try {
      var go = JSON.parse(sessionStorage.getItem(RET + ':go') || 'null');
      if (go && go.path === location.pathname && Date.now() - go.t < 3600000) {
        sessionStorage.removeItem(RET + ':go');
        window.addEventListener('load', function () { window.scrollTo({ top: go.y, behavior: 'instant' }); });
        window.scrollTo({ top: go.y, behavior: 'instant' });
      }
    } catch (e) { /* nothing to restore */ }
  }

  /* ---------------- top bar: bring current chapter into view ---------------- */
  function centerBar() {
    var list = $('.bar-list'), cur = $('.ch a[aria-current="page"]');
    if (!list || !cur) return;
    var li = cur.parentNode;
    list.scrollLeft = Math.max(0, li.offsetLeft - (list.clientWidth - li.offsetWidth) / 2);
  }

  /* ---------------- boot ---------------- */
  S = load();
  if (!canStore) showNote();
  settleChapters();
  initTracking();
  bindMarkBtn();
  initCheckpoint();
  initGlossary();
  initSheet();
  initAsides();
  initLabs();
  initReturn();
  centerBar();
  render();

  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { S = load(); render(); } });

  /* exposed for the Trophy Case and labs (Phases 4 to 7) */
  window.AWO = {
    manifest: M, state: function () { return S; }, commit: commit, totalXP: totalXP, levelOf: levelOf, stats: stats, chapterXP: chapterXP,
    registerLab: registerLab, badgeOK: badgeOK, canStore: function () { return canStore; },
    replaceState: function (o) { var m = migrate(o); if (!m) return false; S = m; settleChapters(); save(); render(); return true; },
    reset: function () { S = fresh(); try { window.localStorage.removeItem(KEY); } catch (e) {} render(); }
  };
})();
