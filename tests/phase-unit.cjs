/* 自主學習階段（learningPhases）的單元測試（不需要瀏覽器）：node tests/phase-unit.cjs
   測試：資料正規化、更新與日期調整歷史、驗收必要任務與驗收前置、排程順序、可用時間與實際速度、
   AI 教練匯入的比對與合併（不能改成已通過、不能移除驗收必要能力、不認得的 id、日期順序）、提醒（逾期、晚於公司驗收、前置順序、份量）。 */
const fs = require("fs"), vm = require("vm"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const ctx = {console, Math, Date, JSON};
vm.createContext(ctx);
for (const f of ["memory-core", "daily-core", "phase-core"]) {
  const src = fs.readFileSync(path.join(ROOT, "js", f + ".js"), "utf8").replace(/"use strict";/, "");
  vm.runInContext(src + "\n;" + (src.match(/^(?:var|function) (\w+)/gm) || []).map(l => { const n = l.split(/\s+/)[1]; return "globalThis." + n + "=" + n + ";"; }).join(""), ctx);
}
const C = ctx;
let fails = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + msg); };
const J = (x) => JSON.parse(JSON.stringify(x));
const MON = "2026-12-07";

/* 小型課程：a1 → a2 → a3（P0），b1（P1，a2 的前置），z1（P2，沒有人依賴） */
const META = {a1:{pri:"P1", min:30, pre:[]}, b1:{pri:"P2", min:20, pre:[]}, a2:{pri:"P0", min:40, pre:["a1", "b1"]}, a3:{pri:"P0", min:60, pre:["a2"]}, z1:{pri:"P2", min:30, pre:[]}, x9:{pri:"P1", min:15, pre:[]}};
const MS = [{id:"m1", date:"2026-12-20", items:[{id:"m1-a", q:["a3"]}, {id:"m1-co", src:"company"}]}, {id:"m2", date:"2027-01-20", items:[{id:"m2-a", q:["x9"]}]}];
const preOf = id => (META[id] || {}).pre || [], priOf = id => (META[id] || {}).pri;
function mkCtx(done, extra){
  done = done || {};
  return Object.assign({today:MON, at:MON + " 21:00", daily:C.dailyBlank(), review:10, speed:1,
    done:id => !!done[id], min:id => (META[id] || {}).min || 0, blocked:() => false,
    quest:id => !!META[id], title:id => id, msDate:m => (MS.find(x => x.id === m) || {}).date || "", preOf,
    required:C.phaseRequiredMap(MS, preOf, id => !!done[id]), accepted:() => false}, extra || {});
}

console.log("\n[1] 資料格式");
{
  ok(Array.isArray(C.phaseBlank()) && C.phaseBlank().length === 0, "預設沒有任何階段（日期不寫死）");
  ok(C.phaseNormalize(null).length === 0 && C.phaseNormalize({}).length === 0, "沒有這個欄位的舊存檔：空陣列");
  const p = C.phaseNormalize([{id:"ph1", name:"打底", questIds:["a1", "a1", "壞 id", "A2"], startDate:MON, targetDate:"2026-12-14", criteria:["能說明", "", 3], milestoneIds:["m1", "x"], future:1},
    {id:"ph1", name:"重複"}, {id:"壞 id!"}, {name:"沒有 id"}]);
  ok(p.length === 1 && p[0].name === "打底" && p[0].questIds.join() === "a1", "壞資料丟掉、同一個 id 只留第一個、任務 id 去重");
  ok(p[0].status === "planned" && p[0].completedDate === "" && p[0].criteria.join() === "能說明" && p[0].milestoneIds.join() === "m1", "有日期就是「已排程」；條件和里程碑只留合格的");
  ok(p[0].future === 1 && Array.isArray(p[0].dateHistory) && Array.isArray(p[0].statusHistory), "不認得的欄位保留，有歷史陣列");
  ok(JSON.stringify(C.phaseNormalize(J(p))) === JSON.stringify(p), "再正規化一次不會變");
  ok(C.phaseNormalize([{id:"a"}])[0].status === "none" && C.phaseNormalize([{id:"a", status:"亂寫"}])[0].status === "none", "沒有日期：尚未排程；不認得的狀態回到預設");
  ok(Object.keys(C.PHASE_STATUS).join() === "none,planned,active,review,passed,mentor", "狀態：尚未排程、已排程、進行中、待驗收、已通過、等待 Mentor");
}

console.log("\n[2] 更新與日期調整歷史");
{
  const p = C.phaseNew("ph1", "t0");
  let ch = C.phaseUpdate(p, {name:"打底", targetDate:"2026-12-14"}, "coach", "t1", "先打底");
  ok(p.status === "planned" && p.dateHistory.length === 1 && p.dateHistory[0].by === "coach" && p.dateHistory[0].reason === "先打底" && p.dateHistory[0].from === "", "設定目標日：留歷史（誰、原因），狀態變成已排程");
  ch = C.phaseUpdate(p, {targetDate:"2026-12-16"}, "self", "t2", "");
  ok(p.dateHistory.length === 2 && p.dateHistory[0].from === "2026-12-14" && p.dateHistory[0].to === "2026-12-16" && ch.some(c => /預計驗收/.test(c)), "延後目標日：新的歷史在最前面，記從哪天改到哪天");
  ok(C.phaseUpdate(p, {targetDate:"2026-12-16"}, "self", "t3").length === 0 && p.dateHistory.length === 2, "日期沒變不留歷史");
  C.phaseUpdate(p, {status:"active"}, "self", "t4");
  ok(p.status === "active" && p.statusHistory[0].from === "planned" && p.statusHistory[0].to === "active", "狀態變更也留紀錄");
  C.phaseUpdate(p, {targetDate:"壞日期"}, "self", "t5");
  ok(p.targetDate === "2026-12-16", "不合格的日期不會覆蓋");
  C.phaseUpdate(p, {startDate:""}, "self", "t6");
  ok(p.startDate === "", "空字串可以清掉日期");
  const q = C.phaseNew("h", "t");
  for (let i = 0; i < 50; i++) C.phaseUpdate(q, {targetDate:C.memAdd(MON, i + 1)}, "coach", "t" + i);
  ok(q.dateHistory.length === C.PHASE_HIST_MAX, "歷史有上限");
}

console.log("\n[3] 驗收必要任務、驗收前置、排程順序");
{
  const req = C.phaseRequiredMap(MS, preOf);
  ok(req.a3 && req.a2 && req.a1 && req.b1 && req.x9 && !req.z1, "必要任務：驗收項目的任務和它們一路往前的前置");
  ok(req.a1.join() === "m1" && req.x9.join() === "m2", "記得屬於哪個公司驗收");
  const reqDone = C.phaseRequiredMap(MS, preOf, id => id === "a2");
  ok(!reqDone.a2 && reqDone.a1 && reqDone.a3, "已完成的不算必要，但還是會往前找前置");
  const crit = C.phaseCriticalPre(Object.keys(META), preOf, priOf, MS);
  ok(crit.a1 && crit.b1 && !crit.z1 && !crit.a2 && !crit.x9, "驗收前置：P1、P2 但是驗收必要任務的前置（P0 本身、沒人依賴的不算）");
  ok(C.phaseRank("b1", priOf, crit) === 0 && C.phaseRank("z1", priOf, crit) === 2 && C.phaseRank("x9", priOf, crit) === 1, "驗收前置跟 P0 同一層");
  const order = C.phaseTopo(["a3", "a2", "z1", "b1", "a1"], preOf);
  ok(order.indexOf("a1") < order.indexOf("a2") && order.indexOf("b1") < order.indexOf("a2") && order.indexOf("a2") < order.indexOf("a3") && order.length === 5, "前置一定排在依賴它的任務前面");
}

console.log("\n[4] 可用時間、實際速度、份量");
{
  const d = C.dailyBlank();
  ok(C.phaseCapacity(d, MON, MON, 10) === 55, "一天：75 分鐘扣掉 10 分緩衝和 10 分複習 = 55");
  ok(C.phaseCapacity(d, MON, "2026-12-13", 10) === 55 * 5, "假日自由安排不算可用時間");
  ok(C.phaseCapacity(C.dailyNormalize({min:0}), MON, "2026-12-13", 10) === 0, "每天 0 分鐘：沒有可用時間");
  const plan = {days:[{date:"2026-12-01", items:[{s:"done", act:60, min:30}, {s:"done", act:45, min:30}, {s:"done", act:30, min:30}, {s:"todo", act:90, min:30}]}]};
  ok(C.phaseSpeed(plan, "2026-11-20", "2026-12-06") === 1.5, "實際速度：完成且有實際時間的項目，135／90 = ×1.5");
  ok(C.phaseSpeed({days:[{date:"2026-12-01", items:[{s:"done", act:60, min:30}]}]}, "2026-11-20", "2026-12-06") === 1 && C.phaseSpeed(null, MON, MON) === 1, "樣本太少就當 ×1");
  const list = C.phaseNormalize([{id:"p1", questIds:["a1", "b1"], targetDate:"2026-12-08"}, {id:"p2", questIds:["a2", "a1"], targetDate:"2026-12-09"}, {id:"p3", questIds:["z1"], targetDate:"2026-12-01", status:"passed"}]);
  const L = C.phaseLoad(list, mkCtx());
  ok(L.p1.need === 50 && L.p1.cap === 110 && L.p1.ok, "p1：50 分鐘、兩天可排 110 分鐘");
  ok(L.p2.need === 90 && L.p2.own === 40, "累計份量：p2 只多算還沒算過的 a2（a1 不重複算）");
  ok(!L.p3, "已通過的階段不算份量");
  const L2 = C.phaseLoad(list, mkCtx({}, {speed:3}));
  ok(L2.p2.need === 270 && !L2.p2.ok, "實際速度比較慢時，份量跟著放大，會判斷成排不完");
}

console.log("\n[5] AI 教練匯入：比對與合併");
{
  const cur = C.phaseNormalize([{id:"p1", name:"打底", questIds:["a1", "b1", "a2"], startDate:MON, targetDate:"2026-12-12", status:"active", criteria:["能說明"]},
    {id:"done1", name:"已過關", questIds:["z1"], targetDate:"2026-12-05", status:"passed", completedDate:"2026-12-04"}]);
  const before = J(cur);
  const r = C.phaseCheck(cur, [
    {id:"p1", targetDate:"2026-12-15", why:"上週進度慢"},
    {id:"p2", name:"元件", quests:["a3", "不存在"], start:"2026-12-13", due:"2026-12-19", milestones:["m1", "m9"], status:"planned", criteria:["能獨立做完"]},
    {id:"done1", targetDate:"2026-12-30"},
    {id:"p3", name:"順序錯", startDate:"2026-12-20", targetDate:"2026-12-10"},
    {id:"壞 id"}, {id:"p4", name:"想直接過", status:"passed", completedDate:MON}
  ], mkCtx());
  ok(JSON.stringify(cur) === JSON.stringify(before), "檢查不會改到目前的資料（合併的是複本）");
  const p1 = r.phases.find(p => p.id === "p1"), p2 = r.phases.find(p => p.id === "p2");
  ok(p1.targetDate === "2026-12-15" && p1.startDate === MON && p1.status === "active" && p1.criteria.join() === "能說明" && p1.questIds.length === 3, "只改有寫到的欄位，其他保留");
  ok(p1.dateHistory[0].by === "coach" && p1.dateHistory[0].from === "2026-12-12" && p1.dateHistory[0].reason === "上週進度慢", "日期調整留下歷史和原因");
  ok(p2 && p2.questIds.join() === "a3" && p2.startDate === "2026-12-13" && p2.targetDate === "2026-12-19" && p2.milestoneIds.join() === "m1", "新增階段：別名（quests、start、due、milestones）也收，不存在的 id 拿掉");
  ok(r.warns.some(w => /不存在/.test(w) && /不存在/.test(w)) && r.warns.some(w => /m9/.test(w)), "不存在的任務和公司驗收 id 會提醒");
  ok(r.phases.find(p => p.id === "done1").targetDate === "2026-12-05" && r.warns.some(w => /已經通過/.test(w)), "已通過的階段不會被改");
  ok(!r.phases.find(p => p.id === "p3") && r.warns.some(w => /順序錯|晚於預計驗收/.test(w)), "預計開始晚於預計驗收：那個階段不匯入");
  const p4 = r.phases.find(p => p.id === "p4");
  ok(p4 && p4.status === "none" && !p4.completedDate && r.warns.some(w => /已通過」要在網站上/.test(w)) && r.warns.some(w => /實際完成日期/.test(w)), "AI 教練不能標成已通過，也不能寫實際完成日期");
  ok(r.phases.length === 4 && r.phases.some(p => p.id === "done1"), "匯入不會刪掉任何階段");
  ok(r.changes.length === 3 && r.changes.find(c => c.id === "p2").isNew, "列出有變更的階段");
}

console.log("\n[6] 不能移除公司驗收必要能力");
{
  const cur = C.phaseNormalize([{id:"p1", name:"打底", questIds:["a1", "b1", "z1"], targetDate:"2026-12-12"}, {id:"p2", name:"元件", questIds:["a2", "a3"], targetDate:"2026-12-18"}]);
  const r = C.phaseCheck(cur, [{id:"p1", questIds:["z1"]}], mkCtx());
  const p1 = r.phases.find(p => p.id === "p1");
  ok(p1.questIds.indexOf("a1") >= 0 && p1.questIds.indexOf("b1") >= 0 && r.warns.some(w => /a1.*必要能力/.test(w)), "驗收必要任務被拿掉：留在原本的階段並提醒");
  const r2 = C.phaseCheck(cur, [{id:"p1", questIds:["z1"]}, {id:"p2", questIds:["a1", "b1", "a2", "a3"]}], mkCtx());
  ok(r2.phases.find(p => p.id === "p1").questIds.join() === "z1" && !r2.warns.some(w => /必要能力/.test(w)), "移到別的階段就可以");
  const r3 = C.phaseCheck(cur, [{id:"p1", questIds:["b1"]}], mkCtx({a1:1}));
  ok(r3.phases.find(p => p.id === "p1").questIds.join() === "b1", "已經完成的必要任務可以拿掉");
  ok(C.phaseRemoveBlock(cur, "p1", ["z1"], mkCtx()) !== "" && C.phaseRemoveBlock(cur, "p1", ["a1", "b1"], mkCtx()) === "", "自己在網站上改也一樣：必要任務要先放到別的階段");
  ok(C.phaseRemoveBlock(cur, "p2", [], mkCtx()) !== "", "刪除含必要任務的階段會被擋");
  const un = C.phaseUnassigned(cur.filter(p => p.id === "p1"), mkCtx());
  ok(un.indexOf("a2") >= 0 && un.indexOf("a3") >= 0 && un.indexOf("x9") >= 0 && un.indexOf("z1") < 0, "找出還沒放進任何階段的驗收必要任務");
}

console.log("\n[7] 提醒：逾期、晚於公司驗收、前置順序、份量、等待 Mentor");
{
  const list = C.phaseNormalize([
    {id:"late", name:"過期", questIds:["z1"], targetDate:"2026-12-01", status:"active"},
    {id:"after", name:"晚於驗收", questIds:["a3"], targetDate:"2026-12-23"},
    {id:"pre", name:"前置太晚", questIds:["a1", "b1"], targetDate:"2026-12-28"},
    {id:"free", name:"選修晚一點", questIds:["z1"], targetDate:"2027-02-01", milestoneIds:["m1"]},
    {id:"wait", name:"等 Mentor", questIds:["a2"], targetDate:"2026-12-22"}]);
  const w = C.phaseWarnings(list, mkCtx({}, {blocked:id => id === "a2"}));
  ok(w.some(x => /過期.*已經過了.*重新評估.*不代表公司驗收失敗/.test(x)), "階段目標已過：提示重新評估，不認定公司驗收失敗");
  ok(w.some(x => /晚於驗收.*晚於公司驗收 12-20.*a3/.test(x)), "含驗收必要能力的階段晚於公司驗收：提醒，但公司驗收日不變");
  ok(!w.some(x => /選修晚一點.*晚於公司驗收/.test(x)), "不是驗收必要任務的課程可以排在公司驗收之後（不強制全部排在驗收前）");
  ok(w.some(x => /a2 需要先學 a1/.test(x) || /需要先學 a1/.test(x)), "前置排在比較晚的階段會提醒");
  ok(w.some(x => /等 Mentor.*a2.*等待 Mentor/.test(x)), "等待 Mentor 的任務提醒保留彈性");
  ok(w.some(x => /同時出現在/.test(x)), "同一個任務在兩個階段會提醒");
  ok(C.phaseOverdue(list[0], MON) && !C.phaseOverdue(Object.assign({}, list[0], {status:"passed"}), MON) && !C.phaseOverdue(Object.assign({}, list[0], {completedDate:"2026-12-01"}), MON), "已通過或有實際完成日期就不算逾期");
  const tight = C.phaseNormalize([{id:"t", name:"太滿", questIds:["a1", "a2", "a3", "b1"], targetDate:"2026-12-08"}]);
  ok(C.phaseWarnings(tight, mkCtx()).some(x => /太滿.*約可排 110 分鐘.*還需要 150 分鐘/.test(x)), "依每日可用時間估算排不完會提醒");
  ok(C.phaseOfQuest(list, "z1").id === "late", "任務的學習目標：還沒通過、目標日最早的階段");
  ok(C.phaseSorted(list).map(p => p.id)[0] === "late", "依目標日排序");
}

console.log("\n" + n + " 項，" + (fails ? fails + " 項失敗" : "全部通過"));
process.exit(fails ? 1 : 0);
