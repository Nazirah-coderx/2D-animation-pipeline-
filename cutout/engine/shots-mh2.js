// Marrow Hill: the scenes. Same rules as always: the subject sits at centre, the camera glides to each reveal on its word.
'use strict';
function mhStone(c, x0, y0, w, h, seed = 0, tint = 0) {
  fill(c, box(x0, y0, w, h), '#6e685c');
  for (let r = 0, y = y0; y < y0 + h; r++) { const rh = 46 + hash(r + seed) * 18; for (let x = x0 - (r % 2) * 60; x < x0 + w; ) { const bw = 90 + hash(r * 9 + x + seed) * 80, sh = hash(r * 7 + x * 3 + seed); const bx = Math.max(x0, x), bww = Math.min(x + bw, x0 + w) - bx; if (bww > 4) { cel(c, box(bx + 2, y + 2, bww - 4, Math.min(rh, y0 + h - y) - 4, 5), { base: sh > .5 ? '#8a8476' : '#7a7466', shade: '#4a463c', light: [-.5, -.8], depth: 4, lw: 2.5 }); if (sh > .8) fill(c, circle(bx + bww * .3, y + rh * .4, 5), '#4a6a3a', .6); } x += bw; } y += rh; }
  fill(c, box(x0, y0, w, h), '#0a0c1a', .12 + tint);
}
function mhDoor2D(c, x, y, w, h, o = {}) {
  const lit = o.glow || 0, p = o.paint == null ? 1 : o.paint;
  cel(c, smooth(mhArc(x, y - h - 70, w + 120, h + 70, 12).map(([a, b]) => [a, b])), { base: '#a49c88', shade: '#5e5848', light: [-.5, -.8], depth: 12, lw: 8 });
  for (let k = 0; k < 9; k++) { const a = Math.PI * (k + .5) / 9; line(c, [[x - Math.cos(a) * (w / 2 + 60) * .78, y - h * .55 - Math.sin(a) * (h * .5)], [x - Math.cos(a) * (w / 2 + 60), y - h * .55 - Math.sin(a) * (h * .62)]], '#3a362c', 4, .8, false); }
  const dr = mhArc(x, y - h, w, h, 12);
  cel(c, smooth(dr), { base: '#b01c24', shade: '#5a0a10', light: [-.5, -.8], depth: 10, lw: 7 });
  if (p < 1) { c.save(); c.beginPath(); c.rect(x - w, y - h - 40, (w * 2) * p, h + 80); c.clip(); c.restore(); }
  for (const [pa, pb] of [[-.42, -.04], [.04, .42]]) for (const [ya, yb] of [[.06, .44], [.5, .88]]) cel(c, box(x + pa * w, y - h * yb, (pb - pa) * w, (yb - ya) * h, 6), { base: '#c4262c', shade: '#6a1016', light: [-.5, -.8], depth: 5, lw: 4 });
  for (const yy of [.2, .55, .85]) { line(c, [[x - w / 2, y - h * yy], [x + w / 2, y - h * yy]], '#1c1c24', 12, 1, false); for (let k = 0; k < 6; k++) fill(c, circle(x - w / 2 + 14 + k * (w - 28) / 5, y - h * yy, 4), '#6a6a74'); }
  line(c, [[x, y - h * .9], [x, y]], '#4a0a10', 4, .8, false);
  cel(c, circle(x + w * .3, y - h * .46, 14), { base: '#e8c860', shade: '#8a6a1c', light: [-.5, -.8], depth: 3, lw: 3 }); fill(c, box(x + w * .27, y - h * .4, 7, 22), '#1a1a22');
  c.beginPath(); c.arc(x, y - h * .64, 22, 0, TAU); c.strokeStyle = '#e8c860'; c.lineWidth = 8; c.stroke(); cel(c, circle(x, y - h * .74, 12), { base: '#e8c860', shade: '#8a6a1c', light: [-.5, -.8], depth: 3, lw: 3 });
  cel(c, box(x - w * .8, y - 22, w * 1.6, 22, 3), { base: '#8e887a', shade: '#4a463c', light: [-.5, -.8], depth: 4, lw: 4 }); cel(c, box(x - w, y, w * 2, 18, 3), { base: '#77716a', shade: '#3a362c', light: [-.5, -.8], depth: 4, lw: 4 });
  if (lit) glow(c, x, y - h * .5, h * 1.1, '255,40,40', .5 * lit);
}
function mhLantern2D(c, x, y, s, t, on = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, 0], [90, 0]], '#16161e', 12, 1, false); line(c, [[20, 0], [70, 60]], '#16161e', 8, 1, false); cel(c, smooth([[84, 0], [90, 20], [150, 20], [156, 0]]), { base: '#2a2a32', shade: '#101016', light: [-.5, -.8], depth: 4, lw: 4 });
  cel(c, box(94, 20, 58, 86, 6), { base: on ? '#ffe098' : '#4a4a52', shade: on ? '#d89a48' : '#202028', light: [-.5, -.8], depth: 6, lw: 5 }); line(c, [[123, 20], [123, 106]], '#16161e', 5, 1, false); line(c, [[94, 63], [152, 63]], '#16161e', 5, 1, false); cel(c, box(90, 106, 66, 12, 3), { base: '#2a2a32', shade: '#101016', light: [-.5, -.8], depth: 3, lw: 3 });
  if (on) { glow(c, 123, 63, 280 + Math.sin(t * 7) * 14, '255,206,130', .7); fill(c, oval(123, 70, 10, 22 + Math.sin(t * 9) * 3), '#fff6c8'); } c.restore();
}
function mhCobbles(c, x0, x1, y0, y1, seed = 0) { fill(c, box(x0, y0, x1 - x0, y1 - y0), '#4a4640'); for (let r = 0, y = y0; y < y1; r++) { const rh = 26 + (y - y0) * .06; for (let x = x0 - (r % 2) * 40; x < x1; x += 70 + hash(r + x + seed) * 40 + (y - y0) * .1) cel(c, oval(x + 30, y + rh * .5, 34 + (y - y0) * .04, rh * .5), { base: hash(x + r) > .5 ? '#6a665c' : '#5a564c', shade: '#2e2a24', light: [-.5, -.8], depth: 3, lw: 2 }); y += rh; } }
function mhSkyTown(c, t, y0, o = {}) {
  c.fillStyle = vgrad(c, y0 - 1400, y0, [[0, '#1c1a40'], [.5, '#8a4260'], [1, '#f0a070']]); c.fillRect(-500, y0 - 1400, 2100, 1400);
  for (let i = 0; i < 60; i++) fill(c, circle(hash(i) * 1600 - 300, y0 - 1400 + hash(i + 4) * 700, .8 + hash(i + 2) * 1.5), '#ffffff', .6 * (1 - hash(i + 4)));
  glow(c, 540, y0 - 120, 700, '255,160,100', .5); fill(c, circle(540, y0 - 40, 90), '#ffd8a0', .9);
  for (let i = 0; i < 9; i++) { const x = -300 + i * 220 + hash(i) * 40, h = 220 + hash(i + 3) * 260, w = 190 + hash(i + 7) * 40; cel(c, box(x, y0 - h, w, h, 3), { base: '#2a2038', shade: '#14101e', light: [-.5, -.8], depth: 5, lw: 4 }); c.beginPath(); c.moveTo(x - 10, y0 - h); c.lineTo(x + w / 2, y0 - h - 120); c.lineTo(x + w + 10, y0 - h); c.closePath(); c.fillStyle = '#1a1626'; c.fill(); c.strokeStyle = '#0a0812'; c.lineWidth = 5; c.stroke(); for (let k = 0; k < 3; k++) if (hash(i * 4 + k) > .35) fill(c, box(x + 30 + k * 55, y0 - h + 40 + hash(k) * 60, 26, 40), '#ffc060', .9); }
}
function mhHouse2D(c, cx, w, base, floors, seed, lit) {
  const pl = MH_PLASTER[seed % 4], shut = MH_SHUT[seed % 4], x0 = cx - w / 2;
  mhStone(c, x0, base - 300, w, 300, seed, .02);
  let top = base - 300;
  for (let f = 0; f < floors; f++) {
    const y1 = top, y0 = top - 280, J = 26; cel(c, box(x0 - J, y0, w + J * 2, 280, 3), { base: pl[0], shade: pl[1], light: [-.5, -.8], depth: 9, lw: 7 });
    fill(c, box(x0 - J, y1 - 22, w + J * 2, 22), '#2a1a10'); fill(c, box(x0, y1, w, 14), '#0a0806', .5);
    for (let k = 0; k < 6; k++) line(c, [[x0 + k * w / 5, y1], [x0 + k * w / 5 + 14, y1 + 20]], '#3a2616', 14, 1, false);
    for (const x of [x0 - J + 6, x0 + w + J - 6]) line(c, [[x, y0], [x, y1]], '#3a2616', 20, 1, false); line(c, [[x0 - J, y0 + 8], [x0 + w + J, y0 + 8]], '#3a2616', 20, 1, false); line(c, [[cx, y0], [cx, y1]], '#3a2616', 14, 1, false);
    line(c, [[x0 - J + 6, y1 - 30], [cx, y0 + 30]], '#3a2616', 13, 1, false); line(c, [[x0 + w + J - 6, y1 - 30], [cx, y0 + 30]], '#3a2616', 13, 1, false);
    for (const wx of [cx - w * .25, cx + w * .25]) { const on = hash(seed + f + wx) < lit; cel(c, box(wx - 42, y0 + 70, 84, 130, 4), { base: on ? '#ffc860' : '#1c2840', shade: on ? '#b8802c' : '#0a1020', light: [-.5, -.8], depth: 5, lw: 5 }); for (let k = 1; k < 4; k++) { line(c, [[wx - 42 + k * 21, y0 + 70], [wx - 42 + k * 21, y0 + 200]], '#2a1a10', 3, 1, false); line(c, [[wx - 42, y0 + 70 + k * 32], [wx + 42, y0 + 70 + k * 32]], '#2a1a10', 3, 1, false); } if (on) glow(c, wx, y0 + 135, 200, '255,176,80', .5); cel(c, box(wx - 100, y0 + 66, 50, 138, 3), { base: shut, shade: '#101a14', light: [-.5, -.8], depth: 4, lw: 4 }); cel(c, box(wx + 50, y0 + 66, 50, 138, 3), { base: shut, shade: '#101a14', light: [-.5, -.8], depth: 4, lw: 4 }); for (let k = 1; k < 6; k++) { line(c, [[wx - 100, y0 + 66 + k * 23], [wx - 50, y0 + 66 + k * 23]], 'rgba(0,0,0,.35)', 2.5, 1, false); line(c, [[wx + 50, y0 + 66 + k * 23], [wx + 100, y0 + 66 + k * 23]], 'rgba(0,0,0,.35)', 2.5, 1, false); } cel(c, box(wx - 54, y0 + 200, 108, 12, 2), { base: '#c8c0aa', shade: '#8a8268', light: [-.5, -.8], depth: 3, lw: 3 }); if (hash(seed + wx + f) > .5) { cel(c, box(wx - 56, y0 + 212, 112, 24, 3), { base: '#5a3a22', shade: '#2a1a0e', light: [-.5, -.8], depth: 3, lw: 3 }); for (let k = 0; k < 6; k++) fill(c, circle(wx - 46 + k * 18, y0 + 210, 9), k % 2 ? '#4a7a3a' : '#c84a5a'); } }
    top = y0;
  }
  c.beginPath(); c.moveTo(x0 - 50, top); c.lineTo(cx, top - 260); c.lineTo(x0 + w + 50, top); c.closePath(); c.fillStyle = '#46505e'; c.fill(); c.lineWidth = 8; c.strokeStyle = '#0e1016'; c.stroke();
  for (let k = 1; k < 7; k++) { const u = k / 7; line(c, [[x0 - 50 + (cx - x0 + 50) * u, top - 260 * u], [x0 + w + 50 - (cx - x0 - w - 50) * -u * -1 - (x0 + w + 50 - cx) * u + (x0 + w + 50 - cx) * u, top - 260 * u]], 'rgba(0,0,0,.25)', 3, 1, false); }
  cel(c, box(cx + w * .28, top - 200, 44, 140, 2), { base: '#8a4a3a', shade: '#4e281e', light: [-.5, -.8], depth: 5, lw: 4 }); fill(c, box(cx + w * .28 - 6, top - 212, 56, 16), '#3a3a42');
  cel(c, box(cx - 30, top - 140, 60, 70, 4), { base: '#1c2840', shade: '#0a1020', light: [-.5, -.8], depth: 4, lw: 4 });
}
function mhHouseK(c, cx, w, base, floors, seed, lit, k) { c.save(); c.translate(cx, base); c.scale(k, k); c.translate(-cx, -base); mhHouse2D(c, cx, w, base, floors, seed, lit); c.restore(); }
// 2D SCALE BOOK: person height Hp = 830*s. Door = 1.2*Hp tall, .45*door wide. Ground floor = 1.5*door? (house k=2.5: 300*2.5=750).
function mhFogVeil(c, t, a, col = '206,212,218') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(${col},${a * .6})`); g.addColorStop(1, `rgba(${col},${a})`); c.fillStyle = g; c.fillRect(-100, -100, W + 200, H + 200); for (let k = 0; k < 8; k++) fill(c, oval(((hash(k) * 1500 + t * (14 + k * 3)) % 1500) - 200, 300 + k * 200, 420, 70), `rgb(${col})`, a * .3); }

// ---- hook -------------------------------------------------------------------------------------------------------------------------------
function mhTown(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [3700, 4, 0, 760, 3800, 0], [[d - .05, [2700, 3, 0, 780, 3800, 0], d * .95]]));
  const W3 = mhBegin(c, t, cam, { sky: 'dusk', glow: .55, lit: .5, fog: .12 });
  W3.s(-200, 1400, 'front', { outfit: 'mhMan', wph: -t * .8 }); W3.s(240, 1900, 'front', { outfit: 'mdW1', face: -1, wph: -t * .75 + .4 }); W3.s(-60, 2600, 'front', { outfit: 'mhMan2', wph: -t * .7 + .8 });
  mdEnd(W3);
  chip(c, easeOut(seg(t, .05, .4)) * (1 - seg(t, d - .6, d - .1)), 'MARROW HILL', '#ff6a5a', 330, 92);
}
function mhDoorCU(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1020, 1.0, 0], [[d - .05, [540, 1020, 1.1, 0], d * .2], ['painted', [1380, 1020, 1.05, 0], .8]]);
  mmWall(c, -500, 2300, -300, 2300, '#14121e', '#0a0810');
  layer(c, cam, 1, () => {
    mhStone(c, -500, -200, 2800, 1750, 3, .05); fill(c, box(-500, 1500, 2800, 700), '#3a3630'); mhCobbles(c, -500, 2300, 1560, 2300, 2);
    mhDoor2D(c, 540, 1560, 280, 620, { glow: .6 }); mhDoor2D(c, 1380, 1560, 280, 620, { glow: .6 });
    mhLantern2D(c, 700, 640, 1.0, t); mhLantern2D(c, 1540, 640, 1.0, t);
    cel(c, box(-200, 960, 300, 120, 4), { base: '#5a3a22', shade: '#2a1a0e', light: [-.5, -.8], depth: 6, lw: 5 }); for (let k = 0; k < 5; k++) fill(c, circle(-160 + k * 55, 940, 26), k % 2 ? '#c84a5a' : '#e8a840');
    fill(c, oval(540, 1580, 260, 22), '#ff3a30', .22); fill(c, oval(1380, 1580, 260, 22), '#ff3a30', .22);
  });
  shade(c, .3);
}
function mhAsk(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1290, 1.3, 0], [['dark', [540, 420, 1.0, 0], .9]]);
  mhSkyTown(c, t, 760);
  layer(c, cam, 1, () => {
    fill(c, box(-500, 760, 2100, 1300), '#3a3430'); mhCobbles(c, -500, 1600, 1500, 2100, 1);
    for (const [x, sd2] of [[200, 0], [900, 1], [1600, 2]]) { mhHouseK(c, x, 280, 1500, 2, sd2 + 1, .5, 2.5); mhDoor2D(c, x, 1500, 270, 600, { glow: .5 }); }
    sbFig(c, 470, 1590, .62, 'argue', 'mhTrav', { t, ph: 1, face: 1 }); sbFig(c, 640, 1590, .62, 'argue', 'mhMan', { t, ph: 2, face: -1 });
    const pt = ease(seg(t, T.at('told') - .1, T.at('told') + .4)); if (pt > 0) { c.save(); c.globalAlpha = pt; c.fillStyle = '#ff6a5a'; c.font = '900 120px Anton'; c.textAlign = 'center'; c.fillText('LEAVE.', 540, 280); c.restore(); }
  });
  shade(c, .25);
}
// ---- setup -------------------------------------------------------------------------------------------------------------------------------
function mhArrive(c, t, d, T) {
  const zS = lerp(3300, 1500, ease(t / d)), cam = p3cam(t, mmKeys(T, d, [850, 3, 0, 150, 3300, 0], [[d - .05, [800, 3, 0, 150, 1500, 0], d * .95]]));
  const W3 = mhBegin(c, t, cam, { sky: 'dusk', glow: .5, lit: .6, fog: .1 });
  W3.s(0, zS, 'front', { outfit: 'mhTrav', wph: -t * 1.1 }); W3.prop(46, zS, g => { cel(g, box(-10, -330, 90, 120, 10), { base: '#6a4a2a', shade: '#32200e', light: [-.5, -.8], depth: 5, lw: 5 }); line(g, [[-6, -330], [30, -430], [64, -330]], '#2a1a0e', 7, 1, false); }, .29);
  mdEnd(W3);
}
function mhInn(c, t, d, T) {
  const cam = mmCam(t, T, d, [760, 1300, 1.25, 0], [['nothing', [680, 1290, 1.7, 0], .9]]);
  mmWall(c, -400, 1600, -300, 1800, '#3a2416', '#1a0e06');
  layer(c, cam, 1, () => {
    for (let x = -400; x < 1600; x += 160) cel(c, box(x, -200, 40, 1700, 2), { base: '#4a2e1a', shade: '#22120a', light: [-.5, -.8], depth: 4, lw: 4 });
    for (let y = 0; y < 1500; y += 100) line(c, [[-400, y], [1600, y]], 'rgba(0,0,0,.25)', 3, 1, false);
    cel(c, box(-300, 0, 2000, 70, 4), { base: '#3a2210', shade: '#1a0e06', light: [-.5, -.8], depth: 8, lw: 6 }); for (const x of [100, 700, 1300]) cel(c, box(x, 0, 60, 1500, 2), { base: '#3a2210', shade: '#1a0e06', light: [-.5, -.8], depth: 6, lw: 5 });
    cel(c, box(900, 280, 300, 330, 6), { base: '#1c2840', shade: '#0a1020', light: [-.5, -.8], depth: 8, lw: 7 }); for (let k = 1; k < 4; k++) { line(c, [[900 + k * 75, 280], [900 + k * 75, 610]], '#14100c', 5, 1, false); line(c, [[900, 280 + k * 82], [1200, 280 + k * 82]], '#14100c', 5, 1, false); }
    mhDoor2D(c, 1130, 1500, 290, 660, { glow: .4 });
    cel(c, box(-200, 420, 520, 30, 4), { base: '#6a4426', shade: '#32200e', light: [-.5, -.8], depth: 4, lw: 4 }); for (let k = 0; k < 6; k++) { cel(c, box(-170 + k * 80, 340, 44, 80, 6), { base: '#c8c8d0', shade: '#6a6a74', light: [-.5, -.8], depth: 4, lw: 3 }); }
    cel(c, box(-200, 760, 520, 30, 4), { base: '#6a4426', shade: '#32200e', light: [-.5, -.8], depth: 4, lw: 4 }); for (let k = 0; k < 5; k++) cel(c, box(-170 + k * 90, 680, 50, 80, 8), { base: '#5a3a22', shade: '#2a1a0e', light: [-.5, -.8], depth: 4, lw: 4 });
    c.save(); c.translate(160, 40); for (let k = 0; k < 3; k++) { line(c, [[k * 520, 0], [k * 520, 200]], '#1a1a22', 4, 1, false); cel(c, smooth([[k * 520 - 40, 200], [k * 520 - 30, 260], [k * 520 + 30, 260], [k * 520 + 40, 200]]), { base: '#e8c860', shade: '#8a6a1c', light: [-.5, -.8], depth: 4, lw: 4 }); glow(c, k * 520, 240, 260, '255,190,100', .5); } c.restore();
    cel(c, box(-60, 1180, 800, 360, 8), { base: '#5a3a22', shade: '#2a1a0e', light: [-.5, -.8], depth: 12, lw: 8 }); cel(c, box(-80, 1150, 1040, 44, 6), { base: '#7a5230', shade: '#3a2410', light: [-.5, -.8], depth: 7, lw: 6 });
    cel(c, circle(-260, 1400, 120), { base: '#3a2616', shade: '#180e06', light: [-.5, -.8], depth: 8, lw: 6 }); glow(c, -260, 1420, 380, '255,140,60', .55); for (let k = 0; k < 5; k++) fill(c, oval(-260 + Math.sin(t * 8 + k) * 20, 1440 - k * 24, 14, 30), k % 2 ? '#ff9a30' : '#ffd060');
    sbFig(c, 600, 1590, .72, 'arms', 'mdW1', { t, ph: 2, face: -1 }); sbFig(c, 820, 1590, .7, 'argue', 'mhTrav', { t, ph: 1, face: -1 });
    cel(c, box(-300, 1520, 2000, 80, 4), { base: '#2a1a0e', shade: '#100804', light: [-.5, -.8], depth: 4, lw: 4 });
  });
  shade(c, .3);
}
function mhBolt(c, t, d, T) {
  const bo = T.at('bolts'), k = ease(seg(t, bo - .05, bo + .5)), cam = mmCam(t, T, d, [540, 1000, 1.0, 0], [[d - .05, [640, 1020, 1.5, 0], d * .8]]);
  mmWall(c, -400, 1500, -300, 2300, '#2a1a10', '#100804');
  layer(c, cam, 1, () => {
    for (let x = -400; x < 1500; x += 150) { cel(c, box(x, -300, 144, 2400, 3), { base: '#6a4426', shade: '#2e1c0e', light: [-.5, -.8], depth: 8, lw: 6 }); for (let y = 0; y < 2000; y += 90) line(c, [[x + 20 + hash(y + x) * 100, y], [x + 40 + hash(y) * 90, y + 50]], 'rgba(0,0,0,.22)', 3, 1, false); fill(c, circle(x + 20, 300, 7), '#2a2a32'); fill(c, circle(x + 124, 1500, 7), '#2a2a32'); }
    for (const y of [380, 1450]) { line(c, [[-400, y], [1500, y]], '#1c1c24', 40, 1, false); for (let x = -300; x < 1500; x += 150) fill(c, circle(x, y, 10), '#7a7a84'); }
    cel(c, box(780, 820, 140, 220, 8), { base: '#2a2a32', shade: '#101016', light: [-.5, -.8], depth: 7, lw: 6 }); cel(c, box(-200, 880, 1100, 60, 8), { base: '#3a3a44', shade: '#16161c', light: [-.5, -.8], depth: 8, lw: 7 });
    const bx = lerp(-200, 560, k); cel(c, box(bx, 870, 360, 80, 8), { base: '#5a5a66', shade: '#22222a', light: [-.5, -.8], depth: 9, lw: 7 }); cel(c, circle(bx + 40, 910, 34), { base: '#8a8a96', shade: '#3a3a44', light: [-.5, -.8], depth: 5, lw: 5 });
    fill(c, box(bx, 880, 360, 14), 'rgba(255,255,255,.12)'); cel(c, box(880, 780, 120, 260, 6), { base: '#3a3a44', shade: '#16161c', light: [-.5, -.8], depth: 6, lw: 6 });
    c.save(); c.translate(bx + 40 + 20 * (1 - k), 900); line(c, [[-60, 200], [0, 30]], '#6a3a22', 60, 1, false); cel(c, smooth([[-40, 60], [60, 10], [100, 50], [70, 120], [-10, 110]]), { base: '#e0b090', shade: '#a8745a', light: [-.5, -.8], depth: 6, lw: 5 }); for (let f = 0; f < 4; f++) line(c, [[40 + f * 14, 14 + f * 4], [74 + f * 12, 60 + f * 14]], '#a8745a', 8, 1, false); c.restore();
    glow(c, 540, 700, 700, '255,170,90', .22 + .06 * Math.sin(t * 5));
  });
  shade(c, .4);
}
function mhLantern(c, t, d, T) {
  const lt = ease(seg(t, .15, d - .3)), cam = p3cam(t, mmKeys(T, d, [1800, 3, 0, 560, 1500, 0], [[d - .05, [2200, 3, 0, 640, 2800, 0], d * .95]]));
  const W3 = mhBegin(c, t, cam, { sky: 'dusk', glow: .5, lit: .5, fog: .16, lantern: lt });
  mdEnd(W3);
}
// ---- escalation --------------------------------------------------------------------------------------------------------------------------------
function mhBells(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 560, 1.05, 0], [['ring', [540, 520, 1.35, 0], .7]]), sw = Math.sin(t * 6);
  c.fillStyle = vgrad(c, -400, 1920, [[0, '#0a0c1e'], [.6, '#2a3658'], [1, '#6a4a5a']]); c.fillRect(-500, -500, 2100, 2500);
  for (let i = 0; i < 60; i++) fill(c, circle(hash(i) * 1500 - 200, -400 + hash(i + 5) * 900, .8 + hash(i + 2) * 1.5), '#ffffff', .7);
  layer(c, cam, 1, () => {
    glow(c, 780, 80, 500, '200,210,255', .35); fill(c, circle(780, 80, 60), '#f0f0e0', .9);
    c.save(); c.translate(540, 1750); c.scale(.62, .62); mhChurch(c, t, { sky: 'night', ring: 1 }); c.restore();
    for (let k = 0; k < 6; k++) { const u = (t * .9 + k * .17) % 1; c.strokeStyle = `rgba(255,220,150,${.6 * (1 - u)})`; c.lineWidth = 6; c.beginPath(); c.arc(540, 730 + 0, 60 + u * 380, -2.6, -.5); c.stroke(); c.beginPath(); c.arc(540, 730, 60 + u * 380, 3.6, 5.6); c.stroke(); }
    for (let i = 0; i < 9; i++) { const u = (t * .35 + i * .11) % 1, x = 540 + Math.sin(u * 7 + i) * 300 + (i - 4) * 50, y = 700 - u * 700; c.save(); c.translate(x, y); fill(c, poly([[0, 0], [-22, -10 - Math.sin(t * 14 + i) * 12], [-6, 4]]), '#0a0a12'); fill(c, poly([[0, 0], [22, -10 - Math.sin(t * 14 + i) * 12], [6, 4]]), '#0a0a12'); c.restore(); }
    fill(c, box(-500, 1700, 2100, 600), '#0a0c14');
  });
  shade(c, .3);
}
function mhFogRoll(c, t, d, T) {
  const fg = ease(seg(t, 0, d - .4)), cam = p3cam(t, mmKeys(T, d, [2600, 4, 0, 700, 2600, 0], [['marsh', [3600, 3, 0, 500, 5600, 0], 1.0], ['thick', [1100, 4, 0, 200, 2200, 0], .8]]));
  const W3 = mhBegin(c, t, cam, { sky: 'night', glow: .35, lit: .7, fog: .1 + fg * .75, lantern: 1 });
  W3.s(0, 2000, 'watch', { outfit: 'mhTrav', face: -1 });
  mdEnd(W3);
  c.save(); c.globalAlpha = fg * .5; const g = c.createLinearGradient(0, 700, 0, 1500); g.addColorStop(0, 'rgba(190,200,215,0)'); g.addColorStop(1, 'rgba(190,200,215,.9)'); c.fillStyle = g; c.fillRect(0, 700, W, 800); c.restore();
}
function mhHand(c, t, d, T) {
  const hd = T.at('hand'), u = ease(seg(t, 0, hd)), cam = mmCam(t, T, d, [540, 960, 1.0, 0], [[d - .05, [540, 960, 1.25, 0], d * .9]]);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#8c98a4'], [1, '#c4ccd2']]); c.fillRect(0, 0, W, H);
  layer(c, cam, 1, () => {
    c.save(); c.translate(540, 1000); c.rotate(-.05);
    cel(c, smooth([[-130, 900], [-80, 380], [100, 380], [150, 900]]), { base: '#4a3a2c', shade: '#241a12', light: [-.5, -.8], depth: 12, lw: 8 }); cel(c, box(-86, 330, 190, 80, 12), { base: '#6a1c24', shade: '#34080e', light: [-.5, -.8], depth: 6, lw: 5 });
    cel(c, smooth([[-80, 340], [-110, 120], [-60, -40], [60, -50], [120, 90], [100, 340]]), { base: '#e0b090', shade: '#a8745a', light: [-.5, -.8], depth: 10, lw: 7 });
    for (const [x, a, L] of [[-60, -.2, 250], [-16, -.05, 300], [30, .06, 290], [76, .2, 240]]) { c.save(); c.translate(x, -20); c.rotate(a); cel(c, box(-22, -L, 44, L, 22), { base: '#e0b090', shade: '#a8745a', light: [-.5, -.8], depth: 6, lw: 6 }); line(c, [[-6, -L + 40], [6, -L + 40]], '#a8745a', 3, .7, false); c.restore(); }
    c.save(); c.translate(-90, 150); c.rotate(-.9); cel(c, box(-24, -200, 48, 210, 24), { base: '#e0b090', shade: '#a8745a', light: [-.5, -.8], depth: 6, lw: 6 }); c.restore();
    for (let k = 0; k < 3; k++) fill(c, oval(0, 60 + k * 10, 80 - k * 8, 10), '#a8745a', .2);
    c.restore();
  });
  mhFogVeil(c, t, .1 + u * .7);
  shade(c, .2);
}
// ---- tense ---------------------------------------------------------------------------------------------------------------------------------------
function mhStep(c, t, d, T) {
  const vn = T.at('vanished'), fg = .2 + .75 * ease(seg(t, T.at('steps') - .1, vn + .2)), zS = lerp(1900, 1200, ease(seg(t, 0, d))), cam = p3cam(t, mmKeys(T, d, [750, 3, 0, 150, 1900, 0], [[d - .05, [700, 3, 0, 150, 1200, 0], d * .95]]));
  const W3 = mhBegin(c, t, cam, { sky: 'fog', glow: .0, lit: .6, fog: fg, lantern: 1 });
  W3.s(0, zS, 'front', { outfit: 'mhTrav', wph: -t * 1.0 });
  mdEnd(W3);
}
function mhGlow(c, t, d, T) {
  const sq = ease(seg(t, T.at('red') - .1, d - .3)), cam = p3cam(t, mmKeys(T, d, [750, 3, 0, 150, 2300, 0], [[d - .05, [750, 3, 0, 150, 1700, 0], d * .95]]));
  const W3 = mhBegin(c, t, cam, { sky: 'fog', glow: 1, doorSeq: sq, lit: .3, fog: .95, lantern: 0 });
  W3.s(0, 2300 - sq * 600, 'front', { outfit: 'mhTrav', wph: -t * 1.0 });
  mdEnd(W3);
}
// ---- reveal -----------------------------------------------------------------------------------------------------------------------------------------
function mhChild(c, t, d, T) {
  const nv = T.at('never'), u = ease(seg(t, 0, nv)), gone = ease(seg(t, nv - .1, nv + .7)), cam = mmCam(t, T, d, [440 + u * 160, 980, 1.0, 0], [[d - .05, [640, 1000, 1.15, 0], d * .8]]);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#2a3848'], [.5, '#6a7c88'], [1, '#2e3a40']]); c.fillRect(0, 0, W, H);
  layer(c, cam, .7, () => { for (let i = 0; i < 18; i++) { const x = -300 + i * 120 + hash(i) * 30; for (let k = 0; k < 6; k++) line(c, [[x + k * 9, 1500], [x + k * 9 + (hash(i + k) - .5) * 60, 1060 - hash(i * 3 + k) * 160]], '#1c2a2e', 5, .7, false); } });
  layer(c, cam, 1, () => {
    fill(c, box(-400, 1380, 1900, 800), '#34402e'); for (let i = 0; i < 70; i++) { const x = -300 + hash(i) * 1700, y = 1400 + hash(i + 4) * 600; fill(c, oval(x, y, 40 + hash(i + 2) * 70, 8 + hash(i + 3) * 14), hash(i) > .5 ? '#3e4c3a' : '#2a362a', .8); }
    fill(c, oval(540, 1640, 520, 60), '#1a2830', .6); fill(c, oval(500, 1630, 300, 20), '#8aa0a8', .3);
    for (let k = 0; k < 6; k++) fill(c, oval(300 + (k * 140 + 40 * u * 8) % 900, 1760, 14, 6), '#0a1214', .5 * (1 - gone));
    c.save(); c.globalAlpha = 1 - gone; sbFig(c, 440 + u * 360, 1620, .5, 'march', 'mhKid', { t, ph: 1, face: 1, wph: t * 1.2 }); const kx = 440 + u * 360; cel(c, circle(kx + 40, 1480, 18), { base: '#c84a5a', shade: '#6a1c26', light: [-.5, -.8], depth: 4, lw: 4 }); c.restore();
  });
  mhFogVeil(c, t, .25 + gone * .55, '170,186,196'); fill(c, box(-50, -50, 1200, 2100), '#2a4a7a', .12); shade(c, .35);
}
function mhScatter(c, t, d, T) {
  const cam = mmCam(t, T, d, [330, 960, 1.0, 0], [['scatters', [640, 960, 1.0, 0], .9], [d - .05, [820, 960, 1.15, 0], d * .4]]);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#10162a'], [1, '#06080e']]); c.fillRect(0, 0, W, H);
  layer(c, cam, 1, () => {
    cel(c, circle(100, 960, 76), { base: '#fff0c0', shade: '#d8a848', light: [-.5, -.8], depth: 8, lw: 6 }); glow(c, 100, 960, 360, '255,230,160', .6);
    fill(c, oval(760, 960, 360, 520), '#c4ccd2', .2); for (let i = 0; i < 160; i++) { const a = hash(i) * TAU, r = Math.sqrt(hash(i + 3)); fill(c, circle(760 + Math.cos(a) * r * 340, 960 + Math.sin(a) * r * 500, 3 + hash(i + 2) * 5), '#e8f0f4', .55); }
    for (const [col, yy, reach, name] of [['#4a7aff', 800, .22, 'BLUE'], ['#4aff8a', 960, .5, 'GREEN'], ['#ff3a30', 1120, 1.0, 'RED']]) {
      const len = 340 + reach * 900, u = (t * .6) % 1; line(c, [[180, yy], [180 + len * Math.min(1, u * 1.6), yy]], col, 12, .85, false);
      if (reach < 1) for (let k = 0; k < 7; k++) { const a = (t * 3 + k * .9) % 1, px = 600 + k * 40 * (reach < .3 ? .6 : 1.2), py = yy + (hash(k + yy) - .5) * 360 * a * (1 - reach); fill(c, circle(px, py, 6), col, .7 * (1 - a)); }
      else { glow(c, 180 + len, yy, 200, '255,60,50', .6); }
      c.fillStyle = col; c.font = '900 46px Anton'; c.textAlign = 'left'; c.fillText(name, 420, yy - 30);
    }
    cel(c, smooth([[1240, 960], [1310, 880], [1400, 880], [1470, 960], [1400, 1040], [1310, 1040]]), { base: '#f4f0e8', shade: '#a8a49c', light: [-.5, -.8], depth: 8, lw: 7 }); fill(c, circle(1400, 960, 42), '#6a4a2a'); fill(c, circle(1400, 960, 20), '#0a0a12'); fill(c, circle(1388, 946, 7), '#ffffff');
    const a = easeOut(seg(t, T.at('scatters') - .1, T.at('scatters') + .3)); if (a > 0) { c.save(); c.globalAlpha = a; c.fillStyle = '#ffffff'; c.font = '900 80px Anton'; c.textAlign = 'center'; c.fillText('RED SCATTERS LEAST', 760, 520); c.restore(); }
  });
  shade(c, .25);
}
function mhEye(c, t, d, T) {
  const ls = T.at('last'), cam = mmCam(t, T, d, [540, 960, 1.0, 0], [[d - .05, [540, 960, 1.25, 0], d * .9]]), cols = ['#8a4aff', '#4a7aff', '#4aff8a', '#ffe84a', '#ff9a30'];
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#0a0c18'], [1, '#04050a']]); c.fillRect(0, 0, W, H);
  layer(c, cam, 1, () => {
    cel(c, smooth([[60, 960], [300, 740], [780, 740], [1020, 960], [780, 1180], [300, 1180]]), { base: '#f4f0e8', shade: '#a8a49c', light: [-.5, -.8], depth: 12, lw: 9 });
    cel(c, circle(540, 960, 190), { base: '#6a4a2a', shade: '#2e1c0e', light: [-.5, -.8], depth: 9, lw: 7 }); for (let k = 0; k < 36; k++) { const a = k * .1745; line(c, [[540 + Math.cos(a) * 80, 960 + Math.sin(a) * 80], [540 + Math.cos(a) * 180, 960 + Math.sin(a) * 180]], '#8a6a3a', 3, .7, false); }
    fill(c, circle(540, 960, 82), '#06060a'); fill(c, circle(500, 920, 22), '#ffffff', .9);
    cols.forEach((col, i) => { const f = 1 - ease(seg(t, ls + i * .12 - .1, ls + i * .12 + .5)); const x = 140 + i * 200, y = 560; fill(c, circle(x, y, 60), col, .9 * f); glow(c, x, y, 140, '255,255,255', .0); });
    const rd = ease(seg(t, ls + .6, ls + 1.1)); fill(c, circle(540, 560 + 0, 84), '#ff3a30', .95); glow(c, 540, 560, 360, '255,60,50', .5 + .3 * rd); fill(c, circle(540, 560, 84 + Math.sin(t * 6) * 4), '#ff5a50', .5);
    for (let i = 0; i < 5; i++) { const f = 1 - ease(seg(t, ls + i * .12 - .1, ls + i * .12 + .5)); if (f < .98) { c.save(); c.globalAlpha = (1 - f) * .6; c.fillStyle = '#c4ccd2'; c.beginPath(); c.arc(140 + i * 200, 560, 62, 0, TAU); c.fill(); c.restore(); } }
  });
  shade(c, .3);
}
// ---- end ----------------------------------------------------------------------------------------------------------------------------------------------
function mhPaint(c, t, d, T) {
  const cam = mmCam(t, T, d, [330, 1240, 1.15, 0], [[d - .05, [2100, 1240, 1.15, 0], d * .8]]);
  mhSkyTown(c, t, 740);
  layer(c, cam, 1, () => {
    fill(c, box(-500, 740, 3600, 1400), '#3a3430'); mhCobbles(c, -500, 3100, 1540, 2200, 4);
    for (let i = 0; i < 4; i++) { const x = 300 + i * 700; mhHouseK(c, x, 280, 1540, 3, i + 1, .7, 2.5);
      const pr = ease(seg(t, T.at('painted') - .1 + i * .35, T.at('painted') + .6 + i * .35)); c.save(); c.beginPath(); c.rect(x - 200, 1540 - 740, 400, 740 * pr); c.clip(); mhDoor2D(c, x, 1540, 270, 600, { glow: .3 * pr }); c.restore(); c.save(); c.globalAlpha = 1 - pr; mhDoor2D(c, x, 1540, 270, 600, { glow: 0 }); c.globalAlpha = 1; c.restore(); if (pr < 1) fill(c, box(x - 200, 1540 - 740 + 740 * pr - 4, 400, 8), '#ff5a50', .8);
      sbFig(c, x + 270, 1600, .62, 'hammer', 'mhPaint', { t, ph: i, face: -1 }); cel(c, box(x + 320, 1555, 34, 40, 5), { base: '#c4262c', shade: '#6a1016', light: [-.5, -.8], depth: 4, lw: 4 }); }
  });
  shade(c, .25);
}
function mhHome(c, t, d, T) {
  const u = ease(t / d), zS = lerp(3000, 1300, u), cam = p3cam(t, mmKeys(T, d, [800, 3, 0, 150, 3000, 0], [[d - .05, [750, 3, 0, 150, 1300, 0], d * .95]]));
  const W3 = mhBegin(c, t, cam, { sky: 'night', glow: 1, doorSeq: 1, lit: .3, fog: .85, lantern: 0 });
  W3.s(0, zS, 'front', { outfit: 'mhMan2', wph: -t * 1.0 });
  mdEnd(W3);
}
function mhMap(c, t, d, T) {
  const mp = T.at('map'), cam = mmCam(t, T, d, [540, 960, 1.0, 0], [[d - .05, [540, 900, 1.12, 0], d * .95]]);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#d8c8a0'], [1, '#b8a47c']]); c.fillRect(0, 0, W, H);
  layer(c, cam, 1, () => {
    for (let i = 0; i < 90; i++) fill(c, circle(hash(i) * 1500 - 200, hash(i + 3) * 2200 - 100, 40 + hash(i + 2) * 120), '#a8946c', .06);
    cel(c, box(-120, 1500, 1320, 240, 20), { base: '#7a8a6a', shade: '#4a5a3a', light: [-.5, -.8], depth: 6, lw: 5 }); for (let i = 0; i < 30; i++) line(c, [[hash(i) * 1200 - 100, 1560 + hash(i + 2) * 160], [hash(i) * 1200 - 100, 1520 + hash(i + 2) * 160]], '#3a4a2a', 4, 1, false); c.fillStyle = '#3a4a2a'; c.font = '700 44px Courier New, monospace'; c.textAlign = 'center'; c.fillText('THE MARSH', 540, 1670);
    cel(c, box(40, 300, 1000, 1120, 10), { base: '#e8dcc0', shade: '#b8a880', light: [-.5, -.8], depth: 6, lw: 6 });
    line(c, [[540, 300], [540, 1420]], '#8a7a58', 70, 1, false); line(c, [[40, 860], [1040, 860]], '#8a7a58', 60, 1, false);
    for (const [x, y, w, h] of [[80, 340, 400, 460], [600, 340, 400, 460], [80, 920, 400, 460], [600, 920, 400, 460]]) for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) cel(c, box(x + k * 100 + 6, y + r * 150 + 8, 88, 134, 4), { base: (r + k) % 2 ? '#a8745a' : '#9a6a52', shade: '#6a4432', light: [-.5, -.8], depth: 4, lw: 3 });
    cel(c, box(480, 220, 120, 100, 6), { base: '#7a7468', shade: '#3a3830', light: [-.5, -.8], depth: 5, lw: 4 }); c.fillStyle = '#2a2018'; c.font = '700 34px Courier New, monospace'; c.fillText('CHURCH', 540, 190);
    const dots = [[500, 1380], [580, 1380], [500, 1240], [580, 1240], [500, 1100], [580, 1100], [500, 960], [580, 960], [500, 820], [580, 820], [500, 680], [580, 680], [500, 540], [580, 540], [500, 400], [580, 400]];
    const n = Math.floor(ease(seg(t, T.at('never') - .2, mp - .2)) * dots.length);
    dots.forEach(([x, y], i) => { const on = i < n; if (on) glow(c, x, y, 70, '255,50,40', .6); cel(c, circle(x, y, 16), { base: on ? '#ff3a30' : '#a8745a', shade: on ? '#8a1010' : '#6a4432', light: [-.5, -.8], depth: 3, lw: 3 }); });
    for (let k = 0; k < 14; k++) { const px = 540 + Math.sin(k) * 0, py = 1380 - k * 70, a = ease(seg(t, mp - .2, mp + .8)); if (a > 0) fill(c, circle(540, py, 7), '#ff3a30', .8 * a * (k / 14 < a ? 1 : 0)); }
  });
  c.fillStyle = vgrad(c, 1200, 1920, [[0, 'rgba(8,6,14,0)'], [.45, 'rgba(8,6,14,.8)'], [1, 'rgba(8,6,14,.7)']]); c.fillRect(0, 1200, W, 720);
  endCard(c, t, d, T);
}
{
  Object.assign(SHOT_LIBRARY, {
    mhTown: { draw: mhTown, cues: (T, d) => [['wash', 0, .1, 0, d], ['rise', 0, .06, 0, d], ['clunk', T.at('door') - .6, .1]] },
    mhDoorCU: { draw: mhDoorCU, cues: (T, d) => [['creak', .3, .08], ['wood', T.at('painted') - .2, .1], ['wash', 0, .08, 0, d]] },
    mhAsk: { draw: mhAsk, cues: (T, d) => [['step', .2, .1], ['whoosh', T.at('told'), .08], ['rise', T.at('dark') - 1, .1, 0, 1.4], ['wash', 0, .08, 0, d]] },
    mhArrive: { draw: mhArrive, cues: (T, d) => [['step', .2, .12], ['step', .6, .12], ['step', 1.0, .12], ['step', 1.4, .12], ['step', 1.8, .12], ['wash', 0, .08, 0, d]] },
    mhInn: { draw: mhInn, cues: (T, d) => [['crackle', 0, .12, 0, d], ['wash', 0, .06, 0, d], ['creak', T.at('nothing') - .4, .08]] },
    mhBolt: { draw: mhBolt, cues: (T, d) => [['clunk', T.at('bolts') + .3, .22], ['scratch', T.at('bolts'), .1, 0, .6], ['wash', 0, .06, 0, d]] },
    mhLantern: { draw: mhLantern, cues: (T, d) => [['wash', 0, .08, 0, d], ['shimmer', .3, .1], ['shimmer', 1.0, .1], ['shimmer', 1.7, .1], ['crackle', 0, .06, 0, d]] },
    mhBells: { draw: mhBells, cues: (T, d) => [['clunk', .1, .22], ['shimmer', .1, .16], ['clunk', .6, .22], ['shimmer', .6, .16], ['clunk', 1.1, .22], ['shimmer', 1.1, .16], ['clunk', 1.6, .22], ['shimmer', 1.6, .16], ['birds', .3, .1, 0, d - .3], ['wash', 0, .08, 0, d]] },
    mhFogRoll: { draw: mhFogRoll, cues: (T, d) => [['wash', 0, .14, 0, d], ['rise', 0, .12, 0, d], ['clunk', .4, .1], ['shimmer', 1.2, .1]] },
    mhHand: { draw: mhHand, cues: (T, d) => [['wash', 0, .12, 0, d], ['heart', 0, .1, 0, d]] },
    mhStep: { draw: mhStep, cues: (T, d) => [['step', .2, .12], ['step', .7, .12], ['step', 1.2, .12], ['wash', 0, .12, 0, d], ['rise', 0, .1, 0, d]] },
    mhGlow: { draw: mhGlow, cues: (T, d) => [['wash', 0, .12, 0, d], ['shimmer', T.at('red'), .14], ['rise', T.at('red'), .12, 0, d - T.at('red')], ['step', .3, .1], ['step', .9, .1], ['step', 1.5, .1]] },
    mhChild: { draw: mhChild, cues: (T, d) => [['wash', 0, .1, 0, d], ['step', .3, .08], ['step', .8, .08], ['step', 1.3, .08], ['rise', T.at('never') - .2, .12, 0, 1.2], ['heart', 0, .08, 0, d]] },
    mhScatter: { draw: mhScatter, cues: (T, d) => [['shimmer', T.at('scatters'), .14], ['wash', 0, .08, 0, d]] },
    mhEye: { draw: mhEye, cues: (T, d) => [['heart', 0, .12, 0, d], ['shimmer', T.at('last') + .6, .14], ['wash', 0, .06, 0, d]] },
    mhPaint: { draw: mhPaint, cues: (T, d) => [['scratch', .3, .08, 0, d - .5], ['wash', 0, .08, 0, d], ['shimmer', T.at('painted') + .6, .08]] },
    mhHome: { draw: mhHome, cues: (T, d) => [['step', .2, .1], ['step', .7, .1], ['step', 1.2, .1], ['wash', 0, .1, 0, d], ['shimmer', d - .8, .1]] },
    mhMap: { draw: mhMap, endCard: true, cues: (T, d) => [['wash', 0, .08, 0, d], ['shimmer', T.at('never'), .1], ['hit', T.at('map'), .22], ['birds', 0, .06, 0, d]] }
  });
}
