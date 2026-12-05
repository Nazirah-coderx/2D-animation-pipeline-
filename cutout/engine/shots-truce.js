// The Christmas Truce of 1914. Directed in a small 3D camera: overhead shots that curve down to
// eye level, and soldiers who walk straight toward the lens. Close-ups only where the story needs a face.
'use strict';
Object.assign(CAST, {
  tommyA: { skin: ['#e8b896', '#bb7c60', '#7e4a38'], hair: ['#5a3a22', '#241408'], style: 'crop', cap: ['#767048', '#3d3a22'], moustache: 'trim', iris: ['#4a6a8a', '#142030'], jaw: .2, coat: ['#767048', '#3d3a22'], stubble: true, phase: .3 },
  tommyB: { skin: ['#f0c4a4', '#c88468', '#8a5242'], hair: ['#a8502a', '#5a2a14'], style: 'crop', cap: ['#767048', '#3d3a22'], iris: ['#5a7a5a', '#142014'], jaw: -.2, coat: ['#767048', '#3d3a22'], phase: 1.1 },
  fritzA: { skin: ['#ecc4a0', '#c28a68', '#8a5642'], hair: ['#c8a868', '#7a6030'], style: 'crop', pickel: true, moustache: 'walrus', iris: ['#5a86a8', '#162634'], jaw: .45, coat: ['#626c76', '#2c333b'], stubble: true, wrinkles: true, phase: .7 },
  fritzB: { skin: ['#f2cdb0', '#cc9272', '#8e5a46'], hair: ['#7a5a34', '#34240e'], style: 'crop', pickel: true, iris: ['#6a8a6a', '#162216'], jaw: -.1, coat: ['#626c76', '#2c333b'], phase: 1.8 },
  general: { skin: ['#ecc4a2', '#c48a70', '#8a5444'], hair: ['#bcbcc0', '#6a6a72'], style: 'crop', cap: ['#4a5a3a', '#222c1a'], brow: '#9a9aa0', moustache: 'walrus', iris: ['#5a4a38', '#1c1208'], jaw: .3, coat: ['#4a5a3a', '#222c1a'], wrinkles: true, phase: 1.4 }
});
const TR_UNI = {
  brit: { coat: ['#767048', '#3d3a22'], trouser: ['#6a6440', '#38341e'], who: ['tommyA', 'tommyB'], cap: '#767048', pickel: false },
  ger: { coat: ['#626c76', '#2c333b'], trouser: ['#58626c', '#282e36'], who: ['fritzA', 'fritzB'], cap: '#33343c', pickel: true },
  gen: { coat: ['#4a5a3a', '#222c1a'], trouser: ['#3a4a30', '#1c2616'], who: ['general', 'general'], cap: '#4a5a3a', pickel: false }
};
const TR_LOOK = { key: '255,196,130', rim: '120,160,255', side: -1 };
const TR_SNOW = '#c4cfe2', TR_MUD = '#3a2a22', TR_BAG = ['#8a7c60', '#6a5e46', '#4a4030'];

// ---- a front-facing soldier: feet at the origin, about 390 units tall --------------------
// ---- the world ---------------------------------------------------------------------------------
// o: { trees: 0..1 candles lit, flares, snow, actors:[...], extra:(items)=>{}, mood }
// ---- shots --------------------------------------------------------------------------------------
// 1. from straight overhead, the camera curves down to eye level behind the line
function trFaceCold(c, t, d, T) {
  efBokeh(c, t, '#0a1230', '#1c2c52', '120,160,255', 7, 18);
  const u = t / d;
  faceCU(c, t, 540 + Math.sin(t * 22) * 2, 1010, lerp(1.5, 1.7, u), 'tommyA', { open: .8, mouth: .1 + .1 * Math.max(0, Math.sin(t * 2.6)), worry: .5, brow: -.1, tilt: Math.sin(t * 17) * .006, blush: .5 }, TR_LOOK);
  for (let i = 0; i < 6; i++) { const q = ((t * .5 + i / 6) % 1); fill(c, circle(560 + Math.sin(q * 5 + i) * 30, 1160 - q * 320, 16 + q * 60), '#e8f0ff', .35 * (1 - q)); }
  rnSnow(c, t, 70, .8, 1.3);
  shade(c, .34);
}
function trSingFace(c, t, d, T) {
  efBokeh(c, t, '#1a1208', '#3a2610', '255,176,80', 11, 30);
  const m = Math.max(0, Math.sin(t * 7)) * .35 + .3;
  faceCU(c, t, 540, 1020, lerp(1.5, 1.66, t / d), 'fritzA', { open: .9, mouth: m, brow: .2, worry: .3, ly: -.2, lx: .15 }, { key: '255,176,80', rim: '255,200,120', side: -1 });
  glow(c, 540, 700, 700, '255,170,70', .16);
  rnSnow(c, t, 40, .6);
  shade(c, .3);
  chip(c, roPop(t, .12), 'SILENT NIGHT · IN GERMAN', '#ffc04d', 300, 74);
}
function trSignCU(c, t, d, T) {
  efBokeh(c, t, '#0a1230', '#1c2c52', '255,180,100', 4, 20);
  const s = lerp(1.0, 1.12, t / d), p = roPop(t, .05);
  c.save(); c.translate(540, 920); c.rotate(-.03 + Math.sin(t * 1.5) * .008); c.scale(s * (.9 + .1 * p), s * (.9 + .1 * p));
  cel(c, box(-420, -300, 840, 600, 18), { base: '#e8dcb8', shade: '#b8a878', light: [-.7, -.7], depth: 26, lw: 10, drop: 14 });
  c.strokeStyle = '#8a7848'; c.lineWidth = 6; c.strokeRect(-380, -260, 760, 520);
  c.fillStyle = '#2a1c10'; c.textAlign = 'center'; c.font = '700 118px Impact, sans-serif'; c.fillText('YOU NO FIGHT', 0, -20); c.fillText('WE NO FIGHT', 0, 120);
  c.restore();
  handCU(c, 190, 1480, -.2, 1.0, 'grip', { sleeve: ['#626c76', '#2c333b'], t });
  handCU(c, 890, 1500, .2, 1.0, 'grip', { sleeve: ['#626c76', '#2c333b'], t, mirror: true });
  rnSnow(c, t, 50, .8);
  shade(c, .3);
}
// 5. overhead to eye level again, as the two lines walk out toward each other
function trHands(c, t, d, T) {
  efBokeh(c, t, '#10182c', '#2a3452', '255,190,110', 8, 24);
  const u = ease(seg(t, 0, .45)), sh = Math.sin(t * 10) * 14 * (1 - ease(seg(t, d * .65, d))), yy = 900 + sh;
  const sk = ['#e8b896', '#bb7c60'], L = { light: [-.7, -.6] };
  // two forearms close in from the corners
  for (const side of [-1, 1]) {
    const cx = 540 + side * lerp(560, 130, u), col = side < 0 ? ['#767048', '#3d3a22'] : ['#626c76', '#2c333b'];
    c.save(); c.translate(cx, yy + 60); c.rotate(side * -.3);
    cel(c, smooth([[-130, 700, 1], [130, 700, 1], [110, 0], [-110, 0]]), { base: col[0], shade: col[1], ...L, depth: 22, lw: 7 });
    cel(c, box(-122, -40, 244, 80, 14), { base: '#f1ece0', shade: '#b8b2a2', ...L, depth: 8, lw: 5 });
    c.restore();
  }
  // the clasp: the German hand over the British
  c.save(); c.translate(540, 0);
  cel(c, smooth([[-210, yy - 70, 1], [20, yy - 120], [210, yy - 60, 1], [230, yy + 90], [30, yy + 130], [-200, yy + 80]]), { base: sk[0], shade: sk[1], ...L, depth: 26, lw: 8 });
  for (let i = 0; i < 4; i++) cel(c, box(40 + i * 8, yy - 100 + i * 52, 250 - i * 14, 50, 25), { base: sk[0], shade: sk[1], ...L, depth: 8, lw: 6 });
  cel(c, box(-210, yy - 150, 330, 62, 31), { base: sk[0], shade: sk[1], ...L, depth: 10, lw: 7 });
  c.restore();
  rnSnow(c, t, 50, .8);
  shade(c, .3);
  chip(c, roPop(t, .15), 'ENEMIES SHAKE HANDS', '#ffc04d', 300, 82);
}
function trTrade(c, t, d, T) {
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#3a2a1a'], [1, '#1a1008']]); c.fillRect(0, 0, W, H);
  glow(c, 540, 900, 900, '255,170,70', .2);
  cel(c, box(60, 760, 960, 700, 20), { base: '#7a5a34', shade: '#3a2814', light: [-.6, -.7], depth: 30, lw: 8 });
  for (let i = 1; i < 5; i++) line(c, [[60, 760 + i * 140], [1020, 760 + i * 140]], '#3a2814', 5, .5, false);
  const items = [['cig', 'cigarettes', 220, 1060, -1], ['choc', 'chocolate', 540, 1160, 1], ['photo', 'photos', 860, 1020, -1]];
  for (const [k, w, x, y, dir] of items) {
    const at = T.at(w), u = easeOut(seg(t, at - .1, at + .35)); if (u <= 0) continue;
    c.save(); c.translate(x + dir * (1 - u) * 600, y - (1 - u) * 50); c.rotate(dir * (1 - u) * .5 + (k === 'cig' ? -.1 : k === 'choc' ? .08 : .06));
    if (k === 'cig') { cel(c, box(-120, -80, 240, 160, 10), { base: '#e8e0cc', shade: '#a89c80', light: [-.6, -.7], depth: 14, lw: 6 }); fill(c, box(-120, -20, 240, 50, 0), '#b02a2a'); c.fillStyle = '#2a1c10'; c.font = '700 40px Impact'; c.textAlign = 'center'; c.fillText('CIGARETTES', 0, 20); }
    if (k === 'choc') { cel(c, box(-130, -90, 260, 180, 10), { base: '#5a2a14', shade: '#2a1208', light: [-.6, -.7], depth: 14, lw: 6 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) line(c, [[-130 + (i + 1) * 65, -90], [-130 + (i + 1) * 65, 90]], '#2a1208', 4, .8, false); line(c, [[-130, 0], [130, 0]], '#2a1208', 4, .8, false); fill(c, box(-130, -90, 90, 180, 10), '#c8a84a', .9); }
    if (k === 'photo') { cel(c, box(-120, -150, 240, 300, 6), { base: '#f2ead8', shade: '#c8bca0', light: [-.6, -.7], depth: 10, lw: 5 }); fill(c, box(-96, -126, 192, 190, 2), '#8a98b8'); fill(c, poly([[-96, 20], [96, 20], [96, 64], [-96, 64]]), '#dfe8f0'); cel(c, box(-50, -50, 100, 70, 2), { base: '#8a5a3a', shade: '#4a2a18', light: [-.6, -.7], depth: 8, lw: 3 }); fill(c, poly([[-62, -50], [0, -96], [62, -50]]), '#5a3a2a'); fill(c, box(-10, -30, 20, 50, 0), '#ffd070'); fill(c, circle(-76, 40, 12), '#d8a080'); fill(c, circle(76, 40, 12), '#d8a080'); }
    c.restore();
  }
  rnSnow(c, t, 30, .5);
  shade(c, .3);
  chip(c, roPop(t, .15), 'GIFTS FROM HOME', '#ffc04d', 300, 88);
}
// 7. pull up and away: both sides burying the dead, side by side
function trGeneral(c, t, d, T) {
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#2a1810'], [1, '#0c0806']]); c.fillRect(0, 0, W, H);
  cel(c, box(120, 260, 840, 600, 6), { base: '#cbb78a', shade: '#8a7a52', light: [-.6, -.7], depth: 16, lw: 8 });
  for (let i = 0; i < 6; i++) line(c, [[160 + i * 140, 300 + (i % 3) * 20], [220 + i * 130, 780 - (i % 2) * 40]], '#8a3a2a', 5, .6);
  line(c, [[180, 640], [540, 520], [900, 600]], '#2a4a7a', 6, .7); glow(c, 540, 700, 900, '255,170,70', .2);
  faceCU(c, t, 540, 1180, lerp(1.2, 1.34, t / d), 'general', { open: .9, frown: .6, squint: .25, brow: -.3, ly: .3 }, { key: '255,170,70', rim: '120,150,220', side: -1 });
  cel(c, box(-40, 1520, 1160, 480, 0), { base: '#4a2c16', shade: '#1e1008', light: [-.6, -.7], depth: 30, lw: 8 });
  chip(c, roPop(t, .12), 'THEN THE GENERALS HEAR', '#ff6a4c', 300, 80);
  shade(c, .3);
}
function trOrderCU(c, t, d, T) {
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#3a2412'], [1, '#150c06']]); c.fillRect(0, 0, W, H);
  const p = roPop(t, .05), s = lerp(1.0, 1.1, t / d);
  c.save(); c.translate(540, 940); c.rotate(-.02); c.scale(s * (.92 + .08 * p), s * (.92 + .08 * p));
  cel(c, box(-420, -520, 840, 1040, 8), { base: '#efe6cc', shade: '#c4b48c', light: [-.6, -.7], depth: 24, lw: 8, drop: 16 });
  c.fillStyle = '#2a2016'; c.textAlign = 'center'; c.font = '700 64px Courier New, monospace';
  ['ORDER OF THE DAY', '', 'NO CONTACT', 'WITH THE ENEMY.', '', 'THIS MUST NOT', 'HAPPEN AGAIN.'].forEach((l, i) => c.fillText(l, 0, -380 + i * 96));
  const st = easeOut(seg(t, d * .5, d * .5 + .25)); if (st > 0) { c.save(); c.translate(40, 330); c.rotate(-.18); c.scale((2 - st) * .85, (2 - st) * .85); c.globalAlpha = st; c.strokeStyle = '#b02a2a'; c.lineWidth = 12; c.strokeRect(-220, -70, 440, 140); c.fillStyle = '#b02a2a'; c.font = '700 110px Impact'; c.fillText('FORBIDDEN', 0, 38); c.restore(); }
  c.restore();
  glow(c, 540, 300, 900, '255,170,70', .16);
  shade(c, .3);
}
Object.assign(SHOT_LIBRARY, {
  trFaceCold: { draw: trFaceCold, cues: (T, d) => [['wash', 0, .08, 0, d], ['heart', .3, .1, 0, 1.4]] },
  trSingFace: { draw: trSingFace, cues: (T, d) => [['rise', 0, .07, 0, d], ['shimmer', .2, .08]] },
  trSignCU: { draw: trSignCU, cues: (T, d) => [['thud', .05, .16], ['heart', .3, .1, 0, 1.4]] },
  trHands: { draw: trHands, cues: (T, d) => [['thud', .4, .14], ['shimmer', .5, .1]] },
  trTrade: { draw: trTrade, cues: (T, d) => [['wood', T.at('cigarettes'), .1], ['wood', T.at('chocolate'), .1], ['shimmer', T.at('photos'), .1]] },
  trGeneral: { draw: trGeneral, cues: (T, d) => [['rise', 0, .06, 0, d], ['heart', .3, .1, 0, 1.2]] },
  trOrderCU: { draw: trOrderCU, cues: (T, d) => [['thud', d * .5 + .1, .3], ['scratch', 0, .06, 0, .4]] },
});
