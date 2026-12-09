// Doodle cast shots (2.5D hand-drawn characters). Landscape 1920x1080.
'use strict';
{
const { street, busStop, card, popIn } = window.ZY;
SHOT_LIBRARY.ddHeads = {
  draw(c, t, d, T) {
    c.fillStyle = '#f4efe6'; c.fillRect(0, 0, W, H);
    const who = ['blue', 'purple', 'gray'], yaws = [-.9, -.45, 0, .45, .9, 2.4, 3.14];
    who.forEach((w, r) => yaws.forEach((y, i) => { c.save(); c.translate(150 + i * 255, 150 + r * 330); c.scale(1.35, 1.35); drawHead(c, w, { yaw: y, ex: EXPR.smile, seed: 3 }); c.restore(); }));
  }, cues: () => []
};
SHOT_LIBRARY.ddFaces = {
  draw(c, t, d, T) {
    c.fillStyle = '#f4efe6'; c.fillRect(0, 0, W, H);
    const names = Object.keys(EXPR), who = ['blue', 'purple', 'gray'];
    names.forEach((n, i) => { const col = i % 5, row = Math.floor(i / 5); c.save(); c.translate(190 + col * 380, 170 + row * 330); c.scale(1.5, 1.5); drawHead(c, who[(row + col) % 3], { yaw: .25, ex: { ...EXPR[n], blink: 0 }, seed: i }); c.restore(); c.fillStyle = '#333'; c.font = '28px sans-serif'; c.textAlign = 'center'; c.fillText(n, 190 + col * 380, 300 + row * 330); });
  }, cues: () => []
};

SHOT_LIBRARY.ddStand = {
  draw(c, t, d, T) {
    c.fillStyle = '#efe9df'; c.fillRect(0, 0, W, H); c.fillStyle = '#e3dccf'; c.fillRect(0, 930, W, 150);
    const who = ['blue', 'purple', 'gray'], yaws = [0, .6, 1.57, 3.14];
    who.forEach((w, r) => yaws.forEach((y, i) => { drawChar(c, w, { x: 260 + i * 460, y: 330 + r * 330, k: .46, yaw: y, ex: EXPR.smile, seed: r }); }));
  }, cues: () => []
};
SHOT_LIBRARY.ddWalk = {
  draw(c, t, d, T) {
    c.fillStyle = '#efe9df'; c.fillRect(0, 0, W, H); c.fillStyle = '#e3dccf'; c.fillRect(0, 930, W, 150);
    const who = ['blue', 'purple', 'gray'], Tc = .9, v = 130 / (.55 * Tc);
    who.forEach((w, i) => drawChar(c, w, { x: 300 + i * 520 + ((t * v * .35) % 120), y: 900, k: 1, yaw: 1.4 - i * .5, amt: 1, phase: t / Tc + i * .3, ex: EXPR.talk, talk: 1, seed: i }));
  }, cues: () => []
};

SHOT_LIBRARY.ddClose = {
  draw(c, t, d, T) {
    c.fillStyle = '#efe9df'; c.fillRect(0, 0, W, H); c.fillStyle = '#e3dccf'; c.fillRect(0, 960, W, 120);
    [['blue', 1.25, .15, 'smile'], ['purple', .6, .0, 'joy'], ['gray', 0, .0, 'think']].forEach(([w, y, ph, e], i) => drawChar(c, w, { x: 330 + i * 630, y: 1000, k: 1.35, yaw: y, amt: ph ? 1 : 0, phase: ph, ex: EXPR[e], seed: i }));
  }, cues: () => []
};

SHOT_LIBRARY.ddPoses = {
  draw(c, t, d, T) {
    c.fillStyle = '#efe9df'; c.fillRect(0, 0, W, H);
    const names = ['pocket', 'point', 'wave', 'shrug', 'think', 'cheer', 'crossed', 'hold', 'hips', 'open'], who = ['blue', 'purple', 'gray'];
    names.forEach((n, i) => { const col = i % 5, row = Math.floor(i / 5); drawChar(c, who[i % 3], { x: 190 + col * 385, y: 520 + row * 520, k: .37, yaw: .35 * (i % 2 ? -1 : 1), pose: n, ex: EXPR[['smile', 'joy', 'laugh', 'unsure', 'think', 'joy', 'smug', 'talk', 'angry', 'surprised'][i]], seed: i });
      c.fillStyle = '#444'; c.font = '26px sans-serif'; c.textAlign = 'center'; c.fillText(n, 190 + col * 385, 545 + row * 520); });
  }, cues: () => []
};
SHOT_LIBRARY.ddSit = {
  draw(c, t, d, T) {
    c.fillStyle = '#efe9df'; c.fillRect(0, 0, W, H); c.fillStyle = '#e3dccf'; c.fillRect(0, 930, W, 150);
    [['blue', 1.3, 0], ['purple', 1.45, 0], ['gray', .5, 0]].forEach(([w, y], i) => drawChar(c, w, { x: 380 + i * 520, y: 900, k: 1, yaw: y, sit: 1, pose: ['lapHands', 'crossed', 'hold'][i], ex: EXPR.talk, talk: 1, seed: i }));
    [0, 1].forEach(i => drawChar(c, ['blue', 'gray'][i], { x: 1500 + i * 220, y: 1010, k: .9, yaw: 1.3, amt: 1, run: 1, phase: t / .5 + i * .3, ex: EXPR.laugh, seed: i + 5 }));
  }, cues: () => []
};

// ---------- Life in Lines shots with the doodle cast -------------------------------------------
const DK = .92, DTC = 1.1, DV = k => 130 * k / (.55 * DTC);       // actor scale, walk cycle seconds, ground speed that matches the stride
const dFL = 930;
const dStep = (T, d, from = .3, to = .4) => { const out = []; for (let s = from; s < d - to; s += DTC / 2) out.push(['step', s, .06, 0]); return out; };
// expression sequence helper: base name, then reactions [[wordOrSeconds, name]]
const dEx = (t, T, base, reacts, seed) => exprAt([[0, base], ...(reacts || []).map(([w, n]) => [typeof w === 'number' ? w : T.at(w), n])].sort((a, b) => a[0] - b[0]), t, seed);
const TONE_ACT = { dark: { ex: 'worried', pose: 'crossed' }, warm: { ex: 'smile', pose: 'open' }, cool: { ex: 'neutral', pose: 'idle' } };
const VIEW_ACT = { front: {}, headDown: { hp: .42, ex: 'sad' }, lookUp: { hp: -.34, ex: 'unsure' } };

SHOT_LIBRARY.ddStop = {
  draw(c, t, d, T) {
    const k = camKeys(t, [[0, 940, 560, 1.0], [d, 990, 548, 1.14]]);
    street(c, k, t);
    layer(c, k, 1, () => {
      busStop(c);
      [['blue', -270, .3], ['purple', 0, 0], ['gray', 270, -.3]].forEach(([w, dx, yw], i) => drawChar(c, w, { x: 960 + dx, y: dFL, k: DK, yaw: yw * .8, hy: -yw * .4 + Math.sin(t * .7 + i) * .1, ex: dEx(t, T, 'smile', [[1.5 + i, i === 1 ? 'talk' : 'neutral']], i), talk: i === 1 && t > 1.5 ? .6 : 0, pose: i === 2 ? 'pocket' : (i === 0 ? 'idle' : 'hold'), seed: i }));
    });
  },
  cues: () => []
};
SHOT_LIBRARY.ddCard = {
  draw(c, t, d, T) {
    const p = T.p, who = p.who || ['blue'], v = VIEW_ACT[p.view || 'front'] || {}, tone = ((p.cards || [])[0] || [])[2] || 'cool', ta = TONE_ACT[tone] || TONE_ACT.cool;
    const k = camKeys(t, [[0, 960, 560, 1.0], [d, 960, 548, 1.1]]);
    street(c, k, t, p.dim || 0);
    layer(c, k, 1, () => {
      who.forEach((w, i) => {
        const x = 960 + (i - (who.length - 1) / 2) * 330, yw = who.length > 1 ? (i - (who.length - 1) / 2) * -.35 : 0, react = (p.cards || [])[0] ? T.at(p.cards[0][0]) : 0;
        drawChar(c, w, { x, y: dFL, k: DK, yaw: yw, hp: v.hp || 0, hy: -yw * .5 + Math.sin(t * .6 + i * 2) * .08, pose: p.pose || (v.hp ? 'chin' : ta.pose), pose2: i === 0 ? (v.hp ? 'idle' : null) : null, pm: 0,
          ex: dEx(t, T, 'neutral', [[react, v.ex || ta.ex]], i + 3), seed: i });
      });
      (p.cards || []).forEach(([w, tx, tn, x, y]) => card(c, x, y, tx, tn, popIn(t, T.at(w))));
    });
  },
  cues: () => []
};
SHOT_LIBRARY.ddTalk = {
  draw(c, t, d, T) {
    const k = camKeys(t, [[0, 960, 556, 1.04], [d, 960, 548, 1.16]]);
    street(c, k, t);
    layer(c, k, 1, () => {
      const turn = Math.floor(t / 1.15) % 2, u = (t % 1.15) / 1.15;
      drawChar(c, 'blue', { x: 770, y: dFL, k: DK, yaw: 1.15, pose: turn === 0 ? 'open' : 'hold', ex: dEx(t, T, turn === 0 ? 'talk' : 'smile', null, 1), talk: turn === 0 ? 1 : 0, hy: -.1, seed: 1 });
      drawChar(c, 'purple', { x: 1150, y: dFL, k: DK, yaw: -1.15, pose: turn === 1 ? 'open' : 'hold', ex: dEx(t, T, turn === 1 ? 'talk' : 'smile', null, 2), talk: turn === 1 ? 1 : 0, hy: .1, seed: 2 });
    });
  },
  cues: () => []
};
SHOT_LIBRARY.ddAlone = {
  draw(c, t, d, T) {
    const p = T.p, k0 = DK, v = DV(k0), x0 = 700, k = camKeys(t, [[0, x0 + 80, 548, 1.04], [d, x0 + 80 + v * d, 540, 1.12]]);
    street(c, k, t, .1);
    layer(c, k, 1, () => {
      const x = x0 + v * t, bub = p.text ? popIn(t, T.at(p.at)) : 0;
      drawChar(c, 'blue', { x, y: dFL, k: k0, yaw: 1.5, amt: 1, phase: t / DTC, hp: .1 + .12 * bub, ex: dEx(t, T, 'neutral', p.text ? [[p.at, 'worried']] : null, 1), pose: bub > .5 ? 'chin' : null, seed: 1 });
      if (p.text) card(c, x + 30, 190, p.text, 'dark', bub, true);
    });
  },
  cues: (T, d) => dStep(T, d)
};
SHOT_LIBRARY.ddParted = {
  draw(c, t, d, T) {
    const p = T.p, k = camKeys(t, [[0, 960, 556, 1.0], [d, 960, 548, 1.1]]), v = DV(DK) * .6;
    street(c, k, t);
    layer(c, k, 1, () => {
      const bx = 900 - v * t, px = 1020 + v * t;
      drawChar(c, 'blue', { x: bx, y: dFL, k: DK, yaw: -1.5, amt: .9, phase: t / (DTC * 1.67), ex: dEx(t, T, 'neutral', [[p.blueAt, 'worried']], 1), hy: .05, seed: 1 });
      drawChar(c, 'purple', { x: px, y: dFL, k: DK, yaw: 1.5, amt: .9, phase: t / (DTC * 1.67) + .3, ex: dEx(t, T, 'neutral', [[p.purpleAt, 'smile']], 2), seed: 2 });
      card(c, bx, 190, 'THAT WAS|AWKWARD.', 'dark', popIn(t, T.at(p.blueAt)), true);
      card(c, px, 190, 'THAT WAS|NICE.', 'warm', popIn(t, T.at(p.purpleAt)), true);
    });
  },
  cues: (T, d) => dStep(T, d, .3, .4)
};
SHOT_LIBRARY.ddStroll = {
  draw(c, t, d, T) {
    const v = DV(DK), x0 = 520, k = camKeys(t, [[0, x0 + 440, 548, 1.0], [d, x0 + 440 + v * d, 540, 1.08]]);
    street(c, k, t, .88 * ease(seg(t, d - 1.7, d - .2)));
    layer(c, k, 1, () => {
      [['blue', 0], ['purple', 1], ['gray', 2]].forEach(([w, i]) => drawChar(c, w, { x: x0 + v * t + i * 290, y: dFL, k: DK, yaw: 1.45, amt: 1, phase: t / DTC + i * .08, ex: dEx(t, T, 'smile', [[1.5 + i * .4, 'talk']], i), talk: t > 1.5 + i * .4 ? .5 : 0, hy: -.05, seed: i }));
    });
  },
  cues: (T, d) => dStep(T, d, .3, 1.6)
};
SHOT_LIBRARY.ddStand2 = {   // the three standing, mood from p.ex, used for the lesson opener
  draw(c, t, d, T) {
    const k = camKeys(t, [[0, 940, 560, 1.0], [d, 990, 548, 1.12]]);
    street(c, k, t);
    layer(c, k, 1, () => { [['blue', -270, .3], ['purple', 0, 0], ['gray', 270, -.3]].forEach(([w, dx, yw], i) => drawChar(c, w, { x: 960 + dx, y: dFL, k: DK, yaw: yw * .8, hy: -yw * .4, ex: dEx(t, T, 'smile', null, i), pose: 'idle', seed: i })); });
  },
  cues: () => []
};
}
