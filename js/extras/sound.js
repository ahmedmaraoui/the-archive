/* THE ARCHIVE: optional soundtrack (off by default, lazy-loaded).
   Order of preference when sound is turned on:
   1. the YouTube video set in content.js (meta.soundtrack.youtube), played on a
      loop in a small visible player (YouTube requires the player to be visible);
   2. TRACK, an audio file you supply (kept local, not published);
   3. an original dark-synth loop synthesised live with Web Audio:
   - a sub-bass drone and a detuned pad (A minor),
   - a pulsing filtered arpeggio whose filter slowly opens and closes,
   - a sparse metallic "ping", and a mechanical clunk when a level changes.
   To change the tune, edit ARP / BASS / CHORDS below. */
(function () {
  "use strict";
  // Your own track, played on a loop. Set to "" to use the built-in synth loop instead.
  var TRACK = "assets/audio/soundtrack.mp3";
  var TRACK_VOLUME = 0.6;
  var audio = null, trackFailed = false;

  var site = (window.ARCHIVE_CONTENT && window.ARCHIVE_CONTENT.meta) || {};
  var YT = site.soundtrack || {};
  var YT_VOLUME = 60;                 // 0-100
  var yt = { player: null, ready: false, failed: false, card: null, loading: null };

  var BPM = 96;
  var STEP = 60 / BPM / 4;            // one 16th note, in seconds
  var midi = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };

  // Four bars, one chord each: Am, F, C/G, E (sus) — 16 steps per bar.
  var CHORDS = [
    [57, 60, 64], [53, 57, 60], [55, 60, 64], [52, 56, 59]
  ];
  var BASS = [33, 29, 31, 28];        // A1, F1, G1, E1
  // Arpeggio pattern: indexes into the chord (+12 = an octave up), -1 = rest.
  var ARP = [0, 2, 1, 14, 0, 2, 12, -1, 0, 2, 1, 14, 12, 2, 13, -1];

  var ctx = null, master = null, musicBus = null, fxBus = null, lp = null, delay = null;
  var timer = null, nextTime = 0, step = 0;
  var api = { enabled: false };

  function setup() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    comp.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.55; musicBus.connect(comp);
    fxBus = ctx.createGain(); fxBus.gain.value = 0.8; fxBus.connect(comp);
    // Feedback delay for the arpeggio and pings (dotted eighth).
    delay = ctx.createDelay(1); delay.delayTime.value = STEP * 3;
    var fb = ctx.createGain(); fb.gain.value = 0.32;
    var dl = ctx.createBiquadFilter(); dl.type = "lowpass"; dl.frequency.value = 2200;
    delay.connect(dl); dl.connect(fb); fb.connect(delay); dl.connect(musicBus);
    // Shared low-pass for the arpeggio, swept slowly by an LFO.
    lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900; lp.Q.value = 7;
    var lfo = ctx.createOscillator(); lfo.frequency.value = 0.045;
    var lfoAmt = ctx.createGain(); lfoAmt.gain.value = 650;
    lfo.connect(lfoAmt); lfoAmt.connect(lp.frequency); lfo.start();
    lp.connect(musicBus); lp.connect(delay);
    return true;
  }

  function voice(type, freq, t, dur, peak, dest, detune) {
    var o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
    if (detune) o.detune.value = detune;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.012, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function pad(chord, t, dur) {
    var f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 700;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.05, t + dur * 0.35);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    f.connect(g); g.connect(musicBus);
    chord.forEach(function (n) {
      [-7, 7].forEach(function (d) {
        var o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = midi(n - 12); o.detune.value = d;
        o.connect(f); o.start(t); o.stop(t + dur + 0.05);
      });
    });
  }

  function schedule(s, t) {
    var bar = Math.floor(s / 16) % 4, i = s % 16;
    var chord = CHORDS[bar];
    if (i === 0) {
      pad(chord, t, STEP * 16);
      voice("sine", midi(BASS[bar]), t, STEP * 15, 0.28, musicBus);
      voice("triangle", midi(BASS[bar] + 12), t, STEP * 6, 0.06, musicBus);
    }
    if (i === 8) voice("sine", midi(BASS[bar]), t, STEP * 7, 0.18, musicBus);
    var a = ARP[i];
    if (a >= 0) {
      var note = chord[a % 12] + (a >= 12 ? 12 : 0);
      voice("sawtooth", midi(note), t, STEP * 0.9, 0.09, lp, -4);
      voice("square", midi(note), t, STEP * 0.7, 0.03, lp, 5);
    }
    // A high metallic ping on the last beat of every second bar.
    if (i === 14 && bar % 2 === 1) voice("sine", midi(chord[2] + 24), t, 1.4, 0.05, delay);
    // Soft pulse on every beat, like a facility heartbeat.
    if (i % 4 === 0) noiseTick(t, i === 0 ? 0.05 : 0.025);
  }

  function noiseTick(t, peak) {
    var len = Math.floor(ctx.sampleRate * 0.05);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (var k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / len, 4);
    var n = ctx.createBufferSource(); n.buffer = buf;
    var hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 5000;
    var g = ctx.createGain(); g.gain.value = peak;
    n.connect(hp); hp.connect(g); g.connect(musicBus); n.start(t);
  }

  // Look-ahead scheduler: keeps time on the audio clock, not on timers.
  function tick() {
    while (nextTime < ctx.currentTime + 0.25) {
      schedule(step, nextTime);
      step++; nextTime += STEP;
    }
  }

  function useTrack() { return TRACK && !trackFailed; }
  function startTrack() {
    if (!audio) {
      audio = new Audio(TRACK);
      audio.loop = true;
      audio.preload = "auto";
      audio.addEventListener("error", function () {
        // File missing or unplayable: fall back to the synth loop.
        trackFailed = true; audio = null;
        if (api.enabled) startSynth();
      });
    }
    audio.volume = 0;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { /* blocked until a click; the button retries */ });
    fadeTo(TRACK_VOLUME, 1200);
  }
  var fadeTimer = null;
  function fadeTo(target, ms, done) {
    clearInterval(fadeTimer);
    if (!audio) return;
    var start = audio.volume, t0 = performance.now();
    fadeTimer = setInterval(function () {
      if (!audio) { clearInterval(fadeTimer); return; }
      var k = Math.min(1, (performance.now() - t0) / ms);
      audio.volume = Math.max(0, Math.min(1, start + (target - start) * k));
      if (k >= 1) { clearInterval(fadeTimer); if (done) done(); }
    }, 40);
  }
  function startSynth() {
    if (!timer) {
      nextTime = ctx.currentTime + 0.1; step = 0;
      timer = setInterval(tick, 60);
      tick();
    }
  }

  /* ---------- YouTube player ---------- */
  function useYouTube() { return !!YT.youtube && !yt.failed; }
  function lang() { return document.documentElement.lang === "fr" ? "fr" : "en"; }
  function buildCard() {
    var fr = lang() === "fr";
    var card = document.createElement("aside");
    card.className = "yt-monitor";
    card.setAttribute("aria-label", fr ? "Lecteur de la bande-son" : "Soundtrack player");
    card.innerHTML =
      '<p class="yt-monitor__head"><span class="yt-monitor__dot" aria-hidden="true"></span>' +
      (fr ? "Lecture en cours" : "Now playing") + "</p>" +
      '<div class="yt-monitor__screen"><div id="yt-soundtrack"></div></div>' +
      '<p class="yt-monitor__title"></p><p class="yt-monitor__artist"></p>';
    card.querySelector(".yt-monitor__title").textContent = YT.title || "";
    card.querySelector(".yt-monitor__artist").textContent = YT.artist || "";
    document.body.appendChild(card);
    return card;
  }
  function loadApi() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    if (yt.loading) return yt.loading;
    yt.loading = new Promise(function (resolve, reject) {
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (prev) prev(); resolve(); };
      var s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.onerror = reject;
      document.head.appendChild(s);
      setTimeout(function () { reject(new Error("timeout")); }, 10000);
    });
    return yt.loading;
  }
  function ytFail() {
    yt.failed = true;
    if (yt.card) yt.card.hidden = true;
    if (api.enabled) { if (useTrack()) startTrack(); else startSynth(); }
  }
  function startYouTube() {
    if (!yt.card) yt.card = buildCard();
    yt.card.hidden = false;
    if (yt.player) {
      if (yt.ready) { yt.player.setVolume(YT_VOLUME); yt.player.playVideo(); }
      return;
    }
    loadApi().then(function () {
      if (yt.player) return;
      yt.player = new window.YT.Player("yt-soundtrack", {
        host: "https://www.youtube-nocookie.com",
        width: "100%", height: "100%",
        videoId: YT.youtube,
        playerVars: { autoplay: 1, loop: 1, playlist: YT.youtube, controls: 1, rel: 0, playsinline: 1, modestbranding: 1 },
        events: {
          onReady: function (e) {
            yt.ready = true;
            e.target.setVolume(YT_VOLUME);
            if (api.enabled) e.target.playVideo(); else e.target.pauseVideo();
          },
          onStateChange: function (e) {
            // Loop: restart when the video ends.
            if (e.data === 0 && api.enabled) { e.target.seekTo(0); e.target.playVideo(); }
          },
          onError: ytFail
        }
      });
    }).catch(ytFail);
  }
  function stopYouTube() {
    if (yt.player && yt.ready) yt.player.pauseVideo();
    if (yt.card) yt.card.hidden = true;
  }

  api.enable = function () {
    if (!ctx && !setup()) return false;
    ctx.resume();
    api.enabled = true;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0.8, ctx.currentTime, 0.6);
    if (useYouTube()) startYouTube(); else if (useTrack()) startTrack(); else startSynth();
    return true;
  };
  api.disable = function () {
    api.enabled = false;
    stopYouTube();
    if (audio) fadeTo(0, 500, function () { if (!api.enabled && audio) audio.pause(); });
    if (!ctx) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    setTimeout(function () {
      if (api.enabled) return;              // turned back on during the fade
      clearInterval(timer); timer = null; ctx.suspend();
    }, 900);
  };
  api.unlock = function () { if (ctx && api.enabled) ctx.resume(); };
  // A lock releasing: a short filtered noise burst plus a low thump.
  api.clunk = function () {
    if (!ctx || !api.enabled) return;
    var now = ctx.currentTime;
    var buf = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    var n = ctx.createBufferSource(); n.buffer = buf;
    var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1400; bp.Q.value = 2;
    var ng = ctx.createGain(); ng.gain.value = 0.25;
    n.connect(bp); bp.connect(ng); ng.connect(fxBus); n.start(now);
    var o = ctx.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(90, now); o.frequency.exponentialRampToValueAtTime(40, now + 0.25);
    var og = ctx.createGain(); og.gain.setValueAtTime(0.35, now); og.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    o.connect(og); og.connect(fxBus); o.start(now); o.stop(now + 0.32);
  };

  window.ArchiveSound = api;
})();
