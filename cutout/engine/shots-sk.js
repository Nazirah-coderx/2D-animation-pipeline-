// Skerry Mor: a lighthouse that lights itself. SCALE BOOK: ground scenes 1 m = 294 px (person s=.62, Hp 515 px = 1.75 m);
// door 2.1 m = 618 px; lamp room 3.2 m wide = 940 px, glass 2.7 m = 794 px; Fresnel lens drum 1.8 m = 530 px; oil tank .6 m = 176 px;
// boat 3 m = 880 px, oars 2 m = 588 px; exterior tower views 1 m = 40 px (tower 28 m = 1120 px, door 84 px).
'use strict';
Object.assign(OUTFITS, { skKeeper: Object.assign({}, OUTFITS.pxA, { coat: ['#2a4a6a', '#122436'], cap: ['#1c2a44', '#0c1424'], beard: null, hair: ['#5a3a20', '#2a1a0c'], skin: [['#e6b896', '#b8795e']][0], scarf: ['#c8a020', '#6a5008'] }) });
const SK_SEA = ['#243a5a', '#14243e', '#0a1424'];
function skSky(c, mode, t) {
  const st = { day: [[0, '#6a9ac8'], [1, '#c8dcea']], dusk: [[0, '#14143a'], [.35, '#5a2a5a'], [.7, '#e0703a'], [1, '#ffc878']], night: [[0, '#04061a'], [1, '#1a2448']], glass: [[0, '#2a2858'], [.5, '#a8527a'], [1, '#ffb070']] }[mode];
  c.fillStyle = vgrad(c, -1600, 1260, st); c.fillRect(-1500, -1700, 4200, 4600);
  if (mode === 'night') { for (let i = 0; i < 160; i++) fill(c, circle(-1200 + hash(i) * 3400, -1500 + hash(i + 3) * 2600, .8 + hash(i + 7) * 1.8), '#fff', .3 + .6 * hash(i + 2) * (.7 + .3 * Math.sin(t * 2 + i))); fill(c, circle(1450, 120, 90), '#f0f0e0'); glow(c, 1450, 120, 600, '190,200,255', .35); }
  else if (mode !== 'day') { const sy = 1230 - (o => o)(0); glow(c, 220, 1250, 900, '255,140,60', .7); fill(c, circle(220, 1230, 120), '#fff0c0'); glow(c, 220, 1230, 260, '255,230,170', .8); for (let k = 0; k < 6; k++) fill(c, oval(900 + k * 90 + Math.sin(t * .1 + k) * 30, -200 + k * 160, 260, 26), 'rgba(255,170,120,.18)'); }
}
function skSea(c, t, o = {}) {
  const h = 1250, mode = o.mode || 'dusk', cols = mode === 'night' ? ['#0a1630', '#040a18'] : ['#4a3a6a', '#14243e'];
  c.fillStyle = vgrad(c, h, 2600, [[0, cols[0]], [1, cols[1]]]); c.fillRect(-1500, h, 4200, 1500);
  if (mode !== 'night' && mode !== 'day') for (let i = 0; i < 50; i++) { const yy = h + 14 + i * i * .9, wv = Math.sin(t * 1.6 + i) * 14; fill(c, oval(220 + wv + hash(i) * 40 - 20, yy, 18 + i * 3.2, 3 + i * .5), '#ffc880', .5 - i * .008); }
  for (let r = 0; r < 14; r++) { const yy = h + 30 + r * r * 4.5, amp = 6 + r * 2.4; c.beginPath(); c.moveTo(-1500, yy + 90); for (let x = -1500; x <= 2700; x += 60) c.lineTo(x, yy + Math.sin(x * .008 + t * (.6 + r * .08) + r * 2) * amp); c.lineTo(2700, yy + 120); c.closePath(); c.fillStyle = `rgba(${mode === 'night' ? '4,10,24' : '14,24,48'},${.18 + r * .012})`; c.fill(); c.lineWidth = 2.5; c.strokeStyle = `rgba(200,220,255,${.06 + r * .008})`; c.stroke(); }
}
function skRock(c, x, y, w, h, seed, tone = 0) {
  const pts = []; const n = 9; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([x + u * w, y - h * Math.sin(Math.PI * u) ** .7 * (.75 + hash(seed + i) * .35)]); } pts.push([x + w, y + 20], [x, y + 20]);
  cel(c, poly(pts), { base: tone ? '#5a5a66' : '#4a4a56', shade: '#16161e', light: [-.5, -.8], depth: 14, lw: 6 });
  for (let k = 1; k < 6; k++) line(c, [[x + w * .08, y - h * k / 7], [x + w * .92 + hash(seed + k) * 20, y - h * k / 7 + hash(seed + k + 4) * 14]], 'rgba(10,10,18,.35)', 3, 1, false);
  fill(c, oval(x + w * .5, y - h * .86, w * .3, 8), '#3a5a2a', .0);
}
// wide exterior: the island, the tower (1 m = 40 px), its lamp. lit: 0..1 lamp glow
function skTower(c, x, base, t, o = {}) {
  const hh = 1120, tw0 = 150, tw1 = 80, top = base - hh, lit = o.lit || 0;
  cel(c, poly([[x - tw0, base], [x + tw0, base], [x + tw1, top], [x - tw1, top]]), { base: '#e8e4da', shade: '#8a8678', light: [-.5, -.8], depth: 28, lw: 8 });
  for (let k = 0; k < 3; k++) { const y0 = base - 130 - k * 360, y1 = y0 - 150, f = u => tw0 + (tw1 - tw0) * ((base - u) / hh); c.beginPath(); c.moveTo(x - f(y0), y0); c.lineTo(x + f(y0), y0); c.lineTo(x + f(y1), y1); c.lineTo(x - f(y1), y1); c.closePath(); c.fillStyle = '#b8282c'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#14080a'; c.stroke(); }
  for (let y = base - 24; y > top; y -= 30) line(c, [[x - 150 + (base - y) * .063, y], [x + 150 - (base - y) * .063, y]], 'rgba(40,36,30,.18)', 2, 1, false);
  for (let k = 0; k < 6; k++) { const yy = base - 220 - k * 160, f = tw0 + (tw1 - tw0) * ((base - yy) / hh); fill(c, box(x - 8, yy - 24, 16, 48), '#14181e'); fill(c, box(x + f * .4, yy - 20, 6, 40), 'rgba(0,0,0,.25)'); }
  cel(c, box(x - 22, base - 84, 44, 84, 18), { base: '#4a2c18', shade: '#1e1008', light: [-.5, -.8], depth: 5, lw: 4 });
  cel(c, box(x - tw1 - 28, top - 8, 2 * tw1 + 56, 16, 3), { base: '#2a2a32', shade: '#101016', light: [-.5, -.8], depth: 5, lw: 5 }); for (let k = 0; k <= 12; k++) line(c, [[x - tw1 - 24 + k * (2 * tw1 + 48) / 12, top - 8], [x - tw1 - 24 + k * (2 * tw1 + 48) / 12, top - 52]], '#14141a', 4, 1, false); line(c, [[x - tw1 - 24, top - 52], [x + tw1 + 24, top - 52]], '#14141a', 5, 1, false);
  const ly = top - 8 - 110; cel(c, box(x - 64, ly, 128, 110, 4), { base: lit > .05 ? '#ffe9a0' : '#3a4a5a', shade: lit > .05 ? '#c89030' : '#141c28', light: [-.5, -.8], depth: 8, lw: 5 }); if (lit > 0) glow(c, x, ly + 55, 380 * lit + 20, '255,220,130', .8 * lit);
  for (let k = 1; k < 4; k++) line(c, [[x - 64 + k * 32, ly], [x - 64 + k * 32, ly + 110]], '#14141a', 4, 1, false); cel(c, smooth([[x - 78, ly], [x - 56, ly - 52], [x, ly - 90], [x + 56, ly - 52], [x + 78, ly]]), { base: '#3a6a5a', shade: '#16302a', light: [-.5, -.8], depth: 8, lw: 5 }); line(c, [[x, ly - 90], [x, ly - 150]], '#14141a', 5, 1, false); fill(c, circle(x, ly - 150, 7), '#ffd060');
}
function skIsland(c, t, o = {}) {
  skRock(c, 150, 1500, 1000, 300, 3, 0); skRock(c, 640, 1480, 560, 190, 9, 1); skRock(c, -120, 1480, 380, 130, 14, 1); skRock(c, 1000, 1490, 380, 110, 21, 0);
  fill(c, oval(520, 1218, 330, 18), '#3a5a2a', .9); fill(c, oval(660, 1250, 230, 14), '#2e4a20', .7); skTower(c, 560, 1215, t, o);
  for (let k = 0; k < 20; k++) fill(c, oval(60 + k * 60 + Math.sin(t * 2 + k) * 12, 1490 + hash(k) * 16, 26 + hash(k + 2) * 20, 5), 'rgba(235,245,255,.6)');
}
// ground level: the tower wall with its door, rocks and the path (1 m = 294 px)
function skBase(c, t, o = {}) {
  skSky(c, o.sky || 'dusk', t); c.save(); c.translate(0, 0); fill(c, box(-1500, 1250, 4200, 700), '#10182e'); skSea(c, t, { mode: o.sky === 'night' ? 'night' : 'dusk' }); c.restore();
  const wx = 760; cel(c, box(wx, -300, 1500, 1900, 0), { base: '#e0dccf', shade: '#8a8678', light: [-.5, -.8], depth: 30, lw: 0 }); for (let y = 1560; y > -300; y -= 80) { line(c, [[wx, y], [wx + 1500, y]], 'rgba(40,36,30,.25)', 4, 1, false); for (let x = wx + (y / 80 % 2) * 120; x < wx + 1500; x += 240) line(c, [[x, y], [x, y - 80]], 'rgba(40,36,30,.2)', 3, 1, false); }
  fill(c, box(wx, -300, 90, 1900), 'rgba(255,220,170,.12)'); fill(c, box(wx + 1200, -300, 300, 1900), 'rgba(0,0,20,.25)');
  for (const yy of [350, 780]) { fill(c, box(wx + 120, yy, 5, 5), '#000', 0); }
  cel(c, box(1170, 1380, 460, 26, 3), { base: '#6a6a74', shade: '#2a2a32', light: [-.5, -.8], depth: 4, lw: 4 });
  const dx = 1330, dy = 1500; cel(c, smooth([[dx - 190, dy], [dx - 190, dy - 640], [dx - 120, dy - 760], [dx, dy - 790], [dx + 120, dy - 760], [dx + 190, dy - 640], [dx + 190, dy]]), { base: '#7a7a86', shade: '#2e2e38', light: [-.5, -.8], depth: 10, lw: 7 });
  cel(c, smooth([[dx - 140, dy], [dx - 140, dy - 618 + 40], [dx - 90, dy - 618 + 10], [dx, dy - 618 - 14], [dx + 90, dy - 618 + 10], [dx + 140, dy - 618 + 40], [dx + 140, dy]]), { base: '#4a2c18', shade: '#1e1008', light: [-.5, -.8], depth: 8, lw: 6 });
  for (let k = 1; k < 5; k++) line(c, [[dx - 140 + k * 56, dy], [dx - 140 + k * 56, dy - 600 + (k === 2 || k === 3 ? -50 : 20)]], 'rgba(0,0,0,.4)', 3, 1, false); for (const yy of [dy - 120, dy - 330, dy - 520]) line(c, [[dx - 140, yy], [dx + 140, yy]], '#1a1a22', 12, 1, false); for (let i = 0; i < 12; i++) fill(c, circle(dx - 112 + (i % 4) * 75, dy - 80 - Math.floor(i / 4) * 195, 8), '#1a1a22'); cel(c, circle(dx + 90, dy - 300, 16), { base: '#c8a050', shade: '#6a4a1c', light: [-.5, -.8], depth: 3, lw: 3 });
  for (let i = 0; i < 3; i++) cel(c, box(dx - 230 - i * 40, dy + i * 22, 460 + i * 80, 26, 3), { base: '#8a8a94', shade: '#3a3a44', light: [-.5, -.8], depth: 4, lw: 4 });
  c.fillStyle = vgrad(c, 1500, 2300, [[0, '#2a2a34'], [1, '#0e0e14']]); c.fillRect(-1500, 1500, 4200, 900);
  skRock(c, -400, 1650, 800, 150, 31, 1); skRock(c, 300, 1600, 600, 90, 41, 0);
  for (let k = 0; k < 30; k++) fill(c, oval(-400 + hash(k) * 1700, 1540 + hash(k + 3) * 260, 70 + hash(k + 5) * 60, 14), '#3a3a46', .6);
  if (o.glow) glow(c, 1330, 1000, 600, '255,170,90', .4 * o.glow);
}
// lamp room interior (1 m = 294 px): glass walls, brass lens drum, oil tank, wiring box. lit 0..1, beamX: beam sweep angle
function skFresnel(c, x, y, h, w, lit, t, rot) {
  // front view of a drum lens: central bullseye with concentric glass rings above and below, iron frame
  cel(c, box(x - w / 2 - 18, y - h / 2 - 20, w + 36, h + 40, 10), { base: '#2a2a32', shade: '#0e0e14', light: [-.5, -.8], depth: 8, lw: 6 });
  fill(c, box(x - w / 2, y - h / 2, w, h), lit > .05 ? '#fff0c0' : '#9ab0a8', lit > .05 ? .95 : .85);
  if (lit > 0) glow(c, x, y, h * (1 + lit), '255,225,140', .9 * lit);
  for (let k = 1; k <= 7; k++) for (const sd of [-1, 1]) { const yy = y + sd * (h * .1 + k * h * .058), ww = w * (1 - k * .06); c.beginPath(); c.moveTo(x - ww / 2, yy); c.quadraticCurveTo(x, yy + sd * 14, x + ww / 2, yy); c.strokeStyle = lit > .05 ? 'rgba(255,255,255,.75)' : 'rgba(30,50,50,.7)'; c.lineWidth = 7; c.stroke(); c.strokeStyle = lit > .05 ? 'rgba(255,190,80,.5)' : 'rgba(150,200,190,.45)'; c.lineWidth = 3; c.stroke(); }
  cel(c, circle(x, y, w * .27), { base: lit > .05 ? '#fffbe0' : '#b8d0c8', shade: lit > .05 ? '#ffd870' : '#5a7a72', light: [-.5, -.8], depth: 5, lw: 5 }); for (let k = 1; k < 4; k++) { c.beginPath(); c.arc(x, y, w * .27 * k / 4, 0, TAU); c.strokeStyle = lit > .05 ? 'rgba(255,170,60,.6)' : 'rgba(30,60,60,.5)'; c.lineWidth = 3; c.stroke(); }
  for (const sx of [-1, 1]) line(c, [[x + sx * (w / 2 - 6), y - h / 2], [x + sx * (w / 2 - 6), y + h / 2]], '#14141a', 8, 1, false);
}
function skLampRoom(c, t, o = {}) {
  const lit = o.lit || 0, fl = 1500, cx = 540, gl = skSkyIn(c, o);
  const gw = 1200; for (let k = 0; k <= 8; k++) line(c, [[cx - gw / 2 + k * gw / 8, 706], [cx - gw / 2 + k * gw / 8, fl]], '#14141a', 12, 1, false); line(c, [[cx - gw / 2, 706], [cx + gw / 2, 706]], '#14141a', 14, 1, false); line(c, [[cx - gw / 2, 1100], [cx + gw / 2, 1100]], '#14141a', 8, 1, false);
  cel(c, smooth([[cx - gw / 2 - 40, 706], [cx - gw / 2 + 80, 520], [cx, 380], [cx + gw / 2 - 80, 520], [cx + gw / 2 + 40, 706]]), { base: '#3a6a5a', shade: '#16302a', light: [-.5, -.8], depth: 14, lw: 8 });
  cel(c, box(cx - gw / 2 - 40, fl, gw + 80, 520, 4), { base: '#5a4a3a', shade: '#241c14', light: [-.5, -.8], depth: 10, lw: 8 }); for (let x = cx - gw / 2; x < cx + gw / 2; x += 140) line(c, [[x, fl], [x - 30, fl + 520]], 'rgba(0,0,0,.35)', 3, 1, false);
  cel(c, box(cx - 140, fl - 150, 280, 150, 6), { base: '#3a3a44', shade: '#16161c', light: [-.5, -.8], depth: 8, lw: 6 });
  if (o.lens !== false) skFresnel(c, cx, 1030, 530, 340, lit, t, 0);
  if (o.tank !== false) { const tx = cx - 470; cel(c, box(tx - 14, fl - 330, 28, 330, 3), { base: '#2a2a32', shade: '#101016', light: [-.5, -.8], depth: 4, lw: 4 }); cel(c, box(tx - 100, fl - 330 - 176, 200, 176, 24), { base: '#b88a30', shade: '#5a3c0c', light: [-.5, -.8], depth: 8, lw: 6 }); fill(c, box(tx - 82, fl - 330 - 120, 164, 40), '#14100c'); cel(c, circle(tx + 60, fl - 330 - 90, 28), { base: '#d8d0b8', shade: '#8a8268', light: [-.5, -.8], depth: 3, lw: 3 }); fill(c, box(tx + 52, fl - 330 - 118, 16, 28), '#14100c', .0); line(c, [[tx - 10, fl - 330 - 176], [tx - 10, fl - 330 - 230]], '#3a3a44', 8, 1, false); }
  if (o.panel !== false) { const px = cx + 470; cel(c, box(px - 100, 860, 200, 260, 6), { base: '#4a5a4a', shade: '#1c261c', light: [-.5, -.8], depth: 7, lw: 6 }); for (let k = 0; k < 3; k++) { cel(c, circle(px - 50 + k * 50, 920, 17), { base: '#d8d0b8', shade: '#8a8268', light: [-.5, -.8], depth: 3, lw: 3 }); } for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(px - 70 + k * 35, 1010); c.bezierCurveTo(px - 70 + k * 35, 1150, px - 140 + k * 60, 1260, px - 200 + k * 90, fl); c.strokeStyle = ['#d83a3a', '#2a2a32', '#d8b030', '#2a2a32', '#3a7ad8'][k]; c.lineWidth = 8; c.stroke(); } }
  if (lit > 0) glow(c, cx, 1030, 900, '255,215,130', .35 * lit);
}
function skSkyIn(c, o) { const m = o.sky || 'dusk'; mmWall(c, -400, 1500, -300, 1500, m === 'night' ? '#05081c' : '#3a2a5a', m === 'night' ? '#0e1630' : '#e0703a'); if (m === 'night') for (let i = 0; i < 40; i++) fill(c, circle(hash(i) * 1400 - 150, 700 + hash(i + 3) * 700, 1.6), '#fff', .7); else glow(c, 100, 1250, 800, '255,150,70', .5); fill(c, box(-400, 1250, 1900, 260), m === 'night' ? '#0a1630' : '#2a2a4a'); return 0; }
function skBeamCone(c, ox, oy, ang, len, spread, a) {
  const e1 = [ox + Math.cos(ang - spread) * len, oy + Math.sin(ang - spread) * len], e2 = [ox + Math.cos(ang + spread) * len, oy + Math.sin(ang + spread) * len], mx = ox + Math.cos(ang) * len, my = oy + Math.sin(ang) * len;
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(ox, oy, mx, my); g.addColorStop(0, `rgba(255,236,170,${a})`); g.addColorStop(.6, `rgba(255,220,140,${a * .45})`); g.addColorStop(1, 'rgba(255,210,120,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(ox, oy); c.lineTo(e1[0], e1[1]); c.lineTo(e2[0], e2[1]); c.closePath(); c.fill(); c.restore();
}
function skBoat(c, x, fl, t, o = {}) {
  const bob = Math.sin(t * 1.3) * 5, p = o.row == null ? 0 : o.row; c.save(); c.translate(x, fl + bob); c.rotate(Math.sin(t * .9) * .015);
  cel(c, smooth([[-470, -170], [-420, -50], [-300, 24], [0, 40], [300, 24], [430, -60], [500, -190], [440, -170], [0, -150], [-440, -170]]), { base: '#7a4a2a', shade: '#2e1a0c', light: [-.5, -.8], depth: 16, lw: 8 });
  for (let k = 1; k < 4; k++) line(c, [[-440 + k * 20, -150 + k * 36], [440 - k * 20, -150 + k * 36]], 'rgba(20,10,4,.45)', 3, 1, false); line(c, [[-470, -172], [500, -190]], '#c8a060', 10, 1, false);
  cel(c, box(-90, -145, 180, 22, 3), { base: '#8a5a32', shade: '#3a2210', light: [-.5, -.8], depth: 4, lw: 4 });
  if (o.lantern) { cel(c, box(380, -262, 40, 60, 6), { base: '#e8c860', shade: '#8a6a1c', light: [-.5, -.8], depth: 3, lw: 3 }); line(c, [[400, -262], [400, -300]], '#14100c', 4, 1, false); glow(c, 400, -232, 220, '255,210,120', .6); }
  c.restore();
  return { bob, p };
}
function skOar(c, bx, fl, t, p, keeperHand) {
  // oar pivots on an oarlock; the handle follows the keeper's hands, the blade dips into the water
  const px = bx + 40, py = fl - 150, hx = keeperHand[0], hy = keeperHand[1], vx = hx - px, vy = hy - py, k = 2.9, ex = px - vx * k, ey = py - vy * k;
  line(c, [[hx, hy], [ex, ey]], '#c8a060', 12, 1, false); line(c, [[hx, hy], [ex, ey]], '#7a5a2a', 5, .8, false); cel(c, circle(px, py, 12), { base: '#3a3a44', shade: '#14141a', light: [-.5, -.8], depth: 2, lw: 3 });
  const l = Math.hypot(ex - px, ey - py), ux = (ex - px) / l, uy = (ey - py) / l; c.save(); c.translate(ex, ey); c.rotate(Math.atan2(uy, ux)); cel(c, box(-90, -22, 130, 44, 10), { base: '#d8b878', shade: '#7a5a2a', light: [-.5, -.8], depth: 3, lw: 4 }); c.restore();
  return [ex, ey];
}
function skUnder(c, t, o = {}) {
  if (o.part !== 'floor') {
  c.fillStyle = vgrad(c, -200, 2400, [[0, o.top || '#1a6a7a'], [.4, '#0a3a4a'], [1, '#020c14']]); c.fillRect(-1500, -300, 4200, 2900);
  for (let k = 0; k < 7; k++) { const x = 100 + k * 220 + Math.sin(t * .3 + k) * 40; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(x, 0, x + 120, 1800); g.addColorStop(0, 'rgba(180,240,230,.20)'); g.addColorStop(1, 'rgba(180,240,230,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 160, 0); c.lineTo(x + 360 + k * 20, 1800); c.lineTo(x + 140, 1800); c.closePath(); c.fill(); c.restore(); }
  }
  if (!o.part) {
  for (let i = 0; i < 70; i++) fill(c, circle((hash(i) * 1600 - 200 + Math.sin(t * .5 + i) * 20), (hash(i + 3) * 2200 + ((t * (14 + hash(i + 5) * 24)) % 2200 * -1) + 2200) % 2200 - 100, 2 + hash(i + 8) * 4), '#bff', .25);
  }
  if (o.part !== 'back') {
  c.fillStyle = vgrad(c, 1500, 2400, [[0, '#4a4a3a'], [1, '#1a1a14']]); c.fillRect(-1500, 1500, 4200, 900); for (let k = 0; k < 24; k++) fill(c, oval(-300 + k * 90, 1520 + hash(k) * 60, 60 + hash(k + 1) * 50, 12), '#3a3a2c', .8);
  }
}
function skPillar(c, x, base, h, w, seed, broken) {
  cel(c, box(x - w / 2 - 10, base - 40, w + 20, 40, 3), { base: '#6a6a60', shade: '#26261e', light: [-.5, -.8], depth: 5, lw: 5 }); cel(c, box(x - w / 2, base - h, w, h - 40, 3), { base: '#7a7a70', shade: '#2e2e26', light: [-.5, -.8], depth: 14, lw: 6 });
  for (let k = 1; k < 4; k++) line(c, [[x - w / 2 + k * w / 4, base - h + 20], [x - w / 2 + k * w / 4, base - 50]], 'rgba(20,20,16,.35)', 3, 1, false); for (let k = 0; k < 6; k++) fill(c, oval(x - w / 2 + hash(seed + k) * w, base - h * .2 - hash(seed + k + 3) * h * .7, 22, 10), '#3a6a3a', .8);
  if (!broken) cel(c, box(x - w / 2 - 14, base - h - 26, w + 28, 26, 3), { base: '#8a8a7e', shade: '#34342c', light: [-.5, -.8], depth: 5, lw: 5 }); else for (let k = 0; k < 4; k++) fill(c, poly([[x - w / 2 + k * w / 4, base - h + 10], [x - w / 2 + (k + 1) * w / 4, base - h - 10 - hash(seed + k) * 30], [x - w / 2 + (k + 1) * w / 4, base - h + 20]]), '#7a7a70');
}
function skChurch(c, x, base, t, lit) {
  const w = 300, h = 1100; cel(c, box(x - w / 2, base - h, w, h, 3), { base: '#8a8a7e', shade: '#2e2e26', light: [-.5, -.8], depth: 20, lw: 8 }); for (let y = base - 30; y > base - h; y -= 46) line(c, [[x - w / 2, y], [x + w / 2, y]], 'rgba(20,20,16,.3)', 3, 1, false);
  cel(c, poly([[x - w / 2 - 20, base - h], [x + 30, base - h - 380], [x + 60, base - h - 330], [x + w / 2 + 20, base - h]]), { base: '#5a6a6a', shade: '#1c2626', light: [-.5, -.8], depth: 10, lw: 7 });
  cel(c, smooth([[x - 70, base - h + 380], [x - 70, base - h + 230], [x, base - h + 160], [x + 70, base - h + 230], [x + 70, base - h + 380]]), { base: '#06141a', shade: '#000', light: [-.5, -.8], depth: 6, lw: 6 }); const sw = Math.sin(t * 1.4) * .3; c.save(); c.translate(x, base - h + 230); c.rotate(sw); cel(c, smooth([[-34, 0], [34, 0], [48, 80], [-48, 80]]), { base: '#b88a30', shade: '#5a3c0c', light: [-.5, -.8], depth: 6, lw: 5 }); fill(c, circle(0, 92, 10), '#3a2a10'); c.restore();
  cel(c, smooth([[x - 60, base], [x - 60, base - 200], [x, base - 260], [x + 60, base - 200], [x + 60, base]]), { base: '#06141a', shade: '#000', light: [-.5, -.8], depth: 5, lw: 6 }); for (let k = 0; k < 8; k++) fill(c, oval(x - w / 2 + 20 + k * 36, base - 20, 20, 60), '#2a5a3a', .85);
  if (lit > 0) glow(c, x, base - 300, 600, '255,210,130', .6 * lit);
}
const skFx = (t, T, w, a = .25, b = .6) => easeOut(seg(t, T.at(w) - a, T.at(w) + b));
function skExt(c, t, lit, mode, fn) { skSky(c, mode, t); skSea(c, t, { mode }); skIsland(c, t, { lit }); if (fn) fn(); }

// ---- 2.5D layers ----------------------------------------------------------------------------------------------------------------------
function skClouds(c, t, mode) {
  const night = mode === 'night', body = night ? '14,20,44' : '70,36,80', rim = night ? '120,140,210' : '255,150,90';
  for (let k = 0; k < 9; k++) {
    const x = -300 + k * 300 + ((t * (6 + k * 1.3)) % 400) - 200, y = 140 + k * 100 + hash(k + 40) * 60, w = 360 + hash(k + 41) * 300, h = 22 + hash(k + 42) * 20;
    fill(c, oval(x, y, w, h), `rgba(${body},.55)`); fill(c, oval(x - w * .15, y - h * .35, w * .75, h * .5), `rgba(${body},.45)`); fill(c, oval(x + w * .1, y + h * .55, w * .85, h * .22), `rgba(${rim},${night ? .16 : .34})`);
  }
}
function skFar(c, mode) {
  const col = mode === 'night' ? '#0a1226' : '#3a2a52';
  for (const [x, w, h] of [[-420, 760, 120], [250, 380, 46], [1180, 620, 96], [1620, 480, 60]]) { const pts = []; for (let i = 0; i <= 12; i++) pts.push([x + w * i / 12, 1252 - h * Math.sin(Math.PI * i / 12) ** .8 * (.7 + hash(x + i) * .4)]); pts.push([x + w, 1262], [x, 1262]); fill(c, poly(pts), col); }
}
function skFore(c, t, mode) { // dark foreground rocks and swaying grass in screen space, anchored to the bottom corners
  const rim = mode === 'night' ? 'rgba(120,150,220,.55)' : 'rgba(255,170,100,.7)';
  const rock = (x, w, h, s) => { const pts = [[x, 1960]]; for (let i = 0; i <= 8; i++) pts.push([x + w * i / 8, 1920 - h * Math.sin(Math.PI * i / 8) ** .6 * (.7 + hash(s + i) * .4)]); pts.push([x + w, 1960]); fill(c, poly(pts), '#04060c'); c.strokeStyle = rim; c.lineWidth = 5; c.beginPath(); pts.slice(1, -1).forEach((p, i) => i ? c.lineTo(p[0], p[1] - 3) : c.moveTo(p[0], p[1] - 3)); c.stroke(); };
  rock(-260, 640, 300, 3); rock(760, 620, 230, 9);
  for (let k = 0; k < 16; k++) { const x = -120 + k * 38 + hash(k) * 18, h = 120 + hash(k + 2) * 130; line(c, [[x, 1930], [x + Math.sin(t * 1.6 + k) * 18, 1930 - h * .55], [x + 18 + Math.sin(t * 1.6 + k) * 34, 1930 - h]], '#04060c', 6, 1, false); }
}
function skRoom25(c, cam, t, fn, o = {}) {
  d25(c, cam, 1, [
    { z: .42, blur: 3.5, fn: q => skSkyIn(q, {}) },
    { z: 1, blur: 0, fn: fn },
    { z: 1.25, blur: 3, fn: q => d25Specks(q, t, { n: 30, x0: -100, x1: 1200, y0: 500, y1: 1700, rgb: '255,210,150', a: .5, r: 5, vy: -6, vx: 5, seed: 7 }) }
  ], o);
}
function skExt25(c, cam, t, lit, mode, mid, o = {}) {
  const night = mode === 'night';
  d25(c, cam, 1, [
    { z: .4, lock: 1250, fn: g => skSky(g, mode, t) },
    { z: .55, lock: 1250, fn: g => skClouds(g, t, mode) },
    { z: .72, lock: 1250, fn: g => skFar(g, mode) },
    { haze: { y: 1250, h: 260, rgb: night ? '40,60,130' : '255,150,100', a: night ? .3 : .42 } },
    { z: 1, blur: 0, fn: g => skSea(g, t, { mode }) },
    { z: 1, blur: 0, fn: g => { skIsland(g, t, { lit }); if (mid) mid(g); } },
    { z: 1.22, blur: 3.5, fn: g => d25Specks(g, t, { n: 26, y0: 900, y1: 1700, rgb: night ? '170,190,255' : '255,200,140', a: .5, r: 6, vy: -10, vx: 22 }) },
    { scr: true, a: o.fore === undefined ? 1 : o.fore, k: .6, blur: 9, fn: g => skFore(g, t, mode) }
  ], o);
}
function skUnder25(c, cam, t, mid, o = {}) {
  d25(c, cam, 1, [
    { z: .3, blur: 3, fn: g => skUnder(g, t, { part: 'back', top: o.top }) },
    { z: .6, blur: 4.5, fn: g => { for (let i = 0; i < 6; i++) { const x = -200 + i * 330 + hash(i + 70) * 80, h = 520 + hash(i + 71) * 300; fill(g, box(x, 1560 - h, 80, h), '#0b3340'); fill(g, oval(x + 40, 1560 - h, 54, 12), '#0b3340'); } } },
    { haze: { y: 1100, h: 520, rgb: '20,110,125', a: .24 } },
    { z: 1, blur: 0, fn: g => { skUnder(g, t, { part: 'floor' }); if (mid) mid(g); } },
    { z: 1.25, blur: 3, fn: g => d25Specks(g, t, { n: 38, y0: -100, y1: 2000, x0: -200, x1: 1300, rgb: '190,255,245', a: .55, r: 5, vy: -16, vx: 8 }) },
    { scr: true, a: o.fore === undefined ? .9 : o.fore, k: .7, blur: 10, fn: g => { for (let k = 0; k < 9; k++) { const x = -60 + k * 44 + hash(k + 90) * 30, h = 220 + hash(k + 91) * 320; line(g, [[x, 1950], [x + Math.sin(t * .9 + k) * 22, 1950 - h * .5], [x + Math.sin(t * .9 + k + 1) * 44, 1950 - h]], '#03121a', 9, 1, false); } for (let k = 0; k < 7; k++) { const x = 760 + k * 48 + hash(k + 95) * 30, h = 160 + hash(k + 96) * 280; line(g, [[x, 1950], [x + Math.sin(t * .9 + k + 3) * 22, 1950 - h * .5], [x + Math.sin(t * .9 + k + 4) * 44, 1950 - h]], '#03121a', 9, 1, false); } } }
  ], o);
}
// ---- hook ------------------------------------------------------------------------------------------------------------------------------
function skIslandS(c, t, d, T) {
  const cam = mmCam(t, T, d, [560, 1500, 1.0, 0], [[d - .05, [560, 420, 1.9, 0], d * .95]]);
  skExt25(c, cam, t, 0, 'dusk'); chip(c, skFx(t, T, 'Skerry') * (1 - seg(t, d - .4, d - .05)), 'SKERRY MOR', '#ffc060', 330, 92); shade(c, .1);
}
function skSelfLit(c, t, d, T) {
  const lit = ease(seg(t, T.at('itself') - .1, T.at('itself') + .7)), cam = mmCam(t, T, d, [540, 1050, 1.0, 0], [[d - .05, [540, 1000, 1.25, 0], d * .9]]);
  skRoom25(c, cam, t, q => { skLampRoom(q, t, { lit, tank: true }); const fl = 1 - lit; }); chip(c, skFx(t, T, 'itself') * (1 - seg(t, d - .35, d - .05)), 'LIGHTS ITSELF', '#ffd890', 330, 84); shade(c, .15);
}
function skOil(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1280, 1.2, 0], [[d - .05, [200, 1160, 2.0, 0], d * .95]]);
  skRoom25(c, cam, t, q => { skLampRoom(q, t, { lit: 0 }); const tx = 70, dp = ease(seg(t, .1, .6)); line(q, [[tx - 10, 1000 - 230 + 200 * (1 - dp)], [tx - 10, 1000 - 250]], '#cfcfd8', 10, 1, false); cel(q, box(tx - 24, 1000 - 250 + 200 * (1 - dp) - 12, 28, 24, 4), { base: '#cfcfd8', shade: '#8a8a94', light: [-.5, -.8], depth: 2, lw: 3 }); for (let k = 0; k < 4; k++) fill(q, oval(tx + 60 + k * 6, 1010 + k * 8, 10, 3), 'rgba(0,0,0,.6)'); });
  chip(c, skFx(t, T, 'oil') * (1 - seg(t, d - .25, d - .02)), 'NO OIL', '#ff6a50', 330, 100); shade(c, .15);
}
function skEmptySea(c, t, d, T) {
  const cam = mmCam(t, T, d, [700, 1250, 1.0, 0], [[d - .05, [500, 1230, 1.15, 0], d * .9]]);
  layer(c, cam, 1, () => { skSky(c, 'dusk', t); skSea(c, t, { mode: 'dusk' }); for (let k = 0; k < 5; k++) { const bx = 300 + k * 260 + Math.sin(t * .6 + k) * 40, by = 700 + hash(k) * 200 + Math.sin(t * 3 + k * 2) * 10; line(c, [[bx - 24, by], [bx - 8, by - 10], [bx, by + 2], [bx + 8, by - 10], [bx + 24, by]], '#14101c', 4, 1, false); } skRock(c, 1200, 1262, 300, 60, 5, 1); cel(c, circle(900, 1292 + Math.sin(t * 1.3) * 6, 18), { base: '#b8282c', shade: '#5a1014', light: [-.5, -.8], depth: 3, lw: 3 }); });
  chip(c, skFx(t, T, 'ship') * (1 - seg(t, d - .3, d - .05)), 'NO SHIP. EVER.', '#ffc060', 330, 84); shade(c, .15);
}
// ---- setup -----------------------------------------------------------------------------------------------------------------------------
function skArrive(c, t, d, T) {
  const arr = d - 1.3, kx = lerp(-220, 960, ease(seg(t, 0, arr))), cam = { x: clamp(kx + 220, 540, 940), y: 1260, z: 1.25, r: 0 };
  layer(c, cam, 1, () => { skBase(c, t, {}); let pose, face = 1; if (t < arr) pose = Object.assign(mdPose('march', t, { wph: t * 1.1 }).pose, { lean: .04 }); else { const a = ease(seg(t, arr, arr + .35)); pose = pxReach(t, kx, 1600, .62, 1, [1330 - 140, 1250 + Math.sin((t - arr) * 14) * 14], { a }); } puppet(c, kx, 1600, .62, pose, 'skKeeper', MD_LOOK, face); });
  const a = skFx(t, T, 'keeper') * (1 - seg(t, d - .5, d - .1)); chip(c, a, 'THE NEW KEEPER', '#ffc060', 330, 80); shade(c, .15);
}
function skCheck(c, t, d, T) {
  const wps = [{ sx: 290, tx: 70, ty: 1060, t0: .2, t1: .75 }, { sx: 600, tx: 440, ty: 1290, t0: 1.1, t1: 1.6 }, { sx: 850, tx: 1000, ty: 1010, t0: 1.95, t1: 2.45 }];
  let i = 0; for (; i < wps.length; i++) if (t < wps[i].t0) break; const pv = wps[Math.max(0, i - 1)], nx = wps[Math.min(wps.length - 1, i)], ax = i === 0 ? wps[0].sx : (t <= pv.t1 + .25 ? pv.sx : lerp(pv.sx, nx.sx, ease(seg(t, pv.t1 + .25, nx.t0))));
  const cam = { x: clamp(ax + 60, 440, 760), y: 1200, z: 1.5, r: 0 };
  skRoom25(c, cam, t, q => { skLampRoom(q, t, { lit: 0 }); pxActor(q, t, wps, 'skKeeper', .62, 1600); });
  chip(c, skFx(t, T, 'tank') * (1 - seg(t, T.at('wick') - .1, T.at('wick'))), 'THE TANK', '#ffc060', 330, 80); chip(c, skFx(t, T, 'wick') * (1 - seg(t, T.at('wiring') - .1, T.at('wiring'))), 'THE WICK', '#ffc060', 330, 80); chip(c, skFx(t, T, 'wiring') * (1 - seg(t, d - .3, d - .05)), 'THE WIRING', '#ffc060', 330, 80); shade(c, .2);
}
function skCold(c, t, d, T) {
  const bg = mmCam(t, T, d, [540, 1100, 1.3, 0], []);
  skRoom25(c, bg, t, q => { skLampRoom(q, t, { lit: 0 }); }); shade(c, .55);
  sbCU(c, t, { x: 560, y: 900, s: 2.8, mode: 'arms', outfit: 'skKeeper', face: 1, tilt: .04, po: { ph: 4 } });
  c.save(); const cf = skFx(t, T, 'cold'); for (let i = 0; i < 26; i++) { const u = (t * .25 + hash(i)) % 1; fill(c, circle(120 + hash(i + 3) * 840, 1400 - u * 900, 3 + hash(i + 5) * 3), '#cfe', .4 * cf * (1 - u)); } c.restore();
  chip(c, skFx(t, T, 'cold') * (1 - seg(t, T.at('dry') - .05, T.at('dry') + .1)), 'COLD', '#9ad0ff', 330, 110); chip(c, skFx(t, T, 'dry') * (1 - seg(t, d - .3, d - .05)), 'DRY', '#ffc060', 330, 110);
}
// ---- escalation ------------------------------------------------------------------------------------------------------------------------
function skDuskS(c, t, d, T) {
  const lit = ease(seg(t, T.at('glow') - .5, T.at('glow') + .6)), cam = mmCam(t, T, d, [560, 1400, 1.0, 0], [['glow', [560, 220, 2.0, 0], 1.5]]);
  skExt25(c, cam, t, lit, 'dusk'); chip(c, skFx(t, T, 'dusk') * (1 - seg(t, T.at('glow') - .3, T.at('glow'))), 'DUSK', '#ffa860', 330, 110); shade(c, .1);
}
function skSweep(c, t, d, T) {
  const lit = 1, u = ease(seg(t, T.at('beam') - .1, d - .15)), ang = lerp(-3.14 + .12, .2, u), cam = mmCam(t, T, d, [800, 520, 1.1, 0], [[d - .05, [900, 760, 1.0, 0], d * .8]]);
  skExt25(c, cam, t, lit, 'dusk', g => { const ox = 560, oy = 32; skBeamCone(g, ox, oy, ang > -1.57 ? -3.14 + (ang + 3.14) : ang, 1600, .06, .85); skBeamCone(g, ox, oy, ang + Math.PI, 1600, .06, .85); });
  chip(c, skFx(t, T, 'sweeps') * (1 - seg(t, d - .3, d - .05)), 'THE BEAM SWEEPS', '#ffd890', 330, 76); shade(c, .08);
}
function skStopsS(c, t, d, T) {
  const cam = mmCam(t, T, d, [900, 900, 1.0, 0], [['patch', [1200, 1400, 1.35, 0], 1.2]]), tm = clamp((t - T.at('exactly')) / (d - T.at('exactly')));
  skExt25(c, cam, t, 1, 'dusk', g => {   const ang = Math.atan2(1420 - 32, 1500 - 560); skBeamCone(g, 560, 32, ang, 1700, .035, .9); fill(g, oval(1500, 1425, 150, 22), 'rgba(255,240,180,.85)'); glow(g, 1500, 1425, 280, '255,230,150', .8); for (let k = 0; k < 3; k++) { const r = ((t * .5 + k / 3) % 1); g.strokeStyle = `rgba(255,240,190,${.5 * (1 - r)})`; g.lineWidth = 4; g.beginPath(); g.ellipse(1500, 1425, 60 + r * 220, 10 + r * 40, 0, 0, TAU); g.stroke(); } });
  const q = skFx(t, T, 'minute'); if (q > 0) { c.save(); c.globalAlpha = q; c.translate(540, 1500); c.beginPath(); c.arc(0, 0, 130, 0, TAU); c.fillStyle = 'rgba(8,10,24,.7)'; c.fill(); c.lineWidth = 16; c.strokeStyle = 'rgba(255,255,255,.2)'; c.stroke(); c.beginPath(); c.arc(0, 0, 130, -Math.PI / 2, -Math.PI / 2 + TAU * tm); c.strokeStyle = '#ffd890'; c.stroke(); c.fillStyle = '#fff'; c.font = '900 84px Anton'; c.textAlign = 'center'; c.fillText('60', 0, 28); c.restore(); }
  chip(c, skFx(t, T, 'patch') * (1 - seg(t, T.at('minute') - .2, T.at('minute'))), 'ONE PATCH OF WATER', '#ffd890', 330, 70); shade(c, .08);
}
// ---- tense -----------------------------------------------------------------------------------------------------------------------------
function skRowS(c, t, d, T) {
  const bx = lerp(300, 760, ease(t / d)), p = t * 2.4, fl = 1560, cam = { x: bx + 40, y: 1300, z: 1.2, r: 0 };
  skExt25(c, cam, t, 1, 'dusk', g => { fill(g, box(-1500, 1450, 4200, 1200), 'rgba(10,20,50,.35)');
    const y0 = fl + Math.sin(t * 1.3) * 5, hx = bx - 70 + Math.cos(p) * 95, hy = y0 - 150 - 140 + Math.max(0, Math.sin(p)) * 70; skBoat(g, bx, fl, t, { row: p });
    const pose = pxReach(t, bx - 40, y0 - 22, .62, -1, [hx, hy], { mode: 'sit', a: 1, ph: 1 }); puppet(g, bx - 40, y0 - 22, .62, pose, 'skKeeper', MD_LOOK, -1);
    skOar(g, bx, y0, t, p, [hx, hy]); for (let k = 0; k < 6; k++) fill(g, oval(bx - 500 - k * 100, fl + 36 + k * 4, 70 + k * 12, 5), `rgba(235,245,255,${.5 - k * .07})`); });
  chip(c, skFx(t, T, 'rows') * (1 - seg(t, d - .3, d - .05)), 'HE ROWS OUT', '#ffc060', 330, 80); shade(c, .12);
}
function skGlassS(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1100, 1.0, 0], [[d - .05, [540, 1180, 1.3, 0], d * .9]]), hy = 1180;
  d25(c, cam, 1, [{ z: .4, lock: hy, fn: g => skSky(g, 'dusk', t) }, { z: .55, lock: hy, fn: g => skClouds(g, t, 'dusk') }, { haze: { y: hy, h: 240, rgb: '255,150,100', a: .35 } }, { z: 1, blur: 0, fn: g => {  fill(g, box(-1500, hy, 4200, 1500), '#14243e'); g.save(); g.beginPath(); g.rect(-1500, hy, 4200, 1500); g.clip(); g.translate(0, hy * 2); g.scale(1, -1); skSky(g, 'dusk', t); skIsland(g, t, { lit: 1 }); g.restore(); fill(g, box(-1500, hy, 4200, 1500), 'rgba(20,36,70,.55)'); skIsland(g, t, { lit: 1 }); for (let k = 0; k < 4; k++) { const r = ((t * .35 + k / 4) % 1); g.strokeStyle = `rgba(255,255,255,${.4 * (1 - r)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(540, hy + 110, 40 + r * 360, 8 + r * 50, 0, 0, TAU); g.stroke(); } g.save(); g.translate(540, hy + 60); g.scale(.62, .62); g.translate(-540, -(hy + 60)); skBoat(g, 540, hy + 60, t, {}); g.restore(); const pose = sbP('arms', t, { ph: 2 }).pose; pose.head = Object.assign({}, pose.head, { rot: .5, open: .8 }); puppet(g, 515, hy + 46, .39, pose, 'skKeeper', MD_LOOK, 1); } }, { z: 1.22, blur: 3.5, fn: g => d25Specks(g, t, { n: 20, y0: 900, y1: 1500, rgb: '255,200,150', a: .45, r: 6, vy: -8 }) }, { scr: true, a: .7, k: .6, blur: 9, fn: g => skFore(g, t, 'dusk') }]);
  chip(c, skFx(t, T, 'glass') * (1 - seg(t, d - .3, d - .05)), 'GLASS CALM', '#cfe8ff', 330, 90); shade(c, .12);
}
function skPillarsS(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 200, 1.0, 0], [['pillars', [540, 1000, 1.0, 0], 2.0]]);
  skUnder25(c, cam, t, g => { g.fillStyle = '#0e2a3a'; g.fillRect(-1500, -600, 4200, 700); line(g, [[-1500, 100], [2700, 100]], 'rgba(255,255,255,.4)', 4, 1, false); g.save(); g.translate(540, 20); skBoat(g, 0, 0, t, {}); g.restore();
    const xs = [60, 230, 400, 550, 700, 850, 1020]; xs.forEach((x, i) => { const h = 560 + hash(i + 2) * 280, br = hash(i + 7) > .55; skPillar(g, x, 1560 - Math.abs(i - 3) * 14, h, 90, i, br); }); });
  chip(c, skFx(t, T, 'pillars') * (1 - seg(t, d - .3, d - .05)), 'A RING OF STONE', '#cfe8ff', 330, 80); shade(c, .15);
}
function skChurchS(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 900, 1.0, 0], [[d - .05, [540, 700, 1.35, 0], d * .9]]), lit = ease(seg(t, T.at('church') - .3, T.at('church') + .5));
  skUnder25(c, cam, t, g => { for (const x of [150, 930]) skPillar(g, x, 1580, 620, 90, x, true); skChurch(g, 540, 1580, t, lit); for (let k = 0; k < 6; k++) { const fx = ((t * (50 + k * 14) + k * 300) % 1700) - 300; fill(g, oval(fx, 900 + k * 90, 26, 9), '#0a1a22', .8); } });
  chip(c, skFx(t, T, 'church') * (1 - seg(t, d - .25, d - .02)), 'A DROWNED CHURCH', '#ffc060', 330, 78); shade(c, .18);
}
Object.assign(OUTFITS, { skBare: Object.assign({}, OUTFITS.skKeeper, { cap: null, bare: true }) });
// ---- reveal ----------------------------------------------------------------------------------------------------------------------------
function skNoFlame(c, t, d, T) {
  const cam = mmCam(t, T, d, [600, 1180, 1.2, 0], [['lens', [560, 1100, 1.5, 0], 1.0]]), sun = ease(seg(t, .2, 1.4)) * .7;
  skRoom25(c, cam, t, q => { skLampRoom(q, t, { lit: sun * .6 }); q.save(); q.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) { const g = q.createLinearGradient(-300, 900 + k * 60, 540, 1030); g.addColorStop(0, `rgba(255,170,80,${.25 * sun})`); g.addColorStop(1, 'rgba(255,170,80,0)'); q.fillStyle = g; q.beginPath(); q.moveTo(-300, 860 + k * 90); q.lineTo(-300, 920 + k * 90); q.lineTo(540, 1060 + k * 8); q.lineTo(540, 990 + k * 8); q.closePath(); q.fill(); } q.restore(); pxActor(q, t, [{ sx: 760, tx: 560, ty: 1250, t0: .3, t1: d }], 'skKeeper', .62, 1600); });
  chip(c, skFx(t, T, 'flame') * (1 - seg(t, d - .3, d - .05)), 'NO FLAME', '#ffd890', 330, 100); shade(c, .12);
}
function skLensS(c, t, d, T) {
  const cam = mmCam(t, T, d, [420, 1030, 1.5, 0], [['catches', [540, 1030, 1.7, 0], 1.0], ['rays', [640, 1030, 1.4, 0], 1.0]]), r = ease(seg(t, T.at('catches') - .2, T.at('catches') + 1.2));
  skRoom25(c, cam, t, q => { skLampRoom(q, t, { lit: .85 * r, tank: false, panel: false, lens: false }); for (let k = 0; k < 7; k++) { const y = 800 + k * 70, a = r; line(q, [[-500, y - 120 + k * 10], [370, 1030 + (k - 3) * 40]], `rgba(255,${150 + k * 10},70,${.6 * a})`, 8, 1, false); } skFresnel(q, 540, 1030, 530, 340, .9 * r + .05, t, 0); skBeamCone(q, 700, 1030, 0, 1600, .06, .9 * r); });
  chip(c, skFx(t, T, 'lens') * (1 - seg(t, d - .3, d - .05)), 'THE LENS', '#ffd890', 330, 90); shade(c, .1);
}
function skRaysS(c, t, d, T) {
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#0a1a38'], [1, '#14284e']]); c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 60) line(c, [[x, 0], [x, H]], 'rgba(150,190,255,.06)', 2, 1, false); for (let y = 0; y < H; y += 60) line(c, [[0, y], [W, y]], 'rgba(150,190,255,.06)', 2, 1, false);
  const p = ease(seg(t, T.at('bends') - .6, T.at('single') + .3)), fx = 780, fy = 980;
  glow(c, 90, 980, 300, '255,160,60', .8); fill(c, circle(90, 980, 70), '#ffd890');
  cel(c, poly([[500, 700], [560, 700], [540, 760], [560, 820], [530, 880], [560, 940], [520, 980], [560, 1020], [530, 1080], [560, 1140], [540, 1200], [560, 1260], [500, 1260]]), { base: '#bfe8e0', shade: '#5a8a82', light: [-.5, -.8], depth: 5, lw: 5 });
  for (let k = 0; k < 7; k++) { const y = 730 + k * 87, off = -((t * 220) % 40); c.save(); c.setLineDash([22, 18]); c.lineDashOffset = off; c.strokeStyle = '#ffc060'; c.lineWidth = 6; c.beginPath(); c.moveTo(130, y); c.lineTo(500, y); c.stroke(); c.restore(); const ex = lerp(560, fx, p), ey = lerp(y, fy, p); c.save(); c.setLineDash([22, 18]); c.lineDashOffset = off; c.strokeStyle = '#ffe9a0'; c.lineWidth = 6; c.beginPath(); c.moveTo(560, y); c.lineTo(ex, ey); c.stroke(); c.restore(); }
  const bm = ease(seg(t, T.at('single') - .1, T.at('single') + .6)); if (bm > 0) { c.save(); c.globalAlpha = bm; c.strokeStyle = '#fffbe0'; c.lineWidth = 14; c.shadowColor = '#ffe9a0'; c.shadowBlur = 40; c.beginPath(); c.moveTo(fx, fy); c.lineTo(W, fy); c.stroke(); c.restore(); }
  c.fillStyle = '#e8f0ff'; c.font = '900 56px Anton'; c.textAlign = 'center'; for (const [x, y, s2, a] of [[200, 1360, 'SUNSET', 1], [530, 1360, 'LENS', 1], [880, 1360, 'ONE BEAM', bm]]) { if (a <= 0) continue; c.save(); c.globalAlpha = a; c.fillText(s2, x, y); c.restore(); }
  shade(c, .05);
}
function skSketch(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 960, 1.0, 0], [['gather', [540, 980, 1.1, 0], 2.0]]);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#d8c8a0'], [1, '#b8a47c']]); c.fillRect(0, 0, W, H);
  layer(c, cam, 1, () => { for (let i = 0; i < 90; i++) fill(c, circle(hash(i) * 1500 - 200, hash(i + 3) * 2200 - 100, 40 + hash(i + 2) * 120), '#a8946c', .06);
    c.strokeStyle = '#3a2410'; c.lineWidth = 6; c.fillStyle = '#3a2410'; c.font = '700 54px Courier New, monospace'; c.textAlign = 'center';
    const a = easeOut(seg(t, T.at('Fresnel') - .1, T.at('Fresnel') + .4)); c.save(); c.globalAlpha = a; c.fillText('FRESNEL', 540, 330); c.font = '700 34px Courier New, monospace'; c.fillText('the lens, flattened into rings', 540, 390); c.restore();
    const b = easeOut(seg(t, T.at('built') - .1, T.at('built') + .6)); c.save(); c.globalAlpha = b; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(200, 560); c.bezierCurveTo(420, 640, 420, 1280, 200, 1360); c.lineTo(200, 560); c.stroke(); c.restore(); c.setLineDash([]);
    c.save(); c.globalAlpha = b; c.fillStyle = 'rgba(140,200,190,.35)'; c.beginPath(); c.moveTo(640, 560); for (let k = 0; k < 7; k++) { c.lineTo(640 + (k % 2 ? 0 : 60) * 0 + 70 - k * 8, 560 + k * 114); c.lineTo(640 + 14, 560 + (k + 1) * 114 - 50); } c.lineTo(640, 1360); c.closePath(); c.fill(); c.stroke(); c.restore();
    c.save(); c.globalAlpha = b; c.font = '700 34px Courier New, monospace'; c.fillStyle = '#3a2410'; c.fillText('THICK', 300, 1460); c.fillText('THIN', 700, 1460); c.restore();
    const g = easeOut(seg(t, T.at('gather') - .1, T.at('gather') + .5)); c.save(); c.globalAlpha = g; for (let k = 0; k < 6; k++) { c.strokeStyle = '#c8681a'; c.lineWidth = 5; c.beginPath(); c.moveTo(80, 640 + k * 120); c.lineTo(200 + 440 * (k > 2 ? 1 : 1) * 0, 640 + k * 120); c.stroke(); } c.restore();
    const f = easeOut(seg(t, T.at('thread') - .1, T.at('thread') + .5)); if (f > 0) { c.save(); c.globalAlpha = f; c.fillStyle = '#8a1c14'; c.font = '900 80px Anton'; c.fillText('A WHOLE SUNSET', 540, 1620); c.fillText('IN ONE THREAD', 540, 1720); c.restore(); } });
  shade(c, .08);
}
// ---- end -------------------------------------------------------------------------------------------------------------------------------
function skHouseU(c, x, base, w, h, seed, lit) {
  cel(c, box(x - w / 2, base - h, w, h, 4), { base: '#5a6a62', shade: '#1e2a26', light: [-.5, -.8], depth: 14, lw: 7 }); for (let y = base - 30; y > base - h; y -= 40) line(c, [[x - w / 2, y], [x + w / 2, y]], 'rgba(10,20,16,.3)', 3, 1, false);
  cel(c, poly([[x - w / 2 - 30, base - h], [x, base - h - 190], [x + w / 2 + 30, base - h]]), { base: '#3a4a52', shade: '#141c22', light: [-.5, -.8], depth: 10, lw: 7 });
  for (const wx of [x - w * .25, x + w * .25]) { cel(c, box(wx - 38, base - h * .72, 76, 100, 4), { base: lit > .05 ? '#ffd890' : '#06141a', shade: lit > .05 ? '#b87a28' : '#000', light: [-.5, -.8], depth: 4, lw: 5 }); line(c, [[wx, base - h * .72], [wx, base - h * .72 + 100]], '#14141a', 4, 1, false); if (lit > 0) glow(c, wx, base - h * .72 + 50, 260, '255,200,110', .6 * lit); }
  cel(c, smooth([[x - 44, base], [x - 44, base - 150], [x, base - 190], [x + 44, base - 150], [x + 44, base]]), { base: '#2a1a10', shade: '#0a0604', light: [-.5, -.8], depth: 4, lw: 5 }); for (let k = 0; k < 8; k++) fill(c, oval(x - w / 2 + hash(seed + k) * w, base - 6, 18, 50 + hash(seed + k + 2) * 40), '#2a5a3a', .85);
}
function skVillage(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 300, 1.0, 0], [['sunken', [540, 1050, 1.0, 0], 2.5], [d - .05, [540, 1150, 1.3, 0], d * .3]]), lit = ease(seg(t, T.at('light') - .2, T.at('evening') + .4));
  skUnder25(c, cam, t, g => { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(540, -400, 540, 1560); gr.addColorStop(0, 'rgba(255,236,170,.55)'); gr.addColorStop(1, 'rgba(255,220,140,.12)'); g.fillStyle = gr; g.beginPath(); g.moveTo(380, -400); g.lineTo(700, -400); g.lineTo(860, 1560); g.lineTo(220, 1560); g.closePath(); g.fill(); g.restore();
    [[130, 1580, 420, 330, 1], [940, 1590, 440, 360, 2]].forEach(([x, b, w, h, s]) => skHouseU(g, x, b, w, h, s, lit * (x > 540 ? .9 : .7))); skChurch(g, 540, 1570, t, lit); [[-100, 1600, 400, 300, 3], [1160, 1600, 400, 300, 4]].forEach(([x, b, w, h, s]) => skHouseU(g, x, b, w, h, s, lit * .8)); for (let k = 0; k < 6; k++) { const fx = ((t * (50 + k * 14) + k * 300) % 1700) - 300; fill(g, oval(fx, 700 + k * 120, 26, 9), '#0a1a22', .7); } });
  chip(c, skFx(t, T, 'sunken') * (1 - seg(t, T.at('every') - .2, T.at('every'))), 'THEIR SUNKEN VILLAGE', '#ffc060', 330, 70); shade(c, .12);
}
function skMemorial(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1060, 1.1, 0], []);
  skExt25(c, cam, t, 1, 'dusk', null, { fore: .6 }); shade(c, .45);
  c.save(); const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,190,100,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  sbCU(c, t, { x: 520, y: 1000, s: 3.0, mode: 'tired', outfit: 'skBare', face: 1, tilt: .03, po: { ph: 5 } }); chip(c, skFx(t, T, 'never') * (1 - seg(t, d - .3, d - .05)), 'NOT FOR SHIPS', '#ffd890', 330, 90);
}
function skEndS(c, t, d, T) {
  const cam = mmCam(t, T, d, [800, 700, 1.3, 0], [[d - .05, [900, 1000, .85, 0], d * .95]]);
  skExt25(c, cam, t, 1, 'night', g => { const ang = Math.atan2(1420 - 32, 1500 - 560); skBeamCone(g, 560, 32, ang, 1700, .035, .9); glow(g, 1500, 1425, 320, '255,230,150', .9); for (let k = 0; k < 3; k++) { const r = ((t * .4 + k / 3) % 1); g.strokeStyle = `rgba(255,240,190,${.5 * (1 - r)})`; g.lineWidth = 4; g.beginPath(); g.ellipse(1500, 1425, 60 + r * 240, 10 + r * 46, 0, 0, TAU); g.stroke(); } });
  c.fillStyle = vgrad(c, 1200, 1920, [[0, 'rgba(4,6,16,0)'], [.5, 'rgba(4,6,16,.85)'], [1, 'rgba(4,6,16,.8)']]); c.fillRect(0, 1200, W, 720); endCard(c, t, d, T);
}
{
  const amb = (d, g = .1) => ['wash', 0, g, 0, d];
  Object.assign(SHOT_LIBRARY, {
    skIslandS: { draw: skIslandS, cues: (T, d) => [amb(d), ['rise', 0, .05, 0, d], ['birds', 0, .05, 0, d]] },
    skSelfLit: { draw: skSelfLit, cues: (T, d) => [amb(d, .06), ['shimmer', T.at('itself'), .16], ['rise', T.at('itself'), .08, 0, 1.2]] },
    skOil: { draw: skOil, cues: (T, d) => [amb(d, .06), ['drip', .5, .12], ['clunk', .3, .1]] },
    skEmptySea: { draw: skEmptySea, cues: (T, d) => [amb(d), ['birds', 0, .06, 0, d]] },
    skArrive: { draw: skArrive, cues: (T, d) => [amb(d), ['step', .2, .12], ['step', .7, .12], ['step', 1.2, .12], ['step', 1.7, .12], ['wood', d - .9, .14], ['wood', d - .6, .14], ['wood', d - .3, .14]] },
    skCheck: { draw: skCheck, cues: (T, d) => [amb(d, .06), ['clunk', .3, .12], ['clunk', 1.2, .12], ['clunk', 2.05, .12], ['step', .9, .1], ['step', 1.7, .1]] },
    skCold: { draw: skCold, cues: (T, d) => [amb(d, .06), ['rise', 0, .06, 0, d], ['heart', 0, .06, 0, d]] },
    skDuskS: { draw: skDuskS, cues: (T, d) => [amb(d), ['shimmer', T.at('glow'), .16], ['rise', 0, .08, 0, d]] },
    skSweep: { draw: skSweep, cues: (T, d) => [amb(d), ['whoosh', T.at('sweeps'), .12], ['whoosh', T.at('sweeps') + .9, .1]] },
    skStopsS: { draw: skStopsS, cues: (T, d) => [amb(d, .06), ['hit', T.at('stops'), .16], ['heart', T.at('exactly'), .1, 0, d - T.at('exactly')]] },
    skRowS: { draw: skRowS, cues: (T, d) => { const a = [amb(d)]; for (let k = 0; k < d / 1.25; k++) a.push(['splash', .4 + k * 1.25, .12], ['wood', .1 + k * 1.25, .08]); return a; } },
    skGlassS: { draw: skGlassS, cues: (T, d) => [amb(d, .05), ['shimmer', .2, .12], ['drip', .8, .14]] },
    skPillarsS: { draw: skPillarsS, cues: (T, d) => [amb(d, .08), ['rise', 0, .1, 0, d], ['heart', 0, .08, 0, d]] },
    skChurchS: { draw: skChurchS, cues: (T, d) => [amb(d, .08), ['hit', T.at('church'), .2], ['clunk', T.at('church') + .2, .14]] },
    skNoFlame: { draw: skNoFlame, cues: (T, d) => [amb(d, .06), ['shimmer', T.at('flame'), .12]] },
    skLensS: { draw: skLensS, cues: (T, d) => [amb(d), ['shimmer', T.at('catches'), .18], ['rise', T.at('catches'), .1, 0, 1.5]] },
    skRaysS: { draw: skRaysS, cues: (T, d) => [amb(d, .06), ['whoosh', T.at('bends'), .1], ['hit', T.at('single'), .14]] },
    skSketch: { draw: skSketch, cues: (T, d) => [amb(d, .06), ['wood', T.at('Fresnel'), .1], ['shimmer', T.at('thread'), .14]] },
    skVillage: { draw: skVillage, cues: (T, d) => [amb(d, .08), ['rise', 0, .1, 0, d], ['shimmer', T.at('light'), .16], ['drip', T.at('every'), .12]] },
    skMemorial: { draw: skMemorial, cues: (T, d) => [amb(d, .06), ['heart', 0, .08, 0, d]] },
    skEndS: { draw: skEndS, endCard: true, cues: (T, d) => [amb(d), ['hit', T.at('sun'), .22], ['shimmer', T.at('burned'), .12]] }
  });
}
