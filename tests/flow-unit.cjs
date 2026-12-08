/* 2.0 專注學習的規則（Gate 3）：node tests/flow-unit.cjs
   不需要瀏覽器；步驟判斷、診斷略過、獨立挑戰的輔助紀錄、階段挑戰（Boss）、完成摘要、存檔相容（含舊版網站）。
   對應 spec/04：L03、L04、L05、L08 的規則部分；畫面與真的檢查器在 tests/flow.cjs（verify.cjs [7g]）。 */
const assert = require("assert"), fs = require("fs"), path = require("path");
const { loadCore, clone } = require("./load-core.cjs");

let fails = 0, skipped = 0, count = 0;
function ok(cond, msg){ count++; if (!cond) fails++; console.log((cond ? "  ok   " : "  FAIL ") + msg); }
function skip(msg){ skipped++; console.log("  未執行 " + msg); }
function same(a, b){ try { assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b))); return true; } catch (e){ return false; } }

const W = loadCore({source:"work"}), B = loadCore({source:"base"}), X = W.ctx;
const T = "2026-12-08", Y = "2026-12-07", N = "2026-12-09";
const GUIDE = {d1:1, c1:1, b5:1};
const env = {now:T, hasLesson:id => !!X.LESSONS[id], hasGuide:id => !!GUIDE[id], hasWork:id => !!X.QUEST_INDEX_FQ2()[id]};   // 68 個任務都有練功場（Gate 0 盤點；verify.cjs 用真的 WORK 檢查）
const fresh = () => X.normalize(X.blank());
const withV2 = (s, o) => { s.learningV2 = X.fq2Normalize(Object.assign({}, s.learningV2 || {}, o)); return s; };

console.log("[1] 一個任務的步驟只看真實資料");
let s = fresh(), F = X.fq2FlowSteps(s, "d1", env);
ok(F.steps.map(x => x.k).join() === "learn,guide,quiz,practice,indep" && F.cur === 0 && F.diag, "有課程、一步步學、練功場：五步，從課程開始，可以先診斷");
F = X.fq2FlowSteps(s, "b5", env);
ok(F.steps.map(x => x.k).join() === "guide,practice,indep" && !F.diag, "b5 沒有課程：一步步學 → 練功場 → 獨立挑戰，沒有小測驗也沒有診斷");
s = withV2(fresh(), {seen:{d1:T}});
ok(X.fq2FlowSteps(s, "d1", env).cur === 1, "看過課程：第 1 步完成");
s.guide.d1 = T; s.quiz.d1 = T;
ok(X.fq2FlowSteps(s, "d1", env).steps[X.fq2FlowSteps(s, "d1", env).cur].k === "practice", "一步步學、小測驗都過了：下一步練功場");
s.work.d1 = {date:T, code:""}; s.done.d1 = T;
F = X.fq2FlowSteps(s, "d1", env);
ok(F.steps[F.cur].k === "indep" && F.lv === 2 && F.taskDone, "練功場合格、任務完成（Lv2）：還差獨立挑戰");
s.level.d1 = {lv:3, date:T};
ok(X.fq2FlowSteps(s, "d1", env).cur === -1, "Lv3：全部完成");
s = fresh(); s.level.c1 = {lv:5, mentor:"x", date:T};
F = X.fq2FlowSteps(s, "c1", env);
ok(F.steps.filter(x => !x.done).map(x => x.k).join() === "quiz", "Mentor 確認的 Lv5：實作不用重做，但小測驗（知識）還沒考就還是要考，不因為等級跳過");

console.log("\n[2] 診斷略過（L05）");
s = fresh(); s.quiz.c1 = T;
F = X.fq2FlowSteps(s, "c1", env);
ok(F.steps[0].skipped && F.steps[1].skipped && F.steps[F.cur].k === "practice" && F.diagPassed, "小測驗先通過：課程、一步步學標成「略過」，直接到練功場");
ok(!s.done.c1 && X.fq2Level(s, "c1") === 1, "診斷通過只是 Lv1：不完成任務、不升 Lv3");
s = withV2(fresh(), {seen:{c1:Y}}); s.quiz.c1 = T;
ok(!X.fq2FlowSteps(s, "c1", env).steps[0].skipped, "看過課程才考的：不算略過");

console.log("\n[3] 獨立挑戰的輔助紀錄（L03、L04）");
s = fresh();
let st0 = X.fq2IndepState(s, "c1", T);
ok(!st0.active && st0.canEarn, "沒開始挑戰：沒有輔助紀錄");
ok(X.fq2IndepAssist(s, "c1", T, "課程") === null, "沒有進行中的挑戰時看課程：不記");
s = withV2(s, {indep:X.fq2IndepStart(s, "c1", T)});
ok(X.fq2IndepState(s, "c1", T).active && s.learningV2.indep.c1.n === 1, "開始挑戰：第 1 次");
ok(same(X.fq2IndepStart(s, "c1", T), s.learningV2.indep), "同一天再打開：還是同一次（不會重設）");
let a = X.fq2IndepAssist(s, "c1", T, "提示", 1);
s = withV2(s, {indep:a});
ok(s.learningV2.indep.c1.assisted && s.learningV2.indep.c1.hints === 1 && s.learningV2.indep.c1.by === "提示", "看第 1 層提示：記成輔助");
s = withV2(s, {indep:X.fq2IndepAssist(s, "c1", T, "課程", 3)});
ok(s.learningV2.indep.c1.hints === 3 && s.learningV2.indep.c1.by === "提示", "看到第 3 層：層數往上加，最早的原因保留");
ok(X.fq2IndepAssist(s, "c1", T, "課程") === null, "已經是輔助：再切頁不重複寫");
const sv = X.normalize(JSON.parse(JSON.stringify(s)));
ok(sv.learningV2.indep.c1.assisted === true && sv.learningV2.indep.c1.hints === 3, "存檔再讀回來：輔助紀錄還在（重開、換頁洗不掉）");
const forged = X.fq2IndepNorm({c1:{date:T, n:1, hints:2, assisted:false}});
ok(forged.c1.assisted === true, "存檔裡有提示層數卻寫 assisted:false：整理時改回輔助");
let P = X.fq2IndepPass(s, "c1", T);
ok(!P.earn && P.indep.c1.passed === T && P.indep.c1.earned === false, "用了輔助後通過：不升 Lv3");
s = withV2(s, {indep:P.indep});
const raw = X.fq2IndepStart(s, "c1", T);
ok(raw.c1.n === 2 && raw.c1.assisted === true && raw.c1.hints === 3 && raw.c1.by === "提示", "同一天重新開始：新的一次直接帶著輔助、提示層數和原因（不靠存檔整理補回來）");
s = withV2(s, {indep:X.fq2IndepStart(s, "c1", T)});
ok(s.learningV2.indep.c1.n === 2 && s.learningV2.indep.c1.assisted === true && !X.fq2IndepPass(s, "c1", T).earn, "同一天馬上重來：新的一次也還是輔助（不能看完答案馬上重做）");
ok(X.fq2IndepState(s, "c1", T).retry === N, "可以再挑戰的日期是明天");
s = withV2(s, {indep:X.fq2IndepStart(s, "c1", N)});
ok(s.learningV2.indep.c1.n === 3 && !s.learningV2.indep.c1.assisted && X.fq2IndepState(s, "c1", N).canEarn, "隔天：新的一次，沒有輔助");
P = X.fq2IndepPass(s, "c1", N);
ok(P.earn, "隔天不看提示通過：可以升 Lv3");
const many = {}; for (let i = 0; i < 100; i++) many["c" + (i % 99)] = {date:X.memAdd(T, -i), n:1};
ok(Object.keys(X.fq2IndepNorm(many)).length <= X.FQ2_INDEP_KEEP, "紀錄最多留 " + X.FQ2_INDEP_KEEP + " 個任務（舊的先刪）");
ok(same(X.fq2IndepNorm({"x":{date:T}, c1:{date:"bad"}, "boss-lv2":{date:T, n:1, future:1}}), {"boss-lv2":{date:T, n:1, hints:0, assisted:false, future:1}}), "不合法的 id 或日期丟掉；Boss 可以記；不認得的欄位保留");

console.log("\n[4] 階段挑戰：沿用 Boss、不看提示才算");
ok(same(X.FQ2_CP_BOSS, {"fq2-cp-css":["boss-lv2", "boss-lv3"], "fq2-cp-vue":["boss-lv4"], "fq2-cp-ds":["boss-lv6"]}), "CSS＝lv2＋lv3、Vue＝lv4、DS＝lv6（Gate 3 確認）");
const src = fs.readdirSync(path.join(__dirname, "..", "js")).filter(f => /^(workbench|exercises-.*)\.js$/.test(f)).map(f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8")).join("\n");
ok(Object.keys(X.FQ2_CP_BOSS).every(k => X.FQ2_CP_BOSS[k].every(b => src.indexOf('WORK["' + b + '"]') >= 0 || src.indexOf('"' + b + '":{') >= 0)), "四個 Boss 都有練功場題目（沿用，不新增題目）");
s = fresh();
let cps = X.fq2ChallengePass(s, "boss-lv2", T, false);
s = withV2(s, {checkpoints:cps});
ok(!cps["fq2-cp-css"].challenge && same(X.fq2ChallengeLeft(s, "fq2-cp-css"), ["boss-lv3"]), "CSS 只過 lv2：還差 lv3，不算挑戰通過");
ok(same(X.fq2ChallengePass(s, "boss-lv3", T, true), s.learningV2.checkpoints), "看了提示通過 lv3：不記");
s = withV2(s, {checkpoints:X.fq2ChallengePass(s, "boss-lv3", T, false)});
ok(s.learningV2.checkpoints["fq2-cp-css"].challenge.date === T && s.learningV2.checkpoints["fq2-cp-css"].challenge.assisted === false, "兩個都不看提示通過：記下綜合挑戰");
ok(X.fq2Checkpoints(s, {now:T})[0].challenge, "階段驗收看得到綜合挑戰已完成");
s = withV2(fresh(), {checkpoints:X.fq2CpSetDate(fresh(), "fq2-cp-ds", "2026-12-20", "", "t")});
s = withV2(s, {checkpoints:X.fq2ChallengePass(s, "boss-lv6", T, false)});
ok(s.learningV2.checkpoints["fq2-cp-ds"].date === "2026-12-20" && s.learningV2.checkpoints["fq2-cp-ds"].challenge, "記挑戰不會動到已確認的目標日");
ok(same(X.fq2Normalize(clone(s.learningV2)).checkpoints, s.learningV2.checkpoints), "挑戰紀錄存檔再讀回來不變");

console.log("\n[5] 完成摘要（L08）：只寫真的有變的");
const b0 = fresh(); b0.quiz.c1 = T;
const b1 = clone(b0); b1.work.c1 = {date:T, code:""}; b1.done.c1 = T;
let S = X.fq2FlowSummary(b0, b1, "c1", env, T);
ok(same(S.got, ["practice"]) && S.taskDone && S.lvFrom === 1 && S.lvTo === 2 && S.left === "indep", "練功場合格：完成練功場、任務完成、Lv1 → Lv2，還差獨立挑戰");
S = X.fq2FlowSummary(b1, b1, "c1", env, T);
ok(!S.got.length && !S.taskDone, "沒有變化就不寫（不重複發獎勵）");

console.log("\n[6] 存檔相容");
const L2 = X.fq2Normalize({indep:{c1:{date:T, n:1, hints:1, assisted:true}}, seen:{d1:T, "bad":T}, resume:{q:"c1", step:3, hints:1}});
ok(same(L2.seen, {d1:T}) && L2.indep.c1.assisted && L2.resume.assisted === true, "seen、indep、resume 整理正確");
ok(X.fq2Normalize(undefined).indep && X.fq2Normalize(undefined).seen, "新存檔有空的 indep、seen");
const full = Object.assign(fresh(), {learningV2:L2});
ok(same(X.normalize(clone(X.normalize(clone(full)))), X.normalize(clone(full))), "存檔再讀回來不變");
if (B){
  const old = B.ctx.normalize(clone(full));
  ok(same(old.learningV2, L2), "舊版網站讀到 indep、seen 原樣保留（同步不會弄丟輔助紀錄）");
} else skip("舊版網站相容（找不到 git 基準版本）");
W.st = X.normalize(clone(full)); const xa = X.stats().xp;
W.st = X.normalize(clone(Object.assign(fresh(), {}))); const xb = X.stats().xp;
ok(xa === xb, "learningV2 的流程紀錄不影響 XP");

console.log("\n" + (fails ? fails + " 項失敗（共 " + count + " 項）" : count + " 項，全部通過") + (skipped ? "；" + skipped + " 項未執行" : ""));
process.exit(fails || skipped ? 1 : 0);
