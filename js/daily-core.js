/* 雙軌學習與滾動式排程的規則（不碰畫面）。要在 memory-core.js 之後、state.js 之前載入。
   A 軌：公司新人訓練。上班時間進行，依公司驗收日和 Mentor 指示。每天的工作紀錄存在 st.coLog，
         不算進個人額外學習時間。
   B 軌：個人前端學習。平日上班前為主、下班後彈性；每天的可用時間存在 st.daily，
         跟複習方式（st.mem.settings.mode）分開設定。
   存檔欄位（都在 frontend-quest-log-v1 裡）：
     daily  {min:0|30|60|75|90, slot:"am"|"pm"|"flex", weekend:"free"|"plan", over:{日期: 分鐘},
             buf:彈性緩衝分鐘, slotOver:{日期: 時段}, bufOver:{日期: 緩衝分鐘}, timeOver:{日期: "HH:MM" 開始時間}}
            （行事曆：每天可以個別調整可用時間、時段、開始時間和緩衝；沒調整的日子照平日設定）
     coLog  {日期: {did, issue, fb, next, ev:[任務id], min, at}}   只放必要、去識別化的短句；min 是當天公司訓練的分鐘數（A 軌，跟 B 軌分開統計）
     coTrain {items:{驗收項目id: {s, plan, act, note, at}}, hist:[{at, id, s, plan, act}]}
            A 軌公司訓練的「執行狀態」：s 是 none 尚未安排、wait 等待 Mentor、set 已安排、doing 進行中、check 待驗收、ok 已驗收；
            plan 是 Mentor 安排的預計執行日期，act 是實際執行日期，note 是 Mentor 安排備註。
            公司原定驗收日期（plan.js 的 MILESTONES）和正式驗收（st.accept，要寫 Mentor）都不會被改到，三者分開記錄。
     gpt    v2：{v:2, at, start, note, week:{start, note}, days:[…], hist:[…]}
            days[]：{date, focus, rest, actual, note, co:[公司訓練事項], orig:[{id, t, min}], items:[{id, t, min, s, done, why, from, …}]}
            orig 是這天第一次排進來的原計畫（之後滾動調整也不會改），方便對照原計畫和實際做了什麼。
            item 的學習紀錄（都可以不填）：k 類型（new 新知識、review 複習、practice 實作）、act 實際分鐘、t0／t1 開始和結束時間（HH:MM）、
            dif 難度 1–5、quiz／work 小測驗與實作成果（pass、partial、fail）、res 成果短句、sr 卡關原因、memo 備註、
            moved 已經移到哪一天（原本那筆留著當紀錄）、m0 修改前的預計分鐘、add 手動新增。
            rev[]：修改紀錄 {at, d, op, t, to, n}（op：replace 重新匯入換掉的未開始項目、move 移到別天、add 新增、del 刪除、min 改預計時間），最多 200 筆
            s 是狀態：todo 未開始、doing 進行中、done 完成、stuck 卡關、later 延後、rest 休息；
            done 跟著 s 走（s === "done"），舊版網站只認得 done，所以兩個都存。
            hist[]：每次匯入的紀錄 {at, mode, from, to, n, note, warn}
   舊版 st.gpt（{at, start, note, days:[{date, focus, items:[{id, t, min, done}]}]}）載入時直接轉成 v2，
   日期、項目和完成狀態都保留。 */
"use strict";

var DAILY_MIN_OPTS = [0, 30, 60, 75, 90];
var DAILY_SLOTS = {am:"上班前", pm:"下班後", flex:"上班前或下班後（彈性）"};
var PLAN_STATUS = {todo:"未開始", doing:"進行中", done:"完成", stuck:"卡關", later:"延後", rest:"休息"};
var PLAN_STATUS_KEYS = ["todo", "doing", "done", "stuck", "later", "rest"];
var PLAN_KEEP_DAYS = 120;   // 計畫最多保留幾天（舊的先刪）
var PLAN_HIST_MAX = 30;     // 匯入紀錄最多幾筆
var PLAN_DAY_ITEMS = 12;
var CO_TEXT_MAX = 200;      // 公司紀錄每一欄的字數上限
var CO_KEEP = 120;          // 公司紀錄最多保留幾天
var DAILY_BUF_OPTS = [0, 5, 10, 15, 20, 30];
var DAILY_BUF_DEFAULT = 10; // 每天保留的彈性緩衝（分鐘），排課時從可用時間扣掉
var PLAN_REV_MAX = 200;     // 計畫修改紀錄最多幾筆
var PLAN_KINDS = {"new":"新知識", review:"複習", practice:"實作"};
var PLAN_KIND_KEYS = ["new", "review", "practice"];
var PLAN_RESULTS = {pass:"通過", partial:"部分完成", fail:"未通過"};
var PLAN_DIFF = ["", "很簡單", "簡單", "普通", "有點難", "很難"];
var STUCK_REASONS = {time:"時間不夠", concept:"觀念不懂", env:"環境或工具問題", mentor:"等待 Mentor／公司資源", tired:"太累或身體狀況", prio:"優先順序改變", other:"其他"};
var STUCK_KEYS = ["time", "concept", "env", "mentor", "tired", "prio", "other"];
var CO_TRAIN_STATUS = {none:"尚未安排", wait:"等待 Mentor", set:"已安排", doing:"進行中", check:"待驗收", ok:"已驗收"};
var CO_TRAIN_KEYS = ["none", "wait", "set", "doing", "check", "ok"];
var CO_TRAIN_HIST = 200;

function dcObj(x){ return !!x && typeof x === "object" && !Array.isArray(x); }
function dcStr(x, n){ return typeof x === "string" ? x.trim().slice(0, n) : ""; }
function dcMin(x){ var n = Math.round(+x); return isFinite(n) ? Math.max(0, Math.min(240, n)) : 0; }
function dcTime(x){ return typeof x === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(x); }
function dcClone(x){ return JSON.parse(JSON.stringify(x)); }
function dcMd(d){ return d.slice(5).replace("-", "/"); }
/* 只留最近 n 天、值合格的日期對照表 */
function dcDateMap(x, ok, n){ var o = {}; if (dcObj(x)) Object.keys(x).sort().slice(-(n || 60)).forEach(function(k){ if (memIsDate(k) && ok(x[k])) o[k] = x[k]; }); return o; }

/* ---------- B 軌：每天可用時間 ---------- */
function dailyBlank(){ return {min:75, slot:"am", weekend:"free", over:{}, buf:DAILY_BUF_DEFAULT, slotOver:{}, bufOver:{}, timeOver:{}}; }
function dailyNormalize(x){
  var d = dailyBlank(); if (!dcObj(x)) return d;
  if (DAILY_MIN_OPTS.indexOf(+x.min) >= 0) d.min = +x.min;
  if (DAILY_SLOTS[x.slot]) d.slot = x.slot;
  if (x.weekend === "free" || x.weekend === "plan") d.weekend = x.weekend;
  if (dcObj(x.over)) Object.keys(x.over).sort().slice(-60).forEach(function(k){ var v = +x.over[k]; if (memIsDate(k) && DAILY_MIN_OPTS.indexOf(v) >= 0) d.over[k] = v; });
  if (x.buf != null && DAILY_BUF_OPTS.indexOf(+x.buf) >= 0) d.buf = +x.buf;   // 舊存檔沒有：用預設的緩衝
  d.slotOver = dcDateMap(x.slotOver, function(v){ return !!DAILY_SLOTS[v]; });
  d.bufOver = dcDateMap(x.bufOver, function(v){ return DAILY_BUF_OPTS.indexOf(v) >= 0; });
  d.timeOver = dcDateMap(x.timeOver, dcTime);
  return d;
}
function dcWeekend(date){ var w = memParse(date).getDay(); return w === 0 || w === 6; }
/* 那一天 B 軌可以用的分鐘數。free：假日自由安排，不排必做的課 */
/* 週六、週日的學習時間分開設定（存在 learningV2.budget.wk，舊版網站不認得 daily 的新欄位）。
   wk 是 {sat, sun}：0 不學習（假日自由）、null 和平日一樣、30/60/90/120 分鐘；舊格式的一個數字代表兩天一樣。
   daily.weekend 是 "free" 時（舊版網站也能設）兩天都不學習。
   wk 沒傳時問 dailyWkHook（網站在 main.js 設定：只對目前存檔的 daily 回答）；沒有就照平日時間。 */
var dailyWkHook = null;
var DAILY_WK_OPTS = [30, 60, 90, 120];
function dailyWkOf(wk, date){
  if (wk == null) return null;
  var v = typeof wk === "object" ? wk[memParse(date).getDay() === 6 ? "sat" : "sun"] : wk;
  return v === 0 || DAILY_WK_OPTS.indexOf(v) >= 0 ? v : null;
}
function dailyBudget(daily, date, wk){
  daily = daily || dailyBlank();
  if (wk === undefined) wk = typeof dailyWkHook === "function" ? dailyWkHook(daily) : null;
  var r, wv = dcWeekend(date) ? dailyWkOf(wk, date) : null;
  if (daily.over && daily.over.hasOwnProperty(date)) r = {min:daily.over[date], free:false, set:true};
  else if (dcWeekend(date) && (daily.weekend === "free" || wv === 0)) r = {min:0, free:true};
  else if (wv) r = {min:wv, free:false, wk:true};
  else r = {min:daily.min, free:false};
  /* 行事曆：這天的時段、開始時間、緩衝。plan 是扣掉緩衝之後可以排課的分鐘數 */
  var buf = daily.bufOver && daily.bufOver.hasOwnProperty(date) ? daily.bufOver[date] : (daily.buf == null ? DAILY_BUF_DEFAULT : daily.buf);
  r.slot = (daily.slotOver && daily.slotOver[date]) || daily.slot || "am";
  r.time = (daily.timeOver && daily.timeOver[date]) || "";
  r.buf = Math.min(buf, r.min);
  r.plan = r.min - r.buf;
  r.custom = !!(r.set || (daily.slotOver && daily.slotOver[date]) || r.time || (daily.bufOver && daily.bufOver.hasOwnProperty(date)));
  return r;
}
/* 從 from 開始，下一個有排 B 軌時間的日子 */
function dailyNextAvail(daily, from){
  for (var i = 0; i < 21; i++){ var d = memAdd(from, i), b = dailyBudget(daily, d); if (b.min > 0) return {date:d, min:b.min}; }
  return null;
}

/* ---------- 計畫的資料格式與遷移 ---------- */
function planSetStatus(it, s){ it.s = PLAN_STATUS[s] ? s : "todo"; it.done = it.s === "done"; return it; }
function planItemNorm(it){
  if (!dcObj(it)) return null;
  var t = dcStr(String(it.t == null ? "" : it.t), 80); if (!t) return null;
  var s = PLAN_STATUS[it.s] ? it.s : (it.done === true ? "done" : "todo");
  var o = {id:typeof it.id === "string" ? it.id.trim().slice(0, 12) : "", t:t, min:dcMin(it.min)};
  planSetStatus(o, s);
  if (it.why) o.why = dcStr(String(it.why), 120);
  if (memIsDate(it.from)) o.from = it.from;
  /* 實際學習紀錄（都可以不填） */
  if (PLAN_KINDS[it.k]) o.k = it.k;
  if (it.act != null && it.act !== "" && isFinite(+it.act)) o.act = Math.max(0, Math.min(600, Math.round(+it.act)));
  if (dcTime(it.t0)) o.t0 = it.t0;
  if (dcTime(it.t1)) o.t1 = it.t1;
  var df = Math.round(+it.dif); if (df >= 1 && df <= 5) o.dif = df;
  if (PLAN_RESULTS[it.quiz]) o.quiz = it.quiz;
  if (PLAN_RESULTS[it.work]) o.work = it.work;
  if (it.res) o.res = dcStr(String(it.res), CO_TEXT_MAX);
  if (STUCK_REASONS[it.sr]) o.sr = it.sr;
  if (it.memo) o.memo = dcStr(String(it.memo), CO_TEXT_MAX);
  if (memIsDate(it.moved)) o.moved = it.moved;
  if (it.m0 != null && it.m0 !== "" && isFinite(+it.m0)) o.m0 = dcMin(it.m0);
  if (it.add === true) o.add = true;
  return o;
}
function planOrigNorm(list){
  return (Array.isArray(list) ? list : []).map(function(x){
    if (!dcObj(x)) return null; var t = dcStr(String(x.t == null ? "" : x.t), 80); if (!t) return null;
    return {id:typeof x.id === "string" ? x.id.trim().slice(0, 12) : "", t:t, min:dcMin(x.min)};
  }).filter(Boolean).slice(0, PLAN_DAY_ITEMS + 3);
}
function planOrigOf(items){ return planOrigNorm(items.filter(function(it){ return !it.moved; })); }
function planDayNorm(d){
  if (!dcObj(d) || !memIsDate(d.date)) return null;
  var o = {date:d.date, focus:dcStr(String(d.focus || ""), 60), co:[], items:(Array.isArray(d.items) ? d.items : []).map(planItemNorm).filter(Boolean).slice(0, PLAN_DAY_ITEMS + 3)};
  if (Array.isArray(d.co)) o.co = d.co.map(function(s){ return dcStr(String(s == null ? "" : s), 80); }).filter(Boolean).slice(0, 6);
  if (d.rest === true) o.rest = true;
  if (d.actual != null && d.actual !== "" && isFinite(+d.actual)) o.actual = Math.max(0, Math.min(600, Math.round(+d.actual)));
  if (d.note) o.note = dcStr(String(d.note), CO_TEXT_MAX);
  if (Array.isArray(d.orig)) o.orig = planOrigNorm(d.orig);
  return o;
}
function planRevNorm(list){
  return (Array.isArray(list) ? list : []).filter(dcObj).map(function(r){
    var o = {at:dcStr(String(r.at || ""), 25), d:memIsDate(r.d) ? r.d : "", op:dcStr(String(r.op || ""), 12), t:dcStr(String(r.t == null ? "" : r.t), 160)};
    if (memIsDate(r.to)) o.to = r.to;
    if (r.n != null && isFinite(+r.n)) o.n = Math.round(+r.n);
    if (r.from != null && isFinite(+r.from)) o.from = Math.round(+r.from);
    return o;
  }).filter(function(r){ return r.op; }).slice(0, PLAN_REV_MAX);
}
function planNormalize(x){
  if (!dcObj(x)) return null;
  var by = {};
  (Array.isArray(x.days) ? x.days : []).map(planDayNorm).filter(Boolean).forEach(function(d){ by[d.date] = d; });   // 同一天只留最後一份
  var days = Object.keys(by).sort().map(function(k){ return by[k]; }).slice(-PLAN_KEEP_DAYS);
  var p = {};
  Object.keys(x).forEach(function(k){ p[k] = x[k]; });   // 不認得的欄位原樣保留
  p.v = 2;
  p.at = memIsDate(x.at) ? x.at : "";
  p.note = dcStr(String(x.note || ""), 400);
  p.days = days;
  p.start = days.length ? days[0].date : "";
  if (dcObj(x.week) && memIsDate(x.week.start)) p.week = {start:x.week.start, note:dcStr(String(x.week.note || ""), 400)};
  else if (x.v !== 2 && days.length) p.week = {start:memIsDate(x.start) ? x.start : days[0].date, note:p.note};   // v1：整份計畫就是那一週的方向
  else p.week = null;
  var hist = Array.isArray(x.hist) ? x.hist.filter(dcObj).slice(0, PLAN_HIST_MAX) : [];
  if (x.v !== 2 && days.length && !hist.length) hist = [{at:p.at || days[0].date, mode:"week", from:days[0].date, to:days[days.length - 1].date, n:days.length, note:p.note.slice(0, 120), warn:0, migrated:true}];
  p.hist = hist;
  if (Array.isArray(x.rev)) p.rev = planRevNorm(x.rev);
  if (!days.length && !hist.length) return null;
  return p;
}
function planBlank(){ return {v:2, at:"", start:"", note:"", week:null, days:[], hist:[]}; }
function planFind(p, date){ if (!p) return null; for (var i = 0; i < p.days.length; i++) if (p.days[i].date === date) return p.days[i]; return null; }
/* 沒有這一天就新增一天（回報實際時間、休息日用） */
function planEnsureDay(p, date){
  var d = planFind(p, date); if (d) return d;
  d = {date:date, focus:"", co:[], items:[]}; p.days.push(d);
  p.days.sort(function(a, b){ return a.date < b.date ? -1 : 1; });
  if (p.days.length > PLAN_KEEP_DAYS) p.days = p.days.slice(-PLAN_KEEP_DAYS);
  p.start = p.days[0].date;
  return d;
}
function planDayMin(d){ return d.items.reduce(function(a, it){ return a + (it.s === "rest" || it.moved ? 0 : it.min); }, 0); }
/* 這天實際學了幾分鐘：每日回報填的總分鐘優先，沒填就用各項目的實際分鐘加總 */
function planItemsActual(d){ var n = 0, has = false; (d ? d.items : []).forEach(function(it){ if (it.act != null){ n += it.act; has = true; } }); return has ? n : null; }
function planDayActual(d){ if (!d) return 0; if (d.actual != null) return d.actual; var n = planItemsActual(d); return n == null ? 0 : n; }
/* 某段日期以前還沒結束的項目（未開始、進行中、卡關、延後） */
function planOpenBefore(p, from, to){
  var out = [];
  (p ? p.days : []).forEach(function(d){
    if (d.date < from || d.date >= to || d.rest) return;
    d.items.forEach(function(it){ if (it.s !== "done" && it.s !== "rest" && !it.moved) out.push({date:d.date, it:it}); });
  });
  return out;
}

/* ---------- 匯入前檢查 ----------
   inc：gptParse 的結果 {mode, note, days, unknown:[]}
   ctx：{today, daily, done(id), ready(id) 已經學過（完成或小測驗通過）, pre(id) 前置任務 id, title(id)}
   回傳 {errs, warns, days}：errs 有內容就不能匯入；warns 只是提醒，確認後可以匯入 */
function planCheck(inc, ctx){
  var errs = [], warns = [], days = [];
  (inc.unknown || []).forEach(function(id){ warns.push("任務 id「" + id + "」不存在，已改成一般待辦"); });
  inc.days.forEach(function(d){
    if (d.date < ctx.today){ warns.push(d.date + " 已經過了：這天保留原本的計畫和完成紀錄，不會被覆蓋"); return; }
    var seen = {};
    d.items = d.items.filter(function(it){
      var key = it.id || ("t:" + it.t);
      if (seen[key]){ seen[key].min = Math.min(240, seen[key].min + it.min); warns.push(d.date.slice(5) + " 重複的項目「" + it.t + "」已合併成一項"); return false; }
      seen[key] = it; return true;
    });
    days.push(d);
  });
  if (!days.length) errs.push("沒有今天（" + ctx.today + "）或之後的日期可以匯入。已經過去的日子不會被覆蓋。");
  var order = {};
  days.forEach(function(d, di){ d.items.forEach(function(it, ii){ if (it.id && !order.hasOwnProperty(it.id)) order[it.id] = di * 100 + ii; }); });
  var multi = {};
  days.forEach(function(d, di){
    d.items.forEach(function(it, ii){
      if (!it.id) return;
      multi[it.id] = (multi[it.id] || 0) + 1;
      if (ctx.done(it.id) && !/複習|驗收|回顧|解釋|review/i.test(it.t)) warns.push(d.date.slice(5) + " " + it.id + "「" + ctx.title(it.id) + "」已經完成了；如果是要複習，項目名稱寫上「複習」");
      var miss = ctx.pre(it.id).filter(function(p){ return !ctx.ready(p) && !(order.hasOwnProperty(p) && order[p] < di * 100 + ii); });
      if (miss.length) warns.push(d.date.slice(5) + " " + it.id + " 的前置知識 " + miss.join("、") + " 還沒學，也沒有排在它前面");
      if (ctx.blocked && ctx.blocked(it.id)) warns.push(d.date.slice(5) + " " + it.id + "「" + ctx.title(it.id) + "」是等待 Mentor 安排的公司實務，不會自動轉成個人學習；確定要在個人時間先預習再匯入");
    });
    var b = dailyBudget(ctx.daily, d.date), sum = d.rest ? 0 : planDayMin(d);
    if (!b.free && sum > b.min + 5) warns.push(d.date.slice(5) + " 個人學習排了 " + sum + " 分鐘，超過這天可用的 " + b.min + " 分鐘");
    else if (!b.free && b.buf && sum > b.plan + 5) warns.push(d.date.slice(5) + " 個人學習排了 " + sum + " 分鐘，沒有留下 " + b.buf + " 分鐘的彈性緩衝（建議 " + b.plan + " 分鐘內）");
  });
  Object.keys(multi).forEach(function(id){ if (multi[id] > 2) warns.push(id + " 排在 " + multi[id] + " 天，確認是要分段做嗎？"); });
  return {errs:errs, warns:warns, days:days};
}

/* ---------- 合併：保留過去，更新指定日期與之後 ----------
   cur：目前的 st.gpt（可以是 null）；chk：planCheck 的結果；meta：{mode, note}；now：今天
   - 今天以前的日子完全不動
   - 匯入的日子：已經有進度（不是「未開始」）的項目保留，再接上新的項目；實際時間、心得、休息也保留
   - 沒有匯入到的未來日子保留（單日規劃不會把後面幾天清掉） */
// 來源只作辨識，不作授權依據。舊紀錄與未知值不推測提供者。
function planSource(value){
  var key = typeof value === "string" ? value.trim().toLowerCase() : "";
  return key === "claude" ? "Claude" : key === "chatgpt" ? "ChatGPT" : "";
}
function planMerge(cur, chk, meta, now){
  var p = cur ? JSON.parse(JSON.stringify(cur)) : planBlank();
  if (!Array.isArray(p.days)) p.days = [];
  if (!Array.isArray(p.hist)) p.hist = [];
  var by = {}; p.days.forEach(function(d){ by[d.date] = d; });
  var at = meta.ts || now;
  chk.days.forEach(function(nd){
    var od = by[nd.date];
    if (od){
      var kept = od.items.filter(function(it){ return it.s !== "todo" || it.moved || it.act != null; });   // 有進度、有紀錄的都留著
      var same = function(a, b){ return a.id ? b.id === a.id : (!b.id && b.t === a.t); };
      var has = function(it){ return kept.some(function(k){ return !k.moved && same(it, k); }); };
      var dropped = od.items.filter(function(it){ return kept.indexOf(it) < 0 && !nd.items.some(function(n){ return same(it, n); }); });
      nd.orig = od.orig || planOrigOf(od.items);   // 原計畫只記第一次，之後的調整不會覆蓋
      nd.items = kept.concat(nd.items.filter(function(it){ return !has(it); })).slice(0, PLAN_DAY_ITEMS + 3);
      if (od.actual != null) nd.actual = od.actual;
      if (od.note) nd.note = od.note;
      if (od.rest && !nd.items.length) nd.rest = true;
      if (!nd.co.length && od.co) nd.co = od.co;
      if (dropped.length) planRevAdd(p, {at:at, d:nd.date, op:"replace", t:dropped.map(function(it){ return it.t; }).join("、"), n:dropped.length});
    } else nd.orig = planOrigOf(nd.items);
    by[nd.date] = nd;
  });
  p.days = Object.keys(by).sort().map(function(k){ return by[k]; }).slice(-PLAN_KEEP_DAYS);
  p.v = 2; p.at = now; p.start = p.days.length ? p.days[0].date : "";
  p.note = meta.note || "";
  var from = chk.days[0].date, to = chk.days[chk.days.length - 1].date;
  if (meta.mode === "week" || !p.week) p.week = {start:from, note:meta.note || ""};
  p.hist.unshift({at:now, source:planSource(meta.source), mode:meta.mode === "week" ? "week" : "day", from:from, to:to, n:chk.days.length, note:String(meta.note || "").slice(0, 120), warn:chk.warns.length});
  p.hist = p.hist.slice(0, PLAN_HIST_MAX);
  return p;
}

/* ---------- 依實際進度自動更新計畫項目（不用再手動勾一次） ----------
   p：st.gpt；seen：已經自動改過的項目 key 陣列（使用者之後手動改回去，就不再自動改）
   ctx：{now, done(id) 任務已完成, quiz(id) 小測驗已通過, reviewed(date) 那天的到期複習已做完}
   規則（只看今天和之前 7 天、還沒移走的項目；手動標成卡關、延後、休息的不動）：
   - 有任務 id：任務完成 → 完成；項目是「新知識」（k:new 或名稱像讀課程／小測驗）而且小測驗通過 → 完成；
     今天的項目小測驗通過但任務還沒完成 → 進行中
   - 沒有任務 id、是到期複習（k:review 或名稱是到期複習）：那天的到期複習做完 → 完成；自己手動新增的項目不自動改
   回傳 {changed, seen} */
var PLAN_SYNC_DAYS = 7, PLAN_SYNC_KEEP = 120;
function planSyncKey(date, it){ return date + "|" + (it.id || "t:" + it.t); }
function planAutoSync(p, seen, ctx){
  seen = Array.isArray(seen) ? seen.slice(-PLAN_SYNC_KEEP) : [];
  var changed = 0;
  if (!p || !Array.isArray(p.days)) return {changed:0, seen:seen};
  var from = memAdd(ctx.now, -PLAN_SYNC_DAYS);
  var learnish = function(it){ return it.k === "new" || (it.k !== "practice" && /課程|小測驗|測驗|觀念/.test(it.t) && !/實作|練功|動手|挑戰|Boss|驗收/i.test(it.t)); };
  p.days.forEach(function(d){
    if (d.date > ctx.now || d.date < from || d.rest) return;
    d.items.forEach(function(it){
      if (it.moved || it.add || (it.s !== "todo" && it.s !== "doing")) return;   // 自己手動新增的項目不自動改
      var key = planSyncKey(d.date, it), to = "";
      if (it.id){
        if (ctx.done(it.id) || (learnish(it) && ctx.quiz(it.id))) to = "done";
        else if (it.s === "todo" && d.date === ctx.now && ctx.quiz(it.id)) to = "doing";
      } else if ((it.k === "review" || /到期複習|今日複習|記憶複習/.test(it.t)) && ctx.reviewed(d.date)) to = "done";
      if (!to || to === it.s) return;
      var mark = key + ">" + to;
      if (seen.indexOf(mark) >= 0) return;   // 自動改過、又被手動改回去：尊重手動
      planSetStatus(it, to); seen.push(mark); changed++;
    });
  });
  return {changed:changed, seen:seen.slice(-PLAN_SYNC_KEEP)};
}

/* ---------- 滾動式調整：移到別天、新增、刪除、改預計時間（都留修改紀錄，不覆蓋原計畫和已經做的成果） ---------- */
function planRevAdd(p, e){
  if (!Array.isArray(p.rev)) p.rev = [];
  p.rev.unshift(planRevNorm([e])[0] || {at:e.at, d:e.d, op:e.op, t:""});
  if (p.rev.length > PLAN_REV_MAX) p.rev = p.rev.slice(0, PLAN_REV_MAX);
}
function planDayOrig(d){ if (!d.orig) d.orig = planOrigOf(d.items); return d.orig; }
/* 把一個項目移到另一天：原本那筆改成「延後」並註明移到哪天（留著當紀錄），新的那天多一筆未開始的項目。回傳錯誤訊息，成功是空字串 */
function planMove(p, date, i, to, at){
  var d = planFind(p, date), it = d && d.items[i];
  if (!it) return "找不到這個項目";
  if (!memIsDate(to) || to === date) return "請選另一天";
  if (it.s === "done") return "已經完成的項目不用移動";
  if (it.moved) return "這個項目已經移到 " + dcMd(it.moved) + " 了";
  var nd = planFind(p, to);
  if (nd && nd.items.length >= PLAN_DAY_ITEMS + 3) return dcMd(to) + " 的項目已經滿了";
  planDayOrig(d);
  nd = planEnsureDay(p, to); planDayOrig(nd);
  var c = {id:it.id, t:it.t, min:it.min, from:it.from || date};
  ["k", "why"].forEach(function(k){ if (it[k]) c[k] = it[k]; });
  planSetStatus(c, "todo");
  nd.items.push(c);
  it.moved = to;
  if (it.s === "todo" || it.s === "doing") planSetStatus(it, "later");
  planRevAdd(p, {at:at, d:date, op:"move", t:it.t, to:to});
  return "";
}
function planAddItem(p, date, x, at){
  var t = dcStr(String(x.t || ""), 80); if (!t) return "請寫項目名稱";
  var d = planEnsureDay(p, date);
  if (d.items.length >= PLAN_DAY_ITEMS + 3) return "這天的項目已經滿了";
  planDayOrig(d);
  var it = planItemNorm({id:x.id || "", t:t, min:x.min, k:x.k, s:"todo", add:true});
  d.items.push(it); delete d.rest;
  planRevAdd(p, {at:at, d:date, op:"add", t:t, n:it.min});
  return "";
}
/* 只能刪還沒開始、也沒有任何紀錄的項目；其他的請改狀態（延後、休息）或移到別天 */
function planDelItem(p, date, i, at){
  var d = planFind(p, date), it = d && d.items[i];
  if (!it) return "找不到這個項目";
  if (it.s !== "todo" || it.act != null || it.moved) return "已經有進度或紀錄的項目不能刪，可以改狀態或移到別天";
  planDayOrig(d);
  d.items.splice(i, 1);
  planRevAdd(p, {at:at, d:date, op:"del", t:it.t, n:it.min});
  return "";
}
function planEditMin(p, date, i, min, at){
  var d = planFind(p, date), it = d && d.items[i]; if (!it) return;
  min = dcMin(min); if (min === it.min) return;
  planDayOrig(d);
  if (it.m0 == null) it.m0 = it.min;
  planRevAdd(p, {at:at, d:date, op:"min", t:it.t, from:it.min, n:min});
  it.min = min;
}

/* ---------- 時間預算（每週）與學習統計 ---------- */
/* wk：那一週的星期一。budget 可用時間、buf 緩衝、plan 扣掉緩衝可以排的時間、scheduled 已安排（假日自由的選做另外算在 optional）、remaining 剩餘 */
function planWeek(p, daily, wk){
  var o = {start:wk, end:memAdd(wk, 6), budget:0, buf:0, plan:0, scheduled:0, optional:0, actual:0, remaining:0, days:[]};
  for (var i = 0; i < 7; i++){
    var date = memAdd(wk, i), b = dailyBudget(daily, date), pd = planFind(p, date), sch = pd && !pd.rest ? planDayMin(pd) : 0, act = planDayActual(pd);
    o.budget += b.min; o.buf += b.buf; o.plan += b.plan; o.actual += act;
    if (b.free) o.optional += sch; else o.scheduled += sch;
    o.days.push({date:date, min:b.min, buf:b.buf, plan:b.plan, free:b.free ? 1 : 0, slot:b.slot, time:b.time, scheduled:sch, actual:act, rest:pd && pd.rest ? 1 : 0});
  }
  o.remaining = o.plan - o.scheduled;
  return o;
}
function planKind(it){
  if (PLAN_KINDS[it.k]) return it.k;
  if (/複習|錯題|回顧|review/i.test(it.t)) return "review";
  if (/實作|練功場|練習|挑戰|動手|作業|PR/i.test(it.t)) return "practice";
  return it.id ? "new" : "other";
}
/* 某段日期的 B 軌統計。opt：{today, area(id) 任務屬於哪個知識領域}。
   時間分布用實際分鐘；沒記實際分鐘、但已完成的項目用預計分鐘補（estUsed 會算出有幾項是補的）。 */
function planStats(p, from, to, opt){
  opt = opt || {};
  var r = {from:from, to:to, days:0, rest:0, est:0, act:0, items:0, done:0, rate:null, timed:0, estUsed:0,
    byArea:{}, byKind:{"new":0, review:0, practice:0, other:0}, open:{}, openN:0, stuck:{}, dif:null, moved:0};
  var difSum = 0, difN = 0, now = opt.today || "9999-12-31";
  (p ? p.days : []).forEach(function(d){
    if (d.date < from || d.date > to) return;
    r.act += planDayActual(d);
    if (d.rest){ r.rest++; return; }
    var live = d.items.filter(function(it){ return !it.moved; });
    r.moved += d.items.length - live.length;
    if (!live.length) return;
    r.days++;
    live.forEach(function(it){
      if (it.s === "rest") return;
      r.items++; r.est += it.min;
      if (it.s === "done") r.done++;
      var m = it.act != null ? it.act : (it.s === "done" ? it.min : 0);
      if (it.act != null) r.timed++; else if (it.s === "done") r.estUsed++;
      var kind = planKind(it), area = it.id && opt.area ? opt.area(it.id) : (kind === "review" ? "複習" : "其他");
      if (m){ r.byKind[kind] += m; r.byArea[area] = (r.byArea[area] || 0) + m; }
      if (it.dif){ difSum += it.dif; difN++; }
      if (it.sr) r.stuck[it.sr] = (r.stuck[it.sr] || 0) + 1;
      if (it.s !== "done" && d.date < now){
        var key = it.sr ? STUCK_REASONS[it.sr] : PLAN_STATUS[it.s] + "（沒填原因）";
        r.open[key] = (r.open[key] || 0) + 1; r.openN++;
      }
    });
  });
  r.rate = r.items ? Math.round(r.done / r.items * 100) : null;
  if (difN) r.dif = Math.round(difSum / difN * 10) / 10;
  return r;
}
/* 統計的日期範圍：day 一天、week 星期一到星期日、month 那個月 */
function statRange(kind, date){
  if (kind === "day") return {from:date, to:date};
  if (kind === "month"){ var f = date.slice(0, 8) + "01", nx = memParse(f); nx.setMonth(nx.getMonth() + 1); nx.setDate(0); return {from:f, to:f.slice(0, 8) + (nx.getDate() < 10 ? "0" : "") + nx.getDate()}; }
  var wk = memWeekKey(date); return {from:wk, to:memAdd(wk, 6)};
}
/* 熟練度變化：用記憶殿堂每天的快照（m.snap），比較期間開始前最後一筆和期間內最後一筆 */
function memSnapDelta(snap, from, to){
  var ks = Object.keys(snap || {}).filter(memIsDate).sort(), a = null, b = null;
  ks.forEach(function(k){ if (k < from) a = k; if (k <= to) b = k; });
  if (!b) return null;
  if (!a){ a = ks.filter(function(k){ return k >= from && k <= to; })[0] || b; }
  var A = snap[a], B = snap[b];
  return {from:a, to:b, avg0:A.avg, avg1:B.avg, delta:Math.round((B.avg - A.avg) * 100) / 100, n0:A.n, n1:B.n, dist0:A.dist, dist1:B.dist};
}

/* ---------- A 軌公司訓練：彈性的執行狀態（原定驗收日和正式驗收都不改） ---------- */
function coTrainBlank(){ return {items:{}, hist:[]}; }
function coTrainNormalize(x){
  var o = coTrainBlank(); if (!dcObj(x)) return o;
  if (dcObj(x.items)) Object.keys(x.items).forEach(function(k){
    var e = x.items[k]; if (!/^m\d{1,2}-[a-z0-9-]{1,20}$/.test(k) || !dcObj(e)) return;
    var r = {s:CO_TRAIN_STATUS[e.s] ? e.s : "none"};
    if (memIsDate(e.plan)) r.plan = e.plan;
    if (memIsDate(e.act)) r.act = e.act;
    if (e.note) r.note = dcStr(String(e.note), CO_TEXT_MAX);
    if (typeof e.at === "string") r.at = e.at.slice(0, 25);
    if (r.s !== "none" || r.plan || r.act || r.note) o.items[k] = r;
  });
  o.hist = (Array.isArray(x.hist) ? x.hist : []).filter(dcObj).slice(0, CO_TRAIN_HIST).map(function(h){
    var r = {at:dcStr(String(h.at || ""), 25), id:dcStr(String(h.id || ""), 30), s:CO_TRAIN_STATUS[h.s] ? h.s : "none"};
    if (memIsDate(h.plan)) r.plan = h.plan;
    if (memIsDate(h.act)) r.act = h.act;
    return r;
  });
  return o;
}
function coTrainRec(ct, id){ return (ct && ct.items && ct.items[id]) || {s:"none"}; }
/* 更新一個項目；有變的話留一筆歷史。x：{s, plan, act, note}（空字串＝清掉） */
function coTrainSet(ct, id, x, at){
  var cur = coTrainRec(ct, id), r = {s:cur.s};
  ["plan", "act", "note"].forEach(function(k){ if (cur[k]) r[k] = cur[k]; });
  if (x.s != null && CO_TRAIN_STATUS[x.s]) r.s = x.s;
  ["plan", "act"].forEach(function(k){ if (x[k] != null){ if (memIsDate(x[k])) r[k] = x[k]; else delete r[k]; } });
  if (x.note != null){ var n = dcStr(String(x.note), CO_TEXT_MAX); if (n) r.note = n; else delete r.note; }
  var changed = r.s !== cur.s || r.plan !== cur.plan || r.act !== cur.act;
  r.at = at;
  if (r.s === "none" && !r.plan && !r.act && !r.note) delete ct.items[id]; else ct.items[id] = r;
  if (changed){ var h = {at:at, id:id, s:r.s}; if (r.plan) h.plan = r.plan; if (r.act) h.act = r.act; ct.hist.unshift(h); ct.hist = ct.hist.slice(0, CO_TRAIN_HIST); }
  return changed;
}
/* 驗收風險提醒：msDate 是公司原定驗收日（不會被改），accepted 是這個驗收已經正式通過 */
function coTrainRisk(msDate, rec, accepted, now){
  if (accepted || rec.s === "ok") return [];
  var out = [], open = rec.s === "none" || rec.s === "wait", left = memDiff(now, msDate);
  if (left < 0 && open) out.push("原定 " + dcMd(msDate) + " 驗收已過、尚未安排：原定日期保留，請跟 Mentor 確認時程與驗收風險");
  else if (left < 0 && rec.s !== "check") out.push("原定 " + dcMd(msDate) + " 驗收已過、還在執行：請確認正式驗收的時間");
  else if (left >= 0 && left <= 7 && open) out.push("離原定驗收日 " + dcMd(msDate) + " 剩 " + left + " 天，還沒安排");
  if (rec.plan && rec.plan > msDate) out.push("預計執行日 " + dcMd(rec.plan) + " 晚於原定驗收日 " + dcMd(msDate) + "：請確認驗收是否跟著調整");
  return out;
}
/* 等待 Mentor 的公司實務：這些項目對應的公司實務支線任務不會自動排進 B 軌。回傳 {任務id: 驗收項目id} */
function coTrainBlocked(milestones, ct, isCompanyQuest){
  var o = {};
  (milestones || []).forEach(function(ms){ ms.items.forEach(function(it){
    if (coTrainRec(ct, it.id).s !== "wait") return;
    (it.q || []).forEach(function(id){ if (!isCompanyQuest || isCompanyQuest(id)) o[id] = it.id; });
  }); });
  return o;
}
/* A 軌統計：公司訓練的分鐘數（每日回報填的）和天數 */
function coStats(coLog, from, to){
  var r = {min:0, days:0, logs:0};
  Object.keys(coLog || {}).forEach(function(d){ if (d < from || d > to) return; var e = coLog[d]; r.logs++; if (e.min){ r.min += e.min; r.days++; } });
  return r;
}

/* ---------- 公司工作紀錄（A 軌）與隱私 ---------- */
function coLogNormalize(x){
  var o = {}; if (!dcObj(x)) return o;
  Object.keys(x).filter(memIsDate).sort().slice(-CO_KEEP).forEach(function(k){
    var e = x[k]; if (!dcObj(e)) return;
    var r = {did:dcStr(e.did, CO_TEXT_MAX), issue:dcStr(e.issue, CO_TEXT_MAX), fb:dcStr(e.fb, CO_TEXT_MAX), next:dcStr(e.next, CO_TEXT_MAX),
      ev:Array.isArray(e.ev) ? e.ev.filter(function(id){ return typeof id === "string" && /^[a-z]\d{1,2}$/.test(id); }).slice(0, 8) : [], at:typeof e.at === "string" ? e.at.slice(0, 25) : ""};
    var mn = Math.round(+e.min); if (e.min != null && e.min !== "" && isFinite(mn) && mn > 0) r.min = Math.min(720, mn);
    if (r.did || r.issue || r.fb || r.next || r.ev.length || r.min) o[k] = r;
  });
  return o;
}
/* 公司紀錄不能放的東西：網址（真實 PR 連結）、Email、長串數字（會員編號、電話、單號）、程式碼、密碼金鑰。
   回傳找到的類型；空陣列代表可以存。 */
function privacyIssues(text){
  var t = String(text || ""), out = [];
  if (/https?:\/\/|www\.|\b[\w-]+\.(com|net|org|io|tw|dev|app|cloud|local|internal)\b/i.test(t)) out.push("網址或 PR 連結");
  if (/[\w.+-]+@[\w-]+\.[\w.-]+/.test(t)) out.push("Email");
  if (/\d{6,}|\b09\d{2}[- ]?\d{3}[- ]?\d{3}\b/.test(t)) out.push("一長串數字（可能是會員編號、電話或單號）");
  if (/<\/?[a-zA-Z][^>]*>|=>|\bfunction\s*\(|\bimport\s+[\w{*]|\b(const|let|var)\s+\w+\s*=|\bclass="|[{;]\s*$|^\s*[}]/m.test(t)) out.push("程式碼");
  if (/(token|password|passwd|密碼|api[_-]?key|secret|金鑰)\s*[:=：]/i.test(t)) out.push("密碼或金鑰");
  return out;
}
