// Core drawing kit: math, easing, seeded noise, cel-shaded shapes, camera layers.
'use strict';
// wide=1 turns the stage landscape (16:9); the default stays vertical
const WIDE = new URLSearchParams(location.search).get('wide') === '1';
const W = WIDE ? 1920 : 1080, H = WIDE ? 1080 : 1920, CX = W / 2, CY = H / 2, TAU = Math.PI * 2;
// output pixels per drawing unit: all art is vector, so higher is simply sharper
const SCALE = +new URLSearchParams(location.search).get('scale') || 1;
const sheet = (res = 1) => new OffscreenCanvas(Math.round(W * SCALE * res), Math.round(H * SCALE * res));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const ease2 = u => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
const easeOut = u => 1 - Math.pow(1 - clamp(u), 3);
const easeIn = u => Math.pow(clamp(u), 3);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = x => { const i = Math.floor(x), f = x - i; return lerp(hash(i), hash(i + 1), f * f * (3 - 2 * f)); };

// ---- paths -----------------------------------------------------------------
function poly(pts, close = true) {
  const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]);
  if (close) p.closePath(); return p;
}
// Closed Catmull-Rom spline through points. A third value of 1 marks a hard corner.
function smooth(pts, close = true, k = 1 / 6) {
  const p = new Path2D(), n = pts.length, at = i => pts[close ? (i + n) % n : clamp(i, 0, n - 1)];
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    const k1 = b[2] ? 0 : k, k2 = c[2] ? 0 : k;
    p.bezierCurveTo(b[0] + (c[0] - a[0]) * k1, b[1] + (c[1] - a[1]) * k1,
      c[0] - (d[0] - b[0]) * k2, c[1] - (d[1] - b[1]) * k2, c[0], c[1]);
  }
  if (close) p.closePath(); return p;
}
const circle = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; };
const oval = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
const box = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };

function fill(c, path, color, alpha = 1) {
  c.save(); c.globalAlpha *= alpha; c.fillStyle = color; c.fill(path); c.restore();
}
function line(c, pts, color, w, alpha = 1, curved = true) {
  c.save(); c.globalAlpha *= alpha; c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
  c.stroke(curved && pts.length > 2 ? smooth(pts, false) : poly(pts, false)); c.restore();
}
// Cel-shaded cutout piece: soft paper shadow, ink edge, flat base, core shadow away
// from the light and a rim on the lit side.
function cel(c, path, o) {
  const L = o.light || [-0.8, -0.6], ink = o.ink === undefined ? '#0a0d14' : o.ink, lw = o.lw === undefined ? 5 : o.lw;
  c.save();
  if (o.drop) { c.save(); c.translate(-L[0] * o.drop, -L[1] * o.drop); fill(c, path, '#000000', 0.28); c.restore(); }
  if (ink && lw) { c.strokeStyle = ink; c.lineWidth = lw * 2; c.lineJoin = 'round'; c.stroke(path); }
  c.fillStyle = o.base; c.fill(path);
  c.clip(path);
  const crescent = (dx, dy, color, alpha) => {
    const m = new Path2D(); m.rect(-6000, -6000, 12000, 12000);
    m.addPath(path, new DOMMatrix().translate(dx, dy));
    c.globalAlpha = alpha; c.fillStyle = color; c.fill(m, 'evenodd'); c.globalAlpha = 1;
  };
  if (o.shade) crescent(L[0] * (o.depth || 16), L[1] * (o.depth || 16), o.shade, 1);
  if (o.rim) crescent(-L[0] * (o.rimW || 5), -L[1] * (o.rimW || 5), o.rim, o.rimA === undefined ? 0.85 : o.rimA);
  c.restore();
}
function vgrad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([u, col]) => g.addColorStop(u, col)); return g;
}
function glow(c, x, y, r, rgb, a, mode = 'lighter') {
  if (a <= 0.003) return;
  c.save(); c.globalCompositeOperation = mode;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.35, `rgba(${rgb},${a * 0.4})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
// ---- camera ----------------------------------------------------------------
// cam = {x, y, z, r}: world point shown at screen centre, zoom and roll.
// depth 0 is infinitely far, 1 is the subject plane, above 1 is foreground.
function layer(c, cam, depth, fn) {
  const z = 1 + (cam.z - 1) * Math.min(depth, 1.4);
  const x = CX + (cam.x - CX) * depth, y = CY + (cam.y - CY) * depth;
  c.save(); c.translate(CX, CY); c.rotate(cam.r || 0); c.scale(z, z); c.translate(-x, -y); fn(); c.restore();
}
// Keyframed camera: keys [[time, x, y, zoom, roll], ...]. A monotone spline keeps the
// camera gliding through intermediate keys, and a faint operator drift keeps it alive.
let FILM_T = 0, SHOT = { u: 0, dir: 1 }; // progress through the shot on screen, and which way it glides
function camKeys(t, keys, e) {
  const n = keys.length;
  let i = 0; while (i < n - 2 && t >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, n - 1)], h = Math.max(1e-4, b[0] - a[0]), u = seg(t, a[0], b[0]);
  const val = (k, j) => j === 3 ? Math.log(keys[k][3]) : (keys[k][j] || 0);
  const slope = (k, j) => (val(k + 1, j) - val(k, j)) / Math.max(1e-4, keys[k + 1][0] - keys[k][0]);
  const tangent = (k, j) => {
    if (k <= 0 || k >= n - 1) return n < 2 ? 0 : slope(k <= 0 ? 0 : n - 2, j) * .3;
    const s0 = slope(k - 1, j), s1 = slope(k, j);
    return s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1);
  };
  const v = j => {
    if (n < 2) return val(0, j);
    if (e) return lerp(val(i, j), val(i + 1, j), e(u));
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * val(i, j) + (u3 - 2 * u2 + u) * h * tangent(i, j) + (-2 * u3 + 3 * u2) * val(i + 1, j) + (u3 - u2) * h * tangent(i + 1, j);
  };
  const z = Math.exp(v(3)), g = SHOT.u - .5;
  // the camera never parks: a slow truck, push and bank carry on under the keyed move,
  // which also slides the depth layers against each other
  return {
    x: v(1) + (SHOT.dir * 40 * g + (noise(FILM_T * .55 + 3) - .5) * 9) / z, y: v(2) + (-12 * g + (noise(FILM_T * .47 + 41) - .5) * 9) / z,
    z: z * (1 + .032 * SHOT.u + (noise(FILM_T * .31 + 7) - .5) * .006), r: v(4) + SHOT.dir * .007 * g + (noise(FILM_T * .4 + 19) - .5) * .004
  };
}
// a depth layer that is out of focus: painted small on its own sheet, then softened.
// fn draws on the context it is given.
const softSheets = new Map();
function softLayer(c, cam, depth, blur, fn, res = .5) {
  let cv = softSheets.get(res); if (!cv) softSheets.set(res, cv = sheet(res));
  const g = cv.getContext('2d'), m = c.getTransform();
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  g.setTransform(m.a * res, m.b * res, m.c * res, m.d * res, m.e * res, m.f * res);
  layer(g, cam, depth, () => fn(g));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${blur * SCALE}px)`; c.drawImage(cv, 0, 0, W * SCALE, H * SCALE); c.restore();
}
const cache = new Map();
// Pre-painted static art, drawn once into an offscreen canvas.
function painted(key, x, y, w, h, scale, fn) {
  let cv = cache.get(key);
  if (!cv) {
    const k = scale * SCALE;
    cv = new OffscreenCanvas(Math.ceil(w * k), Math.ceil(h * k));
    const g = cv.getContext('2d'); g.scale(k, k); g.translate(-x, -y); fn(g); cache.set(key, cv);
  }
  return c => c.drawImage(cv, x, y, w, h);
}
