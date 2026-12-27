// Render the title and outro cards as 1920x1080 PNGs (output/cards/) using the site's own brand palette.
// Palette and gradient are taken verbatim from the site's extra.css so the cards feel native.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

const OUT = path.join(__dirname, "output", "cards");

const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1920px; height: 1080px; overflow: hidden; }
  body {
    font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Inter, system-ui, sans-serif;
    color: #fff;
    background:
      radial-gradient(circle at 86% 14%, rgba(110, 216, 197, .24), transparent 29%),
      radial-gradient(circle at 18% 80%, rgba(216, 168, 78, .18), transparent 32%),
      linear-gradient(135deg, #2c1235 0%, #572368 52%, #704284 100%);
    position: relative; isolation: isolate;
  }
  .ring { position: absolute; z-index: -1; border: 1px solid rgba(255,255,255,.11); border-radius: 50%; }
  .ring.a { width: 900px; height: 900px; right: -200px; top: -380px; }
  .ring.b { width: 460px; height: 460px; right: 140px; top: -160px; }
  .ring.c { width: 620px; height: 620px; left: -220px; bottom: -320px; }
  .center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 160px; }
  .pill { display: inline-flex; align-items: center; gap: 10px; padding: 11px 26px; border: 1px solid rgba(216,168,78,.48); border-radius: 999px; color: #f7dfae; background: rgba(216,168,78,.12); font-size: 22px; font-weight: 700; letter-spacing: .12em; box-shadow: 0 6px 18px rgba(0,0,0,.12); }
  h1 { margin-top: 40px; font-size: 168px; font-weight: 820; line-height: 1; letter-spacing: -.05em; }
  .sub { margin-top: 22px; font-size: 44px; font-weight: 700; letter-spacing: .02em; color: rgba(255,255,255,.92); }
  .lead { margin-top: 26px; max-width: 1100px; font-size: 26px; line-height: 1.8; color: rgba(255,255,255,.78); }
  .stats { display: flex; gap: 18px; margin-top: 54px; }
  .stat { min-width: 220px; padding: 20px 30px; border-radius: 18px; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.14); backdrop-filter: blur(6px); }
  .stat b { display: block; font-size: 40px; font-weight: 800; line-height: 1.1; color: #fff; }
  .stat span { display: block; margin-top: 6px; font-size: 17px; color: rgba(255,255,255,.7); letter-spacing: .08em; }
  .url { position: absolute; left: 0; right: 0; bottom: 64px; text-align: center; font-size: 22px; color: rgba(255,255,255,.7); letter-spacing: .04em; font-family: "SFMono-Regular", Menlo, monospace; }
  .url b { color: #a9ded7; font-weight: 600; }
  .checks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px 40px; margin-top: 48px; text-align: left; }
  .chk { display: flex; align-items: center; gap: 12px; font-size: 22px; color: rgba(255,255,255,.9); }
  .chk i { display: inline-grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: rgba(69,167,154,.35); color: #a9ded7; font-style: normal; font-size: 17px; font-weight: 800; }
`;

const TITLE = `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}</style></head><body>
  <div class="ring a"></div><div class="ring b"></div><div class="ring c"></div>
  <div class="center">
    <div class="pill">★ 清华大学计算机系 · 计研五三</div>
    <h1>THUCS53</h1>
    <div class="sub">网站功能演示</div>
    <div class="lead">同心致远 · 向新而行 —— 支部公开信息与工作档案的一站式入口</div>
    <div class="stats">
      <div class="stat"><b>10</b><span>顶级栏目</span></div>
      <div class="stat"><b>110+</b><span>页面</span></div>
      <div class="stat"><b>72</b><span>成员主页</span></div>
    </div>
  </div>
  <div class="url"><b>dujh22.github.io/THUCS53</b></div>
</body></html>`;

const OUTRO = `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}
  h1.small { font-size: 92px; letter-spacing: -.03em; margin-top: 34px; }
</style></head><body>
  <div class="ring a"></div><div class="ring b"></div><div class="ring c"></div>
  <div class="center">
    <div class="pill">✓ 演示结束</div>
    <h1 class="small">感谢观看</h1>
    <div class="lead">本站由计研五三支部共同维护，内容持续更新。<br>如有遗漏或建议，欢迎通过 GitHub Issues 反馈。</div>
    <div class="checks">
      <div class="chk"><i>✓</i>首页 · 办事入口与足迹</div>
      <div class="chk"><i>✓</i>深浅色主题切换</div>
      <div class="chk"><i>✓</i>全站即时搜索</div>
      <div class="chk"><i>✓</i>三栏导航与折叠侧栏</div>
      <div class="chk"><i>✓</i>成员通讯录与个人主页</div>
      <div class="chk"><i>✓</i>活动记录与工作计划</div>
    </div>
  </div>
  <div class="url"><b>dujh22.github.io/THUCS53</b></div>
</body></html>`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })).newPage();
  for (const [name, html] of [["title", TITLE], ["outro", OUTRO]]) {
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
    console.log("wrote", `${name}.png`);
  }
  await browser.close();
})();
