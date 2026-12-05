// Front/back-view puppet: the same outfits, slim proportions and palette as the side puppet, but the whole body faces the camera
// (or turns its back). Used for characters walking toward / away from the viewer and for facing-camera talkers.
'use strict';
function fpHead(c, o, e, look, back) {
  const sk = o.skin || PALE, hl = Object.assign({}, look, { rimA: .28, rimW: 3 }), mouth = e.mouth || 0, brow = e.brow || 0, ink = '#2a1a10';
  const face = smooth([[-46, -36], [-30, -66], [0, -76], [30, -66], [46, -36], [48, 0], [41, 40], [22, 68], [0, 77], [-22, 68], [-41, 40], [-48, 0]]);
  cel(c, oval(-49, 6, 10, 17), { base: sk[0], shade: sk[1], ...look, depth: 4, lw: 3 }); cel(c, oval(49, 6, 10, 17), { base: sk[0], shade: sk[1], ...look, depth: 4, lw: 3 });
  if (back) { cel(c, face, { base: o.hair[0], shade: o.hair[1], ...hl, depth: 16 }); line(c, [[-30, 20], [0, 34], [30, 20]], o.hair[1], 4, .6, false); }
  else {
    cel(c, face, { base: sk[0], shade: sk[1], ...look, depth: 16 });
    for (const sd of [-1, 1]) {
      const ex = sd * 19, bl = e.open === undefined ? 0 : clamp(1 - e.open, 0, 1);
      fill(c, oval(ex, -6, 11, 8 * (1 - bl)), '#f4efe6'); if (!bl) { fill(c, circle(ex + (e.lx || 0) * 3, -6 + (e.ly || 0) * 2, 5), ink); fill(c, circle(ex + 1.5 + (e.lx || 0) * 3, -8 + (e.ly || 0) * 2, 1.7), '#ffffff'); }
      line(c, [[ex - 12, -6 - 8 * (1 - bl)], [ex, -6 - 10 * (1 - bl)], [ex + 12, -6 - 7 * (1 - bl)]], ink, 2.6, 1, false);
      line(c, [[ex - 13, -26 - brow * 6 + sd * -1], [ex + 1, -30 - brow * 8], [ex + 13, -26 - brow * 3]].map(q => [q[0], q[1]]), o.hair[1], 5, 1, false);
    }
    line(c, [[0, -2], [-5, 20], [5, 24]], sk[1], 3, .8, false);
    if (o.beard === 'short') { cel(c, smooth([[-46, 8], [-42, 46], [-22, 72], [0, 78], [22, 72], [42, 46], [46, 8], [34, 28], [14, 36], [0, 34], [-14, 36], [-34, 28]]), { base: o.hair[0], shade: o.hair[1], ...hl, depth: 8, lw: 3 }); }
    if (o.beard === 'moustache' || o.beard === 'short') cel(c, smooth([[-22, 30], [0, 25], [22, 30], [16, 38], [0, 34], [-16, 38]]), { base: o.hair[0], shade: o.hair[1], ...hl, depth: 3, lw: 2.5 });
    if (mouth > .15) { fill(c, oval(0, 46, 11, 4 + mouth * 9), '#3a0e0e'); } else line(c, [[-10, 46], [0, 48], [10, 46]], '#6a2c24', 3, 1, false);
  }
  if (!back && !o.cap && !o.bare) { /* hair front */ }
  if (o.cap) {
    const peaked = !!o.peaked, tall = peaked ? 14 : 0;
    cel(c, smooth([[-55, -26], [-50, -62 - tall], [0, -88 - tall], [50, -62 - tall], [55, -26], [30, -36], [0, -38], [-30, -36]]), { base: o.cap[0], shade: o.cap[1], ...hl, depth: 10 });
    cel(c, back ? box(-56, -34, 112, 10, 3) : smooth([[-58, -36], [0, -30], [58, -36], [50, -27], [0, -21], [-50, -27]]), { base: o.cap[1], shade: '#000', ...hl, depth: 5, lw: 3 });
  } else {
    cel(c, smooth([[-53, -10], [-50, -60], [-24, -86], [24, -86], [50, -60], [53, -10], [44, -44], [20, -60], [-20, -60], [-44, -44]]), { base: o.hair[0], shade: o.hair[1], ...hl, depth: 9 });
  }
}
function fpBoot(c, a, o, look) {
  cel(c, smooth([[-27, -32], [27, -32], [31, 0], [34, 16], [24, 31, 1], [-24, 31, 1], [-34, 16], [-31, 0]].map(q => [q[0] + a[0], q[1] + a[1]].concat(q.length > 2 ? [q[2]] : []))), { base: o.boot[0], shade: o.boot[1], ...look, depth: 10 });
  line(c, [[a[0] - 28, a[1] + 26], [a[0] + 28, a[1] + 26]], '#07060a', 6, 1, false);
}
function fpuppet(c, x, y, s, pose, outfit, look = {}, back = false) {
  const o = OUTFITS[outfit], sk = o.skin || PALE;
  const p = Object.assign({ hip: -378, footL: [-30, -36], footR: [30, -36], handL: [-98, -330], handR: [98, -330], head: {}, sway: 0 }, pose);
  const br = Math.sin(FILM_T * 1.9 + x * .013);
  c.save(); c.translate(x, y); c.scale(s, s);
  const hy = p.hip, sw = p.sway;
  const legs = [[-1, p.footL], [1, p.footR]].sort((a, b) => b[1][1] - a[1][1]);   // the lowered foot first, the lifted one on top
  for (const [sd, f] of legs) {
    const hip = [sd * 26, hy], lift = Math.max(0, -36 - f[1]), mid = [(hip[0] + f[0]) / 2 + sd * 6, (hip[1] + f[1]) / 2 - lift * .4];
    fpBoot(c, f, o, look);
    cel(c, limbPath(hip, mid, [f[0], f[1] - 8], 38, 28, 22, 50), { base: o.legs[sd > 0 ? 0 : 1] === undefined ? o.legs[0] : o.legs[0], shade: o.legs[1], ...look, depth: 16 });
  }
  cel(c, smooth([[-58, hy - 34], [58, hy - 34], [62, hy + 4], [40, hy + 22], [0, hy + 18], [-40, hy + 22], [-62, hy + 4]]), { base: o.legs[0], shade: o.legs[1], ...look, depth: 14 });
  cel(c, box(-18, -664, 36, 52, 8), { base: sk[1], shade: sk[1], ...look, lw: 3, depth: 4 });
  const T = (q) => [q[0] + (q[1] > -420 ? sw * (-420 - q[1]) / -170 : 0), q[1]].concat(q.length > 2 ? [q[2]] : []);
  const body = smooth([[-36, -620], [36, -620], [80, -588], [76, -500], [64, -420], [76 + sw, -330], [86 + sw, -262, 1], [0 + sw, -248], [-86 + sw, -262, 1], [-76 + sw, -330], [-64, -420], [-76, -500], [-80, -588]]);
  const arm = (sd, h) => { const sh = [sd * 76, -590 - br * 2], el = [sd * 104 + (h[0] - sd * 98) * .4, (sh[1] + h[1]) / 2 + 6]; cel(c, limbPath(sh, el, h, 27, 23, 19, 46), { base: o.coat[0], shade: o.coat[1], ...look, depth: 10 }); if (!back || true) cel(c, oval(h[0], h[1] + 14, 18, 22), { base: sk[0], shade: sk[1], ...look, depth: 5, lw: 4 }); };
  if (back) { arm(-1, p.handL); arm(1, p.handR); }
  cel(c, body, { base: o.coat[0], shade: o.coat[1], ...look, depth: 30 });
  c.save(); c.clip(body);
  if (!back) {
    if (o.style === 'suit') { cel(c, poly([[-30, -622], [30, -622], [14, -470], [0, -440], [-14, -470]]), { base: o.shirtCol || '#f2ede2', shade: '#b9b2a4', ...look, depth: 6, lw: 3 }); if (o.tie) cel(c, poly([[-7, -606], [7, -606], [10, -490], [0, -464], [-10, -490]]), { base: o.tie, shade: '#1c0a0c', ...look, depth: 4, lw: 2 }); }
    else line(c, [[0, -620], [0, -250]], o.coat[1], 5, .9, false);
    for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) if (o.style !== 'shirt') fill(c, circle(sd * 18, -520 + i * 70, 7), '#0c0e14');
    line(c, [[-60, -430], [60, -430]], o.coat[1], 3, .35, false); line(c, [[-70, -330], [70, -330]], o.coat[1], 3, .3, false);
  } else line(c, [[0, -610], [0, -250]], o.coat[1], 4, .5, false);
  c.restore();
  if (o.scarf) { cel(c, smooth([[-44, -624], [44, -624], [50, -600], [0, -576], [-50, -600]]), { base: o.scarf[0], shade: o.scarf[1], ...look, depth: 8, lw: 4 }); if (!back) cel(c, poly([[10, -590], [40, -590], [46, -470], [20, -470]]), { base: o.scarf[0], shade: o.scarf[1], ...look, depth: 5, lw: 3 }); }
  else cel(c, smooth([[-38, -626], [38, -626], [46, -604], [0, -590], [-46, -604]]), { base: o.coat[0], shade: o.coat[1], ...look, depth: 6, lw: 3 });
  if (!back) { arm(-1, p.handL); arm(1, p.handR); }
  c.save(); c.translate(0, -738 + (p.head.bob || 0) + br * 1.4); c.rotate(p.head.rot || 0); c.scale(1.15, 1.15); fpHead(c, o, p.head, look, back); c.restore();
  c.restore();
}
// walk toward / away from the camera: feet lift alternately, arms swing, body bobs and sways
function fpWalkPose(t, o) {
  const ph = (o.wph == null ? t : o.wph) * TAU * .9, sn = Math.sin(ph), cs = Math.cos(ph), L = Math.max(0, sn), R = Math.max(0, -sn), e = idle(t, (o.ph || 0) * 7);
  return { hip: -378 + Math.abs(cs) * 9, sway: sn * 4, footL: [-30, -36 - L * 50], footR: [30, -36 - R * 50], handL: [-100 + sn * 4, -330 + R * 26 - L * 6], handR: [100 + sn * 4, -330 + L * 26 - R * 6], head: Object.assign({}, e, { bob: Math.abs(cs) * -4, mouth: 0 }) };
}
function fpStandPose(t, o) { const e = idle(t, (o.ph || 0) * 7); return { head: Object.assign({}, e, { mouth: o.talk ? .4 + .4 * Math.max(0, Math.sin(t * 9)) : 0 }), handL: [-98, -330], handR: [98, -330 - (o.wave ? 160 + Math.sin(t * 8) * 30 : 0)] }; }
