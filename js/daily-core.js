/* 雙軌學習與滾動式排程的規則（不碰畫面）。要在 memory-core.js 之後、state.js 之前載入。
   A 軌：公司新人訓練。上班時間進行，依公司驗收日和 Mentor 指示。每天的工作紀錄存在 st.coLog，
         不算進個人額外學習時間。
   B 軌：個人前端學習。平日上班前為主、下班後彈性；每天的可用時間存在 st.daily，
         跟記憶殿堂的複習模式（st.mem.settings.mode）分開設定。
   存檔欄位（都在 frontend-quest-log-v1 裡）：
     daily  {min:0|30|60|75|90, slot:"am"|"pm"|"flex", weekend:"free"|"plan", over:{日期: 分鐘}}
     coLog  {日期: {did, issue, fb, next, ev:[任務id], at}}   只放必要、去識別化的短句
     gpt    v2：{v:2, at, start, note, week:{start, note}, days:[…], hist:[…]}
            days[]：{date, focus, rest, actual, note, co:[公司訓練事項], items:[{id, t, min, s, done, why, from}]}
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

function dcObj(x){ return !!x && typeof x === "object" && !Array.isArray(x); }
function dcStr(x, n){ return typeof x === "string" ? x.trim().slice(0, n) : ""; }
function dcMin(x){ var n = Math.round(+x); return isFinite(n) ? Math.max(0, Math.min(240, n)) : 0; }

/* ---------- B 軌：每天可用時間 ---------- */
function dailyBlank(){ return {min:75, slot:"am", weekend:"free", over:{}}; }
function dailyNormalize(x){
  var d = dailyBlank(); if (!dcObj(x)) return d;
  if (DAILY_MIN_OPTS.indexOf(+x.min) >= 0) d.min = +x.min;
  if (DAILY_SLOTS[x.slot]) d.slot = x.slot;
  if (x.weekend === "free" || x.weekend === "plan") d.weekend = x.weekend;
  if (dcObj(x.over)) Object.keys(x.over).sort().slice(-60).forEach(function(k){ var v = +x.over[k]; if (memIsDate(k) && DAILY_MIN_OPTS.indexOf(v) >= 0) d.over[k] = v; });
  return d;
}
function dcWeekend(date){ var w = memParse(date).getDay(); return w === 0 || w === 6; }
/* 那一天 B 軌可以用的分鐘數。free：假日自由安排，不排必做的課 */
function dailyBudget(daily, date){
  daily = daily || dailyBlank();
  if (daily.over && daily.over.hasOwnProperty(date)) return {min:daily.over[date], free:false, set:true};
  if (dcWeekend(date) && daily.weekend === "free") return {min:0, free:true};
  return {min:daily.min, free:false};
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
  return o;
}
function planDayNorm(d){
  if (!dcObj(d) || !memIsDate(d.date)) return null;
  var o = {date:d.date, focus:dcStr(String(d.focus || ""), 60), co:[], items:(Array.isArray(d.items) ? d.items : []).map(planItemNorm).filter(Boolean).slice(0, PLAN_DAY_ITEMS + 3)};
  if (Array.isArray(d.co)) o.co = d.co.map(function(s){ return dcStr(String(s == null ? "" : s), 80); }).filter(Boolean).slice(0, 6);
  if (d.rest === true) o.rest = true;
  if (d.actual != null && d.actual !== "" && isFinite(+d.actual)) o.actual = Math.max(0, Math.min(600, Math.round(+d.actual)));
  if (d.note) o.note = dcStr(String(d.note), CO_TEXT_MAX);
  return o;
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
function planDayMin(d){ return d.items.reduce(function(a, it){ return a + (it.s === "rest" ? 0 : it.min); }, 0); }
/* 某段日期以前還沒結束的項目（未開始、進行中、卡關、延後） */
function planOpenBefore(p, from, to){
  var out = [];
  (p ? p.days : []).forEach(function(d){
    if (d.date < from || d.date >= to || d.rest) return;
    d.items.forEach(function(it){ if (it.s !== "done" && it.s !== "rest") out.push({date:d.date, it:it}); });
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
    });
    var b = dailyBudget(ctx.daily, d.date), sum = d.rest ? 0 : planDayMin(d);
    if (!b.free && sum > b.min + 5) warns.push(d.date.slice(5) + " 個人學習排了 " + sum + " 分鐘，超過這天可用的 " + b.min + " 分鐘");
  });
  Object.keys(multi).forEach(function(id){ if (multi[id] > 2) warns.push(id + " 排在 " + multi[id] + " 天，確認是要分段做嗎？"); });
  return {errs:errs, warns:warns, days:days};
}

/* ---------- 合併：保留過去，更新指定日期與之後 ----------
   cur：目前的 st.gpt（可以是 null）；chk：planCheck 的結果；meta：{mode, note}；now：今天
   - 今天以前的日子完全不動
   - 匯入的日子：已經有進度（不是「未開始」）的項目保留，再接上新的項目；實際時間、心得、休息也保留
   - 沒有匯入到的未來日子保留（單日規劃不會把後面幾天清掉） */
function planMerge(cur, chk, meta, now){
  var p = cur ? JSON.parse(JSON.stringify(cur)) : planBlank();
  if (!Array.isArray(p.days)) p.days = [];
  if (!Array.isArray(p.hist)) p.hist = [];
  var by = {}; p.days.forEach(function(d){ by[d.date] = d; });
  chk.days.forEach(function(nd){
    var od = by[nd.date];
    if (od){
      var kept = od.items.filter(function(it){ return it.s !== "todo"; });
      var has = function(it){ return kept.some(function(k){ return it.id ? k.id === it.id : (!k.id && k.t === it.t); }); };
      nd.items = kept.concat(nd.items.filter(function(it){ return !has(it); })).slice(0, PLAN_DAY_ITEMS + 3);
      if (od.actual != null) nd.actual = od.actual;
      if (od.note) nd.note = od.note;
      if (od.rest && !nd.items.length) nd.rest = true;
      if (!nd.co.length && od.co) nd.co = od.co;
    }
    by[nd.date] = nd;
  });
  p.days = Object.keys(by).sort().map(function(k){ return by[k]; }).slice(-PLAN_KEEP_DAYS);
  p.v = 2; p.at = now; p.start = p.days.length ? p.days[0].date : "";
  p.note = meta.note || "";
  var from = chk.days[0].date, to = chk.days[chk.days.length - 1].date;
  if (meta.mode === "week" || !p.week) p.week = {start:from, note:meta.note || ""};
  p.hist.unshift({at:now, mode:meta.mode === "week" ? "week" : "day", from:from, to:to, n:chk.days.length, note:String(meta.note || "").slice(0, 120), warn:chk.warns.length});
  p.hist = p.hist.slice(0, PLAN_HIST_MAX);
  return p;
}

/* ---------- 公司工作紀錄（A 軌）與隱私 ---------- */
function coLogNormalize(x){
  var o = {}; if (!dcObj(x)) return o;
  Object.keys(x).filter(memIsDate).sort().slice(-CO_KEEP).forEach(function(k){
    var e = x[k]; if (!dcObj(e)) return;
    var r = {did:dcStr(e.did, CO_TEXT_MAX), issue:dcStr(e.issue, CO_TEXT_MAX), fb:dcStr(e.fb, CO_TEXT_MAX), next:dcStr(e.next, CO_TEXT_MAX),
      ev:Array.isArray(e.ev) ? e.ev.filter(function(id){ return typeof id === "string" && /^[a-z]\d{1,2}$/.test(id); }).slice(0, 8) : [], at:typeof e.at === "string" ? e.at.slice(0, 25) : ""};
    if (r.did || r.issue || r.fb || r.next || r.ev.length) o[k] = r;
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
