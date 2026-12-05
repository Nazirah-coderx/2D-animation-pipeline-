// Marrow Hill: a half-timbered town in the fog where every door is red.
// Extreme-detail pass: jettied upper floors, leaded windows, shutters, stone courses, slate roofs, gables,
// chimneys, hanging signs, lantern pools, cast shadows, layered fog. Red doors are drawn last so they glow through it.
'use strict';
{
  const SK = [['#e6b896', '#b8795e'], ['#dca888', '#a86c52'], ['#eac2a0', '#bc806a']];
  const mk = o => Object.assign({ legs: ['#2a2a34', '#14141c'], boot: ['#14100c', '#080604'], cap: null, hair: ['#2a2018', '#120c08'], scarf: null, style: 'suit', tie: null, skin: SK[0], eye: '#2a1a10', beard: null }, o);
  Object.assign(OUTFITS, {
    mhTrav: mk({ coat: ['#4a3a2c', '#241a12'], style: 'peacoat', cap: ['#2a2220', '#120e0c'], scarf: ['#6a1c24', '#34080e'], skin: SK[0], hair: ['#3a2a20', '#1a120c'], beard: 'short' }),
    mhMan: mk({ coat: ['#3a4a3a', '#1c2a1c'], style: 'peacoat', cap: ['#4a3a2a', '#241a10'], skin: SK[1], hair: ['#6a6a70', '#3a3a40'], beard: 'moustache' }),
    mhMan2: mk({ coat: ['#5a4a3a', '#2c2218'], style: 'peacoat', cap: null, bare: true, skin: SK[2], hair: ['#a8502a', '#5a2a14'] }),
    mhPaint: mk({ coat: ['#6a6a62', '#34342e'], style: 'peacoat', cap: ['#8a8a82', '#4a4a44'], skin: SK[0], hair: ['#2a2018', '#120c08'], beard: 'short' }),
    mhKid: mk({ coat: ['#8a6a2a', '#4a3410'], style: 'peacoat', cap: null, bare: true, skin: SK[2], hair: ['#3a2418', '#1a0e08'] })
  });
}
const MH_SKY = { dusk: ['#241f4a', '#9a4a68', '#f0a070', '#2a2430', '#0e0c16'], night: ['#070916', '#141c38', '#2a3658', '#1a1c24', '#08090e'], fog: ['#8c98a4', '#c4ccd2', '#e4e8ea', '#4a4e54', '#22262a'] };
const MH_PLASTER = [['#dccfb2', '#a89a7c'], ['#cdbf9e', '#9a8c6e'], ['#d8c3a0', '#a08c6a'], ['#c0b294', '#8e8068']];
const MH_SHUT = ['#2c4a42', '#2a3a5a', '#3a4a2a', '#4a3a2a'];
function mhArc(cx, y0, w, h, n = 10) { const pts = [[cx - w / 2, y0], [cx - w / 2, y0 + h * .55]]; for (let k = 1; k < n; k++) { const a = Math.PI * k / n; pts.push([cx - Math.cos(a) * w / 2, y0 + h * .55 + Math.sin(a) * h * .45]); } pts.push([cx + w / 2, y0 + h * .55], [cx + w / 2, y0]); return pts; }
// SCALE BOOK (world units, 3D stage): person 1.75 m = 240 (sc .29, native puppet 830 tall) -> 137 units/metre.
// door 290 = 2.1 m (1.2x person); ground floor 360 = 2.6 m; upper floors 300 = 2.2 m; street 1040 = 7.6 m.
const MH_PERSON = .29;
// front-facing walker: same puppet and outfit, walking toward the camera (feet lift alternately, arms swing, body bobs)
function mhFrontPose(t, o) {
  const ph = (o.wph == null ? t : o.wph) * TAU * .9, sn = Math.sin(ph), cs = Math.cos(ph), head = Object.assign({}, idle(t, (o.ph || 0) * 7));
  return { hip: [0, -378 + Math.abs(cs) * 8], lean: .02, sway: sn * 3, footF: [38, -36 - Math.max(0, sn) * 46, sn > 0 ? -.2 : 0], footB: [-34, -40 - Math.max(0, -sn) * 46, sn < 0 ? .2 : 0], handF: [40 + sn * 20, -330 - Math.max(0, -sn) * 20], handB: [-14 - sn * 20, -336 - Math.max(0, sn) * 20], head: Object.assign(head, { open: .8, mouth: 0, brow: .1 }) };
}
function mhSprite(c, cam, X, Z, mode, o) {
  if (mode !== 'front') return mdSprite(c, cam, X, Z, mode, o);
  p3stand(c, cam, X, Z, g => { fill(g, oval(0, 4, 150, 24), '#000000', .3); fpuppet(g, 0, 0, 1, o.stand ? fpStandPose(o.t, o) : fpWalkPose(o.t, o), o.outfit || 'mhTrav', MD_LOOK, !!o.back); }, o.sc || MH_PERSON);
}
function mhBegin(c, t, cam, o) {
  const W3 = { c, t, cam, items: [], o }, S = MH_SKY[o.sky || 'dusk'], F = P3.F, hz = clamp(p3horizon(cam), -300, 2600), half = o.half || 520, fogD = o.fog || 0;
  const fogC = o.sky === 'fog' ? '206,212,218' : o.sky === 'night' ? '70,84,116' : '170,120,130';
  c.fillStyle = vgrad(c, 0, Math.max(hz, 4), [[0, S[0]], [.55, S[1]], [1, S[2]]]); c.fillRect(0, 0, W, Math.max(hz, 0));
  c.fillStyle = vgrad(c, Math.min(hz, 1900), 1920, [[0, S[3]], [1, S[4]]]); c.fillRect(0, Math.max(hz, 0), W, 1920 - Math.max(hz, 0));
  if (hz > 0 && hz < 1920) {
    if (o.sky !== 'fog') for (let i = 0; i < 70; i++) { const x = hash(i) * W, y = hash(i + 9) * Math.max(10, hz) * .8; fill(c, circle(x, y, .6 + hash(i + 3) * 1.3), '#ffffff', (o.sky === 'night' ? .8 : .3) * (1 - y / hz)); }
    const mx = 540 + F * Math.tan(-.25 - cam.yaw), my = hz - F * .55; glow(c, mx, my, 520, '200,210,255', o.sky === 'fog' ? .25 : .35); fill(c, circle(mx, my, 54), o.sky === 'fog' ? '#e8ecee' : '#f0f0e0', .9); fill(c, circle(mx + 14, my - 8, 50), S[1], o.sky === 'fog' ? 0 : .55);
    for (let i = 0; i < 6; i++) { const cx = (hash(i + 20) * 1400 - 150 + t * 8 * (1 + hash(i))) % 1500 - 200, cy = hz * (.25 + hash(i + 30) * .5); fill(c, oval(cx, cy, 260, 36), S[0], .35); fill(c, oval(cx + 60, cy - 14, 190, 28), S[1], .3); }
    fill(c, box(0, hz - 12, W, 12), '#0c0e18', .0);
    const marsh = p3(cam, 0, 0, 7000); if (marsh.zc > P3.NEAR) { fill(c, box(0, marsh.y - 6, W, 70), '#1a2228', .7); for (let i = 0; i < 40; i++) { const rx = hash(i) * W; line(c, [[rx, marsh.y + 4], [rx + (hash(i + 4) - .5) * 14, marsh.y - 30 - hash(i + 2) * 40]], '#141c22', 3, .8, false); } }
  }
  for (let i = 0; i < 260; i++) { const X = -half + hash(i) * 2 * half, Z = -300 + hash(i + 7) * 6000, p = p3(cam, X, 0, Z); if (p.zc < P3.NEAR * 2 || p.y > 2100) continue; const w = (22 + hash(i + 2) * 42) * p.k, sh = hash(i + 5); fill(c, oval(p.x, p.y, w, w * .42), sh > .5 ? '#6a6860' : '#3a3834', .5); fill(c, oval(p.x - w * .15, p.y - w * .1, w * .7, w * .25), '#a8a498', .18); fill(c, oval(p.x, p.y + w * .12, w * .95, w * .12), '#0a0a10', .35); }
  for (let k = 0; k < 5; k++) { const Z = 500 + k * 1000, a = p3(cam, -half * .5, 0, Z), b = p3(cam, half * .5, 0, Z); if (a.zc < P3.NEAR || b.zc < P3.NEAR) continue; fill(c, oval((a.x + b.x) / 2 + 40 * a.k, a.y + 6, 220 * a.k, 22 * a.k), '#10162a', .5); fill(c, oval((a.x + b.x) / 2 - 60 * a.k, a.y + 4, 90 * a.k, 9 * a.k), '#e8a070', (o.sky === 'night' ? .25 : .1)); }
  const doors = [];
  for (const sd of [-1, 1]) for (let i = 0, z = -400; z < 5300; i++) {
    const seed = i * 3 + (sd > 0 ? 50 : 0), len = 640 + hash(seed) * 260, nf = hash(seed + 1) > .5 ? 4 : 3, h = 360 + (nf - 1) * 300, dep = 460, x1 = sd * half, x2 = sd * (half + dep), z0 = z, z1 = z + len, pl = MH_PLASTER[(i + (sd > 0 ? 2 : 0)) % 4], shut = MH_SHUT[(i * 2 + (sd > 0 ? 1 : 0)) % 4], J = 64, xj = x1 - sd * J;
    z = z1 + 40; if (o.gap && z0 > o.gap[0] && z1 < o.gap[1]) continue;
    const mid = p3(cam, x1, h / 2, (z0 + z1) / 2); if (mid.zc < P3.NEAR || mid.zc > 8200) continue;
    const near = mid.zc < 3400, fog = clamp((mid.zc - 1200) / 5200) * .62 + fogD * clamp(mid.zc / 3000) * .85, gable = hash(seed + 2) > .45, sign = hash(seed + 3) > .6, lit = o.lit == null ? .5 : o.lit;
    const ln = (xx, a, b, col, w2, al) => { const A = p3(cam, xx, a[0], a[1]), B = p3(cam, xx, b[0], b[1]); if (A.zc > P3.NEAR && B.zc > P3.NEAR) line(c, [[A.x, A.y], [B.x, B.y]], col, Math.max(1.2, w2 * (A.k + B.k) / 2), al == null ? 1 : al, false); };
    const q = (xx, y0, y1, za, zb, col) => p3poly(c, cam, [[xx, y0, za], [xx, y0, zb], [xx, y1, zb], [xx, y1, za]], col);
    const zd = (z0 + z1) / 2; doors.push({ x: x1, z: zd, sd });
    W3.items.push({ z: mid.zc + 200, fn: () => {
      if (sd > 0) p3poly(c, cam, [[x1, 0, z0], [x1, 0, z1], [x1 - 600, 0, z1 + 460], [x1 - 600, 0, z0 + 460]], 'rgba(10,12,30,.36)');
      p3box(c, cam, Math.min(x1, x2), Math.max(x1, x2), z0, z1, h, [pl[0], pl[1], pl[0]]);
      // ground floor: stone courses
      q(x1, 0, 360, z0, z1, '#7e786a');
      if (near) { for (let y = 40; y < 360; y += 46) ln(x1, [y, z0], [y, z1], 'rgba(20,18,14,.45)', 3); for (let r = 0; r < 8; r++) for (let zz = z0 + (r % 2) * 50; zz < z1; zz += 100 + hash(r + zz) * 20) ln(x1, [r * 46 + 4, zz], [r * 46 + 44, zz], 'rgba(20,18,14,.4)', 2.5); for (let r = 0; r < 8; r++) ln(x1, [r * 46 + 42, z0], [r * 46 + 42, z1], 'rgba(255,240,210,.07)', 2); }
      p3poly(c, cam, [[x1, 0, z0], [x1, 0, z1], [x1, 70, z1], [x1, 70, z0]], 'rgba(10,8,6,.4)');
      // ground windows with iron bars and a sill
      for (const za of [z0 + len * .14, z0 + len * .72]) { q(x1, 130, 280, za, za + 90, '#10141c'); if (near) { for (let k = 0; k < 4; k++) ln(x1, [130, za + 12 + k * 22], [280, za + 12 + k * 22], '#2a2a32', 4); ln(x1, [205, za], [205, za + 90], '#2a2a32', 4); } q(x1, 116, 130, za - 10, za + 100, '#a8a090'); q(x1, 280, 292, za - 10, za + 100, '#a8a090'); if (hash(za) < lit) { q(x1, 130, 280, za, za + 90, 'rgba(255,190,100,.55)'); const g2 = p3(cam, x1, 205, za + 45); if (g2.zc > P3.NEAR * 2) glow(c, g2.x, g2.y, 150 * g2.k, '255,190,100', .5); } }
      // the red door in a carved stone arch
      const dz = zd - 70, dw = 140, arch = mhArc(0, 0, dw, 290, 10);
      p3poly(c, cam, arch.map(([a, b]) => [x1, b, zd - 85 + (a + dw / 2) * (170 / dw) - 85 + 85 - 0]), '#b4ac98');
      p3poly(c, cam, mhArc(0, 0, dw - 24, 268, 10).map(([a, b]) => [x1 - sd * 4, b, zd - 58 + (a + (dw - 24) / 2) * ((116) / (dw - 24))]), (o.doorCol || ['#a81820', '#c4262c'])[0]);
      for (const [pa, pb] of [[-52, -6], [6, 52]]) for (const [ya, yb] of [[28, 120], [140, 230]]) q(x1 - sd * 6, ya, yb, zd + pa * .85, zd + pb * .85, (o.doorCol || ['#a81820', '#c4262c'])[1]);
      if (near) { for (const zz of [zd - 28, zd + 28]) { ln(x1 - sd * 8, [28, zz], [230, zz], 'rgba(60,6,10,.5)', 3); } ln(x1 - sd * 8, [130, zd - 56], [130, zd + 56], 'rgba(60,6,10,.5)', 3); for (const yy of [60, 200]) { ln(x1 - sd * 9, [yy, zd - 54], [yy, zd - 24], '#1c1c24', 8); ln(x1 - sd * 9, [yy, zd + 24], [yy, zd + 54], '#1c1c24', 8); } const kp = p3(cam, x1 - sd * 10, 150, zd + 38); if (kp.zc > P3.NEAR) { fill(c, circle(kp.x, kp.y, 11 * kp.k), '#e8c860'); } const kn = p3(cam, x1 - sd * 10, 190, zd); if (kn.zc > P3.NEAR) { c.beginPath(); c.arc(kn.x, kn.y + 14 * kn.k, 12 * kn.k, 0, TAU); c.strokeStyle = '#e8c860'; c.lineWidth = Math.max(2, 5 * kn.k); c.stroke(); } }
      q(x1 - sd * 60, 0, 22, zd - 90, zd + 90, '#8e887a'); q(x1 - sd * 110, 0, 12, zd - 100, zd + 100, '#77716a');
      const lp = p3(cam, x1 - sd * 20, 270, zd + 130); if (lp.zc > P3.NEAR * 2) { line(c, [[lp.x, lp.y - 22 * lp.k], [lp.x - sd * 30 * lp.k, lp.y - 22 * lp.k]], '#1a1a22', Math.max(2, 5 * lp.k), 1, false); fill(c, box(lp.x - 9 * lp.k - sd * 30 * lp.k, lp.y - 18 * lp.k, 18 * lp.k, 30 * lp.k, 3), '#ffe098'); glow(c, lp.x - sd * 30 * lp.k, lp.y, 220 * lp.k, '255,200,120', .55); }
      // jetty: the upper floors overhang, with corbels and a dark underside
      q(x1 - sd * 4, 340, 360, z0 - 6, z1 + 6, '#2a1a10'); p3poly(c, cam, [[x1, 330, z0], [x1, 330, z1], [xj, 360, z1 + 4], [xj, 360, z0 - 4]], '#2a1c12');
      for (let zz = z0 + 40; zz < z1; zz += 110) p3poly(c, cam, [[x1, 340, zz - 12], [x1, 340, zz + 12], [xj, 360, zz + 12], [xj, 330, zz - 12]], '#3a2616');
      for (let f = 1; f < nf; f++) {
        const y0 = 360 + (f - 1) * 300, y1 = y0 + 300;
        q(xj, y0, y1, z0, z1, pl[0]);
        if (near) for (let y = y0 + 20; y < y1; y += 26) ln(xj, [y, z0 + 4], [y, z1 - 4], 'rgba(90,76,50,.10)', 2);
        const nWin = 3, step = len / nWin;
        for (let k = 0; k < nWin; k++) {
          const za = z0 + step * k + step * .22, zb = za + step * .56, wy0 = y0 + 78, wy1 = wy0 + 150, on = hash(seed + f * 7 + k * 3) < lit;
          q(xj - sd * 3, wy0 - 14, wy1 + 14, za - 14, zb + 14, '#3a2616'); q(xj - sd * 5, wy0, wy1, za, zb, on ? '#ffc860' : '#1c2840');
          if (on) { const g3 = p3(cam, xj, (wy0 + wy1) / 2, (za + zb) / 2); if (g3.zc > P3.NEAR * 2) { glow(c, g3.x, g3.y, 230 * g3.k, '255,176,80', .6); } q(xj - sd * 6, wy0, wy1, za, zb, 'rgba(255,200,110,.5)'); }
          else q(xj - sd * 6, wy0 + 90, wy1, za, zb, 'rgba(120,150,200,.18)');
          if (near) { for (let m = 1; m < 5; m++) { ln(xj - sd * 7, [wy0, za + (zb - za) * m / 5 - 0], [wy1, za + (zb - za) * m / 5 - 0], '#2a1a10', 3); } for (let m = 1; m < 4; m++) ln(xj - sd * 7, [wy0 + (wy1 - wy0) * m / 4, za], [wy0 + (wy1 - wy0) * m / 4, zb], '#2a1a10', 3); ln(xj - sd * 7, [wy0, za], [wy1, zb], 'rgba(255,255,255,.1)', 2); ln(xj - sd * 7, [wy1, za], [wy0, zb], 'rgba(255,255,255,.1)', 2); }
          q(xj - sd * 9, wy0 - 6, wy0 + 4, za - 22, zb + 22, '#c8c0aa'); q(xj - sd * 12, wy0 - 14, wy0 - 6, za - 6, zb + 6, '#a89e88');
          if (k !== 1 || f % 2) { q(xj - sd * 10, wy0 - 4, wy1 + 4, za - 52, za - 12, shut); q(xj - sd * 10, wy0 - 4, wy1 + 4, zb + 12, zb + 52, shut); if (near) for (let m = 1; m < 6; m++) { ln(xj - sd * 12, [wy0 - 4 + m * 26, za - 50], [wy0 - 4 + m * 26, za - 14], 'rgba(0,0,0,.35)', 3); ln(xj - sd * 12, [wy0 - 4 + m * 26, zb + 14], [wy0 - 4 + m * 26, zb + 50], 'rgba(0,0,0,.35)', 3); } }
          if (hash(seed + k + f * 4) > .55) { q(xj - sd * 30, wy0 - 40, wy0 - 6, za - 6, zb + 6, '#4a3020'); if (near) for (let m = 0; m < 7; m++) { const pp = p3(cam, xj - sd * 34, wy0 - 38 + hash(m + k) * 14, za + (zb - za) * m / 6); if (pp.zc > P3.NEAR) fill(c, circle(pp.x, pp.y, (9 + hash(m) * 6) * pp.k), m % 3 ? '#4a7a3a' : '#c84a5a'); } }
        }
        if (near) { ln(xj, [y0, z0], [y1, z0], '#3a2616', 22); ln(xj, [y0, z1], [y1, z1], '#3a2616', 22); for (let k = 1; k < 4; k++) ln(xj, [y0, z0 + len * k / 4], [y1, z0 + len * k / 4], '#3a2616', 12); ln(xj, [y0 + 4, z0], [y0 + 4, z1], '#3a2616', 22); ln(xj, [y1 - 4, z0], [y1 - 4, z1], '#3a2616', 18); for (let k = 0; k < 4; k++) { const za = z0 + len * k / 4, zb = za + len / 4; if ((k + f) % 2) { ln(xj, [y0 + 8, za], [y0 + 70, zb], '#3a2616', 11); ln(xj, [y1 - 8, za], [y1 - 70, zb], '#3a2616', 11); } } }
        p3poly(c, cam, [[xj, y0, z0], [xj, y0, z1], [xj, y0 + 38, z1], [xj, y0 + 38, z0]], 'rgba(16,10,6,.28)');
      }
      // roof, gable, chimney, sign
      const rc = ['#46505e', '#2c323e'], hr = h + 4;
      if (gable) {
        const gh = 330, za = z0 + len * .1, zb = z1 - len * .1, zm = (za + zb) / 2;
        p3poly(c, cam, [[xj, hr, za], [xj, hr, zb], [xj, hr + gh, zm]], pl[0]); if (near) { ln(xj, [hr, za], [hr + gh, zm], '#3a2616', 20); ln(xj, [hr, zb], [hr + gh, zm], '#3a2616', 20); ln(xj, [hr + 40, zm], [hr + gh - 20, zm], '#3a2616', 14); ln(xj, [hr + 120, za + 60], [hr + 120, zb - 60], '#3a2616', 12); }
        q(xj - sd * 5, hr + 110, hr + 220, zm - 40, zm + 40, hash(seed) < lit ? '#ffc860' : '#1c2840'); q(xj - sd * 3, hr + 100, hr + 112, zm - 54, zm + 54, '#3a2616');
        p3poly(c, cam, [[xj - sd * 30, hr - 6, za - 40], [xj - sd * 30, hr + gh - 30, zm], [xj + sd * 320, hr + gh - 30, zm], [xj + sd * 320, hr - 6, za - 40]], rc[0]); p3poly(c, cam, [[xj - sd * 30, hr - 6, zb + 40], [xj - sd * 30, hr + gh - 30, zm], [xj + sd * 320, hr + gh - 30, zm], [xj + sd * 320, hr - 6, zb + 40]], rc[1]);
        p3poly(c, cam, [[xj - sd * 30, hr - 6, z0 - 20], [xj - sd * 30, hr - 6, za - 40], [xj + sd * 320, hr - 6, za - 40], [xj + sd * 320, hr - 6, z0 - 20]], rc[1]);
        if (near) for (let k = 1; k < 7; k++) { const u = k / 7; ln(xj - sd * 30 + sd * 350 * u, [hr - 6 + (gh - 24) * u, za - 40 + (zm - za + 40) * u], [hr - 6 + (gh - 24) * u, zb + 40 - (zb + 40 - zm) * u], 'rgba(0,0,0,.28)', 3); }
      } else {
        p3poly(c, cam, [[xj - sd * 40, hr - 8, z0 - 24], [xj - sd * 40, hr - 8, z1 + 24], [xj + sd * 300, hr + 340, z1 + 24], [xj + sd * 300, hr + 340, z0 - 24]], rc[0]);
        if (near) for (let k = 1; k < 9; k++) { const u = k / 9; ln(xj - sd * 40 + sd * 340 * u, [hr - 8 + 348 * u, z0 - 24], [hr - 8 + 348 * u, z1 + 24], 'rgba(0,0,0,.3)', 3); for (let m = 0; m < 6; m++) ln(xj - sd * 40 + sd * 340 * u, [hr - 8 + 348 * u, z0 + m * len / 5 + (k % 2) * 40], [hr - 8 + 348 * u - 36, z0 + m * len / 5 + (k % 2) * 40], 'rgba(0,0,0,.2)', 2); }
        const dz2 = z0 + len * .3; p3poly(c, cam, [[xj - sd * 90, hr + 60, dz2 - 50], [xj - sd * 90, hr + 60, dz2 + 50], [xj - sd * 90, hr + 190, dz2 + 50], [xj - sd * 90, hr + 190, dz2 - 50]], pl[1]); p3poly(c, cam, [[xj - sd * 90, hr + 190, dz2 - 66], [xj - sd * 90, hr + 190, dz2 + 66], [xj - sd * 90 + sd * 140, hr + 270, dz2 + 66], [xj - sd * 90 + sd * 140, hr + 270, dz2 - 66]], rc[1]); q(xj - sd * 92, hr + 80, hr + 170, dz2 - 30, dz2 + 30, hash(seed + 4) < lit ? '#ffc860' : '#1c2840');
      }
      const A = p3(cam, xj + sd * 160, hr + 300, z0 + len * .78); if (A.zc > P3.NEAR) { cel(c, box(A.x - 22 * A.k, A.y - 190 * A.k, 44 * A.k, 190 * A.k, 2), { base: '#8a4a3a', shade: '#4e281e', light: [-.5, -.8], depth: Math.max(2, 5 * A.k), lw: Math.max(1.5, 4 * A.k) }); fill(c, box(A.x - 30 * A.k, A.y - 206 * A.k, 60 * A.k, 20 * A.k, 2), '#3a3a42'); for (let m = 0; m < 4; m++) fill(c, circle(A.x + Math.sin(t * .8 + m + seed) * 26 * A.k, A.y - (240 + m * 90) * A.k, (26 + m * 14) * A.k), o.sky === 'fog' ? '#e0e4e6' : '#8a90a8', .26 - m * .05); }
      if (sign) { const sz = z0 + len * .5, sy = 330, S0 = p3(cam, xj, sy, sz), S1 = p3(cam, xj - sd * 170, sy, sz), S2 = p3(cam, xj - sd * 170, sy - 120, sz); if (S0.zc > P3.NEAR && S1.zc > P3.NEAR) { line(c, [[S0.x, S0.y], [S1.x, S1.y]], '#1a1a22', Math.max(2, 8 * S0.k), 1, false); line(c, [[S1.x, S1.y], [S2.x, S2.y]], '#1a1a22', Math.max(2, 4 * S1.k), 1, false); cel(c, box(S2.x - 52 * S1.k, S2.y, 104 * S1.k, 76 * S1.k, 6 * S1.k), { base: '#7a4a2a', shade: '#3a2010', light: [-.5, -.8], depth: Math.max(2, 5 * S1.k), lw: Math.max(1.5, 4 * S1.k) }); fill(c, circle(S2.x, S2.y + 38 * S1.k, 18 * S1.k), '#e8c860'); } }
      p3poly(c, cam, [[x1, 0, z0], [x1, 0, z1], [x1, 220, z1], [x1, 220, z0]], 'rgba(12,8,8,.28)');
      p3poly(c, cam, [[xj, h - 220, z0], [xj, h - 220, z1], [xj, h, z1], [xj, h, z0]], o.sky === 'night' ? 'rgba(120,150,220,.07)' : 'rgba(255,190,130,.09)');
      if (fog > .02) p3poly(c, cam, [[x1, 0, z0], [x1, 0, z1], [x1, h + 360, z1], [x1, h + 360, z0]], `rgba(${fogC},${fog})`);
    } });
  }
  for (const sd of [-1, 1]) for (let z = 300; z < 5200; z += 800) {
    const X = sd * (half - 40), pb = p3(cam, X, 0, z), pt = p3(cam, X, 640, z); if (pb.zc < P3.NEAR * 2) continue;
    const on = o.lantern == null ? 1 : clamp(o.lantern * 14 - (z / 5200) * 14);
    W3.items.push({ z: pb.zc, fn: () => { line(c, [[pb.x, pb.y], [pt.x, pt.y]], '#16161e', Math.max(2, 13 * pb.k), 1, false); line(c, [[pt.x, pt.y], [pt.x - sd * 40 * pb.k, pt.y - 6 * pb.k]], '#16161e', Math.max(2, 8 * pb.k), 1, false); cel(c, box(pt.x - 44 * pb.k * sd - 14 * pb.k, pt.y - 6 * pb.k, 26 * pb.k, 38 * pb.k, 4 * pb.k), { base: on > .3 ? '#ffe8a8' : '#3a3a42', shade: on > .3 ? '#d89a48' : '#1a1a22', light: [-.5, -.8], depth: Math.max(2, 4 * pb.k), lw: Math.max(1.5, 3 * pb.k) }); if (on > .02 && pt.zc > P3.NEAR * 2) { glow(c, pt.x - sd * 44 * pb.k, pt.y + 12 * pb.k, 340 * pb.k, '255,206,130', .7 * on); fill(c, oval(pb.x - sd * 150 * pb.k, pb.y + 4, 260 * pb.k, 40 * pb.k), '#ffd890', .22 * on); } } });
  }
  const tp = p3(cam, 0, 0, 5500);
  if (o.church !== false && tp.zc > P3.NEAR) W3.items.push({ z: tp.zc, fn: () => p3stand(c, cam, 0, 5500, g => mhChurch(g, t, o), 1) });
  const fl = [900, 1800, 2700, 3800, 5000, 6500];
  fl.forEach((Z, i) => { const p = p3(cam, 0, 0, Z); if (p.zc < P3.NEAR) return; const a = clamp(fogD * (.18 + i * .06)); if (a < .01) return; W3.items.push({ z: p.zc - 1, fn: () => { const g = c.createLinearGradient(0, Math.max(0, p.y - 1100 * p.k), 0, p.y + 200); g.addColorStop(0, `rgba(${fogC},0)`); g.addColorStop(.55, `rgba(${fogC},${a * .8})`); g.addColorStop(1, `rgba(${fogC},${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let k = 0; k < 6; k++) fill(c, oval(((hash(i * 7 + k) * 1500 + t * (10 + i * 4)) % 1500) - 200, p.y - 40 * p.k - k * 70 * p.k, 380 * p.k + 120, 60 * p.k + 20), `rgb(${fogC})`, a * .35); } }); });
  W3.prop = (X, Z, draw, sc = .52, lift = 0) => { const p = p3(cam, X, lift, Z); if (p.zc > P3.NEAR * 2) W3.items.push({ z: p.zc, fn: () => p3stand(c, cam, X, Z, draw, sc) }); };
  W3.s = (X, Z, mode, oo = {}) => { const p = p3(cam, X, 0, Z); if (p.zc > P3.NEAR * 2) W3.items.push({ z: p.zc, fn: () => mhSprite(c, cam, X, Z, mode, Object.assign({ t, sc: MH_PERSON }, oo)) }); };
  doors.sort((a, b) => a.z - b.z);
  const gl = o.glow == null ? .0 : o.glow, seqN = doors.length;
  doors.forEach((d, i) => { const p = p3(cam, d.x - d.sd * 10, 130, d.z); if (p.zc < P3.NEAR * 2) return; const u = o.doorSeq == null ? 1 : clamp((o.doorSeq * (seqN + 4) - i) / 2), a = gl * u; if (a < .02) return; W3.items.push({ z: 1, fn: () => { glow(c, p.x, p.y, 520 * p.k, '255,40,40', .8 * a); const q2 = [[d.z - 70, 0], [d.z + 70, 0], [d.z + 70, 250], [d.z - 70, 250]].map(([zz, yy]) => p3(cam, d.x - d.sd * 12, yy, zz)); if (q2.every(r => r.zc > P3.NEAR)) { c.beginPath(); q2.forEach((r, k) => k ? c.lineTo(r.x, r.y) : c.moveTo(r.x, r.y)); c.closePath(); c.fillStyle = `rgba(255,56,48,${.7 * a})`; c.fill(); } fill(c, oval(p.x - d.sd * 120 * p.k, p.y + 150 * p.k, 200 * p.k, 34 * p.k), '#ff3a30', .35 * a); } }); });
  return W3;
}
function mhChurch(g, t, o) {
  const ring = o.ring || 0, lit = o.sky === 'fog' ? .3 : .85;
  cel(g, box(-700, -820, 1400, 820, 4), { base: '#7a7468', shade: '#3a3830', light: [-.5, -.8], depth: 12, lw: 7 });
  for (let y = -780; y < 0; y += 50) line(g, [[-700, y], [700, y]], 'rgba(10,8,6,.3)', 3, 1, false);
  g.beginPath(); g.moveTo(-760, -820); g.lineTo(0, -1180); g.lineTo(760, -820); g.closePath(); g.fillStyle = '#34383f'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#0e1016'; g.stroke();
  cel(g, box(-200, -1800, 400, 1800, 3), { base: '#8a8478', shade: '#403e36', light: [-.5, -.8], depth: 12, lw: 7 }); for (let y = -1760; y < 0; y += 50) line(g, [[-200, y], [200, y]], 'rgba(10,8,6,.3)', 3, 1, false);
  g.beginPath(); g.moveTo(-230, -1800); g.lineTo(0, -2560); g.lineTo(230, -1800); g.closePath(); g.fillStyle = '#2c3038'; g.fill(); g.strokeStyle = '#0e1016'; g.lineWidth = 7; g.stroke(); line(g, [[0, -2560], [0, -2660]], '#1a1a22', 8, 1, false); line(g, [[-30, -2630], [30, -2630]], '#1a1a22', 8, 1, false);
  cel(g, smooth(mhArc(0, -1700, 150, 300, 10).map(([a, b]) => [a, b])), { base: '#14161e', shade: '#06080c', light: [-.5, -.8], depth: 5, lw: 5 }); const sw = Math.sin(t * 5) * ring * .5; g.save(); g.translate(0, -1650); g.rotate(sw); cel(g, smooth([[-36, 0], [-48, 70], [-60, 100], [60, 100], [48, 70], [36, 0]]), { base: '#d8a848', shade: '#8a6420', light: [-.5, -.8], depth: 5, lw: 4 }); g.restore();
  cel(g, circle(0, -1290, 80), { base: '#e8e0c8', shade: '#9a9278', light: [-.5, -.8], depth: 6, lw: 6 }); for (let k = 0; k < 12; k++) { const a = k * .5236; line(g, [[Math.cos(a) * 62, -1290 + Math.sin(a) * 62], [Math.cos(a) * 73, -1290 + Math.sin(a) * 73]], '#1a1a22', 3, 1, false); } line(g, [[0, -1290], [28, -1316]], '#1a1a22', 6, 1, false); line(g, [[0, -1290], [0, -1226]], '#1a1a22', 4, 1, false);
  for (const x of [-520, -300, 300, 520]) { cel(g, smooth(mhArc(x, -620, 110, 330, 10)), { base: lit > .5 ? '#ffc860' : '#2a3a5a', shade: lit > .5 ? '#b8802c' : '#10182a', light: [-.5, -.8], depth: 4, lw: 5 }); glow(g, x, -440, 190, '255,190,90', .5 * lit); line(g, [[x, -620], [x, -290]], '#1a1a22', 4, 1, false); line(g, [[x - 55, -440], [x + 55, -440]], '#1a1a22', 4, 1, false); }
  cel(g, smooth(mhArc(0, -300, 200, 300, 10)), { base: '#3a2616', shade: '#180e06', light: [-.5, -.8], depth: 5, lw: 6 }); line(g, [[0, -300], [0, 0]], '#14100c', 5, 1, false);
}
