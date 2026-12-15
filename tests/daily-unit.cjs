/* 雙軌學習與滾動式排程的單元測試（不需要瀏覽器）：node tests/daily-unit.cjs
   測試：B 軌每日可用時間（平日、假日、單日調整）、下一次可用時間、舊版計畫遷移、匯入前檢查、
   按日期合併（保留過去與有進度的項目）、公司紀錄正規化、隱私檢查；
   行事曆（每天的時段、緩衝、每週時間預算）、實際學習紀錄、滾動式調整與修改紀錄、學習統計、A 軌公司訓練的執行狀態。 */
const fs = require("fs"), vm = require("vm"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const ctx = {console, Math, Date, JSON};
vm.createContext(ctx);
for (const f of ["memory-core", "daily-core", "coach-core"]) {
  const src = fs.readFileSync(path.join(ROOT, "js", f + ".js"), "utf8").replace(/"use strict";/, "");
  vm.runInContext(src + "\n;" + (src.match(/^(?:var|function) (\w+)/gm) || []).map(l => { const n = l.split(/\s+/)[1]; return "globalThis." + n + "=" + n + ";"; }).join(""), ctx);
}
const C = ctx;
let fails = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + msg); };
const J = (x) => JSON.parse(JSON.stringify(x));
const MON = "2026-12-07", SAT = "2026-12-12", SUN = "2026-12-13";
const item = (t, s, id = "", min = 20) => ({id, t, min, s, done: s === "done"});

console.log("\n[1] B 軌每日可用時間");
{
  const d = C.dailyBlank();
  ok(d.min === 75 && d.slot === "am" && d.weekend === "free", "預設：每天 75 分鐘、上班前、假日自由");
  ok(C.dailyBudget(d, MON).min === 75 && !C.dailyBudget(d, MON).free, "平日 75 分鐘");
  ok(C.dailyBudget(d, SAT).free && C.dailyBudget(d, SAT).min === 0, "假日自由安排，不排必做");
  const p = C.dailyNormalize({min:60, weekend:"plan"});
  ok(C.dailyBudget(p, SUN).min === 60 && !C.dailyBudget(p, SUN).free, "假日改成照排：用平日時間");
  ok([0, 30, 60, 75, 90].every(m => C.dailyNormalize({min:m}).min === m) && C.dailyNormalize({min:45}).min === 75, "只接受 0、30、60、75、90 分鐘");
  const o = C.dailyNormalize({min:75, over:{[SAT]:30, [MON]:0, "壞日期":30, "2026-12-08":45}});
  ok(C.dailyBudget(o, SAT).min === 30 && C.dailyBudget(o, MON).min === 0 && !o.over["2026-12-08"] && !o.over["壞日期"], "單日調整：假日也能排、平日可以休息，不合法的值不收");
  ok(C.dailyNextAvail(d, "2026-12-11").date === "2026-12-11" && C.dailyNextAvail(d, SAT).date === "2026-12-14", "下一次可用時間會跳過假日");
  ok(C.dailyNextAvail(C.dailyNormalize({min:0}), MON) === null, "每天 0 分鐘：沒有下一次可用時間");
  ok(C.dailyNormalize(null).min === 75 && C.dailyNormalize({slot:"xx"}).slot === "am", "壞資料回到預設");
}

console.log("\n[2] 舊版計畫遷移");
{
  const v1 = {at:"2026-11-30", start:"2026-11-30", note:"舊的方向", future:1, days:[
    {date:"2026-11-30", focus:"Git", items:[{id:"h6", t:"Git", min:60, done:true}, {id:"", t:"複習", min:10, done:false}]},
    {date:"2026-12-01", items:[{id:"", t:"x", min:300}]},
    {date:"壞", items:[]}]};
  const p = C.planNormalize(J(v1));
  ok(p.v === 2 && p.days.length === 2 && p.start === "2026-11-30", "日期保留、壞日期丟掉");
  ok(p.days[0].items[0].s === "done" && p.days[0].items[0].done && p.days[0].items[1].s === "todo", "done 轉成狀態，done 欄位也留著（舊版網站還能讀）");
  ok(p.days[1].items[0].min === 240, "分鐘數有上限");
  ok(p.week.note === "舊的方向" && p.hist.length === 1 && p.hist[0].migrated, "舊的說明變成本週方向，留一筆匯入紀錄");
  ok(p.future === 1, "不認得的欄位保留");
  ok(C.planNormalize(null) === null && C.planNormalize({days:[]}) === null, "沒有計畫就是 null");
  const again = C.planNormalize(J(p));
  ok(JSON.stringify(again) === JSON.stringify(p), "v2 再正規化一次不會變");
  const dup = C.planNormalize({v:2, days:[{date:MON, items:[{t:"a"}]}, {date:MON, items:[{t:"b"}]}]});
  ok(dup.days.length === 1 && dup.days[0].items[0].t === "b", "同一天出現兩次只留一份");
  ok(C.planNormalize({v:2, days:[{date:MON, items:[{t:"a", s:"stuck"}, {t:"b", s:"亂寫"}]}]}).days[0].items.map(i => i.s).join() === "stuck,todo", "六種狀態以外的值變成未開始");
}

console.log("\n[3] 匯入前檢查");
{
  const meta = {a1:[], a2:["a1"], a3:["a2"]};
  const c = {today:MON, daily:C.dailyBlank(), done:id => id === "a0", ready:id => id === "a0", pre:id => meta[id] || [], title:id => id};
  const inc = {unknown:["zz"], days:[
    {date:"2026-12-06", co:[], items:[item("過去", "todo")]},
    {date:MON, co:[], items:[item("a1", "todo", "a1", 40), item("a2", "todo", "a2", 40), item("a2 再一次", "todo", "a2", 10), item("a0", "todo", "a0", 5)]},
    {date:"2026-12-08", co:[], items:[item("a3", "todo", "a3", 30)]},
    {date:SAT, co:[], items:[item("（選做）", "todo", "", 120)]}]};
  const r = C.planCheck(J(inc), c);
  ok(!r.errs.length && r.days.length === 3 && r.days[0].date === MON, "過去的日期不匯入");
  ok(r.warns.some(w => /zz/.test(w)), "不存在的任務 id 會提醒");
  ok(r.days[0].items.length === 3 && r.days[0].items[1].min === 50 && r.warns.some(w => /重複/.test(w)), "同一天重複的任務合併，時間加總");
  ok(!r.warns.some(w => /a2 的前置/.test(w)) && !r.warns.some(w => /a3 的前置/.test(w)), "前置排在前面（同一天或前一天）就不提醒");
  ok(r.warns.some(w => /12-07 .*超過這天可用的 75/.test(w)), "平日超過 75 分鐘會提醒");
  ok(!r.warns.some(w => /12-12.*超過/.test(w)), "假日自由安排不算超時");
  ok(r.warns.some(w => /a0.*已經完成/.test(w)), "已完成的任務會提醒（寫「複習」就不提醒）");
  const r2 = C.planCheck({unknown:[], days:[{date:MON, co:[], items:[item("a3", "todo", "a3", 10)]}]}, c);
  ok(r2.warns.some(w => /a3 的前置知識 a2/.test(w)), "前置沒學、也沒排在前面會提醒");
  const r3 = C.planCheck({unknown:[], days:[{date:"2026-12-01", co:[], items:[item("x", "todo")]}]}, c);
  ok(r3.errs.length === 1, "全部都是過去的日期：不能匯入");
}

console.log("\n[4] 按日期合併");
{
  const cur = C.planNormalize({v:2, week:{start:"2026-11-30", note:"上週"}, hist:[], days:[
    {date:"2026-12-05", items:[item("過去完成", "done"), item("過去沒做", "later")]},
    {date:MON, actual:30, note:"心得", items:[item("做到一半", "doing", "a1"), item("還沒開始", "todo", "a9"), item("卡住", "stuck")]},
    {date:"2026-12-10", items:[item("之後的", "todo")]}]});
  const chk = {warns:["x"], days:[{date:MON, co:["問 Mentor"], items:[item("a1 新寫法", "todo", "a1"), item("新的", "todo"), item("卡住", "todo")]}]};
  const m = C.planMerge(cur, J(chk), {mode:"day", note:"明天先補 a1"}, "2026-12-06");
  const d = C.planFind(m, MON);
  ok(JSON.stringify(C.planFind(m, "2026-12-05")) === JSON.stringify(C.planFind(cur, "2026-12-05")), "過去的日子完全不動");
  ok(d.items.map(i => i.t).join() === "做到一半,卡住,新的" && d.items[0].s === "doing" && d.items[1].s === "stuck", "有進度的項目保留，沒開始的換成新的，不會重複");
  ok(d.actual === 30 && d.note === "心得" && d.co[0] === "問 Mentor", "實際時間和心得保留，公司提醒更新");
  ok(C.planFind(m, "2026-12-10"), "單日規劃不會清掉之後的日子");
  ok(m.week.note === "上週" && m.note === "明天先補 a1" && m.hist[0].mode === "day" && m.hist[0].warn === 1, "單日不改本週方向；記下匯入紀錄");
  const w = C.planMerge(m, {warns:[], days:[{date:"2026-12-14", co:[], items:[item("下週", "todo")]}]}, {mode:"week", note:"下週方向"}, "2026-12-13");
  ok(w.week.start === "2026-12-14" && w.week.note === "下週方向", "一週模式更新本週方向");
  ok(C.planNormalize(J(cur)).days.length === 3, "合併不會改到原本的物件");
  const fresh = C.planMerge(null, {warns:[], days:[{date:MON, co:[], items:[item("a", "todo")]}]}, {mode:"day", note:""}, MON);
  ok(fresh.v === 2 && fresh.week && fresh.days.length === 1, "沒有計畫時直接建立");
  const big = C.planBlank(); for (let i = 0; i < 130; i++) C.planEnsureDay(big, C.memAdd("2026-01-01", i));
  ok(big.days.length === C.PLAN_KEEP_DAYS && big.start === C.memAdd("2026-01-01", 10), "最多保留 " + C.PLAN_KEEP_DAYS + " 天，先刪最舊的");
  const ob = C.planOpenBefore(cur, "2026-11-29", MON);
  ok(ob.length === 1 && ob[0].it.t === "過去沒做", "找出之前沒完成的項目（完成和休息的不算）");
}

console.log("\n[5] 公司紀錄與隱私");
{
  const L = C.coLogNormalize({[MON]:{did:"x".repeat(300), fb:"好", ev:["c8", "DROP TABLE", "v3"]}, "壞":{did:"a"}, "2026-12-08":{did:""}});
  ok(Object.keys(L).join() === MON && L[MON].did.length === C.CO_TEXT_MAX && L[MON].ev.join() === "c8,v3", "長度有上限、壞日期和空紀錄丟掉、任務 id 要合格式");
  const bad = (t, kind) => ok(C.privacyIssues(t).some(x => x.includes(kind)), "擋下" + kind + "：" + t.slice(0, 30));
  bad("PR 在 https://git.corp.example/ds/pull/12", "網址");
  bad("看 gitlab.company.com 的說明", "網址");
  bad("寄給 someone@company.com", "Email");
  bad("會員 12345678 的資料", "數字");
  bad("const a = 1", "程式碼");
  bad('<button class="x">', "程式碼");
  bad("password: abc", "密碼");
  ok(["完成按鈕元件盤點", "PR 說明要補測試步驟", "Mentor 說 12/24 前送審", "token 命名用 semantic", "v-model 的用法還不熟", "看了 3 個元件"].every(t => !C.privacyIssues(t).length), "一般的工作摘要不會被誤擋");
}

console.log("\n[6] AI 教練唯讀同步");
{
  const tk = C.coachNewToken(k => Array.from({length:k}, (_, i) => i * 10));
  ok(tk.length === 32 && /^[A-Za-z0-9_-]+$/.test(tk) && tk === C.coachNewToken(k => Array.from({length:k}, (_, i) => i * 10)), "金鑰：32 個 base64url 字元（同樣的亂數得到同樣的結果）");
  ok(C.coachNormalize({on:true, token:tk, co:true}).on && !C.coachNormalize({on:true, token:"abc"}).on && !C.coachNormalize(null).on && !C.coachNormalize({token:tk}).on, "沒有合格金鑰或沒打開就是關閉");
  ok(!C.coachNormalize({on:true, token:tk}).co, "工作紀錄文字預設不放");
  ok(C.coachText("看 https://x.example/pr/1") === "" && C.coachText("v-model 還不熟") === "v-model 還不熟" && C.coachText("x".repeat(300)).length === 200, "自由文字：有網址整段拿掉，太長截斷");
  ok(C.coachHtmlBase("https://fq-coach.me.workers.dev/") === "https://fq-coach.me.workers.dev" && C.coachHtmlBase("https://FQ.me.workers.dev/s/" + tk) === "https://fq.me.workers.dev" && C.coachHtmlBase(" https://a.b.dev?x=1 ") === "https://a.b.dev", "HTML 快照頁服務網址：去掉結尾、金鑰和查詢字串，只留網域");
  ok(["http://a.b.dev", "javascript:alert(1)", "https://localhost", "https://a.b.dev/x/y", "https://a\"b.dev", "", null].every(x => C.coachHtmlBase(x) === ""), "服務網址只接受 https 網域");
  ok(C.coachNormalize({on:true, token:tk, html:"https://x.workers.dev/"}).html === "https://x.workers.dev" && C.coachNormalize({on:true, token:tk, html:"http://x"}).html === "" && C.coachNormalize(null).html === "", "教練設定保存服務網址（不合格就清掉）");
  ok(C.coachLeaks('{"a":"https://x"}').length && C.coachLeaks('{"a":"me@x.com"}').length && C.coachLeaks('{"a":"mysecretcode"}', ["mysecretcode"]).length && !C.coachLeaks('{"a":"ok"}', ["mysecretcode", "abc"]).length, "外流檢查：網址、Email、密鑰");
}

console.log("\n[7] 行事曆：每天的時段、緩衝與每週時間預算");
{
  const d = C.dailyBlank();
  const b = C.dailyBudget(d, MON);
  ok(b.min === 75 && b.buf === 10 && b.plan === 65 && b.slot === "am" && !b.custom, "平日預設 75 分鐘、緩衝 10 分鐘，可排 65 分鐘");
  ok(C.dailyBudget(d, SAT).free && C.dailyBudget(d, SAT).buf === 0 && C.dailyBudget(d, SAT).plan === 0, "假日自由安排：沒有緩衝、不排必做");
  const old = C.dailyNormalize({min:60, slot:"pm", weekend:"free", over:{[MON]:30}});
  ok(old.min === 60 && old.slot === "pm" && old.over[MON] === 30 && old.buf === 10 && Object.keys(old.slotOver).length === 0, "舊存檔的設定照舊，補上預設緩衝");
  const c = C.dailyNormalize({min:75, buf:15, slotOver:{[MON]:"pm", "2026-12-08":"xx"}, bufOver:{[MON]:5, "2026-12-08":7}, timeOver:{[MON]:"06:30", "2026-12-08":"25:00"}});
  const bm = C.dailyBudget(c, MON);
  ok(bm.slot === "pm" && bm.time === "06:30" && bm.buf === 5 && bm.plan === 70 && bm.custom, "單一天可以改時段、開始時間和緩衝");
  ok(!c.slotOver["2026-12-08"] && !c.bufOver["2026-12-08"] && !c.timeOver["2026-12-08"] && C.dailyBudget(c, "2026-12-08").buf === 15, "不合法的單日設定不收，照平日設定");
  ok(C.dailyBudget(C.dailyNormalize({over:{[MON]:0}}), MON).buf === 0, "可用 0 分鐘的日子，緩衝也是 0");
  const p = C.planNormalize({v:2, days:[{date:MON, items:[item("a", "todo", "", 30), item("b", "done", "", 20)]}, {date:SAT, items:[item("選做", "todo", "", 40)]}, {date:"2026-12-09", rest:true, items:[]}]});
  p.days[0].items[1].act = 25;
  const W = C.planWeek(p, C.dailyBlank(), MON);
  ok(W.budget === 375 && W.buf === 50 && W.plan === 325 && W.scheduled === 50 && W.optional === 40 && W.remaining === 275 && W.actual === 25, "每週時間預算：可用、緩衝、已安排、剩餘、假日選做、實際");
  const r = C.planCheck({unknown:[], days:[{date:MON, co:[], items:[item("x", "todo", "", 75)]}]}, {today:MON, daily:C.dailyBlank(), done:() => false, ready:() => true, pre:() => [], title:id => id});
  ok(r.warns.some(w => /沒有留下 10 分鐘的彈性緩衝/.test(w)) && !r.warns.some(w => /超過這天可用/.test(w)), "排滿到吃掉緩衝會提醒（還沒超過可用時間）");
}

console.log("\n[8] 實際學習紀錄與向下相容");
{
  const it = C.planItemNorm({id:"c1", t:"讀 c1", min:30, s:"done", k:"practice", act:42, t0:"07:00", t1:"07:42", dif:4, quiz:"pass", work:"partial", res:"做完練功場", sr:"concept", memo:"flex 還不熟", m0:20, moved:"壞日期", future:1});
  ok(it.k === "practice" && it.act === 42 && it.t0 === "07:00" && it.t1 === "07:42" && it.dif === 4 && it.quiz === "pass" && it.work === "partial" && it.res && it.sr === "concept" && it.memo && it.m0 === 20, "項目保留預計／實際時間、開始結束、難度、成果、卡關原因和備註");
  ok(!("moved" in it) && C.planItemNorm({t:"x", k:"亂寫", dif:9, act:"abc", t0:"7點"}).k === undefined, "不合法的紀錄值不收");
  const old = C.planItemNorm({id:"c1", t:"x", min:10, done:true});
  ok(old.s === "done" && !("act" in old) && !("k" in old), "舊格式項目照樣能讀，不會多出假的紀錄");
  const d = C.planNormalize({v:2, days:[{date:MON, actual:40, items:[{t:"a", min:20, act:15}, {t:"b", min:20, act:10}]}]}).days[0];
  ok(C.planItemsActual(d) === 25 && C.planDayActual(d) === 40, "每日回報填的實際分鐘優先，沒填才用各項目加總");
  delete d.actual; ok(C.planDayActual(d) === 25, "沒有每日回報時用各項目的實際分鐘");
  const p = C.planNormalize({v:2, rev:[{at:"2026-12-07 08:00", d:MON, op:"move", t:"a", to:"2026-12-08"}, {op:""}], days:[{date:MON, orig:[{t:"a", min:20}, {t:""}], items:[{t:"a"}]}]});
  ok(p.rev.length === 1 && p.days[0].orig.length === 1, "修改紀錄和原計畫會正規化保存");
  ok(JSON.stringify(C.planNormalize(J(p))) === JSON.stringify(p), "新格式再正規化一次不會變");
}

console.log("\n[9] 滾動式調整：保留原計畫和修改紀錄");
{
  const p = C.planMerge(null, {warns:[], days:[{date:MON, co:[], items:[item("a", "todo", "a1", 30), item("b", "todo", "", 20)]}]}, {mode:"day", note:"", ts:"2026-12-06 21:00"}, "2026-12-06");
  ok(p.days[0].orig.map(o => o.t).join() === "a,b", "第一次匯入就記下原計畫");
  ok(C.planMove(p, MON, 0, "2026-12-08", "t1") === "", "移到別天");
  const md = C.planFind(p, MON), nd = C.planFind(p, "2026-12-08");
  ok(md.items[0].moved === "2026-12-08" && md.items[0].s === "later" && nd.items[0].t === "a" && nd.items[0].from === MON && nd.items[0].s === "todo", "原本那筆留著（延後、註明移到哪天），新的那天多一筆");
  ok(C.planDayMin(md) === 20 && C.planOpenBefore(p, MON, "2026-12-08").every(x => !x.it.moved), "移走的項目不算時間，也不會再被當成沒完成");
  ok(p.rev[0].op === "move" && p.rev[0].to === "2026-12-08", "記下修改紀錄");
  ok(C.planMove(p, MON, 0, "2026-12-09", "t") !== "" && C.planMove(p, MON, 1, MON, "t") !== "", "已經移過的、移到同一天的不行");
  ok(C.planAddItem(p, MON, {t:"補複習", min:15, k:"review"}, "t2") === "" && md.items[2].add && md.items[2].k === "review", "手動新增項目");
  ok(C.planDelItem(p, MON, 2, "t3") === "" && md.items.length === 2 && p.rev[0].op === "del", "刪除沒開始、沒紀錄的項目並留紀錄");
  md.items[1].act = 5;
  ok(C.planDelItem(p, MON, 1, "t") !== "", "有紀錄的項目不能刪");
  C.planEditMin(p, MON, 1, 35, "t4");
  ok(md.items[1].min === 35 && md.items[1].m0 === 20 && p.rev[0].op === "min" && p.rev[0].from === 20 && p.rev[0].n === 35, "改預計時間會留原本的分鐘數");
  ok(md.orig.map(o => o.t + o.min).join() === "a30,b20", "原計畫不會被調整覆蓋");
  const m2 = C.planMerge(p, {warns:[], days:[{date:MON, co:[], items:[item("c", "todo", "", 25)]}, {date:"2026-12-08", co:[], items:[item("d", "todo", "", 10)]}]}, {mode:"day", note:"", ts:"t5"}, MON);
  const d2 = C.planFind(m2, MON), e2 = C.planFind(m2, "2026-12-08");
  ok(d2.items.some(i => i.moved) && d2.items.some(i => i.t === "b" && i.act === 5) && d2.orig.map(o => o.t).join() === "a,b", "重新匯入時移走的、有實際時間的項目都保留，原計畫不變");
  ok(!e2.items.some(i => i.t === "a") && m2.rev.some(r => r.op === "replace" && /a/.test(r.t)), "被換掉的未開始項目記在修改紀錄裡");
}

console.log("\n[10] 學習統計");
{
  const p = C.planNormalize({v:2, days:[
    {date:MON, items:[{id:"c1", t:"讀 c1", min:30, s:"done", act:40}, {t:"到期複習", min:10, s:"done"}, {id:"h6", t:"Git 實作", min:20, s:"stuck", sr:"env", dif:5}]},
    {date:"2026-12-08", items:[{t:"練功場", min:30, s:"todo"}, {t:"移走的", min:30, s:"later", moved:"2026-12-09"}]},
    {date:"2026-12-09", rest:true, items:[]},
    {date:"2026-12-20", items:[{t:"下週", min:30, s:"done", act:30}]}]});
  const area = id => ({c1:"版面花園", h6:"協作王城"})[id] || "其他";
  const S = C.planStats(p, MON, "2026-12-13", {today:"2026-12-10", area});
  ok(S.est === 90 && S.act === 40 && S.items === 4 && S.done === 2 && S.rate === 50, "預計 vs 實際、完成率");
  ok(S.byArea["版面花園"] === 40 && S.byArea["複習"] === 10 && !S.byArea["協作王城"], "各知識領域的時間（沒做的不算）");
  ok(S.byKind.new === 40 && S.byKind.review === 10 && S.estUsed === 1 && S.timed === 1, "新知識／複習分布；沒記實際時間的完成項目用預計補");
  ok(S.open["環境或工具問題"] === 1 && S.open["未開始（沒填原因）"] === 1 && S.openN === 2 && S.stuck.env === 1, "未完成原因（有填用原因，沒填用狀態）");
  ok(S.rest === 1 && S.moved === 1 && S.dif === 5, "休息日、移走的項目、平均難度");
  ok(C.planKind({t:"做練功場"}) === "practice" && C.planKind({t:"錯題複習"}) === "review" && C.planKind({id:"c1", t:"讀課程"}) === "new" && C.planKind({t:"讀課程", k:"practice"}) === "practice", "類型：有填用填的，沒填依名稱判斷");
  const rg = C.statRange("month", "2026-02-14"), rw = C.statRange("week", "2026-12-10");
  ok(rg.from === "2026-02-01" && rg.to === "2026-02-28" && rw.from === MON && rw.to === SUN && C.statRange("day", MON).to === MON, "日／週／月的日期範圍");
  const M = C.memSnapDelta({"2026-12-01":{avg:1.5, n:10, dist:[]}, "2026-12-08":{avg:2, n:12, dist:[]}, "2026-12-20":{avg:3, n:14, dist:[]}}, MON, SUN);
  ok(M.avg0 === 1.5 && M.avg1 === 2 && M.delta === 0.5 && C.memSnapDelta({}, MON, SUN) === null, "熟練度變化：期間前最後一筆 → 期間內最後一筆");
  const A = C.coStats(C.coLogNormalize({[MON]:{did:"x", min:240}, "2026-12-08":{min:"abc", did:"y"}, "2026-12-20":{min:60}}), MON, SUN);
  ok(A.min === 240 && A.days === 1 && A.logs === 2, "A 軌公司訓練時間分開統計");
  ok(C.coLogNormalize({[MON]:{min:30}})[MON].min === 30 && C.coLogNormalize({[MON]:{min:9999}})[MON].min === 720, "只有分鐘數的公司紀錄也保留，最多 720 分鐘");
}

console.log("\n[11] A 軌公司訓練：彈性管理");
{
  const ct = C.coTrainNormalize({items:{"m1-git":{s:"wait", plan:"2026-12-20", note:"等 Mentor 排時間"}, "壞":{s:"ok"}, "m1-pr":{s:"亂寫"}}, hist:"x"});
  ok(ct.items["m1-git"].s === "wait" && ct.items["m1-git"].plan === "2026-12-20" && !ct.items["壞"] && !ct.items["m1-pr"] && Array.isArray(ct.hist), "正規化：狀態、日期、備註；壞資料丟掉");
  ok(C.coTrainRec(ct, "m1-env").s === "none" && C.coTrainNormalize(null).items && Object.keys(C.CO_TRAIN_STATUS).join() === "none,wait,set,doing,check,ok", "沒記錄就是「尚未安排」；六種狀態");
  ok(C.coTrainSet(ct, "m1-env", {s:"set", plan:"2026-12-15"}, "2026-12-07 09:00") && ct.hist[0].id === "m1-env" && ct.hist[0].plan === "2026-12-15", "改狀態或日期會留歷史");
  ok(!C.coTrainSet(ct, "m1-env", {note:"只改備註"}, "t") && ct.items["m1-env"].note === "只改備註" && ct.hist.length === 1, "只改備註不另外留歷史");
  C.coTrainSet(ct, "m1-env", {s:"none", plan:"", note:""}, "t"); ok(!ct.items["m1-env"], "全部清掉就回到預設");
  const risk = C.coTrainRisk("2026-12-03", {s:"none"}, false, MON);
  ok(risk.length === 1 && /12\/03.*已過.*尚未安排.*原定日期保留/.test(risk[0]), "原定驗收日已過、還沒安排：保留原定日期並提醒確認時程與風險");
  ok(/已過、還在執行/.test(C.coTrainRisk("2026-12-03", {s:"doing"}, false, MON)[0]) && !C.coTrainRisk("2026-12-03", {s:"check"}, false, MON).length, "已過但在執行中也提醒；待驗收不重複提醒");
  ok(C.coTrainRisk("2026-12-14", {s:"set", plan:"2026-12-20"}, false, MON).some(t => /晚於原定驗收日/.test(t)), "預計執行日晚於原定驗收日會提醒");
  ok(C.coTrainRisk("2026-12-10", {s:"wait"}, false, MON).some(t => /剩 3 天/.test(t)), "一週內要驗收但還沒安排會提醒");
  ok(!C.coTrainRisk("2026-12-03", {s:"none"}, true, MON).length && !C.coTrainRisk("2026-12-03", {s:"ok"}, false, MON).length, "已經正式驗收或已驗收就不提醒");
  const ms = [{id:"m1", date:"2026-12-03", items:[{id:"m1-git", q:["h6", "h7", "x1"]}, {id:"m1-pr", q:["g4"]}]}];
  const blk = C.coTrainBlocked(ms, ct, id => id !== "x1");
  ok(blk.h6 === "m1-git" && blk.h7 && !blk.x1 && !blk.g4, "等待 Mentor 的公司實務任務不會自動轉入 B 軌（只擋公司實務支線）");
  const chk = C.planCheck({unknown:[], days:[{date:MON, co:[], items:[item("Git", "todo", "h6", 20)]}]}, {today:MON, daily:C.dailyBlank(), done:() => false, ready:() => true, pre:() => [], title:id => id, blocked:id => !!blk[id]});
  ok(chk.warns.some(w => /等待 Mentor 安排的公司實務/.test(w)), "匯入時排到等待 Mentor 的公司實務會提醒");
}

console.log("\n[12] 計畫項目依實際進度自動更新");
{
  const TUE = "2026-12-08";
  const mk = () => ({v:2, days:[
    {date:"2026-11-20", items:[item("讀 c1 課程並通過小測驗", "todo", "c1")]},
    {date:MON, items:[item("讀 c2 課程並通過小測驗", "todo", "c2"), item("到期複習", "todo"), item("c3 練功場實作", "todo", "c3"), item("卡住的", "stuck", "c4")]},
    {date:TUE, items:[item("c5 練功場實作", "todo", "c5"), Object.assign(item("Auto Layout 對照", "todo", "c6"), {k:"new"}), item("到期複習", "todo")]},
    {date:"2026-12-09", items:[item("明天的", "todo", "c7")]}
  ]});
  const done = {c3:1, c7:1, c4:1}, quiz = {c1:1, c2:1, c5:1, c6:1};
  const env = {now:TUE, done:id => !!done[id], quiz:id => !!quiz[id], reviewed:d => d === MON};
  const p = mk(), r = C.planAutoSync(p, [], env);
  const st = (d, i) => p.days.find(x => x.date === d).items[i].s;
  ok(st(MON, 0) === "done" && p.days[1].items[0].done === true, "讀課程的項目：小測驗通過就自動完成（done 也跟著更新）");
  ok(st(MON, 2) === "done", "實作項目：任務完成才自動完成");
  ok(st(TUE, 0) === "doing", "今天的實作項目：小測驗通過但任務還沒完成 → 進行中");
  ok(st(TUE, 1) === "done", "k:new 的項目小測驗通過就算完成");
  ok(st(MON, 1) === "done" && st(TUE, 2) === "todo", "複習項目：那天的到期複習做完才完成");
  ok(st(MON, 3) === "stuck", "手動標成卡關的不動");
  ok(st("2026-12-09", 0) === "todo" && st("2026-11-20", 0) === "todo", "未來的日子和 7 天以前的不動");
  ok(r.changed === 5 && r.seen.length === 5, "回傳改了幾項和自動改過的紀錄");
  ok(C.planAutoSync(p, r.seen, env).changed === 0, "再跑一次不會重複改");
  C.planSetStatus(p.days[1].items[0], "todo");
  ok(C.planAutoSync(p, r.seen, env).changed === 0 && st(MON, 0) === "todo", "自動改過、又被手動改回去：不再自動改");
  const q = mk(); q.days[1].items[0].moved = "2026-12-09";
  ok(C.planAutoSync(q, [], env).changed === 4 && q.days[1].items[0].s === "todo", "已經移到別天的項目不動");
  ok(C.planAutoSync(null, null, env).changed === 0, "沒有計畫也不會出錯");
  const a = {v:2, days:[{date:MON, items:[Object.assign(item("補複習", "todo"), {add:true}), item("額外複習 CSS", "todo")]}]};
  ok(C.planAutoSync(a, [], env).changed === 0, "自己手動新增的項目、不是到期複習的複習項目都不自動改");
}

console.log("\n[13] AI 收件匣（Claude 每日排程寫回）");
{
  const K = "A".repeat(32);
  const c = C.coachNormalize({on:true, token:K, inbox:K, inSeen:"2026-12-08T13:00:00Z", aiNote:{at:"2026-12-08T13:00:00Z", text:"x".repeat(900), n:3, warn:1}});
  ok(c.inbox === K && c.inSeen === "2026-12-08T13:00:00Z" && c.aiNote.n === 3 && c.aiNote.text.length === 600, "收件匣金鑰、最後匯入時間、AI 摘要都保留（摘要最多 600 字）");
  ok(!("inbox" in C.coachNormalize({inbox:"短", aiNote:"壞"})) && !("aiNote" in C.coachNormalize({inbox:"短", aiNote:"壞"})), "金鑰格式不對、摘要壞掉就不收");
  ok(!("inbox" in C.coachBlank()) && !("inSeen" in C.coachNormalize(null)), "預設沒有收件匣（舊存檔的形狀不變）");
  const plan = {mode:"day", note:"明天先補前置", report:"這週進度剛好，12/14 前先把 Patron WK 操作排進上班時間。", days:[{date:"2026-12-09", items:[{id:"", t:"到期複習", min:10, k:"review"}]}]};
  const R = C.coachInboxRead({fields:{json:{stringValue:JSON.stringify(plan)}, at:{stringValue:"2026-12-08T13:30:00Z"}, by:{stringValue:"claude"}}});
  ok(R.source === "Claude", "收件匣辨識 Claude 排程來源");
  ok(R.at === "2026-12-08T13:30:00Z" && /^```json\n/.test(R.text) && R.report.indexOf("Patron") > 0, "讀得出時間、計畫（包成 ```json 給 gptParse）和給學習者的一段話");
  ok(C.coachInboxRead({fields:{json:{stringValue:"{壞掉"}, at:{stringValue:"t1"}}}).err && C.coachInboxRead({fields:{json:{stringValue:"{壞掉"}, at:{stringValue:"t1"}}}).at === "t1", "JSON 壞掉：回報錯誤，但記下時間戳（同一份不會一直重試）");
  ok(C.coachInboxRead({}).err && C.coachInboxRead(null).err, "空的收件匣");
  ok(/^\d\d\/\d\d \d\d:\d\d$/.test(C.coachLocalAt("2026-12-08T10:16:00Z")) && C.coachLocalAt("壞掉") === "", "AI 寫回的時間用本地時區顯示（壞掉的時間不會出錯）");
  ok(C.coachLeaks('{"a":"' + K + '"}', [K]).indexOf("密鑰") >= 0, "收件匣金鑰出現在快照裡會被擋下");
}

console.log("\n" + n + " 項，" + (fails ? fails + " 項失敗" : "全部通過"));
process.exit(fails ? 1 : 0);
