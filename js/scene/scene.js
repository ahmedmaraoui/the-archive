/* THE ARCHIVE: the 3D facility.
   Camera follows the page scroll through the facility (it never takes over
   scrolling). Text stays in HTML panels; the 3D only shows short labels. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import * as W from "./world.js";

const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

function pickTier() {
  const coarse = matchMedia("(pointer: coarse)").matches;
  const small = Math.min(screen.width, screen.height) < 700 || innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  if (coarse || small) return "low";
  if (cores <= 4) return "mid";
  return "high";
}

export async function createScene(opts) {
  const { canvas, labels: labelLayer, content: C, reducedMotion } = opts;
  let lang = opts.lang;
  const T = (v) => (v && typeof v === "object" && !Array.isArray(v) ? (v[lang] != null ? v[lang] : v.en) : v);
  const U = (k) => T(C.ui[k]) || k;

  let tier = pickTier();
  const Q = { high: tier === "high", low: tier === "low" };

  /* ---------- renderer ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: tier !== "low", powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  const dprFor = (t) => Math.min(devicePixelRatio || 1, t === "high" ? 1.75 : t === "mid" ? 1.35 : 1.25);
  renderer.setPixelRatio(dprFor(tier));

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0b0c);
  scene.fog = new THREE.FogExp2(0x0a0b0c, 0.03);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  pmrem.dispose();
  room.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  scene.environmentIntensity = 0.22;
  scene.add(new THREE.HemisphereLight(0x8a939c, 0x0c0c0c, 0.8));

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 160);

  // Canvas textures use the page fonts, so wait for them.
  try { await document.fonts.ready; } catch (e) { /* ignore */ }

  /* ---------- build the world ---------- */
  const M = W.createMaterials();
  const facility = new THREE.Group();
  scene.add(facility);

  const core = W.buildCore(M, Q);
  facility.add(core.group);
  const chamber = W.buildChamber(M, Q);
  facility.add(chamber.group);
  facility.add(W.buildShaft(M, Q, 5));
  for (let l = 1; l <= 5; l++) facility.add(W.buildBridge(M, l));

  const photoTex = await new Promise((res) => {
    new THREE.TextureLoader().load(C.identity.photo, (t) => { t.colorSpace = THREE.SRGBColorSpace; res(t); }, undefined, () => res(null));
  });
  const identity = W.buildIdentityStation(M, photoTex);
  const gallery = W.buildGalleryStation(M);
  const diag = W.buildDiagnosticsStation(M, C.capabilities.map((g) => T(g.items).length));
  const wall = W.buildWallStation(M, C.evidence.results);
  const tx = W.buildTransmissionStation(M);
  const stations = [identity, gallery, diag, wall, tx];
  stations.forEach((s, i) => { W.placeStation(s.group, i + 1); facility.add(s.group); });

  // Lower tiers keep only each station's key light.
  if (Q.low) stations.forEach((s) => (s.lights || []).slice(1).forEach((l) => { l.parent.remove(l.target); l.parent.remove(l); }));

  // Exhibit artifacts, one per project, mounted on their plinths.
  const builders = { cabinguard: W.buildVehicle, vitacare: W.buildLayers, robotics: W.buildRobot };
  const fallbacks = [W.buildVehicle, W.buildLayers, W.buildRobot];
  const exhibitScale = [1, 1, 1.45];
  const exhibitDist = [5.0, 4.0, 3.9];
  const exhibits = C.operations.slice(0, 3).map((op, i) => {
    const art = (builders[op.id] || fallbacks[i])(M);
    art.group.scale.setScalar(exhibitScale[i]);
    const holder = new THREE.Group();
    holder.add(art.group);
    gallery.plinths[i].mount.add(holder);
    gallery.plinths[i].hit.userData.exhibit = op.id;
    return { id: op.id, op, art, holder, plinth: gallery.plinths[i], index: i, explode: 0, rot: 0, rotTarget: 0 };
  });

  /* ---------- labels (HTML, projected from 3D anchors) ---------- */
  const labelList = [];
  function makeLabel(textFn, obj, group, cls) {
    const el = document.createElement("div");
    el.className = "label" + (cls ? " " + cls : "");
    const span = document.createElement("span");
    el.appendChild(span);
    labelLayer.appendChild(el);
    const L = { el, span, obj, group, textFn, on: false };
    span.textContent = textFn();
    labelList.push(L);
    return L;
  }
  core.compartments.forEach((c, i) => {
    const part = C.parts[i + 1];
    makeLabel(() => part.numeral + " " + T(part.title), c, "core");
  });
  identity.anchors.record && makeLabel(() => U("subjectFile") + " " + C.meta.formId, identity.anchors.record, "l1");
  const exhibitLabels = exhibits.map((ex) => {
    const a = new THREE.Object3D();
    a.position.set(0, ex.plinth.caseTop + 0.25, 0);
    ex.plinth.group.add(a);
    return makeLabel(() => U("exhibit") + " 02." + (ex.index + 1) + "  " + T(ex.op.title), a, "l2", "label--seal");
  });
  exhibits.forEach((ex) => {
    (ex.op.annotations || []).forEach((n) => {
      const anchorObj = ex.art.anchors[n.key];
      if (anchorObj) makeLabel(() => T(n.text), anchorObj, "exhibit:" + ex.id);
    });
  });
  diag.anchors.forEach((a, i) => { const g = C.capabilities[i]; makeLabel(() => "S" + (i + 1) + " " + T(g.group), a, "l3"); });
  wall.anchors.forEach((a, i) => { const r = C.evidence.results[i]; makeLabel(() => T(r.rank) + "  " + T(r.title), a, "l4", "label--seal"); });
  stations.forEach((s, i) => {
    const a = new THREE.Object3D(); a.position.set(0, 5.4, 0); s.group.add(a);
    const part = C.parts[i + 1];
    makeLabel(() => part.numeral + " " + T(part.title), a, "overview");
  });
  {
    const a = new THREE.Object3D(); a.position.set(0, 3.4, 0); facility.add(a);
    makeLabel(() => C.parts[0].numeral + " " + T(C.parts[0].title), a, "overview", "label--seal");
  }

  /* ---------- scan overlays (signature moment) ---------- */
  const scans = [];
  function makeScan(group, color) {
    const lines = W.buildWire(group, color);
    const box = new THREE.Box3().setFromObject(group);
    const S = { lines, top: box.max.y + 0.6, bottom: box.min.y - 0.6, t: -1, dur: 2.4 };
    scans.push(S);
    return S;
  }
  const coreScan = makeScan(core.group, 0xdce6ee);
  const diagScan = makeScan(diag.group, 0xdce6ee);
  const facilityScan = Q.low ? null : makeScan(facility, 0xd8a444);
  if (facilityScan) facilityScan.dur = 4.2;
  function runScan(S) { if (!S || reducedMotion.matches) return; S.t = 0; }

  /* ---------- camera keyframes ---------- */
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  function sp(level, x, y, z) {
    const a = W.LAYOUT.angles[level - 1], R = W.LAYOUT.stationRadius;
    const c = Math.cos(a), s = Math.sin(a);
    return v3(Math.sin(a) * R + x * c + z * s, -W.LAYOUT.levelDepth * level + y, Math.cos(a) * R - x * s + z * c);
  }
  // ox/oy shift the subject on screen (fractions of the width/height) to sit beside the panels.
  const KEYS = [
    { pos: v3(0.6, 0.5, 8.6), tgt: v3(0, 0.1, 0), ox: 0.2, oy: 0.06, fog: 0.028 },
    { pos: sp(1, 2.2, 3.8, 6.4), tgt: sp(1, 0.4, 1.0, 0.5), ox: 0.22, oy: 0, fog: 0.03 },
    { pos: sp(2, -0.4, 3.9, 12.6), tgt: sp(2, 0, 1.4, 0.2), ox: -0.23, oy: 0, fog: 0.026 },
    { pos: sp(3, 1.4, 3.4, 7.8), tgt: sp(3, 0, 2.3, 0), ox: 0.21, oy: 0, fog: 0.03 },
    { pos: sp(4, 0, 2.8, 8.4), tgt: sp(4, 0, 2.3, -2.4), ox: 0, oy: -0.02, fog: 0.03 },
    { pos: sp(5, 0.2, 2.8, 7.4), tgt: sp(5, 0.6, 1.9, -0.6), ox: -0.21, oy: 0, fog: 0.03 },
    { pos: v3(46, 6, 40), tgt: v3(0, -19, 0), ox: 0.14, oy: -0.04, fog: 0.007 }
  ];
  function isNarrow() { return innerWidth < 768; }

  // Interpolate camera positions around the shaft (cylindrical), so the path spirals down.
  function cyl(v) { return { r: Math.hypot(v.x, v.z), a: Math.atan2(v.x, v.z), y: v.y }; }
  function lerpCyl(A, B, k) {
    const a = cyl(A), b = cyl(B);
    let da = b.a - a.a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    // Bow outward mid-way so the camera clears the station walls.
    const r = a.r + (b.r - a.r) * k + Math.sin(k * Math.PI) * 3.5;
    const ang = a.a + da * k;
    return v3(Math.sin(ang) * r, a.y + (b.y - a.y) * k, Math.cos(ang) * r);
  }
  function keyAt(t) {
    const i = Math.min(Math.floor(t), KEYS.length - 2), k = t - i;
    const A = KEYS[i], B = KEYS[i + 1];
    const e = ease(k);
    return {
      pos: k === 0 ? A.pos.clone() : lerpCyl(A.pos, B.pos, e),
      tgt: A.tgt.clone().lerp(B.tgt, e),
      ox: A.ox + (B.ox - A.ox) * e, oy: A.oy + (B.oy - A.oy) * e,
      fog: A.fog + (B.fog - A.fog) * e
    };
  }
  function examineKey(ex) {
    const p = ex.plinth, x = p.group.position.x, z = p.group.position.z;
    const narrow = isNarrow();
    // Narrow screens see less width, so step back in proportion.
    const d = exhibitDist[ex.index] * (camera.aspect < 1 ? Math.min(2.2, 1 / camera.aspect) * 0.95 : 1);
    const panelW = Math.min(500, innerWidth);
    return {
      pos: sp(2, x + 0.3 * d, p.top + 0.3 * d + 0.5, z + d), tgt: sp(2, x, p.top + 0.55, z),
      // On phones the panel covers the lower part: centre the model in the strip above it.
      ox: narrow ? 0 : -(panelW / 2) / innerWidth,
      oy: narrow ? 0.5 - (56 + (innerHeight * 0.42 - 56) / 2) / innerHeight : 0, fog: 0.02
    };
  }

  /* ---------- state ---------- */
  let progress = 0;           // from the page: 0..6 with fractions
  let camT = 0;               // camera keyframe parameter after holds
  let examined = null;
  const cur = { pos: KEYS[0].pos.clone(), tgt: KEYS[0].tgt.clone(), ox: KEYS[0].ox, oy: KEYS[0].oy, fog: KEYS[0].fog };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, inside: false };
  let hovered = null;
  const visited = {};
  let exposure = opts.intro ? 0.05 : 1.2, exposureTarget = 1.2;
  if (opts.intro) { setTimeout(() => runScan(coreScan), 700); }
  if (reducedMotion.matches) exposure = 1.2;
  renderer.toneMappingExposure = exposure;
  let idleT = 0;

  function holdMap(p) {
    const k = Math.floor(p), f = p - k;
    if (reducedMotion.matches) return Math.min(f < 0.6 ? k : k + 1, KEYS.length - 1);
    return Math.min(k + smooth(0.5, 1, f), KEYS.length - 1);
  }

  /* ---------- post-processing (high tier) ---------- */
  let composer = null, bloom = null;
  async function setupBloom() {
    const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
      import("three/addons/postprocessing/EffectComposer.js"),
      import("three/addons/postprocessing/RenderPass.js"),
      import("three/addons/postprocessing/UnrealBloomPass.js"),
      import("three/addons/postprocessing/OutputPass.js")
    ]);
    if (tier !== "high") return;
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.55, 0.5, 0.86);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    resize();
  }
  if (Q.high) setupBloom().catch(() => { composer = null; });

  /* ---------- size ---------- */
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 58 : w / h < 1.2 ? 48 : 40;
    camera.updateProjectionMatrix();
    if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); }
  }
  addEventListener("resize", resize);
  resize();

  /* ---------- picking ---------- */
  const ray = new THREE.Raycaster();
  const hits = exhibits.map((e) => e.plinth.hit);
  function pick(cx, cy) {
    if (Math.abs(camT - 2) > 0.15) return null;
    const ndc = new THREE.Vector2((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(hits, false)[0];
    return h ? h.object.userData.exhibit : null;
  }
  let drag = null;
  canvas.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; pointer.inside = true;
    if (drag) {
      if (examinedEx) examinedEx.rotTarget = drag.rot + (e.clientX - drag.x) * 0.012;
      return;
    }
    const id = e.pointerType === "mouse" ? pick(e.clientX, e.clientY) : null;
    if (id !== hovered) { hovered = id; canvas.style.cursor = id ? "pointer" : ""; }
  });
  canvas.addEventListener("pointerleave", () => { pointer.inside = false; hovered = null; canvas.style.cursor = ""; });
  canvas.addEventListener("pointerdown", (e) => {
    const id = pick(e.clientX, e.clientY);
    if (examined && (!id || id === examined)) {
      const ex = exhibits.find((x) => x.id === examined);
      drag = { x: e.clientX, rot: ex.rotTarget };
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    } else {
      drag = null;
      canvas.dataset.down = id || "";
      canvas.dataset.downX = e.clientX; canvas.dataset.downY = e.clientY;
    }
  });
  const endDrag = () => { if (drag) { drag = null; canvas.style.cursor = ""; } };
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("lostpointercapture", endDrag);
  canvas.style.touchAction = "pan-y";
  canvas.addEventListener("pointerup", (e) => {
    if (drag) { drag = null; canvas.style.cursor = ""; return; }
    const id = pick(e.clientX, e.clientY);
    const moved = Math.hypot(e.clientX - +canvas.dataset.downX, e.clientY - +canvas.dataset.downY) > 8;
    if (id && id === canvas.dataset.down && !moved) opts.onPick(id);
  });

  /* ---------- quality watchdog ---------- */
  // Ignores the first seconds (shader warm-up) and needs two slow windows in a row.
  let frames = 0, acc = 0, slow = 0, warm = 0;
  function watch(dt, rendered) {
    warm += dt;
    if (warm < 4 || !rendered) return;
    frames++; acc += dt;
    if (acc < 2.5) return;
    const ms = (acc / frames) * 1000;
    frames = 0; acc = 0;
    slow = ms > 40 ? slow + 1 : 0;
    if (slow < 2) return;
    slow = 0;
    if (tier === "high") {
      tier = "mid";
      if (composer) { composer.dispose(); if (bloom) bloom.dispose(); composer = null; bloom = null; }
      renderer.setPixelRatio(dprFor("mid")); resize();
    } else if (tier === "mid") { tier = "low"; renderer.setPixelRatio(dprFor("low")); resize(); }
  }

  /* ---------- per-frame update ---------- */
  const tmp = new THREE.Vector3();
  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.1);
    const rm = reducedMotion.matches;
    if (document.querySelector("dialog[open]")) return; // the terminal covers the page
    idleT += dt;

    camT = holdMap(progress);
    const ex = examinedEx;
    const want = ex ? examineKey(ex) : keyAt(camT);
    const narrow = isNarrow();
    if (narrow && !ex) { want.ox = 0; want.oy = camT < 0.5 ? 0.24 : 0.22; }
    else if (!ex && innerWidth < 1100 && camT > 0.5 && camT < 5.5) want.ox = Math.abs(want.ox) > 0.01 ? Math.abs(want.ox) + 0.04 : 0;

    // Damped follow (instant under reduced motion, or a cut when the jump is long).
    const k = rm || snapCam ? 1 : 1 - Math.exp(-dt * 3.2);
    snapCam = false;
    const moving = cur.pos.distanceToSquared(want.pos) > 0.0004 || cur.tgt.distanceToSquared(want.tgt) > 0.0004;
    cur.pos.lerp(want.pos, k); cur.tgt.lerp(want.tgt, k);
    cur.ox += (want.ox - cur.ox) * k; cur.oy += (want.oy - cur.oy) * k; cur.fog += (want.fog - cur.fog) * k;
    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 2);
    pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 2);
    camera.position.copy(cur.pos);
    if (!rm && !narrow && !ex) { camera.position.x += pointer.sx * 0.35; camera.position.y -= pointer.sy * 0.25; }
    camera.lookAt(cur.tgt);
    const w = innerWidth, h = innerHeight;
    camera.setViewOffset(w, h, -cur.ox * w, cur.oy * h, w, h);
    scene.fog.density = cur.fog;

    // Intro light-up
    exposure += (exposureTarget - exposure) * (rm ? 1 : Math.min(1, dt * 1.6));
    renderer.toneMappingExposure = exposure;

    // Show only nearby stations.
    const lvl = Math.round(camT);

    // Core: opens as the visitor begins the descent, and again in the final overview.
    const open = Math.max(smooth(0.2, 0.6, progress) * (1 - smooth(1.2, 1.6, camT)), smooth(5.5, 6, camT));
    core.shells.forEach((m) => { tmp.copy(m.userData.dir).multiplyScalar(open * 1.15); m.position.lerp(tmp, rm ? 1 : 0.12); });
    core.compartments.forEach((c, i) => {
      tmp.copy(c.userData.dir).multiplyScalar(open * 0.9).add(c.userData.home);
      c.position.lerp(tmp, rm ? 1 : 0.12);
      const lit = !!visited[i + 1];
      if (c.userData.lit !== lit) {
        c.userData.lit = lit;
        c.userData.lamp.material.emissive.setHex(lit ? 0xd8a444 : 0xdce6ee);
        c.userData.lamp.material.emissiveIntensity = lit ? 2.4 : 0.9;
      }
    });
    core.capTop.position.y = 1.3 + open * 0.7;
    core.capBot.position.y = -1.3 - open * 0.7;
    core.group.rotation.y = progress * 0.6 + (rm ? 0 : idleT * 0.03);
    core.rings[0].rotation.y = rm ? 0 : idleT * 0.08;
    core.rings[1].rotation.y = rm ? 0 : -idleT * 0.05;
    core.heart.rotation.y = rm ? 0 : idleT * 0.25;
    core.light.intensity = 4 + open * 5;

    // Identity scanner: one pass every few seconds while the level is in view.
    if (lvl === 1 && !rm) {
      const cyc = (idleT % 7) / 2.6;
      identity.scanner.position.x = cyc < 1 ? -1.55 + ease(cyc) * 3.1 : 1.55;
    } else identity.scanner.position.x = rm ? 0 : -1.55;

    // Exhibits: examination isolates one under a focused light.
    exhibits.forEach((e) => {
      const on = e.id === examined;
      e.explode += ((on ? 1 : 0) - e.explode) * (rm ? 1 : Math.min(1, dt * 2.6));
      const x = e.explode;
      e.art.parts.forEach((p) => p.position.copy(p.userData.home).addScaledVector(p.userData.explode, ease(x)));
      e.plinth.caseMesh.position.y = e.plinth.caseMesh.userData.homeY + e.plinth.caseMesh.userData.lift * ease(x);
      e.rot += (e.rotTarget - e.rot) * (rm ? 1 : Math.min(1, dt * 5));
      e.holder.rotation.y = e.rot + (rm || on ? 0 : Math.sin(idleT * 0.3 + e.index) * 0.08);
      const hot = hovered === e.id;
      const lightTarget = examined ? (on ? 32 : 0.6) : hot ? 18 : 10;
      e.plinth.light.intensity += (lightTarget - e.plinth.light.intensity) * Math.min(1, dt * 4);
      e.plinth.beam.material.uniforms.uStrength.value = examined ? (on ? 0.2 : 0.01) : hot ? 0.11 : 0.06;
      if (e.art.arm) {
        e.art.arm.shoulder.rotation.z = -0.6 - ease(x) * 0.7;
        e.art.arm.elbow.rotation.z = 1.0 - ease(x) * 0.6;
      }
      if (on && !rm) e.spinners.forEach((o) => { o.rotation.y += dt * 0.6; });
      if (Math.abs(e.explode - (on ? 1 : 0)) > 0.002 || Math.abs(e.rotTarget - e.rot) > 0.002) busy = true;
    });
    gallery.lights.forEach((l) => { l.intensity += ((examined ? 1.5 : 10) - l.intensity) * Math.min(1, dt * 3); });

    // Transmission beacon: a slow pulse.
    tx.beacon.material.emissiveIntensity = rm ? 2 : 1.4 + Math.max(0, Math.sin(idleT * 1.6)) * 2.2;

    // Scans
    scans.forEach((S) => {
      const u = S.lines.material.uniforms;
      if (S.t < 0) { u.uFade.value = 0; S.lines.visible = false; return; }
      S.lines.visible = true;
      S.t += dt / S.dur;
      u.uScanY.value = S.top + (S.bottom - S.top) * ease(clamp(S.t));
      u.uFade.value = S.t < 1 ? 1 : Math.max(0, 1 - (S.t - 1) * 2.5);
      if (S.t > 1.4) S.t = -1;
    });

    // Labels
    const settled = examined ? Math.abs(cur.pos.distanceTo(want.pos)) < 0.6 : Math.abs(camT - lvl) < 0.06 && cur.pos.distanceTo(want.pos) < 1.2;
    let group = null;
    if (examined) group = "exhibit:" + examined;
    else if (lvl === 0) group = open > 0.6 ? "core" : null;
    else if (lvl >= 1 && lvl <= 4) group = "l" + lvl;
    else if (lvl === 6) group = "overview";
    labelList.forEach((L) => {
      let show = settled && L.group === group;
      if (show) {
        L.obj.getWorldPosition(tmp);
        tmp.project(camera);
        show = tmp.z < 1 && Math.abs(tmp.x) < 0.98 && Math.abs(tmp.y) < 0.95;
        if (show) {
          const tr = "translate3d(" + Math.round((tmp.x * 0.5 + 0.5) * w - 4) + "px," + Math.round((-tmp.y * 0.5 + 0.5) * h - 10) + "px,0)";
          if (tr !== L.tr) { L.tr = tr; L.el.style.transform = tr; }
        }
      }
      if (show !== L.on) { L.on = show; L.el.classList.toggle("is-on", show); }
    });
    exhibitLabels.forEach((L, i) => L.el.classList.toggle("label--hot", hovered === exhibits[i].id));

    // Render every frame while something moves; otherwise about 30 times a second
    // (and not at all under reduced motion, where nothing idles).
    if (moving || drag || scans.some((S) => S.t >= 0) || Math.abs(exposureTarget - exposure) > 0.01) busy = true;
    idleAcc += dt;
    const render = busy || (!rm && idleAcc >= 1 / 30) || needsRender;
    busy = false; needsRender = false;
    watch(dt, render);
    if (!render) return;
    idleAcc = 0;
    if (composer && tier === "high") composer.render(); else renderer.render(scene, camera);
  }
  let busy = true, needsRender = true, idleAcc = 0, snapCam = false, examinedEx = null;
  exhibits.forEach((e) => { e.spinners = []; e.art.group.traverse((o) => { if (o.userData.spin) e.spinners.push(o); }); });
  addEventListener("resize", () => { needsRender = true; });
  document.addEventListener("visibilitychange", () => { clock.getDelta(); needsRender = true; });
  try { await renderer.compileAsync(scene, camera); } catch (e) { /* older drivers: compile on first frame */ }
  requestAnimationFrame(frame);

  /* ---------- public API ---------- */
  return {
    setProgress(p) { progress = clamp(p, 0, KEYS.length - 1); needsRender = true; },
    examine(id) {
      examined = id && exhibits.some((e) => e.id === id) ? id : null;
      examinedEx = examined ? exhibits.find((e) => e.id === examined) : null;
      // Coming from another level, cut instead of flying through the floors.
      if (examinedEx && cur.pos.distanceTo(sp(2, 0, 3, 8)) > 12) snapCam = true;
      hovered = null; needsRender = true;
    },
    rotateExhibit(dir) {
      const e = exhibits.find((x) => x.id === examined);
      if (e) e.rotTarget += dir * Math.PI / 4;
    },
    onLevelReveal(level, instant) {
      if (level >= 1 && level <= 5) visited[level] = true;
      if (instant) return;
      if (level === 3) runScan(diagScan);
      if (level === 6) runScan(facilityScan);
    },
    introReveal(done) {
      exposureTarget = 1.2;
      if (done) exposure = Math.max(exposure, 0.6);
    },
    setLanguage(l) { lang = l; labelList.forEach((L) => { L.span.textContent = L.textFn(); }); }
  };
}
