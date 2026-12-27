// Storyboard runner for the THUCS53 demo video.
// Usage: node record.js            → full tour
//        node record.js 1,2,6      → only those scene numbers (1-based), for quick checks
// Frames land in work/frames/; run ./assemble.sh afterwards to render the final MP4.
const path = require("path");
const { Session, sleep } = require("./lib");

const BASE = "https://dujh22.github.io/THUCS53/";
const W = 1920, H = 1080;
const framesDir = process.env.FRAMES_DIR || path.join(__dirname, "work", "frames");

const A = (s) => s.page.locator("article.md-typeset");
const table = (s, i = 0) => A(s).locator("table").nth(i);
const toc = (s, i) => s.page.locator(".md-sidebar--secondary .md-nav__link").nth(i);
// Click a link that navigates, with a direct-load fallback if GitHub Pages stalls.
const go = (s, locator, needle, rel, opts) => s.nav(locator, needle, new URL(rel, BASE).href, opts);
// Scenes that continue from the previous scene's landing page: recover if that navigation didn't happen.
// (page.url() is percent-encoded, so decode before matching Chinese paths.)
const ensureOn = async (s, needle, url) => {
  if (!decodeURIComponent(await s.page.url()).includes(needle)) await s.goto(new URL(url, BASE).href);
};
// Material's tooltip strips the label's title on hover, so select the visible theme toggle instead.
const themeToggle = (s) => s.page.locator('form[data-md-component="palette"] label.md-header__button:not([hidden])');

const SCENES = [
  // ---------------- 首页 ----------------
  { k: "01 首页", t: "首页 · 支部形象与快捷入口", est: 12, async run(s) {
    // Opening page was already loaded during warm-up; start from a settled hero.
    await sleep(1200);
    await s.hover(s.page.locator(".hero__button--primary"), 750, 650);
    await s.hover(s.page.locator(".hero__button").nth(1), 450, 550);
    await s.hover(s.page.locator(".hero__button").nth(2), 450, 550);
    await s.hover(s.page.locator(".hero__star"), 520, 600);
    await s.click(s.page.locator(".hero__button--primary"), { ms: 650, post: 0 }); // anchor: smooth scroll
    await sleep(2000); // + staggered card reveal
  } },
  { k: "01 首页", t: "办事入口 · 六大板块卡片式导航", est: 10, async run(s) {
    for (const i of [0, 1, 2, 3]) await s.hover(s.page.locator(".portal-card").nth(i), 480, 520);
    await s.hover(s.page.locator(".portal-card").nth(4), 420, 280);
    await s.hover(s.page.locator(".portal-card").nth(5), 420, 600);
  } },
  { k: "01 首页", t: "我们的足迹 · 集体荣誉与发展历程", est: 11, async run(s) {
    await s.scrollToElement(s.page.locator(".stat-grid"), 900, 0.22);
    await sleep(700);
    for (const i of [0, 1, 2]) await s.hover(s.page.locator(".stat-card").nth(i), 420, 330);
    await s.scrollToElement(s.page.locator(".timeline"), 800, 0.32);
    await sleep(1000);
    await s.scrollToElement(A(s).locator(".admonition").first(), 800, 0.55);
    await sleep(1300);
    await s.scrollBy(700, 700); await sleep(1000); // footer
  } },

  // ---------------- 全局功能 ----------------
  { k: "02 全局功能", t: "顶部导航 · 十大栏目一目了然", est: 8, async run(s) {
    await s.scrollTo(0, 700); await sleep(500);
    for (const n of ["首页", "党", "团", "班", "活动", "计划", "公示", "工作交接", "评奖评优", "社工论文"]) {
      await s.hover(s.tab(n), 260, 230);
    }
    await sleep(700);
  } },
  { k: "02 全局功能", t: "深浅色主题 · 一键切换", est: 11, async run(s) {
    await s.hover(themeToggle(s), 600, 400);
    await s.click(themeToggle(s), { ms: 300, post: 900 });
    await s.scrollToElement(s.page.locator(".portal-grid"), 800, 0.18); await sleep(1200);
    await s.scrollTo(0, 600); await sleep(400);
    await s.click(themeToggle(s), { ms: 500, post: 800 });
  } },
  { k: "02 全局功能", t: "全站即时搜索 · 输入即出结果", est: 13, async run(s) {
    // Chinese queries return nothing on the live site (default tokenizer drops CJK tokens), so use ASCII.
    const input = s.page.locator("input.md-search__input");
    await s.hover(input, 600, 350);
    await s.click(input, { ms: 200, post: 800 });
    await input.pressSequentially("INFO", { delay: 170 });
    await sleep(1400);
    // Click the first result: fully visible, so its centre is a safe target.
    const first = s.page.locator(".md-search-result__link").first();
    await s.hover(first, 450, 600);
    await go(s, first, "/工作交接/", "工作交接/支委换届/", { ms: 250, post: 1500 });
  } },

  // ---------------- 党 ----------------
  { k: "03 党", t: "「党」· 栏目总览与办事指南", est: 18, async run(s) {
    await go(s, s.tab("党"), "/党/", "党/", { ms: 700, post: 900 });
    await s.scrollToElement(A(s).locator("h2").first(), 700, 0.2); await sleep(600);
    for (const i of [2, 4, 6, 8]) await s.hover(table(s).locator("tr").nth(i), 380, 260);
    await sleep(300);
    await s.hover(s.side("党口业务"), 600, 400);
    await go(s, s.side("党口业务"), "/党口业务/", "党/党口业务/", { ms: 200, post: 900 });
    await s.scrollBy(1000, 1100); await sleep(1100);
    await s.scrollBy(1000, 1100); await sleep(1100);
    await s.scrollBy(1000, 1100); await sleep(700);
    await s.hover(toc(s, 4), 500, 500);
    await sleep(500);
  } },
  { k: "03 党", t: "「党」· 可折叠侧栏与模板文档", est: 13, async run(s) {
    await ensureOn(s, "党口业务", "党/党口业务/");
    await s.scrollTo(0, 600); await sleep(400);
    // Nested sidebar node: collapse, then expand again to show the toggle, then open the child page.
    const nested = s.page.locator(".md-sidebar--primary .md-nav__item--nested").filter({ hasText: "党员发展模板" }).last();
    const toggle = nested.locator(":scope > div.md-nav__container > label.md-nav__link");
    await s.hover(toggle, 650, 400);
    await s.click(toggle, { ms: 150, post: 800 }); // collapse
    await s.click(toggle, { ms: 250, pre: 300, post: 800 }); // expand
    await s.hover(s.side("预备党员转正"), 450, 400);
    await go(s, s.side("预备党员转正"), "/预备党员转正/", "党/党员发展模板/预备党员转正/", { ms: 200, post: 900 });
    await s.scrollToElement(table(s), 800, 0.28); await sleep(1000);
  } },

  // ---------------- 团 ----------------
  { k: "04 团", t: "「团」· 团口业务", est: 8, async run(s) {
    await go(s, s.tab("团"), "/团/", "团/", { ms: 700, post: 1000 });
    await s.hover(s.side("团口业务"), 600, 500);
    await go(s, s.side("团口业务"), "/团口业务/", "团/团口业务/", { ms: 200, post: 900 });
    await s.scrollBy(900, 1100); await sleep(1100);
  } },

  // ---------------- 班 ----------------
  { k: "05 班", t: "「班」· 班级成员通讯录", est: 17, async run(s) {
    await go(s, s.tab("班"), "/班/", "班/", { ms: 700, post: 1000 });
    await s.hover(s.side("通知"), 600, 330);
    await s.hover(s.side("班级业务"), 320, 280);
    await s.hover(s.side("班级成员"), 320, 400);
    await go(s, s.side("班级成员"), "/班级成员/", "班/班级成员/", { ms: 150, post: 1000 });
    await s.scrollToElement(table(s), 800, 0.18); await sleep(1000);
    await s.scrollBy(900, 1200); await sleep(1000);
    await s.scrollBy(900, 1200); await sleep(900);
    await s.scrollToElement(table(s), 900, 0.18); await sleep(700);
  } },
  { k: "05 班", t: "成员介绍 · 点击「介绍」进入个人主页", est: 15, async run(s) {
    await ensureOn(s, "班级成员", "班/班级成员/");
    await s.scrollToElement(table(s), 800, 0.18); await sleep(500);
    const row1 = table(s).locator("tr").nth(1);
    await s.hover(row1.locator("td").nth(1), 450, 330);
    await s.hover(row1.locator("td").nth(3), 350, 300);
    await go(s, row1.getByText("介绍"), "/成员介绍/", "班/成员介绍/杜晋华/", { ms: 400, post: 1100 });
    await s.scrollBy(1000, 1200); await sleep(900);
    await s.scrollBy(800, 1200); await sleep(600);
    await s.hover(toc(s, 5), 450, 600);
  } },
  { k: "05 班", t: "成员介绍 · 浏览器即可提交，代码一键复制", est: 15, async run(s) {
    await go(s, s.tab("班"), "/班/", "班/", { ms: 700, post: 900 });
    await go(s, s.side("成员介绍"), "/成员介绍/", "班/成员介绍/", { ms: 400, post: 1000 });
    const pre = A(s).locator("pre").first();
    await s.scrollToElement(pre, 900, 0.5); await sleep(800);
    // Material's "已复制" toast appears at the bottom-right for ~2s after this click.
    await s.click(pre.locator("button.md-code__button"), { ms: 600, post: 900 });
    await s.scrollToElement(A(s).locator("pre").nth(1), 900, 0.45); await sleep(1400);
  } },

  // ---------------- 活动 ----------------
  { k: "06 活动", t: "「活动」· 组织生活全记录", est: 17, async run(s) {
    await go(s, s.tab("活动"), "/活动/", "活动/", { ms: 700, post: 1000 });
    for (const n of ["活动组织流程", "组织生活一览", "活动模板", "2026-02 党课", "2026-12 德育"]) await s.hover(s.side(n), 380, 200);
    await go(s, s.side("组织生活一览"), "/组织生活/", "活动/组织生活/", { ms: 400, post: 1000 });
    await s.scrollToElement(table(s), 900, 0.3); await sleep(1100);
    await s.hover(table(s).locator("tr").nth(2), 400, 300);
    await go(s, s.side("2026-11 体育"), "/2026-11体育/", "活动/组织生活/2026-11体育/", { ms: 700, post: 1000 });
    await s.scrollBy(900, 1100); await sleep(1300);
  } },

  // ---------------- 计划 + 页面细节 ----------------
  { k: "07 计划", t: "「计划」· 逐学期工作计划", est: 12, async run(s) {
    await go(s, s.tab("计划"), "/计划/", "计划/", { ms: 700, post: 1000 });
    for (const n of ["24秋", "25春", "25秋", "26春", "26秋"]) await s.hover(s.side(n), 350, 200);
    await go(s, s.side("26秋"), "/支部工作计划-26秋/", "计划/支部工作计划-26秋/", { ms: 300, post: 1000 });
    await s.scrollToElement(A(s).locator("h2").first(), 800, 0.22); await sleep(800);
    await s.scrollBy(1000, 1100); await sleep(1200);
  } },
  { k: "页面细节", t: "返回顶部 · 上一页 / 下一页导航", est: 10, async run(s) {
    await ensureOn(s, "支部工作计划-26秋", "计划/支部工作计划-26秋/");
    await s.scrollTo(await s.pageHeight(), 1200); await sleep(800);
    await s.hover(s.page.locator("button.md-top"), 500, 500);
    await s.click(s.page.locator("button.md-top"), { ms: 200, post: 0 });
    await sleep(1500); // smooth scroll to top
    await s.scrollTo(await s.pageHeight(), 1100); await sleep(600);
    await s.hover(s.page.locator(".md-footer__link--next"), 500, 600);
    await go(s, s.page.locator(".md-footer__link--next"), "/公示/", "公示/", { ms: 150, post: 1000 });
  } },

  // ---------------- 公示 ----------------
  { k: "08 公示", t: "「公示」· 工作公示与集体荣誉", est: 12, async run(s) {
    await ensureOn(s, "/公示/", "公示/");
    await s.scrollTo(0, 500); await sleep(800);
    await s.scrollToElement(table(s), 700, 0.25); await sleep(600);
    await s.hover(table(s).locator("tr").nth(5), 400, 300);
    await go(s, s.side("相关获奖"), "/相关获奖/", "公示/相关获奖/", { ms: 600, post: 1000 });
    await s.scrollBy(800, 1100); await sleep(1300);
  } },

  // ---------------- 工作交接 ----------------
  { k: "09 工作交接", t: "「工作交接」· 岗位经验传承", est: 12, async run(s) {
    await go(s, s.tab("工作交接"), "/工作交接/", "工作交接/", { ms: 700, post: 1000 });
    for (const n of ["党支书", "带班助理", "班长", "支委换届"]) await s.hover(s.side(n), 380, 220);
    await go(s, s.side("党支书"), "/党支书常务/", "工作交接/党支书常务/", { ms: 400, post: 1000 });
    await s.scrollBy(900, 1100); await sleep(1000);
    await s.scrollBy(800, 1100); await sleep(900);
  } },

  // ---------------- 评奖评优 ----------------
  { k: "10 评奖评优", t: "「评奖评优」· 申报材料归档", est: 9, async run(s) {
    await go(s, s.tab("评奖评优"), "/评奖评优/", "评奖评优/", { ms: 700, post: 1000 });
    await s.hover(s.side("甲级"), 450, 400);
    await go(s, s.side("先进"), "/先进党支部/", "评奖评优/先进党支部-202606/", { ms: 400, post: 1000 });
    await s.scrollBy(500, 1000); await sleep(1300);
  } },

  // ---------------- 社工论文 ----------------
  { k: "11 社工论文", t: "「社工论文」· 社会工作研究归档", est: 8, async run(s) {
    await go(s, s.tab("社工论文"), "/社工论文/", "社工论文/", { ms: 700, post: 1300 });
    await s.hover(A(s).locator("h1").first(), 450, 800);
    const rows = A(s).locator("table tr");
    const n = await rows.count();
    for (let i = 1; i < Math.min(n, 4); i++) await s.hover(rows.nth(i), 400, 350);
    await s.hover(s.page.locator(".md-sidebar--secondary .md-nav__link").first(), 450, 900);
    await sleep(900);
  } },
];

(async () => {
  const arg = process.argv[2];
  const only = arg ? new Set(arg.split(",").map(Number)) : null;
  const scenes = SCENES.map((sc, i) => ({ ...sc, n: i + 1 })).filter((sc) => !only || only.has(sc.n));
  const totalEst = scenes.reduce((a, s) => a + s.est, 0);

  const s = new Session({ width: W, height: H, framesDir });
  await s.open();
  await s.warmup(BASE);
  await s.startCapture();

  let acc = 0;
  const t0 = Date.now();
  for (const sc of scenes) {
    acc += sc.est;
    const started = Date.now();
    console.log(`▶ scene ${sc.n}  ${sc.t}`);
    await s.caption(sc.k, sc.t);
    await s.progress(Math.min(1, acc / totalEst), sc.est);
    try {
      await sc.run(s);
    } catch (e) {
      console.log(`  ✗ scene ${sc.n} failed: ${String(e.message || e).split("\n")[0]}`);
    }
    console.log(`  done in ${((Date.now() - started) / 1000).toFixed(1)}s`);
  }
  await sleep(700);
  const res = await s.finish();
  console.log(`\nframes=${res.frames}  duration=${res.seconds.toFixed(1)}s  wall=${((Date.now() - t0) / 1000).toFixed(1)}s`);
  console.log(`manifest=${res.manifest}`);
})().catch((e) => { console.error(e); process.exit(1); });
