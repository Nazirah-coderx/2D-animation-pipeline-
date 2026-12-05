// Psychology set (modern interiors) built on the cutout puppet rig, with 2.5D depth
// layers and large acting faces. All characters are invented.
'use strict';
{
const FLOOR = 1430;
const wear = (coat, extra) => Object.assign({
  coat, legs: ['#34384a', '#1e2130'], boot: ['#e8e2d6', '#a39c8e'], cap: null, hair: ['#2b1c17', '#140d0b'],
  scarf: null, style: 'shirt', beard: null, skin: ['#b87a55', '#85503a'], eye: '#3a2214'
}, extra);
Object.assign(OUTFITS, {
  sam: wear(['#3f7f8c', '#245058']),
  samTee: wear(['#d9733f', '#984820']),
  amy: wear(['#8a5f9e', '#5a3b6a'], { woman: true, hair: ['#4a2a1a', '#24140c'], skin: ['#d39a76', '#a4664f'] }),
  ben: wear(['#5b78c7', '#384d88'], { beard: 'short', skin: ['#8a563a', '#5e3826'] }),
  cleo: wear(['#c4553a', '#83321f'], { woman: true }),
  dan: wear(['#6b8f4e', '#43602f'], { glasses: true, skin: ['#d39a76', '#a4664f'], hair: ['#8a5a32', '#52331b'] })
});
CAST.sam = { skin: ['#b87a55', '#85503a', '#5e3426'], hair: ['#2b1c17', '#140d0b'], style: 'crop', hat: null, cap: null, brow: '#1c110d', iris: ['#9a6a3c', '#3a2010'], jaw: 0, moustache: null, glasses: false, coat: ['#3f7f8c', '#245058'], tie: null };

const LOOK = { light: [-.7, -.7], rim: '#ffd9a0', rimW: 5, drop: 8 };
const ROOMS = {
  party: ['#3a2c4c', '#6d4558', '#3a2418', '#ffc878'],
  study: ['#1f3b46', '#3f6a6a', '#33261c', '#fff0c4'],
  night: ['#0b0d1a', '#1c1c34', '#120f16', '#9fb8ff']
};
// back wall, window and lamps sit on their own depth layers and are softly out of focus
function room(c, cam, t, kind) {
  const [top, low, wood, lamp] = ROOMS[kind];
  layer(c, cam, .25, () => { c.fillStyle = vgrad(c, -300, FLOOR, [[0, top], [1, low]]); c.fillRect(-900, -900, 2900, 3800); });
  softLayer(c, cam, .45, 5, g => {
    for (const x of [70, 700]) {
      cel(g, box(x, 520, 310, 430, 10), { base: '#16243c', shade: '#0b1222', light: [-.7, -.7], depth: 20 });
      for (let i = 0; i < 14; i++) fill(g, circle(x + 30 + hash(i + x) * 250, 700 + hash(i * 3 + x) * 220, 5), '#ffd48a', .7);
      line(g, [[x + 155, 520], [x + 155, 950]], '#8a6a52', 14, 1, false); line(g, [[x, 730], [x + 310, 730]], '#8a6a52', 14, 1, false);
    }
    for (let i = 0; i < 15; i++) { const x = -80 + i * 90, y = 340 + Math.sin(i / 14 * Math.PI * 3) * 50; fill(g, circle(x, y, 11), lamp); glow(g, x, y, 70, '255,200,120', .35 + noise(t * 2 + i) * .15); }
    cel(g, box(380, 1010, 300, 330, 12), { base: wood, shade: '#140c08', light: [-.7, -.7], depth: 24 });
  });
  layer(c, cam, 1, () => {
    c.fillStyle = vgrad(c, FLOOR - 90, 2300, [[0, wood], [1, '#0d0806']]); c.fillRect(-900, FLOOR - 90, 2900, 1600);
    for (let i = 0; i < 12; i++) line(c, [[-900, FLOOR - 60 + i * i * 7], [2000, FLOOR - 60 + i * i * 7]], '#000000', 3, .25, false);
  });
}
const shadow = (c, x, y, w) => fill(c, oval(x, y - 4, w, w * .14), '#050302', .4);
function figure(c, t, x, y, s, outfit, facing, pose = {}, head = {}) {
  shadow(c, x, y, 150 * s);
  puppet(c, x, y, s, Object.assign({ calm: true, head: Object.assign(idle(t, x * .01), head) }, pose), outfit, LOOK, facing);
}
function cup(c, x, y, rot, s = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  cel(c, poly([[-30, -44], [30, -44], [21, 40], [-21, 40]]), { base: '#e0574f', shade: '#8f2c28', ...LOOK, depth: 12, lw: 4 });
  fill(c, box(-30, -48, 60, 10, 4), '#f6efe0'); c.restore();
}
function puddle(c, x, y, u) {
  if (u <= 0) return;
  const k = easeOut(u);
  cel(c, smooth([[x - 150 * k, y], [x - 50 * k, y - 24 * k], [x + 70 * k, y - 14 * k], [x + 160 * k, y + 8], [x + 30 * k, y + 28 * k], [x - 90 * k, y + 20 * k]]), { base: '#7a2f2a', shade: '#4a1a18', rim: '#e8907a', light: [-.7, -.7], depth: 8, lw: 3 });
  const a = seg(u, 0, .8);
  if (a < 1) for (let i = 0; i < 14; i++) fill(c, circle(x + (hash(i) - .5) * 400 * a, y - (200 + hash(i + 3) * 300) * 4 * a * (1 - a), 8), '#b8493c');
}
function spot(c, x, y, a, w = 260) {
  if (a <= 0) return;
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = a;
  c.fillStyle = vgrad(c, -100, y, [[0, 'rgba(255,230,170,.34)'], [1, 'rgba(255,230,170,.10)']]);
  c.fill(poly([[x - 50, -200], [x + 50, -200], [x + w, y], [x - w, y]]));
  fill(c, oval(x, y, w, w * .16), '#ffe6aa', .22); c.restore();
}
const pop = (t, at) => easeOut(seg(t, at, at + .3));
const label = (c, t, at, text, color = '#ffc04d', y = 300, size = 100) => chip(c, pop(t, at), text, color, y, size);
const CROWD = [[120, 1330, 'amy', 1], [330, 1270, 'ben', 1], [790, 1270, 'cleo', -1], [980, 1330, 'dan', -1]];
function crowd(c, t, stare) {
  CROWD.forEach(([x, y, who, f], i) => figure(c, t, x, y, .66, who, stare ? f : (i % 2 ? -1 : 1) * f, {}, stare ? { brow: .8, open: 1, mouth: .18, lx: .8 } : { smile: .8, mouth: Math.max(0, Math.sin(t * 6 + i * 2)) * .3 }));
}
function bigFace(c, t, x, y, s, p) {
  c.save(); c.translate(x, y); c.scale(s, s);
  cel(c, smooth([[-170, 300], [-340, 380], [-480, 500], [-540, 950, 1], [540, 950, 1], [480, 500], [340, 380], [170, 300]]), { base: '#3f7f8c', shade: '#245058', light: [-.9, -.45], depth: 90, lw: 7 });
  c.restore();
  faceCU(c, t, x, y, s, 'sam', Object.assign({ noBody: true }, p));
  c.save(); c.translate(x, y); c.scale(s, s); line(c, [[-130, 372], [0, 430], [130, 372]], '#1d4048', 30); c.restore();
}

SHOT_LIBRARY.mdsSpill = {
  draw(c, t, d, T) {
    const hit = T.at('spill'), u = seg(t, hit, hit + .35), fall = easeIn(seg(t, hit + .05, hit + .5));
    const cam = camKeys(t, [[0, 540, 1010, 1.0], [d, 560, 1060, 1.14]]);
    room(c, cam, t, 'party');
    layer(c, cam, 1, () => {
      crowd(c, t, false);
      puddle(c, 760, FLOOR + 20, seg(t, hit + .4, hit + 1.1));
      figure(c, t, 500, FLOOR, 1, 'sam', 1, { lean: u * .12, handF: [lerp(110, 190, u), lerp(-440, -380, u)], handKindF: u > .2 ? 'open' : 'fist' }, u > .3 ? { brow: 1, mouth: .55, ly: .6 } : { smile: .8 });
      cup(c, lerp(630, 770, u * .4 + fall * .6), lerp(990, FLOOR - 8, fall), u * .8 + fall * 1.6);
    });
  },
  cues: T => [['splash', T.at('spill') + .45, .35]]
};
SHOT_LIBRARY.mdsFace = {
  draw(c, t, d) {
    const cam = camKeys(t, [[0, 540, 960, 1.2], [d, 540, 960, 1.4]]);
    room(c, cam, t, 'party');
    fill(c, box(0, 0, W, H), '#080612', .45);
    bigFace(c, t, 540, 800, lerp(1.2, 1.34, ease(t / d)), { open: 1, brow: .6, worry: 1, lx: Math.sin(t * 5) * .8, sweat: ease(seg(t, .2, 1)), blush: .8, mouth: .12 });
  },
  cues: () => [['heart', .1, .2, 0, 1.6]]
};
SHOT_LIBRARY.mdsName = {
  draw(c, t, d, T) {
    const at = T.at('spotlight');
    const cam = camKeys(t, [[0, 540, 1120, 1.22], [d, 540, 980, 1.0]]);
    room(c, cam, t, 'night');
    layer(c, cam, 1, () => {
      spot(c, 540, FLOOR, 1, 300);
      figure(c, t, 530, FLOOR, 1.06, 'sam', 1, { handF: [20, -330], handB: [-20, -336] }, { worry: .9, lx: Math.sin(t * 3), brow: .3 });
    });
    label(c, t, at - .15, 'THE SPOTLIGHT', '#f6efe0', 270, 116);
    label(c, t, at + .12, 'EFFECT', '#ffc04d', 450, 150);
  },
  cues: T => [['shimmer', T.at('spotlight'), .12]]
};
SHOT_LIBRARY.mdsShirt = {
  draw(c, t, d, T) {
    const on = T.at('shirt'), worn = t > on;
    const cam = camKeys(t, [[0, 540, 1010, 1.18], [d, 540, 900, 1.34]]);
    room(c, cam, t, 'study');
    layer(c, cam, 1, () => {
      figure(c, t, 520, FLOOR, 1.1, worn ? 'samTee' : 'sam', 1, {}, worn ? { worry: .8, ly: .8, rot: .1 } : { smile: .5 });
      if (worn) { // an invented singer printed on the front
        c.save(); c.translate(536, FLOOR - 540); const k = lerp(1.4, 1, easeOut(seg(t, on, on + .3))); c.scale(k, k);
        cel(c, box(-46, -58, 92, 116, 8), { base: '#f6efe0', shade: '#c9bfa8', ...LOOK, depth: 8, lw: 3 });
        cel(c, circle(0, -6, 27), { base: '#d99a6c', shade: '#a4664f', ...LOOK, depth: 7, lw: 2.5 });
        cel(c, smooth([[-36, -4], [-30, -42], [0, -50], [30, -42], [36, -4], [24, -22], [0, -30], [-24, -22]]), { base: '#e0b04a', shade: '#8f6c1c', ...LOOK, depth: 6, lw: 2.5 });
        for (const q of [-10, 10]) fill(c, circle(q, -8, 3.5), '#1c110d');
        fill(c, oval(0, 8, 9, 6), '#5a1a18'); line(c, [[-28, 42], [28, 42]], '#c4553a', 8, 1, false);
        c.restore();
      }
    });
    label(c, t, .1, 'THE EXPERIMENT', '#ffc04d', 290, 104);
    label(c, t, .4, 'CORNELL STUDENTS, PUBLISHED 2000', '#7be0d6', 440, 50);
  },
  cues: T => [['whoosh', Math.max(0, T.at('shirt') - .2), .2]]
};
SHOT_LIBRARY.mdsRoom = {
  draw(c, t, d) {
    const u = ease(seg(t, 0, d * .9));
    const cam = camKeys(t, [[0, 460, 1040, 1.12], [d, 600, 1030, 1.06]]);
    room(c, cam, t, 'study');
    layer(c, cam, 1, () => {
      [[690, 'amy'], [850, 'ben'], [1010, 'dan']].forEach(([x, who], i) => {
        figure(c, t, x, FLOOR - 70, .6, who, -1, { hip: [0, -240], footF: [130, -36, 0], footB: [90, -40, 0], handF: [120, -330], handB: [90, -330] }, { lx: .6, open: blink(t + i) });
        cel(c, box(x - 130, FLOOR - 262, 220, 28, 6), { base: '#a9764a', shade: '#5a3a20', ...LOOK, depth: 8 });
        for (const q of [-112, 62]) cel(c, box(x + q, FLOOR - 236, 20, 170, 4), { base: '#6b482e', shade: '#2f1c10', ...LOOK, depth: 6 });
      });
      const x = lerp(60, 340, u), ph = (x - 60) / (walkSpeed * .9);
      figure(c, t, x, FLOOR + 40, 1.12, 'samTee', 1, u < .98 ? walkPose(ph) : {}, { worry: .8, lx: .7 });
    });
    label(c, t, .2, 'A ROOM OF STUDENTS', '#ffc04d', 300, 96);
  },
  cues: () => [['step', .4, .2], ['step', .9, .2], ['step', 1.4, .2]]
};
// eight observers; `lit` of them noticed
function tally(c, t, d, T, lit, top, number, color, word) {
  const at = T.at(word), cam = camKeys(t, [[0, 540, 960, 1.0], [d, 540, 960, 1.06]]);
  room(c, cam, t, 'night');
  layer(c, cam, 1, () => {
    for (let i = 0; i < 8; i++) {
      const x = 160 + (i % 4) * 253, y = 1050 + Math.floor(i / 4) * 440, on = i < lit && t > at + i * .1;
      if (on) glow(c, x, y - 200, 240, '255,192,77', .55);
      c.save(); if (!on) c.filter = 'grayscale(1) brightness(.55)';
      fpuppet(c, x, y, .52, { head: { brow: on ? 1 : 0, mouth: on ? .5 : 0, open: blink(t + i * .7) } }, ['amy', 'ben', 'cleo', 'dan'][(i + Math.floor(i / 4)) % 4], LOOK);
      c.restore();
    }
  });
  label(c, t, .05, top, '#f6efe0', 280, 82);
  label(c, t, at, number, color, 490, 150);
}
SHOT_LIBRARY.mdsGuess = { draw: (c, t, d, T) => tally(c, t, d, T, 4, 'THE STUDENT GUESSES', 'ABOUT 50%', '#ffc04d', 'half'), cues: T => [['wood', T.at('half'), .2]] };
SHOT_LIBRARY.mdsTruth = { draw: (c, t, d, T) => tally(c, t, d, T, 2, 'WHAT REALLY HAPPENED', 'ABOUT 25%', '#7be0d6', 'quarter'), cues: T => [['hit', T.at('quarter'), .2]] };
SHOT_LIBRARY.mdsInside = {
  draw(c, t, d, T) {
    const big = T.at('huge'), cam = camKeys(t, [[0, 540, 960, 1.1], [d, 540, 960, 1.3]]);
    room(c, cam, t, 'night');
    bigFace(c, t, 540, 1080, 1.02, { open: 1, worry: 1, ly: -.9, lx: .2, sweat: .6, blush: .5 });
    const k = pop(t, .15);
    if (k > 0) {
      c.save(); c.translate(540, 450); c.scale(k, k);
      cel(c, oval(0, 0, 400, 270), { base: '#f2ecdf', shade: '#bdb3a0', ...LOOK, depth: 30 });
      fill(c, circle(210, 300, 36), '#f2ecdf'); fill(c, circle(250, 380, 20), '#f2ecdf');
      const z = lerp(.6, 1.7, ease(seg(t, big - .3, big + .5)));
      c.scale(z, z); puddle(c, 0, 40, 1); cup(c, -20, -40, 1.9, 1.3); c.restore();
    }
  },
  cues: T => [['rise', Math.max(0, T.at('huge') - 1), .15, 0, 1.2]]
};
// chip() centres on x = 540, so shift it for the four thought labels
SHOT_LIBRARY.mdsBusy = { cues: () => [['drip', .25, .2], ['drip', .47, .2], ['drip', .69, .2], ['drip', .91, .2]], draw: (c, t, d) => {
  const cam = camKeys(t, [[0, 540, 1000, 1.12], [d, 540, 1000, 1.0]]);
  room(c, cam, t, 'party');
  layer(c, cam, 1, () => {
    [['amy', 270, 860, 1, 'MY HAIR'], ['ben', 810, 860, -1, 'THAT EMAIL'], ['cleo', 270, 1440, 1, 'MY VOICE'], ['dan', 810, 1440, -1, 'THE RENT']].forEach(([who, x, y, f, thought], i) => {
      const at = .1 + i * .22;
      spot(c, x, y, ease(seg(t, at, at + .25)) * .7, 160);
      figure(c, t, x, y, .62, who, f, { handF: [60, -590 + Math.sin(t * 3 + i) * 8] }, { worry: .9, ly: .5 });
      c.save(); c.translate(x - 540, 0); chip(c, pop(t, at + .15), thought, '#ffc04d', y - 480, 52); c.restore();
    });
  });
} };
SHOT_LIBRARY.mdsEnd = {
  draw(c, t, d, T) {
    const calm = T.at('Fewer'), ok = t > calm;
    const cam = camKeys(t, [[0, 540, 1090, 1.18], [d, 540, 960, 1.0]]);
    room(c, cam, t, 'party');
    layer(c, cam, 1, () => {
      spot(c, 500, FLOOR, 1 - ease(seg(t, calm, calm + 1.2)), 280);
      crowd(c, t, false);
      puddle(c, 760, FLOOR + 20, 1); cup(c, 770, FLOOR - 8, 2.4);
      figure(c, t, 500, FLOOR, 1, 'sam', 1, ok ? { handF: [130, -640 + Math.sin(t * 8) * 18], handKindF: 'open' } : {}, ok ? { smile: 1, brow: .3 } : { worry: .7, ly: .8 });
    });
    label(c, t, calm, 'FEWER ARE LOOKING', '#f6efe0', 300, 100);
    label(c, t, calm + .35, 'THAN YOU THINK', '#ffc04d', 460, 112);
  },
  cues: T => [['shimmer', T.at('Fewer'), .1]]
};
}
