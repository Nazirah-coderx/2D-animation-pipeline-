// 47 Ronin, directed cut: wide, overhead and tracking shots. The camera tells the story;
// close-ups are kept for the few moments that need them. Violence is staged as silhouette,
// shadow and steel flash, never shown.
'use strict';
Object.assign(OUTFITS, {
  rnKiraO: rnFolk(['#5a2a6a', '#2a1236'], { sash: '#d9c890', hair: ['#9a9aa0', '#5c5c64'] }),
  rnGuard: rnFolk(['#6a2a24', '#341412'], { sash: '#1c1c22' })
});

function rnBlade(c, x, y, th, len, flash = 0) {
  const ex = x + Math.cos(th) * len, ey = y + Math.sin(th) * len, bx = x + Math.cos(th) * len * .16, by = y + Math.sin(th) * len * .16;
  line(c, [[x, y], [bx, by]], '#1a1210', 13, 1, false);
  line(c, [[bx, by], [ex, ey]], '#3a4048', 11, 1, false);
  line(c, [[bx, by], [ex, ey]], '#eef3f8', 6, 1, false);
  if (flash > 0) glow(c, ex, ey, 150 * flash + 40, '210,235,255', .55 * flash);
}
// a swordsman mid-duel. a is the swing, -1 (low) to 1 (high)
function rnDuelist(c, t, x, y, s, outfit, facing, a, look, sword = true) {
  puppet(c, x, y, s, { hip: [20, -346], lean: .24, footF: [150, -36, 0], footB: [-112, -36, 0], handF: [156, -392 - a * 150], handB: [112, -384 - a * 140], head: { open: .9, mouth: .2, brow: .4, rot: .05 * a } }, outfit, look, facing);
  const th = lerp(.35, 1.75, (a + 1) / 2), ang = facing > 0 ? -th : Math.PI + th;
  if (sword) rnBlade(c, x + facing * s * 156, y + s * (-392 - a * 150), ang, 300 * s);
  return [x + facing * s * 156 + Math.cos(ang) * 300 * s, y + s * (-392 - a * 150) + Math.sin(ang) * 300 * s];
}
function rnTop(c, x, y, r, coat, ang = 0, lantern = false) {
  c.save(); c.translate(x, y); c.rotate(ang);
  fill(c, oval(3, 4, r * 1.5, r * .9), '#000000', .25);
  cel(c, oval(0, 0, r * 1.35, r * .8), { base: coat[0], shade: coat[1], light: [-.5, -.8], depth: 4, lw: 2.5 });
  cel(c, circle(0, -r * .1, r * .62), { base: '#e0b08a', shade: '#a8705a', light: [-.5, -.8], depth: 3, lw: 2.5 });
  fill(c, circle(0, -r * .15, r * .5), '#14100f'); fill(c, circle(0, -r * .5, r * .22), '#14100f');
  c.restore();
  if (lantern) glow(c, x, y, r * 6, '255,150,70', .35);
}
const RN_COAT = [['#2c3a5a', '#141c30'], ['#4a3a30', '#241a14'], ['#3a4a3a', '#1c261c']];
const RN_RED = ['#6a2a24', '#341412'];

// ---- the palace hall: a mock, a snap, a drawn blade --------------------------------
function rnHall(c, t, d, T) {
  const cam = camKeys(t, [[0, 520, 1120, 1.16], [d * .6, 800, 1120, 1.12], [d, 1000, 1100, 1.3]]);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#2a1608'], [1, '#0e0804']]); c.fillRect(0, 0, W, H);
  layer(c, cam, .5, () => { for (let x = -400; x < 2400; x += 360) { cel(c, box(x, 380, 330, 760, 6), { base: '#caa24c', shade: '#8a6a20', light: [-.5, -.8], depth: 14, lw: 5 }); roPine(c, x + 165, 1060, .5, ['#3a5a3a', '#1c3220'], [-.5, -.8]); } });
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, 1120, 2000, [[0, '#8a6a3a'], [1, '#2e200e']]); c.fillRect(-1200, 1120, 4400, 1300);
    for (let x = -600; x < 2400; x += 300) line(c, [[x, 1120], [x - 220, 2100]], '#4a3418', 5, .6, false);
    for (const x of [-100, 560, 1220, 1880]) cel(c, box(x, 200, 90, 940, 6), { base: '#4a2a14', shade: '#20100a', light: [-.5, -.8], depth: 20, lw: 6 });
    for (const x of [300, 960, 1600]) rnLantern(c, x, 560, 1.0, true);
    // attendants kneel along the wall
    roSil(c, '#150c06', g => { for (let i = 0; i < 6; i++) puppet(g, 100 + i * 320, 1330, .5, { hip: [0, -150], lean: .08, footF: [196, -36, 0], footB: [150, -40, 0], handF: [150, -262], handB: [100, -250], head: { rot: .1 } }, 'rnRonin', RN_LOOK, 1); });
    const mock = Math.sin(t * 5) * .5 + .5, lunge = ease(seg(t, d * .62, d * .88)), at = d * .74;
    const kx = 900 + lunge * 220;
    puppet(c, kx, 1560, .98, { hip: [0, -380 + Math.sin(t * 3) * 4], handF: [90 + mock * 80, -430 - mock * 40], handB: [-40, -310], lean: .05 - lunge * .3, footF: [52 + lunge * 60, -36, 0], footB: [-58, -36, 0], head: { smile: .6 * (1 - lunge), smirk: 1 - lunge, mouth: .15 + .1 * mock, open: .5, rot: .05, worry: lunge, sweat: lunge } }, 'rnKiraO', RN_LOOK, -1);
    const ax = 420 + lunge * 300, ph = seg(t, d * .5, d * .62);
    puppet(c, ax, 1560, .98, { hip: [0, -380], lean: .08 + lunge * .4, footF: [52 + lunge * 100, -36, 0], footB: [-58 - lunge * 40, -36, 0], handF: [100 + lunge * 120, -330 - lunge * 120], handB: [20, -320], head: { frown: .4 + ph * .6, squint: .2 + ph * .5, brow: -.3, sweat: ph, mouth: .1 } }, 'rnLord', RN_LOOK, 1);
    if (lunge > .1) rnBlade(c, ax + 100 + lunge * 120 + 50, 1560 - 330 - lunge * 120, -.7 + lunge * .5, 330, 1);
    const f = Math.max(0, 1 - Math.abs(t - at) * 5); if (f > 0) fill(c, box(-400, 0, 3000, 2200), '#ffffff', .55 * f);
  });
  shade(c, .32);
  familyTag(c, t - .1, 'KIRA', 'The court official', '#ffc04d', 300);
}

// ---- Oishi plays the fool ------------------------------------------------------------
function rnTavern(c, t, d, T) {
  const cam = camKeys(t, [[0, 420, 1180, 1.28], [d, 700, 1100, 1.0]]);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#3a1608'], [1, '#100604']]); c.fillRect(0, 0, W, H);
  layer(c, cam, .5, () => { for (let x = -300; x < 2300; x += 400) { cel(c, box(x, 300, 360, 840, 6), { base: '#6a3c20', shade: '#321a0c', light: [-.5, -.8], depth: 16, lw: 5 }); for (let i = 1; i < 4; i++) line(c, [[x + i * 90, 306], [x + i * 90, 1134]], '#321a0c', 5, .6, false); } for (const x of [100, 700, 1300, 1900]) rnLantern(c, x, 560, 1.2, true); });
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, 1120, 2000, [[0, '#7a4a28'], [1, '#2a160a']]); c.fillRect(-1200, 1120, 4400, 1300);
    cel(c, box(120, 1360, 1500, 90, 10), { base: '#5a3418', shade: '#26140a', light: [-.5, -.8], depth: 20, lw: 6 });
    for (const x of [200, 560, 920, 1280, 1560]) cel(c, box(x, 1440, 50, 160, 6), { base: '#3a2010', shade: '#18100a', light: [-.5, -.8], depth: 10, lw: 5 });
    // laughing patrons, dark against the lanterns
    roSil(c, '#1a0a06', g => { for (const [x, ph] of [[-80, 0], [1300, 1.2], [1560, 2.1]]) puppet(g, x, 1640, .86, { hip: [0, -380], lean: -.06 + Math.sin(t * 9 + ph) * .05, handF: [60, -330], handB: [-60, -320], head: { mouth: .5 * Math.abs(Math.sin(t * 8 + ph)), rot: Math.sin(t * 4 + ph) * .14, brow: .5 } }, 'rnRonin2', RN_LOOK, ph > 1 ? -1 : 1); });
    const sway = Math.sin(t * 2.2) * .07, k = (Math.sin(t * 3.1) + 1) / 2;
    puppet(c, 760, 1520, 1.0, Object.assign({}, sitPose(t, 0, { smile: .8, open: .45, mouth: .2, blush: 1, rot: sway, lx: Math.sin(t * 1.4) * .4 }), { handF: [190 + k * 20, -330 - k * 100], lean: .12 + sway }), 'rnRonin', RN_LOOK, -1);
    cel(c, box(420, 1330, 86, 70, 8), { base: '#e8e0d0', shade: '#a8a090', light: [-.5, -.8], depth: 10, lw: 4 });
    cel(c, smooth([[900, 1360, 1], [960, 1360, 1], [976, 1300], [940, 1210], [920, 1210], [884, 1300]]), { base: '#3a4a6a', shade: '#1a2438', light: [-.5, -.8], depth: 12, lw: 5 });
    glow(c, 700, 1300, 520, '255,150,70', .22 * flicker(FILM_T));
  });
  lensMotes(c, t, '255,190,120', 10, .3);
  shade(c, .34);
  familyTag(c, t - .1, 'ŌISHI', 'Leader of the 47', '#ffc04d', 300);
}

// ---- the mansion from above -----------------------------------------------------------
function rnRoof(c, x, y, w, h, snow = .5) {
  cel(c, box(x, y, w, h, 8), { base: '#3a3c4c', shade: '#1a1c28', light: [-.5, -.8], depth: 12, lw: 5 });
  for (let i = 1; i < 12; i++) line(c, [[x + 8, y + h * i / 12], [x + w - 8, y + h * i / 12]], '#1a1c28', 3, .5, false);
  line(c, [[x + 8, y + h / 2], [x + w - 8, y + h / 2]], '#12141c', 10, .9, false);
  fill(c, box(x + 4, y + 4, w - 8, h * snow * .6), '#e8eef4', .55);
}
function rnOverRaid(c, t, d, T) {
  const mode = T.p.mode || 'approach';
  const cam = mode === 'approach' ? camKeys(t, [[0, 540, 1560, .62, -.1], [d, 540, 1150, 1.05, .04]]) : camKeys(t, [[0, 540, 640, 1.0, .06], [d * .6, 560, 900, 1.2, 0], [d, 540, 1000, 1.5, -.04]]);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#a8b8cc'], [1, '#5a6a84']]); c.fillRect(0, 0, W, H);
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, -400, 2600, [[0, '#dfe8f0'], [1, '#8a9ab2']]); c.fillRect(-900, -600, 2900, 3400);
    for (let i = 0; i < 60; i++) fill(c, oval(-500 + hash(i) * 2100, -200 + hash(i + 7) * 2600, 20 + hash(i + 3) * 60, 10 + hash(i + 5) * 20), '#ffffff', .6);
    // path to the gate
    fill(c, box(470, 1180, 140, 1500), '#aab6c8', .8);
    // outer wall
    const wall = '#5a5448'; fill(c, box(140, 350, 800, 36), wall); fill(c, box(140, 1190, 330, 36), wall); fill(c, box(610, 1190, 330, 36), wall); fill(c, box(140, 350, 36, 876), wall); fill(c, box(904, 350, 36, 876), wall);
    fill(c, box(140, 346, 800, 12), '#f2f6fa', .8); fill(c, box(140, 1186, 330, 12), '#f2f6fa', .8); fill(c, box(610, 1186, 330, 12), '#f2f6fa', .8);
    const open = mode === 'approach' ? ease(seg(t, d * .7, d)) : 1;
    cel(c, box(470 - open * 40, 1184, 70, 44, 4), { base: '#6a3c20', shade: '#321a0c', light: [-.5, -.8], depth: 8, lw: 4 }); cel(c, box(540 + open * 40, 1184, 70, 44, 4), { base: '#6a3c20', shade: '#321a0c', light: [-.5, -.8], depth: 8, lw: 4 });
    // courtyard
    fill(c, box(176, 386, 728, 800), '#e8eef4'); for (let i = 0; i < 18; i++) fill(c, oval(220 + hash(i) * 640, 780 + hash(i + 4) * 380, 30 + hash(i) * 50, 14), '#cdd8e4', .8);
    cel(c, circle(540, 980, 54), { base: '#6a6a72', shade: '#3a3a44', light: [-.5, -.8], depth: 6, lw: 4 }); fill(c, circle(540, 980, 36), '#12141c');
    for (const [x, y] of [[250, 1090], [830, 1100], [260, 800], [820, 810]]) { fill(c, circle(x, y, 44), '#2c4438'); fill(c, circle(x - 6, y - 6, 34), '#3c5a48'); fill(c, circle(x - 8, y - 10, 26), '#e8eef4', .8); }
    if (mode === 'approach') {
      rnRoof(c, 240, 420, 600, 300); rnRoof(c, 180, 420, 90, 420); rnRoof(c, 810, 420, 90, 420);
      // the column files up the path, then splits at the gate
      const adv = ease(seg(t, 0, d)) * 520;
      for (let i = 0; i < 47; i++) { const yy = 1800 - adv + i * 46, side = yy < 1180 ? (i % 2 ? 1 : -1) : 0, x = 540 + side * Math.min(1, (1180 - yy) / 300) * 60; rnTop(c, x, yy, 17, RN_COAT[i % 3], -Math.PI / 2 + side * .2, i % 4 === 0); }
    } else {
      // roofs lift away: a floor plan of rooms, torches searching
      const rooms = [[240, 420, 300, 150], [560, 420, 280, 150], [240, 590, 200, 130], [460, 590, 380, 130], [180, 420, 60, 300], [840, 420, 60, 300]];
      rooms.forEach(([x, y, w, h], i) => { cel(c, box(x, y, w, h, 4), { base: '#d8c490', shade: '#a89860', light: [-.5, -.8], depth: 6, lw: 4 }); for (let k = 1; k < 4; k++) line(c, [[x + w * k / 4, y + 4], [x + w * k / 4, y + h - 4]], '#8a7a48', 3, .6, false); });
      const path = [[1000, 1200], [540, 1230], [540, 1050], [380, 690], [700, 480], [540, 760], [540, 940]];
      for (let i = 0; i < 9; i++) { const u = (t * .45 + i * .11) % 1, seg_ = Math.min(path.length - 2, Math.floor(u * (path.length - 1))), f = u * (path.length - 1) - seg_, a = path[seg_], b = path[seg_ + 1], x = lerp(a[0], b[0], f) + (hash(i) - .5) * 70, y = lerp(a[1], b[1], f) + (hash(i + 2) - .5) * 70; rnTop(c, x, y, 17, RN_COAT[i % 3], Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, true); }
      if (t > d * .7) { rnTop(c, 520, 770, 18, ['#5a2a6a', '#2a1236'], .4); glow(c, 520, 770, 180, '255,110,70', .3 * ease(seg(t, d * .7, d))); }
    }
  });
  rnSnow(c, t, 50, .6);
  shade(c, .28);
  chip(c, roPop(t, .15), mode === 'approach' ? 'THEY STORM THE MANSION' : 'ROOM BY ROOM', '#ff6a4c', 300, mode === 'approach' ? 82 : 100);
}

// ---- the fight: steel and silhouettes -----------------------------------------------------
function rnFight(c, t, d, T) {
  const win = T.p.mode === 'b';
  const cam = win ? camKeys(t, [[0, 820, 1360, 1.2], [d, 820, 1010, .86]]) : camKeys(t, [[0, 360, 1150, 1.1], [d, 1250, 1150, 1.1]]);
  rnScene(c, cam, t, { mood: 'night', hz: 1150, stars: .7, moon: [860, 330, 44], cloud: '30,44,76', snow: true }, m => {
    for (const x of [60, 760, 1480]) rnLantern(c, x, 1250, .9, true);
    for (let k = 0; k < 3; k++) {
      const rx = 300 + k * 520 + (k % 2) * 30, y = 1520 + (k % 2) * 110, s = .86 + (k % 2) * .1, ph = t * 6 + k * 1.7;
      if (!win) {
        const ar = Math.sin(ph), ag = Math.sin(ph + Math.PI);
        rnDuelist(c, t, rx, y, s, ['rnRonin', 'rnRonin2', 'rnRonin3', 'rnRonin'][k], 1, ar, m.look);
        rnDuelist(c, t, rx + 250 * s, y, s, 'rnGuard', -1, ag, m.look);
        const sp = Math.pow(Math.max(0, Math.cos(ph)), 10); if (sp > .02) { glow(c, rx + 130 * s, y - 470 * s, 190, '255,240,200', sp); fill(c, circle(rx + 130 * s, y - 470 * s, 18 * sp), '#ffffff', sp); }
      } else {
        const fall = ease(seg(t, k * .1, .5 + k * .1));
        c.save(); c.translate(rx + 300 * s, y); c.rotate(1.5 * fall); c.translate(-(rx + 300 * s), -y); puppet(c, rx + 300 * s, y, s, { hip: [0, -380], lean: -.1, footF: [52, -36, 0], footB: [-58, -36, 0], handF: [60, -320], handB: [-60, -320], head: { open: .4, worry: 1 } }, 'rnGuard', m.look, -1); c.restore();
        const ar = lerp(.1, .95, easeOut(seg(t, .3 + k * .1, .9 + k * .1)));
        rnDuelist(c, t, rx, y, s, ['rnRonin', 'rnRonin2', 'rnRonin3', 'rnRonin'][k], 1, ar, m.look);
      }
    }
  });
  shade(c, .34);
  if (!win) chip(c, roPop(t, .12), 'STEEL IN THE SNOW', '#ff6a4c', 290, 96);
}
function rnFightOver(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 1000, 1.0, -.2], [d, 540, 960, 1.4, .12]]);
  c.fillStyle = '#9aa8be'; c.fillRect(0, 0, W, H);
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, 0, 2000, [[0, '#dfe8f0'], [1, '#8a9ab2']]); c.fillRect(-900, -700, 2900, 3500);
    for (let i = 0; i < 40; i++) fill(c, oval(-400 + hash(i) * 1900, -100 + hash(i + 7) * 2300, 30 + hash(i) * 50, 12 + hash(i + 3) * 16), '#f4f8fc', .7);
    for (const [x, y] of [[100, 300], [980, 420], [60, 1600], [1010, 1520]]) { fill(c, circle(x, y, 60), '#2c4438'); fill(c, circle(x - 8, y - 8, 46), '#e8eef4', .8); }
    for (let i = 0; i < 12; i++) {
      const cx = 230 + hash(i) * 620, cy = 560 + hash(i + 3) * 800, a0 = hash(i + 9) * 6, ph = t * 6 + i * 1.3, fall = ease(seg(t, 1 + (i % 8) * .22, 1.6 + (i % 8) * .22)) * (t > d * .55 ? 1 : 0);
      const ra = a0 + Math.sin(t * .8 + i) * .5, dx = Math.cos(ra) * 58, dy = Math.sin(ra) * 58;
      rnTop(c, cx - dx, cy - dy, 28, RN_COAT[i % 3], ra + Math.PI / 2);
      if (!fall) rnTop(c, cx + dx, cy + dy, 28, RN_RED, ra - Math.PI / 2);
      else { fill(c, oval(cx + dx, cy + dy, 30, 14), RN_RED[1], .7); }
      const sw = Math.sin(ph) * .9; rnBlade(c, cx - dx, cy - dy, ra + sw, 120, 0); if (!fall) rnBlade(c, cx + dx, cy + dy, ra + Math.PI - sw * .8, 110, 0);
      const sp = Math.pow(Math.max(0, Math.cos(ph)), 10); if (!fall && sp > .02) glow(c, cx, cy, 130, '255,240,200', sp);
    }
  });
  rnSnow(c, t, 40, .6, 1.2);
  shade(c, .3);
}

// ---- the offer, then the shadow ---------------------------------------------------------------
function rnOffer2(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 1180, 1.0, -.03], [d, 540, 1230, 1.34, .02]]);
  rnScene(c, cam, t, { mood: 'night', hz: 1120, stars: .8, moon: [220, 320, 46], cloud: '30,44,76', snow: true }, m => {
    rnShoji(c, 80, 560, 280, 540, .5); rnShoji(c, 720, 560, 280, 540, .5);
    for (const x of [200, 540, 880]) rnLantern(c, x, 1330, .85, true);
    // the ring of ronin around the well
    roSil(c, '#070a14', g => { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = 540 + Math.cos(a) * 440, y = 1560 + Math.sin(a) * 110; puppet(g, x, y, .66 + (Math.sin(a) + 1) * .12, { hip: [0, -380], handF: [40, -310], handB: [-40, -310], head: { rot: .05 } }, 'rnRonin', RN_LOOK, x < 540 ? 1 : -1); } });
    const kneel = ease(seg(t, .1, .8));
    puppet(c, 540, 1590, 1.0, { hip: [0, lerp(-380, -150, kneel)], lean: .1 + kneel * .3, footF: [lerp(52, 196, kneel), -36, 0], footB: [lerp(-58, 150, kneel), -40, 0], handF: [lerp(60, 150, kneel), lerp(-320, -262, kneel)], handB: [100, -250], head: { worry: 1, sweat: 1, mouth: .1, rot: .1, ly: .5 } }, 'rnKiraO', m.look, 1);
    const ox = lerp(1100, 900, ease(seg(t, 0, .9)));
    puppet(c, ox, 1600, 1.04, { hip: [0, -384], handF: [150, -330], handB: [120, -320], head: { frown: .6, squint: .3, brow: -.2 } }, 'rnRonin', m.look, -1);
    cel(c, box(ox - 170, 1300, 150, 14, 4), { base: '#6a1c1c', shade: '#321010', light: [-.5, -.8], depth: 6, lw: 3 }); line(c, [[ox - 160, 1294], [ox - 40, 1294]], '#e8eef4', 7, 1, false);
  });
  shade(c, .36);
  chip(c, roPop(t, .12), 'AN HONORABLE DEATH', '#ffc04d', 290, 90);
}
function rnShadow(c, t, d, T) {
  const at = Math.min(d - .55, Math.max(.9, d * .5)), k = seg(t, at, at + .1), cut = seg(t, at + .08, at + .6);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#0a0e1c'], [1, '#04060c']]); c.fillRect(0, 0, W, H);
  rnSnow(c, t, 60, .5, 1);
  const cam = camKeys(t, [[0, 540, 1000, 1.0], [d, 540, 960, 1.22]]);
  layer(c, cam, 1, () => {
    // a lit paper screen, with two shadows behind it
    cel(c, box(120, 420, 840, 1100, 10), { base: '#f2dca8', shade: '#c8a868', light: [-.5, -.8], depth: 12, lw: 9 });
    glow(c, 540, 1000, 900, '255,170,80', .35 * flicker(FILM_T));
    c.save(); c.beginPath(); c.rect(130, 430, 820, 1080); c.clip();
    for (let i = 1; i < 4; i++) line(c, [[120 + 210 * i, 420], [120 + 210 * i, 1520]], '#3a2416', 9, .9, false); for (let j = 1; j < 6; j++) line(c, [[120, 420 + 183 * j], [960, 420 + 183 * j]], '#3a2416', 9, .9, false);
    c.globalAlpha = .92;
    roSil(c, '#2a140a', g => {
      puppet(g, 330, 1520, 1.28, { hip: [0, -150], lean: .5, footF: [196, -36, 0], footB: [150, -40, 0], handF: [150, -230], handB: [100, -220], head: { rot: .5 } }, 'rnKiraO', RN_LOOK, 1);
      const up = 1 - ease(seg(t, .15, .8)), down = ease(k);
      puppet(g, 780, 1520, 1.3, { hip: [0, -380], lean: -.08 + down * .28, footF: [60, -36, 0], footB: [-58, -36, 0], handF: [lerp(40,180,down), t > at ? -330 : -600 + Math.sin(t * 3) * 10], handB: [lerp(0,140,down), t > at ? -310 : -580], head: { rot: .05 } }, 'rnRonin', RN_LOOK, -1);
      const bx = 780 - 1.3 * (t > at ? 260 : 60), by = 1520 + 1.3 * (t > at ? -330 : -600);
      rnBlade(g, bx, by, t > at ? Math.PI - .15 : Math.PI + 1.25, 330, 0);
    });
    c.restore();
  });
  if (k > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#ffffff'; c.lineCap = 'round'; c.lineWidth = 46 * (1 - k * .5); c.globalAlpha = 1 - cut; c.beginPath(); c.moveTo(900, 560 + k * 100); c.lineTo(lerp(900, 120, easeOut(k)), lerp(560, 1160, easeOut(k))); c.stroke(); c.restore(); }
  fill(c, box(0, 0, W, H), '#ffffff', .85 * (k > .3 ? 1 - seg(t, at + .05, at + .35) : 0));
  fill(c, box(0, 0, W, H), '#000000', .75 * ease(cut));
}

// ---- the graves from above ----------------------------------------------------------------------
function rnOverGraves(c, t, d, T) {
  const cam = camKeys(t, [[0, 540, 840, 1.9, .05], [d, 540, 1000, .8, -.06]]);
  c.fillStyle = '#9aa8be'; c.fillRect(0, 0, W, H);
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, -300, 2300, [[0, '#e8eef4'], [1, '#9aaabe']]); c.fillRect(-900, -700, 2900, 3500);
    fill(c, box(30, 150, 1020, 24), '#5a5448'); fill(c, box(30, 1750, 420, 24), '#5a5448'); fill(c, box(640, 1750, 410, 24), '#5a5448'); fill(c, box(30, 150, 24, 1620), '#5a5448'); fill(c, box(1026, 150, 24, 1620), '#5a5448');
    fill(c, box(500, 300, 80, 1500), '#c4d0de', .8);
    // the lord's tomb, then the 47 stones in rows
    cel(c, box(450, 360, 180, 140, 10), { base: '#7a7a84', shade: '#4a4a54', light: [-.5, -.8], depth: 14, lw: 5 }); glow(c, 540, 430, 220, '255,170,80', .3 * flicker(FILM_T));
    let n = 0;
    for (let r = 0; r < 6; r++) for (let q = 0; q < 8 && n < 47; q++, n++) { const x = 130 + q * 112 + (q > 3 ? 90 : 0), y = 620 + r * 190; cel(c, box(x, y, 66, 100, 14), { base: '#8a8a96', shade: '#4e4e5a', light: [-.5, -.8], depth: 10, lw: 4 }); fill(c, box(x + 4, y + 4, 58, 26, 8), '#f4f8fc', .8); if (n % 3 === 0) glow(c, x + 33, y + 118, 60, '255,150,70', .3); }
    // visitors with lanterns file in through the gate
    for (let i = 0; i < 14; i++) { const u = ((t * .12 + i * .07) % 1), y = lerp(1900, 520, u), x = 540 + Math.sin(u * 6 + i) * 18 + (i % 2 ? 28 : -28); rnTop(c, x, y, 17, RN_COAT[i % 3], -Math.PI / 2, i % 3 === 0); }
  });
  rnSnow(c, t, 50, .6);
  shade(c, .3);
}

// ---- the act: a wife sent away, a stranger who spits ---------------------------------------
Object.assign(OUTFITS, { rnWife: rnFolk(['#8a3a5a', '#4a1a30'], { sash: '#e8d8a0' }) });
function rnFarewell(c, t, d, T) {
  const cam = camKeys(t, [[0, 520, 1180, 1.25], [d, 1000, 1160, 1.05]]);
  rnScene(c, cam, t, { mood: 'night', hz: 1140, stars: .6, moon: [860, 320, 44], cloud: '30,44,76', snow: true }, m => {
    rnShoji(c, -160, 640, 420, 500, .6); cel(c, box(-200, 560, 620, 40, 6), { base: '#2a1a12', shade: '#120a06', light: [-.5, -.8], depth: 10, lw: 5 });
    for (const x of [180, 700, 1220]) rnLantern(c, x, 1260, .8, true);
    glow(c, 90, 1000, 520, '255,190,110', .3);
    // he stands in the doorway with his back to her
    puppet(c, 200, 1600, 1.0, { hip: [0, -380], handF: [-20, -310], handB: [-60, -300], head: { rot: .15, ly: .4, worry: .6, mouth: .05 } }, 'rnRonin', m.look, -1);
    const wx = 420 + ease(seg(t, .1, d)) * 760;
    gWalker(c, t, wx, 1620, .92, 'rnWife', 0, m.look, 1, { handF: [90, -300] });
    cel(c, circle(wx + 86, 1620 - 270, 40), { base: '#c8b89a', shade: '#8a7a5a', light: [-.5, -.8], depth: 6, lw: 4 });
    fill(c, box(wx + 60, 1620 - 300, 52, 6), '#6a1c1c');
  });
  lensMotes(c, t, '255,200,150', 8, .25);
  shade(c, .34);
  chip(c, roPop(t, .12), 'HE SENDS HIS WIFE AWAY', '#ffc04d', 290, 82);
}
function rnSpit(c, t, d, T) {
  const cam = camKeys(t, [[0, 700, 1180, 1.0], [d, 560, 1400, 1.45]]);
  const at = d * .38;
  rnScene(c, cam, t, { mood: 'night', hz: 1160, stars: .6, moon: [200, 300, 40], cloud: '30,44,76', snow: true }, m => {
    rnEdoRow(c, 1160, { seed: 9, s: .86, look: m.look, lit: .7 });
    for (const x of [140, 700, 1180]) rnLantern(c, x, 1260, .8, true);
    const lean = ease(seg(t, at - .35, at - .05)) * (1 - ease(seg(t, at + .1, at + .5)));
    // the drunk, slumped against a barrel, flask in his lap
    cel(c, box(330, 1470, 150, 200, 24), { base: '#6a4a2a', shade: '#2e1c0e', light: [-.5, -.8], depth: 12, lw: 5 });
    puppet(c, 560, 1640, .96, Object.assign({}, sitPose(t, 0, { open: .15, mouth: .12, smile: .6, blush: 1, rot: .3 + Math.sin(t * 1.4) * .04, ly: .5 }), { lean: .2 }), 'rnRonin', m.look, 1);
    cel(c, smooth([[700, 1640, 1], [740, 1640, 1], [750, 1600], [724, 1560], [716, 1560], [690, 1600]]), { base: '#3a4a6a', shade: '#1a2438', light: [-.5, -.8], depth: 8, lw: 4 });
    // the passer-by: stops, glares, leans in, spits
    const px = lerp(1180, 900, ease(seg(t, 0, at - .35)));
    gWalker(c, t, px, 1560, 1.05, 'rnRonin3', 0, m.look, -1, { lean: .02 + lean * .2 });
    if (t > at - .02 && t < at + .55) { const u = (t - at) / .5, sx = lerp(px - 70, 640, u), sy = lerp(1560 - 580, 1380, u) - Math.sin(u * Math.PI) * 60; fill(c, circle(sx, sy, 9), '#e8f2ff', 1 - Math.max(0, u - .9) * 10); }
  });
  shade(c, .34);
  if (t > d * .55) chip(c, roPop(t, d * .55), 'HE DOES NOTHING', '#ff6a4c', 290, 94);
}

Object.assign(SHOT_LIBRARY, {
  rnHall: { draw: rnHall, cues: (T, d) => [['rise', 0, .06, 0, d], ['step', .2, .08], ['scratch', d * .72, .1, 0, .3], ['hit', d * .74, .3], ['shimmer', d * .74, .12]] },
  rnTavern: { draw: rnTavern, cues: (T, d) => [['crackle', 0, .05, 0, d], ['clunk', .8, .1], ['pour', 1.6, .07, 0, 1]] },
  rnOverRaid: { draw: rnOverRaid, cues: (T, d) => [['step', .15, .1], ['step', .5, .1], ['step', .85, .1], ['wash', 0, .05, 0, d]] },
  rnFight: { draw: rnFight, cues: (T, d) => T.p.mode === 'b' ? [['whoosh', .1, .12], ['thud', .4, .16], ['thud', .8, .12], ['wash', 0, .05, 0, d]] : [['hit', .1, .3], ['whoosh', .28, .12], ['hit', .42, .3], ['hit', .8, .26], ['whoosh', 1.0, .12], ['hit', 1.2, .3]] },
  rnFightOver: { draw: rnFightOver, cues: (T, d) => [['hit', .1, .26], ['hit', .45, .3], ['whoosh', .6, .12], ['hit', .9, .28], ['thud', d * .6, .16], ['thud', d * .75, .14]] },
  rnOffer2: { draw: rnOffer2, cues: (T, d) => [['rise', 0, .06, 0, d], ['step', .3, .09], ['clunk', .9, .12]] },
  rnShadow: { draw: rnShadow, cues: (T, d) => { const at = Math.min(d - .55, Math.max(.9, d * .5)); return [['heart', 0, .14, 0, Math.max(.4, at - .1)], ['whoosh', at - .06, .18], ['hit', at, .34], ['wash', at + .1, .08, 0, 1.2]]; } },
  rnFarewell: { draw: rnFarewell, cues: (T, d) => [['step', .3, .09], ['step', .8, .09], ['wind', 0, .05, 0, d]].filter(x => x[0] !== 'wind') },
  rnSpit: { draw: rnSpit, cues: (T, d) => [['step', .2, .09], ['step', .6, .09], ['splash', d * .38 + .35, .1], ['heart', d * .6, .12, 0, Math.max(.5, d * .35)]] },
  rnOverGraves: { draw: rnOverGraves, cues: (T, d) => [['wash', 0, .05, 0, d], ['shimmer', .3, .09], ['birds', .2, .04, .3, 1.2]] }
});
