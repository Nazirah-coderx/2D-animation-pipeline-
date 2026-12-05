// Shot library, gold set: Mansa Musa's visit to Cairo in 1324, told with original art.
// Mali's people wear white and indigo, Cairo's court green and plum; gold marks Musa.
'use strict';
const DEEP = ['#84492f', '#552c1b'], CAIRENE = ['#c18660', '#8c5a40'];
const gFolk = (skin, coat, extra) => Object.assign({
  coat, legs: ['#3d2c24', '#231813'], boot: ['#4a2f1e', '#24160d'], cap: null, hair: ['#1c100d', '#0c0605'],
  scarf: null, style: 'tunic', beard: null, skin, eye: '#3b2010', sash: '#8a2a1e'
}, extra);
Object.assign(OUTFITS, {
  musa: gFolk(DEEP, ['#f0bd45', '#a9761d'], { crown: true, beard: 'short', sash: '#8e1f1a' }),
  maliGuard: gFolk(DEEP, ['#f1e7d2', '#b0a184'], { turban: ['#2f4f8f', '#1a2f5c'], sash: '#2f4f8f' }),
  maliElder: gFolk(DEEP, ['#33579a', '#1d3562'], { turban: ['#f3ead6', '#b3a589'], beard: 'full', sash: '#e5b64a' }),
  maliWoman: gFolk(DEEP, ['#c2542f', '#7d2f18'], { woman: true, wrap: ['#e8b447', '#9e7421'], sash: '#33579a' }),
  sultan: gFolk(CAIRENE, ['#1f7a5c', '#0e4535'], { turban: ['#f8f1e0', '#b9ab8e'], jewel: '#c9302c', beard: 'full', sash: '#e5b64a' }),
  official: gFolk(CAIRENE, ['#6f3a62', '#43203b'], { turban: ['#e9dfc8', '#a69878'], beard: 'moustache', sash: '#e5b64a' }),
  officer2: gFolk(CAIRENE, ['#8e3a2a', '#571f15'], { turban: ['#d9c8a0', '#98875f'], beard: 'short', sash: '#2c5f7d' }),
  officer3: gFolk(CAIRENE, ['#2c5f7d', '#173a50'], { turban: ['#f1e9d8', '#aea184'], beard: 'full', sash: '#c9902c' }),
  merchant: gFolk(CAIRENE, ['#a9702a', '#6a4314'], { turban: ['#7c2f45', '#4a1828'], beard: 'short', sash: '#1f6a52' }),
  scholar: gFolk(CAIRENE, ['#43506a', '#252e42'], { turban: ['#f6f0e2', '#b5a98f'], beard: 'full', hair: ['#8f857c', '#5c544e'], sash: '#8e6a3a' }),
  mapper: gFolk(PALE, ['#7a4a30', '#48291a'], { turban: ['#8c2b24', '#531410'], beard: 'full', hair: ['#5c3b24', '#34200f'], sash: '#d1a54a' })
});

// ---- skies and places -------------------------------------------------------
const GM = {
  day: { sky: ['#2a78a8', '#86c3cf', '#fbe3ac'], sand: ['#e0a85a', '#94602c'], far: ['#caa070', '#9a7047'], look: { light: [-.7, -.7], rim: '#ffe9bd', rimW: 5, drop: 8 } },
  gold: { sky: ['#5a3c70', '#e0705a', '#ffd06a'], sand: ['#d98a43', '#82461f'], far: ['#b9696a', '#82434f'], look: { light: [.75, -.55], rim: '#ffd986', rimW: 6, drop: 8 } },
  dusk: { sky: ['#1b1f4a', '#7a3f6a', '#f59a55'], sand: ['#9c5a36', '#4f2816'], far: ['#6c4064', '#43253f'], look: { light: [.75, -.55], rim: '#ffb870', rimW: 6, drop: 8 } },
  night: { sky: ['#040a1c', '#14254c', '#47507a'], sand: ['#4a3b45', '#1f1820'], far: ['#252a4a', '#131731'], look: { light: [-.4, -.9], rim: '#a9c8ff', rimW: 5, drop: 8 } }
};
function gSky(c, cam, m, o = {}) {
  const hz = o.hz || 1000;
  layer(c, cam, .05, () => { c.fillStyle = vgrad(c, -300, hz + 80, [[0, m.sky[0]], [.6, m.sky[1]], [1, m.sky[2]]]); c.fillRect(-1400, -1200, 3900, 4400); if (o.stars) stars(c, FILM_T, o.stars); });
  if (o.sun) layer(c, cam, .1, () => sunDisc(c, o.sun[0], o.sun[1], o.sun[2]));
}
function gGround(c, m, hz) {
  c.fillStyle = vgrad(c, hz, 2300, [[0, m.sand[0]], [1, m.sand[1]]]);
  c.fill(smooth([[-1200, hz + 20], [-200, hz - 6], [420, hz + 22], [980, hz - 10], [1560, hz + 18], [2300, hz], [2300, 2900, 1], [-1200, 2900, 1]]));
}
function gDunes(c, cam, t, o, draw) {
  const m = GM[o.mood || 'day'], hz = o.hz || 1000;
  gSky(c, cam, m, { sun: o.sun, hz, stars: o.stars });
  const dune = (base, amp, cols, seed) => {
    const pts = [[-1000, 2700, 1]];
    for (let i = 0; i <= 9; i++) { const x = -1000 + i * 350; pts.push([x, base - amp * noise(seed + i * 1.7)]); pts.push([x + 190, base - amp * (.2 + noise(seed + i * 2.3 + 9)) , 1]); }
    pts.push([2300, 2700, 1]); cel(c, smooth(pts), { base: cols[0], shade: cols[1], light: m.look.light, depth: 60, lw: 3 });
  };
  layer(c, cam, .25, () => dune(hz - 40, 150, m.far, 3));
  layer(c, cam, .55, () => dune(hz + 20, 90, [m.sand[0], m.far[1]], 12));
  layer(c, cam, 1, () => {
    gGround(c, m, hz + 40);
    for (let i = 0; i < 40; i++) { const x = -700 + hash(i + 2) * 2500, y = hz + 110 + Math.pow(hash(i + 31), 1.3) * 900; line(c, [[x, y], [x + 80, y - 14], [x + 190, y + 2]], m.sand[1], 7, .35); }
    if (draw) draw(m);
  });
  // wind-blown grains
  for (let i = 0; i < 46; i++) { const u = (t * (.12 + hash(i) * .2) + hash(i + 7)) % 1; fill(c, circle(-60 + u * 1200, hz + 80 + hash(i + 3) * 800 + Math.sin(u * 9 + i) * 16, 2 + hash(i + 5) * 2), '#ffe6b0', .5 * Math.sin(Math.PI * u)); }
}
function gDome(c, x, y, r, cols, look) {
  cel(c, smooth([[x - r, y, 1], [x - r * .98, y - r * .62], [x - r * .58, y - r * 1.12], [x - r * .12, y - r * 1.4], [x, y - r * 1.62, 1], [x + r * .12, y - r * 1.4], [x + r * .58, y - r * 1.12], [x + r * .98, y - r * .62], [x + r, y, 1]]), { base: cols[0], shade: cols[1], light: look.light, depth: r * .35, lw: 3 });
  line(c, [[x, y - r * 1.6], [x, y - r * 2]], '#2a1a14', 5, 1, false); fill(c, circle(x, y - r * 2.05, r * .09 + 3), '#f2c14e');
  for (let i = -2; i <= 2; i++) line(c, [[x + i * r * .34, y - 4], [x + i * r * .2, y - r * .9], [x, y - r * 1.5]], cols[1], 3, .55);
}
function gMinaret(c, x, y, s, cols, look) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const part = (w, y0, y1) => cel(c, poly([[-w, y0], [-w * .9, y1], [w * .9, y1], [w, y0]]), { base: cols[0], shade: cols[1], light: look.light, depth: w * .6, lw: 3 });
  part(40, 0, -250);
  for (const yy of [-250, -400]) cel(c, box(-48, yy - 16, 96, 22, 6), { base: cols[0], shade: cols[1], light: look.light, depth: 10, lw: 3 });
  part(28, -266, -400); part(18, -416, -500);
  gDome(c, 0, -500, 24, cols, look);
  for (const yy of [-170, -330, -455]) fill(c, box(-8, yy, 16, 34, 8), '#3a2018', .85);
  c.restore();
}
function gHouse(c, x, y, w, h, cols, look, seed) {
  cel(c, box(x, y - h, w, h + 20, 4), { base: cols[0], shade: cols[1], light: look.light, depth: 24, lw: 3 });
  for (let i = 0; i < Math.floor(w / 34); i++) fill(c, box(x + 6 + i * 34, y - h - 14, 22, 18, 3), cols[0]);
  for (let r = 0; r < Math.floor(h / 90); r++) for (let i = 0; i < Math.floor((w - 20) / 62); i++) if (hash(seed + r * 9 + i) > .3) fill(c, box(x + 20 + i * 62, y - h + 34 + r * 86, 24, 40, 12), hash(seed + i * 5 + r) > .72 ? '#ffc86a' : '#3b2119', .9);
}
// old Cairo: far pyramids, the river, domes and minarets
function gCairo(c, cam, t, o, draw) {
  const m = GM[o.mood || 'gold'], hz = o.hz || 1040;
  gSky(c, cam, m, { sun: o.sun, hz, stars: o.stars });
  layer(c, cam, .18, () => { for (const [x, w] of [[150, 250], [400, 165]]) cel(c, poly([[x - w, hz - 190], [x, hz - 190 - w * 1.05], [x + w, hz - 190]]), { base: m.far[0], shade: m.far[1], light: [-.9, -.4], depth: w * .8, lw: 2 }); ridge(c, hz - 150, 60, m.far, 8, m.look); });
  layer(c, cam, .32, () => {
    const cols = ['#b4765a', '#7e4a3c'];
    for (let i = 0; i < 11; i++) gHouse(c, -500 + i * 190, hz - 90 + hash(i) * 20, 150 + hash(i + 3) * 60, 90 + hash(i + 5) * 110, cols, m.look, i * 7);
    gDome(c, 250, hz - 200, 70, ['#c99a6c', '#8a5c42'], m.look); gMinaret(c, 120, hz - 110, .6, cols, m.look); gMinaret(c, 860, hz - 120, .72, cols, m.look); gDome(c, 720, hz - 190, 90, ['#c99a6c', '#8a5c42'], m.look); gMinaret(c, 1080, hz - 90, .5, cols, m.look);
    c.fillStyle = vgrad(c, hz - 76, hz + 40, [[0, '#4f93a0'], [1, '#2a5766']]); c.fillRect(-1000, hz - 76, 3100, 150);
    for (let i = 0; i < 40; i++) { const x = -300 + hash(i) * 1700 + Math.sin(t * 1.2 + i) * 10, y = hz - 62 + hash(i + 6) * 90; line(c, [[x, y], [x + 30 + hash(i + 2) * 40, y]], '#d9f3ee', 4, .5, false); }
  });
  layer(c, cam, .62, () => {
    const cols = ['#cf9568', '#8d5b41'];
    gHouse(c, -260, hz + 70, 330, 250, cols, m.look, 41); gHouse(c, 900, hz + 60, 380, 300, cols, m.look, 77);
    gDome(c, 1040, hz - 240, 110, ['#d8ad78', '#936a45'], m.look); gMinaret(c, -20, hz - 170, .85, cols, m.look);
  });
  layer(c, cam, 1, () => { gGround(c, m, hz + 60); if (draw) draw(m); });
}
// a town of Mali: earthen towers bristling with wooden beams
function gMudTower(c, x, y, w, h, look) {
  cel(c, smooth([[x - w, y, 1], [x - w * .72, y - h * .82], [x - w * .3, y - h * .9], [x, y - h, 1], [x + w * .3, y - h * .9], [x + w * .72, y - h * .82], [x + w, y, 1]]), { base: '#c27a44', shade: '#7e4724', light: look.light, depth: w * .5, lw: 4 });
  for (let r = 0; r < 5; r++) for (let i = -2; i <= 2; i++) { const yy = y - h * (.18 + r * .13), xx = x + i * w * .3 * (1 - r * .07); line(c, [[xx, yy], [xx + (i < 0 ? -26 : 26), yy - 4]], '#3a2110', 9, 1, false); }
}
function gMaliTown(c, x, y, s, look) {
  c.save(); c.translate(x, y); c.scale(s, s);
  gHouse(c, -430, 0, 860, 240, ['#b86f3e', '#743f20'], look, 13);
  for (const [dx, w, h] of [[-420, 80, 420], [-200, 66, 330], [0, 110, 560], [210, 66, 330], [430, 80, 420]]) gMudTower(c, dx, 4, w, h, look);
  fill(c, box(-44, -150, 88, 154, 40), '#2f180c');
  c.restore();
}
// Mamluk hall: striped arches, hanging lamps, a long carpet
function gHall(c, cam, t, draw) {
  layer(c, cam, .4, () => {
    c.fillStyle = vgrad(c, -400, 1300, [[0, '#2a1216'], [.55, '#6a3326'], [1, '#a2603a']]); c.fillRect(-1400, -1200, 3900, 3000);
    for (const x of [-200, 260, 720, 1180]) {
      const arch = smooth([[x - 170, 1260, 1], [x - 170, 640], [x - 130, 500], [x, 390, 1], [x + 130, 500], [x + 170, 640], [x + 170, 1260, 1]]);
      c.fillStyle = vgrad(c, 400, 1260, [[0, '#183a52'], [1, '#e8a85c']]); c.fill(arch);
      c.save(); c.clip(arch); for (let i = 0; i < 4; i++) glow(c, x, 760 + i * 120, 190, '255,205,130', .1); c.restore();
      for (let i = 0; i < 13; i++) { const u = i / 12, a = Math.PI * (1 + u), px = x + Math.cos(a) * 186, py = 640 + Math.sin(a) * (u > .25 && u < .75 ? 262 : 215); c.save(); c.translate(px, py); c.rotate(a + Math.PI / 2); cel(c, box(-30, -26, 60, 52, 5), { base: i % 2 ? '#f0d9ae' : '#9a3a2a', shade: i % 2 ? '#b59a6e' : '#5c1f17', light: [-.5, -.8], depth: 9, lw: 3 }); c.restore(); }
      for (const k of [-1, 1]) for (let r = 0; r < 10; r++) cel(c, box(x + k * 186 - 30, 640 + r * 62, 60, 60, 4), { base: r % 2 ? '#f0d9ae' : '#9a3a2a', shade: r % 2 ? '#b59a6e' : '#5c1f17', light: [-.5, -.8], depth: 9, lw: 3 });
    }
  });
  layer(c, cam, .62, () => {
    for (const [x, y] of [[40, 400], [490, 300], [950, 420]]) {
      const sx = x + Math.sin(t * .9 + x) * 6;
      line(c, [[x, -300], [sx, y - 60]], '#1c0d08', 5, 1, false);
      cel(c, smooth([[sx - 44, y - 62, 1], [sx + 44, y - 62, 1], [sx + 26, y - 20], [sx + 44, y + 24], [sx + 18, y + 54], [sx - 18, y + 54], [sx - 44, y + 24], [sx - 26, y - 20]]), { base: '#2e8a8a', shade: '#134c52', light: [-.6, -.6], depth: 18, lw: 4 });
      line(c, [[sx - 36, y + 12], [sx, y + 22], [sx + 36, y + 12]], '#f2c14e', 7);
      glow(c, sx, y + 10, 190, '255,200,110', .34 * flicker(t + x));
    }
  });
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, 1240, 2300, [[0, '#7c4a30'], [1, '#2c140c']]); c.fillRect(-1200, 1250, 3600, 1500);
    for (let i = -8; i <= 8; i++) line(c, [[540 + i * 150, 1250], [540 + i * 420, 2300]], '#3a1c10', 4, .55, false);
    for (const y of [1330, 1450, 1620, 1860]) line(c, [[-900, y], [2000, y]], '#3a1c10', 4, .45, false);
    cel(c, poly([[250, 1290], [830, 1290], [1060, 1960], [20, 1960]]), { base: '#8e2230', shade: '#56101c', light: [-.2, -1], depth: 20, lw: 5 });
    c.save(); c.strokeStyle = '#e5b64a'; c.lineWidth = 9; c.stroke(poly([[285, 1315], [795, 1315], [985, 1900], [95, 1900]])); c.restore();
    for (let i = 0; i < 5; i++) { const y = 1390 + i * 118, r = 26 + i * 9; fill(c, poly([[540, y - r], [540 + r * 1.5, y], [540, y + r], [540 - r * 1.5, y]]), '#e5b64a', .75); }
    if (draw) draw();
  });
}
const HALL_LOOK = { light: [-.5, -.8], rim: '#ffc97c', rimW: 6, drop: 10 };
function gBackdrop(c, cam, t, top, bottom) {
  layer(c, cam, .3, () => { c.fillStyle = vgrad(c, -200, 2000, [[0, top], [1, bottom]]); c.fillRect(-1400, -1000, 3900, 3900); glow(c, 540, 760, 900, '255,190,90', .2);
    for (let i = 0; i < 26; i++) { const x = -100 + hash(i) * 1280, y = (hash(i + 4) * 1900 - t * (8 + hash(i + 8) * 16) + 2200) % 2100; fill(c, circle(x, y, 2 + hash(i + 2) * 4), '#ffe3a0', .35 * noise(t * 1.4 + i)); } });
}
// ---- gold and goods ---------------------------------------------------------
function gCoin(c, x, y, r, flat = 1, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, flat);
  c.strokeStyle = '#4a2c06'; c.lineWidth = Math.max(2, r * .2); c.stroke(circle(0, 0, r)); fill(c, circle(0, 0, r), '#e9a928');
  fill(c, circle(-r * .06, -r * .08, r * .82), '#ffd15a'); c.strokeStyle = '#b87c14'; c.lineWidth = r * .11; c.stroke(circle(0, 0, r * .56));
  fill(c, oval(-r * .34, -r * .36, r * .3, r * .13, -.6), '#fff4c4', .9);
  c.restore();
}
function gPile(c, x, y, w, h, r, seed) {
  if (h < 6) return;
  cel(c, smooth([[x - w, y, 1], [x - w * .6, y - h * .66], [x - w * .08, y - h], [x + w * .52, y - h * .7], [x + w, y, 1], [x + w * .3, y + h * .1], [x - w * .42, y + h * .1]]), { base: '#d89a22', shade: '#8c5a0c', light: [-.5, -.8], depth: h * .24, lw: 4 });
  const n = Math.min(190, Math.floor(w * h / (r * r * 1.9)));
  const rows = [];
  for (let i = 0; i < n; i++) { const u = hash(seed + i) * 2 - 1, v = hash(seed + i + 61); rows.push([x + u * w * .86, y - v * h * (1 - u * u) * .9, .38 + hash(seed + i + 3) * .5, (hash(seed + i + 9) - .5) * 1.2]); }
  rows.sort((a, b) => a[1] - b[1]).forEach(q => gCoin(c, q[0], q[1], r, q[2], q[3]));
}
function gStream(c, t, from, to, r = 17, spread = 60, n = 40, speed = 1.5) {
  for (let i = 0; i < n; i++) { const u = (t * speed + hash(i * 3)) % 1; gCoin(c, lerp(from[0], to[0], u) + (hash(i) - .5) * spread * (.3 + u), lerp(from[1], to[1], u * u), r, .3 + Math.abs(Math.sin(t * 7 + i)) * .7, t * 3 + i); }
}
function gRain(c, t, n, alpha = 1, r = 20) {
  c.save(); c.globalAlpha = alpha;
  for (let i = 0; i < n; i++) { const u = (t * (.28 + hash(i + 1) * .3) + hash(i + 8)) % 1; gCoin(c, hash(i + 3) * 1080 + Math.sin(t * 2 + i) * 20, -80 + u * 2000, r * (.55 + hash(i) * .9), .25 + Math.abs(Math.sin(t * 4 + i * 2)) * .75, t + i); }
  c.restore();
}
function gSparkle(c, t, x0, y0, w, h, n, seed = 3) {
  for (let i = 0; i < n; i++) { const u = (t * .9 + hash(seed + i)) % 1, a = Math.sin(Math.PI * u), x = x0 + hash(seed + i + 20) * w, y = y0 + hash(seed + i + 40) * h, r = 8 + hash(i) * 20;
    if (a > .1) { line(c, [[x - r * a, y], [x + r * a, y]], '#fff6cf', 4 * a, a, false); line(c, [[x, y - r * a], [x, y + r * a]], '#fff6cf', 4 * a, a, false); } }
}
function gBag(c, x, y, s, look, open = true, tilt = 0) {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s);
  if (open) gPile(c, 0, -128, 62, 40, 13, 5);
  cel(c, smooth([[-58, -138, 1], [-30, -122], [30, -122], [58, -138, 1], [48, -112], [88, -60], [86, -8], [40, 8], [-40, 8], [-86, -8], [-88, -60], [-48, -112]]), { base: '#a86b3a', shade: '#5f3a1c', light: look.light, depth: 30, lw: 4 });
  line(c, [[-50, -112], [0, -102], [50, -112]], '#2a170a', 12);
  gCoin(c, 0, -52, 24, 1);
  c.restore();
}
function gChest(c, x, y, s, amount, look) {
  c.save(); c.translate(x, y); c.scale(s, s);
  cel(c, smooth([[-250, -250, 1], [-224, -390], [-120, -440], [120, -440], [224, -390], [250, -250, 1]]), { base: '#6d3e1e', shade: '#38200e', light: look.light, depth: 40, lw: 5 });
  fill(c, box(-224, -366, 448, 118, 20), '#22100a');
  cel(c, box(-250, -254, 500, 70, 8), { base: '#2a150a', shade: '#160a05', light: look.light, depth: 10, lw: 4 });
  if (amount > 0) gPile(c, 0, -190, 232, 190 * amount, 26, 21);
  cel(c, box(-260, -200, 520, 220, 18), { base: '#8a5228', shade: '#4a2a12', light: look.light, depth: 44, lw: 5 });
  for (const bx of [-190, 0, 190]) { fill(c, box(bx - 18, -200, 36, 220, 4), '#c9962f'); for (const by of [-170, -90, -10]) fill(c, circle(bx, by, 6), '#5a3c08'); }
  cel(c, box(-36, -176, 72, 74, 10), { base: '#f0c24c', shade: '#a2761c', light: look.light, depth: 14, lw: 4 }); fill(c, circle(0, -146, 11), '#2a1804'); fill(c, box(-5, -146, 10, 24, 3), '#2a1804');
  c.restore();
}
function gCamel(c, t, x, y, s, ph, look, load = true, facing = 1) {
  c.save(); c.translate(x, y); c.scale(s * facing, s);
  const hide = ['#cf955a', '#8a5a30'], step = t * 4.2 + ph, bob = Math.abs(Math.sin(step)) * 7;
  const lk = Object.assign({}, look); if (facing < 0) lk.light = [-lk.light[0], lk.light[1]];
  fill(c, oval(10, 4, 230, 24), '#241004', .35);
  // one tapered limb with a knee that folds the right way and a soft flat pad
  const legAt = (hx, off, front, dim) => {
    const a = Math.sin(step + off), lift = Math.max(0, Math.cos(step + off)) * 36, foot = [hx + a * 62, -16 - lift];
    const knee = [lerp(hx, foot[0], .5) + (front ? 12 + lift * .6 : -30), -132 - lift * .45], col = { base: dim ? hide[1] : hide[0], shade: dim ? '#5c3a1e' : hide[1], ...lk, lw: 4 };
    cel(c, limbPath([hx, -258 - bob], knee, foot, front ? 34 : 42, 14, 11, 34), { ...col, depth: 16 });
    cel(c, smooth([[foot[0] - 18, foot[1] - 2], [foot[0] + 12, foot[1] - 6], [foot[0] + 34, foot[1] + 12], [foot[0] + 28, foot[1] + 20, 1], [foot[0] - 20, foot[1] + 20, 1]]), { base: '#6a4424', shade: '#3a2210', ...lk, depth: 7, lw: 4 });
  };
  legAt(-96, Math.PI, false, true); legAt(116, 0, true, true);
  c.translate(0, -bob);
  const sw = Math.sin(step) * 10, tail = [[-186, -306], [-224, -256], [-220 + sw, -184]];
  line(c, tail, '#1c0e06', 18); line(c, tail, hide[1], 9); fill(c, oval(-220 + sw, -172, 11, 22), '#4a2c14');
  cel(c, smooth([[-196, -292], [-158, -346], [-92, -362], [-40, -440], [20, -462], [72, -424], [104, -356], [160, -330], [176, -272], [136, -218], [40, -194], [-50, -214], [-118, -226], [-176, -244]]), { base: hide[0], shade: hide[1], ...lk, depth: 46, lw: 5 });
  cel(c, smooth([[116, -304], [186, -306], [226, -362], [236, -452], [256, -490], [298, -500], [336, -482], [386, -456], [390, -428], [366, -414], [322, -418], [292, -408], [290, -344], [246, -256], [160, -220]]), { base: hide[0], shade: hide[1], ...lk, depth: 30, lw: 5 });
  cel(c, smooth([[262, -488], [244, -536, 1], [288, -502]]), { base: hide[0], shade: hide[1], ...lk, depth: 6, lw: 4 });
  fill(c, circle(316, -462, 7), '#140a04'); line(c, [[300, -470], [316, -480], [334, -470]], '#4a2c14', 5); fill(c, oval(374, -446, 5, 7), '#2e1a0c'); line(c, [[388, -428], [364, -426], [342, -432]], '#4a2c14', 4, 1, false);
  line(c, [[240, -420], [250, -340], [214, -276]], hide[1], 5, .6);
  if (load) {
    const cloth = Math.floor(ph * 1.7) % 2 ? ['#9a2f2a', '#5c1612'] : ['#33579a', '#1d3562'];
    cel(c, smooth([[-92, -384, 1], [-36, -438], [20, -456], [66, -420], [96, -370, 1], [118, -262, 1], [60, -240], [-40, -244], [-104, -262, 1]]), { base: cloth[0], shade: cloth[1], ...lk, depth: 26, lw: 4 });
    line(c, [[-98, -292], [-66, -272], [-34, -292], [-2, -272], [30, -292], [62, -272], [94, -292], [112, -280]], '#e5b64a', 9, 1, false);
    line(c, [[-90, -330], [6, -318], [106, -332]], '#f1e7d2', 8);
    for (let i = 0; i < 6; i++) { const tx = -88 + i * 38, q = Math.sin(step + i) * 5; line(c, [[tx, -246], [tx + q, -222]], '#e5b64a', 7, 1, false); fill(c, circle(tx + q, -216, 8), '#e5b64a'); }
    cel(c, box(-70, -496, 128, 58, 28), { base: '#efe0bd', shade: '#a98f62', ...lk, depth: 18, lw: 4 });
    for (const bx of [-40, 30]) line(c, [[bx, -494], [bx - 4, -466], [bx, -438]], '#6a4420', 7);
    gBag(c, -20 + Math.sin(step) * 3, -214, .66, lk, false, Math.sin(step) * .07);
  }
  c.translate(0, bob);
  legAt(-134, 0, false, false); legAt(82, Math.PI, true, false);
  c.restore();
}
// a walking figure that stays on its spot while the camera or ground moves
function gWalker(c, t, x, y, s, outfit, ph, look, facing = 1, extra = {}) {
  puppet(c, x, y, s, Object.assign(walkPose(t * 1.15 + ph), { head: idle(t, ph * 7), calm: true }, extra), outfit, look, facing);
}
function gThrone(c, x, y, s, look, facing = 1) {
  c.save(); c.translate(x, y); c.scale(s * facing, s);
  const lk = Object.assign({}, look); if (facing < 0) lk.light = [-lk.light[0], lk.light[1]];
  cel(c, smooth([[-220, -250, 1], [-224, -720], [-160, -830], [-60, -880], [40, -830], [104, -720], [100, -250, 1]]), { base: '#d99f2c', shade: '#8a5e10', ...lk, depth: 44 });
  cel(c, smooth([[-186, -290, 1], [-188, -690], [-128, -782], [-60, -814], [8, -782], [68, -690], [66, -290, 1]]), { base: '#8e2230', shade: '#52101a', ...lk, depth: 30 });
  gCoin(c, -60, -888, 28, 1);
  // a solid carved dais, wider at the foot
  cel(c, poly([[-244, -262], [112, -262], [124, 6], [-262, 6]]), { base: '#b8841f', shade: '#664608', ...lk, depth: 30 });
  for (const px of [-224, -112, 0]) { cel(c, box(px, -218, 88, 168, 40), { base: '#7a1d29', shade: '#470c15', ...lk, depth: 16, lw: 4 }); gCoin(c, px + 44, -134, 17, 1); }
  cel(c, box(-264, -312, 404, 58, 20), { base: '#f0bd45', shade: '#9c6e18', ...lk, depth: 20 });
  for (const ex of [-244, 84]) gCoin(c, ex, -332, 26, 1);
  c.restore();
}
// a seated ruler: throne, figure, then the robe falling over the knees
function gSeated(c, t, x, y, s, outfit, look, facing = 1, pose = {}) {
  gThrone(c, x, y, s, look, facing);
  const o = OUTFITS[outfit];
  puppet(c, x, y, s, Object.assign({ hip: [-40, -326], footF: [150, -36, 0], footB: [104, -40, 0], handF: [70, -416], handB: [124, -408], handKindF: 'fist', head: Object.assign({ smile: .4 }, idle(t, x * .01)), calm: true }, pose), outfit, look, facing);
  c.save(); c.translate(x, y); c.scale(s * facing, s);
  const lk = Object.assign({}, look); if (facing < 0) lk.light = [-lk.light[0], lk.light[1]];
  gRobe(c, o, lk);
  c.restore();
}
// the long robe falling from the lap to the ankles
function gRobe(c, o, lk) {
  cel(c, smooth([[-104, -358, 1], [-20, -372], [70, -366], [150, -350], [186, -314], [180, -240], [168, -150], [184, -60, 1], [150, -46], [106, -60], [66, -44, 1], [58, -140], [44, -228], [4, -270], [-60, -280], [-106, -292, 1]]), { base: o.coat[0], shade: o.coat[1], ...lk, depth: 34 });
  line(c, [[-50, -342], [50, -334], [122, -312]], o.coat[1], 8, .9);
  line(c, [[118, -296], [110, -190], [124, -66]], o.coat[1], 7, .9); line(c, [[82, -252], [78, -160], [84, -68]], o.coat[1], 6, .7); line(c, [[156, -230], [146, -150], [160, -76]], o.coat[1], 5, .6);
  line(c, [[70, -62], [106, -76], [150, -64], [178, -74]], o.sash, 13);
}
function gScroll(c, x, y, w, h, look) {
  cel(c, smooth([[x - w / 2, y - h / 2, 1], [x - w * .2, y - h / 2 + 12], [x + w * .2, y - h / 2 - 6], [x + w / 2, y - h / 2 + 4, 1], [x + w / 2 - 10, y], [x + w / 2, y + h / 2, 1], [x + w * .15, y + h / 2 - 12], [x - w * .22, y + h / 2 + 8], [x - w / 2, y + h / 2 - 4, 1], [x - w / 2 + 12, y]]), { base: '#efdcae', shade: '#b99a62', light: look.light, depth: 30, lw: 5 });
  for (const k of [-1, 1]) cel(c, box(x + k * w / 2 - 22, y - h / 2 - 26, 44, h + 52, 20), { base: '#d8bd84', shade: '#8f7240', light: look.light, depth: 16, lw: 5 });
}
function gQuill(c, x, y, a) {
  c.save(); c.translate(x, y); c.rotate(a);
  cel(c, smooth([[0, 0, 1], [26, -70], [30, -170], [72, -300, 1], [-8, -240], [-34, -140], [-14, -60]]), { base: '#f4eee2', shade: '#b8ac98', light: [-.6, -.7], depth: 14, lw: 4 });
  line(c, [[0, 0], [14, -110], [60, -284]], '#7a6a54', 6);
  c.restore();
}
function gOilLamp(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  cel(c, smooth([[-90, -34], [-20, -62], [60, -50], [128, -68, 1], [104, -34], [50, -8], [-50, -6]]), { base: '#c9962f', shade: '#74500f', light: [-.5, -.8], depth: 18, lw: 4 });
  cel(c, box(-34, -8, 68, 20, 8), { base: '#a9761d', shade: '#5c3f0c', light: [-.5, -.8], depth: 8, lw: 4 });
  const f = flicker(t);
  cel(c, smooth([[104, -66], [128, -100 - 30 * f], [132, -150 - 36 * f, 1], [154, -104], [136, -66]]), { base: '#ff9a2a', lw: 0 }); fill(c, oval(128, -90, 9, 20), '#ffe58a');
  glow(c, 128, -100, 520, '255,170,70', .34 * f); glow(c, 128, -100, 130, '255,220,140', .5 * f);
  c.restore();
}
function gStall(c, x, y, s, a, b, look, seed = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const px of [-190, 190]) cel(c, box(px - 12, -520, 24, 524, 6), { base: '#76502f', shade: '#3a2514', ...look, depth: 8 });
  for (let i = 0; i < 6; i++) { const x0 = -230 + i * 77; cel(c, smooth([[x0, -560, 1], [x0 + 77, -560, 1], [x0 + 92, -452], [x0 + 62, -426], [x0 + 22, -444], [x0 - 6, -462]]), { base: i % 2 ? a : b, shade: '#3a1a10', ...look, depth: 10, lw: 3 }); }
  cel(c, box(-210, -180, 420, 190, 10), { base: '#8a5c38', shade: '#46290f', ...look, depth: 26 });
  for (let i = 0; i < 4; i++) { const px = -150 + i * 100, col = ['#c2542f', '#33579a', '#e5b64a', '#1f7a5c'][(i + seed) % 4];
    if ((i + seed) % 2) cel(c, smooth([[px - 22, -250, 1], [px + 22, -250, 1], [px + 16, -232], [px + 38, -204], [px + 22, -178], [px - 22, -178], [px - 38, -204], [px - 16, -232]]), { base: col, shade: '#2a160c', ...look, depth: 14, lw: 4 });
    else for (let k = 0; k < 3; k++) cel(c, box(px - 40, -204 - k * 24, 80, 24, 12), { base: k % 2 ? '#f1e7d2' : col, shade: '#2a160c', ...look, depth: 7, lw: 3 }); }
  c.restore();
}
function gShirt(c, x, y, s, look, sway = 0) {
  c.save(); c.translate(x, y); c.rotate(sway); c.scale(s, s);
  cel(c, smooth([[-74, -250, 1], [-28, -266], [0, -238], [28, -266], [74, -250, 1], [250, -150, 1], [206, -62, 1], [120, -104, 1], [146, 236, 1], [60, 256], [-60, 256], [-146, 236, 1], [-120, -104, 1], [-206, -62, 1], [-250, -150, 1]]), { base: '#33579a', shade: '#1d3562', light: look.light, depth: 50, lw: 6 });
  line(c, [[-30, -258], [0, -228], [30, -258]], '#f1e7d2', 12); line(c, [[0, -224], [0, -60]], '#f1e7d2', 9, 1, false);
  line(c, [[-140, 190], [0, 206], [140, 190]], '#e5b64a', 14); line(c, [[-50, 40], [-30, 120], [-44, 190]], '#142544', 6, .6);
  c.restore();
}
// words on a dark plate, anywhere on screen
function gPlate(c, a, x, y, text, color, size = 96) {
  if (a <= 0) return;
  c.save(); c.textAlign = 'center'; c.font = `${size}px Anton`; const w = c.measureText(text).width + 70;
  c.translate(x, y); c.scale(lerp(1.4, 1, a), lerp(1.4, 1, a)); c.globalAlpha = a;
  c.fillStyle = 'rgba(10,8,12,.86)'; c.beginPath(); c.roundRect(-w / 2, -size * .98, w, size * 1.34, 14); c.fill();
  c.fillStyle = color; c.fillText(text, 0, 0); c.restore();
}
const gPop = (t, at, len = .3) => easeOut(seg(t, at, at + len));
const gTalk = (t, a = 0, b = 99) => t > a && t < b ? .12 + .38 * Math.abs(Math.sin(t * 13)) : 0;

// ---- shots ------------------------------------------------------------------
function mTitle(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 980, 1.0], [d, 540, 1080, 1.22]]);
  gBackdrop(c, cam, t, '#120609', '#6a2414');
  layer(c, cam, 1, () => {
    glow(c, 540, 1130, 620, '255,196,80', .45);
    fill(c, oval(540, 1420, 520, 70), '#0c0402', .5);
    gPile(c, 150, 1430, 250, 170, 30, 71); gPile(c, 940, 1440, 250, 190, 30, 33);
    gStream(c, t, [540, 520], [540, 1230], 26, 110, 30, 1.2);
    gPile(c, 540, 1440, 420, 330, 38, 5);
    gSparkle(c, t, 200, 1050, 700, 380, 16);
  });
  gRain(c, t, 14, .85, 17);
  c.fillStyle = vgrad(c, 0, 640, [[0, 'rgba(14,5,8,1)'], [.68, 'rgba(14,5,8,.97)'], [1, 'rgba(14,5,8,0)']]); c.fillRect(0, 0, W, 640);
  shade(c, .45);
  titleCard(c, t, T.p.title, T.p.subtitle);
}
function mSkyline(c, t, d, T) {
  const one = T.at('one#2'), cam = camKeys(t, [[0, 300, 920, 1.5], [d, 560, 970, 1.04]], easeOut);
  gCairo(c, cam, t, { mood: 'gold', sun: [560, 700, 70], hz: 1080 }, m => {
    gPile(c, 540, 1500, 190, 130 * ease(seg(t, one - .3, one + .5)), 24, 9);
    gWalker(c, t, 200, 1500, .52, 'official', 0, m.look); gWalker(c, t, 890, 1520, .54, 'merchant', .4, m.look, -1);
    if (t > one - .25) gStream(c, t, [540, 900], [540, 1420], 17, 70, 22, 1.5);
  });
  shade(c, .4);
  chip(c, gPop(t, .25), 'OLD CAIRO', '#ffc04d', 320, 108);
}
function mThrone(c, t, d) {
  const cam = camKeys(t, [[0, 540, 760, 1.85], [d, 540, 1000, 1.06]], easeOut);
  gHall(c, cam, t, () => {
    glow(c, 540, 950, 620, '255,200,100', .3);
    gSeated(c, t, 520, 1500, 1.04, 'musa', HALL_LOOK, 1, { head: { smile: .6, brow: .15, open: blink(t) } });
    person(c, t, 130, 1520, .74, 'maliGuard', 1, { handF: [110, -420], handB: [60, -320] }, HALL_LOOK);
    person(c, t, 950, 1520, .74, 'maliElder', -1, {}, HALL_LOOK);
    gPile(c, 200, 1640, 150, 90, 22, 4); gPile(c, 890, 1650, 170, 100, 22, 14);
  });
  gSparkle(c, t, 150, 1450, 800, 220, 8);
  shade(c, .42);
  familyTag(c, t - .15, 'MANSA MUSA', 'Ruler of the Mali Empire', '#ffc04d', 300);
}
function mMali(c, t, d, T) {
  const rich = T.at('rich'), cam = camKeys(t, [[0, 540, 840, 1.0], [d, 540, 1180, 1.28]]);
  gDunes(c, cam, t, { mood: 'day', sun: [850, 380, 60], hz: 980 }, m => {
    tree(c, 80, 1130, .9, m.look); tree(c, 1010, 1100, .75, m.look);
    gMaliTown(c, 540, 1130, .86, m.look);
    gWalker(c, t, 250, 1330, .36, 'maliWoman', .2, m.look); gWalker(c, t, 850, 1300, .34, 'maliElder', .7, m.look, -1);
    const g = gPop(t, rich - .35, .6);
    gPile(c, 540, 1520, 330, 220 * g, 30, 61); if (g > .5) gSparkle(c, t, 260, 1320, 560, 200, 12);
  });
  shade(c, .34);
  chip(c, gPop(t, T.at('West') - .1), 'MALI, WEST AFRICA', '#ffc04d', 300, 92);
}
function mDesert(c, t, d, T) {
  const cam = camKeys(t, [[0, 760, 1020, 1.35], [d, 480, 1000, 1.04]]);
  gDunes(c, cam, t, { mood: 'gold', sun: [250, 720, 74], hz: 1000 }, m => {
    for (let i = 5; i >= 0; i--) gCamel(c, t, 1040 - i * 250 + t * 36, 1220 + Math.sin(i * 2) * 18, .34, i * 1.3, m.look);
    gCamel(c, t, 620 + t * 50, 1520, .66, .4, m.look); gWalker(c, t, 260 + t * 50, 1545, .56, 'maliGuard', .3, m.look);
  });
  shade(c, .36);
  chip(c, gPop(t, .3), 'THE YEAR 1324', '#ffc04d', 320, 112);
}
function mCaravan(c, t, d) {
  const cam = camKeys(t, [[0, 640, 1060, 1.28], [d, 520, 1090, 1.12]]);
  gDunes(c, cam, t + 4, { mood: 'day', sun: [900, 330, 56], hz: 940 }, m => {
    const off = t * 44;
    gCamel(c, t, 130 + off, 1270, .46, 2.2, m.look); gWalker(c, t, 370 + off, 1290, .42, 'maliWoman', .6, m.look);
    puppet(c, 560 + off, 1470, .78, Object.assign(walkPose(t * 1.1), { head: { smile: .4, open: blink(t), lx: .5 }, calm: true }), 'musa', m.look);
    gCamel(c, t, 880 + off, 1500, .7, .9, m.look); gWalker(c, t, 170 + off, 1550, .66, 'maliGuard', .1, m.look);
  });
  shade(c, .36);
  chip(c, gPop(t, .25), 'ACROSS THE SAHARA', '#ffc04d', 300, 92);
}
function mEndless(c, t, d, T) {
  const huge = T.at('argue'), cam = camKeys(t, [[0, 780, 1260, 1.9], [d, 540, 1000, 1.0]], easeOut);
  gDunes(c, cam, t + 9, { mood: 'gold', sun: [540, 560, 64], hz: 820 }, m => {
    // one line of travellers winding to the horizon
    const pts = i => { const u = i / 22; return [540 + Math.sin(u * 7.2) * 430 * (1 - u * .75) + (t * 20) * (1 - u), 1520 - Math.pow(u, .62) * 660, lerp(.5, .07, Math.pow(u, .55))]; };
    for (let i = 21; i >= 0; i--) { const [x, y, s] = pts(i); const f = Math.cos(i / 22 * 7.2) >= 0 ? 1 : -1; if (i % 3 === 2) gWalker(c, t, x, y, s * .95, i % 2 ? 'maliGuard' : 'maliWoman', i * .37, m.look, f); else gCamel(c, t, x, y, s * .9, i * 1.7, m.look, true, f); }
  });
  shade(c, .36);
  chip(c, gPop(t, huge - .1), 'HOW MANY? STILL DEBATED', '#ffc04d', 330, 80);
}
function mArrive(c, t, d) {
  const cam = camKeys(t, [[0, 420, 980, 1.3], [d, 580, 1040, 1.1]]);
  gCairo(c, cam, t + 3, { mood: 'day', sun: [860, 420, 56], hz: 1010 }, m => {
    gCamel(c, t, 100 + t * 80, 1330, .46, 1.9, m.look);
    gCamel(c, t, 560 + t * 90, 1500, .68, 0, m.look);
    gWalker(c, t, 260 + t * 90, 1540, .72, 'musa', .2, m.look);
    person(c, t, 890, 1330, .45, 'officer3', -1, { handF: [80, -600], head: { brow: .8, mouth: .3, open: 1 } }, m.look);
  });
  shade(c, .34);
  chip(c, gPop(t, .1), 'CAIRO, JULY', '#ffc04d', 320, 112);
}
function mCourt(c, t, d) {
  const cam = camKeys(t, [[0, 700, 940, 1.4], [d, 540, 1000, 1.06]], easeOut);
  gHall(c, cam, t + 1, () => {
    gSeated(c, t, 835, 1470, .82, 'sultan', HALL_LOOK, -1, { head: { smile: 0, brow: -.2, open: blink(t + 1.5) } });
    person(c, t, 505, 1545, .84, 'official', 1, { handF: [90, -400], head: { lx: -.2, open: blink(t + .6) } }, HALL_LOOK);
    puppet(c, 200, 1580, .92, { handF: [-40, -320], handB: [70, -318], head: { lx: .6, smile: .1, open: blink(t) }, calm: true }, 'musa', HALL_LOOK);
  });
  shade(c, .4);
  chip(c, gPop(t, .3), "THE SULTAN'S PALACE", '#ffc04d', 290, 88);
}
function mPoint(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 960, 1.04], [d, 520, 1060, 1.18]]);
  gHall(c, cam, t + 3, () => {
    const a = ease(seg(t, .05, .4));
    puppet(c, 330, 1900, 1.5, { handF: [lerp(40, 170, a), lerp(-380, -320, a)], handB: [80, -330], handKindF: 'open', head: { lx: .7, ly: .45, brow: -.7, mouth: gTalk(t, .15, d - .2), rot: .07, open: blink(t + 2) }, calm: true }, 'official', HALL_LOOK);
    // an arrow to the floor
    const b = gPop(t, T.at('ground') - .15);
    if (b > 0) { c.save(); c.globalAlpha = b; const y = 1310 + Math.sin(t * 9) * 14; cel(c, poly([[800, y - 190], [880, y - 190], [880, y - 40], [940, y - 40], [840, y + 90], [740, y - 40], [800, y - 40]]), { base: '#ffc04d', shade: '#b9761a', light: [-.6, -.7], depth: 24, lw: 6 }); c.restore(); }
  });
  shade(c, .44);
  chip(c, gPop(t, T.at('kiss') - .05), 'KISS THE GROUND', '#ff8a5c', 330, 104);
}
function mClose(c, cam, t, head, extra = {}) {
  gHall(c, cam, t + 5, () => { puppet(c, 500, 2290, 2.05, Object.assign({ head, calm: true, handF: [-40, -320], handB: [70, -318] }, extra), 'musa', HALL_LOOK); });
}
function mRefuse(c, t, d) {
  const cam = camKeys(t, [[0, 540, 900, 1.02], [d, 540, 880, 1.22]], easeOut);
  const shake = Math.sin(t * 11) * .07 * Math.exp(-Math.max(0, t - .5) * 3) * seg(t, .1, .3);
  const up = gPop(t, .2, .3);
  mClose(c, cam, t, { rot: -.05 + shake, brow: -.7, lx: .5, smile: -.25, open: t > .35 && t < .7 ? .1 : 1 }, { handF: [lerp(-40, 150, up), lerp(-320, -470, up)], handKindF: 'open', handAngleF: lerp(1.5, -1.35, up) });
  shade(c, .55);
  chip(c, gPop(t, .35, .22), 'HE REFUSES', '#ff6a4c', 330, 140);
}
function mWhisper(c, t, d) {
  const cam = camKeys(t, [[0, 560, 960, 1.06], [d, 470, 880, 1.26]]);
  gHall(c, cam, t + 7, () => {
    const a = ease(seg(t, 0, .55));
    puppet(c, 700, 2090, 1.72, { head: { lx: lerp(.5, -.8, a), brow: .2, rot: .06 * a, open: blink(t) }, calm: true, handF: [-40, -320], handB: [70, -318] }, 'musa', HALL_LOOK, -1);
    puppet(c, lerp(-60, 220, a), 2120, 1.72, { lean: .08 * a, head: { lx: .8, mouth: gTalk(t, .5, d), rot: .1, open: blink(t + 1.2) }, handF: [150, -560], handB: [60, -330], handKindF: 'open', calm: true }, 'maliElder', HALL_LOOK);
  });
  shade(c, .52);
}
function mSpeak(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 940, 1.1], [d, 540, 860, 1.3]]);
  const end = T.at('says') + .5;
  mClose(c, cam, t, { rot: -.07, brow: .35, smile: .35, ly: -.5, mouth: gTalk(t, .02, end), open: blink(t + 2) }, { handF: [38, -468], handKindF: 'open', handAngleF: -.4 });
  glow(c, 540, 380, 620, '255,226,150', .28);
  shade(c, .5);
}
function mKneel(c, t, d, T) {
  const walk = T.at('walks'), cam = camKeys(t, [[0, 430, 1120, 1.34], [d, 590, 1050, 1.1]]);
  gHall(c, cam, t + 9, () => {
    gSeated(c, t, 905, 1420, .64, 'sultan', HALL_LOOK, -1, { head: { brow: .5, lx: .6, open: blink(t) } });
    if (t < walk - .15) {
      const a = ease(seg(t, 0, .45));
      puppet(c, 350, 1580, .95, { hip: [-20, lerp(-389, -214, a)], lean: .22 * a, footF: [lerp(34, 78, a), -36, 0], footB: [lerp(-42, -172, a), -40, .7 * a], handF: [lerp(-40, 60, a), lerp(-320, -230, a)], handB: [90, lerp(-318, -220, a)], head: { rot: .22 * a, ly: .6, open: lerp(1, .15, a), smile: .2 }, calm: true }, 'musa', HALL_LOOK);
    } else {
      const u = t - walk + .15;
      puppet(c, 360 + u * 190, 1580, .95, Object.assign(walkPose(u * 1.2), { head: { smile: .3, lx: .5, open: blink(t) }, calm: true }), 'musa', HALL_LOOK);
    }
  });
  shade(c, .42);
}
function mSeated(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 1100, 1.0], [d, 540, 940, 1.2]]);
  gHall(c, cam, t + 11, () => {
    glow(c, 540, 900, 600, '255,205,110', .26);
    gSeated(c, t, 275, 1490, .86, 'musa', HALL_LOOK, 1, { head: { smile: .8, lx: .6, open: blink(t) } });
    gSeated(c, t, 805, 1490, .86, 'sultan', HALL_LOOK, -1, { handF: [150, -470], handKindF: 'open', head: { smile: .7, lx: .6, brow: .3, mouth: gTalk(t, .3, d), open: blink(t + 1.4) } });
  });
  shade(c, .4);
  chip(c, gPop(t, T.at('side') - .2), 'SIDE BY SIDE', '#ffc04d', 300, 100);
}
function mFlow(c, t, d, T) {
  const cam = camKeys(t, [[0, 460, 820, 1.35], [d, 540, 1030, 1.02]], easeOut);
  gBackdrop(c, cam, t, '#1a080c', '#7a3018');
  layer(c, cam, 1, () => {
    glow(c, 540, 1150, 700, '255,200,90', .4);
    const g = ease(seg(t, T.at('gold') - .3, d));
    c.save(); c.translate(290, 640); c.rotate(1.9 + Math.sin(t * 3) * .03); gBag(c, 0, 60, 2.1, HALL_LOOK, false); c.restore();
    gStream(c, t, [452, 690], [620, 1330], 30, 120, 56, 1.7);
    gPile(c, 600, 1500, 460, 90 + 270 * g, 36, 17);
    gSparkle(c, t, 240, 1180, 720, 320, 18);
  });
  shade(c, .45);
}
function mTreasury(c, t, d) {
  const cam = camKeys(t, [[0, 540, 1180, 1.02], [d, 540, 1100, 1.2]]);
  gHall(c, cam, t + 13, () => {
    fill(c, oval(540, 1520, 440, 50), '#0c0402', .5);
    gChest(c, 540, 1500, 1.25, ease(seg(t, 0, d * .85)), HALL_LOOK);
    gStream(c, t, [540, 520], [540, 1170], 22, 120, 30, 1.9);
    gBag(c, 130, 1620, 1.15, HALL_LOOK); gBag(c, 950, 1610, 1.05, HALL_LOOK);
  });
  gSparkle(c, t, 220, 1050, 640, 240, 12);
  shade(c, .46);
  chip(c, gPop(t, .25), 'THE ROYAL TREASURY', '#ffc04d', 320, 86);
}
function mOfficers(c, t, d) {
  const cam = camKeys(t, [[0, 360, 1150, 1.34], [d, 640, 1140, 1.2]]);
  gHall(c, cam, t + 15, () => {
    const folks = [[330, 'official'], [610, 'officer2'], [890, 'officer3']];
    folks.forEach(([x, o], i) => {
      const at = .15 + i * .5, got = gPop(t, at, .35);
      puppet(c, x, 1530, .68, { handF: [lerp(-30, 130, got), lerp(-320, -420, got)], handB: [76, -318], head: { smile: got, brow: .8 * got, lx: .7, mouth: .25 * got, open: blink(t + i) }, calm: true, held: got > 0 ? (k, at) => gBag(k, at[0], at[1] + 96 * got, .85 * got, HALL_LOOK) : undefined }, o, HALL_LOOK, -1);
      if (got > 0 && got < 1) gSparkle(c, t, x - 220, 1180, 200, 200, 6, i);
    });
    puppet(c, 60, 1560, .74, { handF: [180, -440 - Math.sin(t * 6) * 20], handB: [76, -318], handKindF: 'open', head: { smile: .8, lx: .7, open: blink(t + 4) }, calm: true }, 'musa', HALL_LOOK);
  });
  shade(c, .42);
  chip(c, gPop(t, .3), 'GOLD FOR EVERY OFFICER', '#ffc04d', 330, 80);
}
function gBazaar(c, cam, t, draw) {
  gCairo(c, cam, t, { mood: 'day', sun: [200, 330, 52], hz: 960 }, m => {
    gStall(c, 190, 1260, .78, '#c2542f', '#f1e7d2', m.look, 0); gStall(c, 890, 1250, .76, '#1f7a5c', '#f1e7d2', m.look, 1);
    if (draw) draw(m);
  });
}
function mMarket(c, t, d) {
  const cam = camKeys(t, [[0, 300, 1060, 1.35], [d, 640, 1090, 1.14]]);
  gBazaar(c, cam, t + 20, m => {
    person(c, t, 190, 1215, .36, 'merchant', 1, {}, m.look); person(c, t, 890, 1205, .36, 'officer2', -1, {}, m.look);
    gWalker(c, t, 150 + t * 70, 1450, .62, 'maliWoman', 0, m.look, 1, { held: (k, at) => gShirt(k, at[0], at[1] + 90, .38, m.look, .06) });
    gWalker(c, t, 600 + t * 40, 1400, .56, 'maliElder', .5, m.look, 1, { held: (k, at) => gBag(k, at[0], at[1] + 100, .8, m.look) });
    gWalker(c, t, 920 - t * 70, 1550, .72, 'maliGuard', .3, m.look, -1, { held: (k, at) => gBag(k, at[0], at[1] + 100, .8, m.look) });
    for (const [x0, x1, off] of [[330, 215, 0], [750, 865, .5]]) for (let i = 0; i < 3; i++) { const u = (t * .9 + off + i * .16) % 1; gCoin(c, lerp(x0, x1, u), lerp(1170, 1090, u) - Math.sin(u * Math.PI) * 90, 13, .4 + .6 * Math.abs(Math.sin(t * 8 + i))); }
  });
  shade(c, .34);
}
function mMerchant(c, t, d) {
  const cam = camKeys(t, [[0, 540, 980, 1.05], [d, 500, 940, 1.25]]);
  gBazaar(c, cam, t + 24, m => {
    const up = gPop(t, .1, .45), weigh = Math.sin(t * 7) * 12;
    puppet(c, 430, 2000, 1.6, { handF: [lerp(70, 160, up), lerp(-380, -468, up) + weigh], handB: [112, -396], handKindF: 'open', handAngleF: -.35, head: { smile: 1.2, brow: -.35, lx: .8, open: .65 * blink(t), rot: .09 }, calm: true }, 'merchant', m.look);
    const cx = 430 + lerp(70, 160, up) * 1.6 + 40, cy = 2000 + (lerp(-380, -468, up) + weigh) * 1.6 - 74;
    glow(c, cx, cy, 150, '255,215,110', .45 * up); gCoin(c, cx, cy, 52 * up, 1); gSparkle(c, t, cx - 80, cy - 80, 160, 160, 5);
    gPile(c, 840, 1600, 160, 110, 24, 52);
  });
  shade(c, .46);
  chip(c, gPop(t, .2), 'MERCHANTS OVERCHARGE', '#ff8a5c', 320, 84);
}
function mPrice(c, t, d, T) {
  const worth = T.at('worth'), sells = T.at('sells'), cam = camKeys(t, [[0, 540, 960, 1.14], [d, 540, 980, 1.0]], easeOut);
  gBackdrop(c, cam, t, '#150a14', '#5a2a30');
  layer(c, cam, 1, () => {
    glow(c, 540, 760, 560, '255,200,120', .3);
    line(c, [[540, 210], [540, 450]], '#2a180c', 10, 1, false);
    gShirt(c, 540, 720, 1.1, HALL_LOOK, Math.sin(t * 1.6) * .03);
    const a = gPop(t, worth - .1);
    if (a > 0) { gCoin(c, 270, 1230, 74 * a, 1); gPlate(c, a, 270, 1090, 'WORTH LESS THAN', '#cfe0e6', 52); }
    const b = gPop(t, sells - .05);
    if (b > 0) { for (let i = 0; i < 5; i++) { const q = gPop(t, sells + i * .13, .2); if (q > 0) gCoin(c, 800 + (i % 2 ? 66 : -66) * (i < 4 ? 1 : 0), 1190 + Math.floor(i / 2) * 105 - (1 - q) * 90, 62 * q, 1); } gPlate(c, b, 800, 1060, 'SOLD FOR FIVE', '#ff8a5c', 62); }
  });
  shade(c, .4);
}
function gPriceLine(c, x, y, w, h, u) {
  const pts = [[0, .18], [.14, .24], [.24, .16], [.36, .22], [.46, .4], [.56, .52], [.66, .72], [.76, .68], [.88, .84], [1, .82]].map(p => [x + p[0] * w, y + p[1] * h]);
  const shown = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const a = (i - 1) / (pts.length - 1), b = i / (pts.length - 1); if (u >= b) shown.push(pts[i]); else if (u > a) { const k = (u - a) / (b - a); shown.push([lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]); break; } else break; }
  if (shown.length > 1) { line(c, shown, '#1a0806', 34, 1, false); line(c, shown, '#ff6a4c', 20, 1, false); }
  const e = shown[shown.length - 1]; gCoin(c, e[0], e[1], 56, 1);
}
function mFall(c, t, d, T) {
  const drops = T.at('price'), cam = camKeys(t, [[0, 540, 940, 1.0], [d, 560, 1010, 1.14]]);
  gBackdrop(c, cam, t, '#0e0a18', '#4a2036');
  layer(c, cam, 1, () => {
    cel(c, box(90, 520, 900, 700, 30), { base: '#1d1522', shade: '#120c16', light: [-.5, -.8], depth: 30, lw: 8 });
    for (let i = 1; i < 6; i++) line(c, [[120, 520 + i * 116], [960, 520 + i * 116]], '#5a4a66', 3, .6, false);
    gPriceLine(c, 160, 590, 760, 560, ease(seg(t, .15, Math.max(drops + .4, d - .35))));
    gPile(c, 540, 1480, 420, 90 + 150 * ease(t / d), 28, 39);
  });
  gRain(c, t, 22, .8, 16);
  shade(c, .4);
  chip(c, gPop(t, drops - .1), 'GOLD PRICE FALLS', '#ff6a4c', 330, 104);
}
function gStudy(c, cam, t, top, bottom) {
  layer(c, cam, .45, () => {
    c.fillStyle = vgrad(c, -200, 1500, [[0, top], [1, bottom]]); c.fillRect(-1400, -1000, 3900, 3900);
    const win = smooth([[690, 940, 1], [690, 560], [730, 460], [830, 390, 1], [930, 460], [970, 560], [970, 940, 1]]);
    c.fillStyle = vgrad(c, 390, 940, [[0, '#0a1434'], [1, '#34508a']]); c.fill(win); c.save(); c.clip(win); stars(c, t, .9, 1000); moon(c, 880, 540, 34); c.restore();
    c.save(); c.strokeStyle = '#2a140c'; c.lineWidth = 26; c.stroke(win); c.restore();
    for (let r = 0; r < 3; r++) { const y = 520 + r * 190; cel(c, box(40, y, 440, 26, 6), { base: '#6a4228', shade: '#36200f', light: [-.3, -1], depth: 8, lw: 4 }); for (let i = 0; i < 9; i++) { const h = 90 + hash(r * 11 + i) * 60; cel(c, box(70 + i * 44, y - h, 34, h, 6), { base: ['#8e3a2a', '#2c5f7d', '#a9702a', '#1f6a52'][(i + r) % 4], shade: '#1c0c08', light: [-.5, -.8], depth: 10, lw: 3 }); } }
  });
}
function gDesk(c, y) {
  cel(c, box(-200, y, 1480, 90, 16), { base: '#7a4a28', shade: '#3a2010', light: [-.3, -1], depth: 30, lw: 5 });
  c.fillStyle = vgrad(c, y + 90, y + 900, [[0, '#3a2010'], [1, '#120802']]); c.fillRect(-200, y + 90, 1480, 900);
}
function mScholar(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 1040, 1.05], [d, 500, 1150, 1.2]]);
  gStudy(c, cam, t, '#1c0e12', '#5a3220');
  layer(c, cam, 1, () => {
    const w = Math.sin(t * 13) * 12;
    puppet(c, 360, 1900, 1.32, { handF: [222 + w, -442], handB: [160, -372], head: { ly: .55, lx: .4, rot: .1, open: blink(t) }, calm: true }, 'scholar', { light: [.8, -.4], rim: '#ffc070', rimW: 7, drop: 10 });
    gDesk(c, 1380);
    gScroll(c, 640, 1465, 470, 160, HALL_LOOK);
    for (let i = 0; i < 4; i++) { const u = seg(t, .3 + i * .55, .9 + i * .55); if (u > 0) line(c, [[470, 1418 + i * 30], [470 + 340 * u, 1418 + i * 30 + Math.sin(i) * 4]], '#3a2412', 8, .85, false); }
    gQuill(c, 628 + w * 1.3, 1405, .55);
    gOilLamp(c, 860, 1300, .9, t);
  });
  shade(c, .46);
  chip(c, gPop(t, T.at('twelve') - .1), '12 YEARS LATER', '#ffc04d', 300, 112);
}
function mTalk(c, t, d) {
  const cam = camKeys(t, [[0, 460, 1120, 1.32], [d, 600, 1090, 1.2]]);
  gBazaar(c, cam, t + 30, m => {
    person(c, t, 190, 1520, .74, 'officer2', 1, { handF: [150, -520], handKindF: 'open', head: { mouth: gTalk(t, 0, d), brow: .8, lx: .6, open: blink(t) } }, m.look);
    person(c, t, 580, 1500, .7, 'merchant', -1, { handF: [80, -400], head: { brow: .7, smile: .6, lx: .6, open: blink(t + 1) } }, m.look);
    person(c, t, 900, 1540, .74, 'officer3', -1, { handF: [120, -480], handKindF: 'open', head: { mouth: gTalk(t + 2, 0, d + 2), lx: .6, open: blink(t + 2) } }, m.look);
    for (const [x, y, at] of [[330, 830, .1], [760, 780, .6]]) { const q = gPop(t, at, .3); if (q > 0) { c.save(); c.translate(x, y + Math.sin(t * 3 + x) * 8); c.scale(q, q); cel(c, smooth([[-130, -90], [0, -120], [130, -90], [150, 0], [110, 70], [10, 84], [-40, 150, 1], [-50, 80], [-130, 60], [-150, -10]]), { base: '#f6efe0', shade: '#c8bda4', light: [-.6, -.7], depth: 22, lw: 6 }); gCoin(c, -6, -14, 62, 1); c.restore(); } }
  });
  shade(c, .38);
}
function mStill(c, t, d, T) {
  const cam = camKeys(t, [[0, 600, 1010, 1.14], [d, 540, 960, 1.0]]);
  gBackdrop(c, cam, t, '#0e0a18', '#3a2440');
  layer(c, cam, 1, () => {
    cel(c, box(90, 560, 900, 660, 30), { base: '#1d1522', shade: '#120c16', light: [-.5, -.8], depth: 30, lw: 8 });
    for (let x = 130; x < 940; x += 70) line(c, [[x, 740], [x + 42, 740]], '#ffe08a', 10, .9, false);
    c.save(); c.font = '56px Anton'; c.fillStyle = '#ffe08a'; c.fillText('PRICE BEFORE MUSA', 140, 700); c.restore();
    const u = ease(seg(t, 0, d * .7)), x = lerp(560, 850, u), y = 1040 + Math.sin(t * 2.2) * 10, pts = [[140, 1070], [300, 1040], [430, 1078], [lerp(430, 560, u), 1048], [x, y]];
    line(c, pts, '#1a0806', 34); line(c, pts, '#ff6a4c', 20); gCoin(c, x, y, 54, 1);
    const g = gPop(t, .5, .4);
    if (g > 0) { c.save(); c.globalAlpha = g; const b = lerp(780, 948, g); line(c, [[850, 780], [850, b]], '#f6efe0', 12, 1, false); fill(c, poly([[850, b + 26], [826, b - 8], [874, b - 8]]), '#f6efe0'); c.textAlign = 'center'; c.font = '62px Anton'; c.fillStyle = '#f6efe0'; c.fillText('12 YEARS ON', 540, 1180); c.restore(); }
  });
  shade(c, .4);
  chip(c, gPop(t, T.at('not') - .1), 'STILL NOT RECOVERED', '#ff6a4c', 340, 92);
}
function mRoad(c, t, d) {
  const cam = camKeys(t, [[0, 380, 1040, 1.1], [d, 640, 1090, 1.34]]);
  gDunes(c, cam, t + 14, { mood: 'dusk', sun: [880, 860, 62], hz: 1000 }, m => {
    gCamel(c, t * .7, 960 - t * 50, 1330, .42, 2, m.look, false, -1);
    puppet(c, 620 - t * 60, 1520, .82, Object.assign(walkPose(t * .8), { head: { worry: .8, ly: .4, open: .7 * blink(t), rot: .1 }, calm: true }), 'musa', m.look, -1);
    gCamel(c, t * .7, 960 - t * 60, 1560, .68, .6, m.look, false, -1);
  });
  shade(c, .46);
  chip(c, gPop(t, .2), 'THE TWIST', '#ff6a4c', 330, 130);
}
function mEmpty(c, t, d, T) {
  const out = T.at('out'), cam = camKeys(t, [[0, 540, 1180, 1.05], [d, 540, 1210, 1.32]], easeOut);
  gBackdrop(c, cam, t, '#07060f', '#2c1c2a');
  layer(c, cam, 1, () => {
    glow(c, 540, 1000, 520, '170,190,255', .22);
    fill(c, oval(540, 1520, 440, 50), '#020104', .6);
    gChest(c, 540, 1500, 1.35, 0, GM.night.look);
    // the last coin spins down and settles
    const u = ease(seg(t, .15, out)); gCoin(c, lerp(300, 690, u), lerp(640, 1196, u * u) - (u >= 1 ? 0 : Math.abs(Math.sin(u * 9)) * 40), 34, u >= 1 ? .32 : .25 + .75 * Math.abs(Math.sin(t * 15)), u >= 1 ? .1 : t * 4);
    for (let i = 0; i < 3; i++) { const q = (t * .5 + i / 3) % 1; fill(c, circle(470 + i * 70 + Math.sin(q * 7) * 30, 1050 - q * 260, 14 + q * 28), '#8a80a8', .18 * (1 - q)); }
  });
  shade(c, .55);
  chip(c, gPop(t, out - .1, .22), 'OUT OF GOLD', '#ff6a4c', 360, 130);
}
function mBorrow(c, t, d, T) {
  const borrow = T.at('borrow'), cam = camKeys(t, [[0, 400, 1080, 1.3], [d, 560, 1070, 1.12]]);
  gCairo(c, cam, t + 40, { mood: 'night', stars: .8, hz: 1060 }, () => {
    gStall(c, 900, 1420, 1.0, '#7c2f45', '#c9a060', HALL_LOOK, 1);
    const a = ease(seg(t, borrow - .5, borrow + .3));
    puppet(c, 280, 1600, .94, { lean: .07, handF: [lerp(40, 190, a), -392], handB: [90, -340], handKindF: 'open', head: { worry: .7, ly: .35, lx: .5, open: blink(t) }, calm: true }, 'musa', HALL_LOOK);
    puppet(c, 820, 1600, .94, { handF: [lerp(70, 196, a), lerp(-380, -440, a)], handB: [80, -320], head: { smile: 1.1, brow: -.3, lx: .7, open: .75 * blink(t + 1) }, calm: true }, 'merchant', HALL_LOOK, -1);
    gBag(c, lerp(690, 520, a), lerp(1250, 1290, a), .72, HALL_LOOK);
    glow(c, 480, 1200, 520, '255,175,80', .2);
  });
  shade(c, .44);
  chip(c, gPop(t, borrow - .1), 'NOW HE BORROWS', '#ff8a5c', 300, 104);
}
function mLedger(c, t, d, T) {
  const dear = T.at('dearly'), cam = camKeys(t, [[0, 540, 940, 1.0], [d, 540, 960, 1.14]]);
  gStudy(c, cam, t + 2, '#140a0e', '#3c2018');
  layer(c, cam, 1, () => {
    gDesk(c, 1360);
    gScroll(c, 540, 900, 760, 720, HALL_LOOK);
    c.save(); c.textAlign = 'center'; c.fillStyle = '#3a2210';
    const a = gPop(t, .1), b = gPop(t, dear - .35);
    c.globalAlpha = a; c.font = '700 66px Crimson'; c.fillText('they lend', 540, 690); c.font = '190px Anton'; c.fillText('300', 540, 880);
    c.globalAlpha = b; c.font = '700 66px Crimson'; c.fillText('and make', 540, 990); c.fillStyle = '#a3241a'; c.font = '230px Anton'; c.fillText('700', 540, 1205);
    c.restore();
    gOilLamp(c, 130, 1340, .9, t); gPile(c, 910, 1420, 160, 100, 22, 66);
  });
  shade(c, .4);
}
// the map: an original drawing in the spirit of a medieval sea chart
function gChart(c, t, king) {
  gScroll(c, 540, 960, 900, 1000, HALL_LOOK);
  c.save(); c.beginPath(); c.rect(120, 490, 840, 940); c.clip();
  for (const [ox, oy] of [[330, 660], [270, 1250]]) { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; line(c, [[ox, oy], [ox + Math.cos(a) * 1100, oy + Math.sin(a) * 1100]], i % 4 ? '#8a5a30' : '#a3241a', 2.5, .38, false); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; fill(c, poly([[ox + Math.cos(a) * (i % 2 ? 44 : 78), oy + Math.sin(a) * (i % 2 ? 44 : 78)], [ox + Math.cos(a + .35) * 16, oy + Math.sin(a + .35) * 16], [ox + Math.cos(a - .35) * 16, oy + Math.sin(a - .35) * 16]]), i % 2 ? '#2c5f7d' : '#a3241a'); } }
  cel(c, smooth([[120, 560, 1], [330, 590], [420, 545], [520, 610], [640, 575], [730, 640], [880, 600], [960, 650, 1], [960, 480, 1], [120, 480, 1]]), { base: '#d3b374', shade: '#a98a50', light: [-.5, -.8], depth: 14, lw: 4 });
  line(c, [[130, 720], [300, 752], [470, 718], [610, 772], [800, 735], [950, 790]], '#6a4420', 6, .85);
  for (let i = 0; i < 9; i++) { const x = 180 + i * 90, y = 835 + Math.sin(i * 1.7) * 18; fill(c, poly([[x - 34, y + 26], [x, y - 26], [x + 34, y + 26]]), '#8e5a2c', .75); }
  c.restore();
  if (king > 0) {
    c.save(); c.globalAlpha = king;
    glow(c, 600, 1060, 340, '255,200,70', .5, 'source-over');
    gThrone(c, 500, 1370, .5, HALL_LOOK);
    puppet(c, 500, 1370, .5, { hip: [-40, -326], footF: [150, -36, 0], footB: [104, -40, 0], handF: [196, -486], handB: [90, -420], head: { smile: .4, lx: .6, open: 1 }, calm: true }, 'musa', HALL_LOOK);
    c.save(); c.translate(500, 1370); c.scale(.5, .5);
    gRobe(c, OUTFITS.musa, HALL_LOOK);
    line(c, [[-70, -300], [-96, -640]], '#3a2208', 22, 1, false); line(c, [[-70, -300], [-96, -640]], '#f0bd45', 13, 1, false); gCoin(c, -98, -660, 26, 1);
    c.restore();
    const g = 1 + Math.sin(t * 4) * .03; gCoin(c, 660, 1085, 82 * g, 1); gSparkle(c, t, 580, 990, 180, 200, 6);
    c.restore();
    c.save(); c.globalAlpha = king; c.textAlign = 'center'; c.fillStyle = '#6a1c12'; c.font = '700 54px Crimson'; c.fillText('KING OF MALI', 520, 1424); c.restore();
  }
}
function mMapmaker(c, t, d, T) {
  const cam = camKeys(t, [[0, 520, 1080, 1.05], [d, 580, 1170, 1.24]]);
  gStudy(c, cam, t + 5, '#10141c', '#4a3424');
  layer(c, cam, 1, () => {
    const w = Math.sin(t * 11) * 16;
    puppet(c, 330, 1900, 1.32, { handF: [226 + w, -442], handB: [150, -374], head: { ly: .55, lx: .4, rot: .12, smile: .3, open: blink(t) }, calm: true }, 'mapper', { light: [.8, -.4], rim: '#ffc070', rimW: 7, drop: 10 });
    gDesk(c, 1380);
    c.save(); c.translate(680, 1480); c.scale(.62, .2); c.translate(-540, -960); gChart(c, t, 0); c.restore();
    gQuill(c, 600 + w * 1.3, 1415, .6); gOilLamp(c, 900, 1290, .8, t);
  });
  shade(c, .46);
  chip(c, gPop(t, T.at('Majorca') - .2), 'MAJORCA, 1375', '#ffc04d', 300, 112);
}
function mMap(c, t, d, T) {
  const gold = T.at('holding'), cam = camKeys(t, [[0, 540, 960, 1.0], [gold, 540, 1040, 1.12], [d, 620, 1090, 1.5]]);
  gBackdrop(c, cam, t, '#140a08', '#3a2012');
  layer(c, cam, 1, () => gChart(c, t, gPop(t, .1, .6)));
  shade(c, .4);
}
function mFinale(c, t, d, T) {
  const cam = camKeys(t, [[0, 600, 1150, 1.5], [d - 1.6, 540, 1010, 1.03], [d, 540, 990, 1.0]], easeOut);
  gDunes(c, cam, t + 22, { mood: 'gold', sun: [760, 760, 80], hz: 1000 }, m => {
    for (let i = 0; i < 4; i++) gCamel(c, t * .6, 80 + i * 190 + t * 14, 1090, .2, i * 1.4, m.look);
    puppet(c, 430, 1390, .84, { handF: [150, -470 + Math.sin(t * 2) * 8], handB: [-30, -320], handKindF: 'open', head: { smile: .8, lx: .4, open: blink(t) }, calm: true }, 'musa', { ...m.look });
    gCoin(c, 586, 944 + Math.sin(t * 2) * 7, 44, 1); glow(c, 586, 944, 210, '255,215,110', .5); gSparkle(c, t, 506, 864, 170, 160, 7);
    gPile(c, 840, 1390, 220, 140, 26, 91);
  });
  shade(c, .4);
  c.fillStyle = vgrad(c, 1250, 1920, [[0, 'rgba(12,6,10,0)'], [.45, `rgba(12,6,10,${.72 * ease(seg(t, T.at(T.p.after) - .1, T.at(T.p.after) + .4))})`], [1, 'rgba(12,6,10,.4)']]); c.fillRect(0, 1250, W, 670);
  endCard(c, t, d, T);
}

const gCoins = (n, at = .05, gap = .12, g = .07) => Array.from({ length: n }, (_, k) => ['drip', at + k * gap, g, (k % 3 - 1) * .4]);
Object.assign(SHOT_LIBRARY, {
  mTitle: { draw: mTitle, cues: (T, d) => [['shimmer', .05, .1], ...gCoins(8, .1, .16)] },
  mSkyline: { draw: mSkyline, cues: T => [['birds', .1, .05, .3, 1.8], ['hit', T.at('one#2'), .14]] },
  mThrone: { draw: mThrone, cues: () => [['hit', .15, .2], ['shimmer', .2, .08]] },
  mMali: { draw: mMali, cues: T => [['birds', .1, .05, -.3, 2], ['shimmer', T.at('rich') - .2, .11]] },
  mDesert: { draw: mDesert, cues: (T, d) => [['wash', 0, .05, 0, d], ['step', .3, .1], ['step', .9, .09], ['step', 1.5, .1]] },
  mCaravan: { draw: mCaravan, cues: () => [['step', .1, .12], ['step', .55, .1], ['step', 1.0, .12], ['creak', .5, .06]] },
  mEndless: { draw: mEndless, cues: (T, d) => [['wash', 0, .06, 0, d], ['rise', 0, .06, 0, 1.4]] },
  mArrive: { draw: mArrive, cues: () => [['birds', .1, .06, 0, 1.4], ['step', .3, .12], ['step', .8, .11]] },
  mCourt: { draw: mCourt, cues: () => [['hit', .1, .14], ['step', .5, .07]] },
  mPoint: { draw: mPoint, cues: T => [['thud', T.at('ground'), .18]] },
  mRefuse: { draw: mRefuse, cues: () => [['hit', .35, .28]] },
  mWhisper: { draw: mWhisper, cues: () => [['whoosh', .1, .06, -.4]] },
  mSpeak: { draw: mSpeak, cues: () => [['shimmer', .15, .07]] },
  mKneel: { draw: mKneel, cues: T => [['thud', .4, .14], ['step', T.at('walks') + .25, .1], ['step', T.at('walks') + .7, .1]] },
  mSeated: { draw: mSeated, cues: () => [['shimmer', .2, .08]] },
  mFlow: { draw: mFlow, cues: (T, d) => [['rise', 0, .07, 0, .9], ...gCoins(12, .15, .12, .08), ['shimmer', .6, .09]] },
  mTreasury: { draw: mTreasury, cues: () => [...gCoins(9, .05, .12, .08), ['thud', .15, .12]] },
  mOfficers: { draw: mOfficers, cues: () => [['thud', .3, .14, -.4], ['thud', .8, .14], ['thud', 1.3, .14, .4], ['shimmer', 1.35, .06]] },
  mMarket: { draw: mMarket, cues: (T, d) => [['birds', .2, .04, .3, 1.6], ...gCoins(7, .2, .26, .06)] },
  mMerchant: { draw: mMerchant, cues: () => [...gCoins(5, .2, .14, .06)] },
  mPrice: { draw: mPrice, cues: T => [['thud', T.at('worth'), .14, -.4], ...Array.from({ length: 5 }, (_, k) => ['drip', T.at('sells') + .1 + k * .13, .11, .4])] },
  mFall: { draw: mFall, cues: T => [['whoosh', .3, .1], ['hit', T.at('price') + .15, .24]] },
  mScholar: { draw: mScholar, cues: (T, d) => [['scratch', .3, .08, .2, Math.max(.6, d - .6)], ['crackle', 0, .04, .4, d]] },
  mTalk: { draw: mTalk, cues: () => [['whoosh', .1, .05, -.4], ['whoosh', .6, .05, .4]] },
  mStill: { draw: mStill, cues: T => [['hit', T.at('not'), .18]] },
  mRoad: { draw: mRoad, cues: (T, d) => [['hit', .05, .22], ['wash', 0, .07, 0, d]] },
  mEmpty: { draw: mEmpty, cues: T => [['drip', T.at('out') - .05, .16], ['hit', T.at('out'), .2]] },
  mBorrow: { draw: mBorrow, cues: T => [['thud', T.at('borrow') + .2, .14], ...gCoins(3, .5, .2, .06)] },
  mLedger: { draw: mLedger, cues: T => [['scratch', .1, .08, 0, .7], ['hit', T.at('dearly') - .15, .24]] },
  mMapmaker: { draw: mMapmaker, cues: (T, d) => [['scratch', .2, .08, .2, Math.max(.6, d - .5)], ['crackle', 0, .04, .4, d]] },
  mMap: { draw: mMap, cues: T => [['whoosh', .05, .09], ['shimmer', T.at('holding'), .12]] },
  mFinale: { draw: mFinale, endCard: true, cues: T => [['shimmer', .15, .08], ['hit', T.at(T.p.after), .26]] }
});
