(function () {
  'use strict';
  var YEAR = 2026;
  var LANGS = ['hu', 'en', 'de'];
  var UI = {
    hu: { title: 'Advent 2026', sub: 'Egy gondolat minden napra', soon: 'Nemsokára…', greet: 'Boldog Adventet', strip: 'A nap gondolata', ex: 'Példa', ex2: 'Még egy példa: egy kis történet', rel: 'Kapcsolódó könyv:', tryit: 'Próbáld ki ma', deeper: 'Bővebben a témáról', prev: '‹ Előző', next: 'Következő ›', locale: 'hu-HU', add: 'Telepítsd az Advent appot', laterIos: 'Később is telepítheted: Safariban koppints a Megosztás ikonra (⬆️), majd válaszd a „Hozzáadás a főképernyőhöz” lehetőséget.', laterAnd: 'Később is telepítheted: Chrome-ban koppints a menüre (⋮), majd válaszd az „Alkalmazás telepítése” vagy a „Hozzáadás a kezdőképernyőhöz” lehetőséget.', note: 'Ez egy neked készült, egyedi app – ártalmatlan, és csak az adventi időszakban (dec. 1–24.) használható. 🎁 Egy kis ajándék tőlem neked. Jó szórakozást! 🎄✨⭐', skip: 'Folytatás a böngészőben', ios: 'Koppints a Megosztás ikonra, majd válaszd: „Hozzáadás a főképernyőhöz”.', other: 'Nyisd meg a böngésző menüjét, és válaszd: „Hozzáadás a kezdőképernyőhöz”.', closing: '…és ez az egész egy ajándék: 24 ötlet, hogy máshogy nézz a világra.' },
    en: { title: 'Advent 2026', sub: 'One idea for every day', soon: 'Coming soon…', greet: 'Happy Advent', strip: 'Idea of the day', ex: 'Example', ex2: 'Another example: a small story', rel: 'Related book:', tryit: 'Try it today', deeper: 'Learn more about the topic', prev: '‹ Previous', next: 'Next ›', locale: 'en-GB', add: 'Install the Advent app', laterIos: 'You can install it later too: in Safari tap the Share icon (⬆️), then choose “Add to Home Screen”.', laterAnd: 'You can install it later too: in Chrome tap the menu (⋮), then choose “Install app” or “Add to Home screen”.', note: 'This is a custom app made just for you – harmless, and only usable during Advent (Dec 1–24). 🎁 A small present from me to you. Enjoy! 🎄✨⭐', skip: 'Continue in browser', ios: 'Tap the Share icon, then choose “Add to Home Screen”.', other: 'Open your browser menu and choose “Add to Home screen”.', closing: '…24 ideas to see the world a little differently.' },
    de: { title: 'Advent 2026', sub: 'Jeden Tag eine Idee', soon: 'Bald…', greet: 'Frohen Advent', strip: 'Idee des Tages', ex: 'Beispiel', ex2: 'Noch ein Beispiel: eine kleine Geschichte', rel: 'Passendes Buch:', tryit: 'Probier es heute', deeper: 'Mehr zum Thema', prev: '‹ Zurück', next: 'Weiter ›', locale: 'de-CH', add: 'Advent-App installieren', laterIos: 'Du kannst sie auch später installieren: In Safari auf das Teilen-Symbol (⬆️) tippen und «Zum Home-Bildschirm» wählen.', laterAnd: 'Du kannst sie auch später installieren: In Chrome auf das Menü (⋮) tippen und «App installieren» oder «Zum Startbildschirm hinzufügen» wählen.', note: 'Das ist eine eigens für dich gemachte App – harmlos und nur während der Adventszeit (1.–24. Dez.) nutzbar. 🎁 Ein kleines Geschenk von mir an dich. Viel Freude! 🎄✨⭐', skip: 'Im Browser weiter', ios: 'Tippe auf das Teilen-Symbol und wähle «Zum Home-Bildschirm».', other: 'Öffne das Browsermenü und wähle «Zum Startbildschirm hinzufügen».', closing: '…24 Ideen, um die Welt ein bisschen anders zu sehen.' }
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


  // ---- Landing screen / install prompt ----
  var deferredPrompt = null;
  var hint = '';
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredPrompt = e; });
  window.addEventListener('appinstalled', function () { safeSet('advent-landing', 'done'); deferredPrompt = null; location.hash = '#/'; render(); });
  function isStandalone() {
    return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  }
  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function showLanding() {
    if (isStandalone()) return false;
    if (/[?&]landing\b/.test(location.search)) return true;
    return safeGet('advent-landing') !== 'done';
  }
  function landing() {
    var ui = UI[lang];
    root.innerHTML = '<div class="advent landing"><div class="top hf"><h1>' + ui.title + '</h1><div>' + esc(ui.sub) + '</div>' + langBar() + '</div>' +
      '<div class="main land"><button class="appicon" id="install" aria-label="' + esc(ui.add) + '"><img src="logo512.png" alt="" width="144" height="144"></button>' +
      '<button class="cta" id="install2">' + esc(ui.add) + '</button>' +
      '<p class="note">' + esc(ui.note) + '</p><p class="hint" id="hint">' + esc(hint) + '</p>' +
      '<button class="skip" id="skip">' + esc(ui.skip) + '</button>' +
      '<p class="later"' + (hint ? ' style="display:none"' : '') + '>' + esc(isIOS() ? ui.laterIos : ui.laterAnd) + '</p></div>' +
      '<div class="bottom hf"><h3>' + ui.greet + '</h3></div></div>';
    document.title = ui.title;
  }
  function doInstall() {
    var ui = UI[lang];
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function (r) { deferredPrompt = null; if (r && r.outcome === 'accepted') safeSet('advent-landing', 'done'); });
      return;
    }
    hint = isIOS() ? ui.ios : ui.other;
    var h = document.getElementById('hint'); if (h) h.textContent = hint;
    var later = document.querySelector('.later'); if (later) later.style.display = 'none';
    if (isIOS() && !document.getElementById('arrow')) {
      var a = document.createElement('div'); a.id = 'arrow'; a.className = 'arrow'; a.setAttribute('aria-hidden', 'true'); a.textContent = '\u25BC';
      document.body.appendChild(a);
    }
  }

  function langBar() {
    var names = { hu: 'Magyar', en: 'English', de: 'Deutsch' };
    return '<div class="langdd"><button class="cur" id="ddt" aria-haspopup="listbox" aria-expanded="false" aria-label="Language">' + lang.toUpperCase() + '</button><ul role="listbox">' +
      LANGS.map(function (l) {
        return '<li><button data-lang="' + l + '" role="option" aria-selected="' + (l === lang) + '">' + names[l] + '</button></li>';
      }).join('') + '</ul></div>';
  }

  // "Learn more" line: link the book title, plus an optional related book
  function refHtml(c, ui) {
    var out, l = c.l, i = l ? c.g.indexOf(l.s) : -1;
    if (l && i > -1) out = esc(c.g.slice(0, i)) + '<a href="' + esc(l.u) + '" target="_blank" rel="noopener noreferrer">' + esc(l.s) + '</a>' + esc(c.g.slice(i + l.s.length));
    else out = esc(c.g);
    if (c.b) out += '<span class="rel">' + esc(ui.rel) + ' <a href="' + esc(c.b.u) + '" target="_blank" rel="noopener noreferrer">' + esc(c.b.n) + '</a></span>';
    if (c.src) {
      var m = c.src, dsc = esc(m.d);
      if (m.ds && m.d.indexOf(m.ds) > -1) { var k = m.d.indexOf(m.ds); dsc = esc(m.d.slice(0, k)) + '<a href="' + esc(m.du) + '" target="_blank" rel="noopener noreferrer">' + esc(m.ds) + '</a>' + esc(m.d.slice(k + m.ds.length)); }
      out += '<span class="src"><a class="dl" href="' + esc(m.u) + '" target="_blank" rel="noopener noreferrer">' +
        '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3v11m0 0l-4.5-4.5M12 14l4.5-4.5M5 19h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<span>' + esc(m.t) + '</span></a><em>' + esc(m.k) + '</em><span class="srcd">' + dsc + '</span></span>';
    }
    return out;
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
      '<div class="label">' + ui.ex2 + '</div><p class="story">' + esc(c.e2) + '</p>' +
      '<div class="box"><div class="label">' + ui.tryit + '</div><p>' + esc(c.d) + '</p></div>' +
      '<p class="deeper"><span class="label" style="display:block;margin:0 0 4px">' + ui.deeper + '</span>' + refHtml(c, ui) + '</p></div>' +
      '<div class="nav"><span>' + (d > 1 ? '<a href="#/' + (d - 1) + '">' + ui.prev + '</a>' : '') + '</span><span>' +
      (d < n ? '<a href="#/' + (d + 1) + '">' + ui.next + '</a>' : '') + '</span></div>' +
      '<div class="bottom hf"><h3>' + (d === 24 ? esc(ui.closing) : ui.greet) + '</h3></div></div>';
    document.title = c.t + ' · ' + ui.title;
    window.scrollTo(0, 0);
  }

  function render() {
    var ar = document.getElementById('arrow'); if (ar) ar.remove();
    document.documentElement.lang = lang;
    var m = location.hash.match(/^#\/(\d+)/);
    if (m) card(parseInt(m[1], 10)); else if (showLanding()) landing(); else home();
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button');
    if (!b) return;
    if (b.dataset.lang) { lang = b.dataset.lang; safeSet('advent-lang', lang); render(); }
    else if (b.id === 'ddt') { var o = b.parentNode.classList.toggle('open'); b.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    else if (b.id === 'install' || b.id === 'install2') doInstall();
    else if (b.id === 'skip') { safeSet('advent-landing', 'done'); render(); }
    else if (b.id === 'pv') { preview = !preview; safeSet('advent-preview', preview ? '1' : '0'); render(); }
  });
  document.addEventListener('click', function (e) { var dd = document.querySelector('.langdd.open'); if (dd && !dd.contains(e.target)) dd.classList.remove('open'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var dd = document.querySelector('.langdd.open'); if (dd) dd.classList.remove('open'); } });
  window.addEventListener('hashchange', render);
  window.addEventListener('resize', function () { if (!location.hash.match(/^#\/\d/) && !showLanding()) home(); });

  if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register('sw.js'); } catch (e) {} }

  fetch('ideas.json').then(function (r) { return r.json(); }).then(function (j) { ideas = j; render(); })
    .catch(function () { root.textContent = 'Could not load ideas.json'; });
})();
