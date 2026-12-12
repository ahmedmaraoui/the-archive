/* THE ARCHIVE: renderer.
   Pure functions: content object + language -> HTML string.
   Used in the browser (js/main.js) and by scripts/prerender.js.
   To change text, edit content.js, not this file. */
(function (root) {
  "use strict";

  /* ---------- helpers ---------- */
  var LANG = "en";
  var UI;

  function isLocalized(v) {
    return v && typeof v === "object" && !Array.isArray(v) && ("en" in v || "fr" in v);
  }
  function t(v) {
    if (v == null) return "";
    if (isLocalized(v)) return v[LANG] != null ? v[LANG] : v.en;
    return v;
  }
  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  // A value is a placeholder when it is entirely "[SOMETHING]".
  function isPh(v) {
    v = t(v);
    if (Array.isArray(v)) return v.length === 0 || v.every(isPh);
    return typeof v !== "string" || v.trim() === "" || /^\[[^\]]*\]$/.test(v.trim());
  }
  // Only allow web, mail and relative links (blocks javascript: URLs).
  function safeUrl(url) {
    url = String(url || "").trim();
    return /^\s*javascript:/i.test(url) ? "#" : url;
  }
  function u(key) { return t(UI[key]) || key; }
  // Lower-case the first letter only, keeping acronyms such as "IA" or "AI".
  function lc(s) { s = String(s); return /^.[A-Z]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1); }

  // Text with any [PLACEHOLDER] replaced by a marked "Not yet released" span.
  function txt(v) {
    return esc(t(v)).replace(/\[([^\]]+)\]/g, function (_, name) {
      return '<span class="ph" data-placeholder="' + name + '">' + esc(u("notReleased")) + "</span>";
    });
  }
  function list(arr, cls) {
    arr = t(arr) || [];
    return '<ul class="' + (cls || "tags") + '">' + arr.map(function (i) { return "<li>" + txt(i) + "</li>"; }).join("") + "</ul>";
  }
  function meta(items) {
    return '<p class="meta">' + items.map(function (i) { return "<span>" + i + "</span>"; }).join("") + "</p>";
  }

  // Level heading: a declassification seal that resolves into the title.
  function levelHead(part, headingTag, extra) {
    var h = headingTag || "h2";
    return '<header class="level__head">' +
      meta([esc(u("level")) + " " + esc(part.numeral), esc(t(part.plain))]) +
      "<" + h + ' class="level__title" id="' + esc(part.id) + '-title">' +
      '<span class="level__title-text">' + esc(t(part.title)) + "</span>" +
      '<span class="seal" aria-hidden="true">' + esc(u("stamp")) + "</span>" +
      "</" + h + ">" + (extra || "") + "</header>";
  }

  /* ---------- HUD (persistent navigation) ---------- */
  function renderHud(c) {
    var items = c.parts.map(function (p) {
      return '<li><a href="#' + esc(p.id) + '" data-level-link="' + esc(p.id) + '">' +
        '<span class="rail__num">' + esc(p.numeral) + "</span>" +
        '<span class="rail__name">' + esc(t(p.plain)) + "</span></a></li>";
    }).join("");
    var first = c.parts[0];
    return '<a class="skip" href="#main">' + esc(u("skip")) + "</a>" +
      '<header class="hud" data-fp="' + fingerprint(c) + '">' +
      '<a class="hud__brand" href="#chamber"><span class="hud__mark" aria-hidden="true"></span>' + esc(u("archive")) + "</a>" +
      '<nav class="rail" aria-label="' + esc(u("level")) + '">' +
      '<button class="rail__toggle" type="button" aria-expanded="false" aria-controls="rail-list" data-open-label="' + esc(u("menu")) + '" data-close-label="' + esc(u("menuClose")) + '">' +
      '<span class="visually-hidden" data-rail-toggle-label>' + esc(u("menu")) + ", </span>" +
      '<span class="rail__short" data-rail-short>' + esc(first.numeral) + "</span>" +
      '<span class="rail__chev" aria-hidden="true"></span></button>' +
      '<div class="rail__panel" id="rail-list">' +
      '<ol class="rail__list">' + items + "</ol>" +
      "</div></nav>" +
      '<p class="hud__where"><span class="visually-hidden">' + esc(u("location")) + esc(u("colon")) + "</span><span data-where>" +
      esc(u("level")) + " " + esc(first.numeral) + ", " + esc(t(first.title)) + "</span></p>" +
      '<a class="hud__mail" href="#contact" data-email title="' + esc(u("emailMe")) + '"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path d="M3 5h18v14H3z M3 5l9 8 9-8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span class="hud__mail-text">' + esc(u("emailMe")) + "</span></a>" +
      '<div class="lang" role="group" aria-label="' + esc(u("language")) + '">' +
      '<button type="button" class="lang__btn" data-lang="en" lang="en" aria-pressed="' + (LANG === "en") + '">EN</button>' +
      '<button type="button" class="lang__btn" data-lang="fr" lang="fr" aria-pressed="' + (LANG === "fr") + '">FR</button>' +
      "</div></header>";
  }

  /* ---------- Level 00: containment chamber (hero) ---------- */
  function renderChamber(c, part) {
    var id = c.identity;
    return '<section class="level level--chamber" id="' + part.id + '" data-level="0" aria-labelledby="chamber-title">' +
      '<div class="chamber">' +
      meta([esc(u("caseNo")) + " " + esc(c.meta.formId), esc(c.meta.coords), esc(u("releasedOn")) + " " + esc(c.meta.released)]) +
      '<p class="chamber__brand" aria-hidden="true">' + esc(u("archive")) + "</p>" +
      '<h1 class="chamber__subject" id="chamber-title"><span class="chamber__label">' + esc(u("subjectFile")) + "</span> " +
      esc(id.givenName) + " " + esc(id.surname) + "</h1>" +
      '<p class="chamber__role">' + txt(id.role) + ". " + txt(id.study) + ", " + esc(id.period) + ".</p>" +
      (c.summary[0] && !isPh(c.summary[0].value) ? '<p class="chamber__focus">' + txt(c.summary[0].value) + "</p>" : "") +
      '<p class="chamber__tagline">' + esc(t(c.meta.tagline)) + "</p>" +
      '<div class="actions"><a class="btn btn--seal" href="#identity">' + esc(u("descend")) + "</a>" +
      '<a class="btn" href="#contact" data-email>' + esc(u("emailMe")) + "</a></div>" +
      "</div></section>";
  }

  /* ---------- Level 01: identity records ---------- */
  function renderIdentity(c, part) {
    var id = c.identity, ct = c.contact;
    var actions = [];
    if (!isPh(ct.cv)) actions.push('<a class="btn btn--seal" href="' + esc(safeUrl(ct.cv)) + '" download>' + esc(u("downloadCv")) + "</a>");
    actions.push('<a class="btn ' + (actions.length ? "" : "btn--seal") + '" href="#contact" data-email>' + esc(u("emailMe")) + "</a>");
    actions.push('<a class="btn" href="#operations">' + esc(u("viewOperations")) + "</a>");
    if (!isPh(ct.github.url)) actions.push('<a class="btn" href="' + esc(safeUrl(ct.github.url)) + '" rel="me">' + esc(u("viewGithub")) + "</a>");

    var rows = [
      [u("lStudy"), txt(id.study) + ' <span class="nowrap">' + esc(id.period) + "</span>"],
      [u("lRole"), txt(id.role)],
      id.education && !isPh(id.education) ? [u("lEducation"), txt(id.education)] : null,
      [u("lAffiliation"), txt(id.affiliation)]
    ].filter(Boolean);
    if (!isPh(id.seeking)) rows.push([u("lSeeking"), txt(id.seeking)]);
    var record = rows.map(function (r) { return '<div class="kv"><dt>' + esc(r[0]) + "</dt><dd>" + r[1] + "</dd></div>"; }).join("");
    var summary = c.summary.map(function (row) {
      return '<div class="kv"><dt>' + esc(t(row.label)) + "</dt><dd>" + txt(row.value) + "</dd></div>";
    }).join("");

    return '<section class="level level--identity" id="' + part.id + '" data-level="1" aria-labelledby="identity-title">' +
      '<div class="panel panel--left">' +
      levelHead(part) +
      '<div class="record">' +
      '<figure class="record__photo"><img src="' + esc(id.photo) + '" alt="' + esc(t(id.photoAlt)) + '" width="320" height="320" loading="lazy" decoding="async"></figure>' +
      '<div class="record__main">' +
      '<p class="record__label">' + esc(u("lName")) + "</p>" +
      '<p class="record__name">' + esc(id.givenName) + " " + esc(id.surname) + "</p>" +
      '<p class="record__statement">' + txt(id.statement) + "</p>" +
      "</div></div>" +
      '<dl class="kvs">' + record + "</dl>" +
      '<div class="actions">' + actions.join("") + "</div>" +
      '<h3 class="panel__sub">' + esc(u("lSummary")) + "</h3>" +
      '<dl class="kvs kvs--summary">' + summary + "</dl>" +
      "</div></section>";
  }

  /* ---------- Level 02: containment gallery ---------- */
  function renderSimulation(c) {
    var n = c.simulation.nodes;
    function node(key, x, y, w, h) {
      var d = n[key];
      return '<g class="node node--' + key + '" data-node="' + key + '" aria-label="' + esc(t(d.label) + ", " + t(d.sub)) + '">' +
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>' +
        '<text class="node__label" x="' + (x + 12) + '" y="' + (y + 24) + '">' + esc(t(d.label)) + "</text>" +
        '<text class="node__sub" x="' + (x + 12) + '" y="' + (y + 44) + '">' + esc(t(d.sub)) + "</text></g>";
    }
    var svg = '<svg class="sim__svg" viewBox="0 0 720 300" role="group" aria-labelledby="sim-title" focusable="false">' +
      '<g class="bus" aria-hidden="true">' +
      '<line x1="30" y1="170" x2="405" y2="170"/><line x1="565" y1="170" x2="700" y2="170"/>' +
      '<line class="stub" x1="130" y1="116" x2="130" y2="170"/><line class="stub" x1="315" y1="224" x2="315" y2="170"/>' +
      '<line class="stub" x1="630" y1="116" x2="630" y2="170"/><line class="stub" x1="630" y1="224" x2="630" y2="170"/>' +
      '<text class="bus__label" x="36" y="160">CAN FD</text><text class="bus__label" x="640" y="160">CAN FD</text></g>' +
      node("sender", 60, 60, 140, 56) + node("injector", 240, 224, 150, 56) + node("gateway", 405, 134, 160, 72) +
      node("receiver", 560, 60, 140, 56) + node("pi", 560, 224, 140, 56) +
      '<circle class="packet" r="8" cx="130" cy="116" aria-hidden="true"/>' +
      '<text class="verdict" x="485" y="122" text-anchor="middle" aria-hidden="true"></text></svg>';
    return '<figure class="sim" data-sim>' +
      '<figcaption><span class="sim__title" id="sim-title">' + esc(u("simTitle")) + '</span><span class="sim__note">' + esc(u("simNote")) + "</span></figcaption>" +
      '<div class="sim__scroll" tabindex="0" role="region" aria-labelledby="sim-title">' + svg + "</div>" +
      '<div class="sim__controls" data-sim-controls hidden>' +
      '<button type="button" class="btn btn--toggle" data-sim-secoc aria-pressed="true" data-on="' + esc(u("simSecocOn")) + '" data-off="' + esc(u("simSecocOff")) + '">' + esc(u("simSecocOn")) + "</button>" +
      '<button type="button" class="btn" data-sim-send="sender">' + esc(u("simSendAuth")) + "</button>" +
      '<button type="button" class="btn" data-sim-send="injector">' + esc(u("simInject")) + "</button></div>" +
      '<div class="sim__panels" data-sim-panels hidden>' +
      '<div class="sim__panel"><h4 class="sim__panel-title">' + esc(u("simLog")) + '</h4><ol class="sim__log" data-sim-log aria-live="polite"><li>' + esc(u("simReady")) + "</li></ol></div>" +
      '<div class="sim__panel"><p class="sim__info" data-sim-info aria-live="polite">' + esc(u("simNodeHint")) + "</p></div></div>" +
      "</figure>";
  }

  function renderExhibit(op, i, c) {
    var pending = [];
    var visible = [];
    [["status", "fStatus"], ["dates", "fDates"], ["team", "fTeam"]].forEach(function (f) {
      if (isPh(op[f[0]])) pending.push(lc(u(f[1])));
      else visible.push('<div class="kv"><dt>' + esc(u(f[1])) + "</dt><dd>" + txt(op[f[0]]) + "</dd></div>");
    });
    var file = [];
    function row(label, v) {
      if (isPh(v)) pending.push(lc(label));
      else file.push('<div class="kv"><dt>' + esc(label) + "</dt><dd>" + txt(v) + "</dd></div>");
    }
    if (isPh(op.stack)) pending.push(lc(u("fStack")));
    else file.push('<div class="kv"><dt>' + esc(u("fStack")) + "</dt><dd>" + list(op.stack, "tags") + "</dd></div>");
    row(u("fContext"), op.context);
    (op.extra || []).forEach(function (x) { row(t(x.label), x.value); });
    if (isPh(op.result)) pending.push(lc(u("fResult")));

    var links = [];
    if (!isPh(op.link)) links.push('<a class="btn" href="' + esc(safeUrl(op.link)) + '">' + esc(u("viewDemo")) + "</a>");
    if (!isPh(op.repo)) links.push('<a class="btn" href="' + esc(safeUrl(op.repo)) + '">' + esc(u("viewSource")) + "</a>");
    var img = isPh(op.image) ? "" : '<img class="exhibit__img" src="' + esc(safeUrl(op.image)) + '" alt="' + esc(t(op.imageAlt)) + '" loading="lazy" decoding="async">';
    var notes = (op.annotations || []).map(function (a) { return "<li>" + esc(t(a.text)) + "</li>"; }).join("");
    var roleHtml = isPh(op.role) ? "" : '<div class="exhibit__role"><span class="exhibit__role-label">' + esc(u("fRole")) + "</span>" + list(op.role, "inline-list") + "</div>";
    var no = "02." + (i + 1);

    return '<article class="exhibit exhibit--' + esc(op.id) + '" id="op-' + esc(op.id) + '" data-exhibit="' + esc(op.id) + '" aria-labelledby="op-' + esc(op.id) + '-title">' +
      meta([esc(u("exhibit")) + " " + no, esc(op.code)]) +
      '<h3 class="exhibit__title" id="op-' + esc(op.id) + '-title">' + esc(t(op.title)) + "</h3>" +
      '<p class="exhibit__cat">' + esc(t(op.category)) + "</p>" +
      '<p class="exhibit__summary">' + txt(op.summary) + "</p>" +
      roleHtml +
      (isPh(op.result) ? "" : '<p class="exhibit__result">' + txt(op.result) + "</p>") +
      '<button class="btn btn--examine" type="button" data-examine="' + esc(op.id) + '" aria-controls="inspect" aria-describedby="op-' + esc(op.id) + '-title">' + esc(u("examine")) + "</button>" +
      '<div class="exhibit__file" data-file="' + esc(op.id) + '">' +
      (visible.length ? '<dl class="kvs">' + visible.join("") + "</dl>" : "") +
      (file.length ? '<dl class="kvs">' + file.join("") + "</dl>" : "") +
      img +
      (notes ? '<h4 class="panel__sub">' + esc(u("components")) + '</h4><ul class="components">' + notes + '</ul><p class="note">' + esc(u("modelNote")) + "</p>" : "") +
      (op.simulation ? renderSimulation(c) : "") +
      (links.length ? '<div class="actions">' + links.join("") + "</div>" : "") +
      "</div></article>";
  }

  function renderOperations(c, part) {
    return '<section class="level level--operations" id="' + part.id + '" data-level="2" aria-labelledby="operations-title">' +
      '<div class="panel panel--right panel--gallery">' +
      levelHead(part, "h2", '<p class="level__lead">' + esc(u("galleryHint")) + "</p>") +
      '<div class="exhibits">' + c.operations.map(function (op, i) { return renderExhibit(op, i, c); }).join("") + "</div>" +
      "</div></section>";
  }

  /* ---------- Level 03: diagnostic station ---------- */
  function renderCapabilities(c, part) {
    var groups = c.capabilities.map(function (g, i) {
      return '<div class="subsystem" data-subsystem="' + i + '"><h3 class="subsystem__title"><span class="subsystem__id">S' + (i + 1) + "</span>" + esc(t(g.group)) + "</h3>" + list(g.items, "tags") + "</div>";
    }).join("");
    return '<section class="level level--capabilities" id="' + part.id + '" data-level="3" aria-labelledby="capabilities-title">' +
      '<div class="panel panel--left">' + levelHead(part) + '<div class="subsystems">' + groups + "</div></div></section>";
  }

  /* ---------- Level 04: archival wall ---------- */
  function renderRecord(c, part) {
    var ev = c.evidence;
    var showDate = ev.results.some(function (r) { return !isPh(r.date); });
    var rows = ev.results.map(function (r) {
      return '<tr><th scope="row" class="rank">' + esc(t(r.rank)) + "</th><td><strong>" + esc(t(r.title)) + "</strong>" +
        (isPh(r.detail) ? "" : '<span class="detail">' + txt(r.detail) + "</span>") + "</td>" +
        (showDate ? "<td>" + (isPh(r.date) ? "" : txt(r.date)) + "</td>" : "") + "</tr>";
    }).join("");
    var training = ev.training.map(function (x) {
      return "<li><strong>" + esc(t(x.title)) + "</strong>, " + esc(t(x.by)) + ". <span>" + txt(x.note) + "</span></li>";
    }).join("");
    var langs = ev.languages.map(function (l) {
      return "<li>" + esc(t(l.name)) + (l.level ? ' <span class="level-tag">' + esc(l.level) + "</span>" : "") + "</li>";
    }).join("");
    var comps = c.ctf.competitions.map(function (k) {
      return "<li><strong>" + esc(t(k.name)) + "</strong>, " + esc(t(k.by)) + '. <span class="result">' + txt(k.result) + "</span></li>";
    }).join("");
    var ch = c.ctf.challenges.map(function (x) {
      return '<li class="challenge" data-challenge="' + esc(x.id) + '">' +
        '<h4 class="challenge__title"><span class="challenge__mark" aria-hidden="true"></span>' + esc(t(x.title)) + ' <span class="visually-hidden" data-challenge-state></span></h4>' +
        '<p class="challenge__clue">' + esc(t(x.clue)) + "</p>" +
        '<details class="challenge__hint" data-key="hint-' + esc(x.id) + '"><summary>' + esc(u("ctfShowHint")) + "</summary><p>" + esc(t(x.hint)) + "</p></details></li>";
    }).join("");

    return '<section class="level level--record" id="' + part.id + '" data-level="4" aria-labelledby="record-title">' +
      '<div class="panel panel--wide">' + levelHead(part) +
      '<div class="record-grid">' +
      '<div class="record-grid__results"><h3 class="panel__sub" id="results-title">' + esc(u("lResults")) + "</h3>" +
      '<table class="results" aria-labelledby="results-title"><thead><tr><th scope="col">' + esc(u("lRank")) + '</th><th scope="col">' + esc(u("lEvent")) + "</th>" +
      (showDate ? '<th scope="col">' + esc(u("lDate")) + "</th>" : "") + "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
      '<div><h3 class="panel__sub">' + esc(u("lTraining")) + '</h3><ul class="plain-list">' + training + "</ul>" +
      '<h3 class="panel__sub">' + esc(u("lParticipation")) + "</h3>" + list(ev.participation, "tags") + "</div>" +
      '<div><h3 class="panel__sub">' + esc(u("lLanguages")) + '</h3><ul class="tags">' + langs + "</ul>" +
      '<h3 class="panel__sub">' + esc(u("lAffiliations")) + "</h3>" + list(ev.affiliations, "plain-list") + "</div>" +
      '<div><h3 class="panel__sub">' + esc(u("lCompetitions")) + '</h3><ul class="plain-list">' + comps + "</ul>" +
      '<h3 class="panel__sub">' + esc(u("lPractice")) + "</h3>" + list(c.ctf.practice, "tags") + "</div>" +
      "</div>" +
      '<div class="ctf" data-ctf>' +
      '<div class="ctf__head"><h3 class="panel__sub">' + esc(u("ctfTitle")) + '</h3><p class="ctf__progress" data-ctf-progress>0/3 ' + esc(u("ctfProgress")) + "</p></div>" +
      '<p class="ctf__intro">' + esc(u("ctfIntro")) + "</p>" +
      '<ul class="challenges">' + ch + "</ul>" +
      '<form class="ctf__form" data-ctf-form novalidate>' +
      '<label for="ctf-flag">' + esc(u("ctfLabel")) + "</label>" +
      '<div class="ctf__row"><input id="ctf-flag" name="flag" type="text" autocomplete="off" spellcheck="false" aria-describedby="ctf-hint ctf-msg">' +
      '<button class="btn btn--seal" type="submit">' + esc(u("ctfSubmit")) + "</button></div>" +
      '<p class="ctf__hint" id="ctf-hint">' + esc(u("ctfHint")) + "</p>" +
      '<p class="ctf__msg" id="ctf-msg" role="status" data-ctf-msg></p></form>' +
      '<div class="ctf__done" data-ctf-done hidden><span class="seal seal--static" aria-hidden="true">' + esc(u("stamp")) + "</span><p>" + esc(u("ctfDone")) + '</p><button class="btn" type="button" data-ctf-reset>' + esc(u("ctfReset")) + "</button></div>" +
      "</div></div></section>";
  }

  /* ---------- Level 05: transmission station ---------- */
  function renderContact(c, part) {
    var ct = c.contact;
    var rows = [];
    rows.push('<li class="channel"><span class="channel__label">' + esc(u("lEmail")) + "</span>" +
      '<span class="channel__value" data-email-text>' + esc(ct.emailUser) + " [at] " + esc(ct.emailDomain) + "</span>" +
      '<span class="channel__actions"><a class="btn btn--seal" href="#contact" data-email>' + esc(u("emailMe")) + "</a>" +
      '<button class="btn" type="button" data-copy-email>' + esc(u("copyEmail")) + "</button></span>" +
      '<span class="channel__msg" role="status" data-copy-msg></span></li>');
    if (!isPh(ct.github.url)) rows.push('<li class="channel"><span class="channel__label">GitHub</span><span class="channel__value">' + esc(ct.github.handle) +
      '</span><span class="channel__actions"><a class="btn" href="' + esc(safeUrl(ct.github.url)) + '" rel="me">' + esc(u("viewGithub")) + "</a></span></li>");
    if (!isPh(ct.linkedin.url)) rows.push('<li class="channel"><span class="channel__label">LinkedIn</span><span class="channel__value">' + esc(ct.linkedin.handle) +
      '</span><span class="channel__actions"><a class="btn" href="' + esc(safeUrl(ct.linkedin.url)) + '" rel="me">' + esc(u("viewLinkedin")) + "</a></span></li>");
    if (!isPh(ct.cv)) rows.push('<li class="channel"><span class="channel__label">CV</span><span class="channel__value">PDF</span>' +
      '<span class="channel__actions"><a class="btn" href="' + esc(safeUrl(ct.cv)) + '" download>' + esc(u("downloadCv")) + "</a></span></li>");
    return '<section class="level level--contact" id="' + part.id + '" data-level="5" aria-labelledby="contact-title">' +
      '<div class="panel panel--right">' + levelHead(part) +
      '<p class="level__lead">' + txt(ct.intro) + "</p>" +
      '<ul class="channels">' + rows.join("") + "</ul></div></section>";
  }

  function renderFooter(c) {
    return '<footer class="overview" data-level="6">' +
      '<p class="overview__end">' + esc(u("endOfRecord")) + "</p>" +
      '<p class="overview__tag">' + esc(t(c.meta.tagline)) + "</p>" +
      '<p class="overview__links"><a href="#chamber">' + esc(u("backToTop")) + "</a></p>" +
      meta([esc(u("caseNo")) + " " + esc(c.meta.formId), esc(c.meta.released)]) +
      '<p class="overview__credit">' + esc(u("developedBy")) + "</p>" +
      "</footer>";
  }

  // Fixed elements outside the scrolling content: inspection panel and terminal launcher.
  function renderFixed() {
    return '<aside class="inspect" id="inspect" role="dialog" aria-labelledby="inspect-title" hidden>' +
      '<div class="inspect__bar">' +
      '<button type="button" class="btn btn--quiet" data-inspect-close>' + esc(u("backToGallery")) + "</button>" +
      '<span class="inspect__nav">' +
      '<button type="button" class="icon-btn" data-inspect-step="-1" aria-label="' + esc(u("prevExhibit")) + '" title="' + esc(u("prevExhibit")) + '"><span aria-hidden="true">&#8249;</span></button>' +
      '<button type="button" class="icon-btn" data-inspect-step="1" aria-label="' + esc(u("nextExhibit")) + '" title="' + esc(u("nextExhibit")) + '"><span aria-hidden="true">&#8250;</span></button>' +
      '<button type="button" class="icon-btn" data-inspect-rotate="-1" aria-label="' + esc(u("rotateLeft")) + '" title="' + esc(u("rotateLeft")) + '"><span aria-hidden="true">&#8634;</span></button>' +
      '<button type="button" class="icon-btn" data-inspect-rotate="1" aria-label="' + esc(u("rotateRight")) + '" title="' + esc(u("rotateRight")) + '"><span aria-hidden="true">&#8635;</span></button>' +
      "</span></div>" +
      '<div class="inspect__body"><p class="meta" data-inspect-meta></p><h2 class="inspect__title" id="inspect-title" tabindex="-1" data-inspect-title></h2>' +
      '<p class="exhibit__cat" data-inspect-cat></p><p class="inspect__summary" data-inspect-summary></p><div data-inspect-slot></div></div>' +
      "</aside>" +
      '<button class="sound-toggle" type="button" aria-pressed="false" data-sound data-on="' + esc(u("soundOn")) + '" data-off="' + esc(u("soundOff")) + '">' +
      '<span class="sound-toggle__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
      '<span class="sound-toggle__text"><span class="sound-toggle__name">' + esc(u("soundLabel")) + '</span> <span data-sound-label>' + esc(u("soundOff")) + "</span></span></button>" +
      '<button class="terminal-launch" type="button" data-open-terminal><span class="terminal-launch__glyph" aria-hidden="true">&gt;_</span>' + esc(u("openTerminal")) + "</button>";
  }

  /* ---------- public ---------- */
  // Short fingerprint of the content, so main.js can tell if index.html is stale.
  function fingerprint(content) {
    var s = JSON.stringify(content), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }

  function renderPage(content, lang) {
    LANG = lang === "fr" ? "fr" : "en";
    UI = content.ui;
    var P = {};
    content.parts.forEach(function (p) { P[p.id] = p; });
    return renderHud(content) +
      '<main id="main" class="levels" tabindex="-1">' +
      renderChamber(content, P.chamber) +
      renderIdentity(content, P.identity) +
      renderOperations(content, P.operations) +
      renderCapabilities(content, P.capabilities) +
      renderRecord(content, P.record) +
      renderContact(content, P.contact) +
      "</main>" + renderFooter(content) + renderFixed();
  }

  root.ArchiveRender = {
    renderPage: renderPage,
    fingerprint: fingerprint,
    t: function (v, lang) { var keep = LANG; LANG = lang || LANG; var r = t(v); LANG = keep; return r; },
    isPlaceholder: function (v) { return isPh(v); }
  };
})(typeof window !== "undefined" ? window : globalThis);
