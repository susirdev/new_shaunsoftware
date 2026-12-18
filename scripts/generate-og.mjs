/**
 * Regenerate the two social share cards (1200 × 630 JPEG).
 * Usage: npm run og
 * Uses the locally installed Chrome/Edge through playwright-core.
 */
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(root, "public");
const outDir = join(publicDir);

const chromeCandidates = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/opt/google/chrome/chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);

const executablePath = chromeCandidates.find((candidate) => existsSync(candidate));
if (!executablePath) {
  throw new Error("Chrome/Edge not found. Set CHROME_PATH and run again.");
}

const mime = { ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const dataUri = (relativePath) => {
  const fullPath = join(publicDir, relativePath);
  return `data:${mime[extname(relativePath)] || "application/octet-stream"};base64,${readFileSync(fullPath).toString("base64")}`;
};

const inter = dataUri("fonts/inter-latin-wght.woff2");
const bricolage = dataUri("fonts/bricolage-grotesque-latin-wght.woff2");
const smiley = dataUri("fonts/SmileySans-Oblique.woff2");
const logoBlack = dataUri("logo-black.png");
const logoWhite = dataUri("logo-white.png");
const desk = dataUri("images/desk.png");
const appIcon = dataUri("images/app-icon.png");
const flightPoster = dataUri("shots/reveal-flight-poster.webp");

const sharedFonts = `
  @font-face { font-family: Inter; src: url(${inter}) format("woff2"); font-weight: 100 900; }
  @font-face { font-family: Bricolage; src: url(${bricolage}) format("woff2"); font-weight: 200 800; }
  @font-face { font-family: Smiley; src: url(${smiley}) format("woff2"); font-weight: 400; }
`;

const star = (size = 26, color = "#f7bc34") => `
  <svg width="${size}" height="${size}" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
    <path d="M7 1h2v3h2v2h3v2h-2v1h2v2H11v2H9v2H7v-2H5v-2H2v-2h2V9H2V7h3V5h2V1Z" fill="${color}" stroke="#191714" stroke-width="1"/>
    <path d="M7 6h2v4H7z" fill="#191714"/>
  </svg>`;

const homeCard = `
<!doctype html><html><head><meta charset="utf-8"><style>
${sharedFonts}
*{box-sizing:border-box}
body{margin:0;width:1200px;height:630px;overflow:hidden;background:#f6f1e5;color:#191714;font-family:Inter,"Microsoft YaHei",sans-serif}
.card{position:relative;width:1200px;height:630px;padding:62px 78px}
.top{display:flex;align-items:center;justify-content:space-between}
.logo{width:325px;display:block}
.brands{display:flex;align-items:center;gap:18px}
.brand-cn{font:400 38px Smiley,"Microsoft YaHei",sans-serif;color:#191714;line-height:1;letter-spacing:.025em;white-space:nowrap}
.site{font:600 20px Bricolage,ui-monospace,monospace;letter-spacing:.03em;color:#554f42;display:flex;gap:10px;align-items:center}
.site i{width:10px;height:10px;background:#f7bc34;border:2px solid #191714;display:block}
.hero{display:flex;align-items:center;justify-content:space-between;gap:30px;margin-top:30px}
h1{font:900 91px/1.2 Inter,"Microsoft YaHei",sans-serif;letter-spacing:-.045em;margin:0;white-space:nowrap}
h1 mark{color:inherit;background:linear-gradient(transparent 71%,#ffca54 71%,#ffca54 92%,transparent 92%)}
p{font-size:26px;line-height:1.7;color:#554f42;margin:19px 0 0;font-weight:450;white-space:nowrap}
.art{position:relative;flex:none;width:420px;margin-top:-8px}
.sun{position:absolute;top:-22px;right:13px;width:300px;height:300px;background:#ffd466;border:2px solid #191714;border-radius:50%;box-shadow:5px 5px 0 #191714}
.art img.desk{position:relative;display:block;width:420px;height:auto;image-rendering:pixelated}
.star{position:absolute}
.s1{top:-7px;right:20px;transform:rotate(9deg)}
.s2{bottom:23px;left:-6px;transform:rotate(-10deg)}
.pill{position:absolute;left:78px;bottom:57px;display:flex;align-items:center;gap:14px;border:2px solid #191714;border-radius:12px;background:#fffcf4;box-shadow:4px 4px 0 #191714;padding:11px 19px 11px 12px;font-size:20px;font-weight:600}
.pill img{width:39px;height:39px;border-radius:21%}
.pill b{font-family:Bricolage,Inter,sans-serif;font-weight:750}
.pill span{color:#675f50;font-weight:450}
.hairline{position:absolute;right:78px;bottom:72px;font:600 14px ui-monospace,Consolas,monospace;color:#675f50;letter-spacing:.09em}
</style></head><body><div class="card">
  <div class="top"><div class="brands"><img class="logo" src="${logoBlack}" alt=""><span class="brand-cn">银河几何科技</span></div><div class="site"><i></i>shaunx.me</div></div>
  <div class="hero">
    <div><h1>给日常做点<br><mark>有趣的 App</mark>。</h1><p>这里是银河几何科技，一间独立软件工作室。</p></div>
    <div class="art"><div class="sun"></div><span class="star s1">${star(28)}</span><span class="star s2">${star(21)}</span><img class="desk" src="${desk}" alt=""></div>
  </div>
  <div class="pill"><img src="${appIcon}" alt=""><b>命运之旅 DestinyFlight</b><span>· iOS 即将上架</span></div>
  <div class="hairline">INDEPENDENT SOFTWARE STUDIO · SHAUNX.ME</div>
</div></body></html>`;

const productCard = `
<!doctype html><html><head><meta charset="utf-8"><style>
${sharedFonts}
*{box-sizing:border-box}
body{margin:0;width:1200px;height:630px;overflow:hidden;background:#191714;color:#fffcf4;font-family:Inter,"Microsoft YaHei",sans-serif}
.card{position:relative;isolation:isolate;width:1200px;height:630px;padding:58px 76px;overflow:hidden;background-color:#191714;background-image:radial-gradient(rgba(255,252,244,.1) 1px,transparent 1.4px),radial-gradient(circle at 82% 44%,rgba(247,188,52,.16),transparent 42%);background-size:23px 23px,100% 100%}
.top{display:flex;align-items:center;gap:18px}
.logo{width:244px;display:block}
.brand-cn{font:400 38px Smiley,"Microsoft YaHei",sans-serif;color:#fffcf4;line-height:1;letter-spacing:.035em;white-space:nowrap}
.rule{height:25px;width:1.5px;background:rgba(255,252,244,.3);margin:0 5px}
.tag{font:600 17px Bricolage,Inter,sans-serif;color:#ffca54;letter-spacing:.02em}
.copy{width:660px;margin-top:32px}
.kicker{display:flex;align-items:center;gap:10px;font:650 17px ui-monospace,Consolas,monospace;letter-spacing:.15em;text-transform:uppercase;color:#ffca54;margin-bottom:16px}
.kicker i{display:block;width:11px;height:11px;background:#ffca54;transform:rotate(45deg)}
h1{font:800 68px/1.24 Bricolage,Inter,"Microsoft YaHei",sans-serif;letter-spacing:-.04em;margin:0;color:#fffcf4;text-shadow:none}
h1 em{font-style:normal;color:#ffca54}
.lede{font-size:23px;line-height:1.8;color:rgba(255,252,244,.74);margin:17px 0 0;font-weight:400}
.meta{display:flex;align-items:center;gap:12px;margin-top:25px;font:550 17px Inter,"Microsoft YaHei",sans-serif;color:rgba(255,252,244,.66)}
.meta img{width:36px;height:36px;border-radius:22%}
.meta b{color:#fffcf4;font-weight:600}
.dot{width:5px;height:5px;background:#f7bc34;border-radius:50%;margin:0 2px}
.visual{position:absolute;right:92px;top:48px;width:300px;height:560px}
.halo{position:absolute;width:260px;height:260px;border-radius:50%;background:#f7bc34;right:-26px;top:125px;box-shadow:7px 7px 0 #0d0c0a}
.phone{position:absolute;z-index:2;right:10px;top:16px;width:242px;border-radius:32px;border:4px solid #fffcf4;overflow:hidden;background:#fffcf4;box-shadow:8px 8px 0 #f7bc34;transform:rotate(2.5deg)}
.phone img{display:block;width:100%;height:auto}
.st{position:absolute;z-index:3}
.st1{right:286px;top:-10px;transform:rotate(-9deg)}
.st2{right:-38px;top:25px;transform:rotate(8deg);opacity:.9}
.st3{right:290px;top:302px;transform:rotate(12deg);opacity:.9}
.url{position:absolute;left:76px;bottom:37px;z-index:4;display:flex;align-items:center;gap:10px;font:600 14px ui-monospace,Consolas,monospace;color:rgba(255,252,244,.48);letter-spacing:.08em}
.url i{display:block;width:7px;height:7px;background:#f7bc34}
</style></head><body><div class="card">
  <div class="top"><img class="logo" src="${logoWhite}" alt=""><span class="brand-cn">银河几何科技</span><span class="rule"></span><span class="tag">命运之旅 · DestinyFlight</span></div>
  <div class="copy">
    <div class="kicker"><i></i>iOS App · 1.0.0 · 即将上架</div>
    <h1>把重要的日子，<br>变成一段<em>真实的旅程</em>。</h1>
    <p class="lede">把一个日期变成号码，找出同号的真实航班与列车。</p>
    <div class="meta"><img src="${appIcon}" alt=""><b>35 万+ 条航线</b><span class="dot"></span><span>离线可用</span><span class="dot"></span><span>无广告追踪</span></div>
  </div>
  <div class="visual"><div class="halo"></div><span class="st st1">${star(30, "#ffca54")}</span><span class="st st2">${star(18, "#ffca54")}</span><span class="st st3">${star(23, "#ffca54")}</span><div class="phone"><img src="${flightPoster}" alt=""></div></div>
  <div class="url"><i></i>shaunx.me/destinyflight</div>
</div></body></html>`;

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath, headless: true });
const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const page = await context.newPage();

const jobs = [
  { name: "og.jpg", html: homeCard },
  { name: "og-destinyflight.jpg", html: productCard },
];

for (const job of jobs) {
  await page.setContent(job.html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(220);
  const output = join(outDir, job.name);
  await page.screenshot({ path: output, type: "jpeg", quality: 92 });
  console.log(`${job.name}: ${(statSync(output).size / 1024).toFixed(1)} KB`);
}

await browser.close();
