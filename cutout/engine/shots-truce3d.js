// The Christmas Truce, 1914: slim puppet soldiers with rifles on a small 3D stage. One camera
// glides through the whole story (yaw, pitch, travel) and only rises overhead where the script
// needs a view of the crowd. Soldiers are upright cutouts, so nothing ever cross-fades.
'use strict';
{
  const skins = [['#e8b896', '#bb7c60'], ['#f0c4a4', '#c88468'], ['#d9a07a', '#a8684c']];
  const hairs = [['#5a3a22', '#241408'], ['#a8502a', '#5a2a14'], ['#2c2018', '#120c08'], ['#c8a868', '#7a6030']];
  for (let k = 0; k < 3; k++) {
    OUTFITS['trB' + k] = { coat: ['#7a7448', '#3d3a22'], legs: ['#6a6440', '#38341e'], boot: ['#2a1c14', '#120a06'], cap: null, peaked: ['#767048', '#3d3a22'], hair: hairs[k], scarf: k === 1 ? ['#8a3b30', '#561f18'] : null, style: 'suit', tie: null, shirtCol: '#8a8450', skin: skins[k], eye: '#2a1a10', beard: k === 2 ? 'moustache' : null };
    OUTFITS['trG' + k] = { coat: ['#626c76', '#2c333b'], legs: ['#58626c', '#282e36'], boot: ['#1e1814', '#0c0806'], cap: null, pickel: true, hair: hairs[(k + 1) % 4], scarf: null, style: 'suit', tie: null, shirtCol: '#6a747e', skin: skins[(k + 2) % 3], eye: '#2a1a10', beard: k === 0 ? 'moustache' : null };
  }
}
const TR_LB = { light: [-.5, -.8], rim: '#8fb0ff', rimW: 5, drop: 6 }, TR_LG = { light: [.5, -.8], rim: '#ffc890', rimW: 5, drop: 6 };
const TRSKY = {
  night: ['#060a1a', '#1c2a54', '#2a3556', '#0f1830', '#080d1c'],
  dusk: ['#171a38', '#7a4a5a', '#4a5370', '#262c46', '#14162c'],
  dawn: ['#4a5f86', '#f2c892', '#d3dbec', '#9ea9c0', '#6a7690'],
  grey: ['#363d4c', '#9aa3b0', '#a9b0bd', '#6c7282', '#4a5060']
};
const trMix = (A, B, u) => {
  if (!B || u <= 0) return A; if (!A || u >= 1) return B;
  const m = (a, b) => a.map((v, i) => lerp(v, b[i], u)), pose = {};
  for (const k of new Set([...Object.keys(A.pose), ...Object.keys(B.pose)])) {
    const a = A.pose[k], b = B.pose[k];
    pose[k] = Array.isArray(a) && Array.isArray(b) ? m(a, b) : typeof a === 'number' && typeof b === 'number' ? lerp(a, b, u) : (u < .5 ? a : b) || b || a;
  }
  const ra = A.rifle, rb = B.rifle;
  return { pose, rifle: ra && rb ? { a: m(ra.a, rb.a), b: m(ra.b, rb.b), back: lerp(ra.back, rb.back, u), fwd: lerp(ra.fwd, rb.fwd, u) } : (u < .5 ? ra : rb), prop: A.prop || B.prop };
};
// seconds since this rifleman last fired (9 = not yet); a fixed rhythm, silenced after `until`
function trAge(t, per, ph, until = 1e9) {
  const n = Math.floor((Math.min(t, until) - ph) / per); if (n < 0) return 9;
  return t - (ph + n * per);
}
const trCrew = (n, side, z0, dz, seed) => Array.from({ length: n }, (_, i) => ({ X: -side * (455 + hash(i + seed) * 50), Z: z0 + i * dz + hash(i + seed * 3) * 90, side, v: (i + seed) % 3, per: .5 + hash(i + seed * 5) * .45, ph: .05 + hash(i + seed * 7) * .5 }));
function trCrewCues(crew, until, d, gain = .07) {
  const out = [];
  for (const m of crew) for (let n = 0; ; n++) { const ti = m.ph + n * m.per; if (ti >= Math.min(until, d)) break; out.push([n % 3 ? 'thud' : 'hit', ti, gain * (.7 + hash(n + m.Z) * .5), m.side * .5]); }
  return out;
}

function trPose(mode, t, o) {
  const ph = o.ph || 0, head = Object.assign({}, idle(t, ph * 7)), W0 = o.wph || 0;
  let pose, rifle = null, prop = null;
  switch (mode) {
    case 'aim': {
      const rec = Math.exp(-(o.age == null ? 9 : o.age) * 13);
      pose = { lean: .1, hip: [0, -380], footF: [74, -36, 0], footB: [-62, -40, 0], handB: [44 - 20 * rec, -540], handF: [196 - 20 * rec, -536] };
      rifle = { a: pose.handB, b: pose.handF, back: 120, fwd: 330 }; head.rot = .03 + rec * .03; head.squint = .6; break;
    }
    case 'carry': case 'walk': case 'run': {
      const base = mode === 'carry' ? { hip: [0, -380], lean: .05, footF: [40, -36, 0], footB: [-44, -40, 0] } : Object.assign(walkPose(W0), mode === 'run' ? { lean: .14 } : {});
      pose = Object.assign({}, base);
      if (!o.empty && mode !== 'run') { pose.handB = [30, -340]; pose.handF = [140, -440]; rifle = { a: pose.handB, b: pose.handF, back: 170, fwd: 300 }; }
      else if (mode === 'carry') { pose.handB = [0, -330]; pose.handF = [60, -320]; }
      break;
    }
    case 'sing': case 'bow': {
      pose = { hip: [0, -380], lean: mode === 'bow' ? .12 : .02, footF: [40, -36, 0], footB: [-40, -40, 0], handF: [70, -400], handB: [12, -340] };
      rifle = { a: [70, -20], b: [70, -400], back: 0, fwd: 130 };
      if (mode === 'sing') Object.assign(head, { open: .9, mouth: .25 + .6 * Math.abs(Math.sin(t * 5.3 + ph * 5)), rot: -.12, brow: .3 });
      else head.rot = .45;
      break;
    }
    case 'shake':
      pose = { hip: [0, -380], lean: .06, footF: [44, -36, 0], footB: [-46, -40, 0], handF: [o.reach || 190, -420 + Math.sin(t * 9) * 10], handB: [-20, -330] };
      Object.assign(head, { smile: .7, open: .85 }); break;
    case 'photo':
      pose = { hip: [0, -380], lean: .06, footF: [44, -36, 0], footB: [-46, -40, 0], handF: [150, -470], handB: [30, -430] };
      prop = 'photo'; Object.assign(head, { smile: .7, open: .85, rot: .1 }); break;
    case 'sign':
      pose = { hip: [0, -380], lean: .02, footF: [40, -36, 0], footB: [-40, -40, 0], handF: [70, -770], handB: [14, -730] };
      prop = 'sign'; head.rot = -.05; break;
    case 'cheer':
      pose = { hip: [0, -380 + Math.abs(Math.sin(t * 7 + ph * 3)) * 16], lean: -.03, footF: [40, -36, 0], footB: [-40, -40, 0], handF: [60 + Math.sin(t * 8 + ph) * 20, -760], handB: [-10, -740 + Math.sin(t * 8 + ph) * 20] };
      Object.assign(head, { open: .9, mouth: .7, smile: .8, rot: -.1 }); break;
    case 'dig': {
      pose = Object.assign({}, stoopPose(t, ph * 3, true)); delete pose.head; prop = 'shovel'; break;
    }
    case 'kick': {
      const k = o.k || 0;
      pose = { lean: .12, hip: [0, -372], footF: [lerp(-70, 180, k), -36 - Math.sin(k * Math.PI) * 110, lerp(-.3, .7, k)], footB: [-30, -40, 0], handF: [110, -330], handB: [-90, -360] };
      Object.assign(head, { open: .9, smile: .5 }); break;
    }
    case 'climb': {
      const st = Math.sin((o.u || 0) * Math.PI * 7);
      pose = { lean: .18, hip: [30, -390], footF: [100, -120 + st * 60, .1], footB: [40, -60 - st * 60, .1], handF: [170, -640 - st * 40], handB: [120, -560 + st * 40] };
      head.rot = -.2; break;
    }
    default: pose = { hip: [0, -380], footF: [40, -36, 0], footB: [-44, -40, 0] };
  }
  pose.head = head;
  return { pose, rifle, prop };
}
function trRifle(c, r, skin) {
  const { a, b, back, fwd } = r, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const s = [a[0] - ux * back, a[1] - uy * back], m = [b[0] + ux * fwd, b[1] + uy * fwd];
  line(c, [s, a], '#4a2c18', 24, 1, false); line(c, [a, b], '#6a4226', 18, 1, false); line(c, [a, m], '#1c1e22', 11, 1, false);
  line(c, [a, m], '#6a7280', 3.5, .8, false); line(c, [m, [m[0] + ux * 70, m[1] + uy * 70]], '#c8d0dc', 5, .9, false);
  fill(c, circle(a[0], a[1], 17), skin); fill(c, circle(b[0], b[1], 17), skin);
  return m;
}
function trSprite(c, cam, X, Z, side, mode, o) {
  const outfit = (side > 0 ? 'trB' : 'trG') + (o.v || 0), facing = o.face || side;
  p3stand(c, cam, X, Z, g => {
    if (o.lift) g.translate(0, -o.lift / .52); else fill(g, oval(0, 4, 170, 28), '#000000', .34);
    let r = trPose(mode, o.t, o);
    if (o.to && o.u2 > 0) r = trMix(r, trPose(o.to, o.t, o), clamp(o.u2));
    if (o.empty) r.rifle = null;
    puppet(g, 0, 0, 1, r.pose, outfit, side > 0 ? TR_LB : TR_LG, facing);
    g.save(); g.scale(facing, 1);
    const sk = OUTFITS[outfit].skin[0];
    if (r.rifle) { const m = trRifle(g, r.rifle, sk); if (mode === 'aim' && o.age < .07) { glow(g, m[0], m[1], 260, '255,200,110', .95); fill(g, poly([[m[0], m[1] - 38], [m[0] + 120, m[1]], [m[0], m[1] + 38], [m[0] - 20, m[1]]]), '#ffe9a0', .95); } }
    if (r.prop === 'shovel') { const p = r.pose, p0 = [p.handB[0] - 20, p.handB[1] - 130], p1 = [p.handF[0] + 60, -6]; line(g, [p0, p1], '#6a4226', 12, 1, false); cel(g, oval(p1[0] + 6, p1[1] - 14, 34, 52), { base: '#8a929c', shade: '#4a525c', light: [-.5, -.8], depth: 5, lw: 3 }); }
    if (r.prop === 'sign') { line(g, [[70, -700], [70, -1010]], '#4a3018', 10, 1, false); cel(g, box(-40, -1130, 330, 210, 8), { base: '#e9dfc4', shade: '#b4a680', light: [-.5, -.8], depth: 6, lw: 5 }); for (let i = 0; i < 3; i++) line(g, [[-10, -1090 + i * 56], [250, -1090 + i * 56 + (i % 2 ? 6 : -6)]], '#2a2016', 12, .9, false); }
    if (r.prop === 'photo') { g.save(); g.translate(176, -500); g.rotate(-.15); cel(g, box(-34, -44, 68, 88, 4), { base: '#f2ecdc', shade: '#b8ae94', light: [-.5, -.8], depth: 3, lw: 3 }); fill(g, box(-24, -34, 48, 52), '#6a5a4a', .8); g.restore(); }
    g.restore();
  });
}
function trTreeDraw(c, lit, t) {
  line(c, [[0, 0], [0, -90]], '#3a2414', 26, 1, false);
  const tiers = [[-70, 200, 250], [-210, 150, 210], [-340, 100, 170], [-450, 60, 120]];
  tiers.forEach(([y, w, h], i) => {
    cel(c, poly([[-w, y], [w, y], [0, y - h]]), { base: '#1e4a2e', shade: '#0c2416', light: [-.5, -.8], depth: 10, lw: 4 });
    fill(c, poly([[-w * .7, y - h * .3], [-w * .25, y - h * .66], [w * .1, y - h * .55]]), '#e6edf6', .5);
  });
  const spots = [[-120, -120], [90, -150], [-60, -250], [110, -280], [-40, -370], [60, -400], [0, -480], [-150, -90], [150, -100], [0, -190]];
  spots.forEach(([x, y], j) => {
    const on = clamp(lit * 11 - j), fl = .85 + .15 * Math.sin(t * 9 + j * 2);
    if (on > 0) { glow(c, x, y, 120 * on * fl, '255,190,90', .75); fill(c, circle(x, y, 8 * on), '#ffe8a0'); }
    else fill(c, circle(x, y, 6), '#d8d2c0', .9);
  });
}
function trCrossDraw(c) {
  line(c, [[0, 0], [0, -190]], '#6a4a2a', 16, 1, false); line(c, [[-56, -140], [56, -140]], '#6a4a2a', 14, 1, false);
  line(c, [[-3, -190], [-3, -8]], '#a88a5a', 4, .6, false); fill(c, oval(0, -192, 22, 8), '#e6edf6', .9);
}
function trLadderDraw(c) {
  line(c, [[-50, 0], [-30, -360]], '#5a3a1e', 12, 1, false); line(c, [[50, 0], [30, -360]], '#5a3a1e', 12, 1, false);
  for (let i = 1; i < 7; i++) line(c, [[-48 + i * 3, -i * 50], [48 - i * 3, -i * 50]], '#7a5428', 9, 1, false);
}

// ---- the stage: sky, ground, trenches, wire, then actors sorted far to near -------------------
function trBegin(c, t, cam, o) {
  const W3 = { c, t, cam, items: [], tr: [], o, booms: o.booms || [] }, S = TRSKY[o.sky || 'night'], F = P3.F;
  const hz = clamp(p3horizon(cam), -300, 2600);
  c.fillStyle = vgrad(c, 0, Math.max(hz, 4), [[0, S[0]], [1, S[1]]]); c.fillRect(0, 0, W, Math.max(hz, 0));
  c.fillStyle = vgrad(c, Math.min(hz, 1900), 1920, [[0, S[2]], [1, S[3]]]); c.fillRect(0, Math.max(hz, 0), W, 1920 - Math.max(hz, 0));
  if (hz > 0 && hz < 1920) {
    if (o.sky === 'night' || o.sky === 'dusk') { for (let i = 0; i < 90; i++) { const az = -1.6 + hash(i) * 3.2, el = .03 + hash(i + 9) * .6, x = 540 + F * Math.tan(az - cam.yaw), y = hz - F * Math.tan(el) * .8; if (y > 0 && y < hz - 10 && x > -10 && x < 1090) fill(c, circle(x, y, .8 + hash(i + 3) * 1.6), '#ffffff', .4 + hash(i + 5) * .5); }
      const mx = 540 + F * Math.tan(-.15 - cam.yaw), my = hz - F * .42; if (my > -100) { glow(c, mx, my, 360, '200,215,255', .3); fill(c, circle(mx, my, 46), '#f0f3ff', .92); } }
    c.save(); c.globalAlpha = .9;
    for (let i = 0; i < 60; i++) { const az = -1.5 + i * .052 + hash(i) * .02, x = 540 + F * Math.tan(az - cam.yaw), h = 40 + hash(i + 4) * 110 * (i % 7 === 0 ? 1.6 : 1); if (x < -80 || x > 1160) continue; fill(c, poly([[x - 22, hz + 6], [x, hz - h], [x + 22, hz + 6]]), S[4]); }
    c.restore();
    c.fillStyle = vgrad(c, hz - 70, hz + 120, [[0, 'rgba(0,0,0,0)'], [.5, S[1] + 'aa'], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, hz - 70, W, 190);
  }
  // ground detail gives the glide something to slide past
  const flat = Math.max(.12, Math.sin(Math.abs(cam.ph) + .1)), dark = o.sky === 'night' ? '#0c1226' : o.sky === 'grey' ? '#4a4038' : '#8a8478';
  for (let i = 0; i < 120; i++) {
    const X = -900 + hash(i) * 1800, Z = -600 + hash(i + 7) * 4800, p = p3(cam, X, 0, Z); if (p.zc < P3.NEAR * 2 || p.y > 2100) continue;
    const w = (24 + hash(i + 2) * 70) * p.k; fill(c, oval(p.x, p.y, w, w * .28 * flat * 1.6), dark, .22);
  }
  const trenchCol = o.sky === 'night' ? '#0a0e1c' : '#3a2e28', z0 = -3000, z1 = 8000;
  for (const sd of [-1, 1]) p3poly(c, cam, [[sd * 420, 0, z0], [sd * 650, 0, z0], [sd * 650, 0, z1], [sd * 420, 0, z1]], trenchCol, .95);
  for (const [x, z, r] of [[-120, 500, 130], [160, 1300, 160], [-60, 2100, 140], [90, 300, 110]]) { const p = p3(cam, x, 0, z); if (p.zc > P3.NEAR * 2) fill(c, oval(p.x, p.y, r * p.k, r * p.k * .3 * flat * 1.6), '#241a14', .55); }
  const bag = o.sky === 'night' ? [['#4a4538', '#2a261e', '#1a1812']] : [['#9a8c6c', '#7a6e52', '#5a503a']];
  for (let z = -2600; z < 7600; z += 260) for (const sd of [-1, 1]) { const p = p3(cam, sd * 380, 0, z + 130); if (p.zc > P3.NEAR && p.zc < 9000) W3.items.push({ z: p.zc, fn: () => p3box(c, cam, Math.min(sd * 340, sd * 410), Math.max(sd * 340, sd * 410), z, z + 250, 76, bag[0]) }); }
  if (o.wire !== false) for (let z = -2400; z < 7400; z += 300) for (const sd of [-1, 1]) {
    const X = sd * 215, p = p3(cam, X, 0, z); if (p.zc < P3.NEAR || p.zc > 9000) continue;
    W3.items.push({ z: p.zc, fn: () => {
      const a = p3(cam, X, 0, z), b = p3(cam, X, 130, z); line(c, [[a.x, a.y], [b.x, b.y]], '#2a2018', Math.max(2, 7 * a.k), 1, false);
      for (const h of [40, 80, 120]) { const q0 = p3(cam, X, h + Math.sin(z) * 6, z), q1 = p3(cam, X, h, z + 300); if (q1.zc > P3.NEAR) line(c, [[q0.x, q0.y], [(q0.x + q1.x) / 2, (q0.y + q1.y) / 2 + 5 * q0.k], [q1.x, q1.y]], '#7a8290', Math.max(1, 2.2 * a.k), .85, true); }
    } });
  }
  W3.s = (X, Z, side, mode, oo = {}) => { const p = p3(cam, X, 0, Z); if (p.zc > P3.NEAR * 2) W3.items.push({ z: p.zc, fn: () => trSprite(c, cam, X, Z, side, mode, Object.assign({ t }, oo)) }); };
  W3.prop = (X, Z, draw, sc = .52, lift = 0) => { const p = p3(cam, X, lift, Z); if (p.zc > P3.NEAR * 2) W3.items.push({ z: p.zc, fn: () => p3stand(c, cam, X, Z, draw, sc) }); };
  W3.tree = (X, Z, lit) => W3.prop(X, Z, g => trTreeDraw(g, lit, t), .62);
  W3.cross = (X, Z) => W3.prop(X, Z, trCrossDraw, .7);
  W3.ball = (X, Y, Z) => { const p = p3(cam, X, Y, Z); if (p.zc > P3.NEAR) W3.items.push({ z: p.zc, fn: () => { fill(c, oval(p.x, p3(cam, X, 0, Z).y + 4, 26 * p.k, 8 * p.k), '#000000', .3); c.save(); c.translate(p.x, p.y); c.rotate(t * 6); cel(c, circle(0, 0, 26 * p.k), { base: '#f2ecde', shade: '#a8a08c', light: [-.5, -.8], depth: 4, lw: 3 }); for (let i = 0; i < 5; i++) fill(c, circle(Math.cos(i * 1.26) * 11 * p.k, Math.sin(i * 1.26) * 11 * p.k, 5 * p.k), '#1a1a1a'); c.restore(); } }); };
  W3.crew = (crew, until, calm = 0) => { for (const m of crew) { const age = trAge(t, m.per, m.ph, until); W3.s(m.X, m.Z, m.side, 'aim', { v: m.v, ph: m.ph * 9, age, to: 'carry', u2: calm }); if (age < .3 && calm < .5) W3.tr.push({ X: m.X + m.side * 330, Z: m.Z, side: m.side, age }); } };
  return W3;
}
function trEnd(W3) {
  const { c, cam, t } = W3;
  W3.items.sort((a, b) => b.z - a.z).forEach(i => i.fn());
  for (const q of W3.tr) { const u = q.age / .24, h = q.X + q.side * u * 900, tl = q.X + q.side * Math.max(0, u - .4) * 900, a = p3(cam, h, 285, q.Z), b = p3(cam, tl, 285, q.Z); if (a.zc > P3.NEAR && b.zc > P3.NEAR && u < 1.3) { line(c, [[b.x, b.y], [a.x, a.y]], '#fff1b8', Math.max(2, 5 * a.k), .9, false); glow(c, a.x, a.y, 40 * a.k, '255,220,140', .8); } }
  for (const b of W3.booms) {
    const age = t - b.t0; if (age < 0 || age > 1.5) continue; const p = p3(cam, b.x, 0, b.z); if (p.zc < P3.NEAR) continue;
    const u = age / 1.5, r = (90 + 260 * easeOut(Math.min(1, u * 1.4))) * p.k;
    if (age < .22) glow(c, p.x, p.y - 60 * p.k, 520 * p.k, '255,200,120', 1 - age / .22);
    fill(c, circle(p.x, p.y - r * .6, r * .8), '#14100e', .6 * (1 - u)); fill(c, circle(p.x - r * .4, p.y - r * 1.0, r * .6), '#2a2420', .5 * (1 - u)); fill(c, circle(p.x + r * .35, p.y - r * 1.3, r * .5), '#3a3430', .4 * (1 - u));
    for (let i = 0; i < 9; i++) { const a = hash(i + b.x) * 6.28, d = easeOut(u) * (200 + hash(i) * 260) * p.k; line(c, [[p.x + Math.cos(a) * d * .7, p.y - Math.abs(Math.sin(a)) * d - 10], [p.x + Math.cos(a) * d, p.y - Math.abs(Math.sin(a)) * d * 1.1 - 22]], '#ffd890', 4, (1 - u), false); }
  }
  if (W3.o.flares) for (let i = 0; i < W3.o.flares; i++) { const p = p3(cam, -200 + i * 420 + Math.sin(t * .5 + i) * 60, 1500 - ((t * 120 + i * 300) % 700) * .3, 1400 + i * 500); if (p.zc > P3.NEAR) glow(c, p.x, p.y, 200 * p.k, "255,240,200", .28); }
  rnSnow(c, t, W3.o.snow == null ? 60 : W3.o.snow, W3.o.sky === 'night' ? .75 : .5);
  shade(c, W3.o.sky === 'night' ? .34 : .22);
}
const trCam = (t, d, keys) => p3cam(t, keys.map(k => [k[0] * d, ...k.slice(1)]));
// camera keys: [u, distance, pitch, tx, ty, tz, yaw]

// ---- hook: the shooting, then the silence -------------------------------------------------------
const TR_HB = trCrew(7, 1, 80, 220, 1), TR_HG = trCrew(6, -1, 150, 250, 2);
function trHook1(c, t, d, T) {
  const cam = trCam(t, d, [[0, 1250, 3, -40, 180, 500, 36], [1, 1150, 4, -30, 180, 1000, 26]]);
  const W3 = trBegin(c, t, cam, { sky: 'night', flares: 3 });
  W3.crew(TR_HB, 1e9); W3.crew(TR_HG, 1e9); W3.booms.push({ x: 40, z: 900, t0: .9 }, { x: -60, z: 1500, t0: 1.5 });
  trEnd(W3);
}
function trHook2(c, t, d, T) {
  const st = T.at('stop'), cam = trCam(t, d, [[0, 1150, 4, -30, 180, 900, 26], [.55, 1500, 6, 0, 170, 1000, 8], [1, 1700, 8, 0, 170, 1000, -6]]);
  const W3 = trBegin(c, t, cam, { sky: 'night', flares: 3, snow: 40 + Math.round(60 * seg(t, st, st + 1)) });
  const calm = ease(seg(t, st + .05, st + .7));
  W3.crew(TR_HB, st, calm); W3.crew(TR_HG, st, calm);
  trEnd(W3);
}
function trHook3(c, t, d, T) {
  const cam = trCam(t, d, [[0, 1500, 5, 300, 220, 700, -22], [1, 850, 3, 430, 230, 800, -6]]);
  const lit = seg(t, 0, d * .8), W3 = trBegin(c, t, cam, { sky: 'night', snow: 90 });
  for (let i = 0; i < 4; i++) W3.tree(372, 380 + i * 330, clamp(lit * 1.4 - i * .12));
  for (let i = 0; i < 3; i++) W3.s(465, 520 + i * 330, -1, 'sing', { v: i, ph: i * .7 });
  W3.s(-470, 700, 1, 'carry', { v: 0 });
  trEnd(W3);
}
// ---- the line --------------------------------------------------------------------------------------
function trTrench(c, t, d, T) {
  const cam = trCam(t, d, [[0, 800, 3, -420, 210, 100, 42], [1, 800, 4, -420, 210, 1100, 30]]);
  const W3 = trBegin(c, t, cam, { sky: 'dusk', snow: 90 });
  W3.s(-500, 450, 1, 'carry', { v: 0 }); W3.s(-520, 1250, 1, 'dig', { v: 2, ph: 1 }); W3.s(-470, 1500, 1, 'carry', { v: 1 });
  const wd = lerp(150, 900, t / d), walk = 560 + wd * .55; W3.s(-540, walk, 1, 'walk', { v: 1, wph: walk / 152 });
  W3.s(-495, 850, 1, 'dig', { v: 0, ph: 3 });
  W3.s(480, 300, -1, 'carry', { v: 1 });
  trEnd(W3);
}
function trSlog(c, t, d, T) {
  const cam = trCam(t, d, [[0, 1500, 8, 0, 180, 800, 30], [1, 1700, 22, 0, 120, 1100, -28]]);
  const W3 = trBegin(c, t, cam, { sky: 'grey', snow: 70 });
  W3.crew(TR_HB, 1e9); W3.crew(TR_HG, 1e9);
  W3.booms.push({ x: 20, z: 700, t0: .1 }, { x: -110, z: 1300, t0: .8 }, { x: 80, z: 1000, t0: 1.4 });
  trEnd(W3);
}
// ---- carols -------------------------------------------------------------------------------------------
function trCarol1(c, t, d, T) {
  const cam = trCam(t, d, [[0, 1900, 4, 430, 190, 1200, 30], [1, 1400, 4, 420, 200, 1250, 24]]);
  const W3 = trBegin(c, t, cam, { sky: 'night', snow: 100 });
  for (let i = 0; i < 6; i++) W3.tree(376, 400 + i * 380, 0);
  for (let i = 0; i < 5; i++) W3.s(472, 450 + i * 380, -1, 'carry', { v: i % 3 });
  for (let i = 0; i < 4; i++) W3.s(-470, 300 + i * 400, 1, 'carry', { v: i % 3 });
  trEnd(W3);
}
function trCandles(c, t, d, T) {
  const cam = trCam(t, d, [[0, 1250, 5, 380, 230, 1000, 24], [1, 800, 3, 400, 260, 1250, -8]]), a = T.at('candles');
  const W3 = trBegin(c, t, cam, { sky: 'night', snow: 90 });
  for (let i = 0; i < 6; i++) W3.tree(372, 520 + i * 300, clamp((t - a - i * .22) / .9));
  for (let i = 0; i < 3; i++) W3.s(468, 600 + i * 500, -1, 'carry', { v: i });
  trEnd(W3);
}
function trSing(c, t, d, T) {
  const cam = trCam(t, d, [[0, 900, 4, 420, 260, 1100, -38], [1, 800, 3, 430, 260, 1150, 14]]);
  const W3 = trBegin(c, t, cam, { sky: 'night', snow: 80 });
  for (let i = 0; i < 4; i++) W3.tree(372, 750 + i * 250, 1);
  for (let i = 0; i < 5; i++) W3.s(470 + (i % 2) * 40, 780 + i * 190, -1, 'sing', { v: i % 3, ph: i * .6 });
  trEnd(W3);
}
function trBrit(c, t, d, T) {
  const cam = trCam(t, d, [[0, 800, 3, -420, 250, 1100, 34], [.5, 1000, 4, -300, 240, 1100, -8], [1, 2000, 10, 0, 150, 1200, -26]]);
  const W3 = trBegin(c, t, cam, { sky: 'night', snow: 90 });
  for (let i = 0; i < 6; i++) W3.tree(372, 500 + i * 330, 1);
  for (let i = 0; i < 5; i++) W3.s(-470 - (i % 2) * 30, 800 + i * 210, 1, 'sing', { v: i % 3, ph: i * .5 + 2 });
  for (let i = 0; i < 4; i++) W3.s(472, 650 + i * 400, -1, 'sing', { v: i % 3, ph: i });
  trEnd(W3);
}
// ---- the sign ---------------------------------------------------------------------------------------------
function trSignWide(c, t, d, T) {
  const cam = trCam(t, d, [[0, 1400, 5, 330, 300, 800, 26], [1, 800, 3, 400, 400, 860, 8]]), u = ease(seg(t, 0, d * .6));
  const W3 = trBegin(c, t, cam, { sky: 'night', snow: 90 });
  for (let i = 0; i < 4; i++) W3.tree(372, 500 + i * 330, 1);
  W3.s(440, 860, -1, 'sign', { v: 1, lift: 76 * u }); W3.s(468, 1000, -1, 'carry', { v: 0 }); W3.s(-470, 700, 1, 'carry', { v: 2 });
  trEnd(W3);
}
function trSignRep(c, t, d, T) {
  const cam = trCam(t, d, [[0, 1500, 5, 300, 260, 900, 14], [1, 1400, 5, -320, 260, 900, 34]]), u = ease(seg(t, d * .3, d * .85));
  const W3 = trBegin(c, t, cam, { sky: 'night', snow: 90 });
  for (let i = 0; i < 3; i++) W3.tree(372, 500 + i * 400, 1);
  W3.s(440, 860, -1, 'sign', { v: 1, lift: 76 });
  W3.s(-440, 900, 1, 'sign', { v: 0, lift: 76 * u }); W3.s(-470, 1050, 1, 'carry', { v: 1 });
  trEnd(W3);
}
// ---- climbing out ---------------------------------------------------------------------------------------------
function trClimb1(c, t, d, T) {
  const x = lerp(-440, -170, ease(seg(t, d * .4, d))), u = seg(t, 0, d * .4), walkd = Math.max(0, x + 440) / 152 * .52 * 1.9;
  const cam = trCam(t, d, [[0, 800, 3, -430, 250, 780, 40], [.5, 900, 4, -380, 230, 800, 20], [1, 1150, 4, -170, 230, 820, -6]]);
  const W3 = trBegin(c, t, cam, { sky: 'dawn', snow: 60 });
  W3.prop(-452, 820, trLadderDraw, .6);
  for (let i = 0; i < 3; i++) W3.s(-480, 450 + i * 260 + (i > 0 ? 450 : 0), 1, 'carry', { v: i });
  if (t < d * .4) W3.s(-430, 800, 1, 'climb', { v: 1, u, lift: lerp(-60, 76, ease(u)), empty: true });
  else W3.s(x, 800, 1, 'walk', { v: 1, wph: walkd, empty: true, lift: 0 });
  W3.s(470, 760, -1, 'carry', { v: 0 }); W3.s(480, 1000, -1, 'carry', { v: 2 });
  trEnd(W3);
}
function trClimb2(c, t, d, T) {
  const cam = trCam(t, d, [[0, 1000, 4, 440, 240, 800, -30], [1, 1300, 5, 20, 240, 800, 4]]), x = lerp(440, 190, ease(seg(t, d * .25, d)));
  const W3 = trBegin(c, t, cam, { sky: 'dawn', snow: 60 });
  W3.s(-170, 800, 1, 'shake', { v: 1, reach: 120 });
  if (t < d * .25) W3.s(440, 880, -1, 'climb', { v: 2, u: t / (d * .25), lift: lerp(-60, 76, ease(t / (d * .25))), empty: true });
  else W3.s(x, 880, -1, 'walk', { v: 2, wph: (440 - x) / 152 * .52 * 1.9, empty: true });
  W3.s(-480, 700, 1, 'carry', { v: 0 }); W3.s(-480, 1000, 1, 'carry', { v: 2 }); W3.s(480, 1100, -1, 'carry', { v: 1 });
  trEnd(W3);
}
function trCrowd(W3, prog, n, mine = 0, handsAt = 1) {
  for (const side of [-1, 1]) for (let i = 0; i < n; i++) {
    const Z = 80 + hash(i * 3 + side + mine) * 1700, p = clamp(prog * 1.4 - hash(i + side * 5) * .4), endX = side * (50 + hash(i + 7) * 190), X = lerp(side * 470, endX, ease(p));
    const here = p >= 1, mode = here ? (hash(i + 11) < .5 ? 'shake' : 'cheer') : 'walk';
    W3.s(X, Z, -side, mode, { v: (i + (side > 0 ? 1 : 0)) % 3, wph: Math.abs(side * 470 - X) / 152 * .52 * 1.9, empty: true, ph: i, reach: 130 });
  }
}
function trClimb3(c, t, d, T) {
  const cam = trCam(t, d, [[0, 1250, 8, 0, 120, 900, -12], [1, 2900, 55, 0, 0, 900, 10]]);
  const W3 = trBegin(c, t, cam, { sky: 'dawn', snow: 40 });
  trCrowd(W3, seg(t, 0, d * 1.1) * .8, 20);
  trEnd(W3);
}
// ---- meeting -------------------------------------------------------------------------------------------------
function trMeet(c, t, d, T) {
  const cam = trCam(t, d, [[0, 2600, 50, 0, 0, 900, 10], [1, 1300, 12, 0, 120, 950, -14]]);
  const W3 = trBegin(c, t, cam, { sky: 'dawn', snow: 30 });
  trCrowd(W3, .8 + seg(t, 0, d) * .2, 20);
  trEnd(W3);
}
function trMeetMid(c, t, d, T) {
  const cam = trCam(t, d, [[0, 1100, 6, -40, 230, 900, 28], [1, 1000, 5, 40, 230, 900, -22]]);
  const W3 = trBegin(c, t, cam, { sky: 'dawn', snow: 30 });
  trCrowd(W3, 1, 12, 3);
  trEnd(W3);
}
function trMeet3(c, t, d, T) {
  const cam = trCam(t, d, [[0, 620, 4, 0, 260, 800, 38], [1, 700, 5, 0, 270, 840, -34]]);
  const W3 = trBegin(c, t, cam, { sky: 'dawn', snow: 30 });
  W3.s(-95, 800, 1, 'photo', { v: 0 }); W3.s(95, 800, -1, 'shake', { v: 1, reach: 150 });
  W3.s(-230, 1050, 1, 'photo', { v: 2, ph: 2 }); W3.s(-60, 1060, -1, 'cheer', { v: 0, ph: 4 });
  W3.s(260, 640, -1, 'photo', { v: 2, ph: 3 }); W3.s(120, 650, 1, 'cheer', { v: 1, ph: 1 });
  trEnd(W3);
}
// ---- the dead, the game -----------------------------------------------------------------------------------------
function trBury(c, t, d, T) {
  const cam = trCam(t, d, [[0, 1250, 8, 0, 230, 400, 40], [.6, 1250, 8, 0, 230, 900, 10], [1, 1700, 10, 0, 200, 1000, -26]]), done = seg(t, d * .5, d * .8);
  const W3 = trBegin(c, t, cam, { sky: 'dawn', snow: 40 });
  for (let i = 0; i < 6; i++) { const Z = 300 + i * 190, grave = clamp((t - i * .12) / 1.0); if (grave > .9) W3.cross(0, Z + 60); if (done < .5) { W3.s(-120, Z, 1, 'dig', { v: i % 3, ph: i }); W3.s(120, Z + 30, -1, 'dig', { v: (i + 1) % 3, ph: i + 2 }); } else { W3.s(-120, Z, 1, 'bow', { v: i % 3, ph: i, empty: false }); W3.s(120, Z + 30, -1, 'bow', { v: (i + 1) % 3, ph: i }); } }
  trEnd(W3);
}
function trGame(c, t, d, T) {
  const k = seg(t, d * .35, d * .55), bx = lerp(-120, 150, ease(seg(t, d * .5, d * .8))), by = Math.sin(seg(t, d * .5, d * .8) * Math.PI) * 190 + 26;
  const cam = trCam(t, d, [[0, 1200, 9, 0, 170, 1000, 38], [1, 1000, 6, 40, 180, 1000, -24]]);
  const W3 = trBegin(c, t, cam, { sky: 'dawn', snow: 20 });
  for (let i = 0; i < 4; i++) { W3.s(-300, 560 + i * 200, 1, 'cheer', { v: i % 3, ph: i, empty: true }); W3.s(300, 600 + i * 190, -1, 'cheer', { v: (i + 1) % 3, ph: i + 3, empty: true }); }
  const rx = (a, b) => lerp(a, b, ease(seg(t, 0, d * .6)));
  W3.s(-140, 960, 1, 'kick', { v: 0, k }); W3.s(rx(-260, -60), 1120, 1, 'run', { v: 1, wph: t * 2.2 }); W3.s(rx(260, 90), 1000, -1, 'run', { v: 2, wph: t * 2.4 }); W3.s(rx(300, 160), 860, -1, 'run', { v: 0, wph: t * 2.1 });
  W3.ball(t < d * .5 ? -50 : bx, t < d * .5 ? 26 : by, 960 + (t < d * .5 ? 0 : (bx + 120) * .4));
  trEnd(W3);
}
// ---- the war goes on --------------------------------------------------------------------------------------------------
function trWar1(c, t, d, T) {
  const g = T.at('guns'), cam = trCam(t, d, [[0, 1100, 6, -380, 220, 400, -40], [1, 1300, 6, 100, 200, 1100, 26]]);
  const W3 = trBegin(c, t, cam, { sky: 'grey', snow: 70 });
  W3.crew(TR_HB, 1e9, 1 - ease(seg(t, g, g + .4))); W3.crew(TR_HG, 1e9, 1 - ease(seg(t, g, g + .4)));
  W3.booms.push({ x: 0, z: 800, t0: g + .5 }, { x: -80, z: 1300, t0: g + 1.0 }, { x: 70, z: 500, t0: g + 1.4 });
  trEnd(W3);
}
function trWar2(c, t, d, T) {
  const cam = trCam(t, d, [[0, 1300, 8, 0, 200, 1100, 24], [1, 3300, 32, 0, 0, 1700, -12]]);
  const W3 = trBegin(c, t, cam, { sky: 'grey', snow: 80, wire: true });
  W3.crew(TR_HB, 1e9); W3.crew(TR_HG, 1e9);
  for (let i = 0; i < 16; i++) W3.cross(-130 + hash(i) * 260, 200 + i * 130);
  for (let i = 0; i < 6; i++) W3.booms.push({ x: -100 + hash(i + 3) * 200, z: 500 + hash(i) * 1500, t0: .2 + i * .45 });
  trEnd(W3);
}
// ---- after ---------------------------------------------------------------------------------------------------------------
function trLast1(c, t, d, T) {
  const cam = trCam(t, d, [[0, 1400, 6, -30, 200, 700, 24], [1, 1500, 7, 30, 200, 1000, -14]]);
  const W3 = trBegin(c, t, cam, { sky: 'night', snow: 100 });
  for (let i = 0; i < 18; i++) W3.cross(-140 + hash(i) * 280, 200 + i * 120);
  trEnd(W3);
}
function trLast2(c, t, d, T) {
  const cam = trCam(t, d, [[0, 1000, 6, 0, 220, 900, 20], [1, 2300, 22, 0, 60, 1100, -8]]);
  const W3 = trBegin(c, t, cam, { sky: 'night', snow: 110 });
  for (let i = 0; i < 7; i++) { W3.tree(372, 300 + i * 330, 1); W3.tree(-372, 400 + i * 330, 1); }
  for (let i = 0; i < 6; i++) { W3.s(470, 400 + i * 300, -1, 'sing', { v: i % 3, ph: i }); W3.s(-470, 500 + i * 300, 1, 'sing', { v: i % 3, ph: i + 2 }); }
  trEnd(W3);
}
function trFinale3(c, t, d, T) {
  const cam = trCam(t, d, [[0, 2300, 22, 0, 60, 1100, -8], [1, 2600, 28, 0, 40, 1150, -14]]);
  const W3 = trBegin(c, t, cam, { sky: 'night', snow: 110 });
  for (let i = 0; i < 7; i++) { W3.tree(372, 300 + i * 330, 1); W3.tree(-372, 400 + i * 330, 1); }
  for (let i = 0; i < 6; i++) { W3.s(470, 400 + i * 300, -1, 'sing', { v: i % 3, ph: i }); W3.s(-470, 500 + i * 300, 1, 'sing', { v: i % 3, ph: i + 2 }); }
  trEnd(W3);
  c.fillStyle = vgrad(c, 1180, 1920, [[0, 'rgba(4,6,14,0)'], [.35, 'rgba(4,6,14,.82)'], [1, 'rgba(4,6,14,.7)']]); c.fillRect(0, 1180, W, 740);
  endCard(c, t, d, T);
}
{
  const sing = (T, d) => [['rise', 0, .06, 0, d], ['shimmer', .3, .08]];
  Object.assign(SHOT_LIBRARY, {
    trHook1: { draw: trHook1, cues: (T, d) => [['wash', 0, .06, 0, d], ['thunder', .9, .1], ['thunder', 1.5, .08], ...trCrewCues(TR_HB, 1e9, d), ...trCrewCues(TR_HG, 1e9, d)] },
    trHook2: { draw: trHook2, cues: (T, d) => [['wash', 0, .06, 0, d], ...trCrewCues(TR_HB, T.at('stop'), d), ...trCrewCues(TR_HG, T.at('stop'), d), ['rise', T.at('stop'), .06, 0, d - T.at('stop')]] },
    trHook3: { draw: trHook3, cues: (T, d) => [['rise', 0, .07, 0, d], ['shimmer', .3, .1], ['shimmer', .8, .1]] },
    trTrench: { draw: trTrench, cues: (T, d) => [['wash', 0, .07, 0, d], ['step', .3, .07], ['step', .7, .07]] },
    trSlog: { draw: trSlog, cues: (T, d) => [['wash', 0, .05, 0, d], ['thunder', .1, .12], ['thunder', .8, .1], ['thunder', 1.4, .12], ...trCrewCues(TR_HB, 1e9, d, .05), ...trCrewCues(TR_HG, 1e9, d, .05)] },
    trCarol1: { draw: trCarol1, cues: (T, d) => [['wash', 0, .06, 0, d], ['rise', 0, .05, 0, d]] },
    trCandles: { draw: trCandles, cues: (T, d) => [['shimmer', T.at('candles'), .1], ['shimmer', T.at('candles') + .5, .1], ['shimmer', T.at('trees'), .1], ['rise', 0, .06, 0, d]] },
    trSing: { draw: trSing, cues: sing },
    trBrit: { draw: trBrit, cues: sing },
    trSignWide: { draw: trSignWide, cues: (T, d) => [['wood', .4, .1], ['rise', 0, .05, 0, d]] },
    trSignRep: { draw: trSignRep, cues: (T, d) => [['wood', .4, .1], ['rise', 0, .05, 0, d]] },
    trClimb1: { draw: trClimb1, cues: (T, d) => [['wood', .2, .12], ['wood', .5, .1], ['step', d * .55, .09], ['step', d * .7, .09], ['step', d * .85, .09], ['heart', .2, .1, 0, 1.6]] },
    trClimb2: { draw: trClimb2, cues: (T, d) => [['wood', .1, .1], ['step', d * .5, .09], ['step', d * .7, .09], ['step', d * .9, .09]] },
    trClimb3: { draw: trClimb3, cues: (T, d) => [['rise', 0, .08, 0, d], ['step', .1, .06], ['step', .4, .06], ['step', .7, .06], ['step', 1.0, .06]] },
    trMeet: { draw: trMeet, cues: (T, d) => [['shimmer', .2, .08], ['shimmer', .8, .08], ['step', .3, .05]] },
    trMeetMid: { draw: trMeetMid, cues: (T, d) => [['shimmer', .1, .08]] },
    trMeet3: { draw: trMeet3, cues: (T, d) => [['shimmer', .1, .08], ['shimmer', .6, .08], ['wood', .9, .08]] },
    trBury: { draw: trBury, cues: (T, d) => [['thud', .2, .1], ['thud', .5, .1], ['thud', .8, .1], ['thud', 1.1, .1], ['rise', 0, .05, 0, d]] },
    trGame: { draw: trGame, cues: (T, d) => [['thud', d * .55, .2], ['step', .2, .06], ['step', .6, .06], ['shimmer', d * .8, .08]] },
    trWar1: { draw: trWar1, cues: (T, d) => [['wash', 0, .05, 0, d], ['thunder', T.at('guns') + .5, .13], ['thunder', T.at('guns') + 1.0, .12], ['thunder', T.at('guns') + 1.4, .12], ...trCrewCues(TR_HB, 1e9, d, .05).filter(x => x[1] > T.at('guns')), ...trCrewCues(TR_HG, 1e9, d, .05).filter(x => x[1] > T.at('guns'))] },
    trWar2: { draw: trWar2, cues: (T, d) => [['wash', 0, .06, 0, d], ['thunder', .2, .12], ['thunder', .65, .12], ['thunder', 1.1, .1], ['thunder', 1.55, .12], ...trCrewCues(TR_HB, 1e9, d, .04), ...trCrewCues(TR_HG, 1e9, d, .04)] },
    trLast1: { draw: trLast1, cues: (T, d) => [['wash', 0, .08, 0, d], ['heart', .3, .1, 0, 1.4]] },
    trLast2: { draw: trLast2, cues: sing },
    trFinale3: { draw: trFinale3, endCard: true, cues: T => [['hit', T.at(T.p.after), .22], ['shimmer', .5, .1]] }
  });
}
