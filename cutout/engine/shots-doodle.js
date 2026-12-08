// Doodle cast shots (2.5D hand-drawn characters). Landscape 1920x1080.
'use strict';
{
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
}
