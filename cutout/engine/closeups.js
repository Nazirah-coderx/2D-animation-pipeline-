// Close-up kit: large faces that act, and large hands that handle things.
// Reusable in any film. Original character art, never a likeness.
'use strict';

// ---- faces ------------------------------------------------------------------
// A cast entry: { skin:[base,shade,deep], hair:[base,shade], style:'slick'|'curly'|'crop'|'bald',
//   hat:[base,shade,band]|null, cap:[base,shade]|null, brow, iris, jaw (-1 narrow .. 1 broad),
//   moustache:'pencil'|'trim'|'walrus'|null, glasses, coat:[base,shade], tie:[base,shade]|null, bow }
const CAST = {};
const CU_LOOK = { key: '255,214,160', rim: '150,190,255', side: -1 };

// Pose: open 0..1, lx/ly gaze -1..1, brow (raise both), arch (raise one: the sly brow),
// worry (inner ends up), frown, smile, smirk (one corner), mouth (open 0..1), purse,
// sweat 0..1, blush 0..1, pupil, squint, reflect(c, x, y, r) drawn inside each iris.
function faceCU(c, t, x, y, s, who, p = {}, look = CU_LOOK) {
  const o = CAST[who], side = look.side || -1, jaw = o.jaw || 0;
  const open = p.open === undefined ? blink(t + (o.phase || 0)) : p.open;
  const breath = Math.sin(t * 1.9 + (o.phase || 0));
  c.save(); c.translate(x, y + breath * 3 * s); c.rotate((p.tilt || 0) + (noise(t * .6 + 11) - .5) * .018); c.scale(s, s);
  const turn = p.turn === undefined ? 0 : p.turn; // -1..1, slides the features for a three-quarter look
  const tx = turn * 34;
  const L = { light: [side * .9, -.45] };
  const skin = o.skin;

  // shoulders, collar and tie
  if (!p.noBody && o.kimono) {
    const body = smooth([[-172, 330], [-330, 392], [-486, 500], [-560, 900, 1], [560, 900, 1], [486, 500], [330, 392], [172, 330]]);
    cel(c, body, { base: o.kimono[0], shade: o.kimono[1], ...L, depth: 90, lw: 7 });
    c.save(); c.clip(body); for (let i = -9; i <= 9; i++) line(c, [[i * 70, 360], [i * 78, 900]], o.kimono[1], 3, .35, false); c.restore();
  }
  if (!p.noBody && !o.kimono) {
    cel(c, smooth([[-172, 330], [-330, 392], [-486, 500], [-560, 900, 1], [560, 900, 1], [486, 500], [330, 392], [172, 330]]), { base: o.coat[0], shade: o.coat[1], ...L, depth: 90, lw: 7 });
    if (o.stripe) { c.save(); c.clip(smooth([[-172, 330], [-330, 392], [-486, 500], [-560, 900, 1], [560, 900, 1], [486, 500], [330, 392], [172, 330]])); for (let i = -12; i <= 12; i++) line(c, [[i * 52, 320], [i * 60, 900]], o.stripe, 3, .45, false); c.restore(); }
  }
  // neck
  const neck = smooth([[-104, 150, 1], [-112, 330], [-40, 392], [40, 392], [112, 330], [104, 150, 1]]);
  cel(c, neck, { base: skin[1], shade: skin[2], ...L, depth: 46, lw: 6 });
  if (!p.noBody && o.kimono) {
    cel(c, poly([[-120, 330], [0, 520], [-40, 560], [-170, 372]]), { base: '#f1ece0', shade: '#b8b2a2', ...L, depth: 14, lw: 5 });
    cel(c, poly([[120, 330], [0, 520], [40, 560], [170, 372]]), { base: '#f1ece0', shade: '#b8b2a2', ...L, depth: 14, lw: 5 });
    cel(c, poly([[-190, 340], [-20, 640], [-120, 900], [-330, 900], [-300, 520]]), { base: o.kimono[0], shade: o.kimono[1], ...L, depth: 36, lw: 6 });
    cel(c, poly([[190, 340], [30, 640], [140, 900], [330, 900], [300, 520]]), { base: o.kimono[0], shade: o.kimono[1], ...L, depth: 36, lw: 6 });
    line(c, [[-190, 346], [-24, 640]], o.trim || '#e8d8b0', 11, .9, false);
    if (o.crest) { c.save(); c.translate(-330, 700); cel(c, circle(0, 0, 54), { base: '#f1ece0', shade: '#b8b2a2', ...L, depth: 8, lw: 4 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU - Math.PI / 2; fill(c, circle(Math.cos(a) * 20, Math.sin(a) * 20, 15), o.kimono[1]); } c.restore(); }
  }
  if (!p.noBody && !o.kimono) {
    cel(c, poly([[-142, 318], [-6, 440], [-76, 486], [-186, 358]]), { base: '#f2ede2', shade: '#b9b2a4', ...L, depth: 20, lw: 5 });
    cel(c, poly([[142, 318], [6, 440], [76, 486], [186, 358]]), { base: '#f2ede2', shade: '#b9b2a4', ...L, depth: 20, lw: 5 });
    if (o.bow) {
      cel(c, smooth([[-6, 440], [-110, 402, 1], [-104, 500, 1], [-6, 462]]), { base: o.tie[0], shade: o.tie[1], ...L, depth: 24, lw: 5 });
      cel(c, smooth([[6, 440], [110, 402, 1], [104, 500, 1], [6, 462]]), { base: o.tie[0], shade: o.tie[1], ...L, depth: 24, lw: 5 });
      cel(c, box(-26, 428, 52, 48, 14), { base: o.tie[0], shade: o.tie[1], ...L, depth: 14, lw: 5 });
    } else if (o.tie) {
      cel(c, poly([[-34, 436], [34, 436], [22, 492], [-22, 492]]), { base: o.tie[0], shade: o.tie[1], ...L, depth: 14, lw: 5 });
      cel(c, poly([[-22, 492], [22, 492], [66, 900], [-66, 900]]), { base: o.tie[0], shade: o.tie[1], ...L, depth: 22, lw: 5 });
      for (let i = 0; i < 6; i++) line(c, [[-40 + i * 3, 540 + i * 70], [40 + i * 3, 508 + i * 70]], o.tie[1], 8, .8, false);
    }
    // lapels
    for (const k of [-1, 1]) cel(c, poly([[k * 178, 330], [k * 80, 482], [k * 20, 760], [k * 14, 900], [k * 170, 900], [k * 300, 520], [k * 224, 490], [k * 268, 420]]), { base: o.coat[0], shade: o.coat[1], ...L, depth: 36, lw: 6 });
    if (o.square) cel(c, poly([[262, 636], [292, 586], [318, 628], [346, 592], [366, 650], [270, 664]]), { base: o.square, shade: '#6a160f', ...L, depth: 14, lw: 4 });
  }

  // ears
  for (const k of [-1, 1]) {
    const ex = k * (212 + jaw * 8) - tx * .35;
    cel(c, oval(ex, 8, 46, 70, k * .12), { base: skin[0], shade: skin[1], ...L, depth: 22, lw: 7 });
    line(c, [[ex + k * 6, -30], [ex + k * 22, 0], [ex - k * 2, 26], [ex + k * 8, 46]], skin[2], 8, .9);
  }
  // head
  const face = smooth([[-214, -96], [-188, -204], [-100, -262], [0, -274], [100, -262], [188, -204], [214, -96], [210, 24], [190 + jaw * 20, 122], [128 + jaw * 34 + tx * .3, 204], [52 + jaw * 20 + tx * .5, 250 - jaw * 6], [tx * .5, 260 - jaw * 6], [-52 - jaw * 20 + tx * .5, 250 - jaw * 6], [-128 - jaw * 34 + tx * .3, 204], [-190 - jaw * 20, 122], [-210, 24]]);
  cel(c, face, { base: skin[0], shade: skin[1], ...L, depth: 74, lw: 8 });
  c.save(); c.clip(face);
  glow(c, side * 140, -120, 330, look.key, .28, 'source-over');
  glow(c, -side * 230, 60, 190, look.rim, .5, 'source-over');
  for (const k of [-1, 1]) glow(c, k * 128 + tx, 66, 82, '200,70,50', .2 + (p.blush || 0) * .4, 'source-over');
  // soft sockets under the brows
  for (const k of [-1, 1]) fill(c, oval(k * 94 + tx, -38, 74, 44), skin[2], .16);
  // shadow cast by hat or hair
  if (o.hat || o.cap) fill(c, smooth([[-260, -330, 1], [260, -330, 1], [260, -126], [120, -104], [0, -112], [-120, -104], [-260, -126]]), '#2a100c', .34);
  if (o.stubble) for (let i = 0; i < 260; i++) { const u = hash(i) * 2 - 1, v = hash(i + 400); const sx = u * (170 - v * 90) + tx * .4, sy = 96 + v * 156; if (Math.abs(sx - tx) > 70 || sy > 190) fill(c, circle(sx, sy, 2.2), o.hair[1], .35); }
  c.restore();

  // eyes
  const squint = p.squint || 0;
  const eye = k => {
    const ex = k * 94 + tx, ey = -30, w = 56 - (turn * k < 0 ? 0 : Math.abs(turn) * 8);
    const hh = Math.max(1, 33 * open * (1 - squint * .5));
    const shape = new Path2D();
    shape.moveTo(ex - w, ey + 4); shape.bezierCurveTo(ex - w * .5, ey - hh * 1.35, ex + w * .5, ey - hh * 1.4, ex + w, ey - 4);
    shape.bezierCurveTo(ex + w * .5, ey + hh * (1 - squint * .5), ex - w * .5, ey + hh * (1.05 - squint * .5), ex - w, ey + 4); shape.closePath();
    if (open > .08) {
      fill(c, shape, '#f3ece0');
      c.save(); c.clip(shape);
      const ix = ex + (p.lx || 0) * 24, iy = ey + (p.ly || 0) * 14 + 1, r = 29;
      const ig = c.createRadialGradient(ix, iy + 8, 3, ix, iy, r); ig.addColorStop(0, o.iris[0]); ig.addColorStop(1, o.iris[1]);
      c.fillStyle = ig; c.fill(circle(ix, iy, r));
      c.strokeStyle = '#120c0c'; c.lineWidth = 3.5; c.stroke(circle(ix, iy, r));
      for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; line(c, [[ix + Math.cos(a) * 14, iy + Math.sin(a) * 14], [ix + Math.cos(a + .08) * 25, iy + Math.sin(a + .08) * 25]], '#ffffff', 1.4, .16, false); }
      fill(c, circle(ix, iy, 13.5 * (p.pupil || 1)), '#08080b');
      if (p.reflect) { c.save(); c.clip(circle(ix, iy, r - 2)); p.reflect(c, ix, iy, r); c.restore(); }
      fill(c, circle(ix - 10, iy - 11, 7.5), '#ffffff', .96); fill(c, circle(ix + 11, iy + 9, 3.2), '#ffffff', .7);
      const lid = c.createLinearGradient(0, ey - hh, 0, ey + 6); lid.addColorStop(0, 'rgba(70,24,16,.5)'); lid.addColorStop(1, 'rgba(70,24,16,0)');
      c.fillStyle = lid; c.fillRect(ex - w, ey - hh * 1.5, w * 2, hh * 1.7);
      c.restore();
    }
    // lids
    c.save(); c.strokeStyle = '#1b0d0b'; c.lineCap = 'round'; c.lineWidth = o.lash ? 15 : 12;
    c.beginPath(); c.moveTo(ex - w - 3, ey + 5); c.bezierCurveTo(ex - w * .5, ey - hh * 1.35, ex + w * .5, ey - hh * 1.4, ex + w + 3, ey - 5); c.stroke();
    c.lineWidth = 4.5; c.globalAlpha = .7;
    c.beginPath(); c.moveTo(ex + w * .85, ey + hh * .25); c.bezierCurveTo(ex + w * .5, ey + hh * (1 - squint * .5), ex - w * .4, ey + hh * (1.05 - squint * .5), ex - w * .8, ey + hh * .35); c.stroke();
    c.restore();
    line(c, [[ex - w * .86, ey - hh * .95 - 12], [ex, ey - hh * 1.3 - 15], [ex + w * .86, ey - hh * .95 - 14]], skin[2], 5, .75);
    line(c, [[ex - w * .7, ey + 44 - squint * 12], [ex, ey + 52 - squint * 14], [ex + w * .7, ey + 42 - squint * 12]], skin[2], 5, .45 + squint * .4);
  };
  eye(-1); eye(1);

  // brows
  for (const k of [-1, 1]) {
    const up = (p.brow || 0) * 28 + (k > 0 ? (p.arch || 0) * 34 : 0), inner = (p.worry || 0) * 30 - (p.frown || 0) * 30;
    const bx = tx + k * 94, by = -98 - up;
    const path = smooth([[bx - k * 66, by + 6 - inner, 1], [bx - k * 14, by - 20 - inner * .35], [bx + k * 40, by - 16], [bx + k * 76, by + 8, 1], [bx + k * 36, by - 2], [bx - k * 16, by - 1 - inner * .35], [bx - k * 62, by + 28 - inner, 1]]);
    cel(c, path, { base: o.brow || o.hair[0], shade: o.hair[1], ...L, depth: 9, lw: 2.5 });
  }
  if ((p.worry || 0) > .35 || (p.frown || 0) > .35) { line(c, [[tx - 14, -128], [tx - 8, -92]], skin[2], 6, .8, false); line(c, [[tx + 12, -130], [tx + 8, -94]], skin[2], 6, .7, false); }
  if ((p.brow || 0) > .35) { line(c, [[tx - 108, -176], [tx - 20, -190], [tx + 96, -180]], skin[2], 5, .55); }

  // nose
  const nx = tx * 1.45;
  fill(c, smooth([[nx - 10, -52], [nx + 8, 20], [nx + 30, 62], [nx + 46, 82], [nx + 22, 98], [nx - side * 4, 84], [nx - 8, 20]]), skin[1], .75);
  line(c, [[nx - side * 18, -44], [nx - side * 24, 30], [nx - side * 40, 66]], skin[2], 7, .85);
  line(c, [[nx - 46, 80], [nx - 42, 98], [nx - 20, 100], [nx, 110], [nx + 20, 100], [nx + 42, 98], [nx + 46, 80]], skin[2], 8);
  for (const k of [-1, 1]) fill(c, oval(nx + k * 24, 98, 11, 5, k * .35), '#4a1c14', .8);
  line(c, [[nx + side * 8, -26], [nx + side * 12, 40]], '#ffe6cc', 9, .5, false);
  fill(c, circle(nx + side * 12, 70, 11), '#ffe6cc', .45);

  // mouth
  const mx = tx * 1.2, my = 160;
  const smile = p.smile || 0, smirk = p.smirk || 0, gape = p.mouth || 0, purse = p.purse || 0, worry = p.worry || 0;
  const half = 76 * (1 - purse * .42) + smile * 10;
  const lc = [mx - half, my - smile * 20 + worry * 8], rc = [mx + half, my - smile * 20 - smirk * 30 + worry * 10];
  if (gape > .07) {
    const m = smooth([[lc[0], lc[1], 1], [mx - half * .4, my - 13], [mx, my - 8], [mx + half * .4, my - 13], [rc[0], rc[1], 1], [mx + half * .55, my + 14 + gape * 50], [mx, my + 18 + gape * 62], [mx - half * .55, my + 14 + gape * 50]]);
    cel(c, m, { base: '#2e0b0a', lw: 6, ink: '#2a0d0a' });
    c.save(); c.clip(m); fill(c, box(mx - half, my - 26, half * 2, 30, 8), '#e9dfcc'); fill(c, oval(mx, my + 22 + gape * 62, half * .6, 26), '#98403a'); c.restore();
    line(c, [[mx - half * .55, my + 26 + gape * 54], [mx, my + 32 + gape * 64], [mx + half * .55, my + 26 + gape * 54]], skin[2], 7, .7);
  } else {
    fill(c, smooth([[lc[0], lc[1], 1], [mx - half * .35, my - 13 - purse * 8], [mx, my - 7], [mx + half * .35, my - 13 - purse * 8], [rc[0], rc[1], 1], [mx + half * .3, my + 3], [mx, my + 6], [mx - half * .3, my + 3]]), o.lip || '#9a4c40', .85);
    fill(c, smooth([[lc[0] + 14, lc[1] + 6, 1], [mx, my + 6], [rc[0] - 14, rc[1] + 6, 1], [mx + half * .45, my + 24 + purse * 12], [mx, my + 30 + purse * 14], [mx - half * .45, my + 24 + purse * 12]]), o.lip || '#b96a58', .7);
    line(c, [lc, [mx - half * .4, my + 2], [mx, my + 6 - worry * 8], [mx + half * .4, my + 2 - smirk * 8], rc], '#3a130e', 8);
    if (smirk > .2) line(c, [[rc[0] + 2, rc[1] - 14], [rc[0] + 14, rc[1] + 2], [rc[0] + 6, rc[1] + 18]], skin[2], 6, smirk);
    line(c, [[mx - 28, my + 50], [mx, my + 56], [mx + 28, my + 50]], skin[2], 6, .5);
  }
  line(c, [[mx - 8, 118], [mx - 12, 140]], skin[2], 4, .45, false); line(c, [[mx + 9, 118], [mx + 13, 140]], skin[2], 4, .45, false);
  if (smile > .4) for (const k of [-1, 1]) line(c, [[mx + k * 62, 96], [mx + k * (half + 22), my - 24], [mx + k * (half + 14), my + 16]], skin[2], 6, (smile - .4));

  const hairInk = { base: o.hair[0], shade: o.hair[1], ...L, lw: 5 };
  if (o.moustache === 'pencil') cel(c, smooth([[mx - 66, my - 20, 1], [mx - 34, my - 32], [mx - 6, my - 26], [mx, my - 22], [mx + 6, my - 26], [mx + 34, my - 32], [mx + 66, my - 20 - smirk * 14, 1], [mx + 32, my - 22], [mx, my - 15], [mx - 32, my - 22]]), { ...hairInk, depth: 6, lw: 2.5 });
  if (o.moustache === 'trim') cel(c, smooth([[mx - 70, my - 8, 1], [mx - 44, my - 40], [mx, my - 46], [mx + 44, my - 40], [mx + 70, my - 8, 1], [mx + 32, my - 18], [mx, my - 14], [mx - 32, my - 18]]), { ...hairInk, depth: 14 });
  if (o.moustache === 'walrus') cel(c, smooth([[mx - 120, my + 26, 1], [mx - 74, my - 36], [mx - 20, my - 52], [mx, my - 36], [mx + 20, my - 52], [mx + 74, my - 36], [mx + 120, my + 26, 1], [mx + 56, my - 2], [mx, my - 8], [mx - 56, my - 2]]), { ...hairInk, depth: 20 });

  if (o.scar) { c.save(); c.clip(face); line(c, [[90, -250], [140, -190], [120, -130], [172, -80]], '#7a2a2a', 9, .95, false); line(c, [[110, -222], [158, -216]], '#7a2a2a', 4, .8, false); line(c, [[132, -152], [92, -158]], '#7a2a2a', 4, .8, false); c.restore(); }
  if (o.wrinkles) for (const k of [-1, 1]) { line(c, [[k * 70, -168], [k * 130, -178]], skin[2], 5, .5); line(c, [[k * 150, 40], [k * 120, 110]], skin[2], 5, .55); }
  // glasses
  if (o.glasses) {
    c.save(); c.strokeStyle = '#2a1a10'; c.lineWidth = 11;
    for (const k of [-1, 1]) {
      const g = circle(k * 96 + tx, -24, 76);
      fill(c, g, '#cfe6f4', .1); c.stroke(g);
      c.save(); c.clip(g); const shift = Math.sin(t * .9) * 14;
      line(c, [[k * 96 + tx - 54 + shift, 24], [k * 96 + tx + 4 + shift, -92]], '#ffffff', 16, .22, false); line(c, [[k * 96 + tx - 22 + shift, 42], [k * 96 + tx + 30 + shift, -58]], '#ffffff', 6, .2, false); c.restore();
    }
    c.beginPath(); c.moveTo(tx - 20, -40); c.quadraticCurveTo(tx, -58, tx + 20, -40); c.stroke();
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 171 + tx, -30); c.lineTo(k * 222 - tx * .35, -14); c.stroke(); }
    c.restore();
  }

  // hair
  if (o.style === 'slick') {
    const h = smooth([[-222, -20, 1], [-238, -150], [-186, -262], [-64, -318], [74, -322], [182, -270], [236, -166], [222, -20, 1], [200, -108], [162, -188], [60, -214], [-70, -190, 1], [-96, -224, 1], [-168, -180], [-200, -106]]);
    cel(c, h, { ...hairInk, depth: 40, lw: 7 });
    c.save(); c.clip(h);
    for (let i = 0; i < 12; i++) line(c, [[-96 + i * 4, -222 + i * 2], [-30 + i * 22, -300 + i * 8], [90 + i * 16, -262 + i * 16]], i % 3 ? '#05060a' : look.hairShine || '#7c6a66', i % 3 ? 5 : 4, .55);
    for (let i = 0; i < 5; i++) line(c, [[-104 - i * 6, -226], [-168 - i * 8, -250 + i * 26], [-216, -160 + i * 30]], '#05060a', 5, .6);
    c.restore();
  } else if (o.style === 'curly') {
    const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16, a = Math.PI * (1.04 + u * .92); pts.push([Math.cos(a) * (236 + (i % 2) * 22), -96 + Math.sin(a) * (214 + (i % 2) * 20)]); }
    const h = smooth([...pts, [206, -60, 1], [176, -150], [100, -196], [40, -178], [-30, -206], [-110, -186], [-170, -140], [-206, -60, 1]]);
    cel(c, h, { ...hairInk, depth: 36, lw: 7 });
    c.save(); c.clip(h); for (let i = 0; i < 46; i++) { const a = Math.PI * (1.05 + hash(i) * .9), r = 120 + hash(i + 60) * 130, cx = Math.cos(a) * r, cy = -96 + Math.sin(a) * r * .94; c.strokeStyle = i % 3 ? o.hair[1] : '#a87a52'; c.lineWidth = 5; c.globalAlpha = .7; c.beginPath(); c.arc(cx, cy, 14 + hash(i + 9) * 12, a, a + 4); c.stroke(); } c.restore();
  } else if (o.style === 'crop') {
    cel(c, smooth([[-218, -70, 1], [-212, -176], [-134, -262], [0, -288], [134, -262], [212, -176], [218, -70, 1], [180, -162], [70, -204], [-70, -204], [-180, -162]]), { ...hairInk, depth: 30, lw: 7 });
  } else if (o.style === 'topknot') {
    const hair = smooth([[-220, -40, 1], [-232, -150], [-176, -240], [-70, -280], [70, -280], [176, -240], [232, -150], [220, -40, 1], [196, -150], [150, -214], [70, -232], [0, -230], [-70, -232], [-150, -214], [-196, -150]]);
    cel(c, hair, { ...hairInk, depth: 30, lw: 7 });
    fill(c, smooth([[-110, -236], [0, -262], [110, -236], [90, -206], [0, -216], [-90, -206]]), skin[1], .75);
    c.save(); c.translate(26, -296); c.rotate(.5); cel(c, smooth([[-40, 20], [-46, -16], [0, -52], [60, -34], [64, 6], [20, 30]]), { ...hairInk, depth: 12, lw: 6 }); line(c, [[-40, 6], [50, -6]], '#e8e0cc', 8, 1, false); c.restore();
    if (o.messy) for (let i = 0; i < 8; i++) { const side = i < 4 ? -1 : 1, k = i % 4, sx = side * (158 + k * 3), y0 = -200 + k * 36; line(c, [[sx, y0], [sx + side * (10 + hash(i + 5) * 14), y0 + 28 + hash(i) * 16], [sx + side * (2 + hash(i + 7) * 12), y0 + 64 + hash(i + 2) * 22]], o.hair[0], 7, .95); }
  } else if (o.style === 'bald') {
    for (const k of [-1, 1]) cel(c, smooth([[k * 218, 10, 1], [k * 226, -108], [k * 182, -178], [k * 190, -96], [k * 202, -30]]), { ...hairInk, depth: 14 });
    line(c, [[-96, -228], [-30, -250], [20, -246]], '#ffe6cc', 14, .4);
  }
  if (o.hat) {
    const [base, shade, band] = o.hat;
    c.save(); c.translate(0, -18);
    cel(c, smooth([[-200, -176], [-222, -300], [-186, -402], [-82, -440], [-4, -402], [78, -442], [188, -400], [222, -300], [202, -176, 1], [0, -214]]), { base, shade, ...L, depth: 66, lw: 8 });
    cel(c, smooth([[-212, -236, 1], [0, -266], [214, -236, 1], [205, -178, 1], [0, -212], [-204, -178, 1]]), { base: band, shade: '#0b0b10', ...L, depth: 22, lw: 5 });
    cel(c, smooth([[-356, -156], [-250, -214], [-100, -214], [0, -220], [100, -214], [250, -214], [362, -158], [300, -128], [120, -166], [0, -170], [-120, -166], [-296, -126]]), { base, shade, ...L, depth: 26, lw: 8 });
    line(c, [[-320, -158], [-130, -196], [0, -200], [140, -196], [320, -160]], '#ffe6cc', 5, .28);
    c.restore();
  }
  if (o.cap) { // flat-topped peaked cap
    const [base, shade] = o.cap;
    cel(c, smooth([[-214, -170, 1], [-232, -332], [-120, -370], [0, -380], [120, -370], [232, -332], [214, -170, 1], [0, -206]]), { base, shade, ...L, depth: 54, lw: 8 });
    cel(c, smooth([[-216, -214, 1], [0, -248], [216, -214, 1], [214, -164, 1], [0, -200], [-214, -164, 1]]), { base: '#10131c', shade: '#05060a', ...L, depth: 18, lw: 5 });
    cel(c, smooth([[-190, -168, 1], [0, -204], [190, -168, 1], [150, -112], [0, -134], [-150, -112]]), { base: '#14161f', shade: '#05060a', ...L, depth: 18, lw: 6 });
    cel(c, poly([[0, -318], [18, -282], [58, -280], [26, -256], [38, -218], [0, -242], [-38, -218], [-26, -256], [-58, -280], [-18, -282]]), { base: '#e8c25a', shade: '#8a6a18', ...L, depth: 8, lw: 4 });
  }
  if (o.pickel) { // German spiked helmet (Pickelhaube)
    cel(c, smooth([[-214, -170, 1], [-232, -300], [-150, -404], [0, -440], [150, -404], [232, -300], [214, -170, 1], [0, -204]]), { base: '#33343c', shade: '#121318', ...L, depth: 54, lw: 8 });
    cel(c, smooth([[-224, -186, 1], [0, -222], [224, -186, 1], [220, -160, 1], [0, -196], [-220, -160, 1]]), { base: '#e0b84a', shade: '#8a6a18', ...L, depth: 10, lw: 4 });
    cel(c, smooth([[-170, -168, 1], [0, -200], [170, -168, 1], [120, -120], [0, -138], [-120, -120]]), { base: '#1c1d24', shade: '#08090c', ...L, depth: 16, lw: 6 });
    cel(c, poly([[0, -360], [46, -300], [30, -236], [0, -214], [-30, -236], [-46, -300]]), { base: '#e0b84a', shade: '#8a6a18', ...L, depth: 8, lw: 4 });
    cel(c, poly([[-20, -436], [20, -436], [0, -540]]), { base: '#e0b84a', shade: '#8a6a18', ...L, depth: 6, lw: 4 });
    fill(c, circle(0, -440, 26), '#e0b84a');
  }
  // sweat beads rolling down the temple
  const sweat = p.sweat || 0;
  if (sweat > 0) for (const [sx, sy, ph] of [[-168, -120, 0], [162, -96, .45], [-142, -40, .8]]) {
    const u = (t * .34 + ph) % 1, yy = sy + u * u * 130, a = sweat * Math.sin(Math.PI * Math.min(1, u * 1.15));
    c.save(); c.globalAlpha = clamp(a);
    cel(c, smooth([[sx, yy - 26, 1], [sx + 13, yy], [sx, yy + 13], [sx - 13, yy]]), { base: '#cfeaf8', shade: '#7fb0cc', light: [-.7, -.6], depth: 7, lw: 2.5, ink: '#3a5a70' });
    fill(c, circle(sx - 4, yy - 2, 3.5), '#ffffff'); c.restore();
  }
  c.restore();
}

// ---- hands ------------------------------------------------------------------
// One finger as a jointed cutout. pts: knuckle, middle joint, tip. r: radius at each.
function finger(c, pts, r, skin, light, nail = true) {
  const p = limbPath(pts[0], pts[1], pts[2], r[0], r[1], r[2], r[1] * 1.7);
  cel(c, p, { base: skin[0], shade: skin[1], light, depth: r[1] * .75, lw: 6 });
  const [a, b, e] = pts, ang = Math.atan2(e[1] - b[1], e[0] - b[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
  for (const [q, k] of [[b, .8], [[lerp(a[0], b[0], .94), lerp(a[1], b[1], .94)], .55]]) line(c, [[q[0] + nx * r[1] * k * .6, q[1] + ny * r[1] * k * .6], [q[0] + Math.cos(ang) * 6, q[1] + Math.sin(ang) * 6], [q[0] - nx * r[1] * k * .6, q[1] - ny * r[1] * k * .6]], skin[2], 4.5, .7);
  if (nail) {
    c.save(); c.translate(e[0] - Math.cos(ang) * r[2] * .35, e[1] - Math.sin(ang) * r[2] * .35); c.rotate(ang);
    cel(c, box(-r[2] * .75, -r[2] * .58, r[2] * 1.45, r[2] * 1.16, r[2] * .55), { base: '#eec0a8', shade: '#c98a74', light: [0, -1], depth: 6, lw: 3, ink: skin[2] });
    c.restore();
  }
}
// sleeve running from the wrist off the edge of the frame; local space: wrist at 0, fingers toward -y
function cuffAndSleeve(c, sleeve, light, len = 1500) {
  cel(c, smooth([[-128, 46, 1], [128, 46, 1], [150, 150], [-150, 150]]), { base: '#f2ede2', shade: '#b4ad9e', light, depth: 30, lw: 6 });
  cel(c, smooth([[-158, 120, 1], [158, 120, 1], [250, 520], [330, len, 1], [-330, len, 1], [-250, 520]]), { base: sleeve[0], shade: sleeve[1], light, depth: 84, lw: 7 });
  line(c, [[-150, 150], [0, 166], [150, 150]], '#0a0a10', 6, .6);
  for (const x of [96, 116]) fill(c, circle(x, 210 + (x - 96) * 3.4, 15), '#0e0e14');
}
// A big hand seen from above. kind:
//   'flat'  palm down, fingers resting or pushing
//   'rub'   thumb rubbing the fingertips: the money gesture (phase drives it)
//   'grip'  fingers curled round something drawn first by o.held
//   'pen'   writing, pen held between thumb and two fingers
//   'shush' index finger raised
// Local space: wrist at (0, 0), fingers toward -y. mirror flips it into a left hand.
function handCU(c, x, y, ang, s, kind, o = {}) {
  const skin = o.skin || ['#dca27c', '#ab6c50', '#7d4636'], light = o.light || [-.7, -.6], t = o.t || 0;
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s * (o.mirror ? -1 : 1), s);
  const lt = o.mirror ? [-light[0], light[1]] : light;
  cuffAndSleeve(c, o.sleeve || ['#2c3344', '#151a26'], lt, o.len);
  const palm = smooth([[-104, 70], [-128, -30], [-132, -130], [-110, -196], [-40, -212], [50, -208], [116, -178], [132, -100], [124, -20], [102, 70]]);
  const drawPalm = () => { cel(c, palm, { base: skin[0], shade: skin[1], light: lt, depth: 52, lw: 7 }); };
  const knuckles = () => { for (const [kx, ky] of [[-80, -178], [-24, -192], [34, -188], [88, -164]]) line(c, [[kx - 20, ky + 14], [kx, ky + 2], [kx + 20, ky + 14]], skin[2], 5, .55); for (const [kx, ky] of [[-74, -160], [-20, -172], [30, -168], [78, -148]]) line(c, [[kx, ky + 30], [kx * .55, 20]], '#ffd8bc', 6, .28, false); };
  if (kind === 'flat') {
    finger(c, [[-70, 14], [-168, -64], [-188, -166]], [58, 38, 29], skin, lt);
    const f = [[[-84, -170], [-100, -282], [-108, -372], 40, 34, 28], [[-24, -188], [-26, -318], [-26, -420], 42, 36, 29], [[40, -182], [52, -304], [60, -398], 41, 34, 28], [[94, -154], [120, -244], [136, -318], 36, 30, 24]];
    f.forEach(([a, b, e, r0, r1, r2], i) => { const lift = o.tap ? Math.max(0, Math.sin(t * 9 - i * .9)) * 14 : 0; finger(c, [a, b, [e[0], e[1] + lift]], [r0, r1, r2], skin, lt); });
    drawPalm(); knuckles();
  } else if (kind === 'rub') {
    // two curled outer fingers sit back; index and middle reach out to meet the thumb
    finger(c, [[92, -140], [150, -190], [118, -120]], [36, 31, 25], skin, lt, false);
    finger(c, [[44, -170], [96, -266], [40, -214]], [40, 34, 27], skin, lt, false);
    drawPalm();
    const r = Math.sin((o.phase || 0) * TAU), q = Math.cos((o.phase || 0) * TAU);
    finger(c, [[-16, -178], [-30, -330], [-112 + r * 16, -378 + q * 10]], [43, 35, 27], skin, lt);
    finger(c, [[34, -176], [34, -318], [-48 + r * 12, -394 + q * 8]], [40, 33, 26], skin, lt);
    finger(c, [[-84, -20], [-206, -186], [-142 - r * 26, -336 - q * 18]], [64, 42, 31], skin, lt);
    knuckles();
  } else if (kind === 'grip') {
    const f = [[[-84, -160], [-140, -270], [-66, -300], 40, 34, 27], [[-24, -180], [-62, -314], [24, -336], 42, 35, 28], [[40, -176], [30, -300], [106, -300], 40, 33, 27], [[92, -150], [110, -240], [168, -226], 35, 29, 23]];
    for (const [a, b, e, r0, r1, r2] of f) finger(c, [a, b, e], [r0, r1, r2], skin, lt, false);
    if (o.held) o.held(c);
    drawPalm();
    finger(c, [[-76, -10], [-178, -134], [-96, -224]], [62, 42, 31], skin, lt);
    knuckles();
  } else if (kind === 'pen') {
    finger(c, [[92, -146], [148, -226], [110, -262]], [36, 30, 23], skin, lt, false);
    finger(c, [[44, -172], [74, -292], [8, -318]], [40, 33, 26], skin, lt, false);
    // the pen: nib at (-96, -470), barrel leaning back over the hand
    c.save(); c.translate(-96, -470); c.rotate(-.62);
    cel(c, smooth([[0, 0, 1], [16, 40], [22, 86], [-22, 86], [-16, 40]]), { base: '#e8c25a', shade: '#8a6a18', light: lt, depth: 12, lw: 4 });
    line(c, [[0, 8], [0, 62]], '#4a3408', 3, 1, false); fill(c, circle(0, 62, 5), '#4a3408');
    cel(c, box(-24, 82, 48, 120, 10), { base: '#2a1c18', shade: '#100806', light: lt, depth: 14, lw: 5 });
    cel(c, box(-34, 196, 68, 520, 30), { base: '#6e1f1a', shade: '#3a0c08', light: lt, depth: 24, lw: 6 });
    cel(c, box(-36, 230, 72, 22, 6), { base: '#e8c25a', shade: '#8a6a18', light: lt, depth: 8, lw: 3 });
    line(c, [[-16, 270], [-16, 690]], '#ffffff', 8, .28, false);
    c.restore();
    drawPalm();
    finger(c, [[-30, -182], [-4, -334], [-80, -388]], [43, 35, 27], skin, lt);
    finger(c, [[-82, -10], [-194, -190], [-128, -352]], [62, 42, 30], skin, lt);
    knuckles();
  } else if (kind === 'shush') {
    for (const [a, b, e] of [[[100, -120], [150, -170], [96, -150]], [[60, -150], [108, -222], [44, -190]], [[10, -170], [56, -262], [-6, -226]]]) finger(c, [a, b, e], [40, 33, 25], skin, lt, false);
    drawPalm();
    finger(c, [[-64, -166], [-72, -360], [-74, -520]], [46, 38, 30], skin, lt);
    finger(c, [[-80, -10], [-150, -130], [-30, -168]], [60, 42, 30], skin, lt);
  }
  c.restore();
}

// extreme close-up: only the eyes and brows, with skin to the edges of the frame
function eyesCU(c, t, who, p = {}, look = CU_LOOK) {
  const o = CAST[who], z = p.zoom || 3.7;
  c.fillStyle = o.skin[0]; c.fillRect(0, 0, W, H);
  faceCU(c, t, 540 - (p.turn || 0) * 34 * z, 880 + 30 * z, z, who, Object.assign({ noBody: true }, p), look);
  // light falls off to the edges, so the gaze owns the frame
  const g = c.createRadialGradient(540, 930, 300, 540, 960, 1150); g.addColorStop(0, 'rgba(8,4,6,0)'); g.addColorStop(.6, 'rgba(8,4,6,.35)'); g.addColorStop(1, 'rgba(8,4,6,.9)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
