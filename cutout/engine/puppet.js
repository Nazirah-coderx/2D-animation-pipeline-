// Cutout puppet rig: IK legs and arms, seamless jointed limbs, layered wardrobe,
// and a three-quarter head with swappable expression parts.
'use strict';
const BONES = { thigh: 182, shin: 172, upper: 138, fore: 128 };

// Two-bone inverse kinematics. bend = +1 / -1 chooses the side the joint folds to.
function ik(root, target, a, b, bend) {
  const dx = target[0] - root[0], dy = target[1] - root[1];
  const d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 1, a + b - 0.5);
  const base = Math.atan2(dy, dx), A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const ang = base + A * bend;
  const mid = [root[0] + Math.cos(ang) * a, root[1] + Math.sin(ang) * a];
  const end = [root[0] + Math.cos(base) * d, root[1] + Math.sin(base) * d];
  return { mid, end };
}
// One continuous silhouette for a two-bone limb, so there is never a seam at the joint.
function limbPath(A, B, C, ra, rb, rc, round = 46) {
  const toward = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = Math.min(d / l, 0.6); return [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; };
  const p1 = toward(B, A, round), p2 = toward(B, C, round), pts = [];
  for (let i = 0; i < 6; i++) { const u = i / 6; pts.push([lerp(A[0], p1[0], u), lerp(A[1], p1[1], u), lerp(ra, rb, u * 0.85)]); }
  for (let i = 0; i <= 8; i++) { const u = i / 8, v = 1 - u; pts.push([v * v * p1[0] + 2 * v * u * B[0] + u * u * p2[0], v * v * p1[1] + 2 * v * u * B[1] + u * u * p2[1], rb]); }
  for (let i = 1; i <= 6; i++) { const u = i / 6; pts.push([lerp(p2[0], C[0], u), lerp(p2[1], C[1], u), lerp(rb, rc, u)]); }
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, r = pts[i][2];
    L.push([pts[i][0] + nx * r, pts[i][1] + ny * r]); R.push([pts[i][0] - nx * r, pts[i][1] - ny * r]);
  }
  const p = new Path2D(); p.moveTo(L[0][0], L[0][1]); L.forEach(q => p.lineTo(q[0], q[1]));
  const e = pts[pts.length - 1], pe = pts[pts.length - 2], ea = Math.atan2(e[1] - pe[1], e[0] - pe[0]);
  p.arc(e[0], e[1], e[2], ea + Math.PI / 2, ea - Math.PI / 2, true);
  for (let i = R.length - 1; i >= 0; i--) p.lineTo(R[i][0], R[i][1]);
  const s = pts[0], sa = Math.atan2(pts[1][1] - s[1], pts[1][0] - s[0]);
  p.arc(s[0], s[1], s[2], sa - Math.PI / 2, sa + Math.PI / 2, true);
  p.closePath(); return p;
}

const OUTFITS = {
  moore: { coat: ['#2a415e', '#172538'], legs: ['#3a3942', '#232229'], boot: ['#241d1d', '#120e10'], cap: ['#202c44', '#111929'], hair: ['#4a3126', '#2b1c17'], scarf: ['#a4452f', '#6d2a20'], style: 'peacoat', beard: 'short' },
  oilskin: { coat: ['#8d7434', '#55441f'], legs: ['#37342f', '#211f1c'], boot: ['#1e1a18', '#0e0c0b'], cap: ['#7b6530', '#493b1c'], hair: ['#6b6460', '#423d3b'], scarf: ['#4b565e', '#2d353b'], style: 'oilskin', beard: 'full' },
  sailor: { coat: ['#6a4a34', '#3a2619'], legs: ['#34363c', '#1e2025'], boot: ['#241d1d', '#120e10'], cap: ['#3d4a45', '#222b28'], hair: ['#8a5a32', '#52331b'], scarf: ['#c0a064', '#816739'], style: 'peacoat', beard: 'moustache' },
  mate: { coat: ['#4a5a54', '#27332f'], legs: ['#3b332c', '#231d18'], boot: ['#1e1a18', '#0e0c0b'], cap: ['#2b2622', '#171412'], hair: ['#2f2620', '#181310'], scarf: ['#8a3b30', '#561f18'], style: 'peacoat', beard: 'full' },
  shirt: { coat: ['#cdd6d6', '#8394a0'], legs: ['#33323a', '#1f1e25'], boot: ['#241d1d', '#120e10'], cap: null, hair: ['#2c1f1a', '#17100d'], scarf: null, style: 'shirt', beard: 'moustache' }
};
const PALE = ['#d39a76', '#a4664f'];
let SKIN = PALE; // set per figure from its outfit

function boot(c, ankle, rot, o, look) {
  c.save(); c.translate(ankle[0], ankle[1]); c.rotate(rot);
  const p = smooth([[-25, -30], [20, -32], [27, 0], [58, 10], [66, 28], [62, 36, 1], [-27, 36, 1], [-31, 8]]);
  cel(c, p, { base: o.boot[0], shade: o.boot[1], ...look, depth: 11 });
  line(c, [[-28, 29], [62, 29]], '#07060a', 7, 1, false);
  line(c, [[-4, -8], [18, -2]], '#6a554a', 2.5, 0.7, false);
  c.restore();
}
function leg(c, hip, foot, rot, o, look, dim) {
  const k = ik(hip, foot, BONES.thigh, BONES.shin, -1);
  boot(c, k.end, rot, o, look);
  const p = limbPath(hip, k.mid, [k.end[0], k.end[1] - 8], 39, 27, 21, 58);
  cel(c, p, { base: dim ? o.legs[1] : o.legs[0], shade: o.legs[1], ...look, depth: 18 });
  const m = k.mid;
  line(c, [[m[0] - 17, m[1] - 10], [m[0] + 2, m[1] - 2], [m[0] + 19, m[1] - 8]], '#0b0a10', 3, 0.45);
}
function hand(c, at, angle, kind, look, s = 1) {
  c.save(); c.translate(at[0], at[1]); c.rotate(angle - Math.PI / 2); c.scale(s, s);
  let p;
  if (kind === 'open') p = smooth([[-15, -6], [15, -6], [20, 14], [31, 22], [28, 30], [18, 26], [18, 48], [11, 52], [7, 38], [4, 55], [-3, 55], [-5, 38], [-9, 50], [-16, 47], [-17, 26], [-20, 12]]);
  else p = smooth([[-16, -6], [15, -6], [21, 14], [20, 32], [8, 40], [-12, 39], [-21, 25], [-20, 8]]);
  cel(c, p, { base: SKIN[0], shade: SKIN[1], ...look, depth: 9, lw: 4 });
  if (kind === 'open') { line(c, [[6, 20], [7, 38]], '#7d4636', 2, .8, false); line(c, [[-6, 20], [-5, 38]], '#7d4636', 2, .8, false); }
  else { line(c, [[-18, 18], [2, 22], [14, 18]], '#7d4636', 2.5); line(c, [[-17, 28], [0, 32], [14, 29]], '#7d4636', 2.5); }
  c.restore();
}
function arm(c, sh, tgt, bend, o, look, dim, handKind, handAngle, held) {
  const k = ik(sh, tgt, BONES.upper, BONES.fore, bend);
  const fa = Math.atan2(k.end[1] - k.mid[1], k.end[0] - k.mid[0]);
  const wrist = [k.end[0] - Math.cos(fa) * 8, k.end[1] - Math.sin(fa) * 8];
  const ha = handAngle === undefined ? fa : handAngle;
  if (held) held(c, [k.end[0] + Math.cos(fa) * 20, k.end[1] + Math.sin(fa) * 20]);
  hand(c, wrist, ha, handKind, look);
  const cuffEnd = [wrist[0] - Math.cos(fa) * 6, wrist[1] - Math.sin(fa) * 6];
  if (o.style === 'shirt' || o.style === 'tunic') {
    cel(c, limbPath(sh, k.mid, cuffEnd, 31, 20, 14), { base: SKIN[0], shade: SKIN[1], ...look, depth: 10 });
    const m = [lerp(k.mid[0], cuffEnd[0], .2), lerp(k.mid[1], cuffEnd[1], .2)];
    cel(c, limbPath(sh, [lerp(sh[0], k.mid[0], .75), lerp(sh[1], k.mid[1], .75)], m, 34, 25, 22), { base: dim ? o.coat[1] : o.coat[0], shade: o.coat[1], ...look, depth: 14 });
  } else {
    cel(c, limbPath(sh, k.mid, cuffEnd, 34, 26, 21), { base: dim ? o.coat[1] : o.coat[0], shade: o.coat[1], ...look, depth: 17 });
    const cx = lerp(cuffEnd[0], k.mid[0], .2), cy = lerp(cuffEnd[1], k.mid[1], .2), nx = -Math.sin(fa) * 23, ny = Math.cos(fa) * 23;
    line(c, [[cx + nx, cy + ny], [cx - nx, cy - ny]], '#0a0d14', 3.5, .75, false);
    line(c, [[k.mid[0] - 12, k.mid[1] - 8], [k.mid[0] + 3, k.mid[1] + 3], [k.mid[0] + 17, k.mid[1] - 2]], '#080a10', 3, .4);
  }
}

// ---- head ------------------------------------------------------------------
// Local space: origin at head centre, facing right (three-quarter), about 150 tall.
function head(c, o, e, look) {
  const brow = e.brow || 0, worry = e.worry || 0, open = e.open === undefined ? 1 : e.open;
  const lx = e.lx || 0, ly = e.ly || 0, mouth = e.mouth || 0, pupil = e.pupil || 1;
  const hairLook = { ...look, rimA: .28, rimW: 3 };
  // back hair
  cel(c, smooth([[-46, -38], [-55, -2], [-47, 30], [-34, 40], [-24, 10], [-22, -40]]), { base: o.hair[0], shade: o.hair[1], ...hairLook, depth: 9 });
  const face = smooth([[-48, -34], [-30, -62], [8, -70], [42, -52], [52, -22], [50, -4], [57, 14], [49, 36], [38, 62], [14, 76], [-10, 70], [-32, 48], [-48, 16]]);
  cel(c, face, { base: SKIN[0], shade: SKIN[1], ...look, depth: 19 });
  c.save(); c.clip(face);
  glow(c, 28, 20, 34, '190,70,50', 0.22, 'source-over');
  c.restore();
  // ear
  cel(c, oval(-37, 4, 12, 19, -0.12), { base: o.skin ? SKIN[0] : '#c88a69', shade: SKIN[1], ...look, depth: 6, lw: 3.5 });
  line(c, [[-37, -6], [-32, 2], [-39, 9], [-35, 14]], '#7d4636', 2.5);
  line(c, [[-29, -38], [-27, -14], [-30, -4]], o.hair[0], 10);

  // beard / moustache sit under the features
  if (o.beard === 'short' || o.beard === 'full') {
    const d = o.beard === 'full' ? 20 : 0;
    const jaw = smooth([[-30, -2], [-18, 24], [4, 34], [22, 32], [40, 34], [54, 22], [49, 42 + d * .3], [40, 66 + d], [14, 82 + d], [-12, 76 + d], [-34, 50], [-42, 18]]);
    cel(c, jaw, { base: o.hair[0], shade: o.hair[1], ...hairLook, depth: 11, lw: 3 });
    for (let i = 0; i < 16; i++) { const x = -24 + hash(i) * 62, y = 40 + hash(i + 9) * 30; line(c, [[x, y], [x + 3, y + 9]], o.hair[1], 2, .8, false); }
  }
  // mouth
  const my = 46;
  if (mouth > 0.08) {
    const m = smooth([[9, my - 2], [25, my - 6], [43, my - 1], [37, my + 8 + mouth * 24], [18, my + 8 + mouth * 25]]);
    cel(c, m, { base: '#35100f', lw: 2.5, ink: '#1d0b0b' });
    c.save(); c.clip(m); fill(c, box(10, my - 8, 34, 9), '#d9c9b4'); fill(c, oval(27, my + 11 + mouth * 24, 13, 8), '#8d3b36'); c.restore();
  } else {
    line(c, [[11, my + 1 - (e.smile || 0) * 4], [25, my + 1 + worry * -2], [39, my - (e.smile || 0) * 4 + worry * 3]], '#4a2019', 3.6);
    line(c, [[18, my + 10], [29, my + 11]], '#8a4b3b', 2.4, .8, false);
  }
  c.save(); c.translate(0, -(mouth > .08 ? mouth * 5 : 0));
  if (o.beard) cel(c, smooth([[2, my - 3], [16, my - 13], [30, my - 11], [44, my - 14], [55, my - 1, 1], [40, my - 6], [28, my - 3], [14, my - 1], [4, my + 5, 1]]), { base: o.hair[0], shade: o.hair[1], ...hairLook, depth: 6, lw: 2.5 });
  c.restore();

  // eyes
  const eye = (x, y, w, h) => {
    const hh = Math.max(0.6, h * open);
    const p = new Path2D(); p.moveTo(x - w, y + 1); p.quadraticCurveTo(x - 1, y - hh * 1.55, x + w, y - 1); p.quadraticCurveTo(x + 1, y + hh * 1.15, x - w, y + 1); p.closePath();
    fill(c, oval(x, y - 3, w + 6, h + 8), '#7b3f33', 0.22);
    if (open > 0.12) {
      fill(c, p, '#efe6d8'); c.save(); c.clip(p);
      const ix = x + lx * w * 0.45 + 1, iy = y + ly * 4;
      fill(c, circle(ix, iy, h * 0.82), o.eye || '#3d5f6b'); fill(c, circle(ix, iy, h * 0.43 * pupil), '#0b0c10');
      fill(c, circle(ix - 3, iy - 3, 2.4), '#ffffff', .95);
      fill(c, box(x - w, y - h * 2.4, w * 2, h * 1.7 + (1 - open) * 6), '#5a2a22', .18);
      c.restore();
    }
    c.save(); c.strokeStyle = '#1b0f0e'; c.lineCap = 'round'; c.lineWidth = 4.2;
    c.beginPath(); c.moveTo(x - w - 1, y + 1); c.quadraticCurveTo(x - 1, y - hh * 1.55, x + w + 1, y - 1); c.stroke();
    c.lineWidth = 1.8; c.globalAlpha = .65; c.beginPath(); c.moveTo(x - w * .75, y + hh * .65); c.quadraticCurveTo(x + 2, y + hh * 1.12, x + w * .8, y + hh * .35); c.stroke(); c.restore();
    line(c, [[x - w * .8, y + h + 7], [x, y + h + 10], [x + w * .7, y + h + 6]], '#8a4b3b', 2, .45);
  };
  eye(0, -9, 14.5, 8.6);
  eye(37, -10, 9.5, 8.0);
  if (o.woman) { // lashes at the outer corners and a fuller lip
    for (const [x, y, k] of [[-15, -9, -1], [47, -11, 1]]) { line(c, [[x, y + 1], [x + k * 8, y - 5 * open]], '#1b0f0e', 3.4, 1, false); line(c, [[x + k, y - 3 * open], [x + k * 6, y - 11 * open]], '#1b0f0e', 2.6, 1, false); }
    if (mouth <= .08) fill(c, smooth([[14, my + 3 - (e.smile || 0) * 3], [25, my + 2], [36, my + 2 - (e.smile || 0) * 3], [28, my + 10], [20, my + 10]]), '#8e3b34', .85);
  }
  // nose
  const nose = smooth([[20, -14], [27, 2], [41, 17], [39, 26], [26, 27], [18, 21]], false);
  c.save(); c.strokeStyle = '#6e3a2c'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(nose); c.restore();
  fill(c, smooth([[19, -4], [27, 5], [36, 18], [24, 22], [18, 12]]), SKIN[1], .5);
  line(c, [[27, -2], [38, 15]], '#f0c09c', 3, .5, false);
  // brows: brow raises both, worry lifts the inner ends
  const by = -27 - brow * 9;
  line(c, [[-19, by + 2 + worry * 5 - Math.min(0, brow) * -2], [-2, by - 4], [15, by - 1 - worry * 11 - Math.min(0, brow) * -9]], o.hair[1], o.woman ? 5.5 : 8.5);
  line(c, [[28, by - 2 - worry * 11 - Math.min(0, brow) * -9], [40, by - 4], [51, by + 1 + worry * 3]], o.hair[1], o.woman ? 4.5 : 7);
  if (worry > .3 || brow < -.3) { line(c, [[18, -40], [21, -31]], '#8a4b3b', 2.4, .75, false); line(c, [[25, -41], [24, -32]], '#8a4b3b', 2.4, .6, false); }
  if (brow > .3) { line(c, [[-14, -52], [8, -57], [30, -53]], '#8a4b3b', 2.2, .55); }

  if (o.pencil) line(c, [[9, my - 7], [18, my - 10], [26, my - 7], [34, my - 10], [45, my - 8]], o.hair[1], 3.6);
  if (o.glasses) { c.save(); c.strokeStyle = '#2a1a10'; c.lineWidth = 3.6; for (const [gx, r] of [[0, 21], [39, 15]]) { fill(c, circle(gx, -8, r), '#cfe6f4', .12); c.stroke(circle(gx, -8, r)); } c.beginPath(); c.moveTo(21, -12); c.lineTo(25, -12); c.moveTo(-21, -10); c.lineTo(-36, -4); c.stroke(); c.restore(); }
  // hat or hair (lifts a little with raised brows so the expression stays readable)
  c.save(); c.translate(0, -Math.max(0, brow) * 9);
  if (o.style === 'oilskin') {
    cel(c, smooth([[-52, -28], [-48, -62], [-14, -88], [26, -86], [48, -66], [52, -42], [8, -50], [-26, -38]]), { base: o.cap[0], shade: o.cap[1], ...look, depth: 15 });
    cel(c, smooth([[-80, -4], [-56, -34], [-12, -50], [34, -52], [72, -40], [74, -31], [30, -38], [-20, -34], [-50, -10], [-66, 20]]), { base: o.cap[0], shade: o.cap[1], ...look, depth: 8 });
  } else if (o.crown) {
    cel(c, smooth([[-52, -10], [-58, -46], [-32, -72], [6, -78], [40, -68], [54, -46], [44, -40, 1], [26, -52], [-14, -54], [-30, -34], [-34, -8]]), { base: o.hair[0], shade: o.hair[1], ...look, depth: 11 });
    cel(c, smooth([[-46, -56, 1], [-56, -112, 1], [-27, -86], [-16, -128, 1], [2, -90], [18, -134, 1], [30, -90], [52, -118, 1], [52, -90], [52, -58, 1], [24, -66], [-18, -66]]), { base: '#ffd154', shade: '#b57f14', ...look, depth: 15 });
    line(c, [[-44, -66], [-4, -76], [50, -68]], '#8a5c08', 5);
    for (const [x, y, r, col] of [[-22, -72, 6, '#c9302c'], [12, -77, 9, '#c9302c'], [40, -73, 6, '#2c6f9a']]) { fill(c, circle(x, y, r), col); fill(c, circle(x - 2, y - 2, r * .3), '#fff4d8'); }
    for (const [x, y] of [[-56, -113], [-16, -129], [18, -135], [52, -119]]) cel(c, circle(x, y, 7), { base: '#ffe08a', shade: '#b57f14', ...look, depth: 3, lw: 2.5 });
  } else if (o.brim) { // tall Elizabethan hat with a curled feather
    cel(c, smooth([[-46, -38], [-52, -76], [-38, -118], [0, -132], [38, -118], [50, -76], [48, -42, 1], [4, -52]]), { base: o.brim[0], shade: o.brim[1], ...look, depth: 16 });
    line(c, [[-48, -62], [0, -70], [49, -62]], o.band || '#b88a34', 11);
    cel(c, smooth([[-84, -30], [-50, -50], [0, -56], [54, -52], [90, -34], [50, -36], [0, -40], [-46, -30]]), { base: o.brim[0], shade: o.brim[1], ...look, depth: 7 });
    if (o.feather) cel(c, smooth([[-34, -66, 1], [-76, -94], [-110, -128], [-116, -158, 1], [-82, -142], [-52, -112], [-28, -78, 1]]), { base: o.feather, shade: '#8a8478', ...look, depth: 8, lw: 3 });
  } else if (o.fedora) {
    const [base, shade, band] = o.fedora;
    cel(c, smooth([[-46, -42], [-52, -80], [-40, -108], [-14, -116], [4, -102], [24, -116], [46, -104], [54, -76], [50, -46, 1], [4, -54]]), { base, shade, ...look, depth: 15 });
    line(c, [[-47, -56], [2, -66], [51, -60]], band, 11);
    cel(c, smooth([[-80, -36], [-48, -52], [0, -56], [54, -54], [88, -40], [74, -32], [30, -40], [-6, -40], [-50, -34]]), { base, shade, ...look, depth: 7 });
  } else if (o.peaked) {
    const [base, shade] = o.peaked;
    cel(c, smooth([[-50, -40, 1], [-56, -78], [-20, -86], [22, -88], [60, -80], [52, -42, 1], [2, -52]]), { base, shade, ...look, depth: 13 });
    line(c, [[-49, -48], [2, -60], [52, -50]], '#0c0e16', 11);
    cel(c, smooth([[6, -50, 1], [50, -50], [74, -38, 1], [40, -39], [8, -42, 1]]), { base: '#12141c', ...look, lw: 4 });
    fill(c, circle(26, -68, 7), '#e8c25a');
  } else if (o.pickel) { // German spiked helmet, side view
    cel(c, smooth([[-52, -40, 1], [-60, -86], [-30, -114], [10, -122], [50, -106], [60, -72], [54, -42, 1], [2, -50]]), { base: '#3a3b44', shade: '#15161c', ...look, depth: 14 });
    cel(c, smooth([[8, -46, 1], [56, -46], [84, -34, 1], [44, -36], [10, -40, 1]]), { base: '#14151c', ...look, lw: 4 });
    line(c, [[-52, -48], [4, -58], [54, -50]], '#e0b84a', 6, 1, false);
    fill(c, circle(26, -78, 9), '#e0b84a'); cel(c, poly([[-2, -118], [16, -118], [7, -168]]), { base: '#e0b84a', shade: '#8a6a18', ...look, depth: 4, lw: 3 }); fill(c, circle(7, -118, 9), '#e0b84a');
  } else if (o.bare) { // sleek side-parted hair
    cel(c, smooth([[-52, -10], [-60, -52], [-36, -80], [4, -88], [40, -78], [56, -50], [48, -38, 1], [36, -56], [6, -60], [-12, -62, 1], [-30, -40], [-34, -8]]), { base: o.hair[0], shade: o.hair[1], ...look, depth: 13 });
    for (let i = 0; i < 4; i++) line(c, [[-14 + i * 4, -64], [10 + i * 10, -80 + i * 5], [34 + i * 6, -62 + i * 6]], '#0a0608', 2.5, .6);
  } else if (o.topknot) {
    cel(c, smooth([[-52, -12], [-58, -52], [-30, -80], [10, -86], [44, -72], [56, -46], [46, -34, 1], [30, -52], [4, -54], [-18, -52], [-32, -30], [-34, -8]]), { base: o.hair[0], shade: o.hair[1], ...look, depth: 12 });
    c.save(); c.translate(6, -86); c.rotate(.3); cel(c, smooth([[-14, 8], [-16, -8], [0, -22], [22, -16], [24, 4], [8, 12]]), { base: o.hair[0], shade: o.hair[1], ...look, depth: 6, lw: 3 }); line(c, [[-14, 0], [20, -3]], '#e8e0cc', 3.2, 1, false); c.restore();
  } else if (o.turban) {
    cel(c, smooth([[-56, -22], [-68, -58], [-52, -92], [-16, -112], [28, -108], [58, -86], [66, -58], [54, -44, 1], [22, -56], [-16, -54], [-40, -40], [-44, -16]]), { base: o.turban[0], shade: o.turban[1], ...look, depth: 18 });
    for (const q of [[[-60, -48], [-24, -82], [24, -96], [56, -80]], [[-54, -34], [-14, -62], [28, -70], [62, -56]], [[-46, -88], [-8, -92], [22, -76], [40, -58]]]) line(c, q, o.turban[1], 4.5, .85);
    if (o.jewel) { cel(c, oval(30, -74, 10, 13), { base: o.jewel, shade: '#5a1410', ...look, depth: 5, lw: 3.5 }); cel(c, smooth([[30, -88], [20, -126], [34, -142, 1], [44, -116], [36, -86]]), { base: '#e5b64a', shade: '#8a6410', ...look, depth: 6, lw: 3 }); }
  } else if (o.wrap) {
    cel(c, smooth([[-54, -14], [-64, -52], [-46, -90], [-6, -108], [36, -98], [58, -68], [52, -42, 1], [18, -54], [-18, -50], [-38, -26], [-40, 4]]), { base: o.wrap[0], shade: o.wrap[1], ...look, depth: 16 });
    cel(c, smooth([[-44, -82], [-76, -104], [-74, -74], [-60, -52]]), { base: o.wrap[0], shade: o.wrap[1], ...look, depth: 8, lw: 3.5 });
    line(c, [[-46, -60], [-4, -80], [48, -62]], o.wrap[1], 6, .9); line(c, [[-30, -88], [8, -96], [38, -84]], o.wrap[1], 4, .7);
  } else if (o.straw) {
    cel(c, smooth([[-46, -44], [-40, -82], [0, -96], [40, -84], [50, -48]]), { base: '#d6ae5c', shade: '#8f6c2c', ...look, depth: 14 });
    cel(c, smooth([[-92, -34], [-52, -56], [0, -62], [56, -56], [94, -36], [50, -40], [0, -44], [-48, -38]]), { base: '#e2bd6c', shade: '#97742f', ...look, depth: 8 });
    line(c, [[-44, -54], [0, -62], [47, -56]], '#7a3d24', 9);
  } else if (o.cap) {
    cel(c, smooth([[-52, -30], [-60, -58], [-34, -84], [12, -92], [50, -76], [58, -54], [44, -44, 1], [-4, -48], [-42, -32, 1]]), { base: o.cap[0], shade: o.cap[1], ...look, depth: 15 });
    cel(c, smooth([[2, -50, 1], [44, -52], [76, -40], [74, -33, 1], [40, -40], [4, -40, 1]]), { base: '#0e131f', ...look, lw: 4 });
    line(c, [[-46, -40], [-6, -52], [44, -50]], '#07090f', 9);
    fill(c, circle(22, -52, 5), '#c9a45a');
  } else {
    cel(c, smooth([[-52, -10], [-60, -48], [-34, -78], [6, -86], [40, -74], [56, -48], [46, -38, 1], [30, -54], [6, -50], [-16, -56], [-30, -34], [-34, -8]]), { base: o.hair[0], shade: o.hair[1], ...look, depth: 13 });
    for (let i = 0; i < 6; i++) line(c, [[-40 + i * 15, -60 - hash(i) * 14], [-24 + i * 15, -72 + hash(i + 3) * 6]], '#6d4c3c', 2.5, .7, false);
  }
  c.restore();
}

function torsoPath(o, sway, lean = 0) {
  if (o.style === 'tunic') {
    const hang = ([x, y, k]) => { const a = -lean * .85, cs = Math.cos(a), sn = Math.sin(a), ry = y + 366; return k === undefined ? [x * cs - ry * sn, -366 + x * sn + ry * cs] : [x * cs - ry * sn, -366 + x * sn + ry * cs, k]; };
    return smooth([[-30, -612], [32, -612], [72, -578], [66, -490], [52, -412], ...[[70 + sway, -300], [86 + sway * 1.4, -176, 1], [4 + sway, -160], [-80 + sway * 1.4, -178, 1], [-64, -300]].map(hang), [-50, -412], [-66, -520], [-68, -578]]);
  }
  if (o.style === 'shirt') return smooth([[-30, -612], [32, -612], [74, -580], [70, -500], [52, -420], [56, -352, 1], [-52, -352, 1], [-50, -430], [-70, -520], [-70, -578]]);
  const len = o.style === 'oilskin' ? 56 : 0;
  return smooth([[-32, -616], [34, -616], [80, -584], [76, -500], [62, -420], [76 + sway, -330], [88 + sway * 1.4, -268 + len, 1], [8 + sway, -254 + len], [-78 + sway * 1.4, -270 + len, 1], [-62, -350], [-58, -420], [-76, -515], [-76, -576]]);
}
function torso(c, o, look, sway, lean) {
  const p = torsoPath(o, sway, lean);
  cel(c, p, { base: o.coat[0], shade: o.coat[1], ...look, depth: 34 });
  c.save(); c.clip(p);
  if (o.style === 'tunic') {
    line(c, [[-56, -404], [58, -410]], '#140c0a', 34, 1, false); line(c, [[-56, -404], [58, -410]], o.sash, 24, 1, false);
    line(c, [[28, -402], [44 + sway, -300], [36 + sway, -252]], o.sash, 15);
    line(c, [[-22, -380], [-38 + sway, -186]], o.coat[1], 6, .85, false); line(c, [[34, -250], [48 + sway, -178]], o.coat[1], 6, .85, false);
    line(c, [[-76 + sway, -196], [84 + sway, -194]], o.sash, 7, .8, false);
  } else if (o.style === 'shirt' && o.skin) {
    line(c, [[8, -600], [12, -350]], o.coat[1], 5);
    line(c, [[-56, -356], [60, -356]], '#241610', 22, 1, false);
    line(c, [[-46, -470], [-20, -452], [-4, -458]], o.coat[1], 4); line(c, [[34, -430], [50, -444], [60, -438]], o.coat[1], 4);
  } else if (o.style === 'suit') {
    cel(c, poly([[-30, -622], [42, -622], [20, -470], [6, -440], [-8, -470]]), { base: o.shirtCol || '#f2ede2', shade: o.shirtCol ? o.coat[1] : '#b9b2a4', ...look, depth: 8, lw: 3 });
    if (o.tie) cel(c, poly([[-2, -604], [16, -604], [12, -588], [20, -486], [8, -462], [-4, -486], [2, -588]]), { base: o.tie, shade: '#1c0a0c', ...look, depth: 5, lw: 2.5 });
    for (const k of [-1, 1]) cel(c, poly([[6 + k * 38, -626], [6 + k * 50, -556], [6 + k * 34, -548], [6 + k * 40, -530], [8, -438], [6 + k * 24, -560]]), { base: o.coat[0], shade: o.coat[1], ...look, depth: 8, lw: 3 });
    for (let i = 0; i < 2; i++) fill(c, circle(20, -418 + i * 50, 7), '#0c0e14');
    line(c, [[22, -440], [26 + sway, -262]], '#090c14', 4, .8);
    line(c, [[-60, -372], [-24, -362]], '#090c14', 5, .8, false); line(c, [[44, -362], [68, -372]], '#090c14', 5, .8, false);
    line(c, [[40, -540], [62, -546]], '#f2ede2', 7, .9, false);
  } else if (o.style === 'shirt') {
    line(c, [[8, -600], [12, -350]], '#6f808c', 4);
    for (let y = -560; y < -360; y += 48) fill(c, circle(18, y, 4.5), '#54616b');
    line(c, [[-38, -606], [-30, -480], [-20, -356]], '#3a2a22', 13);
    line(c, [[46, -606], [40, -480], [30, -356]], '#3a2a22', 13);
    line(c, [[-56, -352], [60, -352]], '#17151a', 16, 1, false);
    line(c, [[-46, -470], [-20, -452], [-4, -458]], '#7a8b97', 3); line(c, [[34, -430], [50, -444], [60, -438]], '#7a8b97', 3);
  } else {
    line(c, [[24, -560], [20, -440], [30 + sway, -262]], '#090c14', 4, .8);
    for (let i = 0; i < 4; i++) { const y = -522 + i * 56; for (const x of [-4, 52]) { fill(c, circle(x, y, 8), '#0c111c'); fill(c, circle(x - 1.5, y - 1.5, 5), o.style === 'oilskin' ? '#4a3a1c' : '#8d7a55'); } }
    line(c, [[-60, -372], [-24, -362]], '#090c14', 5, .8, false); line(c, [[44, -362], [68, -372]], '#090c14', 5, .8, false);
    line(c, [[-54, -470], [-34, -446], [-36, -424]], '#0a0e17', 3, .5); line(c, [[-40, -330], [-52 + sway, -276]], '#0a0e17', 4, .45, false);
    line(c, [[40, -328], [48 + sway, -276]], '#0a0e17', 4, .35, false);
    if (o.style === 'oilskin') line(c, [[-60, -420], [66, -416]], '#2c230f', 15, 1, false);
  }
  c.restore();
}
function collar(c, o, look, flap, calm) {
  if (o.ruff) { // a pleated linen ruff in place of the usual collar
    const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([lerp(-52, 60, u), -626 + Math.sin(u * Math.PI) * 20 + (i % 2 ? 13 : 0)]); }
    for (let i = 12; i >= 0; i--) { const u = i / 12; pts.push([lerp(-46, 54, u), -646 + Math.sin(u * Math.PI) * 12 - (i % 2 ? 6 : 0)]); }
    cel(c, smooth(pts), { base: '#f2ecdf', shade: '#b7ad9a', ...look, depth: 9, lw: 3.5 });
    for (let i = 1; i < 12; i += 2) { const u = i / 12, x = lerp(-50, 58, u); line(c, [[x, -642 + Math.sin(u * Math.PI) * 12], [x + 2, -616 + Math.sin(u * Math.PI) * 20]], '#a89e8c', 2.5, .8, false); }
    return;
  }
  if (o.scarf) {
    cel(c, smooth([[-34, -628], [8, -612], [44, -628], [48, -596], [24, -570], [10, -556], [-20, -588]]), { base: o.scarf[0], shade: o.scarf[1], ...look, depth: 11 });
    if (!calm) cel(c, smooth([[-24, -604], [-62 - flap * 30, -590 + flap * 8], [-112 - flap * 54, -574 - flap * 22], [-104 - flap * 54, -548 - flap * 22], [-58 - flap * 28, -562], [-18, -580]]), { base: o.scarf[0], shade: o.scarf[1], ...look, depth: 10 });
  }
  if (o.style === 'suit') {
    cel(c, poly([[-28, -632], [6, -604], [-14, -592], [-36, -618]]), { base: '#f6f2e8', shade: '#b9b2a4', ...look, depth: 5, lw: 3 });
    cel(c, poly([[40, -632], [8, -604], [28, -590], [50, -618]]), { base: '#f6f2e8', shade: '#b9b2a4', ...look, depth: 5, lw: 3 });
  } else if (o.style === 'tunic') {
    line(c, [[-34, -618], [6, -576], [42, -618]], '#140c0a', 19, 1, false); line(c, [[-34, -618], [6, -576], [42, -618]], o.sash, 11, 1, false);
  } else if (o.style === 'shirt') {
    const col = { base: o.skin ? o.coat[0] : '#dfe6e4', shade: o.skin ? o.coat[1] : '#8394a0' };
    cel(c, poly([[-30, -622], [6, -594], [-12, -578], [-40, -606]]), { ...col, ...look, depth: 6, lw: 3 });
    cel(c, poly([[36, -622], [6, -594], [26, -576], [48, -606]]), { ...col, ...look, depth: 6, lw: 3 });
  } else {
    cel(c, smooth([[-36, -632, 1], [-8, -604], [10, -560, 1], [-30, -552], [-68, -590, 1]]), { base: o.coat[0], shade: o.coat[1], ...look, depth: 10 });
    cel(c, smooth([[42, -632, 1], [24, -602], [18, -558, 1], [50, -566], [72, -594, 1]]), { base: o.coat[0], shade: o.coat[1], ...look, depth: 10 });
  }
}

// pose: {hip:[x,y], lean, footF:[x,y,rot], footB:[...], handF:[x,y], handB:[x,y],
//        bendF, bendB, head:{rot, ...expression}, handKindF, held, heldB}
function puppet(c, x, y, s, pose, outfit = 'moore', look = {}, facing = 1) {
  const o = OUTFITS[outfit];
  SKIN = o.skin || PALE;
  // open: true three-quarter shoulders (near arm behind the chest, far arm ahead of it)
  const turned = !!o.skin;
  const p = Object.assign({ hip: [0, -389], lean: 0, footF: [34, -36, 0], footB: [-42, -40, 0], handF: turned ? [-50, -306] : [58, -306], handB: turned ? [70, -314] : [-62, -312], head: {}, sway: 0, flap: 0 }, pose);
  c.save(); c.translate(x, y); c.scale(s * facing, s);
  const lk = Object.assign({}, look);
  if (facing < 0 && lk.light) lk.light = [-lk.light[0], lk.light[1]];
  const dx = p.hip[0], dy = p.hip[1] + 366;
  // breathing and tiny head life, offset per character so no two move together
  const breath = Math.sin(FILM_T * 1.9 + x * .013);
  p.head = Object.assign({}, p.head, { bob: (p.head.bob || 0) + breath * 1.6, rot: (p.head.rot || 0) + (noise(FILM_T * .7 + x * .01) - .5) * .035 });
  p.handF = [p.handF[0], p.handF[1] + breath * 1.4]; p.handB = [p.handB[0], p.handB[1] + breath * 1.4];
  // rotate an upper-body point around the pelvis
  const up = q => { const rx = q[0], ry = q[1] + 366, cs = Math.cos(p.lean), sn = Math.sin(p.lean); return [dx + rx * cs - ry * sn, -366 + dy + rx * sn + ry * cs]; };
  const shF = up([turned ? -34 : 22, -552 - breath * 2.2]), shB = up([turned ? 36 : -40, -560 - breath * 2.2]);
  arm(c, shB, p.handB, p.bendB || 1, o, lk, true, p.handKindB || 'fist', p.handAngleB, p.heldB);
  leg(c, [dx - 22, p.hip[1]], p.footB, p.footB[2] || 0, o, lk, true);
  leg(c, [dx + 24, p.hip[1] + 2], p.footF, p.footF[2] || 0, o, lk, false);
  const hy = p.hip[1];
  cel(c, smooth([[dx - 48, hy - 36], [dx + 50, hy - 36], [dx + 56, hy + 2], [dx + 40, hy + 22], [dx + 2, hy + 18], [dx - 38, hy + 22], [dx - 52, hy]]), { base: o.legs[0], shade: o.legs[1], ...lk, depth: 16 });
  c.save(); c.translate(dx, -366 + dy); c.rotate(p.lean); c.translate(0, 366);
  cel(c, limbPath([4, -640], [6, -622], [8, -592], 27, 29, 33, 12), { base: SKIN[1], ...lk, lw: 4 });
  torso(c, o, lk, p.sway, p.lean);
  c.restore();
  c.save(); c.translate(dx, -366 + dy); c.rotate(p.lean); c.translate(0, 366);
  c.save(); c.translate(8, -676 + (p.head.bob || 0)); c.rotate(p.head.rot || 0); c.scale(0.98, 0.98); head(c, o, p.head, lk); c.restore();
  collar(c, o, lk, p.flap, p.calm); // calm: indoors, no scarf tail in the wind
  c.restore();
  if (!p.closeUp || turned) arm(c, shF, p.handF, p.bendF || 1, o, lk, false, p.handKindF || 'fist', p.handAngleF, p.held);
  c.restore();
}
// Level-ground walk cycle. Stance feet travel backwards at exactly body speed.
const STRIDE = 176, STANCE = 0.6;
function walkPose(ph) {
  const foot = q => {
    q = ((q % 1) + 1) % 1;
    if (q < STANCE) { const u = q / STANCE; return [lerp(STRIDE / 2, -STRIDE / 2, u), -36, u < .12 ? lerp(-.28, 0, u / .12) : u > .8 ? lerp(0, .38, (u - .8) / .2) : 0]; }
    const u = (q - STANCE) / (1 - STANCE);
    return [lerp(-STRIDE / 2, STRIDE / 2, ease(u)), -36 - Math.sin(Math.PI * u) * 48, lerp(.38, -.28, ease(u))];
  };
  const sw = Math.cos(ph * TAU);
  return {
    footF: foot(ph), footB: foot(ph + .5), hip: [0, -376 + Math.cos(ph * TAU * 2) * 7], lean: .07, sway: -sw * 9,
    handF: [26 - sw * 92, -304 - Math.max(0, -sw) * 36], handB: [-36 + sw * 92, -308 - Math.max(0, sw) * 36]
  };
}
const walkSpeed = STRIDE / STANCE; // world units travelled per cycle at scale 1

function lantern(c, at, swing, power = 1) {
  c.save(); c.translate(at[0], at[1]); c.rotate(swing);
  c.strokeStyle = '#15110f'; c.lineWidth = 6; c.beginPath(); c.arc(0, 24, 24, Math.PI, 0); c.stroke();
  cel(c, poly([[-30, 34], [30, 34], [20, 20], [-20, 20]]), { base: '#4a3a2a', shade: '#241b14', depth: 8, lw: 3 });
  const glass = smooth([[-24, 36], [24, 36], [29, 66], [22, 96], [-22, 96], [-29, 66]]);
  fill(c, glass, power > .5 ? '#ffd27a' : '#5b6064'); c.save(); c.clip(glass); glow(c, 0, 70, 34, '255,250,220', power); c.restore();
  line(c, [[-14, 36], [-17, 96]], '#2a1d12', 4, 1, false); line(c, [[14, 36], [17, 96]], '#2a1d12', 4, 1, false);
  cel(c, box(-30, 94, 60, 18, 5), { base: '#4a3a2a', shade: '#241b14', depth: 7, lw: 3 });
  glow(c, 0, 68, 330, '255,160,60', 0.5 * power); glow(c, 0, 68, 92, '255,210,120', 0.55 * power);
  c.restore();
}
