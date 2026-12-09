// World kit for the doodle cast: layout for portrait and landscape, cached depth plates,
// time-of-day grading, ink-outlined props, and the camera helpers that follow the characters.
// A world is a stack of depth layers (far = slow, near = fast) drawn through layer(), so a moving
// camera slides them against each other. Static art is painted once into a plate and re-used.
'use strict';
// ---- layout ----------------------------------------------------------------------------------
// FLR is the world y where characters stand. CK scales the characters to the frame.
const WL = WIDE ? { FLR: 930, CK: .92, aimY: .56 } : { FLR: 1380, CK: 1.32, aimY: .6 };
const FLR = WL.FLR, CK = WL.CK;
// camera key [t, x, y, zoom, roll] that puts world point (x, FLR - up) at the frame's focus line
const aim = (t, x, up, z = 1, roll = 0) => [t, x, FLR - up - (H * WL.aimY - CY) / z, z, roll];
// camera that follows a path x(t) with a little lag and lead, lifted by `up`, at zoom z
function follow(t, xf, o = {}) {
  const lag = o.lag === undefined ? .45 : o.lag, lead = o.lead || 0, z = o.z || 1, up = o.up === undefined ? 320 : o.up;
  const x = xf(Math.max(0, t - lag)) + lead * Math.sign(xf(t + .1) - xf(t - .1));
  return { x, y: FLR - up - (H * WL.aimY - CY) / z, z, r: 0 };
}
// ---- time of day ---------------------------------------------------------------------------------
const TOD = {
  day: { top: '#6fb7ee', mid: '#b5def6', low: '#f4efd8', haze: '#cfe3ef', hazeA: .5, tint: '#fff4d6', tintA: .05, lit: 0, sun: [.78, .22] },
  golden: { top: '#5d86c9', mid: '#f0a76b', low: '#ffd79a', haze: '#f2b98a', hazeA: .45, tint: '#ff9a4d', tintA: .12, lit: .35, sun: [.2, .55] },
  dusk: { top: '#2a2c6e', mid: '#b05a8c', low: '#ffb070', haze: '#b4789c', hazeA: .5, tint: '#ff8f66', tintA: .1, lit: .75, sun: [.14, .72] },
  night: { top: '#040a20', mid: '#112048', low: '#2f3b6e', haze: '#1e2a58', hazeA: .55, tint: '#2c3f9a', tintA: .16, lit: 1, moon: [.74, .2] },
  indoorWarm: { tint: '#ffb35c', tintA: .08, lit: 1 },
  indoorDay: { tint: '#fff0d0', tintA: .04, lit: .3 }
};
// ---- cached plates -----------------------------------------------------------------------------
const WCACHE = new Map();
// paint fn(g) once into a canvas covering world box [x0,y0,x1,y1] at resolution res; later calls only blit
function wplate(key, box4, res, fn, over = []) {
  const [x0, y0, x1, y1] = box4;
  let cv = WCACHE.get(key);
  if (!cv) {
    const k = res * SCALE, w = Math.ceil((x1 - x0) * k), h = Math.ceil((y1 - y0) * k);
    cv = new OffscreenCanvas(w, h); const g = cv.getContext('2d'); g.save(); g.scale(k, k); g.translate(-x0, -y0); fn(g); g.restore();
    for (const [col, a] of over) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, w, h); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    WCACHE.set(key, cv);
  }
  return c => c.drawImage(cv, x0, y0, x1 - x0, y1 - y0);
}
// ---- ink-outlined materials & shapes --------------------------------------------------------------
const MAT = (base, o = {}) => ({ base, shade: mixHex(base, '#0a0614', .4), rim: mixHex(base, '#ffffff', .36), rimW: 4, rimA: .5, depth: 10, ...o });
function wshape(c, pts, o = {}) {
  let sx = 0, sy = 0; for (const p of pts) { sx += p[0]; sy += p[1]; }
  return ddShape(c, pts, { lw: 2.6, amp: .55, ox: sx / pts.length, oy: sy / pts.length, ...o });
}
function wrect(c, x, y, w, h, o = {}) {
  const r = Math.min(o.r || 0, w / 2, h / 2);
  const pts = r ? [[x + r, y], [x + w - r, y], [x + w, y + r], [x + w, y + h - r], [x + w - r, y + h], [x + r, y + h], [x, y + h - r], [x, y + r]] : [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];
  return wshape(c, pts, o);
}
const wpoly = (c, pts, o = {}) => wshape(c, pts.map(p => [p[0], p[1], 1]), o);
const wcirc = (c, x, y, r, o = {}) => { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return wshape(c, p, o); };
const wline = (c, pts, w = 2.4, col = DD.ink, a = 1) => ddInk(c, pts, w, col, a, pts[0][0] * 3.1);
const wdark = (col, u) => mixHex(col, '#0a0614', u), wlight = (col, u) => mixHex(col, '#ffffff', u);
const rnd = (a, b, i) => a + (b - a) * hash(i);
const pick = (arr, i) => arr[Math.floor(hash(i) * arr.length) % arr.length];
// soft baked light
const bake = (c, x, y, r, rgb, a) => glow(c, x, y, r, rgb, a);

// ---- props: windows, doors, awnings, signs -----------------------------------------------------------
// a window. lit: 0 dark glass reflecting the sky, 1 warm lit room. tod picks the glass colour.
function winP(c, x, y, w, h, o = {}) {
  const lit = o.lit || 0, seed = o.seed || 0, glass = o.glass || '#7fb5d6';
  wrect(c, x - 4, y - 4, w + 8, h + 8, { ...MAT(o.frame || '#e8e2d4'), lw: 2.4 });
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (lit > .3) {
    c.fillStyle = vgrad(c, y, y + h, [[0, '#ffe3a0'], [1, '#f0a850']]); c.fillRect(x, y, w, h);
    const k = Math.floor(hash(seed) * 6);
    if (k === 0) { fill(c, circle(x + w * .5, y + h * .62, w * .17), '#4a3a44', .85); fill(c, box(x + w * .26, y + h * .72, w * .48, h * .4, 8), '#4a3a44', .85); }          // a person
    else if (k === 1) { fill(c, box(x + w * .1, y + h * .1, w * .38, h * .9), '#b8454f', .8); fill(c, box(x + w * .58, y + h * .1, w * .32, h * .9), '#b8454f', .6); }          // curtains
    else if (k === 2) { fill(c, box(x + w * .55, y + h * .15, w * .06, h * .85), '#6d4a2e'); fill(c, poly([[x + w * .4, y + h * .15], [x + w * .76, y + h * .15], [x + w * .66, y + h * .4], [x + w * .5, y + h * .4]]), '#fff0c0'); }          // lamp
    else if (k === 3) { fill(c, box(x, y + h * .66, w, h * .4), '#6a4a58', .7); fill(c, box(x + w * .2, y + h * .5, w * .22, h * .2), '#f2f2f2', .8); }
  } else {
    c.fillStyle = vgrad(c, y, y + h, [[0, glass], [1, wdark(glass, .35)]]); c.fillRect(x, y, w, h);
    fill(c, poly([[x + w * .1, y + h], [x + w * .45, y], [x + w * .62, y], [x + w * .27, y + h]]), '#ffffff', .22);
    fill(c, poly([[x + w * .55, y + h], [x + w * .8, y], [x + w * .9, y], [x + w * .65, y + h]]), '#ffffff', .12);
  }
  c.restore();
  wline(c, [[x + w / 2, y], [x + w / 2, y + h]], 2, o.mull || '#c9c2b2'); if (h > w * 1.1) wline(c, [[x, y + h * .5], [x + w, y + h * .5]], 2, o.mull || '#c9c2b2');
  wrect(c, x - 8, y + h + 2, w + 16, 7, { ...MAT(o.frame || '#e8e2d4'), lw: 2 });
  if (lit > .3 && !o.noGlow) bake(c, x + w / 2, y + h / 2, Math.max(w, h) * 1.3, '255,190,100', .28 * lit);
}
function wdoor(c, x, y, w, h, col, o = {}) {
  wrect(c, x - 6, y - 6, w + 12, h + 6, { ...MAT(o.frame || '#e8e2d4'), lw: 2.4 });
  wrect(c, x, y, w, h, { ...MAT(col), lw: 2.6 });
  wrect(c, x + w * .14, y + h * .1, w * .72, h * .36, { ...MAT(wdark(col, .3)), lw: 1.8 }); wrect(c, x + w * .14, y + h * .55, w * .72, h * .36, { ...MAT(wdark(col, .3)), lw: 1.8 });
  wcirc(c, x + w * .84, y + h * .52, 4, { base: '#e8c46a', shade: '#a98a2a', lw: 1.6 });
  if (o.glass) { c.save(); c.fillStyle = '#ffd98a'; c.globalAlpha = .9; c.fillRect(x + w * .14, y + h * .1, w * .72, h * .36); c.restore(); }
}
function awning(c, x, y, w, drop, cols, o = {}) {
  const n = Math.max(4, Math.round(w / 34)), sw = w / n;
  for (let i = 0; i < n; i++) wpoly(c, [[x + i * sw, y], [x + (i + 1) * sw, y], [x + (i + 1) * sw + 4, y + drop], [x + i * sw - 4, y + drop]], { ...MAT(cols[i % cols.length], { depth: 7 }), lw: 2.2 });
  for (let i = 0; i < n; i++) { c.save(); c.fillStyle = cols[i % cols.length]; c.beginPath(); c.arc(x + i * sw + sw / 2, y + drop, sw / 2 + 2, 0, Math.PI); c.fill(); c.strokeStyle = DD.ink; c.lineWidth = 2.2; c.stroke(); c.restore(); }
}
function signBoard(c, x, y, w, h, text, o = {}) {
  wrect(c, x, y, w, h, { ...MAT(o.col || '#2b2540'), r: 8, lw: 3 });
  c.save(); c.fillStyle = o.ink || '#ffe6a0'; c.font = (o.size || Math.min(h * .62, 54)) + 'px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x + w / 2, y + h / 2 + 2);
  if (o.glow) { c.globalAlpha = .5; c.shadowColor = o.ink || '#ffe6a0'; c.shadowBlur = 24; c.fillText(text, x + w / 2, y + h / 2 + 2); }
  c.restore();
}

// ---- props: street furniture -------------------------------------------------------------------------
function treeP(c, x, y, s, o = {}) {
  const trunk = o.trunk || '#5a3f2e', leaf = o.leaf || '#3f8a52', seed = o.seed || x;
  wpoly(c, [[x - 11 * s, y], [x - 7 * s, y - 150 * s], [x + 7 * s, y - 150 * s], [x + 11 * s, y]], { ...MAT(trunk), lw: 2.8 });
  wline(c, [[x, y - 90 * s], [x - 34 * s, y - 150 * s]], 4 * s, wdark(trunk, .1)); wline(c, [[x, y - 110 * s], [x + 40 * s, y - 170 * s]], 4 * s, wdark(trunk, .1));
  const blobs = [[0, -250, 98], [-70, -205, 76], [72, -208, 80], [-30, -300, 70], [40, -292, 72], [-100, -265, 56], [104, -262, 58]];
  blobs.forEach(([bx, by, r], i) => wcirc(c, x + bx * s, y + by * s, r * s, { ...MAT(mixHex(leaf, o.leaf2 || '#7fc46a', (i % 3) * .14), { depth: r * .24 * s }), lw: 2.6, amp: 1.4 * s, hatch: { color: wdark(leaf, .5), gap: 9, alpha: .22, angle: -.7 } }));
  for (let i = 0; i < 12; i++) fill(c, circle(x + (hash(seed + i) - .5) * 200 * s, y - 180 * s - hash(seed + i + 9) * 150 * s, 5 * s), wlight(leaf, .4), .5);
}
function lampP(c, x, y, h, lit, o = {}) {
  const col = o.col || '#2c2a3c';
  wpoly(c, [[x - 6, y], [x - 4, y - h], [x + 4, y - h], [x + 6, y]], { ...MAT(col), lw: 2.4 });
  wrect(c, x - 14, y - 12, 28, 12, { ...MAT(col), lw: 2.2 });
  wpoly(c, [[x - 3, y - h], [x + 40, y - h - 14], [x + 46, y - h - 8], [x + 3, y - h + 8]], { ...MAT(col), lw: 2.2 });
  wpoly(c, [[x + 28, y - h - 12], [x + 62, y - h - 10], [x + 54, y - h + 4], [x + 36, y - h + 3]], { ...MAT(col), lw: 2.2 });
  fill(c, poly([[x + 38, y - h + 5], [x + 54, y - h + 5], [x + 46, y - h + 11]]), lit > .3 ? '#fff0b8' : '#8a8aa0');
  if (lit > .2) {
    bake(c, x + 46, y - h + 8, 300, '255,214,140', .6 * lit); bake(c, x + 46, y - h + 8, 90, '255,240,200', .8 * lit);
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, y - h + 10, 0, y + 10); g.addColorStop(0, `rgba(255,214,140,${.2 * lit})`); g.addColorStop(1, 'rgba(255,214,140,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x + 40, y - h + 10); c.lineTo(x + 52, y - h + 10); c.lineTo(x + 170, y + 14); c.lineTo(x - 84, y + 14); c.closePath(); c.fill(); c.restore();
  }
}
function benchP(c, x, y, s = 1) {
  const wood = '#8a5e3a';
  for (const dx of [-70, 70]) wpoly(c, [[x + dx * s - 5, y - 40 * s], [x + dx * s + 5, y - 40 * s], [x + dx * s + 5, y], [x + dx * s - 5, y]], { ...MAT('#2c2a3c'), lw: 2 });
  for (let i = 0; i < 3; i++) wrect(c, x - 90 * s, y - 58 * s + i * 11 * s, 180 * s, 9 * s, { ...MAT(wood), lw: 2 });
  for (let i = 0; i < 3; i++) wrect(c, x - 90 * s, y - 112 * s + i * 17 * s, 180 * s, 12 * s, { ...MAT(wood), lw: 2 });
}
function bushP(c, x, y, s, col = '#3a7a4c') { [[-34, -22, 30], [0, -36, 36], [36, -24, 30], [-12, -14, 28], [20, -12, 26]].forEach(([dx, dy, r], i) => wcirc(c, x + dx * s, y + dy * s, r * s, { ...MAT(mixHex(col, '#7fc46a', i * .1), { depth: 7 }), lw: 2.4, amp: 1 })); }
function hydrant(c, x, y, s = 1) { wrect(c, x - 12 * s, y - 40 * s, 24 * s, 40 * s, { ...MAT('#d2433f'), r: 6, lw: 2.4 }); wcirc(c, x, y - 46 * s, 14 * s, { ...MAT('#d2433f'), lw: 2.4 }); wrect(c, x - 20 * s, y - 28 * s, 40 * s, 10 * s, { ...MAT('#b8302e'), lw: 2 }); }
function binP(c, x, y, s = 1, col = '#4b6a58') { wpoly(c, [[x - 20 * s, y - 62 * s], [x + 20 * s, y - 62 * s], [x + 16 * s, y], [x - 16 * s, y]], { ...MAT(col), lw: 2.4 }); wrect(c, x - 24 * s, y - 70 * s, 48 * s, 10 * s, { ...MAT(wdark(col, .2)), lw: 2.2 }); }
function bollard(c, x, y, s = 1) { wrect(c, x - 9 * s, y - 52 * s, 18 * s, 52 * s, { ...MAT('#c9c2b2'), r: 7, lw: 2.2 }); wrect(c, x - 9 * s, y - 38 * s, 18 * s, 8 * s, { ...MAT('#d2433f'), lw: 1.6 }); }
// a car in side view (dir +1 faces right). Draws live, so keep it cheap.
function carSide(c, x, y, s, col, dir = 1, o = {}) {
  c.save(); c.translate(x, y); c.scale(s * dir, s);
  c.save(); c.globalAlpha *= .3; c.fillStyle = '#10081c'; c.fill(oval(0, 4, 190, 14)); c.restore();
  const body = [[-190, -52], [-180, -86, 1], [-120, -92], [-80, -150], [-24, -164], [70, -162], [120, -112], [176, -100], [196, -70], [194, -42, 1], [170, -34], [-170, -34]];
  ddShape(c, body, { base: col, shade: wdark(col, .4), rim: wlight(col, .4), rimW: 5, rimA: .5, depth: 13, lw: 3.4, amp: .5, hatch: { color: wdark(col, .5), gap: 9, alpha: .2, angle: -.8 } });
  ddShape(c, [[-72, -98], [-44, -146], [4, -156], [4, -98]], { base: '#9fd0ea', shade: '#4a7a98', lw: 2.6, amp: .3, depth: 8 });
  ddShape(c, [[18, -98], [18, -156], [66, -154], [104, -112], [100, -98]], { base: '#9fd0ea', shade: '#4a7a98', lw: 2.6, amp: .3, depth: 8 });
  if (o.riders) { c.save(); c.beginPath(); c.moveTo(-72, -98); c.lineTo(-44, -146); c.lineTo(4, -156); c.lineTo(66, -154); c.lineTo(104, -112); c.lineTo(100, -98); c.closePath(); c.clip();
    o.riders.forEach(([who, x, yaw], i) => { c.save(); c.translate(x, -112); c.scale(.4, .4); const k0 = DD.k; DD.k = k0 / .4; drawHead(c, who, { yaw: yaw === undefined ? 1.2 : yaw, ex: EXPR[(o.exs || [])[i] || 'smile'], seed: i + 2, pitch: Math.sin((o.bob || 0) + i) * .04 }); DD.k = k0; c.restore(); }); c.restore(); }
  ddInk(c, [[8, -98], [8, -156]], 3, DD.ink, 1, 4);
  ddInk(c, [[-170, -62], [180, -60]], 2, wdark(col, .5), .6, 5);
  wrect(c, 176, -88, 22, 20, { base: '#fff3b8', shade: '#e2b54a', lw: 2.4, r: 5 }); wrect(c, -196, -88, 14, 22, { base: '#d03a34', shade: '#8a1e1e', lw: 2.4, r: 4 });
  if (o.lights) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(196, -80, 520, -40); g.addColorStop(0, 'rgba(255,240,190,.5)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(196, -96); c.lineTo(520, -140); c.lineTo(520, 10); c.lineTo(196, -70); c.fill(); c.restore(); }
  for (const wx of [-116, 112]) {
    const spin = (o.spin || 0) * (dir > 0 ? 1 : 1);
    ddShape(c, (() => { const p = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.push([wx + Math.cos(a) * 36, -34 + Math.sin(a) * 36]); } return p; })(), { base: '#1d1a26', shade: '#0b0912', lw: 3, amp: .3, depth: 6 });
    c.save(); c.translate(wx, -34); c.rotate(spin); c.fillStyle = '#c9c6d2'; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill(); c.strokeStyle = DD.ink; c.lineWidth = 2; c.stroke();
    for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(15, 0); c.stroke(); } c.restore();
  }
  c.restore();
}
// a passer-by: a simple flat doodle figure for depth (background crowd), not the cast
function npc(c, x, y, k, t, o = {}) {
  const col = mixHex(o.col || '#6b5a8a', '#7a6f98', .22), hair = o.hair || '#2b1e1a', skin = o.skin || '#e8b896', dir = o.dir || 1, w = o.walk === undefined ? 1 : o.walk, ph = w * (t * 6 + (o.seed || 0)), sd = o.seed || 0;
  const sw = a => Math.sin(ph + a) * .3 * w;
  c.save(); c.translate(x, y); c.scale(k * dir, k);
  c.save(); c.globalAlpha *= .25; c.fillStyle = '#10081c'; c.fill(oval(0, 3, 46, 9)); c.restore();
  const limb = (px, py, ang, len, wid, base, foot) => { c.save(); c.translate(px, py); c.rotate(ang); ddShape(c, [[-wid, 0, 1], [wid, 0, 1], [wid * .8, len], [-wid * .8, len]], { base, shade: wdark(base, .4), rim: wlight(base, .3), lw: 2.4, depth: 6, amp: .3 }); if (foot) { c.translate(0, len); ddShape(c, [[-wid, -3], [wid + 12, -3], [wid + 16, 9], [-wid, 9]], { base: '#f2eef0', shade: '#c9c2c8', lw: 2, depth: 3, amp: .2 }); } c.restore(); };
  limb(-12, -112, sw(Math.PI), 108, 12, o.pants || '#2b2728', true);
  limb(-34, -202, sw(0) * .9, 78, 8, wdark(col, .25));
  ddShape(c, [[-36, -208], [36, -208], [38, -196], [34, -114], [-34, -114], [-38, -196]], { base: col, shade: wdark(col, .4), rim: wlight(col, .35), lw: 2.8, depth: 11, amp: .4, hatch: { color: wdark(col, .5), gap: 8, alpha: .2, angle: -.8 } });
  ddInk(c, [[0, -206], [0, -118]], 2, wdark(col, .6), .5, sd);
  if (o.bag) ddShape(c, [[18, -170], [48, -170], [48, -118], [18, -118]], { base: o.bag, shade: wdark(o.bag, .4), lw: 2.2, depth: 5, amp: .3 });
  limb(12, -112, sw(0), 108, 12, o.pants || '#2b2728', true);
  limb(34, -202, sw(Math.PI) * .9, 78, 8, col);
  ddShape(c, (() => { const p = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.push([Math.cos(a) * 26, -240 + Math.sin(a) * 28]); } return p; })(), { base: skin, shade: wdark(skin, .2), lw: 2.6, depth: 6, amp: .3 });
  fill(c, circle(11, -238, 3.2), '#1c1311');
  if (o.hat) ddShape(c, [[-28, -244, 1], [-20, -272], [20, -272], [28, -244, 1], [30, -236], [-30, -236]], { base: o.hat, shade: wdark(o.hat, .4), lw: 2.4, depth: 6, amp: .3 });
  else ddShape(c, (() => { const p = []; for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; p.push([Math.cos(a) * 29, -243 + Math.sin(a) * 30]); } p.push([22, -240], [-24, -236]); return p; })(), { base: hair, shade: wdark(hair, .4), lw: 2.4, depth: 5, amp: .3 });
  c.restore();
}
// ---- atmosphere (live, cheap) --------------------------------------------------------------------------
function wmotes(c, t, n, x0, y0, x1, y1, a, rgb = '255,236,190') {
  for (let i = 0; i < n; i++) { const x = x0 + ((hash(i) * (x1 - x0) + t * (6 + hash(i + 4) * 10)) % (x1 - x0)), y = y0 + hash(i + 8) * (y1 - y0) + Math.sin(t * .6 + i) * 12, r = 1.5 + hash(i + 12) * 3.2; fill(c, circle(x, y, r), `rgb(${rgb})`, a * (.4 + .6 * noise(t * .8 + i * 3))); }
}
function skyFill(c, cam, tod, o = {}) {
  const P = TOD[tod]; c.save();
  c.fillStyle = vgrad(c, FLR - 2600, FLR + 200, [[0, P.top], [.55, P.mid], [1, P.low]]); c.fillRect(-4000, FLR - 3200, 20000, 4000);
  if (tod === 'night') for (let i = 0; i < 160; i++) { const x = -1500 + hash(i * 1.7) * 9000, y = FLR - 2400 + hash(i * 2.9) * 1500, tw = .5 + .5 * Math.sin(FILM_T * 1.6 + i * 2.1); fill(c, circle(x, y, .9 + hash(i) * 2), '#fff6dc', (.2 + .55 * tw)); }
  if (P.moon) { const mx = CX + (P.moon[0] - .5) * W * 1.1, my = FLR - 1500; glow(c, mx, my, 520, '150,190,255', .35); fill(c, circle(mx, my, 70), '#eef3ff'); fill(c, circle(mx + 22, my - 8, 62), '#c8d4f0', .5); }
  if (P.sun) { const sx = CX + (P.sun[0] - .5) * W * 1.2, sy = FLR - 280 - 900 * P.sun[1]; glow(c, sx, sy, 900, tod === 'day' ? '255,246,210' : '255,170,90', tod === 'day' ? .6 : .9); fill(c, circle(sx, sy, tod === 'day' ? 60 : 78), tod === 'day' ? '#fffbe8' : '#ffd9a0', .95); }
  c.restore();
}
// drifting clouds (live): own painted sprites, wrapped over a range
function cloudsAt(c, t, tod, y0, h, speed, alpha, seed = 3) {
  const P = TOD[tod], col = tod === 'night' ? '28,40,86' : tod === 'day' ? '255,255,255' : tod === 'golden' ? '255,200,150' : '255,160,150';
  clouds(c, t, { n: 9, y: y0, h, speed, alpha, color: col, key: 'w' + tod, seed, scale: 1.5, flat: .55 });
}

// layer-space y that lands at world y `ydes` for the default framing (keeps every depth's ground consistent)
const CAM0Y = FLR - 320 - (H * WL.aimY - CY);
const ly = (d, ydes) => ydes + (d - 1) * (CAM0Y - CY);
// a row of x-spans with random widths: [{x, w, i}]
function spans(seed, x0, x1, wmin, wmax, gap = 0) { const out = []; let x = x0, i = 0; while (x < x1) { const w = rnd(wmin, wmax, seed + i * 3.1); out.push({ x, w, i: seed + i * 7.7 }); x += w + gap; i++; } return out; }
const BCOLS = ['#b4543f', '#d8c3a0', '#7e93a8', '#c8a15a', '#8a6f8f', '#6f9a8c', '#c97a5f', '#a8b0b8', '#e0d2b4'];
