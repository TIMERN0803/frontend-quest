/* 存檔相容與遷移的單元測試（Gate 1）：node tests/migrate-unit.cjs
   不需要瀏覽器、不連網路、不碰 Firebase；全部用 tests/old-save.json（v1）和 tests/fixtures/ 的匿名假資料。
   「舊版網站」用 git 裡改版前的基準版本（load-core.cjs 的 BASE_COMMIT）真的跑一次；找不到 git 時那幾項會標成「未執行」，不算通過。
   對應 spec/04：D01 舊存檔載入→遷移→存檔→重開、D03 壞存檔、D04 重複遷移與備份、D07 新舊版本同時在線（整份存檔、新的贏）。 */
const fs = require("fs"), path = require("path"), assert = require("assert");
const { loadCore, clone } = require("./load-core.cjs");

let fails = 0, skipped = 0, count = 0;
function ok(cond, msg){ count++; if (!cond) fails++; console.log((cond ? "  ok   " : "  FAIL ") + msg); }
function skip(msg){ skipped++; console.log("  未執行 " + msg); }
function same(a, b){ try { assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b))); return true; } catch (e){ return false; } }

const FIX = {v1:path.join(__dirname, "old-save.json")};
["v2", "v3", "v4", "v5"].forEach(v => { FIX[v] = path.join(__dirname, "fixtures", "save-" + v + ".json"); });
const raw = {}; Object.keys(FIX).forEach(k => { raw[k] = fs.readFileSync(FIX[k], "utf8"); });
const LS = "frontend-quest-log-v1", BK = "frontend-quest-backup", CK = "frontend-quest-corrupt";

const W = loadCore({source:"work"});
const B = loadCore({source:"base"});
const xpOf = (core, s) => { core.st = core.ctx.normalize(clone(s)); return core.ctx.stats(); };

console.log("[1] 每個版本的舊存檔：載入 → 存檔 → 重開，資料不遺失（D01）");
Object.keys(FIX).forEach(v => {
  const x = JSON.parse(raw[v]);
  const n1 = W.ctx.normalize(clone(x));
  const n2 = W.ctx.normalize(JSON.parse(JSON.stringify(n1)));
  ok(same(n1, n2), v + "：存檔再讀回來完全一樣（重複遷移不會再改資料）");
  ok(n1.v === 5, v + "：版本升到 v5，沒有因為 2.0 升版");
  const objs = ["done", "bosses", "mini", "quiz", "chest", "work", "guide", "pr", "skip", "level", "explain", "accept", "checks", "wrong"];
  const lost = objs.filter(k => x[k] && !same(n1[k], x[k]));
  ok(!lost.length, v + "：任務、Boss、打卡、測驗、練功場、一步步學、PR、學習狀態、正式驗收、錯題都還在" + (lost.length ? "（不同：" + lost.join("、") + "）" : ""));
  const tops = Object.keys(x).filter(k => !(k in W.ctx.blank()));
  ok(tops.length > 0 && tops.every(k => same(n1[k], x[k])), v + "：不認得的頂層欄位原樣保留（" + tops.join("、") + "）");
  if (x.mem){
    ok(Object.keys(x.mem.items).every(k => n1.mem.items[k] && n1.mem.items[k].reviewHistory.length === x.mem.items[k].reviewHistory.length && n1.mem.items[k].nextReviewAt === x.mem.items[k].nextReviewAt && n1.mem.items[k].futureItemField === x.mem.items[k].futureItemField),
      v + "：記憶殿堂的知識點、複習紀錄、下次複習日、不認得的欄位都還在");
    ok(same(n1.mem.notes, x.mem.notes) && same(n1.mem.days, x.mem.days) && n1.mem.settings.cap === x.mem.settings.cap && same(n1.mem.futureMem, x.mem.futureMem), v + "：筆記、每日複習紀錄、每日上限都還在");
  }
  if (x.prFlow) ok(same(n1.prFlow, x.prFlow), v + "：正式 PR 進度不變");
  if (x.v === 1) ok(n1.prFlow && n1.prFlow.s === 3 && !Object.keys(n1.accept).length, v + "：舊 PR 連結帶到「已送出 PR」，不會變成正式驗收");
  if (x.plan3) ok(n1.plan3 === x.plan3, v + "：第三個月方案不變");
  if (x.daily) ok(n1.daily.min === x.daily.min && same(n1.daily.over, x.daily.over) && (x.daily.buf == null || n1.daily.buf === x.daily.buf), v + "：每天可用時間、單日調整、緩衝都還在");
  if (x.coLog) ok(Object.keys(x.coLog).every(d => n1.coLog[d] && same(n1.coLog[d].ev, x.coLog[d].ev) && n1.coLog[d].did === x.coLog[d].did && (x.coLog[d].min == null || n1.coLog[d].min === x.coLog[d].min)), v + "：公司訓練紀錄（相關任務、分鐘）都還在");
  if (x.gpt){
    const it = d => d.items.map(i => [i.id, i.t, i.min, i.s, i.act, i.moved].join("|")).join(";");
    ok(x.gpt.days.every(d => { const m = n1.gpt.days.find(e => e.date === d.date); return m && it(m) === it(d) && same(m.orig || null, d.orig || null) && (d.actual == null || m.actual === d.actual); }),
      v + "：學習計畫每天的項目、狀態、實際分鐘、原計畫都還在");
    ok(same(n1.gpt.hist, x.gpt.hist) && (!x.gpt.rev || same(n1.gpt.rev, x.gpt.rev)), v + "：匯入紀錄、修改紀錄都還在");
  }
  if (x.coTrain) ok(same(n1.coTrain.items, x.coTrain.items) && same(n1.coTrain.hist, x.coTrain.hist), v + "：公司訓練執行狀態、Mentor 安排日期都還在，不會變成正式驗收");
  if (x.tmr) ok(same(n1.tmr, x.tmr), v + "：進行中的計時器不變（仍指向同一天、同一個項目）");
  ok(!("learningV2" in n1), v + "：沒有 learningV2 的存檔不會被自動加上（存檔形狀不變）");
  if (B){
    const a = xpOf(B, x), b = xpOf(W, x);
    ok(a.xp === b.xp && a.questCount === b.questCount && a.streak === b.streak && a.bestStreak === b.bestStreak && a.reviewCount === b.reviewCount,
      v + "：XP、任務數、連續天數跟改版前算出來一樣（XP " + b.xp + "）");
    ok(same(B.ctx.normalize(clone(x)), W.ctx.normalize(clone(x))), v + "：沒有 learningV2 時，改版前後的 normalize 結果完全一樣");
  } else skip(v + "：跟改版前比對（找不到 git 基準版本）");
});

console.log("\n[2] learningV2（2.0 新增的頂層欄位）");
{
  const x = JSON.parse(raw.v5);
  x.learningV2 = {ver:1, budget:{min:10, buf:0}, resume:{q:"c7", unit:"fq2-u02-flex", step:3, attempts:2, hints:1, startedAt:"2026-12-08T07:00:00Z"}, checkpoints:{"fq2-cp-css":{date:"2026-12-11", status:"plan"}}, futureKey:{a:1}};
  const n = W.ctx.normalize(clone(x));
  ok(n.learningV2.budget.min === 10 && n.learningV2.budget.buf === 0, "10 分鐘忙碌模式存在 learningV2.budget，不動 daily（daily.min 仍是 " + n.daily.min + "）");
  ok(n.learningV2.resume.q === "c7" && n.learningV2.resume.step === 3 && n.learningV2.resume.assisted === true, "接續點保留；用過提示就標成輔助，重開也洗不掉");
  ok(same(n.learningV2.checkpoints, x.learningV2.checkpoints) && same(n.learningV2.futureKey, x.learningV2.futureKey), "階段驗收資料和不認得的欄位原樣保留");
  ok(same(W.ctx.normalize(JSON.parse(JSON.stringify(n))), n), "learningV2 存檔再讀回來完全一樣");
  const bad = W.ctx.normalize({v:5, done:{}, learningV2:{ver:1, budget:{min:45, buf:99}, resume:{q:"<script>", step:-3}}});
  ok(bad.learningV2.budget.min === null && bad.learningV2.budget.buf === null && bad.learningV2.resume === null, "不合法的時間、緩衝、接續點會被清掉（改回沿用舊設定）");
  const newer = {ver:99, whatever:{deep:[1, 2]}, budget:"新格式"};
  ok(same(W.ctx.normalize({v:5, learningV2:clone(newer)}).learningV2, newer) && W.ctx.fq2Newer({learningV2:newer}), "比這版新的 learningV2 整份原樣保留，不會被這版改壞");
  ok(same(W.ctx.normalize({v:5, done:{}}).done, {}), "learningV2 不影響其他欄位");
}

console.log("\n[3] 舊版網站（還沒更新的手機 App、另一台裝置）讀到新存檔（D07）");
if (B){
  const x = JSON.parse(raw.v5);
  x.learningV2 = {ver:1, budget:{min:10, buf:null}, resume:{q:"c7", unit:"fq2-u02-flex", step:2}, checkpoints:{}};
  const mine = W.ctx.normalize(clone(x));
  const oldView = B.ctx.normalize(JSON.parse(JSON.stringify(mine)));
  ok(same(oldView.learningV2, mine.learningV2), "舊版讀新存檔：learningV2 原樣保留（舊版保留不認得的頂層欄位）");
  const back = W.ctx.normalize(JSON.parse(JSON.stringify(oldView)));
  ok(same(back, mine), "新 → 舊 → 新來回一次，整份存檔完全一樣");
  /* 模擬同步：整份存檔、updatedAt 新的贏（main.js attachCloud） */
  const A = clone(mine); A.updatedAt = 1000;
  const Bdev = B.ctx.normalize(JSON.parse(JSON.stringify(A)));      // 舊版裝置收到
  Bdev.done.c3 = "2026-12-08"; Bdev.updatedAt = 2000;                // 舊版裝置學了一課
  const Aagain = W.ctx.normalize(JSON.parse(JSON.stringify({state:Bdev}.state)));   // 新版裝置收回來
  ok(Aagain.done.c3 === "2026-12-08" && same(Aagain.learningV2, mine.learningV2), "兩台裝置：舊版裝置的新進度收到了，新版的 learningV2 也沒被刪");
  /* 已知限制（這就是 learningV2 要放頂層的原因）：把新值塞進舊欄位，舊版會直接改掉 */
  const risky = B.ctx.normalize({v:5, daily:{min:10, futureNested:1}, gpt:{v:2, days:[{date:"2026-12-08", items:[{id:"fq2-u02-flex-long", t:"x", min:10, uid:"keep"}]}]}, coLog:{"2026-12-08":{did:"x", ev:["fq2-u02-flex"]}}});
  ok(risky.daily.min === 75 && !("futureNested" in risky.daily) && !("uid" in risky.gpt.days[0].items[0]) && risky.gpt.days[0].items[0].id.length === 12 && !risky.coLog["2026-12-08"].ev.length,
    "已確認的舊版限制：新值放進 daily／計畫項目／公司紀錄會被舊版改掉或刪掉（所以 2.0 一律不放進舊欄位）");
} else skip("舊版網站相容（找不到 git 基準版本）");

console.log("\n[4] 存檔讀不出來（D03）");
{
  const C = loadCore({source:"work", ls:{[LS]:"{壞掉的存檔"}});
  ok(C.ctx.saveBlocked === "corrupt" && !C.ctx.hasProgress(C.st), "壞掉的存檔：畫面是空白進度，並且標成「暫停存檔」");
  const kept = JSON.parse(C.ls.getItem(CK) || "[]");
  ok(kept.length === 1 && kept[0].raw === "{壞掉的存檔", "原始內容另外留一份（不佔一般備份的位置）");
  C.st.done.d1 = "2026-12-08"; C.ctx.saveLocal();
  ok(C.ls.getItem(LS) === "{壞掉的存檔", "暫停存檔時，本機原始存檔不會被空白進度蓋掉");
  ok(!C.ls.getItem(BK), "一般備份沒有被壞檔佔用");
  C.ctx.unblockSave(); C.ctx.saveLocal();
  ok(JSON.parse(C.ls.getItem(LS)).done.d1 === "2026-12-08" && JSON.parse(C.ls.getItem(CK))[0].raw === "{壞掉的存檔", "使用者還原或重設後才恢復存檔，原始內容仍然保留");
  const N = loadCore({source:"work", ls:{[LS]:"[1,2]"}});
  ok(N.ctx.saveBlocked === "corrupt", "存檔不是物件（例如陣列）也一樣當成讀不出來，不會被當成空白蓋掉");
  const E = loadCore({source:"work", ls:{}, broken:true});
  ok(E.ctx.saveBlocked === "" && !E.ctx.hasProgress(E.st), "瀏覽器不給用 localStorage：一樣能開，沒有東西要保護所以不暫停");
  const F = loadCore({source:"work", ls:{}});
  ok(F.ctx.saveBlocked === "", "全新使用者（沒有存檔）不會被暫停");
  if (B){
    const OB = loadCore({source:"base", ls:{[LS]:"{壞掉的存檔"}});
    OB.st.updatedAt = 1; OB.ctx.saveLocal();
    ok(OB.ls.getItem(LS) !== "{壞掉的存檔" && !OB.ls.getItem(CK), "對照組：改版前，壞掉的存檔會被空白進度直接蓋掉、沒有留原始內容（已修正）");
  } else skip("改版前的壞檔行為對照（找不到 git 基準版本）");
}

console.log("\n[5] 升級備份（D04）");
{
  const C = loadCore({source:"work", ls:{[LS]:raw.v1}});
  const bk = JSON.parse(C.ls.getItem(BK) || "[]");
  ok(bk.length === 1 && bk[0].raw === raw.v1 && C.ctx.saveBlocked === "", "v1 存檔升級前自動備份原始內容一份");
  C.ctx.saveLocal();
  const C2 = loadCore({source:"work", ls:Object.fromEntries(C.ls._map)});
  ok(JSON.parse(C2.ls.getItem(BK) || "[]").length === 1, "升級後再開一次，不會重複備份");
  ok(same(C2.st, C.st), "存檔、重開後進度完全一樣");
  const D = loadCore({source:"work", ls:{[LS]:raw.v5}});
  ok(!D.ls.getItem(BK), "已經是 v5 的存檔不會產生備份");
}

console.log("\n[6] 雲端較新的一份要取代本機時，算出會被蓋掉的紀錄（D07，Gate 5）");
{
  const n = (x) => W.ctx.normalize(clone(x));
  const base = n(JSON.parse(raw.v5));
  const L = n(base), R = n(base);
  ok(W.ctx.lostByRemote(L, R) === 0, "兩份一樣：0 筆，不會提醒");
  L.done.zz1 = "2026-12-01"; L.quiz.zz1 = "2026-12-01"; L.coLog = Object.assign({}, L.coLog, {"2026-12-01":{m:10}});
  ok(W.ctx.lostByRemote(L, R) === 3, "本機多了完成、小測驗、公司訓練紀錄：算出 3 筆");
  R.done.yy2 = "2026-12-02";
  ok(W.ctx.lostByRemote(L, R) === 3 && W.ctx.lostByRemote(R, L) === 1, "只算本機有、雲端沒有的；雲端多的不算");
  ok(W.ctx.lostByRemote(n(base), null) === 0 && W.ctx.lostByRemote(null, n(base)) === 0, "其中一份不是物件：0（不誤報）");
}

console.log("\n[7] 跨裝置進度合併（D07 選項 A）：學習紀錄取聯集、設定用較新的、尊重取消與重設");
{
  const c = W.ctx, n = (x) => c.normalize(clone(x));
  const day = (off) => { const d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const base = n(JSON.parse(raw.v5));
  const L = n(base), R = n(base);
  L.updatedAt = 1000; R.updatedAt = 2000;
  L.done.zz1 = day(-1); R.done.zz2 = day(0); L.daily.min = 30; R.daily.min = 90; L.xOnlyOld = {keep:1};
  let m = c.mergeStates(L, R);
  ok(m.state.done.zz1 && m.state.done.zz2 && m.add.local === 1 && m.add.remote === 1, "兩台各自完成的任務都保留（各帶進 1 筆）");
  ok(m.state.daily.min === 90 && m.state.updatedAt === 2000, "設定（每日時間）用比較新的那份");
  ok(m.state.xOnlyOld && m.state.xOnlyOld.keep === 1, "只有舊那份有的未知欄位也保留");
  const m2 = c.mergeStates(R, L);
  ok(JSON.stringify(m2.state.done) === JSON.stringify(m.state.done) || same(Object.keys(m2.state.done).sort(), Object.keys(m.state.done).sort()), "合併不分先後：兩個方向結果一樣");
  ok(!c.mergeStates(m.state, R).changed.local && !c.mergeStates(m.state, L).changed.local, "合併後的結果再跟任一邊合併，不會再變（不會來回洗）");
  const xp0 = xpOf(W, m.state).xp; L.done.zz2 = day(-3);
  const m3 = c.mergeStates(L, R);
  ok(m3.state.done.zz2 === day(-3) && xpOf(W, m3.state).xp === xp0, "同一個任務兩邊都完成：用比較早的日期，XP 只算一次");
  /* 記憶複習：同一個知識點兩邊都複習過 */
  const it = (last, hist, rc) => ({learnedAt:day(-10), lastReviewedAt:last, nextReviewAt:day(5), step:hist.length, reviewCount:rc, correctCount:rc, incorrectCount:0, assistedCount:0, consecutiveCorrect:rc, reviewHistory:hist.map(d => ({d, r:"ok"})), cap:5, masteryLevel:2});
  const A2 = n(base), B2 = n(base); A2.updatedAt = 3000; B2.updatedAt = 4000;
  A2.mem.items.zk = it(day(-1), [day(-5), day(-1)], 2); B2.mem.items.zk = it(day(-2), [day(-5), day(-2)], 2); B2.mem.items.zk.step = 1;
  const mm = c.mergeStates(A2, B2).state.mem.items.zk;
  ok(mm.reviewHistory.map(h => h.d).join() === [day(-5), day(-2), day(-1)].join() && mm.lastReviewedAt === day(-1) && mm.step === 2, "記憶複習：兩邊的複習歷史合在一起（不重複），用最近一次（較晚那台）的結果算進度");
  /* 取消完成 */
  const C = loadCore({source:"work"});
  C.ctx.st = n(base); C.ctx.st.done.zz3 = day(0); C.ctx.saveLocal();
  delete C.ctx.st.done.zz3; C.ctx.saveLocal();
  ok(typeof (C.ctx.st.del || {})["done|zz3"] === "number", "取消完成時記下取消的時間（存在 del，存檔格式仍是 v5）");
  const other = n(base); other.done.zz3 = day(0); other.updatedAt = 1;
  ok(!c.mergeStates(C.ctx.st, other).state.done.zz3, "另一台還留著當天的完成紀錄：照取消，不會被合併回來");
  other.done.zz3 = day(1);
  ok(!!c.mergeStates(C.ctx.st, other).state.done.zz3, "另一台在取消之後（較晚的日期）重新完成：保留");
  C.ctx.st.done.zz3 = day(0); C.ctx.saveLocal();
  ok(!(C.ctx.st.del && C.ctx.st.del["done|zz3"]), "在同一台重新完成：取消紀錄就清掉");
  const loaded = loadCore({source:"work", ls:{[LS]:JSON.stringify(n(base))}});
  ok(!loaded.st.del, "單純載入、存檔不會產生取消紀錄");
  /* 重設進度 */
  const Z = n(c.blank()); Z.updatedAt = 9000; Z.resetAt = Date.now();
  const old = n(base); old.done.zz4 = day(0); old.done.zz5 = day(1); old.updatedAt = 100;
  const mz = c.mergeStates(Z, old).state;
  ok(!mz.done.zz4 && !Object.keys(base.done).some(k => mz.done[k]) && !!mz.done.zz5 && mz.resetAt === Z.resetAt, "一台重設進度：另一台重設那天以前（含當天）的紀錄不帶回來，之後的才保留");
  /* 兩台都已經知道同一次重設：重設當天新學的不能被丟掉 */
  const Z1 = n(c.blank()), Z2 = n(c.blank()); Z1.resetAt = Z2.resetAt = Date.now(); Z1.updatedAt = Z1.resetAt + 10; Z2.updatedAt = Z1.resetAt + 20;
  Z1.done.zz6 = day(0);
  const mzz = c.mergeStates(Z1, Z2).state, mzz2 = c.mergeStates(Z2, Z1).state;
  ok(!!mzz.done.zz6 && !!mzz2.done.zz6, "兩台都已經重設過（重設時間一樣）：重設當天新學的照樣合併，不會被當成重設前的紀錄");
  /* 這台存檔時間比較新、但少了雲端的紀錄：要回報「本機需要更新」 */
  const S1 = n(base), S2 = n(base); S2.done.zz7 = day(0); S2.updatedAt = 3000; S1.updatedAt = 4000;
  const ms = c.mergeStates(S1, S2);
  ok(!!ms.state.done.zz7 && ms.changed.local && !ms.changed.remote && ms.add.local === 1, "這台存檔時間比較新但少了雲端的紀錄：合併結果補上，並標示這台需要更新");
  /* 舊版網站（沒有 del／resetAt）讀得懂合併後的存檔 */
  if (B) { const back = B.ctx.normalize(clone(m.state)); ok(back.done.zz1 && back.done.zz2, "舊版網站載入合併後的存檔：紀錄都在，多的欄位原樣保留"); }
  else skip("舊版網站相容（找不到 git 基準版本）");
}

console.log("\n" + (fails ? fails + " 項失敗（共 " + count + " 項）" : count + " 項，全部通過") + (skipped ? "；" + skipped + " 項未執行" : ""));
process.exit(fails || skipped ? 1 : 0);
