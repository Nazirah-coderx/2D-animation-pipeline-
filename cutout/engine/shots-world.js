// Story shots that put the doodle cast into the built worlds. Every shot works in portrait and landscape.
// wsAct is the one general shot: pick a scene, say who is in it (any mix of the trio and faceless
// extras n1..n6), what they do, and where the camera goes (including close-ups and word-timed reveals).
'use strict';
{
const WTC = 1.1, WV = k => 130 * k / (.55 * WTC);        // walk cycle seconds and the ground speed that matches the stride
const WSCENES = {}, WROOMKINDS = ['living', 'kitchen', 'bedroom', 'lab', 'dorm'];
const sc = (name, tod) => {
  const k = name + tod; if (WSCENES[k]) return WSCENES[k];
  return WSCENES[k] = name === 'street' ? streetScene(tod) : WROOMKINDS.includes(name) ? roomScene(name, tod) : name === 'road' ? roadScene(tod) : name === 'car' ? carScene(tod) : streetScene(tod);
};
function carDraw(c, o, t, tod) { const x = o.x0 + (o.v || 520) * t, s = o.s || 1.8, y = FLR + (o.y === undefined ? 190 : o.y); c.save(); carSide(c, x, y, s * CK / .92, o.col || '#d8504a', 1, { lights: tod === 'night' || tod === 'dusk', spin: t * 30 * ((o.v || 520) / 520), riders: o.riders, exs: o.exs, bob: t * 2 }); c.restore(); }
const SPX = WIDE ? 1 : .78;                               // portrait packs people closer
const SITY = () => FLR - 34 * CK;                         // y of a seated person's floor line (their hips meet the seat)
// time spec -> seconds in the shot: number, a narrated word, or 'end'
const tSpec = (v, T, d) => { if (v === 'end') return d; if (typeof v === 'number') return v; const r = T.at(v); return isFinite(r) ? Math.min(d, Math.max(0, r)) : d * .5; };
// ---- the general shot ---------------------------------------------------------------------------------------
SHOT_LIBRARY.wsAct = {
  draw(c, t, d, T) {
    const p = T.p, S = sc(p.scene || 'street', p.tod || (WROOMKINDS.includes(p.scene) ? 'indoorWarm' : 'dusk')), at = S.at || {};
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
    S.front(c, cam, t);
    if (p.card) { const cd = p.card, bub = ZY.popIn(t, tSpec(cd.at, T, d)), cx = target(cd.x === undefined ? 'cast' : cd.x, t); if (bub > .01) layer(c, cam, 1, () => ZY.card(c, cx, FLR - (cd.up || 560), cd.text, cd.tone || 'dark', bub, !!cd.tail)); }
  },
  cues: () => []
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
