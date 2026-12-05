// Full-story 3D scenes for Skerry Mor (island, boat, underwater). Uses the mesh renderer in shots-3d.js.
'use strict';
const SK3_PATCH = { x: -900, z: -1200 }, SK3_PANG = Math.atan2(-1200, -900);
function k3env(m) {
  if (m === 'night') Object.assign(K3, { L: k3norm([.5, .5, .7]), FOG: [18, 28, 58], AMB: [.14, .18, .34], SUN: [.42, .52, .85], FD: 6000 });
  else if (m === 'under') Object.assign(K3, { L: k3norm([.15, .95, .1]), FOG: [8, 58, 74], AMB: [.34, .5, .55], SUN: [.55, .75, .65], FD: 650 });
  else Object.assign(K3, { L: k3norm([.78, .2, -.5]), FOG: [214, 126, 96], AMB: [.30, .27, .42], SUN: [1.0, .72, .5], FD: 5200 });
}
function k3stand(c, cam, X, Y, Z, draw, sc) { const p = p3(cam, X, Y, Z); if (p.zc < P3.NEAR || !isFinite(p.x)) return; c.save(); c.translate(p.x, p.y); c.scale(p.k * sc, p.k * sc * lerp(1, .85, cam.top)); draw(c); c.restore(); }
function k3drawFaces(c, cam, faces, lit, stroke = .8) {
  const fs = faces.filter(f => f.n[0] * (cam.pos[0] - f.m[0]) + f.n[1] * (cam.pos[1] - f.m[1]) + f.n[2] * (cam.pos[2] - f.m[2]) > 0).map(f => ({ f, z: Math.hypot(f.m[0] - cam.pos[0], f.m[1] - cam.pos[1], f.m[2] - cam.pos[2]) })).sort((p, q) => q.z - p.z);
  for (const { f } of fs) { const col = k3shade(f, cam, lit); k3poly(c, cam, f.p, `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`, 1, stroke); }
}
function k3rod(p0, p1, r, col) {
  const a = k3norm(k3sub(p1, p0)), h = Math.abs(a[1]) < .9 ? [0, 1, 0] : [1, 0, 0], u = k3norm(k3cross(a, h)), v = k3cross(a, u), mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2], fs = [];
  const at = (P, k) => [P[0] + (u[0] * Math.cos(k * Math.PI / 2) + v[0] * Math.sin(k * Math.PI / 2)) * r, P[1] + (u[1] * Math.cos(k * Math.PI / 2) + v[1] * Math.sin(k * Math.PI / 2)) * r, P[2] + (u[2] * Math.cos(k * Math.PI / 2) + v[2] * Math.sin(k * Math.PI / 2)) * r];
  for (let k = 0; k < 4; k++) fs.push(k3face([at(p0, k), at(p0, k + 1), at(p1, k + 1), at(p1, k)], col, mid));
  return fs;
}
// rowing boat, 3 m long (30 units); hd = heading angle on the water
function k3boat(bx, by, bz, hd, t, oarSw) {
  const xs = [-15, -9, -3, 3, 9, 15], w = [2.5, 4.6, 5.2, 5.2, 4.4, .5], top = [3.8, 2.8, 2.4, 2.4, 2.8, 5], kl = [-.5, -1.6, -2, -2, -1.6, -.4], ch = Math.cos(hd), sh = Math.sin(hd);
  const W = (lx, ly, lz) => [bx + lx * ch - lz * sh, by + ly, bz + lx * sh + lz * ch], fs = [];
  for (const sd of [1, -1]) for (let i = 0; i < 5; i++) {
    fs.push(k3face([W(xs[i], top[i], sd * w[i]), W(xs[i + 1], top[i + 1], sd * w[i + 1]), W(xs[i + 1], kl[i + 1], sd * w[i + 1] * .45), W(xs[i], kl[i], sd * w[i] * .45)], '#5a3a26', W(0, 0, 0)));
    fs.push(k3face([W(xs[i], top[i] - .1, sd * (w[i] - .7)), W(xs[i + 1], top[i + 1] - .1, sd * (w[i + 1] - .7)), W(xs[i + 1], -.9, sd * (w[i + 1] - .7)), W(xs[i], -.9, sd * (w[i] - .7))], '#7a5a3c', W(xs[i], 0, sd * 200)));
    fs.push(k3face([W(xs[i], top[i], sd * w[i]), W(xs[i + 1], top[i + 1], sd * w[i + 1]), W(xs[i + 1], top[i + 1], sd * (w[i + 1] - .7)), W(xs[i], top[i], sd * (w[i] - .7))], '#9a7a50', W(0, -50, 0)));
  }
  for (let i = 0; i < 5; i++) fs.push(k3face([W(xs[i], kl[i], w[i] * .45), W(xs[i + 1], kl[i + 1], w[i + 1] * .45), W(xs[i + 1], kl[i + 1], -w[i + 1] * .45), W(xs[i], kl[i], -w[i] * .45)], '#3a261a', W(0, 50, 0)));
  fs.push(k3face([W(-13, -.9, -3.6), W(13, -.9, -3.6), W(13, -.9, 3.6), W(-13, -.9, 3.6)], '#4a3022', W(0, -50, 0)));
  fs.push(k3face([W(-2, 1.5, -4.4), W(2, 1.5, -4.4), W(2, 1.5, 4.4), W(-2, 1.5, 4.4)], '#8a6a48', W(0, -50, 0)));
  for (const sd of [1, -1]) { const lk = W(0, 3, sd * 5.2), tip = W(Math.sin(oarSw) * 10, 1.2 - Math.cos(oarSw) * 1.5, sd * 24); fs.push(...k3rod(lk, tip, .5, '#d2b080')); fs.push(...k3rod(lk, W(-Math.sin(oarSw) * 4, 4, sd * 1.5), .5, '#d2b080')); }
  return fs;
}
function k3pool(c, cam, P, t, a = 1) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [r, al] of [[130, .06], [95, .09], [62, .13], [32, .2]]) { const pts = []; for (let i = 0; i < 28; i++) { const q = i / 28 * TAU, w = 1 + .05 * Math.sin(t * 2 + i * 2); pts.push([P.x + Math.cos(q) * r * w, -21.2, P.z + Math.sin(q) * r * w]); } k3poly(c, cam, pts, 'rgb(255,226,150)', al * a, 0); }
  c.restore();
}
// ---- island world ----
function k3island(c, t, cam, o) {
  P3.NEAR = 6; try { k3islandIn(c, t, cam, o); } finally { P3.NEAR = 60; }
}
function k3islandIn(c, t, cam, o) {
  k3env(o.night ? 'night' : 'dusk');
  const sc = k3scene(), lit = o.lit || 0, d3 = (x, y, z) => Math.hypot(x - cam.pos[0], y - cam.pos[1], z - cam.pos[2]);
  k3sky(c, cam, t, o.night); k3sea(c, cam, t, { amp: o.amp, night: o.night });
  if (o.pool) k3pool(c, cam, o.pool, t, o.poolA === undefined ? 1 : o.poolA);
  for (const q of [sc.base, ...sc.objs.filter(q => !q.first && q.id !== 'tower')]) { const R = q.id === 'base' ? 138 : 60; for (let i = 0; i < 20; i++) { const a0 = i / 20 * TAU, a1 = (i + 1) / 20 * TAU, cx = q.c[0], cz = q.c[2], w = 1 + .12 * Math.sin(t * 2 + i); k3poly(c, cam, [[cx + Math.cos(a0) * R * w, -21, cz + Math.sin(a0) * R * w], [cx + Math.cos(a1) * R * w, -21, cz + Math.sin(a1) * R * w], [cx + Math.cos(a1) * R * .86, -21, cz + Math.sin(a1) * R * .86], [cx + Math.cos(a0) * R * .86, -21, cz + Math.sin(a0) * R * .86]], o.night ? 'rgb(150,165,200)' : 'rgb(235,235,240)', .5, 0); } }
  k3drawFaces(c, cam, sc.base.faces, lit);
  const decal = (a, y0, y1, w, col, st) => { const r = 34 - 15 * ((y0 + y1) / 2) / 280 + .35, nx = Math.cos(a), nz = Math.sin(a); if (nx * (cam.pos[0] - r * nx) + nz * (cam.pos[2] - r * nz) <= 0) return; k3poly(c, cam, [[r * Math.cos(a - w), y0, r * Math.sin(a - w)], [r * Math.cos(a + w), y0, r * Math.sin(a + w)], [r * Math.cos(a + w), y1, r * Math.sin(a + w)], [r * Math.cos(a - w), y1, r * Math.sin(a - w)]], col, 1, st); };
  const items = [];
  for (const q of sc.objs.filter(q => !q.first)) items.push({ z: d3(...q.c), fn: () => {
    k3drawFaces(c, cam, q.faces, lit);
    if (q.id !== 'tower') return;
    for (let i = 0; i < 6; i++) decal(-TAU / 4 + (i - 2.5) * .62 + (i % 2) * .15, 33 + i * 38, 47 + i * 38, .07, 'rgb(14,18,30)', 0);
    decal(-TAU / 4, 0, 21, .1, 'rgb(74,44,24)', 1);
    for (let i = 0; i < 4; i++) decal(i * 1.57 + .8, 289, 314, .45, `rgba(255,236,170,${.8 * lit})`, 0);
    if (lit > .02) { const lp = p3(cam, 0, 302, 0); if (lp.zc > 0) glow(c, lp.x, lp.y, Math.min(520, 900 * lp.k * lit + 40), '255,220,130', .6 * lit); }
  } });
  if (o.keeper) { const k = o.keeper(t); items.push({ z: d3(k.x, 0, k.z) - 6, fn: () => k3stand(c, cam, k.x, k.y || 0, k.z, g => { fill(g, oval(0, 4, 190, 28), '#000', .3); puppet(g, 0, 0, 1, k.pose, 'skKeeper', MD_LOOK, k.face); }, .021) }); }
  if (o.boat) { const b = o.boat(t); items.push({ z: d3(b.x, -20, b.z), fn: () => {
    k3drawFaces(c, cam, k3boat(b.x, b.y, b.z, b.hd, t, b.sw || 0), 0);
    if (b.keeper) { const ch = Math.cos(b.hd), sh = Math.sin(b.hd); k3stand(c, cam, b.x - 1.5 * ch, b.y + 1.2, b.z - 1.5 * sh, g => { fill(g, oval(0, 4, 150, 22), '#000', .25); puppet(g, 0, 0, 1, b.keeper.pose, 'skKeeper', MD_LOOK, b.keeper.face); }, .02); }
  } }); }
  items.sort((p, q) => q.z - p.z); items.forEach(i => i.fn());
  if (o.beam !== undefined) k3beam(c, cam, o.beam, o.beamA === undefined ? 1 : o.beamA, o.blen || 3600, o.bdrop || 0, o.bvs || 170);
}
// ---- underwater world ----
let K3_UNDER = null;
function k3underScene() {
  if (K3_UNDER) return K3_UNDER;
  const FL = -300, objs = [];
  const pil = [];
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = Math.cos(a) * 95, z = Math.sin(a) * 95, h = 70 + hash(i + 70) * 120; const fs = k3frustum(x, z, FL, FL + h, 8, 6.4, 8, hash(i) > .5 ? '#7c8272' : '#6d7466', { cap: '#5a6a55' }); if (hash(i + 3) > .5) fs.push(...k3cone(x, z, FL + h, FL + h + 16, 6.4, 8, '#5f6a58')); objs.push({ id: 'p' + i, c: [x, FL + h / 2, z], faces: fs }); }
  const ch = [], x = 0, z = 0;
  ch.push(...k3frustum(x, z, FL, FL + 150, 26, 22, 4, '#8a8a7c', { rot: Math.PI / 4 }));
  ch.push(...k3cone(x, z, FL + 150, FL + 215, 27, 4, '#4a3c46', { rot: 0 }));
  ch.push(...k3frustum(x, z, FL + 215, FL + 228, .8, .8, 4, '#2a2a30'));
  for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2, nx = Math.cos(a), nz = Math.sin(a), r = 18.6 * 1.0, tx = -nz, tz = nx; const P = (u, y) => [nx * r + tx * u, y, nz * r + tz * u];
    ch.push(k3face([P(-6, FL), P(6, FL), P(6, FL + 30), P(0, FL + 38), P(-6, FL + 30)], '#1a1814', [0, FL + 20, 0]));
    ch.push(k3face([P(-5, FL + 108), P(5, FL + 108), P(5, FL + 135), P(-5, FL + 135)], '#1a1a22', [0, FL + 120, 0], { em: [180, 150, 90] })); }
  objs.push({ id: 'church', c: [0, FL + 100, 0], faces: ch });
  const houses = [];
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .4, rr = 190 + hash(i + 20) * 70, hx = Math.cos(a) * rr, hz = Math.sin(a) * rr, hh = 24 + hash(i + 21) * 12, hw = 24 + hash(i + 22) * 10; const fs = k3frustum(hx, hz, FL, FL + hh, hw, hw, 4, '#b0a488', { rot: Math.PI / 4 }); fs.push(...k3cone(hx, hz, FL + hh, FL + hh + 20, hw * 1.2, 4, '#8a5a42')); const dd = k3norm([-hx, 0, -hz]); fs.push(k3face([[hx + dd[0] * hw * .72 - dd[2] * 4, FL, hz + dd[2] * hw * .72 + dd[0] * 4], [hx + dd[0] * hw * .72 + dd[2] * 4, FL, hz + dd[2] * hw * .72 - dd[0] * 4], [hx + dd[0] * hw * .72 + dd[2] * 4, FL + 14, hz + dd[2] * hw * .72 - dd[0] * 4], [hx + dd[0] * hw * .72 - dd[2] * 4, FL + 14, hz + dd[2] * hw * .72 + dd[0] * 4]], '#1a1814', [hx, FL, hz], { em: i % 2 ? [190, 150, 80] : [14, 14, 16] })); objs.push({ id: 'h' + i, c: [hx, FL + 18, hz], faces: fs }); }
  for (let i = 0; i < 7; i++) { const a = hash(i + 50) * TAU, rr = 300 + hash(i + 51) * 300, rx = Math.cos(a) * rr, rz = Math.sin(a) * rr, rh = 4 + hash(i + 52) * 12; objs.push({ id: 'k' + i, c: [rx, FL, rz], faces: k3frustum(rx, rz, FL - 2, FL + rh, 12 + rh, 5, 7, '#55604f', { cap: '#46543f' }) }); }
  K3_UNDER = { objs, FL };
  return K3_UNDER;
}
function k3under(c, t, cam, o) {
  P3.NEAR = 6; try { k3underIn(c, t, cam, o); } finally { P3.NEAR = 60; }
}
function k3underIn(c, t, cam, o) {
  k3env('under'); if (o.fd) K3.FD = o.fd;
  const sc = k3underScene(), d3 = (x, y, z) => Math.hypot(x - cam.pos[0], y - cam.pos[1], z - cam.pos[2]);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e6b7a'); g.addColorStop(.5, '#0a4a5e'); g.addColorStop(1, '#06303f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // seabed
  const fl = [], N = 22, S = 120, cx0 = Math.round(cam.pos[0] / S) * S, cz0 = Math.round(cam.pos[2] / S) * S;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x0 = cx0 + (i - N / 2) * S, z0 = cz0 + (j - N / 2) * S, y = (x, z) => sc.FL + 4 * Math.sin(x * .03) * Math.cos(z * .027); const m = [x0 + S / 2, y(x0, z0), z0 + S / 2], dist = d3(...m), fk = 1 - Math.exp(-dist / K3.FD), sh = .75 + .25 * Math.sin(x0 * .05 + z0 * .04); fl.push({ p: [[x0, y(x0, z0), z0], [x0 + S, y(x0 + S, z0), z0], [x0 + S, y(x0 + S, z0 + S), z0 + S], [x0, y(x0, z0 + S), z0 + S]], col: `rgb(${lerp(120 * sh, K3.FOG[0], fk) | 0},${lerp(112 * sh, K3.FOG[1], fk) | 0},${lerp(80 * sh, K3.FOG[2], fk) | 0})`, z: dist }); }
  fl.sort((p, q) => q.z - p.z); fl.forEach(f => k3poly(c, cam, f.p, f.col, 1, 0));
  // surface seen from below
  k3poly(c, cam, [[-6000, 0, -6000], [6000, 0, -6000], [6000, 0, 6000], [-6000, 0, 6000]], 'rgb(150,235,230)', .5, 0);
  // light shafts
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const x = -260 + i * 70 + Math.sin(t * .4 + i) * 20, z = -120 + hash(i + 80) * 240, w = 14 + hash(i + 81) * 16; k3poly(c, cam, [[x - w, 0, z], [x + w, 0, z], [x + w * 3 + 60, sc.FL, z + 40], [x - w * 3 + 60, sc.FL, z + 40]], 'rgb(210,255,240)', (.055 + .03 * Math.sin(t + i)) * (o.shaft === undefined ? 1 : o.shaft), 0); }
  c.restore();
  const items = [];
  for (const q of sc.objs) { if (o.only && !o.only(q.id)) continue; items.push({ z: d3(...q.c), fn: () => k3drawFaces(c, cam, q.faces, 0, .6) }); }
  if (o.boat) { const b = o.boat(t); items.push({ z: d3(b.x, -2, b.z), fn: () => k3drawFaces(c, cam, k3boat(b.x, b.y, b.z, b.hd, t, 0), 0) }); }
  items.sort((p, q) => q.z - p.z); items.forEach(i => i.fn());
  // marine snow and a few fish
  for (let i = 0; i < 90; i++) { const x = (hash(i) - .5) * 700 + Math.sin(t * .5 + i) * 6, y = -300 + ((hash(i + 3) * 300 + t * (6 + hash(i + 6) * 8)) % 300), z = (hash(i + 7) - .5) * 700, p = p3(cam, x, y, z); if (p.zc < 30) continue; glow(c, p.x, p.y, Math.min(14, p.k * 2.2), '200,255,240', .5); }
  for (let i = 0; i < 7; i++) { const a = t * .25 + i * .9, x = Math.cos(a) * (120 + i * 12), z = Math.sin(a) * (120 + i * 12), y = -150 + Math.sin(t + i) * 20 + i * 10, p = p3(cam, x, y, z); if (p.zc < 30) continue; const s = p.k * 6; fill(c, oval(p.x, p.y, s * 2.2, s), 'rgba(10,30,40,.75)'); fill(c, poly([[p.x - s * 1.8, p.y], [p.x - s * 2.8, p.y - s * .7], [p.x - s * 2.8, p.y + s * .7]]), 'rgba(10,30,40,.75)'); }
  c.save(); c.globalAlpha = .35; const vg = c.createRadialGradient(540, 960, 500, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,20,30,0)'); vg.addColorStop(1, 'rgba(0,12,20,.9)'); c.fillStyle = vg; c.fillRect(0, 0, W, H); c.restore();
}
// ---- shots ----
const sk3chip = (c, t, T, w, text, y = 330) => chip(c, skFx(t, T, w), text, '#ffd890', y, 70);
function sk3timer(c, t, d, T) { const tm = clamp((t - T.at('exactly')) / (d - T.at('exactly'))); const q = skFx(t, T, 'minute'); if (q > 0) { c.save(); c.globalAlpha = q; c.translate(540, 1500); c.beginPath(); c.arc(0, 0, 130, 0, TAU); c.fillStyle = 'rgba(8,10,24,.7)'; c.fill(); c.lineWidth = 16; c.strokeStyle = 'rgba(255,255,255,.2)'; c.stroke(); c.beginPath(); c.arc(0, 0, 130, -Math.PI / 2, -Math.PI / 2 + TAU * tm); c.strokeStyle = '#ffd890'; c.stroke(); c.fillStyle = '#fff'; c.font = '900 84px Anton'; c.textAlign = 'center'; c.fillText('60', 0, 28); c.restore(); } }
const sk3seaCam = (t, k) => p3cam(t, k);
function sk3_island(c, t, d, T) { const cam = p3cam(t, [[0, 1500, 3, 0, 90, 0, -32], [d, 760, -5, 0, 190, 0, -4]]); k3island(c, t, cam, {}); sk3chip(c, t, T, 'Skerry', 'ISLAND OF SKERRY MOR'); shade(c, .08); }
function sk3_selfLit(c, t, d, T) { const q = T.at('itself'), lit = ease(seg(t, q - .15, q + .6)); const cam = p3cam(t, [[0, 210, -4, 0, 300, 0, -58], [d, 130, -9, 0, 304, 0, -24]]); k3island(c, t, cam, { lit, beam: t * 1.2 + 3.5, beamA: lit * .8, bdrop: 60 }); sk3chip(c, t, T, 'itself', 'LIGHTS ITSELF'); shade(c, .06); }
function sk3_emptySea(c, t, d, T) { const cam = p3cam(t, [[0, 60, -1, 2600, -4, 40, 135], [d, 60, 1, 2600, 6, 40, 104]]); k3island(c, t, cam, { lit: 0 }); sk3chip(c, t, T, 'ship', 'NO SHIP. EVER.'); shade(c, .08); }
function sk3_arrive(c, t, d, T) {
  const dd = d * .72, kx = lerp(-85, -8, easeOut(seg(t, .15, dd))), cam = p3cam(t, [[0, 70, 4, kx + 8, 11, -52, -30], [d, 52, 0, kx + 8, 13, -52, -10]]);
  const keeper = t => ({ x: kx, z: -52, face: 1, pose: t < dd ? mdPose('march', t, { wph: t * 1.1 }).pose : Object.assign(sbP('arms', t, { ph: 1 }).pose, {}) });
  k3island(c, t, cam, { keeper }); sk3chip(c, t, T, 'arrives', 'THE NEW KEEPER'); shade(c, .06);
}
function sk3_dusk(c, t, d, T) { const q = T.at('glow'), lit = ease(seg(t, q - .3, q + .6)); const cam = p3cam(t, [[0, 520, -3, 0, 60, 0, -22], [d, 330, -13, 0, 275, 0, -4]]); k3island(c, t, cam, { lit, beam: t * 1.0 + 3.8, beamA: lit * .7, bdrop: 80 }); sk3chip(c, t, T, 'dusk', 'AT DUSK'); shade(c, .1); }
function sk3_sweep(c, t, d, T) { const cam = p3cam(t, [[0, 1250, -3, 0, 200, 0, 58], [d, 1050, -6, 0, 190, 0, -18]]); k3island(c, t, cam, { lit: 1, beam: lerp(-.4, SK3_PANG + .06, ease(seg(t, 0, d))), bdrop: 160, blen: 1700 }); sk3chip(c, t, T, 'beam', 'THE BEAM SWEEPS'); shade(c, .14); }
function sk3_stops(c, t, d, T) {
  const q = T.at('patch'), u = ease(seg(t, q - .3, q + 1.6)), yaw = Math.atan2(-SK3_PATCH.x, -SK3_PATCH.z) * 180 / Math.PI;
  const cam = p3cam(t, [[0, 1500, 4, 0, 160, 0, yaw], [Math.max(q - .2, .3), 1500, 4, 0, 160, 0, yaw], [d, 650, 8, SK3_PATCH.x, -15, SK3_PATCH.z, yaw]]);
  const pa = ease(seg(t, T.at('stops') - .2, T.at('stops') + .7));
  k3island(c, t, cam, { lit: 1, beam: SK3_PANG, bdrop: 324, bvs: 36, blen: 1500, pool: SK3_PATCH, poolA: pa }); sk3chip(c, t, T, 'patch', 'ONE PATCH OF WATER'); sk3timer(c, t, d, T); shade(c, .12);
}
const sk3boatAt = (t, d) => { const u = ease(seg(t, 0, d)); return { x: lerp(-150, -330, u), z: lerp(-230, -470, u), hd: Math.atan2(-.8, -.6) + 0 }; };
function sk3_row(c, t, d, T) {
  const b0 = sk3boatAt(t, d), hd = Math.atan2(-.8, -.6), p = t * 3.2, sw = Math.sin(p) * .6;
  const cam = p3cam(t, [[0, 62, 7, b0.x, -17, b0.z, 127], [d, 80, 4, b0.x, -17, b0.z, 112]]);
  const hx = (-30 + Math.cos(p) * 95) / .62, hy = (-268 + Math.max(0, Math.sin(p)) * 70) / .62;
  const keeper = { pose: pxReach(t, 0, 0, 1, -1, [hx, hy], { mode: 'sit', a: 1, ph: 1 }), face: -1 };
  k3island(c, t, cam, { lit: 1, beam: SK3_PANG, bdrop: 324, bvs: 36, blen: 1500, pool: SK3_PATCH, boat: t => ({ x: b0.x, y: -20.5 + Math.sin(t * 1.5) * .6, z: b0.z, hd, sw, keeper }) });
  sk3chip(c, t, T, 'rows', 'ROWING OUT'); shade(c, .1);
}
function sk3_glass(c, t, d, T) {
  const hd = 1.1, p = t * .8, keeper = { pose: sbP('watch', t, { ph: 0 }).pose, face: 1 };
  const cam = p3cam(t, [[0, 150, 38, SK3_PATCH.x, -19, SK3_PATCH.z, 20], [d, 95, 52, SK3_PATCH.x, -19, SK3_PATCH.z, 65]]);
  k3island(c, t, cam, { lit: 1, amp: .12, pool: SK3_PATCH, poolA: .5, boat: t => ({ x: SK3_PATCH.x, y: -21.4 + Math.sin(t) * .15, z: SK3_PATCH.z, hd, keeper }) });
  sk3chip(c, t, T, 'glass', 'GLASS CALM'); shade(c, .08);
}
const sk3boatU = t => ({ x: 0, y: -1.2 + Math.sin(t * 1.2) * .5, z: 0, hd: 1.1 });
function sk3_pillars(c, t, d, T) { const cam = p3cam(t, [[0, 170, -22, 0, -8, 0, -30], [d * .45, 230, 4, 0, -90, 0, -8], [d, 250, 10, 0, -150, 0, 24]]); k3under(c, t, cam, { boat: sk3boatU }); sk3chip(c, t, T, 'beneath', 'RING OF STONE PILLARS'); }
function sk3_church(c, t, d, T) { const cam = p3cam(t, [[0, 240, -6, 0, -200, 0, 150], [d, 150, -16, 0, -150, 0, 215]]); k3under(c, t, cam, { shaft: 1.3 }); sk3chip(c, t, T, 'church', 'A DROWNED CHURCH'); }
function sk3_village(c, t, d, T) { const cam = p3cam(t, [[0, 560, 50, 0, -255, 0, 20], [d, 320, 26, 0, -235, 0, 80]]); k3under(c, t, cam, { shaft: 1.6, boat: sk3boatU, fd: 1700 }); sk3chip(c, t, T, 'light', 'THE SUNKEN VILLAGE'); }
function sk3_end(c, t, d, T) {
  const cam = p3cam(t, [[0, 420, -6, 0, 250, 0, -20], [d * .7, 1300, -3, 0, 220, 0, 14], [d, 2300, 2, 0, 180, 0, 34]]);
  k3island(c, t, cam, { night: true, lit: 1, beam: t * .9 + 2, bdrop: 100, blen: 3000, pool: SK3_PATCH, poolA: .6 }); shade(c, .12); endCard(c, t, d, T);
}
Object.assign(SHOT_LIBRARY, {
  sk3_island: { draw: sk3_island, cues: SHOT_LIBRARY.skIslandS.cues }, sk3_selfLit: { draw: sk3_selfLit, cues: SHOT_LIBRARY.skSelfLit.cues },
  sk3_emptySea: { draw: sk3_emptySea, cues: SHOT_LIBRARY.skEmptySea.cues }, sk3_arrive: { draw: sk3_arrive, cues: SHOT_LIBRARY.skArrive.cues },
  sk3_dusk: { draw: sk3_dusk, cues: SHOT_LIBRARY.skDuskS.cues }, sk3_sweep: { draw: sk3_sweep, cues: SHOT_LIBRARY.skSweep.cues },
  sk3_stops: { draw: sk3_stops, cues: SHOT_LIBRARY.skStopsS.cues }, sk3_row: { draw: sk3_row, cues: SHOT_LIBRARY.skRowS.cues },
  sk3_glass: { draw: sk3_glass, cues: SHOT_LIBRARY.skGlassS.cues }, sk3_pillars: { draw: sk3_pillars, cues: SHOT_LIBRARY.skPillarsS.cues },
  sk3_church: { draw: sk3_church, cues: SHOT_LIBRARY.skChurchS.cues }, sk3_village: { draw: sk3_village, cues: SHOT_LIBRARY.skVillage.cues },
  sk3_end: { draw: sk3_end, endCard: true, cues: SHOT_LIBRARY.skEndS.cues }
});
