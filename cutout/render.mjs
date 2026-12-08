// Headless renderer.
//   STORY=<id> selects cutout/story/<id>.json (default flannan).
//   node cutout/render.mjs info <shots.json>              shot timeline (used by sound.py)
//   node cutout/render.mjs stills <outDir> t1 t2 ...     single frames (seconds)
//   node cutout/render.mjs film <out.mp4> <audio.wav>    full 30fps video, 1440x2560 (SCALE=1 for 1080x1920)
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/home/claude/.npm-global/lib/node_modules/playwright'); }

const root = path.dirname(fileURLToPath(import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  try {
    const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file.startsWith(root + path.sep)) throw new Error('outside root');
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); res.end(data);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const story = process.env.STORY || 'flannan';
const scale = +process.env.SCALE || 4 / 3; // 1440x2560 by default
const wide = JSON.parse(await readFile(path.join(root, 'story', `${story}.json`), 'utf8')).format === 'wide' ? 1 : 0;
const url = `http://127.0.0.1:${server.address().port}/film.html?story=${encodeURIComponent(story)}&scale=${scale}&wide=${wide}`;
const browser = await playwright.chromium.launch();
const errors = [];
async function openPage() {
  const page = await browser.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url);
  await page.waitForFunction(() => window.__FILM_READY__ === true, null, { timeout: 60000 })
    .catch(() => { throw new Error('film failed to start: ' + errors.join(' | ')); });
  return page;
}
const grab = async (page, t, q) => Buffer.from((await page.evaluate(([a, b]) => window.frameJPEG(a, b), [t, q])).split(',')[1], 'base64');

const [mode, ...args] = process.argv.slice(2);
try {
  if (mode === 'stills') {
    const [out, ...times] = args; await mkdir(out, { recursive: true });
    const page = await openPage();
    console.log(JSON.stringify(await page.evaluate(() => window.filmInfo)));
    for (const t of times) {
      const begin = Date.now();
      await writeFile(path.join(out, `t${(+t).toFixed(2).padStart(5, '0')}.jpg`), await grab(page, +t, 0.93));
      console.log(`frame ${t}s  ${Date.now() - begin}ms`);
    }
  } else if (mode === 'film' || mode === 'part') {
    // part <out.mp4> <k> <n>: silent video of one slice, so long films render on several machines
    const [out, audio] = args, fps = 30, slice = mode === 'part' ? [+args[1], +args[2]] : [0, 1];
    const probe = await openPage();
    const info = await probe.evaluate(() => window.filmInfo); await probe.close();
    const total = Math.ceil(info.duration * fps);
    const first = Math.floor(total * slice[0] / slice[1]), count = Math.floor(total * (slice[0] + 1) / slice[1]) - first;
    const parts = Math.max(1, Math.min(4, os.cpus().length));
    const tmp = path.resolve(out + '.parts'); await mkdir(tmp, { recursive: true });
    let done = 0;
    await Promise.all(Array.from({ length: parts }, async (_, k) => {
      const from = first + Math.floor(count * k / parts), to = first + Math.floor(count * (k + 1) / parts);
      const page = await openPage();
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-tune', 'animation', '-crf', wide ? '22' : '19', ...(wide ? ['-maxrate', '1200k', '-bufsize', '3600k'] : []), '-pix_fmt', 'yuv420p', path.join(tmp, `p${k}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = from; f < to; f++) {
        if (!ff.stdin.write(await grab(page, f / fps, 0.95))) await once(ff.stdin, 'drain');
        if (++done % 300 === 0) console.log(`${done}/${count} frames`);
      }
      ff.stdin.end(); const [code] = await once(ff, 'close'); if (code) throw new Error('ffmpeg failed');
    }));
    const list = path.join(tmp, 'list.txt');
    await writeFile(list, Array.from({ length: parts }, (_, k) => `file 'p${k}.mp4'`).join('\n'));
    const sound = mode === 'film' ? ['-i', audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k', '-shortest'] : [];
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, ...sound, '-c:v', 'copy', '-movflags', '+faststart', out]);
    await rm(tmp, { recursive: true, force: true });
    console.log(`wrote ${out} (${count} of ${total} frames)`);
  } else if (mode === 'info') {
    const page = await openPage();
    await writeFile(args[0], JSON.stringify(await page.evaluate(() => window.filmInfo), null, 1));
  } else throw new Error('usage: render.mjs info|stills|film ...');
  if (errors.length) throw new Error('browser errors: ' + errors.join(' | '));
} finally {
  await browser.close(); server.close();
}
