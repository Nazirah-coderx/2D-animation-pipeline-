// Shot library, ship set (first used by the Mary Celeste story): a brigantine at
// sea, her deck, cabin and hold, a chart, and the people aboard as period cameos.
'use strict';
const DAY = { light: [-.7, -.7], rim: '#ffe6bd', rimW: 5, drop: 8 };
const OVERCAST = {
  sky: { top: '#22384c', mid: '#6f8a97', low: '#d3c3a6', horizon: 1140 },
  clouds: { y: 90, h: 640, n: 13, color: '72,86,100', key: 'o', speed: 10 },
  sea: ['#58747a', '#1e3947'], island: false
};
const sway = (t, k = 1, ph = 0) => Math.sin(t * k + ph);

function theoryTag(c, a) {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.textAlign = 'left'; c.fillStyle = 'rgba(6,11,19,.9)'; c.fillRect(60, 190, 560, 76);
  c.fillStyle = '#ffc04d'; c.font = '46px Anton'; c.fillText('RECONSTRUCTION · THEORY', 88, 244); c.restore();
}
function caption2(c, a, big, small, y = 320, bigSize = 150) {
  if (a <= 0) return;
  c.save(); c.textAlign = 'center'; c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 26 * SCALE;
  c.font = `${bigSize}px Anton`; const fit = Math.min(1, 960 / c.measureText(big).width);
  c.translate(540, y); c.scale(lerp(1.2, 1, a) * fit, lerp(1.2, 1, a) * fit);
  c.fillStyle = '#ffc04d'; c.fillText(big, 0, 0);
  if (small) { c.fillStyle = '#f3ede0'; c.font = '700 54px Crimson'; c.fillText(small, 0, 82); }
  c.restore();
}

// ---- the brigantine -------------------------------------------------------
// Origin at the waterline amidships, bow to the right.
function squareSail(c, x, y, wTop, wBot, h, t, ph, torn) {
  const b = sway(t, 1.7, ph) * 7, f = torn ? sway(t, 7.5, ph) * 22 : 0;
  const pts = [[x - wTop / 2, y, 1], [x, y + 5], [x + wTop / 2, y, 1], [x + wTop / 2 + 20 + b, y + h * .5], [x + wBot / 2 + 6 + f, y + h + f * .4, 1]];
  if (torn) pts.push([x + wBot * .2, y + h * .72 - f], [x + wBot * .06, y + h * 1.06 + f, 1], [x - wBot * .12, y + h * .7, 1]);
  else pts.push([x + 10 + b, y + h - 24]);
  pts.push([x - wBot / 2 + 6, y + h, 1], [x - wBot / 2 + 18 + b, y + h * .5]);
  const p = smooth(pts);
  cel(c, p, { base: '#e4d7bb', shade: '#a4977c', rim: '#fff3d8', light: [-.8, -.5], depth: 28, lw: 4 });
  c.save(); c.clip(p);
  for (const k of [-.26, 0, .26]) line(c, [[x + k * wTop, y], [x + k * wBot + 20 + b, y + h * .55], [x + k * wBot, y + h + 20]], '#8d806a', 3, .55);
  c.restore();
}
const spar = (c, pts, w) => { line(c, pts, '#120c0a', w + 7, 1, false); line(c, pts, '#6b4c34', w, 1, false); };
function furled(c, x, y, w) {
  const pts = []; for (let i = 0; i <= 8; i++) pts.push([x - w / 2 + i * w / 8, y + 12 + (i % 2) * 9]);
  line(c, pts, '#120c0a', 30); line(c, pts, '#cdbf9f', 21);
  for (let i = 1; i < 8; i += 2) line(c, [[x - w / 2 + i * w / 8, y], [x - w / 2 + i * w / 8 + 4, y + 32]], '#4a3a28', 4, 1, false);
}
function ship(c, x, y, s, rot, t) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const rope = (a, b, w = 2.5) => line(c, [a, b], '#14100e', w, .85, false);
  rope([-150, -690], [-390, -90]); rope([-150, -690], [160, -90]); rope([170, -650], [548, -190]); rope([170, -520], [500, -168]); rope([170, -650], [-60, -70]);
  // main mast with a slack fore-and-aft sail
  const g = sway(t, 1.3) * 10;
  const main = smooth([[-150, -480, 1], [-262, -520], [-352, -548 + g, 1], [-372 + g, -330], [-384 + g * 2, -150, 1], [-270, -168 + g], [-150, -150, 1]]);
  cel(c, main, { base: '#d9ccb0', shade: '#978a70', rim: '#fff3d8', light: [-.8, -.5], depth: 34, lw: 4 });
  c.save(); c.clip(main); for (let i = 0; i < 4; i++) line(c, [[-150, -420 + i * 75], [-260, -400 + i * 75 + g], [-390, -420 + i * 82]], '#85785f', 3, .6); c.restore();
  spar(c, [[-150, -150], [-396 + g * 2, -142]], 11); spar(c, [[-150, -478], [-362, -552 + g]], 9);
  spar(c, [[-150, -50], [-150, -700]], 17);
  // jibs: one drawing, one shaking loose
  const flap = sway(t, 8.2) * 16, jib = smooth([[196, -566, 1], [330, -380], [468, -186, 1], [330, -214], [226, -190, 1], [246, -380]]);
  cel(c, jib, { base: '#e0d3b6', shade: '#a09379', rim: '#fff3d8', light: [-.8, -.5], depth: 20, lw: 4 });
  cel(c, smooth([[300, -300, 1], [540, -176, 1], [470 + flap, -112], [430 - flap * .4, -150 + flap, 1], [372 + flap * .6, -96, 1], [336, -170]]), { base: '#cfc2a6', shade: '#8e8169', light: [-.8, -.5], depth: 14, lw: 4 });
  spar(c, [[170, -50], [170, -660]], 18);
  furled(c, 170, -612, 150);
  squareSail(c, 170, -516, 190, 232, 112, t, .6);
  squareSail(c, 170, -374, 252, 296, 150, t, 2.1, true);
  furled(c, 170, -196, 280);
  for (const [yy, w] of [[-616, 190], [-520, 226], [-378, 292], [-200, 316]]) spar(c, [[170 - w / 2, yy], [170 + w / 2, yy]], 9);
  for (const [mx, my] of [[170, -640], [-150, -690]]) for (const dx of [-74, 60]) rope([mx, my + 120], [mx + dx, -60], 2);
  // pennant
  line(c, [[-150, -700], [-190 + flap * .3, -696 + flap * .5], [-232, -702 - flap * .4]], '#8a3b30', 9);
  spar(c, [[330, -88], [556, -190]], 12);
  // deckhouse and rail
  cel(c, box(-292, -118, 150, 62, 6), { base: '#cfc4ac', shade: '#8a806b', ...DAY, depth: 14 });
  for (let i = 0; i < 3; i++) fill(c, box(-274 + i * 44, -104, 22, 26, 4), '#2b3b45');
  for (let i = -330; i <= 320; i += 38) line(c, [[i, -62], [i, -92]], '#16100d', 5, 1, false);
  line(c, [[-340, -92], [-100, -90], [200, -90], [330, -100]], '#2a1c14', 8);
  const hull = smooth([[-378, -86, 1], [-250, -62], [120, -58], [290, -80], [404, -122, 1], [356, -30], [292, 44], [60, 66], [-250, 52], [-346, 4]]);
  cel(c, hull, { base: '#33241d', shade: '#140d0b', rim: '#ffdca8', rimW: 5, light: [-.7, -.7], depth: 34, drop: 10 });
  c.save(); c.clip(hull);
  fill(c, box(-400, 20, 840, 80), '#5d2b24');
  line(c, [[-380, -42], [0, -20], [420, -78]], '#d8cdb4', 11, .85);
  for (let i = 0; i < 5; i++) line(c, [[-380, -14 + i * 17], [0, 4 + i * 17], [420, -50 + i * 17]], '#0d0806', 2.5, .55);
  c.restore();
  c.fillStyle = '#e8d9b0'; c.font = '700 22px Crimson'; c.textAlign = 'center'; c.fillText('MARY CELESTE', -262, -26);
  c.restore();
}
function mist(c, t, y, a) { for (let i = 0; i < 7; i++) glow(c, ((hash(i) * 1900 + t * 26 * (1 + hash(i + 2))) % 1900) - 400, y + hash(i + 5) * 130 - 60, 330, '214,222,218', a, 'source-over'); }

function openSea(c, cam, t, o = {}, subject) { seascape(c, cam, t, { ...OVERCAST, ...o, subject }); }
function drifting(c, t, x, y, s) { ship(c, x, y + sway(t, 1.25) * 13, s, sway(t, 1.05, .8) * .035, t); }

function shotAdrift(c, t, d, T) {
  const cam = camKeys(t, [[0, 560, 1010, 1.0], [d, 520, 1030, 1.2]]);
  openSea(c, cam, t, { moon: [880, 520, 34], rough: .85 }, () => drifting(c, t, lerp(430, 540, t / d), 1325, .86));
  layer(c, cam, .7, () => mist(c, t, 1190, .2));
  titleCard(c, t, T.p.title, T.p.subtitle);
}
function shotAdriftClose(c, t, d) {
  const cam = camKeys(t, [[0, 700, 1050, 1.5], [d, 400, 870, 1.72]]);
  openSea(c, cam, t + 5.4, { rough: .95 }, () => drifting(c, t + 5.4, 540, 1325, .92));
  layer(c, cam, .8, () => mist(c, t, 1250, .13));
}
function shotApproach(c, t, d) {
  const cam = camKeys(t, [[0, 400, 1130, 1.28], [d, 620, 1040, 1.06]]);
  openSea(c, cam, t + 9, {}, () => drifting(c, t + 9, 700, 1262, .72));
  layer(c, cam, 1.1, () => {
    const x = lerp(170, 400, ease(t / d));
    rowboat(c, x, 1450 + sway(t, 2.2) * 15, sway(t, 2.2, .8) * .06, t, 'sailor');
    waveBand(c, t, { y: 1535, amp: 28, len: 420, speed: 1.8, color: '#244454', deep: '#0a1a26', foam: .6, seed: 31 });
  });
  layer(c, cam, .8, () => mist(c, t, 1220, .1));
}

// ---- on deck --------------------------------------------------------------
function deckSet(c, cam, t, mast = true) {
  layer(c, cam, .06, () => sky(c, t, OVERCAST.sky));
  layer(c, cam, .15, () => clouds(c, t, OVERCAST.clouds));
  layer(c, cam, .4, () => waveBand(c, t, { y: 1020, amp: 20, len: 300, speed: 1.3, color: '#58747a', deep: '#27424f', foam: .4, seed: 7 }));
  layer(c, cam, .85, () => {
    c.save(); c.translate(540, 1000); c.rotate(sway(t, 1.05) * .012); c.translate(-540, -1000);
    if (mast) {
      squareSail(c, 760, -120, 520, 640, 520, t, 1.2, true); spar(c, [[430, -124], [1090, -124]], 22);
      for (const [a, b] of [[-90, 1240], [150, 1260], [1180, 1230]]) line(c, [[760, -200], [a, b]], '#14100e', 6, .9, false);
      for (const y of [520, 640, 760, 880, 1000]) line(c, [[760 - (y + 200) * .59, y], [760 - (y + 200) * .43, y + 8]], '#14100e', 4, .8, false);
      cel(c, box(722, -300, 78, 1750, 20), { base: '#7a5638', shade: '#38251a', ...DAY, depth: 28 });
      for (const y of [640, 1010]) cel(c, box(712, y, 98, 34, 8), { base: '#33261d', shade: '#15100c', ...DAY, depth: 8, lw: 3 });
    }
    c.restore();
  });
  layer(c, cam, 1, () => {
    // bulwark
    for (let x = -420; x < 1500; x += 190) cel(c, box(x, 1130, 46, 330, 8), { base: '#7c5a3c', shade: '#3a2819', ...DAY, depth: 12 });
    plank(c, -500, 1225, 2100, 215, '#5a3e2a', '#2b1c12', 23, false, 54);
    cel(c, box(-500, 1096, 2100, 48, 12), { base: '#9a7049', shade: '#46301e', ...DAY, depth: 16 });
    plank(c, -500, 1440, 2100, 1100, '#8a6a49', '#4b3724', 31, false, 74);
    fill(c, box(-500, 1436, 2100, 26), '#1d130c', .75);
    for (let i = 0; i < 26; i++) line(c, [[-400 + hash(i) * 1900, 1470 + i * 38], [-396 + hash(i) * 1900, 1506 + i * 38]], '#2a1c10', 4, .8, false);
    c.fillStyle = vgrad(c, 1440, 1900, [[0, 'rgba(10,16,22,.05)'], [1, 'rgba(10,16,22,.55)']]); c.fillRect(-500, 1440, 2100, 1100);
  });
}
function coil(c, x, y, s) {
  for (let i = 0; i < 5; i++) { const p = oval(x, y - i * 13 * s, (92 - i * 9) * s, (30 - i * 3) * s); c.save(); c.strokeStyle = '#1a120b'; c.lineWidth = 19 * s; c.stroke(p); c.strokeStyle = '#b59a6c'; c.lineWidth = 11 * s; c.stroke(p); c.restore(); }
}
function barrel(c, x, y, s, look = DAY) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const p = smooth([[-82, -230, 1], [0, -240], [82, -230, 1], [108, -160], [114, -112], [106, -56], [82, 0, 1], [0, 10], [-82, 0, 1], [-106, -56], [-114, -112], [-108, -160]]);
  cel(c, p, { base: '#8a5c37', shade: '#3b2415', ...look, depth: 40 });
  c.save(); c.clip(p);
  for (const k of [-.62, -.22, .22, .62]) line(c, [[k * 82, -245], [k * 122, -115], [k * 82, 15]], '#2a180d', 4, .75);
  for (const yy of [-198, -158, -66, -28]) line(c, [[-130, yy], [0, yy + 14], [130, yy]], '#241a14', 17, 1);
  c.restore();
  cel(c, oval(0, -232, 82, 17), { base: '#6d4628', shade: '#321f11', ...look, depth: 8, lw: 4 });
  c.restore();
}
function shotDeckBoard(c, t, d) {
  const cam = camKeys(t, [[0, 440, 1150, 1.2], [d, 580, 1110, 1.34]]);
  deckSet(c, cam, t + 11);
  layer(c, cam, 1, () => {
    barrel(c, 960, 1500, .9); coil(c, 130, 1560, 1);
    // he steps aboard, stops, and searches both ways
    const walk = seg(t, 0, 1.05), x = lerp(150, 470, easeOut(walk)), stop = ease(seg(t, .8, 1.1));
    const w = walkPose(x / (walkSpeed * .92) + .1), still = { hip: [0, -384], footF: [52, -36, 0], footB: [-58, -36, 0], handF: [60, -318], handB: [-70, -320], lean: .05 };
    const mix = (a, b) => a.map((v, i) => lerp(v, b[i], stop));
    const turn = Math.sin(seg(t, 1.0, d) * Math.PI * 2);
    puppet(c, x, 1600, .92, {
      hip: mix(w.hip, still.hip), footF: mix(w.footF, still.footF), footB: mix(w.footB, still.footB), handF: mix(w.handF, still.handF), handB: mix(w.handB, still.handB),
      lean: lerp(w.lean, still.lean, stop), calm: true,
      head: { worry: .5, lx: turn, open: blink(t), rot: turn * .07, mouth: seg(t, 1.2, 1.5) * .2 }
    }, 'sailor', DAY);
  });
  layer(c, cam, 1.3, () => { line(c, [[-60, 200], [90, 1100], [40, 2100]], '#0d0a08', 22); line(c, [[-52, 200], [98, 1100], [48, 2100]], '#8f774f', 6, .8); });
  dim(c, 540, 1150, 560, 1400, .55);
}
function wheel(c, x, y, r, a) {
  cel(c, poly([[x - 70, y + r + 250], [x - 42, y], [x + 42, y], [x + 70, y + r + 250]]), { base: '#6d4a30', shade: '#2f1e12', ...DAY, depth: 22 });
  c.save(); c.translate(x, y); c.rotate(a);
  for (let i = 0; i < 8; i++) {
    c.save(); c.rotate(i / 8 * TAU);
    cel(c, box(-14, -r - 8, 28, r, 8), { base: '#8a5e39', shade: '#3f2817', rim: '#ffe0b0', light: [-.7, -.7], depth: 9, lw: 4, ink: '#140d08' });
    cel(c, smooth([[-14, -r - 36], [-22, -r - 74], [-12, -r - 108], [12, -r - 108], [22, -r - 74], [14, -r - 36]]), { base: '#96673f', shade: '#43291a', depth: 9, lw: 4 });
    c.restore();
  }
  for (const [rr, w, col] of [[r, 46, '#7c5333'], [r * .56, 22, '#8a5e39']]) {
    const ring = circle(0, 0, rr); c.strokeStyle = '#140d08'; c.lineWidth = w + 12; c.stroke(ring); c.strokeStyle = col; c.lineWidth = w; c.stroke(ring);
    c.strokeStyle = 'rgba(255,224,176,.5)'; c.lineWidth = 4; c.stroke(circle(-3, -4, rr + w * .28));
  }
  cel(c, circle(0, 0, 62), { base: '#b5924f', shade: '#5e4620', rim: '#fff0c0', depth: 18 });
  fill(c, circle(0, 0, 18), '#3a2a14');
  c.restore();
}
function shotEmptyWheel(c, t, d) {
  const cam = camKeys(t, [[0, 540, 1010, 1.0], [d, 540, 1130, 1.3]]);
  deckSet(c, cam, t + 13);
  const turn = Math.sin(t * 2.1 - .5) * .75;
  layer(c, cam, 1, () => { coil(c, 940, 1720, 1.15); wheel(c, 480, 1170, 280, turn); });
  layer(c, cam, .7, () => mist(c, t + 2, 1050, .1));
  dim(c, 500, 1150, 430, 1300, .66);
}

// ---- chart -----------------------------------------------------------------
const geo = (lon, lat) => [(lon + 80) * 26, 1500 - (lat - 20) * 35];
const LAND = [
  [[-100, 12], [-81, 12], [-80.3, 25.2], [-80.1, 27], [-81.4, 30.4], [-79.9, 32.8], [-77.9, 33.9], [-75.5, 35.2], [-76.2, 37], [-75, 38.7], [-74, 40.4], [-73.8, 40.9], [-71.5, 41.3], [-70, 41.7], [-71, 42.4], [-70.2, 43.5], [-68, 44.4], [-66.9, 44.8], [-66, 43.6], [-63.5, 44.6], [-60, 46], [-61, 47], [-64.6, 46.3], [-64.4, 49], [-66.5, 50.2], [-60, 50.2], [-56, 52.2], [-60, 56], [-64, 66], [-100, 66]],
  [[-59.3, 47.6], [-56, 47.6], [-53, 46.7], [-52.8, 47.8], [-53.6, 49.2], [-55.5, 50], [-55.6, 51.5], [-57.5, 50.6], [-58.6, 49]],
  [[-84.5, 22], [-80, 23.1], [-77, 21.8], [-74.2, 20.2], [-77.6, 19.9], [-81, 22], [-84.9, 21.8]],
  [[-5.7, 50.1], [1.4, 51.2], [1.7, 52.7], [0, 53.8], [-2, 56], [-2, 57.7], [-5, 58.6], [-6, 57], [-4.9, 54.8], [-3.1, 54], [-4.6, 53.3], [-5.2, 51.8], [-3.2, 51.4]],
  [[-10.2, 51.6], [-6.3, 52.2], [-6, 54], [-7.4, 55.3], [-10, 54.2], [-9.2, 53]],
  [[8, 66], [8.6, 54], [4.8, 53], [3.5, 51.4], [1.6, 50.9], [-1.9, 49.7], [-4.7, 48.5], [-2.4, 47.3], [-1.2, 46], [-1.5, 43.4], [-4, 43.5], [-8, 43.7], [-9.3, 43], [-8.8, 41.2], [-9.5, 38.7], [-9, 37], [-7.4, 37.2], [-5.6, 36], [-4.4, 36.7], [-2, 36.8], [-.7, 37.6], [.2, 38.8], [-.3, 39.5], [.9, 41], [3.2, 41.9], [3.1, 43], [4.6, 43.4], [6.6, 43.2], [8.9, 44.4], [10.3, 43.5], [12, 41.8], [14, 40.7], [15.7, 40], [15.8, 38], [17, 39], [18.4, 40], [16, 41.5], [13.6, 43.6], [12.3, 45.4], [14, 45.2], [19, 42], [30, 40], [30, 66]],
  [[-5.9, 35.8], [-2, 35.1], [3, 36.8], [8.4, 36.9], [11, 37], [10.2, 34], [15, 32.4], [30, 31], [30, 8], [-17, 8], [-17.5, 14.7], [-16.2, 19], [-17, 21], [-14.5, 26], [-13, 27.8], [-9.8, 30], [-9.8, 31.5], [-6.9, 33.9]],
  [[8.2, 39], [9.6, 39.2], [9.7, 40.8], [8.4, 40.9]], [[8.6, 42], [9.3, 41.4], [9.5, 43]], [[12.4, 38], [15.6, 38.2], [15.1, 36.7]]
];
const SAILED = [[-74, 40.5], [-66, 39.2], [-57, 40], [-48, 38.6], [-40, 39.3], [-32, 38], [-25.1, 36.9]];
const PLANNED = [[-25.1, 36.9], [-15, 36.2], [-5.6, 35.95], [-1, 36.4], [3.5, 39], [7.4, 41.6], [8.9, 44.25]];
function route(pts, u) {
  const q = pts.map(p => geo(...p)), len = q.slice(1).map((p, i) => Math.hypot(p[0] - q[i][0], p[1] - q[i][1]));
  let left = clamp(u) * len.reduce((a, b) => a + b, 0); const out = [q[0]];
  for (let i = 0; i < len.length; i++) {
    if (left >= len[i]) { out.push(q[i + 1]); left -= len[i]; continue; }
    out.push([lerp(q[i][0], q[i + 1][0], left / len[i]), lerp(q[i][1], q[i + 1][1], left / len[i])]); break;
  }
  return out;
}
function shipMark(c, x, y, s, t) {
  c.save(); c.translate(x, y + sway(t, 3) * 3); c.rotate(sway(t, 2.2) * .07); c.scale(s, s);
  cel(c, smooth([[-62, -10, 1], [20, -6], [66, -22, 1], [46, 20], [-42, 22]]), { base: '#3a281d', shade: '#1b110b', depth: 8, lw: 4 });
  for (const [mx, h] of [[-20, 92], [22, 84]]) { line(c, [[mx, -8], [mx, -h]], '#241810', 6, 1, false); cel(c, smooth([[mx - 28, -h + 8, 1], [mx + 24, -h + 8, 1], [mx + 34, -h + 40], [mx + 28, -22, 1], [mx - 24, -22, 1], [mx - 14, -h + 40]]), { base: '#f3e9cf', shade: '#b8aa8a', depth: 10, lw: 3.5 }); }
  c.restore();
}
function pin(c, lon, lat, label, a, dx, dy, z) {
  if (a <= 0) return;
  const [x, y] = geo(lon, lat);
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(1 / z, 1 / z);
  fill(c, circle(0, 0, 17), '#14202a'); fill(c, circle(0, 0, 10), '#ffc04d');
  c.font = '52px Anton'; c.textAlign = 'center'; const w = c.measureText(label).width + 32;
  c.fillStyle = 'rgba(6,12,20,.9)'; c.fillRect(dx - w / 2, dy - 52, w, 68); c.fillStyle = '#f3ede0'; c.fillText(label, dx, dy);
  c.restore();
}
function shotMap(c, t, d, T) {
  const sail = ease(seg(t, .35, d - .2)), at = route(SAILED, sail * .62), here = at[at.length - 1];
  // one steady pull-back from New York until the whole passage shows; the port never leaves the frame
  const out = ease(seg(t, .5, d - .45));
  const start = geo(-73.2, 40.2), wide = geo(-32.5, 40);
  const z = Math.exp(lerp(Math.log(1.35), Math.log(.425), out));
  const fx = lerp(start[0] + 60, wide[0], out), fy = lerp(start[1] - 40, wide[1], out);
  c.fillStyle = vgrad(c, 0, H, [[0, '#0c2334'], [.5, '#18405a'], [1, '#08192a']]); c.fillRect(0, 0, W, H);
  c.save(); c.translate(540, 960); c.scale(z, z); c.translate(-fx, -fy);
  c.save(); c.strokeStyle = 'rgba(150,200,214,.16)'; c.lineWidth = 2 / z;
  for (let lon = -100; lon <= 30; lon += 10) { const x = geo(lon, 0)[0]; c.beginPath(); c.moveTo(x, -1600); c.lineTo(x, 3400); c.stroke(); }
  for (let lat = -10; lat <= 80; lat += 10) { const y = geo(0, lat)[1]; c.beginPath(); c.moveTo(-1500, y); c.lineTo(3900, y); c.stroke(); }
  c.restore();
  for (let i = 0; i < 120; i++) { const x = -700 + hash(i) * 3800, y = -500 + hash(i + 1) * 2900 + sway(t, 1.4, i) * 6; line(c, [[x, y], [x + 24, y - 9], [x + 48, y]], '#7fb2c2', 4, .22); }
  for (const shape of LAND) {
    const p = poly(shape.map(q => geo(...q)));
    c.save(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(126,190,200,.2)'; c.lineWidth = 46; c.stroke(p); c.restore();
    cel(c, p, { base: '#cbb487', shade: '#8f7750', rim: '#f6e6bd', depth: 14, rimW: 5, lw: 4, drop: 16 });
  }
  for (const [lon, lat, r] of [[-31.2, 39.5, 9], [-28.7, 38.55, 11], [-28.1, 38.68, 9], [-27.2, 38.72, 12], [-25.5, 37.78, 14], [-25.1, 36.97, 9]]) cel(c, circle(...geo(lon, lat), r), { base: '#cbb487', shade: '#8f7750', depth: 4, lw: 3 });
  const dashed = (pts, color, w, dash) => { c.save(); c.setLineDash(dash); c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.stroke(smooth(pts, false)); c.restore(); };
  // the rest of the planned passage, dotted
  if (out > .2) { c.save(); c.globalAlpha = ease(seg(out, .2, .75)); dashed([here, ...SAILED.map(p => geo(...p)).filter(p => p[0] > here[0] + 20), ...PLANNED.slice(1).map(p => geo(...p))], '#f3ede0', 6 / Math.sqrt(z), [4, 26]); c.restore(); }
  if (at.length > 1) { dashed(at, '#0a141c', 18 / Math.sqrt(z), []); dashed(at, '#ffc04d', 9 / Math.sqrt(z), []); }
  pin(c, -74, 40.5, 'NEW YORK', ease(seg(t, .15, .45)), 70, 96, z);
  pin(c, 8.9, 44.4, 'GENOA', ease(seg(out, .5, .9)), -30, -42, z);
  shipMark(c, here[0], here[1] - 8, .95 / Math.pow(z, .62), t);
  c.restore();
  dim(c, 540, 960, 650, 1450, .75);
  caption2(c, easeOut(seg(t, .1, .5)), T.p.date, 'Bound for Genoa, Italy', 300, 118);
}

// ---- the ten ----------------------------------------------------------------
const PROFILE = {
  man: [[-78, 112, 1], [-70, 66], [-34, 46], [-30, 22], [-48, -6], [-46, -46], [-18, -72], [20, -70], [42, -48], [44, -24], [60, -2, 1], [44, 4], [46, 16], [38, 22], [42, 34], [28, 46], [10, 40], [8, 52], [44, 62], [72, 82], [80, 112, 1]],
  cap: [[-52, -34, 1], [-50, -70], [-12, -92], [34, -82], [48, -54], [76, -42, 1], [44, -36], [6, -42, 1]],
  beard: [[10, 14], [42, 20], [52, 34], [40, 66], [12, 72], [-14, 48], [-12, 22]],
  woman: [[-84, 112, 1], [-60, 66], [-26, 48], [-26, 30], [-52, 22], [-74, -2], [-58, -22], [-50, -54], [-14, -74], [22, -66], [40, -44], [40, -20], [52, -2, 1], [39, 3], [41, 14], [36, 18], [38, 28], [26, 40], [8, 38], [12, 52], [40, 66], [62, 84], [70, 112, 1]],
  child: [[-62, 112, 1], [-48, 76], [-18, 60], [-24, 44], [-46, 34], [-40, 20], [-56, 4], [-46, -16], [-52, -34], [-24, -42], [-14, -60], [14, -50], [32, -54], [40, -30], [34, -14], [46, 8, 1], [34, 12], [34, 22], [28, 26], [30, 36], [14, 48], [4, 48], [8, 62], [36, 74], [52, 112, 1]]
};
function cameo(c, x, y, s, kind, a, hot, v = 0) {
  if (a <= 0) return;
  c.save(); c.translate(x, y + (1 - a) * 60); c.scale(s * lerp(.7, 1, a), s * lerp(.7, 1, a)); c.globalAlpha = a;
  if (hot > 0) glow(c, 0, 0, 290, '255,190,90', .42 * hot);
  cel(c, oval(0, 0, 132, 164), { base: '#a8813f', shade: '#54391a', rim: '#ffe3a0', light: [-.7, -.7], depth: 22, drop: 18 });
  const inner = oval(0, 0, 108, 140);
  cel(c, inner, { base: '#e9dcbc', shade: '#bfa97f', depth: 20, lw: 4, light: [-.7, -.7] });
  c.save(); c.clip(inner);
  c.translate(-4, 24);
  const ink = '#17120f';
  fill(c, smooth(PROFILE[kind === 'crew' ? 'man' : kind === 'captain' ? 'man' : kind]), ink);
  if (kind === 'captain' || (kind === 'crew' && v % 3 !== 2)) fill(c, smooth(PROFILE.cap), ink);
  if (kind === 'captain' || (kind === 'crew' && v % 2 === 0)) fill(c, smooth(PROFILE.beard), ink);
  if (kind === 'woman') { fill(c, circle(-58, -26, 32), ink); line(c, [[-22, 60], [4, 68], [26, 58]], '#e9dcbc', 5, .9); }
  if (kind === 'child') { for (const [cx, cy] of [[-46, -14], [-50, 12], [-40, 34], [-26, -40]]) fill(c, circle(cx, cy, 17), ink); }
  c.restore();
  c.restore();
}
function plate(c, x, y, text, a, size = 40) {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.font = `700 ${size}px Crimson`; const w = c.measureText(text).width + 40;
  c.fillStyle = 'rgba(5,9,15,.9)'; c.fillRect(x - w / 2, y, w, size + 26); c.fillStyle = '#f3ede0'; c.fillText(text, x, y + size + 5); c.restore();
}
function shotPeople(c, t, d, T) {
  const cap = T.at(T.p.word), wife = T.at('wife'), girl = T.at('daughter'), crew = T.at('seven');
  const cam = camKeys(t, [[0, 440, 760, 1.24], [wife, 560, 760, 1.2], [crew - .1, 540, 940, 1.0], [d, 540, 945, 1.02]]);
  layer(c, cam, .5, () => { plank(c, -500, -400, 2100, 2800, '#232c36', '#10161e', 44, true, 150); glow(c, 540, 650, 1000, '255,170,90', .2); });
  layer(c, cam, 1, () => {
    const pop = at => easeOut(seg(t, at - .15, at + .25)), hot = at => seg(t, at - .1, at + .15) * (1 - seg(t, at + .7, at + 1.2));
    cameo(c, 300, 580, 1.3, 'captain', pop(cap), hot(cap));
    cameo(c, 780, 580, 1.3, 'woman', pop(wife), hot(wife));
    cameo(c, 540, 850, .94, 'child', pop(girl), hot(girl));
    plate(c, 252, 808, 'Capt. Benjamin Briggs', pop(cap), 34); plate(c, 822, 808, 'Sarah Briggs', pop(wife), 34); plate(c, 540, 1016, 'Sophia, age 2', pop(girl));
    for (let i = 0; i < 7; i++) { const x = i < 4 ? 165 + i * 250 : 290 + (i - 4) * 250, y = i < 4 ? 1178 : 1344; cameo(c, x, y, .53, 'crew', pop(crew + i * .045), hot(crew + i * .045) * .5, i); }
  });
  const n = [cap, wife, girl].filter(q => t >= q).length + Math.min(7, Math.max(0, Math.floor((t - crew) / .045 + 1)));
  caption2(c, seg(t, cap - .2, cap + .1), `${n} ABOARD`, '', 270, 130);
  dim(c, 540, 960, 700, 1450, .6);
}

// ---- below decks ------------------------------------------------------------
function porthole(c, x, y, r, t) {
  cel(c, circle(x, y, r + 30), { base: '#a8813f', shade: '#503818', rim: '#ffe3a0', light: [-.7, -.6], depth: 18 });
  c.save(); c.clip(circle(x, y, r));
  c.translate(x, y); c.rotate(sway(t, 1.05) * .09);
  c.fillStyle = vgrad(c, -r, r, [[0, '#6f8a97'], [.6, '#c9bda2'], [1, '#46636d']]); c.fillRect(-r * 2, -r * 2, r * 4, r * 4);
  waveBand(c, t, { y: 24, amp: 16, len: 150, speed: 1.8, color: '#4c6c74', deep: '#183240', foam: .6, seed: 66, x0: -r * 2, x1: r * 2, bottom: r * 2 });
  c.restore();
  for (let i = 0; i < 8; i++) fill(c, circle(x + Math.cos(i / 8 * TAU) * (r + 15), y + Math.sin(i / 8 * TAU) * (r + 15), 7), '#4c3515');
}
function hangingLamp(c, x, t, len = 520, power = 1) {
  const a = sway(t, 1.35) * .13;
  c.save(); c.translate(x, -60); c.rotate(a); line(c, [[0, -300], [0, len]], '#100c0a', 8, 1, false); lantern(c, [0, len], 0, power * flicker(t)); c.restore();
  return [x - Math.sin(a) * (len + 68), -60 + Math.cos(a) * (len + 68)];
}
function shotCabin(c, t, d) {
  const cam = camKeys(t, [[0, 370, 1040, 1.34], [d, 640, 1090, 1.16]]);
  layer(c, cam, 1, () => {
    room(c, t); porthole(c, 800, 640, 112, t);
    bunk(c, 40, 980, 500, 1); bunkFrame(c, 40, 760, 1600, 500);
    // coat and a child's dress on pegs
    for (const x of [640, 930]) hook(c, x, 880);
    cel(c, smooth([[640, 884], [590, 920], [550, 1080], [592, 1092], [606, 1010], [588, 1260, 1], [700, 1268, 1], [680, 1010], [696, 1090], [734, 1076], [694, 920]]), { base: '#39485c', shade: '#1a2431', ...COLD, rim: '#ffc374', depth: 24 });
    cel(c, smooth([[930, 884], [900, 906], [872, 960], [902, 972], [910, 944], [868, 1090, 1], [930, 1104], [992, 1090, 1], [950, 944], [958, 972], [988, 960], [960, 906]]), { base: '#c8b9a2', shade: '#82735d', rim: '#ffe0b0', light: [-.7, -.5], depth: 18 });
    // open sea chest with folded clothes
    cel(c, smooth([[610, 1420, 1], [628, 1292], [750, 1272], [900, 1282], [958, 1304], [966, 1420, 1]]), { base: '#4a301f', shade: '#22150c', rim: '#ffc374', light: [-.4, -.9], depth: 20 });
    for (const [x, y, col] of [[660, 1400, '#7c3830'], [760, 1372, '#d9d2c0'], [850, 1404, '#41605f']]) cel(c, box(x - 30, y, 130, 54, 20), { base: col, shade: '#2a1c18', light: [-.5, -.8], depth: 14, lw: 3 });
    cel(c, box(590, 1430, 396, 180, 14), { base: '#6d4a2e', shade: '#2c1c10', rim: '#ffc374', light: [-.6, -.7], depth: 26 });
    for (const x of [640, 930]) cel(c, box(x - 16, 1430, 32, 180, 4), { base: '#3a3230', shade: '#181413', depth: 8, lw: 3 });
    cel(c, box(768, 1456, 42, 52, 8), { base: '#b5924f', shade: '#5e4620', depth: 10, lw: 3 });
    boot(c, [250, 1610], 0, OUTFITS.moore, { light: [-.7, -.5], rim: '#ffbe70' }); boot(c, [350, 1614], .06, OUTFITS.moore, { light: [-.7, -.5], rim: '#ffbe70' });
    const [lx, ly] = hangingLamp(c, 470, t);
    glow(c, lx, ly, 900, '255,160,70', .22);
  });
  dim(c, 500, 1050, 430, 1350, .76);
}
function holdSet(c, t) {
  plank(c, -500, -400, 2100, 2800, '#2d1f16', '#120b07', 52, false, 120);
  for (let i = 0; i < 6; i++) { const x = -330 + i * 340; c.save(); c.strokeStyle = '#0c0705'; c.lineWidth = 74; c.beginPath(); c.moveTo(x, -200); c.quadraticCurveTo(x - 30, 900, x + 60, 1900); c.stroke(); c.strokeStyle = '#4c3321'; c.lineWidth = 52; c.stroke(); c.restore(); }
  cel(c, box(-500, 330, 2100, 90), { base: '#50361f', shade: '#241709', rim: '#ffbe70', light: [-.2, 1], depth: 24 });
}
const LAMPLIT = { light: [-.5, -.8], rim: '#ffbe70', rimW: 6, drop: 16 };
function stacks(c) {
  for (const [y, s, off] of [[885, .76, 40], [1082, .8, -50], [1292, .86, 45], [1512, .9, -30]]) {
    for (let i = 0; i < 10; i++) barrel(c, -420 + off + i * 232 * s, y, s, LAMPLIT);
    cel(c, box(-500, y - 4, 2100, 24, 6), { base: '#45301d', shade: '#1f140b', rim: '#ffbe70', light: [-.2, -1], depth: 8, lw: 3 });
  }
}
function shotHold(c, t, d, T) {
  const at = T.at('barrels');
  const cam = camKeys(t, [[0, 330, 1010, 1.5], [at, 520, 1040, 1.18], [d, 560, 1060, 1.04]]);
  layer(c, cam, .75, () => { holdSet(c, t); stacks(c); });
  layer(c, cam, 1, () => {
    fill(c, box(-500, 1560, 2100, 900), '#150d08');
    barrel(c, 900, 1640, 1.45, LAMPLIT); barrel(c, 150, 1680, 1.25, LAMPLIT);
    const [lx, ly] = hangingLamp(c, 560, t, 560);
    glow(c, lx, ly, 1000, '255,160,70', .24);
  });
  dim(c, 540, 1000, 420, 1350, .8);
  caption2(c, easeOut(seg(t, at - .05, at + .35)), '1,701 BARRELS', 'Cargo of alcohol, almost all still there', 300, 150);
}
function shotFlooded(c, t, d) {
  const cam = camKeys(t, [[0, 600, 1160, 1.08], [d, 500, 1250, 1.32]]);
  layer(c, cam, .75, () => { holdSet(c, t); stacks(c); });
  layer(c, cam, 1, () => {
    const [lx] = hangingLamp(c, 420, t, 580);
    barrel(c, 930, 1560, 1.3, LAMPLIT);
    // a sounding rod stands in the water
    cel(c, box(214, 920, 34, 740, 8), { base: '#c8a86c', shade: '#6d5430', light: [-.8, -.3], depth: 10 });
    for (let i = 0; i < 13; i++) line(c, [[216, 960 + i * 52], [i % 4 ? 232 : 246, 960 + i * 52]], '#1d1208', 4, 1, false);
    c.save(); c.globalAlpha = .86;
    waveBand(c, t, { y: 1392, amp: 17, len: 330, speed: 2.4, color: '#2c5a66', deep: '#071820', foam: .5, seed: 71 });
    c.restore();
    for (let i = 0; i < 46; i++) { const y = 1420 + i * 14, w = 30 + hash(i) * 110; line(c, [[lx + (hash(i + 3) - .5) * (90 + i * 5) + sway(t, 4, i) * 18 - w / 2, y], [lx + (hash(i + 3) - .5) * (90 + i * 5) + sway(t, 4, i) * 18 + w / 2, y]], '#ffc874', 5, .55 * (1 - i / 50), false); }
    for (let k = 0; k < 3; k++) { const u = (t * .9 + k / 3) % 1, x = 520 + k * 130; fill(c, oval(x, lerp(520, 1420, u * u), 5, 14), '#a9d4de', u < .96 ? .9 : 0); if (u < .45) { c.save(); c.strokeStyle = `rgba(190,226,232,${(1 - u / .45) * .8})`; c.lineWidth = 4; c.stroke(oval(x, 1432, 20 + u * 220, 5 + u * 40)); c.restore(); } }
    glow(c, lx, 700, 900, '255,160,70', .2);
  });
  dim(c, 450, 1200, 430, 1300, .74);
  caption2(c, easeOut(seg(t, .5, .9)), '3½ FEET', 'of water in the hold', 320, 160);
}
function shotPump(c, t, d) {
  const cam = camKeys(t, [[0, 400, 1100, 1.36], [d, 640, 1230, 1.18]]);
  deckSet(c, cam, t + 35, false);
  layer(c, cam, 1, () => {
    const iron = { base: '#4c565c', shade: '#1d2428', rim: '#cfe0e6', light: [-.8, -.5], depth: 16, drop: 12 };
    cel(c, box(250, 900, 150, 660, 14), iron);
    for (const y of [900, 1180, 1520]) cel(c, box(232, y, 186, 40, 10), iron);
    fill(c, oval(325, 902, 66, 15), '#080b0d');
    // the working parts lie where they were left
    c.save(); c.translate(690, 1585); c.rotate(-.1); cel(c, box(-270, -17, 520, 34, 14), iron); cel(c, circle(262, 0, 44), iron); fill(c, circle(262, 0, 17), '#0c1012'); c.restore();
    c.save(); c.translate(620, 1720); c.rotate(.16); cel(c, box(-190, -24, 330, 48, 20), { ...iron, base: '#7a5638', shade: '#38251a' }); cel(c, box(120, -34, 86, 68, 10), iron); c.restore();
    for (const [x, y, r] of [[500, 1520, 46], [850, 1480, 34], [940, 1660, 52]]) { cel(c, oval(x, y, r, r * .46), iron); fill(c, oval(x, y, r * .45, r * .2), '#2a1a10'); }
    c.save(); c.translate(840, 1800); c.rotate(-.5); cel(c, box(-120, -13, 220, 26, 10), { ...iron, base: '#8a5e39', shade: '#3f2817' }); cel(c, box(84, -38, 44, 76, 8), iron); c.restore();
    for (let i = 0; i < 6; i++) cel(c, circle(430 + hash(i) * 560, 1480 + hash(i + 7) * 370, 11), { ...iron, depth: 5, lw: 3 });
  });
  dim(c, 560, 1350, 460, 1350, .66);
  caption2(c, easeOut(seg(t, .25, .65)), 'ONE PUMP', 'taken apart', 330, 160);
}
function shotNoBoat(c, t, d, T) {
  const gone = T.at(T.p.word);
  const cam = camKeys(t, [[0, 540, 1320, 1.34], [d, 540, 1180, 1.06]]);
  deckSet(c, cam, t + 38);
  layer(c, cam, 1, () => {
    // the main hatch, with the empty chocks that held the boat
    cel(c, poly([[130, 1500], [950, 1500], [1020, 1690], [60, 1690]]), { base: '#6a4b32', shade: '#2e1f13', ...DAY, depth: 20 });
    cel(c, box(60, 1686, 960, 66, 8), { base: '#4d3522', shade: '#21150c', ...DAY, depth: 16 });
    for (let i = 1; i < 7; i++) line(c, [[130 + i * 117, 1502], [60 + i * 137, 1688]], '#1d120a', 5, .85, false);
    for (const x of [300, 780]) cel(c, smooth([[x - 100, 1600, 1], [x - 88, 1528], [x - 44, 1558], [x, 1568], [x + 44, 1558], [x + 88, 1528], [x + 100, 1600, 1]]), { base: '#8d6540', shade: '#40291a', ...DAY, depth: 16 });
    for (const [x, dir] of [[190, -1], [900, 1]]) { const e = sway(t, 2.6, x) * 12; line(c, [[x, 1590], [x + dir * 70, 1700], [x + dir * 50 + e, 1800]], '#17100a', 18); line(c, [[x, 1586], [x + dir * 70, 1696], [x + dir * 50 + e, 1796]], '#bfa273', 9); for (const k of [-14, 0, 15]) line(c, [[x + dir * 50 + e, 1796], [x + dir * 50 + e + k, 1838]], '#bfa273', 4, 1, false); }
    const a = ease(seg(t, .25, .6));
    if (a > 0) {
      c.save(); c.globalAlpha = a * (.72 + .28 * Math.sin(t * 6)); c.setLineDash([26, 20]); c.lineDashOffset = -t * 40; c.strokeStyle = '#ff8b6b'; c.lineWidth = 8;
      c.stroke(smooth([[110, 1360, 1], [330, 1400], [750, 1398], [980, 1340, 1], [880, 1500], [720, 1565], [360, 1568], [200, 1500]])); c.restore();
    }
  });
  dim(c, 540, 1500, 520, 1400, .6);
  const g = easeOut(seg(t, gone - .06, gone + .3));
  caption2(c, easeOut(seg(t, .15, .55)), T.p.big, '', 270, 104);
  caption2(c, g, T.p.small, '', 500, 230);
}
function shotLogbook(c, t, d, T) {
  const cam = camKeys(t, [[0, 530, 990, .96], [d, 610, 985, 1.07]]);
  layer(c, cam, 1, () => {
    plank(c, -500, -400, 2100, 2800, '#4a2f1d', '#22130a', 61, false, 130);
    c.save(); c.translate(540, 1010); c.rotate(-.045 + sway(t, 1.05) * .006);
    cel(c, box(-500, -420, 1000, 790, 26), { base: '#5d2c24', shade: '#2a110d', rim: '#ffb766', light: [-.5, -.8], depth: 28, drop: 36 });
    for (const dir of [-1, 1]) {
      const page = smooth([[0, -388, 1], [dir * 190, -414], [dir * 466, -392, 1], [dir * 468, 338, 1], [dir * 200, 318], [0, 346, 1]]);
      cel(c, page, { base: '#eadcb6', shade: '#c3ad7f', light: [-.5, -.8], depth: 20, lw: 4 });
      c.save(); c.clip(page);
      for (let i = 0; i < 12; i++) {
        const y = -300 + i * 52, last = dir === 1 ? 6 : 12;
        line(c, [[dir * 36, y + 14], [dir * 436, y + 14]], '#9d8a64', 2, .5, false);
        if (i >= last) continue;
        // handwriting is suggested, never invented
        let x = dir < 0 ? -420 : 46;
        for (let k = 0; x < (dir < 0 ? -80 : 390); k++) { const w = 24 + hash(i * 13 + k + dir) * 62; const pts = []; for (let j = 0; j <= 6; j++) pts.push([x + w * j / 6, y + (j % 2 ? -9 : 5) * (.4 + hash(i + k * 7 + j))]); line(c, pts, '#3a2a1a', 3.2, .75); x += w + 18; }
      }
      c.restore();
    }
    const ink = ease(seg(t, .45, 1.5));
    c.save(); c.beginPath(); c.rect(40, 30, 400 * ink, 120); c.clip();
    c.fillStyle = '#26170c'; c.font = '700 54px Crimson'; c.textAlign = 'center'; c.fillText(T.p.date, 236, 108); c.restore();
    c.strokeStyle = '#a3321f'; c.lineWidth = 7; c.globalAlpha = ease(seg(t, 1.5, 1.9)); c.stroke(oval(236, 88, 205, 62, -.03)); c.globalAlpha = 1;
    // quill
    const q = [lerp(70, 420, ink) + (ink < 1 ? sway(t, 26) * 7 : 40), 120 + (ink < 1 ? sway(t, 19) * 6 : 130)];
    cel(c, smooth([[q[0], q[1], 1], [q[0] + 70, q[1] - 50], [q[0] + 220, q[1] - 250], [q[0] + 330, q[1] - 330, 1], [q[0] + 270, q[1] - 200], [q[0] + 120, q[1] - 62]]), { base: '#e6e2d6', shade: '#9b968a', light: [-.7, -.6], depth: 18, drop: 24 });
    line(c, [[q[0], q[1]], [q[0] + 140, q[1] - 125], [q[0] + 318, q[1] - 318]], '#4a4338', 5);
    c.restore();
    const cx = 962, cy = 1330; cel(c, box(cx - 34, cy - 20, 68, 150, 12), { base: '#e8dcc0', shade: '#9c8c6a', light: [-.8, -.3], depth: 20 });
    fill(c, smooth([[cx, cy - 96], [cx + 19, cy - 50], [cx, cy - 28], [cx - 19, cy - 50]]), '#ffe39a'); glow(c, cx, cy - 55, 1000, '255,160,70', .34 * flicker(t));
  });
  dim(c, 600, 1000, 480, 1350, .7);
  caption2(c, easeOut(seg(t, 1.2, 1.6)), 'LAST LOG ENTRY', T.p.place, 320, 120);
}
// ---- the reconstruction ------------------------------------------------------
function crowdedBoat(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.rotate(sway(t, 2.1) * .05); c.scale(s, s);
  const who = ['man', 'man', 'man', 'woman', 'child', 'captain', 'man', 'man', 'man', 'man'];
  const seats = [-212, -164, -112, -60, -20, 30, 84, 128, 170, 208];
  [1, 7, 3, 9, 0, 6, 5, 2, 8, 4].forEach(i => {
    const kind = who[i], k = kind === 'child' ? .34 : .5 + (i % 3) * .025;
    c.save(); c.translate(seats[i], -112 * k - 8 + sway(t, 2.1, i) * 4 + (i % 2) * 8); c.scale(i < 5 ? k : -k, k); c.rotate(sway(t, 3.6, i < 5 ? 0 : 2) * .07);
    const look = { base: i % 2 ? '#1d2a34' : '#2a2b33', shade: '#0b1219', rim: '#ffcf96', rimW: 7, light: [-.7, -.7], depth: 16, lw: 6 };
    cel(c, smooth(PROFILE[kind === 'captain' ? 'man' : kind]), look);
    if (kind === 'captain' || (kind === 'man' && i % 3 === 0)) cel(c, smooth(PROFILE.cap), look);
    if (kind === 'captain' || (kind === 'man' && i % 2 === 0)) fill(c, smooth(PROFILE.beard), '#0b1219');
    if (kind === 'woman') cel(c, circle(-58, -26, 32), look);
    c.restore();
  });
  for (const [ox, ph] of [[-110, 0], [80, .5]]) { const a = Math.sin(t * 3.6 + ph) * .45; line(c, [[ox, -26], [ox - 130 + Math.sin(a) * 110, 74 + Math.cos(t * 3.6 + ph) * 16]], '#1d130c', 12, 1, false); }
  cel(c, smooth([[-268, -26, 1], [-90, 2], [100, 0], [280, -42, 1], [222, 44], [110, 66], [-120, 66], [-222, 32]]), { base: '#5a3a28', shade: '#27170f', ...DAY, depth: 24 });
  line(c, [[-244, 2], [0, 22], [248, -14]], '#b08a62', 4, .7);
  c.restore();
}
function shotLeaving(c, t, d) {
  const cam = camKeys(t, [[0, 380, 1210, 1.42], [d * .55, 480, 1130, 1.16], [d, 590, 1020, 1.0]]);
  const dusk = { sky: { top: '#0b1828', mid: '#33485c', low: '#9c7f70', horizon: 1130 }, clouds: { y: 20, h: 760, n: 18, color: '28,38,54', key: 'q', speed: 34 }, sea: ['#3a535e', '#12283a'], rough: 1.45 };
  openSea(c, cam, t + 45, dusk, () => drifting(c, t + 45, lerp(720, 800, t / d), 1240, .66));
  layer(c, cam, 1.08, () => {
    const u = ease(seg(t, 0, d));
    crowdedBoat(c, lerp(500, 190, u), 1470 + sway(t, 1.9) * 24, lerp(1.08, .9, u), t);
    waveBand(c, t + 2, { y: 1552, amp: 40, len: 460, speed: 2, color: '#1d3c4f', deep: '#07131e', foam: .75, seed: 33 });
  });
  rain(c, t, { n: 120, alpha: .2, wind: -.5 });
  dim(c, 540, 1150, 620, 1450, .55);
  theoryTag(c, ease(seg(t, .15, .5)));
}
function shotEndShip(c, t, d, T) {
  const cam = camKeys(t, [[0, 600, 960, 1.45], [d, 540, 1000, 1.0]], easeOut);
  openSea(c, cam, t + 52, {
    sky: { top: '#050b18', mid: '#1c3049', low: '#7a6470', horizon: 1140 }, clouds: { y: 90, h: 640, n: 11, color: '12,20,36', key: 'n2' },
    sea: ['#2c4556', '#0c1e30'], stars: .5, moon: [850, 600, 44]
  }, () => drifting(c, t + 52, lerp(500, 660, t / d), 1310, lerp(.8, .62, t / d)));
  layer(c, cam, .7, () => mist(c, t, 1190, .14));
  fill(c, box(0, 0, W, H), '#01040a', .16);
  endCard(c, t, d, T);
}

const strokes = (name, every, from, d, gain) => Array.from({ length: Math.max(0, Math.ceil((d - from) / every)) }, (_, k) => [name, from + k * every, gain]);
Object.assign(SHOT_LIBRARY, {
  adrift: { draw: shotAdrift, sea: .55, cues: () => [['creak', 1.6, .07], ['creak', 3.9, .05]] },
  adriftClose: { draw: shotAdriftClose, sea: .55, cues: () => [['creak', .6, .09]] },
  approach: { draw: shotApproach, sea: .6, cues: (T, d) => strokes('splash', Math.PI / 2, .5, d - .1, .12) },
  deckBoard: { draw: shotDeckBoard, sea: .35, cues: () => [['wood', .12, .2], ['wood', .5, .2], ['wood', .9, .17], ['creak', 1.3, .07]] },
  emptyWheel: { draw: shotEmptyWheel, sea: .35, cues: T => [['creak', .15, .13], ['hit', T.at('nobody'), .2], ['creak', 1.6, .08]] },
  map: { draw: shotMap, sea: .25, cues: T => [['whoosh', -.15, .1], ['hit', T.at('ten'), .14]] },
  people: { draw: shotPeople, sea: .12, cues: T => [['thud', T.at(T.p.word), .17], ['thud', T.at('wife'), .17, .3], ['thud', T.at('daughter'), .14], ['shimmer', T.at('seven'), .1]] },
  cabin: { draw: shotCabin, sea: .18, cues: () => [['creak', .5, .07]] },
  hold: { draw: shotHold, sea: .16, cues: T => [['creak', .7, .07], ['hit', T.at('barrels'), .25]] },
  flooded: { draw: shotFlooded, sea: .16, cues: (T, d) => [['wash', 0, .1, 0, d], ['drip', .35, .09, -.3], ['drip', .75, .07, .2], ['drip', 1.46, .09, -.1], ['drip', 1.86, .07, .3]] },
  pump: { draw: shotPump, sea: .4, cues: () => [['clunk', .1, .2], ['wood', .7, .12]] },
  noBoat: { draw: shotNoBoat, sea: .55, cues: T => [['hit', T.at(T.p.word), .3], ['rise', T.at(T.p.word) - .9, .12, 0, .9]] },
  logbook: { draw: shotLogbook, sea: .14, cues: () => [['scratch', .45, .06, 0, 1.05], ['thud', 1.5, .08]] },
  leaving: { draw: shotLeaving, sea: 1.05, rain: .35, cues: (T, d) => [['wash', 0, .08, 0, d], ['thunder', 2.9, .14, .4], ...strokes('splash', 1.745, .4, d - .1, .1)] },
  endShip: { draw: shotEndShip, sea: .55, endCard: true, cues: T => [['creak', .6, .06], ['hit', T.at(T.p.after), .28]] }
});
