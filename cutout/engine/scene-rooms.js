// Interiors for the doodle cast: living room, kitchen, bedroom, lab, dorm lounge.
// Each room is a stack of cached depth plates (wall .8, back furniture .92, floor 1, foreground 1.28)
// plus lighting: warm window shafts by day, a navy multiply with lamp glows by night.
// Props are drawn in character units (a seated hip is 104 high, a table top 178) and scaled by CK.
'use strict';
const WRM = { x0: -700, x1: 4300 };
const rmY = () => FLR - 170 * CK;                    // where the wall meets the floor (world y at depth 1)
function rmUnit(g, x, y, s, fn) { g.save(); g.translate(x, y); g.scale(CK * s, CK * s); const k = DD.k; DD.k = k / (CK * s); fn(); DD.k = k; g.restore(); }
const WRR = (g, x, y, w, h, col, o = {}) => wrect(g, x, y, w, h, { ...MAT(col), r: o.r === undefined ? 4 : o.r, lw: o.lw || 2.6, ...o.m });
const WRP = (g, pts, col, o = {}) => wpoly(g, pts, { ...MAT(col), lw: o.lw || 2.6, ...o.m });
const WRO = (g, x, y, rx, ry, col) => { const p = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; p.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]); } wpoly(g, p, { ...MAT(col, { depth: 6 }), lw: 2.4 }); };
// ---- props (origin = floor, bottom centre; y up is negative) -----------------------------------------
const WPROP = {
  sofa(g, o) { const w = o.w || 430, c = o.col || '#6b8fa8';
    WRR(g, -w / 2 + 16, -22, 18, 22, '#4a3626', { r: 3 }); WRR(g, w / 2 - 34, -22, 18, 22, '#4a3626', { r: 3 });
    WRR(g, -w / 2 + 28, -262, w - 56, 176, c, { r: 28 }); WRR(g, -w / 2 + 28, -100, w - 56, 80, wlight(c, .08), { r: 20 });
    wline(g, [[-w / 6, -96], [-w / 6, -26]], 2, wdark(c, .5), .6); wline(g, [[w / 6, -96], [w / 6, -26]], 2, wdark(c, .5), .6);
    WRR(g, -w / 2, -172, 62, 152, wdark(c, .12), { r: 26 }); WRR(g, w / 2 - 62, -172, 62, 152, wdark(c, .12), { r: 26 });
    WRP(g, [[-w / 2 + 84, -190], [-w / 2 + 150, -200], [-w / 2 + 160, -128], [-w / 2 + 90, -118]], o.pil || '#e8b24a'); },
  armchair(g, o) { WPROP.sofa(g, { ...o, w: 230 }); },
  coffee(g) { WRR(g, -90, -62, 180, 14, '#8a5f3c'); WRR(g, -80, -48, 10, 48, '#5b3d27', { r: 2 }); WRR(g, 70, -48, 10, 48, '#5b3d27', { r: 2 });
    WRR(g, -50, -78, 46, 16, '#c9503f', { r: 2 }); WRR(g, -46, -90, 38, 12, '#f2eada', { r: 2 }); WRR(g, 20, -80, 22, 18, '#f2eada', { r: 6 }); wline(g, [[26, -90], [28, -102], [24, -112]], 2, '#ffffff', .6); },
  tv(g) { WRR(g, -190, -190, 380, 24, '#6b4a33'); WRR(g, -170, -166, 18, 166, '#4a3220', { r: 2 }); WRR(g, 152, -166, 18, 166, '#4a3220', { r: 2 });
    WRR(g, -150, -420, 300, 190, '#16141c', { r: 8 }); WRR(g, -140, -410, 280, 170, '#2a3a6a', { r: 4, m: { depth: 0 } }); WRP(g, [[-140, -300], [-60, -330], [30, -290], [140, -340], [140, -240], [-140, -240]], '#4a6aaa', { lw: 1.6 }); WRR(g, -30, -232, 60, 8, '#16141c', { r: 2 }); },
  shelf(g, o) { const w = o.w || 260, h = o.h || 500; WRR(g, -w / 2, -h, w, h, '#8a5f3c', { r: 4 });
    for (let r = 0; r < 4; r++) { const y0 = -h + 14 + r * ((h - 30) / 4), hh = (h - 30) / 4 - 10; WRR(g, -w / 2 + 10, y0, w - 20, hh, '#3a2a1c', { r: 2, m: { depth: 0 } }); let x = -w / 2 + 14; for (let i = 0; i < 9; i++) { const bw = 12 + hash(r * 9 + i) * 14, bh = hh * (.65 + hash(r * 4 + i + 3) * .32); if (x + bw > w / 2 - 12) break; WRR(g, x, y0 + hh - bh, bw, bh, pick(BCOLS, r * 11 + i), { r: 1, lw: 1.6 }); x += bw + 2; } } },
  lamp(g, o) { WRR(g, -4, -430, 8, 430, '#3a3a44', { r: 2 }); WRO(g, 0, -4, 36, 9, '#3a3a44'); WRP(g, [[-46, -380], [46, -380], [62, -450], [-62, -450]], o.col || '#f2d9a0', { m: { depth: 4 } }); },
  plant(g, o) { WRP(g, [[-34, -84], [34, -84], [26, 0], [-26, 0]], '#c9743f'); WRR(g, -36, -94, 72, 14, '#d88a50', { r: 4 });
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4, l = 150 + hash(i + (o.seed || 0)) * 90; WRP(g, [[0, -92], [Math.sin(a) * l * .5 - 24, -92 - l * .6], [Math.sin(a) * l, -92 - l], [Math.sin(a) * l * .5 + 24, -92 - l * .5]], pick(['#3a8a4c', '#4aa05a', '#2e7a40'], i), { lw: 2.2 }); } },
  table(g, o) { const w = o.w || 400; WRR(g, -w / 2, -178, w, 16, '#b0804f'); WRR(g, -w / 2 + 22, -162, w - 44, 20, '#7a5636', { r: 2 }); WRR(g, -w / 2 + 26, -142, 16, 142, '#7a5636', { r: 2 }); WRR(g, w / 2 - 42, -142, 16, 142, '#7a5636', { r: 2 });
    if (o.cloth) { WRP(g, [[-w / 2 - 6, -182], [w / 2 + 6, -182], [w / 2 + 14, -110], [-w / 2 - 14, -110]], o.cloth, { m: { depth: 6 } }); }
    for (const [dx, k] of o.items || []) WPROP.dish(g, dx, k); },
  dish(g, dx, k) { const y = -178; if (k === 'plate') { WRO(g, dx, y - 2, 40, 7, '#f4f0e8'); WRO(g, dx, y - 8, 24, 4, '#e0a050'); WRR(g, dx - 10, y - 18, 20, 12, '#8a5a2a', { r: 6 }); }
    if (k === 'bowl') { WRP(g, [[dx - 34, y - 28], [dx + 34, y - 28], [dx + 22, y], [dx - 22, y]], '#5a8ac9'); WRO(g, dx, y - 28, 34, 6, '#e8c870'); }
    if (k === 'cup') { WRR(g, dx - 12, y - 28, 24, 28, '#f2eada', { r: 5 }); wline(g, [[dx - 4, y - 36], [dx - 2, y - 48], [dx - 6, y - 58]], 2, '#ffffff', .6); }
    if (k === 'bread') { WRO(g, dx, y - 14, 38, 16, '#c9873f'); wline(g, [[dx - 14, y - 20], [dx - 8, y - 10]], 2, '#8a5a2a'); wline(g, [[dx + 4, y - 22], [dx + 10, y - 10]], 2, '#8a5a2a'); }
    if (k === 'pot') { WRR(g, dx - 40, y - 46, 80, 46, '#8a8f98', { r: 8 }); WRR(g, dx - 46, y - 52, 92, 10, '#a8aeb8', { r: 4 }); }
    if (k === 'laptop') { WRP(g, [[dx - 56, y - 6], [dx + 56, y - 6], [dx + 48, y - 2], [dx - 48, y - 2]], '#9aa0aa'); WRR(g, dx - 50, y - 88, 100, 84, '#2a2a34', { r: 6 }); WRR(g, dx - 44, y - 82, 88, 72, '#6aa8d8', { r: 3, m: { depth: 0 } }); } },
  chair(g, o) { const s = o.dir || 1; g.save(); g.scale(s, 1); WRR(g, -34, -104, 84, 14, '#8a5f3c', { r: 4 }); WRR(g, -32, -90, 10, 90, '#5b3d27', { r: 2 }); WRR(g, 34, -90, 10, 90, '#5b3d27', { r: 2 }); WRR(g, -36, -240, 14, 140, '#8a5f3c', { r: 4 }); g.restore(); },
  fridge(g) { WRR(g, -95, -540, 190, 540, '#dfe6ec', { r: 16 }); wline(g, [[-95, -330], [95, -330]], 3); WRR(g, 66, -470, 9, 80, '#8a929c', { r: 4 }); WRR(g, 66, -300, 9, 100, '#8a929c', { r: 4 });
    WRR(g, -50, -430, 34, 40, '#f4d86a', { r: 1, lw: 1.6 }); WRR(g, -20, -400, 30, 30, '#e87a8a', { r: 1, lw: 1.6 }); },
  counter(g, o) { const w = o.w || 340; WRR(g, -w / 2, -190, w, 190, '#7a5a40', { r: 3 }); WRR(g, -w / 2 - 8, -208, w + 16, 20, '#e8e2d4', { r: 3 });
    for (let x = -w / 2 + w / 3; x < w / 2 - 20; x += w / 3) wline(g, [[x, -184], [x, -6]], 2.4);
    for (let x = -w / 2 + w / 6; x < w / 2; x += w / 3) WRR(g, x - 3, -150, 6, 28, '#d8d2c2', { r: 3, lw: 1.6 });
    if (o.sink) { WRR(g, -50, -218, 100, 14, '#b8c0c8', { r: 4 }); WRR(g, 20, -270, 8, 52, '#b8c0c8', { r: 3 }); WRR(g, 8, -276, 28, 10, '#b8c0c8', { r: 4 }); }
    if (o.kettle) { WRP(g, [[-w / 2 + 40, -208], [-w / 2 + 96, -208], [-w / 2 + 88, -266], [-w / 2 + 48, -266]], '#c9503f'); WRR(g, -w / 2 + 96, -250, 22, 6, '#c9503f', { r: 3 }); }
    if (o.fruit) { WRP(g, [[w / 2 - 110, -226], [w / 2 - 40, -226], [w / 2 - 50, -208], [w / 2 - 100, -208]], '#c9a070'); [[-90, '#d8504a'], [-72, '#e8c04a'], [-55, '#8ac04a']].forEach(([dx, c2]) => WRO(g, w / 2 + dx, -236, 13, 13, c2)); } },
  stove(g) { WRR(g, -92, -190, 184, 190, '#c0c6cc', { r: 4 }); WRR(g, -84, -150, 168, 120, '#2a2a30', { r: 6 }); WRR(g, -76, -142, 152, 104, '#4a5058', { r: 4, m: { depth: 0 } }); WRR(g, -80, -208, 160, 18, '#9aa0a8', { r: 3 }); [-40, 40].forEach(x => WRO(g, x, -210, 24, 6, '#16141c')); WPROP.dish(g, -40, 'pot'); },
  cabinetsUp(g, o) { const w = o.w || 340; WRR(g, -w / 2, -620, w, 190, '#8a6a4a', { r: 4 }); for (let x = -w / 2 + w / 3; x < w / 2 - 20; x += w / 3) wline(g, [[x, -614], [x, -436]], 2.4); for (let x = -w / 2 + w / 6; x < w / 2; x += w / 3) WRR(g, x - 3, -470, 6, 30, '#d8d2c2', { r: 3, lw: 1.6 }); },
  bed(g, o) { const w = o.w || 620, c = o.col || '#5a7ab0'; WRR(g, -w / 2, -70, w, 70, '#6b4a33', { r: 4 }); WRR(g, -w / 2 + 8, -124, w - 16, 62, '#f4f0ea', { r: 14 });
    WRP(g, [[-w / 2 + 160, -140], [w / 2 - 6, -140], [w / 2 + 6, -40], [-w / 2 + 150, -40]], c, { m: { depth: 8 } }); for (let i = 0; i < 4; i++) wline(g, [[-w / 2 + 200 + i * 90, -134], [-w / 2 + 190 + i * 90, -50]], 2, wdark(c, .5), .5);
    WRR(g, -w / 2 + 16, -182, 124, 64, '#fbf8f2', { r: 24 }); WRR(g, -w / 2 - 22, -330, 38, 330, '#6b4a33', { r: 6 }); },
  nightstand(g, o) { WRR(g, -64, -150, 128, 150, '#8a5f3c', { r: 4 }); wline(g, [[-64, -100], [64, -100]], 2.4); WRR(g, -10, -125, 20, 8, '#d8d2c2', { r: 3, lw: 1.6 }); WRR(g, -6, -190, 12, 44, '#3a3a44', { r: 2 }); WRP(g, [[-34, -190], [34, -190], [46, -250], [-46, -250]], o.shade || '#f2d9a0', { m: { depth: 4 } }); WRR(g, -30, -166, 36, 16, '#c9503f', { r: 2, lw: 1.6 }); },
  desk(g, o) { const w = o.w || 440; WRR(g, -w / 2, -190, w, 14, '#a8784a'); WRR(g, -w / 2 + 14, -176, 16, 176, '#6b4a33', { r: 2 }); WRR(g, w / 2 - 30, -176, 16, 176, '#6b4a33', { r: 2 }); WRR(g, w / 2 - 150, -176, 120, 100, '#8a5f3c', { r: 3 }); wline(g, [[w / 2 - 150, -130], [w / 2 - 30, -130]], 2.2);
    WPROP.dish(g, -60, 'laptop'); WRR(g, 80, -214, 28, 24, '#f2eada', { r: 5 }); WRR(g, 120, -206, 60, 16, '#e8c04a', { r: 1, lw: 1.6 }); },
  bench(g, o) { const w = o.w || 600; WRR(g, -w / 2, -226, w, 20, '#3a4650', { r: 3 }); WRR(g, -w / 2 + 10, -206, w - 20, 206, '#d8dee2', { r: 3 }); for (let x = -w / 2 + w / 4; x < w / 2 - 20; x += w / 4) wline(g, [[x, -200], [x, -6]], 2.4);
    for (let x = -w / 2 + w / 8; x < w / 2; x += w / 4) WRR(g, x - 3, -150, 6, 26, '#8a929c', { r: 3, lw: 1.6 });
    [[-w * .33, '#6ab8d8'], [-w * .18, '#e87a8a'], [w * .02, '#8ad89a']].forEach(([dx, c2], i) => { WRP(g, [[dx - 8, -300], [dx + 8, -300], [dx + 8, -270], [dx + 30, -226], [dx - 30, -226], [dx - 8, -270]], '#e8f0f4', { lw: 2, m: { depth: 3 } }); WRP(g, [[dx - 20, -243], [dx + 20, -243], [dx + 30, -226], [dx - 30, -226]], c2, { lw: 1.6 }); });
    WRR(g, w * .22, -330, 140, 104, '#16141c', { r: 6 }); WRR(g, w * .22 + 8, -322, 124, 82, '#6a9ad8', { r: 3, m: { depth: 0 } }); WRP(g, [[w * .22 + 14, -270], [w * .22 + 44, -290], [w * .22 + 80, -262], [w * .22 + 124, -304], [w * .22 + 124, -250], [w * .22 + 14, -250]], '#aad0f0', { lw: 1.4 }); WRR(g, w * .22 + 62, -226, 16, 10, '#3a4650', { r: 2 }); },
  stool(g) { WRR(g, -30, -112, 60, 14, '#3a4650', { r: 5 }); WRR(g, -4, -98, 8, 98, '#8a929c', { r: 2 }); WRO(g, 0, -4, 34, 7, '#3a4650'); },
  beanbag(g, o) { WRP(g, [[-90, 0], [-100, -50], [-60, -110], [10, -128], [80, -92], [104, -30], [96, 0]], o.col || '#d8504a', { m: { depth: 10 } }); wline(g, [[-40, -90], [0, -60], [50, -80]], 2, wdark(o.col || '#d8504a', .5), .6); },
  rugFloor(g, o) { const w = o.w || 700, c = o.col || '#b85a4a'; WRO(g, 0, 0, w / 2, 56, c); WRO(g, 0, 0, w / 2 - 28, 40, wlight(c, .2)); WRO(g, 0, 0, w / 2 - 70, 24, c); }
};
// wall decorations: origin = wall x, h = height above the floor (units)
const WALLP = {
  window(g, o) { const w = o.w || 300, h = o.h || 330, P = TOD[o.view || 'day'] || TOD.day, x = -w / 2, y = -h - (o.sill === undefined ? 150 : o.sill);
    WRR(g, x - 14, y - 14, w + 28, h + 28, '#efe9dc', { r: 4 }); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = vgrad(g, y, y + h, [[0, P.top], [.6, P.mid || P.top], [1, P.low || P.mid]]); g.fillRect(x, y, w, h);
    if (o.view === 'night') { for (let i = 0; i < 14; i++) fill(g, circle(x + hash(i) * w, y + hash(i + 3) * h * .6, 1.5), '#fff6dc', .8); fill(g, circle(x + w * .72, y + h * .25, 22), '#eef3ff'); }
    const bc = o.view === 'night' ? '#141c3a' : '#8aa0b8'; for (let i = 0; i < 6; i++) { const bw = 40 + hash(i + 7) * 40, bh = 70 + hash(i + 2) * 120; g.fillStyle = bc; g.fillRect(x + i * (w / 5.5) - 10, y + h - bh, bw, bh); if (o.view === 'night') for (let j = 0; j < 5; j++) if (hash(i * 5 + j) > .5) { g.fillStyle = '#ffd88a'; g.fillRect(x + i * (w / 5.5) - 4 + (j % 2) * 18, y + h - bh + 12 + Math.floor(j / 2) * 24, 9, 12); } }
    g.restore(); wline(g, [[0, y], [0, y + h]], 3, '#efe9dc'); wline(g, [[x, y + h * .5], [x + w, y + h * .5]], 3, '#efe9dc'); WRR(g, x - 22, y + h + 12, w + 44, 12, '#efe9dc', { r: 3 });
    if (o.curtain) { WRP(g, [[x - 30, y - 24], [x + 40, y - 24], [x + 22, y + h + 6], [x - 34, y + h + 6]], o.curtain, { m: { depth: 6 } }); WRP(g, [[x + w - 40, y - 24], [x + w + 30, y - 24], [x + w + 34, y + h + 6], [x + w - 22, y + h + 6]], o.curtain, { m: { depth: 6 } }); } },
  door(g, o) { wdoor(g, -62, -(o.h || 600), 124, o.h || 600, o.col || '#8a5f3c'); },
  frame(g, o) { const w = o.w || 120, h = o.h || 90, y = -(o.up || 330); WRR(g, -w / 2 - 8, y - h / 2 - 8, w + 16, h + 16, '#5b3d27', { r: 3 }); WRR(g, -w / 2, y - h / 2, w, h, '#f2eada', { r: 1, m: { depth: 0 } });
    WRP(g, [[-w / 2, y + h / 2], [-w / 4, y - h / 6], [0, y + h / 8], [w / 4, y - h / 3], [w / 2, y + h / 2]], o.col || '#7aa0c8', { lw: 1.6, m: { depth: 3 } }); fill(g, circle(w / 4, y - h / 3, 10), '#f2c84a'); },
  clock(g, o) { const y = -(o.up || 420); wcirc(g, 0, y, 34, { ...MAT('#f6f2e8', { depth: 4 }), lw: 3 }); wline(g, [[0, y], [0, y - 22]], 3); wline(g, [[0, y], [16, y + 6]], 3); },
  shelf(g, o) { const y = -(o.up || 380), w = o.w || 200; WRR(g, -w / 2, y, w, 12, '#8a5f3c', { r: 2 }); WRR(g, -w / 2 + 14, y - 46, 22, 46, '#6ab8d8', { r: 3 }); WRR(g, -w / 2 + 50, y - 34, 18, 34, '#e8b24a', { r: 2 }); WRR(g, w / 2 - 70, y - 54, 44, 54, '#d8504a', { r: 2 }); },
  poster(g, o) { const y = -(o.up || 380); WRR(g, -50, y - 70, 100, 140, o.col || '#e8504a', { r: 2 }); WRO(g, 0, y - 20, 30, 30, '#f2e08a'); WRR(g, -34, y + 34, 68, 8, '#f2eada', { r: 1, lw: 1.4 }); },
  board(g, o) { const w = o.w || 380, h = o.h || 190, y = -(o.up || 340); WRR(g, -w / 2 - 8, y - h - 8, w + 16, h + 16, '#8a929c', { r: 4 }); WRR(g, -w / 2, y - h, w, h, '#f8f8f4', { r: 2, m: { depth: 0 } });
    wline(g, [[-w / 2 + 24, y - h + 36], [-w / 2 + 170, y - h + 36]], 2.6, '#3a5ac9'); wline(g, [[-w / 2 + 24, y - h + 64], [-w / 2 + 130, y - h + 64]], 2.6, '#3a5ac9');
    wline(g, [[30, y - 28], [30, y - h + 28], [w / 2 - 24, y - 28]], 2.6, '#2a2a34'); wline(g, [[40, y - 50], [80, y - 60], [110, y - 98], [150, y - 120]], 3, '#d8504a'); wline(g, [[40, y - 44], [80, y - 74], [110, y - 90], [150, y - 100]], 3, '#3a8a5a'); },
  strings(g, o) { const w = o.w || 700, y = -(o.up || 470); const pts = []; for (let i = 0; i <= 20; i++) pts.push([-w / 2 + i / 20 * w, y + Math.sin(i / 20 * Math.PI) * 40]); wline(g, pts, 2, '#3a3a44', .8); pts.forEach((p, i) => { if (i % 2) { wcirc(g, p[0], p[1] + 10, 7, { ...MAT(pick(['#f2d86a', '#f08a8a', '#8ad8f0', '#a8e88a'], i), { depth: 0 }), lw: 1.4 }); glow(g, p[0], p[1] + 10, 40, '255,220,150', .35); } }); },
  calendar(g, o) { const y = -(o.up || 400); WRR(g, -34, y - 44, 68, 88, '#f6f2e8', { r: 2 }); WRR(g, -34, y - 44, 68, 18, '#d8504a', { r: 2 }); for (let i = 0; i < 12; i++) fill(g, circle(-22 + (i % 4) * 15, y - 8 + Math.floor(i / 4) * 14, 2.4), '#3a3a44', .7); }
};
// ---- room definitions ---------------------------------------------------------------------------------------
// wall: paint + pattern; floor: wood | tile | carpet; items: [kind, x, layer(back|mid|fg|wall|floor), opts]
const WROOMS = {
  living: { wall: '#e0c4a2', pat: 'stripe', floor: 'wood', fcol: '#a8784a', lights: [[2600, 440], [140, 440]], at: { sofa: 1300, tv: 2500, shelf: 150, window: 1900, door: 3700 }, items: [
    ['window', 1900, 'wall', { w: 380, h: 400, curtain: '#b8504a' }], ['frame', 1300, 'wall', { w: 150, h: 100, up: 380, col: '#7aa0c8' }], ['frame', 700, 'wall', { w: 100, h: 130, up: 340, col: '#c9906a' }], ['clock', 2900, 'wall', { up: 440 }], ['door', 3700, 'wall', {}], ['shelf', 700, 'wall', { up: 300 }],
    ['rugFloor', 1500, 'floor', { w: 900, col: '#b85a4a' }], ['shelf', 150, 'back', { w: 280, h: 520 }], ['tv', 2500, 'back', {}], ['plant', 3200, 'back', { seed: 1 }], ['lamp', 2780, 'back', {}], ['sofa', 1300, 'back', { w: 640, col: '#6b8fa8' }], ['armchair', 1900, 'back', { col: '#c98a4a', pil: '#6ab8d8' }], ['coffee', 1620, 'mid', {}], ['plant', -300, 'fg', { seed: 4 }], ['lamp', 3500, 'fg', {}] ] },
  kitchen: { wall: '#e8d6a8', pat: 'tile', floor: 'tile', fcol: '#d8cdb8', lights: [[1900, 540]], at: { fridge: 100, counter: 520, stove: 900, table: 1900, window: 1500, door: 3300 }, items: [
    ['window', 1500, 'wall', { w: 300, h: 290, up: 0, curtain: '#e8c04a' }], ['cabinetsUp', 560, 'wall', { w: 400 }], ['cabinetsUp', 960, 'wall', { w: 360 }], ['clock', 2600, 'wall', { up: 450 }], ['frame', 2300, 'wall', { w: 110, h: 140, up: 420, col: '#8ac08a' }], ['calendar', 2900, 'wall', { up: 400 }], ['door', 3300, 'wall', {}],
    ['fridge', 130, 'back', {}], ['counter', 500, 'back', { w: 380, sink: true, kettle: true }], ['stove', 860, 'back', {}], ['counter', 1180, 'back', { w: 280, fruit: true }], ['rugFloor', 1900, 'floor', { w: 760, col: '#6ab0a8' }], ['chair', 1620, 'back', { dir: 1 }], ['chair', 2200, 'back', { dir: -1 }], ['table', 1900, 'mid', { w: 440, cloth: '#e8504a', items: [[-130, 'plate'], [-20, 'bread'], [90, 'cup'], [150, 'bowl']] }], ['plant', 2900, 'back', { seed: 7 }], ['plant', -300, 'fg', { seed: 5 }] ] },
  bedroom: { wall: '#7a86b8', pat: 'plain', floor: 'carpet', fcol: '#4a4a6a', lights: [[1050, 420], [1950, 340]], at: { bed: 1500, desk: 2700, window: 2100, lamp: 1050 }, items: [
    ['window', 2100, 'wall', { w: 280, h: 330, view: 'night', curtain: '#3a4a8a' }], ['poster', 600, 'wall', { up: 400, col: '#d8604a' }], ['frame', 1500, 'wall', { w: 170, h: 100, up: 520, col: '#8a90c8' }], ['shelf', 2700, 'wall', { up: 480 }], ['strings', 800, 'wall', { w: 600, up: 520 }],
    ['rugFloor', 1500, 'floor', { w: 860, col: '#3a3a5a' }], ['nightstand', 1050, 'back', { shade: '#f2c070' }], ['bed', 1500, 'back', { w: 620, col: '#5a7ab0' }], ['desk', 2700, 'back', { w: 440 }], ['chair', 2420, 'back', { dir: 1 }], ['beanbag', 3300, 'back', { col: '#d8604a' }], ['plant', -300, 'fg', { seed: 9 }] ] },
  lab: { wall: '#cfd8da', pat: 'plain', floor: 'tile', fcol: '#bfc6c8', lights: [], at: { board: 1000, bench: 1900, window: 2900, door: 100 }, items: [
    ['door', 100, 'wall', { col: '#6a8a9a' }], ['board', 1000, 'wall', { w: 460, h: 220, up: 360 }], ['window', 2900, 'wall', { w: 360, h: 260, up: 0 }], ['clock', 1750, 'wall', { up: 480 }], ['poster', 2300, 'wall', { up: 360, col: '#4a7ac9' }], ['frame', 3500, 'wall', { w: 120, h: 90, up: 400, col: '#8a90c8' }],
    ['shelf', 600, 'back', { w: 240, h: 460 }], ['bench', 1900, 'back', { w: 620 }], ['stool', 1620, 'back', {}], ['stool', 2200, 'back', {}], ['bench', 3250, 'back', { w: 520 }], ['plant', 2650, 'back', { seed: 3 }] ] },
  dorm: { wall: '#b8a4c8', pat: 'plain', floor: 'carpet', fcol: '#8a7a9a', lights: [[600, 420], [3000, 420]], at: { sofa: 1500, window: 2300, poster: 700, strings: 1500 }, items: [
    ['strings', 1500, 'wall', { w: 1100, up: 540 }], ['window', 2300, 'wall', { w: 300, h: 300, view: 'golden', curtain: '#e8a0b0' }], ['poster', 700, 'wall', { up: 420, col: '#4a8ac9' }], ['poster', 900, 'wall', { up: 380, col: '#e8a04a' }], ['frame', 1500, 'wall', { w: 190, h: 110, up: 380, col: '#7aa0c8' }], ['calendar', 3000, 'wall', { up: 420 }], ['door', 3500, 'wall', {}],
    ['rugFloor', 1500, 'floor', { w: 960, col: '#e8a0b0' }], ['lamp', 500, 'back', {}], ['sofa', 1300, 'back', { w: 640, col: '#e0765a', pil: '#f2d86a' }], ['beanbag', 2050, 'back', { col: '#4a8ac9' }], ['desk', 2800, 'back', { w: 400 }], ['coffee', 1620, 'mid', {}], ['plant', -300, 'fg', { seed: 2 }], ['lamp', 3300, 'fg', {}] ] }
};
const RMCACHE = {};
function wallPlate(g, R, k) {
  const y0 = FLR - 2200, y1 = rmY() + 30;
  g.fillStyle = R.wall; g.fillRect(WRM.x0, y0, WRM.x1 - WRM.x0, y1 - y0);
  if (R.pat === 'stripe') { g.fillStyle = wlight(R.wall, .22); for (let x = WRM.x0; x < WRM.x1; x += 90) g.fillRect(x, y0, 44, y1 - y0); }
  if (R.pat === 'tile') { g.strokeStyle = wdark(R.wall, .18); g.lineWidth = 2; g.globalAlpha = .5; for (let x = WRM.x0; x < WRM.x1; x += 70) { g.beginPath(); g.moveTo(x, FLR - 760); g.lineTo(x, y1); g.stroke(); } for (let y = FLR - 760; y < y1; y += 70) { g.beginPath(); g.moveTo(WRM.x0, y); g.lineTo(WRM.x1, y); g.stroke(); } g.globalAlpha = 1; }
  if (typeof morePattern === 'function') morePattern(g, R, y0, y1);
  // lower wainscot + skirting + soft shadow where wall meets floor
  const wain = rmY() - 150 * CK; g.fillStyle = wdark(R.wall, .1); g.fillRect(WRM.x0, wain, WRM.x1 - WRM.x0, y1 - wain); wline(g, [[WRM.x0, wain], [WRM.x1, wain]], 3, wdark(R.wall, .5), .7);
  WRR(g, WRM.x0, y1 - 44 * CK, WRM.x1 - WRM.x0, 44 * CK, wlight(R.wall, .6), { r: 0 });
  g.fillStyle = vgrad(g, y0, y0 + 700, [[0, 'rgba(10,6,20,.28)'], [1, 'rgba(10,6,20,0)']]); g.fillRect(WRM.x0, y0, WRM.x1 - WRM.x0, 700);
  for (const [kind, x, lay, o] of R.items) if (lay === 'wall') rmUnit(g, x, y1 - 30 * CK, 1, () => (WALLP[kind] || WPROP[kind])(g, { ...o, view: o.view || (R.view || 'day') }));
}
function floorPlate(g, R, k) {
  const y0 = rmY(), y1 = FLR + 1000; g.fillStyle = vgrad(g, y0, y1, [[0, wdark(R.fcol, .18)], [.25, R.fcol], [1, wdark(R.fcol, .12)]]); g.fillRect(WRM.x0, y0, WRM.x1 - WRM.x0, y1 - y0);
  g.globalAlpha = .45; g.strokeStyle = wdark(R.fcol, .5); g.lineWidth = 2;
  if (R.floor === 'wood') { for (let y = y0; y < y1; y += 46) { g.beginPath(); g.moveTo(WRM.x0, y); g.lineTo(WRM.x1, y); g.stroke(); const row = Math.floor((y - y0) / 46); for (let x = WRM.x0 + (row % 2) * 120 + hash(row) * 60; x < WRM.x1; x += 260) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 46); g.stroke(); } } }
  else if (R.floor === 'tile') { for (let y = y0; y < y1; y += 78) { g.beginPath(); g.moveTo(WRM.x0, y); g.lineTo(WRM.x1, y); g.stroke(); } for (let x = WRM.x0; x < WRM.x1; x += 120) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); } }
  else { g.globalAlpha = .12; for (let i = 0; i < 700; i++) fill(g, circle(WRM.x0 + hash(i) * (WRM.x1 - WRM.x0), y0 + hash(i + 1) * (y1 - y0), 1 + hash(i + 2) * 3), '#ffffff'); }
  if (typeof moreFloor === 'function') moreFloor(g, R, y0, y1);
  g.globalAlpha = 1; g.fillStyle = vgrad(g, y0, y0 + 90, [[0, 'rgba(10,6,20,.3)'], [1, 'rgba(10,6,20,0)']]); g.fillRect(WRM.x0, y0, WRM.x1 - WRM.x0, 90);
  for (const [kind, x, lay, o] of R.items) if (lay === 'floor') rmUnit(g, x, FLR - 40 * CK, 1, () => WPROP[kind](g, o));
}
function propPlate(g, R, lay, base) { for (const [kind, x, l, o] of R.items) if (l === lay) rmUnit(g, x, base, 1, () => WPROP[kind](g, o)); }
function roomScene(kind, tod) {
  const R = WROOMS[kind], P = TOD[tod] || TOD.indoorWarm, key = 'rm-' + kind + '-' + tod, night = tod === 'night', day = tod === 'day' || tod === 'golden';
  R.view = night ? 'night' : (tod === 'golden' ? 'golden' : 'day');
  const tintO = night ? [['#14183a', .12]] : [[tod === 'golden' ? '#ff9a4d' : '#fff0d0', .05]];
  const base = FLR - 36 * CK, yWall = rmY();
  const back = (c, cam, t) => {
    layer(c, cam, .88, () => wplate(key + 'w', [WRM.x0, FLR - 2200, WRM.x1, ly(.88, yWall) + 30], .5, g => { const s = yWall - ly(.88, yWall); g.save(); g.translate(0, -s); wallPlate(g, R, key); g.restore(); }, tintO)(c));
    layer(c, cam, 1, () => wplate(key + 'f', [WRM.x0, yWall, WRM.x1, FLR + 1000], .5, g => floorPlate(g, R, key), tintO)(c));
    layer(c, cam, .96, () => wplate(key + 'b', [WRM.x0, FLR - 1400, WRM.x1, FLR + 80], .6, g => propPlate(g, R, 'back', base), tintO)(c));
    // light: window shafts by day
    if (!night) layer(c, cam, 1, () => { const wx = R.at.window; if (wx === undefined) return; c.save(); c.globalCompositeOperation = 'lighter'; const a = .1 + .03 * Math.sin(t * .6);
      const gr = c.createLinearGradient(wx, yWall - 300, wx - 300, FLR + 200); gr.addColorStop(0, `rgba(255,236,190,${a * 2})`); gr.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(wx - 170, yWall - 330); c.lineTo(wx + 170, yWall - 330); c.lineTo(wx + 70 - 480, FLR + 240); c.lineTo(wx - 170 - 440, FLR + 240); c.fill(); c.restore(); });
  };
  const live = (c, cam, t) => { if (R.live !== 'subway') return; layer(c, cam, .88, () => { const s = yWall - ly(.88, yWall), by = yWall + 30 - 30 * CK - s;
    for (const [kind, x, lay, o] of R.items) if (kind === 'subwin') { const w = o.w, h = o.h, top = by - (o.up * CK) - h * CK, hh = h * CK, ww = w * CK, x0 = x - ww / 2; c.save(); c.beginPath(); c.rect(x0, top, ww, hh); c.clip();
      c.fillStyle = '#0e1424'; c.fillRect(x0, top, ww, hh); for (let i = 0; i < 8; i++) { const lx = x0 + ((((i * 190 - t * 1100) % 1500) + 1500) % 1500) - 200; c.fillStyle = 'rgba(255,230,160,.85)'; c.fillRect(lx, top + hh * .28, 110, 10); c.fillStyle = 'rgba(255,230,160,.25)'; c.fillRect(lx - 80, top + hh * .28 - 2, 300, 14); }
      for (let i = 0; i < 5; i++) { const lx = x0 + ((((i * 330 - t * 640) % 1500) + 1500) % 1500) - 200; c.fillStyle = 'rgba(90,120,200,.55)'; c.fillRect(lx, top + hh * .65, 60, 6); } c.restore(); } }); };
  const mid = (c, cam, t) => { live(c, cam, t); layer(c, cam, 1, () => wplate(key + 'm', [WRM.x0, FLR - 1000, WRM.x1, FLR + 80], .6, g => propPlate(g, R, 'mid', FLR - 6 * CK), tintO)(c)); };
  const front = (c, cam, t) => {
    layer(c, cam, 1.28, () => wplate(key + 'g', [WRM.x0 * 1.3, ly(1.28, FLR - 1200), WRM.x1 * 1.3, ly(1.28, FLR + 700)], .5, g => { for (const [kind, x, l, o] of R.items) if (l === 'fg') rmUnit(g, x * 1.28, ly(1.28, FLR + 560), 1.4, () => WPROP[kind](g, o)); }, [['#10081c', .3], ...tintO])(c));
    if (night) layer(c, cam, 1, () => { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#6a78b4'; c.fillRect(cam.x - W * 2, cam.y - H * 2, W * 4, H * 4); c.restore();
      c.save(); c.globalCompositeOperation = 'lighter'; for (const [lx, lh] of R.lights) { const fl = .92 + .08 * Math.sin(t * 3 + lx); glow(c, lx, FLR - lh * CK, 560 * fl, '255,190,100', .5); glow(c, lx, FLR - lh * CK, 200, '255,230,170', .45); } c.restore(); });
    else layer(c, cam, 1, () => { c.save(); c.globalCompositeOperation = 'lighter'; for (const [lx, lh] of R.lights) glow(c, lx, FLR - lh * CK, 380, '255,200,120', .16); c.restore(); });
    layer(c, cam, 1, () => wmotes(c, t, 34, cam.x - W, cam.y - H * .6, cam.x + W, cam.y + H * .4, night ? .3 : .45, night ? '255,210,150' : '255,246,210'));
  };
  return { back, mid, front, at: R.at };
}
