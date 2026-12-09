// Doodle kit, part 2: the head. A 3D-aware ellipsoid head (so it can turn), with eyes, brows,
// mouth, ears, hair and the beanie / bun placed in head-local 3D and projected each frame.
// Head-local space: origin at the head centre, x right, y down, z out of the face.
'use strict';
const DSKIN = { base: '#fbe3cf', shade: '#e8bf9f', blush: '#f2a7a0', lip: '#c9645a' };
const DCAST = {
  blue: {
    hoodie: '#0a5fd8', hoodieShade: '#06409f', hoodieHi: '#3f8cff', hair: '#2e1a12', hairHi: '#5a3926', cap: '#171313', capHi: '#4a4242',
    style: 'beanie'
  },
  purple: {
    hoodie: '#6c2c93', hoodieShade: '#47196a', hoodieHi: '#9a58c4', hair: '#5b2e1f', hairHi: '#8a4a32', band: '#451151',
    style: 'bun'
  },
  gray: {
    hoodie: '#82787c', hoodieShade: '#574e53', hoodieHi: '#aaa1a5', hair: '#1c1311', hairHi: '#3d2e28',
    style: 'tousled'
  }
};

// faceless extras: the same rig as the trio but with no face, so they read as 'other people'
const NPCS = {
  n1: { outfit: 'jacket', hoodie: '#8a7a4a', hoodieShade: '#5a4c2a', hoodieHi: '#b8a874', under: '#f2ede4', collar: '#6a5c36', trim: '#e8d8a8', pants: '#3a4a6a', shoe: '#7a5a3a', hair: '#1c1311', hairHi: '#3d2e28', style: 'tousled', skin: { base: '#e3b08c', shade: '#c28a66' } },
  n2: { outfit: 'shirt', hoodie: '#d8e2ea', hoodieShade: '#9aaab8', hoodieHi: '#ffffff', under: '#f2ede4', collar: '#ffffff', pants: '#5a4a3a', shoe: '#2a2428', hair: '#6b3a22', hairHi: '#9a5a38', band: '#e8d8c0', style: 'bun', skin: { base: '#f4d4b8', shade: '#d9a888' } },
  n3: { outfit: 'jacket', hoodie: '#c64a5a', hoodieShade: '#8a2a38', hoodieHi: '#ee8090', under: '#f4f0e6', collar: '#f4f0e6', stripe: '#f4f0e6', trim: '#f4f0e6', pants: '#2a2a34', shoe: '#e8e2d4', hair: '#161010', hairHi: '#3a2a28', cap: '#e8c04a', capHi: '#fff0a0', style: 'beanie', skin: { base: '#9a6a4a', shade: '#74482e' } },
  n4: { outfit: 'jacket', hoodie: '#4a5668', hoodieShade: '#2a3342', hoodieHi: '#7c8aa2', under: '#d8504a', collar: '#2a3342', trim: '#aab4c4', pants: '#7a6a52', shoe: '#2a2428', hair: '#c9b48a', hairHi: '#eadcb8', style: 'tousled', skin: { base: '#fbe3cf', shade: '#e8bf9f' } },
  n5: { outfit: 'shirt', hoodie: '#d8b44a', hoodieShade: '#9a7a22', hoodieHi: '#f4dc88', under: '#f4f0e6', collar: '#e8c85a', pants: '#2f3f5a', shoe: '#8a3a2a', hair: '#2a1a14', hairHi: '#5a3a2a', band: '#c64a5a', style: 'bun', skin: { base: '#8a5a3c', shade: '#663c24' } },
  n6: { outfit: 'jacket', hoodie: '#3f6a5a', hoodieShade: '#244238', hoodieHi: '#6aa890', under: '#f2ede4', collar: '#2f5244', trim: '#c8e0d4', pants: '#8a8a94', shoe: '#f4f0e6', hair: '#7a7a82', hairHi: '#b4b4bc', style: 'tousled', skin: { base: '#e8c4a4', shade: '#c9a080' } }
};
for (const k in NPCS) DCAST[k] = { ...NPCS[k], faceless: true };
const TROUSER = { base: '#2b2728', shade: '#171414', hi: '#4a4445' }, SHOE = { base: '#fbf8f8', shade: '#cfc8cc', sole: '#e9e3e6' };

const HEAD = { rx: 50, ry: 56, rz: 47 }; // head half-sizes: a normal, not oversized, head
// surface point of the head at longitude u (0 = straight at the viewer) and latitude v (-PI/2 top .. PI/2 chin)
function hp(u, v, s = 1) {
  const y = HEAD.ry * Math.sin(v), r = Math.cos(v), w = 1 - .2 * Math.pow(Math.max(0, Math.sin(v)), 2) - (v < 0 ? .04 * Math.sin(-v) : 0);
  return [HEAD.rx * r * w * Math.sin(u) * s, y * s, HEAD.rz * r * w * Math.cos(u) * s];
}
// unit-ish outward normal at (u, v) in head space
const hn = (u, v) => { const r = Math.cos(v), a = r * Math.sin(u) / HEAD.rx, b = Math.sin(v) / HEAD.ry, d = r * Math.cos(u) / HEAD.rz, l = Math.hypot(a, b, d) || 1; return [a / l, b / l, d / l]; };

// ---- expressions -------------------------------------------------------------------------
// eye: open 0..1, shape 'dot' | 'happy' (^) | 'closed' | 'squint'; look = [dx, dy] -1..1
// brow: lift -1..1 (down..up), tilt -1..1 (+ = inner end down: angry), bend
// mouth: open 0..1, wide -1..1, curve -1(frown)..1(smile), kind 'line'|'o'|'d'|'flat'|'smirk'
const EXPR = {
  neutral: { eL: { open: 1 }, eR: { open: 1 }, bL: { lift: 0, tilt: 0 }, bR: { lift: 0, tilt: 0 }, m: { curve: .45, open: 0, wide: 0 }, blush: 0 },
  smile: { eL: { open: 1 }, eR: { open: 1 }, bL: { lift: .15, tilt: 0 }, bR: { lift: .15, tilt: 0 }, m: { curve: .9, open: 0, wide: .2 }, blush: .3 },
  joy: { eL: { shape: 'happy' }, eR: { shape: 'happy' }, bL: { lift: .45, tilt: -.1 }, bR: { lift: .45, tilt: -.1 }, m: { kind: 'd', open: .85, curve: 1, wide: .5 }, blush: .6 },
  laugh: { eL: { shape: 'happy' }, eR: { shape: 'happy' }, bL: { lift: .5, tilt: -.15 }, bR: { lift: .5, tilt: -.15 }, m: { kind: 'd', open: 1, curve: 1, wide: .8 }, blush: .7 },
  wink: { eL: { open: 1 }, eR: { shape: 'happy' }, bL: { lift: .2, tilt: 0 }, bR: { lift: .05, tilt: 0 }, m: { curve: 1, open: .1, wide: .3, kind: 'smirk' }, blush: .35 },
  surprised: { eL: { open: 1.25 }, eR: { open: 1.25 }, bL: { lift: .95, tilt: 0 }, bR: { lift: .95, tilt: 0 }, m: { kind: 'o', open: .8, curve: 0, wide: -.2 }, blush: 0 },
  angry: { eL: { open: .7, shape: 'squint' }, eR: { open: .7, shape: 'squint' }, bL: { lift: -.45, tilt: 1 }, bR: { lift: -.45, tilt: 1 }, m: { kind: 'flat', curve: -.55, open: 0, wide: .1 }, blush: 0 },
  sad: { eL: { open: .85 }, eR: { open: .85 }, bL: { lift: .2, tilt: -1 }, bR: { lift: .2, tilt: -1 }, m: { curve: -.8, open: 0, wide: -.1 }, blush: 0 },
  worried: { eL: { open: 1 }, eR: { open: 1 }, bL: { lift: .45, tilt: -.9 }, bR: { lift: .45, tilt: -.9 }, m: { kind: 'flat', curve: -.4, open: 0, wide: -.3 }, blush: 0 },
  think: { eL: { open: .9, look: [.7, -.6] }, eR: { open: .9, look: [.7, -.6] }, bL: { lift: .1, tilt: .2 }, bR: { lift: .55, tilt: -.1 }, m: { kind: 'smirk', curve: -.15, open: 0, wide: -.4 }, blush: 0 },
  unsure: { eL: { open: .8 }, eR: { open: .8 }, bL: { lift: .1, tilt: -.5 }, bR: { lift: .3, tilt: .3 }, m: { kind: 'flat', curve: -.1, open: 0, wide: -.1 }, blush: 0 },
  talk: { eL: { open: 1 }, eR: { open: 1 }, bL: { lift: .1, tilt: 0 }, bR: { lift: .1, tilt: 0 }, m: { curve: .5, open: .45, wide: 0 }, blush: .1 },
  sleepy: { eL: { open: .22 }, eR: { open: .22 }, bL: { lift: -.1, tilt: -.3 }, bR: { lift: -.1, tilt: -.3 }, m: { curve: .1, open: 0, wide: -.2 }, blush: 0 },
  smug: { eL: { open: .6 }, eR: { open: .6 }, bL: { lift: .3, tilt: .5 }, bR: { lift: 0, tilt: .5 }, m: { kind: 'smirk', curve: .9, open: 0, wide: .3 }, blush: 0 },
  cry: { eL: { open: .9, tear: 1 }, eR: { open: .9, tear: 1 }, bL: { lift: .4, tilt: -1 }, bR: { lift: .4, tilt: -1 }, m: { kind: 'o', open: .5, curve: -1, wide: .1 }, blush: .3 }
};
// blend a numeric-leaf object toward another
function exprMix(a, b, u) {
  if (u <= 0) return a; if (u >= 1) return b;
  const out = {}; const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    const x = a[k], y = b[k];
    if (typeof x === 'number' && typeof y === 'number') out[k] = x + (y - x) * u;
    else if (x && y && typeof x === 'object' && !Array.isArray(x)) out[k] = exprMix(x, y, u);
    else if (Array.isArray(x) && Array.isArray(y)) out[k] = x.map((v, i) => v + (y[i] - v) * u);
    else out[k] = u < .5 ? (x === undefined ? y : x) : (y === undefined ? x : y);
  }
  return out;
}
// expression state at time t: current preset eased from the previous one; blink on top
// seq: [[time, name], ...] sorted. blinkSeed varies who blinks when.
function exprAt(seq, t, seed = 0, ease_ = .16) {
  let i = 0; while (i < seq.length - 1 && t >= seq[i + 1][0]) i++;
  const cur = EXPR[seq[i][1]] || EXPR.neutral, prev = EXPR[(seq[Math.max(0, i - 1)] || seq[i])[1]] || EXPR.neutral;
  const e = i === 0 ? cur : exprMix(prev, cur, ease((t - seq[i][0]) / ease_));
  const ph = (t * .42 + seed * .37) % 1, bl = ph < .028 ? Math.sin(ph / .028 * Math.PI) : 0; // ~ every 2.4 s
  return { ...e, blink: bl };
}

// ---- drawing the face on the head surface ---------------------------------------------------
// P(pt3) -> [x, y, z] projected; returns the face features. fa = face anchor offsets: facing already in P.
function drawFace(c, P, ex, o) {
  const k = o.k || 1, seed = o.seed || 0, ink = DD.ink;
  const vis = (u, v) => { const n = P(hn(u, v)), q = P([0, 0, 0]); return (n[2] - q[2]) > .03; };
  const eyeU = .43, eyeV = .06;
  const eyeAt = (side, dxl, dyl) => {
    const u = side * eyeU + (dxl || 0) * .09, v = eyeV + (dyl || 0) * .08;
    return { u, v, p: P(hp(u, v, 1.012)), vis: vis(u, v), nz: Math.max(.12, P(hn(u, v))[2] - P([0, 0, 0])[2]) };
  };
  const bl = ex.blink || 0;
  // cheeks first (under everything)
  if ((ex.blush || 0) > .02 && !o.only) for (const s of [-1, 1]) {
    const u = s * .62, v = .34; if (!vis(u, v)) continue; const p = P(hp(u, v, 1.01)), nz = Math.max(.15, P(hn(u, v))[2] - P([0, 0, 0])[2]);
    c.save(); c.globalAlpha *= .55 * ex.blush; c.fillStyle = DSKIN.blush; c.fill(oval(p[0], p[1], 13 * nz + 3, 7.5)); c.restore();
  }
  // eyes
  for (const [side, E] of [[-1, ex.eL], [1, ex.eR]]) {
    const look = E.look || [0, 0], e = eyeAt(side, look[0], look[1]); if (!e.vis) continue;
    const open = Math.max(0, Math.min(1.3, (E.open === undefined ? 1 : E.open) * (1 - bl))), sx = e.nz, x = e.p[0], y = e.p[1];
    const shape = E.shape || 'dot';
    if (shape === 'happy' || (open < .12 && shape !== 'squint')) {
      const w = 13 * sx + 2, up = shape === 'happy';
      pen(c, [[x - w, y + (up ? 4 : 0)], [x - w * .45, y + (up ? -3 : 3)], [x, y + (up ? -5.5 : 4)], [x + w * .45, y + (up ? -3 : 3)], [x + w, y + (up ? 4 : 0)]], 3.6, ink, 1, [.2, .2]);
    } else {
      const rx = (9.2 * sx + 1.4) * (shape === 'squint' ? 1.1 : 1), ry = 13.5 * open * (shape === 'squint' ? .78 : 1);
      c.save(); c.fillStyle = ink; c.fill(oval(x, y, rx, Math.max(1.5, ry)));
      if (shape === 'squint') { c.fillStyle = DSKIN.base; c.beginPath(); c.moveTo(x - rx - 2, y - ry - 1); c.lineTo(x + rx + 2, y - ry - 1); c.lineTo(x + rx * (side * 1 > 0 ? 1 : -1) * 1.2, y - ry * .2); c.closePath(); }
      if (open > .45) { c.fillStyle = '#ffffff'; c.fill(oval(x - rx * .28 + look[0] * 1.5, y - ry * .38 + look[1], rx * .34, Math.min(ry * .3, 3.4))); c.globalAlpha *= .8; c.fill(oval(x + rx * .3, y + ry * .35, rx * .15, 1.6)); }
      c.restore();
      if (E.tear) { c.save(); c.globalAlpha *= .85; c.fillStyle = '#9fd3ff'; c.fill(oval(x - side * 3, y + ry + 7 + 3 * Math.sin(FILM_T * 5), 3, 6)); c.restore(); }
    }
  }
  if (o.only === 'eyes') return;
  // mouth
  const m = ex.m || {}, mu = 0, mv = .52, mp = P(hp(mu, mv, 1.012)), mnz = Math.max(.15, P(hn(mu, mv))[2] - P([0, 0, 0])[2]);
  if (vis(mu, mv)) {
    const talk = o.talk || 0, open = Math.max(0, (m.open || 0) + talk * (.35 + .35 * Math.sin(FILM_T * 18 + seed))), w = (13 + 6 * (m.wide || 0)) * (.45 + .55 * mnz), cv = m.curve || 0, x = mp[0], y = mp[1];
    const sd = P([20, 0, 0])[1] - P([0, 0, 0])[1]; // roll of the head tilts the mouth line
    if (m.kind === 'd' || (open > .3 && m.kind !== 'o')) {
      const h = 5 + 14 * open, topY = y - 2 + cv * -1.5;
      const pts = [[x - w, topY], [x - w * .5, topY + (cv > 0 ? 1.5 : -1)], [x + w * .5, topY + (cv > 0 ? 1.5 : -1)], [x + w, topY]];
      const mouth = [[x - w, topY], [x - w * .55, topY + h * .85], [x, topY + h * 1.08], [x + w * .55, topY + h * .85], [x + w, topY], [x + w * .4, topY - .5], [x - w * .4, topY - .5]];
      c.save(); c.fillStyle = '#5a1f22'; c.fill(smooth(mouth, true)); c.clip(smooth(mouth, true)); c.fillStyle = '#e57d82'; c.fill(oval(x, topY + h * 1.08, w * .55, h * .38)); c.fillStyle = '#ffffff'; c.fillRect(x - w, topY - 1, w * 2, Math.min(5, h * .35)); c.restore();
      inkOutline(c, mouth, { lw: 2.6, seed: seed + 5, sketch: false });
    } else if (m.kind === 'o') {
      const r = 4 + 7 * (m.open || .5); c.save(); c.fillStyle = '#5a1f22'; c.fill(oval(x, y + 3, r * .8, r)); c.restore(); inkOutline(c, [[x - r * .8, y + 3], [x, y + 3 - r], [x + r * .8, y + 3], [x, y + 3 + r]], { lw: 2.6, seed: seed + 6, sketch: false });
    } else if (m.kind === 'flat') {
      pen(c, [[x - w * .8, y + 2 - cv * 3], [x - w * .3, y + 3 - cv * 1], [x + w * .3, y + 3 - cv * 1], [x + w * .8, y + 2 - cv * 3]], 3.4, ink, 1, [.2, .2]);
    } else if (m.kind === 'smirk') {
      pen(c, [[x - w * .8, y + 3 + cv * 0], [x - w * .1, y + 5], [x + w * .6, y + 4 - cv * 3], [x + w * 1.0, y - 1 - cv * 4]], 3.6, ink, 1, [.2, .25]);
    } else {
      pen(c, [[x - w, y - cv * 5.5], [x - w * .5, y + cv * 3 + 1], [x + w * .5, y + cv * 3 + 1], [x + w, y - cv * 5.5]], 3.6, ink, 1, [.2, .2]);
      if (cv > .5) { pen(c, [[x - w - 1, y - cv * 5.5 - 2], [x - w + 2, y - cv * 5.5 + 1]], 2.2, ink, .7, [.1, .3]); pen(c, [[x + w + 1, y - cv * 5.5 - 2], [x + w - 2, y - cv * 5.5 + 1]], 2.2, ink, .7, [.1, .3]); }
    }
  }
  // nose: a tiny hook, only when turned enough to read
  const nv = P(hp(0, .28, 1.0)), nn = P(hp(0, .28, 1.07));
  if (Math.abs(nn[0] - nv[0]) > 3) pen(c, [[nn[0], nn[1] - 4], [nn[0] + Math.sign(nn[0] - nv[0]) * 4, nn[1] + 1]], 2.4, '#a8765a', .9, [.2, .5]);
}

// brows go on top of the fringe so they always read
function drawBrows(c, P, ex) {
  const vis = (u, v) => (P(hn(u, v))[2] - P([0, 0, 0])[2]) > .03;
  for (const [side, B] of [[-1, ex.bL], [1, ex.bR]]) {
    const u = side * .44, v = -.2 - (B.lift || 0) * .16; if (!vis(u, v)) continue;
    const p = P(hp(u, v, 1.012)), nz = Math.max(.15, P(hn(u, v))[2] - P([0, 0, 0])[2]), w = 14 * nz + 3, t = B.tilt || 0;
    // t > 0: inner end down (angry); t < 0: inner end up (sad, worried)
    const outerP = [p[0] + side * w, p[1] - t * -5], innerP = [p[0] - side * w, p[1] + t * 5.5];
    pen(c, [outerP, [p[0], p[1] - 3.2 + Math.abs(t) * .6], innerP], 4.2, '#1f120d', 1, [.15, .3]);
  }
}

// ---- hair + headgear ---------------------------------------------------------------------
// a curl: little spiral-ish blob placed in head space; drawn as inked ball with a highlight arc
function curl(c, P, pt, r, col, hi, seed, vf = 1) {
  const q = P(pt), n = P([pt[0] * 1.2, pt[1] * 1.2, pt[2] * 1.2]); if (!q) return;
  const rr = r * (.9 + .1 * (q[2] / 60 + 1));
  const pts = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, w = 1 + .22 * Math.sin(a * 3 + seed * 2.3) + (hash(seed + i) - .5) * .25; pts.push([q[0] + Math.cos(a) * rr * w, q[1] + Math.sin(a) * rr * w * vf]); }
  ddShape(c, pts, { base: col, shade: mixHex(col, '#000000', .35), depth: rr * .45, lw: 2.2, seed, amp: .3, rim: hi, rimW: 2.4, rimA: .5 });
  const a0 = -2.6 + hash(seed + 9) * .8; pen(c, [[q[0] + Math.cos(a0) * rr * .15, q[1] + Math.sin(a0) * rr * .15], [q[0] + Math.cos(a0 + .9) * rr * .55, q[1] + Math.sin(a0 + .9) * rr * .55], [q[0] + Math.cos(a0 + 2.1) * rr * .5, q[1] + Math.sin(a0 + 2.1) * rr * .5]], 1.8, mixHex(col, '#ffffff', .22), .8, [.3, .3]);
}

// ---- head assembly --------------------------------------------------------------------------
const ell3 = (cx, cy, cz, rx, ry, rz, n = 10) => { const o = []; for (let i = 0; i < n; i++) for (let j = 1; j < n; j++) { const a = i / n * TAU, b = j / n * Math.PI - Math.PI / 2; o.push([cx + rx * Math.cos(b) * Math.cos(a), cy + ry * Math.sin(b), cz + rz * Math.cos(b) * Math.sin(a)]); } o.push([cx, cy - ry, cz], [cx, cy + ry, cz]); return o; };
const zOf = (P, p) => P(p)[2];
// outline of a 3D point cloud, projected
const silo = (P, pts3) => ddHull(pts3.map(P));
const nzAt = (P, u, v) => P(hn(u, v))[2] - P([0, 0, 0])[2];

// who: 'blue' | 'purple' | 'gray'. o: {yaw, pitch, roll, ex, talk, seed}
// Draws with the head centre at the current origin. Returns nothing.
function drawHead(c, who, o = {}) {
  const C = DCAST[who], SK = C.skin ? { ...DSKIN, ...C.skin } : DSKIN, yaw = o.yaw || 0, P = cam3(yaw, o.pitch || 0, o.roll || 0), ex = o.ex || EXPR.neutral, seed = (o.seed || 0) + who.length * 13;
  const skinO = { base: SK.base, shade: SK.shade, depth: 13, lw: 3.2, seed: seed + 1, amp: .5, drop: 0 };
  const items = []; // {z, f}
  const front = [], back = [];
  // ----- ears
  for (const s of [-1, 1]) {
    const ctr = [s * HEAD.rx * .97, 7, -2], z = zOf(P, ctr);
    (z < -2 ? back : front).push({ z, f: () => { const h = silo(P, ell3(ctr[0], ctr[1], ctr[2], 8, 14, 6, 8)); ddShape(c, h, { base: SK.base, shade: SK.shade, depth: 5, lw: 2.6, seed: seed + 11 + s }); const q = P(ctr); ddInk(c, [[q[0] - s * 1, q[1] - 5], [q[0] + s * 1.5, q[1]], [q[0] - s * 1, q[1] + 5]], 1.8, '#b98b6f', .8, seed + 3); } });
  }
  // ----- hair & hat per style
  if (C.style === 'beanie') beanieHair(c, P, C, seed, back, front, yaw);
  else if (C.style === 'bun') bunHair(c, P, C, seed, back, front, yaw);
  else tousledHair(c, P, C, seed, back, front, yaw);
  back.sort((a, b) => a.z - b.z).forEach(i => i.f());
  // ----- head base
  const headPts = []; for (let i = 0; i < 26; i++) for (let j = 1; j < 20; j++) headPts.push(hp(i / 26 * TAU, -Math.PI / 2 + j / 20 * Math.PI)); headPts.push(hp(0, -Math.PI / 2), hp(0, Math.PI / 2));
  const outline = silo(P, headPts);
  ddShape(c, outline, { ...skinO, inner: (c2) => { /* soft cheek/chin core shade */ } });
  if (!C.faceless) drawFace(c, P, ex, { seed, talk: o.talk || 0 });
  front.sort((a, b) => a.z - b.z).forEach(i => i.f());
  if (!C.faceless && (C.style === 'beanie' || C.style === 'tousled')) drawFace(c, P, ex, { seed, only: 'eyes' });
  if (!C.faceless) drawBrows(c, P, ex);
}

// ---- blue: dark curly hair under a black ribbed beanie with a pom-pom --------------------------
function beanieHair(c, P, C, seed, back, front, yaw) {
  const vEdge = u => -.5 + .5 * (1 - Math.cos(u)) / 2;
  // hair: curls around the cuff edge, sideburns, nape
  const spots = [];
  for (let i = 0; i < 17; i++) { const u = -1.55 + i * .194, fr = Math.abs(u) < 1.0; spots.push([u, vEdge(u) + (fr ? .035 : .1) + hash(seed + i) * (fr ? .03 : .08), fr ? 7.5 + hash(seed + i * 3) * 2.5 : 12 + hash(seed + i * 3) * 3.5]); }
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) spots.push([s * (1.66 + j * .02), -.08 + j * .13, 8.5 - j * .5]);
  for (let i = 0; i < 24; i++) { const u = Math.PI + (i - 12) * .26; spots.push([u, vEdge(u) + .13 + (i % 2) * .14, 13]); }
  for (let i = 0; i < 6; i++) { const u = Math.PI + (i - 2.5) * .3; spots.push([u, .42 + (i % 2) * .08, 11]); }
  spots.forEach(([u, v, r], i) => { const p = hp(u, v, 1.03), z = zOf(P, p); (z < -4 ? back : front).push({ z: z - 30, f: () => curl(c, P, p, r, C.hair, C.hairHi, seed + i * 5, 1) }); });
  // the beanie
  const cuffTop = u => vEdge(u) - .3, pts = [];
  for (let i = 0; i < 30; i++) { const u = i / 30 * TAU; for (let j = 0; j <= 14; j++) { const v0 = -Math.PI / 2 + .02, v1 = vEdge(u), v = v0 + (v1 - v0) * j / 14, ct = cuffTop(u), s = v < ct ? 1.075 : 1.12; pts.push(hp(u, v, s)); } }
  const cap = silo(P, pts), z0 = 40;
  front.push({ z: z0, f: () => {
    // pom-pom behind the dome edge only when seen from behind is not needed: sits on top
    ddShape(c, cap, { base: C.cap, shade: '#0d0a0a', depth: 15, rim: C.capHi, rimW: 4, rimA: .35, lw: 3.4, seed: seed + 40, amp: .6, hatch: { color: '#000000', gap: 8, alpha: .22, angle: -.8 } });
    // knit ribs on the dome: lines from the cuff top toward the crown
    for (let i = 0; i < 26; i++) { const u = i / 26 * TAU, ct = cuffTop(u); const ln = []; for (let j = 0; j <= 8; j++) { const v = ct + (-Math.PI / 2 + .12 - ct) * (j / 8); ln.push([hp(u, v, 1.076), nzAt(P, u, v)]); }
      if (ln[0][1] < .1) continue; ddInk(c, ln.map(l => P(l[0])), 1.5, '#000000', .5, seed + i); }
    // cuff: two rim lines + rib hatches
    for (const [dv, w, a] of [[0, 3.6, 1], [-.3, 3, .9]]) { const ln = []; for (let i = 0; i <= 44; i++) { const u = -Math.PI * 1.0 + i / 44 * TAU, v = vEdge(u) + dv; if (nzAt(P, u, v) > -.12) ln.push(P(hp(u, v, dv ? 1.075 : 1.125))); } if (ln.length > 2) ddInk(c, ln, w, '#0a0707', a, seed + dv * 9); }
    for (let i = 0; i < 40; i++) { const u = i / 40 * TAU; if (nzAt(P, u, vEdge(u) - .15) < .12) continue; ddInk(c, [P(hp(u, vEdge(u) - .02, 1.126)), P(hp(u, vEdge(u) - .28, 1.126))], 1.8, '#000000', .55, seed + i * 2); }
    // the cuff catches the light along its top
    const top = []; for (let i = 0; i <= 40; i++) { const u = -Math.PI + i / 40 * TAU, v = cuffTop(u) - .005; if (nzAt(P, u, v) > .05) top.push(P(hp(u, v, 1.125))); } if (top.length > 2) ddInk(c, top, 2.4, C.capHi, .55, seed + 77);
    // pom-pom
    const pp = P([Math.sin(.0) * 0, -HEAD.ry * 1.13 - 14, -4]), pr = 27, pts2 = [];
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, r = pr * (i % 2 ? .93 : 1.07) * (1 + (hash(seed + i * 4.1) - .5) * .1); pts2.push([pp[0] + Math.cos(a) * r, pp[1] + Math.sin(a) * r * .95]); }
    ddShape(c, pts2, { base: C.cap, shade: '#0d0a0a', depth: 9, rim: C.capHi, rimW: 3, rimA: .5, lw: 3.2, seed: seed + 55, amp: .8, inner: (g) => { g.strokeStyle = '#000'; g.globalAlpha = .55; g.lineWidth = 1.6; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.beginPath(); g.moveTo(pp[0], pp[1]); g.lineTo(pp[0] + Math.cos(a) * pr * 1.1, pp[1] + Math.sin(a) * pr); g.stroke(); } g.globalAlpha = 1; } });
  } });
}

// ---- hair cap shared by purple and gray: a hull of a head-sized shell with the face cut out ---
// vh(u) = how low the hair reaches at longitude u. s = shell scale.
function hairCap(c, P, C, vh, s, seed, back, front, o = {}) {
  const pts = [];
  for (let i = 0; i < 32; i++) { const u = i / 32 * TAU; const vb = vh(u); for (let j = 0; j <= 10; j++) pts.push(hp(u, -Math.PI / 2 + .02 + (vb + Math.PI / 2 - .02) * j / 10, s)); }
  const hullPts = silo(P, pts);
  back.push({ z: -200, f: () => ddShape(c, hullPts, { base: C.hair, shade: mixHex(C.hair, '#000000', .45), depth: 12, lw: 3.4, seed: seed + 21, amp: .8 }) });
  // window: the visible hairline, closed downwards
  const yaw = Math.atan2(P([1, 0, 0])[2] * 0 + P([0, 0, 1])[0], P([0, 0, 1])[2]); // head yaw as seen (face direction)
  const line = []; for (let k = -14; k <= 14; k++) { const u = -yaw + k / 14 * (Math.PI / 2 + .25), q = P(hp(u, vh(u), s)); line.push(q); }
  const win = new Path2D(); win.moveTo(line[0][0], line[0][1]); line.forEach(q => win.lineTo(q[0], q[1])); win.lineTo(line[line.length - 1][0], 900); win.lineTo(line[0][0], 900); win.closePath();
  const out = new Path2D(); out.rect(-2000, -2000, 4000, 4000); out.addPath(win);
  front.push({ z: 5, f: () => {
    c.save(); c.clip(smooth(hullPts, true)); c.clip(out, 'evenodd');
    paintPath(c, smooth(hullPts, true), { base: C.hair, shade: mixHex(C.hair, '#000000', .4), depth: 14, rim: C.hairHi, rimW: 5, rimA: .45, hatch: { color: '#000', gap: 7, alpha: .16, angle: -.7 } }, seed + 22);
    c.restore();
    if (o.hairlineInk !== false) ddInk(c, line.filter((q, i) => i > 1 && i < line.length - 2), 2.6, DD.ink, .9, seed + 23);
  } });
  return { line };
}

// ---- purple: brown hair in a messy high bun, purple hairband, loose strands around the face ---
function bunHair(c, P, C, seed, back, front, yaw) {
  const vh = u => -.5 + .55 * Math.pow((1 - Math.cos(u)) / 2, .7) + (Math.abs(Math.sin(u)) > .8 ? .22 : 0) * 0;
  // sides hang lower, so use a lookup: front -0.52, sides 0.02, back 0.5
  const vhs = u => { const k = (1 - Math.cos(u)) / 2; return -.66 + (.62 + .0) * Math.sin(Math.min(1, k * 2) * Math.PI / 2) * (k < .5 ? 1 : 1) + (k > .5 ? .8 * (k - .5) * 2 : 0); };
  hairCap(c, P, C, vhs, 1.075, seed, back, front);
  // bun on top of the head, a little back
  const bc = [0, -HEAD.ry * 1.02 - 20, -16], r = 33;
  const bz = zOf(P, bc);
  (bz < 0 ? back : front).push({ z: bz < 0 ? -180 : 60, f: () => {
    const q = P(bc), pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, w = 1 + (hash(seed + i * 2.2) - .5) * .13 + .06 * Math.sin(a * 3); pts.push([q[0] + Math.cos(a) * r * w, q[1] + Math.sin(a) * r * w * .94]); }
    ddShape(c, pts, { base: C.hair, shade: mixHex(C.hair, '#000000', .4), depth: 11, rim: C.hairHi, rimW: 5, rimA: .55, lw: 3.4, seed: seed + 60, amp: .7, inner: g => { g.strokeStyle = mixHex(C.hair, '#000', .55); g.lineWidth = 1.8; g.globalAlpha = .7; for (let k = 0; k < 6; k++) { g.beginPath(); for (let t = 0; t <= 1; t += .1) { const a = k * 1.05 + t * 3.2, rr = r * (.2 + .8 * t); g.lineTo(q[0] + Math.cos(a) * rr * .95, q[1] + Math.sin(a) * rr * .9); } g.stroke(); } g.globalAlpha = 1; } });
  } });
  // hairband where the bun meets the head: an arc across the bun's base
  front.push({ z: bz < 0 ? -170 : 62, f: () => { const q = P(bc), w = r * .98; c.save(); c.strokeStyle = C.band; c.lineWidth = 9 * DD.k; c.lineCap = 'round'; c.beginPath(); c.ellipse(q[0], q[1] + r * .5, w * .85, 7, 0, 0, Math.PI); c.stroke(); c.strokeStyle = '#7a2a96'; c.globalAlpha = .55; c.lineWidth = 2.4 * DD.k; c.beginPath(); c.ellipse(q[0], q[1] + r * .47, w * .8, 6, 0, .3, 2.6); c.stroke(); c.restore(); } });
  // swept bangs and flowing lock lines on the top of the head
  front.push({ z: 20, f: () => {
    for (let i = 0; i < 11; i++) {
      const u0 = -.85 + i * .17 + (hash(seed + i) - .5) * .06, cr = hp(u0 * .3, -1.5, 1.08), end = hp(u0 * 1.05 + .15, -.62 + hash(seed + i * 3) * .1, 1.085);
      const mid = [(cr[0] + end[0]) / 2 + 6, (cr[1] + end[1]) / 2 - 8, (cr[2] + end[2]) / 2 + 12];
      if (nzAt(P, u0, -.9) < .05) continue; ddInk(c, [P(cr), P(mid), P(end)], 1.8, mixHex(C.hair, '#000000', .55), .55, seed + i);
      pen(c, [P(mid), P(end)].map(q => [q[0] - 2, q[1] - 2]), 2.4, C.hairHi, .6, [.2, .3]);
    }
  } });
  // face-framing locks over each ear, ending in loose tips
  for (const s of [-1, 1]) {
    const top = hp(s * 1.3, -.28, 1.1), bot = hp(s * 1.2, .72, 1.12), mid = hp(s * 1.42, .22, 1.17), tip = hp(s * 1.05, .98, 1.1);
    for (const [a, b, w, k] of [[top, bot, 11, 0], [hp(s * 1.12, -.38, 1.1), tip, 7, 1]]) {
      const z = zOf(P, mid);
      (z < -3 ? back : front).push({ z: 30 + k, f: () => { const A = P(a), M = P(k ? hp(s * 1.3, .3, 1.16) : mid), B = P(b); pen(c, [A, M, B], w + 3.5, DD.ink, .95, [.1, .55]); pen(c, [A, M, B], w, C.hair, 1, [.1, .55]); pen(c, [[A[0] - s * -1, A[1] + 3], [M[0] - 2, M[1]], [B[0] - 1, B[1] - 6]], 2.2, C.hairHi, .5, [.1, .5]); } });
    }
  }
  // fringe: side-swept bangs falling across the forehead
  front.push({ z: 25, f: () => {
    const strands = [[-.62, -.74, .56, .2], [-.32, -.78, .4, .12], [.02, -.82, .18, .2], [.36, -.78, -.12, .08]];
    strands.forEach(([u, vt, ue, ve], i) => { const a = P(hp(u * .7, vt - .5, 1.09)), m = P(hp(u + .1, vt + .05, 1.1)), b = P(hp(ue, -.28 + ve, 1.1)); pen(c, [a, m, b], 19, DD.ink, .95, [.1, .55]); pen(c, [a, m, b], 15.5, C.hair, 1, [.1, .55]); pen(c, [[a[0] + 2, a[1] + 3], [m[0] + 1, m[1] + 1], [b[0], b[1] - 4]], 2.4, C.hairHi, .55, [.1, .45]); });
  } });
}

// ---- gray: tousled, dark, thick curly hair with a ragged fringe -------------------------------
function tousledHair(c, P, C, seed, back, front, yaw) {
  const vhs = u => { const k = (1 - Math.cos(u)) / 2; return -.62 + .6 * Math.sin(Math.min(1, k * 2.4) * Math.PI / 2) + (k > .55 ? .7 * (k - .55) / .45 : 0); };
  hairCap(c, P, C, vhs, 1.04, seed, back, front, { hairlineInk: false });
  // curls over the whole shell: rows from the crown to the hairline
  let n = 0;
  for (let v = -1.42; v < .62; v += .3) { const step = .34 / Math.max(.22, Math.cos(v)); for (let u = (n % 2) * step / 2; u < TAU; u += step) {
    const uu = u + (hash(seed + n * 1.7) - .5) * .1, vv = v + (hash(seed + n * 2.9) - .5) * .12, k = (1 - Math.cos(uu)) / 2, lim = vhs(uu);
    if (vv > lim + .02) { n++; continue; }
    const big = v < -1 ? 15 : 13, p = hp(uu, vv, 1.05 + (v < -1 ? .04 : 0)), z = zOf(P, p), rr = big + (hash(seed + n) - .5) * 5, edge = vv > lim - .3;
    (z < -4 ? back : front).push({ z: z - 20 + (edge ? 12 : 0), f: () => curl(c, P, p, rr, C.hair, C.hairHi, seed + n * 3, 1) }); n++;
  } }
  // ragged fringe curls over the forehead
  for (let i = 0; i < 9; i++) { const u = -.95 + i * .24, v = vhs(u) + .02 + (i % 2) * .09, p = hp(u, v, 1.12); front.push({ z: zOf(P, p) + 30, f: () => curl(c, P, p, 15 - (i % 2) * 2, C.hair, C.hairHi, seed + 200 + i, .9) }); }
  // sideburn curls beside the ears
  for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { const p = hp(s * (1.5 + j * .02), -.02 + j * .14, 1.07); front.push({ z: zOf(P, p) + 20, f: () => curl(c, P, p, 9 - j, C.hair, C.hairHi, seed + 300 + j * s, 1) }); }
}
