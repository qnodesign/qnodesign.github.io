(function () {
  'use strict';
  var YEAR = 2026;
  var LANGS = ['hu', 'en', 'de'];
  var UI = {
    hu: { title: 'Advent 2026', sub: 'Egy ötlet minden napra', soon: 'Nemsokára…', greet: 'Boldog Adventet', strip: 'A nap ötlete', ex: 'Példa', tryit: 'Próbáld ki ma', deeper: 'Mélyebben', prev: '‹ Előző', next: 'Következő ›', locale: 'hu-HU', closing: '…és ez az egész egy ajándék: 24 ötlet, hogy máshogy nézz a világra.' },
    en: { title: 'Advent 2026', sub: 'One idea for every day', soon: 'Coming soon…', greet: 'Happy Advent', strip: 'Idea of the day', ex: 'Example', tryit: 'Try it today', deeper: 'Go deeper', prev: '‹ Previous', next: 'Next ›', locale: 'en-GB', closing: '…24 ideas to see the world a little differently.' },
    de: { title: 'Advent 2026', sub: 'Jeden Tag eine Idee', soon: 'Bald…', greet: 'Frohen Advent', strip: 'Idee des Tages', ex: 'Beispiel', tryit: 'Probier es heute', deeper: 'Tiefer einsteigen', prev: '‹ Zurück', next: 'Weiter ›', locale: 'de-CH', closing: '…24 Ideen, um die Welt ein bisschen anders zu sehen.' }
  };

  var root = document.getElementById('root');
  var ideas = [];
  var lang = pickLang();
  var preview = /[?&]preview\b/.test(location.search) || safeGet('advent-preview') === '1';

  function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function pickLang() {
    var s = safeGet('advent-lang');
    if (LANGS.indexOf(s) > -1) return s;
    var n = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return LANGS.indexOf(n) > -1 ? n : 'en';
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  // How many windows may be open right now (0..24)
  function openCount() {
    if (preview) return 24;
    var d = new Date();
    if (d.getFullYear() > YEAR) return 24;
    if (d.getFullYear() < YEAR || d.getMonth() < 11) return 0;
    return Math.min(d.getDate(), 24);
  }

  function langBar() {
    return '<div class="langs">' + LANGS.map(function (l) {
      return '<button data-lang="' + l + '" aria-pressed="' + (l === lang) + '">' + l.toUpperCase() + '</button>';
    }).join('') + '</div>';
  }

  function home() {
    var ui = UI[lang], n = openCount(), today = (new Date().getMonth() === 11 && new Date().getFullYear() === YEAR) ? new Date().getDate() : -1;
    var w = Math.min(window.innerWidth, 600), h = Math.round(w * 0.2);
    // Always show all 24 tiles; days not yet reached are locked (n === 0 before 1 Dec)
    var order = [0,1,2,3, 2,3,0,1, 1,2,3,0, 3,0,1,2, 2,3,0,1, 0,1,2,3];
    var body = '<ol class="days" style="--h:' + h + 'px">' + ideas.map(function (_, i) {
      var d = i + 1, bg = 'background-image:url(pics/' + order[i] + '.jpg)';
      return '<li class="day">' + (d <= n
        ? '<a href="#/' + d + '" style="' + bg + '"' + (d === today ? ' class="today"' : '') + '><b>' + d + '</b></a>'
        : '<span class="locked" style="' + bg + '" aria-disabled="true"><b>' + d + '</b></span>') + '</li>';
    }).join('') + '</ol>';
    root.innerHTML = '<div class="advent"><div class="top hf"><h1>' + ui.title + '</h1><div>' + esc(ui.sub) + '</div>' + langBar() +
      '<button class="hidden-link" id="pv" aria-label=""></button></div><div class="main">' + body +
      '</div><div class="bottom hf"><h3>' + ui.greet + '</h3></div></div>';
    document.title = ui.title;
  }

  function card(d) {
    var ui = UI[lang], n = openCount();
    if (!(d >= 1 && d <= 24) || d > n) { location.hash = '#/'; return; }
    var c = ideas[d - 1][lang];
    var date = new Date(YEAR, 11, d).toLocaleDateString(ui.locale, { year: 'numeric', month: 'long', day: 'numeric' });
    root.innerHTML = '<div class="advent"><a class="back" href="#/" aria-label="back"></a>' +
      '<p class="strip">' + ui.strip + ' ' + d + '/24</p>' +
      '<div class="top hf"><p class="datum">' + esc(date) + '</p><h2>' + esc(c.t) + '</h2>' + langBar() + '</div>' +
      '<div class="content"><p class="hook">' + esc(c.h) + '</p><p>' + esc(c.i) + '</p>' +
      '<div class="label">' + ui.ex + '</div><p>' + esc(c.e) + '</p>' +
      '<div class="box"><div class="label">' + ui.tryit + '</div><p>' + esc(c.d) + '</p></div>' +
      '<p class="deeper"><span class="label" style="display:block;margin:0 0 4px">' + ui.deeper + '</span>' + esc(c.g) + '</p></div>' +
      '<div class="nav"><span>' + (d > 1 ? '<a href="#/' + (d - 1) + '">' + ui.prev + '</a>' : '') + '</span><span>' +
      (d < n ? '<a href="#/' + (d + 1) + '">' + ui.next + '</a>' : '') + '</span></div>' +
      '<div class="bottom hf"><h3>' + (d === 24 ? esc(ui.closing) : ui.greet) + '</h3></div></div>';
    document.title = c.t + ' · ' + ui.title;
    window.scrollTo(0, 0);
  }

  function render() {
    document.documentElement.lang = lang;
    var m = location.hash.match(/^#\/(\d+)/);
    if (m) card(parseInt(m[1], 10)); else home();
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button');
    if (!b) return;
    if (b.dataset.lang) { lang = b.dataset.lang; safeSet('advent-lang', lang); render(); }
    else if (b.id === 'pv') { preview = !preview; safeSet('advent-preview', preview ? '1' : '0'); render(); }
  });
  window.addEventListener('hashchange', render);
  window.addEventListener('resize', function () { if (!location.hash.match(/^#\/\d/)) home(); });

  fetch('ideas.json').then(function (r) { return r.json(); }).then(function (j) { ideas = j; render(); })
    .catch(function () { root.textContent = 'Could not load ideas.json'; });
})();
