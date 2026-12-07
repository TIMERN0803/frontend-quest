/* 雙軌學習與滾動式排程的單元測試（不需要瀏覽器）：node tests/daily-unit.cjs
   測試：B 軌每日可用時間（平日、假日、單日調整）、下一次可用時間、舊版計畫遷移、匯入前檢查、
   按日期合併（保留過去與有進度的項目）、公司紀錄正規化、隱私檢查。 */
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

console.log("\n" + n + " 項，" + (fails ? fails + " 項失敗" : "全部通過"));
process.exit(fails ? 1 : 0);
