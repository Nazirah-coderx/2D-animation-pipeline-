// Shot library, Roanoke set: the English colony of 1587 and John White's return in 1590.
// Original art. People are period figures, not likenesses.
'use strict';
const roFolk = (coat, extra) => Object.assign({
  coat, legs: ['#4a3a30', '#2a201a'], boot: ['#33231a', '#170f0a'], cap: null, hair: ['#5a3822', '#341f12'],
  scarf: null, style: 'tunic', beard: null, skin: PALE, eye: '#3d5160', sash: '#3a2416'
}, extra);
Object.assign(OUTFITS, {
  white: roFolk(['#5b2d45', '#35172a'], { brim: ['#2b2230', '#140f18'], feather: '#ece6da', ruff: true, beard: 'full', hair: ['#7a5a40', '#4a3424'], sash: '#c9962f' }),
  planter: roFolk(['#7a5030', '#4a2c18'], { brim: ['#4a3424', '#281a10'], band: '#2a1c12', beard: 'short', sash: '#2c1c10' }),
  planter2: roFolk(['#53663a', '#303c20'], { cap: ['#7a3a28', '#481f14'], beard: 'moustache', hair: ['#2c1c12', '#160d08'] }),
  planter3: roFolk(['#40566e', '#243446'], { ruff: true, beard: 'short', hair: ['#a8763c', '#6c4820'] }),
  goodwife: roFolk(['#4d6470', '#2d3d47'], { woman: true, wrap: ['#f1ebdd', '#b5ac98'], ruff: true, sash: '#e9e2d0' }),
  eleanor: roFolk(['#9a4a30', '#5e2818'], { woman: true, wrap: ['#f1ebdd', '#b5ac98'], hair: ['#8a5a30', '#573418'], sash: '#e9e2d0' }),
  shade: roFolk(['#222222', '#111111'], { sash: '#111111' }),
  digger: roFolk(['#c9b58c', '#8c7a55'], { straw: true, sash: '#6a4a2c', hair: ['#3a2418', '#1e120a'] })
});

const RO = {
  dawn: { sky: ['#233058', '#b26a72', '#ffc98a'], sea: ['#6c6a86', '#2c3452'], sand: ['#cf9c68', '#7a5232'], pine: ['#2c4438', '#16251f'], far: ['#5a5470', '#37344c'], look: { light: [.8, -.5], rim: '#ffc890', rimW: 6, drop: 8 } },
  day: { sky: ['#2a6f9e', '#84bccb', '#f3dfb4'], sea: ['#3f8494', '#1c4a5e'], sand: ['#d9b47a', '#94703f'], pine: ['#3c6340', '#213a26'], far: ['#6a8c86', '#43625f'], look: { light: [-.7, -.7], rim: '#ffecc2', rimW: 5, drop: 8 } },
  dusk: { sky: ['#1d2250', '#8e4660', '#f29c5a'], sea: ['#59466a', '#1e1e3c'], sand: ['#9a6844', '#4a2e1e'], pine: ['#20302c', '#0e1815'], far: ['#4c3858', '#2c2038'], look: { light: [.75, -.55], rim: '#ffb46c', rimW: 6, drop: 8 } },
  night: { sky: ['#02061a', '#0c1c40', '#27466a'], sea: ['#163456', '#06121f'], sand: ['#33343e', '#14151c'], pine: ['#0c1a20', '#040b0f'], far: ['#14263c', '#0a1526'], look: { light: [-.4, -.9], rim: '#a8caff', rimW: 5, drop: 8 } },
  grey: { sky: ['#3d4854', '#76828a', '#b9bdb4'], sea: ['#4c6068', '#223038'], sand: ['#8f8466', '#574d38'], pine: ['#33463a', '#1c2a22'], far: ['#5c6c6c', '#3c4a4c'], look: { light: [-.3, -1], rim: '#e4e8dc', rimW: 5, drop: 8 } }
};
const MIST = { dawn: '255,196,170', day: '230,240,235', dusk: '214,140,140', night: '110,140,190', grey: '214,222,216' };
const FIRELIT = { light: [.2, -.9], rim: '#ffb464', rimW: 7, drop: 10 };

// ---- scenery ----------------------------------------------------------------
function roPine(c, x, y, s, cols, light, sway = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  cel(c, box(-16, -170, 32, 176, 8), { base: '#4a3020', shade: '#241409', light, depth: 12, lw: 3 });
  const pts = [[-150, -130, 1]];
  for (let i = 0; i < 5; i++) { const u = i / 5; pts.push([-70 * (1 - u) + sway * u, -220 - i * 92], [-(128 - i * 22) + sway * u, -212 - i * 92, 1]); }
  pts.push([sway, -720, 1]);
  for (let i = 4; i >= 0; i--) { const u = i / 5; pts.push([(128 - i * 22) + sway * u, -212 - i * 92, 1], [70 * (1 - u) + sway * u, -220 - i * 92]); }
  pts.push([150, -130, 1], [40, -158], [-40, -156]);
  cel(c, smooth(pts), { base: cols[0], shade: cols[1], light, depth: 54, lw: 4 });
  c.restore();
}
function roTreeLine(c, t, y, s, n, cols, light, seed, x0 = -500, x1 = 1580) {
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + .5) / n) + (hash(seed + i) - .5) * 110; roPine(c, x, y + hash(seed + i + 9) * 40, s * (.7 + hash(seed + i + 3) * .55), cols, light, Math.sin(t * 1.1 + i) * 5); }
}
function roSky(c, t, cam, m, o) {
  const hz = o.hz || 1000;
  layer(c, cam, .05, () => { c.fillStyle = vgrad(c, -300, hz + 80, [[0, m.sky[0]], [.6, m.sky[1]], [1, m.sky[2]]]); c.fillRect(-1400, -1200, 3900, 4400); if (o.stars) stars(c, t, o.stars); });
  if (o.sun) layer(c, cam, .1, () => { sunRays(c, t, o.sun[0], o.sun[1]); sunDisc(c, o.sun[0], o.sun[1], o.sun[2]); });
  layer(c, cam, .16, () => clouds(c, t, { y: 60, h: 560, n: o.cloudN || 7, color: o.cloud || '255,214,190', key: 'ro' + (o.mood || 'day'), alpha: o.cloudA || .55, speed: 14 }));
  if (o.moon) layer(c, cam, .1, () => moon(c, o.moon[0], o.moon[1], o.moon[2])); // in front of the clouds, so it stays bright
}
// beach: sea to the horizon, then sand where the people stand
function roBeach(c, cam, t, o, draw, afloat) {
  const m = RO[o.mood || 'day'], hz = o.hz || 940, shore = o.shore || 1180;
  roSky(c, t, cam, m, o);
  layer(c, cam, .35, () => {
    c.fillStyle = vgrad(c, hz, shore + 200, [[0, m.sea[0]], [1, m.sea[1]]]); c.fillRect(-1200, hz, 3500, 900);
    for (let i = 0; i < 70; i++) { const y = hz + 8 + Math.pow(hash(i + 4), 1.5) * (shore - hz + 60), x = -500 + hash(i) * 2100 + Math.sin(t * 1.3 + i) * 14; line(c, [[x, y], [x + 24 + (y - hz) * .22, y]], '#e8f4ee', 3, .4, false); }
  });
  if (afloat) layer(c, cam, .55, () => afloat(m));
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, shore, 2300, [[0, m.sand[0]], [1, m.sand[1]]]);
    const wave = Math.sin(t * 1.4) * 12;
    c.fill(smooth([[-1200, shore + 40], [-300, shore + wave], [300, shore + 34 - wave], [820, shore - 8 + wave], [1400, shore + 30], [2300, shore], [2300, 2900, 1], [-1200, 2900, 1]]));
    line(c, [[-900, shore + 34 + wave], [-300, shore - 4 + wave], [300, shore + 30 - wave], [820, shore - 12 + wave], [1400, shore + 26], [2000, shore]], '#f4f6ec', 12, .75);
    for (let i = 0; i < 36; i++) fill(c, oval(-500 + hash(i + 3) * 2100, shore + 120 + hash(i + 13) * 800, 5 + hash(i) * 10, 4), m.sand[1], .8);
    if (draw) draw(m);
  });
  if (draw && o.frame !== false) { foreground(c, cam, t, { bottom: true, color: o.mood === 'dusk' ? '#140c0c' : '#1c2014' }); lensMotes(c, t, '255,226,170', 12, .34); }
}
// a clearing ringed by pines
function roClearing(c, cam, t, o, draw) {
  const m = RO[o.mood || 'day'], hz = o.hz || 1060;
  roSky(c, t, cam, m, o);
  softLayer(c, cam, .3, 2.4, g => roTreeLine(g, t, hz - 60, .62, 15, m.far, m.look.light, 4));
  layer(c, cam, .42, () => fogBank(c, t, hz - 90, o.mist || MIST[o.mood || 'day'], .22));
  softLayer(c, cam, .55, .7, g => { g.fillStyle = m.pine[1]; g.fillRect(-1200, hz - 60, 3500, 200); roTreeLine(g, t, hz + 10, .86, 10, m.pine, m.look.light, 31); }, .75);
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, hz, 2300, [[0, m.sand[0]], [1, m.sand[1]]]);
    c.fill(smooth([[-1200, hz + 40], [-200, hz + 4], [420, hz + 34], [980, hz], [1560, hz + 28], [2300, hz + 10], [2300, 2900, 1], [-1200, 2900, 1]]));
    for (let i = 0; i < 40; i++) fill(c, oval(-500 + hash(i + 3) * 2100, hz + 100 + hash(i + 13) * 800, 6 + hash(i) * 14, 5), m.sand[1], .85);
    if (draw) draw(m);
  });
  layer(c, cam, 1, () => fogBank(c, t * .8 + 40, hz + 520, o.mist || MIST[o.mood || 'day'], .07, 40));
  if (o.frame !== false) foreground(c, cam, t, { top: true, bottom: true, color: o.mood === 'night' ? '#02050a' : '#0a120e' });
  if (o.mood === 'dusk' || o.mood === 'night') lensMotes(c, t, o.mood === 'night' ? '200,255,170' : '255,190,110', 14, .42);
}
function roHouse(c, x, y, s, look, lit = false) {
  c.save(); c.translate(x, y); c.scale(s, s);
  cel(c, box(-170, -210, 340, 216, 8), { base: '#d8c59e', shade: '#94805c', ...look, depth: 34 });
  for (const bx of [-168, -60, 56, 150]) line(c, [[bx, -206], [bx, 0]], '#4a2e1a', 18, 1, false);
  line(c, [[-170, -112], [170, -112]], '#4a2e1a', 14, 1, false); line(c, [[-166, -4], [-62, -108]], '#4a2e1a', 12, 1, false); line(c, [[152, -4], [58, -108]], '#4a2e1a', 12, 1, false);
  cel(c, smooth([[-222, -192, 1], [-110, -290], [0, -372, 1], [110, -290], [222, -192, 1], [80, -214], [-80, -214]]), { base: '#a8853f', shade: '#634a20', ...look, depth: 30 });
  for (let i = -5; i <= 5; i++) line(c, [[i * 9, -350], [i * 37, -214]], '#52391a', 4, .6, false);
  fill(c, box(-34, -104, 68, 108, 24), lit ? '#ffc26a' : '#25160c'); fill(c, box(88, -184, 42, 46, 6), lit ? '#ffc26a' : '#2c1b0f');
  c.restore();
}
function roPalisade(c, x0, x1, y, h, look, seed = 2, w = 54) {
  for (let x = x0, i = 0; x < x1; x += w - 4, i++) { const hh = h * (.88 + hash(seed + i) * .24); cel(c, smooth([[x, y, 1], [x + 3, y - hh, 1], [x + w / 2, y - hh - 38, 1], [x + w - 3, y - hh, 1], [x + w, y, 1]], true), { base: i % 2 ? '#7c5434' : '#8d6240', shade: '#432813', ...look, depth: 18, lw: 3 }); line(c, [[x + w * .35, y - hh * .8], [x + w * .4, y - hh * .25]], '#3a200e', 4, .6, false); }
}
// an Elizabethan ship, bow to the right
function roShip(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.1 + x * .01) * (o.roll || .025)); c.scale(s * (o.facing || 1), s);
  const look = o.look || RO.day.look;
  const mast = (mx, top, sails) => {
    spar(c, [[mx, -90], [mx, top]], 15);
    for (const [yy, wt, wb, h, cross] of sails) {
      const b = Math.sin(t * 1.8 + mx + yy) * 8 + 26;
      const p = smooth([[mx - wt / 2, yy, 1], [mx, yy + 8], [mx + wt / 2, yy, 1], [mx + wt / 2 + b, yy + h * .5], [mx + wb / 2 + 4, yy + h, 1], [mx + b * .5, yy + h - 26], [mx - wb / 2 + 4, yy + h, 1], [mx - wb / 2 + b, yy + h * .5]]);
      cel(c, p, { base: '#ece0c2', shade: '#a89a7a', ...look, depth: 26, lw: 4 });
      if (cross && o.spain) { c.save(); c.clip(p); for (const k of [-1, 1]) line(c, [[mx - wt * .36, yy + h * (.5 - .42 * k)], [mx + wt * .36 + b, yy + h * (.5 + .42 * k)]], '#a82a24', 26, 1, false); c.restore(); }
      else if (cross) { c.save(); c.clip(p); fill(c, box(mx + b * .6 - 15, yy - 10, 30, h + 30), '#a82a24'); fill(c, box(mx - wb, yy + h * .45 - 15, wb * 2.4, 30), '#a82a24'); c.restore(); }
      spar(c, [[mx - wt / 2 - 8, yy], [mx + wt / 2 + 8, yy]], 9);
    }
    const f = Math.sin(t * 6 + mx) * 12;
    cel(c, smooth([[mx, top, 1], [mx - 60, top + 4 + f], [mx - 132, top + 14 - f, 1], [mx - 62, top + 22 + f * .5], [mx, top + 26, 1]]), { base: '#a82a24', shade: '#661510', ...look, depth: 6, lw: 3 });
  };
  for (const [a, b] of [[[-10, -640], [-330, -190]], [[-10, -640], [350, -150]], [[200, -520], [440, -190]]]) line(c, [a, b], '#1c120c', 3, .8, false);
  mast(-220, -480, [[-420, 130, 170, 150]]);
  mast(-10, -650, [[-586, 150, 196, 140], [-420, 240, 300, 230, true]]);
  mast(200, -530, [[-478, 120, 160, 110], [-344, 180, 224, 170]]);
  spar(c, [[320, -120], [470, -218]], 11);
  const hull = smooth([[-372, -228, 1], [-232, -224, 1], [-216, -128, 1], [-60, -108], [190, -112], [214, -172, 1], [318, -168, 1], [392, -128, 1], [330, -30], [230, 44], [0, 62], [-230, 46], [-338, -30], [-360, -120]]);
  cel(c, hull, { base: '#6b4022', shade: '#341c0c', ...look, depth: 40, lw: 5 });
  c.save(); c.clip(hull);
  fill(c, box(-420, 24, 880, 80), '#2a160a');
  line(c, [[-380, -118], [-60, -76], [180, -80], [400, -128]], '#d9a73c', 15, 1);
  for (let i = 0; i < 4; i++) line(c, [[-380, -52 + i * 24], [0, -28 + i * 24], [420, -70 + i * 24]], '#1c0e06', 3, .6);
  for (let i = 0; i < 7; i++) fill(c, box(-250 + i * 72, -66, 24, 22, 4), '#120904');
  c.restore();
  for (let i = 0; i < 3; i++) fill(c, box(-346 + i * 40, -204, 22, 34, 8), o.lit ? '#ffc26a' : '#1c0e06');
  c.restore();
}
function roBoat(c, x, y, s, t, look) {
  c.save(); c.translate(x, y + Math.sin(t * 2 + x) * 6); c.rotate(Math.sin(t * 1.5) * .02); c.scale(s, s);
  for (const k of [-1, 1]) line(c, [[k * 90, -70], [k * 250 + Math.sin(t * 3) * 40, 40]], '#3a2210', 13, 1, false);
  cel(c, smooth([[-270, -90, 1], [-140, -66], [140, -66], [290, -112, 1], [220, -6], [110, 30], [-150, 28], [-236, -14]]), { base: '#8a5a32', shade: '#46290f', ...look, depth: 34, lw: 5 });
  line(c, [[-258, -72], [-130, -46], [140, -46], [270, -90]], '#d9a73c', 9, .9);
  c.restore();
}
function roFlames(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const a of [-.35, .35]) { c.save(); c.rotate(a); cel(c, box(-90, -18, 180, 34, 14), { base: '#5a361c', shade: '#2a1608', light: [0, -1], depth: 12, lw: 4 }); c.restore(); }
  for (const [dx, h, w, col, ph] of [[-34, 150, 46, '#ff7a1c', 0], [32, 130, 40, '#ff8c24', 2], [0, 200, 52, '#ffa22c', 4], [0, 108, 30, '#ffe27a', 1]]) {
    const f = Math.sin(t * 11 + ph) * 14, hh = h * flicker(t + ph);
    cel(c, smooth([[dx - w, -8], [dx - w * .55, -hh * .55], [dx + f, -hh, 1], [dx + w * .6, -hh * .5], [dx + w, -8], [dx, 8]]), { base: col, lw: 0 });
  }
  glow(c, 0, -80, 520, '255,150,50', .38 * flicker(t)); glow(c, 0, -60, 150, '255,210,120', .5);
  for (let i = 0; i < 14; i++) { const u = (t * (.35 + hash(i) * .3) + hash(i + 5)) % 1; fill(c, circle((hash(i + 2) - .5) * 160 + Math.sin(u * 8 + i) * 30, -90 - u * 520, 4 * (1 - u) + 1), '#ffd27a', 1 - u); }
  c.restore();
}
// draw a whole figure on its own sheet, so it can fade without showing its seams
let roSheet = null;
function roFade(c, a, draw) {
  if (a <= 0) return;
  if (a >= 1) { draw(c); return; }
  roSheet = roSheet || sheet();
  const g = roSheet.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.setTransform(c.getTransform()); draw(g);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= a; c.drawImage(roSheet, 0, 0); c.restore();
}
const roShadow = (c, x, y, s) => fill(c, oval(x, y + 2, 140 * s, 20 * s), '#0a0604', .4);
function roFig(c, t, x, y, s, outfit, facing, pose, look) { roShadow(c, x, y, s); person(c, t, x, y, s, outfit, facing, pose, look); }

// ---- carved wood ------------------------------------------------------------
function roBark(c, x, w, y0, y1, seed) {
  const pts = [[x - w / 2, y1, 1]];
  for (let i = 0; i <= 6; i++) pts.push([x - w / 2 + (hash(seed + i) - .5) * 30, lerp(y1, y0, i / 6)]);
  for (let i = 0; i <= 6; i++) pts.push([x + w / 2 + (hash(seed + i + 20) - .5) * 30, lerp(y0, y1, i / 6)]);
  pts.push([x + w / 2, y1, 1]);
  const p = smooth(pts);
  cel(c, p, { base: '#6b4a32', shade: '#33200f', light: [-.7, -.5], depth: w * .22, lw: 6 });
  c.save(); c.clip(p);
  for (let i = 0; i < Math.floor(w * (y1 - y0) / 9000); i++) { const bx = x - w / 2 + hash(seed + i * 3) * w, by = lerp(y0, y1, hash(seed + i * 3 + 1)), h = 40 + hash(i) * 130; line(c, [[bx, by], [bx + (hash(i + 4) - .5) * 26, by + h * .5], [bx + (hash(i + 8) - .5) * 20, by + h]], '#2a180a', 5 + hash(i + 2) * 8, .75); line(c, [[bx + 12, by + 8], [bx + 12 + (hash(i + 4) - .5) * 26, by + h * .55]], '#8e6a4a', 3, .6); }
  c.restore();
}
function roPanel(c, x, y, w, h, seed) { // where the bark has been stripped away
  const pts = [], n = 8, j = Math.min(1, w / 560);
  for (let i = 0; i < n; i++) pts.push([x - w / 2 + w * i / n, y - h / 2 + (hash(seed + i) - .5) * j * 40]);
  for (let i = 0; i < n; i++) pts.push([x + w / 2 + (hash(seed + i + 11) - .5) * j * 34, y - h / 2 + h * i / n]);
  for (let i = 0; i < n; i++) pts.push([x + w / 2 - w * i / n, y + h / 2 + (hash(seed + i + 23) - .5) * j * 40]);
  for (let i = 0; i < n; i++) pts.push([x - w / 2 + (hash(seed + i + 37) - .5) * j * 34, y + h / 2 - h * i / n]);
  const p = smooth(pts);
  cel(c, p, { base: '#dfb678', shade: '#a57a42', light: [-.6, -.7], depth: 30, lw: 6 });
  c.save(); c.clip(p);
  for (let i = 0; i < 16; i++) { const yy = y - h / 2 + (i + .5) * h / 16; line(c, [[x - w / 2, yy + (hash(i) - .5) * 20], [x - w * .15, yy + (hash(i + 3) - .5) * 26], [x + w * .2, yy + (hash(i + 6) - .5) * 26], [x + w / 2, yy + (hash(i + 9) - .5) * 20]], '#b5884e', 3, .55); }
  c.restore();
}
// letters cut one at a time: shown[i] runs 0..1 for each letter
function roCarved(c, text, x, y, size, shown, maxW) {
  c.save(); c.font = `700 ${size}px Crimson`; c.textAlign = 'left'; c.textBaseline = 'middle';
  if (maxW) { const wide = c.measureText(text).width + size * .04 * (text.length - 1); if (wide > maxW) { size *= maxW / wide; c.font = `700 ${size}px Crimson`; } }
  const gap = size * .04, widths = [...text].map(ch => c.measureText(ch).width), total = widths.reduce((a, b) => a + b + gap, -gap);
  let px = x - total / 2, tip = null;
  [...text].forEach((ch, i) => {
    const u = clamp(shown(i)), wd = widths[i];
    if (u > 0) {
      c.save(); c.beginPath(); c.rect(px - 8, y - size * .7, wd + 16, size * 1.4 * u); c.clip();
      c.fillStyle = '#fbe3b4'; c.fillText(ch, px + size * .025, y + size * .03);
      c.lineWidth = size * .035; c.strokeStyle = '#2c1406'; c.strokeText(ch, px, y); c.fillStyle = '#44200a'; c.fillText(ch, px, y);
      c.restore();
      if (u < 1) tip = [px + wd / 2, y - size * .7 + size * 1.4 * u];
    }
    px += wd + gap;
  });
  c.restore(); return tip;
}
function roChips(c, t, x, y) { for (let i = 0; i < 12; i++) { const u = (t * 1.8 + hash(i)) % 1; fill(c, box(x + (hash(i + 3) - .5) * 220 * u, y + u * u * 260 - u * 60, 10 + hash(i) * 12, 7, 3), '#e8c48a', 1 - u); } }
function roKnife(c, x, y, a) {
  c.save(); c.translate(x, y); c.rotate(a);
  cel(c, smooth([[0, 0, 1], [26, -40], [30, -150, 1], [-4, -150, 1], [-8, -50]]), { base: '#d6dde0', shade: '#7c878d', light: [-.7, -.6], depth: 14, lw: 4 });
  cel(c, box(-12, -290, 50, 142, 18), { base: '#4a2a14', shade: '#221006', light: [-.7, -.6], depth: 16, lw: 5 });
  cel(c, smooth([[36, -286, 1], [520, -600], [1060, -900, 1], [1180, -700, 1], [620, -400], [92, -180, 1]]), { base: '#5b2d45', shade: '#35172a', light: [-.7, -.6], depth: 50, lw: 6 });
  cel(c, smooth([[30, -300, 1], [112, -352, 1], [178, -240, 1], [96, -170, 1]]), { base: '#f1ebdd', shade: '#b5ac98', light: [-.7, -.6], depth: 20, lw: 5 });
  hand(c, [14, -220], Math.PI * .9, 'fist', { light: [-.7, -.6] }, 3.2);
  c.restore();
}
function roCutCross(c, x, y, r, u, color = '#44200a') {
  const a = clamp(u * 2), b = clamp(u * 2 - 1);
  if (a > 0) { line(c, [[x + 5, y - r + 6], [x + 5, y - r + 2 * r * a + 6]], '#fbe3b4', r * .34, 1, false); line(c, [[x, y - r], [x, y - r + 2 * r * a]], color, r * .34, 1, false); }
  if (b > 0) { line(c, [[x - r * .8 + 5, y - r * .25 + 6], [x - r * .8 + 1.6 * r * b + 5, y - r * .25 + 6]], '#fbe3b4', r * .34, 1, false); line(c, [[x - r * .8, y - r * .25], [x - r * .8 + 1.6 * r * b, y - r * .25]], color, r * .34, 1, false); }
}
// ---- the coast, drawn as an original chart ---------------------------------
function roMapDraw(c, t, o = {}) {
  c.fillStyle = vgrad(c, -200, 2100, [[0, '#2d6076'], [1, '#14333f']]); c.fillRect(-900, -600, 2900, 3200);
  for (let i = 0; i < 70; i++) { const x = hash(i) * 1500 - 200 + Math.sin(t + i) * 8, y = hash(i + 8) * 1900; line(c, [[x, y], [x + 18, y - 7], [x + 36, y]], '#8fc0c8', 3, .35); }
  const land = pts => cel(c, smooth(pts), { base: '#dcc38c', shade: '#a88a52', light: [-.5, -.8], depth: 18, lw: 5 });
  land([[-900, -600, 1], [540, -600, 1], [470, 120], [530, 250], [380, 330], [520, 420], [420, 520], [360, 640], [470, 720], [330, 780], [420, 880], [520, 960], [400, 1050], [480, 1180], [330, 1250], [260, 1360], [120, 1420], [-100, 1560], [-900, 1800, 1]]);
  for (let i = 0; i < 34; i++) { const x = -60 + hash(i + 2) * 380, y = 120 + hash(i + 12) * 1100; fill(c, poly([[x - 20, y + 16], [x, y - 24], [x + 20, y + 16]]), '#5f7a44', .9); }
  // barrier islands
  land([[610, -40], [660, 90], [700, 250], [736, 400, 1], [706, 396], [660, 250], [622, 96]]);
  land([[742, 430, 1], [790, 580], [820, 730], [850, 880, 1], [822, 884], [784, 730], [752, 584], [718, 440]]);
  const cro = smooth([[852, 905, 1], [884, 1010], [900, 1096], [868, 1130], [780, 1140], [690, 1180], [610, 1230, 1], [604, 1200], [680, 1146], [766, 1106], [846, 1080], [850, 1010], [826, 914]]);
  const hot = o.cro || 0;
  if (hot > 0) glow(c, 800, 1110, 330, '255,190,70', .55 * hot, 'source-over');
  cel(c, cro, { base: hot > .5 ? '#ffc04d' : '#dcc38c', shade: hot > .5 ? '#b97a16' : '#a88a52', light: [-.5, -.8], depth: 16, lw: 5 });
  land([[600, 540], [640, 570], [652, 640], [628, 712], [596, 690], [582, 612]]);
  const pin = o.pin === undefined ? 1 : o.pin;
  if (pin > 0) { const py = 590 - (1 - pin) * 120; cel(c, smooth([[618, py + 20, 1], [578, py - 40], [586, py - 84], [618, py - 98], [650, py - 84], [658, py - 40]]), { base: '#c9302c', shade: '#7a1410', light: [-.6, -.7], depth: 16, lw: 5 }); fill(c, circle(618, py - 54, 15), '#fff2d8'); }
}
function roLabel(c, a, x, y, text, size = 54, color = '#f6efe0') {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.font = `${size}px Anton`; c.lineJoin = 'round'; c.lineWidth = size * .22; c.strokeStyle = 'rgba(8,10,14,.92)'; c.strokeText(text, x, y); c.fillStyle = color; c.fillText(text, x, y); c.restore();
}
function roScrim(c, a = 1) { c.save(); c.globalAlpha = a; c.fillStyle = vgrad(c, 0, 620, [[0, 'rgba(6,5,12,.95)'], [.65, 'rgba(6,5,12,.82)'], [1, 'rgba(6,5,12,0)']]); c.fillRect(0, 0, W, 620); c.restore(); }
const puff = (c, x, y, r, rgb, a) => glow(c, x, y, r * 1.7, rgb, a * 1.6, 'source-over');
const roTalk = (t, a = 0, b = 99) => t > a && t < b ? .12 + .38 * Math.abs(Math.sin(t * 13)) : 0;
const roPop = (t, at, len = .3) => easeOut(seg(t, at, at + len));

// ---- shots ------------------------------------------------------------------
const ROFOLK = [[150, 1330, .52, 'planter', 1], [330, 1300, .48, 'goodwife', 1], [930, 1330, .52, 'planter3', -1], [760, 1300, .48, 'eleanor', -1], [250, 1480, .64, 'planter2', 1], [850, 1490, .64, 'goodwife', -1], [540, 1290, .46, 'white', 1]];
function roTitle(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 1120, 1.12], [d, 540, 1080, 1.28]]);
  roClearing(c, cam, t, { mood: 'dusk', hz: 1100, cloudA: .4 }, () => {
    roHouse(c, 200, 1180, .62, FIRELIT, true); roHouse(c, 890, 1170, .58, FIRELIT, true);
    ROFOLK.forEach(([x, y, s, o, f], i) => {
      const a = 1 - ease(seg(t, .35 + i * (d - .9) / 8, .75 + i * (d - .9) / 8));
      roFade(c, a, g => roFig(g, t, x, y, s, o, f, {}, FIRELIT));
      if (a < 1 && a > 0) for (let k = 0; k < 10; k++) fill(c, circle(x + (hash(k + i) - .5) * 120, y - hash(k + i * 7) * 600 * s - (1 - a) * 90, 4), '#ffd9a0', a);
    });
    roFlames(c, 540, 1470, .8, t);
  });
  roScrim(c); shade(c, .3);
  titleCard(c, t, T.p.title, T.p.subtitle);
}
function roPostScene(c, cam, t, o = {}) {
  softLayer(c, cam, .4, 5, g => { g.fillStyle = vgrad(g, -200, 1900, [[0, '#08142a'], [1, '#244050']]); g.fillRect(-1400, -1000, 3900, 3900); roTreeLine(g, t, 1500, 1.5, 6, ['#142a30', '#081418'], [-.4, -.9], 61); }, .4);
  layer(c, cam, 1, () => { roBark(c, 540, o.w || 760, -500, 2500, 7); roPanel(c, 540, o.py || 940, o.pw || 660, o.ph || 330, 3); if (o.draw) o.draw(); });
  lensMotes(c, t, '255,200,130', 12, .3);
}
function roTease(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 940, 1.35], [d, 540, 940, 1.02]], easeOut);
  roPostScene(c, cam, t, { draw: () => { roCarved(c, 'CROATOAN', 540, 945, 138, () => 1, 580); } });
  // only a lantern's circle shows, sliding on to the first letters
  const x = lerp(1000, 300, ease(seg(t, .05, d))), y = 930 + Math.sin(t * 2) * 20;
  const g = c.createRadialGradient(x, y, 50, x, y, 290); g.addColorStop(0, 'rgba(3,5,10,0)'); g.addColorStop(1, 'rgba(3,5,10,.985)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  glow(c, x, y, 330, '255,170,70', .2 * flicker(t));
  chip(c, roPop(t, T.at('word') - .1), 'ONE WORD', '#ffc04d', 330, 128);
}
function roShips(c, t, d, T) {
  const cam = camKeys(t, [[0, 380, 960, 1.28], [d, 600, 990, 1.06]]);
  roBeach(c, cam, t, { mood: 'dawn', hz: 960, shore: 1500, sun: [780, 880, 64] }, null, m => {
    roTreeLine(c, t, 985, .22, 16, m.far, m.look.light, 8, 660, 1500);
    c.fillStyle = m.far[1]; c.fill(smooth([[560, 1030, 1], [700, 975], [900, 966], [1100, 975], [1700, 955], [1700, 1050, 1], [900, 1044]]));
    roShip(c, 250 + t * 60, 1180, .62, t, { look: m.look }); roShip(c, -120 + t * 46, 1060, .34, t + 2, { look: m.look });
  });
  shade(c, .3);
  chip(c, roPop(t, T.at('fifteen') - .15), 'THE YEAR 1587', '#ffc04d', 320, 112);
}
function roLanding(c, t, d, T) {
  const cam = camKeys(t, [[0, 640, 1190, 1.28], [d, 480, 1170, 1.08]]);
  roBeach(c, cam, t, { mood: 'day', hz: 900, shore: 1190, sun: [180, 360, 54] }, m => {
    roBoat(c, 900, 1240, .8, t, m.look);
    gWalker(c, t, 760 - t * 70, 1400, .58, 'planter', 0, m.look, -1, { held: (k, at) => gBag(k, at[0], at[1] + 96, .8, m.look, false) });
    gWalker(c, t, 520 - t * 60, 1470, .64, 'eleanor', .4, m.look, -1);
    gWalker(c, t, 330 - t * 50, 1540, .72, 'planter3', .2, m.look, -1, { held: (k, at) => gBag(k, at[0], at[1] + 96, .8, m.look, false) });
    roFig(c, t, 960, 1500, .66, 'planter2', -1, { handF: [110, -400] }, m.look);
  }, m => roShip(c, 250, 1050, .5, t, { look: m.look }));
  shade(c, .32);
  chip(c, roPop(t, T.at('Roanoke') - .15), 'ROANOKE ISLAND', '#ffc04d', 310, 104);
}
const roHighCloud = (c, cam, t) => layer(c, cam, 1.35, () => clouds(c, t + 20, { y: 260, h: 1500, n: 6, scale: 1.15, color: '232,242,246', key: 'roChart', alpha: .3, speed: 52, seed: 11 }));
function roMap(c, t, d, T) {
  const cam = camKeys(t, [[0, 600, 640, 1.9], [d, 560, 860, 1.06]], easeOut);
  layer(c, cam, 1, () => {
    roMapDraw(c, t, { pin: roPop(t, .15, .35) });
    roLabel(c, roPop(t, .35), 392, 600, 'ROANOKE ISLAND', 50, '#ffe08a');
    roLabel(c, roPop(t, T.at('North') - .1), 290, 930, 'NORTH', 80); roLabel(c, roPop(t, T.at('North')), 290, 1030, 'CAROLINA', 80);
    roLabel(c, roPop(t, .6), 920, 520, 'ATLANTIC', 40, '#bfe4ea');
  });
  roHighCloud(c, cam, t);
  shade(c, .3);
  chip(c, roPop(t, .2), 'ON TODAY’S MAP', '#ffc04d', 300, 88);
}
function roBaby(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 1240, 1.34], [d, 520, 1180, 1.12]]);
  softLayer(c, cam, .5, 1.6, g => {
    g.fillStyle = vgrad(g, -200, 1600, [[0, '#1c0d08'], [1, '#5a301a']]); g.fillRect(-1400, -1000, 3900, 3900);
    for (let x = -300; x < 1500; x += 150) line(g, [[x, -300], [x + 6, 1500]], '#2a150a', 22, 1, false);
    line(g, [[-400, 520], [1500, 530]], '#241108', 36, 1, false);
    const win = box(110, 640, 230, 290, 100); g.fillStyle = vgrad(g, 640, 930, [[0, '#0a1434'], [1, '#34508a']]); g.fill(win); g.save(); g.clip(win); stars(g, t, .9, 1000); g.restore(); g.save(); g.strokeStyle = '#1c0c06'; g.lineWidth = 24; g.stroke(win); g.restore();
  });
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, 1430, 2300, [[0, '#4a2814'], [1, '#140904']]); c.fillRect(-900, 1430, 2900, 1200);
    roFig(c, t, 270, 1580, .84, 'white', 1, { lean: .1, head: { smile: 1, ly: .4, lx: .6, brow: .4, open: blink(t) } }, FIRELIT);
    puppet(c, 700, 1580, .9, { handF: [112, -452], handB: [150, -430], handKindF: 'open', head: { smile: 1, ly: .6, lx: .3, rot: .13, open: blink(t + 1.3) }, calm: true }, 'eleanor', FIRELIT, -1);
    // the swaddled child
    const bx = 586, by = 1178 + Math.sin(t * 1.8) * 5;
    cel(c, smooth([[bx - 92, by - 6], [bx - 50, by - 50], [bx + 30, by - 44], [bx + 96, by + 2], [bx + 60, by + 40], [bx - 30, by + 46], [bx - 82, by + 28]]), { base: '#f4ecdc', shade: '#b9ac92', ...FIRELIT, depth: 24, lw: 5 });
    cel(c, circle(bx - 44, by - 12, 33), { base: PALE[0], shade: PALE[1], ...FIRELIT, depth: 10, lw: 4 });
    for (const ex of [-57, -35]) line(c, [[bx + ex - 7, by - 15], [bx + ex, by - 11], [bx + ex + 7, by - 15]], '#4a2019', 3);
    line(c, [[bx - 52, by + 2], [bx - 44, by + 6], [bx - 36, by + 2]], '#8a4b3b', 3);
    line(c, [[bx - 12, by - 40], [bx + 4, by + 40]], '#c9b998', 6); line(c, [[bx + 36, by - 28], [bx + 50, by + 34]], '#c9b998', 6);
    hand(c, [bx + 20, by + 44], .1, 'fist', FIRELIT, .9);
    roFlames(c, 930, 1560, .62, t);
  });
  shade(c, .42);
  familyTag(c, t - T.at('Virginia') + .15, 'VIRGINIA DARE', 'Born August 18, 1587', '#ffc04d', 320);
}
function roSail(c, t, d, T) {
  const cam = camKeys(t, [[0, 420, 1220, 1.26], [d, 640, 1170, 1.08]]);
  roBeach(c, cam, t, { mood: 'dusk', hz: 930, shore: 1200, sun: [820, 840, 66] }, m => {
    roFig(c, t, 120, 1480, .6, 'eleanor', 1, { handF: [120, -640 + Math.sin(t * 5) * 30], handKindF: 'open', head: { worry: .6, lx: .7, open: blink(t) } }, m.look);
    roFig(c, t, 280, 1420, .52, 'planter', 1, { handF: [90, -610 + Math.sin(t * 5 + 2) * 26], handKindF: 'open' }, m.look);
    gWalker(c, t, 520 + t * 56, 1520, .78, 'white', 0, m.look);
    roBoat(c, 1010, 1300, .66, t, m.look);
  }, m => roShip(c, 800 + t * 14, 1060, .46, t, { look: m.look }));
  shade(c, .34);
  chip(c, roPop(t, T.at('sails') - .15), 'BACK FOR SUPPLIES', '#ffc04d', 310, 90);
}
function roPact(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 1260, 1.1], [d, 480, 1220, 1.28]]);
  roClearing(c, cam, t, { mood: 'dusk', hz: 1080 }, m => {
    roPalisade(c, -300, 1400, 1210, 330, m.look, 4);
    roFig(c, t, 140, 1470, .66, 'planter', 1, { head: { lx: .7, open: blink(t) } }, m.look);
    roFig(c, t, 940, 1480, .66, 'goodwife', -1, { head: { lx: .7, open: blink(t + 1) } }, m.look);
    roFig(c, t, 760, 1420, .58, 'planter3', -1, { head: { brow: .4, lx: .7, open: blink(t + 2) } }, m.look);
    puppet(c, 450, 1560, .86, { handF: [150, -520 + Math.sin(t * 3) * 14], handKindF: 'open', head: { mouth: roTalk(t, .2, d), brow: .3, lx: .5, open: blink(t) }, calm: true }, 'white', m.look);
    roFlames(c, 640, 1590, .46, t);
  });
  shade(c, .42);
  chip(c, roPop(t, T.at('code') - .15), 'THE SECRET CODE', '#ffc04d', 310, 100);
}
function roCarveScene(c, cam, t, word, cross) {
  roPostScene(c, cam, t, { w: 900, py: 940, pw: 780, ph: 640, draw: () => {
    const tip = roCarved(c, word.text, 540, 1090, 160, word.at);
    if (cross > 0) { glow(c, 540, 800, 260, '255,90,60', .42 * cross, 'source-over'); roCutCross(c, 540, 800, 118, cross, '#6a140c'); }
    const k = cross > 0 && cross < 1 ? [540, 700 + cross * 240] : tip;
    if (k) { roChips(c, t, k[0], k[1]); roKnife(c, k[0] + Math.sin(t * 30) * 5, k[1], .75); }
  } });
}
function roCarve(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 960, 1.0], [d, 540, 1000, 1.14]]);
  const from = T.at('carve') - .5, per = Math.max(.12, (d - from - .15) / 5);
  roCarveScene(c, cam, t, { text: 'PLACE', at: i => seg(t, from + i * per, from + (i + 1) * per) }, 0);
  shade(c, .3);
  chip(c, roPop(t, .15), 'IF YOU MOVE', '#ffc04d', 330, 112);
}
function roCrossShot(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 960, 1.12], [d, 540, 860, 1.22]], easeOut);
  const at = T.at('add') - .1;
  roCarveScene(c, cam, t, { text: 'PLACE', at: () => 1 }, ease(seg(t, at, at + .8)));
  shade(c, .3);
  chip(c, roPop(t, T.at('danger') - .1), 'IN DANGER? A CROSS', '#ff6a4c', 330, 90);
}
function roArmada(c, t, d) {
  const cam = camKeys(t, [[0, 340, 960, 1.2], [d, 700, 990, 1.12]]);
  roBeach(c, cam, t, { mood: 'grey', hz: 940, shore: 2300, cloud: '40,44,52', cloudA: .85, cloudN: 12 }, null, m => {
    for (const [x, y, s, f] of [[160, 1010, .24, 1], [560, 990, .2, -1], [920, 1020, .27, -1]]) roShip(c, x + t * 16 * f, y, s, t + x, { look: m.look, facing: f, spain: true });
    roShip(c, 220 + t * 40, 1330, .6, t, { look: m.look, roll: .05 }); roShip(c, 940 - t * 40, 1240, .5, t + 3, { look: m.look, roll: .05, facing: -1, spain: true });
    for (const [x, y, at] of [[470, 1250, .15], [740, 1180, .55], [420, 1270, 1.0], [790, 1170, 1.3]]) { const u = t - at; if (u > 0 && u < 1) { if (u < .16) { glow(c, x, y, 260, '255,200,90', 1 - u * 5); fill(c, circle(x, y, 26), '#fff0b8'); } for (let i = 0; i < 6; i++) puff(c, x + (hash(i) - .5) * 220 * u, y - u * 130 * hash(i + 3), 28 + u * 90 * hash(i + 5), '222,220,212', .7 * (1 - u)); } }
  });
  shade(c, .36);
  chip(c, roPop(t, .2), 'WAR WITH SPAIN', '#ff8a5c', 320, 108);
}
function roYears(c, t, d) {
  gBackdrop(c, camKeys(t, [[0, 540, 960, 1], [d, 540, 960, 1.06]]), t, '#120a14', '#3a2030');
  const years = ['1587', '1588', '1589', '1590'], step = Math.max(.22, (d - .5) / 3), i = Math.min(3, Math.floor(t / step)), u = i < 3 ? seg(t, i * step + step * .55, (i + 1) * step) : 0;
  const page = (year, fall) => {
    c.save(); c.translate(540 + fall * 380, 940 + fall * fall * 900); c.rotate(fall * .9);
    cel(c, box(-330, -330, 660, 640, 36), { base: '#efe1bc', shade: '#b59a68', light: [-.5, -.8], depth: 34, lw: 7 });
    cel(c, box(-330, -330, 660, 150, 36), { base: '#9a2f26', shade: '#5c140e', light: [-.5, -.8], depth: 20, lw: 6 });
    for (const x of [-200, 200]) { fill(c, circle(x, -256, 26), '#2a120a'); line(c, [[x, -256], [x, -380]], '#c9b48a', 20, 1, false); }
    c.textAlign = 'center'; c.fillStyle = '#38200e'; c.font = '300px Anton'; c.fillText(year, 0, 180);
    c.restore();
  };
  page(years[Math.min(3, i + 1)], 0);
  page(years[i], u);
  shade(c, .3);
  chip(c, roPop(t, .2), 'THREE YEARS', '#ffc04d', 330, 112);
}
function roNightIsle(c, cam, t, draw) {
  roBeach(c, cam, t, { mood: 'night', hz: 960, shore: 2300, stars: .9, moon: [180, 430, 40], cloud: '30,44,76' }, null, m => {
    fogBank(c, t, 1030, '120,150,200', .16, 18);
    glow(c, 780, 900, 420, '255,130,40', .55 * flicker(t));
    for (let i = 0; i < 9; i++) { const u = (t * .16 + i / 9) % 1; puff(c, 780 + Math.sin(u * 6 + i) * 40 + u * 120, 900 - u * 560, 30 + u * 96, '150,160,186', .26 * (1 - u)); }
    c.fillStyle = m.pine[1]; c.fill(smooth([[250, 1000, 1], [430, 940], [640, 925], [900, 935], [1160, 915], [1500, 950], [1500, 1010, 1], [250, 1010, 1]]));
    roTreeLine(c, t, 975, .2, 22, m.pine, m.look.light, 19, 320, 1480);
    fill(c, circle(780, 925, 9), '#ffd27a'); glow(c, 780, 925, 90, '255,170,70', .9);
    for (let i = 0; i < 12; i++) { const y = 1000 + i * 26; line(c, [[780 + Math.sin(t * 3 + i * 1.7) * 24 - 26 - i * 3, y], [780 + Math.sin(t * 3 + i * 1.7) * 24 + 26 + i * 3, y]], '#ffa348', 6, .55 * (1 - i / 13), false); }
    if (draw) draw(m);
  });
}
function roFire(c, t, d, T) {
  const cam = camKeys(t, [[0, 520, 1000, 1.02], [d, 700, 920, 1.42]]);
  roNightIsle(c, cam, t, m => roShip(c, 170, 1220, .44, t, { look: m.look, lit: true }));
  shade(c, .3);
  chip(c, roPop(t, .2), 'AUGUST 1590', '#ffc04d', 320, 112);
}
function roTrumpet(c, t, d) {
  const cam = camKeys(t, [[0, 440, 1190, 1.26], [d, 560, 1170, 1.14]]);
  roNightIsle(c, cam, t, () => {
    const look = { light: [.7, -.6], rim: '#ffb464', rimW: 6, drop: 10 };
    puppet(c, 190, 1500, .66, { handF: [90, -420], head: { worry: .6, lx: .7, open: blink(t) }, calm: true }, 'white', look);
    puppet(c, 500, 1500, .72, { handF: [196, -606], handB: [120, -590], head: { brow: .4, lx: .6, mouth: .1, open: .35 }, calm: true }, 'planter2', look);
    // the trumpet and its call
    const mx = 500 + 40 * .72, my = 1500 - 628 * .72;
    cel(c, poly([[mx, my - 8], [mx + 210, my - 16], [mx + 290, my - 62], [mx + 290, my + 52], [mx + 210, my + 12], [mx, my + 6]]), { base: '#e8b440', shade: '#93660f', light: [-.4, -.9], depth: 14, lw: 5 });
    hand(c, [500 + 150 * .72, 1500 - 606 * .72 + 18], -.2, 'fist', look, .8);
    for (let i = 0; i < 4; i++) { const u = (t * 1.5 + i / 4) % 1; c.save(); c.strokeStyle = '#ffe0a0'; c.globalAlpha = .8 * (1 - u); c.lineWidth = 11 * (1 - u) + 2; c.beginPath(); c.arc(mx + 290, my - 5, 40 + u * 260, -.7, .7); c.stroke(); c.restore(); }
    roBoat(c, 380, 1500, 1.3, t, look);
  });
  shade(c, .34);
}
function roSilence(c, t, d, T) {
  const cam = camKeys(t, [[0, 560, 1060, 1.3], [d, 520, 1000, 1.04]], easeOut);
  roClearing(c, cam, t, { mood: 'night', hz: 1120, stars: .6, cloud: '30,44,76' }, () => {
    glow(c, 540, 1300, 360, '255,120,40', .3);
    for (let i = 0; i < 16; i++) { fill(c, circle(470 + hash(i) * 150, 1330 + hash(i + 5) * 50, 5 + hash(i + 2) * 8), '#ff8a30', .4 + .6 * noise(t * 3 + i)); }
    for (const a of [-.3, .25]) { c.save(); c.translate(540, 1360); c.rotate(a); cel(c, box(-110, -16, 220, 32, 12), { base: '#22160e', shade: '#0a0603', light: [0, -1], depth: 10, lw: 4 }); c.restore(); }
    for (let i = 0; i < 8; i++) { const u = (t * .22 + i / 8) % 1; puff(c, 540 + Math.sin(u * 7 + i) * 50, 1320 - u * 520, 18 + u * 60, '164,176,198', .24 * (1 - u)); }
  });
  for (let i = 0; i < 14; i++) fill(c, circle(80 + hash(i + 1) * 920 + Math.sin(t * 1.4 + i) * 40, 760 + hash(i + 6) * 620 + Math.cos(t + i * 2) * 30, 4), '#e8ffa8', noise(t * 2 + i * 3));
  shade(c, .4);
  chip(c, roPop(t, T.at('answers') - .15), 'NO ANSWER', '#ff6a4c', 330, 124);
}
function roBirthday(c, t, d, T) {
  const cam = camKeys(t, [[0, 440, 1220, 1.34], [d, 600, 1180, 1.1]]);
  roBeach(c, cam, t, { mood: 'dawn', hz: 940, shore: 1210, sun: [230, 860, 66] }, m => {
    roBoat(c, 150, 1270, .62, t, m.look);
    gWalker(c, t, 360 + t * 90, 1540, .86, 'white', 0, m.look, 1);
    gWalker(c, t, 130 + t * 70, 1450, .62, 'planter2', .5, m.look, 1);
  }, m => roShip(c, 880, 1040, .34, t, { look: m.look }));
  shade(c, .34);
  familyTag(c, t - .3, 'AUGUST 18, 1590', 'Virginia’s third birthday', '#ffc04d', 320);
}
function roGone(c, t, d, T) {
  const cam = camKeys(t, [[0, 380, 1190, 1.45], [d, 560, 1100, 1.0]], easeOut);
  roClearing(c, cam, t, { mood: 'grey', hz: 1040, cloud: '200,204,204' }, m => {
    roPalisade(c, -420, 1520, 1150, 250, m.look, 9);
    // only post holes and grass where the houses stood
    for (const [x, y, w] of [[250, 1300, 190], [760, 1270, 170], [820, 1520, 220]]) {
      c.save(); c.setLineDash([26, 20]); c.strokeStyle = '#f4ead0'; c.lineWidth = 7; c.globalAlpha = .75 * roPop(t, T.at('houses') - .1, .5); c.stroke(poly([[x - w, y], [x - w * .62, y - w * .42], [x + w, y - w * .42], [x + w * .62, y]])); c.stroke(poly([[x - w * .8, y - 20], [x - w * .6, y - w * 1.4], [x, y - w * 1.9], [x + w * .6, y - w * 1.4], [x + w * .8, y - 20]], false)); c.restore();
      for (const [px, py] of [[x - w, y], [x - w * .62, y - w * .42], [x + w, y - w * .42], [x + w * .62, y]]) fill(c, oval(px, py, 18, 9), '#2c2014');
    }
    tufts(c, t, 1260, -200, 1300, 40, '#4e6638', 5); tufts(c, t, 1520, -200, 1300, 26, '#41582e', 25);
    puppet(c, 460, 1500, .78, { handF: [-30, -330], head: { worry: .9, brow: .5, lx: Math.sin(t * 1.8) * .8, mouth: .12, open: blink(t) }, calm: true }, 'white', m.look);
  });
  shade(c, .34);
  chip(c, roPop(t, T.at('gone') - .2), 'THE HOUSES ARE GONE', '#ff8a5c', 320, 84);
}
function roTree(c, t, d) {
  const cam = camKeys(t, [[0, 460, 1315, 1.05], [d, 700, 1225, 1.55]]);
  roClearing(c, cam, t, { mood: 'grey', hz: 1060, cloud: '200,204,204' }, m => {
    c.save(); c.translate(770, 1420); roBark(c, 0, 230, -1500, 20, 41); c.restore();
    roPanel(c, 770, 940, 160, 100, 12); roCarved(c, 'CRO', 770, 944, 66, () => 1);
    tufts(c, t, 1380, 600, 960, 18, '#4e6638', 8);
    gWalker(c, t, 250 + t * 120, 1520, .8, 'white', 0, m.look, 1);
  });
  shade(c, .36);
}
function roLetters(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 940, 1.08], [d, 540, 940, 1.24]]);
  const at = [T.at('C') - .12, T.at('R') - .12, T.at('O') - .12];
  roPostScene(c, cam, t, { w: 880, pw: 720, ph: 420, draw: () => { const tip = roCarved(c, 'CRO', 540, 945, 300, i => seg(t, at[i], at[i] + .28)); if (tip) roChips(c, t, tip[0], tip[1]); } });
  shade(c, .34);
  chip(c, roPop(t, .15), 'THREE LETTERS', '#ffc04d', 330, 104);
}
function roPost(c, t, d) {
  const cam = camKeys(t, [[0, 540, 1320, 1.0], [d, 600, 1180, 1.32]]);
  roClearing(c, cam, t, { mood: 'grey', hz: 1060, cloud: '200,204,204' }, m => {
    roPalisade(c, -400, 520, 1260, 380, m.look, 21, 66); roPalisade(c, 800, 1500, 1260, 380, m.look, 33, 66);
    roBark(c, 660, 340, 420, 1330, 55); roPanel(c, 660, 900, 300, 150, 18);
    roCarved(c, 'CROATOAN', 660, 903, 66, () => 1, 262); glow(c, 660, 900, 220, '255,220,150', .22 * flicker(t));
    tufts(c, t, 1310, 480, 860, 16, '#4e6638', 14);
    gWalker(c, t, 280 + t * 76, 1500, .74, 'white', .3, m.look, 1);
  });
  shade(c, .34);
}
function roWord(c, t, d) {
  const cam = camKeys(t, [[0, 540, 940, 1.22], [d, 540, 940, 1.02]], easeOut), per = Math.min(.1, d * .6 / 8);
  roPostScene(c, cam, t, { w: 1040, pw: 920, ph: 440, draw: () => { const tip = roCarved(c, 'CROATOAN', 540, 945, 186, i => seg(t, .02 + i * per, .02 + i * per + .2), 750); if (tip) roChips(c, t, tip[0], tip[1]); } });
  glow(c, 540, 940, 520, '255,190,90', .22 * flicker(t));
  shade(c, .3);
}
function roNoCross(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 940, 1.02], [d, 540, 820, 1.1]]);
  roPostScene(c, cam, t, { w: 1040, py: 880, pw: 920, ph: 800, draw: () => {
    roCarved(c, 'CROATOAN', 540, 1080, 186, () => 1, 790);
    const a = roPop(t, T.at('no') - .1, .35);
    c.save(); c.globalAlpha = a * (.65 + .35 * Math.sin(t * 8)); c.setLineDash([24, 18]); c.strokeStyle = '#8a1c10'; c.lineWidth = 9;
    c.stroke(poly([[505, 590], [575, 590], [575, 670], [660, 670], [660, 740], [575, 740], [575, 880], [505, 880], [505, 740], [420, 740], [420, 670], [505, 670]])); c.restore();
  } });
  shade(c, .32);
  chip(c, roPop(t, T.at('cross') - .15), 'NO CROSS', '#ffc04d', 330, 140);
}
function roIsland(c, t, d, T) {
  const cam = camKeys(t, [[0, 640, 720, 1.6], [d, 690, 890, 1.24]]);
  layer(c, cam, 1, () => {
    const u = ease(seg(t, .2, d * .62));
    roMapDraw(c, t, { cro: seg(u, .75, 1) });
    c.save(); c.setLineDash([22, 18]); c.lineCap = 'round';
    const pts = [[628, 600], [700, 680], [730, 800], [760, 930], [790, 1040], [790, 1112]], n = Math.max(1, Math.floor(u * (pts.length - 1)) + 1), k = u * (pts.length - 1) - (n - 1);
    const shown = pts.slice(0, n); if (n < pts.length) shown.push([lerp(pts[n - 1][0], pts[n][0], k), lerp(pts[n - 1][1], pts[n][1], k)]);
    c.strokeStyle = '#2a0c06'; c.lineWidth = 18; c.stroke(poly(shown, false)); c.strokeStyle = '#ff6a4c'; c.lineWidth = 10; c.stroke(poly(shown, false)); c.restore();
    roLabel(c, 1, 500, 590, 'ROANOKE', 44);
    roLabel(c, seg(u, .75, 1), 520, 1080, 'CROATOAN', 76, '#ffe08a'); roLabel(c, roPop(t, T.at('friends') - .2), 520, 1146, 'HOME TO FRIENDS', 40);
  });
  roHighCloud(c, cam, t);
  shade(c, .3);
  chip(c, roPop(t, T.at('nearby') - .2), 'AN ISLAND NEARBY', '#ffc04d', 300, 92);
}
function roHope(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 920, 1.04], [d, 540, 880, 1.24]], easeOut);
  roBeach(c, cam, t, { mood: 'dawn', hz: 1000, shore: 1340, sun: [800, 760, 86] }, null, null);
  layer(c, cam, 1, () => {
    const u = ease(seg(t, .1, d));
    puppet(c, 470, 2240, 1.98, { head: { smile: lerp(.2, 1.4, u), brow: .5, lx: .7, ly: -.2, rot: -.05, open: blink(t + .4) }, calm: true }, 'white', { light: [.8, -.5], rim: '#ffd090', rimW: 8, drop: 10 });
    glow(c, 760, 760, 620, '255,210,130', .25 * u);
  });
  shade(c, .4);
  chip(c, roPop(t, T.at('hope') - .15), 'HOPE', '#ffc04d', 330, 140);
}
function roStormSea(c, cam, t, flash, subject) {
  seascape(c, cam, t, { island: false, rough: 2.1, flash, boltX: 830, sky: { top: '#030812', mid: '#122434', low: '#35505c' }, clouds: { y: 20, h: 700, n: 15, color: '8,16,26' }, subject });
}
function roStorm(c, t, d) {
  const cam = camKeys(t, [[0, 540, 1100, 1.2], [d, 540, 1060, 1.04]]), fl = Math.max(flashAt(t, .12), flashAt(t, 1.35));
  roStormSea(c, cam, t * 1.4, fl, () => roShip(c, 520 + Math.sin(t * 2) * 60, 1290 + Math.sin(t * 3.1) * 50, .84, t, { look: RO.night.look, roll: .17 }));
  rain(c, t, { n: 300, alpha: .34 });
  fill(c, box(0, 0, W, H), '#dcecff', .22 * fl);
  shade(c, .3);
  chip(c, roPop(t, .35), 'A STORM', '#ff8a5c', 330, 130);
}
function roAway(c, t, d, T) {
  const cam = camKeys(t, [[0, 520, 1040, 1.2], [d, 640, 1010, 1.0]]);
  roStormSea(c, cam, t + 7, flashAt(t, .5), () => {
    c.fillStyle = '#071218'; const s = lerp(1, .55, ease(t / d));
    c.save(); c.translate(130, 1135); c.scale(s, s); c.globalAlpha = lerp(.95, .35, ease(t / d)); c.fill(smooth([[-420, 40, 1], [-250, -30], [0, -54], [260, -36], [420, 40, 1]])); roTreeLine(c, t, -20, .2, 14, RO.night.pine, [-.4, -.9], 3, -300, 300); c.restore();
    roShip(c, 560 + t * 90, 1290, .72, t, { look: RO.night.look, roll: .11 });
  });
  rain(c, t, { n: 260, alpha: .3 });
  shade(c, .34);
  chip(c, roPop(t, T.at('never') - .15), 'HE NEVER GETS THERE', '#ff6a4c', 320, 84);
}
function roLonghouse(c, x, y, s, look) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const p = smooth([[-230, 0, 1], [-226, -150], [-130, -244], [0, -266], [130, -244], [226, -150], [230, 0, 1]]);
  cel(c, p, { base: '#9a7848', shade: '#574021', ...look, depth: 40, lw: 5 });
  c.save(); c.clip(p); for (let i = -4; i <= 4; i++) line(c, [[i * 52, 0], [i * 50, -150], [i * 30, -270]], '#4a3418', 6, .75); for (const yy of [-80, -170]) line(c, [[-240, yy], [0, yy - 22], [240, yy]], '#c2a06a', 7, .7); c.restore();
  fill(c, box(-40, -120, 80, 124, 36), '#ffbe62', .9);
  c.restore();
}
// one flat shape, no features
function roSil(c, color, draw) {
  roSheet = roSheet || sheet();
  const g = roSheet.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.setTransform(c.getTransform()); draw(g);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(roSheet, 0, 0); c.restore();
}
function roTheory(c, t, d) {
  const cam = camKeys(t, [[0, 460, 1180, 1.24], [d, 600, 1150, 1.08]]);
  roBeach(c, cam, t, { mood: 'dusk', hz: 880, shore: 1130, sun: [880, 780, 58] }, m => {
    roLonghouse(c, 150, 1250, .8, FIRELIT); roLonghouse(c, 930, 1230, .74, FIRELIT); roLonghouse(c, 560, 1190, .48, FIRELIT);
    roSil(c, '#24121a', g => {
      person(g, t, 790, 1390, .46, 'shade', -1, { handF: [120, -470], handKindF: 'open' }, FIRELIT);
      person(g, t, 960, 1440, .52, 'shade', -1, {}, FIRELIT);
    });
    roFlames(c, 650, 1440, .64, t);
    gWalker(c, t, 340 + t * 44, 1470, .6, 'eleanor', .4, FIRELIT, 1);
    gWalker(c, t, 120 + t * 50, 1520, .66, 'planter', 0, FIRELIT, 1, { held: (k, at) => gBag(k, at[0], at[1] + 96, .8, FIRELIT, false) });
  }, null);
  shade(c, .36);
  theoryTag(c, roPop(t, .3));
  chip(c, roPop(t, .5), 'A NEW HOME?', '#ffc04d', 470, 96);
}
function roUnproven(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 940, 1.14], [d, 540, 960, 1.0]], easeOut);
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, -200, 2100, [[0, '#a97c4c'], [1, '#55341c']]); c.fillRect(-800, -500, 2700, 3000);
    cel(c, box(110, 500, 860, 900, 24), { base: '#6d4426', shade: '#3c220f', light: [-.5, -.8], depth: 44, lw: 7 });
    for (let i = 0; i < 160; i++) fill(c, oval(140 + hash(i) * 800, 530 + hash(i + 7) * 840, 4 + hash(i + 2) * 14, 4 + hash(i + 4) * 9), i % 3 ? '#4a2c16' : '#8e6238');
    for (let i = 1; i < 4; i++) { line(c, [[110 + i * 215, 500], [110 + i * 215, 1400]], '#efe6cc', 4, .8, false); line(c, [[110, 500 + i * 225], [970, 500 + i * 225]], '#efe6cc', 4, .8, false); }
    // pottery, a ring and rusty iron, half buried
    cel(c, smooth([[230, 760, 1], [330, 690], [420, 730, 1], [380, 800], [300, 850, 1]]), { base: '#c4623c', shade: '#7c3018', light: [-.6, -.7], depth: 20, lw: 5 }); line(c, [[260, 765], [330, 730], [390, 752]], '#f0d0a0', 7);
    c.save(); c.strokeStyle = '#2c1804'; c.lineWidth = 34; c.stroke(circle(720, 760, 62)); c.strokeStyle = '#e8b440'; c.lineWidth = 20; c.stroke(circle(720, 760, 62)); c.restore();
    cel(c, smooth([[560, 1130, 1], [760, 1070], [790, 1112, 1], [600, 1180, 1]]), { base: '#8a4a2a', shade: '#4c2210', light: [-.6, -.7], depth: 16, lw: 5 });
    for (const [x, y, r] of [[300, 1150, 34], [360, 1200, 22]]) cel(c, circle(x, y, r), { base: '#8c8c84', shade: '#4c4c48', light: [-.6, -.7], depth: 14, lw: 4 });
    const bx = 640 + Math.sin(t * 3.2) * 90, by = 920 + Math.cos(t * 3.2) * 30;
    c.save(); c.translate(bx, by); c.rotate(.7); cel(c, box(-22, 40, 44, 200, 16), { base: '#8a5a32', shade: '#46290f', light: [-.6, -.7], depth: 16, lw: 5 }); cel(c, box(-60, -26, 120, 76, 12), { base: '#c9962f', shade: '#74500f', light: [-.6, -.7], depth: 16, lw: 5 }); for (let i = -5; i <= 5; i++) line(c, [[i * 10, -26], [i * 12, -90]], '#f0e0b0', 6, 1, false); c.restore();
  });
  shade(c, .3);
  const a = roPop(t, T.at('not') - .12, .24);
  if (a > 0) { c.save(); c.translate(540, 960); c.rotate(-.16); c.scale(lerp(1.8, 1, a), lerp(1.8, 1, a)); c.globalAlpha = a; c.fillStyle = 'rgba(16,8,8,.8)'; c.beginPath(); c.roundRect(-420, -132, 840, 250, 24); c.fill(); c.strokeStyle = '#ff5a42'; c.lineWidth = 16; c.stroke(box(-396, -110, 792, 206, 16)); c.textAlign = 'center'; c.font = '158px Anton'; c.fillStyle = '#ff5a42'; c.fillText('NOT PROVEN', 0, 52); c.restore(); }
  chip(c, roPop(t, .1), 'THE SEARCH GOES ON', '#ffc04d', 300, 84);
}
function roFinale(c, t, d, T) {
  const cam = camKeys(t, [[0, 640, 1060, 1.4], [d - 1.6, 540, 1000, 1.03], [d, 540, 990, 1.0]], easeOut);
  roClearing(c, cam, t + 4, { mood: 'night', hz: 1040, stars: .9, moon: [850, 360, 46], cloud: '30,44,76' }, () => {
    glow(c, 520, 1180, 520, '255,150,60', .3 * flicker(t));
    // footprints leading away between the trees
    for (let i = 0; i < 12; i++) { const u = i / 12, x = 560 + u * 330 + (i % 2 ? 40 : -4) * (1 - u), y = 1440 - u * 340, a = roPop(t, .4 + i * .16, .2); fill(c, oval(x, y, 22 * (1 - u * .65), 11 * (1 - u * .65), -.7), '#05080c', .85 * a); }
    roBark(c, 270, 300, 520, 1380, 55); roPanel(c, 270, 920, 262, 138, 18); roCarved(c, 'CROATOAN', 270, 923, 58, () => 1, 226);
    roFlames(c, 520, 1370, .5, t);
    puppet(c, 800, 1420, .6, { handF: [60, -330], head: { worry: .5, lx: .6, ly: -.2, open: blink(t) }, calm: true }, 'white', FIRELIT);
  });
  shade(c, .36);
  c.fillStyle = vgrad(c, 1250, 1920, [[0, 'rgba(4,6,12,0)'], [.45, `rgba(4,6,12,${.76 * ease(seg(t, T.at(T.p.after) - .1, T.at(T.p.after) + .4))})`], [1, 'rgba(4,6,12,.45)']]); c.fillRect(0, 1250, W, 670);
  endCard(c, t, d, T);
}

const roScratch = (from, len) => [['scratch', from, .09, 0, len]];
Object.assign(SHOT_LIBRARY, {
  roTitle: { draw: roTitle, cues: (T, d) => [['shimmer', .05, .1], ['crackle', 0, .05, 0, d], ['whoosh', .6, .06, -.4], ['whoosh', d * .55, .06, .4]] },
  roTease: { draw: roTease, cues: T => [['heart', .1, .16, 0, 1.5], ['hit', T.at('word'), .24]] },
  roShips: { draw: roShips, sea: .6, cues: () => [['creak', .4, .08], ['wash', .1, .07, 0, 2]] },
  roLanding: { draw: roLanding, sea: .4, cues: () => [['splash', .15, .12], ['step', .5, .1], ['step', 1.0, .1], ['birds', .3, .05, .3, 1.6]] },
  roMap: { draw: roMap, cues: T => [['thud', .3, .14], ['shimmer', T.at('North'), .08]] },
  roBaby: { draw: roBaby, cues: (T, d) => [['crackle', 0, .06, .4, d], ['shimmer', T.at('Virginia'), .1]] },
  roSail: { draw: roSail, sea: .45, cues: () => [['step', .2, .1], ['step', .75, .1], ['creak', .5, .07]] },
  roPact: { draw: roPact, cues: (T, d) => [['crackle', 0, .06, .2, d]] },
  roCarve: { draw: roCarve, cues: (T, d) => [...roScratch(Math.max(.05, T.at('carve') - .45), Math.max(.5, d - T.at('carve') + .2))] },
  roCross: { draw: roCrossShot, cues: T => [...roScratch(T.at('add') - .05, .75), ['hit', T.at('add') + .7, .24]] },
  roArmada: { draw: roArmada, sea: .8, cues: () => [['thud', .15, .26, -.3], ['thud', .55, .22, .3], ['thud', 1.0, .24, -.2], ['thud', 1.3, .18, .3]] },
  roYears: { draw: roYears, cues: (T, d) => [0, 1, 2].map(i => ['whoosh', i * Math.max(.22, (d - .5) / 3) + Math.max(.22, (d - .5) / 3) * .55, .09]) },
  roFire: { draw: roFire, sea: .6, cues: (T, d) => [['rise', 0, .06, 0, 1.4], ['crackle', .3, .04, .5, d - .3]] },
  roTrumpet: { draw: roTrumpet, sea: .45, cues: () => [['rise', .1, .13, 0, .9], ['shimmer', .15, .07]] },
  roSilence: { draw: roSilence, cues: T => [['heart', .2, .18, 0, 1.2], ['hit', T.at('answers'), .2]] },
  roBirthday: { draw: roBirthday, sea: .5, cues: () => [['step', .3, .11], ['step', .85, .11], ['birds', .2, .05, -.3, 1.8]] },
  roGone: { draw: roGone, cues: T => [['wash', 0, .06, 0, 2], ['hit', T.at('gone'), .22]] },
  roTree: { draw: roTree, cues: () => [['step', .2, .12], ['step', .65, .12], ['rise', 0, .05, 0, 1.4]] },
  roLetters: { draw: roLetters, cues: T => ['C', 'R', 'O'].map(w => ['thud', T.at(w), .2]) },
  roPost: { draw: roPost, cues: () => [['step', .2, .11], ['step', .7, .11], ['rise', 0, .07, 0, 1.2]] },
  roWord: { draw: roWord, cues: () => [['hit', .05, .3], ...roScratch(.05, .8)] },
  roNoCross: { draw: roNoCross, cues: T => [['hit', T.at('cross'), .18]] },
  roIsland: { draw: roIsland, cues: T => [['whoosh', .2, .08], ['shimmer', T.at('friends'), .09]] },
  roHope: { draw: roHope, sea: .4, cues: T => [['shimmer', T.at('hope'), .13], ['birds', .2, .04, .4, 1.4]] },
  roStorm: { draw: roStorm, sea: 1.2, rain: .85, cues: () => [['thunder', .12, .3, .3], ['crash', .9, .2], ['creak', .5, .1]] },
  roAway: { draw: roAway, sea: 1.0, rain: .7, cues: T => [['thunder', .5, .2, .4], ['hit', T.at('never'), .2]] },
  roTheory: { draw: roTheory, sea: .35, cues: (T, d) => [['crackle', 0, .07, 0, d], ['shimmer', .5, .07]] },
  roUnproven: { draw: roUnproven, cues: T => [...roScratch(.2, .7), ['thud', T.at('not'), .28]] },
  roFinale: { draw: roFinale, endCard: true, cues: (T, d) => [['crackle', 0, .05, 0, d - .5], ['shimmer', .15, .07], ['hit', T.at(T.p.after), .26]] }
});
