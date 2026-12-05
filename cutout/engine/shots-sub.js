// The Man Who Said No: B-59, October 1962. A cramped red-lit submarine, American destroyers above,
// and a close-up grammar that changes angle each time: profile, low angle, over-the-shoulder, tilt.
'use strict';
{
  const SK = [['#e6b896', '#b8795e'], ['#dca888', '#a86c52'], ['#eac2a0', '#bc806a']];
  const mk = o => Object.assign({ legs: ['#141a2c', '#080c18'], boot: ['#14100c', '#080604'], cap: null, hair: ['#2a2018', '#120c08'], scarf: null, style: 'suit', tie: null, skin: SK[0], eye: '#2a1a10', beard: null }, o);
  Object.assign(OUTFITS, {
    sbCap: mk({ coat: ['#1c2438', '#0c1220'], peaked: ['#1c2438', '#0c1220'], tie: '#0c0c12', beard: 'short', skin: SK[1], hair: ['#3a2a20', '#1a120c'] }),
    sbPol: mk({ coat: ['#202a40', '#0e1424'], peaked: ['#202a40', '#0e1424'], tie: '#0c0c12', beard: 'moustache', skin: SK[2], hair: ['#6a6a70', '#3a3a40'] }),
    sbArk: mk({ coat: ['#1a2236', '#0a101e'], peaked: ['#1a2236', '#0a101e'], tie: '#0c0c12', skin: SK[0], hair: ['#2a2018', '#120c08'] }),
    sbSail0: mk({ coat: ['#2a3550', '#121a2c'], style: 'peacoat', cap: ['#14182a', '#0a0c18'], skin: SK[0], hair: ['#5a3a22', '#241408'] }),
    sbSail1: mk({ coat: ['#26304a', '#10182a'], style: 'peacoat', cap: ['#14182a', '#0a0c18'], skin: SK[1], hair: ['#2a2018', '#120c08'], beard: 'short' }),
    sbSail2: mk({ coat: ['#2a3550', '#121a2c'], style: 'peacoat', cap: null, bare: true, skin: SK[2], hair: ['#a8502a', '#5a2a14'] })
  });
}
const SBX = [240, 540, 840];
const SB_LOOK = { light: [-.5, -.8], rim: '#ff7a5a', rimW: 6, drop: 8 };
const SB_COOL = { light: [-.5, -.8], rim: '#8fb0ff', rimW: 6, drop: 8 };
function sbP(mode, t, o) {
  const ph = o.ph || 0, head = Object.assign({}, idle(t, ph * 7));
  if (mode === 'shout') { const b = Math.sin(t * 9 + ph); return { pose: { hip: [0, -380], lean: .12, footF: [50, -36, 0], footB: [-50, -40, 0], handF: [120 + b * 30, -690 - Math.max(0, b) * 60], handB: [30, -400], head: Object.assign(head, { open: 1, mouth: .8 + .2 * Math.max(0, b), brow: .6, frown: .6, rot: -.05 }) } }; }
  if (mode === 'slam') { const k = Math.max(0, Math.sin(t * 3 + ph)); return { pose: { hip: [0, -376], lean: .12, footF: [44, -36, 0], footB: [-46, -40, 0], handF: [110, -520 + k * 150], handB: [40, -420], head: Object.assign(head, { open: .9, mouth: .4, brow: .5, frown: .5, rot: .05 }) } }; }
  if (mode === 'arms') return { pose: { hip: [0, -380], lean: .02, footF: [40, -36, 0], footB: [-40, -40, 0], handF: [50, -430], handB: [10, -440], head: Object.assign(head, { open: .55, mouth: 0, brow: .15, rot: .02 }) } };
  if (mode === 'up') return { pose: { hip: [0, -380], lean: -.05, footF: [40, -36, 0], footB: [-40, -40, 0], handF: [60, -420], handB: [10, -400], head: Object.assign(head, { open: 1, mouth: .2, brow: .7, rot: -.4 }) } };
  if (mode === 'wipe') { const b = Math.sin(t * 4 + ph); return { pose: { hip: [0, -376], lean: .24, footF: [40, -36, 0], footB: [-40, -40, 0], handF: [90 + b * 20, -620], handB: [20, -330], head: Object.assign(head, { open: .4, mouth: .1, rot: .3, frown: .4 }) } }; }
  if (mode === 'sit') return { pose: { hip: [0, -250], lean: .15, footF: [100, -36, 0], footB: [30, -40, 0], handF: [160, -340], handB: [120, -330], head: Object.assign(head, { open: .6, rot: .1 }) } };
  return mdPose(mode, t, o);
}
function sbFig(c, x, y, s, mode, outfit, o = {}) {
  const r = sbP(mode, o.t == null ? FILM_T : o.t, o), p = r.pose; c.save(); c.translate(x, y);
  puppet(c, 0, 0, s, p, outfit, o.cool ? SB_COOL : SB_LOOK, o.face || 1); c.restore();
}
// a close-up of a puppet: head and shoulders at a chosen angle; tilt=Dutch, low=looking up
function sbCU(c, t, o) {
  // o.y = where the HEAD CENTER sits on screen (head centre is ~754 units above the feet, times scale)
  const s = o.s || 3.8; c.save(); c.translate((o.x == null ? 540 : o.x) - (o.face || 1) * 58 * s, (o.y == null ? 830 : o.y) + 727 * s); c.rotate(o.tilt || 0);
  const r = sbP(o.mode || 'arms', t, o.po || {}); puppet(c, 0, 0, s, r.pose, o.outfit, o.cool ? SB_COOL : SB_LOOK, o.face || 1); c.restore();
}
function sbRoom(c, t, o = {}) {
  const alarm = o.alarm == null ? .5 : o.alarm, pulse = .6 + .4 * Math.sin(t * 5);
  mmWall(c, -400, 1500, -300, 1700, '#1a2a2e', '#0a1316');
  for (let x = -300; x < 1500; x += 220) { line(c, [[x, -300], [x, 1700]], '#0a1418', 8, .8, false); for (let y = 0; y < 1600; y += 180) fill(c, circle(x + 12, y + 20, 5), '#3a5058'); }
  for (const [y, w] of [[300, 54], [1180, 60]]) { line(c, [[-400, y], [1500, y]], '#2a3c42', w, 1, false); line(c, [[-400, y - w * .25], [1500, y - w * .25]], '#5a7a84', w * .2, .6, false); for (let x = -200; x < 1500; x += 360) line(c, [[x, y - w * .6], [x, y + w * .6]], '#101c20', 10, 1, false); }
  if (o.gauges !== false) for (const x of [240, 540, 840]) { const y = 480; cel(c, circle(x, y, 80), { base: '#d8d4c0', shade: '#8a8676', light: [-.5, -.8], depth: 8, lw: 7 }); fill(c, circle(x, y, 62), '#0e1618'); for (let k = 0; k < 9; k++) { const a = -2.4 + k * .6; line(c, [[x + Math.cos(a) * 46, y + Math.sin(a) * 46], [x + Math.cos(a) * 57, y + Math.sin(a) * 57]], '#d8d4c0', 3, 1, false); } const mid = x === 540, na = -2.4 + (mid ? (o.co2 == null ? .5 : o.co2) * 4.8 : .4 + Math.sin(t * 2 + x) * .4); line(c, [[x, y], [x + Math.cos(na) * 50, y + Math.sin(na) * 50]], mid && (o.co2 || 0) > .7 ? '#ff5a3a' : '#f0e8c8', 5, 1, false); }
  fill(c, box(-400, 1500, 1900, 400), '#0a1114'); for (let x = -400; x < 1500; x += 60) line(c, [[x, 1500], [x - 120, 1700]], '#1e2e34', 3, .8, false); for (let y = 1500; y < 1700; y += 40) line(c, [[-400, y], [1500, y]], '#1e2e34', 3, .8, false);
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(540, 120, 10, 540, 120, 1200); g.addColorStop(0, `rgba(255,50,30,${.55 * alarm * pulse})`); g.addColorStop(1, 'rgba(255,50,30,0)'); c.fillStyle = g; c.fillRect(-400, -300, 1900, 2000); c.restore();
  cel(c, circle(540, 100, 44), { base: '#e8402a', shade: '#7a1810', light: [-.5, -.8], depth: 6, lw: 5 }); glow(c, 540, 100, 220 * pulse, '255,60,40', .6 * alarm);
  for (let i = 0; i < 6; i++) { const x = 100 + i * 190, y = 1100 - ((t * 60 + i * 120) % 700); fill(c, circle(x + Math.sin(t + i) * 30, y, 50 + (i % 3) * 20), '#c8d8dc', .06 * alarm); }
}
function sbShake(c, t, amp, fn) { c.save(); c.translate(Math.sin(t * 61) * amp, Math.cos(t * 53) * amp * .8); c.rotate(Math.sin(t * 47) * amp * .0006); fn(); c.restore(); }
function sbDrops(c, t, x0, x1, y0, y1, n = 14) { for (let i = 0; i < n; i++) { const x = x0 + hash(i) * (x1 - x0), y = y0 + ((hash(i + 3) * (y1 - y0) + t * 80 * (.4 + hash(i + 7))) % (y1 - y0)); fill(c, oval(x, y, 3, 6), '#a8d8ff', .6); } }

// ---- 1. hook: surface to the deep ------------------------------------------------------------------------------------
function sbDeep(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 760, 1.0, 0], [['submarine', [540, 1860, 1.3, 0], 1.6], [d - .05, [540, 1860, 1.5, 0], d * .4]]);
  mmWall(c, -400, 1500, -600, 780, '#050a1a', '#1c2a54');
  layer(c, cam, 1, () => {
    for (let i = 0; i < 60; i++) fill(c, circle(hash(i) * 1300 - 100, -300 + hash(i + 3) * 1000, .8 + hash(i + 5) * 1.6), '#ffffff', .5);
    c.fillStyle = vgrad(c, 760, 2900, [[0, '#2a5a7a'], [.25, '#123a56'], [1, '#02060e']]); c.fillRect(-400, 760, 1900, 2200);
    for (const [x, f, ph] of [[220, 1, 0], [860, -1, 2]]) { c.save(); c.translate(x + Math.sin(t * .8 + ph) * 20, 760 + Math.sin(t * 1.6 + ph) * 6); c.scale(f * .55, .55);
      cel(c, smooth([[-420, -60], [-340, 30], [360, 40], [430, -80], [300, -70], [-300, -66]]), { base: '#3a4658', shade: '#161e2c', light: [-.5, -.8], depth: 14, lw: 7 });
      cel(c, box(-120, -190, 240, 130, 8), { base: '#46546a', shade: '#1c2638', light: [-.5, -.8], depth: 10, lw: 6 }); line(c, [[0, -190], [0, -330]], '#161e2c', 10, 1, false); cel(c, box(-300, -110, 100, 50, 6), { base: '#46546a', shade: '#1c2638', light: [-.5, -.8], depth: 6, lw: 4 }); c.restore();
      c.save(); c.globalCompositeOperation = 'lighter'; const sw = Math.sin(t * .9 + ph) * 120; fill(c, poly([[x - 10, 700], [x + 10, 700], [x + sw + 190, 1560], [x + sw - 190, 1560]]), 'rgba(200,230,255,1)', .09); c.restore();
      for (let k = 0; k < 4; k++) { const u = ((t * .6 + k * .25 + ph * .1) % 1); c.strokeStyle = `rgba(170,230,255,${.5 * (1 - u)})`; c.lineWidth = 4; c.beginPath(); c.ellipse(x, 820, 40 + u * 360, 16 + u * 120, 0, 0, TAU); c.stroke(); } }
    line(c, [[-400, 760], [1500, 760]], '#cfe8f4', 5, .8, false);
    // sonar pings falling from both destroyers onto the sub
    for (let k = 0; k < 3; k++) { const u = ((t * .7 + k / 3) % 1); c.strokeStyle = `rgba(255,120,90,${.6 * (1 - u)})`; c.lineWidth = 5; c.beginPath(); c.arc(540, 1860, 40 + u * 420, 0, TAU); c.stroke(); }
    c.save(); c.translate(540, 1860 + Math.sin(t) * 6); c.scale(.62, .62); cel(c, smooth([[-520, 0], [-420, -80], [380, -84], [520, 0], [380, 84], [-420, 80]]), { base: '#26323e', shade: '#0a1018', light: [-.5, -.8], depth: 18, lw: 8 });
    cel(c, box(-60, -190, 150, 120, 10), { base: '#2c3a48', shade: '#0e1620', light: [-.5, -.8], depth: 10, lw: 6 }); line(c, [[20, -190], [20, -280]], '#0e1620', 12, 1, false); fill(c, circle(-330, 0, 10), '#ff5a3a'); glow(c, -330, 0, 160, '255,80,50', .7 + .3 * Math.sin(t * 5)); c.restore();
    for (let i = 0; i < 24; i++) fill(c, circle(380 + hash(i) * 280 + Math.sin(t + i) * 12, 1800 - ((t * 90 + i * 70) % 1000), 3 + hash(i + 2) * 6), '#bfe4ff', .35);
  });
  shade(c, .4);
  chip(c, easeOut(seg(t, .05, .4)) * (1 - seg(t, .9, 1.3)), 'OCTOBER 1962', '#ffc04d', 330, 84);
}
function sbTorpedo(c, t, d, T) {
  const cam = mmCam(t, T, d, [900, 960, 1.15, 0], [[d - .05, [1010, 960, 1.55, 0], d * .9]]);
  mmWall(c, -400, 2000, -300, 2300, '#14262a', '#06100f');
  layer(c, cam, 1, () => {
    for (let y = 520; y < 1500; y += 260) line(c, [[-400, y], [2000, y]], '#0a1618', 40, 1, false);
    cel(c, box(-300, 800, 2000, 320, 140), { base: '#2a3a40', shade: '#0e1a1e', light: [-.5, -.8], depth: 24, lw: 8 });
    cel(c, smooth([[-200, 900], [700, 880], [1100, 900], [1300, 960], [1100, 1020], [700, 1040], [-200, 1020]]), { base: '#8a929c', shade: '#3a4048', light: [-.5, -.8], depth: 22, lw: 8 });
    cel(c, smooth([[820, 886], [1100, 898], [1300, 960], [1100, 1022], [820, 1034]]), { base: '#c8281c', shade: '#6a1410', light: [-.5, -.8], depth: 10, lw: 6 });
    c.save(); c.translate(1010, 960); fill(c, circle(0, 0, 62), '#f2d23a'); for (let k = 0; k < 3; k++) { const a = k * 2.094 - 1.05; fill(c, poly([[0, 0], [Math.cos(a - .5) * 54, Math.sin(a - .5) * 54], [Math.cos(a + .5) * 54, Math.sin(a + .5) * 54]]), '#1a1a1a'); } fill(c, circle(0, 0, 10), '#f2d23a'); c.restore();
    c.fillStyle = '#e8e0c8'; c.font = '700 40px Courier New, monospace'; c.textAlign = 'left'; c.fillText('ЯДЕРНАЯ', 300, 850);
    for (const x of [100, 360, 560]) line(c, [[x, 892], [x, 1030]], '#0e1216', 10, 1, false);
    glow(c, 1050, 960, 500, '255,60,40', .22 + .1 * Math.sin(t * 5));
  });
  layer(c, cam, 1.3, () => sbDrops(c, t, -200, 1800, 200, 1500, 20));
  shade(c, .45);
}
// ---- 2. setup: Cuba, the radio, the heat ---------------------------------------------------------------------------------------
function sbMap(c, t, d, T) {
  const cam = mmCam(t, T, d, [640, 1080, 1.25, 0], [[1.2, [840, 1260, 1.7, 0], .9]]);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#0c3050'], [1, '#06182c']]); c.fillRect(-400, -300, 1900, 2500);
  layer(c, cam, 1, () => {
    for (let x = -400; x < 1500; x += 90) line(c, [[x, -300], [x, 2200]], '#1a4a6a', 2, .35, false); for (let y = -300; y < 2200; y += 90) line(c, [[-400, y], [1500, y]], '#1a4a6a', 2, .35, false);
    const land = pts => cel(c, smooth(pts), { base: '#c8bc8c', shade: '#8a7e56', light: [-.5, -.8], depth: 12, lw: 6 });
    land([[-200, 200], [120, 160], [300, 260], [330, 500], [230, 760], [100, 900], [-200, 900]]);
    land([[330, 1080], [620, 1000], [900, 1040], [1020, 1100], [880, 1150], [620, 1130], [380, 1150]]);
    land([[760, 1600], [1200, 1540], [1500, 1660], [1500, 2000], [700, 2000]]);
    c.fillStyle = '#e8e0c8'; c.font = '700 50px Courier New, monospace'; c.textAlign = 'center'; c.fillText('CUBA', 660, 1100); c.fillText('USA', 40, 560);
    for (let k = 0; k < 3; k++) { const u = (t * .5 + k * .33) % 1; c.strokeStyle = `rgba(255,80,60,${.7 * (1 - u)})`; c.lineWidth = 5; c.beginPath(); c.arc(840, 1260, 20 + u * 200, 0, TAU); c.stroke(); }
    cel(c, circle(840, 1260, 22), { base: '#ff5a3a', shade: '#8a2010', light: [-.5, -.8], depth: 4, lw: 4 }); glow(c, 840, 1260, 160, '255,80,60', .6);
    const a = easeOut(seg(t, 1.25 - .1, 1.25 + .3)); if (a > 0) { c.globalAlpha = a; c.fillStyle = '#ffc04d'; c.font = '700 56px Courier New, monospace'; c.fillText('B-59', 840, 1340); c.globalAlpha = 1; }
    for (let i = 0; i < 6; i++) { const an = i * 1.05 + .3, x = 840 + Math.cos(an) * 330, y = 1260 + Math.sin(an) * 230; if (Math.abs(x - 660) < 140 && y < 1180 && y > 1020) continue; fill(c, poly([[x - 26, y], [x + 26, y], [x, y - 44]]), '#4a8aff', .9); }
  });
  shade(c, .34);
}
function sbRadio(c, t, d, T) {
  const cam = mmCam(t, T, d, [300, 960, 1.3, 0], [['Moscow', [800, 960, 1.45, 0], .8]]);
  sbShake(c, t, 1.2, () => { sbRoom(c, t, { alarm: .35, co2: .4, gauges: false });
    layer(c, cam, 1, () => {
      sbCU(c, t, { x: 300, y: 830, s: 1.45, mode: 'sit', outfit: 'sbSail0', face: 1 });
      cel(c, box(620, 700, 440, 400, 16), { base: '#3a4a50', shade: '#161e22', light: [-.5, -.8], depth: 18, lw: 8 });
      cel(c, circle(730, 800, 64), { base: '#c8c4b0', shade: '#7a7666', light: [-.5, -.8], depth: 8, lw: 6 }); line(c, [[730, 800], [730 + Math.cos(t * .4) * 42, 800 + Math.sin(t * .4) * 42]], '#2a0e0a', 6, 1, false);
      for (let i = 0; i < 14; i++) { const x = 830 + i * 16, h = 10 + Math.abs(Math.sin(t * 24 + i * 1.7)) * 46 * (.5 + hash(i)); line(c, [[x, 800 - h], [x, 800 + h]], '#9affc0', 5, .8, false); }
      const m = easeOut(seg(t, T.at('Moscow') - .2, T.at('Moscow') + .3)); if (m > 0) { c.save(); c.globalAlpha = m; c.fillStyle = '#ff5a3a'; c.font = '700 44px Courier New, monospace'; c.textAlign = 'center'; c.fillText('MOSCOW', 840, 980); c.fillText('NO SIGNAL', 840, 1034); c.restore(); }
    }); });
  shade(c, .4);
}
function sbHeat(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1000, 1.0, 0], [['foul', [540, 480, 1.7, 0], .45], ['heat', [1090, 1000, 1.5, 0], .55], ['brutal', [1090, 960, 1.9, 0], .45]]);
  const co2 = ease(seg(t, T.at('air') - .2, T.at('foul') + .4));
  sbRoom(c, t, { alarm: .45, co2: .3 + co2 * .6 });
  layer(c, cam, 1, () => {
    for (let i = 0; i < 3; i++) { const x = SBX[i]; sbFig(c, x, 1590, 1.0, 'wipe', ['sbSail0', 'sbSail1', 'sbSail2'][i], { ph: i + 1, t }); sbDrops(c, t, x - 60, x + 60, 800, 1500, 6); }
    const th = easeOut(seg(t, T.at('heat') - .3, T.at('brutal') + .4)); cel(c, box(1060, 700, 70, 520, 30), { base: '#e8e8e0', shade: '#a0a098', light: [-.5, -.8], depth: 8, lw: 6 }); fill(c, box(1078, 1210 - th * 440, 34, th * 440 + 4), '#e8402a'); fill(c, circle(1095, 1232, 36), '#e8402a');
    c.fillStyle = '#ffd890'; c.font = '700 50px Courier New, monospace'; c.textAlign = 'center'; c.fillText(Math.round(30 + th * 24) + '°C', 1095, 660);
  });
  layer(c, cam, 1.3, () => { sbDrops(c, t, -100, 1200, 200, 1500, 22); });
  shade(c, .38);
}
// ---- 3. the destroyers ---------------------------------------------------------------------------------------------------------------
function sbDestroyerDraw(g) {
  cel(g, smooth([[-760, -80], [-640, 40], [680, 50], [820, -120], [600, -100], [-600, -90]]), { base: '#566272', shade: '#1e2838', light: [-.5, -.8], depth: 20, lw: 8 });
  cel(g, box(-240, -270, 420, 190, 10), { base: '#66748a', shade: '#243046', light: [-.5, -.8], depth: 12, lw: 7 }); cel(g, box(-120, -380, 200, 110, 8), { base: '#66748a', shade: '#243046', light: [-.5, -.8], depth: 8, lw: 6 });
  line(g, [[-20, -380], [-20, -560]], '#243046', 12, 1, false); line(g, [[-90, -520], [50, -520]], '#243046', 8, 1, false);
  cel(g, box(420, -190, 150, 80, 8), { base: '#66748a', shade: '#243046', light: [-.5, -.8], depth: 6, lw: 5 }); line(g, [[560, -170], [690, -210]], '#243046', 12, 1, false);
  cel(g, box(-560, -170, 110, 70, 8), { base: '#66748a', shade: '#243046', light: [-.5, -.8], depth: 6, lw: 5 });
  for (let i = 0; i < 8; i++) fill(g, circle(-500 + i * 130, -40, 9), '#141c28'); fill(g, box(-80, -140, 18, 16), '#ffcf78');
  line(g, [[-560, -170], [-560, -340]], '#243046', 6, 1, false); cel(g, box(-560, -340, 70, 44, 3), { base: '#e8e8f0', shade: '#a8a8b8', light: [-.5, -.8], depth: 3, lw: 3 }); fill(g, box(-560, -340, 70, 12), '#c83a3a'); fill(g, box(-560, -326, 70, 12), '#ffffff'); fill(g, box(-560, -312, 70, 14), '#3a5aa8');
  fill(g, box(-1500, 40, 3200, 200), '#0c1830', .5);
}
function sbDestroyer(c, t, d, T) {
  const xAt = tt => lerp(-300, 700, clamp(tt / d)), dr = T.at('drop');
  const cam = p3cam(t, mmKeys(T, d, [1500, 4, xAt(0), 150, 800, 40], [['drop', [1150, 3, xAt(dr) - 280, 160, 800, 14], 1.0], [d - .05, [1250, 5, xAt(d) - 280, 140, 800, -20], d * .5]]));
  const W3 = mmBegin(c, t, cam, { sky: 'night', sunAz: -.3, mist: .2 });
  const x = xAt(t);
  W3.prop(x, 800, g => sbDestroyerDraw(g), .62);
  for (let i = 0; i < 4; i++) { const t0 = dr + i * .32, u = t - t0; if (u > 0) { const bx = x - 380 - u * 70 + i * 20, by = Math.max(0, 70 - u * 200); if (u < .5) W3.prop(bx, 780 - u * 6, g => { cel(g, circle(0, -30, 44), { base: '#4a5060', shade: '#1a2030', light: [-.5, -.8], depth: 6, lw: 5 }); }, .52, by); else { const e = u - .5; if (e < 1.6) { const p = p3(cam, bx - 80, 0, 780); W3.items.push({ z: p.zc, fn: () => { if (p.zc < P3.NEAR) return; const h = Math.sin(clamp(e / 1.2) * Math.PI * .5) * 520 * p.k, a = 1 - e / 1.6; fill(c, box(p.x - 60 * p.k, p.y - h, 120 * p.k, h), '#e8f4fc', .8 * a); fill(c, circle(p.x, p.y - h, 100 * p.k * (.6 + e * .3)), '#f4fbff', .7 * a); if (e < .2) glow(c, p.x, p.y - 60 * p.k, 500 * p.k, '255,240,200', 1 - e / .2); } }); } } } }
  mmEnd(W3);
}
function sbFear(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1000, 1.0, 0], [[d - .05, [540, 960, 1.25, 0], d * .8]]);
  sbShake(c, t, 1.6 + Math.max(0, Math.sin(t * 7)) * 2, () => { sbRoom(c, t, { alarm: .6, co2: .6 });
    layer(c, cam, 1, () => { for (let i = 0; i < 3; i++) sbFig(c, SBX[i], 1590, 1.0, 'up', ['sbSail0', 'sbSail1', 'sbSail2'][i], { ph: i + 1, t }); });
    layer(c, cam, 1.3, () => sbDrops(c, t, -100, 1200, 100, 1500, 18)); });
  shade(c, .36);
}
function sbFaceCU(c, t, d, T) {
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#3a0c0c'], [1, '#0a0304']]); c.fillRect(0, 0, W, H);
  const u = t / d, pulse = .5 + .5 * Math.sin(t * 5); glow(c, 540, 700, 900, '255,60,40', .25 * pulse);
  sbShake(c, t, 2.2, () => { sbCU(c, t, { x: 540, y: 820, s: 3.9 + u * .4, mode: 'up', outfit: 'sbSail0', face: -1, tilt: -.07, po: { ph: 1 } }); sbDrops(c, t, 300, 900, 300, 1500, 12); });
  shade(c, .45);
}
// ---- 4. the blast ------------------------------------------------------------------------------------------------------------------
function sbBlast(c, t, d, T) {
  const ex = T.at('Explosions'), fail = T.at('fail'), fa = T.at('faint'), cam = mmCam(t, T, d, [540, 1000, 1.0, 0], [['fail', [540, 1000, 1.15, .015], .6], ['faint', [240, 1250, 1.5, -.02], .7]]);
  const hits = [ex, ex + .5, ex + 1.0], k = Math.max(...hits.map(h => Math.max(0, 1 - Math.abs(t - h - .05) * 5))), dark = ease(seg(t, fail - .1, fail + .2));
  sbShake(c, t, 2 + k * 14, () => { sbRoom(c, t, { alarm: dark > 0 ? .9 : .5, co2: .8 });
    layer(c, cam, 1, () => { sbFig(c, 840, 1590, 1.0, 'up', 'sbSail1', { ph: 1, t }); sbFig(c, 540, 1590, 1.0, 'wipe', 'sbSail2', { ph: 2, t });
      const f = ease(seg(t, fa - .1, fa + .5)); if (f < .02) sbFig(c, 240, 1590, 1.0, 'wipe', 'sbSail0', { ph: 3, t }); else { c.save(); c.translate(240, 1560); mmLying(c, 30 * f, 0, .8, 'sbSail0', { rot: -.2 }); c.restore(); } });
    layer(c, cam, 1.3, () => { sbDrops(c, t, -100, 1200, 100, 1500, 24); for (let i = 0; i < 20; i++) fill(c, box(hash(i) * 1100, ((t * 400 * k * 3 + hash(i + 3) * 1500) % 1600), 10, 10), '#8a9aa0', .7 * Math.min(1, k * 3)); }); });
  fill(c, box(-50, -50, 1200, 2100), '#ffffff', k * .55); fill(c, box(-50, -50, 1200, 2100), '#02030a', dark * .7);
  shade(c, .4);
}
// ---- 5. the vote ------------------------------------------------------------------------------------------------------------------------
function sbCaptain(c, t, d, T) {
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#3a0a0a'], [1, '#0a0304']]); c.fillRect(0, 0, W, H);
  const u = t / d, die = T.at('die'), pulse = .5 + .5 * Math.sin(t * 6); glow(c, 540, 600, 1000, '255,60,40', .3 * pulse);
  sbShake(c, t, 1.4, () => sbCU(c, t, { x: 540 + Math.sin(t * 7) * 6, y: 850, s: lerp(3.6, 4.3, easeOut(u)), mode: 'shout', outfit: 'sbCap', face: 1, tilt: lerp(0, .12, seg(t, die, d)), po: { ph: 1 } }));
  familyTag(c, t - .2, 'CAPTAIN SAVITSKY', 'Screaming', '#d94a3a', 200);
  shade(c, .45);
}
function sbThree(c, t, d, T) {
  const two = T.at('Two'), yes = T.at('yes'), cam = mmCam(t, T, d, [540, 1000, 1.0, 0], [['agree', [540, 1000, 1.15, 0], .8], ['Two', [240, 1000, 1.7, 0], .5], ['yes', [540, 1000, 1.7, 0], .4]]);
  sbRoom(c, t, { alarm: .6, co2: .8 });
  layer(c, cam, 1, () => {
    cel(c, box(60, 1330, 960, 36, 8), { base: '#5a6a70', shade: '#242e32', light: [-.5, -.8], depth: 10, lw: 6 }); cel(c, box(90, 1366, 900, 160, 4), { base: '#2a3438', shade: '#10181a', light: [-.5, -.8], depth: 8, lw: 5 });
    const y1 = seg(t, two - .1, two + .4), y2 = seg(t, yes - .1, yes + .3);
    sbFig(c, SBX[0], 1590, 1.05, y1 > 0 ? 'slam' : 'shout', 'sbCap', { ph: 1, t }); sbFig(c, SBX[1], 1590, 1.05, y2 > 0 ? 'slam' : 'argue', 'sbPol', { ph: 2, t, face: -1 }); sbFig(c, SBX[2], 1590, 1.05, 'arms', 'sbArk', { ph: 3, t, face: -1 });
  });
  layer(c, cam, 1.3, () => sbDrops(c, t, -100, 1200, 100, 1500, 14));
  shade(c, .4);
}
// ---- 6. the man who said no ------------------------------------------------------------------------------------------------------------------
function sbArk1(c, t, d, T) {
  const cam = mmCam(t, T, d, [540, 1000, 1.0, 0], [['Vasili', [840, 960, 1.55, 0], .9], [d - .05, [840, 940, 1.9, 0], d * .4]]);
  sbRoom(c, t, { alarm: .5, co2: .8 });
  layer(c, cam, 1, () => { sbFig(c, SBX[0], 1590, 1.05, 'shout', 'sbCap', { ph: 1, t }); sbFig(c, SBX[1], 1590, 1.05, 'slam', 'sbPol', { ph: 2, t, face: -1 }); sbFig(c, SBX[2], 1590, 1.05, 'arms', 'sbArk', { ph: 3, t, face: -1, cool: true }); glow(c, SBX[2], 900, 380, '200,220,255', .28 * seg(t, T.at('Vasili') - .3, T.at('Vasili') + .4)); });
  shade(c, .4);
  familyTag(c, t - T.at('Vasili') + .3, 'VASILI ARKHIPOV', 'Flotilla chief of staff', '#8fb0ff', 200);
}
function sbNoCU(c, t, d, T) {
  const no = T.at('no'), u = easeOut(seg(t, 0, d)), a = seg(t, no - .15, no + .15);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#0e1626'], [1, '#04060c']]); c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(540, 760, 20, 540, 760, 1100); g.addColorStop(0, 'rgba(160,190,255,.4)'); g.addColorStop(1, 'rgba(160,190,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  sbCU(c, t, { x: 540, y: 880, s: lerp(3.9, 4.6, u), mode: 'arms', outfit: 'sbArk', face: -1, cool: true, tilt: -.03 });
  if (a > 0) { c.save(); c.globalAlpha = a; c.fillStyle = '#ffffff'; c.font = '900 240px Anton'; c.textAlign = 'center'; c.fillText('NO.', 540, 300 + (1 - a) * 30); c.restore(); }
  shade(c, .42);
}
function sbHours(c, t, d, T) {
  const gv = T.at('gives'), cam = mmCam(t, T, d, [540, 1000, 1.1, 0], [['hours', [540, 520, 1.5, 0], .8], ['until', [540, 1000, 1.25, 0], .7], ['gives', [400, 980, 1.7, 0], .6]]);
  sbRoom(c, t, { alarm: .5, co2: .8, gauges: false });
  layer(c, cam, 1, () => {
    const hrs = (t - T.at('hours')) * 3;
    cel(c, circle(540, 400, 150), { base: '#e8e4d0', shade: '#9a9680', light: [-.5, -.8], depth: 10, lw: 8 }); for (let k = 0; k < 12; k++) { const a = k * .5236; line(c, [[540 + Math.cos(a) * 126, 400 + Math.sin(a) * 126], [540 + Math.cos(a) * 140, 400 + Math.sin(a) * 140]], '#1a1a1a', 5, 1, false); }
    line(c, [[540, 400], [540 + Math.cos(hrs * .12) * 80, 400 + Math.sin(hrs * .12) * 80]], '#1a1a1a', 10, 1, false); line(c, [[540, 400], [540 + Math.cos(hrs * 1.4) * 112, 400 + Math.sin(hrs * 1.4) * 112]], '#1a1a1a', 6, 1, false);
    const sl = ease(seg(t, gv - .2, gv + .6));
    c.save(); c.translate(0, sl * 40); sbFig(c, 400, 1590, 1.1, sl > 0.4 ? 'tired' : 'slam', 'sbCap', { ph: 1, t }); c.restore();
    sbFig(c, 700, 1590, 1.1, 'arms', 'sbArk', { ph: 3, t, face: -1, cool: true });
  });
  layer(c, cam, 1.3, () => sbDrops(c, t, -100, 1200, 100, 1500, 14));
  shade(c, .4);
}
// ---- 7. home -----------------------------------------------------------------------------------------------------------------------------------
function sbSurface(c, t, d, T) {
  const k = ease(seg(t, 0, d * .5)), sx = tt => lerp(0, 700, seg(tt, d * .35, d));
  const cam = p3cam(t, mmKeys(T, d, [1200, 3, sx(0), 120, 800, 30], [[d - .05, [1400, 5, sx(d), 130, 800, 6], d * .95]]));
  const W3 = mmBegin(c, t, cam, { sky: 'dawn', sunAz: .15, sunUp: .1, mist: .1 });
  W3.prop(sx(t), 800, g => { g.translate(0, (1 - k) * 160); mmSubDraw(g, t, { wake: k > .8 }); }, .7);
  W3.prop(-500, 1500, g => sbDestroyerDraw(g), .5); W3.prop(1500, 1900, g => { g.scale(-1, 1); sbDestroyerDraw(g); }, .5);
  mmEnd(W3);
}
function sbEnd(c, t, d, T) {
  const sx = tt => 900 + tt * 40;
  const cam = p3cam(t, mmKeys(T, d, [1300, 4, sx(0), 160, 800, 12], [[d, [2300, 20, sx(d), 200, 900, -4], d]]));
  const W3 = mmBegin(c, t, cam, { sky: 'dawn', sunAz: .15, sunUp: .12 + t / d * .1, mist: .1 });
  W3.prop(sx(t), 800, g => mmSubDraw(g, t), .7);
  mmEnd(W3);
  c.fillStyle = vgrad(c, 1180, 1920, [[0, 'rgba(4,6,14,0)'], [.35, 'rgba(4,6,14,.82)'], [1, 'rgba(4,6,14,.7)']]); c.fillRect(0, 1180, W, 740);
  endCard(c, t, d, T);
}
{
  const amb = (T, d, g = .08) => [['wash', 0, g, 0, d], ['rise', 0, .06, 0, d]];
  Object.assign(SHOT_LIBRARY, {
    sbDeep: { draw: sbDeep, cues: (T, d) => [['wash', 0, .1, 0, d], ['splash', .3, .05], ['rise', T.at('submarine'), .08, 0, d - T.at('submarine')], ['heart', T.at('attack'), .12, 0, 1.4]] },
    sbTorpedo: { draw: sbTorpedo, cues: (T, d) => [['clunk', .3, .14], ['creak', .5, .08], ['thud', T.at('torpedo'), .2], ['heart', 0, .1, 0, d]] },
    sbMap: { draw: sbMap, cues: (T, d) => [['wash', 0, .08, 0, d], ['shimmer', T.at('Cuba'), .1], ['rise', 0, .05, 0, d]] },
    sbRadio: { draw: sbRadio, cues: (T, d) => [['crackle', 0, .12, 0, d], ['wash', 0, .08, 0, d]] },
    sbHeat: { draw: sbHeat, cues: (T, d) => [['wash', 0, .1, 0, d], ['drip', .3, .1], ['drip', .9, .1], ['drip', 1.5, .1], ['rise', 0, .06, 0, d], ['heart', T.at('heat'), .1, 0, 1.4]] },
    sbDestroyer: { draw: sbDestroyer, cues: (T, d) => [['wash', 0, .1, 0, d], ['thunder', T.at('drop') + .5 + .0, .16], ['thunder', T.at('drop') + .85, .16], ['thunder', T.at('drop') + 1.2, .16], ['splash', T.at('drop') + .1, .1], ['rise', 0, .05, 0, d]] },
    sbFear: { draw: sbFear, cues: (T, d) => [['wash', 0, .1, 0, d], ['thunder', .2, .1], ['creak', .6, .1], ['heart', 0.2, .12, 0, 1.2]] },
    sbFaceCU: { draw: sbFaceCU, cues: (T, d) => [['heart', 0, .14, 0, d], ['thud', .5, .1]] },
    sbBlast: { draw: sbBlast, cues: (T, d) => [['thunder', T.at('Explosions'), .24], ['thunder', T.at('Explosions') + .5, .2], ['thunder', T.at('Explosions') + 1.0, .2], ['clunk', T.at('fail'), .16], ['thud', T.at('faint') + .2, .16], ['wash', 0, .08, 0, d]] },
    sbCaptain: { draw: sbCaptain, cues: (T, d) => [['thud', T.at('screams'), .2], ['hit', T.at('die'), .14], ['wash', 0, .08, 0, d], ['heart', 0, .1, 0, d]] },
    sbThree: { draw: sbThree, cues: (T, d) => [['thud', T.at('Two') + .2, .18], ['thud', T.at('say') + .2, .18], ['wash', 0, .08, 0, d], ['heart', 0, .1, 0, d]] },
    sbArk1: { draw: sbArk1, cues: (T, d) => [['wash', 0, .06, 0, d], ['shimmer', T.at('Vasili'), .12], ['heart', 0, .1, 0, d]] },
    sbNoCU: { draw: sbNoCU, cues: (T, d) => [['hit', T.at('no'), .3], ['rise', 0, .06, 0, d]] },
    sbHours: { draw: sbHours, cues: (T, d) => [['scratch', T.at('hours'), .08, 0, 1.2], ['wash', 0, .08, 0, d], ['heart', 0, .1, 0, d]] },
    sbSurface: { draw: sbSurface, cues: (T, d) => [['splash', .2, .14], ['wash', 0, .1, 0, d], ['rise', 0, .06, 0, d], ['birds', d * .5, .08, 0, d * .5]] },
    sbEnd: { draw: sbEnd, endCard: true, cues: (T, d) => [['wash', 0, .08, 0, d], ['hit', T.at(T.p.after), .22], ['shimmer', .5, .1], ['birds', 0, .08, 0, d]] }
  });
}
