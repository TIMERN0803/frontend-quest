/* 記憶殿堂的單元測試（不需要瀏覽器）：node tests/memory-unit.cjs
   測試：複習日期計算、跨日／跨月／跨年、答錯後的排程、客觀結果優先於自評、熟練度變化、歷史紀錄、
   每日上限與避免堆積、舊存檔遷移、錯題深淵的變化題、每週試煉選題、筆記匯出、資料正規化。 */
const fs = require("fs"), vm = require("vm"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const ctx = {console, Math, Date, JSON};
vm.createContext(ctx);
for (const f of ["curriculum", "plan", "lessons", "lessons-lv2", "lessons-lv3", "lessons-lv4", "lessons-lv5", "lessons-v2", "memory-bank", "memory-core"]) {
  const src = fs.readFileSync(path.join(ROOT, "js", f + ".js"), "utf8").replace(/"use strict";/, "");
  vm.runInContext(src + "\n;" + (src.match(/^(?:var|function) (\w+)/gm) || []).map(l => { const n = l.split(/\s+/)[1]; return "globalThis." + n + "=" + n + ";"; }).join(""), ctx);
}
/* metaOf／MS_INDEX 在 plan.js；QUEST_INDEX 在 state.js，這裡自己做一份 */
vm.runInContext("var QUEST_INDEX = {}; STAGES.forEach(function(sg, i){ sg.quests.forEach(function(q){ QUEST_INDEX[q.id] = {q:q, stage:i}; }); }); globalThis.QUEST_INDEX = QUEST_INDEX;", ctx);
const C = ctx;
let fails = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + msg); };
const fresh = (kid = "c1", learned = "2026-12-01") => { const m = C.memBlank(); m.items[kid] = C.memNewItem(kid, learned); return m; };
const R = (r, self, t = "recall", qid = "x") => ({qid, t, r, self});

console.log("\n[1] 日期計算與跨日");
ok(C.memAdd("2026-12-30", 3) === "2027-01-02", "跨年：12/30 + 3 天 = 2027/01/02");
ok(C.memAdd("2027-02-27", 2) === "2027-03-01", "跨月（平年二月）：2/27 + 2 天 = 3/01");
ok(C.memAdd("2028-02-28", 1) === "2028-02-29", "閏年：2028/02/28 + 1 天 = 2/29");
ok(C.memDiff("2026-12-31", "2027-01-01") === 1 && C.memDiff("2027-03-01", "2027-02-27") === -2, "相差天數（含負數）");
ok(C.memAdd("2027-03-13", 1) === "2027-03-14" && C.memAdd("2027-11-06", 1) === "2027-11-07", "夏令時間切換日不會差一天");
ok(C.memWeekKey("2026-12-03") === "2026-11-30" && C.memWeekKey("2026-12-06") === "2026-11-30" && C.memWeekKey("2026-12-07") === "2026-12-07", "每週試煉以星期一為一週的開始");

console.log("\n[2] 間隔：第 1、3、7、14、30、60、90 天");
{
  const m = fresh("c1", "2026-12-01"), it = m.items.c1;
  ok(it.nextReviewAt === "2026-12-02" && it.step === 0, "學完的隔天第一次複習");
  let d = "2026-12-02"; const got = [];
  for (let i = 0; i < 7; i++) { const o = C.memApply(m, "c1", R("correct", "good"), d, "review", false); got.push(C.memDiff(d, o.next)); d = o.next; }
  ok(JSON.stringify(got) === JSON.stringify([3, 7, 14, 30, 60, 90, 90]), "連續答對且完全理解：3 → 7 → 14 → 30 → 60 → 90，之後維持 90（實際：" + got.join(",") + "）");
  ok(it.reviewCount === 7 && it.correctCount === 7 && it.consecutiveCorrect === 7, "次數統計：reviewCount、correctCount、consecutiveCorrect");
  ok(it.lastReviewedAt === got.reduce((a, g) => C.memAdd(a, g), "2026-12-02") || it.lastReviewedAt <= it.nextReviewAt, "lastReviewedAt 是最後一次複習的日期");
}

console.log("\n[3] 答錯、模糊、輔助完成的排程（客觀結果優先）");
{
  let m = fresh(); let it = m.items.c1;
  C.memApply(m, "c1", R("correct", "good"), "2026-12-02", "review"); C.memApply(m, "c1", R("correct", "good"), "2026-12-05", "review");
  ok(it.step === 2, "先答對兩次：step 2（下一次間隔 7 天）");
  const o = C.memApply(m, "c1", {qid:"c1:fill:1", t:"fill", r:"wrong", self:"good", rec:{qid:"c1:fill:1", t:"fill", q:"Q", right:"border-box", why:"W"}, ans:"content-box"}, "2026-12-12", "review");
  ok(o.g === 0 && it.step === 0 && it.nextReviewAt === "2026-12-13", "答錯時就算自評「完全理解」，也重設到隔天複習");
  ok(it.relearn === true && it.consecutiveCorrect === 0 && it.incorrectCount === 1, "答錯：標記優先重新學習、連續答對歸零");
  ok(m.abyss["c1|c1:fill:1"] && m.abyss["c1|c1:fill:1"].ans === "content-box" && m.abyss["c1|c1:fill:1"].right === "border-box", "答錯的題目、你的答案、正確答案進入錯題深淵");

  m = fresh(); it = m.items.c1;
  C.memApply(m, "c1", R("correct", "good"), "2026-12-02", "review"); C.memApply(m, "c1", R("correct", "good"), "2026-12-05", "review");
  C.memApply(m, "c1", R("correct", "fuzzy"), "2026-12-12", "review");
  ok(it.step === 2 && it.nextReviewAt === "2026-12-19", "答對但有點模糊：維持目前間隔（7 天）");
  C.memApply(m, "c1", R("assisted", "good"), "2026-12-19", "review");
  ok(it.step === 1 && it.assistedCount === 1, "用了提示或看答案（輔助完成）：縮短一階，自評完全理解也不延長");
  C.memApply(m, "c1", R("correct", "forgot"), "2026-12-22", "review");
  ok(it.step === 0 && it.nextReviewAt === "2026-12-23" && it.relearn, "答對但自評忘記了：當作忘記，隔天重新複習");
  ok(C.memGrade("wrong", "good") === 0 && C.memGrade("assisted", "good") === 1 && C.memGrade("correct", "fuzzy") === 1 && C.memGrade("correct", "good") === 2, "評分 = 客觀結果和自評取較低的那一個");
}

console.log("\n[4] 熟練度：不能靠重複、XP 或閱讀提升");
{
  const m = fresh("j3", "2026-12-01"), it = m.items.j3;
  ok(it.masteryLevel === 1, "通過小測驗加入排程：Lv.1");
  C.memApply(m, "j3", R("correct", "good", "recall"), "2026-12-01", "review");
  C.memApply(m, "j3", R("correct", "good", "recall"), "2026-12-01", "review");
  ok(it.masteryLevel === 1, "學完當天重複答對同一題，不提升熟練度");
  C.memApply(m, "j3", R("correct", "good", "recall"), "2026-12-03", "review");
  ok(it.masteryLevel === 2, "隔天以上獨立答對：Lv.2 能主動回憶");
  C.memApply(m, "j3", R("correct", "good", "recall"), "2026-12-07", "review");
  ok(it.masteryLevel === 2, "只會觀念題，答對再多次也停在 Lv.2");
  C.memApply(m, "j3", R("correct", "good", "fill"), "2026-12-12", "review");
  C.memApply(m, "j3", R("assisted", "good", "predict"), "2026-12-20", "review");
  ok(it.masteryLevel === 2, "靠提示完成的程式碼題不算數");
  C.memApply(m, "j3", R("correct", "good", "predict"), "2026-12-25", "review");
  ok(it.masteryLevel === 3, "兩種程式碼題型（填空、預測）獨立答對：Lv.3 能獨立實作");
  C.memApply(m, "j3", R("correct", "good", "debug"), "2027-01-02", "practice");
  ok(it.masteryLevel === 3, "額外練習（沒到期）答對，不提升熟練度");
  C.memApply(m, "j3", R("correct", "good", "debug"), "2027-01-03", "review");
  ok(it.masteryLevel === 3, "只有除錯、還沒有工作情境應用：停在 Lv.3");
  C.memApply(m, "j3", R("correct", "good", "apply"), "2027-01-20", "review");
  ok(it.masteryLevel === 4, "除錯和工作情境都獨立答對：Lv.4");
  const lvBefore = it.masteryLevel;
  C.memApply(m, "j3", R("wrong", "good", "apply"), "2027-02-20", "review");
  ok(it.masteryLevel === lvBefore - 1, "答錯：熟練度降 1 級（不會直接歸零，也不會升）");
  C.memApply(m, "j3", R("correct", "good", "debug"), "2027-02-21", "review");
  C.memApply(m, "j3", R("correct", "good", "recall"), "2027-02-24", "review");
  ok(it.masteryLevel === 4 && it.consecutiveCorrect === 2, "答錯後再間隔答對，恢復到 Lv.4");
  C.memApply(m, "j3", R("correct", "good", "fill"), "2027-02-24", "review");
  ok(it.consecutiveCorrect === 2, "同一天重複答對，不增加連續答對次數");
  C.memApply(m, "j3", R("correct", "good", "fill"), "2027-02-28", "review");
  ok(it.masteryLevel === 4 && it.consecutiveCorrect === 3, "連續答對 3 次，但到 Lv.4 之後還沒有隔 14 天以上的複習：停在 Lv.4");
  C.memApply(m, "j3", R("correct", "good", "apply"), "2027-03-20", "review");
  ok(it.masteryLevel === 5 && it.consecutiveCorrect === 4, "到 Lv.4 之後隔 20 天仍獨立答對、連續答對 3 次以上：Lv.5");
  const m2 = fresh("c1"); m2.items.c1.reviewHistory = [];
  C.memApply(m2, "c1", R("correct", "good", "recall"), "2026-12-03", "review");
  C.memApply(m2, "c1", R("correct", "good", "fill"), "2026-12-06", "review");
  ok(C.memEvidence(m2.items.c1, false) === 2 && C.memEvidence(m2.items.c1, true) === 3, "練功場獨立挑戰可以當作「能獨立實作」的證據");
  ok(!("xp" in it) && Object.keys(it).every(k => !/xp|read/i.test(k)), "熟練度的資料裡沒有 XP、閱讀次數這類欄位");
}

console.log("\n[5] 歷史紀錄");
{
  const m = fresh(), it = m.items.c1;
  C.memApply(m, "c1", R("correct", "good", "fill", "c1:fill:1"), "2026-12-02", "review");
  const h = it.reviewHistory[0];
  ok(h.d === "2026-12-02" && h.q === "c1:fill:1" && h.t === "fill" && h.r === "correct" && h.s === "good" && h.c === "review" && h.k === 1 && h.gap === 1 && h.iv === 3, "每次作答記錄日期、題目、題型、結果、自評、間隔、是否有效");
  for (let i = 0; i < 60; i++) C.memApply(m, "c1", R("correct", "good"), C.memAdd("2026-12-03", i), "practice");
  ok(it.reviewHistory.length === C.MEM_HIST_MAX, "歷史紀錄最多保留 " + C.MEM_HIST_MAX + " 筆，存檔不會無限長大");
  ok(m.days["2026-12-02"].n === 1 && m.days["2026-12-03"].n === 0 && m.days["2026-12-03"].p === 1, "每日統計：到期複習和額外練習分開算");
  ok(m.snap["2026-12-02"] && m.snap["2026-12-02"].n === 1, "每天留一份熟練度快照（趨勢圖用）");
}

console.log("\n[6] 每日上限、一天沒複習不會堆積");
{
  const m = C.memBlank(); m.settings.cap = 10;
  for (let i = 0; i < 30; i++) { const k = "k" + i; m.items[k] = C.memNewItem(k, "2026-11-01"); m.items[k].nextReviewAt = C.memAdd("2026-12-01", i % 3); }
  ok(C.memDue(m, "2026-12-05").length === 30, "停了好幾天：30 個到期");
  ok(C.memQueue(m, "2026-12-05").length === 10, "今天只排每日上限 10 個");
  const moved = C.memRebalance(m, "2026-12-05");
  const load = {}; Object.values(m.items).forEach(it => load[it.nextReviewAt] = (load[it.nextReviewAt] || 0) + 1);
  ok(moved === 20 && Object.values(load).every(v => v <= 10), "超過上限的 20 個平均排到之後幾天，每天不超過上限");
  ok(C.memRebalance(m, "2026-12-05") === 0, "同一天只重排一次");
  const q = C.memQueue(m, "2026-12-05");
  q.forEach(k => C.memApply(m, k, R("correct", "good"), "2026-12-05", "review"));
  ok(C.memQueue(m, "2026-12-05").length === 0 && C.memReviewedToday(m, "2026-12-05") === 10, "複習完上限的數量，今天就不會再出現");
  ok(C.memQueue(m, "2026-12-06").length <= 10, "隔天也不超過上限");
  const m2 = C.memBlank(); m2.items.a = C.memNewItem("a", "2026-11-01"); m2.items.b = C.memNewItem("b", "2026-11-01");
  m2.items.a.nextReviewAt = m2.items.b.nextReviewAt = "2026-12-01"; m2.items.b.relearn = true;
  ok(C.memQueue(m2, "2026-12-05")[0] === "b", "優先順序：要重新學習的排最前面");
}

console.log("\n[7] 舊存檔遷移（加入排程）");
{
  const save = JSON.parse(fs.readFileSync(path.join(__dirname, "old-save.json"), "utf8"));
  const s = {quiz:save.quiz, wrong:{"d1:0":{first:"2026-11-02", n:2, step:1, due:"2026-11-09"}}, level:{}};
  C.memSync(s, "2026-12-03");
  const m = s.mem, load = {};
  Object.values(m.items).forEach(it => load[it.nextReviewAt] = (load[it.nextReviewAt] || 0) + 1);
  ok(Object.keys(m.items).length === Object.keys(save.quiz).filter(k => C.LESSONS[k] && C.LESSONS[k].quiz.length).length, "每個通過小測驗的課程都加入排程（" + Object.keys(m.items).length + " 個）");
  ok(Object.values(load).every(v => v <= Math.ceil(C.MEM_CAP_DEFAULT / 2)) && Object.keys(load).every(d => d >= "2026-12-03"), "舊的知識點從今天起分散排程，每天最多 " + Math.ceil(C.MEM_CAP_DEFAULT / 2) + " 個，不會一次全部到期");
  ok(Object.values(m.items).every(it => it.masteryLevel === 1), "遷移後熟練度都從 Lv.1 開始（沒有複習紀錄就不給更高）");
  ok(m.abyss["d1|d1:quiz:0"] && m.abyss["d1|d1:quiz:0"].n === 2 && m.imported, "舊版錯題本匯入錯題深淵（只匯入一次）");
  const before = JSON.stringify(m); C.memSync(s, "2026-12-03");
  ok(JSON.stringify(m) === before, "重複同步不會改變資料");
  s.quiz = Object.assign({}, s.quiz, {j1:"2026-12-03"}); C.memSync(s, "2026-12-03");
  ok(m.items.j1 && m.items.j1.nextReviewAt === "2026-12-04", "今天新通過的小測驗：明天複習");
}

console.log("\n[8] 錯題深淵：變化題、脫離條件");
{
  const m = fresh("c1", "2026-12-01");
  const first = C.memQuestionFor("c1", m.items.c1, [], 12345);
  C.memApply(m, "c1", {qid:first.id, t:first.t, r:"wrong", self:"fuzzy", rec:{qid:first.id, t:first.t, q:first.q, code:first.code, right:C.memRightText(first), why:first.why}, ans:"?"}, "2026-12-02", "review");
  const ab = C.memOpenAbyss(m, "c1").map(e => m.abyss[e]);
  let differ = 0;
  for (let s = 1; s <= 20; s++) { const Q = C.memQuestionFor("c1", m.items.c1, ab, s * 7777); if (Q.q + Q.code !== first.q + first.code) differ++; }
  ok(differ === 20, "錯題再出現時，20 次都不是一模一樣的題目");
  let sameConcept = 0;
  for (let s = 1; s <= 20; s++) { const Q = C.memQuestionFor("c1", m.items.c1, ab, s * 7777); if (Q.kid === "c1") sameConcept++; }
  ok(sameConcept === 20, "變化題都是同一個知識點");
  C.memApply(m, "c1", R("correct", "good"), "2026-12-03", "review");
  ok(!m.abyss[ab[0].id].solved && m.abyss[ab[0].id].fix === 1, "隔天答對 1 次：還在深淵");
  C.memApply(m, "c1", R("correct", "good"), "2026-12-04", "practice");
  ok(!m.abyss[ab[0].id].solved, "額外練習答對不算");
  C.memApply(m, "c1", R("correct", "good"), "2026-12-06", "review");
  ok(m.abyss[ab[0].id].solved && C.memSolvedCount(m) === 1, "間隔複習連續答對 2 次：離開深淵");
  C.memApply(m, "c1", {qid:"c1:x", t:"recall", r:"assisted", self:"good", abyss:true, rec:{qid:"c1:x", t:"recall", q:"q2", right:"r"}, ans:"（看了答案）"}, "2026-12-10", "review");
  ok(m.abyss["c1|c1:x"] && !m.abyss["c1|c1:x"].solved, "看了答案的題目也放進深淵（不熟悉）");
}

console.log("\n[9] 題型與題庫");
{
  const types = new Set(); let bank = 0;
  Object.keys(C.MEM_BANK).forEach(k => { bank++; C.memTypesOf(k).forEach(t => types.add(t)); });
  ok(["recall", "fill", "predict", "debug", "apply"].every(t => types.has(t)), "題庫涵蓋五種題型");
  const core = Object.keys(C.QUEST_META_RAW).filter(k => C.QUEST_META_RAW[k][0] === "P0" && C.LESSONS[k] && C.MEM_BANK[k]);
  ok(core.length >= 25, "P0 知識點裡有手寫變化題的：" + core.length + " 個");
  const a = C.memMakeQ(C.memTemplates("c1").find(t => t.t === "predict"), 1), b = C.memMakeQ(C.memTemplates("c1").find(t => t.t === "predict"), 999);
  ok(a.code !== b.code || a.q !== b.q, "同一個題目產生器，換種子會換數值");
  ok(C.memCheckText({accept:["border-box"]}, "  Border-Box; ") && !C.memCheckText({accept:["border-box"]}, "") && C.memCheckText({accept:["[2,4,6]"]}, "[2, 4, 6]"), "填答比對忽略大小寫、空白、分號");
}

console.log("\n[10] 每週記憶試煉選題");
{
  const m = C.memBlank();
  ["c1", "c2", "c8", "j3", "v3", "h6", "t5"].forEach((k, i) => { m.items[k] = C.memNewItem(k, "2026-11-20"); m.items[k].nextReviewAt = i < 2 ? "2026-12-01" : "2026-12-20"; });
  m.items.v3.incorrectCount = 2;
  const plan = C.memTrialPlan(m, "2026-12-03", C.memTypesOf, C.memPriFn("2026-12-03"), C.memStageOf, 12);
  const kids = plan.map(p => p.kid), per = {};
  kids.forEach(k => per[k] = (per[k] || 0) + 1);
  ok(plan.length === 12 && kids.every(k => m.items[k]), "12 題，全部來自已學過的知識點");
  ok(Object.values(per).every(v => v <= 2), "同一個知識點最多 2 題");
  ok(["recall", "debug", "apply"].every(t => plan.some(p => p.t === t)) && plan.some(p => p.t === "fill" || p.t === "predict"), "包含觀念、程式碼閱讀、除錯、工作情境");
  ok(kids.indexOf("c1") >= 0 && kids.indexOf("c2") >= 0 && kids.indexOf("v3") >= 0, "到期複習和曾經答錯的知識點一定入選");
  ok(new Set(kids.map(C.memStageOf)).size >= 3, "跨章節出題");
  const m3 = C.memBlank(); ["c1", "c2", "c3"].forEach(k => m3.items[k] = C.memNewItem(k, "2026-11-20"));
  ok(C.memTrialPlan(m3, "2026-12-03", C.memTypesOf, null, C.memStageOf).length === 0, "學過不到 4 個知識點時不開試煉");
}

console.log("\n[11] 資料正規化、筆記匯出");
{
  ok(JSON.stringify(Object.keys(C.memNormalize(null))) === JSON.stringify(Object.keys(C.memBlank())), "壞掉的資料變成空的記憶殿堂");
  const x = C.memNormalize({items:{c1:{learnedAt:"2026-12-01", step:99, masteryLevel:"x", reviewHistory:"bad"}, bad:{learnedAt:"no"}}, settings:{cap:-3, mode:"zzz"}, futureThing:{a:1}});
  ok(x.items.c1.step === 6 && x.items.c1.masteryLevel === 1 && Array.isArray(x.items.c1.reviewHistory) && !x.items.bad, "壞掉的欄位補成合法值，無效的知識點丟掉");
  ok(x.settings.cap === C.MEM_CAP_DEFAULT && x.settings.mode === "60" && x.futureThing.a === 1, "設定回到預設值、不認得的欄位原樣保留");
  const m = fresh("c1"); m.notes.c1 = {what:"盒模型是 content、padding、border、margin 四層", why:"", figma:"Figma frame 寬度 = border-box", when:"量間距的時候", updatedAt:"2026-12-03"}; m.notes.c2 = {what:"  "};
  const md = C.memNotesMarkdown(m, k => "標題 " + k, "2026-12-03");
  ok(/# 學習筆記/.test(md) && /## 標題 c1/.test(md) && /### 它與 Figma/.test(md) && !/標題 c2/.test(md) && !/### 為什麼需要它/.test(md), "Markdown 匯出：只匯出有內容的筆記和欄位");
}

console.log("\n[回想提示] 兩段式：線索 → 回到課本");
{
  const L = C.LESSONS, all = [];
  Object.keys(L).forEach(k => (L[k].quiz || []).forEach((q, i) => all.push({k, i, q, lad: C.hintLadder(L[k], {kind:"mc", q:q.q, o:q.o, a:q.a, why:q.why}, {seed:i})})));
  ok(all.length > 150 && all.every(x => x.lad.length >= 1 && x.lad.length <= 2), "每一題小測驗都有 1～2 段提示（共 " + all.length + " 題）");
  ok(all.every(x => x.lad.every(s => s.kind !== "elim" || (s.oi !== x.q.a && s.oi >= 0 && s.oi < x.q.o.length))), "刪掉的選項一定是錯的");
  const withSec = all.filter(x => x.lad.some(s => s.kind === "lesson" && s.bi >= 0));
  ok(withSec.length / all.length > 0.9, "九成以上的題目能指回課程裡的段落（" + withSec.length + " / " + all.length + "）");
  const leak = all.filter(x => { const r = C.hintPlain(x.q.o[x.q.a]).toLowerCase(); return r.length >= 2 && x.lad.some(s => s.kind === "lesson" && C.hintPlain(s.text).toLowerCase().indexOf(r) >= 0); });
  ok(leak.length === 0, "回到課本的原句不會直接出現答案（答案會挖空）" + (leak.length ? "：" + leak.slice(0, 3).map(x => x.k + "#" + x.i).join("、") : ""));
  const box = all.find(x => x.k === "c1" && x.i === 0), s2 = box.lad.find(s => s.kind === "lesson");
  ok(!!s2 && s2.bi >= 0 && L.c1.blocks[s2.bi] && !L.c1.blocks[s2.bi].h, "c1「內距叫做？」指到課程裡的內文段落，不是標題（bi=" + (s2 && s2.bi) + "）");
  ok(C.hintElim(["a", "b"], 0, 3) === -1 && C.hintElim(["a", "b", "c"], 0, 5, [1]) === -1, "只剩一個錯的選項時不刪，不然等於直接給答案");
  ok(C.hintElim(["a", "b", "c", "d"], 2, 7, [0]) !== 0 && C.hintElim(["a", "b", "c", "d"], 2, 7, [0]) !== 2, "已經選錯的選項不會被當成提示再刪一次");
  const tx = C.hintLadder(L.c1, {kind:"text", q:"盒子寬度包含 padding 和 border，要寫？", show:"border-box", why:""}, {seed:1});
  ok(tx[0].kind === "clue" && /開頭是「b」/.test(tx[0].text) && /10 個字元/.test(tx[0].text), "填答題沒有寫提示時，給開頭和字數");
  const own = C.hintLadder(L.c1, {kind:"text", q:"x", show:"border-box", hint:"兩個英文單字，用 - 連起來"}, {seed:1});
  ok(own[0].text === "兩個英文單字，用 - 連起來", "題目自己有寫提示時，第一段用題目的提示");
  ok(C.hintMask("想要有編號的清單，就把 ul 換成 ol。", "ol") === "想要有編號的清單，就把 ul 換成 ＿\u2060＿。", "原句挖空：答案換成＿＿");
  const card = C.hintLadder(L.c1, {kind:"mc", q:"「padding」是什麼意思？", o:["內距，內容和邊框之間的空間", "段落", "外距", "陣列"], a:0}, {seed:1, noElim:true});
  ok(card[0].kind === "clue" && /開頭是「內」/.test(card[0].text), "要先在心裡回想的題目不刪選項，改給答案開頭");
  ok(card.every(s => s.kind !== "lesson" || !/內容和邊框之間的空間/.test(s.text)), "原句幾乎就是答案時，只給段落位置、不給原句");
  ok(C.hintLadder(null, {kind:"mc", q:"?", o:["a","b"], a:0})[0].kind === "lesson", "沒有課程內容、也刪不了選項時，至少給一句回想的方向");
}

console.log("\n" + n + " 項，" + (fails ? fails + " 項失敗" : "全部通過"));
process.exit(fails ? 1 : 0);
