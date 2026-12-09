// Doodle kit, part 3: the body. Hoodie torso, sleeves and hands, wide trousers and sneakers,
// posed in 3D (two-bone IK), projected, depth-sorted and inked like the head. Walk cycle included.
// Body space: origin on the floor under the character, x right, y down (up is negative), z forward.
'use strict';
const BODY = { hip: [24, -254], shoulder: [70, -434], neck: -452, thigh: 126, shin: 122, upper: 102, fore: 96 };
const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
};
// two-bone IK in 3D: joint between S and T, bent toward `pole`
function ik3(S, T, l1, l2, pole) {
  let d = v3.sub(T, S), L = v3.len(d); const reach = l1 + l2 - .5;
  if (L > reach) { d = v3.mul(v3.norm(d), reach); T = v3.add(S, d); L = reach; }
  const dir = v3.norm(d), a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  let pv = v3.sub(pole, v3.mul(dir, v3.dot(pole, dir))); pv = v3.norm(pv);
  return { E: v3.add(S, v3.add(v3.mul(dir, a), v3.mul(pv, h))), T };
}
// polygon around a centreline with per-point widths (round-ish ends)
function ribbon(pts, widths) {
  const s = spl(pts, 7), n = s.length, L = [], R = [];
  const wAt = u => { const f = u * (widths.length - 1), i = Math.min(widths.length - 2, Math.floor(f)); return widths[i] + (widths[i + 1] - widths[i]) * (f - i); };
  for (let i = 0; i < n; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = wAt(i / (n - 1)) / 2;
    L.push([s[i][0] + nx * w, s[i][1] + ny * w]); R.push([s[i][0] - nx * w, s[i][1] - ny * w]);
  }
  const f = s[0], e = s[n - 1], w0 = wAt(0) / 2, w1 = wAt(1) / 2, tg = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const t0 = tg(s[1], s[0]), t1 = tg(s[n - 2], s[n - 1]);
  const cap0 = [[f[0] + t0[0] * w0 * .8 + 0, f[1] + t0[1] * w0 * .8]], cap1 = [[e[0] + t1[0] * w1 * .8, e[1] + t1[1] * w1 * .8]];
  return [...L.filter((_, i) => i % 2 === 0 || i === n - 1), ...cap1, ...R.reverse().filter((_, i) => i % 2 === 0), ...cap0];
}
const ring3 = (y, rx, rz, n = 14, ex = 2.6) => { const o = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); o.push([Math.sign(s) * Math.pow(Math.abs(s), 2 / ex) * rx, y, Math.sign(c) * Math.pow(Math.abs(c), 2 / ex) * rz]); } return o; };

// foot: ankle position A (body space), foot yaw (about vertical), pitch (toe up +), returns 3D shoe points
function shoePts(A, yaw, pitch) {
  // foot frame: z along the foot (heel negative), x across, y up is negative from the floor-level sole (0)
  const pts = [], cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  // [z, half width, height] heel -> toe; rounded toe box
  const secs = [[-27, 13, 20], [-20, 18, 27], [-6, 21, 29], [12, 22, 27], [30, 23, 22], [46, 21.5, 16], [58, 17, 11], [66, 10, 6], [69.5, 4, 3]];
  for (const [z, w, h] of secs) for (const [x, y] of [[-w, 0], [w, 0], [-w * .86, -h * .55], [w * .86, -h * .55], [-w * .6, -h], [w * .6, -h], [0, -h - 1], [-w * .5, 2.5], [w * .5, 2.5]]) {
    // pitch about the ankle (ankle is 17 above the sole)
    const yy = y - 17, rz = z * cp - yy * sp, ry = z * sp + yy * cp;
    pts.push(v3.add(A, [x * cy + rz * sy, ry + 17, -x * sy + rz * cy]));
  }
  return pts;
}


// arm poses: hand targets relative to each shoulder (x outward for the arm's own side is +s). [L, R] in "left-handed" mirror form
// each entry: [x (positive = away from body for that side), y (down +), z (forward +)], pole = elbow bend hint
const POSES = {
  idle: { a: [[22, 186, 6], [22, 186, 6]] },
  pocket: { a: [[-18, 128, 40], [-18, 128, 40]], pole: [[1, .2, -.4], [1, .2, -.4]] },
  point: { a: [[22, 186, 6], [-8, -18, 178]], pole: [null, [.5, 1, 0]] },
  pointUp: { a: [[22, 186, 6], [40, -150, 100]], pole: [null, [1, 0, -.4]] },
  wave: { a: [[22, 186, 6], [32, -138, 40]], pole: [null, [1, .3, -1]] },
  shrug: { a: [[62, 78, 62], [62, 78, 62]], pole: [[1, 1, -.2], [1, 1, -.2]] },
  think: { a: [[-92, 120, 58], [-42, -58, 72]], pole: [[0, 1, -.2], [.4, 1, -.2]] },
  chin: { a: [[22, 186, 6], [-48, -50, 70]], pole: [null, [.4, 1, -.2]] },
  scratch: { a: [[22, 186, 6], [-4, -138, 30]], pole: [null, [1, 0, -.5]] },
  cheer: { a: [[48, -205, 24], [48, -205, 24]], pole: [[1, 0, -.4], [1, 0, -.4]] },
  crossed: { a: [[-104, 112, 62], [-104, 100, 72]], pole: [[0, 1, -.1], [0, 1, -.1]] },
  hold: { a: [[-60, 108, 84], [-60, 108, 84]], pole: [[.6, 1, -.3], [.6, 1, -.3]] },
  hips: { a: [[-12, 108, 14], [-12, 108, 14]], pole: [[1, 0, -.3], [1, 0, -.3]] },
  open: { a: [[70, 100, 92], [70, 100, 92]], pole: [[.7, .5, -.3], [.7, .5, -.3]] },
  face: { a: [[-60, -70, 76], [-60, -70, 76]], pole: [[.8, .5, -.2], [.8, .5, -.2]] },
  lapHands: { a: [[-30, 128, 105], [-30, 128, 105]], pole: [[1, 1, -.2], [1, 1, -.2]] }
};
// arms override for drawChar from pose names: pose, pose2, blend pm
function poseArms(name, name2, pm, t) {
  const A = POSES[name] || POSES.idle, B = name2 ? (POSES[name2] || POSES.idle) : A, u = name2 ? ease(pm || 0) : 0, out = {};
  [['L', 0, -1], ['R', 1, 1]].forEach(([k, i, s]) => {
    const a = A.a[i], b = B.a[i], r = [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * u);
    if (name === 'wave' && k === 'R' && u < .5 || name2 === 'wave' && k === 'R' && u >= .5) r[0] += Math.sin(t * 9) * 16;
    const pa = A.pole && A.pole[i], pb = B.pole && B.pole[i], pl = pa && pb ? [0, 1, 2].map(j => pa[j] + (pb[j] - pa[j]) * u) : (u < .5 ? pa : pb);
    out[k] = { rel: [s * r[0], r[1], r[2]], pole: pl ? [s * pl[0], pl[1], pl[2]] : null };
  });
  return out;
}

// ---- the figure ------------------------------------------------------------------------------
// o: {x, y, k, yaw, phase (walk 0..1) , amt (0 = standing, 1 = walking), arms:{L,R} hand targets in
//     body space or null, hy/hp/hr head yaw/pitch/roll (relative), ex, talk, seed, bob, lean, shadow}
function drawChar(c, who, o = {}) {
  const C = DCAST[who], yaw = o.yaw || 0, amt = o.amt === undefined ? 0 : o.amt, ph = o.phase || 0, seed = (o.seed || 0) + who.length * 7;
  const tw = amt * .13 * Math.sin(TAU * ph), PL = cam3(yaw - tw * .5), PU = cam3(yaw + tw);
  const run = o.run || 0, sit = o.sit || 0;
  const hipDrop = amt * (8 * (1 - Math.cos(4 * Math.PI * ph)) / 2) * (1 - run), sway = amt * 4 * Math.sin(TAU * ph);
  const dy = sit * 150 + run * amt * (24 - 34 * Math.pow(Math.abs(Math.sin(2 * Math.PI * ph)), .8)) + (o.crouch || 0) * 60;
  const breath = Math.sin(FILM_T * 1.9 + seed) * 1.6 * (1 - amt * .6), lean = (o.lean || 0) + amt * .035 + run * amt * .12;
  const hipY = -254 - hipDrop * .6 + (o.bob || 0) + dy;       // hips sit lower in double support
  const sh = { y: BODY.shoulder[1] + 8 - hipDrop + breath * -.5 + dy };
  const items = []; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(o.k || 1, o.k || 1);
  const ld = n => { DD.k = 1 / (o.k || 1) * (o.lw || 1); }; ld();
  // ground shadow
  const fwd = PL([0, 0, 1]), sp = Math.hypot(fwd[0], 1) * 0 + 1;
  c.save(); c.globalAlpha *= .3; c.fillStyle = '#1d1424'; c.fill(oval(0, 3, 98, 17)); c.globalAlpha *= .6; c.fill(oval(0, 3, 64, 11)); c.restore();

  // --- legs
  const legs = [];
  for (const s of [-1, 1]) {
    const p = ((s < 0 ? ph : ph + .5) % 1 + 1) % 1, S = 130 + run * 80, st = .55 - run * .17; let fz, lift, pitch;
    if (p < st) { const u = p / st; fz = S / 2 * (1 - 2 * u); lift = 0; pitch = u > .7 ? -(u - .7) / .3 * .5 : (u < .12 ? .25 * (1 - u / .12) : 0); }
    else { const u = (p - st) / (1 - st), e = ease(u); fz = -S / 2 + S * e; lift = (42 + run * 40) * Math.sin(Math.PI * Math.pow(u, .85)); pitch = -.5 * (1 - e) * (1 - e) + .3 * Math.pow(Math.max(0, u - .75) / .25, 1.2); }
    fz *= amt; lift *= amt; pitch *= amt; fz = fz * (1 - sit) + 120 * sit; lift *= (1 - sit);
    const o2 = (o.feet && o.feet[s < 0 ? 'L' : 'R']) || {}, fx = s * 25 + (o2.x || 0) + sway * .3 + (amt ? -s * 4 : 0), ft = { z: fz + (o2.z || 0), lift: lift + (o2.lift || 0), pitch: pitch + (o2.pitch || 0), yaw: (o2.yaw || 0) + s * .1 };
    const hip = [s * BODY.hip[0] + sway, hipY, -10 * sit], ank = [fx + s * 6 * sit, -17 - ft.lift + (o.heelUp || 0) * 0, ft.z];
    const k = ik3(hip, ank, BODY.thigh, BODY.shin, [s * .06, -(sit * 1.6 + run * .9 * amt), 1]);
    legs.push({ s, hip, knee: k.E, ank: k.T, ft });
  }
  for (const L of legs) {
    items.push({ z: -.5 + (PL(L.ank)[2] + PL(L.hip)[2]) / 2 * .01, f: () => {
      const a = PL(L.hip), b = PL(L.knee), d0 = PL(L.ank), d = [b[0] + (d0[0] - b[0]) * .86, b[1] + (d0[1] - b[1]) * .86], poly = ribbon([a, b, d], [60, 56, 48]);
      ddShape(c, poly, { base: C.pants || TROUSER.base, shade: C.pants ? mixHex(C.pants, '#000000', .4) : TROUSER.shade, depth: 12, rim: C.pants ? mixHex(C.pants, '#ffffff', .25) : TROUSER.hi, rimW: 4, rimA: .35, lw: 3.2, seed: seed + L.s * 9, amp: .7, hatch: { color: '#000', gap: 8, alpha: .2, angle: -.8 } });
      ddInk(c, [[b[0] - 10, b[1] - 4], [b[0] + 2, b[1] + 3], [b[0] + 12, b[1] - 3]], 1.8, '#000000', .5, seed + 4);       // knee crease
      ddInk(c, [[d[0] - 16, d[1] - 16], [d[0], d[1] - 12], [d[0] + 16, d[1] - 16]], 2, '#000000', .45, seed + 5);        // hem bunching at the ankle
      // shoe
      const sp3 = shoePts(L.ank, L.ft.yaw, L.ft.pitch), sil = ddHull(sp3.map(PL));
      ddShape(c, sil, { base: C.shoe || SHOE.base, shade: C.shoe ? mixHex(C.shoe, '#000000', .35) : SHOE.shade, depth: 7, lw: 3, seed: seed + 15 + L.s, amp: .5 });
      const sole = []; for (const z of [-22, 0, 30, 52, 57]) sole.push(PL(v3.add(L.ank, rot3([0, 11, z], L.ft))));
      ddInk(c, sole, 2.6, '#9b9399', .9, seed + 8);
      const lace = (z, w) => ddInk(c, [PL(v3.add(L.ank, rot3([-w, -14, z], L.ft))), PL(v3.add(L.ank, rot3([w, -14, z], L.ft)))], 2, '#8f8890', .8, seed + z);
      lace(8, 8); lace(19, 9); lace(30, 8);
      const band = []; for (const z of [-24, -10, 10, 30, 48, 62]) band.push(PL(v3.add(L.ank, rot3([0, 8, z], L.ft))));
      ddInk(c, band, 5, '#d9d2d8', .9, seed + 9);
      const cap = []; for (const x of [-17, -9, 0, 9, 17]) cap.push(PL(v3.add(L.ank, rot3([x, -8 + Math.abs(x) * .3, 44 - Math.abs(x) * .45], L.ft)))); ddInk(c, cap, 2, '#a59ea6', .8, seed + 10);
    } });
  }
  // --- torso (hoodie)
  const T0 = sh.y;
  const torsoRings = [[-248 + 8 + dy, 59, 35], [-296 + 8, 56, 33], [-346, 62, 37], [-398, 67, 39], [-436 + 8 - hipDrop + 8, 62, 36], [T0 - 8 - dy, 44, 28]];
  const tpts = []; torsoRings.forEach(([y, rx, rz], i) => ring3(y + (i ? dy : 0) - (i > 1 ? hipDrop : 0) + (i > 2 ? breath : 0), rx, rz).forEach(p => tpts.push(p)));
  const facing = PU([0, 0, 1])[2] - PU([0, 0, 0])[2];
  items.push({ z: 1, f: () => {
    // hood bunched behind the neck (drawn before the torso when seen from the front)
    const hoodC = [0, T0 - 6, -22], hz = PU(hoodC)[2];
    const OUT = C.outfit || 'hoodie';
    if (hz < 0 && OUT === 'hoodie') hoodBack(c, PU, C, hoodC, seed);
    const sil = ddHull(tpts.map(PU));
    ddShape(c, sil, { base: C.hoodie, shade: C.hoodieShade, depth: 22, rim: C.hoodieHi, rimW: 7, rimA: .4, lw: 3.4, seed: seed + 30, amp: .9, hatch: { color: C.hoodieShade, gap: 9, alpha: .3, angle: -.8, ox: 0, oy: -300 } });
    // ribbed hem band
    const hy = BODY.hip[1] - 10 + 8 - hipDrop * .8 + dy;
    const hem1 = [], hem2 = []; for (let i = 0; i <= 18; i++) { const a = -Math.PI + i / 18 * TAU, nz = Math.cos(a); if (Math.cos(a - Math.atan2(PU([1, 0, 0])[2] * 0 + PU([0, 0, 1])[0], PU([0, 0, 1])[2]) * 0) < -2) continue; const x = Math.sin(a) * 58, z = Math.cos(a) * 34; if (PU([x, 0, z])[2] - PU([0, 0, 0])[2] > -2) { hem1.push(PU([x, hy + 22, z])); hem2.push(PU([x, hy, z])); } }
    if (hem1.length > 2 && (OUT === 'hoodie' || OUT === 'jacket')) { ddInk(c, hem1, 3, DD.ink, .9, seed + 31); ddInk(c, hem2, 2.2, C.hoodieShade, .9, seed + 32); for (let i = 0; i < hem1.length; i += 1) ddInk(c, [hem1[i], hem2[i]], 1.4, C.hoodieShade, .6, seed + i); }
    if (facing > .12) {
      const f = z => 1; const front = (x, y, z) => PU([x, y, torsoZ(y) + z]);
      const py0 = hy - 62;
      if (OUT !== 'hoodie') {
        const F = front, ip = [F(0, T0 - 4, 3), F(0, hy + 4, 3)];
        if (OUT === 'shirt') { ddInk(c, ip, 2.8, DD.ink, .9, seed + 60); for (let i = 0; i < 5; i++) { const q = F(0, T0 + 14 + i * 38, 4); fill(c, circle(q[0], q[1], 3.6), '#f4efe6', 1); } const pk2 = [F(18, py0 - 40, 2), F(52, py0 - 40, 2), F(52, py0 - 4, 2), F(35, py0 + 8, 2), F(18, py0 - 4, 2)]; ddShape(c, pk2, { base: C.hoodie, shade: C.hoodieShade, depth: 3, lw: 2.2, seed: seed + 62, amp: .4 }); }
        else { ddInk(c, ip, 3.4, DD.ink, .95, seed + 60); ddInk(c, [F(2, T0 - 2, 4), F(2, hy, 4)], 1.4, C.trim || '#d8d2c8', .9, seed + 61); for (const sd of [-1, 1]) ddInk(c, [F(sd * 40, py0 - 20, 2), F(sd * 24, py0 + 44, 2)], 2.6, DD.ink, .85, seed + 63 + sd); if (C.stripe) for (const yy of [T0 + 8, T0 + 22]) ddInk(c, [F(-52, yy, 2), F(52, yy, 2)], 5, C.stripe, .95, seed + yy); }
      }
      if (OUT !== 'hoodie') { /* no kangaroo pocket */ } else {
      // kangaroo pocket
      const py = hy - 62, pk = [[-40, py + 10], [-34, py - 38], [34, py - 38], [40, py + 10], [30, py + 52], [-30, py + 52]].map(([x, y]) => front(x, y, 1));
      ddShape(c, pk.map((q, i) => i === 0 || i === 3 ? [q[0], q[1], 1] : q), { base: C.hoodie, shade: C.hoodieShade, depth: 7, lw: 2.8, seed: seed + 33, amp: .6, hatch: { color: C.hoodieShade, gap: 9, alpha: .25, angle: -.8, oy: -100 }, alpha: .95 });
      ddInk(c, [front(-37, py - 6, 2), front(-30, py + 8, 2)], 2.4, DD.ink, .9, seed + 34); ddInk(c, [front(37, py - 6, 2), front(30, py + 8, 2)], 2.4, DD.ink, .9, seed + 35);
      // drawstrings
      for (const s of [-1, 1]) {
        const a = front(s * 14, T0 - 8, 3), b = front(s * 17, T0 + 40, 4), d = front(s * 15, T0 + 72 + s * 2, 4);
        ddInk(c, [a, b, d], 3.2, '#e9e3e6', 1, seed + s); ddInk(c, [a, b, d], 1.2, '#9d97a0', .8, seed + s + 4); ddInk(c, [[d[0], d[1] - 1], [d[0] + s * .6, d[1] + 11]], 5, '#2b2728', 1, seed + 3);
      }
      }
    }
    // collar: the dark inside of the neckline
    const col = ring3(T0 - 10, 30, 19, 14).map(PU), cs = ddHull(col);
    ddShape(c, cs, { base: C.under || mixHex(C.hoodieShade, '#000000', .35), lw: 2.6, seed: seed + 36, amp: .4 });
    if (OUT !== 'hoodie' && facing > .12) { const Fq = (x, y, z) => PU([x, y, torsoZ(y) + z]), cc = C.collar || mixHex(C.hoodie, '#ffffff', .3); for (const sd of [-1, 1]) ddShape(c, [Fq(sd * 4, T0 - 12, 4), Fq(sd * 34, T0 - 16, 3), Fq(sd * 40, T0 + 18, 3), Fq(sd * 8, T0 + 34, 4)], { base: cc, shade: mixHex(cc, '#000000', .3), depth: 4, lw: 2.4, seed: seed + 70 + sd, amp: .3 }); }
    // neck
    const nk = ddHull([...ring3(T0 - 16, 15, 13, 10), ...ring3(T0 - 34, 14, 12, 10)].map(PU));
    ddShape(c, nk, { base: (C.skin || DSKIN).base, shade: (C.skin || DSKIN).shade, depth: 6, lw: 2.8, seed: seed + 37, amp: .4 });
    if (hz >= 0 && OUT === 'hoodie') hoodBack(c, PU, C, hoodC, seed);
  } });
  function torsoZ(y) { return y > -296 ? 35 : y > -346 ? 36 : 38; }
  // --- arms
  const swing = (s) => Math.sin(TAU * (ph + (s < 0 ? .5 : 0)));
  for (const s of [-1, 1]) {
    const S3 = [s * BODY.shoulder[0], sh.y + 4, 0], armsO = o.arms || (o.pose ? poseArms(o.pose, o.pose2, o.pm, FILM_T) : null), ov = armsO && armsO[s < 0 ? 'L' : 'R'];
    const sw = swing(s) * amt, T3 = ov ? (ov.rel ? v3.add(S3, ov.rel) : [...ov]) : [s * 90 + s * -amt * 2 - s * run * 20, S3[1] + 186 - 8 * amt - Math.abs(sw) * 4 + breath * -.4 - run * (110 - sw * 40), 6 + sw * (62 + run * 40)];
    const pole = ov && ov.pole ? ov.pole : [s * .35, .15 + amt * (sw > 0 ? .8 : 0), -1];
    const k = ik3(S3, T3, BODY.upper, BODY.fore, pole);
    items.push({ z: ((PU(S3)[2] + PU(k.T)[2]) / 2 < -6 ? -1 : 2) + (s > 0 ? .01 : 0), f: () => arm(c, PU, C, S3, k.E, k.T, s, seed) });
  }
  // --- head
  items.push({ z: 9, f: () => {
    const hc = PU([0, T0 - 34 - 56 * .93 + (o.lean ? 0 : 0), 0]);
    c.save(); c.translate(hc[0], hc[1] + 2); c.scale(1.2, 1.2);
    const lk = lean; drawHead(c, who, { yaw: yaw + tw * .6 + (o.hy || 0), pitch: (o.hp || 0) + lk * .8, roll: o.hr || 0, ex: o.ex || EXPR.neutral, talk: o.talk || 0, seed });
    c.restore();
  } });
  items.sort((a, b) => a.z - b.z).forEach(i => i.f());
  c.restore(); DD.k = 1;
}
const rot3 = (p, ft) => { const cy = Math.cos(ft.yaw), sy = Math.sin(ft.yaw), cp = Math.cos(ft.pitch), sp = Math.sin(ft.pitch); const z = p[2] * cp - (p[1] + 17) * sp, y = p[2] * sp + (p[1] + 17) * cp - 17; return [p[0] * cy + z * sy, y, -p[0] * sy + z * cy]; };

function hoodBack(c, PU, C, ctr, seed) {
  const pts = ell3(ctr[0], ctr[1] - 2, ctr[2], 50, 30, 28, 10).map(PU);
  ddShape(c, ddHull(pts), { base: C.hoodie, shade: C.hoodieShade, depth: 12, rim: C.hoodieHi, rimW: 5, rimA: .4, lw: 3.2, seed: seed + 41, amp: .7, hatch: { color: C.hoodieShade, gap: 8, alpha: .3, angle: -.8 } });
}

// a sleeve from shoulder S via elbow E to wrist W (body space, projected with PU), then the hand
function arm(c, PU, C, S, E, W, s, seed) {
  const a = PU(S), b = PU(E), d = PU(W), dir = v3.norm(v3.sub(W, E)), hand = PU(v3.add(W, v3.mul(dir, 16))), tip = PU(v3.add(W, v3.mul(dir, 31)));
  const poly = ribbon([a, b, d], [29, 28, 24]);
  ddShape(c, poly, { base: C.hoodie, shade: C.hoodieShade, depth: 10, rim: C.hoodieHi, rimW: 4, rimA: .4, lw: 3.2, seed: seed + 50 + s, amp: .7, hatch: { color: C.hoodieShade, gap: 8, alpha: .3, angle: -.8 } });
  // elbow folds + ribbed cuff
  const ang = Math.atan2(d[1] - b[1], d[0] - b[0]);
  ddInk(c, [[b[0] - 8, b[1] + 5], [b[0], b[1] + 1], [b[0] + 7, b[1] + 6]], 1.8, C.hoodieShade, .9, seed + 51);
  const cuff = (t0, w) => { const q = [d[0] + (hand[0] - d[0]) * t0, d[1] + (hand[1] - d[1]) * t0]; return [[q[0] - Math.sin(ang) * w, q[1] + Math.cos(ang) * w], [q[0] + Math.sin(ang) * w, q[1] - Math.cos(ang) * w]]; };
  ddInk(c, cuff(-.35, 12.5), 3, DD.ink, .9, seed + 52); ddInk(c, cuff(-.05, 11.5), 1.6, C.hoodieShade, .9, seed + 53);
  // hand: a mitten with a thumb
  const hx = hand[0], hy = hand[1], ang2 = Math.atan2(tip[1] - d[1], tip[0] - d[0]), ca = Math.cos(ang2), sa = Math.sin(ang2);
  const loc = (x, y) => [hx + x * ca - y * sa, hy + x * sa + y * ca];
  const pts = [loc(-11, -14), loc(5, -16), loc(18, -11), loc(22, 0), loc(18, 11), loc(5, 16), loc(-11, 14)];
  ddShape(c, pts, { base: (C.skin || DSKIN).base, shade: (C.skin || DSKIN).shade, depth: 5, lw: 2.8, seed: seed + 54 + s, amp: .35 });
  const th = [loc(-3, s * 10), loc(8, s * 19), loc(17, s * 16), loc(10, s * 8)];
  ddShape(c, th, { base: (C.skin || DSKIN).base, shade: (C.skin || DSKIN).shade, depth: 3, lw: 2.4, seed: seed + 55 + s, amp: .3 });
  ddInk(c, [loc(6, -5), loc(15, -4)], 1.4, '#b98b6f', .8, seed + 56); ddInk(c, [loc(5, 1), loc(15, 2)], 1.4, '#b98b6f', .8, seed + 57);
}
