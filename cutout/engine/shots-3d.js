// True 3D experiment: a lit polygon-mesh island and lighthouse rendered with a perspective camera.
// WORLD: 1 unit = 10 cm. Sea level y=-22, rock top y=0, tower 280 units (28 m), keeper 17.5 units.
'use strict';
const K3 = { FD: 5200, L: (() => { const v = [.78, .2, -.5], m = Math.hypot(...v); return v.map(a => a / m); })(), FOG: [214, 126, 96], AMB: [.30, .27, .42], SUN: [1.0, .72, .5] };
const k3rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const k3sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const k3cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const k3norm = a => { const m = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / m, a[1] / m, a[2] / m]; };
function k3face(pts, col, ctr, o = {}) {
  let n = k3norm(k3cross(k3sub(pts[1], pts[0]), k3sub(pts[2], pts[0])));
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length, cz = pts.reduce((s, p) => s + p[2], 0) / pts.length;
  if (ctr && n[0] * (cx - ctr[0]) + n[1] * (cy - ctr[1]) + n[2] * (cz - ctr[2]) < 0) { n = [-n[0], -n[1], -n[2]]; }
  return Object.assign({ p: pts, c: typeof col === 'string' ? k3rgb(col) : col, n, m: [cx, cy, cz] }, o);
}
// tapered ring solid: n sides between rings (x,z,y0,r0) and (y1,r1); colorFn(i) picks side colour
function k3frustum(x, z, y0, y1, r0, r1, n, col, o = {}) {
  const fs = [], ctr = [x, (y0 + y1) / 2, z], rot = o.rot || 0;
  for (let i = 0; i < n; i++) {
    const a0 = rot + i / n * TAU, a1 = rot + (i + 1) / n * TAU;
    fs.push(k3face([[x + r0 * Math.cos(a0), y0, z + r0 * Math.sin(a0)], [x + r0 * Math.cos(a1), y0, z + r0 * Math.sin(a1)], [x + r1 * Math.cos(a1), y1, z + r1 * Math.sin(a1)], [x + r1 * Math.cos(a0), y1, z + r1 * Math.sin(a0)]], typeof col === 'function' ? col(i) : col, ctr, o));
  }
  if (o.cap) { const p = []; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; p.push([x + r1 * Math.cos(a), y1, z + r1 * Math.sin(a)]); } fs.push(k3face(p, o.cap, [x, y1 - 50, z], o)); }
  return fs;
}
function k3cone(x, z, y0, y1, r0, n, col, o = {}) {
  const fs = [], ctr = [x, y0 - 5, z];
  for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU; fs.push(k3face([[x + r0 * Math.cos(a0), y0, z + r0 * Math.sin(a0)], [x + r0 * Math.cos(a1), y0, z + r0 * Math.sin(a1)], [x, y1, z]], col, ctr, o)); }
  return fs;
}
// a rock mound: rings from the water up to a flat top. R radius, h height above y=0
function k3mound(x, z, R, h, seed, topCol, rockCol, plateau = .55) {
  const n = 14, rings = [[1, -22], [.9, -8 + h * .1], [plateau + .18, h * .7], [plateau, h]], pts = rings.map(([rk, y], r) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, j = 1 + (hash(seed + i * 3 + r) - .5) * (r === 3 ? .1 : .38); return [x + Math.cos(a) * R * rk * j, y + (r > 0 && r < 3 ? (hash(seed + i + 9 * r) - .5) * h * .25 : 0), z + Math.sin(a) * R * rk * j]; }));
  const fs = [], ctr = [x, -60, z];
  for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; fs.push(k3face([pts[r][i], pts[r][j], pts[r + 1][j], pts[r + 1][i]], r === 2 ? topCol : rockCol, ctr, { rock: 1 })); }
  fs.push(k3face(pts[3], topCol, [x, -60, z], { rock: 1 })); return fs;
}
let K3_SCENE = null;
function k3scene() {
  if (K3_SCENE) return K3_SCENE;
  const objs = [];
  // main island plateau (always drawn first)
  const base = { id: 'base', c: [0, -10, 0], first: true, faces: k3mound(0, 0, 130, 24, 3, '#3f6a34', '#5a5a66', .55) };
  base.faces.push(...k3frustum(0, 0, 0, 3, 74, 68, 20, '#6a6a60', { rock: 1 }));
  objs.push(base);
  for (const [x, z, R, h, s] of [[-135, -70, 44, 20, 11], [118, -110, 34, 14, 21], [150, 60, 52, 26, 31], [-110, 110, 40, 18, 41], [30, -170, 30, 10, 51]]) objs.push({ id: 'r' + s, c: [x, 0, z], faces: k3mound(x, z, R, h, s, '#4a5a3a', '#4a4a56', .4) });
  // tower
  const T = { id: 'tower', c: [0, 160, 0], faces: [] }, bandCol = i => '#e8e4da';
  const bands = 7, bh = 40;
  for (let b = 0; b < bands; b++) { const y0 = b * bh, y1 = y0 + bh, r = y => 34 - 15 * y / 280; T.faces.push(...k3frustum(0, 0, y0, y1, r(y0), r(y1), 16, b % 2 ? '#b8282c' : '#e8e4da', { tw: 1 })); }
  T.faces.push(...k3frustum(0, 0, 280, 286, 27, 27, 16, '#2a2a32', { cap: '#3a3a44' }));
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; T.faces.push(...k3frustum(25 * Math.cos(a), 25 * Math.sin(a), 286, 296, .9, .9, 4, '#14141a')); }
  T.faces.push(...k3frustum(0, 0, 296, 298, 25.5, 25.5, 16, '#2a2a32', { cap: '#2a2a32' }));
  T.faces.push(...k3frustum(0, 0, 286, 318, 14, 14, 12, '#ffe9a0', { lamp: 1 }));
  T.faces.push(...k3cone(0, 0, 318, 342, 17, 12, '#3a6a5a'));
  T.faces.push(...k3frustum(0, 0, 342, 352, .9, .9, 4, '#14141a'));
  objs.push(T);
  K3_SCENE = { objs, base, T };
  return K3_SCENE;
}
function k3shade(f, cam, lit) {
  if (f.em) { const dist = Math.hypot(f.m[0] - cam.pos[0], f.m[1] - cam.pos[1], f.m[2] - cam.pos[2]), fk = 1 - Math.exp(-dist / K3.FD); return [lerp(f.em[0], K3.FOG[0], fk), lerp(f.em[1], K3.FOG[1], fk), lerp(f.em[2], K3.FOG[2], fk)]; }
  const d = Math.max(0, f.n[0] * K3.L[0] + f.n[1] * K3.L[1] + f.n[2] * K3.L[2]);
  let r = f.c[0] * (K3.AMB[0] + K3.SUN[0] * d), g = f.c[1] * (K3.AMB[1] + K3.SUN[1] * d), b = f.c[2] * (K3.AMB[2] + K3.SUN[2] * d);
  if (f.lamp) { r = lerp(r * .3, 255, lit); g = lerp(g * .3, 232, lit); b = lerp(b * .4, 160, lit); }
  const dist = Math.hypot(f.m[0] - cam.pos[0], f.m[1] - cam.pos[1], f.m[2] - cam.pos[2]), fk = 1 - Math.exp(-dist / K3.FD);
  return [lerp(r, K3.FOG[0], fk), lerp(g, K3.FOG[1], fk), lerp(b, K3.FOG[2], fk)];
}
function k3poly(c, cam, pts, col, alpha, stroke) {
  const q = pts.map(([X, Y, Z]) => { const v = [X - cam.pos[0], Y - cam.pos[1], Z - cam.pos[2]]; return [p3dot(v, cam.r), p3dot(v, cam.u), p3dot(v, cam.f)]; });
  const out = [];
  for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], ina = a[2] >= P3.NEAR, inb = b[2] >= P3.NEAR; if (ina) out.push(a); if (ina !== inb) { const u = (P3.NEAR - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), P3.NEAR]); } }
  if (out.length < 3) return;
  c.beginPath(); out.forEach(([x, y, z], i) => { const X = 540 + P3.F * x / z, Y = 960 - P3.F * y / z; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath();
  c.globalAlpha = alpha; c.fillStyle = col; c.fill();
  if (stroke) { c.lineWidth = stroke; c.strokeStyle = 'rgba(8,10,22,.55)'; c.lineJoin = 'round'; c.stroke(); } c.globalAlpha = 1;
}
function k3sky(c, cam, t, night) {
  const hz = (() => { const h = [Math.sin(cam.yaw), 0, Math.cos(cam.yaw)], zc = p3dot(h, cam.f); return 960 - P3.F * p3dot(h, cam.u) / Math.max(.05, zc); })();
  const g = c.createLinearGradient(0, hz - 1500, 0, hz); (night ? [[0, '#03051a'], [.6, '#0a1232'], [1, '#1a2850']] : [[0, '#14143a'], [.4, '#4a2a5a'], [.75, '#c85a4a'], [1, '#e08a58']]).forEach(([u, col]) => g.addColorStop(u, col));
  c.fillStyle = g; c.fillRect(0, Math.min(0, hz - 1500), W, Math.max(H, hz + 20)); { const sg = c.createLinearGradient(0, hz, 0, hz + 900); sg.addColorStop(0, `rgb(${K3.FOG})`); sg.addColorStop(.35, night ? 'rgb(14,22,48)' : 'rgb(90,64,110)'); sg.addColorStop(1, night ? 'rgb(4,8,20)' : 'rgb(18,30,58)'); c.fillStyle = sg; c.fillRect(0, hz, W, H); }
  if (night) { const far0 = d => p3(cam, cam.pos[0] + d[0] * 90000, cam.pos[1] + d[1] * 90000, cam.pos[2] + d[2] * 90000); for (let i = 0; i < 120; i++) { const az = hash(i) * TAU, el = .04 + hash(i + 5) * 1.1, sp = far0([Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)]); if (sp.zc > 0) fill(c, circle(sp.x, sp.y, .8 + hash(i + 9) * 1.6), '#fff', .35 + .5 * hash(i + 2) * (.7 + .3 * Math.sin(t * 2 + i))); } const mp = far0(K3.L); if (mp.zc > 0) { glow(c, mp.x, mp.y, 520, '170,190,255', .5); fill(c, circle(mp.x, mp.y, 52), '#f0f0e0'); } return hz; }
  const far = d => p3(cam, cam.pos[0] + d[0] * 90000, cam.pos[1] + d[1] * 90000, cam.pos[2] + d[2] * 90000);
  const sp = far(K3.L); if (sp.zc > 0) { glow(c, sp.x, sp.y, 900, '255,150,70', .7); glow(c, sp.x, sp.y, 300, '255,225,160', .85); fill(c, circle(sp.x, sp.y, 70), '#fff2c8'); }
  for (let k = 0; k < 14; k++) { const az = k * .55 + 2.7 + t * .002, el = .05 + hash(k + 60) * .22, cp = far([Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)]); if (cp.zc <= 0) continue; const w = 7000 * cp.k / 2.2; fill(c, oval(cp.x, cp.y, w, w * .07), 'rgba(80,40,90,.55)'); fill(c, oval(cp.x - w * .1, cp.y - w * .04, w * .7, w * .035), 'rgba(80,40,90,.4)'); fill(c, oval(cp.x, cp.y + w * .05, w * .85, w * .018), 'rgba(255,150,100,.35)'); }
  return hz;
}
function k3sea(c, cam, t, o = {}) {
  const N = 64, S = 110, R = N * S / 2, amp = o.amp === undefined ? 1 : o.amp, faces = [], cx0 = Math.round(cam.pos[0] / S) * S, cz0 = Math.round(cam.pos[2] / S) * S, y = (x, z) => -22 + amp * (2.6 * Math.sin(x * .011 + t * 1.1) * Math.cos(z * .009 + t * .8) + 1.4 * Math.sin((x + z) * .02 + t * 1.7));
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x0 = cx0 - R + i * S, z0 = cz0 - R + j * S, a = [x0, y(x0, z0), z0], b = [x0 + S, y(x0 + S, z0), z0], d = [x0, y(x0, z0 + S), z0 + S], e = [x0 + S, y(x0 + S, z0 + S), z0 + S];
    const n = k3norm(k3cross(k3sub(d, a), k3sub(b, a))), m = [x0 + S / 2, a[1], z0 + S / 2], v = k3norm([cam.pos[0] - m[0], cam.pos[1] - m[1], cam.pos[2] - m[2]]);
    const nv = Math.abs(n[0] * v[0] + n[1] * v[1] + n[2] * v[2]), rr = [2 * nv * n[0] - v[0], 2 * nv * n[1] - v[1], 2 * nv * n[2] - v[2]], sp = Math.pow(Math.max(0, rr[0] * K3.L[0] + rr[1] * K3.L[1] + rr[2] * K3.L[2]), 22), fr = Math.pow(1 - nv, 3);
    const dist = Math.hypot(m[0] - cam.pos[0], m[2] - cam.pos[2], m[1] - cam.pos[1]), fk = 1 - Math.exp(-dist / (K3.FD * .7));
    let r = o.night ? lerp(8, 50, fr) + sp * 90 : lerp(22, 150, fr) + sp * 240, g = o.night ? lerp(16, 70, fr) + sp * 100 : lerp(40, 80, fr) + sp * 170, bl = o.night ? lerp(36, 110, fr) + sp * 120 : lerp(72, 110, fr) + sp * 90; r = lerp(r, K3.FOG[0], fk); g = lerp(g, K3.FOG[1], fk); bl = lerp(bl, K3.FOG[2], fk);
    faces.push({ p: [a, b, e, d], col: `rgb(${r | 0},${g | 0},${bl | 0})`, z: dist });
  }
  faces.sort((p, q) => q.z - p.z);
  for (const f of faces) k3poly(c, cam, f.p, f.col, 1, 0);
}
function k3beam(c, cam, ang, a, len = 3600, drop = 0, vs = 170) {
  a *= clamp((Math.hypot(cam.pos[0], cam.pos[1] - 302, cam.pos[2]) - 160) / 900);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const s of [0, Math.PI]) {
    const A = ang + s, ap = [0, 302, 0], far = (da, dy) => [Math.cos(A + da) * len, 302 + dy - drop, Math.sin(A + da) * len];
    const L = far(-.05, -vs), R = far(.05, -vs), Lt = far(-.05, vs), Rt = far(.05, vs);
    for (const pts of [[ap, L, R], [ap, Lt, Rt], [ap, L, Lt], [ap, R, Rt]]) k3poly(c, cam, pts, 'rgb(255,226,150)', .2 * a, 0);
  }
  c.restore();
}
function k3draw(c, t, d, cam, o) {
  const sc = k3scene(), lit = o.lit || 0;
  k3sky(c, cam, t); k3sea(c, cam, t);
  const front = sc.objs.filter(q => !q.first).map(q => ({ q, z: Math.hypot(q.c[0] - cam.pos[0], q.c[1] - cam.pos[1], q.c[2] - cam.pos[2]) })).sort((p, q) => q.z - p.z).map(q => q.q);
  // foam around the rock bases
  for (const q of [sc.base, ...front.filter(q => q.id !== 'tower')]) { const R = q.id === 'base' ? 138 : 60; for (let i = 0; i < 20; i++) { const a0 = i / 20 * TAU, a1 = (i + 1) / 20 * TAU, cx = q.c[0], cz = q.c[2], w = 1 + .12 * Math.sin(t * 2 + i); k3poly(c, cam, [[cx + Math.cos(a0) * R * w, -21, cz + Math.sin(a0) * R * w], [cx + Math.cos(a1) * R * w, -21, cz + Math.sin(a1) * R * w], [cx + Math.cos(a1) * R * .86, -21, cz + Math.sin(a1) * R * .86], [cx + Math.cos(a0) * R * .86, -21, cz + Math.sin(a0) * R * .86]], 'rgb(235,235,240)', .55, 0); } }
  const drawObj = q => {
    const fs = q.faces.filter(f => { const v = [cam.pos[0] - f.m[0], cam.pos[1] - f.m[1], cam.pos[2] - f.m[2]]; return f.n[0] * v[0] + f.n[1] * v[1] + f.n[2] * v[2] > 0; }).map(f => ({ f, z: Math.hypot(f.m[0] - cam.pos[0], f.m[1] - cam.pos[1], f.m[2] - cam.pos[2]) })).sort((p, r) => r.z - p.z);
    for (const { f } of fs) { const col = k3shade(f, cam, lit); k3poly(c, cam, f.p, `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`, 1, .8); }
  };
  drawObj(sc.base);
  // the door, windows and keeper belong to the tower: keeper stands on the plateau
  const keeper = () => { if (!o.keeper) return; const k = o.keeper(t); p3stand(c, cam, k.x, k.z, g => { fill(g, oval(0, 4, 190, 28), '#000', .3); puppet(g, 0, 0, 1, k.pose, 'skKeeper', MD_LOOK, k.face); }, .021); };
  const decal = (a, y0, y1, w, col, st) => { const r = 34 - 15 * ((y0 + y1) / 2) / 280 + .35, nx = Math.cos(a), nz = Math.sin(a); if (nx * (cam.pos[0] - r * nx) + nz * (cam.pos[2] - r * nz) <= 0) return; k3poly(c, cam, [[r * Math.cos(a - w), y0, r * Math.sin(a - w)], [r * Math.cos(a + w), y0, r * Math.sin(a + w)], [r * Math.cos(a + w), y1, r * Math.sin(a + w)], [r * Math.cos(a - w), y1, r * Math.sin(a - w)]], col, 1, st); };
  for (const q of front) {
    if (q.id === 'tower') {
      const kf = o.keeper ? (() => { const k = o.keeper(t); return Math.hypot(k.x - cam.pos[0], k.z - cam.pos[2]) > Math.hypot(cam.pos[0], cam.pos[2]); })() : false;
      if (kf) keeper();
      drawObj(q);
      for (let i = 0; i < 6; i++) decal(-TAU / 4 + (i - 2.5) * .62 + (i % 2) * .15, 33 + i * 38, 47 + i * 38, .07, 'rgb(14,18,30)', 0);
      decal(-TAU / 4, 0, 21, .1, 'rgb(74,44,24)', 1);
      for (let i = 0; i < 4; i++) decal(i * 1.57 + .8, 289, 314, .45, `rgba(255,236,170,${.0 + .8 * lit})`, 0);
      if (lit > .02) { const lp = p3(cam, 0, 302, 0); if (lp.zc > 0) glow(c, lp.x, lp.y, Math.min(520, 900 * lp.k * lit + 40), '255,220,130', .6 * lit); }
      if (o.keeper && !kf) keeper();
    } else drawObj(q);
  }
  if (o.beam) k3beam(c, cam, o.beam, o.beamA === undefined ? 1 : o.beamA);
}
// ---- test shots ------------------------------------------------------------------------------------------------------------------------
function sk3dTour(c, t, d, T) {
  const m = T.p.mode || 0; let keys, o = {};
  if (m === 0) keys = [[0, 1900, 4, 0, 60, 0, -40], [d * .55, 1150, 1, 0, 130, 0, -14], [d, 560, -9, 0, 230, 0, 10]];
  else if (m === 1) {
    keys = [[0, 150, 3, -60, 12, -52, -28], [d * .6, 110, 2, -30, 12, -52, -18], [d, 85, 0, -6, 14, -52, -8]];
    o.keeper = t => ({ x: lerp(-80, -4, easeOut(seg(t, .3, d * .72))), z: -52, face: 1, pose: t < d * .72 ? mdPose('march', t, { wph: t * 1.1 }).pose : sbP('arms', t, { ph: 1 }).pose });
  } else { const lit = ease(seg(t, d * .25, d * .45)); keys = [[0, 1700, -3, 0, 190, 0, 64], [d, 1300, -5, 0, 210, 0, -26]]; o.lit = lit; o.beam = t * 1.1 + 2; o.beamA = lit; }
  const cam = p3cam(t, keys);
  k3draw(c, t, d, cam, o); shade(c, .08);
  chip(c, easeOut(seg(t, .4, 1)) * (1 - seg(t, d - .35, d - .05)), ['3D TEST: FLY-IN', '3D TEST: GROUND LEVEL', '3D TEST: BEAM'][m], '#ffd890', 330, 70);
}
SHOT_LIBRARY.sk3dTour = { draw: sk3dTour, cues: (T, d) => [['wash', 0, .1, 0, d]] };
