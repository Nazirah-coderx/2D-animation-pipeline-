// Roads and cars: the highway world (mountains, hills, fields, trees, poles, guardrail, traffic) and the
// inside of a car seen as a side cutaway with the scenery rushing past the windows.
'use strict';
const RDV = 900;                                   // scenery speed seen from inside the car, px/s at depth 1
// repeat a painted plate across the view; draw(g, k) paints one period [0, P]
function rdTile(c, cam, depth, P, key, y0, y1, res, draw, over = []) {
  layer(c, cam, depth, () => {
    const z = 1 + (cam.z - 1) * Math.min(depth, 1.4), lx = CX + (cam.x - CX) * depth, half = W / 2 / z + 80;
    const blit = wplate(key, [0, y0, P, y1], res, g => draw(g), over);
    for (let k = Math.floor((lx - half) / P); k <= Math.ceil((lx + half) / P); k++) { c.save(); c.translate(k * P, 0); blit(c); c.restore(); }
  });
}
// periodic ridge height 0..1 (wraps at P)
const rdRidge = (x, P, seed, n = 4) => { let v = 0, a = 1, s = 0; for (let i = 1; i <= n; i++) { v += a * Math.sin(TAU * (i * 2 - (i % 2)) * x / P + hash(seed + i) * 9); s += a; a *= .55; } return .5 + .5 * v / s; };
function rdRidgePoly(g, P, seed, base, amp, bottom) { const pts = [[-10, bottom]]; for (let x = -10; x <= P + 10; x += 16) pts.push([x, base - rdRidge(x, P, seed) * amp]); pts.push([P + 10, bottom]); return pts; }
function rdTrees(g, P, seed, base, n, s0, s1, cols) { for (let i = 0; i < n; i++) { const x = hash(seed + i * 1.7) * P, s = s0 + hash(seed + i * 3.3) * (s1 - s0), col = pick(cols, seed + i); for (const dx of [0, -P, P]) { if (x + dx < -200 || x + dx > P + 200) continue; const h = 150 * s, w = 52 * s; ddShape(g, [[x + dx, base - h], [x + dx + w, base - h * .25, 1], [x + dx + w * .55, base - h * .25], [x + dx + w * 1.2, base], [x + dx - w * 1.2, base], [x + dx - w * .55, base - h * .25], [x + dx - w, base - h * .25, 1]], { base: col, shade: wdark(col, .4), rim: wlight(col, .3), lw: 2, depth: 5, amp: .4 }); } } }
function roadScene(tod) {
  const P = TOD[tod], k = 'rd-' + tod, tintO = [[P.tint, P.tintA]], hz = a => [[P.haze, a], ...tintO], night = tod === 'night';
  const gnd = FLR - 30;
  const back = (c, cam, t) => {
    layer(c, cam, .03, () => { skyFill(c, cam, tod); cloudsAt(c, t, tod, FLR - 2000, 900, 14, night ? .5 : .9); });
    rdTile(c, cam, .06, 2400, k + 'm', ly(.06, FLR - 1100), ly(.06, FLR - 300), .3, g => { g.fillStyle = vgrad(g, ly(.06, FLR - 1100), ly(.06, FLR - 300), [[0, '#8a9cc0'], [1, '#6a7ca4']]); wpoly(g, rdRidgePoly(g, 2400, 3, ly(.06, FLR - 300), 640, ly(.06, FLR - 280)).map(p => [p[0], p[1], 1]), { ...MAT('#7a8cb4', { depth: 0 }), lw: 0, amp: 0 }); }, hz(.55));
    rdTile(c, cam, .16, 2600, k + 'h', ly(.16, FLR - 900), ly(.16, FLR - 150), .35, g => { wpoly(g, rdRidgePoly(g, 2600, 8, ly(.16, FLR - 170), 420, ly(.16, FLR - 120)).map(p => [p[0], p[1], 1]), { ...MAT('#5c8a78', { depth: 8 }), lw: 2, amp: .3 }); rdTrees(g, 2600, 4, ly(.16, FLR - 190), 26, .5, .8, ['#3f7a5a', '#4a8a62']); }, hz(.4));
    rdTile(c, cam, .34, 3000, k + 'f', ly(.34, FLR - 640), ly(.34, FLR - 80), .5, g => {
      g.fillStyle = vgrad(g, ly(.34, FLR - 230), ly(.34, FLR - 90), [[0, '#8ab26a'], [1, '#6a9a56']]); g.fillRect(0, ly(.34, FLR - 230), 3000, 150);
      for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? 'rgba(220,200,90,.35)' : 'rgba(60,110,50,.3)'; g.beginPath(); g.moveTo(i * 125, ly(.34, FLR - 230)); g.lineTo(i * 125 + 70, ly(.34, FLR - 230)); g.lineTo(i * 125 + 20, ly(.34, FLR - 90)); g.lineTo(i * 125 - 150, ly(.34, FLR - 90)); g.fill(); }
      for (const [x, w, c2] of [[420, 130, '#c9503f'], [1500, 110, '#d8c3a0'], [2400, 140, '#b4543f']]) { wrect(g, x, ly(.34, FLR - 230) - 90, w, 90, { ...MAT(c2), lw: 2.4 }); wpoly(g, [[x - 10, ly(.34, FLR - 230) - 90], [x + w / 2, ly(.34, FLR - 230) - 150], [x + w + 10, ly(.34, FLR - 230) - 90]], { ...MAT(wdark(c2, .35)), lw: 2.4 }); }
      wrect(g, 900, ly(.34, FLR - 230) - 210, 46, 210, { ...MAT('#e8e2d4'), lw: 2.4 }); wcirc(g, 923, ly(.34, FLR - 230) - 216, 24, { ...MAT('#c9503f'), lw: 2.4 });
      for (const x of [1900, 2150]) wrect(g, x - 6, ly(.34, FLR - 230) - 380, 12, 380, { ...MAT('#f2f2f2'), lw: 2 });
      rdTrees(g, 3000, 21, ly(.34, FLR - 232), 30, .9, 1.4, ['#2f6a44', '#3a7a4c']);
    }, hz(.26));
    for (const x of [1900, 2150]) layer(c, cam, .34, () => { const z = 1 + (cam.z - 1) * .34, lx = CX + (cam.x - CX) * .34, half = W / 2 / z + 300; for (let kk = Math.floor((lx - half) / 3000); kk <= Math.ceil((lx + half) / 3000); kk++) { const bx = kk * 3000 + x, by = ly(.34, FLR - 230) - 380; c.save(); c.translate(bx, by); c.rotate(t * 1.6 + x); for (let b = 0; b < 3; b++) { c.rotate(TAU / 3); ddInk(c, [[0, 0], [0, -130]], 5, '#f2f2f2', .95, b + x); ddInk(c, [[0, 0], [0, -130]], 1.6, DD.ink, .8, b + x); } c.restore(); } });
    rdTile(c, cam, .6, 2600, k + 't', ly(.6, FLR - 700), ly(.6, FLR + 40), .6, g => { for (let i = 0; i < 9; i++) { const x = 120 + i * 290 + hash(i) * 80; treeP(g, x, ly(.6, FLR - 10), .85 + hash(i + 3) * .3, { seed: i }); if (i % 3 === 1) bushP(g, x + 130, ly(.6, FLR - 10), 1.1, '#3a7a4c'); } }, tintO);
    // power poles with sagging wires
    rdTile(c, cam, .86, 1800, k + 'p', FLR - 900, FLR + 40, .8, g => { for (const x of [200, 2000]) { } const xs = [150, 1050, 1950]; xs.forEach(x => { wrect(g, x - 9, ly(.86, FLR - 760), 18, 760, { ...MAT('#6b5a48'), lw: 2.4, r: 3 }); wrect(g, x - 80, ly(.86, FLR - 740), 160, 12, { ...MAT('#6b5a48'), lw: 2.4, r: 3 }); });
      [-60, 0, 60].forEach(o => { for (let i = 0; i < 2; i++) { const a = xs[i] + o * 1.2 + 0, b = xs[i + 1] + o * 1.2, pts = []; for (let j = 0; j <= 18; j++) pts.push([a + (b - a) * j / 18, ly(.86, FLR - 730) + Math.sin(j / 18 * Math.PI) * 52]); wline(g, pts, 1.8, '#2b2438', .8); } }); }, tintO);
    // road shoulder + guardrail
    rdTile(c, cam, .98, 640, k + 'g', FLR - 330, FLR + 20, .9, g => { for (let i = 0; i < 2; i++) wrect(g, 40 + i * 320, FLR - 150, 12, 130, { ...MAT('#a8aeb8'), lw: 2, r: 3 }); for (const y of [FLR - 150, FLR - 100]) wrect(g, -6, y, 652, 24, { ...MAT('#c8ced8', { depth: 4 }), lw: 2.4, r: 8 }); }, tintO);
    layer(c, cam, 1, () => wplate(k + 'r', [-60000, FLR - 40, 60000, FLR + 1100], .12, g => {
      g.fillStyle = vgrad(g, FLR - 40, FLR + 1100, [[0, '#6a8a56'], [.05, '#5a7a4a'], [.12, '#6b6a74'], [1, '#4a4a58']]); g.fillRect(-60000, FLR - 40, 120000, 1140);
      g.fillStyle = '#7a7a86'; g.fillRect(-60000, FLR + 18, 120000, 36); g.fillStyle = '#f2f2f2'; g.fillRect(-60000, FLR + 60, 120000, 8);
    }, tintO)(c));
    rdTile(c, cam, 1, 400, k + 'd', FLR + 330, FLR + 420, 1, g => { g.fillStyle = '#f2d86a'; for (let x = 20; x < 400; x += 400) g.fillRect(x, FLR + 372, 210, 12); }, tintO);
    rdTile(c, cam, 1, 600, k + 'e', FLR + 36, FLR + 70, 1, g => { g.fillStyle = '#f2f2f2'; g.fillRect(0, FLR + 38, 600, 8); for (let x = 60; x < 600; x += 600) { g.fillStyle = '#f2f2f2'; g.fillRect(x, FLR + 700, 0, 0); } }, tintO);
  };
  const front = (c, cam, t) => {
    // traffic coming the other way, live
    layer(c, cam, 1.12, () => { const lane = ly(1.12, FLR + 300); for (let i = 0; i < 3; i++) { const sp = 900 + i * 260, per = 9000, x = cam.x * 1.12 + ((per - ((t * sp + i * 3300) % per)) - per / 2) * 1; c.save(); carSide(c, x, lane + i * 8, 1.7, pick(['#c9503f', '#e8c04a', '#3f7ac9', '#d8d2c2'], i + 2), -1, { lights: night, spin: t * 28 }); c.restore(); } });
    rdTile(c, cam, 1.32, 900, k + 'q', ly(1.32, FLR + 500), ly(1.32, FLR + 1500), .5, g => { for (let i = 0; i < 6; i++) { const x = hash(i * 3) * 900; bushP(g, x, ly(1.32, FLR + 1000), 2.2, '#2f6a44'); } }, [['#10081c', .25], ...tintO]);
    layer(c, cam, 1.5, () => { const z = 1 + (cam.z - 1) * 1.4, lx = CX + (cam.x - CX) * 1.5, half = W / 2 / z + 200; for (let kk = Math.floor((lx - half) / 2400); kk <= Math.ceil((lx + half) / 2400); kk++) { const x = kk * 2400 + 600; wrect(c, x - 14, ly(1.5, FLR - 300), 28, 1900, { ...MAT('#2b2438'), lw: 3, r: 4 }); } });
    layer(c, cam, 1, () => wmotes(c, t, 20, cam.x - W, cam.y - H * .6, cam.x + W, cam.y + H * .4, night ? .3 : .25, night ? '255,255,255' : '255,246,210'));
  };
  return { back, front, at: {} };
}
// ---- car interior (cutaway) --------------------------------------------------------------------------------------
// Everything is drawn at car scale CS (cast should use k = CS / CK so people match the seats).
function carScene(tod) {
  const road = roadScene(tod), night = tod === 'night', key = 'car-' + tod, CS = CK * 1.55, XC = 1400;
  const U = (g, fn) => { g.save(); g.translate(XC, FLR); g.scale(CS, CS); const k = DD.k; DD.k = k / CS; fn(); DD.k = k; g.restore(); };
  const day = tod === 'day' || tod === 'golden', trim = night ? '#2a2c3c' : '#5a5668', seat = '#3a3f58', seatHi = '#5a6088';
  const cabinBack = g => U(g, () => {
    // far door panel + beltline, rear window frame, pillars, roof liner
    for (const wx of [-250, 250]) { wcirc(g, wx, 18, 96, { ...MAT('#1d1a26', { depth: 6 }), lw: 3.4 }); wcirc(g, wx, 18, 52, { ...MAT('#c9c6d2', { depth: 4 }), lw: 2.6 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; wline(g, [[wx, 18], [wx + Math.cos(a) * 46, 18 + Math.sin(a) * 46]], 2.4); } }
    wrect(g, -420, -190, 840, 190, { ...MAT(trim), r: 0, lw: 3 });
    wrect(g, -420, -216, 840, 30, { ...MAT(wlight(trim, .15)), r: 0, lw: 2.6 });
    wrect(g, -380, -150, 280, 12, { ...MAT('#8a90a8'), r: 5, lw: 2 });           // door handle strip
    wrect(g, -440, -440, 880, 70, { ...MAT(wlight(trim, .1)), r: 0, lw: 3 });       // roof liner
    wpoly(g, [[-440, -376], [-340, -376], [-380, -210], [-440, -210]], { ...MAT(trim), lw: 3 });  // C pillar
    wrect(g, -50, -380, 54, 170, { ...MAT(trim), r: 0, lw: 3 });                    // B pillar
    wpoly(g, [[330, -380], [440, -380], [440, -210], [372, -210]], { ...MAT(trim), lw: 3 });       // A pillar
    wcirc(g, -140, -388, 20, { ...MAT('#f2e8c8', { depth: 3 }), lw: 2 });          // dome light
    // seats: rear bench and front seat, profile
    for (const [x, hr] of [[-170, 1], [100, 1]]) {
      wpoly(g, [[x - 110, -108], [x + 70, -108], [x + 78, -76], [x + 50, -40], [x - 110, -40]], { ...MAT(seat, { depth: 9 }), lw: 3 });
      wpoly(g, [[x - 124, -108], [x - 92, -108], [x - 72, -330], [x - 118, -336], [x - 136, -150]], { ...MAT(seat, { depth: 9 }), lw: 3 });
      wrect(g, x - 128, -388, 56, 66, { ...MAT(seatHi), r: 16, lw: 3 });
      wline(g, [[x - 100, -300], [x - 108, -160]], 2, wdark(seat, .5), .6);
    }
  });
  const cabinFront = g => U(g, () => {
    // dashboard, windscreen base, steering wheel, door's near-edge shading
    wpoly(g, [[250, -216], [440, -216], [440, -150], [330, -120], [250, -140]], { ...MAT('#2a2c3c', { depth: 8 }), lw: 3 });
    wrect(g, 300, -250, 80, 34, { ...MAT('#1a1c28'), r: 8, lw: 2.4 }); fill(g, circle(318, -232, 8), '#6adaf0', .8); fill(g, circle(346, -232, 8), '#f0a84a', .8);
    wline(g, [[205, -300], [256, -218]], 7, '#2a2c3c'); wline(g, [[205, -300], [256, -218]], 2.4, '#4a4e64');
    c0(g);
  });
  const c0 = g => { };
  const wheel = c => { c.save(); c.translate(XC + 205 * CS, FLR - 300 * CS); c.rotate(-.5); const p = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; p.push([Math.cos(a) * 20 * CS * .46, Math.sin(a) * 74 * CS]); } wpoly(c, p, { ...MAT('#2a2c3c', { depth: 3 }), lw: 3 }); c.restore(); };
  const at = { driver: XC + 100 * CS, rear: XC - 300 * CS, rear2: XC - 150 * CS, front: XC + 100 * CS, wheel: XC + 205 * CS, all: XC };
  const camFx = (cam, t) => ({ ...cam, y: cam.y + Math.sin(t * 21) * 1.1 + Math.sin(t * 7.3) * 1.4, x: cam.x + Math.sin(t * 13) * .5 });
  const back = (c, cam, t) => {
    const rc = { ...cam, x: cam.x + RDV * t, y: cam.y + 40 }; road.back(c, rc, t);
    layer(c, cam, 1, () => wplate(key + 'b', [XC - 520 * CS, FLR - 560 * CS, XC + 520 * CS, FLR + 20], .8, cabinBack, [[night ? '#14183a' : '#fff0d0', night ? .22 : .04]])(c));
  };
  const mid = (c, cam, t) => {
    layer(c, cam, 1, () => { wplate(key + 'f', [XC - 520 * CS, FLR - 560 * CS, XC + 520 * CS, FLR + 20], .8, cabinFront, [[night ? '#14183a' : '#fff0d0', night ? .22 : .04]])(c); wheel(c); });
  };
  const front = (c, cam, t) => {
    // light passing over the cabin: sun flicker by day, headlights sweeping by night
    layer(c, cam, 1, () => { c.save(); c.globalCompositeOperation = 'lighter';
      if (night) { const ph = (t * .45) % 1; const x = XC - 700 + ph * 1800; const g2 = c.createLinearGradient(x - 200, 0, x + 200, 0); g2.addColorStop(0, 'rgba(255,240,200,0)'); g2.addColorStop(.5, 'rgba(255,240,200,.22)'); g2.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g2; c.fillRect(x - 200, FLR - 560 * CS, 400, 560 * CS); }
      else { for (let i = 0; i < 4; i++) { const x = XC - 500 + ((t * 260 + i * 330) % 1400); c.fillStyle = 'rgba(255,244,210,.03)'; c.fillRect(x, FLR - 520 * CS, 70, 520 * CS); } }
      c.restore(); });
    if (night) layer(c, cam, 1, () => { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#6a78b4'; c.fillRect(cam.x - W * 2, cam.y - H * 2, W * 4, H * 4); c.restore(); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, XC + 330 * CS, FLR - 232 * CS, 260, '110,220,255', .35); c.restore(); });
  };
  return { back, mid, front, at, camFx, cs: CS };
}
