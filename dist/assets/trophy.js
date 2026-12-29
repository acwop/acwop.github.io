/* Trophy Case: progress dashboard. Reads the same state as the rest of the site (window.AWO). */
(function () {
  'use strict';
  var A = window.AWO, root = document.getElementById('trophy');
  if (!A || !root) return;
  var M = A.manifest;

  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function date(ts) { try { return new Date(ts).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); } catch (e) { return ''; } }
  function time(ts) { try { return new Date(ts).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } }

  /* 24x24 line glyphs, 2px stroke, drawn in the site's own style */
  var ICON = {
    'hello-world': 'M4 7l5 5-5 5M12 18h8',
    'not-magic': 'M4 20L16 8M14 6l4 4M18 3v4M16 5h4M6 4v3M4.5 5.5h3',
    'overfit-survivor': 'M3 18C6 6 9 22 12 12S18 4 21 8',
    'token-tamer': 'M3 8h6v8H3zM11 8h5v8h-5zM18 8h3v8h-3z',
    'temperature-check': 'M10 14V5a2 2 0 014 0v9a4 4 0 11-4 0zM12 9v7',
    'prompt-surgeon': 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z',
    'citation-needed': 'M8 4H5v16h3M16 4h3v16h-3M10 9a2 2 0 114 0c0 2-2 2-2 4M12 16.5v.5',
    'lateral-thinker': 'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4',
    'fair-and-square': 'M12 4v16M5 7h14M8 20h8M5 7l-3 7a3 3 0 006 0zM19 7l-3 7a3 3 0 006 0z',
    'privacy-ninja': 'M3 12s4-6 9-6 9 6 9 6-4 6-9 6-9-6-9-6zM12 9a3 3 0 100 6 3 3 0 000-6M4 20L20 4',
    'gray-area-gymnast': 'M3 12a9 9 0 1018 0 9 9 0 10-18 0M12 3v18M12 3a9 9 0 010 18',
    'perfect-pass': 'M3 12a9 9 0 1018 0 9 9 0 10-18 0M8 12l3 3 5-6',
    'side-quester': 'M6 4v16M6 12h8l4-4M6 17h8l4 3',
    'completionist': 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    'full-stack-human': 'M12 4a3 3 0 100 6 3 3 0 000-6M5 20c0-4 3-6 7-6s7 2 7 6',
    'teach-it-back': 'M4 5h16v11H11l-5 4v-4H4z',
    'ctrl-f-champion': 'M10 4a6 6 0 100 12 6 6 0 000-12M15 15l5 5'
  };
  function glyph(id, earned) {
    var stroke = earned ? 'var(--ink)' : 'var(--rule)';
    return '<svg class="badge-svg" viewBox="0 0 24 24" width="56" height="56" aria-hidden="true" fill="none" stroke="' + stroke + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"' + (earned ? '' : ' stroke-dasharray="2 2.5"') + '>' +
      '<path d="' + (ICON[id] || ICON['hello-world']) + '"/>' + (earned ? '<circle cx="20.5" cy="3.5" r="2" fill="var(--accent)" stroke="none"/>' : '') + '</svg>';
  }

  function chapterRows(S) {
    return M.chapters.map(function (c) {
      var st = A.stats(c), dots = '', i;
      for (i = 0; i < c.sections.length; i++) {
        var r = S.sec[c.n + '/' + c.sections[i]];
        dots += '<span class="glyph dot" data-state="' + (r && r.read ? 'read' : 'none') + '"></span>';
      }
      var solved = 0, qs = S.q[c.n] || {}, k;
      for (k in qs) if (qs[k] && qs[k].ok) solved++;
      var cpTxt = !c.cp ? 'none' : (S.cp[c.n] && S.cp[c.n].passed ? 'passed ' + solved + '/' + c.q : solved + '/' + c.q + ' right');
      var go = !c.written ? '<span class="muted">outline only</span>' : '<a href="' + c.url + '">' + (S.done[c.n] ? 'Revisit' : (st.got ? 'Continue' : 'Start')) + '</a>';
      return '<tr><th scope="row"><a class="rowname" href="' + c.url + '"><span class="n">' + c.n + '.</span> ' + esc(c.bar) + '</a></th>' +
        '<td><span class="dots" role="img" aria-label="' + st.secDone + ' of ' + c.sections.length + ' sections read">' + dots + '</span></td>' +
        '<td>' + st.labDone + ' of ' + c.labs.length + '</td><td>' + cpTxt + '</td>' +
        '<td class="num">' + A.chapterXP(c) + ' / ' + c.xp + '</td><td>' + go + '</td></tr>';
    }).join('');
  }

  function nextUp(S) {
    var best = null, bestFrac = -1;
    M.chapters.forEach(function (c) {
      if (!c.written || S.done[c.n]) return;
      var st = A.stats(c), f = st.got ? st.frac : -0.5;
      if (f > bestFrac || (best === null)) { if (best === null || f > bestFrac) { best = c; bestFrac = f; } }
    });
    if (!best) {
      var allWritten = M.chapters.every(function (c) { return c.written; });
      return allWritten ? 'You have finished every chapter. Print your certificate below.' : 'You have finished everything written so far. More chapters are on the way.';
    }
    var c = best, i;
    for (i = 0; i < c.sections.length; i++) {
      var r = S.sec[c.n + '/' + c.sections[i]];
      if (!(r && r.read)) return 'Read <a href="' + c.url + '#' + c.sections[i] + '">“' + esc(c.st[i]) + '”</a> in Chapter ' + c.n + ', about ' + (c.sm[i] || 1) + ' min.';
    }
    for (i = 0; i < c.labs.length; i++) {
      if (!S.lab[c.labs[i].id]) return 'Finish <a href="' + c.url + '#lab-' + c.labs[i].id.replace('.', '-') + '">Lab ' + esc(c.labs[i].id) + ': ' + esc(c.labs[i].name) + '</a>, about ' + M.minPerLab + ' min.';
    }
    return 'Take the <a href="' + c.url + '#checkpoint">Chapter ' + c.n + ' checkpoint</a>, about 2 min.';
  }

  function render() {
    var S = A.state(), xp = A.totalXP(), lv = A.levelOf(xp), max = M.max;
    var nextT = lv.i + 1 < M.levels.length ? M.levels[lv.i + 1][1] : null;
    var pct = max ? Math.round((xp / max) * 100) : 0;
    var earned = M.badges.filter(function (b) { return S.badge[b.id]; });
    var allDone = M.chapters.every(function (c) { return S.done[c.n]; });

    var h = '';
    h += '<section class="tc-head" aria-labelledby="tc-lv"><p class="eyebrow">Level ' + (lv.i + 1) + ' of ' + M.levels.length + '</p>' +
      '<p class="tc-level" id="tc-lv">' + esc(lv.name) + '</p>' +
      '<p class="tc-xp"><b>' + xp + '</b> XP of ' + max + ' available · ' + pct + '% of the site' +
      (nextT !== null ? ' · ' + (nextT - xp) + ' XP to ' + esc(M.levels[lv.i + 1][0]) : ' · top level') + '</p>' +
      '<div class="tc-bar" role="progressbar" aria-label="Progress to next level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(lv.p) + '"><i style="width:' + lv.p + '%"></i></div></section>';

    h += '<section><h2>Next up</h2><p class="tc-next">' + nextUp(S) + '</p></section>';

    h += '<section><h2>Chapters</h2><div class="tablewrap"><table class="tc-table"><thead><tr><th scope="col">Chapter</th><th scope="col">Sections</th><th scope="col">Labs</th><th scope="col">Checkpoint</th><th scope="col">XP</th><th scope="col"><span class="sr">Link</span></th></tr></thead><tbody>' + chapterRows(S) + '</tbody></table></div></section>';

    h += '<section><h2>Badges <span class="tc-count">' + earned.length + ' of ' + M.badges.length + '</span></h2><ul class="badges">' +
      M.badges.map(function (b) {
        var got = S.badge[b.id];
        if (!got && b.hidden) return '<li class="badge locked"><span class="badge-art">' + glyph('x', false).replace(ICON['hello-world'], 'M9 9a3 3 0 116 0c0 2-3 2-3 5M12 18v.5') + '</span><span class="badge-t"><b>???</b><span class="muted">Hidden. Keep exploring.</span></span></li>';
        return '<li class="badge ' + (got ? 'earned' : 'locked') + '"><span class="badge-art">' + glyph(b.id, !!got) + '</span><span class="badge-t"><b>' + esc(b.name) + '</b><span class="muted">' + esc(b.hint) + '</span>' + (got ? '<span class="badge-date">Earned ' + date(got) + '</span>' : '<span class="sr">Locked</span>') + '</span></li>';
      }).join('') + '</ul></section>';

    var log = S.log.slice(-20).reverse();
    h += '<section><h2>Activity</h2>' + (log.length ? '<ol class="tc-log">' + log.map(function (e) { return '<li><span class="muted">' + time(e.t) + '</span> ' + esc(e.m) + '</li>'; }).join('') + '</ol>' : '<p class="muted">Nothing yet. Go read something.</p>') + '</section>';

    h += '<section><h2>Your data</h2><p>Nothing leaves this device. Your progress, and anything you typed into the labs (including capstone drafts), is one small record in this browser’s local storage, and the export file contains all of it' + (A.canStore() ? '' : ' (this browser is blocking storage right now, so it only lasts until you close the tab)') + '.</p>' +
      '<p class="tc-actions"><button type="button" class="btn" id="tc-export">Export progress (JSON)</button> ' +
      '<label class="btn tc-file">Import progress<input type="file" accept="application/json,.json" id="tc-import" class="sr"></label> ' +
      '<button type="button" class="btn" id="tc-reset">Reset everything</button></p>' +
      '<div id="tc-confirm" hidden><p><b>This erases all progress, badges, and saved lab entries on this device.</b> It cannot be undone, unless you exported first.</p><p class="tc-actions"><button type="button" class="btn" id="tc-reset-yes">Yes, erase it</button> <button type="button" class="btn" id="tc-reset-no">Cancel</button></p></div>' +
      '<p class="tc-msg" id="tc-msg" role="status" aria-live="polite"></p></section>';

    if (allDone) {
      h += '<section class="tc-cert-sec"><h2>Certificate</h2><p>You finished every chapter. Type the name you want on it. It is used to draw the page and then forgotten: it is not saved anywhere.</p>' +
        '<p><label for="tc-name" class="gl-label">Name on certificate</label><input id="tc-name" class="gl-input" autocomplete="off" maxlength="60"></p>' +
        '<p class="tc-actions"><button type="button" class="btn" id="tc-cert-btn">Show printable certificate</button></p><div id="tc-cert"></div></section>';
    }

    var keepName = (document.getElementById('tc-name') || {}).value || '';
    root.innerHTML = h;
    bind(allDone, keepName);
  }

  function bind(allDone, keepName) {
    var msg = document.getElementById('tc-msg');
    document.getElementById('tc-export').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(A.state(), null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'awo-progress-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      msg.textContent = 'Exported. Keep the file somewhere you can find it.';
    });
    document.getElementById('tc-import').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        var ok = false;
        try { ok = A.replaceState(JSON.parse(String(r.result))); } catch (err) { ok = false; }
        if (ok) { render(); document.getElementById('tc-msg').textContent = 'Imported. Your progress was replaced with the file’s contents.'; }
        else msg.textContent = 'That file is not a progress export from this site, so nothing was changed.';
      };
      r.readAsText(f);
    });
    var conf = document.getElementById('tc-confirm'), rb = document.getElementById('tc-reset');
    rb.addEventListener('click', function () { conf.hidden = false; document.getElementById('tc-reset-no').focus(); });
    document.getElementById('tc-reset-no').addEventListener('click', function () { conf.hidden = true; rb.focus(); });
    document.getElementById('tc-reset-yes').addEventListener('click', function () { A.reset(); render(); document.getElementById('tc-msg').textContent = 'Everything was erased. You are back at the start.'; });

    if (allDone) {
      var nm = document.getElementById('tc-name'); nm.value = keepName;
      document.getElementById('tc-cert-btn').addEventListener('click', function () {
        var name = nm.value.trim();
        if (!name) { msg.textContent = 'Type a name first.'; nm.focus(); return; }
        var S = A.state(), d = date(Date.now());
        document.getElementById('tc-cert').innerHTML =
          '<div class="cert"><p class="eyebrow">Autocomplete With Opinions</p><p class="cert-big">' + esc(name) + '</p>' +
          '<p>completed all ' + M.chapters.length + ' chapters, with ' + A.totalXP() + ' XP, ' + Object.keys(S.badge).length + ' badges, and the level of ' + esc(A.levelOf(A.totalXP()).name) + '.</p>' +
          '<p class="muted">' + d + '. Issued by your own browser; no one else has a copy.</p></div>' +
          '<p class="tc-actions"><button type="button" class="btn" id="tc-print">Print certificate</button></p>';
        document.getElementById('tc-print').addEventListener('click', function () {
          document.body.classList.add('print-cert');
          window.print();
          document.body.classList.remove('print-cert');
        });
      });
    }
  }

  render();
  window.addEventListener('storage', function (e) { if (e.key === 'awo:v1') { render(); } });
})();
