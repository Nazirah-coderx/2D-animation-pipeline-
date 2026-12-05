// Shot library, lighthouse set. A story file names these shots and passes their text
// and word cues in T.p, so picture and voice stay locked.
'use strict';
const SHOT_LIBRARY = {};
const COLD = { light: [-.8, -.6], rim: '#9fd0e8', rimW: 5, drop: 8 };

// darkness with a soft hole of light
function dim(c, x, y, r0, r1, a, rgb = '3,6,12') {
  const g = c.createRadialGradient(x, y, r0, x, y, r1); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${a})`);
  c.fillStyle = g; c.fillRect(-1400, -1200, 3900, 4400);
}
const flicker = t => 0.9 + noise(t * 11) * 0.1;
const blink = t => { const u = (t + .4) % 2.9; return u < .14 ? Math.abs(u - .07) / .07 : 1; };

// ---- sea and island, reused by several shots ------------------------------
function seascape(c, cam, t, o) {
  layer(c, cam, .06, () => { sky(c, t, o.sky); if (o.stars) stars(c, t, o.stars); });
  if (o.moon) layer(c, cam, .12, () => moon(c, o.moon[0], o.moon[1], o.moon[2]));
  layer(c, cam, .22, () => clouds(c, t, o.clouds || { y: 40, h: 720, n: 14 }));
  if (o.flash) layer(c, cam, .25, () => { bolt(c, o.boltX || 190, -60, 1100, o.seed || 5, o.flash); });
  const sc = o.sea || ['#23495c', '#0d2030'];
  const land = o.island !== false;
  layer(c, cam, .45, () => { waveBand(c, t, { y: 1135, amp: 12 * (o.rough || 1), len: 240, speed: 1.1, color: sc[0], deep: sc[1], foam: .35, seed: 2 }); });
  layer(c, cam, .75, () => { waveBand(c, t, { y: 1220, amp: 22 * (o.rough || 1), len: 360, speed: 1.35, color: '#1b3b4f', deep: '#091824', foam: .45, seed: 5 }); });
  layer(c, cam, 1, () => {
    if (land) {
      island(c, 540, 962, 1);
      if (o.beam !== undefined) beam(c, 540, 962 - 486 * .95, o.phase, o.beam);
      lighthouse(c, 540, 958, .95, o.beam === undefined ? 0 : o.beam, t);
    }
    if (o.subject) o.subject();
    waveBand(c, t, { y: 1385, amp: 30 * (o.rough || 1), len: 430, speed: 1.6, color: '#16364a', deep: '#06131f', foam: .75, seed: 8 });
  });
  layer(c, cam, 1.18, () => waveBand(c, t, { y: 1575, amp: 46 * (o.rough || 1), len: 610, speed: 1.85, color: '#102b3d', deep: '#030b14', foam: .65, seed: 11 }));
  layer(c, cam, 1.35, () => waveBand(c, t, { y: 1840, amp: 60 * (o.rough || 1), len: 780, speed: 2.1, color: '#0a1d2c', deep: '#02070d', foam: .4, seed: 14 }));
}

function titleCard(c, t, title, subtitle) {
  const a = lerp(.82, 1, ease(seg(t, 0, .45)));
  c.save(); c.textAlign = 'center'; c.globalAlpha = ease(seg(a, .4, 1)); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 24 * SCALE;
  c.fillStyle = '#f3ede0'; c.font = '148px Anton';
  const fit = Math.min(1, 980 / c.measureText(title).width);
  c.save(); c.translate(540, 268 - (1 - a) * 40); c.scale(fit, fit); c.fillText(title, 0, 0); c.restore();
  c.fillStyle = '#ffc04d'; c.fillRect(540 - 250 * a, 300, 500 * a, 6);
  c.font = '700 48px Crimson'; c.fillStyle = '#cfe0e6'; c.fillText(subtitle, 540, 368);
  c.restore();
}

function shotEstablish(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 1010, 1.22], [d, 540, 880, 1.0]], easeOut);
  seascape(c, cam, t, { moon: [885, 560, 54], stars: .8, beam: 1, phase: t * 2.1 + .5 });
  rain(c, t, { n: 90, alpha: .16 });
  titleCard(c, t, T.p.title, T.p.subtitle);
}
function shotGoesDark(c, t, d, T) {
  const off = T.at(T.p.off);
  let power = 1;
  if (t > off - .45) power = noise(t * 26) > .45 ? 1 : .25;
  if (t > off) power = t < off + .12 ? .5 * (1 - (t - off) / .12) : 0;
  const cam = camKeys(t, [[0, 540, 640, 1.55], [off - .5, 540, 540, 2.35], [off + .05, 540, 535, 2.4], [d, 540, 575, 2.15]]);
  const fl = flashAt(t, off + .55);
  seascape(c, cam, t + 2.6, { moon: [885, 560, 54], stars: .5, beam: power, phase: t * 2.4 + 1.2, flash: fl, boltX: 860, sky: { top: '#040a16', mid: '#102438', low: '#2e4c5c' } });
  rain(c, t, { n: 220, alpha: .26 });
  fill(c, box(0, 0, W, H), '#01040a', t > off ? .34 * (1 - fl) : 0);
}
function shotSpyglass(c, t, d) {
  fill(c, box(0, 0, W, H), '#020408');
  const px = 540 + Math.sin(t * 2.3) * 22 + Math.sin(t * 5.1) * 5, py = 880 + Math.sin(t * 1.7) * 30, R = 470 * lerp(.82, 1, easeOut(t / .5));
  c.save(); c.clip(circle(px, py, R));
  const cam = { x: 540 + Math.sin(t * 2.3) * 8, y: 640, z: lerp(1.45, 1.8, ease(t / d)), r: Math.sin(t * 1.3) * .025 };
  seascape(c, cam, t + 9, { rough: 1.7, sky: { top: '#0b1522', mid: '#2a4254', low: '#5a7480', horizon: 1100 }, clouds: { y: 150, h: 700, n: 16, color: '18,28,40', speed: 40 } });
  rain(c, t, { n: 200, alpha: .3 });
  dim(c, px, py, R * .55, R, .92);
  c.restore();
  c.strokeStyle = '#6d5530'; c.lineWidth = 26; c.stroke(circle(px, py, R + 12));
  c.strokeStyle = '#c9a45a'; c.lineWidth = 5; c.stroke(circle(px, py, R + 2)); c.stroke(circle(px, py, R + 27));
  c.globalAlpha = .45; line(c, [[px - 40, py], [px + 40, py]], '#dce8ea', 2); line(c, [[px, py - 40], [px, py + 40]], '#dce8ea', 2); c.globalAlpha = 1;
}
function shotStorm(c, t, d) {
  const cam = camKeys(t, [[0, 600, 1010, 1.38], [d, 540, 940, 1.04]]);
  cam.r = Math.sin(t * 1.9) * .04;
  const fl = flashAt(t, .55);
  layer(c, cam, .06, () => sky(c, t, { top: '#060d18', mid: '#1b2f42', low: '#486674', horizon: 1100 }));
  layer(c, cam, .2, () => { clouds(c, t, { y: -60, h: 800, n: 22, color: '8,14,24', speed: 90, scale: 1.25 }); bolt(c, 230, -80, 1050, 21, fl); });
  layer(c, cam, .45, () => waveBand(c, t, { y: 1000, amp: 70, len: 520, speed: 1.9, color: '#2a5266', deep: '#0d2231', foam: .6, seed: 3 }));
  layer(c, cam, 1, () => {
    const by = 1090 + Math.sin(t * 2.1) * 80;
    steamer(c, 520 + t * 26, by, 1.12, Math.sin(t * 2.1 + 1.2) * .19, t);
    waveBand(c, t, { y: 1215, amp: 105, len: 640, speed: 2.1, color: '#1b4054', deep: '#071724', foam: .9, seed: 6 });
  });
  layer(c, cam, 1.25, () => waveBand(c, t, { y: 1580, amp: 150, len: 900, speed: 2.35, color: '#0f2c3f', deep: '#030c15', foam: .85, seed: 9 }));
  rain(c, t, { n: 420, alpha: .42, wind: -.55, len: 1.2 });
  fill(c, box(0, 0, W, H), '#cfe4ff', fl * .22);
}
function bigStamp(c, t, big, small, y = 330) {
  const a = easeOut(seg(t, .12, .5));
  c.save(); c.textAlign = 'center'; c.globalAlpha = a; c.translate(540, y); c.scale(lerp(1.25, 1, a), lerp(1.25, 1, a));
  c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 28 * SCALE;
  c.fillStyle = '#ffc04d'; c.font = '190px Anton'; c.fillText(big, 0, 0);
  c.fillStyle = '#f3ede0'; c.font = '78px Anton'; c.fillText(small, 0, 104);
  c.restore();
}
function rowboat(c, x, y, rot, t, outfit = 'moore') {
  c.save(); c.translate(x, y); c.rotate(rot);
  puppet(c, -22, 118, .42, { hip: [0, -300], footF: [80, -170, -.2], footB: [20, -170, 0], handF: [120 + Math.sin(t * 4) * 40, -370], handB: [90 + Math.sin(t * 4) * 40, -380], lean: .12 + Math.sin(t * 4) * .1, head: { worry: .3 }, calm: outfit === 'sailor' }, outfit, COLD);
  cel(c, smooth([[-190, -22, 1], [-60, 4], [80, 2], [210, -38, 1], [160, 46], [60, 66], [-80, 64], [-160, 34]]), { base: '#5a3a28', shade: '#27170f', ...COLD, depth: 22 });
  line(c, [[-170, 4], [0, 24], [180, -10]], '#a8825c', 4, .6);
  const a = Math.sin(t * 4) * .32; line(c, [[-6, -30], [-110 + Math.sin(a) * 130, 82 + Math.cos(t * 4) * 18]], '#2a1b12', 13, 1, false);
  c.restore();
}
function shotArrival(c, t, d, T) {
  const cam = camKeys(t, [[0, 470, 880, 1.4], [d, 550, 760, 1.12]]);
  const dawn = { sky: { top: '#18283c', mid: '#586d7c', low: '#c39a7c', horizon: 1120 }, clouds: { y: 80, h: 640, n: 13, color: '52,62,78', key: 'd' }, sea: ['#546b72', '#1d3442'] };
  seascape(c, cam, t + 4, { ...dawn, rough: 1.1 });
  layer(c, cam, 1.12, () => {
    const x = lerp(290, 480, ease(t / d * .9)), y = 1445 + Math.sin(t * 2.2) * 16;
    rowboat(c, x, y, Math.sin(t * 2.2 + .8) * .06, t);
    waveBand(c, t, { y: 1530, amp: 26, len: 420, speed: 1.8, color: '#173649', deep: '#07131e', foam: .6, seed: 31 });
  });
  rain(c, t, { n: 70, alpha: .14 });
  c.fillStyle = vgrad(c, 0, 620, [[0, 'rgba(4,10,18,.8)'], [1, 'rgba(4,10,18,0)']]); c.fillRect(0, 0, W, 620);
  bigStamp(c, t, T.p.big, T.p.small);
}
const SW = 118, SH = 74, SX = -260, SY = 1810;
function stairs(c) {
  const pts = [[SX - 500, 2600], [SX - 500, SY]];
  for (let i = 0; i < 17; i++) pts.push([SX + i * SW, SY - i * SH], [SX + (i + 1) * SW, SY - i * SH]);
  pts.push([SX + 17 * SW + 600, SY - 16 * SH], [SX + 17 * SW + 600, 2600]);
  const p = poly(pts);
  cel(c, p, { base: '#334754', shade: '#172531', rim: '#8bb7c9', light: [-.6, -.8], depth: 14, rimW: 5 });
  c.save(); c.clip(p);
  for (let i = 0; i < 17; i++) {
    const x = SX + i * SW, y = SY - i * SH;
    fill(c, box(x, y, SW + 4, 20), '#5b747f');
    fill(c, box(x, y + 20, SW + 4, 9), '#0d1821', .6);
    for (let j = 0; j < 9; j++) { const rx = x + hash(i * 9 + j) * 200 - 40, ry = y + 40 + hash(i * 7 + j + 2) * 520; fill(c, poly([[rx, ry], [rx + 70, ry + 16], [rx + 52, ry + 74], [rx + 8, ry + 44]]), j % 3 ? '#14222d' : '#4a6472', .55); }
  }
  c.restore();
}
const CLIMB_RATE = 1.75;
function climbPose(s) {
  const X = SX + (s + .5) * SW, Y = SY - s * SH, sc = .92;
  const foot = off => {
    const q = (s - off + .5) / 2, i = Math.floor(q), f = (q - i) * 2, step = 2 * i + off;
    let wx = SX + (step + .5) * SW, wy = SY - step * SH, r = 0;
    if (f > 1) { const u = ease(f - 1); wx += u * 2 * SW; wy -= u * 2 * SH + Math.sin(Math.PI * u) * 56; r = Math.sin(Math.PI * u) * .22; }
    return [(wx - X) / sc - 8, (wy - Y) / sc - 36, r];
  };
  return { X, Y, sc, footF: foot(0), footB: foot(1) };
}
function shotClimb(c, t, d, T) {
  const s = 4.2 + t * CLIMB_RATE, k = climbPose(s);
  const cam = { x: k.X + 90, y: k.Y - 350, z: lerp(1.04, 1.2, ease(t / d)), r: 0 };
  layer(c, cam, .06, () => sky(c, t, { top: '#0e1c2e', mid: '#31495c', low: '#8c8788', horizon: 1500 }));
  layer(c, cam, .15, () => clouds(c, t, { y: 0, h: 900, n: 14, color: '28,40,56', key: 'c' }));
  layer(c, cam, .3, () => { lighthouse(c, 960, 700, .8, 0, t); rock(c, [[420, 1500], [640, 900], [760, 712], [1180, 700], [1420, 880], [1700, 1500]], '#2b4354', '#142432', '#6d98aa', 41); waveBand(c, t, { y: 1460, amp: 28, len: 360, speed: 1.4, color: '#24485a', deep: '#0c1c2a', foam: .5, seed: 22 }); });
  layer(c, cam, 1, () => {
    stairs(c);
    for (let i = 1; i < 17; i += 3) { const x = SX + i * SW + 20, y = SY - i * SH; line(c, [[x, y], [x, y - 190]], '#0c141c', 13, 1, false); if (i < 14) line(c, [[x, y - 180], [x + SW * 1.5, y - 180 - SH * 1.5 + 44], [x + SW * 3, y - SH * 3 - 180]], '#6b5c46', 6, .9); }
    const bob = Math.abs(Math.sin(s * Math.PI)) * 9;
    const swing = Math.sin(s * Math.PI) * .13;
    puppet(c, k.X, k.Y, k.sc, {
      hip: [0, -338 - bob], lean: .16, footF: k.footF, footB: k.footB, sway: swing * 40, flap: .35 + noise(t * 6) * .5,
      handF: [148, -430 + Math.sin(s * Math.PI) * 14], bendF: 1, handB: [-52 - swing * 160, -318], head: { worry: .4, ly: -.7, lx: .5, rot: -.07, open: blink(t) },
      held: (g, at) => lantern(g, at, swing, flicker(t))
    }, 'moore', { light: [.8, -.4], rim: '#ffbb6a', rimW: 6, drop: 9 });
  });
  layer(c, cam, 1.4, () => { rock(c, [[k.X - 900, k.Y + 900], [k.X - 640, k.Y + 140], [k.X - 480, k.Y + 330], [k.X - 300, k.Y + 900]], '#0e1b26', '#050c13', '#355264', 63); });
  rain(c, t, { n: 150, alpha: .24, wind: -.45 });
  nameTag(c, t - .08, T.p.name, T.p.role, 300);
}
function nameTag(c, t, name, role, y) {
  if (t <= 0) return;
  const a = easeOut(t / .4);
  c.save(); c.translate(70 - (1 - a) * 500, y); c.globalAlpha = a;
  c.fillStyle = 'rgba(5,9,16,.82)'; c.beginPath(); c.roundRect(0, -82, 620, 170, 10); c.fill();
  c.fillStyle = '#ffc04d'; c.fillRect(0, -82, 14, 170);
  c.fillStyle = '#f3ede0'; c.font = '82px Anton'; c.fillText(name, 48, 8);
  c.fillStyle = '#b9ced6'; c.font = '700 40px Crimson'; c.fillText(role, 50, 62);
  c.restore();
}
function shotAlone(c, t, d) {
  const cam = camKeys(t, [[0, 540, 940, 1.0], [d, 560, 880, 1.16]]);
  layer(c, cam, .25, () => { sky(c, t, { top: '#08121f', mid: '#1d3345', low: '#4c6470', horizon: 1700 }); clouds(c, t, { y: 100, h: 900, n: 12, color: '14,24,38', key: 'e', scale: 1.3 }); lighthouse(c, 190, 1620, 1.5, 0, t); });
  layer(c, cam, 1, () => {
    puppet(c, 470, 3050, 3.15, {
      closeUp: true, head: { worry: .55 + ease(t / d) * .35, brow: .15, lx: lerp(-.8, .7, ease2(seg(t, .35, .6))), ly: -.35, open: blink(t + 1.9) * 1.05, rot: -.03 }, flap: .3 + noise(t * 5) * .35
    }, 'moore', { light: [.85, -.25], rim: '#ffb257', rimW: 4.5, drop: 6 });
  });
  glow(c, 960, 1500, 900, '255,150,60', .14);
  rain(c, t, { n: 180, alpha: .3, len: 1.5 });
  dim(c, 700, 1000, 500, 1350, .72);
}
// ---- the house -------------------------------------------------------------
function stoneWall(c) {
  fill(c, box(-500, -400, 2100, 2800), '#6f8087');
  for (let r = 0; r < 30; r++) for (let i = -3; i < 11; i++) {
    const x = i * 190 + (r % 2) * 95, y = -300 + r * 92, k = r * 31 + i;
    cel(c, box(x + 4, y + 4, 178 + hash(k) * 6, 80, 18), { base: hash(k) > .5 ? '#7d8e93' : '#687a82', shade: '#3b4d58', rim: '#a8c4cc', light: [-.7, -.7], depth: 9, lw: 3, ink: '#26343e' });
  }
}
function shotDoor(c, t, d, T) {
  const cam = camKeys(t, [[0, 560, 1040, 1.06], [d, 700, 1050, 1.34]]);
  const push = ease(seg(t, .05, .5));
  layer(c, cam, 1, () => {
    stoneWall(c);
    cel(c, box(590, 560, 440, 1030, 12), { base: '#25313a', shade: '#10181f', ...COLD, depth: 24 });
    const door = box(630, 600, 360, 990, 6);
    cel(c, door, { base: '#355c50', shade: '#183028', ...COLD, depth: 30 });
    c.save(); c.clip(door); plank(c, 630, 600, 360, 990, '#355c50', '#17302a', 8, true, 72); c.restore();
    for (const y of [760, 1370]) { cel(c, box(634, y, 300, 40, 8), { base: '#1c2326', shade: '#0a0e10', ...COLD, depth: 8, lw: 3 }); for (let x = 660; x < 920; x += 62) fill(c, circle(x, y + 20, 7), '#66757a'); }
    cel(c, circle(690, 1120, 30), { base: '#9b7c3f', shade: '#4c3a18', ...COLD, depth: 10 });
    c.strokeStyle = '#b8964e'; c.lineWidth = 11; c.stroke(circle(690, 1152, 30));
    cel(c, box(520, 1590, 590, 70, 8), { base: '#566a72', shade: '#27353d', ...COLD, depth: 16 });
    fill(c, box(-500, 1655, 2100, 800), '#18262e'); for (let i = 0; i < 26; i++) fill(c, oval(-300 + hash(i) * 1600, 1690 + hash(i + 4) * 260, 60 + hash(i + 8) * 90, 9), '#6f97a6', .22);
    puppet(c, 360, 1668, 1.22, {
      lean: .04 + push * .05, footF: [66, -36, 0], footB: [-54, -36, 0], handF: [lerp(70, 244, push), lerp(-300, -455, push)], bendF: 1, handKindF: 'open', handAngleF: lerp(1.5, -.12, push),
      handB: [-128, -352], bendB: 1, head: { worry: .5, open: blink(t), lx: .8, rot: .02 }, flap: .3 + noise(t * 5) * .4,
      heldB: (g, at) => lantern(g, at, Math.sin(t * 2) * .05, flicker(t))
    }, 'moore', { light: [-.7, -.5], rim: '#ffbd70', rimW: 6, drop: 12 });
    glow(c, 320, 1300, 640, '255,160,70', .17 * flicker(t));
  });
  dim(c, 520, 1050, 360, 1300, .78);
  rain(c, t, { n: 190, alpha: .28 });
}
function room(c, t) {
  plank(c, -500, -400, 2100, 1990, '#40291d', '#1d100a', 3, true, 112);
  plank(c, -500, 1590, 2100, 900, '#2c1c14', '#120a06', 17, false, 88);
  cel(c, box(-500, 1568, 2100, 40), { base: '#533726', shade: '#21140c', rim: '#c98a4e', light: [-.2, -1], depth: 12 });
}
function windowStorm(c, x, y, w, h, t) {
  cel(c, box(x - 26, y - 26, w + 52, h + 52, 10), { base: '#5c4130', shade: '#2a1b12', rim: '#ffb766', light: [.8, -.4], depth: 14 });
  c.save(); c.clip(box(x, y, w, h));
  c.fillStyle = vgrad(c, y, y + h, [[0, '#12263c'], [1, '#456676']]); c.fillRect(x, y, w, h);
  waveBand(c, t, { y: y + h * .75, amp: 26, len: 200, speed: 2, color: '#254c60', deep: '#0b1c2a', foam: .7, seed: 55, x0: x - 20, x1: x + w + 20, bottom: y + h + 10 });
  c.save(); c.translate(x - 100, y - 100); c.scale(.5, .5); rain(c, t, { n: 150, alpha: .6 }); c.restore();
  c.restore();
  line(c, [[x + w / 2, y], [x + w / 2, y + h]], '#33221a', 20, 1, false); line(c, [[x, y + h / 2], [x + w, y + h / 2]], '#33221a', 20, 1, false);
  glow(c, x + w / 2, y + h / 2, w, '110,170,220', .18);
}
function oilLamp(c, x, y, t, a) {
  cel(c, smooth([[x - 40, y], [x - 22, y - 26], [x - 30, y - 54], [x + 30, y - 54], [x + 22, y - 26], [x + 40, y]]), { base: '#8a6a32', shade: '#46331a', rim: '#ffd08a', light: [-.7, -.6], depth: 10 });
  fill(c, smooth([[x - 22, y - 54], [x - 28, y - 96], [x - 13, y - 140], [x + 13, y - 140], [x + 28, y - 96], [x + 22, y - 54]]), '#bcd6d6', a > 0 ? .55 : .25);
  if (a > 0) { fill(c, oval(x, y - 84, 8, 20 * flicker(t)), '#ffe9a8'); glow(c, x, y - 85, 420, '255,160,60', .45 * a * flicker(t)); }
}
function shotBeds(c, t, d) {
  const cam = camKeys(t, [[0, 390, 960, 1.5], [d, 540, 1110, 1.24]]);
  layer(c, cam, 1, () => {
    room(c, t); windowStorm(c, 690, 430, 300, 380, t);
    bunk(c, 100, 800, 540, 1); bunk(c, 100, 1160, 540, 2); bunkFrame(c, 100, 640, 1590, 540);
    // washstand with the cold lamp
    cel(c, box(700, 1330, 270, 34, 8), { base: '#6b482e', shade: '#2f1c10', rim: '#ffc072', light: [-.4, -.9], depth: 10 });
    for (const x of [718, 928]) cel(c, box(x, 1362, 26, 230, 6), { base: '#4f3421', shade: '#22140a', rim: '#d99555', light: [-.8, -.4], depth: 9 });
    oilLamp(c, 835, 1332, t, 0);
    glow(c, 80, 1380, 1000, '255,150,60', .3 * flicker(t));
  });
  dim(c, 330, 1150, 380, 1300, .72);
}
function chair(c, x, y, tilt) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  const L = { light: [-.7, -.6], rim: '#ffb766', depth: 8 };
  for (const dx of [-70, 62]) cel(c, box(dx, -10, 20, 210, 6), { base: '#5a3c28', shade: '#291a10', ...L });
  cel(c, box(-82, -30, 176, 36, 8), { base: '#6d492f', shade: '#331f12', ...L });
  cel(c, box(-80, -240, 22, 220, 8), { base: '#5a3c28', shade: '#291a10', ...L });
  for (const dy of [-228, -160]) cel(c, box(-80, dy, 110, 26, 8), { base: '#6d492f', shade: '#331f12', ...L });
  c.restore();
}
// A keeper seated at the table, drawn apart so he can break up into drifting motes.
let ghostLayer = null;
function seatedKeeper(c, cam, o) {
  if (o.alpha <= .01) return;
  if (!ghostLayer) ghostLayer = sheet();
  const g = ghostLayer.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.globalCompositeOperation = 'source-over';
  layer(g, cam, 1, () => {
    g.save(); g.clip(box(o.x - 300, 300, 600, 1060));
    const s = .84, y = 1660, hand = (hx, hy) => [hx, (hy - y) / s];
    const sway = Math.sin(FILM_T * 1.4 + o.x) * 6;
    puppet(g, o.x, y, s, { calm: true, lean: o.lean, handF: hand(128 + sway, 1338), handB: hand(34, 1344), handKindF: 'fist', head: o.head }, o.outfit, { light: [-.3 * o.facing, -.8], rim: '#ffc57a', rimW: 6 }, o.facing);
    g.restore();
    // the figure turns cold and pale, then holes eat upward through it
    g.globalCompositeOperation = 'source-atop'; fill(g, box(o.x - 320, 300, 640, 1100), '#9fe0f2', .22 + o.gone * .7);
    g.globalCompositeOperation = 'destination-out';
    if (o.gone > 0) for (let i = 0; i < 170; i++) {
      const hx = o.x + (hash(i + o.x) - .5) * 360, hy = 1370 - hash(i * 3 + 1) * 640, at = (1370 - hy) / 640 * .45 + hash(i * 7) * .5;
      const r = clamp((o.gone * 1.35 - at) * 2.4) * 66; if (r > 0) fill(g, circle(hx, hy, r), '#000000');
    }
  });
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = o.alpha; c.drawImage(ghostLayer, 0, 0); c.restore();
}
function motes(c, x, u) {
  if (u <= 0) return;
  for (let i = 0; i < 90; i++) {
    const life = u * 1.6 - hash(i + x) * .7; if (life <= 0 || life >= 1) continue;
    const px = x + (hash(i * 5 + x) - .5) * 280 + Math.sin(life * 5 + i) * 40, py = 1330 - hash(i * 9) * 520 - life * 420;
    fill(c, circle(px, py, (1.5 + hash(i) * 5) * (1 - life)), '#c9f1ff', (1 - life) * .9);
    if (i % 5 === 0) glow(c, px, py, 34, '150,215,255', .3 * (1 - life));
  }
}
function shotGone(c, t, d, T) {
  const gone = T.at(T.p.word);
  const cam = camKeys(t, [[0, 540, 1130, 1.18], [gone, 540, 1060, 1.04], [d, 540, 1030, 1.0]]);
  const names = T.p.names, xs = [215, 545, 875], outs = ['moore', 'oilskin', 'shirt'];
  layer(c, cam, 1, () => { room(c, t); windowStorm(c, 110, 420, 290, 350, t); clock(c, 800, 590, 130, t); xs.forEach(x => chair(c, x, 1420, 0)); });
  const state = xs.map((x, i) => ({ appear: ease(seg(t, .05 + i * .18, .4 + i * .18)), gone: seg(t, gone - .3 + i * .07, gone + .3 + i * .07) }));
  const heads = [{ ly: .5, lx: .6, open: .85, rot: .05 }, { ly: .35, lx: -.3, open: blink(t + 1.3), rot: -.04 }, { ly: .1, lx: .7, smile: .5, open: blink(t + .6) }];
  xs.forEach((x, i) => seatedKeeper(c, cam, { x: x + [-34, -20, 40][i], outfit: outs[i], facing: i === 2 ? -1 : 1, lean: [.08, .03, .07][i], head: heads[i], alpha: state[i].appear * (1 - ease(seg(state[i].gone, .75, 1))), gone: state[i].gone }));
  layer(c, cam, 1, () => {
    cel(c, box(40, 1360, 1000, 56, 12), { base: '#6b482e', shade: '#2f1c10', rim: '#ffc072', light: [-.2, -1], depth: 16 });
    for (const x of [90, 960]) cel(c, box(x, 1414, 44, 330, 8), { base: '#4f3421', shade: '#22140a', rim: '#d99555', light: [-.8, -.4], depth: 14 });
    for (const x of [250, 800]) { cel(c, oval(x, 1356, 92, 17), { base: '#c9c6b8', shade: '#77746a', light: [-.4, -.9], depth: 7, lw: 3 }); cel(c, box(x - 150, 1300, 52, 60, 10), { base: '#7a8f96', shade: '#3c4c53', light: [-.7, -.6], depth: 10, lw: 3 }); }
    oilLamp(c, 385, 1358, t, 1 - ease(seg(t, gone, gone + .5)) * .85);
    xs.forEach((x, i) => motes(c, x, seg(t, gone - .2 + i * .07, gone + .8 + i * .07)));
    c.save(); c.textAlign = 'center'; c.font = '700 46px Crimson';
    xs.forEach((x, i) => { c.globalAlpha = state[i].appear; c.fillStyle = 'rgba(5,8,14,.9)'; c.fillRect([100, 405, 725][i], 825, 260, 72); c.fillStyle = t > gone + i * .1 ? '#ff8b6b' : '#f3ede0'; c.fillText(names[i], [230, 535, 855][i], 877); });
    c.restore();
    glow(c, 540, 1200, 1000, '255,140,60', .16 * (1 - ease(seg(t, gone, gone + .6)) * .7));
  });
  dim(c, 540, 1150, 470, 1400, .74);
}
function shotShock(c, t, d) {
  const cam = camKeys(t, [[0, 560, 900, 1.0], [.22, 565, 840, 1.17], [d, 565, 830, 1.22]], easeOut);
  const k = easeOut(seg(t, 0, .18));
  layer(c, cam, .4, () => { room(c, t); windowStorm(c, 60, 300, 380, 480, t); });
  fill(c, box(0, 0, W, H), '#060a12', .45);
  layer(c, cam, 1, () => puppet(c, 470, 3320, 3.55, {
    closeUp: true, calm: true, head: { brow: k, worry: .5 * k, open: 1 + .5 * k, pupil: 1 - .55 * k, mouth: .9 * k, lx: .15 + Math.sin(t * 26) * .06, rot: -.04 * k, bob: -3 * k }
  }, 'moore', { light: [.85, -.25], rim: '#ffb257', rimW: 4.5, drop: 6 }));
  glow(c, 1000, 1300, 900, '255,150,60', .2 * flicker(t));
  dim(c, 580, 900, 430, 1200, .8);
}
function coatWall(c, t, o) {
  plank(c, -500, -400, 2100, 2800, '#3d2a20', '#1a0f0a', 12, true, 138);
  cel(c, box(-60, 660, 1200, 80, 10), { base: '#5d3e29', shade: '#2a190e', rim: '#ffbe70', light: [-.4, -.9], depth: 22, drop: 18 });
  hook(c, 190, 742, 'DUCAT'); hook(c, 540, 742, 'MARSHALL'); hook(c, 890, 742, 'McARTHUR');
  for (const [i, x] of [190, 540].entries()) {
    const a = ease(seg(t, o.mark + i * .2, o.mark + .35 + i * .2));
    if (a > 0) {
      c.save(); c.globalAlpha = a * (.75 + .25 * Math.sin(t * 6)); c.strokeStyle = '#ff8b6b'; c.lineWidth = 7; c.setLineDash([22, 18]); c.lineDashOffset = -t * 40;
      c.translate(x, 742); c.scale(.74, .86);
      c.stroke(smooth([[-30, 26], [-96, 76], [-196, 300], [-210, 520], [-130, 500], [-158, 756], [180, 752], [130, 500], [200, 500], [186, 300], [96, 76], [30, 26]]));
      c.setLineDash([]); c.fillStyle = '#ff8b6b'; c.font = '82px Anton'; c.textAlign = 'center'; c.fillText('GONE', 0, 360); c.restore();
    }
  }
  hungCoat(c, 890, 752, .98, Math.sin(t * 1.6) * .018);
  fill(c, box(-500, 1740, 2100, 800), '#150d09');
  cel(c, box(-500, 1716, 2100, 44), { base: '#4a3122', shade: '#1d110a', rim: '#c98a4e', light: [-.2, -1], depth: 12 });
  boot(c, [880, 1690], 0, OUTFITS.oilskin, { light: [-.7, -.5], rim: '#ffbe70' });
  boot(c, [980, 1694], 0, OUTFITS.oilskin, { light: [-.7, -.5], rim: '#ffbe70' });
  for (const x of [190, 540]) fill(c, oval(x, 1714, 110, 12), '#7ba3b4', .22);
}
function shotHooks(c, t, d) {
  const cam = camKeys(t, [[0, 420, 960, 1.42], [d * .28, 430, 1010, 1.32], [d * .68, 540, 1060, 1.02], [d, 540, 1060, 1.04]]);
  layer(c, cam, 1, () => { coatWall(c, t, { mark: .35 }); glow(c, 120, 400, 1100, '255,160,70', .24 * flicker(t)); });
  dim(c, 480, 1050, 460, 1350, .72);
}
function shotThirdCoat(c, t, d) {
  const cam = camKeys(t, [[0, 650, 1060, 1.18], [d, 882, 1100, 1.78]]);
  layer(c, cam, 1, () => { coatWall(c, t + 3, { mark: 99 }); glow(c, 620, 700, 800, '255,170,80', .3 * flicker(t)); });
  dim(c, 600, 1000, 380, 1200, .8);
}
// ---- west landing ----------------------------------------------------------
function landingBase(c, cam, t, night) {
  layer(c, cam, .08, () => sky(c, t, night ? { top: '#02060e', mid: '#0d1d30', low: '#2a4555', horizon: 1100 } : { top: '#14253a', mid: '#4a6272', low: '#a9a29a', horizon: 1100 }));
  layer(c, cam, .2, () => clouds(c, t, { y: 0, h: 800, n: 18, color: night ? '6,12,22' : '40,52,68', key: night ? 'n' : 'g', speed: 60, scale: 1.15 }));
  layer(c, cam, .5, () => waveBand(c, t, { y: 1010, amp: night ? 48 : 30, len: 420, speed: 1.6, color: night ? '#1c3c50' : '#496873', deep: '#0b1e2c', foam: .55, seed: 41 }));
  layer(c, cam, .75, () => rock(c, [[-520, 1560], [-420, 760], [-180, 640], [-20, 800], [90, 1010], [150, 1560]], night ? '#182b3a' : '#2c4150', night ? '#08131d' : '#152532', night ? '#3f6275' : '#80a6b4', 71));
}
function slab(c, night) {
  rock(c, [[-520, 1420], [940, 1400], [1010, 1470], [940, 1580], [1000, 1780], [900, 2500], [-520, 2500]], night ? '#1f3140' : '#43565f', night ? '#0a151f' : '#202f38', night ? '#56798a' : '#93afb8', 83, [-.3, -1]);
  fill(c, poly([[-520, 1420], [940, 1400], [975, 1438], [-520, 1462]]), night ? '#3d5563' : '#718991');
}
function post(c, x, y, bx, by) {
  line(c, [[x, y], [x + bx * .2, y - 130], [x + bx, y - 250 + by]], '#0b0d10', 34);
  line(c, [[x, y], [x + bx * .2, y - 130], [x + bx, y - 250 + by]], '#6d5a4c', 20);
  line(c, [[x - 6, y - 4], [x + bx * .2 - 6, y - 132], [x + bx - 6, y - 248 + by]], '#b3957a', 4, .8);
}
function railings(c) {
  const tops = [[110, 1428, 0, 0], [300, 1424, 14, 6], [490, 1420, 150, 62], [680, 1415, 220, 150], [870, 1410, 190, 215]];
  for (const [x, y, bx, by] of tops) post(c, x, y, bx, by);
  for (const k of [0, 112]) {
    const pts = tops.map(([x, y, bx, by]) => [x + bx * (k ? .45 : 1), y - 245 + by * (k ? .6 : 1) + k]);
    line(c, pts, '#0b0d10', 30); line(c, pts, '#77624f', 17); line(c, pts.map(p => [p[0], p[1] - 5]), '#c0a386', 4, .75);
  }
}
function spray(c, t, x, y, t0, scale = 1) {
  const u = t - t0; if (u < 0 || u > 1.5) return;
  for (let i = 0; i < 120; i++) {
    const a = -Math.PI / 2 + (hash(i) - .5) * 1.7, v = (500 + hash(i + 1) * 1000) * scale;
    const px = x + Math.cos(a) * v * u + (hash(i + 5) - .5) * 460 * scale, py = y + Math.sin(a) * v * u + 760 * u * u - hash(i + 9) * 150;
    // droplets stretched along their flight path
    const vx = Math.cos(a) * v, vy = Math.sin(a) * v + 1520 * u, k = .016 + hash(i + 3) * .022;
    line(c, [[px, py], [px - vx * k, py - vy * k]], '#dcf0f2', (2 + hash(i + 2) ** 2 * 13) * scale * (1 - u / 1.7), (1 - u / 1.5) * clamp(u * 5) * .7);
  }
  glow(c, x, y - 200 * u, 360 * scale, '210,240,245', .35 * (1 - u / 1.5));
}
function shotRailings(c, t, d, T) {
  const cam = camKeys(t, [[0, 330, 1150, 1.4], [d * .8, 720, 1170, 1.36], [d, 730, 1170, 1.4]]);
  landingBase(c, cam, t, false);
  layer(c, cam, .9, () => spray(c, t, 1040, 1500, .9));
  layer(c, cam, 1, () => { slab(c, false); railings(c); });
  layer(c, cam, 1.25, () => waveBand(c, t, { y: 1880, amp: 90, len: 700, speed: 2, color: '#1d3f50', deep: '#06121c', foam: .9, seed: 47 }));
  rain(c, t, { n: 120, alpha: .2, wind: -.5 });
  nameTag(c, t - .15, T.p.name, T.p.role, 330);
}
function shotRock(c, t, d, T) {
  const cam = camKeys(t, [[0, 500, 1210, 1.28], [d, 650, 1220, 1.06]]);
  const move = ease2(seg(t, .1, 1.5));
  landingBase(c, cam, t + 3, false);
  layer(c, cam, 1, () => {
    slab(c, false);
    for (let i = 0; i < 7; i++) line(c, [[300 + hash(i) * 90, 1420 + i * 8], [330 + move * 210, 1424 + i * 8 + hash(i + 2) * 8], [330 + move * 420 + hash(i + 3) * 50, 1421 + i * 8]], '#0e1a22', 3 + hash(i) * 6, .7, false);
    for (let i = 0; i < 24; i++) fill(c, poly([[300 + hash(i + 8) * (60 + move * 420), 1430 + hash(i) * 55], [318 + hash(i + 8) * (60 + move * 420), 1424 + hash(i) * 55], [312 + hash(i + 8) * (60 + move * 420), 1444 + hash(i) * 55]]), '#1b2b34', .85);
    const bx = lerp(430, 760, move), tumble = Math.sin(move * Math.PI) * .16;
    c.save(); c.translate(bx, 1310); c.rotate(tumble);
    rock(c, [[-205, 125], [-235, -20], [-140, -165], [20, -210], [165, -130], [230, 10], [180, 120], [20, 145]], '#586a70', '#263840', '#b7ced2', 97);
    c.restore();
    puppet(c, 170, 1500, .8, { lean: .22, handF: [150, -400], handKindF: 'open', head: { worry: .7, brow: .4, lx: .9, ly: .3, open: blink(t) }, flap: .6 + noise(t * 6) * .4 }, 'moore', COLD);
  });
  const a = easeOut(seg(t, .55, .95));
  c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 24 * SCALE;
  c.translate(540, 330); c.scale(lerp(1.3, 1, a), lerp(1.3, 1, a)); c.fillStyle = '#ffc04d'; c.font = '176px Anton'; c.fillText(T.p.big, 0, 0); c.fillStyle = '#f3ede0'; c.font = '700 54px Crimson'; c.fillText(T.p.small, 0, 80); c.restore();
  rain(c, t, { n: 110, alpha: .2, wind: -.5 });
}
// ---- the reconstruction ----------------------------------------------------
function greatWave(c, t, rise) {
  const y = lerp(760, 0, rise), curl = ease(rise);
  c.save(); c.translate(1250 - curl * 200, 1500 + y); c.scale(1 + curl * .12, lerp(.55, 1.06, curl));
  const body = smooth([[520, 300, 1], [430, -420], [150, -880], [-250, -1070], [-640, -1000], [-870, -790], [-905, -610, 1], [-740, -745], [-570, -740], [-455, -640], [-430, -500], [-520, -300], [-760, -80], [-1150, 90], [-1450, 300, 1]]);
  const barrel = smooth([[-880, -690], [-640, -860], [-360, -760], [-270, -520], [-380, -250], [-720, 0], [-1150, 130], [-900, -130], [-640, -330], [-600, -520], [-700, -680]]);
  c.fillStyle = vgrad(c, -860, 130, [[0, '#2f6a7c'], [.45, '#0c2c40'], [1, '#08202f']]); c.fill(barrel);
  c.save(); c.clip(barrel);
  for (let i = 0; i < 11; i++) { const k = i / 11, f = Math.sin(t * 4 + i * 2) * 16; line(c, [[-280 - k * 90, -300 + f], [-380 - k * 190, -700 + k * 80], [-640 - k * 120, -770 + k * 190 + f], [-780 - k * 60, -650 + k * 260]], '#6aa6b2', 4 + (i % 3) * 3, .32); }
  c.restore();
  c.fillStyle = vgrad(c, -1080, 300, [[0, '#6fa6ae'], [.35, '#245064'], [1, '#061723']]);
  c.fill(body);
  c.save(); c.clip(body);
  for (let i = 0; i < 22; i++) {
    const k = i / 22, flow = Math.sin(t * 3 + i) * 18;
    line(c, [[450 - k * 1500, 320], [330 - k * 900 + flow, -300 - (1 - k) * 330], [-60 - k * 640, -900 + k * 330 + flow], [-560 - k * 260, -910 + k * 180]], i % 3 ? '#8ec3c8' : '#06202e', 5 + (i % 4) * 4, i % 3 ? .3 : .5);
  }
  c.restore();
  const crest = [[250, -840], [120, -915], [-60, -1000], [-250, -1068], [-450, -1056], [-640, -1000], [-775, -905], [-868, -790], [-903, -680], [-905, -605]];
  // walk the crest finely, pushing the edge out in rounded lumps of two sizes
  const path = [];
  let travelled = 0;
  for (let i = 0; i < crest.length - 1; i++) {
    const [ax, ay] = crest[i], [bx, by] = crest[i + 1], len = Math.hypot(bx - ax, by - ay), n = Math.ceil(len / 9);
    const dx = (bx - ax) / len, dy = (by - ay) / len;
    for (let j = 0; j < n; j++) { const u = j / n; path.push({ x: lerp(ax, bx, u), y: lerp(ay, by, u), nx: dy, ny: -dx, s: travelled + u * len }); }
    travelled += len;
  }
  const lump = (s, f, ph) => Math.sqrt(Math.abs(Math.sin(s / f + ph)));
  const layerFoam = (outer, inner, color, shift, phase, line_) => {
    const top = [], low = [];
    for (const q of path) {
      const grow = clamp(q.s / 240) * (.75 + noise(q.s * .012 + phase) * .6), roll = t * 2.4;
      const o = (lump(q.s + noise(q.s * .02) * 60, 34, phase - roll * .4) * 30 + lump(q.s, 13, phase * 2 + roll) * 13 + 8) * outer * grow;
      const tongue = Math.pow(Math.max(0, Math.sin(q.s / 41 + phase * 3 - roll * .3)), 6) * (50 + noise(q.s * .05) * 110);
      const k = (22 + lump(q.s, 27, phase + 1) * 22 + tongue) * inner * grow;
      top.push([q.x + q.nx * (o + shift), q.y + q.ny * (o + shift)]);
      low.push([q.x - q.nx * (k - shift) - tongue * .22 * inner, q.y - q.ny * (k - shift) + tongue * .45 * inner]);
    }
    const shape = poly(top.concat(low.reverse()));
    if (line_) { c.lineJoin = 'round'; c.strokeStyle = line_; c.lineWidth = 6; c.stroke(shape); }
    fill(c, shape, color);
    return shape;
  };
  for (const q of path.filter((_, i) => i % 7 === 0)) glow(c, q.x + q.nx * 60, q.y + q.ny * 60, 120, '200,232,240', .09, 'source-over');
  layerFoam(1.55, .7, '#6fa9b6', 10, 2.1, 'rgba(8,36,52,.6)');
  const main = layerFoam(1.1, 1.0, '#c4e3e5', 0, .4);
  c.save(); c.clip(main); layerFoam(.85, .42, '#f6fdfc', -6, 4.2);
  for (let i = 0; i < 150; i++) { const q = path[Math.floor(hash(i) * path.length)]; fill(c, circle(q.x + (hash(i + 1) - .5) * 100, q.y + (hash(i + 2) - .5) * 100, 1.5 + hash(i + 3) * 6), i % 2 ? '#ffffff' : '#8fc2cc', .8); }
  c.restore();
  for (let i = 0; i < 260; i++) {
    const q = path[Math.floor(hash(i + 11) * path.length)], fly = (hash(i + 12) + t * (.6 + hash(i + 13))) % 1, grow = clamp(q.s / 240);
    const out = (30 + fly * 150) * grow;
    fill(c, circle(q.x + q.nx * out - fly * 70, q.y + q.ny * out + fly * fly * 110, (1 + Math.pow(hash(i + 14), 3) * 9) * (1 - fly * .7)), '#e9f8f8', (1 - fly) * .85 * grow);
  }
  // the falling lip breaks into ropes of water
  for (let i = 0; i < 11; i++) {
    const [x, y] = crest[crest.length - 1 - (i % 4)], sx = x + (hash(i + 40) - .5) * 70, drop = 90 + hash(i + 41) * 190 + noise(t * 5 + i) * 40;
    line(c, [[sx, y + 20], [sx - 34 - hash(i) * 40, y + drop * .55], [sx - 44 - hash(i) * 50, y + drop]], '#cfe8e9', 3 + hash(i + 2) * 11, .75);
    for (let j = 0; j < 4; j++) fill(c, circle(sx - 46 - hash(i * j + 2) * 70, y + drop + 14 + j * 24 + noise(t * 8 + i + j) * 26, 3 + hash(i + 8 + j) * 7), '#e8f7f6', .85 - j * .15);
  }
  for (let i = 0; i < 80; i++) { const u = (t * (.5 + hash(i)) + hash(i + 2)) % 1; fill(c, circle(-150 - hash(i + 4) * 800 - u * 220, -1150 + hash(i + 6) * 520 + u * u * 380, 2 + hash(i + 8) * 7), '#e8f7f6', (1 - u) * .8); }
  c.restore();
}
function shotWave(c, t, d, T) {
  const hit = d - .55, rise = clamp(.12 + .88 * easeIn(seg(t, 0, hit)) * .55 + .88 * .45 * seg(t, 0, hit));
  const cam = camKeys(t, [[0, 480, 1120, 1.18], [hit, 560, 980, 1.0], [d, 540, 980, 1.05]]);
  const sh = ease(seg(t, hit - 1, hit)) * 9; cam.x += (noise(t * 31) - .5) * sh; cam.y += (noise(t * 37 + 9) - .5) * sh;
  const fl = flashAt(t, .45);
  landingBase(c, cam, t, true);
  layer(c, cam, .25, () => bolt(c, 190, -100, 1000, 33, fl));
  layer(c, cam, .92, () => { c.save(); c.translate(540, 1500); c.scale(1.1, 1.18); c.translate(-540, -1500); greatWave(c, t, rise); c.restore(); });
  layer(c, cam, 1, () => {
    slab(c, true); railings(c);
    const look = ease(seg(t, .5, 1)), flee = ease(seg(t, 1.5, 1.9)), lk = { light: [.7, -.6], rim: '#a8e0ee', rimW: 6, drop: 8 };
    // Ducat sees it first and throws an arm up; Marshall turns to run.
    puppet(c, 225, 1470, .68, { lean: lerp(.34, -.16, look), footF: [80, -36, 0], footB: [-90, -36, 0], handF: [lerp(170, 165, look), lerp(-300, -735, look)], handB: [lerp(60, -215, look), lerp(-330, -520, look)], handKindF: 'open', handKindB: 'open', head: { brow: look, open: 1 + look * .4, mouth: look * .8, pupil: 1 - look * .45, ly: -look, rot: -.12 * look } }, 'oilskin', lk);
    if (flee < .5) puppet(c, 560, 1480, .66, { hip: [0, -330], lean: .5 - look * .35, footF: [100, -36, 0], footB: [-70, -36, 0], handF: [170, lerp(-230, -600, look)], handB: [130, -250], head: { brow: look, mouth: look * .55, ly: -look } }, 'oilskin', lk);
    else { const p = runPose(t * 1.7 + .2); p.head = { worry: 1, brow: .8, open: 1.3, pupil: .6, mouth: .7 }; puppet(c, 560 - (t - 1.7) * 40, 1482, .66, p, 'oilskin', { ...lk, light: [-.7, -.6] }, -1); }
    cel(c, box(560, 1400, 150, 90, 8), { base: '#5d442f', shade: '#2a1d12', ...lk, depth: 14 });
    c.strokeStyle = '#a58f66'; c.lineWidth = 12; for (let i = 0; i < 3; i++) c.stroke(oval(640 + i * 6, 1396 - i * 13, 66 - i * 6, 20));
    spray(c, t, 800, 1450, hit - .2, 1.5);
  });
  layer(c, cam, 1.2, () => waveBand(c, t, { y: 1900, amp: 110, len: 760, speed: 2.6, color: '#143648', deep: '#030c14', foam: 1, seed: 49 }));
  rain(c, t, { n: 360, alpha: .4, wind: -.65, len: 1.2 });
  fill(c, box(0, 0, W, H), '#cfe4ff', fl * .25);
  fill(c, box(0, 0, W, H), '#e8f7f6', easeIn(seg(t, hit + .08, d)));
  theoryTag(c, 1 - seg(t, hit, d));
}
function runPose(ph) {
  const foot = q => {
    q = ((q % 1) + 1) % 1;
    if (q < .38) { const u = q / .38; return [lerp(120, -110, u), -36, lerp(-.15, .45, u)]; }
    const u = (q - .38) / .62;
    return [lerp(-110, 120, ease(u)), -36 - Math.sin(Math.PI * u) * 130, lerp(.9, -.15, u)];
  };
  const sw = Math.cos(ph * TAU);
  return { footF: foot(ph), footB: foot(ph + .5), hip: [0, -352 + Math.sin(ph * TAU * 2) * 18], lean: .34, handF: [88 - sw * 168, -382 - Math.max(0, -sw) * 128], handB: [52 + sw * 168, -392 - Math.max(0, sw) * 128] };
}
function shotRun(c, t, d, T) {
  const x = 140 + t * 190;
  const cam = camKeys(t, [[0, 420, 1130, 1.28], [d * .65, 640, 1100, 1.4], [d, 780, 1040, 1.75]]);
  const fl = Math.max(flashAt(t, .35), flashAt(t, d - 1.15));
  layer(c, cam, .08, () => sky(c, t, { top: '#02060e', mid: '#0e2034', low: '#30505f', horizon: 1300 }));
  layer(c, cam, .2, () => { clouds(c, t, { y: 0, h: 900, n: 18, color: '5,10,20', key: 'r', speed: 70 }); bolt(c, 760, -100, 1150, 57, fl); });
  layer(c, cam, .5, () => { waveBand(c, t, { y: 1250, amp: 55, len: 420, speed: 1.9, color: '#22475b', deep: '#0a1a28', foam: .7, seed: 61 }); });
  layer(c, cam, .72, () => { lighthouse(c, -20, 1240, .85, 0, t); rock(c, [[-600, 1700], [-460, 1240], [260, 1228], [420, 1400], [600, 1700]], '#142634', '#07111b', '#3d6375', 111); });
  layer(c, cam, 1, () => {
    rock(c, [[-520, 1500], [300, 1474], [800, 1490], [1600, 1465], [1700, 2500], [-520, 2500]], '#1c3140', '#091520', '#4e7488', 123, [-.3, -1]);
    const p = runPose(t * 1.85);
    p.head = { worry: .9, brow: .55, open: 1.2, pupil: .75, mouth: .35 + Math.abs(Math.sin(t * 6)) * .2, lx: .8 };
    p.handKindF = 'fist';
    fill(c, oval(x, 1496, 150, 20), '#02060b', .6);
    puppet(c, x, 1488, .94, p, 'shirt', { light: [.8, -.5], rim: fl > .2 ? '#ffffff' : '#a8e0ee', rimW: 7, drop: 9 });
    for (let i = 0; i < 20; i++) { const u = (t * 3.7 + hash(i)) % 1; fill(c, circle(x - 60 - u * 190 + hash(i + 2) * 60, 1485 - Math.sin(u * Math.PI) * 70 * hash(i + 3), 4 + hash(i + 5) * 7), '#a9d4de', (1 - u) * .7); }
  });
  layer(c, cam, 1.3, () => rock(c, [[900, 2300], [1020, 1700], [1180, 1580], [1330, 1760], [1420, 2300]], '#0a1620', '#03080e', '#28475a', 131));
  rain(c, t, { n: 430, alpha: .44, wind: -.6, len: 1.25 });
  fill(c, box(0, 0, W, H), '#cfe4ff', fl * .22);
  dim(c, 540, 1050, 520, 1350, .6);
  nameTag(c, t - .5, T.p.name, T.p.role, 330);
}
function endCard(c, t, d, T) {
  const q = T.at(T.p.after), a = easeOut(seg(t, q, q + .5));
  if (a > 0) {
    c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = 28 * SCALE;
    c.translate(540, 1500); c.scale(lerp(1.15, 1, a), lerp(1.15, 1, a));
    c.fillStyle = '#f3ede0'; c.font = '104px Anton'; c.fillText(T.p.line1, 0, 0);
    c.fillStyle = '#ffc04d'; c.font = '150px Anton'; c.fillText(T.p.line2, 0, 160);
    c.restore();
  }
  fill(c, box(0, 0, W, H), '#000000', ease(seg(t, d - .6, d)));
}
function shotEnd(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 760, 1.5], [d, 540, 930, 1.0]], easeOut);
  seascape(c, cam, t + 12, { stars: .55, moon: [860, 590, 46], sky: { top: '#030813', mid: '#132a40', low: '#486270' }, clouds: { y: 100, h: 640, n: 11, color: '8,16,30' } });
  rain(c, t, { n: 90, alpha: .15 });
  fill(c, box(0, 0, W, H), '#01040a', .22);
  endCard(c, t, d, T);
}

// ---- library: what a story file may ask for, with each shot's sound --------
// sea / rain: ambience level. cues(T, d): effects as [name, seconds into shot, gain, pan, length].
Object.assign(SHOT_LIBRARY, {
  establish: { draw: shotEstablish, sea: .55 },
  goesDark: { draw: shotGoesDark, sea: .55, rain: .5, cues: T => [['clunk', T.at(T.p.off), .34], ['thunder', T.at(T.p.off) + .55, .3, .35]] },
  spyglass: { draw: shotSpyglass, sea: .75, rain: .6 },
  storm: { draw: shotStorm, sea: 1.15, rain: .85, cues: () => [['thunder', .55, .26, -.3]] },
  arrival: { draw: shotArrival, sea: .6, noCaptions: true, cues: () => [['whoosh', -.2, .16], ['hit', .12, .24]] },
  climb: { draw: shotClimb, sea: .5, rain: .4, cues: (T, d) => Array.from({ length: 24 }, (_, k) => ['step', (k + 3.5 - 4.2) / CLIMB_RATE, .15, -.1]).filter(q => q[1] > 0 && q[1] < d) },
  alone: { draw: shotAlone, sea: .45, rain: .45 },
  door: { draw: shotDoor, sea: .4, rain: .5, cues: () => [['creak', .35, .11]] },
  beds: { draw: shotBeds, sea: .14, rain: .08 },
  gone: { draw: shotGone, sea: .14, rain: .08, cues: T => [['hit', T.at(T.p.word), .3], ['shimmer', T.at(T.p.word), .2]] },
  shock: { draw: shotShock, sea: .14, rain: .08 },
  hooks: { draw: shotHooks, sea: .14, rain: .08, cues: () => [['thud', .35, .15, -.4], ['thud', .55, .15]] },
  thirdCoat: { draw: shotThirdCoat, sea: .14, rain: .08 },
  railings: { draw: shotRailings, sea: .7, cues: () => [['crash', .9, .14, .4]] },
  rock: { draw: shotRock, sea: .65, cues: () => [['hit', .6, .26]] },
  wave: { draw: shotWave, sea: 1.1, rain: .85, cues: (T, d) => [['thunder', .45, .27, -.4], ['rise', 0, .24, 0, d - .55], ['crash', d - .6, .42], ['heart', .2, .2, 0, d - .7]] },
  run: { draw: shotRun, sea: .9, rain: .9, cues: (T, d) => [['thunder', .35, .28, .3], ['thunder', d - 1.15, .2, -.3], ['heart', .1, .18, 0, d - .5]].concat(Array.from({ length: 18 }, (_, k) => ['splash', (k + 1) / 3.7 - .02, .12]).filter(q => q[1] < d - .1)) },
  endLighthouse: { draw: shotEnd, sea: .55, rain: .15, endCard: true, cues: T => [['hit', T.at(T.p.after), .3]] }
});
