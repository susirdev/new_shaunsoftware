/**
 * Production smoke test. Run against `npm run preview` (default port 4321).
 *   npm run verify
 * Checks: HTTP status, metadata, console errors, image loading, horizontal
 * overflow, internal links, demo interactions, FAQ, and WCAG axe scans.
 * With VERIFY_SCREENSHOTS=1 it also writes curated previews to docs/screenshots.
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = (process.env.SITE_URL || "http://127.0.0.1:4321").replace(/\/$/, "");
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const screenshots = process.env.VERIFY_SCREENSHOTS === "1";
const shotDir = join(root, "docs", "screenshots");
if (screenshots) mkdirSync(shotDir, { recursive: true });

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
if (!executablePath) throw new Error("Chrome/Edge not found. Set CHROME_PATH before running verify.");

const pages = [
  { name: "home", path: "/", mustContain: ["给日常做点", "有趣的 App", "我们的应用", "这里是银河几何科技"] },
  {
    name: "destinyflight",
    path: "/destinyflight/",
    mustContain: ["把重要的日子", "三步", "双程揭晓", "数据来自公开的班表"],
  },
  {
    name: "support",
    path: "/support/",
    mustContain: ["支持与联系", "写信给我们", "常见问题", "它还在上架路上", "support@shaunx.me"],
  },
  {
    name: "privacy",
    path: "/privacy/",
    mustContain: ["隐私政策", "生效日期：2026 年 12 月 16 日", "由银河几何科技", "本 App 不做的事", "联系方式"],
  },
  {
    name: "data",
    path: "/data/",
    mustContain: ["数据来源与许可", "VRS standing-data", "ODbL 1.0", "OurAirports", "署名", "银河几何科技"],
  },
];

const viewports = [
  { name: "desktop", width: 1440, height: 1000, axe: true, gallery: true },
  { name: "tablet", width: 768, height: 1024, axe: false, gallery: false },
  { name: "mobile", width: 390, height: 844, axe: true, gallery: true },
  { name: "small", width: 320, height: 700, axe: false, gallery: false },
];

const failures = [];
const results = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};
const record = (name, passed) => results.push(`${passed ? "PASS" : "FAIL"}  ${name}`);

async function settleImages(page) {
  await page.evaluate(async () => {
    const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    // Smooth scrolling would still be in flight when the full-page screenshot is taken.
    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    let y = 0;
    while (y < document.documentElement.scrollHeight) {
      window.scrollTo({ top: y, behavior: "instant" });
      await pause(130);
      y += Math.max(380, Math.floor(window.innerHeight * 0.78));
    }
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    await pause(350);
    await Promise.all(
      [...document.images].map(
        (img) =>
          new Promise((resolve) => {
            if (img.complete && img.naturalWidth > 0) return resolve();
            img.addEventListener("load", resolve, { once: true });
            img.addEventListener("error", resolve, { once: true });
            setTimeout(resolve, 4000);
          }),
      ),
    );
    window.scrollTo({ top: 0, behavior: "instant" });
    await pause(220);
    root.style.scrollBehavior = previousBehavior;
  });
}

const browser = await chromium.launch({ executablePath, headless: true });

// ---------------------------------------------------------------- Page checks
for (const viewport of viewports) {
  for (const spec of pages) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
      colorScheme: "light",
      reducedMotion: "no-preference",
    });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on("pageerror", (error) => consoleErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("requestfailed", (request) => {
      // Aborted images can happen if a later navigation cancels them; this page stays open until done.
      if (!request.failure()?.errorText?.includes("ERR_ABORTED")) {
        consoleErrors.push(`request failed: ${request.url()} (${request.failure()?.errorText})`);
      }
    });

    const response = await page.goto(base + spec.path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    check(response?.status() === 200, `${viewport.name} ${spec.path}: expected 200, got ${response?.status()}`);

    const meta = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute("content") || "",
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "",
      h1: document.querySelectorAll("h1").length,
      imageAlts: [...document.querySelectorAll("img")].every((img) => img.hasAttribute("alt")),
      text: document.body.innerText,
    }));
    check(meta.title.length > 6, `${viewport.name} ${spec.path}: missing title`);
    check(meta.title.includes("银河几何科技"), `${viewport.name} ${spec.path}: title is missing the Chinese brand name`);
    check(meta.description.length > 30, `${viewport.name} ${spec.path}: missing meta description`);
    check(meta.canonical.startsWith("https://shaunx.me/"), `${viewport.name} ${spec.path}: bad canonical ${meta.canonical}`);
    check(meta.h1 === 1, `${viewport.name} ${spec.path}: expected exactly one h1, got ${meta.h1}`);
    check(meta.imageAlts, `${viewport.name} ${spec.path}: an image is missing alt text`);
    check(
      !/Shaun Software/i.test(meta.text),
      `${viewport.name} ${spec.path}: visible Chinese copy still says Shaun Software instead of 银河几何科技`,
    );
    for (const needle of spec.mustContain) {
      check(meta.text.replace(/\s+/g, " ").includes(needle), `${viewport.name} ${spec.path}: missing copy "${needle}"`);
    }

    // Load every lazy image, then confirm it really decoded.
    await settleImages(page);
    const layout = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      broken: [...document.images]
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute("src")),
      height: document.documentElement.scrollHeight,
    }));
    check(layout.overflow <= 0, `${viewport.name} ${spec.path}: horizontal overflow ${layout.overflow}px`);
    check(layout.broken.length === 0, `${viewport.name} ${spec.path}: broken images ${layout.broken.join(", ")}`);
    check(consoleErrors.length === 0, `${viewport.name} ${spec.path}: console errors ${consoleErrors.join(" | ")}`);

    // Accessibility scan on desktop and phone layouts.
    if (viewport.axe) {
      await page.addScriptTag({ content: axeSource });
      const axe = await page.evaluate(async () => {
        const report = await window.axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
        });
        return report.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
        }));
      });
      for (const violation of axe) {
        failures.push(
          `${viewport.name} ${spec.path}: axe ${violation.id} (${violation.impact}) at ${violation.nodes.join(" ; ")}`,
        );
      }
      record(`${viewport.name} ${spec.path}: axe zero violations`, axe.length === 0);
      if (process.env.DEBUG_AXE === "1") {
        console.log("AXE", viewport.name, spec.path, JSON.stringify(axe, null, 2));
      }
    }

    if (screenshots && viewport.gallery) {
      await page.waitForTimeout(250);
      const name = viewport.name === "desktop" ? "desktop" : "mobile";
      await page.screenshot({ path: join(shotDir, `${spec.name}-${name}.png`), fullPage: true });
    }
    record(`${viewport.name} ${spec.path} (${layout.height}px)`, true);
    await context.close();
  }
}

// ---------------------------------------------------------- 404 + legacy routes
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const response = await page.goto(`${base}/this-page-does-not-exist/`, { waitUntil: "domcontentloaded" });
  check(response?.status() === 404, `404 route: expected 404, got ${response?.status()}`);
  const text = await page.locator("body").innerText();
  check(text.includes("这一站不停车") && text.includes("回到起点"), "404 route: missing designed not-found content");
  const robots = await page.locator('meta[name="robots"]').getAttribute("content");
  check(robots?.includes("noindex"), "404 route: should be noindex");
  if (screenshots) {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(shotDir, "not-found-desktop.png"), fullPage: false });
  }
  await context.close();

  for (const [from, to] of [
    ["/about/", "/"],
    ["/blog/", "/"],
    ["/contact/", "/support/"],
    ["/pricing/", "/"],
  ]) {
    const res = await fetch(base + from, { redirect: "follow" });
    const html = await res.text();
    // Astro static redirects use a meta refresh + canonical to the destination.
    check(res.status === 200 && html.includes(to), `legacy redirect ${from} -> ${to} missing`);
  }
  record("404 page and legacy redirects", true);
}

// ------------------------------------------------------- Internal link coverage
{
  const internal = new Set();
  for (const spec of pages) {
    const html = await (await fetch(base + spec.path)).text();
    for (const match of html.matchAll(/href="(\/[^"]*)"/g)) internal.add(match[1].split("#")[0].split("?")[0] || "/");
  }
  for (const href of internal) {
    const res = await fetch(base + href);
    check(res.status === 200, `internal link ${href} returned ${res.status}`);
  }
  record(`Internal links reachable (${internal.size} unique targets)`, true);
}

// ----------------------------------------------------- Interaction regression
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();

  // Homepage app card leads to the moved product landing page.
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.locator(".app-btn").click();
  await page.waitForURL("**/destinyflight/");
  check((await page.locator("h1").innerText()).includes("把重要的日子"), "Learn more did not reach product page");

  // Demo is click-to-play, never autoplay; every control toggles and restores its poster.
  const toggles = page.locator("[data-demo-toggle]");
  const count = await toggles.count();
  check(count === 5, `product demo: expected 5 toggles, got ${count}`);
  const firstImage = page.locator("[data-demo]").first().locator("[data-demo-img]");
  check((await firstImage.getAttribute("src")).includes("poster"), "product demo should start on static poster");
  for (let i = 1; i < count; i += 1) {
    check(await toggles.nth(i).isVisible(), `product demo toggle ${i + 1} should be visible with JS enabled`);
  }
  for (const index of [0, 1, 2, 3, 4]) {
    const toggle = toggles.nth(index);
    const frame = page.locator("[data-demo]").nth(index);
    const img = frame.locator("[data-demo-img]");
    const poster = await img.getAttribute("src");
    check(poster?.includes("poster"), `demo ${index}: initial src should be poster`);
    await toggle.click();
    await page.waitForTimeout(250);
    const src = await img.getAttribute("src");
    check(src?.endsWith(".gif"), `demo ${index}: expected GIF after play, got ${src}`);
    check((await toggle.getAttribute("aria-pressed")) === "true", `demo ${index}: aria-pressed not true`);
    check((await img.evaluate((el) => el.complete && el.naturalWidth > 0)), `demo ${index}: GIF failed to decode`);
    await toggle.click();
    await page.waitForTimeout(120);
    check((await img.getAttribute("src")) === poster, `demo ${index}: poster not restored on pause`);
    check((await toggle.getAttribute("aria-pressed")) === "false", `demo ${index}: aria-pressed not reset`);
  }
  record("Product page: 5 click-to-play demos toggle and restore posters", true);

  // Support: native FAQ disclosures open independently, contact details intact.
  await page.goto(base + "/support/", { waitUntil: "networkidle" });
  const faq = page.locator(".faq-item");
  check((await faq.count()) === 6, `support: expected 6 FAQs, got ${await faq.count()}`);
  check(await faq.nth(0).evaluate((el) => el.open), "support: first FAQ should start open");
  check(!(await faq.nth(1).evaluate((el) => el.open)), "support: second FAQ should start closed");
  await faq.nth(1).locator("summary").click();
  check(await faq.nth(1).evaluate((el) => el.open), "support: second FAQ did not open");
  check((await faq.nth(1).locator("p").innerText()).includes("常飞航线"), "support: FAQ answer copy mismatch");
  check((await page.locator(".email-ticket").getAttribute("href")) === "mailto:support@shaunx.me", "support: email link mismatch");
  check((await page.locator(".publisher-card").innerText()).includes("宜宾熵析云枢网络科技有限责任公司"), "support: publisher missing");
  record("Support: six FAQs, disclosures and contact links work", true);

  // Privacy: every table-of-contents link resolves to its own section.
  await page.goto(base + "/privacy/", { waitUntil: "networkidle" });
  const toc = await page.locator(".toc-list a").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  check(toc.length === 10, `privacy: expected 10 TOC entries, got ${toc.length}`);
  for (const href of toc) {
    check((await page.locator(href).count()) === 1, `privacy: TOC target ${href} missing`);
  }
  const sections = await page.locator(".legal-body h2").count();
  check(sections === 10, `privacy: expected 10 policy sections, got ${sections}`);
  record("Privacy: all 10 sections and contents links resolve", true);

  // Data: table and public licence links.
  await page.goto(base + "/data/", { waitUntil: "networkidle" });
  check((await page.locator(".data-table tbody tr").count()) === 4, "data: expected 4 source rows");
  const external = await page.locator('.data-table a[target="_blank"]').evaluateAll((links) =>
    links.every((a) => (a.getAttribute("rel") || "").includes("noopener")),
  );
  check(external, "data: external links must use rel=noopener");
  record("Data: four licensed sources and safe external links", true);
  await context.close();
}

// ----------------------------------------------------- Brand asset invariants
{
  // The two original English pixel wordmarks and official Smiley Sans font stay byte-identical.
  const expected = {
    "public/logo-black.png": "40b1d986327dec3eb30354ee38fe6566b113d80f8b26dca38617de13c5c6b889",
    "public/logo-white.png": "4e90a73804cc9acd1201ea00543e2049ac4d22168d2bf6cf786130ee60e5f7d7",
    "public/fonts/SmileySans-Oblique.woff2": "731f22973349404b15a88a99ef3b5dd4104c0965c23b7e485c1f11e84fea99e2",
  };
  for (const [file, sha] of Object.entries(expected)) {
    const actual = createHash("sha256").update(readFileSync(join(root, file))).digest("hex");
    check(actual === sha, `${file}: original logo bytes changed`);
  }
  for (const file of ["public/fonts/SmileySans-LICENSE.txt", "README.md"]) {
    check(existsSync(join(root, file)), `brand asset missing: ${file}`);
  }
  // The supplied orbit badge was retired by the owner. Brand is now plain Smiley Sans text.
  for (const retired of ["public/logo-cn.svg", "src/assets/brand/logo-cn.source.svg", "scripts/outline_logo.py"]) {
    check(!existsSync(join(root, retired)), `retired badge asset should be removed: ${retired}`);
  }
  const homeHtml = await (await fetch(base + "/")).text();
  check(!homeHtml.includes("logo-cn"), "header must not reference the retired badge");

  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto(base + "/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const brand = await page.locator(".brand").evaluate((link, viewportWidth) => {
      const cn = link.querySelector(".brand-cn");
      const en = link.querySelector(".brand-en");
      const style = getComputedStyle(cn);
      const cnBox = cn.getBoundingClientRect();
      const enBox = en.getBoundingClientRect();
      return {
        text: cn.textContent?.trim(),
        family: style.fontFamily,
        loaded: document.fonts.check(`30px "Smiley Sans"`),
        visible: cnBox.width > 0 && cnBox.height > 0 && enBox.width > 0 && enBox.height > 0,
        stacked: viewportWidth <= 760,
        enLeft: enBox.left,
        enRight: enBox.right,
        enTop: enBox.top,
        enBottom: enBox.bottom,
        cnLeft: cnBox.left,
        cnTop: cnBox.top,
        sameRow: Math.abs((enBox.top + enBox.bottom) / 2 - (cnBox.top + cnBox.bottom) / 2) < 22,
      };
    }, width);
    check(brand.text === "银河几何科技", `${width}px: Chinese brand text missing`);
    check(brand.family.includes("Smiley Sans") && brand.loaded, `${width}px: Chinese brand is not using loaded Smiley Sans`);
    check(brand.visible, `${width}px: both English logo and Chinese wordmark must be visible`);
    if (width === 1440) {
      check(brand.cnLeft > brand.enRight && brand.sameRow, "desktop: Chinese wordmark should sit directly beside the English logo");
    } else {
      check(brand.stacked && brand.cnTop >= brand.enBottom, "mobile: bilingual lockup should stack cleanly");
    }
    await context.close();
  }
  record("Brand: original English logos untouched; 得意黑 name sits beside the mark, retired badge removed", true);
}

await browser.close();

console.log("\n银河几何科技 · site verification");
console.log(`Base URL: ${base}`);
for (const line of results) console.log(line);
if (failures.length) {
  console.error(`\n${failures.length} issue(s) found:`);
  for (const failure of failures) console.error(` - ${failure}`);
  process.exitCode = 1;
} else {
  console.log("\nAll checks passed.");
}
