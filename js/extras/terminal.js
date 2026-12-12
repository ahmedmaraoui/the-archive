/* THE ARCHIVE: terminal (lazy-loaded).
   A numbered menu for visitors who don't know commands: type a number or
   click a line. Text commands (help, ask, submit) still work for those who do.
   Everything it says comes from content.js. */
(function () {
  "use strict";
  var A = window.Archive;
  var C = A.content;
  var dlg, out, live, input, inputLabel, backBtn, origin;
  var stack = [];      // menu history, for Back
  var mode = null;     // null | "submit" | "ask"

  function u(k) { return A.u(k); }
  function t(v) { return A.t(v); }
  function isPh(v) { v = t(v); return typeof v !== "string" || /^\[[^\]]*\]$/.test(v.trim()); }
  function strip(s) { return String(s).replace(/\s*\[[^\]]+\]/g, "").trim(); }

  function print(text, cls) {
    var div = document.createElement("div");
    div.textContent = text;
    if (cls) div.className = cls;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
    if (live && cls !== "t-cmd") live.textContent = text;
    return div;
  }
  function printLink(label, href) {
    var div = document.createElement("div");
    var a = document.createElement("a");
    a.href = href; a.textContent = label;
    if (/^https?:/.test(href)) a.rel = "me noopener";
    div.appendChild(a);
    out.appendChild(div);
  }

  /* ---------- menus ---------- */
  function email() { return C.contact.emailUser + "@" + C.contact.emailDomain; }

  function mainMenu() {
    return {
      title: u("terminalTitle"),
      items: [
        { label: u("tGo") + "…", run: function () { show(sectionsMenu()); } },
        { label: u("tProjects"), run: function () { show(projectsMenu()); } },
        { label: u("tLinks"), run: links },
        { label: u("tContact"), run: contact },
        { label: u("tEvidence"), run: function () { show(ctfMenu()); } }
      ]
    };
  }
  function sectionsMenu() {
    return {
      title: u("tGo"),
      items: C.parts.map(function (p) {
        return { label: p.numeral + "  " + t(p.title) + " (" + t(p.plain) + ")", run: function () { close(); A.goTo(p.id); } };
      })
    };
  }
  function projectsMenu() {
    return {
      title: u("tProjects"),
      items: C.operations.map(function (op) {
        return { label: t(op.title) + ", " + t(op.category), run: function () { show(projectMenu(op)); } };
      })
    };
  }
  function projectMenu(op) {
    print(t(op.title), "t-head");
    print(strip(t(op.summary)));
    if (!isPh(op.role)) print(u("fRole") + u("colon") + t(op.role).join(", "));
    if (!isPh(op.stack)) print(u("fStack") + u("colon") + t(op.stack).join(", "));
    var items = [{ label: u("tExamine"), run: function () { close(); A.openExhibit(op.id); } }];
    if (!isPh(op.link)) items.push({ label: u("viewDemo"), href: op.link });
    if (!isPh(op.repo)) items.push({ label: u("viewSource"), href: op.repo });
    return { title: t(op.title), items: items, silent: true };
  }
  function ctfMenu() {
    var s = window.ArchiveCTF ? window.ArchiveCTF.solved() : [];
    print(s.length + "/" + C.ctf.challenges.length + " " + u("ctfProgress"), "t-ok");
    C.ctf.challenges.forEach(function (ch) {
      print((s.indexOf(ch.id) !== -1 ? "[x] " : "[ ] ") + t(ch.title) + ": " + t(ch.clue));
    });
    return {
      title: u("tEvidence"), silent: true,
      items: [
        { label: u("tSubmit"), run: function () { setMode("submit"); } },
        { label: u("tAsk"), run: function () { setMode("ask"); } }
      ]
    };
  }

  function links() {
    var ct = C.contact, any = false;
    print(u("tLinks"), "t-head");
    if (!isPh(ct.github.url)) { printLink("GitHub " + ct.github.handle, ct.github.url); any = true; }
    if (!isPh(ct.linkedin.url)) { printLink("LinkedIn " + ct.linkedin.handle, ct.linkedin.url); any = true; }
    if (!isPh(ct.cv)) { printLink(u("downloadCv"), ct.cv); any = true; }
    C.operations.forEach(function (op) {
      if (!isPh(op.repo)) { printLink(t(op.title) + ": " + u("viewSource"), op.repo); any = true; }
      if (!isPh(op.link)) { printLink(t(op.title) + ": " + u("viewDemo"), op.link); any = true; }
    });
    print(u("tNoLinks"), "t-cmd");
    void any;
  }
  function contact() {
    print(u("tContact"), "t-head");
    printLink(email(), "mailto:" + email());
    if (!isPh(C.contact.github.url)) printLink("GitHub " + C.contact.github.handle, C.contact.github.url);
    if (!isPh(C.contact.linkedin.url)) printLink("LinkedIn " + C.contact.linkedin.handle, C.contact.linkedin.url);
  }

  var current = null;
  function show(menu, isBack) {
    if (!isBack && current) stack.push(current);
    current = menu;
    mode = null;
    paintInput();
    if (!menu.silent || isBack) print(menu.title, "t-head");
    out.querySelectorAll(".t-menu:not(.is-old)").forEach(function (old) {
      old.classList.add("is-old");
      old.querySelectorAll(".t-item").forEach(function (b) { b.setAttribute("tabindex", "-1"); b.setAttribute("aria-disabled", "true"); });
    });
    var list = document.createElement("div");
    list.className = "t-menu";
    menu.items.forEach(function (item, i) {
      var el = document.createElement(item.href ? "a" : "button");
      el.className = "t-item";
      if (item.href) { el.href = item.href; if (/^https?:/.test(item.href)) el.rel = "noopener"; }
      else el.type = "button";
      el.innerHTML = "<span>" + (i + 1) + "</span><span></span>";
      el.lastChild.textContent = item.label;
      el.addEventListener("click", function () { if (current === menu) choose(i, true); });
      list.appendChild(el);
    });
    out.appendChild(list);
    out.scrollTop = out.scrollHeight;
    backBtn.hidden = stack.length === 0 && !mode;
  }
  function choose(i, viaClick) {
    var item = current && current.items[i];
    if (!item) return;
    if (viaClick) print("> " + (i + 1), "t-cmd");
    if (item.href) { if (!viaClick) location.href = item.href; return; }
    item.run();
  }
  function back() {
    if (mode) { mode = null; paintInput(); show(current, true); return; }
    var prev = stack.pop();
    if (prev) show(prev, true);
    backBtn.hidden = stack.length === 0;
    input.focus();
  }
  function setMode(m) {
    mode = m;
    paintInput();
    print(m === "submit" ? u("tTypeFlag") : u("tTypeQuestion"), "t-ok");
    backBtn.hidden = false;
    input.focus();
  }
  function paintInput() {
    inputLabel.textContent = mode === "submit" ? "flag>" : mode === "ask" ? "ask>" : ">";
    input.setAttribute("aria-label", mode === "submit" ? u("ctfLabel") : mode === "ask" ? u("tAsk") : u("terminalInput"));
  }

  /* ---------- typed input ---------- */
  function submitFlag(flag) {
    window.ArchiveCTF.check(flag).then(function (r) {
      print(window.ArchiveCTF.message(r.status, r.id), r.status === "ok" ? "t-ok" : r.status === "already" ? "" : "t-err");
    });
  }
  function run(raw) {
    var line = raw.trim();
    print((mode ? mode + "> " : "> ") + line, "t-cmd");
    if (!line) return;
    if (mode === "submit") { submitFlag(line); return; }
    if (mode === "ask") { print(window.ArchiveCTF.archivist(line)); return; }
    var n = parseInt(line, 10);
    if (String(n) === line) { if (current && current.items[n - 1]) choose(n - 1); else print(u("tUnknown"), "t-err"); return; }
    var parts = line.split(/\s+/), cmd = parts[0].toLowerCase(), arg = line.slice(parts[0].length).trim();
    if (cmd === "help" || cmd === "menu") { stack = []; current = null; show(mainMenu()); return; }
    if (cmd === "ask") { print(window.ArchiveCTF.archivist(arg)); return; }
    if (cmd === "submit") { submitFlag(arg); return; }
    if (cmd === "back") { back(); return; }
    if (cmd === "clear") { out.textContent = ""; show(current || mainMenu(), true); return; }
    if (cmd === "exit" || cmd === "close") { close(); return; }
    if (cmd === "lang" && (arg === "en" || arg === "fr")) { A.setLang(arg); return; }
    print(u("tUnknown"), "t-err");
  }

  /* ---------- dialog ---------- */
  function build() {
    dlg = document.createElement("dialog");
    dlg.className = "terminal";
    dlg.setAttribute("aria-labelledby", "terminal-title");
    dlg.innerHTML =
      '<div class="terminal__bar"><span class="terminal__title" id="terminal-title"></span>' +
      '<span class="terminal__bar-actions"><button type="button" class="terminal__btn" data-t-back hidden></button>' +
      '<button type="button" class="terminal__btn" data-t-close></button></span></div>' +
      '<div class="terminal__out"></div><p class="visually-hidden" role="status" data-t-live></p>' +
      '<form class="terminal__form"><label for="terminal-input">&gt;</label>' +
      '<input id="terminal-input" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" enterkeyhint="send"></form>';
    document.body.appendChild(dlg);
    out = dlg.querySelector(".terminal__out");
    live = dlg.querySelector("[data-t-live]");
    input = dlg.querySelector("input");
    inputLabel = dlg.querySelector("label");
    backBtn = dlg.querySelector("[data-t-back]");
    backBtn.addEventListener("click", back);
    dlg.querySelector("[data-t-close]").addEventListener("click", close);
    dlg.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); var v = input.value; input.value = ""; run(v); });
    dlg.addEventListener("close", restoreFocus);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); }); // click on backdrop
    document.addEventListener("archive:lang", function () { if (dlg.open) { paintChrome(); stack = []; current = null; show(mainMenu()); } });
  }
  function paintChrome() {
    dlg.querySelector("#terminal-title").textContent = u("terminalTitle");
    backBtn.textContent = u("terminalBack");
    dlg.querySelector("[data-t-close]").textContent = u("terminalClose");
    paintInput();
  }
  function restoreFocus() {
    var target = origin && document.contains(origin) ? origin : document.querySelector("[data-open-terminal]");
    if (target) target.focus();
  }
  function close() { if (dlg && dlg.open) dlg.close(); }

  function open(from) {
    if (!dlg) build();
    origin = from;
    paintChrome();
    if (!dlg.open) {
      out.textContent = "";
      stack = []; current = null; mode = null;
      print(u("terminalWelcome"), "t-cmd");
      show(mainMenu());
      dlg.showModal();
    }
    input.focus();
  }

  window.ArchiveTerminal = { open: open, close: close };
})();
