import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { chromium } from "playwright";

const root = resolve(process.cwd());
const mime = { ".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".json":"application/json", ".svg":"image/svg+xml" };
const server = createServer(async (req,res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url,"http://localhost").pathname);
    let file = resolve(root, "." + pathname);
    if (!file.startsWith(root + sep) && file !== root) throw new Error("Invalid path");
    if ((await stat(file)).isDirectory()) file = resolve(file,"index.html");
    const data = await readFile(file);
    res.writeHead(200, { "content-type": mime[extname(file)] || "application/octet-stream", "cache-control":"no-store" });
    res.end(data);
  } catch {
    res.writeHead(404); res.end("Not found");
  }
});
await new Promise(resolveListen => server.listen(4173,"127.0.0.1",resolveListen));
const browser = await chromium.launch({ headless:true });
const page = await browser.newPage({ viewport:{width:1080,height:1920}, deviceScaleFactor:2 });
const errors = [], failedRequests = [];
let environmentAsset = null;
page.on("response", response => { if (response.url().endsWith("/cutout/art/kingdom-environment.svg")) environmentAsset = { status:response.status(), contentType:response.headers()["content-type"] || "" }; });
page.on("pageerror", error => errors.push(error.stack || error.message));
page.on("console", message => { if(message.type()==="error") errors.push(message.text()); });
page.on("requestfailed", request => failedRequests.push({url:request.url(),failure:request.failure()?.errorText}));
try {
  await page.goto("http://127.0.0.1:4173/cutout/", { waitUntil:"domcontentloaded", timeout:60000 });
  await page.waitForFunction(() => window.__CUTOUT_STUDIO_READY__ === true, null, { timeout:45000 }).catch(async () => {
    throw new Error("Studio initialization timed out. Browser errors: "+errors.join(" | ")+" Failed requests: "+JSON.stringify(failedRequests));
  });
  await page.waitForSelector("#stage canvas");
  if (!environmentAsset || environmentAsset.status !== 200 || !environmentAsset.contentType.includes("image/svg+xml")) throw new Error("Kingdom environment asset did not load correctly: " + JSON.stringify(environmentAsset));
  await page.waitForTimeout(1200);
  const initial = await page.locator("#stage canvas").evaluate(canvas => ({ width:canvas.width,height:canvas.height }));
  if (initial.width < 1000 || initial.height < 1800) throw new Error("Portrait canvas did not render near 1080x1920 output resolution: " + JSON.stringify(initial));
  const stageRatio = await page.locator(".stage-wrap").evaluate(el => el.getBoundingClientRect().width / el.getBoundingClientRect().height);
  if (Math.abs(stageRatio - 9/16) > 0.015) throw new Error("Stage is not vertical 9:16: " + stageRatio);
  await page.locator("#stage").screenshot({ path:"cutout-proof.png" });
  await page.getByRole("button", { name:"Signal" }).click();
  await page.waitForTimeout(700);
  const wavePressed = await page.getByRole("button", { name:"Signal" }).getAttribute("aria-pressed");
  if (wavePressed !== "true") throw new Error("Signal control did not activate");
  await page.locator("#stage").screenshot({ path:"cutout-wave-proof.png" });
  if (errors.length) throw new Error("Browser errors: " + errors.join(" | "));
  console.log(JSON.stringify({ status:"passed", format:"9:16 vertical Shorts", stageRatio:stageRatio, canvas:initial, environmentAsset, signalControl:"passed", browserErrors:errors.length, failedRequests:failedRequests.length }));
} finally {
  await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
