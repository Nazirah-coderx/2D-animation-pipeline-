// Story shots that put the doodle cast into the built worlds. Every shot works in portrait and landscape.
// wsAct is the one general shot: pick a scene, say who is in it (any mix of the trio and faceless
// extras n1..n6), what they do, and where the camera goes (including close-ups and word-timed reveals).
'use strict';
{
const WTC = .82, WV = k => 130 * k / (.55 * WTC);        // walk cycle seconds and the ground speed that matches the stride
const WSCENES = {}, WROOMKINDS = Object.keys(WROOMS);
const sc = (name, tod) => {
  const k = name + tod; if (WSCENES[k]) return WSCENES[k];
  return WSCENES[k] = name === 'street' ? streetScene(tod) : WROOMKINDS.includes(name) ? roomScene(name, tod) : OUTKINDS.includes(name) ? outdoorScene(name, tod) : name === 'road' ? roadScene(tod) : name === 'car' ? carScene(tod) : streetScene(tod);
};
function carDraw(c, o, t, tod) { const x = o.x0 + (o.v || 520) * t, s = o.s || 1.8, y = FLR + (o.y === undefined ? 190 : o.y); c.save(); carSide(c, x, y, s * CK / .92, o.col || '#d8504a', 1, { lights: tod === 'night' || tod === 'dusk', spin: t * 30 * ((o.v || 520) / 520), riders: o.riders, exs: o.exs, bob: t * 2 }); c.restore(); }
const SPX = WIDE ? 1 : .78;                               // portrait packs people closer
const SITY = () => FLR - 34 * CK;                         // y of a seated person's floor line (their hips meet the seat)
// time spec -> seconds in the shot: number, a narrated word, or 'end'
const tSpec = (v, T, d) => { if (v === 'end') return d; if (typeof v === 'number') return v; const r = T.at(v); return isFinite(r) ? Math.min(d, Math.max(0, r)) : d * .5; };

// an animated bar chart standing in the world: groups of [label, a, b] (a = what you guess, b = what they felt)
function wsChart(c, o, x, t, T, d) {
  const w = o.w || 760, h = o.h || 440, y = FLR - (o.up || 560) - h / 2, t0 = tSpec(o.at === undefined ? 0 : o.at, T, d), G = o.groups || [];
  const pop = ZY.popIn(t, t0); if (pop < .01) return;
  c.save(); c.translate(x, y + (1 - Math.min(1, pop)) * 40); c.globalAlpha = Math.min(1, pop * 1.4); c.scale(.92 + .08 * Math.min(1, pop), .92 + .08 * Math.min(1, pop));
  wrect(c, -w / 2, -h / 2, w, h, { ...MAT('#fbf8f0', { depth: 6 }), r: 26, lw: 3.4 });
  c.fillStyle = '#2b2438'; c.font = '700 34px Poppins, Arial, sans-serif'; c.textAlign = 'center'; c.fillText(o.title || '', 0, -h / 2 + 52);
  const gw = (w - 80) / G.length, base = h / 2 - 104, mx = o.max || 10;
  G.forEach((g, i) => {
    const gx = -w / 2 + 40 + gw * (i + .5), u = Math.min(1, Math.max(0, (t - t0 - (o.stagger || .5) * i - .2) / .9)), e = u * u * (3 - 2 * u);
    [[g[1], '#6aa0ff', -1], [g[2], '#f4c542', 1]].forEach(([v, col, sd]) => { const bh = v / mx * (h - 220) * e; wrect(c, gx + sd * (gw * .08) - (sd < 0 ? gw * .3 : 0), base - bh, gw * .3, Math.max(2, bh), { ...MAT(col, { depth: 8 }), r: 8, lw: 3 }); });
    c.fillStyle = '#4a4258'; c.font = '600 24px Poppins, Arial, sans-serif'; c.fillText(g[0], gx, base + 36);
  });
  if (o.legend !== false) { c.font = '600 22px Poppins, Arial, sans-serif'; c.textAlign = 'left'; wrect(c, -w / 2 + 40, h / 2 - 40, 22, 22, { ...MAT('#6aa0ff'), r: 5, lw: 2 }); c.fillStyle = '#4a4258'; c.fillText('What you guess', -w / 2 + 70, h / 2 - 22); wrect(c, 40, h / 2 - 40, 22, 22, { ...MAT('#f4c542'), r: 5, lw: 2 }); c.fillText('What they felt', 70, h / 2 - 22); }
  c.restore();
}

// A label card that never covers a face and never leaves the frame. It keeps a constant on-screen size
// (so it reads at any zoom), tries above the head, then beside it, then the frame corners, inside the
// safe area (clear of the caption strip), and picks the first spot that misses every face in the shot.
function wsCard(c, cam, cd, pop, cast, place, target, t) {
  const z = cam.z, lines = cd.text.split('|'), sz = (cd.size || 1);
  c.save(); c.font = '48px Anton'; const tw = Math.max(...lines.map(l => c.measureText(l).width)); c.restore();
  let cw = Math.max(280, tw + 70), ch = lines.length * 60 + 36;
  const maxW = (W * .84) / z, sc = Math.min(sz / z, maxW / cw), w = cw * sc, h = ch * sc;           // world size of the card
  const L = cam.x - W / 2 / z + 40 / z, R = cam.x + W / 2 / z - 40 / z, Tp = cam.y - H / 2 / z + 40 / z, Bt = cam.y - H / 2 / z + (WIDE ? 920 : 1470) / z;
  const heads = cast.map((m, i) => { const k = CK * (m.k || 1), y = (m.sit ? SITY() : FLR) + (m.dy || 0) * CK, hx = place(m, t), hy = y - (m.sit ? 290 : 440) * k - (m.hp || 0) * 30 * k; return { x: hx, y: hy, rx: 78 * k, ry: 96 * k, top: hy - 96 * k }; });
  let idx = cd.who !== undefined ? cd.who : (typeof cd.x === 'string' && cd.x[0] === '@' ? +cd.x.slice(1) : -1);
  if (idx < 0 && heads.length) { const tx = target(cd.x === undefined ? 'cast' : cd.x, t); idx = 0; heads.forEach((h2, i) => { if (Math.abs(h2.x - tx) < Math.abs(heads[idx].x - tx)) idx = i; }); }
  const hd = heads[idx] || { x: cam.x, y: cam.y, rx: 0, ry: 0, top: cam.y };
  const gap = 70 / z, hit = (x, y) => heads.some(h2 => Math.abs(x - h2.x) < w / 2 + h2.rx + 8 / z && Math.abs(y - h2.y) < h / 2 + h2.ry + 8 / z);
  const clampX = x => Math.min(R - w / 2, Math.max(L + w / 2, x)), clampY = y => Math.min(Bt - h / 2, Math.max(Tp + h / 2, y));
  const cand = [[hd.x, hd.top - gap - h / 2 - 24 / z, true], [hd.x + hd.rx + w / 2 + gap, hd.y - hd.ry * .3, false], [hd.x - hd.rx - w / 2 - gap, hd.y - hd.ry * .3, false], [R - w / 2, Tp + h / 2, false], [L + w / 2, Tp + h / 2, false], [R - w / 2, Bt - h / 2, false], [L + w / 2, Bt - h / 2, false]];
  let pick2 = null;
  for (const [x, y, tail] of cand) { const cx = clampX(x), cy = clampY(y); if (!hit(cx, cy)) { pick2 = [cx, cy, tail && Math.abs(cx - x) < 1 && Math.abs(cy - y) < 1]; break; } }
  if (!pick2) { const [x, y] = cand[3]; pick2 = [clampX(x), clampY(y), false]; }
  c.save(); c.translate(pick2[0], pick2[1]); c.scale(sc, sc); ZY.card(c, 0, 0, cd.text, cd.tone || 'dark', pop, pick2[2]); c.restore();
}
// ---- the general shot ---------------------------------------------------------------------------------------
SHOT_LIBRARY.wsAct = {
  draw(c, t, d, T) {
    const p = T.p, S = sc(p.scene || 'street', p.tod || (WROOMKINDS.includes(p.scene) ? 'indoorWarm' : OUTKINDS.includes(p.scene) ? 'day' : 'dusk')), at = S.at || {};
    // where is each person at time tt (walkers move, others stay)
    const place = (m, tt) => {
      const sit = m.sit ? 1 : 0, bx = m.x !== undefined ? m.x : (at[m.at] !== undefined ? at[m.at] : p.cx || 1400) + (m.dx || 0) * SPX;
      return bx + (m.walk ? (m.dir || 1) * WV(CK) * (m.walk === true ? 1 : m.walk) * tt : 0);
    };
    const cast = p.cast || [];
    const xs = tt => cast.map(m => place(m, tt));
    const carX = tt => p.car ? p.car.x0 + (p.car.v || 520) * tt : 0;
    const target = (v, tt) => typeof v === 'number' ? v : v === 'car' ? carX(tt) : v === 'cast' ? xs(tt).reduce((a, b) => a + b, 0) / Math.max(1, cast.length) : v[0] === '@' ? place(cast[+v.slice(1)], tt) : at[v] !== undefined ? at[v] : p.cx || 1400;
    // camera: keys [time, target, up, zoom, roll]; with track the target follows the walkers with a lag
    const ks = (p.cam || [[0, 'cast', 300, 1], ['end', 'cast', 300, 1.06]]).map(k => ({ t: tSpec(k[0], T, d), g: k[1], up: k[2] === undefined ? 300 : k[2], z: k[3] || 1, r: k[4] || 0 })).sort((a, b) => a.t - b.t);
    const lerpK = tt => { if (tt <= ks[0].t) return ks[0]; for (let i = 1; i < ks.length; i++) if (tt <= ks[i].t) { const a = ks[i - 1], b = ks[i], u = smooth01((tt - a.t) / Math.max(.001, b.t - a.t)); return { up: a.up + (b.up - a.up) * u, z: a.z + (b.z - a.z) * u, r: a.r + (b.r - a.r) * u, a, b, u }; } return ks[ks.length - 1]; };
    let cam;
    if (p.track !== undefined) {
      const f = tt => { const k = lerpK(tt); return (k.a ? target(k.a.g, tt) + (target(k.b.g, tt) - target(k.a.g, tt)) * k.u : target(k.g, tt)); };
      const kk = [], N = Math.max(2, Math.ceil(d / .35)); for (let i = 0; i <= N; i++) { const tt = d * i / N, k = lerpK(tt), x = f(Math.max(0, tt - (p.lag === undefined ? .4 : p.lag))) + (p.lead || 0); kk.push(aim(tt, x, k.up, k.z, k.r)); }
      cam = camKeys(t, kk);
    } else cam = camKeys(t, ks.map(k => aim(k.t, target(k.g, k.t), k.up, k.z, k.r)));
    if (S.camFx) cam = S.camFx(cam, t);
    S.back(c, cam, t);
    if (p.car) layer(c, cam, 1, () => carDraw(c, p.car, t, p.tod));
    layer(c, cam, 1, () => {
      // draw back-to-front by seat/depth order given, extras first
      const order = cast.map((m, i) => [m, i]).sort((a, b) => (a[0].z || 0) - (b[0].z || 0));
      for (const [m, i] of order) {
        const sit = m.sit ? 1 : 0, x = place(m, t), k = CK * (m.k || 1), yy = (m.sit ? SITY() : FLR) + (m.dy || 0) * CK;
        const exs = m.ex || 'neutral', base = Array.isArray(exs) ? exs[0] : exs, reacts = Array.isArray(exs) ? exs.slice(1) : [];
        const ex = exprAt([[0, base], ...reacts.map(([w, n]) => [tSpec(w, T, d), n])].sort((a, b) => a[0] - b[0]), t, i + 1);
        const pose = m.pose2 && m.poseAt !== undefined ? (t >= tSpec(m.poseAt, T, d) ? m.pose2 : m.pose) : m.pose;
        const pm = m.pose2 && m.poseAt !== undefined ? ((t - tSpec(m.poseAt, T, d)) > 0 ? 1 : 0) : 0;
        const walk = m.walk ? 1 : 0, yaw = m.yaw !== undefined ? m.yaw : (m.walk ? (m.dir || 1) * 1.45 : 0);
        drawChar(c, m.who, { x, y: yy, k, yaw, amt: walk, phase: t / WTC + i * .13, run: m.run || 0, sit, pose: pose || (sit ? 'lapHands' : null), pose2: m.pose2 && m.poseAt === undefined ? m.pose2 : null, pm: m.pm, ex, talk: m.talk ? (Math.sin(t * 11 + i) > -.2 ? 1 : 0) : 0, hy: m.hy || 0, hp: m.hp || 0, hr: m.hr || 0, lean: m.lean || 0, crouch: m.crouch || 0, seed: i + 1 });
      }
    });
    if (S.mid) S.mid(c, cam, t);
    if (p.chart) layer(c, cam, 1, () => wsChart(c, p.chart, target(p.chart.x === undefined ? 'board' : p.chart.x, t), t, T, d));
    S.front(c, cam, t);
    if (p.card) { const cd = p.card, pop = ZY.popIn(t, tSpec(cd.at, T, d)); if (pop > .01) layer(c, cam, 1, () => wsCard(c, cam, cd, pop, cast, place, target, t)); }
  },
  // Sound design. Everything the viewer sees makes a sound, automatically (switch off with sfxAuto:false):
  //   a whoosh on every cut, footsteps for walkers, a pop/tick/thud when a card lands (by its tone),
  //   and a cartoon reaction whenever an expression changes (gasp+sting, joy sparkle, sad bwomp, laugh boing).
  // p.sfx = [[effect, wordOrSeconds, gain, pan, length], ...] adds hand-placed hits (duum, bassdrop, boomsus,
  // sting, scratch, wah, rimshot, slidewhistle, zap, knock, key, squeak ...; see EFFECTS in sound.py).
  cues: (T, d) => {
    const p = T.p, out = [], cast = p.cast || [];
    if (p.sfxAuto !== false) {
      if (T.index > 0) out.push(['whoosh', .02, .16, 0, .5]);
      cast.forEach((m, i) => { if (m.walk) for (let s = .15 + i * .05; s < d - .1; s += WTC / 2) out.push(['step', s, .1, 0]); });
      const react = (n, at, pan) => {
        if (n === 'alarm') out.push(['gasp', at, .3, pan], ['sting', at + .02, .22, pan]);
        else if (n === 'sad') out.push(['bwomp', at, .3, pan]);
        else if (n === 'joy' || n === 'smile') out.push(['sparkle', at, .14, pan]);
        else if (n === 'laugh') out.push(['boing', at, .3, pan]);
        else if (n === 'think') out.push(['tick', at, .2, pan]);
      };
      cast.forEach((m, i) => {
        const ex = m.ex, pan = cast.length > 1 ? (i ? .35 : -.35) : 0;
        if (Array.isArray(ex)) ex.slice(1).forEach(([w, n]) => react(n, tSpec(w, T, d), pan));
        else if (ex && ex !== 'neutral' && T.index > 0) react(ex, .3, pan);
      });
      if (p.card) {
        const at = tSpec(p.card.at, T, d), tone = p.card.tone || 'dark';
        if (tone === 'dark') out.push(['pop', at, .16], ['thud', at, .26]);
        else if (tone === 'cool') out.push(['pop', at, .2], ['tick', at + .05, .2]);
        else out.push(['pop', at, .26]);
      }
    }
    for (const [n, w, g, pan, len] of (p.sfx || [])) out.push([n, tSpec(w, T, d), g === undefined ? .3 : g, pan || 0, len || 0]);
    return out;
  }
};
const smooth01 = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
// the original test shot (walking trio on the street)
SHOT_LIBRARY.wsTest = {
  draw(c, t, d, T) {
    const S = sc('street', T.p.tod || 'dusk'), v = WV(CK), x0 = 700, xf = tt => x0 + v * tt;
    const cam = follow(t, xf, { lag: .5, lead: 60, z: .86 + .06 * seg(t, 0, d) });
    S.back(c, cam, t);
    layer(c, cam, 1, () => { [['blue', 0], ['purple', 1], ['gray', 2]].forEach(([w, i]) => drawChar(c, w, { x: xf(t) + (1 - i) * 250, y: FLR, k: CK, yaw: 1.45, amt: 1, phase: t / WTC + i * .08, ex: exprAt([[0, 'smile']], t, i), hy: -.05, seed: i })); });
    S.front(c, cam, t);
  },
  cues: () => []
};
}
