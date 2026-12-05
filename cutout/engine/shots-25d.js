// 2.5D compositor. A scene is a list of depth layers, far to near. Each layer slides and zooms at its own rate
// (true parallax), out-of-focus layers are softened (depth of field), and haze bands sit between layers.
// layer entry: {z, fn(c), lock?, blur?, res?}   z: 0 far .. 1 subject plane .. 1.4 foreground
//              lock: a world y that must stay on the same screen row as at z=1 (keeps the horizon joined)
//              {haze:{y,h,rgb,a}}  band of mist centred on world row y        {scr:true, fn, a, k}  foreground in screen space
'use strict';
const d25Sheets = new Map();
function d25Place(c, cam, z, lock) {
  const zz = 1 + (cam.z - 1) * Math.min(z, 1.4), x = 540 + (cam.x - 540) * z;
  let y = 960 + (cam.y - 960) * z;
  if (lock !== undefined) { const sy = 960 + (lock - cam.y) * cam.z; y = lock - (sy - 960) / zz; }
  c.translate(540, 960); c.rotate(cam.r || 0); c.scale(zz, zz); c.translate(-x, -y);
}
function d25Blurred(c, b, res, paint) {
  let cv = d25Sheets.get(res); if (!cv) d25Sheets.set(res, cv = sheet(res));
  const g = cv.getContext('2d'), m = c.getTransform();
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  g.setTransform(m.a * res, m.b * res, m.c * res, m.d * res, m.e * res, m.f * res);
  paint(g);
  const s = 1 + b * 3.2 / W; // slight overscan so blurred edges do not fade
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${b * SCALE}px)`;
  c.translate(W * SCALE / 2, H * SCALE / 2); c.scale(s, s); c.drawImage(cv, -W * SCALE / 2, -H * SCALE / 2, W * SCALE, H * SCALE); c.restore();
}
function d25(c, cam, focus, L, o = {}) {
  const dof = o.dof === undefined ? 9 : o.dof, zk = Math.sqrt(Math.max(1, cam.z));
  for (const l of L) {
    if (l.haze) {
      const h = l.haze, sy = 960 + (h.y - cam.y) * cam.z, hh = h.h * cam.z;
      c.save(); const g = c.createLinearGradient(0, sy - hh, 0, sy + hh * .8);
      g.addColorStop(0, `rgba(${h.rgb},0)`); g.addColorStop(.55, `rgba(${h.rgb},${h.a})`); g.addColorStop(1, `rgba(${h.rgb},0)`);
      c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); continue;
    }
    if (l.scr) { // foreground set in screen space: slides against the scene as the camera moves, fades with a
      const a = l.a === undefined ? 1 : l.a; if (a <= .01) continue;
      const k = l.k === undefined ? .5 : l.k, paint = g => { g.save(); g.globalAlpha *= a; g.translate(-(cam.x - 540) * k * cam.z * .5, -(cam.y - 960) * k * .25 * cam.z); g.translate(540, 1920); g.scale(1 + (cam.z - 1) * .35, 1 + (cam.z - 1) * .35); g.translate(-540, -1920); l.fn(g); g.restore(); };
      const b = (l.blur === undefined ? 8 : l.blur) * zk; b > .8 ? d25Blurred(c, b, l.res || .5, paint) : paint(c); continue;
    }
    const b = (l.blur === undefined ? Math.abs(l.z - focus) * dof : l.blur) * zk;
    const paint = g => { g.save(); d25Place(g, cam, l.z, l.lock); l.fn(g); g.restore(); };
    b > .8 ? d25Blurred(c, b, l.res || .5, paint) : paint(c);
  }
}
// drifting specks (dust, spray, marine snow) in world space
function d25Specks(c, t, o = {}) {
  const n = o.n || 40, x0 = o.x0 === undefined ? -300 : o.x0, x1 = o.x1 === undefined ? 1400 : o.x1, y0 = o.y0 === undefined ? -200 : o.y0, y1 = o.y1 === undefined ? 2200 : o.y1;
  for (let i = 0; i < n; i++) {
    const sp = (o.vy || -20) * (.5 + hash(i + 5)), x = x0 + ((hash(i + (o.seed || 0)) * (x1 - x0) + (o.vx || 12) * t * (.5 + hash(i + 9)) + Math.sin(t * .6 + i) * 18) % (x1 - x0) + (x1 - x0)) % (x1 - x0);
    const y = y0 + ((hash(i + 3 + (o.seed || 0)) * (y1 - y0) + sp * t) % (y1 - y0) + (y1 - y0)) % (y1 - y0), r = (o.r || 5) * (.4 + hash(i + 2));
    glow(c, x, y, r * 3, o.rgb || '255,230,180', (o.a || .5) * (.4 + .6 * hash(i + 11)) * (.7 + .3 * Math.sin(t * 2 + i)));
  }
}
