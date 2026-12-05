// A small perspective stage for flat cutouts. Ground, walls and props live in a 3D world (x right,
// y up, z forward) and the camera can yaw (turn left or right), pitch (tilt up to a high angle)
// and travel, all in one unbroken glide. Characters are upright puppet cutouts that stand on the
// ground like paper figures: they never fade or swap, whatever the camera does.
'use strict';
const P3 = { F: 1050, NEAR: 60 };
const easeInOut = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
// keys: [time, distance, pitchDeg, targetX, targetY, targetZ, yawDeg]; smooth between neighbours
function p3cam(t, keys) {
  const n = keys.length; let i = 0; while (i < n - 2 && t >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, n - 1)], u = easeInOut(seg(t, a[0], b[0]));
  const v = j => lerp(a[j] || 0, b[j] || 0, u);
  const D = Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), u)), deg = v(2), ph = deg * Math.PI / 180, ya = v(6) * Math.PI / 180;
  const f = [Math.sin(ya) * Math.cos(ph), -Math.sin(ph), Math.cos(ya) * Math.cos(ph)], r = [Math.cos(ya), 0, -Math.sin(ya)];
  const up = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  const T = [v(3), v(4), v(5)];
  return { f, r, u: up, pos: [T[0] - D * f[0], T[1] - D * f[1], T[2] - D * f[2]], ph, deg, yaw: ya, D, top: clamp((deg - 40) / 40) };
}
const p3dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function p3(cam, X, Y, Z) {
  const v = [X - cam.pos[0], Y - cam.pos[1], Z - cam.pos[2]], zc = p3dot(v, cam.f);
  return { x: 540 + P3.F * p3dot(v, cam.r) / zc, y: 960 - P3.F * p3dot(v, cam.u) / zc, k: P3.F / zc, zc };
}
function p3poly(c, cam, pts, color, alpha = 1) {
  const q = pts.map(([X, Y, Z]) => { const v = [X - cam.pos[0], Y - cam.pos[1], Z - cam.pos[2]]; return [p3dot(v, cam.r), p3dot(v, cam.u), p3dot(v, cam.f)]; });
  const out = [];
  for (let i = 0; i < q.length; i++) {
    const a = q[i], b = q[(i + 1) % q.length], ina = a[2] >= P3.NEAR, inb = b[2] >= P3.NEAR;
    if (ina) out.push(a);
    if (ina !== inb) { const u = (P3.NEAR - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), P3.NEAR]); }
  }
  if (out.length < 3) return;
  fill(c, poly(out.map(([x, y, z]) => [540 + P3.F * x / z, 960 - P3.F * y / z])), color, alpha);
}
// a block on the ground: only the faces turned toward the camera
function p3box(c, cam, x0, x1, z0, z1, h, cols) {
  const [top, front, side] = cols;
  const faces = [
    [[0, 0, -1], [[x0, 0, z0], [x1, 0, z0], [x1, h, z0], [x0, h, z0]], front], [[0, 0, 1], [[x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1]], front],
    [[-1, 0, 0], [[x0, 0, z0], [x0, 0, z1], [x0, h, z1], [x0, h, z0]], side], [[1, 0, 0], [[x1, 0, z0], [x1, 0, z1], [x1, h, z1], [x1, h, z0]], side],
    [[0, 1, 0], [[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]], top]];
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, cy = h / 2;
  for (const [n, pts, col] of faces) {
    const fx = n[0] ? (n[0] > 0 ? x1 : x0) : cx, fy = n[1] ? h : cy, fz = n[2] ? (n[2] > 0 ? z1 : z0) : cz;
    if (n[0] * (cam.pos[0] - fx) + n[1] * (cam.pos[1] - fy) + n[2] * (cam.pos[2] - fz) > 0) p3poly(c, cam, pts, col);
  }
}
const p3horizon = cam => 960 - P3.F * Math.tan(Math.min(cam.ph, 1.5));
// an upright cutout standing at (X, Z): scale follows distance, never squashes away
function p3stand(c, cam, X, Z, draw, sc = .52) {
  const p = p3(cam, X, 0, Z); if (p.zc < P3.NEAR || !isFinite(p.x)) return null;
  c.save(); c.translate(p.x, p.y); c.scale(p.k * sc, p.k * sc * lerp(1, .82, cam.top));
  draw(c); c.restore();
  return p;
}
