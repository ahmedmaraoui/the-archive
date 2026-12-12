/* THE ARCHIVE: page behaviour.
   Renders content.js, runs navigation, the opening scene, exhibit examination,
   and loads the 3D facility (js/scene/) once the content is already readable. */
(function () {
  "use strict";

  var C = window.ARCHIVE_CONTENT;
  var R = window.ArchiveRender;
  var app = document.getElementById("app");
  var root = document.documentElement;
  if (!C || !R || !app) return;

  var reducedMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var declassified = {};   // level id -> true (kept across language switches)
  var observers = [];
  var scene = null;        // the 3D facility, once loaded
  var sound = null;        // the optional sound layer, once enabled
  var examining = null;    // id of the exhibit being examined

  /* ---------- language ---------- */
  function readLang() {
    var saved = null;
    try { saved = localStorage.getItem("archive.lang"); } catch (e) { /* storage blocked */ }
    if (saved === "en" || saved === "fr") return saved;
    return (navigator.language || "en").toLowerCase().indexOf("fr") === 0 ? "fr" : "en";
  }
  var lang = readLang();
  function u(key) { return R.t(C.ui[key], lang) || key; }

  /* ---------- lazy script loader (classic scripts) ---------- */
  var loaded = {};
  function loadScript(src) {
    if (!loaded[src]) {
      loaded[src] = new Promise(function (resolve, reject) {
        var s = document.createElement("script");
        s.src = src; s.async = true;
        s.onload = resolve;
        s.onerror = function () { delete loaded[src]; reject(new Error("Could not load " + src)); };
        document.head.appendChild(s);
      });
    }
    return loaded[src];
  }

  /* ---------- shared API for the extras (terminal, CTF, simulation) ---------- */
  window.Archive = {
    content: C,
    get lang() { return lang; },
    u: u,
    t: function (v) { return R.t(v, lang); },
    reducedMotion: function () { return reducedMQ.matches; },
    loadScript: loadScript,
    goTo: function (id) { closeExhibit(false); var el = document.getElementById(id); if (el) { el.scrollIntoView(); focusHeading(el); } },
    openExhibit: function (id) { openExhibit(id); },
    setLang: function (l) { switchLang(l); }
  };

  function focusHeading(section) {
    var h = section.querySelector("h1, h2");
    if (!h) return;
    h.setAttribute("tabindex", "-1");
    h.focus({ preventScroll: true });
  }

  /* ---------- render ---------- */
  function render(isSwitch) {
    var openKeys = [];
    if (isSwitch) {
      openKeys = Array.prototype.map.call(app.querySelectorAll("details[open][data-key]"), function (d) { return d.dataset.key; });
    }
    observers.forEach(function (o) { o.disconnect(); });
    observers = [];
    var reopen = examining;
    if (examining) closeExhibit(false, true);

    var hud = app.querySelector(".hud");
    var fresh = !isSwitch && lang === "en" && hud && hud.dataset.fp === R.fingerprint(C);
    if (!fresh) app.innerHTML = R.renderPage(C, lang);
    root.lang = lang;
    document.title = C.identity.givenName + " " + C.identity.surname + ", " + u("archive");

    openKeys.forEach(function (k) { var d = app.querySelector('details[data-key="' + k + '"]'); if (d) d.open = true; });

    initRail();
    initLevels();
    initEmail();
    initExhibits();
    initSound();
    initCtf();
    app.querySelectorAll("[data-open-terminal]").forEach(function (b) {
      b.addEventListener("click", function () { openTerminal(); });
    });
    if (scene) scene.setLanguage(lang);
    if (reopen) openExhibit(reopen, true);
  }

  /* ---------- HUD: levels menu and current location ---------- */
  var currentLevel = 0;
  var closeRailOutside = function () {};
  document.addEventListener("click", function (e) { closeRailOutside(e); });

  function initRail() {
    var rail = app.querySelector(".rail");
    var toggle = app.querySelector(".rail__toggle");
    var label = app.querySelector("[data-rail-toggle-label]");
    function setOpen(open, focusToggle) {
      rail.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      label.textContent = (open ? toggle.dataset.closeLabel : toggle.dataset.openLabel) + ", ";
      if (!open && focusToggle) toggle.focus();
    }
    toggle.addEventListener("click", function () { setOpen(!rail.classList.contains("is-open")); });
    rail.addEventListener("keydown", function (e) { if (e.key === "Escape" && rail.classList.contains("is-open")) setOpen(false, true); });
    rail.addEventListener("focusout", function (e) {
      if (rail.classList.contains("is-open") && e.relatedTarget && !rail.contains(e.relatedTarget)) setOpen(false);
    });
    closeRailOutside = function (e) { if (rail.classList.contains("is-open") && !rail.contains(e.target)) setOpen(false); };
    rail.querySelectorAll("[data-level-link]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        var target = document.getElementById(a.dataset.levelLink);
        setOpen(false);
        closeExhibit(false);
        if (target) { e.preventDefault(); target.scrollIntoView(); history.replaceState(null, "", "#" + target.id); focusHeading(target); }
      });
    });
    markLevel(currentLevel, true);
  }

  function markLevel(index, silent) {
    var changed = index !== currentLevel;
    currentLevel = index;
    var part = C.parts[Math.min(index, C.parts.length - 1)];
    app.querySelectorAll("[data-level-link]").forEach(function (a) {
      if (a.dataset.levelLink === part.id) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    });
    var where = app.querySelector("[data-where]");
    if (where) where.textContent = u("level") + " " + part.numeral + ", " + R.t(part.title, lang);
    var short = app.querySelector("[data-rail-short]");
    if (short) short.textContent = part.numeral;
    if (changed && !silent) {
      if (sound) sound.clunk();
      if (examining && part.id !== "operations") closeExhibit(false);
    }
  }

  /* ---------- levels: scroll position -> camera, declassification ---------- */
  var levelEls = [];
  function initLevels() {
    levelEls = Array.prototype.slice.call(app.querySelectorAll("[data-level]"));
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.id && !declassified[el.id]) {
          declassified[el.id] = true;
          el.classList.add("is-declassified");
          if (scene && el.dataset.level) scene.onLevelReveal(+el.dataset.level);
        }
      });
    }, { rootMargin: "0px 0px -35% 0px" });
    levelEls.forEach(function (el) {
      if (declassified[el.id]) el.classList.add("is-declassified");
      io.observe(el);
    });
    observers.push(io);
    onScroll();
  }

  // Continuous progress: 0 = chamber ... 6 = final overview.
  function progress() {
    if (!levelEls.length) return 0;
    var center = window.scrollY + window.innerHeight * (window.innerWidth < 768 ? 0.7 : 0.15);
    var tops = levelEls.map(function (el) { return el.getBoundingClientRect().top + window.scrollY; });
    for (var k = tops.length - 1; k >= 0; k--) {
      if (center >= tops[k]) {
        var next = k + 1 < tops.length ? tops[k + 1] : document.documentElement.scrollHeight;
        var frac = Math.min(Math.max((center - tops[k]) / Math.max(next - tops[k], 1), 0), 1);
        return k + frac;
      }
    }
    return 0;
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var p = progress();
      var level = Math.min(Math.floor(p + 0.0001), C.parts.length - 1);
      // Treat the level as "current" once its panel reaches the middle of the screen.
      markLevel(level);
      if (scene) scene.setProgress(p);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------- email ---------- */
  function initEmail() {
    var addr = C.contact.emailUser + "@" + C.contact.emailDomain;
    app.querySelectorAll("[data-email]").forEach(function (a) { a.href = "mailto:" + addr; });
    app.querySelectorAll("[data-email-text]").forEach(function (el) { el.textContent = addr; });
    var btn = app.querySelector("[data-copy-email]");
    var msg = app.querySelector("[data-copy-msg]");
    if (!btn) return;
    btn.addEventListener("click", function () {
      function ok() { msg.textContent = u("copied"); }
      function fail() { msg.textContent = u("copyFailed"); }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(addr).then(ok, fail); else fail();
    });
  }

  /* ---------- exhibits: examination view ---------- */
  var inspect, slot, lastExamineBtn;
  var ids = C.operations.map(function (o) { return o.id; });

  function initExhibits() {
    inspect = app.querySelector("#inspect");
    slot = inspect.querySelector("[data-inspect-slot]");
    app.querySelectorAll("[data-examine]").forEach(function (b) {
      b.addEventListener("click", function () { lastExamineBtn = b; openExhibit(b.dataset.examine); });
    });
    inspect.querySelector("[data-inspect-close]").addEventListener("click", function () { closeExhibit(true); });
    inspect.querySelectorAll("[data-inspect-step]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = ids.indexOf(examining);
        var n = ids[(i + (+b.dataset.inspectStep) + ids.length) % ids.length];
        openExhibit(n, true);
      });
    });
    inspect.querySelectorAll("[data-inspect-rotate]").forEach(function (b) {
      b.addEventListener("click", function () { if (scene) scene.rotateExhibit(+b.dataset.inspectRotate); });
    });
    inspect.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); closeExhibit(true); } });
  }

  function openExhibit(id, keepFocusTarget) {
    var op = C.operations.filter(function (o) { return o.id === id; })[0];
    if (!op) return;
    if (examining && examining !== id) returnFile();
    examining = id;
    var article = app.querySelector('[data-exhibit="' + id + '"]');
    var file = article && article.querySelector("[data-file]");
    if (file) slot.appendChild(file);
    var i = ids.indexOf(id);
    inspect.querySelector("[data-inspect-meta]").innerHTML = "<span>" + u("exhibit") + " 02." + (i + 1) + "</span><span>" + op.code + "</span>";
    inspect.querySelector("[data-inspect-title]").textContent = R.t(op.title, lang);
    inspect.querySelector("[data-inspect-cat]").textContent = R.t(op.category, lang);
    inspect.querySelector("[data-inspect-summary]").textContent = R.t(op.summary, lang).replace(/\s*\[[^\]]+\]/g, "");
    var wasHidden = inspect.hidden;
    inspect.hidden = false;
    if (wasHidden) {
      inspect.classList.remove("is-entering"); void inspect.offsetWidth; inspect.classList.add("is-entering");
    }
    document.body.classList.add("is-examining");
    inspect.querySelector(".inspect__body").scrollTop = 0;
    inspect.querySelector("[data-inspect-title]").focus({ preventScroll: true });
    var ops = document.getElementById("operations");
    if (ops && currentLevel !== 2) ops.scrollIntoView();
    if (scene) scene.examine(id);
    if (sound) sound.unlock();
    var sim = slot.querySelector("[data-sim]");
    if (sim) loadScript("js/extras/intercept.js").then(function () { window.ArchiveIntercept.init(sim); }).catch(function () {});
  }

  function returnFile() {
    var file = slot && slot.querySelector("[data-file]");
    if (!file) return;
    var article = app.querySelector('[data-exhibit="' + file.dataset.file + '"]');
    if (article) article.appendChild(file);
  }

  function closeExhibit(restoreFocus, quiet) {
    if (!examining) return;
    var id = examining;
    returnFile();
    examining = null;
    inspect.hidden = true;
    document.body.classList.remove("is-examining");
    if (scene && !quiet) scene.examine(null);
    if (restoreFocus) {
      var btn = app.querySelector('[data-examine="' + id + '"]');
      (btn || lastExamineBtn || document.body).focus();
    }
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && examining && !document.querySelector("dialog[open]")) closeExhibit(true);
  });

  /* ---------- sound (optional, off by default) ---------- */
  function initSound() {
    var btn = app.querySelector("[data-sound]");
    if (!btn) return;
    function paint(on) {
      btn.setAttribute("aria-pressed", String(on));
      btn.classList.toggle("is-on", on);
      btn.querySelector("[data-sound-label]").textContent = on ? btn.dataset.on : btn.dataset.off;
    }
    paintSound = paint;
    paint(!!(sound && sound.enabled));
    btn.addEventListener("click", function () { setSound(!(sound && sound.enabled)); });
  }
  var paintSound = function () {};
  // Must run inside a click: browsers only allow audio to start after a user action.
  function setSound(on) {
    return loadScript("js/extras/sound.js").then(function () {
      sound = window.ArchiveSound;
      if (on) sound.enable(); else sound.disable();
      paintSound(on);
    }).catch(function () {});
  }

  /* ---------- CTF panel and terminal (lazy) ---------- */
  function initCtf() {
    var ctf = app.querySelector("[data-ctf]");
    if (!ctf) return;
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) {
        io.disconnect();
        loadScript("js/extras/ctf.js").then(function () { window.ArchiveCTF.initPanel(ctf); }).catch(function () {});
      }
    }, { rootMargin: "400px 0px" });
    io.observe(ctf);
    observers.push(io);
  }
  function openTerminal() {
    var from = document.activeElement;
    Promise.all([loadScript("js/extras/ctf.js"), loadScript("js/extras/terminal.js")])
      .then(function () { window.ArchiveTerminal.open(from); })
      .catch(function () {});
  }

  /* ---------- language switch ---------- */
  function switchLang(l) {
    if ((l !== "en" && l !== "fr") || l === lang) return;
    lang = l;
    try { localStorage.setItem("archive.lang", lang); } catch (err) { /* ignore */ }
    var y = window.scrollY;
    render(true);
    window.scrollTo(0, y);
    var again = examining ? inspect.querySelector("[data-inspect-title]") : app.querySelector('[data-lang="' + lang + '"]');
    if (again && !document.querySelector("dialog[open]")) again.focus();
    document.dispatchEvent(new CustomEvent("archive:lang", { detail: lang }));
  }
  app.addEventListener("click", function (e) {
    var b = e.target.closest("[data-lang]");
    if (b) switchLang(b.dataset.lang);
  });

  /* ---------- opening scene (skippable, once per visit) ---------- */
  function runIntro() {
    var seen = false;
    try { seen = sessionStorage.getItem("archive.intro") === "1"; } catch (e) { /* ignore */ }
    if (seen || reducedMQ.matches || location.hash.length > 1) return;
    try { sessionStorage.setItem("archive.intro", "1"); } catch (e) { /* ignore */ }

    var el = document.createElement("div");
    el.className = "intro";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "intro-title");
    el.innerHTML =
      '<div class="intro__beam" aria-hidden="true"></div><div class="intro__scan" aria-hidden="true"></div>' +
      '<button type="button" class="btn btn--quiet intro__skip" data-intro-close>' + u("skipIntro") + "</button>" +
      '<div class="intro__content"><p class="intro__line">' + u("introLine") + "</p>" +
      '<h2 class="intro__title" id="intro-title">' + u("archive") + '<span class="seal" aria-hidden="true">' + u("stamp") + "</span></h2>" +
      '<p class="intro__subject">' + C.identity.givenName + " " + C.identity.surname + ", " + R.t(C.identity.role, lang) + "</p>" +
      '<div class="intro__actions"><button type="button" class="btn btn--seal" data-intro-close data-intro-enter>' + u("enter") + "</button>" +
      '<button type="button" class="btn" data-intro-close data-intro-sound><span class="sound-toggle__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' + u("enterWithSound") + "</button></div></div>";
    document.body.appendChild(el);
    document.body.classList.add("is-intro");
    app.setAttribute("inert", "");
    var enter = el.querySelector("[data-intro-enter]");
    enter.focus();

    var timers = [
      setTimeout(function () { el.classList.add("is-light"); }, 150),
      setTimeout(function () { el.classList.add("is-core"); if (scene) scene.introReveal(); }, 600),
      setTimeout(function () { el.classList.add("is-scan"); }, 1000),
      setTimeout(function () { el.classList.add("is-title"); }, 1300)
    ];
    function close() {
      timers.forEach(clearTimeout);
      el.classList.add("is-leaving");
      document.body.classList.remove("is-intro");
      app.removeAttribute("inert");
      if (scene) scene.introReveal(true);
      setTimeout(function () { el.remove(); }, 650);
      var h1 = document.getElementById("chamber-title");
      if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
    }
    el.querySelectorAll("[data-intro-close]").forEach(function (b) { b.addEventListener("click", close); });
    el.querySelector("[data-intro-sound]").addEventListener("click", function () { setSound(true); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
      if (e.key === "Tab") { // keep focus inside the two buttons
        var f = el.querySelectorAll("button");
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    window.__archiveIntro = true;
  }

  /* ---------- 3D facility (progressive) ---------- */
  function webglAvailable() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGL2RenderingContext && c.getContext("webgl2"));
    } catch (e) { return false; }
  }
  function loadScene() {
    if (!webglAvailable()) { root.classList.add("no-webgl"); return; }
    var url = new URL("js/scene/scene.js", document.baseURI).href;
    var timeout = new Promise(function (_, reject) { setTimeout(function () { reject(new Error("3D took too long to load")); }, 12000); });
    Promise.race([import(url), timeout]).then(function (mod) {
      return mod.createScene({
        canvas: document.getElementById("scene"),
        labels: document.querySelector("[data-labels]"),
        content: C,
        lang: lang,
        reducedMotion: reducedMQ,
        intro: !!window.__archiveIntro && !!document.querySelector(".intro"),
        onPick: function (id) { lastExamineBtn = null; openExhibit(id); }
      });
    }).then(function (s) {
      scene = s;
      document.querySelector(".stage").classList.add("is-ready");
      scene.setProgress(progress());
      if (examining) scene.examine(examining);
      levelEls.forEach(function (el) { if (declassified[el.id] && el.dataset.level) scene.onLevelReveal(+el.dataset.level, true); });
    }).catch(function (err) {
      root.classList.add("no-webgl");
      if (window.console) console.warn("3D scene unavailable:", err);
    });
  }

  render(false);
  runIntro();
  // Start the heavy 3D work after the content has painted.
  if (document.readyState === "complete") setTimeout(loadScene, 50);
  else window.addEventListener("load", function () { setTimeout(loadScene, 50); });
})();
