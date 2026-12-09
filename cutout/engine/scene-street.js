// Location: a city street. Eight depth layers, live traffic and pedestrians, lit windows and signs.
// streetBack draws everything behind the characters, streetFront everything in front.
'use strict';
const ST = { x0: -1600, x1: 9600, camMin: -300, camMax: 7600 };
const stBox = (d, top, bot) => [ST.camMin * d - W * .9 - 200, top, ST.camMax * d + W * 1.5 + 400, bot];
const SHOPS = [
  { name: 'CAFE', col: '#e8b04a', aw: ['#d2433f', '#f4ead6'], ink: '#ffe6a0', goods: 'cups' }, { name: 'BOOKS', col: '#5a7a9a', aw: ['#2f5d7c', '#e8dcc0'], ink: '#cfe6ff', goods: 'books' },
  { name: 'PIZZA', col: '#c8503a', aw: ['#3a8a5a', '#f4ead6'], ink: '#ffd7a0', goods: 'pizza' }, { name: 'FLOWERS', col: '#d889a8', aw: ['#e87a9a', '#f4ead6'], ink: '#ffe0ec', goods: 'flowers' },
  { name: 'LAUNDRY', col: '#6fa8b8', aw: ['#2f7d8c', '#f4ead6'], ink: '#d8f4ff', goods: 'none' }, { name: 'RECORDS', col: '#7a5a9a', aw: ['#5a3f8a', '#e8d6a0'], ink: '#f0d8ff', goods: 'discs' },
  { name: 'NOODLES', col: '#d8873a', aw: ['#b8302e', '#f4ead6'], ink: '#fff0c0', goods: 'bowls' }, { name: 'PHARMACY', col: '#4aa89a', aw: ['#2f8c7c', '#f4ead6'], ink: '#d8fff4', goods: 'none' }
];
function shopfront(c, x, yb, w, s, P, seed) {
  const h = 230, col = s.col;
  wrect(c, x, yb - h, w, h, { ...MAT(wdark(col, .12), { depth: 14 }), lw: 3, hatch: { color: wdark(col, .5), gap: 10, alpha: .16, angle: -.9 } });
  wrect(c, x, yb - 28, w, 28, { ...MAT(wdark(col, .45)), lw: 2.4 });
  // display window with the goods
  const ww = w - 150, wx = x + 22, wy = yb - h + 74, wh = h - 112;
  wrect(c, wx - 6, wy - 6, ww + 12, wh + 12, { ...MAT('#2a2438'), lw: 2.6 });
  c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
  c.fillStyle = vgrad(c, wy, wy + wh, [[0, P.lit > .3 ? '#ffe2a0' : '#bfe0ee'], [1, P.lit > .3 ? '#f0a850' : '#7fa8be']]); c.fillRect(wx, wy, ww, wh);
  for (let i = 0; i < 3; i++) wline(c, [[wx, wy + wh * .3 + i * wh * .24], [wx + ww, wy + wh * .3 + i * wh * .24]], 3, '#6a4a2e');
  for (let i = 0; i < Math.floor(ww / 34); i++) {
    const gx = wx + 12 + i * 34, gy = wy + wh * .3 + (i % 3) * wh * .24, cc = pick(['#d2433f', '#3f7ac9', '#e8c04a', '#4aa86a', '#9a5ac9', '#f4f0e6'], seed + i);
    if (s.goods === 'books') wrect(c, gx, gy - 30 - (i % 3) * 6, 12, 30 + (i % 3) * 6, { ...MAT(cc), lw: 1.6 });
    else if (s.goods === 'cups') { wrect(c, gx, gy - 20, 18, 20, { ...MAT('#f4f0e6'), r: 4, lw: 1.6 }); }
    else if (s.goods === 'flowers') { wcirc(c, gx + 8, gy - 24, 11, { ...MAT(cc), lw: 1.6 }); wline(c, [[gx + 8, gy - 12], [gx + 8, gy]], 2, '#3a7a4c'); }
    else if (s.goods === 'pizza') wcirc(c, gx + 10, gy - 12, 14, { ...MAT('#e8b04a'), lw: 1.6 });
    else if (s.goods === 'discs') wcirc(c, gx + 10, gy - 14, 14, { ...MAT('#1d1a26'), lw: 1.6 });
    else if (s.goods === 'bowls') wrect(c, gx, gy - 16, 24, 16, { ...MAT('#f4f0e6'), r: 8, lw: 1.6 });
    else wrect(c, gx, gy - 26, 14, 26, { ...MAT(cc), lw: 1.6 });
  }
  c.restore();
  if (P.lit > .3) bake(c, wx + ww / 2, wy + wh / 2, ww * .8, '255,190,100', .45 * P.lit);
  wdoor(c, x + w - 110, yb - h + 80, 66, h - 80, wdark(col, .35), { glass: P.lit > .3 });
  awning(c, x - 6, yb - h + 46, w + 12, 26, s.aw);
  signBoard(c, x + w * .14, yb - h + 6, w * .72, 40, s.name, { col: wdark(col, .5), ink: s.ink, glow: P.lit > .3 });
  if (P.lit > .3) bake(c, x + w / 2, yb - h + 26, w * .7, '255,200,120', .25 * P.lit);
}
function apartment(c, x, yb, w, h, col, P, seed, o = {}) {
  wrect(c, x, yb - h, w, h, { ...MAT(col, { depth: 18 }), lw: 3, hatch: { color: wdark(col, .5), gap: 12, alpha: .15, angle: -.9 } });
  wrect(c, x - 7, yb - h - 16, w + 14, 18, { ...MAT(wlight(col, .12)), lw: 2.6 });
  const fl = Math.max(2, Math.round((h - 60) / 140)), cl = Math.max(2, Math.round(w / 92)), fh = (h - 70) / fl;
  for (let r = 0; r < fl; r++) for (let q = 0; q < cl; q++) {
    const wx = x + (q + .5) * w / cl - 22, wy = yb - h + 34 + r * fh, id = seed + r * 17 + q * 3, lit = hash(id) < P.lit * .75 ? 1 : 0;
    winP(c, wx, wy, 44, 66, { lit, seed: id, frame: wlight(col, .5), glass: P.lit < .3 ? '#8fc0dc' : '#3a5a86' });
    if (hash(id + 5) > .74) { wrect(c, wx - 12, wy + 70, 68, 8, { ...MAT('#2b2438'), lw: 2 }); for (let k = 0; k < 6; k++) wline(c, [[wx - 10 + k * 12, wy + 70], [wx - 10 + k * 12, wy + 34]], 2, '#2b2438'); if (hash(id + 8) > .4) { bushP(c, wx + 22, wy + 70, .36, '#4a9a5c'); } }
    else if (hash(id + 11) > .8) wrect(c, wx + 6, wy + 76, 32, 22, { ...MAT('#c9ccd2'), lw: 2 });
  }
  if (hash(seed + 91) > .5) { const t = hash(seed) > .5; wrect(c, x + w * .62, yb - h - 74, 54, 58, { ...MAT('#7a6a58'), r: 4, lw: 2.6 }); wpoly(c, [[x + w * .62 - 8, yb - h - 74], [x + w * .62 + 27, yb - h - 98], [x + w * .62 + 62, yb - h - 74]], { ...MAT('#4a3a30'), lw: 2.4 }); }
  else { wline(c, [[x + w * .3, yb - h - 16], [x + w * .3, yb - h - 96]], 3); wline(c, [[x + w * .3 - 20, yb - h - 70], [x + w * .3 + 20, yb - h - 70]], 3); wline(c, [[x + w * .3 - 14, yb - h - 54], [x + w * .3 + 14, yb - h - 54]], 3); }
  if (o.fire) { for (let r = 0; r < fl - 1; r++) { const y0 = yb - h + 34 + r * fh + 96, xx = x + w - 20; wline(c, [[xx - 58, y0], [xx, y0]], 5); wline(c, [[xx - 58, y0], [xx - 12, y0 + fh - 30]], 3); wline(c, [[xx - 56, y0 + 34], [xx - 4, y0 + 34]], 2.4); } }
}
function skylineLayer(c, d, seed, hmin, hmax, wmin, wmax, base, col, detail, P) {
  const S = d < .12 ? 1.5 : d < .2 ? 1.8 : 2.1;
  for (const b of spans(seed, (ST.camMin * d - W) / S, (ST.camMax * d + W * 1.8) / S, wmin, wmax, 14)) {
    const h = rnd(hmin, hmax, b.i + 1), bc = mixHex(col, pick(['#8a98b8', '#6f7f9f', '#9aa8c4', '#7c88a8'], b.i), .4);
    wrect(c, b.x, base - h, b.w, h + 600, { base: bc, lw: detail ? 2 : 0, ink: detail ? mixHex(bc, '#10081c', .5) : null, amp: .4, ...(detail ? { shade: wdark(bc, .35), depth: 12, rim: wlight(bc, .3) } : {}) });
    if (hash(b.i + 3) > .6) { wline(c, [[b.x + b.w / 2, base - h], [b.x + b.w / 2, base - h - rnd(40, 120, b.i + 4)]], 3, mixHex(bc, '#10081c', .4)); }
    const stepY = detail ? 40 : 56, stepX = detail ? 28 : 36;
    for (let y = base - h + 24; y < base - 40; y += stepY) for (let x = b.x + 12; x < b.x + b.w - 20; x += stepX) {
      if (hash(b.i * 31 + x * .37 + y * .11) < P.lit * .5) fill(c, box(x, y, detail ? 14 : 18, detail ? 20 : 26), '#ffd98a', .75);
      else if (detail && hash(b.i * 17 + x + y) > .7) fill(c, box(x, y, 14, 20), '#bfe0f0', P.lit > .3 ? .12 : .3);
    }
  }
}
// ground: sidewalk band where characters stand, plus the curb
function sidewalkPlate(c, P, key) {
  const y0 = ly(1, FLR - 70), y1 = ly(1, FLR + 130);
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#8f8a9c'); g.addColorStop(1, '#b6b0bf'); c.fillStyle = g; c.fillRect(ST.x0, y0, ST.x1 - ST.x0, y1 - y0);
  wline(c, [[ST.x0, y0], [ST.x1, y0]], 3, '#4a4560', .8);
  for (let x = ST.x0; x < ST.x1; x += 150) { wline(c, [[x, y0 + 4], [x - 40, y1]], 2, '#6c6682', .55); }
  for (let i = 1; i < 4; i++) { const y = y0 + (y1 - y0) * (i / 4) ** 1.3; wline(c, [[ST.x0, y], [ST.x1, y]], 1.6, '#6c6682', .45); }
  // curb face + gutter
  wrect(c, ST.x0, y1, ST.x1 - ST.x0, 30, { ...MAT('#a9a3b4'), lw: 3, amp: .3 });
  c.fillStyle = '#3c374c'; c.fillRect(ST.x0, y1 + 30, ST.x1 - ST.x0, 40);
  // soot, cracks, gum, leaves
  for (let i = 0; i < 90; i++) { const x = ST.x0 + hash(i * 1.3) * (ST.x1 - ST.x0), y = y0 + 10 + hash(i * 2.1) * (y1 - y0 - 20); fill(c, oval(x, y, 4 + hash(i) * 10, 2 + hash(i + 3) * 3), '#4a4560', .25); }
  for (let i = 0; i < 40; i++) { const x = ST.x0 + hash(i * 5.1) * (ST.x1 - ST.x0), y = y0 + 14 + hash(i * 7.7) * (y1 - y0 - 28); wline(c, [[x, y], [x + 18, y + 4], [x + 30, y - 2]], 1.4, '#4a4560', .45); }
}
// paint fn at scale S while keeping ink lines at their normal pixel weight
function atScale(g, S, fn) { g.save(); g.scale(S, S); const k = DD.k; DD.k = k / S; fn(); DD.k = k; g.restore(); }
function streetScene(tod) {
  const P = TOD[tod], k = 'st-' + tod, tintO = [[P.tint, P.tintA]];
  const hz = (a) => [[P.haze, a], ...tintO];
  const nightMul = tod === 'night' ? .55 : 1;
  const back = (c, cam, t) => {
    layer(c, cam, .03, () => { skyFill(c, cam, tod); cloudsAt(c, t, tod, FLR - 2000, 900, 9, tod === 'night' ? .5 : .85); });
    layer(c, cam, .09, () => wplate(k + 'a', stBox(.09, ly(.09, FLR - 1900), ly(.09, FLR - 380)), .3, g => atScale(g, 1.5, () => skylineLayer(g, .09, 11, 380, 900, 130, 240, ly(.09, FLR - 380) / 1.5, '#7a8fb4', false, P)), hz(.62))(c));
    layer(c, cam, .18, () => wplate(k + 'b', stBox(.18, ly(.18, FLR - 1800), ly(.18, FLR - 300)), .4, g => atScale(g, 1.8, () => skylineLayer(g, .18, 29, 320, 760, 150, 280, ly(.18, FLR - 300) / 1.8, '#6a7fa6', true, P)), hz(.5))(c));
    // the red beacon on the tallest tower, live
    layer(c, cam, .18, () => { const bx = 3400 * .18 + 120; glow(c, bx, ly(.18, FLR - 1060), 70, '255,60,50', .5 * (.5 + .5 * Math.sin(t * 2.2))); });
    layer(c, cam, .34, () => wplate(k + 'c', stBox(.34, ly(.34, FLR - 1700), ly(.34, FLR - 200)), .5, g => atScale(g, 2.1, () => skylineLayer(g, .34, 53, 380, 820, 190, 330, ly(.34, FLR - 200) / 2.1, '#5f6f98', true, P)), hz(.38))(c));
    layer(c, cam, .58, () => wplate(k + 'd', stBox(.58, ly(.58, FLR - 1900), ly(.58, FLR - 90)), .6, g => atScale(g, 2.1, () => {
      spans(71, (ST.camMin * .58 - W) / 2.1, (ST.camMax * .58 + W * 1.8) / 2.1, 240, 380, 10).forEach(b => apartment(g, b.x, ly(.58, FLR - 90) / 2.1, b.w, rnd(520, 980, b.i), pick(BCOLS, b.i), P, b.i, { fire: hash(b.i + 2) > .55 }));
    }), hz(.2))(c));
    layer(c, cam, .82, () => wplate(k + 'e', stBox(.82, ly(.82, FLR - 1100), ly(.82, FLR - 36)), .8, g => atScale(g, 2.25, () => {
      const base = ly(.82, FLR - 40) / 2.25; let x = (ST.camMin * .82 - W) / 2.25, i = 0;
      while (x < (ST.camMax * .82 + W * 1.8) / 2.25) {
        const r = hash(i * 9.1);
        if (r < .68) { const w = rnd(300, 430, i * 4), s = SHOPS[Math.floor(hash(i * 5.3) * SHOPS.length) % SHOPS.length]; shopfront(g, x, base, w, s, P, i * 13); x += w + 6; }
        else if (r < .84) { const w = rnd(220, 300, i * 6); apartment(g, x, base, w, 330, pick(BCOLS, i), P, i * 9); wdoor(g, x + w / 2 - 34, base - 150, 68, 150, '#5a3f2e'); x += w + 6; }
        else { x += 150; treeP(g, x - 70, base, 1.15, { seed: i }); bushP(g, x - 10, base, 1.1); benchP(g, x - 20, base, 1); }
        i++;
      }
    }), [...tintO])(c));
    // live: far pedestrians, signs, window shimmer
    layer(c, cam, .82, () => {
      const base = ly(.82, FLR - 40);
      for (let i = 0; i < 9; i++) { const x0 = ST.camMin * .82 + hash(i * 3.3) * ((ST.camMax - ST.camMin) * .82 + W * 1.5), dir = hash(i) > .5 ? 1 : -1; npc(c, x0 + (t * 60 * dir) % 400, base + 8, 1.35, t, { dir, col: pick(['#c9503f', '#3f7ac9', '#4a8a5a', '#8a5ac9', '#d89a3a', '#2b2438'], i), seed: i * 2, hair: pick(['#2b1e1a', '#6a4028', '#d8b070', '#1a1a1a'], i + 4), skin: pick(['#e8b896', '#c98e68', '#8a5a3c', '#f2d0b0'], i + 9), pants: pick(['#2b2728', '#3a4a6a', '#5a4a3a'], i), bag: hash(i + 6) > .6 ? '#c9503f' : null, hat: hash(i + 14) > .75 ? '#3f7ac9' : null }); }
    });
    // the sidewalk the characters stand on, with props at its back edge
    layer(c, cam, 1, () => {
      wplate(k + 'g', [ST.x0, ly(1, FLR - 80), ST.x1, ly(1, FLR + 100)], .8, g => sidewalkPlate(g, P, k), [...tintO])(c);
      wplate(k + 'h', [ST.x0, ly(1, FLR - 1800), ST.x1, ly(1, FLR + 20)], .8, g => atScale(g, 2.2, () => {
        for (let x = 200; x < ST.x1; x += 760 + hash(x) * 260) lampP(g, x / 2.2, ly(1, FLR - 56) / 2.2, 380, P.lit);
        for (let x = 640; x < ST.x1; x += 1500 + hash(x) * 700) { hydrant(g, x / 2.2, ly(1, FLR - 50) / 2.2); }
        for (let x = 1100; x < ST.x1; x += 1900 + hash(x + 3) * 900) binP(g, x / 2.2, ly(1, FLR - 50) / 2.2, 1.1);
      }), [...tintO])(c);
    });
  };
  const front = (c, cam, t) => {
    // the road in front of the sidewalk, with traffic
    layer(c, cam, 1.14, () => {
      const y0 = ly(1.14, FLR + 190);
      c.fillStyle = vgrad(c, y0, y0 + 700, [[0, '#2f2c3e'], [1, '#1a182a']]); c.fillRect(ST.x0 * 1.2, y0, (ST.x1 - ST.x0) * 1.3, 1200);
      wline(c, [[ST.x0, y0], [ST.x1, y0]], 3, '#14121e');
      for (let x = ST.x0; x < ST.x1 * 1.3; x += 420) fill(c, poly([[x, y0 + 360], [x + 210, y0 + 360], [x + 200, y0 + 384], [x - 10, y0 + 384]]), '#e8d68a', .75);
      for (let i = 0; i < 10; i++) { const cx = ST.x0 + ((hash(i * 3.7) * 12000 + t * (240 + hash(i) * 160) * (i % 2 ? 1 : -1)) % 12000 + 12000) % 12000; carSide(c, cx, y0 + (i % 2 ? 200 : 520), 1.9 + (i % 2) * .3, pick(['#d2433f', '#3f7ac9', '#e8b04a', '#f0ece2', '#4a8a5a', '#8a5ac9', '#2b2438'], i + 2), i % 2 ? 1 : -1, { lights: P.lit > .3, spin: t * 18 * (i % 2 ? 1 : -1) }); }
    });
    // foreground bits that slide fast against the characters: a lamp, leaves, a railing
    layer(c, cam, 1.34, () => {
      wplate(k + 'f', [ST.x0 * 1.5, ly(1.34, FLR - 640), ST.x1 * 1.6, ly(1.34, FLR + 780)], .5, g => {
        atScale(g, 3, () => { for (let x = 380; x < ST.x1 * 1.5; x += 1500 + hash(x) * 1300) { lampP(g, x / 3, ly(1.34, FLR + 560) / 3, 360, P.lit * .6, { col: '#1d1b2b' }); }
        for (let x = 1100; x < ST.x1 * 1.5; x += 1900 + hash(x + 2) * 1500) { bushP(g, x / 3, ly(1.34, FLR + 760) / 3, 1.5, '#2f6a44'); } })
      }, [['#10081c', .22], ...tintO])(c);
    });
    if (P.lit > .3) layer(c, cam, 1.0, () => wmotes(c, t, 40, cam.x - W, cam.y - H * .6, cam.x + W, cam.y + H * .4, .5));
    else layer(c, cam, 1.2, () => wmotes(c, t, 26, cam.x - W, cam.y - H * .6, cam.x + W, cam.y + H * .4, .35, '255,255,255'));
  };
  return { back, front };
}
