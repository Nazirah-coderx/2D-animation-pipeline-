// Painted environment pieces shared by the shots.
'use strict';
function sky(c, t, o = {}) {
  const top = o.top || '#07101f', mid = o.mid || '#16314a', low = o.low || '#3d6272';
  c.fillStyle = vgrad(c, -200, o.horizon || 1200, [[0, top], [0.6, mid], [1, low]]);
  c.fillRect(-1400, -1000, 3900, 4000);
}
function stars(c, t, alpha = 1, hz = 900) {
  for (let i = 0; i < 150; i++) {
    const x = -300 + hash(i) * 1700, y = -250 + hash(i + 500) * hz;
    fill(c, circle(x, y, 0.9 + hash(i + 7) * 2), '#dcecff', alpha * (0.25 + 0.55 * noise(t * 1.4 + i * 9)) * (1 - y / (hz + 100)));
  }
}
// soft cloud sprite painted once, tinted by key
function cloudSprite(key, color, seed) {
  return painted('cloud' + key + seed, -420, -170, 840, 340, 0.6, g => {
    for (let i = 0; i < 70; i++) {
      const u = hash(seed + i), x = -300 + u * 600, y = (hash(seed + i + 90) - 0.5) * 110 * Math.sin(Math.PI * u) - 14;
      const r = 34 + hash(seed + i + 40) * 82 * Math.sin(Math.PI * u);
      const gr = g.createRadialGradient(x, y, r * 0.2, x, y, r); gr.addColorStop(0, `rgba(${color},0.5)`); gr.addColorStop(1, `rgba(${color},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
}
function clouds(c, t, o = {}) {
  const n = o.n || 12, y0 = o.y || 100, h = o.h || 700;
  for (let i = 0; i < n; i++) {
    const seed = (o.seed || 3) + i * 17, sc = (o.scale || 1) * (0.7 + hash(seed) * 0.9);
    const x = ((hash(seed + 1) * 2400 + t * (o.speed || 14) * (0.5 + hash(seed + 2))) % 2400) - 700;
    const y = y0 + hash(seed + 3) * h;
    c.save(); c.translate(x, y); c.scale(sc, sc * (o.flat || 0.8)); c.globalAlpha = o.alpha || 0.9;
    cloudSprite(o.key || 'a', o.color || '10,20,36', (i % 4) * 31)(c); c.restore();
  }
}
function moon(c, x, y, r) {
  glow(c, x, y, r * 7, '150,190,220', 0.38);
  fill(c, circle(x, y, r), '#e3ecea'); c.save(); c.clip(circle(x, y, r));
  for (let i = 0; i < 9; i++) fill(c, circle(x + (hash(i) - .5) * r * 1.7, y + (hash(i + 4) - .5) * r * 1.7, r * (.08 + hash(i + 8) * .18)), '#aebfc4', .5);
  fill(c, circle(x + r * .55, y + r * .35, r), '#7f98a8', .35); c.restore();
}
// One rolling band of sea. amp is wave height, y its mean level.
function waveBand(c, t, o) {
  const { y, amp, len, speed, color, deep, foam = 0.5, seed = 1, x0 = -700, x1 = 1780, bottom = 2800 } = o;
  const f = x => {
    const a = x / len * TAU + t * speed + seed * 4;
    const s = Math.sin(a), peak = Math.pow((Math.sin(a) + 1) / 2, 2.4);
    return y - amp * (peak * 1.25 + 0.28 * Math.sin(x / (len * .37) * TAU - t * speed * 1.6 + seed) + 0.12 * s);
  };
  const p = new Path2D(); p.moveTo(x0, bottom);
  for (let x = x0; x <= x1; x += 12) p.lineTo(x, f(x));
  p.lineTo(x1, bottom); p.closePath();
  c.fillStyle = vgrad(c, y - amp * 1.4, y + amp * 4 + 80, [[0, color], [1, deep]]); c.fill(p);
  c.save(); c.lineCap = 'round';
  for (let x = x0; x <= x1; x += 12) {
    const h = (y - f(x)) / (amp * 1.4);
    if (h > 0.55) {
      c.globalAlpha = (h - 0.55) * foam * 1.8; c.strokeStyle = '#b9d8dc'; c.lineWidth = 3 + h * amp * 0.05;
      c.beginPath(); c.moveTo(x - 9, f(x - 9) + 2); c.lineTo(x + 7, f(x + 7) + 2); c.stroke();
    }
  }
  if (amp > 60) for (let x = x0; x <= x1; x += 9) {
    const h = (y - f(x)) / (amp * 1.4);
    if (h > 0.7) for (let j = 0; j < 3; j++) {
      const k = Math.floor(x * 3 + j + seed * 100);
      c.globalAlpha = clamp((h - .7) * 3) * foam * .75; c.fillStyle = j ? '#cfe6e8' : '#8fbcc4';
      c.beginPath(); c.arc(x + (hash(k) - .5) * 26, f(x) + 4 + hash(k + 1) * (h - .7) * amp * .8, 2 + hash(k + 2) * 8, 0, TAU); c.fill();
    }
  }
  c.globalAlpha = foam * 0.35; c.strokeStyle = '#7fb0bb'; c.lineWidth = 3;
  for (let i = 0; i < 46; i++) {
    const x = x0 + ((hash(seed * 31 + i) * (x1 - x0) + t * 34 * (i % 2 ? 1 : -1)) % (x1 - x0) + (x1 - x0)) % (x1 - x0);
    const yy = f(x) + 20 + hash(seed + i * 3) * amp * 2.6, w = 18 + hash(i) * 46;
    c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x + w / 2, yy - 6, x + w, yy); c.stroke();
  }
  c.restore();
  return f;
}
function rain(c, t, o = {}) {
  const n = o.n || 260, wind = o.wind === undefined ? -0.28 : o.wind;
  c.save(); c.strokeStyle = o.color || '#a9c8da'; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const z = 0.35 + hash(i + 2) * 0.65, v = 2100 * z, len = 70 * z * (o.len || 1);
    const y = ((hash(i) * 2300 + t * v) % 2300) - 200;
    const x = ((hash(i + 1) * 1700 + y * wind) % 1700 + 1700) % 1700 - 300;
    c.globalAlpha = (o.alpha || 0.3) * z; c.lineWidth = 1 + z * 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + len * wind, y + len); c.stroke();
  }
  c.restore();
}
function bolt(c, x, y0, y1, seed, alpha) {
  if (alpha <= 0) return;
  const pts = [[x, y0]]; for (let i = 1; i <= 9; i++) pts.push([x + (hash(seed + i) - .5) * 190, lerp(y0, y1, i / 9)]);
  glow(c, x, (y0 + y1) / 2, 700, '150,190,255', 0.4 * alpha);
  line(c, pts, '#9fc4ff', 14, alpha * .35, false); line(c, pts, '#f2f8ff', 4, alpha, false);
  line(c, [pts[4], [pts[4][0] + 110, pts[4][1] + 70], [pts[4][0] + 140, pts[4][1] + 190]], '#dcebff', 2.5, alpha * .8, false);
}
// Light-flash envelope for a strike at time s.
const flashAt = (t, s) => { const u = t - s; if (u < 0 || u > 0.6) return 0; return Math.max(Math.exp(-u * 16), u > 0.14 ? 0.75 * Math.exp(-(u - 0.14) * 9) : 0); };

function rock(c, pts, base, shade, rim, seed = 1, light = [-.8, -.6]) {
  const p = poly(pts);
  cel(c, p, { base, shade, rim, rimW: 6, depth: 46, light, lw: 5 });
  c.save(); c.clip(p);
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const n = Math.min(90, Math.floor((x1 - x0) * (y1 - y0) / 5200));
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, hash(seed + i)), y = lerp(y0, y1, hash(seed + i + 77)), w = 30 + hash(i + seed * 3) * 90, h = 26 + hash(i + 5) * 80;
    fill(c, poly([[x, y], [x + w * .65, y + h * .2], [x + w * .45, y + h], [x + w * .12, y + h * .55]]), i % 3 ? shade : rim, i % 3 ? .55 : .13);
    line(c, [[x, y], [x + w * .1, y + h * .6], [x + w * .45, y + h]], '#05090f', 2.5, .5, false);
  }
  c.restore();
}
// The lighthouse with its keeper block. (x, y) is the base centre, lit 0..1.
function lighthouse(c, x, y, s, lit, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const L = { light: [-.85, -.4], rim: '#a9d3e6', rimW: 5 };
  // keeper block
  for (const [bx, bw, bh] of [[-250, 180, 112], [66, 210, 130]]) {
    cel(c, box(bx, -bh, bw, bh + 4), { base: '#8c9a9c', shade: '#4b5d68', ...L, depth: 30 });
    cel(c, poly([[bx - 12, -bh], [bx + 16, -bh - 36], [bx + bw - 16, -bh - 36], [bx + bw + 12, -bh]]), { base: '#27333f', shade: '#161f29', ...L, depth: 16 });
    cel(c, box(bx + bw - 54, -bh - 66, 24, 38), { base: '#56656e', shade: '#33414b', ...L, depth: 8, lw: 3 });
    for (let wx = bx + 24; wx < bx + bw - 34; wx += 52) {
      fill(c, box(wx, -bh + 30, 24, 36, 3), lit > .5 ? '#ffc567' : '#101c28');
      line(c, [[wx + 12, -bh + 30], [wx + 12, -bh + 66]], '#14202b', 3, 1, false);
      if (lit > .5) glow(c, wx + 12, -bh + 48, 50, '255,170,70', .28 * lit);
    }
  }
  const tower = poly([[-72, 4], [-50, -430], [50, -430], [72, 4]]);
  cel(c, tower, { base: '#d3d9d4', shade: '#76909c', ...L, depth: 44 });
  c.save(); c.clip(tower);
  fill(c, box(-90, -300, 180, 42), '#3a4a57', .45);
  for (let i = 0; i < 26; i++) line(c, [[-80, -i * 17 - 8], [80, -i * 17 - 8]], '#4e6672', 1.4, .35, false);
  c.restore();
  fill(c, box(-17, -66, 34, 66, 15), '#111d28');
  for (const wy of [-190, -344]) fill(c, box(-10, wy, 20, 34, 9), lit > .5 ? '#ffc567' : '#132332');
  cel(c, box(-70, -452, 140, 24, 4), { base: '#35444f', shade: '#1c262f', ...L, depth: 8 });
  for (let i = -66; i <= 66; i += 22) line(c, [[i, -452], [i, -482]], '#1a2630', 4, 1, false);
  line(c, [[-70, -482], [70, -482]], '#1a2630', 6, 1, false);
  const glass = box(-40, -520, 80, 68);
  fill(c, glass, lit > .02 ? `rgb(${Math.round(lerp(22, 255, lit))},${Math.round(lerp(40, 232, lit))},${Math.round(lerp(55, 165, lit))})` : '#16283a');
  c.save(); c.strokeStyle = '#111b24'; c.lineWidth = 5; c.stroke(glass); c.restore();
  for (const i of [-14, 14]) line(c, [[i, -520], [i, -452]], '#17232d', 4, 1, false);
  cel(c, smooth([[-52, -518, 1], [-40, -546], [-12, -564], [12, -564], [40, -546], [52, -518, 1]]), { base: '#344452', shade: '#1a242e', ...L, depth: 14 });
  line(c, [[0, -564], [0, -590]], '#1a242e', 6, 1, false); fill(c, circle(0, -592, 7), '#1a242e');
  c.restore();
}
// Rotating beam. phase turns it; it flares when it sweeps toward the viewer.
function beam(c, x, y, phase, power, reach = 1500) {
  if (power <= 0.01) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const k of [0, Math.PI]) {
    const a = phase + k, side = Math.cos(a), len = reach * (0.18 + 0.82 * Math.abs(side)), spread = 70 + 190 * (1 - Math.abs(side));
    const ex = x + Math.sign(side || 1) * len, ey = y - 30 + Math.sin(a) * 50;
    const g = c.createLinearGradient(x, y, ex, ey);
    g.addColorStop(0, `rgba(255,226,160,${0.5 * power})`); g.addColorStop(1, 'rgba(255,214,140,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x, y - 14); c.lineTo(ex, ey - spread); c.lineTo(ex, ey + spread); c.lineTo(x, y + 14); c.closePath(); c.fill();
  }
  c.restore();
  const face = Math.pow(Math.max(0, Math.sin(phase)), 14) + Math.pow(Math.max(0, -Math.sin(phase)), 40) * .3;
  glow(c, x, y, 130, '255,232,170', power * .85); glow(c, x, y, 620, '255,200,120', power * (.14 + .5 * face));
}
function island(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rock(c, [[-620, 560], [-530, 330], [-440, 250], [-390, 90], [-300, 30], [-270, -4], [290, -4], [330, 60], [420, 110], [455, 260], [560, 350], [650, 560]], '#274052', '#101f2f', '#6e9cb0', 4);
  cel(c, smooth([[-306, 30], [-270, -12], [-100, -20], [120, -16], [292, -12], [332, 54], [250, 30], [150, 44], [40, 22], [-90, 40], [-200, 24]]), { base: '#31504a', shade: '#172d2e', rim: '#79a590', light: [-.8, -.6], depth: 12 });
  rock(c, [[-200, 560], [-130, 360], [-40, 300], [30, 190], [120, 260], [210, 380], [250, 560]], '#1e3446', '#0b1826', '#547f95', 19);
  c.restore();
}
function plank(c, x, y, w, h, base, shade, seed, vertical = true, pw = 92) {
  fill(c, box(x, y, w, h), base);
  const n = Math.ceil((vertical ? w : h) / pw);
  for (let i = 0; i < n; i++) {
    const a = (vertical ? x : y) + i * pw;
    if (hash(seed + i) > .5) fill(c, vertical ? box(a, y, pw, h) : box(x, a, w, pw), shade, .25 + hash(seed + i * 3) * .3);
    line(c, vertical ? [[a, y], [a, y + h]] : [[x, a], [x + w, a]], '#060405', 5, .8, false);
    for (let j = 0; j < 7; j++) {
      const u = hash(seed + i * 11 + j), v = hash(seed + i * 13 + j + 1), len = 60 + v * 220;
      const px = vertical ? a + 12 + u * (pw - 24) : x + u * (w - len), py = vertical ? y + v * (h - len) : a + 12 + u * (pw - 24);
      line(c, vertical ? [[px, py], [px + (v - .5) * 14, py + len / 2], [px, py + len]] : [[px, py], [px + len / 2, py + (v - .5) * 14], [px + len, py]], shade, 3, .7);
    }
    const nx = vertical ? a + pw / 2 : x + 30, ny = vertical ? y + 40 : a + pw / 2;
    fill(c, circle(nx, ny, 5), '#0c0807', .8);
  }
}
// A hanging oilskin coat on a hook at (x, y).
function hungCoat(c, x, y, s, sway) {
  c.save(); c.translate(x, y); c.rotate(sway); c.scale(s, s);
  const L = { light: [-.7, -.5], rim: '#ffc374', rimW: 6, drop: 22 };
  cel(c, smooth([[-84, 78], [-150, 120], [-196, 300], [-216, 520], [-166, 536], [-138, 360], [-108, 250]]), { base: '#7d682d', shade: '#43361a', ...L, depth: 26 });
  cel(c, smooth([[84, 78], [150, 128], [186, 300], [196, 506], [146, 520], [128, 350], [104, 250]]), { base: '#7d682d', shade: '#43361a', ...L, depth: 26 });
  const body = smooth([[-30, 26], [-96, 76], [-120, 200], [-112, 380], [-158, 660], [-176, 756, 1], [-60, 736], [20, 766], [108, 740], [180, 752, 1], [150, 620], [108, 380], [118, 200], [96, 76], [30, 26], [0, 52]]);
  cel(c, body, { base: '#9a8238', shade: '#554420', ...L, depth: 52 });
  c.save(); c.clip(body);
  line(c, [[0, 60], [14, 340], [-6, 760]], '#241b09', 7, .9);
  for (const [a, b] of [[-80, -108], [-44, -62], [58, 92], [86, 130]]) line(c, [[a, 300], [(a + b) / 2 + 16, 520], [b, 740]], '#3d3014', 13, .55);
  line(c, [[-120, 392], [-30, 408], [116, 386]], '#2c2210', 20, .9);
  for (let i = 0; i < 5; i++) { fill(c, circle(36, 140 + i * 105, 12), '#1d1608'); fill(c, circle(33, 137 + i * 105, 7), '#6e5a28'); }
  for (let i = 0; i < 26; i++) line(c, [[-110 + hash(i) * 220, 120 + hash(i + 3) * 560], [-110 + hash(i) * 220 - 3, 156 + hash(i + 3) * 560]], '#ffe6a6', 3.5, .3, false);
  c.restore();
  cel(c, smooth([[-62, 18], [-40, -30], [0, -46], [42, -28], [62, 18], [34, 66], [0, 44], [-34, 66]]), { base: '#8d762f', shade: '#4c3d1c', ...L, depth: 22 });
  line(c, [[0, -44], [0, -70]], '#17110c', 9, 1, false);
  c.restore();
}
function hook(c, x, y, label) {
  cel(c, box(x - 22, y - 44, 44, 62, 10), { base: '#3b3029', shade: '#1b1411', rim: '#ffb75f', light: [-.7, -.5], depth: 10 });
  line(c, [[x, y - 20], [x, y + 8], [x + 24, y + 2], [x + 26, y - 18]], '#0e0b0a', 15);
  line(c, [[x - 3, y - 20], [x - 3, y + 4], [x + 20, y]], '#8a7b6c', 4, .8);
  if (label) {
    cel(c, box(x - 108, y - 150, 216, 66, 6), { base: '#cdb98d', shade: '#8d7a55', light: [-.7, -.5], depth: 10, lw: 4 });
    c.save(); c.fillStyle = '#2a1d10'; c.font = '700 36px Crimson'; c.textAlign = 'center'; c.fillText(label, x, y - 106); c.restore();
  }
}
// A slept-in bunk: dented pillow, blanket thrown back and spilling over the rail.
function bunk(c, x, y, w, seed) {
  const L = { light: [-.8, -.4], rim: '#ffb766', drop: 12 };
  const cloth = seed % 2 ? ['#7c3830', '#431a17'] : ['#41605f', '#1e3335'];
  cel(c, box(x + 8, y - 22, w - 16, 52, 18), { base: '#b4a98f', shade: '#6b6250', ...L, depth: 14 });
  for (let i = 1; i < 12; i++) line(c, [[x + i * w / 12, y - 16], [x + i * w / 12 - 5, y + 22]], '#7d6f58', 3, .55, false);
  cel(c, smooth([[x + 26, y - 20], [x + 30, y - 66], [x + 62, y - 78], [x + 104, y - 58], [x + 140, y - 76], [x + 186, y - 62], [x + 192, y - 22], [x + 110, y - 12]]), { base: '#d9d2c0', shade: '#8d8574', ...L, depth: 18 });
  line(c, [[x + 72, y - 58], [x + 108, y - 40], [x + 142, y - 54]], '#9c9280', 4, .8);
  // sheet pulled loose
  cel(c, smooth([[x + 196, y - 24, 1], [x + w * .5, y - 30], [x + w * .54, y + 8], [x + w * .46, y + 66], [x + w * .4, y + 24], [x + w * .33, y + 6]]), { base: '#cfc7b3', shade: '#81796a', ...L, depth: 16 });
  const bl = smooth([[x + w * .46, y - 28], [x + w * .54, y - 66], [x + w * .63, y - 40], [x + w * .74, y - 58], [x + w * .86, y - 36], [x + w - 4, y - 34], [x + w + 4, y + 24], [x + w - 8, y + 104], [x + w * .9, y + 80], [x + w * .82, y + 126], [x + w * .74, y + 84], [x + w * .65, y + 138], [x + w * .57, y + 72], [x + w * .5, y + 40]]);
  cel(c, bl, { base: cloth[0], shade: cloth[1], ...L, depth: 24 });
  c.save(); c.clip(bl);
  for (const [a, b] of [[.62, .66], [.76, .74], [.9, .9]]) line(c, [[x + w * a - 30, y - 44], [x + w * a + 6, y + 24], [x + w * b, y + 140]], '#120b0b', 9, .45);
  line(c, [[x + w * .48, y - 18], [x + w * .66, y - 30], [x + w * .84, y - 12], [x + w, y - 18]], '#e2d3b4', 11, .55);
  c.restore();
  cel(c, box(x, y + 28, w, 36, 6), { base: '#5a3f2c', shade: '#2a1c12', ...L, depth: 10 });
  // blanket corner hanging in front of the rail
  cel(c, smooth([[x + w * .72, y + 20], [x + w * .88, y + 16], [x + w * .87, y + 72], [x + w * .82, y + 104], [x + w * .76, y + 76]]), { base: cloth[0], shade: cloth[1], ...L, depth: 16 });
}
function bunkFrame(c, x, y0, y1, w) {
  const L = { light: [-.8, -.4], rim: '#ffb766', drop: 14 };
  for (const px of [x - 34, x + w]) { cel(c, box(px, y0, 36, y1 - y0, 8), { base: '#4c3526', shade: '#21160e', ...L, depth: 12 }); cel(c, circle(px + 18, y0, 25), { base: '#5a4030', shade: '#2a1c12', ...L, depth: 9 }); }
}
function clock(c, x, y, r, t) {
  const L = { light: [-.8, -.4], rim: '#ffbd6e', drop: 16 };
  cel(c, circle(x, y, r), { base: '#573a24', shade: '#28190d', ...L, depth: 20 });
  cel(c, circle(x, y, r * .8), { base: '#e6d9b8', shade: '#a08f68', ...L, depth: 18, lw: 4 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(c, [[x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62], [x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72]], '#2a1c0e', i % 3 ? 3 : 7, 1, false); }
  line(c, [[x, y], [x - r * .34, y - r * .2]], '#1b1108', 9, 1, false);
  line(c, [[x, y], [x + r * .14, y + r * .58]], '#1b1108', 6, 1, false);
  fill(c, circle(x, y, 8), '#1b1108');
}
function steamer(c, x, y, s, rot, t) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const L = { light: [-.8, -.5], rim: '#8fc0d4', rimW: 5 };
  for (let i = 0; i < 12; i++) { const u = (t * .22 + i / 12) % 1; fill(c, circle(-30 - u * 360, -250 - u * 150 + Math.sin(i * 7) * 20, 22 + u * 70), '#202c3a', .6 * (1 - u)); }
  for (const mx of [-210, 190]) { line(c, [[mx, -60], [mx, -330]], '#0c141e', 9, 1, false); line(c, [[mx, -320], [mx - 120, -70]], '#0c141e', 3, .8, false); line(c, [[mx, -320], [mx + 110, -70]], '#0c141e', 3, .8, false); }
  cel(c, poly([[-58, -230], [4, -232], [14, -96], [-50, -96]]), { base: '#6e2f2a', shade: '#331512', ...L, depth: 22 });
  fill(c, box(-58, -232, 62, 26), '#0c1118');
  cel(c, box(-140, -116, 220, 62, 6), { base: '#8c9696', shade: '#475760', ...L, depth: 18 });
  for (let i = 0; i < 5; i++) { fill(c, box(-122 + i * 40, -102, 18, 22, 3), '#ffc66b'); }
  const hull = smooth([[-330, -78, 1], [-180, -60], [160, -58], [330, -102, 1], [276, 20], [190, 54], [-230, 54], [-300, 6]]);
  cel(c, hull, { base: '#1c2c3c', shade: '#08111c', ...L, depth: 30 });
  c.save(); c.clip(hull); fill(c, box(-340, 14, 700, 60), '#5a2622'); line(c, [[-330, -48], [330, -70]], '#9fb4ba', 4, .55, false);
  for (let i = 0; i < 9; i++) fill(c, circle(-220 + i * 55, -22, 7), '#ffc66b', .9); c.restore();
  glow(c, -40, -80, 190, '255,180,90', .2);
  c.restore();
}
// ---- atmosphere ------------------------------------------------------------
// slow shafts of light turning around a low sun
function sunRays(c, t, x, y, rgb = '255,214,150', a = .075) {
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y);
  const g = c.createRadialGradient(0, 0, 40, 0, 0, 1250); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g;
  for (let i = 0; i < 11; i++) {
    const at = i / 11 * TAU + t * .045 + hash(i) * .3, w = .05 + hash(i + 4) * .09;
    c.globalAlpha = .45 + .55 * noise(t * .7 + i * 5);
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1250, at, at + w); c.fill();
  }
  c.restore();
}
// banks of mist sliding past at height y
function fogBank(c, t, y, rgb = '214,224,222', a = .2, speed = 26) {
  for (let i = 0; i < 9; i++) {
    const x = ((hash(i + 7) * 2600 + t * speed * (.6 + hash(i))) % 2600) - 760, yy = y + (hash(i + 3) - .5) * 150, r = 300 + hash(i + 5) * 260;
    c.save(); c.translate(x, yy); c.scale(1, .22);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore();
  }
}
// out-of-focus motes drifting close to the lens
function lensMotes(c, t, rgb = '255,206,130', n = 16, a = .5) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const z = .4 + hash(i + 11) * .6;
    const x = ((hash(i) * 1300 + Math.sin(t * .8 + i) * 46 + t * 18 * z) % 1300) - 110;
    const y = 1960 - ((hash(i + 3) * 2000 + t * 44 * z) % 2000);
    const r = 4 + z * z * 20, g = c.createRadialGradient(x, y, 0, x, y, r);
    const k = a * (.35 + .65 * noise(t * 1.6 + i * 7)) * (1.15 - z * .6);
    g.addColorStop(0, `rgba(${rgb},${k})`); g.addColorStop(.7, `rgba(${rgb},${k * .5})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  c.restore();
}
// dark, soft shapes framing the shot from just in front of the lens
function frameSprite(kind, color) {
  if (kind === 'bough') return painted('bough' + color, -80, -60, 620, 560, .5, g => {
    g.strokeStyle = color; g.fillStyle = color; g.lineCap = 'round';
    for (const [len, ang, lw] of [[500, .5, 22], [400, .95, 15], [330, .1, 13]]) {
      const ex = Math.cos(ang) * len, ey = Math.sin(ang) * len;
      g.lineWidth = lw; g.beginPath(); g.moveTo(-60, -40); g.quadraticCurveTo(ex * .5, ey * .35, ex, ey); g.stroke();
      for (let i = 1; i < 24; i++) {
        const u = i / 24, x = lerp(-60, ex, u), y = (1 - u) * (1 - u) * -40 + 2 * u * (1 - u) * ey * .35 + u * u * ey, k = 92 * (1 - u * .55);
        for (const side of [-1, 1]) { const na = ang + side * (1.05 + hash(i * side + len) * .35); g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(na) * k, y + Math.sin(na) * k + 16); g.stroke(); }
      }
    }
  });
  return painted('tuft' + color, -330, -330, 660, 390, .5, g => {
    g.fillStyle = color;
    for (let i = 0; i < 46; i++) {
      const x = (hash(i + 2) - .5) * 440, h = 110 + hash(i + 9) * 200 * (1 - Math.abs(x) / 330), lean = x * .55 + (hash(i + 5) - .5) * 90;
      g.beginPath(); g.moveTo(x - 13, 50); g.quadraticCurveTo(x + lean * .25, -h * .6, x + lean, -h); g.quadraticCurveTo(x + lean * .4, -h * .45, x + 13, 50); g.fill();
    }
  });
}
// o.top / o.bottom pick what frames the shot; it slides faster than the scene (parallax)
function foreground(c, cam, t, o = {}) {
  const color = o.color || '#060b0a', k = 1.02 + Math.max(0, cam.z - 1) * .8;
  c.save(); c.translate(540 - (cam.x - 540) * cam.z * .42, 960 - clamp((cam.y - 1050) * cam.z * .16, -70, 70)); c.scale(k, k); c.translate(-540, -960);
  c.filter = `blur(${2.5 * SCALE}px)`;
  const put = (kind, x, y, s, flip, ph) => { c.save(); c.translate(x, y); c.scale(s * flip, s); c.rotate(Math.sin(t * 1.15 + ph) * .028); frameSprite(kind, color)(c); c.restore(); };
  if (o.top) { put('bough', -70, -20, 1.0, 1, 0); put('bough', 1150, -90, .85, -1, 2); }
  if (o.bottom) { put('tuft', 20, 1930, 1.05, 1, 1); put('tuft', 1085, 1960, .95, -1, 3.4); }
  c.restore();
}
