// The Dancing Plague, Strasbourg 1518. A half-timbered street and square on the small 3D stage,
// crowds of dancing puppets, and a camera keyed to the spoken words (see mmKeys).
'use strict';
{
  const SKN = [['#e8b896', '#bb7c60'], ['#f0c4a4', '#c88468'], ['#d9a07a', '#a8684c']];
  const hairs = [['#5a3a22', '#241408'], ['#a8502a', '#5a2a14'], ['#2c2018', '#120c08'], ['#c8a868', '#7a6030']];
  const dress = [['#8a3a2e', '#4a1c16'], ['#3a5a7a', '#1c2e44'], ['#6a7a3a', '#363e1a'], ['#7a4a6a', '#3e2234'], ['#b08a3a', '#6a5018']];
  const tunic = [['#6a5a3a', '#34301a'], ['#3a4a5a', '#1c2430'], ['#7a3a2a', '#3c1a12'], ['#5a6a4a', '#2c3420'], ['#8a7a5a', '#4a4030']];
  for (let k = 0; k < 5; k++) {
    OUTFITS['mdW' + k] = { coat: dress[k], legs: dress[k], boot: ['#2a1c14', '#120a06'], cap: null, turban: k % 2 ? ['#ece4d0', '#b8b098'] : null, hair: hairs[k % 4], scarf: null, style: 'tunic', beard: null, skin: SKN[k % 3], eye: '#2a1a10', sash: '#d8c8a0' };
    OUTFITS['mdM' + k] = { coat: tunic[k], legs: ['#4a3a2a', '#26201a'], boot: ['#2a1c14', '#120a06'], cap: k % 2 ? ['#3a3a4a', '#1c1c26'] : null, hair: hairs[(k + 1) % 4], scarf: null, style: 'tunic', beard: k % 3 === 0 ? 'short' : k === 2 ? 'full' : null, skin: SKN[(k + 1) % 3], eye: '#2a1a10', sash: '#8a6a3a' };
  }
  OUTFITS.mdPriest = { coat: ['#1c1a20', '#0a0a0e'], legs: ['#1c1a20', '#0a0a0e'], boot: ['#14100c', '#080604'], cap: ['#1c1a20', '#0a0a0e'], hair: ['#8a8a90', '#4a4a50'], scarf: null, style: 'tunic', beard: 'full', skin: SKN[0], eye: '#2a1a10', sash: '#d8b848' };
  OUTFITS.mdOff = { coat: ['#8a1c24', '#480c12'], legs: ['#6a1218', '#30080c'], boot: ['#14100c', '#080604'], cap: ['#1c1c3a', '#0c0c1c'], hair: ['#6a6a70', '#3a3a40'], scarf: null, style: 'tunic', beard: 'full', skin: SKN[1], eye: '#2a1a10', sash: '#d8b848' };
  Object.assign(CAST, { troffea: { skin: ['#efc8a8', '#c88e74', '#8c5646'], hair: ['#5a3a22', '#241408'], style: 'curly', lash: true, brow: '#3a2418', iris: ['#5a4a38', '#1c1208'], jaw: -.4, coat: ['#8a3a2e', '#4a1c16'], phase: .4 } });
}
const MD_LOOK = { light: [-.5, -.8], rim: '#ffd9a0', rimW: 6, drop: 8 };
const MDSKY = { gold: ['#4a6a9a', '#f4d8a0', '#8a7a62', '#4a4234', '#2a3a58'], dusk: ['#2a2a50', '#e8946a', '#6a5a52', '#2e2822', '#1c2038'], night: ['#060a1a', '#1c2a54', '#2e2a3a', '#0e0c14', '#080c1c'], grey: ['#5a6272', '#b8bec8', '#7a7a76', '#403c36', '#3a4252'] };
function mdBegin(c, t, cam, o) {
  const W3 = { c, t, cam, items: [], o }, S = MDSKY[o.sky || 'gold'], F = P3.F, hz = clamp(p3horizon(cam), -300, 2600), half = o.half || 430;
  c.fillStyle = vgrad(c, 0, Math.max(hz, 4), [[0, S[0]], [1, S[1]]]); c.fillRect(0, 0, W, Math.max(hz, 0));
  c.fillStyle = vgrad(c, Math.min(hz, 1900), 1920, [[0, S[2]], [1, S[3]]]); c.fillRect(0, Math.max(hz, 0), W, 1920 - Math.max(hz, 0));
  if (hz > 0 && hz < 1920) {
    const ang = o.sun == null ? .3 : o.sun, sx = 540 + F * Math.tan(ang - cam.yaw), sy = hz - F * (o.sunUp == null ? .22 : o.sunUp);
    if (o.sky === 'night') { for (let i = 0; i < 90; i++) { const az = -1.5 + hash(i) * 3, el = .03 + hash(i + 9) * .6, x = 540 + F * Math.tan(az - cam.yaw), y = hz - F * Math.tan(el) * .8; if (y > 0 && y < hz - 10) fill(c, circle(x, y, .8 + hash(i + 3) * 1.4), '#ffffff', .4 + hash(i + 5) * .5); } glow(c, sx, sy, 360, '200,215,255', .3); fill(c, circle(sx, sy, 44), '#f0f3ff', .9); }
    else { glow(c, sx, sy, 800, '255,214,140', .7); fill(c, circle(sx, sy, 64), '#fff2cc', .95); }
    c.fillStyle = vgrad(c, hz - 70, hz + 120, [[0, 'rgba(0,0,0,0)'], [.5, S[1] + 'aa'], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, hz - 70, W, 190);
  }
  // cobbles
  for (let i = 0; i < 260; i++) { const X = -1300 + hash(i) * 2600, Z = -300 + hash(i + 7) * 5400, p = p3(cam, X, 0, Z); if (p.zc < P3.NEAR * 2 || p.y > 2100) continue; const w = (18 + hash(i + 2) * 40) * p.k; fill(c, oval(p.x, p.y, w, w * .4), '#2a2218', .28); }
  for (const X of [-half, half]) { const a = p3(cam, X, 0, -300), b = p3(cam, X, 0, 5400); if (a.zc > P3.NEAR && b.zc > P3.NEAR) line(c, [[a.x, a.y], [b.x, b.y]], '#2a2218', 6, .4, false); }
  // the street's houses: plaster, timber, shutters, steep roofs
  const plast = [['#e6d6b0', '#c8b488'], ['#d8a88a', '#b8806a'], ['#c8cfa0', '#a2aa78'], ['#e8c880', '#c8a458']];
  for (const sd of [-1, 1]) for (let i = 0, z = -400; z < 5600; i++) {
    const hash0 = hash(i * 3 + (sd > 0 ? 50 : 0)), len = 620 + hash0 * 360, h = 520 + hash(i + 7 + sd) * 380, dep = 420, x1 = sd * half, x2 = sd * (half + dep), z0 = z, z1 = z + len, pc = plast[(i + (sd > 0 ? 1 : 0)) % 4];
    z = z1 + 30; if (o.gap && z0 > o.gap[0] && z1 < o.gap[1]) continue;
    const mid = p3(cam, x1, h / 2, (z0 + z1) / 2); if (mid.zc < P3.NEAR || mid.zc > 7000) continue;
    W3.items.push({ z: mid.zc + 200, fn: () => {
      p3box(c, cam, Math.min(x1, x2), Math.max(x1, x2), z0, z1, h, [pc[0], pc[1], pc[0]]);
      const gx = x1, rx = sd * (half + dep / 2);
      p3poly(c, cam, [[gx, h, z0 - 30], [gx, h, z1 + 30], [rx, h + 190, z1 + 30], [rx, h + 190, z0 - 30]], '#9a4a30');
      p3poly(c, cam, [[x2, h, z0 - 30], [x2, h, z1 + 30], [rx, h + 190, z1 + 30], [rx, h + 190, z0 - 30]], '#7a3822');
      // timber frame on the street-facing wall
      const ln = (a, b, w) => { const A = p3(cam, x1, a[0], a[1]), B = p3(cam, x1, b[0], b[1]); if (A.zc > P3.NEAR && B.zc > P3.NEAR) line(c, [[A.x, A.y], [B.x, B.y]], '#3a2616', Math.max(1.5, w * A.k), 1, false); };
      for (let zz = z0; zz <= z1 + 1; zz += len / 3) ln([0, zz], [h, zz], 12); for (const yy of [h * .5, h]) ln([yy, z0], [yy, z1], 12); ln([0, z0], [h * .5, (z0 + z1) / 2], 8); ln([h * .5, (z0 + z1) / 2], [h, z1], 8);
      for (let k = 0; k < 3; k++) for (const yy of [h * .22, h * .72]) { const zc2 = z0 + len * (k + .5) / 3, lit = o.lit && hash(k + i * 5 + yy) > .35, q = [[x1, yy, zc2 - 38], [x1, yy, zc2 + 38], [x1, yy + 90, zc2 + 38], [x1, yy + 90, zc2 - 38]]; p3poly(c, cam, q, lit ? '#ffcf78' : '#2a3a4a'); if (lit) { const p = p3(cam, x1, yy + 45, zc2); glow(c, p.x, p.y, 90 * p.k, '255,190,100', .5); } }
    } });
  }
  // the cathedral at the end of the street
  const cz = 5400, cp = p3(cam, 0, 0, cz);
  if (cp.zc > P3.NEAR) W3.items.push({ z: cp.zc + 400, fn: () => { p3box(c, cam, -380, 380, cz, cz + 500, 1900, ['#b86a4a', '#a8553a', '#8a4430']); p3poly(c, cam, [[-380, 1900, cz], [380, 1900, cz], [0, 2900, cz + 250]], '#7a3a28'); for (const x of [-220, 0, 220]) p3poly(c, cam, [[x - 40, 700, cz - 2], [x + 40, 700, cz - 2], [x + 40, 1100, cz - 2], [x - 40, 1100, cz - 2]], '#1a1618'); } });
  W3.prop = (X, Z, draw, sc = .52, lift = 0) => { const p = p3(cam, X, lift, Z); if (p.zc > P3.NEAR * 2) W3.items.push({ z: p.zc, fn: () => p3stand(c, cam, X, Z, draw, sc) }); };
  W3.s = (X, Z, mode, oo = {}) => { const p = p3(cam, X, 0, Z); if (p.zc > P3.NEAR * 2) W3.items.push({ z: p.zc, fn: () => mdSprite(c, cam, X, Z, mode, Object.assign({ t }, oo)) }); };
  W3.fx = [];
  return W3;
}
function mdPose(mode, t, o) {
  const ph = o.ph || 0, head = Object.assign({}, idle(t, ph * 7)), w = o.wild == null ? 1 : o.wild, sp = 5.2 * (.9 + hash(ph + 1) * .2), s1 = Math.sin(t * sp + ph * 3), s2 = Math.cos(t * sp + ph * 3);
  let pose, prop = null;
  switch (mode) {
    case 'dance':
      pose = { hip: [s1 * 14, -380 + Math.abs(s1) * 26 * w], lean: .12 * s1 * w, footF: [40 + s1 * 70 * w, -36 - Math.max(0, s1) * 80 * w, s1 * .3], footB: [-40 - s1 * 70 * w, -40 - Math.max(0, -s1) * 80 * w, -s1 * .3], handF: [60 + s2 * 70 * w, -560 - s1 * 110 * w], handB: [-20 - s2 * 70 * w, -520 + s1 * 110 * w] };
      Object.assign(head, { open: .6, mouth: .15 + .2 * Math.max(0, s1), rot: s1 * .12, brow: -.1 }); break;
    case 'tired': { const s = Math.sin(t * 2.6 + ph * 3);
      pose = { hip: [s * 8, -372 + Math.abs(s) * 10], lean: .28 + s * .04, footF: [30 + s * 36, -36 - Math.max(0, s) * 30, 0], footB: [-34 - s * 36, -40 - Math.max(0, -s) * 30, 0], handF: [60 + s2 * 20, -330 + s * 20], handB: [-20, -320 - s * 20] };
      Object.assign(head, { open: .4, mouth: 0, rot: .35, frown: .6, brow: -.3 }); break; }
    case 'watch':
      pose = { hip: [0, -380], lean: .02, footF: [40, -36, 0], footB: [-40, -40, 0], handF: [50, -420], handB: [10, -430] }; head.rot = .05; break;
    case 'fiddle': { const b = Math.sin(t * 7 + ph);
      pose = { hip: [0, -380], lean: .06, footF: [40, -36, 0], footB: [-40, -40, 0], handF: [140, -520], handB: [60 + b * 50, -540 + b * 10] }; prop = 'fiddle'; Object.assign(head, { rot: .2, open: .7 }); break; }
    case 'horn': { pose = { hip: [0, -380 + Math.sin(t * 6 + ph) * 6], lean: -.04, footF: [40, -36, 0], footB: [-40, -40, 0], handF: [130, -560], handB: [90, -540] }; prop = 'horn'; head.rot = -.1; break; }
    case 'drum': { const b = Math.max(0, Math.sin(t * 8 + ph));
      pose = { hip: [0, -380], lean: .06, footF: [40, -36, 0], footB: [-40, -40, 0], handF: [140, -380 - b * 90], handB: [100, -390 - (1 - b) * 80] }; prop = 'drum'; break; }
    case 'hammer': { const b = Math.max(0, Math.sin(t * 6 + ph));
      pose = { hip: [0, -376], lean: .18, footF: [60, -36, 0], footB: [-50, -40, 0], handF: [150, -400 - b * 160], handB: [90, -380] }; prop = 'hammer'; head.rot = .15; break; }
    case 'march': { pose = Object.assign(walkPose(o.wph || 0), { lean: .06 }); pose.handF = [60 + Math.sin((o.wph || 0) * TAU) * 40, -440]; pose.handB = [0, -430]; head.rot = -.1; break; }
    case 'kneel': pose = { hip: [10, -190], lean: .22, footF: [96, -36, 0], footB: [-40, -34, 0], handF: [120, -300], handB: [70, -290], head: undefined }; head.rot = .4; break;
    case 'bless': pose = { hip: [0, -380], lean: -.03, footF: [40, -36, 0], footB: [-40, -40, 0], handF: [130, -720 + Math.sin(t * 2) * 14], handB: [20, -430] }; head.rot = -.08; break;
    case 'argue': { const b = Math.sin(t * 5 + ph);
      pose = { hip: [0, -380], lean: .05 + b * .03, footF: [40, -36, 0], footB: [-40, -40, 0], handF: [110 + b * 30, -520 + b * 40], handB: [30, -400] }; Object.assign(head, { open: .9, mouth: .3 + .3 * Math.max(0, b), brow: .4, frown: .4 }); break; }
    case 'walk': pose = Object.assign(walkPose(o.wph || 0), { lean: .05 }); break;
    default: pose = { hip: [0, -380], footF: [40, -36, 0], footB: [-40, -40, 0] };
  }
  pose.head = head;
  return { pose, prop };
}
function mdSprite(c, cam, X, Z, mode, o) {
  const facing = o.face || 1, outfit = o.outfit || 'mdM0';
  p3stand(c, cam, X, Z, g => {
    if (o.lift) g.translate(0, -o.lift / .52); else fill(g, oval(0, 4, 150, 24), '#000000', .3);
    if (mode === 'collapse') { g.save(); g.scale(facing, 1); mmLying(g, 190 * (o.k == null ? 1 : o.k), -20, .7, outfit, { rot: -.2 }); g.restore(); return; }
    const r = mdPose(mode, o.t, o);
    puppet(g, 0, 0, 1, r.pose, outfit, MD_LOOK, facing);
    g.save(); g.scale(facing, 1);
    if (r.prop === 'fiddle') { cel(g, oval(120, -470, 50, 36), { base: '#9a5a2a', shade: '#52300e', light: [-.5, -.8], depth: 5, lw: 4 }); line(g, [[70, -450], [220, -560]], '#52300e', 8, 1, false); const b = Math.sin(o.t * 7 + (o.ph || 0)); line(g, [[30 + b * 40, -520], [190 + b * 30, -440]], '#d8c8a0', 4, 1, false); }
    if (r.prop === 'horn') line(g, [[120, -590], [360, -560], [380, -520]], '#7a5a2a', 22, 1, false), fill(g, circle(384, -520, 22), '#d8b858');
    if (r.prop === 'drum') { cel(g, box(70, -340, 150, 130, 10), { base: '#9a3a2a', shade: '#52180e', light: [-.5, -.8], depth: 5, lw: 4 }); line(g, [[70, -330], [220, -330]], '#e8d8a8', 6, 1, false); }
    if (r.prop === 'hammer') { const p = r.pose.handF; line(g, [[p[0], p[1]], [p[0] + 70, p[1] - 90]], '#5a3a1a', 10, 1, false); cel(g, box(p[0] + 40, p[1] - 130, 70, 40, 5), { base: '#7a828c', shade: '#3a4048', light: [-.5, -.8], depth: 4, lw: 3 }); }
    g.restore();
  }, o.sc || .52);
}
function mdEnd(W3) {
  const { c, t } = W3;
  W3.items.sort((a, b) => b.z - a.z).forEach(i => i.fn());
  if (W3.o.dust !== false) { c.save(); for (let i = 0; i < 40; i++) { const x = (hash(i) * 1200 + t * 14 * (.4 + hash(i + 2))) % 1200 - 60, y = ((hash(i + 9) * 1900 - t * 10 * hash(i + 4)) % 1900 + 1900) % 1900; fill(c, circle(x, y, 1.2 + hash(i + 3) * 2.2), '#fff0cc', .15 + hash(i + 7) * .3); } c.restore(); }
  shade(c, W3.o.sky === 'night' ? .38 : .26);
}
const mdCrowd = (W3, n, cx, cz, rad, t, opt = {}) => { for (let i = 0; i < n; i++) { const a = hash(i * 3) * TAU, r = Math.sqrt(hash(i * 3 + 1)) * rad, X = cx + Math.cos(a) * r, Z = cz + Math.sin(a) * r * (opt.sq || .8); W3.s(X, Z, opt.mode ? opt.mode(i) : 'dance', { outfit: (i % 2 ? 'mdW' : 'mdM') + (i % 5), ph: i * 1.7, face: hash(i) < .5 ? 1 : -1, wild: opt.wild == null ? 1 : opt.wild }); } };

// ---- 1. the street, the woman, the first steps -------------------------------------------------------------------------
function mdStreetA(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [1500, 14, 0, 300, 700, 0], [[d - .05, [1000, 5, 0, 230, 900, 0], d - .1]]));
  const W3 = mdBegin(c, t, cam, { sky: 'gold' });
  for (const [x, z] of [[-300, 1500], [260, 2300], [-250, 3200]]) W3.s(x, z, 'watch', { outfit: 'mdM' + (z % 5), ph: z, face: x < 0 ? 1 : -1 });
  W3.s(-420, 900, 'watch', { outfit: 'mdW0', ph: 4, face: 1 });
  mdEnd(W3);
  chip(c, easeOut(seg(t, .05, .4)) * (1 - seg(t, d - .6, d - .2)), 'STRASBOURG, 1518', '#ffc04d', 330, 84);
}
function mdStreetB(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [1000, 5, 0, 230, 900, 0], [['dance', [620, 3, 0, 220, 880, -26], d * .8]]));
  const W3 = mdBegin(c, t, cam, { sky: 'gold' });
  const k = ease(seg(t, 0, d * .5)), dn = seg(t, T.at('starts') - .1, T.at('starts') + .4);
  for (const [x, z] of [[-300, 1500], [260, 2300], [-250, 3200]]) W3.s(x, z, 'watch', { outfit: 'mdM' + (z % 5), ph: z, face: x < 0 ? 1 : -1 });
  W3.s(lerp(-400, 0, k), 880, dn > 0 ? 'dance' : 'walk', { outfit: 'mdW1', ph: 2, wph: k * 3, face: 1, wild: .5 + dn * .8 });
  mdEnd(W3);
}
function mdFeetCU(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [520, 2, 0, 80, 880, -30], [[d - .05, [340, 2, 0, 70, 880, 20], d - .1]]));
  const W3 = mdBegin(c, t, cam, { sky: 'gold', sun: -.4 });
  W3.s(0, 880, 'dance', { outfit: 'mdW1', ph: 2, wild: 1.1 });
  mdEnd(W3);
}
// ---- 2. days pass ---------------------------------------------------------------------------------------------------------
function mdDays(c, t, d, T) {
  const k = t / d, cam = p3cam(t, mmKeys(T, d, [850, 4, 0, 230, 880, 30], [[d - .05, [700, 3, 0, 220, 880, -20], d - .1]]));
  const sky = k < .33 ? 'gold' : k < .66 ? 'night' : 'gold', W3 = mdBegin(c, t, cam, { sky, sun: lerp(-.6, .8, (k * 2) % 1), sunUp: .2 + Math.sin(k * 6.28) * .1 });
  W3.s(0, 880, k < .4 ? 'dance' : 'tired', { outfit: 'mdW1', ph: 2, wild: 1 - k * .5 });
  for (const [x, z] of [[-380, 1200], [330, 1500]]) W3.s(x, z, 'watch', { outfit: 'mdM' + (z % 5), ph: z, face: x < 0 ? 1 : -1 });
  mdEnd(W3);
  fill(c, box(0, 0, W, H), '#04060e', Math.max(0, .5 - Math.abs(((k * 2) % 1) - .5) * 1.4) * .5);
}
function mdFaceCU(c, t, d, T) {
  const u = t / d;
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#3a2a1c'], [1, '#120c08']]); c.fillRect(0, 0, W, H);
  efBokeh(c, t, '#3a2a1c', '#120c08', '255,196,120', 11, 16);
  faceCU(c, t, 540 + Math.sin(t * 9) * 5, 1050 + Math.abs(Math.sin(t * 5)) * 10, lerp(1.35, 1.55, u), 'troffea', { open: .5, mouth: .05, frown: .5, brow: -.3, worry: .6, blush: .8, tilt: Math.sin(t * 5) * .03 }, { key: '255,200,130', rim: '255,230,170', side: -1 });
  shade(c, .38);
}
function mdFeet2D(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1100, 1.2, 0], [[d * .6, [540, 1230, 1.5, 0], d * .5]]);
  mmWall(c, -400, 1500, -300, 2300, '#4a3a28', '#1e160e');
  layer(c, cam, 1, () => {
    for (let i = 0; i < 70; i++) cel(c, oval(-100 + hash(i) * 1300, 1500 + hash(i + 3) * 500, 70 + hash(i + 5) * 50, 36), { base: '#7a6a52', shade: '#3e3426', light: [-.5, -.8], depth: 5, lw: 3 });
    for (const [x, dir] of [[400, 1], [700, -1]]) { const s = Math.sin(t * 5.4 + x); c.save(); c.translate(x, 1560 - Math.max(0, s * dir) * 90); c.rotate(s * .2 * dir);
      cel(c, smooth([[-50, -300], [50, -300], [64, -110], [130, -30], [205, 24], [208, 64], [-84, 64], [-88, 0], [-62, -120]]), { base: '#e4b894', shade: '#b4805e', light: [-.5, -.8], depth: 10, lw: 6 });
      for (let k = 0; k < 5; k++) cel(c, circle(130 + k * 17, 56 - k * 5, 15), { base: '#e4b894', shade: '#b4805e', light: [-.5, -.8], depth: 3, lw: 3 });
      const bl = seg(t, T.at('bleed') - .5, T.at('bleed') + .5); fill(c, oval(0, 20, 70 * bl, 30 * bl), '#a8201c', .9 * bl); line(c, [[40, 30], [60, 70]], '#a8201c', 8 * bl, 1, false); c.restore();
      fill(c, oval(x + 40, 1630, 120, 18), '#a8201c', .4 * seg(t, T.at('bleed') - .3, T.at('bleed') + .6)); }
  });
  layer(c, cam, 1.3, () => mmDust(c, t, -200, 300, 1300, 1900, 30, .5));
  shade(c, .42);
}
// ---- 3. the crowd grows ------------------------------------------------------------------------------------------------------
function mdJoin(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [1100, 6, 0, 230, 1000, 24], [['month', [1600, 14, 0, 250, 1100, -8], 1.2]]));
  const W3 = mdBegin(c, t, cam, { sky: 'gold', half: 560 });
  const n = Math.round(4 + 26 * easeOut(seg(t, T.at('thirty') - .6, T.at('thirty') + .2)));
  for (let i = 0; i < n; i++) W3.s(-320 + hash(i * 5) * 640, 700 + hash(i * 5 + 1) * 900, 'dance', { outfit: (i % 2 ? 'mdW' : 'mdM') + (i % 5), ph: i * 1.7, face: hash(i) < .5 ? 1 : -1 });
  mdEnd(W3);
  const a = easeOut(seg(t, T.at('thirty') - .1, T.at('thirty') + .3)) * (1 - seg(t, T.at('month') - .1, T.at('month') + .2)); chip(c, a, '30 DANCERS', '#ffc04d', 330, 96);
}
function mdPlaza(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [1500, 14, 0, 250, 1100, -8], [[d - .05, [3000, 56, 0, 0, 1500, 12], d - .2]]));
  const W3 = mdBegin(c, t, cam, { sky: 'gold', half: 1100 });
  mdCrowd(W3, 70, 0, 1500, 900, t, { sq: 1.3 });
  mdEnd(W3);
  chip(c, easeOut(seg(t, T.at('four') - .05, T.at('four') + .3)), '400 DANCERS', '#d94a3a', 330, 96);
}
// ---- 4. the council, the stage, the band ------------------------------------------------------------------------------------------------
function mdCouncil(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1050, 1.0, 0], [['cure', [600, 1090, 1.3, 0], .9]]);
  mmWall(c, -400, 1500, 0, H, '#2a1a14', '#0c0806');
  layer(c, cam, .5, () => { for (let i = 0; i < 3; i++) { cel(c, box(-100 + i * 400, 300, 300, 640, 150), { base: '#3a3a52', shade: '#1c1c2c', light: [-.5, -.8], depth: 10, lw: 6 }); line(c, [[50 + i * 400, 300], [50 + i * 400, 940]], '#0c0c18', 8, 1, false); } mmShaft(c, 120, 120, 0, 1500, .22); mmShaft(c, 700, 120, 0, 1500, .2); });
  layer(c, cam, 1, () => {
    fill(c, box(-400, 1500, 1900, 600), '#0e0a08');
    for (const [x, f, ph, o] of [[200, 1, 1, 'mdOff'], [520, 1, 2, 'mdOff'], [880, -1, 3, 'mdOff']]) puppet(c, x, 1560, 1.0, mdPose('argue', t, { ph }).pose, o, MD_LOOK, f);
    cel(c, box(60, 1250, 960, 40, 8), { base: '#6a4a26', shade: '#382410', light: [-.5, -.8], depth: 14, lw: 6 }); cel(c, box(100, 1290, 880, 230, 4), { base: '#4a321a', shade: '#241608', light: [-.5, -.8], depth: 8, lw: 5 });
    mmCard(c, 300, 1236, 200, 60, -.05, '#e8dcb8', '#b8a878'); c.restore(); mmCard(c, 760, 1232, 160, 56, .08, '#e8dcb8', '#b8a878'); c.restore();
  });
  layer(c, cam, 1.3, () => { mmLamp(c, t, 540, 600, '255,190,110'); mmDust(c, t, 0, 400, 1080, 1500, 40, .5); });
  shade(c, .42);
  familyTag(c, t - .15, 'THE CITY COUNCIL', 'In a panic', '#d94a3a', 330);
}
function mdStage(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [1400, 8, 0, 250, 1000, 34], [['hires', [1000, 4, 0, 200, 1000, -14], 1.0]]));
  const W3 = mdBegin(c, t, cam, { sky: 'gold', half: 800 }), b = ease(seg(t, .2, d * .85));
  mdCrowd(W3, 16, -250, 1200, 450, t, { wild: .7 });
  W3.prop(120, 1000, g => { cel(g, box(-420, -160 * b, 840, 160 * b + 4, 6), { base: '#a8824a', shade: '#5a3e1a', light: [-.5, -.8], depth: 14, lw: 6 }); for (let i = 0; i < 5; i++) line(g, [[-400 + i * 200, -160 * b], [-400 + i * 200, 0]], '#4a3418', 8, 1, false); }, .52);
  for (let i = 0; i < 3; i++) W3.s(-200 + i * 220, 940 + i * 40, 'hammer', { outfit: 'mdM' + (i + 1), ph: i * 2, face: 1, lift: 90 * b });
  mdEnd(W3);
}
function mdBand(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [900, 4, 0, 160, 1000, 20], [[d - .05, [800, 3, 0, 230, 1000, -22], d - .1]]));
  const W3 = mdBegin(c, t, cam, { sky: 'gold', half: 800 });
  W3.prop(200, 1000, g => cel(g, box(-420, -160, 840, 164, 6), { base: '#a8824a', shade: '#5a3e1a', light: [-.5, -.8], depth: 14, lw: 6 }), .52);
  W3.s(40, 990, 'fiddle', { outfit: 'mdM2', ph: 1, face: 1, lift: 84 }); W3.s(200, 1010, 'drum', { outfit: 'mdM3', ph: 2, face: 1, lift: 84 }); W3.s(360, 990, 'horn', { outfit: 'mdM4', ph: 3, face: 1, lift: 84 });
  mdCrowd(W3, 22, -300, 800, 420, t, { wild: 1 });
  mdEnd(W3);
}
// ---- 5. it gets worse ---------------------------------------------------------------------------------------------------------------------------
function mdWorse(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [1100, 5, 0, 200, 1000, 40], [['collapse', [1100, 6, 0, 100, 1050, 0], 1.0], [d - .05, [800, 4, 0, 0, 1050, -34], d * .5]]));
  const W3 = mdBegin(c, t, cam, { sky: 'grey', half: 800 });
  const f0 = T.at('collapse');
  for (let i = 0; i < 26; i++) { const X = -420 + hash(i * 5) * 840, Z = 800 + hash(i * 5 + 1) * 700, down = t > f0 + hash(i) * 1.3 && hash(i + 40) < .4; W3.s(X, Z, down ? 'collapse' : (t > f0 - .5 ? 'tired' : 'dance'), { outfit: (i % 2 ? 'mdW' : 'mdM') + (i % 5), ph: i * 1.7, face: hash(i) < .5 ? 1 : -1, k: ease(clamp((t - f0 - hash(i) * 1.3) / .4)) }); }
  mdEnd(W3);
}
function mdFallen(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [800, 2, 0, 0, 900, 22], [[d - .05, [520, 1, 0, 40, 900, -14], d - .1]]));
  const W3 = mdBegin(c, t, cam, { sky: 'grey', half: 800 });
  W3.s(0, 900, 'collapse', { outfit: 'mdW3', face: 1, k: 1 });
  for (let i = 0; i < 6; i++) W3.s(-500 + i * 200, 1300 + (i % 2) * 200, i % 2 ? 'tired' : 'dance', { outfit: 'mdM' + (i % 5), ph: i, wild: .6 });
  mdEnd(W3);
}
function mdWeeks(c, t, d, T) {
  const k = t / d, cam = p3cam(t, mmKeys(T, d, [1500, 10, 0, 100, 1300, 28], [[d - .05, [2900, 38, 0, 0, 1500, -20], d - .1]]));
  const sky = k < .3 ? 'gold' : k < .62 ? 'night' : 'gold', W3 = mdBegin(c, t, cam, { sky, half: 1100, lit: k > .3 && k < .62, sun: lerp(-.8, .9, (k * 2) % 1), sunUp: .15 + Math.sin(k * 6.28) * .1 });
  mdCrowd(W3, 60, 0, 1500, 900, t, { sq: 1.3, wild: .55 });
  mdEnd(W3);
  fill(c, box(0, 0, W, H), '#04060e', Math.max(0, .5 - Math.abs(((k * 2) % 1) - .5) * 1.4) * .4);
}
// ---- 6. the shrine ------------------------------------------------------------------------------------------------------------------------------------
function mdMarch(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [1200, 6, 0, 150, 800 + 0, 0], [[d - .05, [1200, 8, 0, 100, 1700, 18], d - .1]]));
  const W3 = mdBegin(c, t, cam, { sky: 'dusk', half: 430, lit: true, sun: .15, sunUp: .12 });
  const z0 = t * 120;
  for (let i = 0; i < 22; i++) { const Z = 200 + i * 200 + z0, X = Math.sin(i * .6 + t * .5) * 70; W3.s(X, Z, 'march', { outfit: (i % 2 ? 'mdW' : 'mdM') + (i % 5), wph: (t * .8 + i * .3), face: 1, ph: i }); }
  mdEnd(W3);
}
function mdShoes(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1150, 1.3, 0], [[d * .7, [540, 1250, 1.6, 0], d * .6]]);
  mmWall(c, -400, 1500, -300, 2300, '#3a2a1e', '#120c08');
  layer(c, cam, 1, () => {
    for (let i = 0; i < 60; i++) cel(c, oval(-100 + hash(i) * 1300, 1450 + hash(i + 3) * 700, 80 + hash(i + 5) * 40, 38), { base: '#6a5a46', shade: '#34301e', light: [-.5, -.8], depth: 5, lw: 3 });
    for (const [x, r] of [[400, -.1], [720, .08]]) { c.save(); c.translate(x, 1360); c.rotate(r);
      cel(c, smooth([[-140, -90], [-50, -100], [30, -50], [130, -40], [205, 8], [205, 62], [-150, 62]]), { base: '#c8281c', shade: '#6a1410', light: [-.5, -.8], depth: 14, lw: 7, drop: 14 });
      line(c, [[40, -20], [40, 40]], '#f0e0b0', 9, 1, false); line(c, [[10, 10], [70, 10]], '#f0e0b0', 9, 1, false); // a cross on each shoe
      cel(c, box(-140, 50, 340, 28, 6), { base: '#2a1a10', shade: '#120a06', light: [-.5, -.8], depth: 4, lw: 3 }); c.restore(); }
    glow(c, 560, 1300, 600, '255,200,120', .25);
  });
  layer(c, cam, 1.3, () => mmDust(c, t, -200, 300, 1300, 1900, 30, .5));
  shade(c, .42);
}
function mdBless(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [900, 4, 0, 200, 900, 24], [[d - .05, [1700, 10, 0, 150, 950, -10], d * .9]]));
  const W3 = mdBegin(c, t, cam, { sky: 'dusk', half: 430, lit: true, sun: .15, sunUp: .12 });
  W3.s(260, 1100, 'bless', { outfit: 'mdPriest', face: -1, lift: 0, ph: 1 });
  const st = seg(t, T.at('stops') - .6, T.at('stops') + .2);
  for (let i = 0; i < 12; i++) W3.s(-250 + (i % 4) * 120, 800 + Math.floor(i / 4) * 200, st > .5 ? 'kneel' : 'dance', { outfit: (i % 2 ? 'mdW' : 'mdM') + (i % 5), ph: i * 1.7, wild: 1 - st, face: 1 });
  mdEnd(W3);
}
// ---- 7. why ---------------------------------------------------------------------------------------------------------------------------------------------
function mdWhy(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 960, 1.0, 0], [['Poison', [540, 960, 1.1, 0], .5], ['panic', [1240, 960, 1.1, 0], .42], ['mind', [1940, 960, 1.1, 0], .42]]);
  mmWall(c, -400, 2600, -300, 2300, '#1a1410', '#07050a');
  layer(c, cam, 1, () => {
    // poison: a rye ear and a spotted dark grain
    c.save(); c.translate(540, 960); line(c, [[0, 500], [0, -250]], '#a89a58', 14, 1, false);
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { c.save(); c.translate(s * 22, -230 + i * 36); c.rotate(s * .5); cel(c, oval(0, 0, 44, 14), { base: i % 3 === 1 ? '#3a1a3a' : '#c8b46a', shade: i % 3 === 1 ? '#1a0a1c' : '#8a7a38', light: [-.5, -.8], depth: 4, lw: 3 }); c.restore(); }
    c.fillStyle = '#9ad06a'; c.globalAlpha = .6; for (let i = 0; i < 8; i++) fill(c, circle(Math.sin(t + i) * 120, -300 - ((t * 40 + i * 50) % 220), 8 + i % 3 * 4), '#7ab04a', .4); c.restore(); c.save(); c.translate(540, 960);
    c.fillStyle = '#e8d8a8'; c.font = '700 70px Courier New, monospace'; c.textAlign = 'center'; c.fillText('POISON?', 0, 600); c.restore();
    // panic: a huddled crowd of silhouettes
    c.save(); c.translate(1240, 960); for (let i = 0; i < 11; i++) { const x = (i - 5) * 70, s = Math.sin(t * 5 + i); roSil(c, '#0a0608', g => puppet(g, x, 520, .55, mdPose('dance', t, { ph: i, wild: 1.2 }).pose, 'mdM' + (i % 5), MD_LOOK, i % 2 ? 1 : -1)); void s; }
    glow(c, 0, 100, 500, '200,40,40', .3); c.fillStyle = '#e8d8a8'; c.font = '700 70px Courier New, monospace'; c.textAlign = 'center'; c.fillText('PANIC?', 0, 600); c.restore();
    // a mind that breaks: a head with a crack
    c.save(); c.translate(1940, 960); cel(c, circle(0, 0, 230), { base: '#e0b090', shade: '#a8705a', light: [-.5, -.8], depth: 12, lw: 8 });
    const cr = easeOut(seg(t, T.at('mind') - .3, T.at('mind') + .5)); line(c, [[0, -230], [-30 * cr, -140 * cr], [30 * cr, -60 * cr], [-20 * cr, 30 * cr], [40 * cr, 120 * cr]], '#1a0c08', 9, 1, false);
    glow(c, 0, 0, 380, '255,160,90', .3 * cr); c.fillStyle = '#e8d8a8'; c.font = '700 70px Courier New, monospace'; c.textAlign = 'center'; c.fillText('A BROKEN MIND?', 0, 440); c.restore();
  });
  layer(c, cam, 1.3, () => mmDust(c, t, -200, 300, 2500, 1900, 60, .4));
  shade(c, .4);
}
function mdFinale(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [1400, 5, 0, 100, 1000, 10], [[d, [1100, 3, 0, 40, 1000, 0], d]]));
  const W3 = mdBegin(c, t, cam, { sky: 'night', half: 430, lit: true, sun: -.2, sunUp: .3 });
  W3.prop(0, 1000, g => { for (const x of [-70, 70]) { cel(g, smooth([[x - 60, -10], [x - 40, -70], [x + 30, -60], [x + 60, 0]]), { base: '#c8281c', shade: '#6a1410', light: [-.5, -.8], depth: 8, lw: 5 }); } glow(g, 0, -40, 300, '255,160,100', .25); }, .8);
  mdEnd(W3);
  c.fillStyle = vgrad(c, 1180, 1920, [[0, 'rgba(4,6,14,0)'], [.35, 'rgba(4,6,14,.82)'], [1, 'rgba(4,6,14,.7)']]); c.fillRect(0, 1180, W, 740);
  endCard(c, t, d, T);
}
{
  const dn = (T, d) => [['wash', 0, .07, 0, d], ['rise', 0, .05, 0, d]];
  Object.assign(SHOT_LIBRARY, {
    mdStreetA: { draw: mdStreetA, cues: (T, d) => [['wash', 0, .08, 0, d], ['birds', 0, .06, 0, d], ['rise', 0, .05, 0, d]] },
    mdStreetB: { draw: mdStreetB, cues: (T, d) => [['step', .3, .07], ['step', .7, .07], ['heart', T.at('starts'), .12, 0, 1.4], ['wash', 0, .06, 0, d]] },
    mdFeetCU: { draw: mdFeetCU, cues: (T, d) => [['step', .2, .1], ['step', .5, .1], ['step', .8, .1], ['step', 1.1, .1], ['heart', 0, .1, 0, d]] },
    mdDays: { draw: mdDays, cues: (T, d) => [['wash', 0, .08, 0, d], ['step', .3, .07], ['step', .8, .07], ['step', 1.3, .06], ['rise', 0, .06, 0, d]] },
    mdFaceCU: { draw: mdFaceCU, cues: (T, d) => [['heart', .1, .12, 0, d], ['rise', 0, .06, 0, d]] },
    mdFeet2D: { draw: mdFeet2D, cues: (T, d) => [['step', .2, .12], ['step', .6, .12], ['step', 1.0, .12], ['drip', T.at('bleed'), .12], ['heart', 0, .1, 0, d]] },
    mdJoin: { draw: mdJoin, cues: (T, d) => [['wash', 0, .08, 0, d], ['step', .3, .08], ['step', .6, .08], ['step', .9, .08], ['rise', 0, .06, 0, d]] },
    mdPlaza: { draw: mdPlaza, cues: (T, d) => [['wash', 0, .1, 0, d], ['step', .2, .08], ['step', .5, .08], ['rise', 0, .08, 0, d], ['thud', T.at('four'), .14]] },
    mdCouncil: { draw: mdCouncil, cues: (T, d) => [['wood', .3, .1], ['wood', .9, .08], ['rise', 0, .05, 0, d]] },
    mdStage: { draw: mdStage, cues: (T, d) => [['wood', .2, .12], ['wood', .5, .12], ['wood', .8, .12], ['wood', 1.1, .12], ['wood', 1.4, .1], ['wash', 0, .07, 0, d]] },
    mdBand: { draw: mdBand, cues: (T, d) => [['shimmer', .2, .1], ['thud', .3, .1], ['thud', .75, .1], ['thud', 1.2, .1], ['wash', 0, .06, 0, d]] },
    mdWorse: { draw: mdWorse, cues: (T, d) => [['wash', 0, .08, 0, d], ['thud', T.at('collapse'), .14], ['thud', T.at('collapse') + .6, .1], ['thud', T.at('collapse') + 1.1, .1], ['rise', 0, .06, 0, d]] },
    mdFallen: { draw: mdFallen, cues: (T, d) => [['wash', 0, .08, 0, d], ['heart', 0, .12, 0, d], ['rise', 0, .06, 0, d]] },
    mdMarch: { draw: mdMarch, cues: (T, d) => [['wash', 0, .08, 0, d], ['step', .3, .06], ['step', .8, .06], ['step', 1.3, .06], ['rise', 0, .06, 0, d]] },
    mdShoes: { draw: mdShoes, cues: (T, d) => [['thud', .3, .12], ['thud', .8, .12], ['shimmer', .4, .08]] },
    mdBless: { draw: mdBless, cues: (T, d) => [['wash', 0, .08, 0, d], ['shimmer', T.at('stops'), .12], ['rise', 0, .06, 0, d], ['birds', T.at('stops'), .08, 0, d]] },
    mdWeeks: { draw: mdWeeks, cues: (T, d) => [['wash', 0, .1, 0, d], ['step', .3, .07], ['step', .9, .07], ['step', 1.5, .07], ['rise', 0, .08, 0, d]] },
    mdWhy: { draw: mdWhy, cues: (T, d) => [['wash', 0, .08, 0, d], ['drip', T.at('Poison'), .1], ['hit', T.at('panic'), .1], ['crackle', T.at('mind'), .1, 0, 1.0], ['rise', 0, .05, 0, d]] },
    mdFinale: { draw: mdFinale, endCard: true, cues: T => [['hit', T.at(T.p.after), .22], ['shimmer', .5, .1]] }
  });
}
