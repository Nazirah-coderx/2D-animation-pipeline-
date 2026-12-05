// Shot library, valley set: a parable told with one bag of seed. Three families keep
// one colour each all the way through: first = rust, second = blue, third = gold.
'use strict';
const RUST = '#c4553a', BLUE = '#4c86b8', GOLD = '#e2a93a';
const EARTH = ['#9a5f40', '#68392a'];
const folk = (coat, extra) => Object.assign({
  coat, legs: ['#4b3a30', '#2c201a'], boot: ['#3a2a20', '#1c120c'], cap: null, hair: ['#221612', '#120b08'],
  scarf: null, style: 'shirt', beard: null, skin: EARTH, eye: '#4a2a14'
}, extra);
Object.assign(OUTFITS, {
  rustMan: folk(['#c9674a', '#8a3a28'], { beard: 'short' }),
  rustWoman: folk(['#b4492f', '#74281a'], { woman: true, style: 'tunic', wrap: ['#e07a4c', '#9c4426'], sash: '#e8c58a' }),
  rustKid: folk(['#d98862', '#9b5238'], {}),
  blueMan: folk(['#5f93bd', '#35607f'], { straw: true, beard: 'moustache' }),
  blueWoman: folk(['#3f74a4', '#244766'], { woman: true, style: 'tunic', wrap: ['#79b0d6', '#3f6f92'], sash: '#e6d5aa' }),
  goldWoman: folk(['#d9a032', '#946718'], { woman: true, style: 'tunic', wrap: ['#f2c353', '#a97b22'], sash: '#6d3a24' }),
  goldMan: folk(['#cf9a3c', '#8c631f'], { beard: 'full' }),
  goldKid: folk(['#e8bd62', '#a98134'], {}),
  trader: folk(['#4d4a78', '#2d2b4c'], { style: 'tunic', wrap: ['#e9ddc1', '#a3957a'], sash: '#c4553a', beard: 'full' })
});

// ---- light and land ---------------------------------------------------------
const MOODS = {
  day: { sky: ['#2e6c9c', '#7fb8c6', '#f6dfb0'], far: ['#7da0a4', '#547780'], mid: ['#6b8f4e', '#3d5c30'], land: ['#a8764a', '#684224'], cloud: '252,246,232', look: { light: [-.7, -.7], rim: '#ffe6b8', rimW: 5, drop: 8 } },
  dawn: { sky: ['#2c315a', '#a9627c', '#ffc88c'], far: ['#7b6283', '#4d3d60'], mid: ['#5c5a45', '#35352a'], land: ['#80563a', '#46291c'], cloud: '255,196,160', look: { light: [.8, -.5], rim: '#ffc38c', rimW: 6, drop: 8 } },
  storm: { sky: ['#040a13', '#192c3a', '#4b6870'], far: ['#20394a', '#102431'], mid: ['#223c30', '#0f211b'], land: ['#44352a', '#1f1813'], cloud: '8,15,24', look: { light: [-.8, -.6], rim: '#9fd0e8', rimW: 5, drop: 8 } },
  night: { sky: ['#030817', '#10244a', '#2d4a70'], far: ['#1c2c4a', '#0f1a30'], mid: ['#1b2a2c', '#0c1618'], land: ['#33291f', '#17110d'], cloud: '30,44,76', look: { light: [-.2, -1], rim: '#ffb766', rimW: 6, drop: 8 } },
  dusk: { sky: ['#272a58', '#b9585a', '#ffc362'], far: ['#8a5670', '#5a3552'], mid: ['#6a5530', '#3b2f1b'], land: ['#8e5a32', '#4c2c18'], cloud: '255,160,110', look: { light: [.75, -.55], rim: '#ffd07a', rimW: 6, drop: 8 } },
  drought: { sky: ['#b9713f', '#e5a75e', '#fbe0a6'], far: ['#bd8459', '#8f5c3c'], mid: ['#ab7f42', '#755228'], land: ['#c5955a', '#8c6030'], cloud: '255,225,180', look: { light: [-.3, -1], rim: '#fff0c4', rimW: 6, drop: 8 } }
};
function ridge(c, base, amp, cols, seed, look) {
  const pts = [[-1000, 2700, 1]];
  for (let i = 0; i <= 14; i++) pts.push([-1000 + i * 220, base - amp * (noise(seed + i * .83) * 1.5 - .3) - (i % 3 === 1 ? amp * .35 : 0)]);
  pts.push([2100, 2700, 1]);
  cel(c, smooth(pts), { base: cols[0], shade: cols[1], light: look.light, depth: 40, lw: 3 });
}
function sunDisc(c, x, y, r, rgb = '255,214,140') {
  glow(c, x, y, r * 8, rgb, .42); glow(c, x, y, r * 2.6, rgb, .6); fill(c, circle(x, y, r), '#fff1cc');
}
function hut(c, x, y, s, look, tilt = 0, door = 'dark') {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s);
  cel(c, poly([[-118, 0], [-108, -150], [108, -150], [118, 0]]), { base: '#b98a5e', shade: '#7a5436', ...look, depth: 34 });
  cel(c, smooth([[-166, -138, 1], [-80, -214], [0, -266], [82, -212], [166, -138, 1], [60, -154], [-60, -154]]), { base: '#8a6a34', shade: '#53401d', ...look, depth: 26 });
  for (let i = -5; i <= 5; i++) line(c, [[i * 8, -250], [i * 29, -152]], '#47351a', 3.5, .6, false);
  fill(c, box(-34, -96, 68, 96, 26), door === 'lit' ? '#ffbe62' : '#24170f');
  fill(c, box(54, -106, 34, 34, 6), door === 'lit' ? '#ffbe62' : '#2c1c12');
  c.restore();
}
function tree(c, x, y, s, look, leaves = true, sway = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  cel(c, smooth([[-18, 0, 1], [-10, -90], [-44, -160], [-24, -166], [0, -118], [26, -178], [44, -170], [12, -88], [20, 0, 1]]), { base: '#6a452c', shade: '#38210f', ...look, depth: 14 });
  if (!leaves) for (const b of [[[-22, -150], [-78, -196], [-92, -250]], [[-60, -180], [-112, -190], [-134, -220]], [[26, -166], [78, -206], [86, -262]], [[56, -190], [112, -196], [138, -232]], [[0, -122], [8, -196], [-14, -246]], [[4, -190], [34, -232]]]) { line(c, b, '#1c1009', 17); line(c, b, '#6a452c', 9); }
  if (leaves) for (const [dx, dy, r] of [[-60, -188, 62], [46, -206, 70], [-6, -246, 68], [4, -178, 52]]) cel(c, oval(dx + sway, dy, r, r * .82), { base: '#4f7d41', shade: '#2c4c26', ...look, depth: 22, lw: 3 });
  c.restore();
}
function tufts(c, t, y, x0, x1, n, color, seed = 2) {
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, hash(seed + i)), yy = y + hash(seed + i + 40) * 90, h = 26 + hash(i + 3) * 40, w = Math.sin(t * 1.7 + i) * 6;
    for (let k = -2; k <= 2; k++) line(c, [[x + k * 7, yy], [x + k * 13 + w, yy - h * (1 - Math.abs(k) * .18)]], color, 4, .85, false);
  }
}
// sky, ridges and ground; draw() paints the subject plane
function valley(c, cam, t, o, draw) {
  const m = MOODS[o.mood || 'day'], hz = o.horizon || 1010;
  layer(c, cam, .05, () => { c.fillStyle = vgrad(c, -300, hz + 80, [[0, m.sky[0]], [.58, m.sky[1]], [1, m.sky[2]]]); c.fillRect(-1400, -1200, 3900, 4400); if (o.stars) stars(c, t, o.stars); });
  if (o.sun) layer(c, cam, .1, () => sunDisc(c, o.sun[0], o.sun[1], o.sun[2], o.sunRgb));
  if (o.moon) layer(c, cam, .1, () => moon(c, o.moon[0], o.moon[1], o.moon[2]));
  layer(c, cam, .18, () => clouds(c, t, { y: o.cloudY || 60, h: 520, n: o.cloudN || 9, color: m.cloud, key: 'v' + (o.mood || 'day'), alpha: o.cloudA || .75, speed: o.cloudSpeed || 12 }));
  if (o.flash) layer(c, cam, .2, () => bolt(c, o.boltX || 820, -60, hz, 17, o.flash));
  layer(c, cam, .3, () => ridge(c, hz - 120, 190, m.far, 3, m.look));
  layer(c, cam, .55, () => {
    ridge(c, hz - 6, 110, m.mid, 11, m.look);
    if (o.huts !== false) { hut(c, 170, hz - 18, .42, m.look); hut(c, 300, hz + 4, .34, m.look); hut(c, 930, hz - 8, .4, m.look); tree(c, 40, hz + 6, .55, m.look); tree(c, 806, hz + 2, .48, m.look); }
  });
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, hz, 2300, [[0, m.land[0]], [1, m.land[1]]]); c.fill(smooth([[-1200, hz + 40], [-300, hz + 4], [400, hz + 30], [900, hz - 4], [1500, hz + 26], [2300, hz + 10], [2300, 2900, 1], [-1200, 2900, 1]]));
    for (let i = 0; i < 80; i++) { const x = -700 + hash(i + 8) * 2400, y = hz + 70 + Math.pow(hash(i + 19), 1.2) * 900, w = 20 + hash(i + 4) * 70; fill(c, oval(x, y, w, w * .18), m.land[1], .45); }
    if (draw) draw(m);
  });
}
// ---- seed, grain and crops --------------------------------------------------
function grain(c, x, y, r, a, color = '#e8b84e') {
  c.save(); c.translate(x, y); c.rotate(a);
  const p = oval(0, 0, r * 1.55, r);
  c.strokeStyle = '#4a2c0c'; c.lineWidth = Math.max(1.5, r * .3); c.stroke(p); c.fillStyle = color; c.fill(p);
  c.fillStyle = 'rgba(255,240,190,.75)'; c.fill(oval(-r * .3, -r * .28, r * .62, r * .24));
  c.restore();
}
function heap(c, x, y, w, h, r, seed) {
  if (w < 4 || h < 2) return;
  cel(c, smooth([[x - w, y, 1], [x - w * .62, y - h * .62], [x - w * .1, y - h], [x + w * .5, y - h * .72], [x + w, y, 1], [x + w * .3, y + h * .12], [x - w * .4, y + h * .12]]), { base: '#d39a34', shade: '#8a5c17', light: [-.5, -.8], depth: Math.max(6, h * .25), lw: 4 });
  const n = Math.min(160, Math.floor(w * h / (r * r * 5)));
  for (let i = 0; i < n; i++) {
    const u = hash(seed + i) * 2 - 1, v = hash(seed + i + 61);
    grain(c, x + u * w * .86, y - v * h * (1 - u * u) * .9, r, hash(seed + i + 9) * TAU, i % 4 ? '#e8b84e' : '#f6d37a');
  }
}
// falling stream of seeds between two points; amount 0..1 gates it
function pour(c, t, from, to, amount, r = 9, spread = 26, n = 46) {
  if (amount <= 0) return;
  for (let i = 0; i < n; i++) {
    const u = (t * 1.9 + hash(i * 3)) % 1; if (hash(i + 5) > amount) continue;
    const x = lerp(from[0], to[0], u) + (hash(i) - .5) * spread * (.25 + u), y = lerp(from[1], to[1], u * u);
    grain(c, x, y, r, t * 6 + i);
  }
}
// Origin at the base centre. full 0..1 plumps the cloth.
function sack(c, x, y, s, tie, full = 1, tilt = 0, look = MOODS.day.look) {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s);
  const h = lerp(120, 250, full), w = lerp(150, 112, full);
  const body = smooth([[-w, -16], [-w * .96, -h * .5], [-w * .5, -h * .86], [-34, -h], [34, -h], [w * .5, -h * .86], [w * .98, -h * .48], [w, -14], [w * .6, 4], [-w * .6, 4]]);
  cel(c, smooth([[-34, -h + 6], [-68, -h - 52], [-24, -h - 36], [0, -h - 62], [28, -h - 38], [66, -h - 54], [34, -h + 6]]), { base: '#d2b27c', shade: '#8f7146', ...look, depth: 14 });
  cel(c, body, { base: '#cba96f', shade: '#86673c', ...look, depth: 36 });
  c.save(); c.clip(body);
  for (let i = 0; i < 14; i++) line(c, [[-w + hash(i) * w * 2, -h + hash(i + 3) * h], [-w + hash(i) * w * 2 + 26, -h + hash(i + 3) * h + 5]], '#7d5f34', 3, .45, false);
  line(c, [[-w * .55, -h * .8], [-w * .3, -h * .45], [-w * .45, -h * .1]], '#6d5030', 6, .4);
  c.restore();
  line(c, [[-42, -h + 2], [0, -h + 12], [42, -h + 2]], '#1c1009', 26); line(c, [[-42, -h + 2], [0, -h + 12], [42, -h + 2]], tie, 17);
  line(c, [[22, -h + 10], [48, -h + 52], [40, -h + 74]], tie, 10);
  // wheat sprig emblem
  const ey = -h * .4;
  line(c, [[0, ey + 46], [0, ey - 40]], '#6b4418', 6, 1, false);
  for (let i = 0; i < 4; i++) for (const k of [-1, 1]) grain(c, k * 17, ey - 30 + i * 21, 8, k * -.9, '#a9741f');
  c.restore();
}
function stalk(c, x, y, h, ripe, sway) {
  if (h < 3) return;
  const col = ripe > .5 ? '#dca43c' : '#6f9c3e', dk = ripe > .5 ? '#8c5f19' : '#3d6126', tip = [x + sway, y - h];
  line(c, [[x, y], [x + sway * .25, y - h * .55], tip], dk, Math.max(3, h * .07));
  line(c, [[x, y], [x + sway * .25, y - h * .55], tip], col, Math.max(1.5, h * .038));
  line(c, [[x + sway * .12, y - h * .3], [x - h * .24 + sway * .3, y - h * .52]], col, Math.max(2, h * .045));
  if (h > 34) { const r = h * .055; for (let i = 0; i < 4; i++) for (const k of [-1, 1]) grain(c, tip[0] + k * r * .9, tip[1] + i * r * 1.45, r, k * -.95, col); grain(c, tip[0], tip[1] - r * 1.3, r, -Math.PI / 2, col); }
}
// A field patch in perspective: q = [farLeft, farRight, nearRight, nearLeft].
const quadAt = (q, u, v) => [lerp(lerp(q[0][0], q[1][0], u), lerp(q[3][0], q[2][0], u), v), lerp(lerp(q[0][1], q[1][1], u), lerp(q[3][1], q[2][1], u), v)];
function plot(c, t, q, o = {}) {
  const soil = o.soil || ['#6c4224', '#40240f'];
  cel(c, poly(q), { base: soil[0], shade: soil[1], light: [-.3, -1], depth: 12, lw: 4 });
  for (let i = 1; i < 9; i++) line(c, [quadAt(q, i / 9, 0), quadAt(q, i / 9, 1)], soil[1], 9, .8, false);
  const g = o.grow || 0; if (g <= 0) return;
  const rows = o.rows || 7, cols = o.cols || 10, tall = o.h || 150;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const v = (j + .6) / rows, u = (i + .5 + (hash(i * 7 + j) - .5) * .5) / cols, p = quadAt(q, u, v);
    const own = clamp(g * 1.35 - hash(i + j * 13) * .35);
    stalk(c, p[0], p[1], tall * (.45 + v * .65) * own, o.ripe || 0, Math.sin(t * 1.8 + i * .5 + j) * 7 * own);
  }
}
function cracks(c, x0, x1, y0, y1, n, a = .75) {
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, hash(i + 31)), y = lerp(y0, y1, hash(i + 57)), s = .5 + (y - y0) / (y1 - y0);
    line(c, [[x, y], [x + 40 * s, y + 8 * s], [x + 52 * s, y + 30 * s], [x + 96 * s, y + 34 * s]], '#4a2c12', 4 * s, a, false);
    line(c, [[x + 40 * s, y + 8 * s], [x + 62 * s, y - 14 * s]], '#4a2c12', 3 * s, a, false);
  }
}
// ---- props --------------------------------------------------------------
function bowl(c, x, y, s, level, look = MOODS.night.look) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (level > .03) heap(c, 0, -34, 52, 36 * level, 6, 5);
  cel(c, smooth([[-68, -40, 1], [68, -40, 1], [46, 4], [0, 14], [-46, 4]]), { base: '#8f5a3c', shade: '#4d2b1a', ...look, depth: 18 });
  line(c, [[-66, -38], [66, -38]], '#c98d62', 7, 1, false);
  c.restore();
}
function fire(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glow(c, 0, -60, 640, '255,140,50', .34 * flicker(t)); glow(c, 0, -40, 200, '255,190,90', .55 * flicker(t + 3));
  for (const [dx, r] of [[-70, .22], [70, -.22], [0, 0]]) { c.save(); c.translate(dx, 6); c.rotate(r); cel(c, box(-80, -14, 160, 28, 14), { base: '#5a361f', shade: '#2a170b', light: [0, -1], depth: 10, lw: 4 }); c.restore(); }
  for (let i = 0; i < 7; i++) {
    const dx = (i - 3) * 26, h = (100 + hash(i) * 70) * (.7 + .5 * noise(t * 7 + i * 4)), lean = (noise(t * 5 + i) - .5) * 40;
    const flame = smooth([[dx - 30, -8], [dx - 18 + lean * .4, -h * .55], [dx + lean, -h, 1], [dx + 20 + lean * .3, -h * .5], [dx + 30, -8]]);
    fill(c, flame, i % 2 ? '#ff7a24' : '#ffa22e', .92); c.save(); c.translate(dx * .3, -3); c.scale(.7, .62); fill(c, flame, '#ffe27a', .8); c.restore();
  }
  for (let i = 0; i < 16; i++) { const u = (t * .7 + hash(i + 2)) % 1; fill(c, circle((hash(i) - .5) * 150 + Math.sin(u * 8 + i) * 30, -90 - u * 330, 3.5 * (1 - u)), '#ffd27a', 1 - u); }
  c.restore();
}
function flagStake(c, x, y, s, color, t, look = MOODS.day.look, dir = 1) {
  c.save(); c.translate(x, y); c.scale(s * dir, s);
  cel(c, box(-10, -330, 20, 338, 6), { base: '#7a5232', shade: '#3e2615', ...look, depth: 8 });
  const w = k => Math.sin(t * 5 - k * 2.4) * 16 * k;
  cel(c, smooth([[8, -326, 1], [90, -318 + w(.5)], [178, -300 + w(1), 1], [150, -258 + w(.9)], [180, -214 + w(1), 1], [90, -224 + w(.5)], [8, -218, 1]]), { base: color, shade: '#3a2410', ...look, depth: 12 });
  c.restore();
}
function wheelCart(c, x, y, r, a, look) {
  c.save(); c.translate(x, y); c.rotate(a);
  cel(c, circle(0, 0, r), { base: '#6d482c', shade: '#331f10', ...look, depth: 12 });
  fill(c, circle(0, 0, r * .76), '#2a1a10');
  for (let i = 0; i < 8; i++) { const k = i / 8 * TAU; line(c, [[0, 0], [Math.cos(k) * r * .8, Math.sin(k) * r * .8]], '#8a5f3a', 12, 1, false); }
  cel(c, circle(0, 0, r * .2), { base: '#9a6d44', shade: '#51351d', ...look, depth: 5, lw: 3 });
  c.restore();
}
// Ox and covered wagon, heading left. (x, y) is the ground under the wagon.
function wagon(c, x, y, s, roll, look) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const step = Math.sin(roll * 5);
  for (const [lx, ph] of [[-470, 0], [-404, 2], [-320, 1], [-262, 3]]) { const sw = Math.sin(roll * 5 + ph * 1.57) * 22; line(c, [[lx, -150], [lx + sw * .5, -78], [lx + sw, -6]], '#160d08', 34); line(c, [[lx, -150], [lx + sw * .5, -78], [lx + sw, -6]], ph > 1 ? '#6a4630' : '#85593b', 23); }
  line(c, [[-262, -170], [-140, -120]], '#4a2f1c', 18, 1, false);
  cel(c, smooth([[-516, -196], [-470, -250], [-360, -240], [-270, -226], [-232, -176], [-254, -124], [-362, -112], [-476, -126]]), { base: '#8e6040', shade: '#503220', ...look, depth: 34 });
  c.save(); c.translate(-512, -214 + step * 4);
  line(c, [[-14, -42], [-58, -80], [-50, -112]], '#e8dcc0', 13); line(c, [[24, -42], [56, -86], [34, -112]], '#e8dcc0', 13);
  cel(c, smooth([[-42, -40], [10, -52], [42, -22], [24, 30], [-20, 56], [-58, 44], [-50, 2]]), { base: '#7c5236', shade: '#442a19', ...look, depth: 18 });
  fill(c, circle(-14, -10, 7), '#120a06'); fill(c, oval(-40, 36, 18, 13), '#c59a7c');
  c.restore();
  wheelCart(c, 150, -92, 92, -roll * 2.2, look);
  const cover = smooth([[-134, -190, 1], [-112, -380], [10, -440], [190, -432], [292, -340], [300, -190, 1]]);
  cel(c, cover, { base: '#e6d6b2', shade: '#a2906c', ...look, depth: 46 });
  for (const ax of [-40, 70, 180]) line(c, [[ax - 14, -194], [ax, -320], [ax + 24, -424]], '#8c7a58', 6, .75);
  cel(c, box(-146, -206, 466, 78, 14), { base: '#84573a', shade: '#46291a', ...look, depth: 20 });
  for (let i = 0; i < 4; i++) line(c, [[-136, -190 + i * 17], [308, -190 + i * 17]], '#331d10', 3, .6, false);
  wheelCart(c, -66, -90, 90, -roll * 2.2, look);
  c.restore();
}
function signpost(c, x, y, s, look) {
  c.save(); c.translate(x, y); c.scale(s, s);
  cel(c, box(-14, -360, 28, 366, 6), { base: '#76502f', shade: '#3a2514', ...look, depth: 10 });
  for (const [yy, dir] of [[-330, 1], [-262, -1]]) cel(c, poly([[-80 * dir, yy], [104 * dir, yy], [138 * dir, yy + 24], [104 * dir, yy + 48], [-80 * dir, yy + 48]]), { base: '#b58c56', shade: '#6e502c', ...look, depth: 10 });
  c.restore();
}
function familyTag(c, t, name, role, color, y = 330) {
  if (t <= 0) return;
  const a = easeOut(t / .4);
  c.save(); c.translate(70 - (1 - a) * 500, y); c.globalAlpha = a;
  c.fillStyle = 'rgba(10,8,10,.82)'; c.beginPath(); c.roundRect(0, -82, 640, 164, 10); c.fill();
  c.fillStyle = color; c.fillRect(0, -82, 18, 164);
  c.fillStyle = '#f6efe0'; c.font = '76px Anton'; c.fillText(name, 52, 4);
  c.fillStyle = color; c.font = '700 42px Crimson'; c.fillText(role, 54, 58);
  c.restore();
}
function chip(c, a, text, color, y = 330, size = 104) {
  if (a <= 0) return;
  c.save(); c.textAlign = 'center'; c.font = `${size}px Anton`;
  const w = c.measureText(text).width + 90;
  c.translate(540, y); c.scale(lerp(1.25, 1, a), lerp(1.25, 1, a)); c.globalAlpha = a;
  c.fillStyle = 'rgba(10,8,12,.84)'; c.beginPath(); c.roundRect(-w / 2, -size * .98, w, size * 1.34, 14); c.fill();
  c.fillStyle = color; c.fillRect(-w / 2, size * .36 - 12, w, 12);
  c.fillStyle = '#f6efe0'; c.fillText(text, 0, 0);
  c.restore();
}
const shade = (c, a, rgb = '10,6,10') => dim(c, 540, 940, 520, 1380, a, rgb);
const memory = (c, T, dark = .5) => { if (T.p.recall) { fill(c, box(0, 0, W, H), '#c07a2c', .16); shade(c, dark, '30,14,4'); } };
// gentle idle sway for standing people
const idle = (t, ph) => ({ rot: Math.sin(t * 1.3 + ph) * .035, open: blink(t + ph) });
// a person standing, facing 1 = right
function person(c, t, x, y, s, outfit, facing, pose = {}, look = MOODS.day.look) {
  puppet(c, x, y, s, Object.assign({ head: idle(t, x * .01) }, pose), outfit, look, facing);
}
// a child is a small figure with a proportionally bigger head
function child(c, t, x, y, s, outfit, facing, pose = {}, look) { person(c, t, x, y, s * .62, outfit, facing, pose, look); }
// seated on the ground, hands in front
const sitPose = (t, ph, head) => ({ hip: [0, -150], lean: .08, footF: [196, -36, 0], footB: [150, -40, 0], handF: [150, -262 + Math.sin(t * 2.4 + ph) * 14], handB: [100, -250], head: Object.assign(idle(t, ph), head) });
// a seated figure on a log stump, so nobody floats
function sitter(c, t, x, y, s, ph, head, outfit, look, facing = 1) {
  c.save(); c.translate(x, y); c.scale(s * facing, s);
  fill(c, oval(60, -4, 230, 30), '#050302', .4);
  const lk = Object.assign({}, look); if (facing < 0 && lk.light) lk.light = [-lk.light[0], lk.light[1]];
  cel(c, smooth([[-130, -128, 1], [80, -128, 1], [90, -8], [40, 6], [-110, 4], [-140, -12]]), { base: '#6d482c', shade: '#321f10', ...lk, depth: 28 });
  fill(c, oval(-25, -128, 105, 20), '#9a6d44'); line(c, [[-96, -100], [-92, -20]], '#2a180c', 6, .7, false); line(c, [[36, -96], [42, -26]], '#2a180c', 6, .7, false);
  c.restore();
  puppet(c, x, y, s, sitPose(t, ph, head), outfit, look, facing);
}
// stooped over the soil, hands working near the ground
const stoopPose = (t, ph, long = false) => { const k = (Math.sin(t * 3.4 + ph) + 1) / 2; return { hip: long ? [-30, -290] : [-30, -330], lean: (long ? .56 : .78) + k * .16, footF: [66, -36, 0], footB: [-84, -40, 0], handF: [196 + k * 14, -160 + k * 84], handB: [128, -172 + k * 66], head: { rot: long ? -.2 : -.34, ly: .7, open: blink(t + ph), mouth: 0 } }; };
const stoop = (c, t, x, y, s, ph, outfit, look) => puppet(c, x, y, s, stoopPose(t, ph, OUTFITS[outfit].style === 'tunic'), outfit, look);

// Two cupped hands seen from the front, holding a mound of seed.
function cupped(c, x, y, s, sleeve, amount, seed = 3) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const L = { light: [-.6, -.7], rim: '#ffd9a0', rimW: 6, drop: 18 };
  for (const k of [-1, 1]) {
    c.save(); c.scale(k, 1);
    cel(c, smooth([[96, 138], [236, 92], [430, 360], [560, 760, 1], [250, 780, 1], [200, 420]]), { base: sleeve[0], shade: sleeve[1], ...L, depth: 52 });
    cel(c, smooth([[2, 40], [120, -18], [250, -70], [306, -108], [340, -84], [318, -8], [262, 92], [196, 168], [90, 196], [2, 178]]), { base: EARTH[0], shade: EARTH[1], ...L, depth: 36 });
    line(c, [[96, 138], [182, 122], [236, 92]], '#1a0f0a', 10);
    c.restore();
  }
  if (amount > 0) heap(c, 0, 48, 244 * (.55 + .45 * amount), 190 * amount, 17, seed);
  for (const k of [-1, 1]) {
    c.save(); c.scale(k, 1);
    // fingers curl up along the front edge
    for (let i = 0; i < 4; i++) { const fx = 24 + i * 62, fy = 86 - i * i * 7; cel(c, smooth([[fx - 28, fy + 62], [fx - 30, fy - 2], [fx - 8, fy - 30], [fx + 24, fy - 22], [fx + 34, fy + 14], [fx + 26, fy + 66]]), { base: EARTH[0], shade: EARTH[1], ...L, depth: 17, lw: 4 }); line(c, [[fx - 16, fy + 12], [fx + 3, fy + 6], [fx + 20, fy + 12]], '#4a261a', 3.5, .7); }
    cel(c, smooth([[246, -26], [296, -118], [338, -136], [352, -108], [326, -34], [286, 34]]), { base: EARTH[0], shade: EARTH[1], ...L, depth: 18, lw: 4 });
    c.restore();
  }
  c.restore();
}

// ---- shots ------------------------------------------------------------------
function vSack(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 1010, 1.0], [d, 540, 1080, 1.34]]);
  valley(c, cam, t, { mood: 'dawn', sun: [800, 860, 56] }, m => {
    plot(c, t, [[-200, 1130], [330, 1120], [200, 1320], [-640, 1340]], { grow: .85, ripe: 1, h: 90, rows: 5 });
    plot(c, t, [[760, 1118], [1300, 1130], [1740, 1340], [900, 1320]], { grow: .85, ripe: 1, h: 90, rows: 5 });
    glow(c, 540, 1250, 520, '255,200,110', .34);
    fill(c, oval(540, 1462, 250, 40), '#160c06', .4);
    sack(c, 540, 1455, 1.7, GOLD, 1, Math.sin(t * 1.2) * .012, m.look);
    heap(c, 800, 1465, 96, 46, 11, 8); grain(c, 332, 1472, 13, .4); grain(c, 296, 1496, 12, 1.9);
    tufts(c, t, 1520, 60, 1020, 14, '#4a3a20', 6);
  });
  shade(c, .5);
  titleCard(c, t, T.p.title, T.p.subtitle);
}
function vPour(c, t, d) {
  const cam = camKeys(t, [[0, 540, 1000, 1.0], [d, 540, 940, 1.18]]);
  valley(c, cam, t + 3, { mood: 'dawn', sun: [860, 700, 60], horizon: 900 });
  fill(c, box(0, 0, W, H), '#1c0e14', .46);
  layer(c, cam, 1, () => {
    glow(c, 540, 930, 700, '255,196,100', .32);
    const a = seg(t, -.2, d);
    // the sack tips in from above
    sack(c, 842, 520, 1.15, GOLD, .8, -2.1);
    pour(c, t, [700, 590], [545, 920], 1, 12, 60, 70);
    cupped(c, 540, 1010, 1.18, ['#d9a032', '#946718'], .45 + .55 * a);
    for (let i = 0; i < 12; i++) { const u = (t * 1.3 + hash(i)) % 1; grain(c, 540 + (hash(i + 2) - .5) * 700 * u, 950 - Math.sin(u * Math.PI) * 130 + u * 260 * hash(i), 8 * (1 - u * .4), i + t * 8); }
  });
  shade(c, .62);
}
// the curling wave that leads the flood; x is its leading edge
function breaker(c, t, x, look) {
  const b = Math.sin(t * 8) * 12;
  const body = smooth([[x - 2300, 1520], [x - 1100, 1420], [x - 660, 1330], [x - 450, 1190 + b * .4], [x - 290, 1065], [x - 130, 975 + b], [x + 30, 962 + b], [x + 140, 1012 + b], [x + 186, 1112 + b, 1], [x + 112, 1074 + b], [x + 34, 1092], [x + 2, 1170], [x + 30, 1280], [x + 120, 1420], [x + 215, 1580], [x + 262, 1800], [x + 300, 2600, 1], [x - 2300, 2600, 1]]);
  cel(c, body, { base: '#a47d50', shade: '#573d28', ...look, depth: 70 });
  c.save(); c.clip(body);
  c.fillStyle = vgrad(c, 1250, 1850, [[0, 'rgba(40,26,14,0)'], [1, 'rgba(34,22,12,.8)']]); c.fillRect(x - 2400, 1250, 2900, 1400);
  for (let i = 0; i < 6; i++) { const k = i * 62; line(c, [[x - 560 + k * 1.25, 1420 + k * .2], [x - 330 + k, 1180 + k * .55], [x - 120 + k * .55, 1050 + k * .8], [x - 30 + k * .5, 1075 + k * 1.3]], i % 2 ? '#c8a477' : '#6e4f33', 9 - i * .6, .6); }
  c.restore();
  const lip = [[x - 300, 1080], [x - 215, 1018], [x - 130, 981], [x - 50, 966], [x + 30, 968], [x + 90, 988], [x + 140, 1018], [x + 168, 1064], [x + 182, 1105]];
  const froth = [];
  for (let i = 0; i < lip.length; i++) for (let j = 0; j < 9; j++) {
    const k = i * 9 + j, r = (5 + hash(k + 3) * 17) * (.45 + i / lip.length * .75), n = lip[Math.min(i + 1, lip.length - 1)], u = hash(k + 21);
    froth.push([lerp(lip[i][0], n[0], u) + Math.sin(t * 11 + k) * 5, lerp(lip[i][1], n[1], u) + b + (hash(k + 9) - .4) * 34 + Math.cos(t * 9 + k) * 5, r]);
  }
  for (const [fx, fy, r] of froth) fill(c, circle(fx - 3, fy + 8, r * 1.08), '#bfa780', .9);
  froth.forEach(([fx, fy, r], i) => fill(c, circle(fx, fy, r * .9), i % 5 ? '#f1e6cb' : '#fffaec', .96));
  for (let i = 0; i < 90; i++) { const u = (t * 1.7 + hash(i)) % 1; fill(c, circle(x + 150 + u * (60 + hash(i + 1) * 210), 1090 + b - Math.sin(u * 2.4) * hash(i + 3) * 190 + u * u * 330, 2 + hash(i + 8) * 6), '#f1e4c6', (1 - u) * .85); }
  // churn where the face meets the ground
  for (let i = 0; i < 90; i++) { const u = hash(i + 51), r = 4 + hash(i + 52) * 13; fill(c, circle(x + 60 + u * 215 + (hash(i + 54) - .5) * 90 + Math.sin(t * 10 + i) * 8, 1420 + u * u * 520 + (hash(i + 55) - .5) * 80 + Math.cos(t * 8 + i) * 8, r), i % 3 ? '#e6d4ae' : '#fff6e0', .35 + hash(i + 53) * .45); }
}
function floodWorld(c, t, d, recall) {
  const cam = camKeys(t, [[0, 360, 1010, 1.34], [d, 690, 980, 1.08]]);
  cam.r = Math.sin(t * 1.7) * .018;
  const fl = flashAt(t, .42), m = MOODS.storm, front = lerp(recall ? 420 : -40, 1330, easeOut(seg(t, 0, d * .95)));
  valley(c, cam, t, { mood: 'storm', flash: fl, huts: false, cloudN: 18, cloudA: .95, cloudSpeed: 80, horizon: 1000 }, () => {
    for (const [x, y, s, ph] of [[190, 1140, .78, 0], [610, 1100, .62, 2], [930, 1180, .9, 4]]) {
      const hit = clamp((front - x) / 360);
      hut(c, x + hit * 70, y + hit * 46, s, m.look, hit * (.2 + .06 * Math.sin(t * 4 + ph)) );
    }
    tree(c, 400, 1170, .9, m.look, true, Math.sin(t * 5) * 14);
    c.save(); c.beginPath(); c.moveTo(-1200, 600); c.lineTo(front - 330, 600); c.lineTo(front - 190, 1210); c.lineTo(front + 40, 2900); c.lineTo(-1200, 2900); c.closePath(); c.clip();
    waveBand(c, t, { y: 1160, amp: 58, len: 430, speed: -3.4, color: '#a07a4e', deep: '#4a3322', foam: .85, seed: 4 });
    for (let i = 0; i < 9; i++) { const x = ((hash(i) * 1500 + t * (210 + hash(i + 2) * 160)) % 1700) - 300, y = 1200 + hash(i + 5) * 330 + Math.sin(t * 4 + i) * 16; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3 + i * 2) * .5); cel(c, box(-60 - hash(i) * 40, -11, 140, 22, 8), { base: '#6d4a2c', shade: '#32200f', ...m.look, depth: 8, lw: 3 }); c.restore(); }
    waveBand(c, t, { y: 1450, amp: 72, len: 560, speed: -3.9, color: '#8a6540', deep: '#2a1b10', foam: .8, seed: 9 });
    c.restore();
    breaker(c, t, front, m.look);
  });
  rain(c, t, { n: 380, alpha: .4, wind: -.5, len: 1.2 });
  fill(c, box(0, 0, W, H), '#d4e6ff', fl * .22);
}
function vFlood(c, t, d, T) { floodWorld(c, t, d, T.p.recall); memory(c, T, .22); }
function vBarn(c, t, d) {
  const cam = camKeys(t, [[0, 540, 970, 1.0], [d, 560, 1120, 1.22]]);
  const door = box(300, 520, 500, 860);
  layer(c, cam, 1, () => {
    c.save(); c.clip(door);
    fill(c, door, '#000'); c.fillStyle = vgrad(c, 520, 1100, [[0, '#4a477a'], [.6, '#d9808a'], [1, '#ffd49a']]); c.fillRect(300, 520, 500, 640);
    sunDisc(c, 660, 1000, 44); ridge(c, 1070, 80, MOODS.dawn.far, 5, MOODS.dawn.look); ridge(c, 1180, 60, MOODS.dawn.mid, 9, MOODS.dawn.look);
    fill(c, box(300, 1200, 500, 200), '#6c4b34'); for (let i = 0; i < 8; i++) fill(c, oval(330 + hash(i) * 430, 1230 + hash(i + 3) * 120, 40 + hash(i + 7) * 50, 8), '#e8a888', .55);
    c.restore();
  });
  c.save(); layer(c, cam, 1, () => {
    const wall = new Path2D(); wall.rect(-600, -400, 2300, 1780); wall.rect(300, 520, 500, 860);
    c.save(); c.clip(wall, 'evenodd');
    plank(c, -600, -400, 2300, 1780, '#4a3224', '#1d120c', 73, true, 130);
    fill(c, box(-600, 1010, 2300, 380), '#2a1c10', .55); line(c, [[-600, 1010], [-100, 998], [420, 1018], [900, 1000], [1700, 1014]], '#7a5a38', 8, .8);
    c.restore();
    c.strokeStyle = '#160d08'; c.lineWidth = 44; c.stroke(door); c.strokeStyle = '#6d4a30'; c.lineWidth = 24; c.stroke(door);
    for (const [x, y, w] of [[-80, 720, 330], [850, 700, 330], [-80, 900, 330], [850, 890, 330]]) cel(c, box(x, y, w, 30, 6), { base: '#6d4a30', shade: '#2f1d10', light: [.6, -.6], rim: '#ffbe8a', depth: 10 });
    plank(c, -600, 1380, 2300, 1000, '#3a281a', '#170f08', 12, false, 90);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = vgrad(c, 1100, 1900, [[0, 'rgba(255,180,120,.34)'], [1, 'rgba(255,170,110,0)']]); c.fill(poly([[300, 1380], [800, 1380], [900, 1900], [40, 1900]])); c.restore();
    for (let i = 0; i < 90; i++) { const x = 60 + hash(i) * 960, y = 1400 + hash(i + 40) * 320; line(c, [[x, y], [x + (hash(i + 3) - .5) * 74, y + (hash(i + 8) - .5) * 20]], '#c9a45a', 3.5, .65, false); }
    c.save(); c.translate(700, 1420); c.rotate(-1.35); sack(c, 0, 0, .55, '#7a5a38', .15, 0, MOODS.dawn.look); c.restore();
    c.save(); c.translate(330, 1470); c.rotate(1.7);
    const basket = smooth([[-90, -70, 1], [90, -70, 1], [66, 60], [-66, 60]]); cel(c, basket, { base: '#a07844', shade: '#5a3e20', light: [.7, -.6], rim: '#ffcf9a', depth: 22 });
    for (let i = -2; i <= 2; i++) line(c, [[-88, i * 26 - 6], [88, i * 26 - 6]], '#5a3e20', 5, .8, false); fill(c, oval(0, -70, 86, 20), '#2a1a0c'); c.restore();
    for (let i = 0; i < 40; i++) { const u = (t * .12 + hash(i)) % 1; fill(c, circle(320 + hash(i + 1) * 440 + u * 60, 700 + hash(i + 2) * 800 - u * 90, 2 + hash(i + 3) * 3), '#ffe2b8', .5 * Math.sin(u * Math.PI)); }
  }); c.restore();
  dim(c, 550, 1050, 420, 1250, .76);
}
function vBare(c, t, d) {
  const cam = camKeys(t, [[0, 250, 1330, 1.9], [d, 540, 1000, 1.0]], easeOut);
  const m = MOODS.dawn;
  valley(c, cam, t + 6, { mood: 'dawn', sun: [870, 780, 52], huts: false, horizon: 800 }, () => {
    for (const q of [[[40, 880], [500, 870], [470, 1050], [-110, 1070]], [[590, 868], [1040, 880], [1190, 1065], [610, 1050]], [[-140, 1130], [470, 1115], [440, 1420], [-360, 1450]], [[620, 1112], [1220, 1128], [1440, 1450], [650, 1420]]]) plot(c, t, q, { soil: ['#6a4630', '#3f2819'] });
    for (let i = 0; i < 13; i++) { const x = -60 + hash(i + 5) * 1220, y = 910 + hash(i + 25) * 650, w = 50 + hash(i + 3) * 80; fill(c, smooth([[x - w, y], [x - w * .4, y - w * .12], [x + w * .3, y - w * .07], [x + w, y + 3], [x + w * .35, y + w * .13], [x - w * .5, y + w * .09]]), '#8a5a66', .75); line(c, [[x - w * .5, y - 2], [x + w * .15, y - 4]], '#f2b79c', 4, .75, false); }
    for (let i = 0; i < 18; i++) { const x = -60 + hash(i + 80) * 1200, y = 930 + hash(i + 90) * 640; c.save(); c.translate(x, y); c.rotate((hash(i) - .5) * 1.4); cel(c, box(-48, -8, 96, 16, 6), { base: '#5a3c24', shade: '#2a180c', ...m.look, depth: 6, lw: 3 }); c.restore(); }
    const stand = (x, y, s, o, f) => { fill(c, oval(x, y - 6, 70 * s * 3, 14 * s * 3), '#1c0f0a', .4); person(c, t, x, y, s, o, f, { head: { ly: .7, worry: .8, rot: .12 } }, m.look); };
    stand(190, 1330, .34, 'rustMan', 1); stand(292, 1345, .32, 'rustWoman', -1); stand(520, 1112, .22, 'blueMan', 1); stand(590, 1120, .21, 'blueWoman', -1); stand(900, 1260, .28, 'goldWoman', -1); stand(980, 1250, .29, 'goldMan', -1);
  });
  shade(c, .42);
}
function crossroads(c, m) {
  const road = (pts, w) => { line(c, pts, '#5a3a1e', w + 12, .8); line(c, pts, '#c79a64', w, .95); };
  road([[-500, 1560], [200, 1380], [620, 1310], [1600, 1180]], 130);
  road([[260, 1040], [440, 1190], [600, 1320], [900, 1600], [1120, 2000]], 120);
}
function vCaravan(c, t, d, T) {
  const stop = T.p.recall ? d * 2 : T.at('crossroads'), u = easeOut(seg(t, -.9, stop));
  const x = lerp(1390, 700, u), roll = u * 7;
  const cam = camKeys(t, [[0, 700, 1070, 1.16], [Math.min(stop, d - .1), 545, 1100, 1.06], [d, 540, 1095, 1.09]]);
  valley(c, cam, t + 11, { mood: 'day', sun: [200, 520, 48], horizon: 950 }, m => {
    crossroads(c, m); signpost(c, 330, 1215, 1.0, m.look);
    for (let i = 0; i < 18; i++) { const k = (t * 1.5 + hash(i)) % 1; fill(c, circle(x + 240 * .95 + k * 230 + hash(i + 1) * 60, 1400 - k * 90 - hash(i + 2) * 30, 14 + k * 46), '#d8b285', .38 * (1 - k) * (1 - u * u)); }
    fill(c, oval(x - 120, 1402, 470, 36), '#2c1a0a', .35);
    wagon(c, x, 1400, .95, roll, m.look);
    person(c, t, x - 560, 1440, .5, 'trader', -1, u < .98 ? walkPose(roll * .42) : { handF: [150, -420], head: { smile: 1, open: blink(t) } }, m.look);
    tufts(c, t, 1620, -80, 1160, 18, '#66723a', 21);
  });
  shade(c, .36); memory(c, T);
}
function family(c, t, x, y, s, kind, facing, look, head = {}) {
  const man = { rust: 'rustMan', blue: 'blueMan', gold: 'goldMan' }[kind], woman = { rust: 'rustWoman', blue: 'blueWoman', gold: 'goldWoman' }[kind];
  person(c, t, x - 62 * s * 2, y - 14, s * .96, man, facing, { head: Object.assign(idle(t, x), head) }, look);
  person(c, t, x + 62 * s * 2, y, s * .92, woman, facing, { head: Object.assign(idle(t, x + 2), head) }, look);
}
function vHandout(c, t, d, T) {
  const at = T.p.recall ? [-1, -.8, -.6] : [T.at('Each'), T.at('receives'), T.at('seed')];
  const cam = T.p.recall ? camKeys(t, [[0, 540, 1120, 1.18], [d, 540, 1100, 1.05]]) : camKeys(t, [[0, 320, 1180, 1.5], [at[1], 520, 1180, 1.45], [Math.max(at[1] + .2, at[2] - .35), 640, 1170, 1.35], [at[2] + .3, 540, 1075, 1.0]]);
  valley(c, cam, t + 15, { mood: 'day', sun: [200, 520, 48], horizon: 930 }, m => {
    crossroads(c, m); wagon(c, 760, 1180, .52, 7, m.look);
    [['rust', 200, RUST], ['blue', 540, BLUE], ['gold', 880, GOLD]].forEach(([kind, x, col], i) => {
      fill(c, oval(x, 1420, 170, 28), '#2c1a0a', .35);
      family(c, t, x, 1415, .54, kind, i === 2 ? -1 : 1, m.look, { smile: t > at[i] ? .9 : 0, ly: .5 });
      const a = easeOut(seg(t, at[i] - .1, at[i] + .28));
      if (a > 0) { glow(c, x, 1420, 210, '255,220,140', .5 * a * (1 - seg(t, at[i] + .5, at[i] + 1.1))); c.save(); c.globalAlpha = a; sack(c, x, lerp(1250, 1465, a), .66, col, 1, 0, m.look); c.restore(); }
    });
  });
  shade(c, .34);
  if (!T.p.recall) chip(c, easeOut(seg(t, at[0], at[0] + .35)), 'ONE BAG EACH', GOLD, 340, 100);
  memory(c, T);
}
function vHungry(c, t, d) {
  const cam = camKeys(t, [[0, 520, 960, 1.0], [d, 480, 880, 1.16]]);
  valley(c, cam, t + 21, { mood: 'dusk', sun: [930, 800, 46], horizon: 1020 });
  fill(c, box(0, 0, W, H), '#1c0c10', .34);
  layer(c, cam, 1, () => {
    const L = MOODS.dusk.look, k = ease(seg(t, .1, .6));
    puppet(c, 330, 2360, 2.25, { closeUp: true, head: { worry: .95 * k, ly: .75, lx: .3, open: .78 * blink(t + .9), mouth: .12 * k, rot: .07 * k } }, 'rustMan', L);
    puppet(c, 830, 2080, 1.25, { handF: [30 + Math.sin(t * 3) * 6, -430], handB: [-6, -418], lean: .1, head: { worry: 1, ly: -.5, lx: .6, mouth: .22, rot: -.12, open: blink(t) } }, 'rustKid', L, -1);
  });
  shade(c, .55);
  familyTag(c, t - .08, 'FIRST FAMILIES', 'starving tonight', RUST);
}
function vBoil(c, t, d) {
  const cam = camKeys(t, [[0, 540, 1100, 1.05], [d, 590, 1150, 1.45]]);
  valley(c, cam, t, { mood: 'night', stars: .9, moon: [870, 460, 46], horizon: 960 }, () => {
    const L = MOODS.night.look;
    fire(c, 640, 1470, 1.05, t);
    line(c, [[450, 1480], [640, 940]], '#241409', 20, 1, false); line(c, [[830, 1480], [640, 940]], '#241409', 20, 1, false); line(c, [[640, 940], [640, 1130]], '#180e08', 7, 1, false);
    const pot = smooth([[520, 1140, 1], [760, 1140, 1], [786, 1210], [730, 1300], [640, 1322], [550, 1300], [494, 1210]]);
    cel(c, pot, { base: '#3b3a40', shade: '#16151a', light: [-.2, 1], rim: '#ffa24a', rimW: 10, depth: 34 });
    fill(c, oval(640, 1140, 122, 26), '#17100c'); line(c, [[522, 1140], [640, 1166], [758, 1140]], '#7a747c', 8);
    for (let i = 0; i < 12; i++) { const u = (t * .7 + hash(i)) % 1; fill(c, circle(640 + (hash(i + 1) - .5) * 190 + Math.sin(u * 6 + i) * 34, 1110 - u * 330, 18 + u * 44), '#e8d9c8', .2 * (1 - u)); }
    fill(c, oval(235, 1478, 190, 30), '#050302', .5);
    puppet(c, 210, 1475, .74, { hip: [-30, -270], lean: .34, footF: [110, -36, 0], footB: [-130, -40, .3], handF: [262, -520], handB: [214, -432], head: { ly: .5, lx: .8, worry: .4, open: blink(t + .4) } }, 'rustMan', { light: [.8, -.5], rim: '#ffb257', rimW: 8, drop: 6 });
    sack(c, 450, 1020, .72, RUST, .75, 1.95, L);
    pour(c, t, [552, 1058], [645, 1135], 1, 9, 40, 44);
  });
  shade(c, .56, '4,3,10');
}
function vFeast(c, t, d, T) {
  const cam = camKeys(t, [[0, 460, 1180, 1.28], [d, 600, 1150, 1.12]]);
  const day = Math.min(7, 1 + Math.floor(seg(t, .15, d - .45) * 6.999));
  valley(c, cam, t + 5, { mood: 'night', stars: .9, moon: [lerp(170, 900, t / d), 470 - Math.sin(t / d * Math.PI) * 110, 46], horizon: 960 }, () => {
    const L = { light: [.8, -.5], rim: '#ffb257', rimW: 7, drop: 6 };
    const happy = ph => ({ smile: 1, mouth: .25 + .25 * Math.max(0, Math.sin(t * 7 + ph)), brow: .4, open: blink(t + ph) });
    sitter(c, t, 700, 1375, .42, 4, happy(4), 'rustKid', L, -1);
    sitter(c, t, 200, 1480, .66, 0, happy(0), 'rustMan', L);
    sitter(c, t, 905, 1470, .62, 2, happy(2), 'rustWoman', { ...L, light: [-.8, -.5] }, -1);
    fire(c, 540, 1465, .8, t);
    bowl(c, 312, 1300 + Math.sin(t * 2.4) * 9, .9, 1 - seg(t, 0, d) * .55); bowl(c, 806, 1298 + Math.sin(t * 2.4 + 2) * 9, .85, 1 - seg(t, 0, d) * .55);
  });
  shade(c, .5, '4,3,10');
  chip(c, easeOut(seg(t, .08, .35)), `DAY ${day}`, RUST, 340, 120);
}
function limpBag(c, x, y, s, tie) {
  const L = { light: [-.4, -.9], rim: '#a9c0e0', rimW: 6, drop: 14 };
  c.save(); c.translate(x, y); c.scale(s, s);
  cel(c, smooth([[-250, 18], [-228, -34], [-150, -54], [-96, -34], [-20, -70], [70, -52], [128, -26, 1], [190, -62], [232, -48], [214, -16], [250, 8], [204, 22], [226, 52], [160, 42], [126, 20, 1], [60, 58], [-40, 44], [-120, 66], [-214, 54]]), { base: '#c2a06a', shade: '#755a34', ...L, depth: 30 });
  for (const pts of [[[-190, -6], [-120, 14], [-60, 2]], [[-40, -44], [-10, -8], [-52, 28]], [[30, 36], [70, 4], [108, 10]], [[-160, 44], [-100, 30], [-70, 46]]]) line(c, pts, '#6a4c28', 6, .75);
  line(c, [[-12, 24], [14, -30]], '#6b4418', 5, .8, false);
  for (let i = 0; i < 3; i++) for (const k of [-1, 1]) grain(c, -8 + i * 8 + k * 15, 10 - i * 17, 6, k * -.5 + .45, '#8d6626');
  line(c, [[122, -30], [136, -2], [122, 24]], '#1c1009', 22); line(c, [[122, -30], [136, -2], [122, 24]], tie, 14);
  line(c, [[130, 18], [150, 64], [206, 80], [236, 66]], tie, 9);
  fill(c, oval(212, -4, 17, 40, .2), '#2a1a0c');
  c.restore();
}
function vEmpty(c, t, d) {
  const cam = camKeys(t, [[0, 540, 1080, 1.0], [d, 540, 1190, 1.32]]);
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, -200, 2200, [[0, '#141a2c'], [.5, '#2c3348'], [1, '#17141a']]); c.fillRect(-900, -600, 2900, 3200);
    ridge(c, 880, 150, ['#222b45', '#141a2c'], 8, MOODS.night.look);
    c.fillStyle = vgrad(c, 880, 2000, [[0, '#5b4a44'], [1, '#241c1a']]); c.fill(smooth([[-900, 900, 1], [100, 866], [560, 896], [1100, 862], [2000, 890, 1], [2000, 3000, 1], [-900, 3000, 1]]));
    cracks(c, -200, 1280, 920, 1700, 40, .55);
    fill(c, oval(520, 1230, 360, 56), '#07050a', .45);
    limpBag(c, 440, 1200, 1.12, RUST);
    const tw = .5 + .5 * Math.sin(t * 6);
    glow(c, 760, 1250, 120, '255,205,110', .3 + .2 * tw); grain(c, 760, 1250, 26, .35);
    for (const [x, y] of [[860, 1330], [640, 1380]]) { fill(c, oval(x, y, 22, 9), '#171012', .6); }
  });
  dim(c, 600, 1180, 330, 1150, .82, '4,5,12');
  chip(c, easeOut(seg(t, .5, .8)), 'EMPTY', RUST, 400, 150);
}
function vPlant(c, t, d) {
  const cam = camKeys(t, [[0, 380, 1180, 1.3], [d, 640, 1170, 1.22]]);
  valley(c, cam, t + 27, { mood: 'day', sun: [880, 430, 52], horizon: 940 }, m => {
    plot(c, t, [[10, 1100], [1090, 1090], [1380, 1620], [-320, 1640]], {});
    const x = lerp(250, 520, t / d);
    for (let i = 0; i < 14; i++) { const sx = -60 + i * 74, a = easeOut(seg(x - sx - 70, 0, 130)); if (a > 0) stalk(c, sx, 1430 + hash(i) * 18, 74 * a, 0, Math.sin(t * 2 + i) * 4); }
    person(c, t, 880 - t * 18, 1330, .5, 'blueWoman', -1, { handF: [130, -330], handB: [70, -300], lean: .18, head: { ly: .6, smile: .5, open: blink(t + 1) } }, m.look);
    fill(c, oval(x + 40, 1480, 210, 30), '#1c0e04', .4);
    puppet(c, x, 1480, .72, stoopPose(t, 0), 'blueMan', m.look);
    sack(c, x - 150, 1490, .42, BLUE, .8, 0, m.look);
    pour(c, t, [x + 160, 1390], [x + 190, 1480], .55, 8, 50, 30);
  });
  shade(c, .34);
  familyTag(c, t - .08, 'SECOND FAMILIES', 'plant it', BLUE);
}
function vHarvest(c, t, d) {
  const grow = ease(seg(t, 0, d * .6));
  const cam = camKeys(t, [[0, 540, 1150, 1.28], [d, 540, 1130, 1.08]]);
  valley(c, cam, t * 6 + 30, { mood: 'day', sun: [lerp(180, 900, t / d), 620 - Math.sin(t / d * Math.PI) * 250, 52], horizon: 940 }, m => {
    plot(c, t, [[310, 1150], [770, 1150], [880, 1420], [200, 1420]], { grow: .15 + .85 * grow, ripe: seg(grow, .55, .85), h: 190, rows: 5, cols: 8 });
    const cut = ease(seg(t, d * .55, d * .75));
    person(c, t, 140, 1480, .6, 'blueMan', 1, { lean: .12 + .25 * cut, handF: [150 + Math.sin(t * 8) * 36 * cut, -330 + 70 * cut], handB: [80, -300], head: { smile: .6, ly: .4, open: blink(t) } }, m.look);
    person(c, t, 950, 1480, .56, 'blueWoman', -1, { handF: [110, -380], handB: [60, -340], head: { smile: .8, ly: .3, open: blink(t + 2) } }, m.look);
  });
  shade(c, .34);
}
function tabletop(c, cam, seed) {
  layer(c, cam, 1, () => { plank(c, -600, -400, 2300, 2900, '#6a452a', '#341f10', seed, false, 170); glow(c, 540, 820, 1050, '255,196,120', .28); });
}
function vSplit(c, t, d, T) {
  const save = T.at('sow'), eat = T.at('eat');
  const cam = camKeys(t, [[0, 540, 920, 1.16], [d, 540, 960, 1.0]]);
  tabletop(c, cam, 91);
  layer(c, cam, 1, () => {
    const a = ease(seg(t, save - .55, save + .3)), b = ease(seg(t, eat - .45, eat + .3));
    const rest = 1 - .24 * a - .72 * b;
    if (rest > .1) heap(c, 540, 1030, 320 * Math.sqrt(rest), 220 * rest, 15, 14);
    pour(c, t, [500, 900], [540, 640], a > .02 && a < .98 ? 1 : 0, 11, 60, 36);
    sack(c, 540, 660, 1.05, BLUE, .15 + .55 * a, 0, MOODS.day.look);
    for (const [x, k] of [[250, 0], [540, 1], [830, 2]]) {
      pour(c, t, [540, 1010], [x, 1160], b > .02 && b < .98 ? 1 : 0, 10, 40, 22);
      bowl(c, x, 1215, 1.5, clamp(b * 1.5 - k * .2), MOODS.day.look);
    }
    const label = (x, y, text, al, col) => { if (al <= 0) return; c.save(); c.globalAlpha = al; c.textAlign = 'center'; c.font = '58px Anton'; const w = c.measureText(text).width + 56; c.fillStyle = 'rgba(10,8,12,.86)'; c.beginPath(); c.roundRect(x - w / 2, y - 60, w, 84, 10); c.fill(); c.fillStyle = col; c.fillText(text, x, y); c.restore(); };
    label(540, 750, 'SAVE A LITTLE TO SOW', easeOut(seg(t, save - .1, save + .2)), '#9fd0f2');
    label(540, 1330, 'EAT THE REST', easeOut(seg(t, eat, eat + .3)), '#f6d37a');
  });
  shade(c, .5);
}
function vThird(c, t, d) {
  const cam = camKeys(t, [[0, 570, 960, 1.0], [d, 590, 850, 1.24]]);
  valley(c, cam, t + 34, { mood: 'dusk', sun: [190, 760, 54], horizon: 1060 });
  fill(c, box(0, 0, W, H), '#1c0e08', .16);
  layer(c, cam, 1, () => {
    const k = ease(seg(t, .5, 1.1));
    glow(c, 150, 900, 800, '255,190,90', .3);
    puppet(c, 560, 2380, 2.3, { closeUp: true, head: { brow: -.55 * k, smile: .35 * k, lx: -.5 + .75 * k, ly: -.1, open: blink(t + .2) * (1 - .12 * k), rot: -.06 * k } }, 'goldWoman', { light: [-.8, -.5], rim: '#ffd07a', rimW: 5, drop: 6 }, -1);
  });
  shade(c, .55);
  familyTag(c, t - .08, 'THIRD FAMILIES', 'do something harder', GOLD);
}
function vHalf(c, t, d, T) {
  const part = T.at('eat'), cam = camKeys(t, [[0, 600, 1100, 1.26], [part, 550, 1130, 1.18], [d, 550, 1140, 1.14]]);
  layer(c, cam, .55, () => { plank(c, -600, -400, 2300, 2600, '#4a2f1d', '#1c1009', 27, true, 140); fill(c, box(70, 380, 300, 340, 10), '#ff9d5c'); c.save(); c.clip(box(70, 380, 300, 340, 10)); ridge(c, 640, 60, MOODS.dusk.far, 4, MOODS.dusk.look); c.restore(); line(c, [[220, 380], [220, 720]], '#2a190d', 18, 1, false); line(c, [[70, 550], [370, 550]], '#2a190d', 18, 1, false); });
  layer(c, cam, 1, () => {
    const L = { light: [-.7, -.6], rim: '#ffc57a', rimW: 6, drop: 8 };
    puppet(c, 310, 1700, 1.02, { handF: [170, -420], handB: [90, -400], head: { ly: .65, lx: .5, smile: .2, open: blink(t + 1.4), rot: .06 } }, 'goldWoman', L);
    const look = ease(seg(t, part + .1, part + .5));
    puppet(c, 810, 1650, .8, { handF: [120, -370], handB: [60, -352], head: { ly: lerp(.8, -.4, look), lx: .5, worry: .8, mouth: .1 * look, open: blink(t + .3), rot: -.1 * look } }, 'goldKid', L, -1);
    cel(c, box(-60, 1290, 1200, 84, 14), { base: '#7a5030', shade: '#38210f', rim: '#ffc072', light: [-.2, -1], depth: 20 });
    fill(c, box(-60, 1374, 1200, 700), '#2c1a0d');
    const a = ease(seg(t, part - .25, part + .45));
    heap(c, lerp(540, 400, a), 1292, lerp(230, 150, a), lerp(170, 105, a), 12, 33);
    if (a > .05) heap(c, lerp(540, 745, a), 1292, 150 * a, 105 * a, 12, 71);
    bowl(c, 920, 1294, .8, .45, L);
    const tag = (x, text, al, col) => { if (al <= 0) return; c.save(); c.globalAlpha = al; c.textAlign = 'center'; c.font = '48px Anton'; const w = c.measureText(text).width + 44; c.fillStyle = 'rgba(10,8,12,.86)'; c.beginPath(); c.roundRect(x - w / 2, 1330, w, 70, 10); c.fill(); c.fillStyle = col; c.fillText(text, x, 1384); c.restore(); };
    tag(390, 'EAT', easeOut(seg(t, part + .3, part + .6)), '#f6efe0');
    tag(750, 'PLANT', easeOut(seg(t, d - .8, d - .5)), GOLD);
  });
  shade(c, .55);
  chip(c, easeOut(seg(t, part + .15, part + .5)), 'EAT ONLY HALF', GOLD, 340, 100);
}
function sowingHand(c, x, y, tilt) {
  const L = { light: [-.6, -.7], rim: '#ffd9a0', rimW: 6, drop: 16 };
  c.save(); c.translate(x, y); c.rotate(tilt);
  cel(c, smooth([[40, -140], [150, -170], [520, -760, 1], [330, -800, 1], [20, -190]]), { base: '#d9a032', shade: '#946718', ...L, depth: 44 });
  cel(c, smooth([[26, -168], [148, -150], [128, -70], [74, -14], [-6, 4], [-34, -34], [-8, -104]]), { base: EARTH[0], shade: EARTH[1], ...L, depth: 30 });
  for (let i = 0; i < 3; i++) { const fx = -18 + i * 38; cel(c, smooth([[fx - 14, -42], [fx + 18, -48], [fx + 12, 26], [fx - 8, 56], [fx - 28, 48], [fx - 26, 10]]), { base: EARTH[0], shade: EARTH[1], ...L, depth: 12, lw: 4 }); }
  cel(c, smooth([[96, -104], [130, -62], [102, -6], [74, 2], [70, -30]]), { base: EARTH[0], shade: EARTH[1], ...L, depth: 12, lw: 4 });
  line(c, [[22, -170], [150, -150]], '#6d3a24', 18, 1, false);
  c.restore();
}
function vUnder(c, t, d) {
  const cam = camKeys(t, [[0, 540, 760, 1.12], [.8, 540, 900, 1.05], [d, 540, 1160, 1.12]]);
  const surf = 900;
  layer(c, cam, .3, () => { c.fillStyle = vgrad(c, -300, surf, [[0, '#2d5f8c'], [1, '#ffd699']]); c.fillRect(-1400, -900, 3900, 2100); sunDisc(c, 880, 520, 52); ridge(c, 800, 110, MOODS.dusk.far, 6, MOODS.dusk.look); });
  layer(c, cam, 1, () => {
    cel(c, smooth([[-600, surf + 8], [100, surf - 14], [540, surf + 14], [980, surf - 12], [1700, surf + 6], [1700, 2600, 1], [-600, 2600, 1]]), { base: '#6b3f22', shade: '#4a2a15', light: [-.2, -1], depth: 44 });
    c.fillStyle = vgrad(c, surf + 260, 2000, [[0, 'rgba(35,17,8,0)'], [1, 'rgba(20,9,4,.85)']]); c.fillRect(-600, surf + 40, 2300, 1700);
    for (let i = 0; i < 90; i++) { const x = -200 + hash(i) * 1500, y = surf + 60 + hash(i + 9) * 850; fill(c, oval(x, y, 8 + hash(i + 2) * 28, 6 + hash(i + 4) * 18, hash(i) * 3), i % 3 ? '#331c0e' : '#8f5c36', .7); }
    for (let i = 0; i < 6; i++) {
      const x = 240 + i * 122, at = .2 + i * .11, fall = easeIn(seg(t, at, at + .45)), sink = easeOut(seg(t, at + .45, at + .85));
      if (fall <= 0) continue;
      const y = lerp(lerp(700, surf, fall), surf + 190 + hash(i) * 90, sink), root = ease(seg(t, at + .55, at + 1.15)), up = ease(seg(t, at + .7, at + 1.35));
      if (sink > .5) glow(c, x, y, 76, '255,200,100', .4);
      if (root > 0) { line(c, [[x, y + 12], [x - 14, y + 12 + 80 * root], [x + 4, y + 12 + 170 * root]], '#f2e2bd', 7); line(c, [[x - 10, y + 62 * root], [x - 54 * root, y + 104 * root]], '#f2e2bd', 4); line(c, [[x - 4, y + 112 * root], [x + 46 * root, y + 148 * root]], '#f2e2bd', 4); }
      if (up > 0) { const top = y - (y - surf + 90) * up; line(c, [[x, y - 8], [x + 8, (y + top) / 2], [x, top]], '#8fc45a', 10); if (up > .7) for (const k of [-1, 1]) cel(c, oval(x + k * 28, top - 8, 30, 13, k * -.55), { base: '#86bf4c', shade: '#4a7a2a', light: [-.5, -.8], depth: 8, lw: 3 }); }
      grain(c, x, y, 19, hash(i + 3) * 3 + (1 - sink) * t * 4);
    }
    const sweep = seg(t, .2, .75), leave = ease(seg(t, .85, 1.35));
    if (leave < 1) sowingHand(c, lerp(235, 850, sweep) + leave * 520, 660 - leave * 360 + Math.sin(t * 14) * 7, Math.sin(t * 14) * .05 - .08);
  });
  shade(c, .4);
}
function vTwice(c, t, d, T) {
  const two = T.at('twice'), g = ease(seg(t, two - .35, two + .35));
  const cam = camKeys(t, [[0, 460, 1160, 1.3], [d, 540, 1110, 1.0]], easeOut);
  valley(c, cam, t + 40, { mood: 'day', sun: [860, 400, 52], horizon: 800 }, m => {
    const small = [[290, 1010], [550, 1010], [560, 1330], [190, 1330]], big = [[290, 1010], [850, 1010], [990, 1330], [190, 1330]];
    const q = small.map((p, i) => [lerp(p[0], big[i][0], g), lerp(p[1], big[i][1], g)]);
    plot(c, t, q, { grow: .55 + .45 * ease(t / d), h: 130, rows: 6, cols: Math.round(lerp(6, 13, g)) });
    c.save(); c.setLineDash([26, 18]); c.lineDashOffset = -t * 60; c.strokeStyle = '#fff0c0'; c.lineWidth = 8; c.globalAlpha = seg(g, 0, .3); c.stroke(poly(small)); c.restore();
    c.save(); c.strokeStyle = '#ffc04d'; c.lineWidth = 10; c.globalAlpha = seg(g, .6, 1); c.stroke(poly(q)); c.restore();
    person(c, t, 110, 1420, .42, 'goldWoman', 1, { handF: [150, -470], head: { brow: .6, smile: 1, open: blink(t) } }, m.look);
  });
  shade(c, .34);
  chip(c, easeOut(seg(t, two, two + .35)), 'TWICE THE SIZE', GOLD, 350, 112);
}
function hoe(c, at, a) {
  c.save(); c.translate(at[0], at[1]); c.rotate(a);
  line(c, [[0, -150], [0, 210]], '#160d07', 24, 1, false); line(c, [[0, -150], [0, 210]], '#8a603c', 14, 1, false);
  cel(c, poly([[-6, 196], [80, 214], [74, 244], [-10, 224]]), { base: '#8d949c', shade: '#474d56', light: [-.5, -.8], depth: 8, lw: 4 });
  c.restore();
}
function vAlone(c, t, d) {
  const cam = camKeys(t, [[0, 540, 1230, 1.85], [d, 540, 1080, 1.0]], easeOut);
  valley(c, cam, t + 44, { mood: 'drought', sun: [820, 500, 66], horizon: 900, huts: false }, m => {
    plot(c, t, [[-380, 960], [1460, 960], [1800, 1850], [-720, 1850]], { grow: .42, h: 120, rows: 12, cols: 19 });
    fill(c, oval(560, 1318, 120, 20), '#2c1a0a', .45);
    const wipe = ease(seg(t, .55, .95));
    puppet(c, 540, 1320, .38, { lean: .2 - .14 * wipe, handF: [lerp(150, 66, wipe), lerp(-330, -690, wipe)], handB: [90, -350], held: undefined, heldB: (g, a) => hoe(g, a, -.35), head: { worry: .7, ly: .2, mouth: .2, open: .7 * blink(t), rot: -.05 * wipe } }, 'goldWoman', m.look);
    if (wipe > .5) for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; fill(c, circle(582 + i * 9, 1052 + u * 46, 4), '#d6f0ff', 1 - u); }
  });
  shade(c, .36);
}
function doorSet(c, cam, t, open) {
  valley(c, cam, t, { mood: 'night', stars: .8, moon: [180, 430, 44], horizon: 1040, huts: false }, () => {
    const L = MOODS.night.look;
    cel(c, box(300, 620, 900, 900, 10), { base: '#7c5a42', shade: '#3a2618', ...L, depth: 50 });
    cel(c, smooth([[190, 660, 1], [520, 470], [760, 380], [1040, 490], [1360, 690, 1], [900, 636], [520, 640]]), { base: '#5e4824', shade: '#2c2010', ...L, depth: 44 });
    for (let i = 0; i < 26; i++) line(c, [[760 + (i - 13) * 11, 400], [760 + (i - 13) * 42, 640]], '#2e2210', 5, .55, false);
    for (let i = 0; i < 60; i++) { const x = 330 + hash(i) * 840, y = 690 + hash(i + 7) * 780; line(c, [[x, y], [x + 30 + hash(i + 2) * 40, y + 3]], '#2e1c10', 4, .45, false); }
    const way = box(470, 800, 330, 680, 18);
    fill(c, way, open > 0 ? '#ffb55c' : '#1a100a');
    if (open > 0) { c.save(); c.clip(way); glow(c, 640, 1050, 480, '255,230,170', .8); c.restore(); }
  });
}
function vKnock(c, t, d, T) {
  const knock = T.at('knock'), openAt = knock + .72, open = ease(seg(t, openAt, openAt + .4));
  const cam = camKeys(t, [[0, 470, 1100, 1.12], [openAt, 520, 1080, 1.24], [d, 580, 1040, 1.34]]);
  doorSet(c, cam, t, open);
  layer(c, cam, 1, () => {
    if (open > .05) {
      c.save(); c.clip(box(470, 800, 330, 680, 18)); c.globalAlpha = seg(open, .2, .8);
      puppet(c, 618, 1500, .78, { head: { brow: .8 * open, worry: .5, lx: .7, open: 1.1 * blink(t + 2), mouth: .18 }, handF: [-40, -320], handB: [70, -316] }, 'rustMan', { light: [.9, -.3], rim: '#ffd089', rimW: 8, drop: 6 }, -1);
      c.restore();
    }
    // the door swings back on its hinge
    const w = 330 * (1 - open * .86);
    const door = box(800 - w, 800, w, 680, 14);
    if (w > 6) { c.save(); c.translate(0, 0); cel(c, door, { base: '#5c3a22', shade: '#2a180c', ...MOODS.night.look, depth: 24 }); c.clip(door); for (let i = 1; i < 5; i++) line(c, [[800 - w + w * i / 5, 800], [800 - w + w * i / 5, 1480]], '#241409', 6, .8, false); fill(c, circle(800 - w + w * .14, 1150, 14), '#c9a45a'); c.restore(); }
    if (open > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = vgrad(c, 1480, 1900, [[0, `rgba(255,180,90,${.4 * open})`], [1, 'rgba(255,170,80,0)']]); c.fill(poly([[470, 1480], [800, 1480], [720, 1900], [60, 1900]])); c.restore(); }
    const rap = Math.max(0, Math.sin(clamp((t - knock + .08) / .62) * Math.PI * 3)) * (t < openAt ? 1 : 0);
    const reach = ease(seg(t, knock - .5, knock - .1)) * (1 - ease(seg(t, openAt - .1, openAt + .3)));
    puppet(c, 265, 1560, .86, { handF: [lerp(-30, 262, reach) + rap * 36, lerp(-320, -500, reach)], handB: [76, -318], head: { lx: .6, smile: .2, open: blink(t) } }, 'goldWoman', { light: [.8, -.4], rim: '#ffb766', rimW: 6, drop: 8 });
    if (rap > .75) for (let i = 0; i < 3; i++) line(c, [[572 + i * 6, 1030 + i * 52], [614 + i * 10, 1014 + i * 66]], '#ffe6b0', 8, .85, false);
  });
  shade(c, .55, '3,4,12');
}
function vOffer(c, t, d, T) {
  const point = T.at('field'), cam = camKeys(t, [[0, 560, 1130, 1.3], [d, 540, 1080, 1.08]]);
  valley(c, cam, t + 48, { mood: 'dusk', sun: [540, 840, 52], horizon: 960 }, m => {
    plot(c, t, [[250, 1040], [830, 1040], [960, 1250], [120, 1250]], { grow: .9, ripe: 1, h: 90, rows: 6, cols: 14 });
    const a = ease(seg(t, point - .35, point + .15));
    puppet(c, 235, 1560, .84, { lean: .02, handF: [lerp(-30, 250, a), lerp(-318, -600, a)], handB: [76, -318], handKindF: a > .5 ? 'open' : 'fist', head: { lx: .6, smile: .6, brow: .3 * a, mouth: .3 * Math.max(0, Math.sin(t * 13)) * (t < d - .4 ? 1 : 0), open: blink(t + .7) } }, 'goldWoman', m.look);
    puppet(c, 870, 1560, .86, { handF: [-46, -312], handB: [72, -316], head: { lx: lerp(.6, -.2, a), ly: -.1, brow: .7 * a, worry: .4, rot: .08 * a, open: blink(t + 1.9) } }, 'rustMan', { ...m.look, light: [-.75, -.55] }, -1);
  });
  shade(c, .46);
}
function vWages(c, t, d) {
  const cam = camKeys(t, [[0, 540, 960, 1.0], [d, 540, 1010, 1.2]]);
  valley(c, cam, t + 52, { mood: 'dusk', sun: [200, 700, 56], horizon: 900 });
  fill(c, box(0, 0, W, H), '#1a0a08', .5);
  layer(c, cam, 1, () => {
    glow(c, 540, 950, 720, '255,190,95', .3);
    const a = seg(t, .1, d - .2);
    // scoop held from above by the gold sleeve
    c.save(); c.translate(790, 560); c.rotate(-.55);
    cel(c, smooth([[150, -70], [330, -190], [620, -400], [700, -290, 1], [380, -60], [196, 40]]), { base: '#d9a032', shade: '#946718', light: [-.6, -.7], rim: '#ffd9a0', depth: 40 });
    cel(c, smooth([[96, -40], [170, -84], [214, -20], [190, 42], [112, 44], [78, 6]]), { base: EARTH[0], shade: EARTH[1], light: [-.6, -.7], rim: '#ffd9a0', depth: 22 });
    cel(c, smooth([[-170, -24, 1], [110, -40], [140, -6], [108, 30], [10, 82], [-100, 74]]), { base: '#8a5c38', shade: '#46290f', light: [-.6, -.7], rim: '#ffcf8a', depth: 30 });
    heap(c, -40, -16, 108, 54 * (1 - a * .7), 11, 44);
    c.restore();
    pour(c, t, [655, 650], [545, 960], a < .98 ? 1 : 0, 12, 58, 64);
    cupped(c, 540, 1040, 1.12, ['#c9674a', '#8a3a28'], .1 + .9 * a, 21);
  });
  shade(c, .62);
  chip(c, easeOut(seg(t, .45, .8)), 'PAID IN GRAIN', GOLD, 300, 96);
}
function vTonight(c, t, d) {
  const cam = camKeys(t, [[0, 510, 1100, 1.1], [d, 510, 1080, 1.22]]);
  valley(c, cam, t + 8, { mood: 'night', stars: 1, moon: [760, 640, 70], horizon: 1020 }, () => {
    const L = { light: [.8, -.5], rim: '#ffb257', rimW: 7, drop: 6 };
    sitter(c, t, 270, 1520, .92, 1, { smile: 1, ly: .6, brow: .3, open: blink(t) }, 'rustMan', L);
    bowl(c, 430, 1300 + Math.sin(t * 2.4) * 8, 1.25, .95);
    fire(c, 775, 1500, .8, t);
  });
  shade(c, .52, '3,4,12');
  chip(c, easeOut(seg(t, .15, .45)), 'DINNER TONIGHT', RUST, 340, 100);
}
function vNextYear(c, t, d) {
  const cam = camKeys(t, [[0, 400, 1130, 1.3], [d, 560, 1080, 1.0]]);
  valley(c, cam, t + 58, { mood: 'dusk', sun: [860, 780, 58], horizon: 930 }, m => {
    plot(c, t, [[360, 1060], [640, 1060], [700, 1240], [300, 1240]], { grow: .95, ripe: 1, h: 100, rows: 5, cols: 7 });
    for (let k = 1; k <= 3; k++) {
      const a = easeOut(seg(t, .15 + k * .32, .55 + k * .32)); if (a <= 0) continue;
      const q = [[360 - 150 * k, 1060 - 14 * k], [640 + 150 * k, 1060 - 14 * k], [700 + 220 * k, 1240 + 105 * k], [300 - 220 * k, 1240 + 105 * k]];
      c.save(); c.setLineDash([34, 20]); c.lineDashOffset = -t * 80; c.strokeStyle = '#ffe9a8'; c.lineWidth = 9; c.globalAlpha = a * (1 - k * .17); c.stroke(poly(q)); c.restore();
    }
    fill(c, oval(190, 1570, 170, 30), '#1c0c04', .45);
    puppet(c, 180, 1570, .84, { handF: [-40, -318], handB: [74, -318], head: { lx: .8, ly: -.15, smile: .6, brow: .2, open: blink(t + .5), rot: -.07 } }, 'goldWoman', m.look);
  });
  shade(c, .42);
  chip(c, easeOut(seg(t, .15, .45)), 'A BIGGER FIELD', GOLD, 340, 100);
}
function vRiver(c, t, d, T) {
  const reach = T.at('river');
  const cam = camKeys(t, [[0, 400, 1190, 1.7], [reach, 540, 960, 1.04], [d, 550, 940, 1.0]]);
  const n = t < .75 ? 1 : t < 1.55 ? 2 : 3;
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, -200, 2200, [[0, '#7c9a4e'], [1, '#4d6c34']]); c.fillRect(-900, -600, 2900, 3200);
    for (let i = 0; i < 110; i++) fill(c, oval(-200 + hash(i) * 1500, -100 + hash(i + 5) * 2100, 20 + hash(i + 2) * 60, 14 + hash(i + 3) * 30), i % 2 ? '#5f7d3d' : '#93ac5c', .6);
    const bank = [[720, -300], [850, 220], [800, 560], [930, 900], [1040, 1200], [1000, 1560], [1120, 2200]];
    const field = (x, y, w, h, a, seed) => {
      if (a <= 0) return;
      c.save(); c.translate(x + w / 2, y + h / 2); c.scale(lerp(.6, 1, a), lerp(.6, 1, a)); c.globalAlpha = a;
      cel(c, box(-w / 2, -h / 2, w, h, 14), { base: '#c99432', shade: '#86601a', light: [-.6, -.8], depth: 14, drop: 14 });
      for (let i = 0; i * 34 < w - 30; i++) {
        const rx = -w / 2 + 24 + i * 34;
        line(c, [[rx, -h / 2 + 12], [rx, h / 2 - 12]], '#8a6119', 9, .8, false);
        for (let j = 0; j * 26 < h - 30; j++) grain(c, rx + Math.sin(t * 2.2 + j * .5 + i) * 3, -h / 2 + 22 + j * 26, 7, -Math.PI / 2 + (hash(seed + i * 31 + j) - .5) * .5, (i + j) % 5 ? '#f2cb62' : '#ffe49a');
      }
      c.restore();
    };
    const a2 = easeOut(seg(t, .75, 1.2)), a3 = easeOut(seg(t, 1.55, Math.max(2, reach)));
    field(210, 1120, 250, 240, 1, 3);
    field(210, 810, 250, 295, a2, 11); field(475, 1030, 215, 330, a2, 17);
    field(-120, 560, 315, 795, a3, 23); field(210, 330, 520, 465, a3, 31); field(475, 810, 420, 205, a3, 43); field(475, 1375, 560, 290, a3, 47); field(-120, 1370, 580, 295, a3, 53); field(705, 1030, 320, 330, a3, 59);
    line(c, bank, '#c9a76a', 285, 1); line(c, bank, '#2f6f8f', 230, 1); line(c, bank, '#5aa6bf', 70, .6);
    for (let i = 0; i < 34; i++) { const u = (t * .12 + i / 34) % 1, k = Math.min(5, Math.floor(u * 6)), f = u * 6 - k, x = lerp(bank[k][0], bank[k + 1][0], f) + (hash(i) - .5) * 150, y = lerp(bank[k][1], bank[k + 1][1], f); line(c, [[x - 22, y], [x + 22, y + 6]], '#d6f0f2', 5, .7, false); }
    for (const [x, y] of [[130, 1800], [300, 1830], [-60, 1760]]) hut(c, x, y, .5, MOODS.day.look);
    flagStake(c, 330, 1250, .55, GOLD, t);
    glow(c, 300, 400, 1100, '255,214,150', .2);
  });
  shade(c, .36);
  chip(c, easeOut(seg(t, .05, .3)), `HARVEST ${n}`, GOLD, 330, 110);
}
function bigField(c, t, grow = 1) {
  plot(c, t, [[-300, 1050], [1380, 1050], [1620, 1330], [-540, 1330]], { grow, ripe: 1, h: 100, rows: 7, cols: 24 });
}
function vHired(c, t, d) {
  const cam = camKeys(t, [[0, 330, 1190, 1.35], [d, 720, 1180, 1.25]]);
  valley(c, cam, t + 62, { mood: 'day', sun: [860, 460, 54], horizon: 940 }, m => {
    bigField(c, t);
    for (const [x, y, s, o, ph] of [[170, 1440, .56, 'rustMan', 0], [520, 1400, .5, 'rustWoman', 1.8], [850, 1450, .55, 'rustMan', 3.4]]) { fill(c, oval(x + 30, y, 150, 24), '#1c0e04', .4); stoop(c, t, x, y, s, ph, o, m.look); }
    bowl(c, 340, 1490, .9, 1, m.look); bowl(c, 690, 1500, .9, 1, m.look);
  });
  shade(c, .36);
}
function vFlag(c, t, d) {
  const cam = camKeys(t, [[0, 520, 1210, 1.3], [d, 470, 1030, 1.14]]);
  valley(c, cam, t + 66, { mood: 'dusk', sun: [880, 760, 54], horizon: 990 }, m => {
    bigField(c, t);
    for (const [x, y, s, o, ph] of [[660, 1330, .3, 'rustMan', 0], [830, 1300, .27, 'rustWoman', 1.7], [985, 1335, .3, 'rustMan', 3]]) stoop(c, t, x, y, s, ph, o, m.look);
    glow(c, 360, 1000, 520, '255,200,90', .35);
    flagStake(c, 285, 1500, 1.9, GOLD, t, m.look);
    cel(c, smooth([[160, 1512], [196, 1478], [238, 1488], [262, 1462], [300, 1478], [334, 1466], [362, 1494], [412, 1504], [372, 1526], [270, 1518], [196, 1530]]), { base: '#6a4020', shade: '#3a200c', ...m.look, depth: 12, lw: 3 });
    for (let i = 0; i < 12; i++) fill(c, oval(110 + hash(i) * 360, 1500 + hash(i + 5) * 46, 6 + hash(i + 2) * 12, 5 + hash(i + 3) * 6), i % 2 ? '#7a4c28' : '#3a200c');
    tufts(c, t, 1530, 150, 440, 6, '#5a4a22', 44);
  });
  shade(c, .42);
  chip(c, easeOut(seg(t, .45, .8)), 'NOT THEIR LAND', RUST, 340, 100);
}
function vDrought(c, t, d) {
  const cam = camKeys(t, [[0, 540, 900, 1.0], [d, 540, 1120, 1.34]]);
  valley(c, cam, t + 70, { mood: 'drought', sun: [540, 520, 120], horizon: 930, huts: false, cloudA: .2 }, m => {
    tree(c, 130, 1130, 1.15, m.look, false); tree(c, 960, 1070, .7, m.look, false);
    cracks(c, -200, 1280, 960, 1750, 90);
    const q = [[330, 1120], [760, 1120], [850, 1370], [250, 1370]];
    plot(c, t, q, { soil: ['#a8743e', '#74491f'] });
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const p = quadAt(q, (i + .5) / 6, (j + .6) / 3), droop = ease(seg(t, .1 + hash(i + j * 6) * .4, 1)), h = 70 + j * 18; line(c, [p, [p[0] + 4, p[1] - h * (1 - droop * .35)], [p[0] + 20 + 36 * droop, p[1] - h * (1 - droop * .75)]], '#6d4a1a', 8); }
    for (let i = 0; i < 40; i++) { const u = (t * .5 + hash(i)) % 1; fill(c, circle(((hash(i + 1) * 1500 + t * 240) % 1500) - 200, 1100 + hash(i + 2) * 600 - u * 60, 3 + hash(i + 3) * 7), '#f4d69c', .5 * (1 - u)); }
  });
  glow(c, 540, 420, 1100, '255,230,160', .28 + .06 * Math.sin(t * 5));
  shade(c, .4, '60,26,4');
  chip(c, easeOut(seg(t, .2, .5)), 'DRY SUMMER', '#ff9a3c', 330, 110);
}
function jar(c, x, y, s, look) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const body = smooth([[-110, -420, 1], [110, -420, 1], [128, -380], [220, -270], [214, -110], [124, 0], [-124, 0], [-214, -110], [-220, -270], [-128, -380]]);
  cel(c, body, { base: '#a8613c', shade: '#5c2f1c', ...look, depth: 60 });
  c.save(); c.clip(body); for (const yy of [-300, -276, -120]) line(c, [[-240, yy], [0, yy + 22], [240, yy]], '#e7b77e', 8, .75); c.restore();
  cel(c, oval(0, -420, 128, 40), { base: '#bd744a', shade: '#6a3822', ...look, depth: 12 });
  fill(c, oval(0, -418, 102, 29), '#140804');
  c.restore();
}
function vStore(c, t, d, T) {
  const none = T.at('nothing'), cam = camKeys(t, [[0, 540, 1060, 1.04], [none, 560, 950, 1.16], [d, 565, 930, 1.22]]);
  layer(c, cam, .55, () => { plank(c, -600, -400, 2300, 2600, '#5a4028', '#241709', 63, true, 140); cel(c, box(660, 640, 520, 30, 6), { base: '#6d4a30', shade: '#2f1d10', light: [-.4, -.8], depth: 10 }); for (const x of [760, 900, 1020]) fill(c, oval(x, 618, 44, 18), '#2a1a0e', .8); });
  layer(c, cam, 1, () => {
    const L = { light: [-.7, -.6], rim: '#ffd9a0', rimW: 6, drop: 8 }, k = ease(seg(t, none - .15, none + .25));
    plank(c, -600, 1500, 2300, 900, '#3f2b18', '#1b1008', 9, false, 100);
    puppet(c, 810, 1900, 1.25, { lean: .22, handF: [170, -420 - 60 * k], handB: [120, -400], head: { ly: lerp(.85, .1, k), lx: .4, worry: .4 + .6 * k, brow: .6 * k, mouth: .35 * k, open: blink(t + .2) * (1 + .15 * k), rot: .16 - .14 * k } }, 'blueWoman', L, -1);
    jar(c, 340, 1540, 1.08, L);
  });
  shade(c, .55);
  chip(c, easeOut(seg(t, none, none + .3)), 'NOTHING STORED', BLUE, 330, 100);
}
function vTrade(c, t, d, T) {
  const give = T.at('trade'), got = T.at('grain'), a = ease(seg(t, give, give + .55)), b = ease(seg(t, got - .55, got));
  const cam = camKeys(t, [[0, 540, 1120, 1.3], [d, 540, 1100, 1.16]]);
  valley(c, cam, t + 74, { mood: 'drought', sun: [860, 520, 70], horizon: 940, huts: false, cloudA: .25 }, m => {
    cracks(c, -200, 1280, 1000, 1750, 50, .6);
    const sx = lerp(720, 360, b), sold = t >= give + .35;
    plot(c, t, [[420, 1150], [690, 1150], [740, 1262], [370, 1262]], { soil: ['#a8743e', '#74491f'] });
    puppet(c, 220, 1540, .84, { handF: [lerp(210, 150, a), -440], handB: [84, -330], head: { lx: .7, worry: .9, ly: .35, open: .85 * blink(t + 1), rot: .08 } }, 'blueMan', m.look);
    puppet(c, 860, 1540, .84, { handF: [lerp(150, 210, b), -440], handB: [80, -320], head: { lx: .6, smile: .15, open: blink(t + 2.2), rot: -.03 } }, 'goldWoman', { ...m.look, light: [.3, -1] }, -1);
    if (sold) glow(c, 600, 1030, 250, '255,210,110', .6 * (1 - seg(t, give + .35, give + 1.15)));
    flagStake(c, 540, 1225, .8 * (1 + .18 * Math.sin(Math.PI * seg(t, give + .35, give + .65))), sold ? GOLD : BLUE, t, m.look);
    sack(c, sx, lerp(1270, 1420, b), lerp(.55, .68, b), GOLD, 1, 0, m.look);
  });
  shade(c, .44, '60,26,4');
  chip(c, easeOut(seg(t, give + .15, give + .45)), 'LAND FOR GRAIN', GOLD, 330, 100);
}
function vWork(c, t, d) {
  const cam = camKeys(t, [[0, 330, 1210, 1.45], [d, 580, 1110, 1.0]], easeOut);
  valley(c, cam, t + 78, { mood: 'dusk', sun: [180, 760, 56], horizon: 940 }, m => {
    bigField(c, t);
    for (const [x, y, s, o, ph] of [[120, 1450, .52, 'rustMan', 0], [370, 1420, .47, 'blueMan', 1.4], [600, 1455, .5, 'rustWoman', 2.8], [420, 1590, .55, 'blueWoman', 4.1]]) { fill(c, oval(x + 30, y, 140, 22), '#1c0e04', .4); stoop(c, t, x, y, s, ph, o, m.look); }
    cel(c, smooth([[640, 1530], [730, 1470], [800, 1385], [885, 1342], [975, 1338], [1060, 1372], [1130, 1450], [1240, 1530], [940, 1556]]), { base: '#6f6a2e', shade: '#3f3a17', ...m.look, depth: 36 });
    tufts(c, t, 1420, 760, 1120, 9, '#4a4a1c', 88); tufts(c, t, 1490, 700, 1160, 8, '#8a8434', 61);
    puppet(c, 920, 1345, .5, { handF: [-30, -350], handB: [78, -340], head: { lx: .5, ly: .4, smile: .3, open: blink(t) } }, 'goldWoman', { ...m.look, light: [-.75, -.55] }, -1);
    flagStake(c, 1010, 1340, .75, GOLD, t, m.look);
  });
  shade(c, .4);
}
function granary(c, x, y, s, look) {
  c.save(); c.translate(x, y); c.scale(s, s);
  cel(c, box(-150, -440, 300, 440, 30), { base: '#b98a5e', shade: '#6f4a2e', ...look, depth: 60 });
  for (const yy of [-330, -180]) line(c, [[-150, yy], [0, yy + 18], [150, yy]], '#5a3a20', 12, .85);
  cel(c, smooth([[-200, -420, 1], [-90, -540], [0, -610], [92, -538], [200, -420, 1], [0, -450]]), { base: '#8a6a34', shade: '#4c3a18', ...look, depth: 34 });
  fill(c, box(-48, -128, 96, 128, 30), '#2c1a0e');
  c.restore();
}
function vEnding(c, t, d, T) {
  const cam = camKeys(t, [[0, 330, 1170, 1.4], [d - 1.9, 540, 1050, 1.02], [d, 540, 1030, 1.0]]);
  valley(c, cam, t + 84, { mood: 'dusk', sun: [540, 720, 66], horizon: 900, huts: false }, m => {
    plot(c, t, [[-300, 990], [640, 990], [700, 1180], [-520, 1180]], { grow: .85, ripe: 1, h: 80, rows: 5, cols: 18 });
    granary(c, 890, 1200, .86, m.look);
    for (const [x, y, k] of [[815, 1258, .46], [915, 1272, .52], [1015, 1262, .48]]) sack(c, x, y, k, GOLD, 1, 0, m.look);
    puppet(c, 700, 1345, .48, { handF: [-30, -345], handB: [78, -338], head: { lx: .5, smile: .5, open: blink(t) } }, 'goldWoman', { ...m.look, light: [-.75, -.55] }, -1);
    for (const [x, y, o, ph] of [[150, 1300, 'rustMan', 0], [450, 1255, 'blueMan', 2.2]]) { fill(c, oval(x + 30, y, 140, 22), '#1c0e04', .4); puppet(c, x, y, .46, stoopPose(t, ph), o, m.look); }
    // the three bags that started it all, side by side
    sack(c, 150, 1370, .34, RUST, 0, 0, m.look); sack(c, 450, 1325, .4, BLUE, .12, 0, m.look); sack(c, 860, 1385, .6, GOLD, 1, 0, m.look);
  });
  shade(c, .42);
  c.fillStyle = vgrad(c, 1250, 1920, [[0, 'rgba(12,6,10,0)'], [.45, `rgba(12,6,10,${.7 * ease(seg(t, T.at(T.p.after) - .1, T.at(T.p.after) + .4))})`], [1, 'rgba(12,6,10,.4)']]); c.fillRect(0, 1250, W, 670);
  endCard(c, t, d, T);
}

Object.assign(SHOT_LIBRARY, {
  vSack: { draw: vSack, cues: () => [['shimmer', .05, .08], ['birds', .3, .05, .3, 2]] },
  vPour: { draw: vPour, cues: (T, d) => [['pour', 0, .13, 0, d]] },
  vFlood: { draw: vFlood, sea: 1.1, rain: .8, cues: (T, d) => [['thunder', .4, .2, .3], ['wash', 0, .22, 0, d], ['crash', .5, .12, -.2]] },
  vBarn: { draw: vBarn, cues: () => [['drip', .3, .1, -.3], ['drip', .9, .08, .3], ['creak', .4, .08]] },
  vBare: { draw: vBare, cues: () => [['whoosh', 0, .1], ['drip', .7, .06]] },
  vCaravan: { draw: vCaravan, cues: (T, d) => T.p.recall ? [['creak', .1, .08]] : [['creak', .2, .1], ['step', .5, .13], ['step', .95, .12], ['step', 1.4, .11], ['thud', T.at('crossroads'), .14]] },
  vHandout: { draw: vHandout, cues: T => T.p.recall ? [['thud', .1, .14]] : [['thud', T.at('Each'), .18, -.4], ['thud', T.at('receives'), .18], ['thud', T.at('seed'), .18, .4], ['shimmer', T.at('seed') + .1, .07]] },
  vHungry: { draw: vHungry, cues: () => [['hit', .1, .12]] },
  vBoil: { draw: vBoil, cues: (T, d) => [['crackle', 0, .14, 0, d], ['pour', .1, .1, 0, d - .2]] },
  vFeast: { draw: vFeast, cues: (T, d) => [['crackle', 0, .11, 0, d], ...Array.from({ length: 6 }, (_, k) => ['drip', .15 + (k + 1) / 6.999 * (d - .6), .05])] },
  vEmpty: { draw: vEmpty, cues: () => [['hit', .5, .26]] },
  vPlant: { draw: vPlant, cues: (T, d) => [['birds', .1, .05, -.3, d - .2], ['step', .3, .09], ['step', 1.2, .09]] },
  vHarvest: { draw: vHarvest, cues: (T, d) => [['rise', 0, .07, 0, d * .6], ['whoosh', d * .6, .1], ['whoosh', d * .8, .08]] },
  vSplit: { draw: vSplit, cues: (T, d) => [['pour', T.at('sow') - .45, .12, -.4, .8], ['pour', T.at('eat') - .3, .12, .4, .7]] },
  vThird: { draw: vThird, cues: () => [['shimmer', .25, .09]] },
  vHalf: { draw: vHalf, cues: T => [['pour', T.at('eat') - .2, .11, 0, .6], ['thud', T.at('half'), .13]] },
  vUnder: { draw: vUnder, cues: () => [...Array.from({ length: 6 }, (_, k) => ['thud', .65 + k * .11, .07, -.5 + k * .2]), ['shimmer', 1.2, .1]] },
  vTwice: { draw: vTwice, cues: T => [['rise', T.at('twice') - .6, .1, 0, .6], ['hit', T.at('twice'), .2]] },
  vAlone: { draw: vAlone, cues: () => [['wash', 0, .04, 0, 2], ['step', .35, .08]] },
  vKnock: { draw: vKnock, cues: T => [['wood', T.at('knock') + .02, .3], ['wood', T.at('knock') + .23, .3], ['wood', T.at('knock') + .44, .26], ['creak', T.at('knock') + .72, .16]] },
  vOffer: { draw: vOffer, cues: T => [['whoosh', T.at('field') - .3, .08]] },
  vWages: { draw: vWages, cues: (T, d) => [['pour', .05, .17, 0, d - .15]] },
  vTonight: { draw: vTonight, cues: (T, d) => [['crackle', 0, .12, .3, d], ['thud', .15, .14]] },
  vNextYear: { draw: vNextYear, cues: () => [['shimmer', .45, .09], ['thud', .15, .14]] },
  vRiver: { draw: vRiver, cues: T => [['hit', .05, .15], ['hit', .75, .17], ['hit', 1.55, .2], ['whoosh', T.at('river') - .2, .12]] },
  vHired: { draw: vHired, cues: (T, d) => [['whoosh', .3, .08, -.3], ['whoosh', 1.2, .08, .3], ['birds', .4, .04, .2, d - .5]] },
  vFlag: { draw: vFlag, cues: () => [['hit', .45, .24]] },
  vDrought: { draw: vDrought, cues: (T, d) => [['wash', 0, .07, 0, d], ['hit', .2, .16]] },
  vStore: { draw: vStore, cues: T => [['wood', .15, .14], ['hit', T.at('nothing'), .22]] },
  vTrade: { draw: vTrade, cues: T => [['whoosh', T.at('trade'), .1], ['thud', T.at('grain'), .2], ['shimmer', T.at('grain') + .05, .05]] },
  vWork: { draw: vWork, cues: (T, d) => [['whoosh', .35, .07, -.3], ['whoosh', 1.1, .07, .2]] },
  vEnding: { draw: vEnding, endCard: true, cues: T => [['shimmer', .15, .08], ['hit', T.at(T.p.after), .28]] }
});
