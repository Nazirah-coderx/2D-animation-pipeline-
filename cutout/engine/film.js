// Timeline, captions and final grade. Every frame is a pure function of time.
'use strict';
const Film = (() => {
  let story, timing, shots, canvas, c, stage, back, bloomA, bloomB, grains = [], caps = [];
  const clean = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  // "word", "word#2" or "word+0.5": the moment a narrated word starts
  function wordTime(beatId, spec) {
    const beat = timing.beats.find(b => b.id === beatId);
    if (!beat) throw new Error('unknown beat ' + beatId);
    const m = spec.match(/^(.*?)([+-][0-9.]+)?$/), [word, nth] = m[1].split('#');
    const hit = beat.words.filter(w => clean(w.w) === clean(word))[(+nth || 1) - 1];
    if (!hit) throw new Error(`word "${spec}" not found in beat ${beatId}`);
    return hit.s + (+m[2] || 0);
  }
  const context = shot => ({ p: shot.p, index: shot.index, enter: shot.enter, at: spec => wordTime(shot.beatId, spec) - shot.start });
  function buildShots() {
    shots = story.shots.map(([beatId, word, name, ...rest], i) => {
      const def = SHOT_LIBRARY[name];
      if (!def) throw new Error('unknown shot ' + name);
      const beat = timing.beats.find(b => b.id === beatId);
      const start = i === 0 ? 0 : (word ? wordTime(beatId, word) : beat.start) - .12;
      return { beatId, name, def, start, p: rest.find(q => typeof q === 'object') || {}, enter: rest.find(q => typeof q === 'string') || 'cut' };
    });
    shots.forEach((s, i) => { s.end = i + 1 < shots.length ? shots[i + 1].start : timing.duration; });
    for (const s of shots) if (!(s.end - s.start > .35)) throw new Error(`shot ${s.name} too short at ${s.start}`);
    shots.forEach((s, i) => {
      s.index = i; s.dir = i % 2 ? -1 : 1;
      s.cues = s.def.cues ? s.def.cues(context(s), s.end - s.start) : [];
      // loud strikes move the camera
      s.hits = s.def.endCard ? [] : s.cues.filter(([n, , gain]) => /^(hit|crash|thunder|thud|duum|bassdrop)$/.test(n) && gain >= .18).map(([, at, gain]) => [at, gain]);
    });
  }
  function buildCaptions() {
    caps = [];
    for (const beat of timing.beats) {
      let group = [];
      const flush = () => { if (group.length) caps.push({ words: group, s: group[0].s - .04, e: group[group.length - 1].e + .3 }); group = []; };
      for (const w of beat.words) {
        const chars = group.reduce((n, q) => n + q.w.length + 1, 0);
        if (group.length >= 3 || chars + w.w.length > 17) flush();
        group.push(w);
        if (/[.,?!]$/.test(w.w)) flush();
      }
      flush();
    }
    caps.forEach((g, i) => { if (caps[i + 1]) g.e = Math.min(g.e, caps[i + 1].s); });
  }
  function captions(t, shot) {
    const g = caps.find(q => t >= q.s && t < q.e);
    // big on-screen titles take over from the captions
    if (!g || shot.def.noCaptions || (shot.def.endCard && t > shot.start + context(shot).at(shot.p.after))) return;
    const pop = easeOut(seg(t, g.s, g.s + .13)), words = g.words.map(w => w.w.replace(/[.,]$/, '').toUpperCase());
    c.save(); c.font = (WIDE ? '62px Anton' : '104px Anton'); c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    const space = WIDE ? 18 : 28; let size = words.reduce((n, w) => n + c.measureText(w).width, 0) + space * (words.length - 1);
    const fit = Math.min(1, (WIDE ? 1500 : 940) / size);
    c.translate(CX, WIDE ? 1000 : 1560); c.scale(fit * lerp(.86, 1, pop), fit * lerp(.86, 1, pop));
    let x = -size / 2;
    words.forEach((w, i) => {
      const active = t >= g.words[i].s - .03 && (i === words.length - 1 || t < g.words[i + 1].s - .03);
      c.lineWidth = WIDE ? 13 : 22; c.strokeStyle = 'rgba(4,6,12,.96)'; c.strokeText(w, x, 0);
      c.fillStyle = active ? '#ffc04d' : '#ffffff'; c.fillText(w, x, 0);
      x += c.measureText(w).width + space;
    });
    c.restore();
  }
  function makeGrain() {
    for (let k = 0; k < 4; k++) {
      const cv = new OffscreenCanvas(CX, CY), g = cv.getContext('2d'), img = g.createImageData(CX, CY);
      for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (hash(i / 4 + k * 99991) - .5) * 150; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
      g.putImageData(img, 0, 0); grains.push(cv);
    }
  }
  // highlights bleed softly into what surrounds them
  function bloom() {
    const a = bloomA.getContext('2d'), b = bloomB.getContext('2d');
    a.filter = 'brightness(.7) contrast(2.4)'; a.drawImage(canvas, 0, 0, bloomA.width, bloomA.height);
    b.filter = 'blur(7px)'; b.drawImage(bloomA, 0, 0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'screen'; c.globalAlpha = .24; c.drawImage(bloomB, 0, 0, canvas.width, canvas.height); c.restore();
  }
  function grade(frame) {
    // warm light from above, cool shadow below
    c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = .2;
    c.fillStyle = vgrad(c, 0, H, [[0, '#ffb878'], [.5, '#808080'], [1, '#30508c']]); c.fillRect(0, 0, W, H); c.restore();
    c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = .022; c.drawImage(grains[(frame >> 1) % 4], 0, 0, W, H); c.restore();
    const v = c.createRadialGradient(CX, CY - 40, 520, CX, CY, WIDE ? 1180 : 1260); v.addColorStop(0, 'rgba(2,4,10,0)'); v.addColorStop(1, 'rgba(2,4,10,.62)');
    c.fillStyle = v; c.fillRect(0, 0, W, H);
  }
  async function init(storyData, timingData, target) {
    story = storyData; timing = timingData; canvas = target; canvas.width = Math.round(W * SCALE); canvas.height = Math.round(H * SCALE); c = canvas.getContext('2d');
    stage = sheet(); back = sheet(); bloomA = new OffscreenCanvas(W / 4, H / 4); bloomB = new OffscreenCanvas(W / 4, H / 4);
    await Promise.all([document.fonts.load('100px Anton'), document.fonts.load('700 40px Crimson')]);
    if (!document.fonts.check('100px Anton')) throw new Error('caption font failed to load');
    buildShots(); buildCaptions(); makeGrain();
    return {
      duration: timing.duration,
      shots: shots.map(s => ({
        name: s.name, start: +s.start.toFixed(3), end: +s.end.toFixed(3), sea: s.def.sea || 0, rain: s.def.rain || 0,
        cues: s.cues.map(([n, at, gain, pan, len]) => [n, +(s.start + at).toFixed(3), gain, pan || 0, len || 0])
      }))
    };
  }
  // the operator: a settling punch-in on each hard cut, and a jolt on each strike
  function operator(shot, local) {
    let zoom = 1, x = 0, y = 0;
    if (shot.enter === 'cut' && shot.index > 0 && !WIDE) zoom += .05 * (1 - easeOut(local / .5));
    for (const [at, gain] of shot.hits) {
      const u = local - at; if (u < 0 || u > .6) continue;
      const k = gain * 46 * Math.exp(-u * 9);
      x += k * Math.sin(u * 71); y += k * .7 * Math.sin(u * 93); zoom += gain * .13 * Math.exp(-u * 7) * Math.min(1, u / .03);
    }
    return { zoom: Math.max(zoom, 1 + Math.abs(x) / (CX - 20), 1 + Math.abs(y) / (CY - 30)), x, y };
  }
  function paint(canvasOut, shot, t) {
    const g = canvasOut.getContext('2d'), local = t - shot.start, d = shot.end - shot.start, op = operator(shot, local);
    g.setTransform(SCALE, 0, 0, SCALE, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    SHOT = { u: local / d, dir: shot.dir };
    g.save(); g.translate(CX + op.x, CY + op.y); g.scale(op.zoom, op.zoom); g.translate(-CX, -CY);
    shot.def.draw(g, local, d, context(shot)); g.restore();
  }
  const TRANSITION = { dissolve: .35, whip: .34, push: .4 };
  // lay the new shot over the old one, in output pixels
  function compose(t, shot, prev) {
    const w = canvas.width, h = canvas.height, local = t - shot.start, len = prev ? TRANSITION[shot.enter] : 0;
    paint(stage, shot, t);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    if (!len || local >= len) { c.drawImage(stage, 0, 0); return; }
    paint(back, prev, t);
    const u = local / len, zoomed = (img, k, a) => { c.globalAlpha = a; c.drawImage(img, (w - w * k) / 2, (h - h * k) / 2, w * k, h * k); c.globalAlpha = 1; };
    if (shot.enter === 'dissolve') { c.drawImage(stage, 0, 0); c.globalAlpha = 1 - ease(u); c.drawImage(back, 0, 0); c.globalAlpha = 1; }
    else if (shot.enter === 'push') { const p = ease(u); zoomed(stage, lerp(1.2, 1, easeOut(u)), 1); zoomed(back, lerp(1, 1.55, p), 1 - p); }
    else { // whip pan with the smear of a fast move
      const p = ease2(u), dir = shot.dir, smear = Math.sin(Math.PI * u) * w * .13, taps = 17;
      for (let k = 0; k < taps; k++) {
        const o = clamp(p * w + (k / (taps - 1) - .5) * smear, 0, w);
        c.globalAlpha = 1 / (k + 1);
        c.drawImage(back, -o * dir, 0); c.drawImage(stage, (w - o) * dir, 0);
      }
      c.globalAlpha = 1;
    }
  }
  function render(t, fps = 30) {
    FILM_T = t;
    let i = shots.findIndex(s => t >= s.start && t < s.end); if (i < 0) i = shots.length - 1;
    const shot = shots[i], next = shots[i + 1], local = t - shot.start;
    compose(t, shot, i > 0 ? shots[i - 1] : null);
    bloom();
    c.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    grade(Math.round(t * fps));
    const dark = a => { if (a > 0) { c.fillStyle = `rgba(2,3,8,${a})`; c.fillRect(0, 0, W, H); } };
    if (shot.enter === 'dip') dark(1 - ease(local / .28));
    if (next && next.enter === 'dip') dark(ease(seg(t, next.start - .18, next.start)));
    // the wave's white-out dissolves into the next shot
    if (shot.name === 'run') { c.fillStyle = `rgba(232,247,246,${1 - easeOut(seg(local, 0, .45))})`; c.fillRect(0, 0, W, H); }
    captions(t, shot);
  }
  return { init, render };
})();
