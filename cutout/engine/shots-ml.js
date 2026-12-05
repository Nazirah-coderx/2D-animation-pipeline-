// The Great Molasses Flood, Boston 1919. Brick North End street, a riveted tank, a brown wave.
// Rule for every shot: the subject is centred, and the camera glides to the next thing the words name.
'use strict';
{
  const SK = [['#e6b896', '#b8795e'], ['#dca888', '#a86c52'], ['#eac2a0', '#bc806a']];
  const mk = o => Object.assign({ legs: ['#2a2a34', '#14141c'], boot: ['#14100c', '#080604'], cap: null, hair: ['#2a2018', '#120c08'], scarf: null, style: 'suit', tie: null, skin: SK[0], eye: '#2a1a10', beard: null }, o);
  Object.assign(OUTFITS, {
    mlM0: mk({ coat: ['#5a5a62', '#2e2e36'], style: 'peacoat', cap: ['#3a3a42', '#1c1c24'], skin: SK[0], hair: ['#5a3a22', '#241408'] }),
    mlM1: mk({ coat: ['#6a4a32', '#34241a'], style: 'peacoat', cap: ['#2a2220', '#120e0c'], skin: SK[1], hair: ['#2a2018', '#120c08'], beard: 'short' }),
    mlM2: mk({ coat: ['#3a4a5a', '#1c2430'], style: 'peacoat', cap: null, bare: true, skin: SK[2], hair: ['#a8502a', '#5a2a14'] }),
    mlBoss: mk({ coat: ['#2a2a30', '#121218'], tie: '#8a1c24', peaked: ['#1c1c22', '#0a0a10'], beard: 'moustache', skin: SK[2], hair: ['#6a6a70', '#3a3a40'] }),
    mlJudge: mk({ coat: ['#14141a', '#06060a'], tie: '#e8e8f0', skin: SK[0], hair: ['#d8d8dc', '#8a8a90'], beard: null }),
    mlEng: mk({ coat: ['#6a5a42', '#34281a'], tie: '#2a3a5a', skin: SK[1], hair: ['#3a2a20', '#1a120c'] }),
    mlFire: mk({ coat: ['#1c2438', '#0c1220'], peaked: ['#8a1c24', '#480c12'], style: 'suit', tie: '#d8b848', skin: SK[0], hair: ['#2a2018', '#120c08'], beard: 'short' })
  });
}
const ML_SKY = { grey: ['#6a7c94', '#cfd4d2', '#7c7c78', '#46423c'], warm: ['#7aa4d0', '#f6e6c0', '#8a8670', '#4c463a'], hot: ['#3a82d8', '#fff0c0', '#a09078', '#5a5040'] };
const ML_BRICK = [['#a8553f', '#7e3c2c'], ['#b8694a', '#8a4430'], ['#8a4a3a', '#62301f'], ['#c07a56', '#946040']];
const ML_MOL = ['#8a4a1c', '#4a2410', '#1e0e06'];
function mlBegin(c, t, cam, o) {
  const W3 = { c, t, cam, items: [], o }, S = ML_SKY[o.sky || 'grey'], F = P3.F, hz = clamp(p3horizon(cam), -300, 2600), half = o.half || 520;
  c.fillStyle = vgrad(c, 0, Math.max(hz, 4), [[0, S[0]], [1, S[1]]]); c.fillRect(0, 0, W, Math.max(hz, 0));
  c.fillStyle = vgrad(c, Math.min(hz, 1900), 1920, [[0, S[2]], [1, S[3]]]); c.fillRect(0, Math.max(hz, 0), W, 1920 - Math.max(hz, 0));
  if (hz > 0 && hz < 1920) {
    const sx = 540 + F * Math.tan(.3 - cam.yaw), sy = hz - F * (o.sunUp == null ? .3 : o.sunUp);
    glow(c, sx, sy, o.sky === 'hot' ? 900 : 600, '255,236,190', o.sky === 'hot' ? .8 : .4); if (o.sky !== 'grey') fill(c, circle(sx, sy, 70), '#fff6d8', .95);
    for (let i = 0; i < 12; i++) { const X = -1700 + i * 300 + hash(i) * 120, h = 500 + hash(i + 3) * 900, p = p3(cam, X, 0, 6800); if (p.zc > P3.NEAR) fill(c, box(p.x - 130 * p.k, p.y - h * p.k, 260 * p.k, h * p.k), '#6a7280', .85); }
  }
  for (let i = 0; i < 200; i++) { const X = -1300 + hash(i) * 2600, Z = -300 + hash(i + 7) * 5400, p = p3(cam, X, 0, Z); if (p.zc < P3.NEAR * 2 || p.y > 2100) continue; const w = (18 + hash(i + 2) * 40) * p.k; fill(c, oval(p.x, p.y, w, w * .4), hash(i + 5) > .6 && o.sky === 'grey' ? '#e8eef4' : '#2a2820', hash(i + 5) > .6 && o.sky === 'grey' ? .5 : .25); }
  for (const X of [-half, half]) { const a = p3(cam, X, 0, -300), b = p3(cam, X, 0, 5400); if (a.zc > P3.NEAR && b.zc > P3.NEAR) line(c, [[a.x, a.y], [b.x, b.y]], '#2a2820', 6, .4, false); }
  if (o.flood != null) { const z0 = o.flood, z1 = 5200, q = [[-half - 40, z0], [half + 40, z0], [half + 40, z1], [-half - 40, z1]].map(([x, z]) => p3(cam, x, 0, z)); if (q.every(p => p.zc > P3.NEAR)) { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.fillStyle = ML_MOL[1]; c.fill(); for (let i = 0; i < 40; i++) { const X = -half + hash(i) * 2 * half, Z = z0 + hash(i + 4) * (z1 - z0), p = p3(cam, X, 0, Z); if (p.zc > P3.NEAR) fill(c, oval(p.x, p.y, (30 + hash(i + 2) * 70) * p.k, 6 * p.k), '#d89a52', .35); } } }
  for (const sd of [-1, 1]) for (let i = 0, z = -400; z < 5600; i++) {
    const len = 620 + hash(i * 3 + (sd > 0 ? 50 : 0)) * 300, h = 900 + hash(i + 7 + sd) * 380, dep = 420, x1 = sd * half, x2 = sd * (half + dep), z0 = z, z1 = z + len, pc = ML_BRICK[(i + (sd > 0 ? 1 : 0)) % 4];
    z = z1 + 30; if (o.gap && z0 > o.gap[0] && z1 < o.gap[1] && sd === (o.gapSide || sd)) continue;
    const mid = p3(cam, x1, h / 2, (z0 + z1) / 2); if (mid.zc < P3.NEAR || mid.zc > 8000) continue;
    const fog = clamp((mid.zc - 1600) / 6500) * .55, fogC = o.sky === 'hot' ? '255,236,200' : '170,182,198', ln = (a, b2, col, w) => { const A = p3(cam, x1, a[0], a[1]), B = p3(cam, x1, b2[0], b2[1]); if (A.zc > P3.NEAR && B.zc > P3.NEAR) line(c, [[A.x, A.y], [B.x, B.y]], col, Math.max(1.2, w * A.k), 1, false); };
    W3.items.push({ z: mid.zc + 200, fn: () => {
      if (sd > 0) p3poly(c, cam, [[x1, 0, z0], [x1, 0, z1], [x1 - 540, 0, z1 + 420], [x1 - 540, 0, z0 + 420]], 'rgba(14,16,34,.32)');
      p3box(c, cam, Math.min(x1, x2), Math.max(x1, x2), z0, z1, h, [pc[0], pc[1], pc[0]]);
      p3poly(c, cam, [[x1, h, z0], [x1, h, z1], [x1 + sd * 40, h + 40, z1], [x1 + sd * 40, h + 40, z0]], '#3a3430');
      for (let yy = 70; yy < h; yy += 80) ln([yy, z0], [yy, z1], 'rgba(0,0,0,.12)', 3);
      for (let k = 0; k < 3; k++) for (const yy of [h * .16, h * .42, h * .68]) { const zc2 = z0 + len * (k + .5) / 3, lit = (o.lit || o.sky === 'grey') && hash(k + i * 5 + yy) > (o.lit ? .5 : .74), q = [[x1, yy, zc2 - 46], [x1, yy, zc2 + 46], [x1, yy + 150, zc2 + 46], [x1, yy + 150, zc2 - 46]]; p3poly(c, cam, q, lit ? '#ffcf78' : '#26323e'); p3poly(c, cam, [[x1, yy + 150, zc2 - 56], [x1, yy + 150, zc2 + 56], [x1, yy + 170, zc2 + 56], [x1, yy + 170, zc2 - 56]], '#d8cfc0'); p3poly(c, cam, [[x1, yy - 14, zc2 - 56], [x1, yy - 14, zc2 + 56], [x1, yy, zc2 + 56], [x1, yy, zc2 - 56]], '#b8ae9e'); if (lit) { const g2 = p3(cam, x1, yy + 75, zc2); if (g2.zc > P3.NEAR * 2) glow(c, g2.x, g2.y, 120 * g2.k, '255,190,100', .5); } }
      if (i % 2 === 0) for (const yy of [h * .42 - 20, h * .68 - 20]) { ln([yy, z0 + len * .58], [yy, z0 + len * .92], '#14100c', 10); ln([yy + 80, z0 + len * .58], [yy + 80, z0 + len * .92], '#14100c', 4); ln([yy, z0 + len * .6], [yy - h * .26, z0 + len * .9], '#14100c', 5); }
      const za = z0 + len * .2, zb = z0 + len * .8;
      p3poly(c, cam, [[x1, 0, za], [x1, 0, zb], [x1, 200, zb], [x1, 200, za]], '#2a1c14'); p3poly(c, cam, [[x1, 250, za - 30], [x1, 250, zb + 30], [x1 - sd * 55, 215, zb + 30], [x1 - sd * 55, 215, za - 30]], i % 2 ? '#a82a2a' : '#2a5a8a');
      p3poly(c, cam, [[x1, 290, za], [x1, 290, zb], [x1, 360, zb], [x1, 360, za]], '#e8dcc0');
      p3poly(c, cam, [[x1, 0, z0], [x1, 0, z1], [x1, 260, z1], [x1, 260, z0]], 'rgba(14,6,4,.30)');
      const A = p3(cam, x1, h + 60, z0 + len * .7); if (A.zc > P3.NEAR) { fill(c, box(A.x - 14 * A.k, A.y - 150 * A.k, 28 * A.k, 150 * A.k), '#5a2e22'); if (o.sky !== 'hot') for (let q2 = 0; q2 < 3; q2++) fill(c, circle(A.x + Math.sin(t + q2) * 20 * A.k, A.y - (190 + q2 * 80) * A.k, (30 + q2 * 18) * A.k), '#d8dce0', .22 - q2 * .05); }
      if (fog > .02) p3poly(c, cam, [[x1, 0, z0], [x1, 0, z1], [x1, h, z1], [x1, h, z0]], `rgba(${fogC},${fog})`);
    } });
  }
  for (const sd of [-1, 1]) for (let z = 400; z < 5000; z += 900) {
    const X = sd * (half - 36), pb = p3(cam, X, 0, z), pt = p3(cam, X, 560, z); if (pb.zc < P3.NEAR * 2) continue;
    W3.items.push({ z: pb.zc, fn: () => { line(c, [[pb.x, pb.y], [pt.x, pt.y]], '#1a1a22', Math.max(2, 12 * pb.k), 1, false); fill(c, box(pt.x - 18 * pb.k, pt.y - 40 * pb.k, 36 * pb.k, 46 * pb.k, 4), '#ffe8a8'); if (pt.zc > P3.NEAR * 2) glow(c, pt.x, pt.y - 10 * pb.k, 260 * pb.k, '255,214,140', .55); fill(c, oval(pb.x - sd * 120 * pb.k, pb.y, 220 * pb.k, 36 * pb.k), '#ffd890', .2); } });
  }
  const tp = p3(cam, 0, 0, 3900);
  if (o.tank !== false && tp.zc > P3.NEAR) W3.items.push({ z: tp.zc, fn: () => p3stand(c, cam, 0, 3900, g => mlTankDraw(g, o.tankSt || {}), 1) });
  W3.prop = (X, Z, draw, sc = .52, lift = 0) => { const p = p3(cam, X, lift, Z); if (p.zc > P3.NEAR * 2) W3.items.push({ z: p.zc, fn: () => p3stand(c, cam, X, Z, draw, sc) }); };
  W3.s = (X, Z, mode, oo = {}) => { const p = p3(cam, X, 0, Z); if (p.zc > P3.NEAR * 2) W3.items.push({ z: p.zc, fn: () => mdSprite(c, cam, X, Z, mode, Object.assign({ t }, oo)) }); };
  return W3;
}
function mlWave(W3, zf, H) {
  const { c, cam, t } = W3, half = (W3.o.half || 520) + 380, mid = p3(cam, 0, H / 2, zf); if (mid.zc < P3.NEAR * 1.5) return;
  W3.items.push({ z: mid.zc, fn: () => {
    const N = 48, top = [], bot = [];
    for (let i = 0; i <= N; i++) { const x = -half + i * (2 * half / N), h = H * (.88 + .08 * Math.sin(x / 260 + t * 3) + .04 * Math.sin(x / 120 - t * 4)); top.push(p3(cam, x, h, zf - H * .15)); bot.push(p3(cam, x, 0, zf)); }
    if (top.some(p => p.zc < P3.NEAR) || bot.some(p => p.zc < P3.NEAR)) return;
    c.beginPath(); top.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); for (let i = N; i >= 0; i--) c.lineTo(bot[i].x, bot[i].y); c.closePath();
    const y0 = Math.min(...top.map(p => p.y)), y1 = Math.max(...bot.map(p => p.y)), g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#9a5a24'); g.addColorStop(.3, ML_MOL[0]); g.addColorStop(.6, ML_MOL[1]); g.addColorStop(1, ML_MOL[2]); c.fillStyle = g; c.fill();
    c.beginPath(); top.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.strokeStyle = '#e0a860'; c.lineWidth = Math.max(5, 22 * top[0].k); c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
    for (let i = 2; i < N; i += 4) { const a = top[i], b = bot[i], len = (b.y - a.y) * (.25 + hash(i) * .35); line(c, [[a.x, a.y + 6], [a.x + 4, a.y + len]], '#c88a48', Math.max(3, 14 * a.k), .55, false); }
    for (let i = 0; i < 6; i++) { const a = top[4 + i * 7], b = bot[4 + i * 7]; line(c, [[a.x, lerp(a.y, b.y, .35)], [a.x + 40 * a.k, lerp(a.y, b.y, .5)]], '#f0c888', Math.max(3, 10 * a.k), .35, false); }
  } });
}
function mlTankPlates(g, x0, y0, w, h, o = {}) {
  const cols = o.cols || 4, rows = o.rows || 3, pw = w / cols, ph = h / rows, paint = o.paint == null ? 1 : o.paint;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const bx = o.bulge ? Math.sin((r + .5) / rows * Math.PI) * o.bulge : 0, off = (r % 2) * pw * .5, x = x0 + k * pw - off + bx, painted = (k + r * .3) / cols < paint * 1.15 || paint >= 1;
    const col = painted ? ['#8a5632', '#4a2c18'] : ['#8c98a2', '#4a545c'];
    g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
    cel(g, box(x, y0 + r * ph, pw - 6, ph - 6, 6), { base: col[0], shade: col[1], light: [-.5, -.8], depth: 7, lw: 5 });
    for (let a = 0; a < 5; a++) for (const yy of [y0 + r * ph + 16, y0 + r * ph + ph - 28]) { const rx = x + 20 + a * (pw - 46) / 4; if (!(o.pop && o.pop[0] === r && o.pop[1] === k && o.pop[2] === a && o.popT > 0)) fill(g, circle(rx, yy, 7), painted ? '#c89a62' : '#c8d0d8', .85); }
    g.restore();
  }
  if (o.leak) for (const lx of o.leak) { const len = 160 + hash(lx) * 220 + (o.leakT || 0) * 30; line(g, [[lx, y0 + h * .4], [lx + 3, y0 + h * .4 + len]], ML_MOL[1], 16, .95, false); line(g, [[lx - 3, y0 + h * .4], [lx - 2, y0 + h * .4 + len * .9]], '#c88a48', 4, .55, false); fill(g, circle(lx + 3, y0 + h * .4 + len + 6, 11), ML_MOL[1], .95); }
}
function mlTankDraw(g, o = {}) {
  const b = o.burst || 0, bulge = o.bulge || 0;
  const body = () => {
    cel(g, smooth([[-1000, -1700], [-760, -1840], [0, -1920], [760, -1840], [1000, -1700]]), { base: '#7a4a2a', shade: '#3a2010', light: [-.5, -.8], depth: 12, lw: 7 });
    mlTankPlates(g, -1000, -1700, 2000, 1700, { cols: 6, rows: 4, paint: o.paint, leak: o.leak == null ? [-620, -140, 380, 760] : o.leak, bulge, pop: o.pop, popT: o.popT, leakT: o.leakT });
    cel(g, box(-1020, -1730, 2040, 36, 6), { base: '#5a5a62', shade: '#2a2a32', light: [-.5, -.8], depth: 5, lw: 4 });
    line(g, [[1030, -60], [1030, -1700]], '#2a2a32', 8, 1, false); for (let y = -120; y > -1700; y -= 110) line(g, [[1030, y], [1090, y - 20]], '#2a2a32', 6, 1, false);
    if (!b) { g.save(); g.fillStyle = '#e8e0c8'; g.font = '700 74px Courier New, monospace'; g.textAlign = 'center'; g.fillText('PURITY DISTILLING CO.', 0, -820); g.restore(); }
  };
  if (!b) { body(); const cg = g.createLinearGradient(-1000, 0, 1000, 0); cg.addColorStop(0, 'rgba(0,0,0,.5)'); cg.addColorStop(.3, 'rgba(255,220,170,.12)'); cg.addColorStop(.7, 'rgba(0,0,0,.08)'); cg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = cg; g.fillRect(-1000, -1840, 2000, 1840); } else for (const s of [-1, 1]) { g.save(); g.beginPath(); g.rect(s < 0 ? -1400 : 0, -2200, 1400, 2300); g.clip(); g.translate(s * b * 560, b * 40); g.rotate(s * b * .22); body(); g.restore(); }
  fill(g, oval(0, 12, 1100 + (o.leakT || 0) * 6, 40), ML_MOL[1], .85);
}
// side-view horse and cart
function mlHorse(g, t, run) {
  const col = ['#7a4a2c', '#3a2012'], col2 = ['#5a3420', '#26140a'];
  g.save(); g.translate(0, -Math.abs(Math.sin(t * 12)) * 12 * run);
  mlLeg(g, 100, -225, 1.6, t, run, false, col2); mlLeg(g, -118, -228, 3.2, t, run, true, col2);
  // tail
  g.save(); g.translate(-196, -300); for (let i = 0; i < 5; i++) { const sw = Math.sin(t * 6 + i) * 18 * (.4 + run); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-60, 30 + i * 6, -90 + sw, 120, -70 + sw * 1.4, 230 - i * 14); g.strokeStyle = i % 2 ? '#1a0e08' : '#2c1810'; g.lineWidth = 16 - i * 2; g.lineCap = 'round'; g.stroke(); } g.restore();
  // barrel, chest and croup
  cel(g, smooth([[-200, -300], [-170, -352], [-60, -362], [60, -352], [140, -372], [180, -330], [186, -250], [150, -190], [60, -176], [-60, -184], [-160, -200], [-206, -250]]), { base: col[0], shade: col[1], light: [-.5, -.8], depth: 16, lw: 7 });
  line(g, [[-150, -334], [100, -344]], '#a8704a', 12, .5, false); fill(g, oval(10, -190, 190, 20), '#1a0e08', .35);
  line(g, [[-90, -300], [-80, -230]], col[1], 5, .5, false); line(g, [[30, -310], [40, -230]], col[1], 5, .4, false);
  // neck and head
  cel(g, smooth([[130, -360], [200, -440], [262, -500], [300, -480], [270, -400], [210, -300], [170, -260]]), { base: col[0], shade: col[1], light: [-.5, -.8], depth: 10, lw: 6 });
  cel(g, smooth([[256, -506], [318, -526], [372, -470], [380, -430], [350, -410], [300, -430], [262, -460]]), { base: col[0], shade: col[1], light: [-.5, -.8], depth: 8, lw: 5 });
  fill(g, oval(372, -428, 14, 10), '#2a1810'); fill(g, circle(310, -490, 7), '#0e0a08'); fill(g, circle(308, -492, 2.4), '#ffffff');
  cel(g, poly([[270, -528], [284, -580], [304, -530]]), { base: col[0], shade: col[1], light: [-.5, -.8], depth: 3, lw: 4 });
  // mane
  for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(140, 262, u), y = lerp(-372, -520, u), w = Math.sin(t * 8 + i) * 8 * (.5 + run); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 24 + w, y - 14, x - 46 + w, y + 30); g.strokeStyle = '#1a0e08'; g.lineWidth = 12; g.lineCap = 'round'; g.stroke(); }
  // harness: collar, bridle, traces
  cel(g, smooth([[150, -380], [200, -380], [214, -300], [168, -276], [148, -310]]), { base: '#9a5a2a', shade: '#4a280e', light: [-.5, -.8], depth: 5, lw: 4 }); for (const [x, y] of [[170, -350], [190, -330], [176, -300]]) fill(g, circle(x, y, 5), '#e8c860');
  line(g, [[288, -526], [330, -440]], '#14100c', 6, 1, false); line(g, [[372, -440], [330, -470]], '#14100c', 5, 1, false); line(g, [[330, -482], [338, -432]], '#14100c', 5, 1, false); cel(g, box(300, -498, 26, 30, 4), { base: '#14100c', shade: '#06040a', light: [-.5, -.8], depth: 2, lw: 2 });
  cel(g, smooth([[-30, -360], [50, -364], [60, -300], [-24, -296]]), { base: '#6a1c24', shade: '#34080e', light: [-.5, -.8], depth: 4, lw: 4 }); line(g, [[10, -362], [14, -230]], '#2a1810', 8, 1, false);
  line(g, [[180, -300], [-60, -310], [-380, -270]], '#14100c', 7, 1, false);
  mlLeg(g, 112, -222, 0, t, run, false, col); mlLeg(g, -104, -226, 1.6 + 3.14, t, run, true, col);
  g.restore();
}
function mlCart(g, t, run) {
  // flatbed wagon with barrels, spoked wheels, lantern, driver bench and shafts
  g.save(); g.translate(0, -Math.abs(Math.sin(t * 12)) * 4 * run);
  line(g, [[0, -250], [190, -300]], '#2a1a0e', 12, 1, false); line(g, [[0, -230], [190, -284]], '#5a3a22', 6, 1, false);
  cel(g, box(-400, -300, 400, 46, 6), { base: '#8a5a32', shade: '#442a14', light: [-.5, -.8], depth: 8, lw: 6 });
  cel(g, box(-420, -340, 440, 40, 4), { base: '#6a4426', shade: '#32200e', light: [-.5, -.8], depth: 6, lw: 5 });
  for (let i = 0; i < 4; i++) line(g, [[-380 + i * 110, -300], [-380 + i * 110, -254]], '#2a1a0e', 4, .7, false);
  for (const x of [-330, -230, -130]) { cel(g, box(x - 44, -480, 88, 140, 14), { base: '#9a6a3a', shade: '#4a2e14', light: [-.5, -.8], depth: 7, lw: 5 }); for (const y of [-455, -405, -360]) line(g, [[x - 44, y], [x + 44, y]], '#3a3a42', 8, 1, false); fill(g, oval(x, -480, 44, 12), '#c89a62'); }
  cel(g, box(-90, -420, 80, 24, 4), { base: '#7a4a2a', shade: '#3a2010', light: [-.5, -.8], depth: 4, lw: 4 }); line(g, [[-80, -396], [-80, -340]], '#2a1a0e', 8, 1, false); line(g, [[-20, -396], [-20, -340]], '#2a1a0e', 8, 1, false);
  line(g, [[-420, -340], [-420, -440]], '#14100c', 6, 1, false); cel(g, box(-438, -480, 36, 44, 5), { base: '#e8c860', shade: '#8a6a1c', light: [-.5, -.8], depth: 3, lw: 3 }); glow(g, -420, -458, 90, '255,210,120', .5);
  for (const [x, r] of [[-310, 78], [-70, 78]]) { g.save(); g.translate(x, -r + 4); g.rotate(t * 7 * run + x); fill(g, oval(0, r - 6, r * .9, 10), '#000', 0); cel(g, circle(0, 0, r), { base: '#6a4426', shade: '#2e1c0e', light: [-.5, -.8], depth: 6, lw: 6 }); g.strokeStyle = '#3a3a42'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, r - 4, 0, TAU); g.stroke(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 6; line(g, [[Math.cos(a) * r, Math.sin(a) * r], [-Math.cos(a) * r, -Math.sin(a) * r]], '#2e1c0e', 6, 1, false); } cel(g, circle(0, 0, 14), { base: '#3a3a42', shade: '#16161c', light: [-.5, -.8], depth: 3, lw: 3 }); g.restore(); }
  g.restore();
}
function mlLeg(g, hx, hy, ph, t, run, hind, col) {
  const s = Math.sin(t * 12 + ph) * run, k = Math.max(0, Math.cos(t * 12 + ph)) * run;
  const a1 = s * .75 * (hind ? -1 : 1) * -1, a2 = a1 + (hind ? 1 : -1) * k * 1.1 + (hind ? -.2 : .2);
  const L1 = 118, L2 = 112, kx = hx + Math.sin(a1) * L1, ky = hy + Math.cos(a1) * L1, fx = kx + Math.sin(a2) * L2, fy = ky + Math.cos(a2) * L2;
  line(g, [[hx, hy], [kx, ky]], col[1], 40, 1, false); line(g, [[hx, hy], [kx, ky]], col[0], 30, 1, false);
  line(g, [[kx, ky], [fx, fy]], col[1], 26, 1, false); line(g, [[kx, ky], [fx, fy]], col[0], 18, 1, false);
  fill(g, circle(kx, ky, 15), col[0]); line(g, [[fx, fy], [fx + 22, fy + 14]], '#e8e0d0', 16, 1, false);
  cel(g, poly([[fx - 4, fy + 8], [fx + 36, fy + 8], [fx + 40, fy + 28], [fx - 8, fy + 28]]), { base: '#2a1e18', shade: '#0e0a08', light: [-.5, -.8], depth: 3, lw: 3 });
}
function mlTrestle(g, x, k, h) {
  g.save(); g.translate(x, 0); g.rotate(k);
  for (const dx of [-70, 70]) { cel(g, box(dx - 14, -h, 28, h, 3), { base: '#4a4a54', shade: '#1e1e26', light: [-.5, -.8], depth: 4, lw: 5 }); for (let y = -30; y > -h; y -= 90) { fill(g, circle(dx - 5, y, 4), '#8a8a94'); fill(g, circle(dx + 5, y, 4), '#8a8a94'); } }
  for (let y = 0; y > -h + 100; y -= 200) { line(g, [[-70, y], [70, y - 200]], '#32323c', 9, 1, false); line(g, [[70, y], [-70, y - 200]], '#32323c', 9, 1, false); line(g, [[-70, y - 200], [70, y - 200]], '#32323c', 12, 1, false); }
  cel(g, box(-120, -h - 30, 240, 36, 4), { base: '#5a5a64', shade: '#26262e', light: [-.5, -.8], depth: 4, lw: 5 });
  g.restore();
}
function mlElTrain(g, t, o = {}) {
  const k = o.k || 0;
  cel(g, box(-420, -22, 840, 22, 3), { base: '#4a4a54', shade: '#1e1e26', light: [-.5, -.8], depth: 4, lw: 4 });
  for (let x = -400; x < 420; x += 40) line(g, [[x, 0], [x, 14]], '#2a1c14', 8, 1, false);
  line(g, [[-420, -26], [420, -26]], '#9a9aa4', 5, 1, false);
  g.save(); g.rotate(k * .35);
  cel(g, box(-300, -300, 600, 250, 18), { base: '#3a6a4a', shade: '#1a3a28', light: [-.5, -.8], depth: 12, lw: 8 });
  cel(g, box(-310, -330, 620, 40, 12), { base: '#2a4a38', shade: '#122418', light: [-.5, -.8], depth: 6, lw: 6 });
  for (let i = 0; i < 6; i++) { const x = -270 + i * 90; cel(g, smooth([[x, -250], [x, -270], [x + 14, -284], [x + 60, -284], [x + 74, -270], [x + 74, -250]]), { base: '#ffd890', shade: '#c89040', light: [-.5, -.8], depth: 4, lw: 4 }); fill(g, circle(x + 37, -262, 12), '#2a1a14', .8); fill(g, box(x + 26, -252, 22, 14), '#2a1a14', .8); }
  line(g, [[-300, -118], [300, -118]], '#e8c860', 6, .9, false); for (let i = 0; i < 3; i++) fill(g, circle(-120 + i * 120, -340, 12), '#14100c');
  cel(g, box(-340, -190, 44, 120, 6), { base: '#2a4a38', shade: '#122418', light: [-.5, -.8], depth: 4, lw: 4 }); fill(g, circle(-330, -150, 14), '#fff0b0'); glow(g, -330, -150, 140, '255,240,180', .6);
  for (const x of [-210, 210]) { cel(g, box(x - 60, -50, 120, 30, 4), { base: '#2a2a32', shade: '#101016', light: [-.5, -.8], depth: 4, lw: 4 }); for (const wx of [-36, 36]) { g.save(); g.translate(x + wx, -22); g.rotate(t * 6 * (o.run || 0)); cel(g, circle(0, 0, 24), { base: '#5a5a64', shade: '#26262e', light: [-.5, -.8], depth: 3, lw: 4 }); line(g, [[-20, 0], [20, 0]], '#14141a', 4, 1, false); g.restore(); } }
  g.restore();
}
function mlWindow(c, x, y, w, h, lit) { cel(c, box(x, y, w, h, 4), { base: lit ? '#ffcf78' : '#26323e', shade: lit ? '#c8903a' : '#10181e', light: [-.5, -.8], depth: 4, lw: 4 }); line(c, [[x + w / 2, y], [x + w / 2, y + h]], '#14100c', 4, 1, false); line(c, [[x, y + h / 2], [x + w, y + h / 2]], '#14100c', 4, 1, false); }
function mlHouse(g, o = {}) {
  cel(g, box(-420, -1100, 840, 1100, 4), { base: '#a8553f', shade: '#6e3426', light: [-.5, -.8], depth: 10, lw: 7 });
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) mlWindow(g, -330 + k * 240, -980 + r * 300, 150, 190, o.lit);
  cel(g, box(-440, -1130, 880, 50, 4), { base: '#d8cfc0', shade: '#8a8478', light: [-.5, -.8], depth: 5, lw: 4 }); cel(g, box(-120, -240, 240, 240, 4), { base: '#4a2e1e', shade: '#24160e', light: [-.5, -.8], depth: 5, lw: 4 });
}
function mlNewsHead(c, x, y, w, h, text, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); cel(c, box(-w / 2, -h / 2, w, h, 6), { base: '#e8e0c8', shade: '#b0a888', light: [-.5, -.8], depth: 8, lw: 6 });
  c.fillStyle = '#1a1a1a'; c.textAlign = 'center'; c.font = '900 40px Anton'; c.fillText('THE BOSTON POST', 0, -h / 2 + 64); line(c, [[-w / 2 + 30, -h / 2 + 84], [w / 2 - 30, -h / 2 + 84]], '#1a1a1a', 4, 1, false);
  c.font = '900 ' + Math.round(w / (text.length * .56)) + 'px Anton'; c.fillText(text, 0, 30);
  for (let i = 0; i < 4; i++) line(c, [[-w / 2 + 40, h / 2 - 150 + i * 28], [w / 2 - 40 - (i % 2) * 90, h / 2 - 150 + i * 28]], '#5a5648', 6, .8, false); c.restore();
}

// ---- 1. hook -----------------------------------------------------------------------------------------------------------
function mlStreet(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [3300, 4, 0, 900, 3900, 0], [[d - .05, [2500, 3, 0, 900, 3900, 0], d * .95]]));
  const W3 = mlBegin(c, t, cam, { sky: 'grey' });
  W3.s(-250, 1100, 'march', { outfit: 'mlM0', face: 1, wph: t * .9 }); W3.s(300, 1500, 'march', { outfit: 'mdW1', face: -1, wph: t * .8 + .3 }); W3.s(-120, 2100, 'march', { outfit: 'mlM1', face: 1, wph: t * .85 + .6 });
  W3.prop(380, 1900, g => { g.scale(-1, 1); mlHorse(g, t, .25); g.translate(-80, 0); mlCart(g, t, .25); }, .5);
  mdEnd(W3);
  chip(c, easeOut(seg(t, .05, .4)) * (1 - seg(t, d - .6, d - .1)), 'BOSTON  ·  JAN 15, 1919', '#ffc04d', 330, 80);
}
function mlWaveRuler(c, t, d, T) {
  const zf = lerp(4300, 1500, ease(t / d)), cam = p3cam(t, mmKeys(T, d, [1900, 3, 0, 440, 1700, 0], [[d - .05, [1700, 4, 0, 480, 1800, 0], d * .9]]));
  const W3 = mlBegin(c, t, cam, { sky: 'grey', tank: false, gap: [900, 5400] });
  mlWave(W3, zf, 900);
  W3.s(-200, 900, 'watch', { outfit: 'mlM0', face: 1 }); W3.s(250, 700, 'watch', { outfit: 'mdW0', face: -1 });
  mdEnd(W3);
  const r = easeOut(seg(t, T.at('twenty-five') - .1, T.at('twenty-five') + .5));
  if (r > 0) { c.save(); c.globalAlpha = r; const x = 930; line(c, [[x, 780], [x, 1380]], '#ffc04d', 8, 1, false); for (const y of [780, 1380]) line(c, [[x - 30, y], [x + 30, y]], '#ffc04d', 8, 1, false); c.fillStyle = '#ffc04d'; c.font = '900 64px Anton'; c.textAlign = 'center'; c.fillText('25 FT', x, 1100); c.restore(); }
}
function mlSpeed(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1000, 1.0, 0], [[d - .05, [540, 1000, 1.08, 0], d * .8]]), v = 700 + Math.sin(t * 3) * 40;
  mmWall(c, -400, 1500, -300, 2300, '#8a96a8', '#d8d4c8');
  layer(c, cam, .6, () => { for (let i = -2; i < 8; i++) { const x = ((i * 380 - t * v * .5) % 3000 + 3000) % 3000 - 700, h = 420 + hash(i + 3) * 300; cel(c, box(x, 900 - h, 340, h, 4), { base: ML_BRICK[i & 3 & 3][0], shade: ML_BRICK[i & 3][1], light: [-.5, -.8], depth: 8, lw: 6 }); for (let r = 0; r < 3; r++) mlWindow(c, x + 50, 900 - h + 60 + r * 160, 70, 100, false), mlWindow(c, x + 200, 900 - h + 60 + r * 160, 70, 100, false); } });
  layer(c, cam, 1, () => {
    fill(c, box(-400, 1200, 1900, 1000), '#5a5650'); for (let i = 0; i < 14; i++) line(c, [[((i * 260 - t * v) % 3640 + 3640) % 3640 - 700, 1300], [((i * 260 - t * v) % 3640 + 3640) % 3640 - 600, 1300]], '#8a867c', 8, .8, false);
    c.save(); c.translate(700, 1440); c.scale(.78, .78); mlHorse(c, t, 1); c.save(); c.translate(-210, 0); mlCart(c, t, 1); c.restore(); c.restore();
    sbFig(c, 520, 1210, .4, 'sit', 'mlM1', { t, ph: 2, face: 1 });
    const wx = 40 + Math.sin(t * 2) * 12; c.save(); c.translate(wx - 80, 0); fill(c, box(-500, 700, 500, 800), ML_MOL[1]); c.beginPath(); c.moveTo(0, 1500); for (let i = 0; i <= 20; i++) { const y = 700 + i * 40, x = 40 + 40 * Math.sin(i * .9 + t * 8); c.lineTo(x, y); } c.lineTo(0, 700); c.closePath(); c.fillStyle = ML_MOL[0]; c.fill(); c.strokeStyle = '#e0a860'; c.lineWidth = 12; c.beginPath(); for (let i = 0; i <= 20; i++) { const y = 700 + i * 40, x = 40 + 40 * Math.sin(i * .9 + t * 8); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore();
  });
  const a = easeOut(seg(t, T.at('thirty-five') - .1, T.at('thirty-five') + .3)); if (a > 0) { c.save(); c.globalAlpha = a; c.fillStyle = '#ffc04d'; c.font = '900 200px Anton'; c.textAlign = 'center'; c.fillText('35', 540, 420); c.font = '900 70px Anton'; c.fillText('MILES PER HOUR', 540, 500); c.restore(); }
  shade(c, .22);
}
// ---- 2. the tank ---------------------------------------------------------------------------------------------------------
function mlTankLow(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [2100, 6, 80, 300, 3500, 0], [['towers', [2200, -12, 0, 1000, 3900, 0], 1.2], ['holding', [3600, 1, 0, 1000, 3900, 0], 1.3]]));
  const W3 = mlBegin(c, t, cam, { sky: 'grey', tankSt: { leak: [-620, -140, 380, 760] } });
  W3.s(260, 3350, 'watch', { outfit: 'mlM2', face: -1 }); W3.s(-300, 3300, 'watch', { outfit: 'mlM1', face: 1 });
  mdEnd(W3);
  const a = easeOut(seg(t, T.at('two') - .2, T.at('two') + .4)) * (1 - seg(t, d - .35, d - .05)); if (a > 0) { c.save(); c.globalAlpha = a; c.fillStyle = '#ffc04d'; c.textAlign = 'center'; c.font = '900 120px Anton'; c.fillText('2,300,000', 540, 330); c.font = '900 64px Anton'; c.fillText('GALLONS OF MOLASSES', 540, 410); c.restore(); }
}
function mlSeam(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 620, 1.3, 0], [['constantly', [540, 1480, 1.25, 0], 1.0]]);
  mmWall(c, -400, 1500, -300, 2300, '#2a1c14', '#120a06');
  layer(c, cam, 1, () => {
    mlTankPlates(c, -300, 100, 1680, 1500, { cols: 3, rows: 4, leak: [200, 540, 880], leakT: t });
    fill(c, box(-400, 1600, 1900, 500), '#3a3430'); fill(c, oval(540, 1640, 520, 70), ML_MOL[1], .95); fill(c, oval(500, 1630, 300, 24), '#c88a48', .3);
    const dr = (t * 1.8) % 1; fill(c, oval(540, 1560 + dr * 70, 8, 14), ML_MOL[0], 1 - dr * .3);
    sbFig(c, 820, 1700, .62, 'kneel', 'mdM0', { t, ph: 2, face: -1 }); cel(c, box(740, 1650, 70, 60, 6), { base: '#8a929c', shade: '#464c54', light: [-.5, -.8], depth: 4, lw: 4 });
    sbFig(c, 230, 1700, .6, 'kneel', 'mdW1', { t, ph: 3, face: 1 });
  });
  shade(c, .3);
}
function mlPaint(c, t, d, T) {
  const k = ease(seg(t, T.at('paints') - .1, T.at('brown') + .5)), cam = mmCam(t, T, d, [540, 960, 1.0, 0], [['hide', [540, 900, 1.25, 0], .7]]);
  mmWall(c, -400, 1500, -300, 2300, '#6a7c94', '#8a867c');
  layer(c, cam, 1, () => {
    mlTankPlates(c, -200, 160, 1480, 1500, { cols: 4, rows: 4, paint: k, leak: [160, 480, 820, 1140], leakT: t * (1 - k) });
    cel(c, box(560, 700, 30, 1100, 4), { base: '#c8a468', shade: '#8a6a38', light: [-.5, -.8], depth: 4, lw: 4 }); cel(c, box(700, 700, 30, 1100, 4), { base: '#c8a468', shade: '#8a6a38', light: [-.5, -.8], depth: 4, lw: 4 }); for (let y = 780; y < 1800; y += 110) line(c, [[560, y], [730, y]], '#8a6a38', 8, 1, false);
    const r = sbP('hammer', t, { ph: 1 }), hx = 320 + 520 * k; sbFig(c, 645, 1500, 1.0, 'argue', 'mlM2', { t, ph: 1, face: -1 });
    cel(c, box(600, 1050, 170, 40, 6), { base: '#6a4026', shade: '#301a0e', light: [-.5, -.8], depth: 4, lw: 4 });
  });
  const a = easeOut(seg(t, T.at('hide') - .1, T.at('hide') + .3)); if (a > 0) { c.save(); c.globalAlpha = a; c.fillStyle = '#ffc04d'; c.font = '900 90px Anton'; c.textAlign = 'center'; c.fillText('PAINTED BROWN', 540, 300); c.restore(); }
  shade(c, .2);
}
// ---- 3. warm weather, groans, rivets ------------------------------------------------------------------------------------------------
function mlWarm(c, t, d, T) {
  const u = ease(seg(t, T.at('weather') - .3, T.at('warm') + .3)), cam = mmCam(t, T, d, [540, 1250, 1.2, 0], [['warm', [540, 760, 1.35, 0], 1.0]]);
  mmWall(c, -400, 1500, -300, 2300, '#7a8ea8', '#f0d8a8');
  layer(c, cam, .7, () => { glow(c, 820, 360, 520 + u * 200, '255,220,150', .3 + u * .6); fill(c, circle(820, 360, 90), '#fff2c8', .4 + u * .6); });
  layer(c, cam, 1, () => {
    cel(c, box(470, 540, 140, 1000, 70), { base: '#e8e8e0', shade: '#a0a098', light: [-.5, -.8], depth: 8, lw: 8 }); fill(c, box(520, 1470 - u * 760, 40, u * 760 + 20), '#e8402a'); fill(c, circle(540, 1530, 62), '#e8402a');
    for (let i = 0; i < 9; i++) { const y = 600 + i * 100; line(c, [[620, y], [650 + (i % 2) * 20, y]], '#8a867c', 5, 1, false); }
    c.fillStyle = '#1a1a1a'; c.font = '900 130px Anton'; c.textAlign = 'center'; c.fillText(Math.round(lerp(2, 41, u)) + '°F', 540, 400);
    fill(c, box(-400, 1700, 1900, 500), '#7c7c78'); for (let i = 0; i < 6; i++) fill(c, oval(120 + i * 180, 1780, 120 * (1 - u * .85), 24 * (1 - u * .85)), '#eef4fa', .9);
    for (let i = 0; i < 10; i++) { const x = 100 + i * 100, y = 1700 + ((t * 40 + i * 70) % 200); fill(c, oval(x, y, 4, 8), '#a8d8ff', u * .7); }
  });
  shade(c, .25);
}
function mlGroan(c, t, d, T) {
  const gr = ease(seg(t, T.at('groans') - .5, d)), cam = mmCam(t, T, d, [540, 960, 1.0, 0], [[d - .05, [540, 900, 1.3, 0], d * .8]]);
  mmWall(c, -400, 1500, -300, 2300, '#6a7c94', '#8a867c');
  sbShake(c, t, 1 + gr * 5, () => layer(c, cam, 1, () => {
    mlTankPlates(c, -300, 160, 1680, 1500, { cols: 4, rows: 4, bulge: 60 * gr, leak: [160, 520, 880, 1240], leakT: t });
    for (let i = 0; i < 5; i++) { const x = 140 + i * 280, y = 300 + hash(i) * 900; line(c, [[x, y], [x + 40, y + 80 * gr], [x - 10, y + 160 * gr]], '#14100c', 6, gr, false); }
    for (let k = 0; k < 4; k++) { const u = (t * 1.4 + k * .25) % 1; c.strokeStyle = `rgba(255,255,255,${.5 * (1 - u) * gr})`; c.lineWidth = 5; c.beginPath(); c.arc(540, 900, 60 + u * 360, 0, TAU); c.stroke(); }
  }));
  shade(c, .3);
}
function mlRivet(c, t, d, T) {
  const sh = T.at('shoot'), pop = sh - .15, fl = Math.max(0, t - pop), cam = mmCam(t, T, d, [540, 960, 1.55, 0], [['shoot', [900, 960, 1.15, 0], .5], ['bullets', [1200, 960, 1.1, 0], .5]]);
  mmWall(c, -400, 2200, -300, 2300, '#4a3a2c', '#241a12');
  layer(c, cam, 1, () => {
    mlTankPlates(c, -200, 300, 760, 1300, { cols: 2, rows: 3, pop: [1, 0, 2], popT: fl > 0 ? 1 : 0, leak: [100, 300], leakT: t });
    fill(c, box(560, 300, 1600, 1300), '#a8553f'); for (let y = 300; y < 1600; y += 40) line(c, [[560, y], [2160, y]], '#7e3c2c', 3, .8, false); for (let x = 600; x < 2160; x += 120) for (let y = 300; y < 1600; y += 80) line(c, [[x + (y % 160 ? 0 : 60), y], [x + (y % 160 ? 0 : 60), y + 40]], '#7e3c2c', 3, .7, false);
    for (let i = 0; i < 4; i++) { const t0 = pop + i * .22, u = t - t0; if (u < 0) continue; const x = 300 + u * 3200, y = 960 + (i - 1.5) * 90 - u * 40; if (x < 2000) { line(c, [[x - 300, y], [x, y]], '#ffe8b0', 8, .6, false); fill(c, circle(x, y, 18), '#c89a62'); } else { fill(c, circle(2000 + i * 8, 960 + (i - 1.5) * 90, 14), '#14100c'); for (let k = 0; k < 6; k++) fill(c, circle(2000 + Math.cos(k) * 40 * Math.min(1, (u - .5)), 960 + (i - 1.5) * 90 + Math.sin(k) * 40, 5), '#c8b898', .6); } }
  });
  if (fl > 0 && fl < .2) fill(c, box(-50, -50, 1200, 2100), '#ffffff', .25 * (1 - fl / .2));
  shade(c, .3);
}
// ---- 4. the burst --------------------------------------------------------------------------------------------------------------
function mlBurst(c, t, d, T) {
  const bu = T.at('bursts'), b = ease(seg(t, bu - .05, bu + 1.0)), cam = mmCam(t, T, d, [540, 960, 1.0, 0], [[d - .05, [540, 1000, 1.15, 0], d * .8]]);
  mmWall(c, -400, 1500, -300, 2300, '#6a7c94', '#8a867c');
  sbShake(c, t, 1 + (b > 0 && b < .6 ? 14 * (1 - b) : 0), () => layer(c, cam, 1, () => {
    fill(c, box(-400, 1700, 1900, 500), '#7c7c78');
    c.save(); c.translate(540, 1700); c.scale(.46, .46); mlTankDraw(c, { burst: b, bulge: 40, leakT: t }); c.restore();
    if (b > 0) { c.save(); c.translate(540, 1700); const h = 1150 * Math.min(1, b * 1.6); c.beginPath(); c.moveTo(-120 - b * 380, 0); for (let i = 0; i <= 14; i++) c.lineTo(-120 - b * 380 + i * (240 + b * 760) / 14, -h * (.6 + .4 * Math.sin(i * 1.3 + t * 9))); c.lineTo(120 + b * 380, 0); c.closePath(); c.fillStyle = ML_MOL[0]; c.fill(); c.strokeStyle = '#e0a860'; c.lineWidth = 10; c.stroke(); c.restore(); }
  }));
  fill(c, box(-50, -50, 1200, 2100), '#ffffff', Math.max(0, 1 - Math.abs(t - bu - .05) * 6) * .6);
  shade(c, .22);
}
function mlWall3(c, t, d, T) {
  const zf = lerp(3200, 800, ease(t / d)), cam = p3cam(t, mmKeys(T, d, [1500, 4, 0, 420, 1500, 0], [[d - .05, [1400, 5, 0, 430, 1300, 0], d * .9]]));
  const W3 = mlBegin(c, t, cam, { sky: 'grey', flood: zf, tank: false, gap: [900, 5400] });
  mlWave(W3, zf, 1000);
  for (let i = 0; i < 5; i++) W3.s(-300 + i * 150, zf - 220 - i * 130, 'march', { outfit: ['mlM0', 'mdW1', 'mlM1', 'mdW3', 'mlM2'][i], face: -1, wph: t * 3 + i * .4 });
  W3.prop(260, zf + 500, g => { g.rotate(Math.sin(t * 4) * .06); mlHorse(g, t, .6); }, .5);
  mdEnd(W3);
}
function mlCrush(c, t, d, T) {
  const k = ease(seg(t, T.at('crushing') - .2, T.at('houses') + .9)), cam = mmCam(t, T, d, [540, 1000, 1.0, 0], [['houses', [540, 1040, 1.12, 0], .5]]);
  mmWall(c, -400, 1500, -300, 2300, '#7a8ea8', '#a8a498');
  layer(c, cam, 1, () => {
    fill(c, box(-400, 1620, 1900, 500), '#4a4640');
    c.save(); c.translate(540, 1620); c.rotate(k * 1.25); c.translate(0, k * 40); c.scale(.82, .82); mlHouse(c); c.restore();
    for (let i = 0; i < 16; i++) { const a = hash(i) * 3 + k * 8, r = k * (200 + hash(i + 1) * 500); if (k > .1) fill(c, box(540 + Math.cos(a) * r * 1.2, 1300 - Math.abs(Math.sin(a)) * r - 40, 26, 14), '#a8553f', 1 - k * .5); }
    const w = k * 1300, x0 = -400 + w * 1.15; c.beginPath(); c.moveTo(-500, 1640); for (let i = 0; i <= 18; i++) c.lineTo(x0 - 300 + (i % 2) * 20, 1640 - (i * 52) * (1 + .1 * Math.sin(t * 8))); c.lineTo(-500, 700); c.closePath(); c.fillStyle = ML_MOL[0]; c.fill(); fill(c, box(-500, 1640, 1900, 500), ML_MOL[1], k > .02 ? 1 : 0);
  });
  shade(c, .25);
}
function mlRail(c, t, d, T) {
  const k = ease(seg(t, T.at('ripping') - .1, T.at('apart') + .8)), cam = mmCam(t, T, d, [540, 780, 1.0, 0], [['apart', [540, 1100, 1.15, 0], .7]]);
  mmWall(c, -400, 1500, -300, 2300, '#7a8ea8', '#a8a498');
  layer(c, cam, 1, () => {
    fill(c, box(-400, 1620, 1900, 500), '#4a4640'); fill(c, oval(540, 1640, 700, 36), '#0a0c1a', .3);
    for (const x of [140, 540, 940]) { fill(c, oval(x + 110, 1630, 130, 16), '#0a0c1a', .35); c.save(); c.translate(0, 1620); mlTrestle(c, x, k * (x < 540 ? -.2 : x > 540 ? .3 : .08), 800); c.restore(); }
    c.save(); c.translate(540 + k * 40, 1620 - 830 + k * 150); c.rotate(k * .08); mlElTrain(c, t, { k, run: 0 }); c.restore();
    const w = lerp(-300, 1500, ease(seg(t, T.at('ripping') - .5, d))); c.beginPath(); c.moveTo(-500, 1640); for (let i = 0; i <= 14; i++) c.lineTo(w - 200 + (i % 2) * 20, 1640 - i * 40 - 20 * Math.sin(t * 8 + i)); c.lineTo(-500, 1100); c.closePath(); c.fillStyle = ML_MOL[0]; c.fill(); c.strokeStyle = '#e0a860'; c.lineWidth = 8; c.stroke();
  });
  shade(c, .25);
}
// ---- 5. after --------------------------------------------------------------------------------------------------------------------
function mlRescue(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [1150, 4, 0, 330, 1400, 0], [[d - .05, [950, 4, 0, 340, 1400, 0], d * .95]]));
  const W3 = mlBegin(c, t, cam, { sky: 'grey', flood: -400, tank: false, gap: [900, 5400] });
  for (let i = 0; i < 4; i++) W3.s(-330 + i * 220, 1400 + (i % 2) * 90, 'tired', { outfit: ['mlFire', 'mlM0', 'mlFire', 'mlM1'][i], face: i % 2 ? -1 : 1, lift: -16, sc: .7 });
  W3.s(480, 1150, 'kneel', { outfit: 'mdW2', face: -1, sc: .7 });
  mdEnd(W3);
}
function mlThick(c, t, d, T) {
  const k = ease(seg(t, T.at('cold') - .1, T.at('thick') + .8)), cam = mmCam(t, T, d, [540, 900, 1.0, 0], [['thick', [540, 1150, 1.4, 0], .8]]);
  mmWall(c, -400, 1500, -300, 2300, '#3a3a44', '#1a1a20');
  layer(c, cam, 1, () => {
    fill(c, box(-400, 1300, 1900, 900), ML_MOL[1]); for (let i = 0; i < 14; i++) fill(c, oval(100 + i * 70, 1320 + (i % 3) * 20, 60, 8), '#d89a52', .3);
    const lift = k * 330;
    for (let i = 0; i < 7; i++) { const x = 440 + i * 30; c.beginPath(); c.moveTo(x, 1300); c.quadraticCurveTo(x + Math.sin(i + t * 2) * 6, 1300 - lift * .5, 460 + i * 24, 1300 - lift); c.strokeStyle = ML_MOL[0]; c.lineWidth = 9 - Math.abs(i - 3); c.stroke(); }
    c.save(); c.translate(540, 1300 - lift); c.rotate(-.1 * k); cel(c, smooth([[-130, -470], [90, -470], [100, -140], [230, -80], [220, 0], [-150, 0], [-140, -140]]), { base: '#2a2220', shade: '#120e0c', light: [-.5, -.8], depth: 10, lw: 7 }); cel(c, box(-140, -560, 220, 120, 10), { base: '#2a2a34', shade: '#14141c', light: [-.5, -.8], depth: 6, lw: 5 }); c.restore();
    fill(c, oval(540, 1308, 200, 20), ML_MOL[0], .95);
    sbFig(c, 160, 1500, 1.0, 'kneel', 'mlFire', { t, ph: 1, face: 1 }); c.save(); c.translate(0, 0); c.restore();
  });
  const a = easeOut(seg(t, T.at('glue') - .1, T.at('glue') + .3)); if (a > 0) { c.save(); c.globalAlpha = a; c.fillStyle = '#ffc04d'; c.font = '900 110px Anton'; c.textAlign = 'center'; c.fillText('THICK AS GLUE', 540, 360); c.restore(); }
  shade(c, .3);
}
function mlTally(c, t, d, T) {
  const t0 = T.at('Twenty-one') + .1, n = Math.min(21, Math.floor(Math.max(0, t - t0) / ((T.at('die') - T.at('Twenty-one') + .2) / 21))), cam = mmCam(t, T, d, [540, 960, 1.0, 0], [[d - .05, [540, 900, 1.2, 0], d * .9]]);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#0a0c1a'], [1, '#04050a']]); c.fillRect(0, 0, W, H);
  layer(c, cam, 1, () => {
    for (let i = 0; i < 21; i++) { const r = Math.floor(i / 7), k = i % 7, x = 150 + k * 130, y = 760 + r * 280, on = i < n; cel(c, box(x - 20, y, 40, 150, 6), { base: '#e8e0c8', shade: '#a09878', light: [-.5, -.8], depth: 4, lw: 4 }); if (on) { glow(c, x, y - 30, 120, '255,190,90', .7); const fl = Math.sin(t * 9 + i) * 4; fill(c, oval(x + fl * .3, y - 22, 12, 28), '#ffb040'); fill(c, oval(x + fl * .3, y - 16, 6, 16), '#fff0b0'); } }
    c.fillStyle = '#ffffff'; c.font = '900 300px Anton'; c.textAlign = 'center'; c.fillText(String(n), 540, 560);
  });
  shade(c, .3);
}
// ---- 6. the court ----------------------------------------------------------------------------------------------------------------
function mlBlame(c, t, d, T) {
  const cam = mmCam(t, T, d, [330, 1000, 1.25, 0], [['anarchists', [800, 960, 1.3, 0], .8]]);
  mmWall(c, -400, 1500, -300, 2300, '#3a2c24', '#1a120e');
  layer(c, cam, 1, () => {
    for (let x = -300; x < 1500; x += 200) line(c, [[x, 0], [x, 1700]], '#2a1c14', 12, 1, false);
    sbFig(c, 300, 1590, 1.2, 'argue', 'mlBoss', { t, ph: 2, face: 1 });
    const a = easeOut(seg(t, T.at('anarchists') - .5, T.at('anarchists') + .2)); mlNewsHead(c, 830, 960 + (1 - a) * 200, 560, 700, 'ANARCHISTS!', .06 * a);
  });
  shade(c, .3);
}
function mlCourt(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1000, 1.25, 0], [['company#2', [180, 1050, 1.3, 0], .8]]), gv = Math.max(0, Math.sin((t - T.at('court')) * 7)) * seg(t, T.at('court') - .1, T.at('court') + .9);
  mmWall(c, -400, 1500, -300, 2300, '#4a3220', '#20140a');
  layer(c, cam, 1, () => {
    for (let x = -300; x < 1500; x += 180) cel(c, box(x, 100, 160, 1200, 4), { base: '#5a3a22', shade: '#2e1c0e', light: [-.5, -.8], depth: 6, lw: 5 });
    cel(c, box(240, 1180, 600, 420, 6), { base: '#6a4426', shade: '#32200e', light: [-.5, -.8], depth: 10, lw: 7 });
    sbFig(c, 540, 1590, 1.1, 'slam', 'mlJudge', { t, ph: 1, face: 1 });
    cel(c, box(240, 1180, 600, 60, 6), { base: '#7a5230', shade: '#3a2410', light: [-.5, -.8], depth: 6, lw: 5 });
    c.save(); c.translate(780, 1170 - gv * 90); c.rotate(-gv * .6); cel(c, box(-8, -80, 16, 90, 3), { base: '#8a5a2a', shade: '#4a2e12', light: [-.5, -.8], depth: 3, lw: 3 }); cel(c, box(-40, -110, 80, 38, 6), { base: '#8a5a2a', shade: '#4a2e12', light: [-.5, -.8], depth: 4, lw: 4 }); c.restore();
    cel(c, box(-60, 1480, 300, 100, 6), { base: '#5a3a22', shade: '#2e1c0e', light: [-.5, -.8], depth: 6, lw: 5 }); sbFig(c, 90, 1590, .8, 'tired', 'mlBoss', { t, ph: 3, face: 1 });
  });
  shade(c, .3);
}
function mlRules(c, t, d, T) {
  const st = T.at('rules'), s = easeOut(seg(t, st - .1, st + .2)), cam = mmCam(t, T, d, [540, 960, 1.0, 0], [[d - .05, [540, 920, 1.15, 0], d * .9]]);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#1c3a6a'], [1, '#0a1a38']]); c.fillRect(0, 0, W, H);
  layer(c, cam, 1, () => {
    for (let x = -400; x < 1500; x += 60) line(c, [[x, -300], [x, 2300]], '#3a62a0', 2, .4, false); for (let y = -300; y < 2300; y += 60) line(c, [[-400, y], [1500, y]], '#3a62a0', 2, .4, false);
    c.save(); c.translate(540, 640); c.scale(.28, .28); c.globalAlpha = .9; const o = { paint: 1, leak: [] }; c.strokeStyle = '#d8ecff'; c.lineWidth = 12; c.strokeRect(-1000, -1920, 2000, 1920); for (let r = 1; r < 4; r++) line(c, [[-1000, -r * 480], [1000, -r * 480]], '#d8ecff', 8, 1, false); for (let k = -2; k <= 2; k++) line(c, [[k * 330, 0], [k * 330, -1920]], '#d8ecff', 6, .7, false); c.restore();
    c.fillStyle = '#d8ecff'; c.font = '700 54px Courier New, monospace'; c.textAlign = 'center'; c.fillText('BUILDING CODE', 540, 1080); c.font = '700 40px Courier New, monospace'; ['1  PLANS CHECKED', '2  ENGINEERS SIGN', '3  TANKS TESTED'].forEach((s2, i) => c.fillText(s2, 540, 1160 + i * 70));
    if (s > 0) { c.save(); c.translate(540, 840); c.rotate(-.18); c.scale(2.2 - 1.2 * s, 2.2 - 1.2 * s); c.globalAlpha = s; c.strokeStyle = '#e83a3a'; c.lineWidth = 14; c.strokeRect(-330, -100, 660, 200); c.fillStyle = '#e83a3a'; c.font = '900 150px Anton'; c.fillText('NEW RULES', 0, 50); c.restore(); }
  });
  shade(c, .25);
}
// ---- 7. today ---------------------------------------------------------------------------------------------------------------------
function mlSign(c, t, d, T) {
  const sg = T.at('sign'), pl = T.at('plan'), u = seg(t, sg - .1, sg + .8), cam = mmCam(t, T, d, [540, 960, 1.0, 0], [['sign', [540, 1100, 1.35, 0], .7]]);
  mmWall(c, -400, 1500, -300, 2300, '#4a3a2c', '#20160e');
  layer(c, cam, 1, () => {
    sbCU(c, t, { x: 540, y: 620, s: 2.3, mode: 'arms', outfit: 'mlEng', face: 1, tilt: .04 });
    cel(c, box(40, 1060, 1000, 700, 6), { base: '#e8e4d0', shade: '#aaa488', light: [-.5, -.8], depth: 10, lw: 7 });
    for (let k = 1; k < 5; k++) line(c, [[90, 1060 + k * 120], [990, 1060 + k * 120]], '#5a7aa8', 4, .8, false); c.save(); c.translate(540, 1300); c.scale(.2, .2); c.strokeStyle = '#2a4a7a'; c.lineWidth = 14; c.strokeRect(-1000, -1000, 2000, 1000); c.restore();
    line(c, [[160, 1700], [160 + u * 560, 1700 - Math.sin(u * 14) * 22]], '#14305a', 9, 1, false);
    const px = 160 + u * 560, py = 1700 - Math.sin(u * 14) * 22; line(c, [[px, py], [px + 120, py - 240]], '#1a1a1a', 14, 1, false); fill(c, circle(px, py, 8), '#1a1a1a'); cel(c, circle(px + 150, py - 270, 56), { base: SK0, shade: '#b8795e', light: [-.5, -.8], depth: 6, lw: 5 });
    const a = easeOut(seg(t, pl - .1, pl + .2)); if (a > 0) { c.save(); c.translate(780, 1400); c.rotate(-.16); c.scale(2 - a, 2 - a); c.globalAlpha = a; c.strokeStyle = '#2a8a4a'; c.lineWidth = 12; c.strokeRect(-250, -80, 500, 160); c.fillStyle = '#2a8a4a'; c.font = '900 100px Anton'; c.textAlign = 'center'; c.fillText('APPROVED', 0, 36); c.restore(); }
  });
  shade(c, .25);
}
const SK0 = '#e6b896';
function mlSweet(c, t, d, T) {
  const cam = p3cam(t, mmKeys(T, d, [2600, 5, 0, 700, 2400, 8], [['smells', [1500, 8, 0, 100, 1700, 0], 1.2]]));
  const W3 = mlBegin(c, t, cam, { sky: 'hot', tank: false, sunUp: .35, lit: true });
  W3.s(-300, 1600, 'march', { outfit: 'mlM0', face: 1, wph: t * .5 }); W3.s(280, 2000, 'march', { outfit: 'mdW0', face: -1, wph: t * .45 }); W3.s(-100, 2600, 'watch', { outfit: 'mlM2', face: 1 });
  mdEnd(W3);
  for (let i = 0; i < 14; i++) { const u = ((t * .35 + i / 14) % 1), x = 540 + Math.sin(u * 8 + i) * (60 + u * 160) + (hash(i) - .5) * 220, y = 1500 - u * 900; fill(c, circle(x, y, 22 + u * 40), '#d89a52', .22 * (1 - u) * seg(t, T.at('smells') - 1.5, T.at('smells') - .5)); }
  c.fillStyle = vgrad(c, 1180, 1920, [[0, 'rgba(4,6,14,0)'], [.4, 'rgba(4,6,14,.78)'], [1, 'rgba(4,6,14,.6)']]); c.fillRect(0, 1180, W, 740);
  endCard(c, t, d, T);
}
{
  const bed = (T, d, g = .08) => [['wash', 0, g, 0, d]];
  Object.assign(SHOT_LIBRARY, {
    mlStreet: { draw: mlStreet, cues: (T, d) => [['wash', 0, .1, 0, d], ['rise', 0, .06, 0, d], ['clunk', T.at('wave') - .3, .1]] },
    mlWaveRuler: { draw: mlWaveRuler, cues: (T, d) => [['rise', 0, .1, 0, d], ['heart', T.at('twenty-five'), .12, 0, 1.4], ['wash', 0, .1, 0, d]] },
    mlSpeed: { draw: mlSpeed, cues: (T, d) => [['step', .1, .12], ['step', .35, .12], ['step', .6, .12], ['step', .85, .12], ['step', 1.1, .12], ['whoosh', T.at('thirty-five'), .14], ['wash', 0, .08, 0, d]] },
    mlTankLow: { draw: mlTankLow, cues: (T, d) => [['wash', 0, .1, 0, d], ['creak', T.at('towers'), .12], ['clunk', T.at('two'), .1]] },
    mlSeam: { draw: mlSeam, cues: (T, d) => [['drip', .2, .12], ['drip', .8, .12], ['drip', 1.3, .12], ['wash', 0, .08, 0, d]] },
    mlPaint: { draw: mlPaint, cues: (T, d) => [['scratch', T.at('paints'), .1, 0, 1.2], ['wash', 0, .08, 0, d]] },
    mlWarm: { draw: mlWarm, cues: (T, d) => [['shimmer', T.at('warm') - .3, .1], ['drip', .4, .1], ['drip', 1.1, .1], ['wash', 0, .08, 0, d]] },
    mlGroan: { draw: mlGroan, cues: (T, d) => [['creak', .1, .16], ['creak', .6, .16], ['heart', .3, .12, 0, d - .3], ['wash', 0, .08, 0, d]] },
    mlRivet: { draw: mlRivet, cues: (T, d) => [['hit', T.at('shoot') - .15, .22], ['whoosh', T.at('shoot') - .1, .14], ['hit', T.at('shoot') + .1, .14], ['thud', T.at('shoot') + .3, .12], ['wash', 0, .08, 0, d]] },
    mlBurst: { draw: mlBurst, cues: (T, d) => [['thunder', T.at('bursts'), .3], ['crash', T.at('bursts') + .1, .2], ['wash', T.at('bursts'), .14, 0, d - 1.3]] },
    mlWall3: { draw: mlWall3, cues: (T, d) => [['wash', 0, .16, 0, d], ['rise', 0, .12, 0, d], ['thud', T.at('wall'), .18]] },
    mlCrush: { draw: mlCrush, cues: (T, d) => [['crash', T.at('crushing'), .22], ['thud', T.at('houses') + .4, .16], ['wash', 0, .1, 0, d]] },
    mlRail: { draw: mlRail, cues: (T, d) => [['creak', T.at('ripping'), .16], ['crash', T.at('apart'), .22], ['wash', 0, .1, 0, d]] },
    mlRescue: { draw: mlRescue, cues: (T, d) => [['splash', .3, .1], ['splash', 1.1, .1], ['wash', 0, .08, 0, d]] },
    mlThick: { draw: mlThick, cues: (T, d) => [['pour', T.at('thick'), .1, 0, 1.0], ['clunk', T.at('thick') + .6, .1], ['wash', 0, .08, 0, d]] },
    mlTally: { draw: mlTally, cues: (T, d) => [['heart', T.at('Twenty-one'), .12, 0, d - 1], ['shimmer', T.at('Twenty-one'), .12], ['wash', 0, .08, 0, d]] },
    mlBlame: { draw: mlBlame, cues: (T, d) => [['thud', T.at('anarchists') - .2, .14], ['wash', 0, .08, 0, d]] },
    mlCourt: { draw: mlCourt, cues: (T, d) => [['wood', T.at('court') + .15, .22], ['wood', T.at('court') + .5, .22], ['wash', 0, .08, 0, d]] },
    mlRules: { draw: mlRules, cues: (T, d) => [['hit', T.at('rules'), .28], ['wash', 0, .08, 0, d]] },
    mlSign: { draw: mlSign, cues: (T, d) => [['scratch', T.at('sign'), .1, 0, 1.0], ['hit', T.at('plan'), .2], ['wash', 0, .08, 0, d]] },
    mlSweet: { draw: mlSweet, endCard: true, cues: (T, d) => [['wash', 0, .08, 0, d], ['birds', 0, .08, 0, d], ['shimmer', T.at('smells'), .12], ['hit', T.at(T.p.after), .2]] }
  });
}
