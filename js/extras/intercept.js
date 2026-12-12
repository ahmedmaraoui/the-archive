/* THE ARCHIVE: CabinGuard "Intercept" model (lazy-loaded).
   Illustrative only: shows how SecOC-style message authentication lets a
   gateway drop forged CAN FD frames. No real IDs, timings or topology. */
(function () {
  "use strict";
  var A = window.Archive;

  // Waypoints along the drawn bus (see renderSimulation in js/render.js).
  var PATHS = {
    sender:   [[130, 116], [130, 170], [485, 170]],
    injector: [[315, 224], [315, 170], [485, 170]],
    onward:   [[485, 170], [630, 170], [630, 116]]
  };

  function lerpPath(points, k) {
    var lens = [], total = 0, i;
    for (i = 1; i < points.length; i++) {
      var d = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
      lens.push(d); total += d;
    }
    var dist = k * total;
    for (i = 0; i < lens.length; i++) {
      if (dist <= lens[i] || i === lens.length - 1) {
        var f = lens[i] ? Math.min(dist / lens[i], 1) : 1;
        return [points[i][0] + (points[i + 1][0] - points[i][0]) * f, points[i][1] + (points[i + 1][1] - points[i][1]) * f];
      }
      dist -= lens[i];
    }
    return points[points.length - 1];
  }

  function init(fig) {
    if (!fig || fig.dataset.ready) return;
    fig.dataset.ready = "1";
    var svg = fig.querySelector("svg");
    var packet = svg.querySelector(".packet");
    var verdict = svg.querySelector(".verdict");
    var log = fig.querySelector("[data-sim-log]");
    var info = fig.querySelector("[data-sim-info]");
    var secocBtn = fig.querySelector("[data-sim-secoc]");
    var sendBtns = fig.querySelectorAll("[data-sim-send]");
    var nodes = svg.querySelectorAll(".node");
    var busy = false;

    fig.querySelector("[data-sim-controls]").hidden = false;
    fig.querySelector("[data-sim-panels]").hidden = false;

    function secocOn() { return secocBtn.getAttribute("aria-pressed") === "true"; }

    function addLog(text, bad) {
      var li = document.createElement("li");
      li.textContent = text;
      if (bad) li.className = "is-bad";
      log.appendChild(li);
      while (log.children.length > 8) log.removeChild(log.firstChild);
      log.scrollTop = log.scrollHeight;
    }

    function animate(points, ms) {
      return new Promise(function (resolve) {
        if (A.reducedMotion()) {
          var end = points[points.length - 1];
          packet.setAttribute("cx", end[0]); packet.setAttribute("cy", end[1]);
          resolve(); return;
        }
        var start = null;
        function step(ts) {
          if (start === null) start = ts;
          var k = Math.min((ts - start) / ms, 1);
          var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          var p = lerpPath(points, e);
          packet.setAttribute("cx", p[0]); packet.setAttribute("cy", p[1]);
          if (k < 1) requestAnimationFrame(step); else resolve();
        }
        requestAnimationFrame(step);
      });
    }

    function flag(key, on) {
      var n = svg.querySelector('[data-node="' + key + '"]');
      if (n) n.classList.toggle("is-flagged", on);
    }

    function send(from) {
      if (busy) return;
      busy = true;
      sendBtns.forEach(function (b) { b.setAttribute("aria-disabled", "true"); });
      var forged = from === "injector";
      var protectedBus = secocOn();
      verdict.textContent = "";
      flag("gateway", false); flag("receiver", false);
      packet.classList.toggle("is-auth", !forged);
      packet.classList.add("is-visible");

      animate(PATHS[from], 900).then(function () {
        if (forged && protectedBus) {
          verdict.textContent = "MAC verify fail";
          flag("gateway", true);
          addLog(A.u("simForgedBlocked"), true);
          return null;
        }
        verdict.textContent = protectedBus ? "MAC ok" : "no check";
        return animate(PATHS.onward, 700).then(function () {
          if (forged) { flag("receiver", true); addLog(A.u("simForgedPassed"), true); }
          else addLog(protectedBus ? A.u("simAuthOk") : A.u("simAuthNoSec"), false);
        });
      }).then(function () {
        setTimeout(function () {
          packet.classList.remove("is-visible");
          busy = false;
          sendBtns.forEach(function (b) { b.removeAttribute("aria-disabled"); });
        }, A.reducedMotion() ? 0 : 600);
      });
    }

    secocBtn.addEventListener("click", function () {
      var on = !secocOn();
      secocBtn.setAttribute("aria-pressed", String(on));
      secocBtn.textContent = on ? secocBtn.dataset.on : secocBtn.dataset.off;
      verdict.textContent = "";
      flag("gateway", false); flag("receiver", false);
    });
    sendBtns.forEach(function (b) {
      b.addEventListener("click", function () { send(b.dataset.simSend); });
    });

    // Component files: click, Enter or Space on a node.
    var N = A.content.simulation.nodes;
    function select(node) {
      nodes.forEach(function (n) { n.classList.toggle("is-active", n === node); n.setAttribute("aria-pressed", String(n === node)); });
      var d = N[node.dataset.node];
      info.textContent = A.t(d.label) + " (" + A.t(d.sub) + ")" + A.u("colon") + A.t(d.text).replace(/\s*\[[^\]]+\]/g, "");
    }
    nodes.forEach(function (n) {
      // Made interactive only here, so the no-JS diagram has no dead controls.
      n.setAttribute("role", "button");
      n.setAttribute("tabindex", "0");
      n.setAttribute("aria-pressed", "false");
      n.addEventListener("click", function () { select(n); });
      n.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(n); }
      });
    });
  }

  window.ArchiveIntercept = { init: init };
})();
