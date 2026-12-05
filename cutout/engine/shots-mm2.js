// Operation Mincemeat: the sea, the submarine, the Spanish shore and the Sicily landing, on the
// small 3D stage. The camera is keyed to spoken words, like the 2D rooms.
'use strict';
const MMSKY = {
  night: ['#04081a', '#16244a', '#1c2c52', '#070d1e', '#050a18'],
  dawn: ['#27406a', '#f2b078', '#6a86a8', '#243a5a', '#14243e'],
  day: ['#4a7ab0', '#d8e4ee', '#5a86a8', '#2a4e72', '#3a5a66']
};
function mmBegin(c, t, cam, o) {
  const W3 = { c, t, cam, items: [], o, booms: o.booms || [] }, S = MMSKY[o.sky || 'night'], F = P3.F, hz = clamp(p3horizon(cam), -300, 2600);
  c.fillStyle = vgrad(c, 0, Math.max(hz, 4), [[0, S[0]], [1, S[1]]]); c.fillRect(0, 0, W, Math.max(hz, 0));
  c.fillStyle = vgrad(c, Math.min(hz, 1900), 1920, [[0, S[2]], [1, S[3]]]); c.fillRect(0, Math.max(hz, 0), W, 1920 - Math.max(hz, 0));
  if (hz > 0 && hz < 1920) {
    if (o.sky === 'night') for (let i = 0; i < 110; i++) { const az = -1.7 + hash(i) * 3.4, el = .03 + hash(i + 9) * .6, x = 540 + F * Math.tan(az - cam.yaw), y = hz - F * Math.tan(el) * .8; if (y > 0 && y < hz - 10 && x > -10 && x < 1090) fill(c, circle(x, y, .8 + hash(i + 3) * 1.6), '#ffffff', .4 + hash(i + 5) * .5); }
    const sx = 540 + F * Math.tan((o.sunAz || 0) - cam.yaw), sy = hz - F * (o.sky === 'night' ? .38 : .05 + (o.sunUp || 0) * .3);
    if (o.sky === 'night') { glow(c, sx, sy, 380, '200,215,255', .3); fill(c, circle(sx, sy, 46), '#f0f3ff', .92); } else { glow(c, sx, sy, 900, '255,196,120', .75); fill(c, circle(sx, sy, 70), '#fff0c8', .95); }
    c.fillStyle = vgrad(c, hz - 80, hz + 140, [[0, 'rgba(0,0,0,0)'], [.5, S[1] + 'cc'], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, hz - 80, W, 220);
    // glitter on the water
    for (let i = 0; i < 70; i++) { const x = sx + (hash(i) - .5) * 360 * (1 + hash(i + 3)), y = hz + 12 + hash(i + 5) * 340; if (x > 0 && x < W && y < 1900) line(c, [[x - 14 - hash(i) * 20, y], [x + 14 + hash(i) * 20, y]], o.sky === 'night' ? '#c8d8ff' : '#ffe2a8', 2.4, .22 + .5 * Math.max(0, Math.sin(t * 3 + i * 1.7)) * (1 - (y - hz) / 400), false); }
  }
  // wave rows slide past, so the camera has something to move over
  for (let i = 0; i < 46; i++) {
    const Z = 150 + i * 190; if (Z < cam.pos[2] + P3.NEAR) continue; const pts = [];
    for (let X = -4200; X <= 4200; X += 420) { const p = p3(cam, X, Math.sin(t * .9 + X * .0035 + i * 1.3) * 7, Z); if (p.zc > P3.NEAR) pts.push([p.x, p.y]); }
    const k0 = p3(cam, 0, 0, Z).k; if (pts.length > 2 && k0 > 0) line(c, pts, o.sky === 'night' ? '#6a8ac8' : '#e8f0f8', Math.max(1.2, 4 * k0), .16 + .1 * (i % 3), true);
  }
  if (o.landZ) { p3poly(c, cam, [[-6000, 0, o.landZ], [6000, 0, o.landZ], [6000, 0, o.landZ + 6000], [-6000, 0, o.landZ + 6000]], o.sky === 'night' ? '#161e1a' : '#8a7a5a');
    for (let i = 0; i < 9; i++) { const x = -3600 + i * 900 + hash(i) * 300, h = 380 + hash(i + 2) * 560; p3poly(c, cam, [[x - 800, 0, o.landZ + 1400], [x, h, o.landZ + 1400], [x + 800, 0, o.landZ + 1400]], o.sky === 'night' ? '#0c1410' : '#5a5a44'); }
    for (let i = 0; i < 18; i++) { const p = p3(cam, -2400 + hash(i) * 4800, 60 + hash(i + 3) * 80, o.landZ + 200 + hash(i + 5) * 800); if (p.zc > P3.NEAR) glow(c, p.x, p.y, 50 * p.k + 8, '255,200,110', .55 + .3 * Math.sin(t * 2 + i)); } }
  if (o.landX != null) {
    const x0 = o.landX; p3poly(c, cam, [[x0, 0, -3000], [x0 + 6000, 0, -3000], [x0 + 6000, 0, 9000], [x0, 0, 9000]], o.sky === 'night' ? '#241f18' : '#c8b284');
    p3poly(c, cam, [[x0 - 120, 0, -3000], [x0, 0, -3000], [x0, 0, 9000], [x0 - 120, 0, 9000]], '#f0f4f8', .8);
    for (let i = 0; i < 12; i++) { const z = 200 + i * 700, h = 380 + hash(i) * 380; p3poly(c, cam, [[x0 + 2400, 0, z - 800], [x0 + 2400, h, z], [x0 + 2400, 0, z + 800]], o.sky === 'night' ? '#0c1410' : '#6a6a4c'); }
    for (let i = 0; i < 90; i++) { const X = x0 + 40 + hash(i) * 1500, Z = -200 + hash(i + 7) * 5200, p = p3(cam, X, 0, Z); if (p.zc > P3.NEAR * 2 && p.y < 2000) fill(c, oval(p.x, p.y, (14 + hash(i + 2) * 40) * p.k, 6 * p.k), '#6a5a3a', .35); }
  }
  W3.prop = (X, Z, draw, sc = .52, lift = 0) => { const p = p3(cam, X, lift, Z); if (p.zc > P3.NEAR * 2) W3.items.push({ z: p.zc, fn: () => p3stand(c, cam, X, Z, draw, sc) }); };
  W3.s = (X, Z, side, mode, oo = {}) => { const p = p3(cam, X, 0, Z); if (p.zc > P3.NEAR * 2) W3.items.push({ z: p.zc, fn: () => mmSprite(c, cam, X, Z, side, mode, Object.assign({ t }, oo)) }); };
  return W3;
}
function mmSprite(c, cam, X, Z, side, mode, o) {
  const facing = o.face || side;
  p3stand(c, cam, X, Z, g => {
    if (o.lift) g.translate(0, -o.lift / .52);
    const r = trPose(mode, o.t, o);
    if (o.empty !== false && !o.rifle) r.rifle = null;
    puppet(g, 0, 0, 1, r.pose, o.outfit || 'mmSail', MM_LOOK, facing);
    if (r.rifle) { g.save(); g.scale(facing, 1); trRifle(g, r.rifle, (OUTFITS[o.outfit || 'mmSail'].skin || ['#e8b896'])[0]); g.restore(); }
    if (o.holdCase) { g.save(); g.scale(facing, 1); cel(g, box(70, -430, 150, 110, 10), { base: '#7a4a24', shade: '#3e2410', light: [-.5, -.8], depth: 8, lw: 4 }); g.restore(); }
  }, o.sc || .52);
}
function mmEnd(W3) {
  const { c, cam, t } = W3;
  W3.items.sort((a, b) => b.z - a.z).forEach(i => i.fn());
  for (const b of W3.booms) { const age = t - b.t0; if (age < 0 || age > 1.5) continue; const p = p3(cam, b.x, 0, b.z); if (p.zc < P3.NEAR) continue; const u = age / 1.5, r = (90 + 240 * easeOut(Math.min(1, u * 1.4))) * p.k; if (age < .22) glow(c, p.x, p.y - 60 * p.k, 520 * p.k, '255,200,120', 1 - age / .22); fill(c, circle(p.x, p.y - r * .6, r * .8), '#2a2420', .6 * (1 - u)); fill(c, circle(p.x - r * .4, p.y - r * 1.0, r * .6), '#3a3430', .5 * (1 - u)); }
  if (W3.o.mist) { c.fillStyle = vgrad(c, 700, 1500, [[0, 'rgba(180,200,230,0)'], [1, `rgba(180,200,230,${W3.o.mist})`]]); c.fillRect(0, 700, W, 800); }
  rnSnow(c, t, 0, 0);
  shade(c, W3.o.sky === 'night' ? .34 : .2);
}
// a lying body on the water, half submerged
const mmBodyDraw = (g, t, rot = 0) => {
  g.save(); g.rotate(rot); g.translate(217, -30); mmLying(g, 0, 0, .62, 'mmMartin', { rot: -.3 }); g.restore();
  fill(g, oval(0, 8, 300, 26), '#dfeaf6', .35); fill(g, box(-420, 4, 840, 120), '#0f1c34', .55);
};
function mmSubDraw(g, t, o = {}) {
  const wl = 0; g.save();
  cel(g, smooth([[-1320, -40], [-1180, -110], [-300, -128], [700, -122], [1180, -100], [1340, -40], [1200, 30], [-1180, 40]]), { base: '#2a3440', shade: '#10161e', light: [-.5, -.8], depth: 24, lw: 7 });
  cel(g, smooth([[-260, -120], [-220, -380], [-170, -430], [150, -430], [200, -380], [240, -120]]), { base: '#303c4a', shade: '#121a24', light: [-.5, -.8], depth: 20, lw: 6 });
  cel(g, box(-120, -500, 240, 80, 8), { base: '#364452', shade: '#141c26', light: [-.5, -.8], depth: 10, lw: 5 });
  line(g, [[60, -500], [60, -720], [140, -720]], '#10161e', 14, 1, false); line(g, [[-40, -500], [-40, -640]], '#10161e', 10, 1, false);
  line(g, [[-240, -392], [-240, -440], [-260, -440]], '#c8d0dc', 3, .6, false);
  for (let i = 0; i < 9; i++) fill(g, circle(-940 + i * 130 + (i > 5 ? 330 : 0), -78, 7), '#0a0e14');
  cel(g, box(-900, -190, 220, 90, 8), { base: '#2a3440', shade: '#10161e', light: [-.5, -.8], depth: 8, lw: 4 }); line(g, [[-700, -150], [-540, -170]], '#10161e', 12, 1, false); // deck gun
  fill(g, box(-9000, 0, 18000, 260), '#0c1830', .5);
  for (let i = 0; i < 12; i++) { const x = -1300 + i * 240 + (t * 120) % 240; line(g, [[x - 60, 4], [x + 60, 4]], '#e8f0f8', 5, .5, false); }
  if (o.wake !== false) { fill(g, oval(1300, 0, 180 + Math.sin(t * 3) * 14, 22), '#f0f6fc', .75); fill(g, oval(-1320, 6, 150, 18), '#f0f6fc', .5); }
  g.restore();
}
function mmBoatDraw(g, t) {
  cel(g, smooth([[-330, -90], [-230, 0], [230, 6], [340, -90], [200, -60], [-190, -60]]), { base: '#6a4a26', shade: '#2e1e0e', light: [-.5, -.8], depth: 12, lw: 6 });
  line(g, [[-300, -78], [300, -78]], '#8a6a3a', 6, 1, false); line(g, [[250, -80], [520, -230]], '#4a3418', 8, 1, false);
  fill(g, box(-420, 6, 840, 90), '#12223a', .5); fill(g, oval(0, 8, 340, 22), '#e8f0f8', .5);
}
// ---- hook: floated ashore --------------------------------------------------------------------------------------
function mmFloat(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [650, 3, 0, 60, 900, 38], [[d - .05, [1500, 7, 300, 100, 1800, -6], d - .1]]));
  const W3 = mmBegin(c, t, cam, { sky: 'night', landZ: 4600, sunAz: -.1 });
  W3.prop(t * 55, 900 + Math.sin(t) * 20, g => mmBodyDraw(g, t, Math.sin(t * 1.3) * .05 - .02), .8, Math.sin(t * 1.6) * 6);
  mmEnd(W3);
}
// ---- the submarine, at night, then at dawn ---------------------------------------------------------------------------------
function mmSub(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [1500, 4, -300, 120, 800, 55], [['Spain', [1250, 3, 140, 160, 800, 20], 1.0], ['and', [1150, 3, 140, 160, 800, 20], .1]]));
  const W3 = mmBegin(c, t, cam, { sky: 'night', landZ: 5200, mist: .25 });
  const x = lerp(-700, 300, t / d);
  W3.prop(x, 800, g => mmSubDraw(g, t), .7);
  trSubCrew(W3, x, t);
  mmEnd(W3);
}
function trSubCrew(W3, x, t) {
  W3.s(x + 330, 790, 1, 'carry', { outfit: 'mmSail', lift: 74, ph: 1 }); W3.s(x + 520, 800, 1, 'carry', { outfit: 'mmSail2', lift: 74, ph: 2 });
}
function mmSlide(c, t, d, T) {
  const s0 = T.at('slides'), k = seg(t, s0 - .1, s0 + 1.0), kk = seg(t, s0 + .6, d);
  const cam = p3cam(t, mmKeys(T, d, [950, 4, 0, 160, 800, 62], [['slides', [760, 3, 60, 130, 800, 40], .8], ['sea', [1300, 6, 420, 100, 900, 4], 1.6]]));
  const W3 = mmBegin(c, t, cam, { sky: 'dawn', landZ: 5200, sunAz: .1, sunUp: .1 });
  W3.prop(-160, 800, g => mmSubDraw(g, t, { wake: false }), .52);
  // crew on deck, the canister opened, the body sliding off the side into the sea
  W3.s(40, 770, 1, 'bow', { outfit: 'mmSail', lift: 74, ph: 1 }); W3.s(-60, 790, 1, 'bow', { outfit: 'mmSail2', lift: 74, ph: 2 }); W3.s(440, 780, 1, 'bow', { outfit: 'mmSail', lift: 74, ph: 3 });
  W3.prop(60, 800, g => { g.rotate(-.18); cel(g, box(-300, -80, 600, 130, 40), { base: '#9aa4b0', shade: '#4a5260', light: [-.5, -.8], depth: 14, lw: 6 }); fill(g, oval(300, -15, 22, 62), '#2a3038'); }, .52, 74);
  const sl = ease(k), drop = ease(clamp((k - .35) / .65)), bx = lerp(-40, 330, sl) + kk * 160, bz = 800 - drop * 170, by = lerp(86, 0, drop) * (1 - kk);
  W3.prop(bx, bz, g => { g.save(); g.rotate(lerp(-.12, 0, ease(k))); mmBodyDraw(g, t, 0); g.restore(); }, .8, by);
  for (let i = 0; i < 10; i++) { const u = seg(t, s0 + .8, s0 + 1.5); if (u > 0 && u < 1) { const p = p3(cam, 330 + (hash(i) - .5) * 90, 20 + Math.sin(u * Math.PI) * 110 * hash(i + 2), 630); fill(c, circle(p.x + (hash(i + 4) - .5) * 60 * u, p.y, 8 * p.k * (1 - u)), '#e8f2fc', .85 * (1 - u)); } }
  mmEnd(W3);
}
// ---- the fisherman -----------------------------------------------------------------------------------------------------------
function mmFisher(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [1200, 4, 200, 160, 900, -30], [['finds', [800, 3, 380, 150, 940, 14], 1.0], ['him', [560, 2, 450, 120, 960, -6], .7]]));
  const W3 = mmBegin(c, t, cam, { sky: 'dawn', landX: 760, sunAz: .5, sunUp: .15 });
  const p = ease(seg(t, T.at('finds') - .3, T.at('finds') + .3));
  W3.prop(240, 900, g => { g.translate(0, Math.sin(t * 1.4) * 8); mmBoatDraw(g, t); }, .52, 0);
  W3.s(215, 905, 1, 'shake', { outfit: 'mmFish', lift: 36, reach: 200 + p * 40, ph: 1, empty: true });
  W3.prop(540, 990 + Math.sin(t) * 10, g => mmBodyDraw(g, t, Math.sin(t * 1.2) * .04), .52, Math.sin(t * 1.4) * 5);
  W3.s(900, 1200, -1, 'carry', { outfit: 'mmFish', ph: 3, empty: true });
  mmEnd(W3);
}
// ---- Sicily ------------------------------------------------------------------------------------------------------------------------
function mmLanding(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [1250, 5, 500, 250, 1100, 32], [['land', [1100, 6, 560, 230, 1200, 8], 1.1], ['Sicily', [1700, 12, 700, 200, 1300, -26], 1.4]]));
  const W3 = mmBegin(c, t, cam, { sky: 'dawn', landX: 780, sunAz: -.6, sunUp: .12, mist: .12 });
  const k = seg(t, 0, d);
  for (let i = 0; i < 3; i++) W3.prop(300 - i * 40, 700 + i * 800, g => { g.translate(0, Math.sin(t * 1.5 + i) * 7); cel(g, smooth([[-380, -130], [-300, 0], [320, 6], [380, -90], [-340, -150]]), { base: '#5a644a', shade: '#2a3220', light: [-.5, -.8], depth: 12, lw: 6 }); cel(g, box(-380, -260, 80, 150, 6), { base: '#4a543c', shade: '#242a1a', light: [-.5, -.8], depth: 6, lw: 4 }); fill(g, box(-430, 6, 860, 110), '#12223a', .5); }, .6, 0);
  for (let i = 0; i < 13; i++) { const z = 450 + i * 170 + hash(i) * 60, x = lerp(300 + hash(i + 4) * 120, 1250 + hash(i + 2) * 200, clamp(k * 1.35 - hash(i) * .35)); W3.s(x, z, 1, 'walk', { outfit: 'trB' + (i % 3), wph: x / 152 * .52 * 1.9, rifle: true, empty: false, ph: i }); }
  for (let i = 0; i < 4; i++) W3.booms.push({ x: 1200 + hash(i) * 400, z: 500 + hash(i + 3) * 1700, t0: .3 + i * .55 });
  mmEnd(W3);
}
{
  const bc = (T, d) => [['wash', 0, .08, 0, d], ['rise', 0, .05, 0, d]];
  Object.assign(SHOT_LIBRARY, {
    mmWorkshop: { draw: mmWorkshop, cues: (T, d) => [['wash', 0, .06, 0, d], ['creak', T.at('dresses'), .08], ['rise', 0, .05, 0, d], ['shimmer', T.at('spy'), .08]] },
    mmFloat: { draw: mmFloat, cues: (T, d) => [['wash', 0, .1, 0, d], ['splash', T.at('ashore') - .3, .06], ['rise', 0, .06, 0, d]] },
    mmHitlerCU: { draw: mmHitlerCU, cues: (T, d) => [['rise', 0, .07, 0, d], ['heart', .3, .1, 0, 1.2]] },
    mmMap: { draw: mmMap, cues: (T, d) => [['scratch', T.at('invade'), .08, 0, T.at('Sicily') - T.at('invade')], ['thud', T.at('Sicily'), .12], ['rise', 0, .05, 0, d], ['shimmer', T.at('elsewhere'), .08]] },
    mmTroops: { draw: mmTroops, cues: (T, d) => [['scratch', T.at('moves'), .08, 0, 1.0], ['rise', 0, .05, 0, d]] },
    mmWarehouse: { draw: mmWarehouse, cues: (T, d) => [['wash', 0, .08, 0, d], ['drip', .4, .1], ['drip', 1.4, .08], ['crackle', 0, .05, 0, d], ['heart', .4, .08, 0, 1.6]] },
    mmOfficers: { draw: mmOfficers, cues: (T, d) => [['wood', .4, .08], ['rise', 0, .05, 0, d]] },
    mmIDCard: { draw: mmIDCard, cues: (T, d) => [['thud', T.at('Major'), .22], ['scratch', 0, .06, 0, .4]] },
    mmTable: { draw: mmTable, cues: (T, d) => [['scratch', T.at('love') - .3, .07, 0, .3], ['scratch', T.at('theatre') - .3, .07, 0, .3], ['scratch', T.at('bank') - .3, .07, 0, .3], ['thud', T.at('bank') + .1, .14], ['rise', 0, .05, 0, d]] },
    mmCase: { draw: mmCase, cues: (T, d) => [['clunk', T.at('chained') - .3, .16], ['clunk', T.at('chained') + .0, .1], ['rise', 0, .05, 0, d]] },
    mmLetter: { draw: mmLetter, cues: (T, d) => [['scratch', T.at('invasion') - .3, .08, 0, .5], ['thud', T.at('Greece') - .1, .18], ['rise', 0, .05, 0, d]] },
    mmCopy: { draw: mmCopy, cues: (T, d) => [['hit', T.at('copies') + .5, .14], ['shimmer', T.at('copies') + .5, .08], ['wood', T.at('German'), .1], ['rise', 0, .05, 0, d]] },
    mmTelegram: { draw: mmTelegram, cues: (T, d) => [['hit', T.at('Mincemeat'), .12], ['hit', T.at('swallowed'), .12], ['hit', T.at('whole'), .16], ['rise', 0, .06, 0, d]] },
    mmSub: { draw: mmSub, cues: (T, d) => [['wash', 0, .12, 0, d], ['rise', 0, .06, 0, d], ['splash', .4, .05]] },
    mmSlide: { draw: mmSlide, cues: (T, d) => [['wash', 0, .1, 0, d], ['wood', T.at('slides'), .1], ['splash', T.at('slides') + 1.0, .2], ['rise', 0, .05, 0, d], ['birds', d * .6, .06, 0, d * .4]] },
    mmFisher: { draw: mmFisher, cues: (T, d) => [['wash', 0, .1, 0, d], ['birds', 0, .08, 0, d], ['heart', T.at('finds') - .2, .1, 0, 1.2]] },
    mmLanding: { draw: mmLanding, cues: (T, d) => [['wash', 0, .08, 0, d], ['thunder', .3, .12], ['thunder', .85, .1], ['thunder', 1.4, .12], ['step', .6, .06], ['step', 1.1, .06]] },
    mmGrave: { draw: mmGrave, cues: (T, d) => [['wash', 0, .08, 0, d], ['birds', 0, .06, 0, d], ['hit', T.at('Glyndwr'), .12], ['rise', 0, .06, 0, d]] },
    mmFinale: { draw: mmFinale, endCard: true, cues: T => [['hit', T.at(T.p.after), .22], ['shimmer', .5, .1]] }
  });
}
function mmFinale(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 900, 1.0, 0], [[d, [540, 960, 1.08, 0], d]]);
  mmWall(c, -400, 1500, 0, H, '#1a2640', '#c88a58');
  layer(c, cam, .6, () => { glow(c, 540, 1000, 900, '255,190,110', .6); });
  layer(c, cam, 1, () => { fill(c, box(-400, 1330, 1900, 700), '#2a2218'); cel(c, smooth([[320, 1360], [320, 760], [420, 640], [540, 600], [660, 640], [760, 760], [760, 1360]]), { base: '#d0ccc0', shade: '#8e8a7c', light: [-.5, -.8], depth: 26, lw: 8, drop: 24 }); c.fillStyle = '#3a3830'; c.textAlign = 'center'; c.font = '700 44px Courier New, monospace'; c.fillText('GLYNDWR', 540, 840); c.fillText('MICHAEL', 540, 900); });
  shade(c, .4);
  c.fillStyle = vgrad(c, 1180, 1920, [[0, 'rgba(4,6,14,0)'], [.35, 'rgba(4,6,14,.82)'], [1, 'rgba(4,6,14,.7)']]); c.fillRect(0, 1180, W, 740);
  endCard(c, t, d, T);
}
