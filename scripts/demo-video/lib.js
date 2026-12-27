// Recording toolkit: headless browser + CDP screencast capture + human-like gesture helpers.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

class Session {
  constructor({ width, height, framesDir }) {
    this.width = width;
    this.height = height;
    this.framesDir = framesDir;
    this.frames = [];
    this.cur = { x: Math.round(width * 0.62), y: Math.round(height * 0.72) };
  }

  async open() {
    fs.mkdirSync(this.framesDir, { recursive: true });
    this.browser = await chromium.launch({ args: ["--hide-scrollbars"] });
    this.ctx = await this.browser.newContext({
      viewport: { width: this.width, height: this.height },
      deviceScaleFactor: 1,
      locale: "zh-CN",
      timezoneId: "Asia/Shanghai",
      permissions: ["clipboard-read", "clipboard-write"],
    });
    await this.ctx.addInitScript(require("./hud-init"));
    this.page = await this.ctx.newPage();
    this.cdp = await this.ctx.newCDPSession(this.page);
  }

  // Load the opening page and park the cursor before any frames are captured.
  async warmup(url) {
    await this.goto(url, { settle: 900 });
    await this.page.mouse.move(this.cur.x, this.cur.y);
    await sleep(300);
  }

  // Push-based JPEG frames at up to 30 fps; frames only arrive when pixels change.
  // Timestamps are appended to disk as they arrive so a crash cannot lose the timeline.
  async startCapture() {
    this.logPath = path.join(this.framesDir, "frames.log");
    fs.writeFileSync(this.logPath, "");
    this.cdp.on("Page.screencastFrame", (frame) => {
      const n = this.frames.length;
      const file = path.join(this.framesDir, `${String(n).padStart(6, "0")}.jpg`);
      this.frames.push({ file, ts: frame.metadata.timestamp });
      fs.appendFile(this.logPath, `${path.basename(file)} ${frame.metadata.timestamp}\n`, () => {});
      this.cdp.send("Page.screencastFrameAck", { sessionId: frame.sessionId }).catch(() => {});
      fs.writeFile(file, Buffer.from(frame.data, "base64"), (e) => e && console.error("frame write failed", e.message));
    });
    await this.cdp.send("Page.startScreencast", {
      format: "jpeg", quality: 95, maxWidth: this.width, maxHeight: this.height, everyNthFrame: 2,
    });
    await sleep(400);
  }

  // Write concat manifest with per-frame durations; returns total seconds captured.
  async finish() {
    const endTs = await this.page.evaluate(() => Date.now() / 1000).catch(() => null);
    await this.cdp.send("Page.stopScreencast").catch(() => {});
    await this.browser.close().catch(() => {});
    // Give async writes a moment to land.
    await sleep(400);
    const fr = this.frames;
    if (!fr.length) throw new Error("no frames captured");
    // If the page clock was unreachable (e.g. mid-navigation), hold the last frame briefly instead.
    const last = endTs && endTs > fr[fr.length - 1].ts ? endTs : fr[fr.length - 1].ts + 0.3;
    let lines = [];
    for (let i = 0; i < fr.length; i++) {
      const next = i + 1 < fr.length ? fr[i + 1].ts : last;
      const dur = Math.max(1 / 120, next - fr[i].ts);
      lines.push(`file '${path.basename(fr[i].file)}'`, `duration ${dur.toFixed(5)}`);
    }
    // concat demuxer quirk: repeat the last entry so its duration is honoured.
    lines.push(`file '${path.basename(fr[fr.length - 1].file)}'`);
    const manifest = path.join(this.framesDir, "frames.txt");
    fs.writeFileSync(manifest, lines.join("\n") + "\n");
    return { frames: fr.length, seconds: last - fr[0].ts, manifest };
  }

  // ---------- gestures ----------
  get page_() { return this.page; }

  async glide(x, y, ms = 650) {
    const from = await this.page.evaluate(() => {
      try { return JSON.parse(sessionStorage.getItem("__hud_cur")) || null; } catch (e) { return null; }
    }).catch(() => null);
    const sx = from ? from.x : this.cur.x, sy = from ? from.y : this.cur.y;
    const start = performance.now();
    const steps = Math.max(6, Math.round(ms / 14));
    for (let i = 1; i <= steps; i++) {
      const t = easeInOut(i / steps);
      await this.page.mouse.move(sx + (x - sx) * t, sy + (y - sy) * t);
      const due = start + (ms * i) / steps;
      const wait = due - performance.now();
      if (wait > 0) await sleep(wait);
    }
    this.cur = { x, y };
  }

  async hover(locator, ms = 650, wait = 500) {
    const box = await locator.first().boundingBox();
    if (!box) throw new Error("hover target not visible");
    await this.glide(box.x + box.width / 2, box.y + box.height / 2, ms);
    if (wait) await sleep(wait);
    return box;
  }

  async click(locator, { ms = 650, pre = 160, hold = 90, post = 350 } = {}) {
    const box = await locator.first().boundingBox();
    if (!box) throw new Error("click target not visible");
    await this.glide(box.x + box.width / 2, box.y + box.height / 2, ms);
    await sleep(pre);
    await this.page.mouse.down();
    await sleep(hold);
    await this.page.mouse.up();
    this.cur = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    if (post) await sleep(post);
  }

  // In-page rAF scroll with easing; bypasses the site's CSS smooth-scroll so timing is exact.
  async scrollTo(y, ms = 900) {
    await this.page.evaluate(([ty, d]) => new Promise((res) => {
      const from = window.scrollY, t0 = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - t0) / d);
        const k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        window.scrollTo({ top: from + (ty - from) * k, behavior: "instant" });
        if (t < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    }), [y, ms]);
  }

  async scrollBy(dy, ms = 900) {
    const y = await this.page.evaluate((d) => window.scrollY + d, dy);
    await this.scrollTo(y, ms);
  }

  async pageHeight() { return this.page.evaluate(() => document.documentElement.scrollHeight); }

  // Scroll until the element sits at roughly 30% of the viewport (mirrors scrollIntoView block:center feel).
  async scrollToElement(locator, ms = 900, offsetRatio = 0.32) {
    const box = await locator.first().boundingBox();
    if (!box) return;
    const target = (await this.page.evaluate(() => window.scrollY)) + box.y - this.height * offsetRatio;
    await this.scrollTo(Math.max(0, target), ms);
  }

  async goto(url, { settle = 700, waitUntil = "load" } = {}) {
    await this.page.goto(url, { waitUntil });
    await this.page.evaluate(() => document.fonts.ready.then(() => true)).catch(() => {});
    await this.page.waitForFunction(() => window.__hud_ready === true, null, { timeout: 5000 }).catch(() => {});
    if (settle) await sleep(settle);
  }

  // Click something that navigates. GitHub Pages occasionally stalls a request; if the URL has not
  // changed within a few seconds, load the target directly so one slow page cannot eat a whole take.
  async nav(locator, needle, url, { ms = 650, post = 900 } = {}) {
    await this.click(locator, { ms, post: 0 });
    await this.page.waitForURL((u) => decodeURIComponent(u.href).includes(needle), { timeout: 8000 })
      .catch(async () => {
        console.log(`  (navigation to "${needle}" stalled → loading it directly)`);
        await this.goto(url);
      });
    await sleep(post);
  }

  async caption(kicker, text) {
    await this.page.evaluate(([k, t]) => window.__setCaption(k, t), [kicker, text]);
    await sleep(260);
  }

  async progress(fraction, seconds) {
    await this.page.evaluate(([f, s]) => window.__setProgress(f, s), [fraction, seconds]).catch(() => {});
  }

  // ---------- locators ----------
  tab(name) {
    return this.page.locator("nav.md-tabs a.md-tabs__link").filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) });
  }
  // Sidebar labels carry emoji prefixes and differ from page titles, so match by substring and visibility.
  side(name) {
    return this.page.locator(".md-sidebar--primary .md-nav__link").filter({ hasText: name }).filter({ visible: true }).first();
  }
  article() { return this.page.locator("article.md-typeset"); }
}

module.exports = { Session, sleep, easeInOut };
