// Operation Mincemeat, 1943: the 2D rooms, tables and maps. Every camera move is timed to a spoken
// word: the camera holds, then starts moving early enough to ARRIVE on the word it reveals.
'use strict';
{
  const BOOT = ['#241d1d', '#120e10'], SK = ['#e8b896', '#bb7c60'], SK2 = ['#d9a07a', '#a8684c'], SK3 = ['#f0c4a4', '#c88468'];
  const mk = o => Object.assign({ legs: ['#2a2a32', '#15151b'], boot: BOOT, cap: null, hair: ['#2a2018', '#120c08'], scarf: null, style: 'suit', tie: null, skin: SK, eye: '#2a1a10', beard: null }, o);
  Object.assign(OUTFITS, {
    mmMon: mk({ coat: ['#1c2a46', '#0e1628'], legs: ['#1a2238', '#0c1220'], peaked: ['#1c2a46', '#0e1628'], tie: '#15151c', hair: ['#4a3020', '#24160c'] }),
    mmCho: mk({ coat: ['#6a5a42', '#3a3020'], legs: ['#5a4c38', '#2e2618'], bare: true, tie: '#7a2a2a', skin: SK3, hair: ['#5a4430', '#2a1e12'], beard: 'moustache' }),
    mmMartin: mk({ coat: ['#6c6a48', '#3a3822'], legs: ['#5e5c3c', '#32301c'], peaked: ['#6c6a48', '#3a3822'], tie: '#2a2a1c', shirtCol: '#c9c6a0', skin: ['#d8b8a0', '#a8806c'] }),
    mmShirt: mk({ coat: ['#cfd2cc', '#8a928c'], legs: ['#4a4a52', '#26262c'], style: 'shirt', bare: true, skin: ['#d8b8a0', '#a8806c'], hair: ['#3a2a1e', '#1a120a'] }),
    mmDead: mk({ coat: ['#4a4034', '#2a241c'], legs: ['#3a3630', '#1e1c18'], style: 'peacoat', bare: true, skin: ['#d0b09a', '#a07c68'], hair: ['#3a2a1e', '#1a120a'], beard: 'short' }),
    mmFish: mk({ coat: ['#8d7434', '#55441f'], legs: ['#37342f', '#211f1c'], cap: ['#2a2a30', '#14141a'], style: 'oilskin', beard: 'full', skin: SK2, hair: ['#6b6460', '#423d3b'] }),
    mmSpa: mk({ coat: ['#2a2a30', '#14141a'], bare: true, tie: '#6a2a2a', beard: 'moustache', skin: SK2, hair: ['#14100f', '#050404'] }),
    mmAgent: mk({ coat: ['#5a5646', '#2e2c22'], legs: ['#3a362c', '#1c1a14'], fedora: ['#3a362c', '#1a1810', '#14120c'], style: 'peacoat', skin: SK3, beard: 'short', hair: ['#14100f', '#050404'] }),
    mmHit: mk({ coat: ['#6a6a58', '#34342a'], legs: ['#2a2a2a', '#141414'], bare: true, beard: 'moustache', skin: ['#efc8a8', '#c88e74'], hair: ['#14100f', '#050404'] }),
    mmSail: mk({ coat: ['#1c2a40', '#0e1624'], legs: ['#1a2236', '#0c1220'], cap: ['#1c2a40', '#0e1624'], style: 'peacoat', beard: 'short', skin: SK2 }),
    mmSail2: mk({ coat: ['#1c2a40', '#0e1624'], legs: ['#1a2236', '#0c1220'], cap: ['#222c3a', '#10161e'], style: 'peacoat', beard: 'moustache', skin: SK3, hair: ['#a8502a', '#5a2a14'] })
  });
  Object.assign(CAST, {
    hitlerC: { skin: ['#efc8a8', '#c88e74', '#8c5646'], hair: ['#14100f', '#050404'], style: 'crop', moustache: 'trim', iris: ['#4a6a8a', '#142030'], jaw: .1, coat: ['#6a6a58', '#34342a'], phase: .5 }
  });
}
const MM_LOOK = { light: [-.5, -.8], rim: '#ffd9a0', rimW: 6, drop: 8 };
// camera that holds, then moves so it lands exactly on a word. start=[x,y,zoom,rot]; steps=[[word|seconds, cam, moveSeconds]]
function mmKeys(T, d, s, steps) {
  const keys = [[0, ...s]]; let prev = s, last = 0;
  for (const [w, cam, dur = .7] of steps) {
    let a = typeof w === 'string' ? T.at(w) - .04 : w; a = Math.min(Math.max(a, last + .12), d - .05);
    const m = Math.max(last + .02, a - dur); keys.push([m, ...prev]); keys.push([Math.max(m + .06, a), ...cam]); prev = cam; last = a;
  }
  keys.push([d + 2, ...prev]); return keys;
}
const mmCam = (t, T, d, s, steps) => camKeys(t, mmKeys(T, d, s, steps));
const mmWall = (c, x0, x1, y0, y1, top, bot) => { c.fillStyle = vgrad(c, y0, y1, [[0, top], [1, bot]]); c.fillRect(x0, y0, x1 - x0, y1 - y0); };
function mmShaft(c, x, w, top, len, a, sk = 260) {
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = vgrad(c, top, top + len, [[0, `rgba(255,226,170,${a})`], [1, 'rgba(255,226,170,0)']]);
  c.beginPath(); c.moveTo(x, top); c.lineTo(x + w, top); c.lineTo(x + w + sk, top + len); c.lineTo(x + sk * .45, top + len); c.fill(); c.restore();
}
function mmBokeh(c, t, rgb, seed, n) {
  for (let i = 0; i < n; i++) { const x = hash(seed + i) * 1200 - 60 + Math.sin(t * .5 + i) * 14, y = hash(seed + i + 30) * 1400 + 60 - t * 7 * hash(i), r = 18 + hash(seed + i + 60) * 74, a = .1 + hash(seed + i + 90) * .2;
    const g = c.createRadialGradient(x, y, r * .55, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.8, `rgba(${rgb},${a * .75})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
}
function mmDust(c, t, x0, y0, x1, y1, n = 40, a = .5) {
  for (let i = 0; i < n; i++) { const x = x0 + ((hash(i) * (x1 - x0) + Math.sin(t * .5 + i) * 30 + t * 8) % (x1 - x0)), y = y0 + (((hash(i + 9) * (y1 - y0) + t * 14 * (.4 + hash(i + 4))) % (y1 - y0))); fill(c, circle(x, y, 1.2 + hash(i + 3) * 2.2), '#ffe9c0', a * (.3 + hash(i + 6) * .6)); }
}
function mmLamp(c, t, x, y, rgb = '255,200,120') {
  const sw = Math.sin(t * 1.1) * .03; c.save(); c.translate(x, y); c.rotate(sw);
  line(c, [[0, -700], [0, 0]], '#1a1210', 5, 1, false);
  cel(c, smooth([[-100, 40], [-64, -30], [-14, -50], [14, -50], [64, -30], [100, 40]]), { base: '#2e4a3a', shade: '#16261e', light: [-.5, -.8], depth: 8, lw: 5 });
  glow(c, 0, 60, 520, rgb, .5); fill(c, oval(0, 40, 84, 14), '#fff2c8'); c.restore();
}
const mmCard = (c, x, y, w, h, rot, base = '#efe6cc', shade = '#c4b48c') => { c.save(); c.translate(x, y); c.rotate(rot); cel(c, box(-w / 2, -h / 2, w, h, 6), { base, shade, light: [-.6, -.7], depth: 10, lw: 5, drop: 8 }); };
// a figure lying on its back on a surface, head to the left
function mmLying(c, x, y, s, outfit, o = {}) {
  c.save(); c.translate(x, y); c.rotate(-Math.PI / 2);
  puppet(c, 0, 0, s, { hip: [0, -376], lean: 0, footF: [30, -40, 0], footB: [-30, -40, 0], handF: [20, -330], handB: [-20, -330], head: { open: 0, mouth: 0, rot: o.rot || -.1 } }, outfit, MM_LOOK, 1);
  c.restore();
}
function mmDraw(T, name) { return T.at(name); }

// ---- 1. the workshop: a dead man is dressed ----------------------------------------------------------------
function mmWorkshop(c, t, d, T) {
  const a = T.at('dresses'), cam = mmCam(t, T, d, [540, 1010, 1.0, 0], [['dresses', [600, 1090, 1.3, 0], .8], ['dead', [520, 1170, 1.75, -.01], .7], ['spy', [660, 1110, 1.9, .01], .8]]);
  mmWall(c, -200, 1300, 0, H, '#0f201f', '#050b0b');
  layer(c, cam, .5, () => {
    for (let i = 0; i < 3; i++) { cel(c, box(-100 + i * 420, 300, 360, 840, 6), { base: '#16302c', shade: '#0a1a18', light: [-.5, -.8], depth: 12, lw: 5 }); for (let r = 0; r < 5; r++) { line(c, [[-90 + i * 420, 420 + r * 150], [250 + i * 420, 420 + r * 150]], '#050c0b', 12, 1, false); for (let k = 0; k < 6; k++) cel(c, box(-70 + i * 420 + k * 54, 360 + r * 150, 40, 60, 3), { base: ['#cfc29a', '#a89a6c', '#8a7e58', '#b8a878'][(k + r) % 4], shade: '#6a6040', light: [-.5, -.8], depth: 4, lw: 2 }); } }
    mmShaft(c, 140, 120, 0, 1500, .26); mmShaft(c, 700, 100, 0, 1500, .2);
  });
  layer(c, cam, 1, () => {
    fill(c, box(-200, 1470, 1500, 600), '#0a1414');
    const u = easeOut(seg(t, a, a + .9));
    // the two officers behind the table
    puppet(c, 250, 1520, 1.02, { hip: [0, -380], lean: .12 + u * .02, footF: [44, -36, 0], footB: [-46, -40, 0], handF: [230 + Math.sin(t * 3) * 14 * u, -350 - u * 20], handB: [140, -310], head: { open: .8, rot: .12, brow: .2 } }, 'mmMon', MM_LOOK, 1);
    puppet(c, 880, 1520, 1.02, { hip: [0, -380], lean: .1, footF: [44, -36, 0], footB: [-46, -40, 0], handF: [220 + Math.sin(t * 3.4) * 16 * u, -360], handB: [150, -320], head: { open: .8, rot: .1, brow: .3 } }, 'mmCho', MM_LOOK, -1);
    // the table
    cel(c, box(90, 1250, 960, 40, 8), { base: '#d9d4c4', shade: '#9a9684', light: [-.5, -.8], depth: 16, lw: 6, drop: 12 });
    cel(c, box(120, 1290, 900, 250, 4), { base: '#2a3a38', shade: '#141e1c', light: [-.5, -.8], depth: 10, lw: 5 });
    // the body: a plain shirt first, then the uniform
    if (t < a + .35) mmLying(c, 930, 1250, .66, 'mmShirt'); else mmLying(c, 930, 1250, .66, 'mmMartin');
    if (t > a - .05 && t < a + .8) { const k = seg(t, a, a + .8); for (let i = 0; i < 9; i++) fill(c, circle(560 + hash(i) * 300, 1150 - k * 80 * hash(i + 2), (30 + hash(i + 3) * 30) * (1 - k * .5)), '#d8d2c0', .35 * (1 - k)); }
    // folded cap, boots and belt on the shelf of the table
    cel(c, smooth([[160, 1245], [240, 1210], [290, 1245]]), { base: '#6c6a48', shade: '#3a3822', light: [-.5, -.8], depth: 6, lw: 3 });
  });
  layer(c, cam, 1.3, () => { mmLamp(c, t, 560, 760); mmDust(c, t, 0, 400, 1080, 1500, 50, .6); });
  shade(c, .42);
  chip(c, easeOut(seg(t, .05, .45)) * (1 - seg(t, a - .3, a)), '1943', '#ffc04d', 330);
}

// ---- 2. a face: the man they want to fool ---------------------------------------------------------------------
function mmHitlerCU(c, t, d, T) {
  const u = t / d;
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#2a1810'], [1, '#0e0806']]); c.fillRect(0, 0, W, H);
  efBokeh(c, t, '#2a1810', '#0e0806', '255,170,90', 7, 18);
  faceCU(c, t, 540 + Math.sin(t * 5) * 3, 1050, lerp(1.35, 1.6, u), 'hitlerC', { open: .85, mouth: .05, smile: .35, brow: .15, ly: -.1, lx: .1 }, { key: '255,176,90', rim: '255,200,120', side: -1 });
  shade(c, .4);
  familyTag(c, t - .2, 'HITLER', T.p && T.p.tag ? T.p.tag : 'The man to fool', '#d94a3a', 380);
}

// ---- 3. the map: the plan and the lie ------------------------------------------------------------------------------
function mmMapDraw(c, t, o = {}) {
  c.fillStyle = vgrad(c, -200, 2200, [[0, '#b8c8cc'], [1, '#8aa4ac']]); c.fillRect(-400, -300, 1900, 2500);
  for (let x = -400; x < 1500; x += 90) line(c, [[x, -300], [x, 2200]], '#6a8890', 2, .35, false); for (let y = -300; y < 2200; y += 90) line(c, [[-400, y], [1500, y]], '#6a8890', 2, .35, false);
  const land = (pts, k = 0) => cel(c, smooth(pts), { base: ['#d8cfa8', '#cdbf8c'][k], shade: '#a89a68', light: [-.5, -.8], depth: 14, lw: 6 });
  land([[-300, 460], [20, 470], [150, 600], [170, 860], [100, 1100], [-60, 1180], [-300, 1200]]); // Spain
  land([[420, 260], [560, 250], [640, 440], [690, 640], [800, 820], [880, 960], [830, 1010], [760, 900], [650, 780], [560, 620], [500, 470]]); // Italy
  land([[640, 1060], [760, 1040], [800, 1090], [740, 1130], [660, 1110]]); // Sicily
  land([[290, 760], [350, 740], [370, 860], [340, 950], [290, 930]]); // Sardinia
  land([[900, 640], [1050, 600], [1180, 640], [1220, 800], [1150, 960], [1090, 1140], [1030, 1000], [1000, 870], [930, 790]]); // Greece
  land([[960, 1160], [1010, 1170], [1000, 1220], [950, 1200]]);
  land([[-400, 1480], [200, 1440], [620, 1460], [1000, 1430], [1500, 1440], [1500, 2300], [-400, 2300]], 1); // Africa
  c.save(); c.fillStyle = '#4a3a22'; c.textAlign = 'center'; c.font = '700 54px Courier New, monospace';
  [['ITALY', 600, 560], ['SICILY', 700, 1180], ['SARDINIA', 330, 1000], ['GREECE', 1090, 760], ['SPAIN', -80, 800], ['AFRICA', 560, 1620]].forEach(([s, x, y]) => c.fillText(s, x, y));
  c.restore();
  if (o.arrow > 0) { // the Allied thrust from Africa to Sicily
    const k = o.arrow, x0 = 700, y0 = 1500, y1 = lerp(1500, 1150, k);
    line(c, [[x0, y0], [x0, y1]], '#2a5ac8', 26, 1, false); if (k > .95) fill(c, poly([[x0 - 46, y1 + 4], [x0 + 46, y1 + 4], [x0, y1 - 60]]), '#2a5ac8');
    glow(c, x0, y1, 120, '90,140,255', .5 * k);
  }
  if (o.gaze !== undefined) { // German command looks at the map: first Sicily, then away
    const g = o.gaze, px = 520, py = 330, tx = lerp(700, 1020, ease(g)), ty = lerp(1110, 820, ease(g)), tx2 = lerp(700, 330, ease(clamp(o.gaze2 || 0))), ty2 = lerp(1110, 860, ease(clamp(o.gaze2 || 0)));
    for (const [x, y, a] of [[tx, ty, .26], [tx2, ty2, .18]]) { c.save(); c.globalCompositeOperation = 'lighter'; fill(c, poly([[px - 30, py], [px + 30, py], [x + 90, y], [x - 90, y]]), 'rgba(255,224,140,1)', a); c.restore(); }
  }
  // German command pin
  cel(c, circle(520, 330, 46), { base: '#7a7a82', shade: '#3a3a42', light: [-.5, -.8], depth: 8, lw: 5 }); c.save(); c.fillStyle = '#f2ecdc'; c.font = '700 36px Courier New, monospace'; c.textAlign = 'center'; c.fillText('G', 520, 343); c.restore();
  if (o.doubt > 0) { c.save(); c.globalAlpha = o.doubt; c.fillStyle = '#c8402a'; c.font = '700 120px Anton'; c.textAlign = 'center'; c.fillText('?', 1030, 800); c.fillText('?', 320, 940); c.restore(); }
  if (o.troops > 0) { // units sliding from Italy toward Greece
    for (let i = 0; i < 6; i++) { const k = clamp(o.troops * 1.3 - i * .1), x = lerp(540 + i * 14, 1020 + (i % 3) * 30, ease(k)), y = lerp(520 + i * 20, 780 + (i % 3) * 40, ease(k)); cel(c, box(x - 36, y - 22, 72, 44, 5), { base: '#6a6a74', shade: '#34343c', light: [-.5, -.8], depth: 6, lw: 4 }); line(c, [[x - 22, y], [x + 22, y]], '#e8e8f0', 4, 1, false); }
    const k = ease(o.troops); line(c, [[560, 520], [lerp(560, 1020, k), lerp(520, 780, k)]], '#6a6a74', 12, .7, false);
  }
}
function mmMap(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1000, .85, 0], [['Sicily', [720, 1130, 1.9, 0], .9], ['Germany', [560, 600, 1.15, .02], .9], ['elsewhere', [700, 880, 1.0, -.02], .8]]);
  layer(c, cam, 1, () => mmMapDraw(c, t, { arrow: easeOut(seg(t, T.at('invade'), T.at('Sicily'))), gaze: seg(t, T.at('Germany'), T.at('looking') + .2), gaze2: seg(t, T.at('looking') + .1, T.at('elsewhere') + .3), doubt: seg(t, T.at('elsewhere') - .2, T.at('elsewhere') + .4) }));
  shade(c, .3);
}
function mmTroops(c, t, d, T) {
  const cam = mmCam(t, T, d, [620, 700, 1.3, 0], [['moves', [800, 780, 1.1, .02], 1.0]]);
  layer(c, cam, 1, () => mmMapDraw(c, t, { troops: easeInOut(seg(t, T.at('moves') - .2, d - .1)), gaze: 1, doubt: 0 }));
  shade(c, .3);
}

// ---- 4. the warehouse: a man dies alone, then gets a name --------------------------------------------------------
function mmWarehouse(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1180, 1.7, 0], [['alone', [540, 1000, 1.0, 0], 1.0], ['London', [540, 1000, 1.0, 0], .1]]);
  mmWall(c, -200, 1300, 0, H, '#14181e', '#07080b');
  layer(c, cam, .5, () => {
    for (let x = -100; x < 1300; x += 300) { cel(c, box(x, 260, 240, 520, 8), { base: '#1c2430', shade: '#0e121a', light: [-.5, -.8], depth: 8, lw: 5 }); line(c, [[x + 120, 260], [x + 120, 780]], '#0a0e14', 8, 1, false); line(c, [[x, 520], [x + 240, 520]], '#0a0e14', 8, 1, false); }
    mmShaft(c, 100, 140, 200, 1300, .22, 320); mmShaft(c, 640, 140, 200, 1300, .22, 320);
    for (let x = -100; x < 1300; x += 300) for (let i = 0; i < 26; i++) { const xx = x + ((hash(i + x) * 240 + t * 30 * (.5 + hash(i))) % 240), yy = 260 + ((hash(i + 7) * 520 + t * 260 * (.6 + hash(i + 3))) % 520); line(c, [[xx, yy], [xx - 6, yy + 24]], '#a8c0d8', 2, .45, false); }
  });
  layer(c, cam, 1, () => {
    fill(c, box(-200, 1380, 1500, 700), '#0c0e12');
    for (let i = 0; i < 12; i++) line(c, [[-200 + i * 140, 1380], [-300 + i * 170, 1920]], '#050608', 4, .6, false);
    cel(c, box(120, 1180, 300, 200, 8), { base: '#4a3a28', shade: '#2a2014', light: [-.5, -.8], depth: 16, lw: 5 }); cel(c, box(560, 1260, 260, 120, 8), { base: '#3e3022', shade: '#221a10', light: [-.5, -.8], depth: 12, lw: 5 });
    fill(c, oval(640, 1396, 420, 40), '#000000', .45);
    // a blanket and a man, curled, in the corner
    cel(c, smooth([[360, 1420], [420, 1330], [560, 1300], [740, 1330], [800, 1420], [700, 1450], [440, 1450]]), { base: '#5a4a3a', shade: '#2e241a', light: [-.5, -.8], depth: 14, lw: 6 });
    c.save(); c.translate(430, 1395); c.rotate(-.04); puppet(c, 0, 0, .42, { hip: [0, -150], lean: .6, footF: [200, -30, 0], footB: [150, -34, 0], handF: [120, -170], handB: [80, -160], head: { open: 0, mouth: 0, rot: .5 } }, 'mmDead', MM_LOOK, -1); c.restore();
    const sw = easeOut(seg(t, T.at('give') - .1, T.at('give') + .5)); void sw;
  });
  layer(c, cam, 1.3, () => { mmDust(c, t, 0, 300, 1080, 1500, 60, .5); });
  shade(c, .5);
  chip(c, easeOut(seg(t, T.at('London') - .05, T.at('London') + .3)), 'LONDON', '#ffc04d', 330);
}
function mmOfficers(c, t, d, T) {
  const cam = mmCam(t, T, d, [420, 1120, 1.2, 0], [['name', [640, 1100, 1.65, 0], .8]]);
  mmWall(c, -200, 1300, 0, H, '#1a2430', '#080c12');
  layer(c, cam, .5, () => { cel(c, box(120, 360, 840, 560, 8), { base: '#2a3a4a', shade: '#16202c', light: [-.5, -.8], depth: 12, lw: 6 }); for (let i = 0; i < 4; i++) line(c, [[160, 440 + i * 110], [920, 440 + i * 110]], '#0e1620', 6, .8, false); mmShaft(c, 300, 140, 0, 1500, .2); });
  layer(c, cam, 1, () => {
    fill(c, box(-200, 1420, 1500, 600), '#0a0e14');
    puppet(c, 330, 1600, 1.05, { hip: [0, -380], lean: .06, footF: [44, -36, 0], footB: [-46, -40, 0], handF: [170, -430 + Math.sin(t * 2) * 10], handB: [60, -350], head: { open: .9, mouth: .2 + .2 * Math.max(0, Math.sin(t * 6)), rot: .05 } }, 'mmMon', MM_LOOK, 1);
    puppet(c, 800, 1600, 1.05, { hip: [0, -380], lean: .04, footF: [44, -36, 0], footB: [-46, -40, 0], handF: [140, -400], handB: [40, -330], head: { open: .8, rot: -.05 } }, 'mmCho', MM_LOOK, -1);
    cel(c, box(120, 1380, 840, 50, 8), { base: '#7a5a32', shade: '#46321a', light: [-.5, -.8], depth: 14, lw: 6 });
  });
  layer(c, cam, 1.3, () => { mmLamp(c, t, 540, 620, '255,210,140'); mmDust(c, t, 0, 400, 1080, 1500, 40, .5); });
  shade(c, .42);
  familyTag(c, t - .15, 'MONTAGU & CHOLMONDELEY', 'The planners', '#ffc04d', 330);
}
function mmIDCard(c, t, d, T) {
  const u = easeOut(seg(t, 0, .35)), cam = mmCam(t, T, d, [540, 980, 1.25, 0], [[d * .55, [540, 1000, 1.55, -.01], d * .45]]);
  mmWall(c, -200, 1300, 0, H, '#2a1c10', '#0c0804');
  layer(c, cam, 1, () => {
    fill(c, box(-200, 1380, 1500, 700), '#1a1209'); mmBokeh(c, t, '255,170,90', 3, 14);
    mmCard(c, 540, 980, 760, 520, -.03 + (1 - u) * .1, '#e6d7aa', '#bda875');
    c.fillStyle = '#2a2016'; c.textAlign = 'left'; c.font = '700 40px Courier New, monospace';
    c.fillText('ROYAL MARINES', -330, -150); c.font = '700 64px Courier New, monospace'; c.fillText('MAJOR', -330, -60); c.fillText('WILLIAM MARTIN', -330, 20);
    c.font = '700 34px Courier New, monospace'; c.fillText('IDENTITY CARD   No. 148228', -330, 100); c.fillText('BORN 1907  CARDIFF', -330, 150);
    c.fillStyle = '#7a6a48'; c.fillRect(190, -180, 150, 190); fill(c, circle(265, -110, 44), '#d8b8a0'); fill(c, oval(265, -50, 70, 40), '#6c6a48');
    const st = easeOut(seg(t, T.at('Major') - .05, T.at('Major') + .2)); if (st > 0) { c.save(); c.translate(220, 160); c.rotate(-.16); c.scale(1.5 - st * .5, 1.5 - st * .5); c.globalAlpha = st; c.strokeStyle = '#b4281c'; c.lineWidth = 8; c.strokeRect(-130, -42, 260, 84); c.fillStyle = '#b4281c'; c.font = '700 50px Courier New, monospace'; c.textAlign = 'center'; c.fillText('ISSUED', 0, 16); c.restore(); }
    c.restore();
  });
  shade(c, .36);
}
// ---- 5. the pockets: a whole life on a table, seen from above ---------------------------------------------------
function mmTable(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 960, .95, 0], [['love', [380, 760, 2.0, -.03], .8], ['theatre', [740, 1000, 2.2, .03], .8], ['bank', [520, 1330, 2.0, -.02], .8]]);
  mmWall(c, -400, 1500, -300, 2300, '#1e3a2c', '#0e2018');
  layer(c, cam, 1, () => {
    for (let i = 0; i < 40; i++) line(c, [[-400 + hash(i) * 1900, -300], [-400 + hash(i) * 1900 + 40, 2300]], '#163024', 3, .3, false);
    // the coat laid out flat, pockets open
    cel(c, smooth([[160, 420], [480, 360], [600, 420], [920, 360], [980, 780], [900, 1500], [180, 1500], [120, 800]]), { base: '#6c6a48', shade: '#3a3822', light: [-.5, -.8], depth: 22, lw: 7, drop: 18 });
    line(c, [[540, 420], [540, 1500]], '#3a3822', 8, 1, false); for (let i = 0; i < 4; i++) fill(c, circle(540, 560 + i * 200, 14), '#c8b068');
    cel(c, box(210, 600, 230, 150, 8), { base: '#5a5a3a', shade: '#2e2e1c', light: [-.5, -.8], depth: 8, lw: 5 }); cel(c, box(640, 600, 230, 150, 8), { base: '#5a5a3a', shade: '#2e2e1c', light: [-.5, -.8], depth: 8, lw: 5 });
    const pop = (w, dx, dy) => { const u = seg(t, T.at(w) - .35, T.at(w) + .1); return [easeOut(u), (1 - easeOut(u)) * dx, (1 - easeOut(u)) * dy]; };
    // love letters, with her photograph
    { const [k, dx, dy] = pop('love', -80, -300); if (k > 0) { c.save(); c.globalAlpha = k; c.translate(dx, dy);
      mmCard(c, 330, 800, 340, 240, -.2, '#f4ecd8', '#cfc0a0'); c.fillStyle = '#3a4a8a'; c.font = 'italic 36px Crimson, serif'; c.textAlign = 'left'; c.fillText('My darling Bill,', -150, -50); for (let i = 0; i < 4; i++) line(c, [[-150, -10 + i * 34], [140 - i * 18, -10 + i * 34 + 3]], '#3a4a8a', 3, .6, false); c.restore();
      mmCard(c, 440, 880, 330, 230, .12, '#f1e6d0', '#c8b898'); c.fillStyle = '#3a4a8a'; for (let i = 0; i < 4; i++) line(c, [[-140, -50 + i * 34], [130, -50 + i * 34]], '#3a4a8a', 3, .6, false); c.restore();
      mmCard(c, 270, 960, 150, 190, -.1, '#f6f0e0', '#cfc6b0'); fill(c, circle(0, -20, 40), '#e8c0a0'); fill(c, smooth([[-46, -30], [-40, -66], [0, -78], [40, -66], [46, -20], [30, -36], [0, -44], [-30, -36]]), '#3a2418'); fill(c, oval(0, 64, 56, 34), '#a84a6a'); c.restore();
      cel(c, circle(520, 980, 22), { base: '#c8281c', shade: '#7a1810', light: [-.5, -.8], depth: 4, lw: 3 }); c.restore(); } }
    // two theatre ticket stubs
    { const [k, dx, dy] = pop('theatre', 200, -260); if (k > 0) { c.save(); c.globalAlpha = k; c.translate(dx, dy);
      for (const [x, y, r] of [[730, 960, .1], [790, 1090, -.08]]) { mmCard(c, x, y, 300, 150, r, '#e8c8a0', '#bc9a70'); c.fillStyle = '#7a1c1c'; c.font = '700 30px Courier New, monospace'; c.textAlign = 'center'; c.fillText('PRINCE OF WALES', 0, -30); c.fillText('THEATRE', 0, 6); c.font = '700 44px Anton'; c.fillText('ADMIT ONE', 0, 56); for (let i = 0; i < 6; i++) fill(c, circle(-150, -60 + i * 24, 5), '#2a1c10'); c.restore(); }
      c.restore(); } }
    // a bank warning
    { const [k, dx, dy] = pop('bank', -60, 320); if (k > 0) { c.save(); c.globalAlpha = k; c.translate(dx, dy);
      mmCard(c, 500, 1260, 520, 300, .04, '#e4ecf0', '#aab8c0'); c.fillStyle = '#1a2a4a'; c.textAlign = 'left'; c.font = '700 36px Courier New, monospace'; c.fillText('LLOYDS BANK LTD', -230, -80);
      c.font = '700 30px Courier New, monospace'; c.fillText('Your account is overdrawn', -230, -20); c.fillText('by  £79 19s 2d', -230, 24); c.fillText('Please remedy at once.', -230, 68);
      c.save(); c.translate(150, 90); c.rotate(-.2); c.strokeStyle = '#b4281c'; c.lineWidth = 7; c.strokeRect(-110, -34, 220, 68); c.fillStyle = '#b4281c'; c.font = '700 44px Courier New, monospace'; c.textAlign = 'center'; c.fillText('OVERDRAWN', 0, 14); c.restore(); c.restore(); c.restore(); } }
  });
  layer(c, cam, 1.25, () => mmDust(c, t, -200, 200, 1300, 1700, 30, .4));
  shade(c, .38);
}
// ---- 6. the briefcase and its letter -----------------------------------------------------------------------------------
function mmCase(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 900, 1.5, 0], [['chained', [540, 1240, 1.7, -.02], .9], ['coat', [640, 1330, 1.55, .02], .7]]);
  mmWall(c, -400, 1500, -300, 2300, '#241a12', '#0c0806');
  layer(c, cam, 1, () => {
    fill(c, box(-400, 1560, 1900, 800), '#140e08');
    // the coat sleeve and belt
    cel(c, smooth([[60, 1420], [420, 1360], [820, 1380], [1080, 1470], [1080, 1700], [60, 1700]]), { base: '#6c6a48', shade: '#3a3822', light: [-.5, -.8], depth: 22, lw: 7 });
    cel(c, box(520, 1560, 360, 60, 6), { base: '#5a3a1e', shade: '#2e1c0c', light: [-.5, -.8], depth: 6, lw: 4 });
    // the briefcase
    cel(c, box(210, 620, 660, 520, 22), { base: '#7a4a24', shade: '#3e2410', light: [-.5, -.8], depth: 30, lw: 8, drop: 22 });
    cel(c, box(260, 680, 560, 18, 6), { base: '#8a5a2e', shade: '#4a2c14', light: [-.5, -.8], depth: 4, lw: 3 });
    cel(c, box(470, 590, 140, 60, 14), { base: '#5a3a1c', shade: '#2a1808', light: [-.5, -.8], depth: 8, lw: 5 });
    cel(c, box(480, 860, 120, 90, 10), { base: '#d8b858', shade: '#8a6a20', light: [-.5, -.8], depth: 6, lw: 4 }); fill(c, circle(540, 900, 12), '#3a2808');
    cel(c, box(235, 1000, 70, 90, 6), { base: '#b89848', shade: '#6a5018', light: [-.5, -.8], depth: 4, lw: 3 }); cel(c, box(775, 1000, 70, 90, 6), { base: '#b89848', shade: '#6a5018', light: [-.5, -.8], depth: 4, lw: 3 });
    glow(c, 540, 880, 260, '255,220,140', .22);
    // the chain: from the handle, down, to the belt
    const k = easeOut(seg(t, T.at('chained') - .5, T.at('chained') + .2)); const P = [[540, 590], [600, 520], [680, 560], [700, 760], [650, 1100], [640, 1440], [660, 1580]];
    for (let i = 0; i < 26 * k; i++) { const u = i / 26, seg0 = Math.min(5, Math.floor(u * 6)), v = u * 6 - seg0, a = P[seg0], b = P[seg0 + 1], x = lerp(a[0], b[0], v), y = lerp(a[1], b[1], v); c.save(); c.translate(x, y); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) + (i % 2 ? 0 : Math.PI / 2)); cel(c, oval(0, 0, 26, 12), { base: '#b4bcc8', shade: '#5a6270', light: [-.5, -.8], depth: 3, lw: 3 }); fill(c, oval(0, 0, 14, 5), '#1c1410'); c.restore(); }
  });
  layer(c, cam, 1.3, () => mmDust(c, t, -200, 300, 1300, 1900, 30, .45));
  shade(c, .4);
}
function mmLetter(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 960, 1.05, 0], [['invasion', [540, 800, 1.6, -.01], .8], ['Greece', [640, 1010, 2.1, .01], .7]]);
  mmWall(c, -400, 1500, -300, 2300, '#1a1812', '#080806');
  layer(c, cam, 1, () => {
    mmCard(c, 540, 960, 780, 1080, 0, '#f1ead6', '#cabf9c'); c.restore();
    c.fillStyle = '#b4281c'; c.font = '700 54px Courier New, monospace'; c.textAlign = 'center'; c.save(); c.translate(540, 520); c.rotate(-.04); c.strokeStyle = '#b4281c'; c.lineWidth = 8; c.strokeRect(-210, -52, 420, 84); c.fillText('MOST SECRET', 0, 8); c.restore();
    c.fillStyle = '#2a2a2a'; c.font = '700 40px Courier New, monospace'; c.textAlign = 'left';
    ['Dear Alexander,', '', 'Our invasion will come', 'ashore at  GREECE. Sicily', 'is only our cover.', '', 'Burn after reading.'].forEach((s, i) => c.fillText(s, 190, 640 + i * 70));
    const g = easeOut(seg(t, T.at('Greece') - .5, T.at('Greece') + .1)); if (g > 0) { c.save(); c.globalAlpha = g; c.strokeStyle = '#c8281c'; c.lineWidth = 8; c.beginPath(); c.ellipse(526, 843, 100 * g, 36, -.02, 0, TAU); c.stroke(); c.restore(); }
    const iv = seg(t, T.at('invasion') - .4, T.at('invasion') + .1); if (iv > 0) line(c, [[286, 790], [286 + 192 * iv, 790]], '#c8281c', 6, .7, false);
  });
  layer(c, cam, 1.3, () => mmDust(c, t, -200, 200, 1300, 1700, 24, .4));
  shade(c, .36);
}
// ---- 7. the paper trail: copied in Spain, passed to a German spy ----------------------------------------------------------
function mmCopy(c, t, d, T) {
  const cam = mmCam(t, T, d, [400, 1100, 1.35, 0], [['German', [700, 1120, 1.45, 0], .9]]), fl = Math.max(0, 1 - Math.abs(t - T.at('copies') - .5) * 6);
  mmWall(c, -400, 1500, 0, H, '#2a1e10', '#0a0704');
  layer(c, cam, .5, () => { cel(c, box(120, 300, 380, 700, 8), { base: '#4a3418', shade: '#241808', light: [-.5, -.8], depth: 10, lw: 5 }); line(c, [[310, 300], [310, 1000]], '#1a1004', 6, 1, false); mmShaft(c, 620, 130, 0, 1400, .2, 280); });
  layer(c, cam, 1, () => {
    fill(c, box(-400, 1480, 1900, 800), '#120c06');
    // the Spanish official copies the papers under a lamp
    puppet(c, 330, 1540, 1.0, { hip: [0, -380], lean: .16, footF: [44, -36, 0], footB: [-46, -40, 0], handF: [220, -330], handB: [150, -300], head: { open: .8, rot: .2, brow: .3, mouth: 0 } }, 'mmSpa', MM_LOOK, 1);
    cel(c, box(90, 1260, 640, 40, 8), { base: '#6a4a26', shade: '#382410', light: [-.5, -.8], depth: 14, lw: 6 }); cel(c, box(120, 1300, 580, 200, 4), { base: '#4a321a', shade: '#241608', light: [-.5, -.8], depth: 8, lw: 5 });
    mmCard(c, 520, 1236, 250, 70, -.03, '#f1ead6', '#cabf9c'); c.restore(); mmCard(c, 600, 1230, 130, 60, .1, '#e8dcb8', '#b8a878'); c.restore();
    cel(c, box(560, 1180, 36, 74, 4), { base: '#c8281c', shade: '#7a1810', light: [-.5, -.8], depth: 4, lw: 3 });
    glow(c, 520, 1210, 300 + fl * 400, '255,240,200', .3 + fl * .7);
    // the German agent in a long coat takes the envelope
    const take = easeOut(seg(t, T.at('German') - .2, T.at('German') + .5));
    puppet(c, 900, 1560, 1.02, { hip: [0, -380], lean: .08, footF: [44, -36, 0], footB: [-46, -40, 0], handF: [lerp(40, 220, take), -330], handB: [-30, -320], head: { open: .8, rot: .05, smirk: .6, brow: .2 } }, 'mmAgent', MM_LOOK, -1);
    const ex = lerp(610, 760, take); mmCard(c, ex, 1420 - take * 90, 150, 100, -.15, '#e8dcb8', '#b8a878'); c.restore();
    familyTag(c, t - T.at('German') + .3, 'GERMAN AGENT', 'Gets the papers', '#d94a3a', 330);
  });
  layer(c, cam, 1.3, () => { mmLamp(c, t, 520, 820, '255,200,110'); mmDust(c, t, -200, 300, 1300, 1700, 40, .5); });
  shade(c, .42);
}
// ---- 8. the telegram -----------------------------------------------------------------------------------------------------------
function mmTelegram(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 920, 1.0, 0], [['Mincemeat', [540, 1000, 1.2, -.01], .8], ['whole', [540, 1100, 1.4, .01], .6]]);
  mmWall(c, -400, 1500, -300, 2300, '#241a12', '#0a0806');
  layer(c, cam, 1, () => {
    fill(c, box(-400, 1700, 1900, 800), '#140e08'); mmBokeh(c, t, '255,180,90', 9, 14);
    mmCard(c, 540, 1000, 800, 640, 0, '#ecdfb4', '#c0ae78'); c.restore();
    c.fillStyle = '#1e1a12'; c.textAlign = 'center'; c.font = '700 38px Courier New, monospace'; c.fillText('PRIME MINISTER  •  TELEGRAM', 540, 780); line(c, [[200, 806], [880, 806]], '#1e1a12', 4, .8, false);
    c.font = '700 34px Courier New, monospace'; c.fillText('To the Chiefs of Staff', 540, 870);
    const words = ['MINCEMEAT', 'SWALLOWED', 'WHOLE'], at = [T.at('Mincemeat'), T.at('swallowed'), T.at('whole')];
    c.font = '700 74px Courier New, monospace';
    words.forEach((w, i) => { const n = Math.floor(clamp((t - at[i] + .02) / .42) * w.length); if (n > 0) { c.fillStyle = '#b4281c'; c.fillText(w.slice(0, n), 540, 990 + i * 96); } });
  });
  layer(c, cam, 1.3, () => mmDust(c, t, -200, 200, 1300, 1700, 24, .4));
  shade(c, .36);
}
// ---- 9. the grave ----------------------------------------------------------------------------------------------------------------
function mmGrave(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1100, 1.25, 0], [['Glyndwr', [540, 1060, 1.5, .01], .9], ['saved', [540, 900, 1.0, 0], 1.3]]);
  mmWall(c, -400, 1500, 0, H, '#1a2640', '#c88a58');
  layer(c, cam, .4, () => { glow(c, 540, 1000, 900, '255,190,110', .6); for (let i = 0; i < 18; i++) fill(c, circle(hash(i) * 1300 - 100, 200 + hash(i + 2) * 500, 1.5), '#ffffff', .5); });
  layer(c, cam, .7, () => { for (let x = -200; x < 1400; x += 150) { const h = 90 + hash(x) * 90; cel(c, smooth([[x, 1330], [x, 1330 - h], [x + 40, 1330 - h - 26], [x + 80, 1330 - h], [x + 80, 1330]]), { base: '#3a3640', shade: '#1c1a22', light: [-.5, -.8], depth: 4, lw: 3 }); } for (const x of [100, 520, 940]) { fill(c, box(x, 1020, 20, 330), '#1a1818'); } });
  layer(c, cam, 1, () => {
    fill(c, box(-400, 1330, 1900, 700), '#2a2218'); for (let i = 0; i < 60; i++) fill(c, oval(hash(i) * 1500 - 200, 1360 + hash(i + 3) * 500, 30 + hash(i + 5) * 60, 8), '#1e180f', .5);
    cel(c, smooth([[320, 1360], [320, 760], [420, 640], [540, 600], [660, 640], [760, 760], [760, 1360]]), { base: '#d0ccc0', shade: '#8e8a7c', light: [-.5, -.8], depth: 26, lw: 8, drop: 24 });
    const sw = easeInOut(seg(t, T.at('Glyndwr') - .2, T.at('Glyndwr') + .3));
    c.fillStyle = '#3a3830'; c.textAlign = 'center';
    c.save(); c.globalAlpha = 1 - sw; c.font = '700 40px Courier New, monospace'; c.fillText('WILLIAM MARTIN', 540, 860); c.font = '700 30px Courier New, monospace'; c.fillText('BORN 1907', 540, 920); c.fillText('DIED 1943', 540, 962); c.restore();
    c.save(); c.globalAlpha = sw; c.font = '700 44px Courier New, monospace'; c.fillText('GLYNDWR', 540, 840); c.fillText('MICHAEL', 540, 900); c.font = '700 30px Courier New, monospace'; c.fillText('SERVED HIS COUNTRY', 540, 962); c.restore();
    line(c, [[540, 690], [540, 770]], '#3a3830', 8, 1, false); line(c, [[500, 720], [580, 720]], '#3a3830', 8, 1, false);
    // flowers
    for (let i = 0; i < 5; i++) { line(c, [[420 + i * 50, 1360], [420 + i * 50 + Math.sin(i) * 14, 1290]], '#3a5a2a', 5, 1, false); fill(c, circle(420 + i * 50 + Math.sin(i) * 14, 1284, 13), ['#c8281c', '#e8c040', '#f0f0f0'][i % 3]); }
  });
  layer(c, cam, 1.3, () => mmDust(c, t, -200, 300, 1300, 1700, 30, .5));
  shade(c, .3);
}
