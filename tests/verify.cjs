/* 驗證腳本：node tests/verify.cjs
   1. 載入網站，確認沒有 JavaScript 錯誤
   2. 每一題練功場的「起始程式碼」都不能直接通關
   3. tests/solutions.cjs 裡的「正確答案」要全部通過，「錯誤答案」不能被判為通過
   4. 舊版存檔載入後，進度不會遺失
   5. 記憶殿堂的介面與流程（單元測試另外執行：node tests/memory-unit.cjs）
   6. 一步步學：每個關卡都有，而且每一套都能從頭走到尾（tests/guides.cjs）
   7. 上線成網站：PWA 檔案、GPT 學習規劃、同步代碼卡片（tests/gpt.cjs）、AI 教練唯讀同步（tests/coach.cjs）、給 ChatGPT 讀的 HTML 快照頁（tests/coach-html.cjs）、Google 帳號同步（tests/account.cjs）、
      行事曆／學習紀錄／統計／公司訓練彈性管理（tests/calendar.cjs）
   只跑舊存檔、介面和記憶殿堂：ONLY=memory node tests/verify.cjs
   只跑一步步學：ONLY=guides node tests/verify.cjs
   只跑 V2.1 介面：ONLY=ui node tests/verify.cjs */
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const TYPES = {".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".css":"text/css", ".png":"image/png"};
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]).replace(/^\/$/, "/index.html"));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, {"content-type": TYPES[path.extname(p)] || "application/octet-stream"}); fs.createReadStream(p).pipe(res);
});
const SOL = fs.existsSync(path.join(__dirname, "solutions.cjs")) ? require("./solutions.cjs") : {pass:{}, fail:{}};
const SOL_ALL = fs.existsSync(path.join(__dirname, "solutions.cjs")) ? JSON.parse(JSON.stringify({pass:require("./solutions.cjs").pass})) : {pass:{}};   // ONLY 會清空 SOL.pass，流程測試另外留一份
const OLD_SAVE = fs.existsSync(path.join(__dirname, "old-save.json")) ? fs.readFileSync(path.join(__dirname, "old-save.json"), "utf8") : null;
(async () => {
  await new Promise(r => server.listen(0, r));
  const url = "http://127.0.0.1:" + server.address().port + "/index.html";
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push("pageerror: " + e.message));
  page.on("console", m => { if (m.type() === "error" && !/Failed to load resource|fonts\.g/.test(m.text())) errors.push("console: " + m.text()); });
  if (OLD_SAVE) await page.addInitScript(s => { if (!sessionStorage.getItem("seeded")) { localStorage.setItem("frontend-quest-log-v1", s); sessionStorage.setItem("seeded", "1"); } }, OLD_SAVE);
  await page.goto(url, {waitUntil: "load"});
  await page.waitForTimeout(500);
  let fails = 0;
  const report = (ok, msg) => { if (!ok) fails++; console.log((ok ? "  ok   " : "  FAIL ") + msg); };

  const ONLY = process.env.ONLY || "";   // ONLY=memory：只跑舊存檔、介面、記憶殿堂（不跑練功場答案，比較快）
  console.log("\n[1] 起始程式碼不能直接通關");
  const starts = ONLY ? [] : await page.evaluate(async () => {
    const out = [];
    for (const k of Object.keys(WORK)) {
      const w = WORK[k];
      const src = w.mode === "terminal" ? "" : (w.start || "");
      try { const r = await Promise.race([computeChecks(k, src), new Promise((_, j) => setTimeout(() => j(new Error("timeout")), 20000))]); out.push([k, r.every(x => x.ok), r.length]); }
      catch (e) { out.push([k, null, String(e)]); }
    }
    return out;
  });
  starts.forEach(([k, allOk, n]) => report(allOk === false, k + (allOk === null ? " 檢查出錯：" + n : allOk ? " 起始程式碼直接通關！" : "（" + n + " 項檢查）")));

  console.log("\n[2] 正確答案要通過、錯誤答案不能通過");
  const fillIn = (k, answers) => page.evaluate(([k, answers]) => answers.reduce((s, [n, a]) => s.replace(new RegExp("^(\\s*" + n + "\\.\\s[^\\n]*[：:])[ \\t]*$", "m"), (m, p1) => p1 + a), WORK[k].start), [k, answers]);
  if (ONLY){ SOL.pass = {}; SOL.fail = {}; SOL.passText = {}; SOL.failText = {}; }
  for (const [k, ans] of Object.entries(SOL.passText || {})) SOL.pass[k] = await fillIn(k, ans);
  for (const [k, list] of Object.entries(SOL.failText || {})) { SOL.fail[k] = SOL.fail[k] || []; for (const [why, ans] of list) SOL.fail[k].push([why, await fillIn(k, ans)]); }
  for (const [k, src] of Object.entries(SOL.pass)) {
    const r = await page.evaluate(async ([k, src]) => { const r = await computeChecks(k, src); return r.filter(x => !x.ok).map(x => x.t); }, [k, src]);
    report(r.length === 0, k + " 正確答案" + (r.length ? " 沒過：" + r.join("；") : " 通過"));
  }
  for (const [k, list] of Object.entries(SOL.fail)) {
    for (const [why, src] of list) {
      const r = await page.evaluate(async ([k, src]) => (await computeChecks(k, src)).every(x => x.ok), [k, src]);
      report(!r, k + " 錯誤答案（" + why + "）" + (r ? " 被誤判為通過！" : " 沒有通過"));
    }
  }
  if (OLD_SAVE && SOL.afterLoad) {
    console.log("\n[3] 舊存檔相容");
    const res = await page.evaluate(SOL.afterLoad);
    res.forEach(([ok, msg]) => report(ok, msg));
  }
  const GUIDES_T = ONLY !== "memory" ? require("./guides.cjs") : null;
  if (ONLY === "guides") { SOL.afterLoad = null; SOL.ui = null; SOL.memory = null; }
  if (SOL.ui) {
    console.log("\n[4] 介面操作");
    const res = await page.evaluate(SOL.ui);
    res.forEach(([ok, msg]) => report(ok, msg));
  }
  if (SOL.memory) {
    console.log("\n[5] 記憶殿堂");
    const res = await page.evaluate(SOL.memory);
    res.forEach(([ok, msg]) => report(ok, msg));
  }
  if (GUIDES_T) {
    console.log("\n[6] 一步步學");
    const res = await page.evaluate(GUIDES_T);
    res.forEach(([ok, msg]) => report(ok, msg));
  }
  if (ONLY !== "guides") {
    console.log("\n[7] 上線成網站（PWA、GPT 規劃、同步代碼）");
    const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
    const man = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.webmanifest"), "utf8"));
    report(man.icons.every(i => fs.existsSync(path.join(ROOT, i.src))) && man.start_url === "./", "manifest 的圖示都存在、start_url 是 ./");
    report(["apple-touch-icon.png", "favicon.png", ".nojekyll"].every(f => fs.existsSync(path.join(ROOT, f))) && /rel="manifest"/.test(html), "首頁有連到 manifest，圖示和 .nojekyll 都在");
    const scripts = [...html.matchAll(/<script src="(js\/[^"]+)"/g)].map(m => m[1]);
    const miss = scripts.concat(["css/style.css"]).filter(f => !sw.includes('"./' + f + '"'));
    report(!miss.length, "sw.js 的離線快取包含所有 js、css" + (miss.length ? "，缺少：" + miss.join(" ") : ""));
    /* Gate 4：用到的圖都在 img/、都進離線快取；有問題的圖（裁切不完整、內容不符）不放進網站 */
    const srcText = html + fs.readdirSync(path.join(ROOT, "js")).map(f => fs.readFileSync(path.join(ROOT, "js", f), "utf8")).join("\n");
    const imgs = fs.readdirSync(path.join(ROOT, "img")), used = imgs.filter(f => srcText.includes(f) || (/^world\d\.png$/.test(f) && srcText.includes('"world" + L.world')));
    report(imgs.length > 0 && used.length === imgs.length && imgs.every(f => sw.includes('"./img/' + f + '"')), "img/ 只放網站用到的圖（" + imgs.length + " 個），而且都在離線快取" + (used.length !== imgs.length ? "，沒用到：" + imgs.filter(f => used.indexOf(f) < 0).join(" ") : ""));
    report(!["think.png", "task.png", "explore.png", "study.png", "reward.png"].some(f => imgs.includes(f) || srcText.includes('img/' + f)), "裁切不完整的圖（think、task、explore、study、reward）沒有放進網站");
    report(!/Press\+Start|font-px:\s*"Press/.test(html + fs.readFileSync(path.join(ROOT, "css/style.css"), "utf8")) && !fs.readFileSync(path.join(ROOT, "js/ui.js"), "utf8").includes("<canvas"), "像素字體、像素地圖與貓頭鷹（canvas）都已移除");
    const res = await page.evaluate(require("./gpt.cjs"));
    res.forEach(([ok, msg]) => report(ok, msg));
    console.log("\n[7b] AI 教練唯讀同步");
    const res2 = await page.evaluate(require("./coach.cjs"));
    res2.forEach(([ok, msg]) => report(ok, msg));
    console.log("\n[7b-2] 給 ChatGPT 讀的 HTML 快照頁（worker/coach-html.js，用網站真的產生的快照）");
    const hc = await page.evaluate(() => window.__coachHtmlCase);
    (await require("./coach-html.cjs")(hc.json, hc.token, hc.secrets)).forEach(([ok, msg]) => report(ok, msg));
    console.log("\n[7d] 行事曆、學習紀錄、統計、公司訓練彈性管理");
    const res4 = await page.evaluate(require("./calendar.cjs"));
    res4.forEach(([ok, msg]) => report(ok, msg));
    const cc = await page.evaluate(() => window.__calCoachCase);
    (await require("./coach-html.cjs")(cc.json, hc.token, hc.secrets)).filter(([, msg]) => /公司訓練執行狀態|完整的快照 JSON|全部任務/.test(msg)).forEach(([ok, msg]) => report(ok, "HTML 快照頁（含學習紀錄）：" + msg));
    console.log("\n[7c] Google 帳號同步");
    const res3 = await page.evaluate(require("./account.cjs"));
    res3.forEach(([ok, msg]) => report(ok, msg));
  }
  if (!ONLY || ONLY === "memory") {
    console.log("\n[7e] 存檔讀不出來時不覆蓋（2.0 Gate 1）");
    const FIX5 = fs.readFileSync(path.join(__dirname, "fixtures", "save-v5.json"), "utf8");
    const openBroken = async () => {
      const c = await browser.newContext(), p = await c.newPage();
      p.on("pageerror", e => errors.push("pageerror（壞存檔頁）: " + e.message));
      await p.addInitScript(() => { if (!sessionStorage.getItem("seeded")) { localStorage.setItem("frontend-quest-log-v1", "{壞掉的存檔"); sessionStorage.setItem("seeded", "1"); } });
      await p.goto(url, {waitUntil: "load"}); await p.waitForTimeout(400);
      return {c, p};
    };
    const A = await openBroken();
    const r1 = await A.p.evaluate(async () => {
      const LS = "frontend-quest-log-v1", o = {};
      o.blocked = saveBlocked; o.kept = (JSON.parse(localStorage.getItem("frontend-quest-corrupt") || "[]")[0] || {}).raw;
      renderBackup(); o.alert = !!document.getElementById("save-blocked") && !!document.querySelector('[data-act="backup-corrupt-dl"]');
      const b = stats(); st.done.d1 = today(); commit(b); o.afterCommit = localStorage.getItem(LS);
      let sets = 0; const fake = {set(){ sets++; return Promise.resolve(); }, onSnapshot(cb){ cb({metadata:{fromCache:false, hasPendingWrites:false}, exists:false, data:() => ({})}); }};
      attachCloud(fake, "code"); scheduleRemote(); await new Promise(r => setTimeout(r, 1000)); o.sets = sets;
      return o;
    });
    report(r1.blocked === "corrupt" && r1.kept === "{壞掉的存檔", "壞掉的存檔：暫停存檔，原始內容另外保留");
    report(r1.alert, "選單「存檔備份」顯示暫停存檔的說明和下載原始存檔的按鈕");
    report(r1.afterCommit === "{壞掉的存檔", "暫停時操作網站，本機原始存檔不會被空白進度蓋掉");
    report(r1.sets === 0, "暫停時不會把空白進度上傳到雲端（同步代碼、Google、claude.ai 都走同一個 flush）");
    const r2 = await A.p.evaluate(fx => { const e = memRestore(fx, "測試備份"); const s = JSON.parse(localStorage.getItem("frontend-quest-log-v1")); return {e, blocked:saveBlocked, c2:s.done.c2, kept:!!localStorage.getItem("frontend-quest-corrupt")}; }, FIX5);
    report(!r2.e && r2.blocked === "" && r2.c2 === "2026-11-12" && r2.kept, "從備份還原後恢復存檔，原始壞檔仍然保留");
    await A.c.close();
    const Bp = await openBroken();
    const r3 = await Bp.p.evaluate(async fx => {
      const fake = {set(){ return Promise.resolve(); }, onSnapshot(cb){ cb({metadata:{fromCache:false, hasPendingWrites:false}, exists:true, data:() => ({state:JSON.parse(fx)})}); }};
      attachCloud(fake, "code"); await new Promise(r => setTimeout(r, 100));
      const s = JSON.parse(localStorage.getItem("frontend-quest-log-v1") || "null");
      return {blocked:saveBlocked, c2:st.done.c2, saved:s && s.done && s.done.c2};
    }, FIX5);
    report(r3.blocked === "" && r3.c2 === "2026-11-12" && r3.saved === "2026-11-12", "有雲端存檔時：自動改用雲端的進度並恢復存檔");
    await Bp.c.close();

    console.log("\n[7f] 2.0 自動排程、教練快照（Gate 2）");
    const G = await browser.newContext(), gp = await G.newPage();
    gp.on("pageerror", e => errors.push("pageerror（排程頁）: " + e.message));
    await gp.addInitScript(fx => { if (!sessionStorage.getItem("seeded")) { localStorage.setItem("frontend-quest-log-v1", fx); sessionStorage.setItem("seeded", "1"); } }, FIX5);
    await gp.goto(url, {waitUntil: "load"}); await gp.waitForTimeout(400);
    const g = await gp.evaluate(() => {
      const LS = "frontend-quest-log-v1", o = {};
      const plan0 = JSON.stringify(st.gpt || null);
      o.offNoWrite = !fq2AutoTick() && JSON.stringify(st.gpt || null) === plan0;
      st.learningV2 = fq2Normalize(Object.assign({}, st.learningV2 || {}, {auto:true}));
      const b = stats(); commit(b);
      const d = planFind(st.gpt, today());
      o.items = d ? d.items.length : 0; o.sched = st.learningV2.sched; o.revs = (st.gpt.rev || []).length;
      const snapA = localStorage.getItem(LS);
      commit(stats()); commit(stats());
      const d2 = planFind(st.gpt, today());
      o.stable = d2.items.length === o.items && (st.gpt.rev || []).length === o.revs;
      o.saved = JSON.parse(localStorage.getItem(LS)).learningV2.sched.fp === o.sched.fp;
      const snap = coachSnapshot(), lp = snap.learningPath;
      o.lp = !!lp && lp.schema === 1 && Array.isArray(lp.levels) && lp.levels.length === 7 && Array.isArray(lp.checkpoints) && lp.checkpoints.length === 3;
      const txt = JSON.stringify(lp || {});
      o.leak = /https?:\/\/|@[a-z0-9-]+\.|syncCode|quest\//i.test(txt);
      o.snapA = !!snapA;
      return o;
    });
    report(g.offNoWrite, "自動排程預設關閉：不會改計畫");
    report(g.items > 0 && g.sched && g.sched.date && g.sched.fp, "打開自動排程後：今天的計畫排進 " + g.items + " 項，記下指紋");
    report(g.stable && g.saved, "之後每次存檔都不會重複排、不會多寫修改紀錄；設定有存進存檔");
    report(g.lp, "教練快照多了選填的 learningPath（七個階段、三個階段驗收）");
    report(!g.leak, "learningPath 沒有網址、Email 或同步代碼");
    await G.close();
  }
  if (!ONLY || ONLY === "flow") {
    console.log("\n[7g] 2.0 專注學習：課程 → 一步步學 → 小測驗 → 練功場 → 獨立挑戰、提示與輔助、階段挑戰（Gate 3）");
    const S1 = (await page.evaluate(() => WORK.s1.start)).replace("這個檔案有幾個 story？：", "這個檔案有幾個 story？：3").replace("B 是每個 story 自己的 args）：", "B 是每個 story 自己的 args）：A").replace("傳給元件的 label 是什麼？：", "傳給元件的 label 是什麼？：Email").replace("args: { modelValue: 'abc@', helperText: 'Email 格式不對' }", "args: { modelValue: 'abc@', helperText: 'Email 格式不對', invalid: true }");
    const sol = {
      d1: "<h1>我的學習網站</h1>",                                                       // HTML
      c10: SOL_ALL.pass.c10,                                                              // CSS（RWD）
      t1: '<div class="p-4 rounded-lg shadow-md bg-teal-50">\n  <h3 class="text-teal-700">我的第一張 Tailwind 卡片</h3>\n  <p class="text-slate-500">只用 class，沒有寫 CSS</p>\n</div>\n',   // Tailwind
      b5: SOL_ALL.pass.b5,                                                                // Vue（props／slot／事件）
      s1: S1,                                                                             // Storybook
      h6: ["git init", "git add .", "git commit -m \"first\"", "edit", "git add .", "git commit -m \"second\"", "git switch -c feat", "edit", "git add .", "git commit -m \"feat\"", "git switch main", "git merge feat"].join("\n"),   // Git 模擬
      g4: SOL_ALL.pass.g4                                                                 // 文字（PR 說明）
    };
    const resF = await page.evaluate(require("./flow.cjs"), {sol});
    resF.forEach(([ok, msg]) => report(ok, msg));
  }
  if (!ONLY || ONLY === "ui") {
    console.log("\n[7h] 2.0 V2.1 介面：四個入口、七階段總覽、節點路徑、各尺寸、無障礙（Gate 4）");
    (await page.evaluate(require("./ui-v21.cjs"))).forEach(([ok, msg]) => report(ok, msg));
    const sizes = [1440, 1024, 768, 390, 320], over = [], navBad = [];
    for (const w of sizes){
      await page.setViewportSize({width:w, height:w < 600 ? 844 : 900});
      for (const v of ["world", "company", "codex", "memory", "badges", "menu"]){
        const r = await page.evaluate(v => { setView(v, true); const d = document.documentElement; return {sw:d.scrollWidth, iw:innerWidth, side:getComputedStyle(document.querySelector(".side")).display !== "none", tab:getComputedStyle(document.getElementById("nav-m")).display !== "none"}; }, v);
        if (r.sw > r.iw + 1) over.push(w + "px " + v + "（" + r.sw + "）");
        if (r.side !== (w > 850) || r.tab !== (w <= 850)) navBad.push(w + "px " + v);
      }
      const f = await page.evaluate(() => { openLesson("c2"); const a = document.getElementById("lesson-panel").scrollWidth <= document.getElementById("lesson-panel").clientWidth + 1; const tabCovered = (() => { const el = document.elementFromPoint(innerWidth / 2, innerHeight - 20); return !!el && !!el.closest("#nav-m"); })(); closeLesson(); return a && !tabCovered; });
      if (!f) over.push(w + "px 課程專注頁");
    }
    report(!over.length, "1440／1024／768／390／320 寬度：四個入口、設定、課程專注頁都不會橫向捲動，專注頁不顯示底部 Tab" + (over.length ? "：" + over.join("、") : ""));
    report(!navBad.length, "寬度 850 以上用左側導覽，850 以下換成底部四個 Tab" + (navBad.length ? "：" + navBad.join("、") : ""));
    const mobile = await page.evaluate(() => {
      setView("codex");
      const size = parseFloat(getComputedStyle(document.getElementById("codex-q")).fontSize);
      const tab = v => document.querySelector('#nav-m [data-v="' + v + '"]').click();
      window.scrollTo(0, 240);
      const y = scrollY;
      tab("world"); tab("codex");
      const resumed = y > 0 && scrollY === y;
      openQuest("d1");
      const locked = getComputedStyle(document.documentElement).overflow === "hidden";
      closeDlg();
      const stayed = scrollY === y;
      tab("codex");
      return {size, resumed, locked, stayed, top:scrollY === 0};
    });
    report(mobile.size >= 16, "手機知識卡搜尋字級至少 16px");
    report(mobile.resumed && mobile.top, "底部切換分頁保留位置，再點當前分頁回頂端");
    report(mobile.locked && mobile.stayed, "任務視窗鎖住背景，關閉後留在原處");
    /* iPhone 狀態列（瀏海）：模擬 47px 的 safe-area，頂端列要往下讓出這段，內容不能被蓋住 */
    const safe = [];
    for (const w of [390, 1024]){
      await page.setViewportSize({width:w, height:844});
      const r = await page.evaluate(() => {
        setView("world", true); scrollTo(0, 0); document.documentElement.style.setProperty("--sat", "47px");
        const top = document.querySelector(".top"), kids = [...top.children].filter(e => e.getClientRects().length), tb = top.getBoundingClientRect();
        const minKid = Math.min(...kids.map(e => e.getBoundingClientRect().top)), side = document.querySelector(".side");
        const sideKid = getComputedStyle(side).display !== "none" ? side.firstElementChild.getBoundingClientRect().top : 99;
        document.documentElement.style.removeProperty("--sat");
        const tb0 = document.querySelector(".top").getBoundingClientRect().height;
        return {minKid, h:tb.height, h0:tb0, sideKid};
      });
      if (!(r.minKid >= 47 && Math.abs(r.h - r.h0 - 47) < 1 && r.sideKid >= 47)) safe.push(w + "px " + JSON.stringify(r));
    }
    report(!safe.length, "iPhone 狀態列（safe-area 47px）：頂端列和側欄會讓出這段高度，內容不被時間和訊號蓋住；沒有狀態列時高度不變" + (safe.length ? "：" + safe.join("、") : ""));
    {
      const sp = await browser.newPage({viewport:{width:390,height:844},serviceWorkers:"block"});
      await sp.goto(url);
      (await sp.evaluate(require("./streak.cjs"))).forEach(([ok,msg]) => report(ok, "連續天數 · " + msg));
      await sp.close();
    }
    for (const motion of ["no-preference", "reduce"]){
      const practice = await browser.newPage({viewport:{width:390,height:844},reducedMotion:motion,serviceWorkers:"block"});
      await practice.goto(url);
      (await practice.evaluate(require("./motion.cjs"))).forEach(([ok,msg]) => report(ok, motion + " · " + msg));
      await practice.close();
      await page.emulateMedia({reducedMotion:motion});
      const reward = await page.evaluate(() => {
        const saved = st;
        try {
          setView("world", true);
          st = normalize(blank());
          st.learningV2 = fq2Normalize(undefined);
          render();
          Object.keys(QUEST_INDEX).slice(0, 8).forEach(id => st.done[id] = today());
          render();
          const before = stats().xp;
          document.querySelector('#daily [data-act="chest"]').click();
          const chest = document.querySelector("#daily .chest.opened");
          const animated = chest.getAnimations({subtree:true}).some(a => a.animationName === "lift-lid");
          const burst = !!chest.querySelector(".reward-burst");
          render();
          return {animated, burst, once:stats().xp === before + CHEST_XP && !document.querySelector("#daily .opening, #daily .reward-burst, #daily [data-act=chest]")};
        } finally { st = saved; saveLocal(); render(); }
      });
      report(reward.once && reward.animated === (motion === "no-preference") && reward.burst === reward.animated,
        "每日寶箱只領一次，開蓋和彩帶遵循動態效果偏好 " + motion);
    }
    const rm = await page.evaluate(() => { setView("world", true); const b = document.querySelector("#npc .btn"); return getComputedStyle(b).transitionDuration.split(",").every(x => parseFloat(x) === 0); });
    report(rm, "系統開啟「減少動態效果」時，按鈕與寶箱不播放動畫");
    await page.emulateMedia({reducedMotion:null});
    await page.setViewportSize({width:1280, height:720});
    // 用新分頁隔離作答紀錄與實作草稿，避免改到其他測試的存檔。
    const phone = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:"block"});
    phone.on("pageerror", e => errors.push("phone: " + e.message));
    await phone.goto(url);
    await phone.evaluate(() => openLesson("d1"));
    await phone.tap('[data-act="study-next"]');
    report(await phone.evaluate(() => lessonPage === 1 && !document.getElementById("lesson-intro").offsetHeight), "手機課文依小標切換段落");
    await phone.tap('[data-to="lesson-quiz"]');
    const answers = await phone.evaluate(() => LESSONS.d1.quiz.map(q => q.a));
    let one = true;
    for (const [qi, answer] of answers.entries()){
      const item = phone.locator("#lesson-quiz .qitem:visible");
      one = one && await item.count() === 1 && await phone.isDisabled('[data-act="study-next"]');
      if (qi === 0){
        await item.locator('.qopt:not([data-oi="' + answer + '"])').first().tap();
        report(await phone.isDisabled('[data-act="study-next"]') && await item.locator(".qfb.bad").isVisible(), "答錯看提示，仍留在原題");
      }
      await item.locator('[data-oi="' + answer + '"]').tap();
      await phone.tap('[data-act="study-next"]');
    }
    report(one && await phone.isVisible(".study-reward") && await phone.evaluate(() => !!st.quiz.d1), "每次只顯示一題，全部答對後顯示成果");
    await phone.evaluate(() => { closeLesson(); openWork("d1"); });
    await phone.fill("#work-code", "<h1>練習</h1>");
    await phone.tap('[data-pane="preview"]');
    const pv = await phone.isVisible("#work-pv") && !await phone.isVisible("#work-code");
    await phone.tap('[data-pane="edit"]');
    report(pv && await phone.inputValue("#work-code") === "<h1>練習</h1>", "實作切換程式與預覽會保留草稿");
    await phone.evaluate(() => { closeWork(); gptOpen("plan",today()); });
    await phone.tap('[data-act="gpt-step"]');
    report(await phone.evaluate(() => document.getElementById("dlg-box").offsetHeight === innerHeight && document.querySelector(".plan-stages [aria-current]").textContent === "貼上回覆"), "手機 AI 規劃使用全螢幕並標示目前步驟");
    await phone.evaluate(() => { closeDlg(); rpOpen(today()); });
    report(await phone.evaluate(() => document.getElementById("dlg-box").offsetHeight === innerHeight), "手機每日回報使用全螢幕");
    await phone.tap("#rp-note");
    // 模擬鍵盤只縮小 visualViewport，保留原本的版面高度。
    await phone.evaluate(() => {
      Object.defineProperty(visualViewport, "height", {configurable:true, value:510});
      visualViewport.dispatchEvent(new Event("resize"));
    });
    await phone.waitForSelector("html.keyboard-open");
    report(await phone.evaluate(() => {
      const note = document.getElementById("rp-note"), r = note.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= visualViewport.height &&
        document.elementFromPoint(r.left + 10, r.bottom - 4) === note;
    }), "鍵盤打開時儲存列不遮住心得欄");
    await phone.close();
  }
  console.log("\n[8] JavaScript 錯誤");
  report(errors.length === 0, errors.length ? errors.join("\n         ") : "沒有錯誤");
  await browser.close(); server.close();
  console.log("\n" + (fails ? fails + " 項失敗" : "全部通過"));
  process.exit(fails ? 1 : 0);
})();
