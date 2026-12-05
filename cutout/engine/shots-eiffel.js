// Shot library, Eiffel Tower set: Paris 1925 and the man who sold the tower.
// Original art. Characters are inventions for the story, not likenesses. The tower
// is drawn in daylight and dusk from its 1889 ironwork.
'use strict';
Object.assign(CAST, {
  lustig: { skin: ['#dfa780', '#b06f52', '#7a4232'], hair: ['#241a1c', '#0e090c'], style: 'slick', moustache: 'pencil', iris: ['#8fd0a8', '#1f5a48'], jaw: -.5, coat: ['#2d3a52', '#161d2c'], stripe: '#8ea0c4', tie: ['#8a2630', '#4c0e16'], square: '#a83028', hat: ['#3a3440', '#1c1822', '#7a2a2a'] },
  inmate: { skin: ['#d2a084', '#a06a56', '#6c3c30'], hair: ['#3a3032', '#1a1416'], style: 'slick', moustache: 'pencil', stubble: true, iris: ['#8fd0a8', '#1f5a48'], jaw: -.5, coat: ['#7c848a', '#454b52'], tie: null },
  poisson: { skin: ['#eab494', '#c07c64', '#8a4c3c'], hair: ['#7a4c2c', '#442614'], style: 'curly', moustache: 'trim', glasses: true, iris: ['#9a7040', '#3a2410'], jaw: .7, coat: ['#6a5030', '#3a2a16'], tie: ['#2c5a4a', '#143228'], bow: true, phase: 1 },
  dealer1: { skin: ['#d99c74', '#a86848', '#72402a'], hair: ['#8c8884', '#55524e'], style: 'bald', moustache: 'walrus', iris: ['#7aa6c8', '#1e3c58'], jaw: .9, coat: ['#3c3c42', '#1e1e24'], tie: ['#40305a', '#201634'], phase: 2 },
  dealer2: { skin: ['#b9805c', '#865236', '#54301e'], hair: ['#1e1612', '#0a0604'], style: 'crop', moustache: null, iris: ['#7a5030', '#241408'], jaw: .1, coat: ['#4a5a48', '#27332a'], tie: ['#8a6a24', '#4c380c'], phase: .6 },
  dealer3: { skin: ['#e8b896', '#bc8066', '#865040'], hair: ['#b06a30', '#6c3a14'], style: 'crop', moustache: 'trim', glasses: false, iris: ['#6a9a60', '#1e3a18'], jaw: -.3, stubble: true, coat: ['#55303a', '#2e161e'], tie: ['#2c4a6a', '#122638'], phase: 1.7 },
  agent: { skin: ['#d99c74', '#a86848', '#72402a'], hair: ['#4a2c18', '#24140a'], style: 'crop', moustache: 'walrus', iris: ['#8aa0b0', '#25343e'], jaw: 1, coat: ['#1f2c48', '#0e1628'], tie: null, cap: ['#22304e', '#0f1830'], stubble: true, phase: .3 }
});
const efSuit = (coat, extra) => Object.assign({
  coat, legs: [coat[0], coat[1]], boot: ['#1e1614', '#0a0706'], cap: null, hair: ['#241a1c', '#0e090c'], scarf: null, style: 'suit', beard: null, skin: PALE, eye: '#3d5160', tie: '#8a2630'
}, extra);
Object.assign(OUTFITS, {
  efLustig: efSuit(['#2d3a52', '#161d2c'], { fedora: ['#3a3440', '#1c1822', '#8a2a2a'], pencil: true, eye: '#2f7a5c' }),
  efLustigBare: efSuit(['#2d3a52', '#161d2c'], { bare: true, pencil: true, eye: '#2f7a5c' }),
  efPoisson: efSuit(['#6a5030', '#3a2a16'], { glasses: true, hair: ['#7a4c2c', '#442614'], beard: 'moustache', tie: '#2c5a4a' }),
  efDealer1: efSuit(['#3c3c42', '#1e1e24'], { hair: ['#8c8884', '#55524e'], beard: 'moustache', tie: '#40305a' }),
  efDealer2: efSuit(['#4a5a48', '#27332a'], { skin: ['#b9805c', '#865236'], hair: ['#1e1612', '#0a0604'], bare: true, tie: '#8a6a24' }),
  efDealer3: efSuit(['#55303a', '#2e161e'], { fedora: ['#5a4430', '#2e2014', '#241810'], hair: ['#b06a30', '#6c3a14'], tie: '#2c4a6a' }),
  efDoorman: efSuit(['#5a1e22', '#330c10'], { peaked: ['#5a1e22', '#330c10'], tie: '#e8c25a' })
});

// ---- Paris ------------------------------------------------------------------
const EF_LOOK = { dusk: RO.dusk.look, day: RO.day.look, dawn: RO.dawn.look, night: RO.night.look, grey: RO.grey.look };
// the 1889 iron tower: base centre (x, y), height h
function efTower(c, x, y, h, color = '#3a2634', o = {}) {
  const P = [[0, .215], [.095, .152], [.19, .108], [.285, .077], [.38, .056], [.56, .031], [.75, .018], [.91, .0115]];
  const wAt = u => { let i = 0; while (i < P.length - 2 && u > P[i + 1][0]) i++; return lerp(P[i][1], P[i + 1][1], seg(u, P[i][0], P[i + 1][0])) * h; };
  const gap = u => u < .38 ? lerp(.145, .016, u / .38) * h : 0; // open space between the legs
  c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineCap = 'round'; c.lineJoin = 'round';
  const seam = (a, b, lw) => { c.lineWidth = lw; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
  const panel = (u0, u1, l0, r0, l1, r1) => {
    const A = [x + l0, y - u0 * h], B = [x + r0, y - u0 * h], C = [x + r1, y - u1 * h], D = [x + l1, y - u1 * h];
    seam(A, C, h * .0036); seam(B, D, h * .0036); seam(D, C, h * .0042); seam(A, D, h * .0085); seam(B, C, h * .0085);
  };
  for (let u = 0; u < .375;) { const v = Math.min(.38, u + (u < .19 ? .047 : .038)); for (const k of [-1, 1]) panel(u, v, k * wAt(u), k * gap(u), k * wAt(v), k * gap(v)); u = v; }
  for (let u = .38; u < .9;) { const v = Math.min(.91, u + Math.max(.026, wAt(u) / h * 1.2)); panel(u, v, -wAt(u), wAt(u), -wAt(v), wAt(v)); u = v; }
  // platforms
  for (const [u, extra, th] of [[.19, .028, .022], [.38, .02, .017], [.91, .008, .012]]) { const w = wAt(u) + extra * h; c.fillRect(x - w, y - u * h - th * h / 2, w * 2, th * h); c.fillRect(x - w * .92, y - u * h - th * h * 1.2, w * 1.84, th * h * .22); }
  // the great arch under the first floor
  c.lineWidth = h * .012; c.beginPath(); c.moveTo(x - gap(.02), y - h * .02); c.bezierCurveTo(x - gap(.1) * .95, y - h * .185, x + gap(.1) * .95, y - h * .185, x + gap(.02), y - h * .02); c.stroke();
  c.lineWidth = h * .004; c.beginPath(); c.moveTo(x - gap(.04) * .9, y - h * .06); c.bezierCurveTo(x - gap(.1) * .75, y - h * .155, x + gap(.1) * .75, y - h * .155, x + gap(.04) * .9, y - h * .06); c.stroke();
  // cupola and mast
  fill(c, smooth([[x - h * .012, y - h * .915, 1], [x - h * .011, y - h * .945], [x, y - h * .962], [x + h * .011, y - h * .945], [x + h * .012, y - h * .915, 1]]), color);
  seam([x, y - h * .955], [x, y - h], h * .005);
  if (o.flag) { const f = Math.sin(FILM_T * 6) * h * .006; fill(c, poly([[x, y - h], [x + h * .045, y - h * .992 + f], [x, y - h * .978]]), o.flag); }
  c.restore();
}
// a row of Paris roofs: stone fronts, mansards and chimneys
function efRoofs(c, y, o) {
  const { seed = 1, s = 1, stone, shade: sh, roof, lit = .35, x0 = -700, x1 = 1780 } = o, look = o.look || RO.dusk.look;
  for (let x = x0, i = 0; x < x1; i++) {
    const w = (190 + hash(seed + i) * 150) * s, h = (170 + hash(seed + i + 5) * 130) * s;
    for (let k = 0; k < 3; k++) cel(c, box(x + w * (.15 + k * .32), y - h - 150 * s - hash(seed + i + k) * 30 * s, 24 * s, 80 * s, 3), { base: '#8a4a34', shade: '#4a2418', ...look, depth: 8 * s, lw: 3 });
    cel(c, poly([[x - 6, y - h], [x + 22 * s, y - h - 104 * s], [x + w - 22 * s, y - h - 104 * s], [x + w + 6, y - h]]), { base: roof[0], shade: roof[1], ...look, depth: 24 * s, lw: 4 });
    cel(c, box(x, y - h, w, h + 420 * s), { base: stone, shade: sh, ...look, depth: 22 * s, lw: 4 });
    for (const yy of [y - h + 4, y - h * .45]) line(c, [[x, yy], [x + w, yy]], sh, 11 * s, 1, false);
    const cols = Math.max(2, Math.round(w / (72 * s)));
    for (let k = 0; k < cols; k++) {
      const wx = x + (k + .5) * w / cols;
      fill(c, box(wx - 15 * s, y - h - 70 * s, 30 * s, 44 * s, 10 * s), hash(seed + i * 7 + k) < lit ? '#ffd27a' : '#241a2a');
      for (let r = 0; r < 5; r++) { const wy = y - h + 28 * s + r * 90 * s; const on = hash(seed + i * 13 + k * 3 + r) < lit; fill(c, box(wx - 17 * s, wy, 34 * s, 56 * s, 6 * s), on ? '#ffc866' : '#2a2434'); line(c, [[wx, wy + 4], [wx, wy + 52 * s]], on ? '#a8702c' : '#4a4458', 3 * s, .8, false); line(c, [[wx - 22 * s, wy + 62 * s], [wx + 22 * s, wy + 62 * s]], '#1c1018', 5 * s, .8, false); }
    }
    x += w + 4;
  }
}
function efLamp(c, x, y, s, lit) {
  c.save(); c.translate(x, y); c.scale(s, s);
  cel(c, smooth([[-34, 0, 1], [-14, -50], [-10, -600], [10, -600], [14, -50], [34, 0, 1]]), { base: '#1e2a2a', shade: '#0a1212', light: [-.7, -.5], depth: 10, lw: 3 });
  line(c, [[-60, -560], [60, -560]], '#14201f', 9, 1, false);
  const glass = poly([[-40, -680], [40, -680], [24, -602], [-24, -602]]);
  cel(c, glass, { base: lit ? '#ffd98a' : '#8aa0a4', lw: 5 });
  cel(c, poly([[-52, -678], [0, -724], [52, -678]]), { base: '#1e2a2a', lw: 4 });
  if (lit) glow(c, 0, -642, 260, '255,190,90', .55 * flicker(FILM_T + x));
  c.restore();
}
const EF_STONE = {
  dusk: { stone: '#c98e76', shade: '#8a5256', roof: ['#4a4668', '#2a2642'], lit: .45, pave: ['#6a4450', '#241622'], tower: '#33202e' },
  day: { stone: '#e8d4ac', shade: '#b39670', roof: ['#64809a', '#3c5268'], lit: .06, pave: ['#b8a488', '#6a5844'], tower: '#5a4434' },
  dawn: { stone: '#e0a890', shade: '#9a6470', roof: ['#5a567c', '#343250'], lit: .2, pave: ['#8a6470', '#3a2838'], tower: '#4a2e3c' }
};
function efParis(c, cam, t, o, draw) {
  const mood = o.mood || 'dusk', m = RO[mood], q = EF_STONE[mood], hz = o.hz || 1180, tw = o.tower || [540, 1120, 940];
  roSky(c, t, cam, m, o);
  layer(c, cam, .22, () => efTower(c, tw[0], tw[1], tw[2], q.tower, { flag: '#c9302c' }));
  softLayer(c, cam, .32, 1.6, g => efRoofs(g, hz - 40, { seed: 4, s: .45, stone: m.far[0], shade: m.far[1], roof: [m.far[1], m.far[1]], lit: q.lit * .6, look: m.look }));
  layer(c, cam, .42, () => fogBank(c, t, hz - 90, MIST[mood], .2));
  layer(c, cam, .6, () => efRoofs(c, hz + 20, { seed: 31, s: .66, ...q, look: m.look }));
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, hz, 2200, [[0, q.pave[0]], [1, q.pave[1]]]); c.fillRect(-1200, hz, 3500, 1800);
    line(c, [[-1200, hz + 6], [2300, hz + 6]], '#1c1018', 14, .8, false);
    for (let r = 0; r < 12; r++) { const y = hz + 36 + r * r * 8 + r * 28; line(c, [[-900, y], [2000, y]], '#14080e', 3, .35, false); for (let k = 0; k < 26; k++) { const x = -800 + k * (90 + r * 9) + (r % 2) * 50; line(c, [[x, y], [x - 10, y + 30 + r * 14]], '#14080e', 3, .28, false); } }
    efLamp(c, 70, 1500, .98, mood !== 'day'); efLamp(c, 1040, 1420, .86, mood !== 'day');
    if (draw) draw(m);
  });
  lensMotes(c, t, '255,214,160', 10, .3);
}
// soft interior backdrop for close-ups
function efBokeh(c, t, top, bottom, rgb = '255,196,120', seed = 3, n = 26) {
  c.fillStyle = vgrad(c, -100, 2000, [[0, top], [1, bottom]]); c.fillRect(-200, -200, 1500, 2400);
  for (let i = 0; i < n; i++) {
    const x = hash(seed + i) * 1200 - 60 + Math.sin(t * .5 + i) * 14, y = hash(seed + i + 30) * 1400 + 60 - t * 7 * hash(i), r = 18 + hash(seed + i + 60) * 74, a = .1 + hash(seed + i + 90) * .2;
    const g = c.createRadialGradient(x, y, r * .55, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.8, `rgba(${rgb},${a * .75})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
}
// push the lens in (or ease it back) across a close-up
function efPush(c, t, d, z0, z1, cx, cy, draw) {
  const z = lerp(z0, z1, easeOut(t / d) * .55 + (t / d) * .45), x = (noise(FILM_T * .5 + 2) - .5) * 12, y = (noise(FILM_T * .43 + 9) - .5) * 12;
  c.save(); c.translate(cx + x, cy + y); c.scale(z, z); c.translate(-cx, -cy); draw(); c.restore();
}
function efRoom(c, cam, t, draw) { // a panelled salon at the hotel
  layer(c, cam, .55, () => {
    c.fillStyle = vgrad(c, -300, 1500, [[0, '#2a1614'], [.6, '#5c2e24'], [1, '#43201a']]); c.fillRect(-1400, -1000, 3900, 3900);
    for (let x = -480; x < 1600; x += 250) { cel(c, box(x, 500, 200, 640, 8), { base: '#6e3828', shade: '#3a1a12', light: [-.4, -.9], depth: 22, lw: 4 }); c.save(); c.strokeStyle = '#c99a4a'; c.globalAlpha = .55; c.lineWidth = 6; c.stroke(box(x + 28, 532, 144, 576, 6)); c.restore(); }
    // the window, with the tower outside
    const win = box(340, 520, 400, 560, 190); c.save(); c.fillStyle = vgrad(c, 520, 1080, [[0, '#31386a'], [.65, '#c46a64'], [1, '#ffbe78']]); c.fill(win); c.clip(win); efTower(c, 540, 1100, 500, '#2e1a2a'); c.restore();
    c.save(); c.strokeStyle = '#e8c27a'; c.lineWidth = 20; c.stroke(win); c.lineWidth = 10; c.beginPath(); c.moveTo(540, 520); c.lineTo(540, 1080); c.moveTo(340, 800); c.lineTo(740, 800); c.stroke(); c.restore();
    for (const k of [-1, 1]) cel(c, smooth([[540 + k * 330, 420, 1], [540 + k * 170, 430], [540 + k * 216, 700], [540 + k * 190, 900], [540 + k * 250, 1140, 1], [540 + k * 360, 1140, 1]]), { base: '#8a1e26', shade: '#4a0a12', light: [-.4, -.9], depth: 40, lw: 5 });
  });
  layer(c, cam, .8, () => { // chandelier
    line(c, [[540, -200], [540, 300]], '#c99a4a', 10, 1, false);
    for (const [w, y] of [[250, 360], [150, 300]]) { line(c, [[540 - w, y - 30], [540 - w * .5, y + 34], [540, y + 44], [540 + w * .5, y + 34], [540 + w, y - 30]], '#e8c27a', 12); for (let i = -3; i <= 3; i++) { const x = 540 + i * w / 3, yy = y + 36 - Math.abs(i) * Math.abs(i) * 7; fill(c, box(x - 6, yy - 52, 12, 40, 4), '#f6ecd6'); glow(c, x, yy - 62, 70, '255,200,110', .6 * flicker(t * 1.3 + i + w)); fill(c, oval(x, yy - 64, 7, 13), '#ffe9a8'); fill(c, poly([[x - 7, yy], [x, yy + 26], [x + 7, yy]]), '#dff2ff', .8); } }
  });
  layer(c, cam, 1, draw);
}
const EF_WARM = { light: [.1, -1], rim: '#ffcf8a', rimW: 6, drop: 10 };
// a wooden desk seen from above
function efDesk(c, t, tone = ['#7a4426', '#3a1c0e']) {
  c.fillStyle = vgrad(c, -100, 2000, [[0, tone[0]], [1, tone[1]]]); c.fillRect(-300, -300, 1700, 2600);
  for (let i = 0; i < 30; i++) { const y = i * 74 - 80; line(c, [[-300, y + hash(i) * 30], [250, y + hash(i + 1) * 40], [700, y + hash(i + 2) * 40], [1400, y + hash(i + 3) * 30]], '#241006', 3 + hash(i + 9) * 5, .35); }
  for (const x of [180, 720]) line(c, [[x, -300], [x + 50, 2300]], '#1c0a04', 6, .5, false);
  glow(c, 220, 300, 900, '255,190,100', .3 * flicker(t * .6));
}
function efPaperSheet(c, x, y, w, h, rot, color = '#f1e6cc', shadeC = '#c2b292') {
  c.save(); c.translate(x, y); c.rotate(rot);
  fill(c, box(-w / 2 + 24, -h / 2 + 36, w, h, 8), '#000000', .32);
  cel(c, box(-w / 2, -h / 2, w, h, 8), { base: color, shade: shadeC, light: [-.6, -.8], depth: 22, lw: 5 });
  return () => c.restore();
}
const efText = (c, text, x, y, size, color, font = 'Crimson', align = 'center') => { c.save(); c.textAlign = align; c.fillStyle = color; c.font = font === 'Anton' ? `${size}px Anton` : `700 ${size}px Crimson`; c.fillText(text, x, y); c.restore(); };
const efRules = (c, x, y, w, n, gap, seed, color = '#6a5a48', u = 1) => { for (let i = 0; i < n; i++) { const k = clamp(u * n - i); if (k <= 0) break; const ww = w * (.74 + hash(seed + i) * .26) * k, yy = y + i * gap, pts = []; for (let j = 0; j <= 24; j++) { const q = j / 24; pts.push([x + ww * q, yy + (j % 2 ? -5 : 4) * hash(seed + i * 31 + j)]); } line(c, pts, color, 5, .8); } };
function efStamp(c, u, x, y, text, color, size = 100, rot = -.18) {
  if (u <= 0) return;
  const k = lerp(2.3, 1, easeOut(u)); c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.globalAlpha = clamp(u * 2.5);
  c.font = `${size}px Anton`; const w = c.measureText(text).width + size * .9;
  c.strokeStyle = color; c.lineWidth = size * .12; c.stroke(box(-w / 2, -size * .92, w, size * 1.3, 14)); c.lineWidth = size * .035; c.stroke(box(-w / 2 + 18, -size * .92 + 18, w - 36, size * 1.3 - 36, 8));
  c.textAlign = 'center'; c.fillStyle = color; c.fillText(text, 0, 0); c.restore();
}

// ---- shots ------------------------------------------------------------------
function efTitle(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 760, 1.55], [d, 540, 930, 1.06]], easeOut);
  efParis(c, cam, t, { mood: 'dusk', sun: [830, 990, 70], cloudA: .5, tower: [540, 1130, 880] }, m => {
    gWalker(c, t, 270 + t * 90, 1720, .84, 'efLustig', 0, m.look, 1);
  });
  roScrim(c); shade(c, .26);
  c.save(); c.textAlign = 'center'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 24 * SCALE; c.fillStyle = '#f3ede0'; c.font = '96px Anton'; c.fillText('THE MAN WHO SOLD', 540, 190); c.fillStyle = '#ffc04d'; c.font = '128px Anton'; c.fillText('THE EIFFEL TOWER', 540, 332); c.font = '700 46px Crimson'; c.fillStyle = '#f3e6d6'; c.fillText(T.p.subtitle, 540, 416); c.restore();
}
function efEyes(c, t, d, T) {
  const q = T.at('does') - .08, u = ease(seg(t, q, q + .35));
  eyesCU(c, t, 'lustig', { zoom: lerp(3.45, 3.95, easeOut(t / d)), open: t < .12 ? t / .12 : 1, lx: lerp(-.5, .06, ease(seg(t, .1, .5))), squint: .12 + u * .3, arch: u, smirk: u,
    reflect: (g, x, y, r) => { glow(g, x, y + 4, r, '255,170,90', .75, 'source-over'); efTower(g, x + 3, y + r * .86, r * 1.7, '#1c0e14'); } });
  lensMotes(c, t, '255,200,130', 10, .35);
}
function efStreet(c, t, d) {
  const cam = camKeys(t, [[0, 400, 1190, 1.1], [d, 620, 1170, 1.2]]);
  efParis(c, cam, t, { mood: 'day', cloud: '255,244,226', tower: [760, 1120, 900] }, m => {
    gWalker(c, t, 1010 - t * 74, 1380, .46, 'efDealer1', .3, m.look, -1);
    gWalker(c, t, 90 + t * 84, 1450, .55, 'efDealer3', .6, m.look, 1);
    gWalker(c, t, 300 + t * 120, 1660, .94, 'efLustig', 0, m.look, 1);
  });
  shade(c, .26);
  chip(c, roPop(t, .12), 'PARIS, 1925', '#ffc04d', 310, 124);
}
function efFace(c, t, d, T) {
  efBokeh(c, t, '#1e2c4c', '#8a4a50', '255,196,130', 11);
  softLayer(c, { x: 540, y: 960, z: 1, r: 0 }, 1, 6, g => efTower(g, 860, 1900, 1500, 'rgba(30,16,30,.75)'));
  const u = ease(seg(t, .35, .75));
  efPush(c, t, d, 1.0, 1.1, 540, 880, () => faceCU(c, t, 540, 930, 1.34, 'lustig', { turn: .22, lx: lerp(-.7, .05, u), smirk: u, arch: u * .7, squint: .15 }));
  shade(c, .38);
  familyTag(c, t - .15, 'VICTOR LUSTIG', 'Con man', '#ffc04d', 300);
}
function efNews(c, t, headline, sub, mark = 0) {
  const done = efPaperSheet(c, 540, 930, 900, 1180, -.05);
  efText(c, 'THE PARIS PAGE', 0, -470, 78, '#2a1c12');
  line(c, [[-400, -438], [400, -438]], '#2a1c12', 8, 1, false); line(c, [[-400, -420], [400, -420]], '#2a1c12', 3, 1, false);
  efText(c, 'SPRING 1925', 0, -376, 34, '#5a4634');
  if (mark > 0) { fill(c, box(-380, -322, 760 * clamp(mark * 2), 140, 6), '#ffd23f', .85); if (mark > .5) fill(c, box(-330, -172, 660 * clamp(mark * 2 - 1), 140, 6), '#ffd23f', .85); }
  efText(c, headline, 0, -210, 124, '#1c120a', 'Anton'); efText(c, sub, 0, -60, 124, '#1c120a', 'Anton');
  cel(c, box(-380, 20, 360, 420, 6), { base: '#cdbd9c', shade: '#a89674', light: [-.6, -.7], depth: 14, lw: 4 });
  efTower(c, -200, 420, 380, '#3a2a1c');
  efRules(c, 30, 40, 350, 11, 38, 7); efRules(c, -380, 480, 760, 3, 38, 51);
  done();
}
function efPaper(c, t, d, T) {
  efDesk(c, t, ['#5c3420', '#2a1408']);
  efPush(c, t, d, 1.0, 1.1, 540, 760, () => {
    handCU(c, 170, 1560, .62, 1.1, 'flat', { sleeve: ['#2d3a52', '#161d2c'] }); handCU(c, 910, 1560, -.62, 1.1, 'flat', { sleeve: ['#2d3a52', '#161d2c'], mirror: true });
    efNews(c, t, 'TOWER REPAIRS', 'COST A FORTUNE', ease(seg(t, .12, .8)));
    for (const k of [-1, 1]) finger(c, [[540 + k * 520, 1560], [540 + k * 440, 1440], [540 + k * 360, 1385]], [76, 52, 40], ['#dfa780', '#b06f52', '#7a4232'], [-.7, -.6]);
  });
  shade(c, .34);
}
function efRust(c, t, d) {
  c.fillStyle = vgrad(c, -100, 2000, [[0, '#4a78a0'], [.7, '#d8b89a'], [1, '#f0c890']]); c.fillRect(-200, -200, 1500, 2400);
  clouds(c, t, { y: 100, h: 1500, n: 7, color: '255,236,214', key: 'efRust', alpha: .6, speed: 30 });
  softLayer(c, { x: 540, y: 960, z: 1, r: 0 }, 1, 7, g => efTower(g, 900, 2250, 2300, '#5a4044'));
  const lift = lerp(-60, 150, ease(t / d)), look = { light: [-.7, -.6] };
  c.save(); c.translate(540, 960 + lift); c.scale(lerp(1.02, 1.14, t / d), lerp(1.02, 1.14, t / d)); c.translate(-540, -960);
  const girder = (a, b, w) => {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    c.save(); c.translate(a[0], a[1]); c.rotate(ang);
    const p = box(0, -w / 2, len, w, 8); cel(c, p, { base: '#75503c', shade: '#3a241c', ...look, depth: w * .22, lw: 8 });
    c.save(); c.clip(p);
    for (let i = 0; i < len / 70; i++) { const x = hash(i + w) * len, y = (hash(i + w + 3) - .5) * w; fill(c, smooth([[x - 50, y], [x - 10, y - 26 - hash(i) * 26], [x + 44, y - 8], [x + 24, y + 30], [x - 30, y + 24]]), i % 3 ? '#b4581e' : '#d9822c', .8); fill(c, circle(x + 20, y + 4, 8 + hash(i + 2) * 12), '#5a2408', .7); }
    c.restore();
    for (let x = 50; x < len; x += 104) for (const k of [-1, 1]) { cel(c, circle(x, k * w * .3, 22), { base: '#96705a', shade: '#33200f', ...look, depth: 10, lw: 5 }); fill(c, circle(x - 6, k * w * .3 - 6, 5), '#e8c8a8', .8); }
    c.restore();
  };
  girder([-150, 280], [1250, 1640], 170); girder([1230, 240], [-170, 1600], 170);
  girder([240, -300], [180, 2300], 250); girder([880, -300], [940, 2300], 250); girder([-300, 920], [1400, 900], 190);
  cel(c, smooth([[300, 760], [760, 740], [800, 1090], [330, 1110]]), { base: '#6a4634', shade: '#33201a', ...look, depth: 24, lw: 8 });
  for (const [x, y] of [[360, 810], [720, 800], [370, 1050], [740, 1040], [550, 925]]) { cel(c, circle(x, y, 34), { base: '#a07a62', shade: '#33200f', ...look, depth: 16, lw: 6 }); fill(c, circle(x - 9, y - 9, 8), '#f0d0b0', .85); }
  c.restore();
  for (let i = 0; i < 16; i++) { const u = (t * (.5 + hash(i) * .5) + hash(i + 4)) % 1; c.save(); c.translate(180 + hash(i + 9) * 760 + Math.sin(u * 6 + i) * 30, 780 + u * 900); c.rotate(u * 9 + i); fill(c, poly([[-14, -6], [10, -12], [14, 10], [-8, 8]]), i % 2 ? '#b4581e' : '#7a3a14', 1 - u * .7); c.restore(); }
  shade(c, .34);
  chip(c, roPop(t, .18), 'THE REPAIR BILL', '#ffc04d', 320, 104);
}
function efLetter(c, t, write) {
  const done = efPaperSheet(c, 540, 1000, 880, 1220, .03, '#f4ead2');
  c.save(); c.strokeStyle = '#2a3a6a'; c.lineWidth = 6; c.stroke(circle(0, -470, 70)); c.lineWidth = 3; c.stroke(circle(0, -470, 54)); c.restore();
  fill(c, poly(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 16 : 40, a = i / 10 * TAU - Math.PI / 2; return [Math.cos(a) * r, -470 + Math.sin(a) * r]; })), '#2a3a6a');
  efText(c, 'MINISTÈRE DES POSTES', 0, -330, 64, '#1c2648'); efText(c, 'ET TÉLÉGRAPHES', 0, -262, 64, '#1c2648');
  line(c, [[-340, -222], [340, -222]], '#1c2648', 5, 1, false);
  efRules(c, -340, -140, 680, 8, 74, 17, '#24304e', write);
  done();
}
function efPen(c, t, d, T) {
  efDesk(c, t);
  const at = T.at('letters') + .12, write = lerp(.18, .78, seg(t, 0, at));
  efPush(c, t, d, 1.04, 1.13, 540, 900, () => {
    efLetter(c, t, write);
    // the nib follows the line being written
    const n = 8, row = Math.min(n - 1, Math.floor(write * n)), k = clamp(write * n - row), w = 680 * (.74 + hash(17 + row) * .26);
    const lx = -340 + w * k, ly = -140 + row * 74, cs = Math.cos(.03), sn = Math.sin(.03);
    const nx = 540 + lx * cs - ly * sn, ny = 1000 + lx * sn + ly * cs + Math.sin(t * 34) * (t < at ? 5 : 0);
    const a = -.5, s = .96, lift = ease(seg(t, at - .1, at + .2)) * 150;
    handCU(c, nx - s * (Math.cos(a) * -96 - Math.sin(a) * -470) + lift, ny - s * (Math.sin(a) * -96 + Math.cos(a) * -470) + lift, a, s, 'pen', { sleeve: ['#2d3a52', '#161d2c'] });
    efStamp(c, seg(t, at, at + .16), 540, 1010, 'CONFIDENTIEL', '#b22a22', 104);
  });
  shade(c, .34);
  chip(c, roPop(t, .12), 'FORGED', '#ff6a4c', 300, 124);
}
function efEnvelopes(c, t, d) {
  efDesk(c, t, ['#6a3a22', '#2e160a']);
  efPush(c, t, d, 1.1, 1.0, 540, 960, () => {
    [[330, 720, -.28], [760, 840, .22], [420, 1060, .12], [700, 1250, -.2], [350, 1370, .3]].forEach(([x, y, r], i) => {
      const u = easeOut(seg(t, i * .13, i * .13 + .3)); if (u <= 0) return;
      const done = efPaperSheet(c, lerp(1500, x, u), lerp(200, y, u), 500, 320, r + (1 - u) * 1.4, '#ecdcb8', '#b8a478');
      line(c, [[-244, -154], [0, 30], [244, -154]], '#9a8258', 7, 1, false); line(c, [[-244, 154], [-60, 10]], '#9a8258', 5, .8, false); line(c, [[244, 154], [60, 10]], '#9a8258', 5, .8, false);
      cel(c, circle(0, 28, 54), { base: '#a82a24', shade: '#5a100c', light: [-.6, -.7], depth: 16, lw: 5 }); fill(c, circle(0, 28, 26), '#7a1410', .6);
      efText(c, 'PRIVATE', 0, 128, 38, '#4a3418');
      done();
    });
  });
  shade(c, .36);
  chip(c, roPop(t, .2), 'SCRAP DEALERS ONLY', '#ffc04d', 330, 88);
}
function efColumn(c, x, y0, y1, w, look) {
  cel(c, box(x - w / 2, y0, w, y1 - y0, 6), { base: '#f0d8b4', shade: '#a8826c', ...look, depth: w * .34, lw: 4 });
  for (const k of [-.22, .08]) line(c, [[x + w * k, y0 + 22], [x + w * k, y1 - 22]], '#b89478', 5, .7, false);
  cel(c, box(x - w * .72, y0 - 24, w * 1.44, 32, 6), { base: '#f4e0bc', shade: '#a8826c', ...look, depth: 12, lw: 4 });
  cel(c, box(x - w * .72, y1 - 6, w * 1.44, 34, 6), { base: '#e8cca8', shade: '#9a7460', ...look, depth: 12, lw: 4 });
}
function efHotel(c, t, d) {
  const cam = camKeys(t, [[0, 540, 900, 1.04], [d, 540, 1060, 1.2]], easeOut), m = RO.dusk;
  roSky(c, t, cam, m, {});
  layer(c, cam, 1, () => {
    cel(c, box(-300, 470, 1680, 800, 6), { base: '#d8ac90', shade: '#8a5c60', ...m.look, depth: 40, lw: 5 });
    for (let x = -260; x < 1400; x += 180) { fill(c, box(x - 46, 520, 92, 190, 44), '#ffcb70'); fill(c, box(x - 4, 524, 8, 184), '#8a5224'); fill(c, box(x - 42, 790, 84, 150, 6), hash(x) > .35 ? '#ffbe60' : '#3a2434'); }
    cel(c, poly([[-60, 470], [540, 300], [1140, 470]]), { base: '#e6c0a0', shade: '#9a6c68', ...m.look, depth: 34, lw: 5 });
    cel(c, box(-330, 462, 1740, 40, 8), { base: '#f2d8b4', shade: '#a8826c', ...m.look, depth: 16, lw: 5 });
    for (const x of [-120, 90, 300, 780, 990, 1200]) efColumn(c, x, 760, 1240, 74, m.look);
    cel(c, box(-330, 700, 1740, 44, 8), { base: '#f2d8b4', shade: '#a8826c', ...m.look, depth: 16, lw: 5 });
    // the lit doorway
    const door = box(400, 880, 280, 420, 130); fill(c, door, '#ffcf7a'); c.save(); c.strokeStyle = '#4a2a1a'; c.lineWidth = 18; c.stroke(door); c.lineWidth = 8; c.beginPath(); c.moveTo(540, 884); c.lineTo(540, 1300); c.stroke(); c.restore();
    glow(c, 540, 1120, 420, '255,180,90', .45);
    cel(c, smooth([[330, 892, 1], [390, 830], [690, 830], [750, 892, 1]]), { base: '#8a1e26', shade: '#4a0a12', ...m.look, depth: 16, lw: 5 });
    efText(c, 'HÔTEL DE CRILLON', 540, 660, 66, '#3a1c18');
    c.fillStyle = vgrad(c, 1260, 2200, [[0, '#6a4450'], [1, '#1c101c']]); c.fillRect(-900, 1264, 2900, 1400);
    cel(c, poly([[440, 1270], [640, 1270], [800, 2000], [280, 2000]]), { base: '#8a1e26', shade: '#5a0e16', ...m.look, depth: 20, lw: 5 });
    efLamp(c, 110, 1560, .92, true); efLamp(c, 980, 1560, .92, true);
    roFig(c, t, 780, 1380, .52, 'efDoorman', -1, {}, m.look);
    gWalker(c, t, 190 + t * 150, 1480, .6, 'efDealer1', 0, m.look, 1);
    gWalker(c, t, 20 + t * 160, 1620, .72, 'efPoisson', .5, m.look, 1);
  });
  shade(c, .3);
  chip(c, roPop(t, .12), 'A GRAND HOTEL', '#ffc04d', 220, 84);
}
function efWhisper(c, t, d) {
  efBokeh(c, t, '#2a1210', '#10080c', '255,180,100', 23);
  const u = easeOut(seg(t, 0, .32));
  efPush(c, t, d, 1.02, 1.14, 540, 940, () => {
    faceCU(c, t, 540, 860, 1.46, 'lustig', { lx: t < .5 ? -.8 : .75, squint: .3, brow: .2, purse: 1, tilt: -.04 });
    handCU(c, 660, 1680 + (1 - u) * 600, -.03, 1.32, 'shush', { sleeve: ['#2d3a52', '#161d2c'] });
  });
  dim(c, 540, 900, 330, 1050, .86);
}
function efDown(c, t, d) {
  c.fillStyle = vgrad(c, -100, 2000, [[0, '#123052'], [1, '#0a1a2e']]); c.fillRect(-200, -200, 1500, 2400);
  for (let x = -40; x < 1120; x += 90) line(c, [[x, -100], [x, 2000]], '#6aa8d8', 2, .2, false);
  for (let y = 0; y < 1960; y += 90) line(c, [[-100, y], [1180, y]], '#6aa8d8', 2, .2, false);
  efPush(c, t, d, 1.0, 1.07, 540, 960, () => {
    // the pitch, imagined: the iron comes apart in three slices
    [[1450, 2000, 1, 1, .5], [1080, 1450, -1, -1, .26], [250, 1080, 1, 1, .06]].forEach(([y0, y1, dir, spin, delay]) => {
      const u = easeIn(seg(t, delay, delay + .95));
      c.save(); c.translate(dir * u * 300, u * u * 420); c.translate(540, (y0 + y1) / 2); c.rotate(spin * u * .55); c.translate(-540, -(y0 + y1) / 2);
      c.beginPath(); c.rect(-300, y0, 1700, y1 - y0); c.clip();
      efTower(c, 540, 1560, 1180, '#bfe2ff');
      c.restore();
    });
    c.save(); c.setLineDash([28, 22]); c.lineDashOffset = -t * 90; for (const y of [1080, 1450]) line(c, [[150, y], [930, y]], '#ff6a4c', 9, clamp(1 - seg(t, .55, .9)), false); c.restore();
  });
  shade(c, .4);
  chip(c, roPop(t, .1), 'FOR SCRAP', '#ff8a5c', 300, 124);
}
function efDealers(c, t, d, T) {
  c.fillStyle = '#07040a'; c.fillRect(0, 0, W, H);
  const rows = [['dealer1', 420, -1], ['dealer2', 920, 1], ['dealer3', 1420, -1]];
  rows.forEach(([who, cy, from], i) => {
    const u = easeOut(seg(t, i * .16, i * .16 + .28)); if (u <= 0) return;
    c.save(); c.translate(from * (1 - u) * 1100, 0);
    c.beginPath(); c.rect(0, cy - 236, W, 472); c.clip();
    c.fillStyle = CAST[who].skin[0]; c.fillRect(0, cy - 236, W, 472);
    const q = ease(seg(t, T.at('metal') - .25 + i * .07, T.at('metal') + .05 + i * .07)), z = 2.75 + t * .09;
    faceCU(c, t, 540, cy + 44 * z, z, who, { noBody: true, open: .55 + q * .45, brow: q, lx: from * -.3 * (1 - q), pupil: 1 + q * .3 });
    dim(c, 540, cy, 260, 760, .7);
    if (q > 0) for (const x of [540 - 94 * z, 540 + 94 * z]) glow(c, x, cy + 14 * z - 20, 90, '255,214,90', .5 * q);
    c.restore();
    fill(c, box(0, cy - 244, W, 14), '#ffc04d', u);
  });
}
function efPick(c, t, d) {
  const cam = camKeys(t, [[0, 540, 1080, 1.02], [d, 620, 1090, 1.3]]);
  const u = ease(seg(t, .15, .6));
  efRoom(c, cam, t, () => {
    const seats = [[130, 'efDealer1', 1], [360, 'efDealer2', 1], [730, 'efPoisson', -1], [960, 'efDealer3', -1]];
    for (const [x, who, f] of seats) roFig(c, t, x, 1640, .74, who, f, { handF: [130, -340], head: { lx: .6, open: blink(t + x), brow: who === 'efPoisson' ? u * .8 : 0, smile: who === 'efPoisson' ? u : 0 }, calm: true }, EF_WARM);
    // the long table hides their legs
    cel(c, smooth([[-300, 1370, 1], [1380, 1370, 1], [1500, 1450, 1], [-420, 1450, 1]]), { base: '#8a4a2a', shade: '#46210e', ...EF_WARM, depth: 20, lw: 6 });
    cel(c, box(-420, 1448, 1920, 700, 6), { base: '#4a2212', shade: '#240e06', ...EF_WARM, depth: 30, lw: 6 });
    for (const x of [190, 450, 650, 900]) { const done = efPaperSheet(c, x, 1405, 130, 50, hash(x) * .3 - .15); done(); }
  });
  // a single light finds the chosen man
  if (u > 0) {
    c.save(); c.fillStyle = `rgba(6,2,6,${.66 * u})`; const p = new Path2D(); p.rect(0, 0, W, H);
    const px = 540 + (730 - cam.x) * cam.z, py = 960 + (1170 - cam.y) * cam.z;
    p.ellipse(px, py, 200 * cam.z, 330 * cam.z, 0, 0, TAU); c.fill(p, 'evenodd');
    c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,214,150,${.1 * u})`; c.fill(poly([[px - 60, -100], [px + 60, -100], [px + 215 * cam.z, py + 120], [px - 215 * cam.z, py + 120]])); c.restore();
  }
  shade(c, .3);
}
function efPoissonShot(c, t, d) {
  efBokeh(c, t, '#4a2418', '#1c0c0c', '255,200,120', 37);
  const u = ease(seg(t, .3, .9));
  efPush(c, t, d, 1.0, 1.13, 540, 900, () => faceCU(c, t, 540, 940, 1.34, 'poisson', { turn: -.2, lx: lerp(.6, 0, ease(seg(t, .1, .5))), brow: u, smile: u * .9, pupil: 1.15, sweat: .35 * u, mouth: u * .12 }));
  shade(c, .36);
  familyTag(c, t - .12, 'ANDRÉ POISSON', 'The chosen buyer', '#ffc04d', 300);
}
function efClever(c, t, d, T) {
  efBokeh(c, t, '#0c1830', '#2a0c14', '255,120,90', 41, 18);
  const u = ease(seg(t, T.at('clever') - .15, T.at('clever') + .45));
  efPush(c, t, d, 1.0, 1.2, 540, 880, () => faceCU(c, t, 540, 940, 1.36, 'lustig', { turn: -.26, lx: lerp(-.5, .12, u), squint: .15 + u * .35, arch: u, smirk: u, tilt: .05 * u }, { key: '255,170,120', rim: '110,170,255', side: -1 }));
  // half the face falls into shadow
  c.save(); c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(330, 0, 900, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(1, `rgb(${255 - 150 * u},${255 - 175 * u},${255 - 150 * u})`); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  shade(c, .42);
  chip(c, roPop(t, T.at('clever') - .1), 'THE CLEVER PART', '#ffc04d', 300, 104);
}
function efRub(c, t, d, T) {
  efBokeh(c, t, '#2c1408', '#0a0504', '255,200,90', 53);
  softLayer(c, { x: 540, y: 960, z: 1, r: 0 }, 1, 11, g => faceCU(g, t, 760, 700, .82, 'lustig', { smirk: 1, arch: .8, lx: -.7, squint: .4 }));
  fill(c, box(0, 0, W, H), '#0a0408', .34);
  const phase = t * 2.4, q = T.at('bribe') - .1;
  efPush(c, t, d, 1.0, 1.14, 520, 900, () => {
    glow(c, 440, 780, 420, '255,196,90', .35);
    handCU(c, 640, 1500, -.34, 1.5, 'rub', { phase, sleeve: ['#2d3a52', '#161d2c'] });
    for (let i = 0; i < 8; i++) { const u = (t * 1.4 + i / 8) % 1, a = -2.5 + i * .47; const x = 390 + Math.cos(a) * (90 + u * 230), y = 800 + Math.sin(a) * (90 + u * 230); line(c, [[x, y], [x + Math.cos(a) * 46 * (1 - u), y + Math.sin(a) * 46 * (1 - u)]], '#ffd66a', 11 * (1 - u) + 2, 1 - u, false); }
    const coin = (x, y, r, ph) => { const w = Math.abs(Math.cos(t * 5 + ph)) * .8 + .2; c.save(); c.translate(x, y); c.scale(w, 1); cel(c, circle(0, 0, r), { base: '#f2c548', shade: '#a2780e', light: [-.6, -.7], depth: r * .3, lw: 5 }); c.stroke(circle(0, 0, r * .66)); c.restore(); };
    for (let i = 0; i < 7; i++) { const u = (t * (.35 + hash(i) * .2) + hash(i + 6)) % 1; coin(120 + hash(i + 2) * 840, -80 + u * 1700, 34 + hash(i + 4) * 22, i); }
  });
  shade(c, .34);
  chip(c, roPop(t, q), 'A BRIBE', '#ffc04d', 300, 140);
}
function efDoubt(c, t, d, T) {
  const q = T.at('wins') - .1, u = ease(seg(t, q, q + .6));
  efBokeh(c, t, u > .5 ? '#4a2c18' : '#22243a', '#140a0c', u > .5 ? '255,200,110' : '140,170,230', 61);
  efPush(c, t, d, 1.02, 1.16, 540, 900, () => faceCU(c, t, 540, 940, 1.36, 'poisson', {
    turn: .16, lx: lerp(Math.sin(t * 5.4) * .8, .1, u), worry: (1 - u) * .9, frown: (1 - u) * .2, sweat: 1 - u * .8, mouth: 0,
    brow: u * .75, smile: u, open: t > q - .05 && t < q + .14 ? .1 : undefined }));
  shade(c, .36);
  chip(c, roPop(t, .15), 'AS THE STORY GOES', '#ffc04d', 290, 92);
}
function efSplit(c, t, d, T) {
  const half = (top, draw) => { c.save(); c.beginPath(); if (top) { c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, 860); c.lineTo(0, 1070); } else { c.moveTo(0, 1070); c.lineTo(W, 860); c.lineTo(W, H); c.lineTo(0, H); } c.closePath(); c.clip(); draw(); c.restore(); };
  const a = easeOut(seg(t, 0, .35)), b = easeOut(seg(t, .12, .47)), z = 1 + t * .035;
  fill(c, box(0, 0, W, H), '#06040a');
  half(true, () => { c.translate((a - 1) * 1100, 0); efBokeh(c, t, '#16284a', '#2c1a38', '150,180,255', 71, 12); faceCU(c, t, 520, 560, 1.12 * z, 'lustig', { turn: .3, smirk: 1, arch: .8, lx: .3, ly: .7, squint: .35 }, { key: '170,200,255', rim: '255,150,90', side: 1 }); });
  half(false, () => { c.translate((1 - b) * 1100, 0); efBokeh(c, t, '#5a2c14', '#241008', '255,200,110', 83, 12); faceCU(c, t, 560, 1450, 1.12 * z, 'poisson', { turn: -.3, smile: 1, brow: .8, lx: -.3, ly: -.7, pupil: 1.2 }); });
  line(c, [[-20, 1072], [W + 20, 858]], '#ffc04d', 18, Math.min(a, b), false);
  shade(c, .3);
  const q = T.at('real') - .1;
  efStamp(c, seg(t, q, q + .18), 540, 990, 'FEELS REAL', '#ffd23f', 132, -.2);
}
function efCash(c, x, y, s, rot, seed) { // stylised notes, deliberately like no real money
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  cel(c, box(-210, -105, 420, 210, 14), { base: seed % 2 ? '#c8b8e0' : '#e4c4a0', shade: seed % 2 ? '#8a78a8' : '#a88460', light: [-.6, -.7], depth: 20, lw: 5 });
  c.strokeStyle = '#5a4a70'; c.lineWidth = 6; c.stroke(box(-182, -80, 364, 160, 10));
  c.stroke(circle(0, 0, 48)); efTower(c, 0, 44, 90, '#5a4a70');
  for (const k of [-1, 1]) { fill(c, circle(k * 130, 0, 22), '#8a6aa0'); line(c, [[k * 100, -50], [k * 160, -50]], '#5a4a70', 7, .8, false); line(c, [[k * 100, 50], [k * 160, 50]], '#5a4a70', 7, .8, false); }
  c.restore();
}
function efMoney(c, t, d, T) {
  efDesk(c, t, ['#4a2616', '#1c0c06']);
  const u = ease(seg(t, .05, .6));
  efPush(c, t, d, 1.0, 1.1, 540, 960, () => {
    const ey = lerp(720, 1120, u);
    // the envelope, fat with notes, slides across
    for (let i = 0; i < 5; i++) efCash(c, 540 + (i - 2) * 26, ey - 110 - i * 14, .98, (i - 2) * .09, i);
    const done = efPaperSheet(c, 540, ey + 40, 560, 330, -.04, '#d8b878', '#9a7c42'); line(c, [[-274, -158], [0, 20], [274, -158]], '#6a5020', 8, 1, false); done();
    handCU(c, 560, ey - 640, Math.PI + .06, 1.04, 'flat', { sleeve: ['#6a5030', '#3a2a16'], skin: ['#eab494', '#c07c64', '#8a4c3c'], len: 1100 });
    handCU(c, 700, lerp(2200, 1750, ease(seg(t, .2, .7))), -.32, 1.12, 'flat', { sleeve: ['#2d3a52', '#161d2c'] });
  });
  shade(c, .36);
  chip(c, roPop(t, T.at('pays') - .1), 'PAID', '#ffc04d', 290, 140);
}
function efTrain(c, t, d) {
  const cam = camKeys(t, [[0, 500, 1080, 1.14], [d, 620, 1070, 1.2]]), m = RO.night;
  roSky(c, t, cam, m, { stars: .8, moon: [850, 420, 50], cloud: '30,44,76', hz: 1100 });
  for (const [dp, y, col, sp, seed] of [[.2, 1020, '#223a5c', 60, 3], [.35, 1120, '#142842', 140, 9]]) layer(c, cam, dp, () => { const off = (t * sp) % 520; const pts = [[-1000 - off, 1600, 1]]; for (let i = 0; i < 12; i++) { const x = -1000 - off + i * 260; pts.push([x, y - (i % 2 ? 90 : 290 + (i % 4) * 34) - seed]); } pts.push([2400, 1600, 1]); fill(c, smooth(pts, true, 1 / 14), col); });
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, 1330, 2200, [[0, '#101c2c'], [1, '#03070e']]); c.fillRect(-900, 1330, 2900, 1200);
    for (const y of [1336, 1366]) line(c, [[-900, y], [2000, y]], '#8aa8c8', 7, .8, false);
    for (let x = -900 - (t * 1500) % 90; x < 2000; x += 90) line(c, [[x, 1372], [x - 26, 1420]], '#2a3a50', 20, 1, false);
    const bob = Math.sin(t * 26) * 3, ox = t * 90;
    c.save(); c.translate(ox, bob);
    for (let k = 0; k < 3; k++) { const x = 330 - k * 430; cel(c, box(x - 400, 1030, 390, 250, 36), { base: '#6a2c30', shade: '#33100f', ...m.look, depth: 40, lw: 5 }); cel(c, box(x - 404, 1006, 398, 42, 20), { base: '#2a2c3c', shade: '#12121c', ...m.look, depth: 14, lw: 4 }); for (let i = 0; i < 4; i++) fill(c, box(x - 368 + i * 88, 1090, 62, 90, 12), '#ffd27a'); glow(c, x - 200, 1140, 300, '255,190,90', .3); }
    cel(c, box(370, 1070, 340, 180, 80), { base: '#2c3448', shade: '#10141f', ...m.look, depth: 50, lw: 5 });
    cel(c, box(330, 970, 150, 290, 20), { base: '#343c54', shade: '#151a28', ...m.look, depth: 30, lw: 5 }); fill(c, box(356, 1010, 96, 90, 10), '#ffc66b');
    cel(c, poly([[600, 1076], [590, 960], [660, 960], [650, 1076]]), { base: '#1c2233', shade: '#0a0d16', ...m.look, depth: 16, lw: 5 });
    cel(c, poly([[690, 1210], [820, 1330], [690, 1330]]), { base: '#6a2c30', shade: '#33100f', ...m.look, depth: 20, lw: 5 });
    fill(c, circle(716, 1120, 26), '#fff2c0'); glow(c, 720, 1120, 120, '255,230,160', .8);
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(720, 0, 1500, 0); g.addColorStop(0, 'rgba(255,230,160,.35)'); g.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = g; c.fill(poly([[724, 1100], [1600, 920], [1600, 1360], [724, 1150]])); c.restore();
    for (const [x, r] of [[400, 62], [540, 62], [660, 46], [200, 44], [60, 44], [-230, 44], [-380, 44]]) { cel(c, circle(x, 1286, r), { base: '#3a3c4c', shade: '#12121c', ...m.look, depth: 18, lw: 6 }); for (let i = 0; i < 6; i++) { const a = t * 16 + i * TAU / 6; line(c, [[x, 1286], [x + Math.cos(a) * r * .8, 1286 + Math.sin(a) * r * .8]], '#8a90a8', 6, .9, false); } fill(c, circle(x, 1286, 10), '#c9a45a'); }
    line(c, [[400 + Math.cos(t * 16) * 30, 1286 + Math.sin(t * 16) * 30], [660 + Math.cos(t * 16) * 30, 1286 + Math.sin(t * 16) * 30]], '#b8bccc', 14, 1, false);
    c.restore();
    for (let i = 0; i < 12; i++) { const u = (t * .9 + i / 12) % 1; puff(c, 625 + ox - u * 900, 940 - Math.sin(u * 2.4) * 260 - u * 80 + hash(i) * 30, 34 + u * 130, '190,200,226', .42 * (1 - u)); }
  });
  for (let i = 0; i < 10; i++) { const x = ((hash(i) * 1600 - t * 2200) % 1600 + 1600) % 1600 - 260, y = 1450 + hash(i + 4) * 400; line(c, [[x, y], [x + 150, y]], '#8aa8c8', 5, .28, false); }
  shade(c, .3);
}
function efMap(c, t, d) {
  const cam = camKeys(t, [[0, 440, 930, 1.35], [d, 620, 980, 1.2]]);
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, -200, 2100, [[0, '#d9be8a'], [1, '#a8864e']]); c.fillRect(-900, -600, 2900, 3200);
    for (let i = 0; i < 110; i++) fill(c, circle(hash(i) * 1500 - 200, hash(i + 5) * 2000 - 40, 3 + hash(i + 9) * 8), '#8a6a34', .35);
    // a stylised chart of the two places, not a survey
    cel(c, smooth([[110, 700], [330, 640], [500, 730], [540, 900], [480, 1080], [330, 1150], [190, 1060], [240, 920], [90, 820]]), { base: '#8fa8c4', shade: '#5c7692', light: [-.5, -.8], depth: 20, lw: 6 });
    cel(c, smooth([[640, 950], [760, 900], [900, 930], [1010, 900], [1040, 990], [940, 1060], [790, 1050], [660, 1040]]), { base: '#d2806a', shade: '#94503e', light: [-.5, -.8], depth: 20, lw: 6 });
    for (const [x, y, s] of [[580, 1060, 1], [640, 1110, 1.2], [710, 1090, .9], [560, 1130, .8]]) { cel(c, poly([[x - 44 * s, y + 30 * s], [x, y - 40 * s], [x + 44 * s, y + 30 * s]]), { base: '#8a7050', shade: '#52402a', light: [-.6, -.7], depth: 16, lw: 4 }); fill(c, poly([[x - 14 * s, y - 18 * s], [x, y - 40 * s], [x + 14 * s, y - 18 * s]]), '#f6f0e4'); }
    const u = ease(seg(t, 0, d * .82)), P = [[320, 840], [520, 740], [700, 820], [830, 980]];
    const at = q => { const v = 1 - q; return [0, 1].map(j => v * v * v * P[0][j] + 3 * v * v * q * P[1][j] + 3 * v * q * q * P[2][j] + q * q * q * P[3][j]); };
    const pts = []; for (let i = 0; i <= 30; i++) pts.push(at(u * i / 30));
    c.save(); c.setLineDash([22, 18]); line(c, pts, '#8a1410', 12, 1, false); c.restore();
    fill(c, circle(320, 840, 20), '#8a1410'); fill(c, circle(320, 840, 8), '#fff2d8');
    const h = at(u); fill(c, circle(h[0], h[1], 24), '#ffc04d'); c.strokeStyle = '#3a1c08'; c.lineWidth = 6; c.stroke(circle(h[0], h[1], 24));
    roLabel(c, 1, 300, 790, 'PARIS', 58, '#ffe08a'); roLabel(c, 1, 300, 990, 'FRANCE', 44); roLabel(c, roPop(t, .05), 850, 1140, 'AUSTRIA', 74, '#ffe08a');
  });
  shade(c, .34);
}
function efRead(c, t, d, T) {
  efBokeh(c, t, '#3a4a64', '#141c2c', '255,230,190', 97, 18);
  const q = T.at('Silent') - .08;
  efPush(c, t, d, 1.0, 1.15, 540, 780, () => {
    faceCU(c, t, 540, 800, 1.36, 'lustig', { lx: t < q ? Math.sin(t * 6) * .85 : 0, ly: t < q ? .6 : 0, squint: .2, arch: ease(seg(t, q + .2, q + .55)) });
    // the paper he hides behind, empty of the news he fears
    const done = efPaperSheet(c, 540, 1530, 960, 1040, -.02);
    efText(c, 'THE PARIS PAGE', 0, -420, 80, '#2a1c12'); line(c, [[-420, -388], [420, -388]], '#2a1c12', 8, 1, false);
    efText(c, 'WEATHER MILD', 0, -280, 84, '#6a5a48', 'Anton');
    for (let k = 0; k < 3; k++) efRules(c, -420 + k * 290, -200, 260, 14, 40, 11 + k);
    done();
    for (const k of [-1, 1]) { finger(c, [[540 + k * 600, 1240], [540 + k * 480, 1190], [540 + k * 380, 1215]], [76, 52, 40], ['#dfa780', '#b06f52', '#7a4232'], [-.7, -.6]); }
  });
  shade(c, .36);
  chip(c, roPop(t, q), 'NOT A WORD', '#ffc04d', 270, 124);
}
function efShame(c, t, d) {
  efBokeh(c, t, '#101c36', '#04060e', '130,170,240', 103, 16);
  // rain on the window behind him
  for (let i = 0; i < 60; i++) { const u = (t * (.7 + hash(i) * .8) + hash(i + 3)) % 1, x = hash(i + 7) * 1080, y = -120 + u * 2000; line(c, [[x, y], [x - 10, y + 60 + hash(i) * 70]], '#9cc4f0', 4, .35, false); }
  const u = ease(seg(t, 0, d));
  efPush(c, t, d, 1.18, 1.0, 540, 940, () => faceCU(c, t, 540, 940 + u * 40, 1.34, 'poisson', { turn: .12, tilt: .08 + u * .09, open: lerp(.6, .04, ease(seg(t, .9, 1.5))), ly: 1, lx: -.2, worry: 1, sweat: .5 }, { key: '170,200,255', rim: '90,130,230', side: 1 }));
  c.save(); c.globalCompositeOperation = 'multiply'; fill(c, box(0, 0, W, H), '#8c9cd0'); c.restore();
  dim(c, 540, 900, 330, 1100, .78);
}
function efReturn(c, t, d) {
  const cam = camKeys(t, [[0, 660, 1250, 1.46], [d, 470, 1180, 1.12]], easeOut);
  efParis(c, cam, t, { mood: 'dawn', sun: [200, 1000, 64], tower: [300, 1120, 880] }, m => {
    gWalker(c, t, 880 - t * 130, 1640, 1.02, 'efLustig', 0, m.look, -1, { held: (g, at) => { for (let i = 0; i < 3; i++) { const done = efPaperSheet(g, at[0] + 10 + i * 12, at[1] + 20 - i * 16, 150, 100, -.3 + i * .22, '#ecdcb8', '#b8a478'); fill(g, circle(0, 6, 17), '#a82a24'); done(); } } });
  });
  shade(c, .3);
  chip(c, roPop(t, T_RET), 'ROUND TWO', '#ffc04d', 310, 124);
}
const T_RET = .2;
function efPhone(c, t, d) {
  efBokeh(c, t, '#3a2014', '#120806', '255,190,110', 113);
  efPush(c, t, d, 1.0, 1.14, 520, 900, () => {
    c.fillStyle = vgrad(c, 1480, 2100, [[0, '#6a3a20'], [1, '#241006']]); c.fillRect(-300, 1480, 1700, 800);
    const L = { light: [-.6, -.7], rim: '#ffcf8a', rimW: 6 };
    cel(c, oval(430, 1500, 230, 66), { base: '#242026', shade: '#0c0a0e', ...L, depth: 28, lw: 7 });
    cel(c, box(392, 760, 76, 740, 30), { base: '#2c2830', shade: '#0e0c12', ...L, depth: 26, lw: 7 });
    for (const y of [900, 1390]) cel(c, box(376, y, 108, 40, 16), { base: '#d9a73c', shade: '#8a6410', ...L, depth: 12, lw: 5 });
    cel(c, smooth([[392, 760, 1], [330, 660], [250, 590, 1], [610, 590, 1], [530, 660], [468, 760, 1]]), { base: '#2c2830', shade: '#0e0c12', ...L, depth: 30, lw: 7 });
    cel(c, oval(430, 590, 180, 54), { base: '#14121a', shade: '#06050a', ...L, depth: 18, lw: 8 }); fill(c, oval(430, 590, 100, 28), '#3a3444');
    line(c, [[470, 980], [580, 960]], '#d9a73c', 20, 1, false);
    // the earpiece comes off its hook
    const u = ease(seg(t, .1, .6)), ex = lerp(640, 800, u), ey = lerp(1080, 740, u);
    line(c, [[466, 1440], [620, 1640], [ex + 120, 1500], [ex + 10, ey + 170]], '#16121a', 18);
    handCU(c, ex + 190, ey + 380, -.62, .96, 'grip', { sleeve: ['#3c3c42', '#1e1e24'], skin: ['#d99c74', '#a86848', '#72402a'], held: g => {
      g.save(); g.translate(10, -250); g.rotate(.62 - .25 * u);
      cel(g, box(-46, -180, 92, 330, 40), { base: '#2c2830', shade: '#0e0c12', ...L, depth: 28, lw: 7 });
      cel(g, smooth([[-46, -170, 1], [-100, -240], [-96, -290, 1], [96, -290, 1], [100, -240], [46, -170, 1]]), { base: '#2c2830', shade: '#0e0c12', ...L, depth: 24, lw: 7 });
      cel(g, box(-52, -90, 104, 34, 12), { base: '#d9a73c', shade: '#8a6410', ...L, depth: 10, lw: 5 }); g.restore(); } });
  });
  shade(c, .38);
}
function efPolice(c, t, d) {
  efBokeh(c, t, '#14284c', '#240c14', '150,190,255', 127);
  const u = easeOut(seg(t, 0, .25));
  efPush(c, t, d, 1.24, 1.06, 540, 900, () => {
    faceCU(c, t, 540, 940, 1.36, 'agent', { frown: 1, squint: .25, lx: .1, purse: .8 }, { key: '255,200,140', rim: '255,80,70', side: -1 });
    // the whistle
    c.save(); c.translate(600, 1190); c.rotate(.12);
    cel(c, box(-20, -34, 180, 68, 24), { base: '#d6dde0', shade: '#7c878d', light: [-.7, -.6], depth: 20, lw: 6 });
    cel(c, circle(180, 14, 58), { base: '#d6dde0', shade: '#7c878d', light: [-.7, -.6], depth: 22, lw: 6 }); fill(c, circle(180, 14, 18), '#2a3238'); c.restore();
    for (let i = 0; i < 9; i++) { const a = -1.5 + i * .36, k = (t * 3 + i * .13) % 1, r = 130 + k * 190; line(c, [[800 + Math.cos(a) * r, 1200 + Math.sin(a) * r], [800 + Math.cos(a) * (r + 70), 1200 + Math.sin(a) * (r + 70)]], '#fff2c0', 14 * (1 - k) + 3, (1 - k) * u, false); }
  });
  shade(c, .36);
}
function efFake(c, t, d, T) {
  efDesk(c, t, ['#2c3446', '#10141f']);
  const q = T.at('money') - .05;
  efPush(c, t, d, 1.16, 1.0, 540, 960, () => {
    for (let i = 0; i < 17; i++) { const u = easeOut(seg(t, hash(i) * .5, hash(i) * .5 + .35)); efCash(c, 150 + hash(i + 2) * 780, lerp(-300, 560 + (i % 6) * 168 + hash(i + 5) * 60, u), .98, (hash(i + 8) - .5) * 1.6 + (1 - u) * 2, i); }
    handCU(c, lerp(1500, 800, ease(seg(t, .6, 1.2))), 1760, -.7, 1.15, 'flat', { sleeve: ['#2d3a52', '#161d2c'], tap: true, t });
    efStamp(c, seg(t, q, q + .18), 540, 930, 'COUNTERFEIT', '#c22a20', 142, -.2);
  });
  shade(c, .38);
  chip(c, roPop(t, .15), 'NEW YORK, 1935', '#ffc04d', 300, 104);
}
function efRock(c, t, d) {
  const cam = camKeys(t, [[0, 540, 1000, 1.02], [d, 540, 970, 1.3]], easeOut), m = RO.grey;
  roSky(c, t, cam, m, { cloud: '40,50,62', cloudA: .85, cloudN: 11 });
  layer(c, cam, .4, () => waveBand(c, t, { y: 1090, amp: 10, len: 220, speed: 1, color: '#4c6a74', deep: '#223844', foam: .3, seed: 3 }));
  layer(c, cam, 1, () => {
    cel(c, smooth([[80, 1180, 1], [150, 1060], [270, 1020], [330, 930], [520, 900], [720, 925], [800, 1000], [930, 1040], [1010, 1180, 1]]), { base: '#8a7c64', shade: '#4a4234', ...m.look, depth: 40, lw: 5 });
    cel(c, box(330, 790, 420, 140, 6), { base: '#d8d2c0', shade: '#8e887a', ...m.look, depth: 24, lw: 5 });
    cel(c, box(320, 766, 440, 34, 6), { base: '#a8a294', shade: '#6a645a', ...m.look, depth: 10, lw: 4 });
    for (let i = 0; i < 11; i++) for (let r = 0; r < 2; r++) fill(c, box(350 + i * 36, 816 + r * 52, 16, 34, 4), '#242830');
    cel(c, poly([[250, 1030], [262, 720], [298, 720], [310, 1000]]), { base: '#e4ded0', shade: '#928c80', ...m.look, depth: 14, lw: 4 });
    cel(c, box(250, 682, 60, 42, 6), { base: '#2a2e36', lw: 4 }); fill(c, circle(280, 702, 13), '#fff0b0'); glow(c, 280, 702, 200, '255,230,160', .55);
    for (const x of [830, 900]) line(c, [[x, 1040], [x, 880]], '#4a3a2a', 10, 1, false); cel(c, box(806, 810, 120, 80, 30), { base: '#9a6a4a', shade: '#5a3a24', ...m.look, depth: 20, lw: 4 });
  });
  layer(c, cam, 1.05, () => { waveBand(c, t, { y: 1210, amp: 24, len: 330, speed: 1.4, color: '#3c5c68', deep: '#14262e', foam: .6, seed: 7 }); });
  fogBank(c, t, 1090, MIST.grey, .26, 40);
  shade(c, .34);
}
function efBars(c, t, d) {
  efBokeh(c, t, '#1c242e', '#05070a', '170,200,230', 131, 10);
  efPush(c, t, d, 1.02, 1.2, 540, 840, () => faceCU(c, t, 540, 900, 1.5, 'inmate', { lx: lerp(-.6, 0, ease(seg(t, .15, .55))), worry: .35, squint: .2, open: t < .1 ? .1 : undefined }, { key: '200,216,240', rim: '110,150,220', side: -1 }));
  const slide = t * 14;
  for (const x of [96, 372, 760, 1030]) cel(c, box(x - 34 + slide, -200, 68, 2400, 30), { base: '#4a525c', shade: '#14181e', light: [-.8, -.4], depth: 30, lw: 8, rim: '#b8d0ea', rimW: 6 });
  cel(c, box(-200, 1290, 1500, 62, 20), { base: '#4a525c', shade: '#14181e', light: [-.3, -.9], depth: 24, lw: 8 });
  shade(c, .46);
  chip(c, roPop(t, .06), 'ALCATRAZ', '#ffc04d', 290, 140);
}
function efForm(c, t, typed, zoom) {
  efDesk(c, t, ['#3a2a20', '#150e0a']);
  c.save(); c.translate(540, zoom[2]); c.scale(zoom[0], zoom[0]); c.rotate(zoom[1]); c.translate(-540, -1000);
  const done = efPaperSheet(c, 540, 960, 940, 1260, 0, '#ece2c8');
  efText(c, 'CERTIFICATE OF DEATH', 0, -480, 78, '#241a12', 'Anton'); line(c, [[-420, -440], [420, -440]], '#241a12', 7, 1, false); efText(c, '1947', 0, -370, 56, '#4a3a28');
  for (const [i, label] of [[0, 'NAME'], [1, 'DATE']]) { efText(c, label, -400, -250 + i * 110, 40, '#5a4a38', 'Crimson', 'left'); line(c, [[-400, -220 + i * 110], [400, -220 + i * 110]], '#8a7a60', 4, 1, false); efRules(c, -220, -250 + i * 110, 260, 1, 1, 5 + i, '#5a5048'); }
  c.strokeStyle = '#8a1410'; c.lineWidth = 7; c.stroke(box(-424, -40, 848, 330, 14));
  efText(c, 'OCCUPATION', -380, 40, 52, '#241a12', 'Crimson', 'left'); line(c, [[-380, 154], [380, 154]], '#8a7a60', 4, 1, false); line(c, [[-380, 262], [380, 262]], '#8a7a60', 4, 1, false);
  typed(c);
  efRules(c, -400, 380, 800, 4, 62, 71, '#7a6c58');
  done(); c.restore();
}
function efCert(c, t, d, T) {
  efForm(c, t, () => {}, [lerp(.9, 1.2, ease(t / d)), lerp(-.06, 0, t / d), lerp(990, 960, t / d)]);
  const k = ease(seg(t, T.at('calls') - .2, d));
  if (k > 0) { c.save(); c.strokeStyle = '#d9a73c'; c.lineWidth = 8; c.globalAlpha = k * .8; c.stroke(box(540 - 520, 960 + 20, 1040, 400 * k, 20)); c.restore(); }
  shade(c, .4);
  chip(c, roPop(t, .15), '1947', '#ffc04d', 250, 124);
}
function efTyped(c, t, d, T) {
  const text = ['Apprentice', 'Salesman'], s0 = T.at('apprentice') + .02, s1 = T.at('salesman') + .5, total = text.join('').length;
  const n = Math.floor(clamp((t - s0) / (s1 - s0)) * total + .001);
  const strike = (t - s0) / (s1 - s0) * total % 1;
  efForm(c, t, g => {
    let left = n;
    text.forEach((word, row) => {
      g.save(); g.font = '700 104px Crimson'; g.textAlign = 'left'; g.fillStyle = '#17100c';
      const full = g.measureText(word).width, shown = word.slice(0, Math.max(0, left));
      g.fillText(shown, -full / 2, 138 + row * 108);
      if (left > 0 && left < word.length) fill(g, box(-full / 2 + g.measureText(shown).width + 8, 52 + row * 108, 10, 96), '#8a1410', strike < .5 ? 1 : .3);
      g.restore(); left -= word.length;
    });
  }, [lerp(1.2, 1.28, ease(t / d)), 0, 800]);
  shade(c, .34);
}
function efFinale(c, t, d, T) {
  efBokeh(c, t, '#2a2650', '#c0605a', '255,200,140', 139, 20);
  softLayer(c, { x: 540, y: 960, z: 1, r: 0 }, 1, 5, g => efTower(g, 830, 1960, 1720, '#27142a'));
  const wink = t > .55 && t < .95 ? Math.abs((t - .75) / .2) : 1;
  efPush(c, t, d, 1.14, 1.0, 540, 860, () => faceCU(c, t, 470, 860, 1.24, 'lustig', { turn: .2, smirk: 1, smile: .3, arch: .8, squint: .25 + (1 - wink) * .5, lx: .1, open: Math.max(.04, wink), tilt: -.05 }));
  shade(c, .36);
  c.fillStyle = vgrad(c, 1180, 1920, [[0, 'rgba(8,4,12,0)'], [.35, 'rgba(8,4,12,.82)'], [1, 'rgba(8,4,12,.7)']]); c.fillRect(0, 1180, W, 740);
  endCard(c, t, d, T);
}

Object.assign(SHOT_LIBRARY, {
  efTitle: { draw: efTitle, cues: (T, d) => [['shimmer', .05, .11], ['whoosh', d - .3, .07], ['birds', .2, .04, -.3, 1.2]] },
  efEyes: { draw: efEyes, cues: T => [['thud', .02, .17], ['shimmer', T.at('does'), .09]] },
  efStreet: { draw: efStreet, cues: () => [['step', .15, .09], ['step', .65, .09], ['step', 1.15, .09], ['birds', .3, .04, .3, 1.2]] },
  efFace: { draw: efFace, cues: () => [['hit', .15, .17]] },
  efPaper: { draw: efPaper, cues: () => [['whoosh', .02, .09], ['scratch', .15, .05, 0, .6]] },
  efRust: { draw: efRust, cues: () => [['creak', .15, .13], ['clunk', .9, .11]] },
  efPen: { draw: efPen, cues: T => [['scratch', .02, .12, 0, Math.max(.4, T.at('letters'))], ['hit', T.at('letters') + .2, .27]] },
  efEnvelopes: { draw: efEnvelopes, cues: () => [0, 1, 2, 3, 4].map(i => ['thud', i * .13 + .24, .09, i % 2 ? .3 : -.3]) },
  efHotel: { draw: efHotel, cues: () => [['step', .2, .09], ['step', .6, .09], ['shimmer', .15, .06]] },
  efWhisper: { draw: efWhisper, cues: () => [['whoosh', 0, .07], ['heart', .2, .13, 0, 1]] },
  efDown: { draw: efDown, cues: () => [['creak', .05, .13], ['crash', .5, .15], ['clunk', .85, .14]] },
  efDealers: { draw: efDealers, cues: T => [0, 1, 2].map(i => ['whoosh', i * .16, .08, i % 2 ? .4 : -.4]).concat([['shimmer', T.at('metal'), .1]]) },
  efPick: { draw: efPick, cues: () => [['clunk', .2, .18]] },
  efPoisson: { draw: efPoissonShot, cues: () => [['hit', .12, .16], ['shimmer', .45, .07]] },
  efClever: { draw: efClever, cues: (T, d) => [['rise', 0, .07, 0, Math.max(.6, d - .2)]] },
  efRub: { draw: efRub, cues: T => [['shimmer', .15, .07], ['hit', T.at('bribe'), .24], ['shimmer', T.at('bribe') + .1, .09]] },
  efDoubt: { draw: efDoubt, cues: T => [['heart', .15, .17, 0, Math.max(.6, T.at('wins') - .1)], ['shimmer', T.at('wins') + .2, .1]] },
  efSplit: { draw: efSplit, cues: T => [['whoosh', .02, .09, -.4], ['whoosh', .16, .09, .4], ['hit', T.at('real'), .25]] },
  efMoney: { draw: efMoney, cues: T => [['scratch', .08, .08, 0, .5], ['thud', T.at('pays') + .35, .19]] },
  efTrain: { draw: efTrain, cues: (T, d) => [['whoosh', 0, .13, -.5], ['clunk', .2, .1], ['clunk', .42, .09], ['clunk', .64, .1], ['rise', 0, .06, 0, d]] },
  efMap: { draw: efMap, cues: () => [['scratch', .05, .08, 0, .7], ['shimmer', .6, .07]] },
  efRead: { draw: efRead, cues: T => [['thud', T.at('Silent'), .15], ['heart', .1, .1, 0, 1.4]] },
  efShame: { draw: efShame, rain: .45, cues: () => [['heart', .4, .16, 0, 1.7]] },
  efReturn: { draw: efReturn, cues: () => [['step', .2, .12], ['step', .7, .12], ['step', 1.2, .12], ['step', 1.7, .12]] },
  efPhone: { draw: efPhone, cues: () => [['clunk', .1, .2], ['rise', .1, .08, 0, 1]] },
  efPolice: { draw: efPolice, cues: () => [['hit', .02, .28], ['shimmer', .08, .14]] },
  efFake: { draw: efFake, cues: T => [['whoosh', .05, .08], ['hit', T.at('money') + .12, .27]] },
  efRock: { draw: efRock, sea: .8, cues: () => [['wash', 0, .08, 0, .9], ['birds', .05, .05, .3, .6]] },
  efBars: { draw: efBars, cues: () => [['crash', .02, .16], ['clunk', .08, .24]] },
  efCert: { draw: efCert, cues: T => [['thud', .1, .13], ['heart', T.at('calls') - .2, .14, 0, 1]] },
  efTyped: { draw: efTyped, cues: (T, d) => { const a = T.at('apprentice') + .02, b = T.at('salesman') + .5; return Array.from({ length: 9 }, (_, i) => ['clunk', Math.min(d - .05, a + (b - a) * i / 9), .075, i % 2 ? .15 : -.15]); } },
  efFinale: { draw: efFinale, endCard: true, cues: T => [['hit', T.at(T.p.after), .26], ['shimmer', .6, .1]] }
});
