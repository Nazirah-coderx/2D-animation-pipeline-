// "Why your mind goes blank": a landscape cinematic set. Wide rooms on depth layers,
// camera moves that carry the story (tracks, pushes, pull-outs, whips), original cast.
'use strict';
{
const FL = 930; // floor line in the 1920x1080 frame
const LK = { light: [-.7, -.7], rim: '#ffd9a0', rimW: 5, drop: 8 };
const wear = (coat, extra) => Object.assign({
  coat, legs: ['#34384a', '#1e2130'], boot: ['#e8e2d6', '#a39c8e'], cap: null, hair: ['#2b1c17', '#140d0b'],
  scarf: null, style: 'shirt', beard: null, skin: ['#b87a55', '#85503a'], eye: '#3a2214'
}, extra);
Object.assign(OUTFITS, {
  ola: wear(['#e0a83f', '#a4741c'], { woman: true, hair: ['#4a2a1a', '#24140c'], skin: ['#9a6244', '#6e4430'] }),
  butch: wear(['#7a8aa0', '#4c5a70'], { beard: 'short', skin: ['#d39a76', '#a4664f'], hair: ['#5a4030', '#2c1c12'] }),
  apron: wear(['#e8e4da', '#a9a392'], { beard: 'short', skin: ['#d39a76', '#a4664f'], hair: ['#5a4030', '#2c1c12'] }),
  baker: wear(['#f2ecdf', '#bdb3a0'], { skin: ['#b87a55', '#85503a'], cap: ['#f6efe0', '#c9bfa8'] }),
  suit: wear(['#44506e', '#2a3350'], { skin: ['#d39a76', '#a4664f'], hair: ['#8a5a32', '#52331b'] })
});

const P = (t, at, len = .35) => easeOut(seg(t, at, at + len));
const pop = (t, at) => { const u = seg(t, at, at + .3); return u + Math.sin(u * Math.PI) * .18; };
const hs = i => hash(i * 7.31);

// ---------- rooms -------------------------------------------------------------
function motes(c, cam, t, rgb = '255,230,180', n = 40) {
  layer(c, cam, .7, () => { for (let i = 0; i < n; i++) fill(c, circle(((hs(i) * 4200 - 700) + Math.sin(t * .3 + i) * 30), (hs(i + 50) * 1100 + Math.cos(t * .25 + i) * 20), 2 + hs(i + 9) * 4), `rgb(${rgb})`, .25 + hs(i + 3) * .25); });
}
function floorPlane(c, cam, top, bot, lines = '#000000', y0 = FL - 40) {
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, y0, y0 + 600, [[0, top], [1, bot]]); c.fillRect(-900, y0, 5600, 1500);
    for (let i = 0; i < 9; i++) line(c, [[-900, y0 + 20 + i * i * 6], [4700, y0 + 20 + i * i * 6]], lines, 3, .2, false);
  });
}
function shelf(g, x, y, w, h, i, hue) {
  cel(g, box(x, y, w, h, 8), { base: '#7a6b55', shade: '#3f362a', ...LK, depth: 16 });
  const rows = 3, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    fill(g, box(x + 8, y + (r + 1) * rh - 12, w - 16, 12), '#4b4132');
    for (let k = 0; k < 7; k++) {
      const bh = 50 + hs(i * 40 + r * 9 + k) * 30, col = `hsl(${(hue + hs(i * 40 + r * 9 + k + 5) * 120) % 360} 55% ${50 + hs(k + r) * 12}%)`;
      fill(g, box(x + 16 + k * ((w - 30) / 7), y + (r + 1) * rh - 12 - bh, (w - 30) / 7 - 6, bh, 4), col);
    }
  }
}
function store(c, cam, t, warm) {
  layer(c, cam, .25, () => { c.fillStyle = vgrad(c, 0, 900, [[0, warm ? '#f0d9a8' : '#dcd6c4'], [1, warm ? '#d9a870' : '#b8b09a']]); c.fillRect(-900, -300, 5600, 1500); });
  layer(c, cam, .4, () => { for (let x = -300; x < 4400; x += 380) { fill(c, box(x, 80, 240, 22, 8), '#fffbe8'); glow(c, x + 120, 120, 220, '255,248,220', .35); } });
  softLayer(c, cam, .55, 4, g => { for (let i = 0; i < 9; i++) shelf(g, -300 + i * 520, 330, 440, 560, i, 20 + i * 38); });
  floorPlane(c, cam, warm ? '#d4b484' : '#b9ae96', warm ? '#8a6a44' : '#6f6753');
}
function lot(c, cam, t) {
  layer(c, cam, .2, () => { c.fillStyle = vgrad(c, 0, 900, [[0, '#2a2347'], [.55, '#8a4a6a'], [1, '#e8935a']]); c.fillRect(-900, -300, 5600, 1500); });
  softLayer(c, cam, .45, 5, g => {
    for (let i = 0; i < 7; i++) { const x = -200 + i * 640 + hs(i) * 80; cel(g, smooth([[x, 760], [x + 40, 650], [x + 160, 610], [x + 330, 620], [x + 420, 690], [x + 470, 760]]), { base: `hsl(${hs(i) * 360} 25% 28%)`, shade: '#14101c', ...LK, depth: 14 }); fill(g, circle(x + 110, 770, 38), '#0c0a10'); fill(g, circle(x + 360, 770, 38), '#0c0a10'); }
    for (const x of [300, 1500, 2700, 3900]) { line(g, [[x, 780], [x, 300]], '#1a1626', 12, 1, false); glow(g, x, 290, 260, '255,214,140', .6); }
  });
  floorPlane(c, cam, '#3a3548', '#1c1a26', '#f6efe0');
  layer(c, cam, 1, () => { for (let x = -400; x < 4600; x += 360) line(c, [[x, FL + 20], [x - 90, FL + 260]], '#f0e8d8', 8, .45, false); });
}
function bus(c, cam, t) {
  layer(c, cam, .3, () => {
    c.fillStyle = vgrad(c, 0, 800, [[0, '#9ec2d8'], [1, '#e9d8b4']]); c.fillRect(-900, 80, 5600, 700);
    for (let i = 0; i < 12; i++) { const x = ((i * 380 - t * 260) % 4560 + 4560) % 4560 - 500; fill(c, box(x, 300 + hs(i) * 160, 200 + hs(i + 3) * 120, 480, 8), `hsl(${200 + hs(i + 8) * 50} 20% ${44 + hs(i) * 14}%)`); }
  });
  layer(c, cam, .5, () => { fill(c, box(-900, -300, 5600, 400), '#4a5260'); fill(c, box(-900, 760, 5600, 400), '#4a5260'); for (let x = -400; x < 4400; x += 900) cel(c, box(x, 80, 760, 700, 20), { base: 'rgba(0,0,0,0)', ink: '#2a2f38', lw: 22 }); });
  floorPlane(c, cam, '#6a6f7a', '#3a3f4a');
}
function shop(c, cam, t) {
  layer(c, cam, .25, () => { c.fillStyle = '#cfe0dc'; c.fillRect(-900, -300, 5600, 1500); for (let x = -900; x < 4700; x += 120) line(c, [[x, 0], [x, 800]], '#9fb8b2', 3, .6, false); for (let y = 0; y < 800; y += 120) line(c, [[-900, y], [4700, y]], '#9fb8b2', 3, .6, false); });
  softLayer(c, cam, .5, 3, g => { for (let i = 0; i < 6; i++) { const x = 1000 + i * 180; line(g, [[x, 60], [x, 220]], '#6a5a4a', 6, 1, false); cel(g, smooth([[x - 24, 220], [x + 24, 220], [x + 20, 360], [x - 20, 360]]), { base: '#b8574a', shade: '#6a2a24', ...LK, depth: 8 }); } });
  floorPlane(c, cam, '#9aa8a4', '#5a6864');
}
function counter(c, y = 640) {
  cel(c, box(900, y, 1250, FL - y + 10, 10), { base: '#8c3a30', shade: '#4a1814', ...LK, depth: 24 });
  cel(c, box(880, y - 26, 1290, 40, 8), { base: '#e8e4da', shade: '#a9a392', ...LK, depth: 12 });
  fill(c, box(960, y + 40, 1130, 150, 8), '#d8ecf0', .35);
  for (let i = 0; i < 6; i++) fill(c, oval(1050 + i * 180, y + 150, 66, 24), i % 2 ? '#c9564a' : '#e08a7c');
}
function office(c, cam, t) {
  layer(c, cam, .25, () => { c.fillStyle = vgrad(c, 0, 900, [[0, '#cdd8e4'], [1, '#a8b6c6']]); c.fillRect(-900, -300, 5600, 1500); });
  softLayer(c, cam, .5, 4, g => { cel(g, box(300, 160, 760, 520, 10), { base: '#9ed0e8', shade: '#5a8aa8', ...LK, depth: 18 }); line(g, [[680, 160], [680, 680]], '#e8eef4', 14, 1, false); for (let i = 0; i < 6; i++) fill(g, box(380 + i * 110, 420 + hs(i) * 120, 70, 260 - hs(i) * 120, 4), '#7aa8c4'); });
  floorPlane(c, cam, '#8a8f98', '#5a606a');
}
function beach(c, cam, t) {
  layer(c, cam, .2, () => { c.fillStyle = vgrad(c, 0, 760, [[0, '#7ec4e8'], [.6, '#d8efff'], [1, '#bfe0e8']]); c.fillRect(-900, -300, 5600, 1100); });
  layer(c, cam, .35, () => { c.fillStyle = vgrad(c, 560, 780, [[0, '#3a8aa8'], [1, '#8ad0d8']]); c.fillRect(-900, 560, 5600, 260); for (let i = 0; i < 40; i++) line(c, [[-900 + i * 150 + Math.sin(t + i) * 30, 600 + hs(i) * 160], [-820 + i * 150 + Math.sin(t + i) * 30, 600 + hs(i) * 160]], '#ffffff', 4, .5); });
  floorPlane(c, cam, '#ecd9a8', '#c9a86a', '#8a6a3a');
}
function lab(c, cam, t) {
  layer(c, cam, .25, () => { c.fillStyle = vgrad(c, 0, 900, [[0, '#14283a'], [1, '#27506a']]); c.fillRect(-900, -300, 5600, 1500); for (let x = -900; x < 4700; x += 140) line(c, [[x, 0], [x, 900]], '#46a6c0', 2, .12, false); });
  motes(c, cam, t, '140,220,255', 26);
  floorPlane(c, cam, '#1e3a4e', '#0e1e2c', '#46a6c0');
}
function stage(c, cam, t) {
  layer(c, cam, .25, () => { c.fillStyle = vgrad(c, 0, 900, [[0, '#2a0f1a'], [1, '#6a2433']]); c.fillRect(-900, -300, 5600, 1500); for (let x = -900; x < 4700; x += 160) line(c, [[x, 0], [x + 30, 900]], '#14070c', 18, .5, false); });
  floorPlane(c, cam, '#5a3a28', '#2a180e', '#000000');
}
function night(c, cam, t, a = '#0b0d1a', b = '#1c1c34') {
  layer(c, cam, .2, () => { c.fillStyle = vgrad(c, 0, 1100, [[0, a], [1, b]]); c.fillRect(-900, -400, 5600, 1700); });
  motes(c, cam, t);
}
function dusk(c, cam, t) { night(c, cam, t, '#2a1e3c', '#6a4050'); floorPlane(c, cam, '#2a2030', '#120e18'); }
const ROOM = { store, lot, bus, shop, office, beach, lab, stage, night, dusk };
const spot = (c, x, y, a, w = 300) => { if (a <= 0) return; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = a; c.fillStyle = vgrad(c, -100, y, [[0, 'rgba(255,230,170,.32)'], [1, 'rgba(255,230,170,.08)']]); c.fill(poly([[x - 50, -200], [x + 50, -200], [x + w, y], [x - w, y]])); fill(c, oval(x, y, w, w * .16), '#ffe6aa', .2); c.restore(); };

// ---------- cast and props ----------------------------------------------------
const shadow = (c, x, y, w) => fill(c, oval(x, y - 4, w, w * .14), '#050302', .4);
function fig(c, t, x, y, s, who, f, pose = {}, head = {}) {
  shadow(c, x, y, 150 * s);
  puppet(c, x, y, s, Object.assign({ calm: true, head: Object.assign(idle(t, x * .01), head) }, pose), who, LK, f);
}
const SIT = { hip: [0, -240], footF: [130, -36, 0], footB: [90, -40, 0], handF: [120, -330], handB: [90, -330] };
function bigFace(c, t, x, y, s, p, coat = ['#3f7f8c', '#245058']) {
  c.save(); c.translate(x, y); c.scale(s, s);
  cel(c, smooth([[-170, 300], [-340, 380], [-480, 500], [-540, 950, 1], [540, 950, 1], [480, 500], [340, 380], [170, 300]]), { base: coat[0], shade: coat[1], light: [-.9, -.45], depth: 90, lw: 7 });
  c.restore();
  faceCU(c, t, x, y, s, 'sam', Object.assign({ noBody: true }, p));
  c.save(); c.translate(x, y); c.scale(s, s); line(c, [[-130, 372], [0, 430], [130, 372]], coat[1], 30); c.restore();
}
function tag(c, a, text, color, x, y, size = 64, w) {
  if (a <= 0) return;
  c.save(); c.translate(x, y + (1 - Math.min(1, a)) * 18); c.globalAlpha = Math.min(1, a); c.textAlign = 'center'; c.font = size + 'px Anton';
  const tw = Math.max(c.measureText(text).width + 70, w || 0);
  c.fillStyle = 'rgba(10,8,14,.82)'; c.beginPath(); c.roundRect(-tw / 2, -size * .95, tw, size * 1.3, 12); c.fill();
  c.fillStyle = color; c.fillRect(-tw / 2, size * .35 - 9, tw, 9);
  c.fillStyle = '#f6efe0'; c.fillText(text, 0, 0); c.restore();
}
function bubble(c, x, y, r, k, fn, tail = 1) {
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(k, k);
  fill(c, circle(-r * .45 * tail, r * 1.05, r * .13), '#f6efe0'); fill(c, circle(-r * .62 * tail, r * 1.34, r * .08), '#f6efe0');
  cel(c, oval(0, 0, r * 1.45, r), { base: '#f6efe0', shade: '#c9bfa8', ...LK, depth: 14 });
  fn(c, r); c.restore();
}
function words(text, size = 58, col = '#1a1420') { return (c, r) => { c.fillStyle = col; c.font = size + 'px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = text.split('|'); L.forEach((s, i) => c.fillText(s, 0, (i - (L.length - 1) / 2) * size * 1.15)); c.textBaseline = 'alphabetic'; }; }
function note(c, x, y, w, h, text, col, rot, a = 1, size = 44, tc = '#1a1420') {
  if (a <= 0) return;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(a, a); c.globalAlpha = Math.min(1, a);
  cel(c, box(-w / 2, -h / 2, w, h, 6), { base: col, shade: '#00000033', ...LK, depth: 7, lw: 3 });
  c.fillStyle = tc; c.font = size + 'px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const L = text.split('|'); L.forEach((s, i) => c.fillText(s, 0, (i - (L.length - 1) / 2) * size * 1.1)); c.textBaseline = 'alphabetic'; c.restore();
}
function cab(c, x, y, open, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  cel(c, box(-120, -300, 240, 300, 8), { base: '#7a8a9a', shade: '#46525e', ...LK, depth: 16 });
  for (let i = 0; i < 4; i++) { const o = (open === i ? 70 : 0); cel(c, box(-104 + o * .3, -286 + i * 70, 208, 62, 6), { base: '#98a8b8', shade: '#5a6672', ...LK, depth: 8, lw: 3 }); fill(c, box(-30 + o * .3, -262 + i * 70, 60, 10, 4), '#2a2f38'); if (open === i) fill(c, box(-90, -296 + i * 70, 180, 22, 3), '#f6efe0'); }
  c.restore();
}
const headSil = (c, x, y, s, col = '#1e2440') => { c.save(); c.translate(x, y); c.scale(s, s); cel(c, smooth([[-140, 300, 1], [-170, 120], [-150, -60], [-60, -200], [60, -230], [170, -120], [210, 20], [260, 70], [210, 120], [230, 160], [170, 190], [150, 300, 1]]), { base: col, shade: '#0c1020', light: [-.7, -.7], rim: '#7aa0ff', rimW: 6, depth: 30 }); c.restore(); };
const crowdBack = (c, t, a, glow) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const x = 120 + i * 150 + (r % 2) * 70, y = 640 + r * 150, h = glow ? 1 : .5; fill(c, circle(x, y, 48), `hsl(${hs(i + r * 12) * 360} ${glow ? 40 : 14}% ${glow ? 52 : 18}%)`); fill(c, box(x - 62, y + 40, 124, 180, 30), `hsl(${hs(i + r * 12 + 5) * 360} ${glow ? 40 : 14}% ${glow ? 40 : 14}%)`); if (glow) line(c, [[x - 18, y + 6], [x, y + 20], [x + 18, y + 6]], '#1a1420', 5); } };

// ---------- shots -------------------------------------------------------------
const L = SHOT_LIBRARY;
const cam = (t, k) => camKeys(t, k);
const scene = (name, kind, draw, cues) => { L[name] = { draw, cues: cues || (() => []) }; };
const at2 = (T, w) => T.at(w);

// 1 hook
scene('blStore', 'store', (c, t, d, T) => {
  const k = cam(t, [[0, 640, 540, 1.0], [d, 1180, 520, 1.1]]); store(c, k, t);
  layer(c, k, 1, () => {
    for (const [x, col] of [[1520, '#e8d9a0'], [1640, '#e0b04a'], [1760, '#c4553a']]) { cel(c, box(x, 520, 90, 150, 8), { base: col, shade: '#00000040', ...LK, depth: 10 }); fill(c, box(x + 12, 560, 66, 40, 4), '#f6efe0'); }
    fig(c, t, 1300, FL, .86, 'sam', 1, { handF: [150, -420 + Math.sin(t * 2) * 8] }, { smile: .3 });
  });
}, T => [['step', .8, .15]]);
scene('blTurn', 'store', (c, t, d, T) => {
  const tn = at2(T, 'turn'), k = cam(t, [[0, 1300, 540, 1.12], [Math.max(.4, tn - .2), 1300, 540, 1.14], [tn + .8, 640, 560, 1.0], [d, 560, 560, 1.12]]);
  store(c, k, t);
  layer(c, k, 1, () => {
    fig(c, t, 1300, FL, .86, 'sam', t > tn ? -1 : 1, {}, t > tn ? { brow: .8, open: 1 } : { smile: .3 });
    fig(c, t, 480, FL, .7, 'ola', 1, { handF: [100, -520 + Math.sin(t * 7) * 40], handKindF: 'open' }, { smile: 1, mouth: .2 });
  });
}, T => [['whoosh', Math.max(0, at2(T, 'turn') - .15), .22]]);
scene('blBlank', 'store', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 540, 1.0], [d, 960, 560, 1.22]]); store(c, k, t);
  fill(c, box(0, 0, W, H), '#080612', .5);
  bigFace(c, t, 960, 380, 1.0, { open: 1, brow: .5, worry: .8, pupil: .6, lx: Math.sin(t * 3) * .6, sweat: P(t, 1), mouth: .08 });
  bubble(c, 1450, 300, 130, pop(t, at2(T, 'nothing')), words('...', 90));
}, T => [['heart', .1, .22, 0, 1.6]]);
scene('blHey', 'store', (c, t, d, T) => {
  const k = cam(t, [[0, 980, 560, 1.04], [d, 980, 540, 1.22]]); store(c, k, t, true);
  layer(c, k, 1, () => {
    fig(c, t, 780, FL, .95, 'sam', 1, { handF: [150, -560 + Math.sin(t * 6) * 22], handKindF: 'open' }, { smile: .5, worry: .6, ly: .5 });
    fig(c, t, 1180, FL, .95, 'ola', -1, { handF: [120, -300], handKindF: 'open' }, { smile: 1, mouth: .15 });
  });
  bubble(c, 660, 250, 110, pop(t, at2(T, 'hey')), words('HEY,|YOU!', 52));
});
scene('blWhere', 'store', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 480, 1.5], [d, 960, 560, .92]]); store(c, k, t);
  layer(c, k, 1, () => {
    fig(c, t, 760, FL, .82, 'sam', 1, {}, { worry: .6, ly: .6 });
    fig(c, t, 1200, FL, .82, 'ola', -1, {}, { smile: .8 });
  });
  bubble(c, 760, 210, 150, pop(t, .2), (g, r) => { g.fillStyle = '#9a8f7a'; g.font = '150px Anton'; g.textAlign = 'center'; g.fillText('?', 0, 50); });
});

// 2 after
scene('blLot', 'lot', (c, t, d, T) => {
  const k = cam(t, [[0, 760, 570, 1.0], [d, 1020, 520, 1.16]]); lot(c, k, t);
  layer(c, k, 1, () => {
    cel(c, smooth([[1250, FL], [1280, 740], [1420, 690], [1700, 700], [1840, 790], [1880, FL]]), { base: '#a4472f', shade: '#5a2218', ...LK, depth: 20 });
    fill(c, circle(1380, FL, 50), '#0c0a10'); fill(c, circle(1760, FL, 50), '#0c0a10');
    fig(c, t, 1000, FL, .9, 'sam', 1, {}, { smile: .7 });
  });
  const items = [['name', 'THE|NAME', '#ffc04d', 920, 360], ['school', 'THE|SCHOOL', '#7be0d6', 1120, 300], ['mother', 'HOW IS|YOUR MUM?', '#f08a7c', 1320, 380]];
  items.forEach(([w, tx, col, x, y], i) => { const a = pop(t, at2(T, w)); if (a > 0) note(c, x - (k.x - 960) * .0, y - Math.min(80, (t - at2(T, w)) * 30), 250, 130, tx, col, (i - 1) * .08, a, 38); });
}, T => [['rise', Math.max(0, at2(T, 'name') - .1), .12, 0, 1.4]]);
scene('blHead', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 900, 520, 1.0], [d, 960, 500, 1.25]]); night(c, k, t, '#0c1226', '#1a2240');
  layer(c, k, 1, () => {
    headSil(c, 960, 560, 1.4);
    const frost = ease(seg(t, at2(T, 'reach') - .2, at2(T, 'reach') + .8));
    for (let i = 0; i < 18; i++) { const x = 820 + (i % 6) * 70, y = 360 + Math.floor(i / 6) * 80; note(c, x, y, 54, 64, '', `hsl(${i * 40} 60% 70%)`, 0, 1); }
    c.save(); c.globalAlpha = frost * .85; cel(c, box(760, 330, 460, 270, 14), { base: '#cfe0f0', shade: '#7a96b0', ...LK, depth: 8 }); c.restore();
  });
  tag(c, P(t, at2(T, 'reach')), 'THEM, STANDING THERE', '#ffc04d', 960, 130, 56);
});
scene('blAlone', 'lot', (c, t, d, T) => {
  const k = cam(t, [[0, 1000, 520, 1.3], [d, 1100, 560, .92]]); lot(c, k, t);
  layer(c, k, 1, () => {
    fig(c, t, 1100, FL, .8, 'sam', 1, {}, { worry: .6, ly: .8, rot: .06 });
    [['awkward', 'AWKWARD', 880, 380, -.12], ['rude', 'RUDE', 1330, 330, .1], ['failing', 'MEMORY FAILING?', 1130, 250, -.04]].forEach(([w, tx, x, y, r]) => note(c, x, y + Math.sin(t * 2 + x) * 6, 330, 90, tx, '#c9c2b0', r, pop(t, at2(T, w)), 40, '#4a4254'));
  });
});
scene('blMoment', 'lot', (c, t, d, T) => {
  const k = cam(t, [[0, 1100, 560, .96], [d, 1060, 520, 1.12]]); lot(c, k, t);
  const u = ease(seg(t, .1, 1.2));
  layer(c, k, 1, () => {
    fig(c, t, 1100, FL, .86, 'sam', 1, {}, { smile: .6 * u, worry: .5 * (1 - u) });
    [[880, 380, -.12], [1330, 330, .1], [1130, 250, -.04]].forEach(([x, y, r], i) => note(c, x + i * 20 * u, y + u * u * 520, 330, 90, ['AWKWARD', 'RUDE', 'MEMORY FAILING?'][i], '#c9c2b0', r + u * (i - 1) * 1.2, 1 - u * .7, 40, '#4a4254'));
  });
  fill(c, box(0, 0, W, H), '#ffd9a0', .1 * u);
});

// 3 butcher
scene('blBus', 'bus', (c, t, d, T) => {
  const k = cam(t, [[0, 700, 560, 1.0], [d, 1300, 540, 1.12]]); bus(c, k, t);
  layer(c, k, 1, () => {
    for (const x of [820, 1560]) cel(c, box(x - 150, 640, 300, 140, 16), { base: '#b2504a', shade: '#6a2a28', ...LK, depth: 16 });
    fig(c, t, 820, FL - 60, .82, 'sam', 1, SIT, { worry: .5, ly: .2 });
    fig(c, t, 1560, FL - 60, .82, 'butch', -1, SIT, { smile: .2 });
    for (const x of [820, 1560]) cel(c, box(x - 150, 760, 300, 40, 10), { base: '#c0605a', shade: '#6a2a28', ...LK, depth: 8 });
  });
  bubble(c, 880, 230, 100, pop(t, 2.2), words('WHERE|FROM?', 46));
});
scene('blLands', 'bus', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 540, 1.0], [d, 960, 540, 1.28]]); store(c, k, t);
  fill(c, box(0, 0, W, H), '#fff2c0', .08 + .08 * Math.sin(t * 6));
  bigFace(c, t, 960, 390, 1.0, { open: 1, brow: 1, arch: .4, mouth: .35, smile: .4, lx: .3 });
  note(c, 1500, 250, 190, 190, '!', '#ffc04d', .1, pop(t, .15), 150);
}, T => [['shimmer', .05, .18]]);
scene('blShop', 'shop', (c, t, d, T) => {
  const k = cam(t, [[0, 1500, 520, 1.55], [d, 1500, 560, .95]]); shop(c, k, t);
  layer(c, k, 1, () => { fig(c, t, 1520, FL - 6, .9, 'apron', -1, { handF: [110, -300] }, { smile: .6 }); counter(c); });
  tag(c, P(t, at2(T, 'counter')), 'ALWAYS BEHIND A COUNTER', '#ffc04d', 960, 150, 58);
});
scene('blFace', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 520, 1.0], [d, 960, 500, 1.25]]); night(c, k, t, '#1a1820', '#34303c');
  const a = ease(seg(t, at2(T, 'away') - .3, at2(T, 'away') + .8));
  layer(c, k, 1, () => { c.save(); c.globalAlpha = 1 - a * .85; shop(c, { x: 960, y: 540, z: 1, r: 0 }, t); counter(c); c.restore(); fig(c, t, 960, FL, 1.0, a > .5 ? 'butch' : 'apron', 1, {}, { smile: .3 }); });
  tag(c, a, 'A FAMILIAR FACE... WITH NO PLACE', '#7be0d6', 960, 140, 56);
});

// 4 familiar
scene('blTwo', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 540, 1.0], [d, 960, 540, 1.12]]); night(c, k, t, '#161a36', '#2a2c52');
  c.save(); c.beginPath(); c.rect(0, 0, 940, H); c.clip();
  layer(c, k, 1, () => { fig(c, t, 480, FL, .8, 'sam', 1, {}, { smile: .7, brow: .6 }); glow(c, 480, 330, 240, '255,220,120', .5); note(c, 480, 170, 140, 140, '💡', 'rgba(0,0,0,0)', 0, 1, 100); });
  c.restore();
  const r = P(t, at2(T, 'recollection'), .5);
  c.save(); c.beginPath(); c.rect(980, 0, 940, H); c.clip(); c.translate((1 - r) * 700, 0);
  layer(c, k, 1, () => { cab(c, 1440, FL, Math.floor(t * 2) % 4, 1.6); note(c, 1700, 520, 200, 110, 'WHERE?', '#7be0d6', .1, r, 38); note(c, 1180, 600, 200, 110, 'WHEN?', '#ffc04d', -.1, r, 38); });
  c.restore();
  fill(c, box(940, 0, 40, H), '#0a0a12');
  tag(c, P(t, at2(T, 'familiarity')), 'FAMILIARITY', '#ffc04d', 480, 130, 66);
  tag(c, r, 'RECOLLECTION', '#7be0d6', 1440, 130, 66);
});
scene('blOffice', 'office', (c, t, d, T) => {
  const k = cam(t, [[0, 1500, 540, 1.1], [d, 850, 540, 1.1]]); office(c, k, t);
  layer(c, k, 1, () => {
    cel(c, box(900, 700, 700, 36, 6), { base: '#a9764a', shade: '#5a3a20', ...LK, depth: 10 }); for (const x of [940, 1530]) fill(c, box(x, 736, 30, 194, 4), '#6b482e');
    cel(c, box(1130, 520, 210, 150, 10), { base: '#2a3040', shade: '#12161e', ...LK, depth: 12 }); fill(c, box(1150, 540, 170, 100, 6), '#7ec8e8', .7);
    cel(c, box(1450, 640, 50, 60, 6), { base: '#e0574f', shade: '#8f2c28', ...LK, depth: 8 });
    fig(c, t, 1020, FL - 70, .8, 'ola', -1, { ...SIT, handF: [140, -420] }, { smile: .8, mouth: Math.max(0, Math.sin(t * 6)) * .2 });
  });
  [['desk', 'A DESK', 1130, 420], ['voice', 'HER VOICE IN MEETINGS', 1000, 300], ['mug', 'THAT MUG', 1480, 540]].forEach(([w, tx, x, y]) => tag(c, P(t, at2(T, w)), tx, '#ffc04d', 960, 130 + ['desk', 'voice', 'mug'].indexOf(w) * 78, 50));
});
scene('blBeach', 'beach', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 520, 1.5], [d, 1100, 540, .9]]); beach(c, k, t);
  layer(c, k, 1, () => { fig(c, t, 1100, FL + 20, .72, 'ola', -1, {}, { smile: .7 }); });
  tag(c, P(t, at2(T, 'face')), 'ONLY THE FACE', '#ffc04d', 960, 150, 66);
});
scene('blFile', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 900, 560, 1.0], [d, 960, 500, 1.3]]); night(c, k, t, '#161a36', '#2a2c52');
  layer(c, k, 1, () => { headSil(c, 780, 560, 1.3); cab(c, 1360, FL, Math.floor(t * 2.2) % 4, 1.7); for (let i = 0; i < 5; i++) note(c, 1620 + (i % 2) * 80, 330 + i * 90, 160, 70, ['?', '??', '???', '?', '??'][i], '#f6efe0', (i - 2) * .12, P(t, .3 + i * .25), 40); });
  const a = pop(t, at2(T, 'important'));
  if (a > 0) { c.save(); c.translate(780, 280); c.rotate(-.2); c.scale(a, a); c.strokeStyle = '#e0574f'; c.lineWidth = 8; c.strokeRect(-210, -50, 420, 100); c.fillStyle = '#e0574f'; c.font = '66px Anton'; c.textAlign = 'center'; c.fillText('IMPORTANT PERSON', 0, 22); c.restore(); }
});

// 5 name
scene('blTag', 'store', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 560, 1.0], [d, 1120, 520, 1.22]]); store(c, k, t, true);
  layer(c, k, 1, () => { fig(c, t, 700, FL, .9, 'sam', 1, {}, { worry: .5 }); fig(c, t, 1220, FL, .9, 'ola', -1, {}, { smile: .8 }); note(c, 1220, 230 + Math.sin(t * 2) * 8, 190, 100, '?', '#f6efe0', .06, pop(t, .3), 70); });
});
function web(c, t, d, T, who, tagText, many) {
  const k = cam(t, [[0, 900, 540, 1.0], [d, 1020, 520, 1.16]]); night(c, k, t, '#2a1e3c', '#4a3450');
  layer(c, k, 1, () => {
    fig(c, t, 960, FL, 1.0, who, 1, {}, { smile: .5 });
    const nodes = many ? [['OVENS', 560, 400], ['BREAD', 760, 260], ['EARLY|MORNINGS', 1180, 250], ['FLOUR', 1400, 400], ['SHOP', 1520, 620], ['APRON', 420, 640]] : [['?', 1500, 360]];
    nodes.forEach(([tx, x, y], i) => { const a = P(t, (many ? 1.0 : 1.5) + i * .25); if (a > 0) { line(c, [[960, 560], [lerp(960, x, a), lerp(560, y, a)]], many ? '#ffc04d' : '#9a8f7a', many ? 5 : 3, 1); note(c, x, y, 220, 100, tx, many ? '#ffc04d' : '#c9c2b0', (i - 2) * .05, a, 34); } });
  });
  tag(c, P(t, .2), tagText, many ? '#ffc04d' : '#7be0d6', 960, 140, 66);
}
scene('blBaker', 'night', (c, t, d, T) => web(c, t, d, T, 'baker', 'A BAKER', true), T => [['wood', .5, .12]]);
scene('blNamed', 'night', (c, t, d, T) => web(c, t, d, T, 'suit', 'CALLED BAKER', false));
scene('blSame', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 540, 1.1], [d, 960, 520, 1.0]]); night(c, k, t, '#2a1e3c', '#4a3450');
  layer(c, k, 1, () => { fig(c, t, 560, FL, .9, 'baker', 1, {}, { smile: .5 }); fig(c, t, 1360, FL, .9, 'suit', -1, {}, { smile: .3 }); });
  const a = pop(t, .3); tag(c, a, 'SAME WORD', '#ffc04d', 960, 150, 80);
  for (let i = 0; i < 6; i++) line(c, [[560, 560], [560 + (i - 2.5) * 70, 220 + hs(i) * 60]], '#ffc04d', 4, P(t, at2(T, 'ovens') + i * .1));
  line(c, [[1360, 560], [1360, 300]], '#9a8f7a', 3, P(t, at2(T, 'roads')));
  tag(c, P(t, at2(T, 'ovens')), 'MANY CONNECTIONS', '#ffc04d', 560, 840, 44); tag(c, P(t, at2(T, 'roads')), 'ALMOST NONE', '#7be0d6', 1360, 840, 44);
});
scene('blLaw', 'store', (c, t, d, T) => {
  const k = cam(t, [[0, 1000, 560, 1.12], [d, 960, 540, 1.0]]); store(c, k, t, true);
  layer(c, k, 1, () => { fig(c, t, 960, FL, .9, 'sam', 1, { handF: [90, -420], handB: [-90, -420] }, { smile: .6, brow: .5, rot: .1 }); });
  bubble(c, 1200, 250, 130, pop(t, at2(T, 'law')), words('STUDIED LAW|NAME: ???', 40));
});

// 6 surprise
scene('blLab', 'lab', (c, t, d, T) => {
  const k = cam(t, [[0, 700, 560, 1.0], [d, 1200, 540, 1.15]]); lab(c, k, t);
  layer(c, k, 1, () => {
    cel(c, box(1500, 280, 520, 340, 14), { base: '#0e1e2c', shade: '#050a12', ...LK, depth: 18 });
    'KRTBM'.split('').forEach((ch, i) => { c.fillStyle = '#7be0d6'; c.font = '110px Anton'; c.textAlign = 'center'; c.fillText(ch, 1560 + i * 90, 500); });
    fig(c, t, 1100, FL, .9, 'sam', 1, {}, { worry: .2, ly: -.2 });
  });
  tag(c, P(t, at2(T, 'hold')), 'HOLD THE LETTERS IN MIND', '#7be0d6', 960, 140, 60);
});
scene('blBird', 'lab', (c, t, d, T) => {
  const b = at2(T, 'birdsong'), k = cam(t, [[0, 1150, 540, 1.1], [Math.max(.2, b - .1), 1150, 540, 1.12], [b + .15, 1190, 520, 1.3], [b + 1.2, 1150, 540, 1.16], [d, 1150, 540, 1.14]]); lab(c, k, t);
  layer(c, k, 1, () => {
    cel(c, box(1500, 280, 520, 340, 14), { base: '#0e1e2c', shade: '#050a12', ...LK, depth: 18 });
    const sc = seg(t, b, b + 1.2);
    'KRTBM'.split('').forEach((ch, i) => { c.save(); c.translate(1560 + i * 90 + Math.sin(t * 20 + i) * 8 * sc, 500 + Math.cos(t * 17 + i) * 18 * sc - sc * i * 30); c.rotate(sc * (i - 2) * .3); c.globalAlpha = 1 - sc * .5; c.fillStyle = '#7be0d6'; c.font = '110px Anton'; c.textAlign = 'center'; c.fillText(ch, 0, 0); c.restore(); });
    fig(c, t, 1100, FL, .9, 'sam', 1, {}, t > b ? { open: 1, brow: 1, mouth: .3 } : { worry: .2 });
    const bx = lerp(-200, 2200, ease(seg(t, b - .1, b + 1.1))), by = 300 + Math.sin(t * 10) * 40;
    if (t > b - .1 && bx < 2200) { c.save(); c.translate(bx, by); cel(c, circle(0, 0, 36), { base: '#e0a83f', shade: '#8a5a14', ...LK, depth: 8 }); const f = Math.sin(t * 40) * .9; cel(c, poly([[-10, 0], [-70, -40 * f - 20], [-20, -10]]), { base: '#c4553a', ...LK, depth: 4 }); cel(c, poly([[30, -4], [70, 2], [30, 10]]), { base: '#ffc04d', depth: 3 }); c.restore(); }
  });
}, T => [['birds', Math.max(0, at2(T, 'birdsong') - .05), .3, 0, 2.5], ['hit', at2(T, 'birdsong') + .1, .24]]);
scene('blBars', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 540, 1.0], [d, 960, 540, 1.1]]); night(c, k, t, '#10202e', '#1c3a4a');
  const a = P(t, at2(T, 'seventy'), .8), b = P(t, at2(T, 'seventy#2'), .8);
  layer(c, k, 1, () => {
    line(c, [[620, 860], [1400, 860]], '#8ab0c0', 6, 1, false);
    cel(c, box(720, 860 - 560 * a * .78, 200, 560 * a * .78, 10), { base: '#7be0d6', shade: '#2a7a80', ...LK, depth: 20 });
    cel(c, box(1100, 860 - 560 * b * .71, 200, 560 * b * .71, 10), { base: '#ffc04d', shade: '#a4741c', ...LK, depth: 20 });
  });
  tag(c, a, 'ABOUT 78%', '#7be0d6', 820, 260, 60); tag(c, b, 'ABOUT 71%', '#ffc04d', 1200, 330, 60);
  tag(c, P(t, .3), 'ONE LAB TASK · LETTER ACCURACY', '#f6efe0', 960, 120, 40);
});
scene('blBrake', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 700, 560, 1.0], [d, 1100, 520, 1.18]]); night(c, k, t, '#161a36', '#2a2c52');
  const br = at2(T, 'brake'), run = 1 - ease(seg(t, br - .1, br + .5));
  layer(c, k, 1, () => {
    headSil(c, 760, 600, 1.3);
    line(c, [[1100, 760], [2400, 760]], '#5a6280', 10, 1, false);
    for (let i = 0; i < 6; i++) { const x = 1100 + i * 190 + t * 40 * run; note(c, x % 1500 + 700, 690, 150, 100, 'KRTBMX'[i], '#7be0d6', 0, 1, 56); }
    if (t > br - .1) { fill(c, box(1530, 700, 40, 120, 6), '#e0574f'); glow(c, 1550, 760, 160, '255,80,60', .7 * P(t, br, .2)); }
  });
  tag(c, P(t, .3), 'A BRAKE MEANT FOR YOUR BODY...', '#ffc04d', 960, 150, 56);
}, T => [['clunk', at2(T, 'brake'), .2]]);
scene('blCareful', 'lab', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 540, 1.0], [d, 940, 540, 1.1]]); lab(c, k, t);
  layer(c, k, 1, () => { fig(c, t, 960, FL, .9, 'sam', 1, {}, { smile: .3 }); });
  note(c, 480, 380, 420, 180, 'A LABORATORY|MEMORY TASK', '#7be0d6', -.05, pop(t, at2(T, 'laboratory')), 46);
  note(c, 1440, 380, 420, 180, 'NOT AISLE|FOUR', '#ffc04d', .05, pop(t, at2(T, 'aisle')), 46);
  tag(c, P(t, at2(T, 'drop')), 'A SMALL DROP · NOT A WIPE', '#f6efe0', 960, 900, 50);
});
scene('blKnock', 'lab', (c, t, d, T) => {
  const kn = at2(T, 'knock'), k = cam(t, [[0, 900, 540, 1.1], [kn, 940, 540, 1.2], [kn + .3, 980, 520, 1.3], [d, 960, 540, 1.16]]); lab(c, k, t);
  layer(c, k, 1, () => {
    const u = seg(t, kn, kn + 1.1);
    fig(c, t, 960, FL, .9, 'sam', 1, { handF: [110, -520], handB: [-110, -520] }, u > 0 ? { open: 1, brow: 1 } : { calm: 1 });
    for (let i = 0; i < 6; i++) { const x = 960 + (i - 2.5) * 52 + u * (i - 2.5) * 220, y = 330 - i % 2 * 50 + easeIn(u) * 560 * (.6 + hs(i)); note(c, x, y, 70, 90, 'KRTBMX'[i], '#7be0d6', u * (i - 2.5) * 1.2, 1, 50); }
  });
}, T => [['thud', at2(T, 'knock') + .5, .16]]);

// 7 stress
scene('blPressure', 'store', (c, t, d, T) => {
  const k = camKeys(t, [[0, 960, 540, 1.0, 0], [d, 1000, 560, 1.24, .02]]); store(c, k, t);
  layer(c, k, 1, () => { fig(c, t, 700, FL, .9, 'sam', 1, {}, { worry: .9, sweat: P(t, 1), ly: .5 }); fig(c, t, 1240, FL, .9, 'ola', -1, {}, { smile: .7 }); });
  [['look', 'HOW DO I LOOK?', 520, 240], ['reply', 'DID I REPLY?', 880, 330], ['remember', 'DO THEY REMEMBER?', 560, 440]].forEach(([w, tx, x, y], i) => note(c, x + 120, y, 400, 80, tx, '#f6efe0', (i - 1) * .06, pop(t, at2(T, w)), 40));
}, T => [['heart', .3, .16, 0, 1.2]]);
scene('blReview', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 540, 1.0], [d, 960, 540, 1.1]]); night(c, k, t, '#161a36', '#2a2c52');
  const a = P(t, at2(T, 'impair'), .8);
  note(c, 640, 420 + a * 90, 420, 160, 'WORKING|MEMORY', '#7be0d6', -.04, pop(t, .3), 54);
  note(c, 1280, 420 + a * 90, 420, 160, 'SWITCHING|IDEAS', '#ffc04d', .04, pop(t, .5), 54);
  tag(c, P(t, .1), 'REVIEW OF STRESS EXPERIMENTS', '#f6efe0', 960, 130, 52);
  tag(c, a, 'BOTH TENDED TO GET WORSE', '#e0574f', 960, 820, 56);
});
scene('blMental', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 600, 1.4], [d, 960, 560, 1.0]]); night(c, k, t, '#2a1e3c', '#4a3450');
  layer(c, k, 1, () => {
    cel(c, box(660, 640, 600, 30, 6), { base: '#a9764a', shade: '#5a3a20', ...LK, depth: 10 }); for (const x of [700, 1190]) fill(c, box(x, 670, 30, 260, 4), '#6b482e');
    [['WHO', 760, '#ffc04d'], ['NAME', 920, '#7be0d6'], ['REPLY', 1080, '#f08a7c']].forEach(([tx, x, col], i) => note(c, x, 590 - Math.sin(t * 2 + i) * 6, 130, 90, tx, col, (i - 1) * .1, pop(t, .4 + i * .2), 32));
    fig(c, t, 960, FL, .6, 'sam', 1, {}, { worry: .3 });
  });
  tag(c, P(t, .2), 'YOUR MENTAL DESK', '#ffc04d', 960, 140, 70);
});
scene('blBrain', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 900, 560, 1.0], [d, 1000, 500, 1.2]]); night(c, k, t, '#0c1226', '#1a2240');
  const dim = ease(seg(t, at2(T, 'Arnsten') + .6, at2(T, 'Arnsten') + 2));
  layer(c, k, 1, () => {
    headSil(c, 960, 600, 1.6);
    c.save(); c.globalAlpha = .9 - dim * .75; for (let i = 0; i < 10; i++) fill(c, circle(960 - 150 + (i % 5) * 60, 330 + Math.floor(i / 5) * 70, 34), '#ffc04d', .85); c.restore();
    glow(c, 860, 400, 220, '255,192,77', .5 * (1 - dim));
  });
  tag(c, P(t, at2(T, 'Arnsten')), 'FRONT OF THE BRAIN', '#ffc04d', 960, 130, 64);
  tag(c, P(t, at2(T, 'animals')), 'MUCH OF THE DETAIL COMES FROM ANIMAL STUDIES', '#7be0d6', 960, 940, 40);
});
scene('blNot', 'store', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 540, 1.1], [d, 960, 540, 1.0]]); store(c, k, t, true);
  layer(c, k, 1, () => { fig(c, t, 760, FL, .9, 'sam', 1, { handF: [150, -560 + Math.sin(t * 6) * 20], handKindF: 'open' }, { smile: 1, mouth: .2 }); fig(c, t, 1180, FL, .9, 'ola', -1, {}, { smile: .9 }); });
  tag(c, P(t, .3), 'NOT EVERY SURPRISE MEETING IS STRESSFUL', '#ffc04d', 960, 140, 50);
});

// 8 desk
scene('blOverload', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 540, 1.0], [d, 960, 520, 1.25]]); night(c, k, t, '#2a1e3c', '#4a3450');
  layer(c, k, 1, () => {
    fig(c, t, 960, FL, .85, 'sam', 1, {}, { worry: .8, sweat: .5, open: 1 });
    cel(c, box(760, 620, 400, 24, 6), { base: '#a9764a', shade: '#5a3a20', ...LK, depth: 10 });
    [['Work', 'WHO?', '#ffc04d'], ['Find', 'NAME?', '#7be0d6'], ['Read', 'THEIR FACE', '#f08a7c'], ['Check', 'MY FACE', '#b8e08a'], ['Remember', 'HOW CLOSE?', '#c8a0e8'], ['Decide', 'HUG?', '#ffc04d'], ['produce', 'A SENTENCE', '#7be0d6']].forEach(([w, tx, col], i) => {
      const a = at2(T, w), u = seg(t, a, a + .5); if (u <= 0) return;
      note(c, 960 + (i % 2 ? 1 : -1) * (180 + i * 40), lerp(100, 560 - i * 34, easeOut(u)), 230, 90, tx, col, (i - 3) * .07, 1, 34);
    });
  });
}, T => [['drip', at2(T, 'Find'), .1], ['drip', at2(T, 'Check'), .1], ['drip', at2(T, 'Decide'), .1]]);
scene('blCollapse', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 560, 1.2], [d, 960, 420, .85]]); night(c, k, t, '#2a1e3c', '#4a3450');
  const u = ease(seg(t, .6, 2.2));
  layer(c, k, 1, () => {
    c.save(); c.translate(960, 800); c.rotate(u * .25); cel(c, box(-200, -180, 400, 26, 6), { base: '#a9764a', shade: '#5a3a20', ...LK, depth: 10 }); fill(c, box(-170, -154, 22, 150, 4), '#6b482e'); fill(c, box(150, -154, 22, 150, 4), '#6b482e'); c.restore();
    for (let i = 0; i < 14; i++) note(c, 960 + (hs(i) - .5) * 360 * (1 + u), 700 - i * 38 + u * 120, 130, 70, '', `hsl(${i * 50} 60% 70%)`, (hs(i + 3) - .5) * (.4 + u), 1);
  });
  tag(c, P(t, .3), 'ONE SMALL DESK', '#ffc04d', 960, 140, 80);
}, T => [['creak', .6, .14], ['clunk', 1.8, .16]]);
scene('blPuzzle', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 540, 1.1], [d, 960, 540, 1.0]]); night(c, k, t, '#161a36', '#2a2c52');
  const u = ease(seg(t, 1, 3));
  [['FACE', '#ffc04d', -1, -1], ['NAME', '#7be0d6', 1, -1], ['SURPRISE', '#f08a7c', -1, 1], ['PRESSURE', '#b8e08a', 1, 1]].forEach(([tx, col, sx, sy], i) => note(c, 960 + sx * lerp(500, 150, u), 520 + sy * lerp(260, 80, u), 290, 150, tx, col, (1 - u) * (i - 1.5) * .3, 1, 46));
  tag(c, P(t, .3), 'ASSEMBLED FROM NEARBY RESEARCH', '#ffc04d', 960, 130, 56);
  tag(c, P(t, at2(T, 'proven')), 'NOT A PROVEN CHAIN OF EVENTS', '#e0574f', 960, 900, 56);
});

// 9 meaning
scene('blAvoid', 'store', (c, t, d, T) => {
  const k = cam(t, [[0, 1500, 560, 1.0], [d, 700, 540, 1.12]]); store(c, k, t);
  layer(c, k, 1, () => {
    fig(c, t, 720, FL, .86, 'sam', 1, { handF: [110, -470] }, { smile: .2, worry: .3, lx: -.7 });
    cel(c, box(840, 440, 100, 140, 8), { base: '#e0a83f', shade: '#8a5a14', ...LK, depth: 10 });
    fig(c, t, 1560, FL, .86, 'ola', -1, {}, { smile: .7 });
  });
});
scene('blWonder', 'store', (c, t, d, T) => {
  const k = cam(t, [[0, 1100, 560, 1.0], [d, 1500, 540, 1.3]]); store(c, k, t);
  layer(c, k, 1, () => { fig(c, t, 1560, FL, .9, 'ola', -1, {}, { worry: .6, ly: .4 }); fig(c, t, 600, FL, .7, 'sam', 1, {}, {}); });
  bubble(c, 1500, 220, 130, pop(t, .3), words('DID I DO|SOMETHING?', 38));
});
scene('blApart', 'store', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 640, 1.1], [d, 960, 380, .8]]); store(c, k, t, true);
  const u = ease(seg(t, .3, d));
  layer(c, k, 1, () => {
    fig(c, t, lerp(860, 300, u), FL, .8, 'sam', -1, u < .98 ? walkPose((u * 6)) : {}, { worry: .5 });
    fig(c, t, lerp(1060, 1620, u), FL, .8, 'ola', 1, u < .98 ? walkPose((u * 6)) : {}, { worry: .5 });
    bubble(c, lerp(860, 300, u), 300, 100, pop(t, 1.2), words('THEY|DISLIKE ME', 34)); bubble(c, lerp(1060, 1620, u), 300, 100, pop(t, 1.5), words('I WAS|IGNORED', 34));
  });
}, T => [['step', .6, .12], ['step', 1.1, .12], ['step', 1.6, .12]]);

// 10 help
function help(name, bubbleText, tagText, pt) {
  scene(name, 'store', (c, t, d, T) => {
    const k = cam(t, [[0, 960, 560, 1.0], [d, 960, 530, 1.2]]); store(c, k, t, true);
    layer(c, k, 1, () => { fig(c, t, 780, FL, .9, 'sam', 1, { handF: [150, -420], handKindF: 'open' }, { smile: .8, mouth: .12 }); fig(c, t, 1180, FL, .9, 'ola', -1, {}, { smile: 1 }); });
    bubble(c, 700, 230, 150, pop(t, .6), words(bubbleText, 40));
    tag(c, P(t, .15), tagText, '#ffc04d', 960, 110, 56);
  }, () => [['shimmer', .6, .08]]);
}
help('blHelp1', 'OH, WOW!|I DIDN\'T EXPECT|TO SEE YOU HERE.', 'SAY THE TRUE THING YOU HAVE');
help('blHelp2', 'WHAT BRINGS|YOU HERE?', 'USE THE SURROUNDINGS');
help('blHelp3', 'REMIND ME OF|YOUR NAME?', 'ASK, KINDLY');

// 11 liking
scene('blSpeech', 'stage', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 520, 1.5], [d, 960, 560, .92]]); stage(c, k, t);
  layer(c, k, 1, () => { cel(c, box(800, 600, 320, 330, 10), { base: '#8a5a3a', shade: '#3a2414', ...LK, depth: 20 }); fig(c, t, 960, FL - 20, .8, 'sam', 1, {}, { worry: .8, sweat: .7 }); });
  layer(c, k, 1.15, () => crowdBack(c, t, 1, false));
  tag(c, P(t, at2(T, 'nervousness')), 'NERVOUSNESS SHOWS LESS THAN IT FEELS', '#ffc04d', 960, 130, 52);
});
scene('blApplause', 'stage', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 560, 1.0], [d, 960, 520, 1.15]]); stage(c, k, t);
  layer(c, k, 1, () => { cel(c, box(800, 600, 320, 330, 10), { base: '#8a5a3a', shade: '#3a2414', ...LK, depth: 20 }); fig(c, t, 960, FL - 20, .8, 'sam', 1, { handF: [150, -560], handKindF: 'open' }, { smile: 1, mouth: .2 }); });
  layer(c, k, 1.15, () => crowdBack(c, t, 1, true));
  spot(c, 960, FL, .8, 360);
  tag(c, P(t, at2(T, 'audience')), 'BETTER: IN THEIR EYES AND THE AUDIENCE\'S', '#7be0d6', 960, 130, 50);
});
scene('blGap', 'store', (c, t, d, T) => {
  const k = cam(t, [[0, 700, 560, 1.0], [d, 1200, 540, 1.1]]); store(c, k, t, true);
  layer(c, k, 1, () => { fig(c, t, 760, FL, .86, 'sam', 1, {}, { smile: .5 }); fig(c, t, 1300, FL, .86, 'ola', -1, {}, { smile: .8 }); });
  const a = P(t, 1.2, .8), b = P(t, 2.4, .8);
  cel(c, box(560, 160, 60, 300 * 0.4 * a, 6), { base: '#c9c2b0', shade: '#00000044', ...LK, depth: 6 });
  tag(c, P(t, at2(T, 'liking')), 'THE LIKING GAP', '#ffc04d', 960, 110, 70);
  note(c, 560, 330, 280, 90, 'WHAT THEY GUESS: 3', '#c9c2b0', -.04, a, 34); note(c, 1360, 330, 280, 90, 'HOW MUCH THEY LIKED ME: 6', '#ffc04d', .04, b, 30);
});
scene('blKinder', 'dusk', (c, t, d, T) => {
  const k = cam(t, [[0, 700, 560, 1.0], [d, 1300, 540, 1.0]]); dusk(c, k, t);
  const u = ease(seg(t, 0, d * .95));
  layer(c, k, 1, () => { fig(c, t, lerp(700, 1300, u), FL, .86, 'sam', 1, u < .98 ? walkPose(u * 8) : {}, { smile: .5 }); });
  bubble(c, lerp(700, 1300, u) + 120, 230, 150, pop(t, 1), words('THE KINDER|VERSION', 44));
}, T => [['step', .5, .1], ['step', 1.0, .1], ['step', 1.5, .1]]);

// 12 end
scene('blRecap', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 800, 560, 1.0], [d, 1100, 520, 1.2]]); night(c, k, t, '#161a36', '#2a2c52');
  layer(c, k, 1, () => { fig(c, t, 960, FL, .8, 'sam', 1, {}, { worry: .3 }); });
  [['face', 'A FACE|WITHOUT ITS PLACE', 520, 330, '#ffc04d'], ['roads', 'A NAME WITH|FEW ROADS', 1400, 360, '#7be0d6'], ['surprise', 'A SURPRISE|INTERRUPTS', 560, 640, '#f08a7c'], ['pressure', 'SOME PRESSURE|JOINS IN', 1380, 680, '#b8e08a']].forEach(([w, tx, x, y, col], i) => note(c, x, y + Math.sin(t * 1.6 + i) * 8, 320, 130, tx, col, (i - 1.5) * .05, pop(t, at2(T, w)), 34));
});
scene('blBusy', 'night', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 540, 1.3], [d, 960, 540, 1.0]]); night(c, k, t, '#2a1e3c', '#4a3450');
  const b = at2(T, 'busy');
  layer(c, k, 1, () => {
    headSil(c, 960, 600, 1.6);
    for (let i = 0; i < 14; i++) { const a = t * (.6 + hs(i)) + i, r = 60 + hs(i + 4) * 130, on = t > b ? 1 : 0; note(c, 960 - 20 + Math.cos(a) * r, 400 + Math.sin(a) * r * .8, 70, 90, '', `hsl(${i * 40} 60% 72%)`, a, on * P(t, b + i * .05, .3)); }
  });
  tag(c, P(t, at2(T, 'empty')), 'NOT EMPTY...', '#9a8f7a', 960, 130, 66); tag(c, P(t, b), 'BUSY', '#ffc04d', 960, 220, 90);
});
scene('blWarm', 'store', (c, t, d, T) => {
  const k = cam(t, [[0, 800, 560, 1.0], [d, 960, 540, 1.28]]); store(c, k, t, true);
  layer(c, k, 1, () => { fig(c, t, 760, FL, .9, 'sam', 1, { handF: [150, -520 + Math.sin(t * 5) * 20], handKindF: 'open' }, { smile: 1, mouth: .2 }); fig(c, t, 1180, FL, .9, 'ola', -1, {}, { smile: 1 }); });
  bubble(c, 700, 230, 190, pop(t, at2(T, 'second')), words('GIVE ME A SECOND.|I\'M REALLY GLAD|TO SEE YOU.', 34));
  fill(c, box(0, 0, W, H), '#ffd9a0', .08);
});
scene('blEnd', 'store', (c, t, d, T) => {
  const k = cam(t, [[0, 960, 540, 1.3], [d, 960, 560, .9]]); store(c, k, t, true);
  layer(c, k, 1, () => { fig(c, t, 760, FL, .82, 'sam', 1, {}, { smile: 1 }); fig(c, t, 1180, FL, .82, 'ola', -1, {}, { smile: 1 }); });
  fill(c, box(0, 0, W, H), '#ffb870', .12);
  tag(c, P(t, 1.5, .6), 'LIFE IN LINES', '#ffc04d', 960, 150, 90);
});
}
