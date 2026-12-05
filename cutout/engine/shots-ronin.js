// Shot library, 47 Ronin set: the Akō incident, 1701 to 1703, in original art.
// Faces are invented for the story, never likenesses. Built on the close-up kit.
'use strict';
Object.assign(CAST, {
  oishi: { skin: ['#e0aa84', '#b4745a', '#7a4434'], hair: ['#14100f', '#050404'], style: 'topknot', iris: ['#6a4a30', '#241408'], jaw: .55, kimono: ['#2c3a5a', '#141c30'], crest: true, wrinkles: true, stubble: true, phase: .5 },
  oishiM: { skin: ['#e0aa84', '#b4745a', '#7a4434'], hair: ['#14100f', '#050404'], style: 'topknot', messy: true, iris: ['#6a4a30', '#241408'], jaw: .55, kimono: ['#3a3a48', '#1a1a24'], crest: false, wrinkles: true, stubble: true, phase: .5 },
  kira: { skin: ['#ecc4a2', '#c48a70', '#8a5444'], hair: ['#9a9aa0', '#5c5c64'], style: 'topknot', brow: '#8a8a90', moustache: 'trim', iris: ['#5a4a38', '#1c1208'], jaw: -.6, kimono: ['#5a2a5c', '#2c1030'], crest: true, wrinkles: true, scar: true, phase: 1.4 },
  asano: { skin: ['#efc8a8', '#c88e74', '#8c5646'], hair: ['#14100f', '#050404'], style: 'topknot', iris: ['#4a3a2c', '#140c06'], jaw: -.3, kimono: ['#2a4a7a', '#142640'], crest: true, phase: .9 },
  spy: { skin: ['#c8946c', '#9a6444', '#6a3a28'], hair: ['#14100f', '#050404'], style: 'topknot', iris: ['#3a2a20', '#0c0806'], jaw: .1, kimono: ['#3a3a3a', '#1a1a1a'], phase: 2.1 }
});
const rnFolk = (coat, extra) => Object.assign({
  coat, legs: ['#2a2c3a', '#15161e'], boot: ['#2a1c14', '#120a06'], cap: null, hair: ['#14100f', '#050404'], topknot: true,
  scarf: null, style: 'tunic', beard: null, skin: PALE, eye: '#2a1a10', sash: '#c9b890'
}, extra);
Object.assign(OUTFITS, {
  rnRonin: rnFolk(['#2c3a5a', '#141c30']),
  rnRonin2: rnFolk(['#4a3a30', '#241a14'], { sash: '#8a2a2a' }),
  rnRonin3: rnFolk(['#3a4a3a', '#1c261c'], { sash: '#c9b890' }),
  rnLord: rnFolk(['#2a4a7a', '#142640'], { sash: '#d9c890' })
});
const RN = {
  dusk: RO.dusk, night: RO.night, dawn: RO.dawn, grey: RO.grey, day: RO.day
};
const RN_LOOK = { light: [-.5, -.8], rim: '#ffc890', rimW: 6, drop: 8 };

// ---- pieces -------------------------------------------------------------------
function rnSnow(c, t, n = 70, a = .8, speed = 1) {
  c.save();
  for (let i = 0; i < n; i++) {
    const z = .4 + hash(i + 5) * .9, x = ((hash(i) * 1300 - 110 + Math.sin(t * .7 + i) * 40 + t * 16 * z) % 1300 + 1300) % 1300 - 110, y = ((hash(i + 9) * 2200 + t * 120 * z * speed) % 2200) - 140;
    fill(c, circle(x, y, 2 + z * 4.5), '#ffffff', a * (.35 + z * .45));
  }
  c.restore();
}
function rnLantern(c, x, y, s, lit = true, rgb = '255,120,60') {
  c.save(); c.translate(x, y); c.scale(s, s);
  line(c, [[0, -150], [0, -96]], '#1a1210', 6, 1, false);
  cel(c, box(-34, -104, 68, 22, 6), { base: '#2a1c14', shade: '#100a06', light: [-.6, -.7], depth: 8, lw: 4 });
  const body = oval(0, 0, 66, 88);
  cel(c, body, { base: lit ? '#e8452a' : '#8a3a30', shade: '#8a1c10', light: [-.6, -.7], depth: 20, lw: 5 });
  c.save(); c.clip(body); for (let i = -3; i <= 3; i++) line(c, [[-64, i * 22], [0, i * 22 + 8], [64, i * 22]], '#4a0e08', 3, .6); fill(c, oval(0, 0, 34, 62), '#ffd69a', lit ? .35 : 0); c.restore();
  cel(c, box(-34, 74, 68, 20, 6), { base: '#2a1c14', shade: '#100a06', light: [-.6, -.7], depth: 8, lw: 4 });
  if (lit) glow(c, 0, 0, 330, rgb, .5 * flicker(FILM_T + x));
  c.restore();
}
function rnShoji(c, x, y, w, h, lit = .5) {
  cel(c, box(x, y, w, h, 6), { base: lit > 0 ? '#f6e6c2' : '#cfc4a8', shade: '#b8a880', light: [-.4, -.9], depth: 16, lw: 6 });
  c.save(); c.strokeStyle = '#3a2416'; c.lineWidth = 9;
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + w * i / 4, y); c.lineTo(x + w * i / 4, y + h); c.stroke(); }
  for (let j = 1; j < 6; j++) { c.beginPath(); c.moveTo(x, y + h * j / 6); c.lineTo(x + w, y + h * j / 6); c.stroke(); }
  c.lineWidth = 16; c.stroke(box(x, y, w, h, 6)); c.restore();
}
// a tiered castle keep on a stone base
function rnCastle(c, x, y, s, cols, look, lit = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  cel(c, poly([[-420, 0], [-340, -190], [340, -190], [420, 0]]), { base: '#7a756c', shade: '#3e3a36', ...look, depth: 40, lw: 5 });
  for (let i = 0; i < 6; i++) line(c, [[-400 + i * 40, -10 - i * 6], [400 - i * 40, -10 - i * 6]], '#3e3a36', 3, .5, false);
  const tier = (w, yb, h, roofH) => {
    cel(c, box(-w, yb - h, w * 2, h, 4), { base: cols[0], shade: cols[1], ...look, depth: 22, lw: 5 });
    for (let k = -2; k <= 2; k++) fill(c, box(k * w * .36 - 18, yb - h * .66, 36, h * .4, 4), lit > 0 ? '#ffc866' : '#2a2428');
    cel(c, smooth([[-w - 90, yb - h + 18, 1], [-w - 40, yb - h - 4], [-w * .5, yb - h - roofH * .6], [0, yb - h - roofH], [w * .5, yb - h - roofH * .6], [w + 40, yb - h - 4], [w + 90, yb - h + 18, 1], [w * .6, yb - h + 6], [0, yb - h + 2], [-w * .6, yb - h + 6]]), { base: '#3a3c4c', shade: '#1a1c28', ...look, depth: 18, lw: 5 });
  };
  tier(300, -190, 160, 80); tier(230, -350, 150, 80); tier(160, -500, 140, 120);
  cel(c, poly([[-210, -640], [0, -780], [210, -640]]), { base: '#3a3c4c', shade: '#1a1c28', ...look, depth: 18, lw: 5 });
  c.restore();
}
function rnEdoRow(c, y, o) {
  const { seed = 1, s = 1, x0 = -700, x1 = 1780, look = RN_LOOK, lit = .5, snow = false } = o;
  for (let x = x0, i = 0; x < x1; i++) {
    const w = (260 + hash(seed + i) * 140) * s, h = (190 + hash(seed + i + 4) * 90) * s;
    cel(c, box(x, y - h, w, h + 300 * s), { base: '#6a4a32', shade: '#33200f', ...look, depth: 22 * s, lw: 4 });
    cel(c, smooth([[x - 40 * s, y - h + 14, 1], [x + 10 * s, y - h - 6 * s], [x + w * .5, y - h - 56 * s], [x + w - 10 * s, y - h - 6 * s], [x + w + 40 * s, y - h + 14, 1], [x + w, y - h + 40 * s], [x, y - h + 40 * s]]), { base: snow ? '#e8eef2' : '#3a3c4c', shade: snow ? '#9aa8b4' : '#1a1c28', ...look, depth: 16 * s, lw: 4 });
    const cols = Math.max(2, Math.round(w / (70 * s)));
    for (let k = 0; k < cols; k++) { const on = hash(seed + i * 5 + k) < lit; fill(c, box(x + (k + .5) * w / cols - 22 * s, y - h + 60 * s, 44 * s, 110 * s, 4), on ? '#ffc866' : '#2a2030'); }
    for (let k = 0; k < 2; k++) { const nx = x + w * (.25 + k * .5); fill(c, box(nx - 26 * s, y - 52 * s, 52 * s, 80 * s, 3), '#1c2a5a', .9); }
    x += w + 6;
  }
}
function rnScene(c, cam, t, o, draw) { // a Japanese exterior: sky, far hills, castle or town, ground
  const m = RN[o.mood || 'dusk'], hz = o.hz || 1100;
  roSky(c, t, cam, m, o);
  softLayer(c, cam, .26, 2, g => { g.fillStyle = m.far[1]; g.fill(smooth([[-900, hz + 40, 1], [-300, hz - 180], [200, hz - 90], [560, hz - 260], [1000, hz - 120], [1500, hz - 220], [2100, hz - 60], [2200, hz + 40, 1]])); if (o.castleFar) rnCastle(g, 800, hz - 40, .48, [m.far[0], m.far[1]], m.look); });
  layer(c, cam, .42, () => fogBank(c, t, hz - 80, MIST[o.mood || 'dusk'], .22));
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, hz, 2300, [[0, o.snow ? '#dfe8f0' : m.sand[0]], [1, o.snow ? '#6a7a92' : m.sand[1]]]);
    c.fillRect(-1200, hz, 3500, 1800);
    for (let i = 0; i < 40; i++) fill(c, oval(-500 + hash(i + 3) * 2100, hz + 90 + hash(i + 13) * 800, 6 + hash(i) * 16, 4), o.snow ? '#b8c4d4' : m.sand[1], .7);
    if (draw) draw(m);
  });
  if (o.snow) rnSnow(c, t, 60, .75);
  lensMotes(c, t, '255,214,160', 8, .24);
}
// 47 featureless figures in files
function rnColumn(c, t, x0, y0, dx, dy, n, s, color, lanterns = false) {
  roSil(c, color, g => { for (let i = 0; i < n; i++) { const x = x0 + dx * i + (hash(i) - .5) * 14, y = y0 + dy * i, k = s * (1 - i * .004); person(g, t, x, y, k, 'rnRonin', 1, { handF: [20, -330] }, RN_LOOK); } });
  if (lanterns) for (let i = 0; i < n; i += 3) glow(c, x0 + dx * i, y0 + dy * i - 260 * s, 120, '255,150,70', .4);
}
const rnBlood = '#d83a2a';
const rnSpot = (c, a = .8) => dim(c, 540, 900, 300, 1100, a);

// ---- shots ----------------------------------------------------------------------
function rnTitle(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 760, 1.5], [d, 540, 960, 1.06]], easeOut);
  rnScene(c, cam, t, { mood: 'dusk', hz: 1180, sun: [820, 900, 64], castleFar: true, snow: false }, m => {
    rnColumn(c, t, 80, 1500, 30, 10, 24, .5, '#150a14');
    rnColumn(c, t, 150, 1640, 36, 14, 23, .66, '#0c060c');
  });
  roScrim(c); shade(c, .26);
  c.save(); c.textAlign = 'center'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 24 * SCALE; c.fillStyle = '#f3ede0'; c.font = '104px Anton'; c.fillText('THE FORTY-SEVEN', 540, 200); c.fillStyle = '#ff5a44'; c.font = '176px Anton'; c.fillText('RŌNIN', 540, 372); c.font = '700 46px Crimson'; c.fillStyle = '#f3e6d6'; c.fillText(T.p.subtitle, 540, 442); c.restore();
}
function rnEyes(c, t, d, T) {
  const u = ease(seg(t, .1, d));
  eyesCU(c, t, 'oishi', { zoom: lerp(3.4, 3.9, easeOut(t / d)), open: t < .1 ? t / .1 : 1, lx: lerp(-.6, .2, u), squint: .15 + u * .25, brow: .1,
    reflect: (g, x, y, r) => { glow(g, x, y + 4, r, '255,150,70', .8, 'source-over'); fill(g, box(x - r * .5, y - r * .15, r, r * .5, 4), '#e8d8b0', .8); } });
  lensMotes(c, t, '255,190,120', 8, .3);
}
function rnKira(c, t, d, T) {
  efBokeh(c, t, '#3a2a14', '#120a06', '255,200,110', 301, 18);
  const u = ease(seg(t, .25, .8));
  efPush(c, t, d, 1.0, 1.12, 540, 900, () => faceCU(c, t, 540, 940, 1.36, 'kira', { turn: .24, tilt: .06 * u, smirk: u, arch: u, lx: .45, squint: .2 + u * .2, smile: .15 * u }));
  shade(c, .36);
  familyTag(c, t - .12, 'KIRA', 'The court official', '#ffc04d', 300);
}
function rnAsano(c, t, d, T) {
  efBokeh(c, t, '#3a1010', '#0e0406', '255,100,70', 311, 12);
  const u = ease(seg(t, .2, d - .25));
  efPush(c, t, d, 1.0, 1.2, 540, 880, () => faceCU(c, t, 540, 940, 1.38, 'asano', { frown: u, squint: .1 + u * .35, worry: .3 * (1 - u), sweat: u, brow: -.2 * u, lx: lerp(.2, .5, u), purse: u * .8, tilt: Math.sin(t * 20) * .006 * u }, { key: '255,120,90', rim: '255,70,60', side: -1 }));
  fill(c, box(0, 0, W, H), '#ff2a14', .1 * u);
  shade(c, .4);
  familyTag(c, t - .12, 'LORD ASANO', 'Of the Akō domain', '#ffc04d', 300);
}
function rnDagger(c, t, d, T) {
  const at = T.at('dagger') - .12, a = ease(seg(t, at, at + .1));
  c.fillStyle = vgrad(c, -100, 2000, [[0, '#4a2c14'], [1, '#1a0e06']]); c.fillRect(-200, -200, 1500, 2400);
  for (let x = -60; x < 1200; x += 220) { fill(c, box(x, 200, 200, 1100, 6), '#d8b060', .8); line(c, [[x + 100, 1300], [x + 100, 260]], '#6a4a1c', 5, .5, false); }
  roPine(c, 300, 1100, .6, ['#3a5a3a', '#1c3220'], [-.5, -.8]); roPine(c, 800, 1160, .5, ['#3a5a3a', '#1c3220'], [-.5, -.8]);
  c.fillStyle = vgrad(c, 1300, 2000, [[0, '#6a4020'], [1, '#2a1408']]); c.fillRect(-200, 1300, 1500, 800);
  efPush(c, t, d, 1.0, 1.16, 540, 1000, () => {
    handCU(c, 560, 1700, -.08, 1.4, 'grip', { sleeve: ['#2a4a7a', '#142640'], held: g => {
      const out = easeOut(seg(t, at - .05, at + .2)); g.save(); g.translate(-20, -170);
      cel(g, box(-44, -150, 88, 180, 10), { base: '#2a1a14', shade: '#100806', light: [-.6, -.7], depth: 10, lw: 5 });
      cel(g, poly([[-44, -150], [44, -150], [34, -150 - 620 * out], [-34, -150 - 620 * out]]), { base: '#e0e6ea', shade: '#7a8690', light: [-.6, -.7], depth: 16, lw: 5 });
      g.restore(); } });
  });
  if (a > 0) { c.save(); c.globalCompositeOperation = 'lighter'; fill(c, box(0, 0, W, H), '#ffffff', .75 * (1 - a * .0) * (1 - seg(t, at + .1, at + .45))); c.restore(); }
  shade(c, .36);
  chip(c, roPop(t, at - .05), 'INSIDE THE PALACE', '#ff6a4c', 300, 92);
}
function rnScroll(c, t, d, T, kind) {
  c.fillStyle = vgrad(c, -100, 2000, [[0, '#2a1a14'], [1, '#0a0605']]); c.fillRect(-200, -200, 1500, 2400);
  for (let i = 0; i < 18; i++) fill(c, circle(hash(i + 70) * 1100, hash(i + 80) * 1900, 8 + hash(i + 90) * 40), '#ffc87a', .03);
  efPush(c, t, d, 1.0, 1.1, 540, 900, () => {
    const open = easeOut(seg(t, 0, .45)), h = 1200 * open + 60;
    c.save(); c.translate(540, 920);
    fill(c, box(-300 + 24, -h / 2 + 36, 600, h, 6), '#000', .35);
    cel(c, box(-300, -h / 2, 600, h, 6), { base: '#eadab4', shade: '#b8a276', light: [-.5, -.8], depth: 22, lw: 6 });
    for (const sy of [-h / 2, h / 2]) { cel(c, box(-340, sy - 26, 680, 52, 24), { base: '#6a3a1c', shade: '#321a08', light: [-.5, -.8], depth: 14, lw: 6 }); fill(c, circle(-352, sy, 24), '#d9b060'); fill(c, circle(352, sy, 24), '#d9b060'); }
    c.save(); c.beginPath(); c.rect(-300, -h / 2, 600, h); c.clip();
    for (let col = 0; col < 5; col++) for (let r = 0; r < 14; r++) { const y = -h / 2 + 90 + r * 80; if (y > h / 2 - 50) break; const k = clamp(((t - .15) * 14 - col * 14 - r) / 6); if (k <= 0) continue; line(c, [[-190 + col * 96, y], [-190 + col * 96 + (hash(col * 31 + r) - .5) * 30, y + 26], [-190 + col * 96 - (hash(col * 31 + r + 3) - .5) * 30, y + 52 * k]], '#1c1008', 11, .9); }
    c.restore(); c.restore();
    const q = T.at(kind === 2 ? 'orders' : 'die') - .05, u = seg(t, q, q + .2);
    if (u > 0) { const k = lerp(2.2, 1, easeOut(u)); c.save(); c.translate(560, 1290); c.rotate(-.12); c.scale(k, k); c.globalAlpha = clamp(u * 3); cel(c, box(-86, -86, 172, 172, 18), { base: '#c4281c', shade: '#7a100a', light: [-.5, -.8], depth: 12, lw: 5 }); c.strokeStyle = '#f2d8c0'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-40, -44); c.lineTo(40, -44); c.moveTo(0, -44); c.lineTo(0, 46); c.moveTo(-44, 6); c.lineTo(44, 6); c.moveTo(-34, 46); c.lineTo(34, 46); c.stroke(); c.restore(); }
  });
  shade(c, .4);
}
const rnVerdict = (c, t, d, T) => { rnScroll(c, t, d, T, 1); chip(c, roPop(t, .1), T.p.chip || 'THAT SAME DAY', '#ff6a4c', 300, 100); };
function rnEdo(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 820, 1.4], [d, 540, 1000, 1.06]], easeOut);
  rnScene(c, cam, t, { mood: 'dusk', hz: 1160, sun: [800, 940, 66] }, m => {
    rnCastle(c, 540, 1260, 1.02, ['#e6d8c4', '#9a8a78'], m.look, 1);
    for (let i = 0; i < 5; i++) gWalker(c, t, 100 + i * 220 + t * 40, 1560 + (i % 2) * 70, .64 + (i % 2) * .08, ['rnRonin', 'rnRonin2', 'rnRonin3'][i % 3], i * .3, m.look, i % 2 ? 1 : -1);
    rnLantern(c, 90, 1380, .9, true); rnLantern(c, 990, 1380, .9, true);
  });
  shade(c, .3);
  chip(c, roPop(t, .12), 'EDO, JAPAN. 1701', '#ffc04d', 300, 104);
}
function rnGate(c, t, d, T) {
  const cam = camKeys(t, [[0, 500, 1080, 1.06], [d, 600, 1040, 1.2]]);
  rnScene(c, cam, t, { mood: 'grey', hz: 1180, cloud: '40,44,52', cloudA: .85, cloudN: 10 }, m => {
    rnCastle(c, 340, 1230, .82, ['#d8d2c4', '#8e887c'], m.look);
    const pole = 760; line(c, [[pole, 1250], [pole, 640]], '#2a1c12', 14, 1, false);
    const fall = ease(seg(t, .15, d * .85)), by = lerp(680, 1100, fall);
    cel(c, smooth([[pole, by - 20, 1], [pole + 190, by - 4], [pole + 200, by + 150 + Math.sin(t * 5) * 8], [pole, by + 160, 1]]), { base: '#2a4a7a', shade: '#142640', ...m.look, depth: 14, lw: 4 });
    fill(c, circle(pole + 100, by + 78, 40), '#f1ece0');
    gWalker(c, t, 700 + t * 50, 1560, .62, 'rnRonin', 0, m.look, 1); gWalker(c, t, 860 + t * 46, 1520, .58, 'rnRonin2', .3, m.look, 1); gWalker(c, t, 980 + t * 54, 1600, .66, 'rnRonin3', .6, m.look, 1);
  });
  c.save(); c.globalAlpha = .5; rnSnow(c, t, 30, .4); c.restore();
  shade(c, .34);
  chip(c, roPop(t, .12), 'THE DOMAIN IS SEIZED', '#ffc04d', 290, 84);
}
function rnLoose(c, t, d, T) {
  efBokeh(c, t, '#2a2e3a', '#0a0a10', '170,190,230', 331, 14);
  rnSnow(c, t, 50, .5);
  const u = ease(seg(t, .2, d));
  efPush(c, t, d, 1.0, 1.14, 540, 900, () => faceCU(c, t, 540, 940, 1.36, 'oishiM', { lx: lerp(-.2, .3, u), ly: .4, worry: .3, squint: .15, open: .85 }, { key: '170,200,250', rim: '120,150,220', side: -1 }));
  shade(c, .4);
  chip(c, roPop(t, .12), 'RŌNIN: NO MASTER', '#ffc04d', 290, 92);
}
function rnDrink(c, t, d, T) {
  efBokeh(c, t, '#4a1a10', '#140806', '255,120,70', 341, 22);
  const u = ease(seg(t, .1, .7));
  efPush(c, t, d, 1.0, 1.1, 540, 900, () => {
    faceCU(c, t, 540, 900, 1.36, 'oishi', { blush: 1, smile: .7 * u, tilt: Math.sin(t * 2.2) * .07, open: lerp(.8, .4, u), lx: Math.sin(t * 1.6) * .5, ly: .2, brow: .2 }, { key: '255,150,90', rim: '255,100,60', side: -1 });
    handCU(c, 700, 2150 - u * 330, .05, 1.8, 'grip', { sleeve: ['#2c3a5a', '#141c30'], held: g => { g.save(); g.translate(-30, -190); cel(g, smooth([[-80, -40, 1], [80, -40, 1], [66, 70], [-66, 70]]), { base: '#e8e0d0', shade: '#a8a090', light: [-.6, -.7], depth: 14, lw: 5 }); fill(g, oval(0, -34, 72, 14), '#d8b868'); g.restore(); } });
  });
  shade(c, .36);
}
function rnPour(c, t, d, T) {
  c.fillStyle = vgrad(c, -100, 2000, [[0, '#2a1208'], [1, '#0a0503']]); c.fillRect(-200, -200, 1500, 2400);
  for (const [x, y] of [[100, 420], [980, 640], [200, 1500], [900, 1700]]) rnLantern(c, x, y, 1.3, true);
  efPush(c, t, d, 1.0, 1.12, 540, 1000, () => {
    const L = { light: [-.6, -.7], rim: '#ffcf8a', rimW: 6, drop: 10 };
    const fill_ = .45 + .45 * ease(t / d);
    cel(c, smooth([[330, 1230, 1], [750, 1230, 1], [700, 1520], [540, 1560], [380, 1520]]), { base: '#e8e0d0', shade: '#a8a090', ...L, depth: 30, lw: 7 });
    c.save(); c.clip(smooth([[336, 1236, 1], [744, 1236, 1], [696, 1514], [540, 1552], [384, 1514]])); fill(c, box(300, 1236 + (1 - fill_) * 280, 500, 400), '#f4e6a4', .95); c.restore();
    c.save(); c.translate(540, 1236); for (let i = 0; i < 3; i++) { const r = ((t * .9 + i / 3) % 1); c.strokeStyle = `rgba(255,255,230,${.6 * (1 - r)})`; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 40 + r * 150, 10 + r * 34, 0, 0, TAU); c.stroke(); } c.restore();
    // the flask, tipped over the cup
    c.save(); c.translate(980, 620); c.rotate(-.5 - Math.sin(t * 2) * .02);
    cel(c, smooth([[-110, 40, 1], [-70, 360, 1], [160, 360, 1], [140, 40, 1], [70, -120], [40, -260, 1], [-40, -260, 1], [-70, -120]]), { base: '#3a4a6a', shade: '#1a2438', ...L, depth: 34, lw: 7 });
    line(c, [[-50, 160], [-40, 320]], '#a8b8d8', 12, .35, false); c.restore();
    const tipx = 628, tipy = 910, wob = Math.sin(t * 22) * 3;
    line(c, [[tipx, tipy], [tipx + wob, 1100], [540 + wob, 1236]], '#f8ecb0', 16, .95);
    for (let i = 0; i < 10; i++) { const u = (t * 2.4 + hash(i)) % 1; fill(c, circle(540 + (hash(i + 4) - .5) * 160 * u, 1236 - u * 40 * hash(i + 6), 5 * (1 - u) + 2), '#fff6c8', 1 - u); }
  });
  shade(c, .4);
  chip(c, roPop(t, .12), 'DRINK AFTER DRINK', '#ffc04d', 300, 96);
}
function rnStreet(c, t, d, T) {
  const cam = camKeys(t, [[0, 420, 1180, 1.12], [d, 640, 1170, 1.2]]);
  rnScene(c, cam, t, { mood: 'night', hz: 1160, stars: .6, moon: [880, 300, 40], cloud: '30,44,76' }, m => {
    rnEdoRow(c, 1160, { seed: 5, s: .86, look: m.look, lit: .7 });
    for (const x of [140, 420, 700, 980]) { rnLantern(c, x, 1260, .8, true); }
    for (const [x, y, ph] of [[860, 1560, 0], [980, 1520, .7], [700, 1500, 1.4]]) roSil(c, '#1a0c16', g => person(g, t, x, y, .62, 'rnRonin2', -1, { head: { mouth: .45 * Math.abs(Math.sin(t * 9 + ph)), rot: Math.sin(t * 3 + ph) * .1, brow: .6 } }, m.look));
    gWalker(c, t, 260 + t * 70 + Math.sin(t * 3) * 36, 1640, .98, 'rnRonin', Math.sin(t * 1.4) * .2, m.look, 1, { sway: Math.sin(t * 3) * 60 });
  });
  shade(c, .32);
  chip(c, roPop(t, .12), T.p.chip || 'LET THEM LAUGH', '#ffc04d', 290, 100);
}
function rnSpy(c, t, d, T) {
  c.fillStyle = vgrad(c, -100, 2000, [[0, '#2a1a14'], [1, '#0c0705']]); c.fillRect(-200, -200, 1500, 2400);
  const slit = 130, relax = ease(seg(t, d * .55, d * .85));
  rnShoji(c, -20, 160, 1120, 1600, .6);
  glow(c, 540, 900, 900, '255,200,120', .3);
  // the peephole
  c.save(); const hole = box(150, 800, 780, slit + 60, 20); c.clip(hole); c.fillStyle = '#06030a'; c.fillRect(0, 0, W, H);
  c.translate(0, 70); eyesCU(c, t, 'spy', { zoom: 1.5, lx: lerp(Math.sin(t * 3.2) * .7, 0, relax), squint: .1 + relax * .5, open: lerp(1, .6, relax) }, { key: '200,170,120', rim: '90,110,160', side: -1 }); c.restore();
  c.save(); c.strokeStyle = '#1c1008'; c.lineWidth = 14; c.stroke(box(150, 800, 780, slit + 60, 20)); c.restore();
  dim(c, 540, 900, 380, 1200, .5);
  chip(c, roPop(t, .12), 'THE SPIES RELAX', '#ffc04d', 290, 96);
}
function rnNight(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 1100, 1.1], [d, 540, 1160, 1.3]]);
  rnScene(c, cam, t, { mood: 'night', hz: 1150, stars: .8, moon: [220, 360, 46], cloud: '30,44,76', snow: true }, m => {
    rnEdoRow(c, 1150, { seed: 9, s: .9, look: m.look, lit: .2, snow: true });
    const u = easeOut(seg(t, 0, d));
    rnColumn(c, t, 520 - 40, 1260 + u * 40, -26, 10, 14, .46, '#0a0612', true);
    rnColumn(c, t, 560, 1330 + u * 40, 28, 14, 14, .58, '#08040e', true);
    rnColumn(c, t, 300, 1500 + u * 60, 62, 28, 9, .86, '#05030a', true);
    rnColumn(c, t, 640, 1560 + u * 60, 46, 22, 10, .94, '#05030a', true);
    for (const x of [200, 520, 840]) { rnLantern(c, x + u * 40, 1700, 1.0, true); }
  });
  shade(c, .38);
  chip(c, roPop(t, .12), 'A WINTER NIGHT', '#bfe4ff', 290, 100);
}
function rnVow(c, t, d, T) {
  if (T.p.tag) { rnVowFace(c, t, d, T); familyTag(c, t - .12, 'ŌISHI', 'Leader of the 47', '#ffc04d', 300); return; }
  rnVowFace(c, t, d, T);
}
function rnVowFace(c, t, d, T) {
  efBokeh(c, t, '#0c1428', '#05070e', '255,150,70', 351, 12);
  rnSnow(c, t, 50, .45);
  const u = ease(seg(t, .1, .6));
  efPush(c, t, d, 1.04, 1.2, 540, 880, () => faceCU(c, t, 540, 940, 1.38, 'oishi', { frown: .7, squint: .3 + u * .2, brow: -.3, lx: .15, purse: .6, pupil: .8 }, { key: '255,160,90', rim: '120,150,255', side: -1 }));
  shade(c, .4);
}
function rnBreak(c, t, d, T) {
  c.fillStyle = vgrad(c, -100, 2000, [[0, '#0e1630'], [1, '#05070e']]); c.fillRect(-200, -200, 1500, 2400);
  const hit = .5, k = Math.max(0, t - hit), open = easeOut(seg(t, hit, hit + .5));
  const shake = t > hit ? Math.exp(-k * 8) * 22 * Math.sin(k * 80) : 0;
  c.save(); c.translate(shake, 0);
  for (const s of [-1, 1]) {
    c.save(); c.translate(540 + s * 8, 1100); c.rotate(s * open * .75); c.translate(-s * 8 - 540, -1100);
    const x0 = s < 0 ? 40 : 540;
    cel(c, box(x0, 420, 500, 1360, 8), { base: '#5a3a24', shade: '#2a160a', light: [-.6, -.7], depth: 34, lw: 8 });
    for (let i = 1; i < 6; i++) line(c, [[x0 + i * 83, 428], [x0 + i * 83, 1772]], '#2a160a', 5, .6, false);
    for (const y of [640, 1500]) { fill(c, box(x0, y - 36, 500, 72, 6), '#2a2c34'); for (let r = 0; r < 5; r++) fill(c, circle(x0 + 50 + r * 100, y, 12), '#8a8e9a'); }
    c.restore();
  }
  c.restore();
  if (open > 0) { c.save(); c.globalAlpha = open * .9; fill(c, oval(540, 1100, 400 * open, 880), '#ffbe70', .55); c.restore(); glow(c, 540, 1100, 800, '255,170,80', .5 * open); }
  const log = Math.max(0, 1 - Math.abs(t - hit) * 4);
  if (t < hit + .1) { c.save(); c.translate(540, 1100 + 60); c.rotate(.0); const lx = lerp(-1000, 0, ease(seg(t, 0, hit))); cel(c, box(lx - 500, -70, 1000, 140, 40), { base: '#7a4a2a', shade: '#3a1c0c', light: [-.6, -.7], depth: 26, lw: 8 }); c.restore(); }
  rnSnow(c, t, 70, .8, 1.6);
  if (t > hit) for (let i = 0; i < 20; i++) { const u = k * (1.2 + hash(i)); fill(c, circle(540 + (hash(i + 3) - .5) * 900 * u, 1100 + (hash(i + 8) - .3) * 500 * u, 5 + hash(i) * 8), '#e8e0d0', .8 * Math.max(0, 1 - k)); }
  shade(c, .3);
  chip(c, roPop(t, .12), 'THEY STORM IN', '#ff6a4c', 290, 110);
}
function rnBed(c, t, d, T) {
  c.fillStyle = vgrad(c, -100, 2000, [[0, '#3a2414'], [1, '#150a06']]); c.fillRect(-200, -200, 1500, 2400);
  for (let y = 200; y < 2000; y += 150) for (let x = -50; x < 1200; x += 300) { line(c, [[x, y], [x + 300, y]], '#241408', 6, .5, false); }
  efPush(c, t, d, 1.0, 1.12, 540, 1000, () => {
    const L = { light: [-.4, -.9], rim: '#ffcf8a', rimW: 6, drop: 10 };
    cel(c, smooth([[-100, 700, 1], [1200, 700, 1], [1200, 1700], [-100, 1700]]), { base: '#d8c8e0', shade: '#8a7aa0', ...L, depth: 50, lw: 8 });
    c.save(); c.clip(box(-100, 700, 1300, 1000)); for (let i = 0; i < 6; i++) line(c, [[-100, 820 + i * 150], [300, 800 + i * 150 + hash(i) * 40], [800, 830 + i * 150], [1200, 810 + i * 150]], '#8a7aa0', 6, .5); c.restore();
    cel(c, smooth([[160, 860, 1], [920, 840], [980, 1000, 1], [180, 1020]]), { base: '#6a4a8a', shade: '#38244e', ...L, depth: 30, lw: 7 });
    handCU(c, 540, lerp(2300, 1800, ease(seg(t, .05, .6))), -.0, 1.5, 'flat', { sleeve: ['#2c3a5a', '#141c30'], len: 1200 });
    for (let i = 0; i < 9; i++) { const u = (t * .45 + i / 9) % 1; fill(c, oval(300 + hash(i) * 500 + Math.sin(u * 7 + i) * 40, 1500 - u * 700, 40 + u * 70, 20 + u * 50), '#fff4d8', .22 * (1 - u)); }
  });
  glow(c, 540, 1300, 700, '255,170,90', .16);
  shade(c, .4);
  chip(c, roPop(t, .12), 'STILL WARM', '#ffc04d', 300, 120);
}
function rnCourt(c, t, d, T) {
  const reveal = ease(seg(t, .25, d * .8));
  c.fillStyle = vgrad(c, -100, 2000, [[0, '#1c2c4c'], [1, '#080c18']]); c.fillRect(-200, -200, 1500, 2400);
  rnSnow(c, t, 80, .85, .8);
  efPush(c, t, d, 1.0, 1.28, 540, 1050, () => {
    roPine(c, 800, 1500, .8, ['#2c4438', '#16251f'], [-.4, -.9]);
    roSil(c, '#05070e', g => person(g, t, 360, 1620, .8, 'rnRonin', 1, { lean: .5, head: { rot: .2 } }, RN_LOOK));
    glow(c, 360, 1500, 300, '255,150,80', .25);
    // the hanging scroll rolls aside
    const sy = lerp(520, -700, reveal);
    cel(c, box(40, sy, 1000, 1100, 6), { base: '#3a2a1c', shade: '#1a1008', light: [-.5, -.8], depth: 28, lw: 7 });
    cel(c, box(300, sy + 60, 480, 900, 6), { base: '#eadab4', shade: '#b8a276', light: [-.5, -.8], depth: 16, lw: 5 });
    for (let r = 0; r < 8; r++) line(c, [[400 + hash(r) * 40, sy + 160 + r * 100], [540, sy + 190 + r * 100], [680 - hash(r + 4) * 40, sy + 170 + r * 100]], '#1c1008', 12, .85);
    fill(c, box(0, 1620 - 40, 1100, 500), '#1a2234');
  });
  shade(c, .36);
  chip(c, roPop(t, .12), 'A HIDDEN COURTYARD', '#ffc04d', 290, 88);
}
function rnKiraFear(c, t, d, T) {
  efBokeh(c, t, '#0c1428', '#05070e', '170,200,255', 361, 10);
  rnSnow(c, t, 40, .4);
  const u = ease(seg(t, .1, .5));
  efPush(c, t, d, 1.0, 1.18, 540, 880, () => faceCU(c, t, 540 + Math.sin(t * 38) * 3 * u, 940, 1.38, 'kira', { worry: 1, sweat: 1, pupil: .7, mouth: .12 + .08 * Math.sin(t * 7), brow: .6, lx: Math.sin(t * 5) * .4, tilt: -.03 }, { key: '180,210,255', rim: '255,150,90', side: 1 }));
  shade(c, .42);
}
function rnOffer(c, t, d, T) {
  c.fillStyle = vgrad(c, -100, 2000, [[0, '#161e30'], [1, '#05070e']]); c.fillRect(-200, -200, 1500, 2400);
  rnSnow(c, t, 40, .35);
  const u = ease(seg(t, .05, .7));
  efPush(c, t, d, 1.0, 1.12, 540, 1000, () => {
    const L = { light: [-.5, -.8], rim: '#a8c8ff', rimW: 6, drop: 10 };
    cel(c, box(150, lerp(1500, 1000, u), 780, 300, 16), { base: '#6a1c1c', shade: '#321010', ...L, depth: 24, lw: 8 });
    const y = lerp(1500, 1000, u);
    cel(c, box(210, y - 76, 660, 52, 12), { base: '#2a1a14', shade: '#100806', ...L, depth: 12, lw: 6 });
    cel(c, poly([[160, y - 28], [860, y - 28], [820, y + 2], [160, y + 2]]), { base: '#e0e6ea', shade: '#7a8690', ...L, depth: 10, lw: 5 });
    line(c, [[180, y - 22], [820, y - 22]], '#ffffff', 4, .7, false);
    handCU(c, 60, 2250 - u * 330, .9, 1.2, 'flat', { sleeve: ['#2c3a5a', '#141c30'] }); handCU(c, 1020, 2250 - u * 330, -.9, 1.2, 'flat', { sleeve: ['#2c3a5a', '#141c30'], mirror: true });
  });
  shade(c, .38);
  chip(c, roPop(t, .12), 'AN HONORABLE DEATH', '#ffc04d', 290, 86);
}
function rnSlash(c, t, d, T) {
  const at = T.at('end') - .1, k = seg(t, at, at + .14);
  c.fillStyle = '#05070e'; c.fillRect(0, 0, W, H);
  eyesCU(c, t, 'kira', { zoom: 3.1 + .35 * t / d, pupil: lerp(.8, 1.2, k), lx: 0, worry: .6, sweat: 1, open: 1 - seg(t, at, at + .1) * .2 }, { key: '180,210,255', rim: '255,120,80', side: -1 });
  if (k > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#ffffff'; c.lineCap = 'round'; c.lineWidth = 44 * (1 - k * .6); c.globalAlpha = 1 - seg(t, at + .12, at + .4); c.beginPath(); c.moveTo(-80, 360 + k * 300); c.lineTo(lerp(-80, 1160, easeOut(k)), lerp(360, 1560, easeOut(k))); c.stroke(); c.restore(); }
  fill(c, box(0, 0, W, H), '#ffffff', .8 * (k > .5 ? 1 - seg(t, at + .08, at + .3) : 0));
  fill(c, box(0, 0, W, H), '#000000', ease(seg(t, at + .22, at + .5)));
}
function rnProcession(c, t, d, T) {
  const cam = camKeys(t, [[0, 560, 1120, 1.1], [d, 420, 1100, 1.26]]);
  rnScene(c, cam, t, { mood: 'dawn', hz: 1110, sun: [230, 1030, 70], castleFar: false, snow: true }, m => {
    rnColumn(c, t, 940, 1360, -34, 8, 16, .52, '#2a1624');
    rnColumn(c, t, 980, 1500, -44, 14, 16, .74, '#1a0c18');
    rnColumn(c, t, 1060, 1640, -52, 20, 14, .96, '#10060e');
    for (const x of [120, 520, 920]) roPine(c, x + 50, 1180, .5, ['#34503e', '#1c2e26'], m.look.light);
  });
  shade(c, .3);
  chip(c, roPop(t, .12), 'AT DAWN', '#ffc04d', 290, 112);
}
function rnGrave(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 1100, 1.04], [d, 540, 1180, 1.3]]);
  rnScene(c, cam, t, { mood: 'dawn', hz: 1060, sun: [860, 960, 66], snow: true }, m => {
    roPine(c, 120, 1180, .8, ['#34503e', '#1c2e26'], m.look.light); roPine(c, 990, 1160, .7, ['#34503e', '#1c2e26'], m.look.light);
    cel(c, smooth([[330, 1500, 1], [350, 1060, 1], [540, 1000], [730, 1060, 1], [750, 1500, 1]]), { base: '#8c9094', shade: '#4a4e54', ...m.look, depth: 32, lw: 7 });
    for (let i = 0; i < 6; i++) line(c, [[420, 1120 + i * 56], [660, 1120 + i * 58]], '#5a5e64', 6, .55, false);
    cel(c, box(260, 1500, 560, 90, 10), { base: '#7a7e84', shade: '#3a3e44', ...m.look, depth: 14, lw: 6 });
    cel(c, smooth([[430, 1470, 1], [520, 1400], [640, 1410], [700, 1470, 1], [560, 1500]]), { base: '#f4f0e4', shade: '#b8b2a2', ...m.look, depth: 14, lw: 5 });
    for (let i = 0; i < 3; i++) { const x = 480 + i * 60; line(c, [[x, 1488], [x, 1428]], '#6a4a2a', 5, 1, false); fill(c, circle(x, 1428, 5), '#ff7a3a'); for (let j = 0; j < 4; j++) { const u = (t * .5 + j / 4) % 1; fill(c, oval(x + Math.sin(u * 8 + i) * 20, 1420 - u * 360, 18 + u * 34, 10 + u * 20), '#ffffff', .25 * (1 - u)); } }
    puppet(c, 250, 1720, .94, { lean: .42, handF: [90, -430], handB: [96, -420], head: { rot: .25, ly: .8, open: .2 }, calm: true }, 'rnRonin', m.look, 1);
    puppet(c, 840, 1760, .9, { lean: .42, handF: [-80, -420], handB: [-72, -410], head: { rot: .25, ly: .8, open: .2 }, calm: true }, 'rnRonin2', m.look, -1);
  });
  shade(c, .3);
  chip(c, roPop(t, .12), 'THEIR LORD’S GRAVE', '#ffc04d', 290, 92);
}
function rnIncense(c, t, d, T) {
  efBokeh(c, t, '#2a1a24', '#0a0608', '255,190,140', 371, 14);
  softLayer(c, { x: 540, y: 960, z: 1, r: 0 }, 1, 9, g => faceCU(g, t, 540, 620, .9, 'oishi', { open: .12, ly: .6, worry: .4 }));
  fill(c, box(0, 0, W, H), '#0a0408', .4);
  efPush(c, t, d, 1.0, 1.1, 540, 1100, () => {
    const L = { light: [-.5, -.8], rim: '#ffcf8a', rimW: 6, drop: 10 };
    cel(c, smooth([[260, 1560, 1], [820, 1560, 1], [760, 1760], [320, 1760]]), { base: '#3a3a44', shade: '#16161c', ...L, depth: 28, lw: 8 });
    fill(c, oval(540, 1560, 280, 46), '#9a948a');
    for (let i = 0; i < 5; i++) { const x = 380 + i * 80, h = 360 + hash(i) * 120; line(c, [[x, 1560], [x + (i - 2) * 16, 1560 - h]], '#7a4a2a', 8, 1, false); fill(c, circle(x + (i - 2) * 16, 1560 - h, 9), '#ff6a2a'); glow(c, x + (i - 2) * 16, 1560 - h, 40, '255,120,50', .8);
      const pts = []; for (let k = 0; k < 24; k++) { const u = k / 23, y = 1560 - h - u * 700; pts.push([x + (i - 2) * 16 + Math.sin(u * 9 + t * 1.6 + i) * (20 + u * 70), y]); }
      c.save(); c.filter = `blur(${6 * SCALE}px)`; line(c, pts, '#f4f0ec', 18 + i, .38); c.restore(); }
  });
  shade(c, .34);
}
function rnSurrender(c, t, d, T) {
  const cam = camKeys(t, [[0, 460, 1120, 1.08], [d, 640, 1100, 1.2]]);
  rnScene(c, cam, t, { mood: 'dawn', hz: 1100, sun: [860, 1000, 60], snow: true }, m => {
    cel(c, box(480, 640, 640, 620, 6), { base: '#7a5236', shade: '#3a200e', ...m.look, depth: 30, lw: 7 });
    cel(c, smooth([[400, 650, 1], [520, 560], [800, 480], [1080, 560], [1200, 650, 1], [800, 610]]), { base: '#3a3c4c', shade: '#1a1c28', ...m.look, depth: 20, lw: 6 });
    cel(c, box(680, 780, 240, 480, 6), { base: '#1a0e08', shade: '#08040a', ...m.look, depth: 12, lw: 6 });
    for (let i = 0; i < 5; i++) { const x = 120 + i * 120 + t * 90, y = 1440 + (i % 2) * 70; gWalker(c, t, x, y, .6 + (i % 2) * .12, ['rnRonin', 'rnRonin2', 'rnRonin3'][i % 3], i * .2, m.look, 1); }
  });
  shade(c, .3);
  chip(c, roPop(t, .12), 'THEY SURRENDER', '#ffc04d', 290, 100);
}
function rnCandles(c, t, d, T) {
  c.fillStyle = vgrad(c, -100, 2000, [[0, '#0e1020'], [1, '#04050a']]); c.fillRect(-200, -200, 1500, 2400);
  const q1 = T.at('spared') - .1, q2 = T.at('obey') - .05, cols = 7;
  efPush(c, t, d, 1.0, 1.08, 540, 960, () => {
    let n = 0;
    for (let r = 0; r < 7; r++) for (let k = 0; k < cols; k++) {
      if (n >= 47) break; const x = 130 + k * 136, y = 500 + r * 160 + (k % 2) * 14, i = n++, spared = i === 23;
      const out = !spared && t > q2 + hash(i + 40) * .75, spot = spared && t > q1;
      cel(c, box(x - 14, y, 28, 80, 5), { base: '#f1ead8', shade: '#b8b0a0', light: [-.6, -.7], depth: 8, lw: 3 });
      if (!out) { const f = flicker(t * 1.3 + i); fill(c, smooth([[x - 12, y + 2, 1], [x - 8, y - 20], [x, y - 52 * f - (spot ? 16 : 0)], [x + 8, y - 20], [x + 12, y + 2, 1]]), '#ffb43a'); fill(c, oval(x, y - 12, 5, 12), '#fff6c0'); glow(c, x, y - 18, spot ? 280 : 130, '255,160,60', spot ? .8 : .38); }
      else { for (let j = 0; j < 3; j++) { const u = clamp((t - q2 - hash(i + 40) * .75) * .5 + j * .1); fill(c, oval(x + Math.sin(u * 9 + j) * 8, y - 30 - u * 120, 8 + u * 20, 6 + u * 14), '#9aa0b0', .3 * (1 - u)); } }
    }
  });
  shade(c, .36);
  chip(c, roPop(t, .1), 'FORTY-SEVEN', '#ffc04d', 290, 120);
}
function rnGraves(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 1250, 1.4], [d, 540, 950, 1.0]], easeOut);
  rnScene(c, cam, t, { mood: 'dawn', hz: 1010, sun: [540, 900, 74], snow: true }, m => {
    for (let r = 0; r < 4; r++) for (let k = 0; k < 12; k++) {
      const x = -40 + k * 104 + (r % 2) * 50, y = 1180 + r * 150, s = .6 + r * .18; if (r * 12 + k >= 47) break;
      c.save(); c.translate(x, y); c.scale(s, s);
      cel(c, smooth([[-34, 0, 1], [-34, -130, 1], [0, -160], [34, -130, 1], [34, 0, 1]]), { base: '#8c9094', shade: '#4a4e54', ...m.look, depth: 14, lw: 5 });
      fill(c, oval(0, -4, 44, 10), '#e8eef2', .9);
      c.restore();
    }
    for (let i = 0; i < 6; i++) { const x = 160 + i * 150; for (let j = 0; j < 3; j++) { const u = (t * .4 + j / 3 + i * .1) % 1; fill(c, oval(x + Math.sin(u * 7 + i) * 24, 1160 - u * 520, 20 + u * 40, 12 + u * 26), '#ffffff', .24 * (1 - u)); } }
  });
  shade(c, .3);
  chip(c, roPop(t, .12), 'SENGAKU-JI, TOKYO', '#ffc04d', 290, 88);
}
function rnFinale(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 1000, 1.2], [d, 540, 960, 1.0]], easeOut);
  rnScene(c, cam, t + 3, { mood: 'night', hz: 1080, stars: .9, moon: [800, 360, 52], cloud: '30,44,76', snow: true }, m => {
    for (let k = 0; k < 7; k++) { const x = 90 + k * 150, y = 1300 + (k % 2) * 60, s = .8; c.save(); c.translate(x, y); c.scale(s, s); cel(c, smooth([[-34, 0, 1], [-34, -130, 1], [0, -160], [34, -130, 1], [34, 0, 1]]), { base: '#8c9094', shade: '#4a4e54', ...m.look, depth: 14, lw: 5 }); fill(c, oval(0, -4, 44, 10), '#e8eef2', .9); c.restore(); }
    for (let i = 0; i < 5; i++) { const x = 190 + i * 170; fill(c, circle(x, 1520, 8), '#ff7a3a'); glow(c, x, 1520, 90, '255,120,50', .8 * flicker(t + i)); line(c, [[x, 1520], [x, 1580]], '#6a4a2a', 6, 1, false); }
  });
  shade(c, .36);
  c.fillStyle = vgrad(c, 1180, 1920, [[0, 'rgba(4,6,14,0)'], [.35, 'rgba(4,6,14,.82)'], [1, 'rgba(4,6,14,.7)']]); c.fillRect(0, 1180, W, 740);
  endCard(c, t, d, T);
}

Object.assign(SHOT_LIBRARY, {
  rnEdo: { draw: rnEdo, cues: (T, d) => [['rise', 0, .06, 0, d], ['birds', .2, .04, .3, 1.2]] },
  rnTitle: { draw: rnTitle, cues: (T, d) => [['shimmer', .05, .11], ['rise', 0, .06, 0, d], ['whoosh', d - .3, .06]] },
  rnEyes: { draw: rnEyes, cues: T => [['thud', .02, .17], ['heart', .3, .1, 0, 1.2]] },
  rnKira: { draw: rnKira, cues: () => [['hit', .15, .14]] },
  rnAsano: { draw: rnAsano, cues: (T, d) => [['heart', .1, .15, 0, d - .1], ['rise', 0, .06, 0, d]] },
  rnDagger: { draw: rnDagger, cues: T => [['scratch', T.at('dagger') - .1, .1, 0, .3], ['hit', T.at('dagger') - .08, .3], ['shimmer', T.at('dagger'), .13]] },
  rnVerdict: { draw: rnVerdict, cues: T => [['whoosh', .05, .08], ['thud', T.at('die'), .22]] },
  rnGate: { draw: rnGate, cues: (T, d) => [['rise', 0, .07, 0, d], ['step', .4, .08], ['step', .9, .08]] },
  rnLoose: { draw: rnLoose, cues: T => [['heart', .15, .13, 0, 1.4]] },
  rnDrink: { draw: rnDrink, cues: T => [['shimmer', .1, .07], ['clunk', .6, .1]] },
  rnPour: { draw: rnPour, cues: (T, d) => [['pour', .15, .1, 0, Math.max(.4, d - .2)]] },
  rnStreet: { draw: rnStreet, cues: () => [['step', .2, .09], ['step', .7, .09], ['birds', .1, .03, .3, 1]] },
  rnSpy: { draw: rnSpy, cues: (T, d) => [['creak', .1, .09], ['heart', .3, .11, 0, Math.max(.4, d - .4)]] },
  rnNight: { draw: rnNight, cues: (T, d) => [['step', .2, .1], ['step', .55, .1], ['step', .9, .1], ['rise', 0, .06, 0, d]] },
  rnVow: { draw: rnVow, cues: () => [['heart', .1, .15, 0, 1]] },
  rnBreak: { draw: rnBreak, cues: () => [['thud', .0, .15], ['crash', .5, .3], ['hit', .52, .3]] },
  rnBed: { draw: rnBed, cues: () => [['whoosh', .05, .07], ['thud', .6, .13], ['shimmer', .65, .08]] },
  rnCourt: { draw: rnCourt, cues: (T, d) => [['scratch', .25, .1, 0, Math.max(.4, d * .6)], ['hit', d * .8, .2]] },
  rnKiraFear: { draw: rnKiraFear, cues: () => [['heart', .05, .18, 0, 1.8]] },
  rnOffer: { draw: rnOffer, cues: () => [['whoosh', .05, .08], ['clunk', .7, .15]] },
  rnSlash: { draw: rnSlash, cues: T => [['whoosh', T.at('end') - .12, .16], ['hit', T.at('end') + .02, .3]] },
  rnProcession: { draw: rnProcession, cues: (T, d) => [['step', .2, .09], ['step', .65, .09], ['rise', 0, .07, 0, d], ['birds', .2, .04, .3, 1.4]] },
  rnGrave: { draw: rnGrave, cues: (T, d) => [['wash', 0, .05, 0, d], ['shimmer', .3, .08]] },
  rnIncense: { draw: rnIncense, cues: (T, d) => [['crackle', 0, .05, 0, d], ['shimmer', .2, .08]] },
  rnSurrender: { draw: rnSurrender, cues: () => [['step', .2, .1], ['step', .7, .1], ['clunk', 1.2, .12]] },
  rnCandles: { draw: rnCandles, cues: T => [['shimmer', T.at('spared'), .11], ['wash', T.at('obey'), .08, 0, 1.4]] },
  rnGraves: { draw: rnGraves, cues: (T, d) => [['wash', 0, .05, 0, d], ['birds', .2, .04, -.3, 1.4]] },
  rnFinale: { draw: rnFinale, endCard: true, cues: T => [['hit', T.at(T.p.after), .24], ['shimmer', .5, .1]] }
});
