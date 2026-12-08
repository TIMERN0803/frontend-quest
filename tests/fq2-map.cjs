/* 2.0 七個能力階段的路徑對照測試（Gate 1）：node tests/fq2-map.cjs
   不需要瀏覽器。確認：68 個舊任務（或之後的最新數量）全部對到一個 Unit、舊 id／Boss／驗收資料沒被改、
   依賴與 alt 循環、解鎖規則不會把原本能做的任務鎖起來。對應 spec/04：D02、S04。 */
const assert = require("assert");
const { loadCore } = require("./load-core.cjs");

let fails = 0, skipped = 0, count = 0;
function ok(cond, msg){ count++; if (!cond) fails++; console.log((cond ? "  ok   " : "  FAIL ") + msg); }
function skip(msg){ skipped++; console.log("  未執行 " + msg); }
function same(a, b){ try { assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b))); return true; } catch (e){ return false; } }

const W = loadCore({source:"work"}), B = loadCore({source:"base"}), X = W.ctx;
const ids = []; X.STAGES.forEach(sg => sg.quests.forEach(q => ids.push(q.id)));

/* spec/02「七個能力階段：完整舊 ID 映射」照抄：規格變了要一起改這裡 */
const SPEC = [
  ["網頁基礎", [["d1","d2","d3","h1","h3"], ["d4","d5"], ["h2"], ["h4","h5"], ["h8","d6"]]],
  ["版面與響應式", [["c1"], ["c2","c7"], ["c3","c4"], ["c10"]]],
  ["樣式系統", [["c8","c11"], ["c5","c9"], ["t1","t2","t3","t5"], ["t4","t6"]]],
  ["JavaScript 基礎", [["j1","j2","j3"]]],
  ["Vue 與元件系統", [["v1","v2"], ["j4"], ["v3","v7"], ["v4","v5"], ["v6","v8","v9"]]],
  ["開發協作流程", [["e1","e2","e3","e4"], ["h6","h7","g5","g6"], ["s1"], ["q1","q2"], ["g3","g4","a1"]]],
  ["Design System 實戰", [["p1","p2","p3","p4"], ["b1","b2","b3","b4","b5","p6"], ["p5","p7"], ["p8"]]]
];

console.log("[1] 舊任務全部對到新路徑（D02）");
const A = X.fq2Audit();
ok(ids.length === 68, "目前課程是 68 個任務（數量變了要重新核對映射）");
ok(!A.missing.length && !A.duplicate.length && !A.unknown.length, "每個舊任務剛好屬於一個 Unit，沒有漏掉、重複或不存在的 id");
ok(!A.unitIds.length, "新的 Level／Unit id 都用 fq2- 開頭、不重複、不跟舊 id 撞名");
ok(same(X.FQ2_LEVELS.map(L => [L.n, L.units.map(u => u.q)]), SPEC), "七個階段的名稱、Unit 與舊 id 跟 spec/02 的映射表一致");
ok(X.FQ2_LEVELS.map(L => L.sub).join("、") === "新手村、版面樂園、樣式之城、邏輯山谷、元件工坊、協作港口、設計基地", "副標（遊戲名）跟 spec/02 一致");
ok(X.FQ2_LEVELS.every((L, i) => L.world === i + 1), "第 1–7 階段對應 world1–world7 插畫");

console.log("\n[2] 舊資料沒被改");
if (B){
  ok(same(X.STAGES, B.ctx.STAGES), "STAGES（關卡、任務、Boss、gate、track、教材連結）跟改版前一模一樣");
  ok(same(X.QUEST_META_RAW, B.ctx.QUEST_META_RAW), "QUEST_META_RAW（優先級、分鐘、對應驗收、必修、前置、alt）跟改版前一模一樣");
  ok(same(X.MILESTONES, B.ctx.MILESTONES) && same(X.LEVELS, B.ctx.LEVELS) && same(X.PR_STEPS, B.ctx.PR_STEPS), "公司驗收日期與檢核、學習狀態、PR 八階段都沒變");
} else skip("跟改版前比對（找不到 git 基準版本）");
let req = 0, reqMin = 0, tot = 0, m3 = 0, m3req = 0, m3reqMin = 0, p0 = 0;
ids.forEach(id => { const m = X.metaOf(id); tot += m.min; if (m.req){ req++; reqMin += m.min; } if (m.due === "m3"){ m3++; if (m.req){ m3req++; m3reqMin += m.min; if (m.pri === "P0") p0 += m.min; } } });
ok(req === 60 && reqMin === 2510 && tot === 2715, "基線：60 個必修、必修 2510 分、全部 2715 分");
ok(m3 === 58 && m3req === 51 && m3reqMin === 2075 && p0 === 1355, "基線：m3 有 58 個、必修 51 個 2075 分、其中 P0 1355 分");

console.log("\n[3] 依賴、alt 循環與分類（S04）");
ok(!A.dangling.length && !A.cycles.length, "前置都指向存在的任務，沒有循環");
ok(same(A.altCycles, ["h4->b2", "h5->b1"]), "alt 循環：h4→b2、h5→b1（替代題的前置繞回原題）");
ok(X.fq2AltOf("h4") === "" && X.fq2AltOf("h5") === "" && X.fq2AltOf("p6") === "b5", "h4、h5 沒有有效的替代題；p6→b5 仍然有效");
ok(same(A.optionalNeeded, ["h4", "h5"]), "選修但被必修任務當前置的只有 h4、h5（q2、b1 要 h5；b2 要 h4）");
const need = X.fq2Needed(["p5", "b5", "p7", "s1", "q1", "q2", "p8"]);
ok(need.length === 29 && need.indexOf("h4") >= 0 && need.indexOf("h5") >= 0 && need.reduce((a, id) => a + X.metaOf(id).min, 0) === 1220, "m3 檢核的完整前置：29 個任務、1220 分，包含 h4、h5");
ok(need.every((id, i) => X.metaOf(id).pre.every(p => need.indexOf(p) < i)), "完整前置清單照新路徑順序排好時，前置一定排在前面");
const O = X.FQ2_ORDER;
ok(O.every((id, i) => X.metaOf(id).pre.every(p => O.indexOf(p) < i)), "整條新路徑：每個任務的前置都排在它前面");
ok(O.indexOf("j4") > O.indexOf("v1") && O.indexOf("j4") > O.indexOf("v2"), "j4（ref、computed、v-model）排在 Vue SFC／模板之後；前置資料本身不改");
const cats = {}; ids.forEach(id => { const c = X.fq2Cat(id); cats[c] = (cats[c] || 0) + 1; });
ok(ids.every(id => !!X.FQ2_CATS[X.fq2Cat(id)]), "每個任務都有呈現分類（" + Object.keys(cats).map(k => X.FQ2_CATS[k] + " " + cats[k]).join("、") + "）");
const gate = X.fq2GateSet();
ok(Object.keys(gate).every(id => X.fq2Cat(id) === "gate") && X.fq2Cat("h4") === "pre" && X.fq2Cat("h5") === "pre", "驗收檢核用到的是「驗收必要」；h4、h5 是「前置能力」不是延伸");
ok(ids.filter(id => !X.metaOf(id).req).every(id => ["pre", "ext"].indexOf(X.fq2Cat(id)) >= 0) && ids.filter(id => X.fq2Cat(id) === "ext").every(id => !X.metaOf(id).req), "「延伸挑戰」只放選修任務，必修任務不會被歸到延伸");

console.log("\n[4] 階段挑戰（舊 Boss）");
ok(same(X.fq2BossLevels(), {lv0:"fq2-l01", lv1:"fq2-l01", lv2:"fq2-l02", lv3:"fq2-l03", lv4:"fq2-l05", lv5:"fq2-l06", lv6:"fq2-l07"}), "舊 Boss 掛在主線任務最多的新階段（lv4 → Vue 與元件系統）");
ok(X.coreQuests(2).map(q => q.id).join(" ") === "c1 c2 c3 c7 c4 c5 c8 c9", "lv2 Boss 的通關條件不變（橫跨新的「版面」和「樣式系統」）");

console.log("\n[5] 解鎖：依前置，不再要求先打敗前一關 Boss（D02）");
const blank = X.blank();
const info = id => X.fq2OpenInfo(id, blank, null);
ok(info("d1").open && info("j1").open && info("s1").open, "沒有前置的任務一開始就能做（d1、j1、公司支線 s1）");
ok(!info("v1").open && same(info("v1").missing, ["j1"]), "v1 要先完成 j1，不用先打敗 Tailwind 的 Boss；鎖住時會說缺哪個前置");
ok(X.fq2OpenInfo("v1", {done:{j1:"2026-12-01"}}, null).why === "pre", "j1 完成後 v1 就解鎖");
ok(X.fq2OpenInfo("g5", blank, null).why === "company", "公司實務支線一樣隨時能做");
ok(X.fq2OpenInfo("c3", {done:{}, quiz:{c3:"2026-12-01"}}, null).why === "progress", "已經有進度的任務不會因為前置沒完成被鎖起來");
/* 原本能做的任務，新規則一律也能做：隨機產生 300 份進度比對 */
let rnd = 12345; const r = () => (rnd = (rnd * 1103515245 + 12345) % 2147483648) / 2147483648;
let viol = [];
for (let n = 0; n < 300; n++){
  const s = X.blank();
  ids.forEach(id => { if (r() < 0.35) s.done[id] = "2026-12-01"; });
  X.STAGES.forEach(sg => { if (r() < 0.3) s.bosses[sg.id] = {date:"2026-12-01", link:""}; });
  if (r() < 0.2) s.skip[X.STAGES[1 + Math.floor(r() * 5)].id] = "2026-12-01";
  W.st = s;
  ids.forEach(id => { if (X.questOpen(id) && !X.fq2Open(id, s, X.questOpen)) viol.push(id); });
}
ok(!viol.length, "300 份隨機進度：舊規則能做的任務，新規則全部也能做" + (viol.length ? "（違反：" + viol.slice(0, 5).join(" ") + "）" : ""));

console.log("\n" + (fails ? fails + " 項失敗（共 " + count + " 項）" : count + " 項，全部通過") + (skipped ? "；" + skipped + " 項未執行" : ""));
process.exit(fails || skipped ? 1 : 0);
