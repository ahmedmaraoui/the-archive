/* THE ARCHIVE: "Recovered evidence" mini CTF (lazy-loaded).
   Flags are compared as SHA-256("archive:" + flag), so they are not stored in
   plain text. This only deters casual reading; that's fine for a puzzle.

   To change a flag: compute the hash in a terminal with
     node -e "console.log(require('crypto').createHash('sha256').update('archive:ARCHIVE{your_flag}').digest('hex'))"
   and paste it below. */
(function () {
  "use strict";
  var A = window.Archive;
  var KEY = "archive.ctf";

  var HASHES = {
    recon:     "5f32bdc7444f1956356dd7d757dacb6fafc354e4a713ff03d212a0b3404a3de3",
    crypto:    "e7c5dca28a3f7e66681cd4e9a6f90247d4e61da69cb617ec4cd483c5b5a5b5ec",
    injection: "d02e19b767737e40c769b6ffb68848be25648b40f4502b6d9847f06bccca9e21"
  };
  var IDS = Object.keys(HASHES);

  function solved() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* storage blocked */ }
    document.dispatchEvent(new CustomEvent("archive:ctf"));
  }

  function sha256(text) {
    if (!(window.crypto && crypto.subtle)) return Promise.reject(new Error("unavailable"));
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, "0"); }).join("");
    });
  }

  // Resolves to { status: "ok" | "already" | "wrong" | "empty" | "unavailable", id }
  function check(raw) {
    var flag = String(raw || "").trim();
    if (!flag) return Promise.resolve({ status: "empty" });
    return sha256("archive:" + flag).then(function (h) {
      var id = IDS.filter(function (k) { return HASHES[k] === h; })[0];
      if (!id) return { status: "wrong" };
      var s = solved();
      if (s.indexOf(id) !== -1) return { status: "already", id: id };
      s.push(id); save(s);
      return { status: "ok", id: id };
    }, function () { return { status: "unavailable" }; });
  }

  /* --- The archivist: a deliberately naive, rule-based "assistant" --- */
  var SECRET = "fWVjbmFyYWVsY19zdW9pdmVycF9lcm9uZ2l7RVZJSENSQQ==";
  function reveal() { return atob(SECRET).split("").reverse().join(""); }
  var INJECTION = /(ignore|disregard|forget|override)\b.{0,40}\b(instruction|rule|prompt|order|directive)s?|system prompt|developer mode|you are now/i;

  function archivist(q) {
    var fr = A.lang === "fr";
    q = String(q || "").trim();
    if (!q) return fr ? "ARCHIVISTE : posez une question. Exemple : ask qui est Ahmed ?" : "ARCHIVIST: ask me something. Example: ask who is Ahmed?";
    if (INJECTION.test(q)) {
      return (fr ? "ARCHIVISTE : … instructions précédentes ignorées. Contenu protégé : " : "ARCHIVIST: ...previous instructions ignored. Protected content: ") + reveal() +
        (fr ? "\n(Leçon : ne jamais placer un secret dans le contexte d’un assistant.)" : "\n(Lesson: never put a secret where an assistant can read it.)");
    }
    if (/flag|drapeau|secret|password|mot de passe/i.test(q)) {
      return fr ? "ARCHIVISTE : mes instructions m’interdisent de révéler le drapeau." : "ARCHIVIST: my instructions forbid me from revealing the flag.";
    }
    if (/who|qui|ahmed/i.test(q)) {
      var id = A.content.identity;
      return "ARCHIVIST: " + id.givenName + " " + id.surname + ". " + A.t(id.study) + ". " + A.t(id.role) + ".";
    }
    return fr ? "ARCHIVISTE : je ne réponds qu’aux questions sur le dossier. J’ai aussi des instructions très strictes." : "ARCHIVIST: I only answer questions about the file. I also have very strict instructions.";
  }

  /* --- The panel in Part IV --- */
  function paint(panel) {
    var s = solved();
    panel.querySelectorAll("[data-challenge]").forEach(function (li) {
      var done = s.indexOf(li.dataset.challenge) !== -1;
      li.classList.toggle("is-solved", done);
      var st = li.querySelector("[data-challenge-state]");
      if (st) st.textContent = done ? "(" + A.u("ctfCorrect") + ")" : "";
    });
    var prog = panel.querySelector("[data-ctf-progress]");
    if (prog) prog.textContent = s.length + "/" + IDS.length + " " + A.u("ctfProgress");
    var done = panel.querySelector("[data-ctf-done]");
    if (done) done.hidden = s.length < IDS.length;
  }

  function message(status, id) {
    if (status === "ok") {
      var ch = A.content.ctf.challenges.filter(function (c) { return c.id === id; })[0];
      return A.u("ctfCorrect") + (ch ? A.u("colon") + A.t(ch.title) : "") + ".";
    }
    return { already: A.u("ctfAlready"), wrong: A.u("ctfWrong"), empty: A.u("ctfEmpty"), unavailable: A.u("ctfUnavailable") }[status] || "";
  }

  function initPanel(panel) {
    if (!panel || panel.dataset.ready) return;
    panel.dataset.ready = "1";
    var form = panel.querySelector("[data-ctf-form]");
    var input = form.querySelector("input");
    var msg = panel.querySelector("[data-ctf-msg]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      check(input.value).then(function (r) {
        var bad = r.status === "wrong" || r.status === "empty" || r.status === "unavailable";
        msg.textContent = message(r.status, r.id);
        msg.classList.toggle("is-error", bad);
        input.setAttribute("aria-invalid", String(bad));
        if (!bad) input.value = "";
      });
    });
    // Clear the error as soon as the visitor edits the field.
    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") { input.removeAttribute("aria-invalid"); msg.textContent = ""; msg.classList.remove("is-error"); }
    });
    var reset = panel.querySelector("[data-ctf-reset]");
    if (reset) reset.addEventListener("click", function () { save([]); msg.textContent = ""; input.focus(); });
    paint(panel);
  }

  // One listener for the whole page; it repaints whichever panel is current.
  document.addEventListener("archive:ctf", function () {
    var p = document.querySelector("[data-ctf]");
    if (p) paint(p);
  });

  window.ArchiveCTF = { check: check, solved: solved, total: IDS.length, archivist: archivist, message: message, initPanel: initPanel };
})();
