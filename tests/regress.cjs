/* 2.0 Gate 5 上線前回歸：node tests/regress.cjs
   [R1] 同步（模擬雲端，不碰正式 Firebase）：兩台裝置、離線→重連、沒有權限、雲端連不上、未來版本的存檔
   [R2] 新舊版本同時在線＋rollback 演練：用 git 取出 Gate 3 的版本（ROLLBACK_REF，預設 33c86c0）當「舊版」
   [R3] 無障礙自動檢查（axe-core，WCAG 2.1 A/AA）：五個入口、設定、對話框、專注頁、連續天數畫面，1440 與 390 寬度
   [R4] 鍵盤：Tab 順序、焦點可見、Enter／Space、對話框焦點留在裡面、Escape 關閉後回到原本的按鈕
   [R6] 連點「完成任務」、連續重新整理，不重複計入 XP、打卡（D06）
   需要：Playwright（和 verify.cjs 一樣）；axe-core 用 `cd tests && npm install` 安裝，沒裝時 [R3] 標「未執行」。
   全部用匿名的假存檔，不讀、不寫任何真實進度。 */
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const TYPES = {".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".css":"text/css", ".png":"image/png", ".svg":"image/svg+xml", ".json":"application/json"};
const serve = (root) => new Promise(r => { const s = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split("?")[0]).replace(/^\/$/, "/index.html"));
  if (!p.startsWith(root) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, {"content-type": TYPES[path.extname(p)] || "application/octet-stream"}); fs.createReadStream(p).pipe(res);
}); s.listen(0, () => r(s)); });
const LS = "frontend-quest-log-v1";
const AXE = (() => { try { return fs.readFileSync(require.resolve("axe-core/axe.min.js", {paths:[__dirname]}), "utf8"); } catch(e){ return null; } })();
const REF = process.env.ROLLBACK_REF || "33c86c0";

let fails = 0, skipped = 0;
const report = (ok, msg) => { if (!ok) fails++; console.log((ok ? "  ok   " : "  FAIL ") + msg); };
const skip = (msg) => { skipped++; console.log("  未執行 " + msg); };
const wait = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {
  const srv = await serve(ROOT), url = "http://127.0.0.1:" + srv.address().port + "/index.html";
  const browser = await chromium.launch();
  const errors = [];
  /* 每台「裝置」是一個獨立的瀏覽器環境（各自的 localStorage） */
  async function device(u, save, name){
    const ctx = await browser.newContext({viewport:{width:1280, height:800}}), p = await ctx.newPage();
    p.on("pageerror", e => errors.push(name + " pageerror: " + e.message));
    p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|fonts\.g/.test(m.text())) errors.push(name + " console: " + m.text()); });
    await ctx.route(/fonts\.(googleapis|gstatic)\.com|gstatic\.com\/firebasejs|firebaseio|googleapis\.com/, r => r.abort());
    if (save !== undefined) await p.addInitScript(([k, s]) => { if (!sessionStorage.getItem("seeded")) { if (s === null) localStorage.removeItem(k); else localStorage.setItem(k, s); sessionStorage.setItem("seeded", "1"); } }, [LS, save]);
    await p.goto(u, {waitUntil:"load"}); await p.waitForTimeout(400);
    return {ctx, p, name};
  }
  /* 匿名起始存檔：空白進度＋2.0 資料，沒有任何個人內容 */
  const seedP = await device(url, null, "seed");
  const SEED = await seedP.p.evaluate(() => { st = normalize(blank()); st.learningV2 = fq2Normalize(undefined); st.updatedAt = 1; return JSON.stringify(st); });
  await seedP.ctx.close();

  /* ---------- [R1] 模擬雲端 ---------- */
  console.log("\n[R1] 同步（模擬雲端：兩台裝置、離線→重連、權限、連不上、版本）");
  const cloud = {doc:null, online:{}, deny:false, queue:{}, devs:{}};
  async function deliver(d){ if (!cloud.online[d.name]) return; await d.p.evaluate(j => { if (window.__snap) window.__snap({metadata:{fromCache:false, hasPendingWrites:false}, exists:j !== null, data:() => ({state:j === null ? null : JSON.parse(j)})}); }, cloud.doc); }
  async function push(from, json){
    cloud.doc = json;
    for (const n of Object.keys(cloud.devs)) if (n !== from) await deliver(cloud.devs[n]);
  }
  async function connect(d){
    cloud.devs[d.name] = d; cloud.online[d.name] = true;
    await d.p.exposeFunction("__cloudSet", async (json) => {
      if (cloud.deny) return "permission-denied";
      if (!cloud.online[d.name]){ (cloud.queue[d.name] = cloud.queue[d.name] || []).push(json); return "queued"; }   // Firestore 離線時先排隊，重連後才送出
      await push(d.name, json); return "";
    });
    await d.p.evaluate(() => {
      const ref = {
        set(data){ return window.__cloudSet(JSON.stringify(data.state)).then(r => { if (r && r !== "queued"){ const e = new Error(r); e.code = r; throw e; } }); },
        onSnapshot(cb, eb){ window.__snap = cb; window.__snapErr = eb; return () => {}; }
      };
      docRef = null; attachCloud(ref, "code");
    });
    await deliver(d); await d.p.waitForTimeout(50);
  }
  async function online(d, on){
    cloud.online[d.name] = on;
    if (on){ const q = cloud.queue[d.name] || []; cloud.queue[d.name] = []; for (const j of q) await push(d.name, j); await deliver(d); }
  }
  const doTask = (d, id) => d.p.evaluate(id => { const b = stats(); st.done[id] = today(); st.quiz[id] = today(); commit(b); flush(); }, id);
  const has = (d, id) => d.p.evaluate(id => !!st.done[id], id);
  const syncText = (d) => d.p.evaluate(() => document.getElementById("sync").getAttribute("data-s"));

  const A = await device(url, SEED, "A"), B = await device(url, SEED, "B");
  await connect(A); await connect(B);
  await doTask(A, "d1"); await wait(300);
  report(await has(B, "d1"), "D07 兩台裝置都在線：A 完成的任務，B 馬上看得到");
  await doTask(B, "d2"); await wait(300);
  report(await has(A, "d1") && await has(A, "d2"), "D07 B 接著完成的任務，A 也看得到，A 原本的進度還在");

  await online(A, false); await online(B, false);
  await doTask(A, "c1"); await wait(30); await doTask(B, "c2"); await wait(100);
  report(await has(A, "c1") && await A.p.evaluate(k => JSON.parse(localStorage.getItem(k)).done.c1 !== undefined, LS), "P04 離線時照常學習，進度先存在這台裝置");
  await online(A, true); await wait(150); await online(B, true); await wait(300);
  /* D07 選項 A：學習紀錄取聯集、設定用比較新的；合併前自動備份＋提示（state.js mergeStates） */
  const d07 = await A.p.evaluate(() => {
    const t = document.getElementById("toast"), b = listBackups().find(x => /合併另一台裝置的進度之前/.test(x.note || "")) || {};
    let inBk = false; try { inBk = !!JSON.parse(b.raw).done.c1; } catch(e){}
    return {c1:!!st.done.c1, c2:!!st.done.c2, msg:/已合併另一台裝置的進度/.test(t.textContent) && /存檔備份/.test(t.textContent), inBk};
  });
  const bBoth = await has(B, "c1") && await has(B, "c2");
  report(d07.c1 && d07.c2 && bBoth, "D07 兩台都離線各自學習、重連：兩台離線時學的都保留，兩邊最後一樣");
  report(d07.msg && d07.inBk, "D07 合併前自動備份這台的進度，並提示「已合併另一台裝置的進度」");
  const xpA = await A.p.evaluate(() => stats().xp), xpB = await B.p.evaluate(() => stats().xp);
  report(xpA === xpB, "D07 合併後兩台的 XP 一樣（不重複計算）");

  /* 合併後想反悔：從「合併之前的備份」還原，兩台都回到合併前（另一台帶進來的紀錄當作取消） */
  await A.p.evaluate(() => { const b = listBackups().find(x => /合併另一台裝置的進度之前/.test(x.note || "")); memRestore(b.raw, "合併前"); flush(); });
  await wait(400);
  const rvA = await A.p.evaluate(() => [!!st.done.c1, !!st.done.c2]), rvB = await B.p.evaluate(() => [!!st.done.c1, !!st.done.c2]);
  report(rvA[0] && !rvA[1] && rvB[0] && !rvB[1], "D07 合併後從備份還原：兩台都回到合併前的狀態，不會被下一次同步又合併回來");

  /* 取消完成也要同步：離線時一台取消、另一台學新的 */
  await doTask(A, "c4"); await wait(300);
  await online(A, false); await online(B, false);
  await A.p.evaluate(() => { const b = stats(); delete st.done.c4; commit(b); flush(); }); await wait(30);
  await doTask(B, "c5"); await wait(100);
  await online(A, true); await wait(150); await online(B, true); await wait(400);
  const cxA = await A.p.evaluate(() => [!!st.done.c4, !!st.done.c5]), cxB = await B.p.evaluate(() => [!!st.done.c4, !!st.done.c5]);
  report(!cxA[0] && cxA[1] && !cxB[0] && cxB[1], "D07 離線時一台取消完成、另一台學新的：重連後取消照算，新學的也保留");

  /* 重設進度：另一台舊的紀錄不會被合併回來 */
  await A.p.evaluate(() => { backupRaw(JSON.stringify(st), "重設進度之前的自動備份"); st = blank(); st.updatedAt = Date.now(); st.resetAt = st.updatedAt; saveLocal(); flush(); render(); });
  await wait(400);
  const rz = await B.p.evaluate(() => Object.keys(st.done).length), rzA = await A.p.evaluate(() => Object.keys(st.done).length);
  report(rz === 0 && rzA === 0, "D07 一台重設進度：另一台也跟著重設，舊的紀錄不會被合併回來");

  /* 這台的存檔時間比較新、但少了另一台的紀錄（例如一打開就自動存檔，或離線時只改了設定）：重連後要補上，不能停在舊進度 */
  await online(B, false);
  await doTask(A, "c6"); await wait(300);
  await B.p.evaluate(() => { st.updatedAt = Date.now() + 5000; saveLocal(); });   // 只是重新存檔，沒有新的學習紀錄
  await online(B, true); await wait(400);
  const stale = await B.p.evaluate(() => [!!st.done.c6, !!JSON.parse(localStorage.getItem("frontend-quest-log-v1")).done.c6]);
  report(stale[0] && stale[1], "D07 這台的存檔時間比較新、但少了另一台的紀錄：重連後會補上，不會停在舊進度");

  cloud.deny = true; await doTask(A, "c3"); await wait(300);
  const denied = await syncText(A);
  report(denied === "badcode" && await A.p.evaluate(() => docRef === null) && await has(A, "c3"), "P03 沒有寫入權限：顯示同步代碼沒有權限、停止上傳，本機進度保留");
  cloud.deny = false;

  const C = await device(url, SEED, "C");
  await C.p.evaluate(() => { const ref = {set(){ return Promise.resolve(); }, onSnapshot(cb, eb){ window.__snap = cb; setTimeout(() => eb({code:"unavailable"}), 10); return () => {}; }}; attachCloud(ref, "code"); });
  await wait(100); await doTask(C, "d1"); await wait(100);
  report(await syncText(C) === "local" && await has(C, "d1") && await C.p.evaluate(k => !!JSON.parse(localStorage.getItem(k)).done.d1, LS), "P04 雲端完全連不上：提示「進度存在這個瀏覽器」，本機照常學習與存檔");
  const fut = await C.p.evaluate(() => { const x = JSON.parse(JSON.stringify(st)); x.v = 99; x.futureField = {keep:1}; x.updatedAt = Date.now() + 5000; x.done.h1 = today();
    window.__snap({metadata:{fromCache:false, hasPendingWrites:false}, exists:true, data:() => ({state:x})}); return {v:st.v, keep:!!(st.futureField && st.futureField.keep), h1:!!st.done.h1}; });
  report(fut.keep && fut.h1, "D07 雲端來了比較新版本的存檔：看不懂的欄位原樣保留，進度不丟");
  console.log("       備註：目前沒有版本防護，v" + 99 + " 的存檔會被當成 v" + fut.v + " 存回去（現在只有 v5，所以還不會發生；建議之後升級格式時加上）");
  for (const d of [A, B, C]) await d.ctx.close();

  /* ---------- [R2] 新舊版本同時在線＋rollback 演練 ---------- */
  console.log("\n[R2] 新舊版本同時在線、備份與 rollback 演練（舊版 = " + REF + "）");
  let oldDir = null;
  try {
    oldDir = fs.mkdtempSync(path.join(os.tmpdir(), "fq-old-"));
    cp.execSync("git archive " + REF + " | tar -x -C " + JSON.stringify(oldDir), {cwd:ROOT, stdio:["ignore", "ignore", "pipe"], shell:"/bin/bash"});
  } catch(e){ oldDir = null; }
  if (!oldDir || !fs.existsSync(path.join(oldDir, "index.html"))){
    skip("D04／D07 取不到舊版 " + REF + "（淺層 clone 或沒有 git）：用 ROLLBACK_REF 指定其他版本");
  } else {
    const osrv = await serve(oldDir), ourl = "http://127.0.0.1:" + osrv.address().port + "/index.html";
    /* 新版累積一些進度（含 2.0 資料、徽章、記憶複習、未知欄位） */
    const N1 = await device(url, SEED, "新版");
    const made = await N1.p.evaluate(() => { const b = stats(); ["d1", "d2", "d3"].forEach(id => { st.done[id] = today(); st.quiz[id] = today(); }); st.xFuture = {note:"未知欄位"}; commit(b);
      return {raw:localStorage.getItem("frontend-quest-log-v1"), backup:backupText(), xp:stats().xp, done:Object.keys(st.done).length, mem:Object.keys(st.mem.items || {}).length}; });
    await N1.ctx.close();
    /* 回退：舊版打開同一份存檔 */
    const O = await device(ourl, made.raw, "舊版");
    const inOld = await O.p.evaluate(() => ({xp:stats().xp, done:Object.keys(st.done).length, x:!!(st.xFuture && st.xFuture.note), v2:!!st.learningV2}));
    report(inOld.xp === made.xp && inOld.done === made.done && inOld.x && inOld.v2, "D04 回退到舊版：同一份存檔打得開，XP、完成任務、2.0 資料、未知欄位都在");
    /* 新舊版本同時在線：舊版和新版接同一個模擬雲端 */
    const N2 = await device(url, made.raw, "新版2");
    cloud.doc = null; cloud.devs = {}; cloud.online = {}; cloud.queue = {};
    await connect(O); await connect(N2);
    await doTask(O, "d4"); await wait(300);
    await doTask(N2, "d5"); await wait(300);
    const mixed = await O.p.evaluate(() => !!st.done.d4 && !!st.done.d5 && !!st.learningV2) && await N2.p.evaluate(() => !!st.done.d4 && !!st.done.d5 && !!st.xFuture);
    report(mixed, "D07 舊版和新版同時在線（同一個存檔格式 v5）：互相看得到對方的進度，2.0 資料和未知欄位不會被舊版丟掉");
    const oldRaw = await O.p.evaluate(k => localStorage.getItem(k), LS);
    await O.ctx.close(); await N2.ctx.close(); osrv.close();
    /* 再升級回新版 */
    const N3 = await device(url, oldRaw, "回到新版");
    const back = await N3.p.evaluate(() => ({d4:!!st.done.d4, d1:!!st.done.d1, x:!!st.xFuture, err:document.querySelectorAll(".toast.bad").length}));
    report(back.d4 && back.d1 && back.x, "D04 從舊版再回到新版：舊版期間完成的任務和原本的進度都在");
    /* 用匯出的備份檔還原 */
    const rest = await N3.p.evaluate(b => { const msg = memRestore(b, "演練備份"); return {msg, done:Object.keys(st.done).length, d4:!!st.done.d4, auto:listBackups().some(x => /還原「演練備份」之前/.test(x.note || ""))}; }, made.backup);
    report(rest.msg === "" && rest.done === made.done && !rest.d4 && rest.auto, "D04 匯出的備份檔可以還原回演練開始時的進度，還原前自動另存一份（可以再還原回來）");
    await N3.ctx.close();
    try { fs.rmSync(oldDir, {recursive:true, force:true}); } catch(e){}
  }

  /* ---------- [R3] axe-core ---------- */
  console.log("\n[R3] 無障礙自動檢查（axe-core，WCAG 2.1 A／AA）");
  if (!AXE){ skip("沒有安裝 axe-core：cd tests && npm install"); }
  else {
    const screens = [["今天", "setView('world')"], ["地圖與節點路徑", "setView('adventure')"], ["時程・本週", "setView('plan')"], ["時程・行事曆", "setView('calendar')"], ["時程・驗收", "setView('company')"], ["知識庫", "setView('codex')"], ["錯題練習與筆記", "setView('memory')"], ["我的（成長、統計）", "setView('badges')"], ["設定", "setView('menu')"],
      ["任務說明對話框", "setView('adventure'); document.querySelector('#path .node[aria-current=step]').click()"], ["階段挑戰對話框", "closeDlg(); openBoss(0)"],
      ["課程專注頁", "closeDlg(); openLesson('c2')"], ["今日學習專注頁", "closeLesson(); setView('world'); document.querySelector('[data-act=flow-today]').click()"], ["程式實作專注頁", "if (lessonOpen) closeLesson(); if (flowOpen) closeFlow(); openWork('c2')"],
      ["連續天數畫面", "if (workOpen) closeWork(); showStreak(stats())"]];
    for (const scheme of ["light", "dark"]) for (const w of [1440, 390]){
      const D = await device(url, SEED, "axe" + w + scheme);
      await D.p.emulateMedia({colorScheme:scheme});
      await D.p.waitForFunction(s => document.documentElement.dataset.theme === s, scheme);
      await D.p.setViewportSize({width:w, height:w < 600 ? 844 : 900});
      await D.p.evaluate(() => { const b = stats(); ["d1", "d2", "c1"].forEach(id => { st.done[id] = today(); st.quiz[id] = today(); }); commit(b); });
      await D.p.waitForTimeout(700); await D.p.evaluate(() => hideClear());   // 今天第一次打卡會跳出連續天數畫面，像使用者一樣按掉
      await D.p.addScriptTag({content:AXE});
      const bad = [];
      for (const [n, js] of screens){
        try { await D.p.evaluate(js); } catch(e){ bad.push(n + "（打不開：" + e.message + "）"); continue; }
        await D.p.waitForTimeout(400);   // 等對話框的進場動畫（.2s）結束再量對比
        const v = await D.p.evaluate(async () => (await axe.run(document, {runOnly:{type:"tag", values:["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]}})).violations.map(x => x.id + "×" + x.nodes.length + "（" + x.nodes.slice(0, 2).map(n => n.target.join(" ") + " " + ((n.any[0] || {}).message || "")).join("；") + "）"));
        if (v.length) bad.push(n + "：" + v.join("、"));
      }
      report(!bad.length, scheme + " " + w + "px：" + screens.length + " 個畫面沒有 WCAG 2.1 A／AA 違規（對比、標籤、aria、可捲動區域可用鍵盤）" + (bad.length ? "\n         " + bad.join("\n         ") : ""));
      await D.ctx.close();
    }
  }

  /* ---------- [R4] 鍵盤 ---------- */
  console.log("\n[R4] 鍵盤操作與焦點");
  const K = await device(url, SEED, "鍵盤"), kp = K.p;
  // 這裡測的是剛打開網頁時的 Tab 順序，先取消「今天第一次打卡」的連續天數畫面（畫面本身在 [R3] 和 verify.cjs 檢查）
  await kp.evaluate(() => { const b = stats(); ["d1", "d2"].forEach(id => { st.done[id] = today(); st.quiz[id] = today(); }); commit(b); pendingStreak = false; });
  const act = () => kp.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return {tag:a.tagName, txt:(a.getAttribute("aria-label") || a.textContent || "").trim(), id:a.id, ring:(cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== "none", inDlg:!!a.closest("#dlg"), q:a.getAttribute("data-q")}; });
  const seq = [];
  for (let i = 0; i < 9; i++){ await kp.keyboard.press("Tab"); seq.push(await act()); }
  report(/跳到主要內容/.test(seq[0].txt) && seq.slice(1, 6).map(x => x.txt.replace(/（.*/, "")).join() === "今天,地圖,時程,知識庫,我的", "Tab 順序：先「跳到主要內容」，再五個入口");
  report(seq.every(x => x.ring), "每個拿到焦點的元素都看得到焦點框");
  await kp.keyboard.press("Shift+Tab"); const sb = await act();
  report(sb.txt === seq[7].txt, "Shift+Tab 會往回走");
  await kp.evaluate(() => { setView("adventure"); document.querySelector('#path .node[aria-current="step"]').focus(); });
  const opener = (await act()).q;
  await kp.keyboard.press("Enter"); await kp.waitForTimeout(80);
  const op = await act();
  report(op.inDlg && /關閉/.test(op.txt), "Enter 打開任務說明，焦點移到對話框的「關閉」");
  let trapped = true; for (let i = 0; i < 30; i++){ await kp.keyboard.press(i % 3 === 2 ? "Shift+Tab" : "Tab"); if (!(await act()).inDlg) trapped = false; }
  report(trapped, "對話框開著時，Tab／Shift+Tab 只在對話框裡面循環");
  await kp.keyboard.press("Escape"); await kp.waitForTimeout(80);
  const cl = await act();
  report(await kp.evaluate(() => document.getElementById("dlg").hidden) && cl.q === opener, "Escape 關閉對話框，焦點回到原本的節點");
  await kp.focus("#stage-picker"); await kp.keyboard.press("Enter");
  report(await kp.isVisible("#all-levels"), "Enter 展開七階段選單");
  await kp.evaluate(() => document.querySelector('#stages [data-l="3"]').focus()); await kp.keyboard.press(" "); await kp.waitForTimeout(50);
  report(await kp.evaluate(() => document.querySelector('#stages [aria-current="true"]').getAttribute("data-l") === "3"), "Space 也能按按鈕（切換階段）");
  await kp.evaluate(() => { setView("codex"); document.querySelector('#codex [data-act="lesson"]').focus(); });
  const kc = (await act()).txt;
  await kp.keyboard.press("Enter"); await kp.waitForTimeout(150);
  const lf = await act();
  let ltrap = true; for (let i = 0; i < 40; i++){ await kp.keyboard.press("Tab"); if (!(await kp.evaluate(() => !!document.activeElement.closest("#lesson")))) ltrap = false; }
  await kp.keyboard.press("Escape"); await kp.waitForTimeout(150);
  report(lf.id === "lesson-close" && ltrap && (await act()).txt === kc, "課程專注頁：焦點在裡面循環，Escape 關閉後回到原本的知識卡");
  await kp.evaluate(() => { setView("world"); document.querySelector('[data-act="flow-today"]').focus(); });
  await kp.keyboard.press("Enter"); await kp.waitForTimeout(150);
  const ff = await kp.evaluate(() => !!document.activeElement.closest("#lesson, #flow, #guide, #work"));
  await kp.keyboard.press("Escape"); await kp.waitForTimeout(150);
  report(ff && await kp.evaluate(() => document.activeElement.getAttribute("data-act") === "flow-today"), "今日學習專注頁：焦點在裡面，Escape 關閉後回到首頁的主要按鈕（畫面重畫過也找得到）");
  await K.ctx.close();

  /* ---------- [R6] 重複操作不重複計分 ---------- */
  console.log("\n[R6] 連點、重新整理不重複計入（D06）");
  const R = await device(url, SEED, "連點");
  const pick = await R.p.evaluate(() => { const id = Object.keys(QUEST_INDEX).find(id => questOpen(id) && !st.done[id]); if (!id) return {};
    st.quiz[id] = today(); if (WORK[id]) st.work[id] = {date:today(), code:"(測試)"}; saveLocal(); const s0 = stats(); openQuest(id); return {id, xp:s0.xp, xpq:QUEST_INDEX[id].q.xp}; });   // 小測驗與實作先當作已通過，只測「完成任務」這一步
  if (!pick.id) skip("D06 找不到可以完成的任務");
  else {
    await R.p.dblclick('#dlg-box [data-act="toggle"]'); await R.p.waitForTimeout(200);
    const once = await R.p.evaluate(id => ({done:!!st.done[id], xp:stats().xp}), pick.id);
    report(once.done && once.xp === pick.xp + pick.xpq, "連點兩下「完成任務」：只完成一次、XP 只加一次（+" + pick.xpq + "，實際 " + (once.xp - pick.xp) + (once.done ? "" : "，而且被第二下取消了") + "）");
    await R.p.reload({waitUntil:"load"}); await R.p.waitForTimeout(400);
    const after = await R.p.evaluate(id => ({done:!!st.done[id], xp:stats().xp, days:Object.keys(stats().dates || {}).length}), pick.id);
    await R.p.reload({waitUntil:"load"}); await R.p.waitForTimeout(400);
    const after2 = await R.p.evaluate(() => ({xp:stats().xp, days:Object.keys(stats().dates || {}).length}));
    report(after.done && after.xp === once.xp && after2.xp === once.xp && after2.days === after.days, "連續重新整理：完成、XP、打卡天數都不變");
  }
  await R.ctx.close();

  console.log("\n[R7] JavaScript 錯誤");
  report(errors.length === 0, errors.length ? errors.join("\n         ") : "沒有錯誤");
  await browser.close(); srv.close();
  console.log("\n" + (fails ? fails + " 項失敗" : "全部通過") + (skipped ? "，" + skipped + " 項未執行" : ""));
  process.exit(fails ? 1 : 0);
})();
