// Story shots that put the doodle cast into the built worlds. Every shot works in portrait and landscape.
'use strict';
{
const WTC = 1.1, WV = k => 130 * k / (.55 * WTC);        // walk cycle seconds and the ground speed that matches the stride
const WSCENES = {};
const sc = (name, tod) => WSCENES[name + tod] || (WSCENES[name + tod] = name === 'street' ? streetScene(tod) : null);
const wcam = (t, keys) => camKeys(t, keys);
SHOT_LIBRARY.wsTest = {
  draw(c, t, d, T) {
    const S = sc('street', T.p.tod || 'dusk'), v = WV(CK), x0 = 700, xf = tt => x0 + v * tt;
    const cam = follow(t, xf, { lag: .5, lead: 60, z: .86 + .06 * seg(t, 0, d) });
    S.back(c, cam, t);
    layer(c, cam, 1, () => {
      [['blue', 0], ['purple', 1], ['gray', 2]].forEach(([w, i]) => drawChar(c, w, { x: xf(t) + (1 - i) * 250, y: FLR, k: CK, yaw: 1.45, amt: 1, phase: t / WTC + i * .08, ex: exprAt([[0, 'smile']], t, i), hy: -.05, seed: i }));
    });
    S.front(c, cam, t);
  },
  cues: () => []
};
}
