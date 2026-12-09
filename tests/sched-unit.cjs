/* 2.0 排程、時間預算、階段能力驗收與風險的單元測試（Gate 2）：node tests/sched-unit.cjs
   不需要瀏覽器、不連網路；全部用匿名假資料。對應 spec/04：S01–S11，加上公司訓練打卡、階段驗收標準、learningV2.sched 的相容。
   今天固定是 2026-12-08（星期二），不讀系統時間。 */
const fs = require("fs"), path = require("path"), assert = require("assert");
const { loadCore, clone } = require("./load-core.cjs");

let fails = 0, skipped = 0, count = 0;
function ok(cond, msg){ count++; if (!cond) fails++; console.log((cond ? "  ok   " : "  FAIL ") + msg); }
function skip(msg){ skipped++; console.log("  未執行 " + msg); }
function same(a, b){ try { assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b))); return true; } catch (e){ return false; } }

const W = loadCore({source:"work"}), B = loadCore({source:"base"}), X = W.ctx;
const NOW = "2026-12-08", SAT = "2026-12-12";
const env = (o) => Object.assign({now:NOW, hasQuiz:id => !!X.LESSONS[id], hasWork:id => !!X.WORK || true}, o || {});
const fresh = () => X.normalize(X.blank());
const doneAll = (s, ids, d) => { ids.forEach(id => { s.done[id] = d || "2026-12-01"; }); return s; };
const v2 = (s, o) => { s.learningV2 = X.fq2Normalize(Object.assign({}, s.learningV2 || {}, o)); return s; };
const sc = X.fq2CpScopes();
/* 讓某個階段驗收的證據全部到位（Lv3、熟練度 Lv.2、不看提示的挑戰） */
function passCp(s, id){
  doneAll(s, sc[id].all);
  sc[id].own.forEach(q => { s.level[q] = {lv:3, date:"2026-12-08"}; if (X.LESSONS[q]){ const it = X.memNewItem(q, "2026-11-01"); it.masteryLevel = 2; it.nextReviewAt = "2027-01-30"; (s.mem = s.mem || X.memBlank()).items[q] = it; } });
  const L = s.learningV2 ? clone(s.learningV2) : {}; L.checkpoints = Object.assign({}, L.checkpoints, {[id]:{challenge:{date:"2026-12-08", assisted:false}}});
  s.learningV2 = X.fq2Normalize(L); return s;
}

console.log("[S01] 時間預算：單一入口、緩衝、假日、單日調整");
const tbl = [0, 10, 30, 60, 75, 90].map(m => X.fq2Split(m, 10));
ok(same(tbl.map(b => [b.min, b.buf, b.review, b.learn]), [[0,0,0,0],[10,0,10,0],[30,10,8,12],[60,10,10,40],[75,10,10,55],[90,10,15,65]]), "0／10／30／60／75／90 分鐘：緩衝 10 時的複習與新課分配照 Gate 2 表格");
ok(X.fq2Split(10, 30).buf === 0 && X.fq2Split(30, 30).learn === 0 && X.fq2Split(30, 30).review === 0, "10 分鐘忙碌模式不扣緩衝；緩衝大於等於時間時不會出現負數");
ok([0, 10, 30, 60, 75, 90].every(m => [0, 5, 10, 15, 20, 30].every(bf => { const b = X.fq2Split(m, bf); return b.review + b.learn + b.buf === b.min && b.learn >= 0 && b.review >= 0; })), "所有時間 × 緩衝組合：複習＋新課＋緩衝＝總時間，沒有負數");
let s = fresh();
ok(X.fq2DayBudget(s, NOW).src === "daily" && X.fq2DayBudget(s, NOW).min === 75, "沒有 2.0 設定時沿用舊的每日時間（75 分）");
ok(X.fq2DayBudget(s, SAT).free && X.fq2DayBudget(s, SAT).learn === 0, "假日自由：不排必做的課");
v2(s, {budget:{min:30, buf:5}});
ok(X.fq2DayBudget(s, NOW).src === "v2" && X.fq2DayBudget(s, NOW).learn === 17, "2.0 的單一時間入口優先（30 分、緩衝 5 → 新課 17 分）");
s.daily.over[NOW] = 90;
ok(X.fq2DayBudget(s, NOW).src === "over" && X.fq2DayBudget(s, NOW).min === 90, "那一天個別調整的時間最優先");
s.daily.bufOver[NOW] = 20;
ok(X.fq2DayBudget(s, NOW).buf === 20, "那一天個別調整的緩衝也優先");
s = fresh();
let P = X.fq2BudgetPatch(s, 10, 5);
ok(P && P.learningV2.budget.min === 10 && P.daily === null && P.memMode === "busy", "設成 10 分鐘：寫在 learningV2，舊的 daily.min 不動（舊版看不懂 10），記憶殿堂切忙碌模式");
P = X.fq2BudgetPatch(s, 60, 15);
ok(P.daily.min === 60 && P.daily.buf === 15 && P.learningV2.budget.buf === 15 && P.memMode === "60", "設成 60 分鐘：舊版也看得懂的值同步寫到 daily，記憶殿堂對齊");
ok(X.fq2BudgetPatch(s, 45) === null && X.fq2BudgetPatch(s, 60, 7) === null, "不在選項裡的時間或緩衝一律拒絕");
ok(same(s, fresh()), "fq2BudgetPatch 不直接改存檔");

console.log("\n[S02] 實際時間不重扣、跨午夜用傳入的日期");
s = fresh(); s.gpt = X.planBlank(); X.planEnsureDay(s.gpt, NOW).items.push(X.planItemNorm({id:"d1", t:"HTML", min:15, s:"done", act:20}));
let T = X.fq2TodayLeft(s, NOW, 0);
ok(T.used === 20 && T.left === 45, "項目記了 20 分鐘：今天剩 65−20＝45");
X.planFind(s.gpt, NOW).actual = 30;
T = X.fq2TodayLeft(s, NOW, 0);
ok(T.used === 30 && T.left === 35, "每日回報填了總分鐘（30）就用總分鐘，不跟項目的 20 分鐘相加");
T = X.fq2TodayLeft(s, "2026-12-09", 0);
ok(T.used === 0 && T.left === 65, "過了午夜：用新的日期算，昨天的實際時間不扣今天");
T = X.fq2TodayLeft(s, NOW, 3);
ok(T.review === 10 && T.learn === 25, "有到期複習時先保留複習時間，剩下的給新課");

console.log("\n[S03] 昨天沒做完的不整批搬到今天；複習受每日上限限制");
s = fresh(); s.gpt = X.planBlank();
const y = X.planEnsureDay(s.gpt, "2026-12-07");
["d1", "d4", "d5", "h2"].forEach(id => y.items.push(X.planItemNorm({id, t:id, min:15, s:"todo"})));
P = X.fq2Propose(s, env());
ok(P.items.every(i => i.kind !== "resume"), "昨天未開始的項目不會變成「接續」整批搬過來");
y.items[0].s = "doing";
P = X.fq2Propose(s, env());
ok(P.items[0].id === "d1" && P.items[0].kind === "resume" && P.items.filter(i => i.kind === "resume").length === 1, "只有已經開始（進行中／卡關）的才接續");
s = fresh(); s.mem = X.memBlank();
for (let i = 0; i < 40; i++){ const it = X.memNewItem("k" + i, "2026-11-01"); it.nextReviewAt = "2026-12-01"; s.mem.items["k" + i] = it; }
P = X.fq2Propose(s, env());
ok(P.review.due === X.memCap(s.mem) && P.review.due <= 15 && P.review.n === 10 && P.review.min === 10, "40 題到期：只取每日上限內的（" + P.review.due + "），75 分模式排 10 題 10 分鐘");

console.log("\n[S04] DS 驗收範圍包含 h4、h5（alt 循環不能當成可以跳過）");
ok(sc["fq2-cp-ds"].all.indexOf("h4") >= 0 && sc["fq2-cp-ds"].all.indexOf("h5") >= 0, "h4、h5 在 DS 綜合實作的範圍裡");
ok(sc["fq2-cp-ds"].all.indexOf("p8") < 0, "p8（m3-pr）不在 DS 階段驗收的範圍");
ok(["p5", "b5", "p7", "s1", "q1", "q2"].every(id => sc["fq2-cp-ds"].own.indexOf(id) >= 0), "m3 檢核任務 p5 b5 p7 s1 q1 q2 都是 DS 驗收的必要任務");
const allCp = [].concat(...Object.keys(sc).map(k => sc[k].all));
ok(allCp.length === new Set(allCp).size, "三個驗收的範圍不重複（前一個已經包含的，後面不再算一次）");
ok(Object.keys(sc).every(k => sc[k].all.every((id, i, a) => X.fq2Meta(id).pre.every(p => a.indexOf(p) < i || allCp.indexOf(p) < allCp.indexOf(id)))), "每個範圍裡前置都排在前面");
ok(X.FQ2_LEVELS.filter(L => L.id === "fq2-l02" || L.id === "fq2-l03").every(L => L.units.every(u => u.q.every(id => !X.fq2Meta(id).req || sc["fq2-cp-css"].own.indexOf(id) >= 0))), "CSS 驗收＝L02＋L03 的必修");

console.log("\n[S05] 等待 Mentor 的項目不排、風險不假造");
s = fresh(); s.coTrain = X.coTrainNormalize({items:{"m3-change":{s:"wait"}}});
P = X.fq2Propose(s, env());
const ds = P.checkpoints.find(c => c.id === "fq2-cp-ds");
ok(ds.wait.indexOf("s1") >= 0 && ds.wait.indexOf("q1") < 0, "m3-change 等待 Mentor：只有公司任務 s1 被擋，自學的 q1、q2 照排");
ok(ds.reasons.some(r => r.indexOf("等待 Mentor") >= 0), "原因寫出等待 Mentor 的項目");
s = passCp(passCp(fresh(), "fq2-cp-css"), "fq2-cp-vue");
s.coTrain = X.coTrainNormalize({items:{"m3-change":{s:"wait"}}});
const P5 = X.fq2Propose(s, env());
ok(X.fq2Checkpoints(s, env()).slice(0, 2).every(c => c.passed), "（前提）CSS、Vue 驗收已通過，輪到 DS");
ok(P5.blocked.some(b => b.id === "s1") && !P5.items.some(i => i.id === "s1"), "輪到 DS 時 s1 放在「等待中」，不排進今天");
s.learningV2.checkpoints = X.fq2CpSetDate(s, "fq2-cp-ds", "2027-03-01", "", "2026-12-08T00:00:00Z");
const ds2 = X.fq2Checkpoints(s, env()).find(c => c.id === "fq2-cp-ds");
ok(ds2.risk !== "ok" && ds2.risk !== "push", "時間很寬但有等待 Mentor：不會顯示「進度正常／需要加強」（" + ds2.risk + "）");

console.log("\n[S06] 同樣輸入同樣結果；寫進計畫是穩定、可重複的");
s = fresh();
const pa = X.fq2Propose(s, env()), pb = X.fq2Propose(clone(s), env());
ok(same(pa, pb) && pa.fp === pb.fp, "同一份存檔、同一天：建議與指紋完全一樣");
ok(X.fq2Propose(s, env({now:"2026-12-09"})).fp !== pa.fp, "換一天指紋就不同");
let r1 = X.fq2PlanApply(s.gpt, s.tmr, pa, "2026-12-08T01:00:00Z", []);
ok(r1.changed && X.planFind(r1.plan, NOW).items.length === pa.items.length && r1.auto.length === pa.items.length, "第一次套用：今天排進 " + pa.items.length + " 項，記下哪些是自動排的");
let r2 = X.fq2PlanApply(r1.plan, r1.tmr, pa, "2026-12-08T02:00:00Z", r1.auto);
ok(!r2.changed && r2.plan === r1.plan, "同一份建議再套一次：完全沒變（不重複、不多寫修改紀錄）");
const plan3 = clone(r1.plan); const d3 = X.planFind(plan3, NOW); d3.items[0].s = "doing";
d3.items.push(X.planItemNorm({id:"", t:"自己加的", min:10, s:"todo"}));
const pc = X.fq2Propose(Object.assign(fresh(), {gpt:plan3}), env());
const r3 = X.fq2PlanApply(plan3, null, pc, "2026-12-08T03:00:00Z", r1.auto);
const d3b = X.planFind(r3.plan, NOW);
ok(d3b.items.some(i => i.id === d3.items[0].id && i.s === "doing") && d3b.items.some(i => i.t === "自己加的"), "已經開始的項目和手動加的項目都保留");
ok(d3b.items.filter(i => i.id === d3.items[0].id).length === 1, "已經開始的項目不會被重複加一次");
const plan4 = clone(r1.plan); const d4 = X.planFind(plan4, NOW);
d4.items.unshift(X.planItemNorm({id:"", t:"手動", min:5, s:"todo"}));
const tm = {date:NOW, i:2, start:1};
const timedKey = X.fq2ItemKey(d4.items[2]);
const r4 = X.fq2PlanApply(plan4, tm, Object.assign({}, pa, {items:pa.items.slice(0, 1)}), "2026-12-08T04:00:00Z", r1.auto);
ok(r4.tmr && X.fq2ItemKey(X.planFind(r4.plan, NOW).items[r4.tmr.i]) === timedKey, "計時中的項目保留，計時器指向同一個項目（D05：位置變了也跟著改）");
ok(Object.keys(X.planFind(r1.plan, NOW)).indexOf("auto") < 0 && X.planFind(r1.plan, NOW).items.every(it => same(X.planItemNorm(clone(it)), it)), "計畫項目沒有新增欄位：舊版網站的整理不會改變它");
ok(r1.plan.days.filter(d => d.date !== NOW).length === 0, "只動今天那一天");
ok(X.planFind(r1.plan, NOW).items.every(it => !it.id || it.id.length <= 12), "項目 id 都是舊任務 id（≤ 12 字，穩定）");

console.log("\n[S07／S08] 公司驗收日不變；階段目標日要確認、改日期要寫原因");
if (B) ok(same(X.MILESTONES, B.ctx.MILESTONES), "MILESTONES（m1–m6、12/24 建議送審日）跟改版前一模一樣");
else skip("跟改版前比對公司驗收日（找不到 git 基準版本）");
s = fresh();
let cps = X.fq2Checkpoints(s, env());
ok(cps.find(c => c.id === "fq2-cp-css").deadlineKind === "none" && cps.find(c => c.id === "fq2-cp-css").risk === "unknown", "CSS 目標日沒確認：顯示「待確認」，不拿示意日期算風險");
ok(cps.find(c => c.id === "fq2-cp-ds").deadline === "2026-12-23" && cps.find(c => c.id === "fq2-cp-ds").deadlineKind === "soft", "DS 用 12/24 建議送審日的前一天（12/23）當上限，從 MILESTONES 讀");
ok(cps.every(c => c.estimate), "每個驗收都有照可用時間推估的完成日");
let c1 = X.fq2CpSetDate(s, "fq2-cp-css", "2026-12-15", "", "t1");
ok(c1 && c1["fq2-cp-css"].confirmed && c1["fq2-cp-css"].hist.length === 1, "第一次確認日期不用寫原因，留一筆紀錄");
s.learningV2 = X.fq2Normalize({checkpoints:c1});
ok(X.fq2CpSetDate(s, "fq2-cp-css", "2026-12-20", "", "t2") === null, "改已確認的日期沒寫原因：拒絕");
let c2 = X.fq2CpSetDate(s, "fq2-cp-css", "2026-12-20", "公司專案臨時加需求", "t2");
ok(c2["fq2-cp-css"].date === "2026-12-20" && c2["fq2-cp-css"].hist[0].from === "2026-12-15" && c2["fq2-cp-css"].hist[0].why === "公司專案臨時加需求" && c2["fq2-cp-css"].hist.length === 2, "改日期：保留舊日期、新日期、原因");
ok(X.fq2CpSetDate(s, "fq2-cp-x", "2026-12-20", "a", "t") === null && X.fq2CpSetDate(s, "fq2-cp-css", "12/20", "a", "t") === null, "不存在的驗收或日期格式錯：拒絕");
ok(s.learningV2.checkpoints["fq2-cp-css"].date === "2026-12-15", "fq2CpSetDate 不直接改存檔");
s.learningV2 = X.fq2Normalize({checkpoints:c2});
ok(same(X.fq2Normalize(clone(s.learningV2)), s.learningV2), "目標日與修改紀錄存檔再讀回來不變");
ok(X.fq2Checkpoints(s, env()).find(c => c.id === "fq2-cp-css").deadlineKind === "confirmed", "確認後的日期才拿來算風險");

console.log("\n[S09] 風險門檻 0.8／1.0／1.3、沒時間、已過目標日");
ok(["ok", "ok", "push", "push", "risk", "risk", "late"].join() === [0.5, 0.8, 0.81, 1.0, 1.01, 1.3, 1.31].map(X.fq2RiskOf).join(), "R ≤0.8 正常、≤1.0 需要加強、≤1.3 有風險、＞1.3 無法如期");
const withDate = (d) => { const t = fresh(); t.learningV2 = X.fq2Normalize({checkpoints:X.fq2CpSetDate(t, "fq2-cp-css", d, "", "t")}); return t; };
let css = X.fq2Checkpoints(withDate("2027-03-31"), env()).find(c => c.id === "fq2-cp-css");
ok(css.risk === "ok" && css.R <= 0.8, "時間很充裕：進度正常（R＝" + css.R + "）");
css = X.fq2Checkpoints(withDate("2026-12-10"), env()).find(c => c.id === "fq2-cp-css");
ok(css.risk === "late" && css.R > 1.3 && css.reasons[0].indexOf("分鐘") >= 0, "兩天內要學完：預估無法如期，原因寫出剩餘與可排分鐘");
const z = withDate("2026-12-20"); z.daily.min = 0;
css = X.fq2Checkpoints(z, env()).find(c => c.id === "fq2-cp-css");
ok(css.risk === "late" && css.R === null && css.availMin === 0, "目標日前完全沒有可排時間：無法如期，不算出除以零");
css = X.fq2Checkpoints(withDate("2026-12-01"), env()).find(c => c.id === "fq2-cp-css");
ok(css.risk === "overdue" && css.deadline === "2026-12-01", "已過目標日：標示已過、原日期保留");
const zz = withDate("2026-12-20");
const cA = X.fq2Checkpoints(zz, env()), cB = X.fq2Checkpoints(zz, env(), 0);
ok(cB[0].availMin < cA[0].availMin, "今天的新課時間用完時，可排分鐘跟著變少");

console.log("\n[S10] 排程不碰公司正式驗收與 Mentor 狀態");
s = fresh(); s.accept = {"m1-env":{date:"2026-12-03"}}; s.coTrain = X.coTrainNormalize({items:{"m1-git":{s:"ok", act:"2026-12-03"}}});
const before = clone(s);
P = X.fq2Propose(s, env()); X.fq2Checkpoints(s, env()); X.fq2CheckinDates(s, env());
const r10 = X.fq2PlanApply(s.gpt, s.tmr, P, "t", []);
ok(same(s, before), "產生建議、算驗收、算打卡都不改存檔");
ok(r10.plan !== s.gpt && same(s.accept, before.accept) && same(s.coTrain, before.coTrain), "寫進計畫只回傳新的計畫，accept／coTrain 不變");
const srcSched = fs.readFileSync(path.join(__dirname, "..", "js", "fq2-sched.js"), "utf8");
ok(!/\.accept\s*[\[.=]|\.coTrain\s*[\[.]\w*\s*=|\bst\.|localStorage|document\.|fetch\(/.test(srcSched.replace(/\/\*[\s\S]*?\*\//g, "")), "fq2-sched.js 沒有寫 accept／coTrain、沒有碰全域存檔、畫面或網路");

console.log("\n[S11] 原本的計畫匯入照常（排程跟 GPT 匯入共用同一份計畫）");
s = fresh();
const pr = X.fq2PlanApply(s.gpt, null, X.fq2Propose(s, env()), "t", []);
const chk = {warns:[], days:[{date:NOW, focus:"", co:[], items:[X.planItemNorm({id:"j1", t:"JS", min:30, s:"todo"})]}]};
let merged;
try { merged = X.planMerge(pr.plan, chk, {mode:"day", note:"", ts:"2026-12-08T05:00:00Z"}, NOW); } catch (e){ merged = null; }
ok(merged && X.planFind(merged, NOW).items.some(i => i.id === "j1"), "自動排的計畫上還可以用 GPT 匯入");
ok(same(X.normalize(Object.assign(fresh(), {gpt:pr.plan})).gpt, pr.plan), "自動排的計畫經過存檔整理不變");

console.log("\n[公司訓練打卡] 只有知識驗證通過才算，不加 XP");
s = fresh(); s.coLog = X.coLogNormalize({"2026-12-05":{did:"做元件", ev:["c1"]}, "2026-12-06":{did:"自評", ev:[]}, "2026-12-07":{did:"做 b1", ev:["b1"]}});
let ci = X.fq2CheckinDates(s, env());
ok(!ci["2026-12-05"] && !ci["2026-12-06"], "只填公司紀錄、只自評：不算打卡");
ok(!ci["2026-12-07"], "沒有課程的 b1 也要寫自己的話解釋才算");
s.explain = {b1:{text:"我會用 slot 做卡片", at:"2026-12-07"}};
ci = X.fq2CheckinDates(s, env());
ok(ci["2026-12-07"] && !ci["2026-12-05"], "b1 寫了解釋：那天打卡；c1 有課程、還沒過小測驗：不算");
s.quiz = {c1:"2026-12-08"}; s.explain.c1 = {text:"flex 主軸", at:"2026-12-08"};
ci = X.fq2CheckinDates(s, env());
ok(ci["2026-12-05"], "c1 過小測驗＋解釋：當天公司紀錄才算打卡");
W.st = X.normalize(clone(s)); const stA = X.stats();
const sNo = clone(s); sNo.coLog = {}; W.st = X.normalize(sNo); const stB = X.stats();
ok(stA.xp === stB.xp, "公司打卡不增加 XP（" + stA.xp + "）");
const dA = X.fq2CheckinDates(s, env());
ok(Object.keys(dA).length === 2, "打卡日只算有驗證的那兩天");
ok(stA.streak >= stB.streak, "連續天數可以因為公司打卡變長，不會變短");
if (B){
  const fx = ["old-save.json", "fixtures/save-v2.json", "fixtures/save-v3.json", "fixtures/save-v4.json", "fixtures/save-v5.json"].map(f => JSON.parse(fs.readFileSync(path.join(__dirname, f), "utf8")));
  ok(fx.every(x => { W.st = X.normalize(clone(x)); B.st = B.ctx.normalize(clone(x)); const a = X.stats(), b = B.ctx.stats(); return a.xp === b.xp && a.streak === b.streak; }), "v1–v5 舊存檔：XP 和連續天數跟改版前一樣（舊公司紀錄沒有驗證過的任務，不會多算）");
} else skip("舊存檔的 XP 與連續天數跟改版前比對（找不到 git 基準版本）");
s = fresh(); s.coLog = X.coLogNormalize({"2026-12-07":{did:"x", ev:["c1"]}}); s.quiz = {c1:"2026-12-08"}; s.explain = {c1:{text:"a", at:"x"}};
P = X.fq2Propose(s, env());
ok(!P.items.some(i => i.kind === "verify" && i.id === "c1"), "已經驗證通過的公司實作不再排驗證");
s.quiz = {}; P = X.fq2Propose(s, env());
ok(P.items.some(i => i.kind === "verify" && i.id === "c1" && i.min === X.FQ2_EST.verify), "公司實作做過、還沒驗證：排一次 15 分鐘的知識驗證（不重複練習）");

console.log("\n[驗收標準] Lv3＋熟練度 Lv.2＋不看提示的綜合挑戰，三項都要");
const cssAll = sc["fq2-cp-css"].all, cssOwn = sc["fq2-cp-css"].own;
s = doneAll(fresh(), cssAll);
let C = X.fq2Checkpoints(s, env())[0];
ok(!C.passed && C.gaps.lv.length === cssOwn.length && !C.gaps.todo.length, "全部完成（Lv2）但還沒獨立實作：不通過，缺 Lv3 的有 " + C.gaps.lv.length + " 個");
cssOwn.forEach(id => { s.level[id] = {lv:3, date:"2026-12-08"}; });
C = X.fq2Checkpoints(s, env())[0];
ok(!C.passed && C.gaps.mastery.length > 0, "都到 Lv3 但知識點熟練度不夠：不通過");
s.mem = X.memBlank(); cssOwn.forEach(id => { if (X.LESSONS[id]){ const it = X.memNewItem(id, "2026-11-01"); it.masteryLevel = 2; s.mem.items[id] = it; } });
C = X.fq2Checkpoints(s, env())[0];
ok(!C.passed && !C.gaps.mastery.length && !C.challenge && C.remainMin === X.FQ2_EST.challenge, "熟練度也夠、還沒做綜合挑戰：不通過，只剩挑戰的 20 分鐘");
s.learningV2 = X.fq2Normalize({checkpoints:{"fq2-cp-css":{challenge:{date:"2026-12-08", assisted:true}}}});
ok(!X.fq2Checkpoints(s, env())[0].passed, "看了提示的挑戰不算");
s.learningV2 = X.fq2Normalize({checkpoints:{"fq2-cp-css":{challenge:{date:"2026-12-08", assisted:false}}}});
C = X.fq2Checkpoints(s, env())[0];
ok(C.passed && C.risk === "pass", "三項都達到：通過");
s.xp = 999999;
ok(X.fq2Checkpoints(doneAll(fresh(), cssAll), env())[0].passed === false, "只看證據，不看 XP");
ok(sc["fq2-cp-ds"].own.filter(id => /^b[1-5]$/.test(id)).every(id => !X.LESSONS[id]), "b1–b5 沒有課程：不要求熟練度（只要求 Lv3 和挑戰）");
s = doneAll(fresh(), cssAll);
P = X.fq2Propose(s, env());
ok(P.items.length && P.items.every(i => i.kind === "indep" && i.min === X.FQ2_EST.indep), "完成但沒獨立實作的：排「不看提示再做一次」15 分鐘");

console.log("\n[排序] 前置一定在前面、大單元可以跨日");
s = fresh();
let ok1 = true;
for (let k = 0; k < 40; k++){
  const t = fresh(); const pick = cssAll.slice(0, k % cssAll.length); doneAll(t, pick);
  [0, 30, 60, 75, 90].forEach(m => { t.daily.min = m; const pp = X.fq2Propose(t, env()); const seen = {};
    pp.items.forEach(it => { if (it.kind === "new" && X.fq2Meta(it.id).pre.some(p => !t.done[p] && !seen[p])) ok1 = false; seen[it.id] = 1; });
    if (pp.items.filter(i => i.split).length > 1) ok1 = false;
    if (pp.items.reduce((a, i) => a + i.min, 0) > pp.left - pp.review.min) ok1 = false; });
}
ok(ok1, "各種進度 × 各種時間：前置沒完成的不會排在前置前面；最多一項跨日；總分鐘不超過可用時間");
s = fresh(); s.daily.min = 30;
P = X.fq2Propose(s, env());
ok(P.items.length >= 1 && P.items.reduce((a, i) => a + i.min, 0) <= 20, "30 分鐘模式（新課 20 分）：排得下才排");
s = fresh(); s.daily.over[NOW] = 0;
P = X.fq2Propose(s, env());
ok(!P.items.length && P.cta === null && P.reason.indexOf("休息") >= 0, "設定休息：不排課，說明原因");
P = X.fq2Propose(fresh(), env({now:SAT}));
ok(!P.items.length && P.reason.indexOf("假日") >= 0, "假日自由：不排必做的課");
s = fresh(); v2(s, {budget:{min:10}});
for (let i = 0; i < 3; i++){ const it = X.memNewItem("k" + i, "2026-11-01"); it.nextReviewAt = "2026-12-01"; (s.mem = s.mem || X.memBlank()).items["k" + i] = it; }
P = X.fq2Propose(s, env());
ok(!P.items.length && P.cta.kind === "review" && P.review.n === 3, "忙碌 10 分鐘：只複習，不排新課");

console.log("\n[相容] learningV2.auto／sched 存檔、舊版網站、預設關閉");
s = fresh();
ok(X.fq2Normalize(undefined).auto === false && X.fq2Normalize(undefined).sched === null, "自動排程預設關閉");
const L2 = X.fq2Normalize({auto:true, sched:{date:NOW, fp:"abc", auto:["q:d1", "t:review", 5]}, future:{x:1}});
ok(L2.auto === true && same(L2.sched, {date:NOW, fp:"abc", auto:["q:d1", "t:review"]}) && same(L2.future, {x:1}), "auto、sched 整理正確，不認得的欄位保留");
ok(X.fq2Normalize({auto:"yes"}).auto === false && X.fq2Normalize({sched:{date:"bad"}}).sched === null, "格式錯的值回到預設");
const full = Object.assign(fresh(), {learningV2:L2});
if (B){
  const old = B.ctx.normalize(clone(full));
  ok(same(old.learningV2, L2), "舊版網站讀到 learningV2.auto／sched 原樣保留（整份存檔同步不會弄丟）");
} else skip("舊版網站相容（找不到 git 基準版本）");
const ns = X.normalize(clone(full));
ok(same(X.normalize(clone(ns)), ns), "存檔再讀回來不變");

console.log("\n[S12] AI 教練匯入階段驗收目標日（PR #25 併進 2.0）");
s = fresh();
let im = X.fq2CpImport(s, [{id:"fq2-cp-css", targetDate:"2026-12-16", why:"先打底"}, {id:"fq2-cp-x", targetDate:"2026-12-20"}, {id:"fq2-cp-vue", targetDate:"2026-12-01"}, {id:"fq2-cp-ds", targetDate:"12/30"}], NOW, "t1");
ok(im.changes.length === 1 && im.changes[0].id === "fq2-cp-css" && im.cps["fq2-cp-css"].confirmed && im.cps["fq2-cp-css"].hist[0].why === "AI 教練：先打底", "只套用存在的驗收、合法且不早於今天的日期；原因標「AI 教練」");
ok(im.skipped.length === 3, "不存在的 id、過去的日期、格式錯的日期都跳過並說明");
ok(!(s.learningV2 && s.learningV2.checkpoints && s.learningV2.checkpoints["fq2-cp-css"]), "fq2CpImport 不直接改存檔");
s.learningV2 = X.fq2Normalize({checkpoints:im.cps});
ok(X.fq2CpImport(s, [{id:"fq2-cp-css", targetDate:"2026-12-16"}], NOW, "t2").cps === null, "同一個已確認的日期：沒有變動、不留紀錄");
let im2 = X.fq2CpImport(s, [{id:"fq2-cp-css", targetDate:"2026-12-19"}], NOW, "t2");
ok(im2.cps === null && /原因/.test(im2.skipped[0].why), "改已確認的日期沒寫 why：跳過");
im2 = X.fq2CpImport(s, [{id:"fq2-cp-css", targetDate:"2026-12-19", why:"進度比預期慢"}, {id:"fq2-cp-vue", targetDate:"2026-12-22", why:"x"}], NOW, "t2");
ok(im2.cps["fq2-cp-css"].hist.length === 2 && im2.cps["fq2-cp-css"].hist[0].from === "2026-12-16" && im2.cps["fq2-cp-vue"].date === "2026-12-22", "一次調整多個：每個都留下舊日期、新日期、原因");
let im3 = X.fq2CpImport(s, [{id:"fq2-cp-ds", targetDate:"2027-01-05", why:"Mentor 延後"}], NOW, "t3");
ok(im3.changes.length === 1 && im3.warns.length === 1 && /公司驗收日不會改/.test(im3.warns[0]), "晚於關聯的公司驗收日：可以存，但提醒公司驗收日不會改");
ok(X.MS_INDEX.m3.date === "2026-12-29", "公司驗收日（m3）沒有被動到");
s.learningV2 = X.fq2Normalize({checkpoints:{"fq2-cp-css":{date:"2026-12-01", confirmed:true}}});
ok(/不代表公司驗收失敗/.test(X.fq2Checkpoints(s, env()).find(c => c.id === "fq2-cp-css").reasons.join("")), "已過階段目標日：說明只要重新評估，不代表公司驗收失敗");

console.log("\n[S13] 全程規劃：排到最後一個驗收日，每天依進度滾動重排");
{
  const N = "2026-12-09";   // 星期三
  const E = Object.assign({}, env(), {now:N});
  let s0 = fresh();
  let R = X.fq2Roadmap(s0, E);
  const flat = []; R.days.forEach(d => d.items.forEach(it => flat.push(Object.assign({date:d.date}, it))));
  const firstAt = {}, lastAt = {}; flat.forEach(it => { if (!firstAt[it.id]) firstAt[it.id] = it.date; lastAt[it.id] = it.date; });
  ok(R.days.length > 20 && R.days[0].date === "2026-12-10" && R.days.every(d => d.date > N && d.date <= "2027-03-04"), "從明天排到最後一個驗收日（今天交給每日自動排程）");
  ok(flat.every(it => X.fq2Meta(it.id).pre.every(p => !lastAt[p] || lastAt[p] < it.date || (lastAt[p] === it.date && X.fq2Meta(p).min <= 20))), "前置一定排在更早的一天（20 分鐘以內的前置可以同一天接著做）");
  ok(R.days.every(d => d.items.filter(it => X.fq2Meta(it.id).min >= 50).length <= 1), "一天最多一個重的單元（≥ 50 分鐘）");
  ok(R.days.every(d => { const b = X.fq2DayBudget(s0, d.date); return d.items.reduce((a, it) => a + it.min, 0) <= b.learn + (d.review ? 0 : b.review) + Math.min(10, b.buf) && d.items.length <= 3; }), "每天不超過新課時間（最多吃掉 10 分鐘緩衝）、最多 3 項");
  ok(R.days.every(d => !d.review || d.review.min === X.fq2DayBudget(s0, d.date).review) && R.days.some(d => d.review) && R.days.some(d => !d.review), "有到期複習的日子保留複習時間；沒有的日子複習時間還給新課");
  {
    const s30 = fresh(); s30.daily.min = 30; s30.daily.buf = 10;
    const R30 = X.fq2Roadmap(s30, E);
    ok(R30.days.slice(0, 10).every(d => { const used = d.items.reduce((a, it) => a + it.min, 0) + (d.review ? d.review.min : 0); return used >= 15 && used <= 30; }), "每天 30 分鐘、緩衝 10 分：新課＋複習排滿約 20 分（不會只排 12 分）");
    const s2 = fresh(); s2.mem = X.memBlank(); const it = X.memNewItem("d1", "2026-12-08"); it.nextReviewAt = "2026-12-10"; s2.mem.items.d1 = it;
    const R2 = X.fq2Roadmap(s2, E), A0 = X.fq2RoadApply(null, null, R2, {}, "t");
    ok(R2.days[0].date === "2026-12-10" && R2.days[0].review && X.planFind(A0.plan, "2026-12-10").items[0].k === "review", "記憶殿堂排在那天的複習：計畫裡多一筆「到期複習」");
  }
  ok(R.days.every(d => !X.fq2DayBudget(s0, d.date).free), "假日自由安排：不排");
  const req = Object.keys(X.QUEST_META_RAW).filter(id => X.fq2Meta(id).req);
  ok(req.every(id => lastAt[id]) && R.unplaced.length === 0, "必要任務全部排進去（" + req.length + " 項）");
  const m3 = R.ms.find(m => m.id === "m3");
  ok(m3 && m3.n > 0 && m3.last && m3.late === (m3.last > m3.date), "各個公司驗收：算出必要任務最晚排到哪天、會不會超過驗收日");
  const split = flat.filter(it => it.part);
  ok(split.every(it => it.part === 1 || flat.some(o => o.id === it.id && o.part === it.part - 1 && o.date < it.date)), "放不下的大單元拆成連續幾天（第 1 天、第 2 天…）");

  /* 滾動：昨天排了沒做完的，接續排在最前面 */
  s0 = fresh(); s0.done = {d1:"2026-12-01", d2:"2026-12-01", d4:"2026-12-01"};
  s0.gpt = Object.assign(X.planBlank(), {days:[{date:"2026-12-08", focus:"", co:[], items:[X.planItemNorm({id:"d5", t:"CSS", min:30, s:"todo"})]}]});
  R = X.fq2Roadmap(s0, E);
  ok(R.days[0].items[0].id === "d5" && R.days[0].items[0].kind === "resume", "昨天沒完成的項目：隔天優先接續");
  s0.gpt.days[0].items[0] = X.planItemNorm({id:"c2", t:"重的", min:60, s:"doing"});
  s0.gpt.days.push({date:"2026-12-10", focus:"", co:[], items:[X.planItemNorm({id:"c3", t:"自己排的重單元", min:60, s:"todo"})]});
  s0.done = Object.assign(s0.done, {d5:"2026-12-02", c1:"2026-12-03", h2:"2026-12-03"});
  R = X.fq2Roadmap(s0, E);
  const c2 = R.days.find(d => d.items.some(it => it.id === "c2"));
  ok(c2 && c2.date === "2026-12-11" && !R.days.some(d => d.items.some(it => it.id === "c3")), "隔天已經有重的單元（自己排的 c3）：沒做完的重單元延到後天；自己排的不重複排");
  ok(!(R.days.find(d => d.date === "2026-12-10") || {items:[]}).items.some(it => X.fq2Meta(it.id).min >= 50), "自己排的項目佔用那天的時間和「重單元」名額");

  /* 假日：不學習／和平日一樣／另外設定分鐘數 */
  {
    const SATD = "2026-12-12", SUND = "2026-12-13";
    const sw = fresh(); sw.daily.weekend = "plan";
    let Rw = X.fq2Roadmap(sw, E);
    ok(Rw.days.some(d => d.date === SATD) && X.fq2DayBudget(sw, SATD).min === sw.daily.min, "假日和平日一樣：週六日也排進度，時間照平日");
    sw.learningV2 = X.fq2Normalize({budget:{wk:120}});
    Rw = X.fq2Roadmap(sw, E);
    const sat = Rw.days.find(d => d.date === SATD), b = X.fq2DayBudget(sw, SUND);
    ok(b.min === 120 && b.src === "wk" && X.fq2DayBudget(sw, NOW).min === 75 && sat && sat.items.reduce((a, it) => a + it.min, 0) + (sat.review ? sat.review.min : 0) > 75, "假日另外設定 120 分：只有週六日用 120 分，平日不變");
    ok(X.dailyBudget(sw.daily, SATD, 120).min === 120 && X.dailyBudget(sw.daily, SATD).min === 75 && X.dailyBudget(Object.assign({}, sw.daily, {weekend:"free"}), SATD, 120).free, "行事曆也看得到假日的時間；選「不學習」時假日自由");
    sw.daily.over[SATD] = 0;
    ok(!X.fq2Roadmap(sw, E).days.some(d => d.date === SATD), "單獨某一天（行事曆設 0 分）優先：那天不排");
    ok(X.fq2Normalize({budget:{wk:45}}).budget.wk === null && same(X.fq2Normalize({budget:{wk:60}}).budget.wk, {sat:60, sun:60}) && !("wk" in X.fq2Normalize(undefined).budget), "假日分鐘數只接受 30／60／90／120；舊格式（一個數字）轉成週六、週日各自的值；沒有設定時不多加欄位");
    /* 週六、週日分開設定 */
    const sp = fresh(); sp.daily.weekend = "plan";
    sp.learningV2 = X.fq2Normalize({budget:{wk:{sat:120, sun:0}}});
    ok(X.fq2DayBudget(sp, SATD).min === 120 && X.fq2DayBudget(sp, SUND).free && X.fq2DayBudget(sp, "2026-12-14").min === 75, "週六 120 分、週日不學習：各自照設定，平日不變");
    const Rs = X.fq2Roadmap(sp, E);
    ok(Rs.days.some(d => d.date === SATD) && !Rs.days.some(d => d.date === SUND), "全程規劃：週六排、週日不排");
    sp.learningV2 = X.fq2Normalize({budget:{wk:{sat:null, sun:30}}});
    ok(X.fq2DayBudget(sp, SATD).min === 75 && X.fq2DayBudget(sp, SUND).min === 30, "週六和平日一樣、週日 30 分");
    ok(X.dailyBudget(Object.assign({}, sp.daily, {weekend:"free"}), SUND, {sat:null, sun:30}).free, "舊版網站把假日改成自由安排時，兩天都不學習");
    ok(same(X.fq2Normalize({budget:{wk:{sat:"60", sun:7}}}).budget.wk, {sat:60, sun:null}), "不合法的值回到「和平日一樣」");
  }

  /* 每天只有 30 分鐘（新課 12 分鐘）：大單元拆成好幾天，不會卡住 */
  s0 = fresh(); s0.daily.min = 30;
  R = X.fq2Roadmap(s0, E);
  ok(R.days.length > 20 && R.days.slice(0, 10).every(d => d.items.reduce((a, it) => a + it.min, 0) <= 30), "每天時間很少時，大單元拆成好幾天接續，不會卡住");

  /* 寫進計畫：同一份不重寫；完成任務後重排只換自動排、還沒開始的 */
  s0 = fresh(); R = X.fq2Roadmap(s0, E);
  let A = X.fq2RoadApply(null, null, R, {}, "2026-12-09T00:00:00Z");
  ok(A.changed && R.days.every(d => X.planFind(A.plan, d.date).items.length === d.items.length + (d.review ? 1 : 0)) && A.plan.rev.length === 1, "寫進計畫：每一天都排好，修改紀錄只留一筆");
  const A2 = X.fq2RoadApply(A.plan, null, R, A.keys, "2026-12-09T01:00:00Z");
  ok(!A2.changed && A2.plan === A.plan, "同一份規劃套第二次：完全不變");
  const s1 = fresh(); s1.gpt = clone(A.plan);
  const d1 = R.days[1].date, started = X.planFind(s1.gpt, d1).items[0]; X.planSetStatus(started, "doing");
  const man = X.planItemNorm({id:"", t:"自己加的待辦", min:10, s:"todo"}); X.planFind(s1.gpt, R.days[2].date).items.push(man);
  s1.done = {d1:"2026-12-09", d2:"2026-12-09"};
  const R2 = X.fq2Roadmap(s1, E, {autoKeys:A.keys});
  const A3 = X.fq2RoadApply(s1.gpt, null, R2, A.keys, "2026-12-10T00:00:00Z");
  const all3 = []; A3.plan.days.forEach(d => d.items.forEach(it => { if (it.s === "todo") all3.push(it.id); }));
  ok(A3.changed && all3.indexOf("d1") < 0 && all3.indexOf("d2") < 0, "完成的任務重排後拿掉（不會留在後面的日子）");
  ok(X.planFind(A3.plan, d1).items.some(it => it.s === "doing" && it.id === started.id) && X.planFind(A3.plan, R.days[2].date).items.some(it => it.t === "自己加的待辦"), "已開始的、自己加的項目保留在原位");
  ok(A3.plan.days.every(d => { const ids = d.items.filter(it => it.id && !it.moved).map(it => it.id); return new Set(ids).size === ids.length; }), "同一天不會有重複的任務");

  /* 存檔格式 */
  const L3 = X.fq2Normalize({road:{date:N, fp:"x", keys:{"2026-12-10":["q:d1", 3], bad:["q:x"]}}});
  ok(same(L3.road, {date:N, fp:"x", keys:{"2026-12-10":["q:d1"]}}) && X.fq2Normalize({road:{date:"no"}}).road === null && !("road" in X.fq2Normalize(undefined)), "learningV2.road 整理正確；沒有時不多加欄位");
  if (B) ok(same(B.ctx.normalize(Object.assign(fresh(), {learningV2:L3})).learningV2.road, L3.road), "舊版網站讀到 learningV2.road 原樣保留");
}

console.log("\n" + (fails ? fails + " 項失敗（共 " + count + " 項）" : count + " 項，全部通過") + (skipped ? "；" + skipped + " 項未執行" : ""));
process.exit(fails || skipped ? 1 : 0);
