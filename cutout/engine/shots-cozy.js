// Cozy Trio sprite shots (landscape 1920x1080).
// The characters are flat sprites cut from the turnaround sheet (tools/cut_cozy.py), not a
// rig: they turn by swapping views, and bob, hop and shuffle to walk. Needs art/cozy/*.png;
// film.html waits for COZY_READY before the first frame.
'use strict';
{
const FL = 930;     // floor line
const KSC = 1.55;   // sprite scale: a front view stands about 640 units tall
const SPR = {};
window.COZY_READY = (async () => {
  const man = await (await fetch('./art/cozy/manifest.json')).json();
  await Promise.all(Object.entries(man).map(async ([name, m]) => {
    const r = await fetch(`./art/cozy/${name}.png`);
    if (!r.ok) throw new Error('missing sprite ' + name);
    SPR[name] = { ...m, img: await createImageBitmap(await r.blob()) };
  }));
})();

// one character standing on (x, y). o: k scale, sx/sy squash, rot (about the feet), lift
// (feet off the floor), flip, alpha
function sprite(c, who, view, x, y, o = {}) {
  const s = SPR[`${who}_${view}`];
  if (!s) throw new Error(`no sprite ${who}_${view}`);
  const k = KSC * (o.k || 1), lift = o.lift || 0, sh = 1 - Math.min(.5, lift / 160);
  fill(c, oval(x, y + 4, 92 * (o.k || 1) * (o.sx || 1) * sh, 15 * (o.k || 1) * sh), '#000000', .32);
  c.save(); c.translate(x, y - lift); c.rotate(o.rot || 0);
  c.scale(k * (o.sx || 1) * (o.flip ? -1 : 1), k * (o.sy || 1));
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.globalAlpha *= o.alpha === undefined ? 1 : o.alpha;
  c.drawImage(s.img, -s.ax, -s.ay);
  c.restore();
}
const pulse = (t, at, len) => Math.sin(clamp((t - at) / len) * Math.PI);

// ---------- a street at dusk, on depth layers ----------------------------------------
function street(c, k, t, dim = 0) {
  layer(c, k, .15, () => {
    c.fillStyle = vgrad(c, -700, 820, [[0, '#0f1433'], [.5, '#3c3a6a'], [.8, '#b0708a'], [1, '#f0a672']]);
    c.fillRect(-1600, -1100, 7000, 2500);
    for (let i = 0; i < 70; i++) {
      const x = -900 + hash(i * 3.1) * 4800, y = -620 + hash(i * 5.7) * 900, tw = .5 + .5 * Math.sin(t * 1.7 + i * 2.3);
      fill(c, circle(x, y, 1.6 + hash(i) * 2.2), '#fff6dc', .25 + .5 * tw * (y < 200 ? 1 : .3));
    }
  });
  layer(c, k, .35, () => {
    for (let i = 0; i < 26; i++) {
      const x = -900 + i * 250, w = 170 + hash(i * 1.9) * 110, h = 240 + hash(i * 4.3) * 300, y = 800 - h;
      fill(c, box(x, y, w, h + 300), '#1a1832');
      for (let r = 0; r < Math.floor(h / 60); r++) for (let q = 0; q < Math.floor(w / 46); q++)
        if (hash(i * 90 + r * 7 + q) > .62) fill(c, box(x + 14 + q * 46, y + 22 + r * 60, 22, 30, 3), '#ffd98a', .55);
    }
  });
  layer(c, k, .6, () => {
    for (let x = -700; x < 4400; x += 720) {
      line(c, [[x, 800], [x, 380]], '#14122a', 14, 1, false); fill(c, box(x - 40, 360, 80, 26, 8), '#14122a');
      glow(c, x, 386, 300, '255,214,140', .55);
    }
  });
  layer(c, k, 1, () => {
    c.fillStyle = vgrad(c, FL - 40, FL + 620, [[0, '#4d4864'], [1, '#232136']]); c.fillRect(-1600, FL - 40, 7000, 1400);
    line(c, [[-1600, FL - 40], [5400, FL - 40]], '#8a84a6', 5, .7, false);
    for (let i = 0; i < 14; i++) line(c, [[-1600, FL + 30 + i * i * 4.5], [5400, FL + 30 + i * i * 4.5]], '#000000', 3, .18, false);
  });
  if (dim > 0) fill(c, box(0, 0, W, H), '#04050e', dim);
}
function busStop(c, x = 1560) {
  line(c, [[x, FL], [x, 470]], '#2a2840', 14, 1, false);
  cel(c, box(x - 90, 410, 180, 90, 10), { base: '#e8c75a', shade: '#a98a2a', light: [-.7, -.7], rim: '#fff0b0', rimW: 4, drop: 8, depth: 12 });
  c.save(); c.fillStyle = '#2a2840'; c.font = '56px Anton'; c.textAlign = 'center'; c.fillText('BUS', x, 478); c.restore();
  cel(c, box(x - 640, FL - 150, 360, 26, 8), { base: '#7a5f46', shade: '#4a3828', light: [-.7, -.7], drop: 8, depth: 10 });
  line(c, [[x - 610, FL - 124], [x - 610, FL]], '#2a2840', 12, 1, false); line(c, [[x - 310, FL - 124], [x - 310, FL]], '#2a2840', 12, 1, false);
}

const TRIO = [['blue', -250], ['purple', 0], ['gray', 250]];

// ---------- shots -------------------------------------------------------------------
// three friends at a bus stop, breathing
SHOT_LIBRARY.czStop = {
  draw(c, t, d) {
    const k = camKeys(t, [[0, 940, 560, 1.0], [d, 990, 548, 1.14]]);
    street(c, k, t);
    layer(c, k, 1, () => {
      busStop(c);
      TRIO.forEach(([who, dx], i) => {
        const b = Math.sin(t * 2.1 + i * 1.7);
        sprite(c, who, 'front', 960 + dx, FL, { sy: 1 + .005 * b, sx: 1 - .003 * b, rot: .008 * Math.sin(t * .9 + i * 2) });
      });
    });
  },
  cues: () => []
};
// a sound behind them: a startle hop, then they turn (front, three-quarter, side) and the camera follows
SHOT_LIBRARY.czTurn = {
  draw(c, t, d, T) {
    const tn = T.at('moves'), a = Math.max(.3, tn - .1), b = Math.min(d - .15, a + .9);
    const k = camKeys(t, [[0, 940, 560, 1.12], [a, 940, 560, 1.12], [b, 1160, 560, 1.0], [d, 1190, 556, 1.04]]);
    street(c, k, t);
    layer(c, k, 1, () => {
      busStop(c);
      TRIO.forEach(([who, dx], i) => {
        const at = tn + i * .05, view = t < at ? 'front' : t < at + .14 ? 'threeQ' : 'sideR';
        const squash = pulse(t, at, .12) * .09 + pulse(t, at + .14, .12) * .06;
        sprite(c, who, view, 960 + dx + (t >= at + .14 ? 14 : 0), FL, { lift: 30 * pulse(t, at, .34), sx: 1 - squash, sy: 1 + squash * .6 });
      });
    });
  },
  cues: T => [['whoosh', Math.max(0, T.at('moves') - .15), .22]]
};
// nothing there: they look up at the stars
SHOT_LIBRARY.czLookUp = {
  draw(c, t, d) {
    const k = camKeys(t, [[0, 960, 560, 1.0], [Math.min(.7, d * .4), 960, 440, 1.0], [d, 960, 400, 1.06]]);
    street(c, k, t);
    layer(c, k, 1, () => {
      busStop(c);
      TRIO.forEach(([who, dx], i) => {
        const u = easeOut(seg(t, i * .06, i * .06 + .3));
        sprite(c, who, t < i * .06 ? 'front' : 'lookUp', 960 + dx, FL, { sy: 1 + .03 * u, rot: -.012 * u + .006 * Math.sin(t * 1.3 + i) });
      });
    });
  },
  cues: () => [['whoosh', .02, .12]]
};
// and then down at their shoes, under a darkening sky
SHOT_LIBRARY.czHeadDown = {
  draw(c, t, d) {
    const k = camKeys(t, [[0, 960, 500, 1.04], [d, 960, 610, 1.18]]);
    street(c, k, t, .3 * ease(seg(t, 0, .9)));
    layer(c, k, 1, () => {
      busStop(c);
      TRIO.forEach(([who, dx], i) => {
        const u = easeOut(seg(t, i * .08, i * .08 + .5));
        sprite(c, who, t < i * .08 ? 'lookUp' : 'headDown', 960 + dx, FL, { sy: 1 - .02 * u, sx: 1 + .012 * u });
      });
    });
  },
  cues: () => []
};
// they walk home together: hop-and-rock shuffle, the camera tracking them, dark at the end
SHOT_LIBRARY.czWalk = {
  draw(c, t, d) {
    const sp = 170, k = camKeys(t, [[0, 700, 548, 1.0], [d, 700 + sp * d, 540, 1.08]]);
    street(c, k, t, .88 * ease(seg(t, d - 1.7, d - .2)));
    layer(c, k, 1, () => {
      TRIO.forEach(([who, dx], i) => {
        const ph = t * 7.2 + i * .9;
        sprite(c, who, 'sideR', 520 + sp * t + (dx + 250) * 1.1, FL, { lift: 14 * Math.abs(Math.sin(ph)), rot: .035 * Math.sin(ph) });
      });
    });
  },
  cues: (T, d) => { const out = []; for (let s = .3; s < d - 1.6; s += .435) out.push(['step', s, .08, 0]); return out; }
};

// ---------- cards, bubbles and the shots that use them (Life in Lines explainers) -------------
const popIn = (t, at) => { const u = seg(t, at, at + .3); return u + Math.sin(u * Math.PI) * .18; };
const TONES = { dark: ['#1d1b34', '#f4eee0', '#8a84a6'], warm: ['#ffd98a', '#241c10', '#fff1c4'], cool: ['#cfe0ff', '#14213d', '#ffffff'] };
// a label card popping in at (x, y); text lines split by '|'; tail=true makes it a thought bubble
function card(c, x, y, text, tone, a, tail = false) {
  if (a <= 0) return;
  const lines = text.split('|'), [bg, fg, rim] = TONES[tone] || TONES.cool;
  c.save(); c.font = '48px Anton';
  const tw = Math.max(...lines.map(l => c.measureText(l).width)), w = Math.max(280, tw + 70), h = lines.length * 60 + 36;
  c.translate(x, y); c.scale(a, a);
  if (tail) { fill(c, circle(0, h / 2 + 22, 11), bg); fill(c, circle(-14, h / 2 + 46, 7), bg); }
  cel(c, box(-w / 2, -h / 2, w, h, 18), { base: bg, shade: 'rgba(0,0,0,.18)', light: [-.7, -.7], rim, rimW: 4, drop: 10, depth: 10 });
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  lines.forEach((l, i) => c.fillText(l, 0, -h / 2 + 18 + 30 + i * 60 + 2));
  c.restore();
}
// a speech bubble with three pulsing dots: someone is talking
function dots(c, x, y, t, a) {
  if (a <= 0) return;
  c.save(); c.translate(x, y); c.scale(a, a);
  fill(c, circle(0, 62, 9), '#cfe0ff'); fill(c, circle(-12, 84, 6), '#cfe0ff');
  cel(c, box(-80, -42, 160, 84, 40), { base: '#cfe0ff', shade: 'rgba(0,0,0,.14)', light: [-.7, -.7], rim: '#ffffff', rimW: 4, drop: 8, depth: 8 });
  for (let i = 0; i < 3; i++) fill(c, circle(-38 + i * 38, 0, 9 + 4 * Math.max(0, Math.sin(t * 8 - i * 1.1))), '#14213d');
  c.restore();
}
const stepCues = (T, d) => { const out = []; for (let s = .3; s < d - .4; s += .6) out.push(['step', s, .06, 0]); return out; };

// you, walking alone, with a thought bubble (p.text appears at word p.at)
SHOT_LIBRARY.czAlone = {
  draw(c, t, d, T) {
    const p = T.p, sp = 95, k = camKeys(t, [[0, 780, 548, 1.04], [d, 780 + sp * d, 540, 1.12]]);
    street(c, k, t, .1);
    layer(c, k, 1, () => {
      const ph = t * 5.2, x = 760 + sp * t;
      sprite(c, 'blue', 'sideR', x, FL, { lift: 9 * Math.abs(Math.sin(ph)), rot: .02 * Math.sin(ph) });
      if (p.text) card(c, x + 30, 190, p.text, 'dark', popIn(t, T.at(p.at)), true);
    });
  },
  cues: stepCues
};
// generic caption-card shot: p.who characters in p.view, p.cards [[word, text, tone, x, y], ...]
SHOT_LIBRARY.czCard = {
  draw(c, t, d, T) {
    const p = T.p, who = p.who || ['blue'], view = p.view || 'front';
    const k = camKeys(t, [[0, 960, 560, 1.0], [d, 960, 548, 1.1]]);
    street(c, k, t, p.dim || 0);
    layer(c, k, 1, () => {
      who.forEach((w, i) => {
        const b = Math.sin(t * 2.1 + i * 1.7), x = 960 + (i - (who.length - 1) / 2) * 300;
        sprite(c, w, view, x, FL, { sy: 1 + .005 * b, sx: 1 - .003 * b, rot: .006 * Math.sin(t * .9 + i * 2) });
      });
      (p.cards || []).forEach(([w, tx, tone, x, y]) => card(c, x, y, tx, tone, popIn(t, T.at(w))));
    });
  },
  cues: () => []
};
// two people talking, taking turns (dots over the speaker)
SHOT_LIBRARY.czTalk = {
  draw(c, t, d) {
    const k = camKeys(t, [[0, 960, 556, 1.04], [d, 960, 548, 1.16]]);
    street(c, k, t);
    layer(c, k, 1, () => {
      const turn = Math.floor(t / 1.15) % 2, u = (t % 1.15) / 1.15, nod = Math.abs(Math.sin(u * Math.PI * 3)) * 5;
      sprite(c, 'blue', 'sideR', 780, FL, { lift: turn === 0 ? nod : 0, sy: 1 + .004 * Math.sin(t * 2.1) });
      sprite(c, 'purple', 'sideL', 1140, FL, { lift: turn === 1 ? nod : 0, sy: 1 + .004 * Math.sin(t * 2.1 + 1) });
      dots(c, turn === 0 ? 800 : 1120, 190, t, easeOut(seg(u, 0, .12)) * (1 - easeIn(seg(u, .88, 1))));
    });
  },
  cues: () => []
};
// the talk is over and they walk apart, each thinking something different
SHOT_LIBRARY.czParted = {
  draw(c, t, d, T) {
    const p = T.p, k = camKeys(t, [[0, 960, 556, 1.0], [d, 960, 548, 1.1]]);
    street(c, k, t);
    layer(c, k, 1, () => {
      const bx = 900 - 55 * t, px = 1020 + 55 * t, ph = t * 5.2;
      sprite(c, 'blue', 'sideL', bx, FL, { lift: 9 * Math.abs(Math.sin(ph)), rot: -.02 * Math.sin(ph) });
      sprite(c, 'purple', 'sideR', px, FL, { lift: 9 * Math.abs(Math.sin(ph + 1.2)), rot: .02 * Math.sin(ph + 1.2) });
      card(c, bx, 190, 'THAT WAS|AWKWARD.', 'dark', popIn(t, T.at(p.blueAt)), true);
      card(c, px, 190, 'THAT WAS|NICE.', 'warm', popIn(t, T.at(p.purpleAt)), true);
    });
  },
  cues: stepCues
};
// two bars: what you guess they felt against what they felt, and the gap between. With
// p.close the gap shrinks away between words p.startAt and p.doneAt. Illustration, not data.
SHOT_LIBRARY.czGapBars = {
  draw(c, t, d, T) {
    const p = T.p, k = camKeys(t, [[0, 960, 540, 1.0], [d, 960, 540, 1.05]]);
    street(c, k, t, .62);
    layer(c, k, 1, () => {
      const base = 800, x1 = 760, x2 = 1160, w = 230, hGuess = 190, hFelt = 330;
      const close = p.close ? ease(seg(t, T.at(p.startAt), T.at(p.doneAt))) : 0;
      const g1 = easeOut(seg(t, .25, 1)), g2 = easeOut(seg(t, .55, 1.3));
      const h1 = (hGuess + (hFelt - hGuess) * close) * g1, h2 = hFelt * g2;
      cel(c, box(x1 - w / 2, base - h1, w, h1, 14), { base: '#7aa8ff', shade: 'rgba(0,0,0,.2)', light: [-.7, -.7], rim: '#cfe0ff', rimW: 5, drop: 8, depth: 14 });
      cel(c, box(x2 - w / 2, base - h2, w, h2, 14), { base: '#ffc04d', shade: 'rgba(0,0,0,.2)', light: [-.7, -.7], rim: '#fff1c4', rimW: 5, drop: 8, depth: 14 });
      c.save(); c.font = '40px Anton'; c.textAlign = 'center'; c.fillStyle = '#ffffff';
      c.fillText('WHAT YOU GUESS', x1, base + 56); c.fillText('WHAT THEY FELT', x2, base + 56);
      if (p.label) { c.font = '56px Anton'; c.globalAlpha = easeOut(seg(t, .3, .7)); c.fillStyle = '#ffc04d'; c.fillText(p.label, 960, 150); }
      c.restore();
      const gapH = (hFelt - hGuess) * (1 - close) * g1 * g2, a = p.gapAt ? easeOut(seg(t, T.at(p.gapAt), T.at(p.gapAt) + .3)) : 0;
      if (a > 0 && gapH > 6) {
        const yT = base - h2, yB = yT + gapH, x = 960;
        c.save(); c.globalAlpha = a; c.setLineDash([14, 12]);
        line(c, [[x1 + w / 2 + 10, yT], [x2 - w / 2 - 10, yT]], '#fff1c4', 4, 1, false);
        line(c, [[x1 + w / 2 + 10, yB], [x + 40, yB]], '#cfe0ff', 4, 1, false); c.setLineDash([]);
        line(c, [[x, yT + 8], [x, yB - 8]], '#ffffff', 6, 1, false);
        fill(c, poly([[x - 12, yT + 22], [x, yT + 2], [x + 12, yT + 22]]), '#ffffff'); fill(c, poly([[x - 12, yB - 22], [x, yB - 2], [x + 12, yB - 22]]), '#ffffff');
        c.font = '44px Anton'; c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.globalAlpha = a * clamp(gapH / 60);
        c.fillText('THE GAP', x, yT - 20); c.restore();
      }
      c.save(); c.font = '28px Anton'; c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.globalAlpha = .7;
      c.fillText('ILLUSTRATION, NOT REAL DATA', 960, 915); c.restore();
    });
  },
  cues: () => []
};
window.ZY = { street, busStop, card, popIn, dots };
}
