// Doodle kit, part 1: hand-drawn ink, line boil, tiny 3D projection for the 2.5D rig.
// Everything here is vector. Characters are 3D-aware painted shapes: positions live in 3D,
// the drawing is flat ink and colour. Original art; no likeness of any existing property.
'use strict';
const DD = {
  light: [-.7, -.6],  // shading light, screen space (upper left)
  boilFps: 8,         // line boil: outlines re-wobble this many times a second
  k: 1,               // line-weight scale, set per character draw so close-ups stay hand-drawn thin
  tilt: .1,           // camera looks slightly down: nearer things sit lower on screen
  ink: '#1c1311'
};
const ddBoil = () => Math.floor((typeof FILM_T === 'number' ? FILM_T : 0) * DD.boilFps);

// jitter control points (keeps a third "corner" value). Same seed + same boil frame = same wobble.
function jit(pts, seed, amp) {
  const b = ddBoil();
  return pts.map((p, i) => {
    const x = p[0] + (hash(seed + i * 1.713 + b * 7.31) - .5) * 2 * amp, y = p[1] + (hash(seed + i * 2.377 + b * 5.77 + 91) - .5) * 2 * amp;
    return p.length > 2 ? [x, y, p[2]] : [x, y];
  });
}
// Catmull-Rom samples of an open curve through pts
function spl(pts, n = 10) {
  const out = [], m = pts.length, at = i => pts[Math.max(0, Math.min(m - 1, i))];
  for (let i = 0; i < m - 1; i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < n; j++) {
      const u = j / n, u2 = u * u, u3 = u2 * u;
      out.push([0, 1].map(k => .5 * ((2 * b[k]) + (-a[k] + c[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * u3)));
    }
  }
  out.push([at(m - 1)[0], at(m - 1)[1]]); return out;
}
// convex hull (monotone chain) of [x, y, ...] points
function ddHull(P) {
  const p = P.map(q => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  lo.pop(); up.pop(); return lo.concat(up);
}
// 3D -> screen. x right, y down, z toward the viewer. yaw 0 faces the camera, + turns the face to screen-right.
function cam3(yaw, pitch = 0, roll = 0, tilt = DD.tilt) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch + tilt), sp = Math.sin(pitch + tilt), cr = Math.cos(roll), sr = Math.sin(roll);
  return p => {
    const x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1];
    const y2 = y * cp + z * sp, z2 = z * cp - y * sp;
    return [x * cr - y2 * sr, x * sr + y2 * cr, z2];
  };
}
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
const ddMix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const mixHex = (a, b, u) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), m = ddMix(h(a), h(b), u).map(v => Math.round(v).toString(16).padStart(2, '0')); return '#' + m.join(''); };

// ---- ink ---------------------------------------------------------------------------------
// Outline: a bold wobbly pass plus a lighter, looser second pass, like a pen going over twice.
function inkOutline(c, pts, o = {}) {
  const w = (o.lw === undefined ? 3 : o.lw) * DD.k, col = o.ink || DD.ink, closed = o.close !== false, seed = o.seed || 0;
  if (!w) return;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.globalAlpha *= o.alpha === undefined ? 1 : o.alpha;
  c.strokeStyle = col; c.lineWidth = w; c.stroke(smooth(jit(pts, seed + 7, .5 * DD.k), closed));
  if (o.sketch !== false) { c.globalAlpha *= .45; c.lineWidth = w * .5; c.stroke(smooth(jit(pts, seed + 31, 1.5 * DD.k), closed)); }
  c.restore();
}
// A filled, shaded, inked piece. pts are control points (third value 1 = hard corner).
// o: base, shade, rim, depth, lw, ink, seed, amp, inner(c, path) for clipped texture, hatch {color, gap, angle, alpha}
function ddShape(c, pts, o = {}) {
  const closed = o.close !== false, seed = o.seed || 0, j = jit(pts, seed, (o.amp === undefined ? 1 : o.amp) * DD.k), path = smooth(j, closed);
  paintPath(c, path, o, seed);
  if (o.ink !== null && o.lw !== 0) inkOutline(c, pts, o);
  return path;
}
// fill + cel shading + hatch + texture for a ready-made Path2D
function paintPath(c, path, o = {}, seed = 0) {
  if (o.drop) { c.save(); c.translate(-DD.light[0] * o.drop, -DD.light[1] * o.drop); fill(c, path, '#000000', .18); c.restore(); }
  if (!o.base) return;
  c.save(); c.fillStyle = o.base; c.fill(path); c.clip(path);
  const L = DD.light, ring = (dx, dy) => { const m = new Path2D(); m.rect(-9000, -9000, 18000, 18000); m.addPath(path, new DOMMatrix().translate(dx, dy)); return m; };
  if (o.shade) { const m = ring(L[0] * (o.depth || 12), L[1] * (o.depth || 12)); c.fillStyle = o.shade; c.globalAlpha = o.shadeA === undefined ? 1 : o.shadeA; c.fill(m, 'evenodd'); c.globalAlpha = 1; }
  if (o.rim) { const m = ring(-L[0] * (o.rimW || 4), -L[1] * (o.rimW || 4)); c.fillStyle = o.rim; c.globalAlpha = o.rimA === undefined ? .8 : o.rimA; c.fill(m, 'evenodd'); c.globalAlpha = 1; }
  if (o.hatch) {
    const hh = o.hatch, m = ring(L[0] * (o.depth || 12) * 1.6, L[1] * (o.depth || 12) * 1.6);
    c.save(); c.clip(m, 'evenodd'); c.strokeStyle = hh.color || o.shade || '#000'; c.globalAlpha = hh.alpha === undefined ? .35 : hh.alpha; c.lineWidth = (hh.w || 1.6) * DD.k; c.lineCap = 'round';
    const g = (hh.gap || 9), a = hh.angle === undefined ? -.9 : hh.angle, ox = o.ox || 0, oy = o.oy || 0;
    c.beginPath(); for (let s = -900; s < 900; s += g) { const jx = (hash(seed + s) - .5) * 3; c.moveTo(ox + s + jx, oy - 700); c.lineTo(ox + s + jx + Math.tan(a) * 1400, oy + 700); } c.stroke(); c.restore();
  }
  if (o.inner) o.inner(c, path);
  c.restore();
}
// Tapered pen stroke through pts (open curve): thick in the middle, fine at the ends.
function pen(c, pts, w, col, alpha = 1, taper = [.25, .25], n = 8) {
  if (pts.length < 2) return;
  const s = pts.length > 2 ? spl(pts, n) : [pts[0], pts[1]], m = s.length, L = [], R = [];
  for (let i = 0; i < m; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(m - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, u = i / (m - 1);
    const k = Math.min(1, u / Math.max(.001, taper[0]), (1 - u) / Math.max(.001, taper[1])), r = w * DD.k * (.25 + .75 * Math.sin(Math.min(1, k) * Math.PI / 2)) / 2;
    L.push([s[i][0] + nx * r, s[i][1] + ny * r]); R.push([s[i][0] - nx * r, s[i][1] - ny * r]);
  }
  const p = new Path2D(); p.moveTo(L[0][0], L[0][1]); L.forEach(q => p.lineTo(q[0], q[1])); for (let i = m - 1; i >= 0; i--) p.lineTo(R[i][0], R[i][1]); p.closePath();
  c.save(); c.globalAlpha *= alpha; c.fillStyle = col; c.fill(p); c.restore();
}
// simple line with the doodle wobble
function ddInk(c, pts, w = 2.6, col = DD.ink, alpha = 1, seed = 0) {
  const j = jit(pts, seed, .5 * DD.k); c.save(); c.globalAlpha *= alpha; c.strokeStyle = col; c.lineWidth = w * DD.k; c.lineCap = 'round'; c.lineJoin = 'round';
  c.stroke(j.length > 2 ? smooth(j, false) : poly(j, false)); c.restore();
}
