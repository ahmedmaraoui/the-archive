/* THE ARCHIVE: procedural 3D world.
   Everything is built from code (no model files), so it loads fast and
   every object can be tied to real content. Units are roughly metres. */
import * as THREE from "three";

export const LAYOUT = {
  stationRadius: 13,
  levelDepth: 9,
  // Angle of each station around the central shaft, levels 1..5.
  angles: [0.35, -0.95, -2.25, -3.55, -4.85]
};

/* ---------- procedural textures ---------- */
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}

function concreteTexture() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#5a5b5c"; g.fillRect(0, 0, w, h);
    const img = g.getImageData(0, 0, w, h); const d = img.data;
    for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 34; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    g.putImageData(img, 0, 0);
    for (let i = 0; i < 40; i++) { // stains and wear
      const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 90;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(20,20,20,0.16)"); gr.addColorStop(1, "rgba(20,20,20,0)");
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.strokeStyle = "rgba(0,0,0,0.12)"; // formwork seams
    for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  }, [2, 2]);
}

function markingTexture(lines, opts = {}) {
  return canvasTex(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = opts.color || "rgba(236,230,218,0.75)";
    g.font = "600 64px 'IBM Plex Mono', monospace";
    g.fillText(lines[0] || "", 24, 96);
    g.font = "400 30px 'IBM Plex Mono', monospace";
    g.fillText(lines[1] || "", 24, 150);
    g.fillStyle = opts.accent || "rgba(163,32,44,0.9)";
    for (let i = 0; i < 9; i++) g.fillRect(24 + i * 26, 190, 14, 30); // hazard ticks
    g.strokeStyle = opts.color || "rgba(236,230,218,0.6)"; g.lineWidth = 3;
    g.strokeRect(6, 6, w - 12, h - 12);
  });
}

function gridTexture(color, bg, step) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = color; g.lineWidth = 1;
    for (let x = 0; x <= w; x += step) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, h); g.stroke(); }
    for (let y = 0; y <= h; y += step) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(w, y + 0.5); g.stroke(); }
  }, [1, 1]);
}

function screenTexture(kind) {
  return canvasTex(512, 320, (g, w, h) => {
    g.fillStyle = "#0b0c0d"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(216,164,68,0.85)"; g.lineWidth = 2;
    if (kind === "wave") {
      for (let r = 0; r < 4; r++) {
        g.beginPath();
        for (let x = 0; x < w; x += 4) {
          const y = 50 + r * 70 + Math.sin(x * 0.05 + r) * 12 * Math.sin(x * 0.011 + r * 2);
          if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
      }
    } else {
      g.fillStyle = "rgba(216,164,68,0.85)";
      g.font = "500 26px 'IBM Plex Mono', monospace";
      ["CH-05  LINK STANDBY", "ENC  ENABLED", "AWAITING TRANSMISSION"].forEach((s, i) => g.fillText(s, 24, 60 + i * 44));
      g.fillStyle = "rgba(163,32,44,0.95)"; g.fillRect(24, 230, 120, 10);
    }
  });
}

/* ---------- materials ---------- */
export function createMaterials() {
  const concreteMap = concreteTexture();
  const M = {
    concrete: new THREE.MeshStandardMaterial({ color: 0x8c8c8a, map: concreteMap, roughness: 0.95, metalness: 0 }),
    concreteDark: new THREE.MeshStandardMaterial({ color: 0x4a4b4c, map: concreteMap, roughness: 0.97, metalness: 0 }),
    graphite: new THREE.MeshStandardMaterial({ color: 0x2b2f33, roughness: 0.42, metalness: 0.85 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x9aa1a7, roughness: 0.28, metalness: 1 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.5, metalness: 0.9 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xa9bcc8, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.4, clearcoat: 1 }),
    smoked: new THREE.MeshPhysicalMaterial({ color: 0x1d262c, roughness: 0.12, metalness: 0.2, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.2 }),
    red: new THREE.MeshStandardMaterial({ color: 0x1a0204, emissive: 0x8f1a26, emissiveIntensity: 1.0 }),
    amber: new THREE.MeshStandardMaterial({ color: 0x1a1204, emissive: 0xd8a444, emissiveIntensity: 2.0 }),
    cold: new THREE.MeshStandardMaterial({ color: 0x0c0e10, emissive: 0xdce6ee, emissiveIntensity: 2.4 }),
    bone: new THREE.MeshStandardMaterial({ color: 0xd9d3c7, roughness: 0.85, metalness: 0 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xcfc9bc, roughness: 0.9, metalness: 0, side: THREE.DoubleSide }),
    edge: new THREE.LineBasicMaterial({ color: 0xece6da, transparent: true, opacity: 0.45 }),
    edgeRed: new THREE.LineBasicMaterial({ color: 0xb3202e, transparent: true, opacity: 0.55 })
  };
  M.solar = new THREE.MeshStandardMaterial({ color: 0x223040, map: gridTexture("rgba(170,190,210,0.5)", "#0d1520", 32), roughness: 0.25, metalness: 0.6 });
  M.waveScreen = new THREE.MeshBasicMaterial({ map: screenTexture("wave"), toneMapped: false });
  M.txScreen = new THREE.MeshBasicMaterial({ map: screenTexture("tx"), toneMapped: false });
  M.tableGrid = new THREE.MeshBasicMaterial({ map: gridTexture("rgba(220,230,238,0.35)", "rgba(0,0,0,0)", 16), transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false });
  return M;
}

// Additive light cone: brighter at the source, fading along its length.
export function lightConeMaterial(color, strength = 0.35) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: strength } },
    vertexShader: "varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
    fragmentShader: "uniform vec3 uColor; uniform float uStrength; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float fall=pow(vUv.y,1.6); float rim=pow(abs(dot(vN,vV)),1.4); gl_FragColor=vec4(uColor, fall*rim*uStrength); }",
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
}

// Wireframe revealed only inside a moving scan band (signature moment).
export function scanLineMaterial(color) {
  return new THREE.ShaderMaterial({
    uniforms: { uScanY: { value: -9999 }, uBand: { value: 1.4 }, uColor: { value: new THREE.Color(color) }, uFade: { value: 0 } },
    vertexShader: "varying float vY; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vY=w.y; gl_Position=projectionMatrix*viewMatrix*w; }",
    fragmentShader: "uniform float uScanY; uniform float uBand; uniform vec3 uColor; uniform float uFade; varying float vY; void main(){ float d=vY-uScanY; float a=smoothstep(uBand,0.0,abs(d)); float trail=d>0.0?exp(-d*0.45)*0.35:0.0; float alpha=max(a,trail)*uFade; if(alpha<0.01) discard; gl_FragColor=vec4(uColor,alpha); }",
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
}

/* ---------- small builders ---------- */
function add(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function box(parent, w, h, d, mat, x, y, z) { return add(parent, new THREE.BoxGeometry(w, h, d), mat, x, y, z); }
function edges(mesh, mat, threshold = 20) {
  const l = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, threshold), mat);
  mesh.add(l);
  return l;
}
function anchor(parent, key, x, y, z) {
  const o = new THREE.Object3D();
  o.position.set(x, y, z);
  o.userData.anchor = key;
  parent.add(o);
  return o;
}
function decal(parent, tex, w, h, x, y, z, rx = -Math.PI / 2) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.7 }));
  m.position.set(x, y, z); m.rotation.x = rx;
  parent.add(m);
  return m;
}
function cone(parent, radius, height, color, strength, x, y, z) {
  const geo = new THREE.ConeGeometry(radius, height, 32, 1, true);
  geo.translate(0, -height / 2, 0); // apex at the source
  const m = new THREE.Mesh(geo, lightConeMaterial(color, strength));
  m.position.set(x, y, z);
  // uv.y is 1 at the apex for ConeGeometry, so the cone fades away from the light.
  parent.add(m);
  return m;
}
function spot(parent, color, intensity, x, y, z, tx, ty, tz, angle = 0.5) {
  const s = new THREE.SpotLight(color, intensity, 16, angle, 0.6, 1.6);
  s.position.set(x, y, z);
  s.target.position.set(tx, ty, tz);
  parent.add(s); parent.add(s.target);
  return s;
}
function tube(parent, points, radius, mat, seg = 48) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  return add(parent, new THREE.TubeGeometry(curve, seg, radius, 8, false), mat);
}

/* ---------- the archive core ---------- */
export function buildCore(M, q) {
  const core = new THREE.Group();
  core.name = "core";
  const seg = q.high ? 48 : 28;

  // Heart: an illuminated component inside everything else.
  const heart = add(core, new THREE.IcosahedronGeometry(0.42, 1), new THREE.MeshStandardMaterial({ color: 0x150d02, emissive: 0xd8a444, emissiveIntensity: 2.6, flatShading: true }));
  const heartWire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.62, 1)), new THREE.LineBasicMaterial({ color: 0xdce6ee, transparent: true, opacity: 0.35 }));
  core.add(heartWire);

  // Glass compartments, each holding a lit component.
  const compartments = [];
  // One compartment per facility level (01..05); each lights up once visited.
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
    const g = new THREE.Group();
    g.position.set(Math.cos(a) * 0.95, ((i % 2) - 0.5) * 0.35, Math.sin(a) * 0.95);
    g.lookAt(0, g.position.y, 0);
    add(g, new THREE.CylinderGeometry(0.15, 0.15, 0.62, 20, 1, true), M.glass);
    const capMat = M.darkSteel;
    add(g, new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), capMat, 0, 0.32, 0);
    add(g, new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), capMat, 0, -0.32, 0);
    const lamp = add(g, new THREE.BoxGeometry(0.09, 0.22, 0.09), M.cold.clone());
    lamp.material.emissiveIntensity = 1.2;
    g.userData.lamp = lamp;
    g.userData.home = g.position.clone();
    g.userData.dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    core.add(g);
    compartments.push(g);
  }

  // Interlocking metal shells (four segments) that separate in the exploded view.
  const shells = [];
  for (let i = 0; i < 4; i++) {
    const geo = new THREE.SphereGeometry(1.32, seg, Math.round(seg / 2), i * Math.PI / 2 + 0.06, Math.PI / 2 - 0.12, 0.18, Math.PI - 0.36);
    const m = add(core, geo, M.graphite);
    m.material = M.graphite.clone(); m.material.side = THREE.DoubleSide;
    edges(m, new THREE.LineBasicMaterial({ color: 0x5a6168, transparent: true, opacity: 0.5 }), 40);
    const mid = i * Math.PI / 2 + Math.PI / 4;
    m.userData.dir = new THREE.Vector3(Math.cos(mid), 0, -Math.sin(mid));
    shells.push(m);
  }
  // Polar caps
  const capTop = add(core, new THREE.CylinderGeometry(0.42, 0.55, 0.22, seg), M.steel, 0, 1.3, 0);
  const capBot = add(core, new THREE.CylinderGeometry(0.55, 0.42, 0.22, seg), M.steel, 0, -1.3, 0);
  add(capTop, new THREE.TorusGeometry(0.3, 0.02, 8, seg), M.red, 0, 0.12, 0).rotation.x = Math.PI / 2;

  // Precision rings with tick markings.
  const rings = [];
  [[1.72, 0.3], [1.95, -0.5]].forEach(([r, tilt], i) => {
    const ring = new THREE.Group();
    add(ring, new THREE.TorusGeometry(r, 0.025, 8, seg * 2), M.steel).rotation.x = Math.PI / 2;
    const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.06, 0.05), i === 0 ? M.amber : M.bone, 90);
    const d = new THREE.Object3D();
    for (let k = 0; k < 90; k++) {
      const a = (k / 90) * Math.PI * 2;
      d.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      d.rotation.y = -a;
      d.scale.y = k % 10 === 0 ? 2.2 : 1;
      d.updateMatrix();
      ticks.setMatrixAt(k, d.matrix);
    }
    ring.add(ticks);
    ring.rotation.z = tilt;
    core.add(ring);
    rings.push(ring);
  });

  const light = new THREE.PointLight(0xd8a444, 6, 9, 1.8);
  core.add(light);

  return { group: core, heart, heartWire, shells, compartments, rings, capTop, capBot, light };
}

/* ---------- containment chamber around the core ---------- */
export function buildChamber(M, q) {
  const g = new THREE.Group();
  const seg = q.high ? 64 : 32;
  const R = 2.7, H = 5.4;
  add(g, new THREE.CylinderGeometry(R, R, H, seg, 1, true), M.glass);
  [H / 2, -H / 2].forEach((y) => {
    add(g, new THREE.TorusGeometry(R, 0.09, 10, seg), M.graphite, 0, y, 0).rotation.x = Math.PI / 2;
    add(g, new THREE.CylinderGeometry(R + 0.6, R + 0.6, 0.35, seg), M.concreteDark, 0, y + (y > 0 ? 0.3 : -0.3), 0);
  });
  for (let i = 0; i < 8; i++) { // reinforcing posts with clearance lights
    const a = (i / 8) * Math.PI * 2;
    const post = box(g, 0.14, H, 0.14, M.graphite, Math.cos(a) * (R + 0.08), 0, Math.sin(a) * (R + 0.08));
    post.rotation.y = -a;
    if (i % 2 === 0) box(g, 0.05, 0.3, 0.05, M.red, Math.cos(a) * (R + 0.17), H / 2 - 0.6, Math.sin(a) * (R + 0.17));
  }
  // Examination light above the core
  const s = spot(g, 0xdce6ee, 30, 0, H / 2 + 0.2, 0, 0, 0, 0, 0.42);
  const beam = cone(g, 1.25, H - 0.6, 0xdce6ee, 0.18, 0, H / 2, 0);
  // Cables from the core to the ceiling ring
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    tube(g, [[Math.cos(a) * 0.4, 1.35, Math.sin(a) * 0.4], [Math.cos(a) * 1.1, 2.1, Math.sin(a) * 1.1], [Math.cos(a) * 2.2, 2.6, Math.sin(a) * 2.2]], 0.035, M.darkSteel, 24);
  }
  decal(g, markingTexture(["LVL 00", "CONTAINMENT"]), 1.6, 0.8, 0, -H / 2 - 0.11, R + 0.1);
  return { group: g, spot: s, beam };
}

/* ---------- central shaft linking every level ---------- */
export function buildShaft(M, q, levels) {
  const g = new THREE.Group();
  const bottom = -LAYOUT.levelDepth * levels - 6;
  const column = add(g, new THREE.CylinderGeometry(0.05, 0.05, -bottom, 8), M.cold, 0, bottom / 2 - 2.7, 0);
  column.material = M.cold.clone(); column.material.emissiveIntensity = 1.2;
  for (let i = 0; i < 4; i++) { // structural columns
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    box(g, 0.22, -bottom, 0.22, M.graphite, Math.cos(a) * 3.3, bottom / 2 - 2.7, Math.sin(a) * 3.3);
  }
  // Cable bundle spiralling down
  const pts = [];
  for (let k = 0; k <= 40; k++) { const y = -2.7 + (bottom + 2.7) * (k / 40); const a = k * 0.5; pts.push([Math.cos(a) * 1.1, y, Math.sin(a) * 1.1]); }
  tube(g, pts, 0.06, M.darkSteel, 200);
  return g;
}

/* ---------- a station module (one per level) ---------- */
function stationBase(M, level, title) {
  const g = new THREE.Group();
  const floor = box(g, 10, 0.4, 8, M.concrete, 0, -0.2, 0);
  floor.material = M.concrete;
  box(g, 10.2, 0.06, 0.1, M.steel, 0, 0.01, 4.02); // front edge marker
  // Smoked-glass back wall between two concrete pillars
  add(g, new THREE.PlaneGeometry(8, 4.6), M.smoked, 0, 2.3, -3.9);
  box(g, 0.6, 5, 0.6, M.concrete, -4.7, 2.3, -3.7);
  box(g, 0.6, 5, 0.6, M.concrete, 4.7, 2.3, -3.7);
  box(g, 10, 0.5, 0.6, M.concreteDark, 0, 4.9, -3.7);
  // Ceiling rig
  box(g, 7, 0.08, 0.08, M.graphite, 0, 4.4, 0);
  box(g, 0.08, 0.08, 7, M.graphite, -3.5, 4.4, 0.4);
  box(g, 0.08, 0.08, 7, M.graphite, 3.5, 4.4, 0.4);
  decal(g, markingTexture(["LVL 0" + level, title]), 2.8, 1.4, -3.2, 0.02, 2.6);
  // Hidden infrastructure inside the walls and floor: only the scan shows it.
  const hidden = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 9.6, 8), M.darkSteel);
    p.rotation.z = Math.PI / 2; p.position.set(0, -0.12 - i * 0.02, -3 + i * 1.9);
    hidden.add(p);
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.6, 8), M.darkSteel);
    v.position.set(-4.7 + (i % 2) * 9.4, 2.3, -3.6 + (i > 1 ? 0.25 : -0.25));
    hidden.add(v);
  }
  const box2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 0.3), M.darkSteel);
  box2.position.set(2.4, 3.2, -3.95); hidden.add(box2);
  hidden.visible = false; // drawn only as wireframe during a scan
  g.add(hidden);
  g.userData.hidden = hidden;
  return g;
}

export function placeStation(group, level) {
  const a = LAYOUT.angles[level - 1];
  const R = LAYOUT.stationRadius;
  group.position.set(Math.sin(a) * R, -LAYOUT.levelDepth * level, Math.cos(a) * R);
  group.rotation.y = a;
}

// Walkway from the shaft to a station.
export function buildBridge(M, level) {
  const g = new THREE.Group();
  const a = LAYOUT.angles[level - 1];
  const len = LAYOUT.stationRadius - 4 - 3.3;
  const deck = box(g, 1.6, 0.18, len, M.graphite, 0, -0.3, 3.3 + len / 2);
  deck.material = M.graphite;
  box(g, 0.04, 0.04, len, M.steel, -0.78, -0.18, 3.3 + len / 2);
  box(g, 0.04, 0.04, len, M.steel, 0.78, -0.18, 3.3 + len / 2);
  add(g, new THREE.TorusGeometry(3.4, 0.08, 8, 48), M.graphite, 0, -0.3, 0).rotation.x = Math.PI / 2;
  g.position.y = -LAYOUT.levelDepth * level;
  g.rotation.y = a;
  return g;
}

/* Level 01: forensic scanning table */
export function buildIdentityStation(M, photoTex) {
  const g = stationBase(M, 1, "IDENTITY");
  const table = new THREE.Group(); table.position.set(0.6, 0, 0.6); g.add(table);
  box(table, 3.6, 0.12, 2.0, M.graphite, 0, 1.0, 0);
  [[-1.65, -0.85], [1.65, -0.85], [-1.65, 0.85], [1.65, 0.85]].forEach(([x, z]) => box(table, 0.1, 1.0, 0.1, M.darkSteel, x, 0.5, z));
  const top = add(table, new THREE.PlaneGeometry(3.4, 1.8), M.tableGrid, 0, 1.065, 0); top.rotation.x = -Math.PI / 2;
  const glow = add(table, new THREE.PlaneGeometry(3.4, 1.8), new THREE.MeshBasicMaterial({ color: 0xdce6ee, transparent: true, opacity: 0.08, toneMapped: false }), 0, 1.062, 0);
  glow.rotation.x = -Math.PI / 2;
  // Subject record: the photograph and file sheets on the table
  const photo = add(table, new THREE.PlaneGeometry(0.75, 0.75), new THREE.MeshStandardMaterial({ map: photoTex, roughness: 0.6 }), -0.7, 1.075, 0.05);
  photo.rotation.set(-Math.PI / 2, 0, 0.08);
  for (let i = 0; i < 3; i++) {
    const sheet = add(table, new THREE.PlaneGeometry(0.62, 0.86), M.paper, 0.35 + i * 0.12, 1.07 + i * 0.003, -0.05 + i * 0.05);
    sheet.rotation.set(-Math.PI / 2, 0, -0.12 + i * 0.1);
  }
  const tag = box(table, 0.22, 0.01, 0.08, M.red, -0.7, 1.08, 0.48); tag.rotation.y = 0.08;
  // Moving scan bar with its light sheet
  const scanner = new THREE.Group(); table.add(scanner);
  box(scanner, 0.08, 0.06, 2.1, M.cold, 0, 2.3, 0);
  box(scanner, 0.16, 0.12, 2.3, M.graphite, 0, 2.38, 0);
  const sheetGeo = new THREE.PlaneGeometry(1.2, 2.0); sheetGeo.rotateY(Math.PI / 2); sheetGeo.translate(0, -0.6, 0);
  const sheetMat = lightConeMaterial(0xdce6ee, 0.0);
  sheetMat.fragmentShader = "uniform vec3 uColor; uniform float uStrength; varying vec2 vUv; void main(){ gl_FragColor=vec4(uColor, pow(vUv.y,2.0)*0.28); }";
  const beam = add(scanner, sheetGeo, sheetMat, 0, 2.27, 0);
  beam.scale.set(1, 1.05, 1);
  const s = spot(scanner, 0xdce6ee, 14, 0, 2.25, 0, 0, 1, 0, 0.6);
  box(table, 0.12, 1.5, 0.12, M.graphite, -1.8, 1.75, -1.05); // rail posts
  box(table, 0.12, 1.5, 0.12, M.graphite, 1.8, 1.75, -1.05);
  box(table, 3.72, 0.1, 0.1, M.graphite, 0, 2.5, -1.05);
  const key = spot(g, 0xece6da, 18, -3, 4.2, 3, 0.6, 1, 0.6, 0.5);
  const a = anchor(table, "record", -0.7, 1.15, 0.05);
  return { group: g, scanner, scanSpot: s, anchors: { record: a }, lights: [key, s] };
}

/* Level 02: containment gallery with three exhibits */
export function buildGalleryStation(M) {
  const g = stationBase(M, 2, "GALLERY");
  const slots = [
    { x: -3.1, h: 0.95, w: 2.6, d: 1.5, ch: 1.5 },
    { x: 0.1, h: 1.2, w: 1.7, d: 1.3, ch: 1.6 },
    { x: 3.1, h: 0.85, w: 1.9, d: 1.5, ch: 1.4 }
  ];
  const plinths = slots.map((s) => {
    const p = new THREE.Group(); p.position.set(s.x, 0, 0.3); g.add(p);
    box(p, s.w, s.h, s.d, M.concreteDark, 0, s.h / 2, 0);
    box(p, s.w + 0.04, 0.04, s.d + 0.04, M.graphite, 0, s.h, 0);
    const caseMesh = box(p, s.w - 0.1, s.ch, s.d - 0.1, M.glass, 0, s.h + s.ch / 2 + 0.02, 0);
    edges(caseMesh, M.edge, 30);
    box(p, 0.3, 0.06, 0.02, M.red, -s.w / 2 + 0.3, s.h - 0.15, s.d / 2 + 0.01); // exhibit tag
    const light = spot(p, 0xece6da, 6, 0, 4.2, 0.6, 0, s.h, 0, 0.32);
    const beam = cone(p, 0.95, 4.2 - s.h - 0.1, 0xece6da, 0.06, 0, 4.2, 0.4);
    const mount = new THREE.Group(); mount.position.set(0, s.h + 0.04, 0); p.add(mount);
    const hit = box(p, s.w, s.h + s.ch + 0.2, s.d, new THREE.MeshBasicMaterial({ visible: false }), 0, (s.h + s.ch) / 2, 0);
    caseMesh.userData.homeY = caseMesh.position.y;
    caseMesh.userData.lift = s.ch * 0.9;
    return { group: p, mount, light, beam, top: s.h, caseMesh, hit, caseTop: s.h + s.ch };
  });
  const key = spot(g, 0xece6da, 10, 0, 4.3, 3.5, 0, 0.8, 0, 0.9);
  return { group: g, plinths, lights: [key] };
}

/* Exhibit artifacts. Each returns its parts with an explode offset and labelled anchors. */
function explodePart(obj, x, y, z) { obj.userData.home = obj.position.clone(); obj.userData.explode = new THREE.Vector3(x, y, z); return obj; }

export function buildVehicle(M) {
  const g = new THREE.Group();
  const parts = [];
  const shape = new THREE.Shape();
  [[-1.1, 0.2], [-1.1, 0.46], [-0.82, 0.54], [-0.45, 0.8], [0.35, 0.8], [0.72, 0.54], [1.12, 0.48], [1.12, 0.2]].forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  shape.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.84, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
  bodyGeo.translate(0, 0, -0.42);
  const body = add(g, bodyGeo, M.glass);
  edges(body, M.edge, 25);
  parts.push(explodePart(body, 0, 0.5, 0));
  [[-0.7, 0.45], [0.75, 0.45], [-0.7, -0.45], [0.75, -0.45]].forEach(([x, z]) => {
    const w = add(g, new THREE.CylinderGeometry(0.2, 0.2, 0.14, 24), M.darkSteel, x, 0.2, z);
    w.rotation.x = Math.PI / 2;
    add(w, new THREE.CylinderGeometry(0.1, 0.1, 0.15, 12), M.steel);
    parts.push(explodePart(w, 0, 0, Math.sign(z) * 0.28));
  });
  // In-vehicle network: CAN FD bus, STM32 ECUs, security gateway, Raspberry Pi 5
  tube(g, [[-0.9, 0.33, 0], [-0.45, 0.33, 0.16], [0, 0.33, 0], [0.45, 0.33, -0.16], [0.92, 0.33, 0]], 0.014, M.red, 40);
  [[-0.88, 0], [-0.4, 0.17], [0.46, -0.17], [0.9, 0]].forEach(([x, z]) => {
    box(g, 0.15, 0.05, 0.11, M.graphite, x, 0.36, z);
    box(g, 0.03, 0.012, 0.03, M.amber, x + 0.04, 0.39, z);
  });
  const gw = box(g, 0.22, 0.1, 0.18, M.darkSteel, 0, 0.37, 0);
  edges(gw, M.edgeRed, 10);
  const pi = box(g, 0.17, 0.035, 0.12, M.graphite, -0.15, 0.56, 0);
  box(g, 0.03, 0.01, 0.03, M.cold, -0.1, 0.58, 0.03);
  tube(g, [[0, 0.42, 0], [-0.06, 0.5, 0], [-0.15, 0.55, 0]], 0.008, M.amber, 12);
  return { group: g, parts, anchors: {
    bus: anchor(g, "bus", 0.62, 0.34, -0.1), ecu: anchor(g, "ecu", -0.88, 0.4, 0),
    gateway: anchor(g, "gateway", 0, 0.44, 0), pi: anchor(g, "pi", -0.15, 0.6, 0)
  }, scale: 1 };
}

export function buildLayers(M) {
  const g = new THREE.Group();
  const parts = [];
  const order = ["docs", "ai", "auth", "users"];
  const anchors = {};
  order.forEach((key, i) => {
    const layer = new THREE.Group(); layer.position.y = 0.2 + i * 0.28; g.add(layer);
    const plate = add(layer, new THREE.BoxGeometry(1.25, 0.035, 0.85), M.glass);
    edges(plate, key === "auth" ? M.edgeRed : M.edge, 10);
    if (key === "users") {
      [-0.2, 0.2].forEach((x) => { add(layer, new THREE.CylinderGeometry(0.05, 0.06, 0.14, 12), M.bone, x, 0.09, 0); add(layer, new THREE.SphereGeometry(0.045, 12, 8), M.bone, x, 0.2, 0); });
    } else if (key === "auth") {
      add(layer, new THREE.TorusGeometry(0.11, 0.022, 8, 24), M.red, 0, 0.13, 0);
      box(layer, 0.2, 0.14, 0.06, M.darkSteel, 0, 0.06, 0);
    } else if (key === "docs") {
      for (let k = 0; k < 3; k++) { const s = add(layer, new THREE.PlaneGeometry(0.28, 0.36), M.paper, -0.1 + k * 0.1, 0.03 + k * 0.006, k * 0.03); s.rotation.x = -Math.PI / 2; s.rotation.z = -0.15 + k * 0.12; }
    } else {
      const ai = add(layer, new THREE.IcosahedronGeometry(0.09, 0), M.amber, 0, 0.12, 0);
      const w = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.15, 1)), M.edge); w.position.y = 0.12; layer.add(w);
      ai.userData.spin = true; w.userData.spin = true;
    }
    parts.push(explodePart(layer, 0, i * 0.22, 0));
    anchors[key] = anchor(layer, key, 0.66, 0.03, 0.2);
  });
  // Connecting conduit through the stack
  add(g, new THREE.CylinderGeometry(0.012, 0.012, 1.0, 6), M.amber, -0.5, 0.62, -0.3);
  return { group: g, parts, anchors, scale: 1 };
}

export function buildRobot(M) {
  const g = new THREE.Group();
  const parts = [];
  box(g, 0.9, 0.2, 0.56, M.graphite, 0, 0.3, 0);
  [[-0.32, 0.36], [0.32, 0.36], [-0.32, -0.36], [0.32, -0.36]].forEach(([x, z]) => {
    const w = new THREE.Group(); w.position.set(x, 0.2, z); g.add(w);
    const tyre = add(w, new THREE.TorusGeometry(0.15, 0.06, 10, 24), M.darkSteel);
    tyre.rotation.y = Math.PI / 2; tyre.rotation.x = 0; tyre.lookAt(x, 0.2, z * 3);
    const hub = add(w, new THREE.CylinderGeometry(0.1, 0.1, 0.1, 16), M.steel); hub.rotation.x = Math.PI / 2;
    parts.push(explodePart(w, 0, 0, Math.sign(z) * 0.25));
  });
  // Head with an expressive face (the ESP32 emotional robot)
  const head = new THREE.Group(); head.position.set(0.18, 0.62, 0); g.add(head);
  box(head, 0.4, 0.34, 0.36, M.bone, 0, 0, 0);
  const face = add(head, new THREE.PlaneGeometry(0.28, 0.2), new THREE.MeshStandardMaterial({ color: 0x07080a, roughness: 0.3 }), 0.201, 0.01, 0);
  face.rotation.y = Math.PI / 2;
  [-0.06, 0.06].forEach((z) => { const e = add(head, new THREE.CircleGeometry(0.03, 16), M.amber, 0.203, 0.04, z); e.rotation.y = Math.PI / 2; });
  const mouth = add(head, new THREE.TorusGeometry(0.045, 0.007, 6, 16, Math.PI), M.amber, 0.203, -0.03, 0); mouth.rotation.set(0, Math.PI / 2, Math.PI);
  parts.push(explodePart(head, 0.05, 0.3, 0));
  // Antenna (MQTT link)
  const ant = new THREE.Group(); ant.position.set(0.05, 0.79, -0.1); head.add(ant); ant.position.set(-0.1, 0.17, -0.1);
  add(ant, new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), M.steel, 0, 0.15, 0);
  const tip = add(ant, new THREE.SphereGeometry(0.025, 12, 8), M.red, 0, 0.31, 0);
  // Solar panel on the back
  const solar = new THREE.Group(); solar.position.set(-0.28, 0.5, 0); g.add(solar);
  const panel = box(solar, 0.42, 0.02, 0.5, M.solar, 0, 0, 0); panel.rotation.z = 0.5;
  box(solar, 0.03, 0.18, 0.03, M.darkSteel, 0.05, -0.08, 0);
  parts.push(explodePart(solar, -0.15, 0.35, 0));
  // Articulated arm
  const shoulder = new THREE.Group(); shoulder.position.set(0.1, 0.45, 0.33); g.add(shoulder);
  add(shoulder, new THREE.SphereGeometry(0.05, 12, 8), M.steel);
  const upper = box(shoulder, 0.05, 0.26, 0.05, M.graphite, 0, 0.13, 0);
  const elbow = new THREE.Group(); elbow.position.set(0, 0.26, 0); shoulder.add(elbow);
  add(elbow, new THREE.SphereGeometry(0.04, 12, 8), M.steel);
  box(elbow, 0.04, 0.2, 0.04, M.graphite, 0, 0.1, 0);
  shoulder.rotation.z = -0.6; elbow.rotation.z = 1.0;
  parts.push(explodePart(shoulder, 0, 0, 0.18));
  // Line-follower sensor bar under the front
  const bar = box(g, 0.06, 0.03, 0.4, M.darkSteel, 0.47, 0.17, 0);
  for (let k = 0; k < 5; k++) box(g, 0.02, 0.012, 0.02, M.red, 0.49, 0.15, -0.16 + k * 0.08);
  return { group: g, parts, anchors: {
    face: anchor(head, "face", 0.2, 0.05, 0), solar: anchor(solar, "solar", 0, 0.08, 0.2),
    mqtt: anchor(ant, "mqtt", 0, 0.33, 0), wheels: anchor(g, "wheels", 0.32, 0.12, 0.44), line: anchor(g, "line", 0.5, 0.15, -0.18)
  }, arm: { shoulder, elbow }, beacon: tip, scale: 1 };
}

/* Level 03: diagnostic station with connected subsystems */
export function buildDiagnosticsStation(M, groups) {
  const g = stationBase(M, 3, "DIAGNOSTICS");
  const desk = new THREE.Group(); desk.position.set(0, 0, 1.8); g.add(desk);
  const top = box(desk, 3.8, 0.1, 1.0, M.graphite, 0, 0.95, 0); top.rotation.x = -0.18;
  box(desk, 3.6, 0.9, 0.7, M.darkSteel, 0, 0.45, -0.1);
  [-1.2, 0, 1.2].forEach((x) => {
    const sc = add(desk, new THREE.PlaneGeometry(1.05, 0.66), M.waveScreen, x, 1.55, -0.45);
    sc.rotation.x = -0.12;
    box(desk, 1.12, 0.72, 0.04, M.graphite, x, 1.55, -0.48).rotation.x = -0.12;
  });
  // Subsystem network above the desk: one hub per capability group
  const net = new THREE.Group(); net.position.set(0, 2.9, -0.6); g.add(net);
  const hubs = [];
  const linePts = [];
  const hubPos = groups.map((_, i) => new THREE.Vector3((i - (groups.length - 1) / 2) * 1.9, Math.sin(i * 1.7) * 0.35, Math.cos(i * 2.1) * 0.4));
  groups.forEach((count, i) => {
    const hub = add(net, new THREE.DodecahedronGeometry(0.2, 0), M.amber, hubPos[i].x, hubPos[i].y, hubPos[i].z);
    hubs.push(hub);
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2;
      const p = hubPos[i].clone().add(new THREE.Vector3(Math.cos(a) * 0.62, Math.sin(a) * 0.45, Math.sin(a * 2) * 0.2));
      add(net, new THREE.SphereGeometry(0.045, 10, 8), M.bone, p.x, p.y, p.z);
      linePts.push(hubPos[i].x, hubPos[i].y, hubPos[i].z, p.x, p.y, p.z);
    }
    if (i > 0) linePts.push(hubPos[i - 1].x, hubPos[i - 1].y, hubPos[i - 1].z, hubPos[i].x, hubPos[i].y, hubPos[i].z);
  });
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));
  net.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xd8a444, transparent: true, opacity: 0.55 })));
  const key = spot(g, 0xd8a444, 10, 0, 4.3, 2.5, 0, 1.6, 0, 0.8);
  const fill = spot(g, 0xdce6ee, 6, -3, 4.2, 3, 0, 1, 0, 0.6);
  return { group: g, net, hubs, anchors: hubs.map((h, i) => { const a = anchor(net, "hub" + i, h.position.x, h.position.y + 0.32, h.position.z); return a; }), lights: [key, fill] };
}

/* Level 04: archival wall with pulled evidence records */
export function buildWallStation(M, results) {
  const g = stationBase(M, 4, "ARCHIVE WALL");
  const wall = new THREE.Group(); wall.position.set(0, 0, -2.6); g.add(wall);
  box(wall, 8.8, 4.2, 0.4, M.darkSteel, 0, 2.2, -0.3);
  const cols = 11, rows = 6;
  const drawers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.72, 0.6, 0.5), M.graphite, cols * rows);
  const d = new THREE.Object3D();
  const pulled = [[2, 1], [6, 2], [4, 4], [8, 3]];
  let n = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    d.position.set((c - (cols - 1) / 2) * 0.78, 0.5 + r * 0.66, 0);
    d.updateMatrix(); drawers.setMatrixAt(n++, d.matrix);
  }
  wall.add(drawers);
  const handles = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.03, 0.03), M.steel, cols * rows);
  n = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { d.position.set((c - (cols - 1) / 2) * 0.78, 0.62 + r * 0.66, 0.27); d.updateMatrix(); handles.setMatrixAt(n++, d.matrix); }
  wall.add(handles);
  const anchors = [];
  results.slice(0, pulled.length).forEach((_, i) => {
    const [c, r] = pulled[i];
    const x = (c - (cols - 1) / 2) * 0.78, y = 0.5 + r * 0.66;
    const rec = box(wall, 0.72, 0.6, 0.9, M.steel, x, y, 0.55);
    rec.material = M.graphite;
    box(wall, 0.3, 0.12, 0.01, M.red, x, y + 0.12, 1.01);
    anchors.push(anchor(wall, "result" + i, x, y + 0.42, 1.0));
  });
  // Archive boxes on the floor
  [[-2.8, 1.2], [-2.2, 1.6], [2.9, 1.4]].forEach(([x, z], i) => { const b = box(g, 0.6, 0.4, 0.45, M.paper, x, 0.2 + (i === 1 ? 0.4 : 0), z); b.rotation.y = i * 0.3; });
  const key = spot(g, 0xece6da, 16, 0, 4.4, 3, 0, 2, -2.4, 0.75);
  const accent = spot(g, 0xc0283a, 4, 3.5, 4.2, 1.5, 1.5, 2, -2.2, 0.5);
  return { group: g, anchors, lights: [key, accent] };
}

/* Level 05: secure transmission station */
export function buildTransmissionStation(M) {
  const g = stationBase(M, 5, "TRANSMISSION");
  const desk = new THREE.Group(); desk.position.set(-1.2, 0, 1.2); g.add(desk);
  box(desk, 2.6, 0.9, 0.9, M.darkSteel, 0, 0.45, 0);
  const sc = add(desk, new THREE.PlaneGeometry(1.4, 0.85), M.txScreen, 0, 1.45, -0.2); sc.rotation.x = -0.15;
  box(desk, 1.5, 0.92, 0.05, M.graphite, 0, 1.45, -0.24).rotation.x = -0.15;
  for (let k = 0; k < 6; k++) box(desk, 0.12, 0.03, 0.12, k === 0 ? M.red : M.graphite, -1.0 + k * 0.22, 0.92, 0.25);
  const mast = new THREE.Group(); mast.position.set(2.6, 0, -1.2); g.add(mast);
  add(mast, new THREE.CylinderGeometry(0.08, 0.14, 4.0, 12), M.graphite, 0, 2.0, 0);
  const dish = add(mast, new THREE.SphereGeometry(0.9, 32, 12, 0, Math.PI * 2, 0, 0.9), M.steel, 0, 3.6, 0.2);
  dish.material = M.steel.clone(); dish.material.side = THREE.DoubleSide;
  dish.rotation.x = -1.1;
  add(mast, new THREE.CylinderGeometry(0.015, 0.015, 0.8, 6), M.steel, 0, 3.75, 0.55).rotation.x = -1.1;
  const beacon = add(mast, new THREE.SphereGeometry(0.07, 12, 8), M.red.clone(), 0, 4.1, 0);
  tube(g, [[2.6, 0.1, -1.2], [0, 0.05, -2], [-1.2, 0.1, 0.8]], 0.04, M.darkSteel, 24);
  const key = spot(g, 0xece6da, 12, -2, 4.3, 3, -1.2, 1, 1.2, 0.6);
  const rim = spot(g, 0xdce6ee, 8, 3, 4.4, 2, 2.6, 3, -1.2, 0.5);
  return { group: g, beacon, dish, lights: [key, rim] };
}

// Wire overlay of a group (used by the scan); includes the hidden infrastructure.
export function buildWire(group, color) {
  const mat = scanLineMaterial(color);
  const positions = [];
  const v = new THREE.Vector3();
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert();
  group.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry || o.material === undefined) return;
    if (o.material.blending === THREE.AdditiveBlending) return;
    const eg = new THREE.EdgesGeometry(o.geometry, 25);
    const pos = eg.attributes.position;
    const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m); positions.push(v.x, v.y, v.z); }
    eg.dispose();
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  group.add(lines);
  return lines;
}
