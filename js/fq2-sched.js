/* Frontend Quest 2.0：自動排程、時間預算、階段能力驗收與風險（純函式：不碰畫面、不碰網路、不直接寫存檔）。
   要在 fq2-map.js、memory-core.js、daily-core.js、fq2-state.js 之後、state.js 之前載入。

   Gate 2 確認的規則：
   - 時間（單一入口）：0 分鐘完全不排；10 分鐘忙碌模式全部複習、不扣緩衝；其他模式先扣緩衝，再依下表分配複習與新課。
     沒有到期複習時，複習的時間還給新課。複習包含在可用時間裡，不另外加。
   - 階段能力驗收（不是公司正式驗收）：範圍內的必要任務都到 Lv3（能獨立實作），相關知識點熟練度 ≥ Lv.2，
     再加一次不看提示的綜合挑戰（題目在 Gate 3 決定，紀錄在 learningV2.checkpoints[id].challenge）。只看證據，不看 XP。
   - 階段目標日由排程估算，使用者確認後才生效；改日期留下舊日期、新日期、原因。公司驗收日（MILESTONES）和 12/24 建議送審日不會改。
   - 時程風險 R＝剩餘必要分鐘 ÷ 到目標日前可排的新課分鐘：≤0.8 進度正常、≤1.0 需要加強、≤1.3 有時程風險、＞1.3 預估無法如期完成；
     目標日還沒確認、或有等待 Mentor 的項目時顯示「待確認」，不假造百分比。
   - 打卡：公司訓練紀錄（coLog）標了相關任務，而且那個任務的知識驗收已通過（有課程的要過小測驗＋用自己的話解釋），那天才算打卡；
     只自評不算，也不增加 XP、自主學習時間或完成率。
   - 排程只產生建議（proposal）；寫進計畫用 fq2PlanApply，只動「那一天」還沒開始的項目，已開始、有紀錄、計時中的都保留。

   env（呼叫的人提供，測試時可以換掉）：{now, hasWork(id), hasQuiz(id), isCompany(id)} */
"use strict";

/* 預設緩衝下的分配表（分鐘）：review 是複習，其餘扣掉緩衝後都是新知識／實作／驗證 */
var FQ2_REVIEW_MIN = {0:0, 10:10, 30:8, 60:10, 75:10, 90:15};
var FQ2_REVIEW_ITEMS = {0:0, 10:6, 30:8, 60:10, 75:10, 90:15};   // 跟記憶殿堂的模式一致（忙碌 6、30 分 8、60 分 10、90 分 15）
var FQ2_MEM_MODE = {10:"busy", 30:"30", 60:"60", 75:"60", 90:"90"};
var FQ2_RISK = [0.8, 1.0, 1.3];
var FQ2_RISK_LABEL = {ok:"進度正常", push:"需要加強", risk:"有時程風險", late:"預估無法如期完成", unknown:"待確認", pass:"已通過", overdue:"已過目標日"};
/* 估時（分鐘）：還沒完成的任務用 QUEST_META_RAW 的分鐘數；下面是「已完成但還缺證據」的補強估計 */
var FQ2_EST = {indep:15, verify:15, challenge:20, minItem:5, splitMin:15};
var FQ2_HORIZON = 120;   // 估算目標日最多往後看幾天
var FQ2_EV_DAYS = 30;    // 公司實作證據最近幾天的才排知識驗證

/* 三個階段能力驗收（Gate 2 確認的範圍）。suggest 只是前期示意日期，不會自動生效 */
var FQ2_CHECKPOINTS = [
  {id:"fq2-cp-css", n:"CSS／樣式系統", levels:["fq2-l02", "fq2-l03"], suggest:"2026-12-11"},
  {id:"fq2-cp-vue", n:"Vue 元件閱讀", levels:["fq2-l04", "fq2-l05"], suggest:"2026-12-18"},
  {id:"fq2-cp-ds", n:"DS 綜合實作", q:["p5", "b5", "p7", "s1", "q1", "q2"], suggest:"2026-12-23", ms:"m3"}
];

/* 網站上實際用的 env（測試時不用這個） */
function fq2LiveEnv(){
  return {now:today(), hasWork:function(id){ return typeof WORK !== "undefined" && !!WORK[id]; }, hasQuiz:function(id){ return typeof LESSONS !== "undefined" && !!LESSONS[id]; }, isCompany:isCompany};
}

/* ---------- 小工具 ---------- */
function fq2S(s){ return s || {}; }
function fq2V2(s){ return (s && s.learningV2 && typeof s.learningV2 === "object") ? s.learningV2 : null; }
function fq2Hash(str){ var h = 5381; for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
function fq2Env(env){
  env = env || {};
  return {now:env.now, hasWork:env.hasWork || function(){ return true; }, hasQuiz:env.hasQuiz || function(){ return false; },
    isCompany:env.isCompany || function(id){ var e = QUEST_INDEX_FQ2()[id]; return !!e && e.q.track === "company"; }};
}

/* ---------- 時間預算 ---------- */
/* 那一天可以用的時間：{min, buf, avail, review, learn, free, busy, src}
   src：over（那天個別調整，沿用舊的 daily.over）、v2（learningV2.budget 的單一時間入口）、daily（舊設定）、free（假日自由） */
function fq2Split(min, buf){
  min = Math.max(0, min | 0);
  if (min === 0) return {min:0, buf:0, avail:0, review:0, learn:0};
  if (min === 10) return {min:10, buf:0, avail:10, review:10, learn:0};   // 忙碌模式：全部複習、不扣緩衝
  buf = Math.max(0, Math.min(buf | 0, min));
  var avail = min - buf, rv = FQ2_REVIEW_MIN.hasOwnProperty(min) ? FQ2_REVIEW_MIN[min] : Math.round(avail * 0.2);
  rv = Math.min(rv, avail);
  return {min:min, buf:buf, avail:avail, review:rv, learn:avail - rv};
}
function fq2DayBudget(s, date){
  s = fq2S(s);
  var v2 = fq2V2(s), bud = v2 && v2.budget ? v2.budget : {};
  var b = dailyBudget(s.daily, date, bud.wk != null ? +bud.wk : null);
  var dayBuf = s.daily && s.daily.bufOver && s.daily.bufOver.hasOwnProperty(date);
  var min = b.min, src = b.set ? "over" : b.free ? "free" : "daily";
  if (b.wk) src = "wk";   // 假日另外設定的時間
  else if (!b.set && !b.free && bud.min != null){ min = bud.min; src = "v2"; }
  var buf = dayBuf ? b.buf : (bud.buf != null ? bud.buf : (s.daily && s.daily.buf != null ? s.daily.buf : DAILY_BUF_DEFAULT));
  var o = fq2Split(min, buf);
  o.free = !!b.free; o.busy = min === 10; o.src = src; o.date = date;
  return o;
}
/* 單一時間入口：回傳要寫回存檔的修改（不直接改 s）。
   learningV2.budget 一律更新；舊版也看得懂的值（0/30/60/75/90）同步寫到 daily.min；記憶殿堂的複習模式跟著對齊。
   10 分鐘時 daily.min 不動（舊版網站繼續顯示原本的設定），記憶殿堂切到忙碌模式。 */
function fq2BudgetPatch(s, min, buf){
  s = fq2S(s);
  var out = {learningV2:fq2Normalize(fq2V2(s) ? JSON.parse(JSON.stringify(s.learningV2)) : undefined), daily:null, memMode:null};
  if (FQ2_BUDGET_MIN.indexOf(+min) < 0) return null;
  out.learningV2.budget.min = +min;
  if (buf != null){ if (DAILY_BUF_OPTS.indexOf(+buf) < 0) return null; out.learningV2.budget.buf = +buf; }
  if (DAILY_MIN_OPTS.indexOf(+min) >= 0){ out.daily = JSON.parse(JSON.stringify(s.daily || dailyBlank())); out.daily.min = +min; if (buf != null) out.daily.buf = +buf; }
  if (FQ2_MEM_MODE[+min]) out.memMode = FQ2_MEM_MODE[+min];
  return out;
}
/* 今天還剩多少：扣掉計畫裡已經記錄的實際分鐘（每日回報的總分鐘優先，同一筆不重扣） */
function fq2TodayLeft(s, date, dueCount){
  var b = fq2DayBudget(s, date), day = planFind(fq2S(s).gpt, date), used = day ? planDayActual(day) : 0;
  var left = Math.max(0, b.avail - used);
  var review = dueCount > 0 ? Math.min(b.review, left) : 0;
  return {budget:b, used:used, left:left, review:review, learn:left - review};
}

/* ---------- 任務狀態（跟 company.js 的 levelOf 同一套規則，純函式版） ---------- */
function fq2Level(s, id){
  s = fq2S(s);
  var m = s.level && s.level[id], lv = (s.done && s.done[id]) || (s.work && s.work[id]) ? 2 : (s.quiz && s.quiz[id]) ? 1 : 0;
  if (m && m.lv === 5 && m.mentor) return 5;
  if (m && m.lv >= 3 && m.lv <= 4) lv = Math.max(lv, m.lv);
  return lv;
}
function fq2Mastery(s, id){ var it = s && s.mem && s.mem.items && s.mem.items[id]; return it ? (it.masteryLevel | 0) : 0; }
/* 公司實作證據的知識驗收（跟 gpt-plan.js 的 gptEvidenceOk 一樣）：有課程的要過小測驗，而且寫了自己的話解釋 */
function fq2EvidenceOk(s, id, env){ s = fq2S(s); return (!env.hasQuiz(id) || !!(s.quiz && s.quiz[id])) && !!(s.explain && s.explain[id] && s.explain[id].text); }
function fq2Evidence(s){
  var o = {}, c = fq2S(s).coLog || {};
  Object.keys(c).sort().forEach(function(d){ ((c[d] && c[d].ev) || []).forEach(function(id){ if (QUEST_INDEX_FQ2()[id]) o[id] = d; }); });
  return o;
}
/* 公司訓練的打卡日（Q4）：那天的公司紀錄標了任務，而且其中有任務的知識驗收已通過 */
function fq2CheckinDates(s, env){
  env = fq2Env(env); var o = {}, c = fq2S(s).coLog || {};
  Object.keys(c).forEach(function(d){
    if (!memIsDate(d)) return;
    var ev = (c[d] && c[d].ev) || [];
    if (ev.some(function(id){ return QUEST_INDEX_FQ2()[id] && fq2EvidenceOk(s, id, env); })) o[d] = 1;
  });
  return o;
}

/* ---------- 階段能力驗收 ---------- */
var FQ2_CP_SCOPE = null;
function fq2CpScopes(){
  if (FQ2_CP_SCOPE) return FQ2_CP_SCOPE;
  FQ2_CP_SCOPE = {}; var taken = {};
  FQ2_CHECKPOINTS.forEach(function(cp){
    var own = [];
    if (cp.levels) cp.levels.forEach(function(L){ FQ2_LEVELS.forEach(function(x){ if (x.id === L) x.units.forEach(function(u){ u.q.forEach(function(id){ if (fq2Meta(id).req) own.push(id); }); }); }); });
    if (cp.q) own = fq2Needed(cp.q).filter(function(id){ return fq2Meta(id).req || cp.q.indexOf(id) >= 0 || fq2Cat(id) === "pre"; });
    var all = fq2Needed(own).filter(function(id){ return !taken[id]; });
    var ownSet = {}; own.forEach(function(id){ ownSet[id] = 1; });
    FQ2_CP_SCOPE[cp.id] = {all:all, own:all.filter(function(id){ return ownSet[id]; }), pre:all.filter(function(id){ return !ownSet[id]; })};
    all.forEach(function(id){ taken[id] = 1; });
  });
  return FQ2_CP_SCOPE;
}
/* 一個任務還差多少分鐘才達到驗收要求（own：要到 Lv3；pre：完成就好） */
function fq2TaskGapMin(s, id, own, env){
  var lv = fq2Level(s, id);
  if (lv < 2) return fq2Meta(id).min;
  if (own && lv < 3 && env.hasWork(id)) return FQ2_EST.indep;
  return 0;
}
function fq2CpRecord(s, id){ var v2 = fq2V2(s), c = v2 && v2.checkpoints && v2.checkpoints[id]; return c && typeof c === "object" ? c : {}; }
/* 目標日：使用者確認過的優先；沒有的話 DS 用「建議送審日的前一天」當硬上限（從 MILESTONES 讀，不寫死） */
function fq2CpDeadline(s, cp){
  var r = fq2CpRecord(s, cp.id);
  if (memIsDate(r.date) && r.confirmed) return {date:r.date, kind:"confirmed"};
  if (cp.ms && typeof MS_INDEX !== "undefined" && MS_INDEX[cp.ms]){ var ms = MS_INDEX[cp.ms]; return {date:memAdd(ms.soft ? ms.soft.date : ms.date, -1), kind:ms.soft ? "soft" : "company"}; }
  return {date:"", kind:"none"};
}
/* 從 from 到 to（不含 to）可以排新課的分鐘數；今天用剩下的時間 */
function fq2LearnBetween(s, from, to, todayLearn){
  var n = 0;
  for (var d = from, i = 0; d < to && i < 400; d = memAdd(d, 1), i++) n += (d === from && todayLearn != null) ? todayLearn : fq2DayBudget(s, d).learn;
  return n;
}
/* 照可用時間往後推，minutes 分鐘什麼時候學得完（最多看 FQ2_HORIZON 天；學不完回傳空字串） */
function fq2FinishDate(s, from, minutes, todayLearn){
  if (minutes <= 0) return from;
  var left = minutes;
  for (var i = 0; i < FQ2_HORIZON; i++){
    var d = memAdd(from, i); left -= (i === 0 && todayLearn != null) ? todayLearn : fq2DayBudget(s, d).learn;
    if (left <= 0) return d;
  }
  return "";
}
function fq2RiskOf(R){ return R <= FQ2_RISK[0] ? "ok" : R <= FQ2_RISK[1] ? "push" : R <= FQ2_RISK[2] ? "risk" : "late"; }
/* 每個階段驗收的狀態。剩餘分鐘是「累計」的：後面的階段要先學完前面的（範圍已經去重） */
function fq2Checkpoints(s, env, todayLearn){
  env = fq2Env(env); s = fq2S(s);
  var now = env.now, scopes = fq2CpScopes(), blocked = coTrainBlocked(MILESTONES, s.coTrain, env.isCompany), cum = 0;
  return FQ2_CHECKPOINTS.map(function(cp){
    var sc = scopes[cp.id], rec = fq2CpRecord(s, cp.id), gaps = {lv:[], mastery:[], todo:[]}, mins = 0, wait = [];
    sc.all.forEach(function(id){
      var own = sc.own.indexOf(id) >= 0, g = fq2TaskGapMin(s, id, own, env);
      if (blocked[id] && fq2Level(s, id) < 2){ wait.push(id); return; }
      if (fq2Level(s, id) < 2) gaps.todo.push(id); else if (g > 0) gaps.lv.push(id);
      mins += g;
      if (own && env.hasQuiz(id) && fq2Mastery(s, id) < 2) gaps.mastery.push(id);
    });
    var ch = rec.challenge && typeof rec.challenge === "object" && memIsDate(rec.challenge.date) && rec.challenge.assisted !== true;
    if (!ch) mins += FQ2_EST.challenge;
    var passed = !gaps.todo.length && !gaps.lv.length && !gaps.mastery.length && !wait.length && ch;
    cum += passed ? 0 : mins;
    var dl = fq2CpDeadline(s, cp), est = passed ? "" : fq2FinishDate(s, now, cum, todayLearn);
    var o = {id:cp.id, n:cp.n, scope:sc.all.length, own:sc.own.length, passed:passed, challenge:!!ch, gaps:gaps, wait:wait,
      remainMin:passed ? 0 : mins, cumMin:cum, estimate:est, suggest:cp.suggest, deadline:dl.date, deadlineKind:dl.kind, R:null, risk:"unknown", reasons:[]};
    if (rec.hist) o.dateHistory = rec.hist;
    if (passed){ o.risk = "pass"; return o; }
    if (!dl.date){ o.reasons.push("目標日期還沒確認" + (est ? "；照目前可用時間估計 " + est + " 可以完成" : "；照目前可用時間 " + FQ2_HORIZON + " 天內排不完")); }
    else if (dl.date < now){ o.risk = "overdue"; o.reasons.push("已過目標日 " + dl.date + "，原日期保留，請重新確認（只代表要重新評估，不代表公司驗收失敗）"); }
    else {
      var avail = fq2LearnBetween(s, now, dl.date, todayLearn);
      o.availMin = avail;
      if (avail <= 0){ o.risk = "late"; o.R = null; o.reasons.push("到 " + dl.date + " 之前沒有可以排新課的時間"); }
      else { o.R = Math.round(cum / avail * 100) / 100; o.risk = fq2RiskOf(o.R); o.reasons.push("剩餘必要約 " + cum + " 分鐘，" + dl.date + " 前可排約 " + avail + " 分鐘"); }
    }
    if (wait.length){ o.reasons.push("等待 Mentor：" + wait.join(" ") + "（不排進自主學習）"); if (o.risk === "ok" || o.risk === "push") o.risk = "unknown"; }
    return o;
  });
}
/* 使用者確認或修改目標日：回傳新的 checkpoints（不直接改 s）。改日期一定要寫原因，舊日期留在 hist */
function fq2CpSetDate(s, id, date, why, at){
  if (!FQ2_CHECKPOINTS.some(function(c){ return c.id === id; }) || !memIsDate(date)) return null;
  var v2 = fq2V2(s), cps = v2 && v2.checkpoints ? JSON.parse(JSON.stringify(v2.checkpoints)) : {};
  var cur = cps[id] && typeof cps[id] === "object" ? cps[id] : {}, hist = Array.isArray(cur.hist) ? cur.hist.slice(0, 49) : [];
  var reason = typeof why === "string" ? why.trim().slice(0, 120) : "";
  if (cur.date && cur.date !== date && !reason) return null;
  if (cur.date !== date || !cur.confirmed) hist.unshift({at:at, from:cur.date || "", to:date, why:reason});
  cps[id] = Object.assign({}, cur, {date:date, confirmed:true, hist:hist});
  return cps;
}

/* AI 教練在計畫 JSON 寫的 checkpoints（選填）：[{id, targetDate, why}]。只能改三個階段驗收的目標日；
   不能標通過、不能改公司驗收日（MILESTONES）。回傳 {cps（新的 checkpoints，沒有變動時是 null）, changes, skipped, warns}；不直接改 s。
   改已確認的日期一定要寫 why；日期不能早於 now；晚於關聯的公司驗收日只提醒，不擋（公司驗收日本身不會動） */
function fq2CpImport(s, list, now, at){
  var out = {cps:null, changes:[], skipped:[], warns:[]}, work = s, seen = {};
  (Array.isArray(list) ? list : []).slice(0, 10).forEach(function(x){
    var id = x && typeof x.id === "string" ? x.id.trim() : "", cp = null;
    FQ2_CHECKPOINTS.forEach(function(c){ if (c.id === id) cp = c; });
    if (!cp){ out.skipped.push({id:id.slice(0, 30), why:"沒有這個階段驗收"}); return; }
    if (seen[id]){ out.skipped.push({id:id, n:cp.n, why:"重複"}); return; }
    seen[id] = 1;
    var date = x.targetDate, why = typeof x.why === "string" ? x.why.trim().slice(0, 100) : "";
    if (!memIsDate(date)){ out.skipped.push({id:id, n:cp.n, why:"targetDate 不是 YYYY-MM-DD"}); return; }
    if (date < now){ out.skipped.push({id:id, n:cp.n, why:"目標日不能早於今天"}); return; }
    var cur = fq2CpRecord(work, id);
    if (cur.confirmed && cur.date === date) return;   // 一樣的日期：不留紀錄
    if (cur.date && cur.date !== date && !why){ out.skipped.push({id:id, n:cp.n, why:"改日期要寫原因（why）"}); return; }
    var cps = fq2CpSetDate(work, id, date, why ? "AI 教練：" + why : "", at);
    if (!cps){ out.skipped.push({id:id, n:cp.n, why:"沒辦法套用"}); return; }
    out.changes.push({id:id, n:cp.n, from:cur.date || "", to:date, why:why});
    if (cp.ms && typeof MS_INDEX !== "undefined" && MS_INDEX[cp.ms] && date > MS_INDEX[cp.ms].date) out.warns.push(cp.n + " 的目標日 " + date + " 晚於公司驗收 " + MS_INDEX[cp.ms].date + "：公司驗收日不會改，請跟 Mentor 確認時程");
    var v2 = Object.assign({}, fq2V2(work) || {}); v2.checkpoints = cps;
    work = Object.assign({}, work, {learningV2:v2}); out.cps = cps;
  });
  return out;
}

/* ---------- 每日建議 ---------- */
/* 回傳 {date, budget, left, review:{due, n, min}, items, blocked, cta, reason, checkpoints, fp}
   items：{id, kind, t, min, why, cat, split}；kind：resume（接續）、verify（公司實作的知識驗證）、new（新任務）、indep（獨立挑戰補證據） */
function fq2Propose(s, env, opt){
  env = fq2Env(env); s = fq2S(s); opt = opt || {};
  var now = env.now, m = s.mem || memBlank();
  var due = memQueue(m, now, null, memPriFn(now)).length;
  var T = fq2TodayLeft(s, now, due), b = T.budget;
  var nItems = Math.min(due, FQ2_REVIEW_ITEMS.hasOwnProperty(b.min) ? FQ2_REVIEW_ITEMS[b.min] : 10);
  var out = {date:now, budget:b, used:T.used, left:T.left, review:{due:due, n:T.review > 0 ? nItems : 0, min:T.review}, items:[], blocked:[], cta:null, reason:"", checkpoints:[]};
  out.checkpoints = fq2Checkpoints(s, env, T.learn);
  var blocked = coTrainBlocked(MILESTONES, s.coTrain, env.isCompany), taken = {}, left = T.learn;
  var add = function(it){ if (taken[it.id + ":" + it.kind]) return; taken[it.id + ":" + it.kind] = 1; out.items.push(it); };
  var title = function(id){ var e = QUEST_INDEX_FQ2()[id]; return e ? e.q.t : id; };

  if (b.min === 0){
    out.reason = b.free ? "假日自由安排：沒有必做的課" + (due ? "，有 " + due + " 題到期複習可以選做" : "") : "今天設定休息：不排課";
    out.cta = null; out.fp = fq2Fp(s, now, out); return out;
  }
  /* 1. 接續：已經開始的（計畫裡進行中／卡關，或專注學習的接續點） */
  var day = planFind(s.gpt, now), resume = [];
  var v2 = fq2V2(s);
  if (v2 && v2.resume && v2.resume.q && !(s.done && s.done[v2.resume.q])) resume.push(v2.resume.q);
  (s.gpt ? s.gpt.days : []).forEach(function(d){ if (d.date > now) return; d.items.forEach(function(it){ if (it.id && (it.s === "doing" || it.s === "stuck") && !it.moved && !(s.done && s.done[it.id])) resume.push(it.id); }); });
  resume.forEach(function(id){ if (!QUEST_INDEX_FQ2()[id] || blocked[id]) return; add({id:id, kind:"resume", t:title(id), min:Math.min(fq2Meta(id).min, Math.max(FQ2_EST.minItem, left)), why:"接續上次的進度", cat:fq2Cat(id)}); });
  /* 2. 公司實作做過、還沒通過知識驗證的（最近 FQ2_EV_DAYS 天） */
  var ev = fq2Evidence(s);
  Object.keys(ev).sort(function(a, b2){ return (FQ2_Q[a] ? FQ2_Q[a].order : 999) - (FQ2_Q[b2] ? FQ2_Q[b2].order : 999); }).forEach(function(id){
    if (memDiff(ev[id], now) > FQ2_EV_DAYS || fq2EvidenceOk(s, id, env)) return;
    add({id:id, kind:"verify", t:title(id), min:FQ2_EST.verify, why:"公司實作已做過：只排小測驗和用自己的話解釋（不重複練習、不會自動完成）", cat:fq2Cat(id)});
  });
  /* 3. 第一個還沒通過的階段驗收：缺的任務照新路徑順序，前置都完成才排；獨立挑戰補證據 */
  var cp = out.checkpoints.filter(function(c){ return !c.passed; })[0], scopes = fq2CpScopes();
  if (cp){
    var sc = scopes[cp.id];
    sc.all.forEach(function(id){
      if (blocked[id] && fq2Level(s, id) < 2){ out.blocked.push({id:id, why:"等待 Mentor 安排（" + blocked[id] + "）"}); return; }
      var lv = fq2Level(s, id);
      if (lv >= 2){
        if (sc.own.indexOf(id) >= 0 && lv < 3 && env.hasWork(id)) add({id:id, kind:"indep", t:title(id), min:FQ2_EST.indep, why:cp.n + "：不看提示從起始程式碼再做一次，補「能獨立實作」的證據", cat:fq2Cat(id)});
        return;
      }
      var miss = fq2Meta(id).pre.filter(function(p){ return !(s.done && s.done[p]) && !taken[p + ":new"] && !taken[p + ":resume"]; });
      if (miss.length) return;   // 前置還沒完成、今天也沒排到：前置會排在前面
      add({id:id, kind:"new", t:title(id), min:fq2Meta(id).min, why:cp.n + (sc.own.indexOf(id) >= 0 ? " 的必要任務" : " 需要的前置"), cat:fq2Cat(id)});
    });
  }
  /* 4. 依剩下的新課時間挑：一定保留接續；放不下的大單元剩 ≥ 15 分鐘時先開始、可以跨日 */
  var picked = [], rest = left, ok = {};
  var preOk = function(it){ return it.kind !== "new" || fq2Meta(it.id).pre.every(function(p){ return (s.done && s.done[p]) || ok[p]; }); };
  out.items.forEach(function(it){
    if (it.kind === "resume"){ picked.push(it); ok[it.id] = 1; rest -= it.min; return; }
    if (rest < FQ2_EST.minItem || !preOk(it) || picked.some(function(p){ return p.split; })) return;
    if (it.min <= rest){ picked.push(it); ok[it.id] = 1; rest -= it.min; }
    else if (rest >= FQ2_EST.splitMin){ picked.push(Object.assign({}, it, {min:rest, split:true, why:it.why + "（今天先做 " + rest + " 分鐘，可以跨日接續）"})); rest = 0; }
  });
  out.items = picked;
  out.cta = out.review.min > 0 ? {kind:"review", n:out.review.n, min:out.review.min} : (picked[0] ? {kind:picked[0].kind, id:picked[0].id, min:picked[0].min} : null);
  if (!out.cta) out.reason = T.left <= 0 ? "今天的時間已經用完" : (b.learn === 0 ? "忙碌模式：只複習，今天沒有到期複習" : (out.blocked.length ? "可以排的都在等待 Mentor" : "目前沒有可以排的項目"));
  out.fp = fq2Fp(s, now, out);
  return out;
}
/* 指紋：同樣的輸入產生同樣的建議；用來判斷要不要重寫計畫 */
function fq2Fp(s, now, out){
  return fq2Hash(JSON.stringify([now, out.budget.min, out.budget.buf, out.left, out.review, out.items.map(function(i){ return [i.id, i.kind, i.min]; })]));
}

/* ---------- 寫進計畫（plan v2） ----------
   只動 prop.date 那一天：有進度、有實際紀錄、移走的、計時中的項目都保留在原位；
   上次自動排進來、還沒開始的項目換成新的建議；手動或 GPT 匯入的未開始項目保留。
   哪些是自動排的記在 learningV2.sched.auto（計畫項目本身不加欄位：舊版網站會刪掉不認得的欄位）。
   同一份建議套兩次不會有任何變化（不重複項目、不多寫修改紀錄）。回傳 {plan, tmr, auto, changed} */
function fq2ItemKey(it){ return it.id ? "q:" + it.id : "t:" + (it.k === "review" ? "review" : it.t); }
function fq2PlanApply(plan, tmr, prop, at, autoKeys){
  var date = prop.date, prevAuto = {};
  (Array.isArray(autoKeys) ? autoKeys : []).forEach(function(k){ prevAuto[k] = 1; });
  var want = [];
  if (prop.review && prop.review.min > 0) want.push({id:"", t:"到期複習（" + prop.review.n + " 題）", min:prop.review.min, k:"review", why:"先複習到期的知識點"});
  prop.items.forEach(function(it){ want.push({id:it.id, t:it.t, min:it.min, k:it.kind === "new" || it.kind === "resume" ? "new" : "practice", why:it.why}); });
  if (!planFind(plan, date) && !want.length) return {plan:plan, tmr:tmr, auto:[], changed:false};
  var p = plan ? JSON.parse(JSON.stringify(plan)) : planBlank(), d = planFind(p, date), isNew = !d;
  if (!d) d = planEnsureDay(p, date);
  var timerIt = tmr && tmr.date === date && d.items[tmr.i] ? d.items[tmr.i] : null;
  var keep = d.items.filter(function(it){ return it.s !== "todo" || it.moved || it.act != null || it === timerIt || !prevAuto[fq2ItemKey(it)]; });
  var have = {}; keep.forEach(function(it){ if (!it.moved) have[fq2ItemKey(it)] = 1; });
  var add = want.filter(function(w){ return !have[fq2ItemKey(w)]; }).map(function(w){ return planItemNorm({id:w.id, t:w.t, min:w.min, s:"todo", k:w.k, why:w.why}); });
  var autoOut = add.map(fq2ItemKey);
  var dropped = d.items.filter(function(it){ return keep.indexOf(it) < 0; });
  var same = !isNew && dropped.length === add.length && dropped.every(function(it, i){ return fq2ItemKey(it) === fq2ItemKey(add[i]) && it.min === add[i].min; });
  if (same) return {plan:plan, tmr:tmr, auto:autoOut, changed:false};
  if (!d.orig) d.orig = planOrigOf(d.items.length ? d.items : add);
  d.items = keep.concat(add).slice(0, PLAN_DAY_ITEMS + 3);
  var tm = tmr;
  if (timerIt){ var ni = d.items.indexOf(timerIt); tm = ni >= 0 ? Object.assign({}, tmr, {i:ni}) : null; }
  planRevAdd(p, {at:at, d:date, op:"auto", t:add.map(function(it){ return it.t; }).join("、"), n:add.length});
  return {plan:p, tmr:tm, auto:autoOut, changed:true};
}

/* ---------- 全程規劃（到最後一個公司驗收日）＋每天滾動調整 ----------
   今天由 fq2Propose／fq2PlanApply 負責；這裡排「明天以後」每一天的新課，直到必要任務都排完或到最後一個驗收日。
   每次重排都從頭模擬，所以「每天檢視成果後滾動調整」就是：
   - 已完成的任務拿掉；之前排了、還沒完成的任務（含進行中、卡關）優先接續；
   - 接續時如果明天已經有一個重的單元（≥ 50 分鐘），就不再加第二個重的，往後一天延；
   - 依前置順序：前置要在「更早的一天」排完才排下一個（前置 ≤ 20 分鐘可以同一天接著做），
     路徑順序照新的七個能力階段（FQ2_ORDER），這就是學習曲線：先打底、再進階；
   - 每天最多 3 個新項目，只用那天扣掉緩衝和複習後的新課時間（只差 10 分鐘以內、而且有緩衝時可以吃掉一點緩衝，免得拆出很零碎的尾巴）；
     放不下的大單元剩 ≥ 15 分鐘（那天的新課時間本來就不到 15 分鐘時，用整天的時間）時拆成幾天；
   - 你自己（或 AI 匯入）排在某一天的任務保留在那一天，佔用那天的時間，不重複排。
   - 每天的時間：有到期複習的日子先保留複習時間並排一筆「到期複習」，沒有的日子複習時間還給新課（跟今天的規則一樣），
     所以「已安排」會等於那天扣掉緩衝後可以排的時間。
   回傳 {from, end, days:[{date, review:{n, min}|null, items:[{id, kind, t, min, why, part}]}], ms:[{id, date, t, n, last, late, open}], unplaced:[{id, t, why}], total, fp} */
var FQ2_ROAD = {maxItems:3, heavy:50, chain:20, horizon:120};
function fq2Roadmap(s, env, opt){
  env = fq2Env(env); s = fq2S(s); opt = opt || {};
  var now = env.now, done = s.done || {}, idx = QUEST_INDEX_FQ2(), autoKeys = opt.autoKeys || {};
  var lastMs = MILESTONES.reduce(function(a, m){ return m.date > a ? m.date : a; }, now);
  var end = opt.end || lastMs, from = memAdd(now, 1);
  if (memDiff(now, end) > FQ2_ROAD.horizon) end = memAdd(now, FQ2_ROAD.horizon);
  var blocked = coTrainBlocked(MILESTONES, s.coTrain, env.isCompany);
  var meta = function(id){ return fq2Meta(id); };
  var title = function(id){ return idx[id] ? idx[id].q.t : id; };
  var isDone = function(id){ if (done[id]) return true; var a = fq2AltOf(id); return !!(a && done[a]); };
  /* 計畫裡已經有的：今天的全部、明天以後不是自動排的（你自己或 AI 排的） */
  var fixed = {}, fixedDay = {}, carried = {};
  (s.gpt ? s.gpt.days : []).forEach(function(d){
    var auto = {}; (autoKeys[d.date] || []).forEach(function(k){ auto[k] = 1; });
    d.items.forEach(function(it){
      if (!it.id || it.moved || !idx[it.id] || isDone(it.id)) return;
      if (d.date < now){ if (it.s === "todo" || it.s === "doing" || it.s === "stuck") carried[it.id] = 1; return; }
      if (it.s === "done" || it.s === "rest" || it.s === "later") return;
      if (d.date > now && auto[fq2ItemKey(it)] && it.s === "todo" && it.act == null) return;   // 上次自動排的：這次重排
      if (!fixed[it.id] || d.date < fixed[it.id]) fixed[it.id] = d.date;
      (fixedDay[d.date] = fixedDay[d.date] || []).push({id:it.id, min:it.min || meta(it.id).min});
    });
  });
  var v2 = fq2V2(s);
  if (v2 && v2.resume && v2.resume.q && idx[v2.resume.q] && !isDone(v2.resume.q)) carried[v2.resume.q] = 1;
  /* 要排的：必要任務＋它們還沒完成的前置（含選修前置）；已完成、等待 Mentor 的不排 */
  var want = {};
  var need = function(id){ if (want[id] || isDone(id) || !idx[id]) return; want[id] = 1; meta(id).pre.forEach(need); };
  Object.keys(QUEST_META_RAW).forEach(function(id){ if (meta(id).req) need(id); });
  Object.keys(carried).forEach(need);
  var ord = function(id){ return FQ2_Q[id] ? FQ2_Q[id].order : 900 + Object.keys(QUEST_META_RAW).indexOf(id); };
  var queue = Object.keys(want).filter(function(id){ return !fixed[id]; }).sort(function(a, b){ return (carried[b] ? 1 : 0) - (carried[a] ? 1 : 0) || ord(a) - ord(b); });
  var unplaced = [];
  queue = queue.filter(function(id){ if (blocked[id]){ unplaced.push({id:id, t:title(id), why:"等待 Mentor 安排（" + blocked[id] + "）"}); return false; } return true; });
  var at = {};   // 任務 id → 排完的那一天
  Object.keys(fixed).forEach(function(id){ at[id] = fixed[id]; });
  var preOk = function(id, date){
    return meta(id).pre.every(function(p){
      if (isDone(p)) return true;
      var a = fq2AltOf(p), d = at[p] || (a ? at[a] : "");
      if (!d) return false;
      return d < date || (d === date && meta(p).min <= FQ2_ROAD.chain);
    });
  };
  /* 那天會不會有到期複習：記憶殿堂已經排在那天的，加上前面排的新課（有小測驗的）照第 1、3、7、14 天會回來複習。
     有的話保留複習時間、排一筆「到期複習」；沒有的話照 Gate 2 規則把複習的時間還給新課。 */
  var memDays = {}, learnedOn = {};
  Object.keys((s.mem && s.mem.items) || {}).forEach(function(k){ var d = s.mem.items[k].nextReviewAt; if (typeof d === "string") memDays[d < from ? from : d] = (memDays[d < from ? from : d] || 0) + 1; });
  var reviewOn = function(date){
    var n = memDays[date] || 0;
    [1, 3, 7, 14].forEach(function(k){ n += learnedOn[memAdd(date, -k)] || 0; });
    return n;
  };
  var days = [], cont = null, total = 0;
  for (var date = from; date <= end && (queue.length || cont); date = memAdd(date, 1)){
    var b = fq2DayBudget(s, date), rvN = b.review > 0 ? reviewOn(date) : 0, cap = rvN ? b.learn : b.learn + b.review, items = [], heavy = 0;
    (fixedDay[date] || []).forEach(function(f){ cap -= f.min; if (f.min >= FQ2_ROAD.heavy) heavy++; });
    if (cap < FQ2_EST.minItem) continue;
    if (cont){
      var m1 = cont.left - cap < FQ2_EST.minItem ? cont.left : Math.min(cont.left, cap);   // 只剩幾分鐘的尾巴就一起做完
      items.push({id:cont.id, kind:"resume", t:cont.t, min:m1, why:"接續前一天沒做完的部分（第 " + (cont.part + 1) + " 天）", part:cont.part + 1});
      cap -= m1; heavy++;
      if (cont.left > m1){ cont = {id:cont.id, t:cont.t, left:cont.left - m1, part:cont.part + 1}; }
      else { at[cont.id] = date; cont = null; }
    }
    for (var qi = 0; !cont && qi < queue.length && cap >= FQ2_EST.minItem && items.length < FQ2_ROAD.maxItems; qi++){
      var id = queue[qi], mn = meta(id).min, hv = mn >= FQ2_ROAD.heavy;
      if (!preOk(id, date)) continue;
      if (hv && heavy) continue;   // 一天最多一個重的單元：太重就延到下一天
      var why = carried[id] ? "之前排了還沒完成：接續" : (FQ2_Q[id] ? fq2LevelName(FQ2_Q[id].level) + "：照前置順序" : "照前置順序");
      if (mn <= cap + Math.min(10, b.buf)){ items.push({id:id, kind:carried[id] ? "resume" : "new", t:title(id), min:mn, why:why}); cap -= mn; at[id] = date; if (hv) heavy++; }
      else if (cap >= Math.min(FQ2_EST.splitMin, b.learn) && !items.length){ items.push({id:id, kind:carried[id] ? "resume" : "new", t:title(id), min:cap, why:why + "（今天先做 " + cap + " 分鐘，隔天接續）", part:1}); cont = {id:id, t:title(id), left:mn - cap, part:1}; cap = 0; heavy++; }
      else continue;
      queue.splice(qi, 1); qi--;
    }
    items.forEach(function(it){ if (it.kind === "new" && env.hasQuiz(it.id)) learnedOn[date] = (learnedOn[date] || 0) + 1; });
    if (items.length){
      var rv = rvN ? {n:Math.min(rvN, FQ2_REVIEW_ITEMS.hasOwnProperty(b.min) ? FQ2_REVIEW_ITEMS[b.min] : 10), min:b.review} : null;
      days.push({date:date, review:rv, items:items}); items.forEach(function(it){ total += it.min; });
    }
  }
  if (cont) queue.unshift(cont.id);
  queue.forEach(function(id){ unplaced.push({id:id, t:title(id), why:"到 " + fq2Md(end) + " 前排不下：需要增加每天的時間" }); });
  /* 各個公司驗收：必要任務最晚排到哪天 */
  var ms = MILESTONES.filter(function(m){ return m.date >= now; }).map(function(m){
    var ids = Object.keys(QUEST_META_RAW).filter(function(id){ return meta(id).req && meta(id).due === m.id; });
    var open = ids.filter(function(id){ return !isDone(id); }), last = "", miss = 0;
    open.forEach(function(id){ if (at[id]){ if (at[id] > last) last = at[id]; } else miss++; });
    return {id:m.id, date:m.date, t:m.t, n:ids.length, open:open.length, last:last, miss:miss, late:miss > 0 || (!!last && last > m.date)};
  });
  var out = {from:from, end:end, days:days, ms:ms, unplaced:unplaced, total:total};
  out.fp = fq2Hash(JSON.stringify([now, days.map(function(d){ return [d.date, d.review ? d.review.min : 0, d.items.map(function(i){ return [i.id, i.min]; })]; })]));
  return out;
}
function fq2Md(d){ return +d.slice(5, 7) + "/" + d.slice(8); }
function fq2LevelName(lid){ for (var i = 0; i < FQ2_LEVELS.length; i++) if (FQ2_LEVELS[i].id === lid) return FQ2_LEVELS[i].n || FQ2_LEVELS[i].name || lid; return lid; }

/* 把全程規劃寫進計畫：每一天都用 fq2PlanApply 的規則（只換上次自動排、還沒開始的項目），
   上次有自動排、這次不排的日子，自動排的未開始項目拿掉。修改紀錄只留一筆。
   回傳 {plan, tmr, keys:{date:[key]}, changed, n}；keys 存在 learningV2.road.keys */
function fq2RoadApply(plan, tmr, road, prevKeys, at){
  prevKeys = prevKeys || {};
  var p = plan, tm = tmr, keys = {}, changed = false, n = 0, by = {};
  road.days.forEach(function(d){ by[d.date] = d; });
  var dates = Object.keys(by).concat(Object.keys(prevKeys).filter(function(k){ return !by[k] && k >= road.from; })).sort();
  var rev0 = p && Array.isArray(p.rev) ? p.rev.length : 0;
  dates.forEach(function(date){
    var d = by[date], prop = {date:date, review:d && d.review ? d.review : null, items:d ? d.items : []};
    var r = fq2PlanApply(p, tm, prop, at, prevKeys[date]);
    if (r.changed){ p = r.plan; tm = r.tmr; changed = true; }
    if (r.auto.length) keys[date] = r.auto;
    if (d) n += d.items.length + (d.review ? 1 : 0);
  });
  if (changed){
    p.rev = (p.rev || []).slice((p.rev || []).length - rev0);
    planRevAdd(p, {at:at, d:road.from, op:"auto", t:"全程規劃重排：" + road.days.length + " 天、" + n + " 項", n:n});
  }
  return {plan:p, tmr:tm, keys:keys, changed:changed, n:n};
}
