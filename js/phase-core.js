/* 自主學習階段（learningPhases）的規則（不碰畫面）。要在 daily-core.js 之後、state.js 之前載入。
   三層時間管理：
     1. 公司正式驗收日期：plan.js 的 MILESTONES。網站不改日期、不改驗收標準（正式驗收結果記在 st.accept，要寫 Mentor）。
     2. 自主學習階段目標日期：st.learningPhases。由 AI 前端學習教練規劃，可以依實際學習進度滾動調整；
        每次改日期都會留下歷史。階段目標超過了只代表「要重新評估」，不等於公司驗收失敗。
     3. 每日學習排程：st.gpt（daily-core.js）、行事曆、計畫匯入，都照舊。
   程式裡不寫死任何階段或日期：階段由 AI 教練在計畫 JSON 的 phases 帶進來，或在實務頁自己新增。
   存檔欄位 learningPhases（陣列，沒有這個欄位的舊存檔就是空陣列，不用升級版本）：
     [{id, name, questIds:[任務id], startDate, targetDate, completedDate, criteria:[能力驗收條件], status,
       milestoneIds:[公司驗收id], note, updatedAt,
       dateHistory:[{at, field, from, to, by, reason}],      field：startDate 預計開始、targetDate 預計驗收、completedDate 實際完成
       statusHistory:[{at, from, to, by, reason}]}]          by：coach（AI 教練匯入）、self（自己在網站上改）
     status：none 尚未排程、planned 已排程、active 進行中、review 待驗收、passed 已通過、mentor 等待 Mentor
     completedDate 是實際完成日期，只由使用者在網站記錄；AI 教練匯入不會改它，也不能把階段標成「已通過」。 */
"use strict";

var PHASE_STATUS = {none:"尚未排程", planned:"已排程", active:"進行中", review:"待驗收", passed:"已通過", mentor:"等待 Mentor"};
var PHASE_STATUS_KEYS = ["none", "planned", "active", "review", "passed", "mentor"];
var PHASE_MAX = 20;            // 最多幾個階段
var PHASE_QUESTS_MAX = 80;     // 一個階段最多幾個任務
var PHASE_CRIT_MAX = 8;        // 能力驗收條件最多幾條
var PHASE_HIST_MAX = 40;       // 日期／狀態調整歷史各留幾筆
var PHASE_ID_RE = /^[A-Za-z0-9_-]{1,20}$/;
var PHASE_QID_RE = /^[a-z][a-z0-9]{0,11}$/;
var PHASE_MS_RE = /^m\d{1,2}$/;
var PHASE_DATE_FIELDS = ["startDate", "targetDate", "completedDate"];
var PHASE_FIELD_NAMES = {startDate:"預計開始", targetDate:"預計驗收", completedDate:"實際完成", status:"狀態"};

function phStr(x, n){ return typeof x === "string" ? x.trim().slice(0, n) : ""; }
function phDate(x){ return memIsDate(x) ? x : ""; }
function phList(x, re, max){
  var o = [];
  (Array.isArray(x) ? x : []).forEach(function(v){ v = typeof v === "string" ? v.trim() : ""; if (re.test(v) && o.indexOf(v) < 0) o.push(v); });
  return o.slice(0, max);
}
function phHistNorm(list, isStatus){
  return (Array.isArray(list) ? list : []).filter(function(h){ return h && typeof h === "object"; }).slice(0, PHASE_HIST_MAX).map(function(h){
    var o = {at:phStr(h.at, 25), by:h.by === "coach" ? "coach" : "self"};
    if (isStatus){ o.from = PHASE_STATUS[h.from] ? h.from : ""; o.to = PHASE_STATUS[h.to] ? h.to : ""; }
    else { o.field = PHASE_DATE_FIELDS.indexOf(h.field) >= 0 ? h.field : ""; o.from = phDate(h.from); o.to = phDate(h.to); }
    var r = phStr(h.reason, 120); if (r) o.reason = r;
    return o;
  }).filter(function(h){ return isStatus ? !!h.to : !!h.field; });
}

/* ---------- 資料格式 ---------- */
function phaseBlank(){ return []; }
function phaseNorm(x){
  if (!x || typeof x !== "object" || Array.isArray(x) || !PHASE_ID_RE.test(String(x.id || ""))) return null;
  var p = {};
  Object.keys(x).forEach(function(k){ p[k] = x[k]; });   // 不認得的欄位原樣保留
  p.id = String(x.id);
  p.name = phStr(x.name, 40) || p.id;
  p.questIds = phList(x.questIds, PHASE_QID_RE, PHASE_QUESTS_MAX);
  PHASE_DATE_FIELDS.forEach(function(k){ p[k] = phDate(x[k]); });
  p.criteria = (Array.isArray(x.criteria) ? x.criteria : []).map(function(c){ return phStr(c, 120); }).filter(Boolean).slice(0, PHASE_CRIT_MAX);
  p.status = PHASE_STATUS[x.status] ? x.status : (p.startDate || p.targetDate ? "planned" : "none");
  p.milestoneIds = phList(x.milestoneIds, PHASE_MS_RE, 6);
  p.note = phStr(x.note, 200);
  p.updatedAt = phStr(x.updatedAt, 25);
  p.dateHistory = phHistNorm(x.dateHistory, false);
  p.statusHistory = phHistNorm(x.statusHistory, true);
  return p;
}
/* 整份正規化：壞資料丟掉、同一個 id 只留第一個 */
function phaseNormalize(x){
  var seen = {}, out = [];
  (Array.isArray(x) ? x : []).forEach(function(r){ var p = phaseNorm(r); if (p && !seen[p.id] && out.length < PHASE_MAX){ seen[p.id] = 1; out.push(p); } });
  return out;
}
function phaseFind(list, id){ for (var i = 0; i < (list || []).length; i++) if (list[i].id === id) return list[i]; return null; }
/* 顯示用的順序：已通過的放最後，其餘依預計驗收日、預計開始日 */
function phaseSorted(list){
  return (list || []).slice().sort(function(a, b){
    var pa = a.status === "passed" ? 1 : 0, pb = b.status === "passed" ? 1 : 0;
    if (pa !== pb) return pa - pb;
    var ka = (a.targetDate || "9999") + (a.startDate || "9999"), kb = (b.targetDate || "9999") + (b.startDate || "9999");
    return ka < kb ? -1 : ka > kb ? 1 : 0;
  });
}
/* 任務屬於哪個階段：還沒通過、預計驗收日最早的優先；都通過了就用最後一個 */
function phaseOfQuest(list, qid){
  var hit = phaseSorted(list).filter(function(p){ return p.questIds.indexOf(qid) >= 0; });
  return hit.filter(function(p){ return p.status !== "passed"; })[0] || hit[hit.length - 1] || null;
}
/* 階段目標日期已過、還沒通過：提示重新評估（不是公司驗收失敗） */
function phaseOverdue(p, now){ return !!(p && p.targetDate && p.targetDate < now && p.status !== "passed" && !p.completedDate); }

/* ---------- 更新一個階段（自己改或 AI 教練匯入共用）：改日期、狀態都留歷史 ----------
   x 只放要改的欄位；空字串＝清掉日期。回傳改了哪些欄位的說明（空陣列＝沒變） */
function phaseUpdate(p, x, by, at, reason){
  var ch = [];
  by = by === "coach" ? "coach" : "self";
  reason = phStr(reason, 120);
  if (x.name != null){ var nm = phStr(x.name, 40); if (nm && nm !== p.name){ ch.push("名稱「" + p.name + "」→「" + nm + "」"); p.name = nm; } }
  if (x.questIds != null){ var q = phList(x.questIds, PHASE_QID_RE, PHASE_QUESTS_MAX); if (q.join(" ") !== p.questIds.join(" ")){ ch.push("任務 " + p.questIds.length + " → " + q.length + " 個"); p.questIds = q; } }
  if (x.criteria != null){ var cr = (Array.isArray(x.criteria) ? x.criteria : []).map(function(c){ return phStr(c, 120); }).filter(Boolean).slice(0, PHASE_CRIT_MAX); if (cr.join("\n") !== p.criteria.join("\n")){ ch.push("能力驗收條件"); p.criteria = cr; } }
  if (x.milestoneIds != null){ var ms = phList(x.milestoneIds, PHASE_MS_RE, 6); if (ms.join(" ") !== p.milestoneIds.join(" ")){ ch.push("關聯公司驗收"); p.milestoneIds = ms; } }
  if (x.note != null){ var nt = phStr(x.note, 200); if (nt !== p.note){ ch.push("備註"); p.note = nt; } }
  PHASE_DATE_FIELDS.forEach(function(k){
    if (x[k] == null) return;
    var v = phDate(x[k]); if (x[k] !== "" && !v) return;
    if (v === p[k]) return;
    var h = {at:at, field:k, from:p[k], to:v, by:by}; if (reason) h.reason = reason;
    p.dateHistory.unshift(h); p.dateHistory = p.dateHistory.slice(0, PHASE_HIST_MAX);
    ch.push(PHASE_FIELD_NAMES[k] + " " + (p[k] ? p[k].slice(5) : "（未定）") + " → " + (v ? v.slice(5) : "（未定）"));
    p[k] = v;
  });
  var s = x.status != null && PHASE_STATUS[x.status] ? x.status : null;
  if (!s && p.status === "none" && (p.startDate || p.targetDate)) s = "planned";   // 有了日期就是「已排程」
  if (s && s !== p.status){
    var sh = {at:at, from:p.status, to:s, by:by}; if (reason) sh.reason = reason;
    p.statusHistory.unshift(sh); p.statusHistory = p.statusHistory.slice(0, PHASE_HIST_MAX);
    ch.push("狀態 " + PHASE_STATUS[p.status] + " → " + PHASE_STATUS[s]);
    p.status = s;
  }
  if (ch.length) p.updatedAt = at;
  return ch;
}
function phaseNew(id, at){ return phaseNorm({id:id, name:id, updatedAt:at}); }

/* ---------- 公司驗收的必要任務、驗收前置 ----------
   必要任務：公司驗收項目對應的任務（MILESTONES 的 items[].q），連同它們還沒完成的前置知識（一路往前找）。
   回傳 {任務id: [驗收id]}。done(id) 給了的話，已完成的任務不算（但仍會往前找它的前置） */
function phaseRequiredMap(milestones, preOf, done){
  var o = {};
  (milestones || []).forEach(function(ms){
    var seen = {};
    var visit = function(id){
      if (seen[id]) return; seen[id] = 1;
      if (!done || !done(id)){ o[id] = o[id] || []; if (o[id].indexOf(ms.id) < 0) o[id].push(ms.id); }
      (preOf(id) || []).forEach(visit);
    };
    (ms.items || []).forEach(function(it){ (it.q || []).forEach(visit); });
  });
  return o;
}
/* 驗收前置：P1、P2 但卻是「驗收必要任務」（公司驗收項目或 P0）的前置條件。排程時要跟 P0 一樣優先。
   ids：所有任務 id；回傳 {任務id: [依賴它的必要任務 id]} */
function phaseCriticalPre(ids, preOf, priOf, milestones){
  var roots = {}, o = {};
  ids.forEach(function(id){ if (priOf(id) === "P0") roots[id] = 1; });
  (milestones || []).forEach(function(ms){ (ms.items || []).forEach(function(it){ (it.q || []).forEach(function(id){ roots[id] = 1; }); }); });
  Object.keys(roots).forEach(function(r){
    var seen = {};
    var visit = function(id){
      (preOf(id) || []).forEach(function(p){
        if (seen[p]) return; seen[p] = 1;
        if (priOf(p) !== "P0"){ o[p] = o[p] || []; if (o[p].indexOf(r) < 0) o[p].push(r); }
        visit(p);
      });
    };
    visit(r);
  });
  return o;
}
/* 排程優先順序：P0 和驗收前置排第一層，其次 P1、P2；同一層裡前置一定排在依賴它的任務前面 */
function phaseRank(id, priOf, crit){ var p = priOf(id); return p === "P0" || (crit && crit[id]) ? 0 : p === "P1" ? 1 : 2; }
function phaseTopo(list, preOf){
  var inList = {}, out = [], seen = {};
  list.forEach(function(id){ inList[id] = 1; });
  var emit = function(id, depth){
    if (seen[id] || depth > 40) return; seen[id] = 1;
    (preOf(id) || []).forEach(function(p){ if (inList[p]) emit(p, depth + 1); });
    out.push(id);
  };
  list.forEach(function(id){ emit(id, 0); });
  return out;
}

/* ---------- 進度、份量與可用時間 ----------
   ctx：{today, done(id), min(id) 預估分鐘, blocked(id) 等待 Mentor, daily, review 每個學習日的複習分鐘, speed 實際／預估的倍率} */
function phaseProgress(p, ctx){
  var left = p.questIds.filter(function(id){ return !ctx.done(id); });
  return {total:p.questIds.length, done:p.questIds.length - left.length, left:left, leftMin:left.reduce(function(a, id){ return a + (ctx.min(id) || 0); }, 0),
    blocked:ctx.blocked ? left.filter(ctx.blocked) : []};
}
/* 某段日期 B 軌真的能拿來學新東西的分鐘：可排時間（已扣緩衝）再扣掉每個學習日的複習時間；假日自由安排不算 */
function phaseCapacity(daily, from, to, review){
  var n = 0, d = from, guard = 0;
  while (d <= to && guard++ < 400){
    var b = dailyBudget(daily, d);
    if (!b.free && b.plan > 0) n += Math.max(0, b.plan - Math.min(review || 0, b.plan));
    d = memAdd(d, 1);
  }
  return n;
}
/* 最近的實際學習速度：完成而且有記實際時間的項目，實際分鐘／預估分鐘。樣本少於 3 個就當 1 */
function phaseSpeed(plan, from, to){
  var a = 0, e = 0, n = 0;
  (plan && plan.days || []).forEach(function(d){
    if (d.date < from || d.date > to) return;
    d.items.forEach(function(it){ if (it.s === "done" && it.act != null && it.min > 0 && !it.moved){ a += it.act; e += it.min; n++; } });
  });
  if (n < 3 || !e) return 1;
  return Math.max(0.5, Math.min(3, Math.round(a / e * 100) / 100));
}
/* 份量檢查：依預計驗收日排序，累加「到這個階段為止還要做的分鐘 × 速度」，跟從今天到那天的可用時間比。
   回傳 {階段id: {need, cap, ok, from, to}}；已通過或沒有預計驗收日的不算 */
function phaseLoad(list, ctx){
  var out = {}, acc = 0, counted = {};
  phaseSorted(list).forEach(function(p){
    if (p.status === "passed" || !p.targetDate) return;
    var pr = phaseProgress(p, ctx), own = 0;
    pr.left.forEach(function(id){ if (!counted[id]){ counted[id] = 1; own += ctx.min(id) || 0; } });   // 同一個任務出現在兩個階段只算一次
    acc += own;
    var from = ctx.today, cap = p.targetDate < from ? 0 : phaseCapacity(ctx.daily, from, p.targetDate, ctx.review);
    var need = Math.round(acc * (ctx.speed || 1));
    out[p.id] = {need:need, own:Math.round(own * (ctx.speed || 1)), cap:cap, ok:need <= cap, to:p.targetDate};
  });
  return out;
}

/* ---------- 檢查一份階段清單（匯入預覽和實務頁共用） ----------
   ctx 除了 phaseProgress 的欄位，還要：{quest(id) 存在, title(id), msDate(id) 公司驗收日, preOf(id), required {任務id:[驗收id]}, accepted(msId)}
   ids：只檢查這些階段（匯入時只看有動到的）；沒給就全部 */
function phaseWarnings(list, ctx, ids){
  var w = [], now = ctx.today, only = ids ? function(p){ return ids.indexOf(p.id) >= 0; } : function(){ return true; };
  var live = list.filter(function(p){ return p.status !== "passed"; });
  var where = {};
  live.forEach(function(p){ p.questIds.forEach(function(id){ (where[id] = where[id] || []).push(p); }); });
  var load = phaseLoad(list, ctx);
  list.filter(only).forEach(function(p){
    var nm = "「" + p.name + "」";
    if (p.startDate && p.targetDate && p.startDate > p.targetDate) w.push(nm + " 的預計開始 " + p.startDate.slice(5) + " 晚於預計驗收 " + p.targetDate.slice(5));
    if (phaseOverdue(p, now)) w.push(nm + " 的階段目標 " + p.targetDate.slice(5) + " 已經過了：請依實際進度重新評估（這不代表公司驗收失敗）");
    if (p.status === "passed") return;
    /* 跟公司驗收日比：只有含「驗收必要任務」時才提醒，其他課程不用硬塞在公司驗收前 */
    var msIds = p.milestoneIds.slice();
    p.questIds.forEach(function(id){ (ctx.required[id] || []).forEach(function(m){ if (msIds.indexOf(m) < 0) msIds.push(m); }); });
    msIds.forEach(function(m){
      var md = ctx.msDate(m); if (!md || !p.targetDate || p.targetDate <= md || (ctx.accepted && ctx.accepted(m))) return;
      var need = p.questIds.filter(function(id){ return !ctx.done(id) && (ctx.required[id] || []).indexOf(m) >= 0; });
      if (need.length) w.push(nm + " 的目標 " + p.targetDate.slice(5) + " 晚於公司驗收 " + md.slice(5) + "，其中 " + need.join(" ") + " 是驗收必要能力：公司驗收日不變，請重新排序或跟 Mentor 確認");
    });
    /* 前置條件：前置排在比較晚的階段 */
    p.questIds.forEach(function(id){
      if (ctx.done(id)) return;
      (ctx.preOf(id) || []).forEach(function(pre){
        if (ctx.done(pre)) return;
        var other = phaseOfQuest(live, pre);
        if (other && other.id !== p.id && other.targetDate && p.targetDate && other.targetDate > p.targetDate) w.push(nm + " 的 " + id + " 需要先學 " + pre + "，但 " + pre + " 排在比較晚的階段「" + other.name + "」（" + other.targetDate.slice(5) + "）");
      });
    });
    var pr = phaseProgress(p, ctx);
    if (pr.blocked.length && p.status !== "mentor") w.push(nm + " 的 " + pr.blocked.join(" ") + " 在等待 Mentor 安排：不會自動排進個人學習，階段日期請保留彈性");
    var L = load[p.id];
    if (L && !L.ok && p.targetDate >= now) w.push(nm + " 依每日可用時間（已扣緩衝和複習）" + (ctx.speed && ctx.speed !== 1 ? "和最近的實際速度（×" + ctx.speed + "）" : "") + "估算：到 " + p.targetDate.slice(5) + " 約可排 " + L.cap + " 分鐘，但累計還需要 " + L.need + " 分鐘");
  });
  Object.keys(where).forEach(function(id){
    var ps = where[id]; if (ps.length < 2 || !ps.some(only)) return;
    w.push(id + " 同時出現在 " + ps.map(function(p){ return "「" + p.name + "」"; }).join("、") + "：「學習目標」以預計驗收日最早的為準");
  });
  return w;
}
/* 還沒放進任何階段的驗收必要任務（只看還沒正式驗收、日期還沒過的公司驗收） */
function phaseUnassigned(list, ctx){
  var inAny = {};
  list.forEach(function(p){ p.questIds.forEach(function(id){ inAny[id] = 1; }); });
  return Object.keys(ctx.required).filter(function(id){
    return !inAny[id] && !ctx.done(id) && ctx.quest(id) && ctx.required[id].some(function(m){ var d = ctx.msDate(m); return d && d >= ctx.today && !(ctx.accepted && ctx.accepted(m)); });
  });
}

/* ---------- AI 教練匯入：比對、合併 ----------
   cur：目前的 st.learningPhases；inc：計畫 JSON 的 phases（原始資料）；ctx：同上，再加 at（時間戳）
   規則：
   - 用 id 對應：已有的只改有寫到的欄位，沒寫到的階段完全不動（匯入不會刪掉任何階段）
   - 日期、狀態的變更都留歷史（by:"coach"，reason 用 why）
   - 不存在的任務 id、公司驗收 id 拿掉並提醒；預計開始晚於預計驗收的那個階段不匯入
   - 實際完成日期（completedDate）只由使用者記錄；AI 教練不能把階段標成「已通過」，已通過的階段不會被改
   - 公司驗收必要任務不能被移出所有階段：沒有被放到別的階段的話，留在原本的階段並提醒
   回傳 {errs, warns, phases（合併後）, changes:[{id, name, isNew, ch:[]}]} */
function phaseCheck(cur, inc, ctx){
  var errs = [], warns = [], changes = [], at = ctx.at || ctx.today;
  var list = phaseNormalize(JSON.parse(JSON.stringify(cur || [])));
  if (!Array.isArray(inc)){ errs.push("phases 要是陣列"); return {errs:errs, warns:warns, phases:list, changes:changes}; }
  var touched = [], seenInc = {}, removedReq = [];
  inc.slice(0, PHASE_MAX).forEach(function(raw, i){
    if (!raw || typeof raw !== "object"){ warns.push("第 " + (i + 1) + " 個階段不是物件，略過"); return; }
    var id = String(raw.id == null ? "" : raw.id).trim();
    if (!PHASE_ID_RE.test(id)){ warns.push("第 " + (i + 1) + " 個階段的 id「" + id.slice(0, 30) + "」不合格（英數字、- 或 _，最多 20 字），略過"); return; }
    if (seenInc[id]){ warns.push("階段 " + id + " 出現兩次，只用第一次"); return; }
    seenInc[id] = 1;
    var old = phaseFind(list, id), x = {}, has = function(k){ return Object.prototype.hasOwnProperty.call(raw, k); };
    /* 寬鬆一點：quests、start、due 這幾個常見寫法也收 */
    var alias = {questIds:["questIds", "quests"], startDate:["startDate", "start"], targetDate:["targetDate", "due", "target"], milestoneIds:["milestoneIds", "milestones"]};
    var pick = function(k){ var ks = alias[k] || [k]; for (var j = 0; j < ks.length; j++) if (has(ks[j])) return {v:raw[ks[j]]}; return null; };
    if (old && old.status === "passed"){ warns.push("「" + old.name + "」已經通過，保留原本的紀錄，這次不修改"); return; }
    if (!old && list.length >= PHASE_MAX){ warns.push("階段最多 " + PHASE_MAX + " 個，" + id + " 沒有新增"); return; }
    var nm = pick("name"); if (nm) x.name = nm.v;
    var cr = pick("criteria"); if (cr) x.criteria = Array.isArray(cr.v) ? cr.v : [cr.v];
    var nt = pick("note"); if (nt) x.note = nt.v;
    var qs = pick("questIds");
    if (qs){
      var q = (Array.isArray(qs.v) ? qs.v : []).map(function(v){ return String(v).trim(); });
      var bad = q.filter(function(v){ return !ctx.quest(v); });
      if (bad.length) warns.push((old ? old.name : id) + "：任務 id " + bad.join("、") + " 不存在，已拿掉");
      x.questIds = q.filter(function(v){ return ctx.quest(v); });
    }
    var ms = pick("milestoneIds");
    if (ms){
      var m = (Array.isArray(ms.v) ? ms.v : []).map(function(v){ return String(v).trim(); });
      var badm = m.filter(function(v){ return !ctx.msDate(v); });
      if (badm.length) warns.push((old ? old.name : id) + "：公司驗收 id " + badm.join("、") + " 不存在，已拿掉（公司驗收日期不能由階段新增或修改）");
      x.milestoneIds = m.filter(function(v){ return !!ctx.msDate(v); });
    }
    var badDate = false;
    ["startDate", "targetDate"].forEach(function(k){
      var v = pick(k); if (!v) return;
      if (v.v === "" || v.v == null){ x[k] = ""; return; }
      if (!memIsDate(v.v)){ warns.push((old ? old.name : id) + " 的" + PHASE_FIELD_NAMES[k] + "「" + String(v.v).slice(0, 20) + "」不是 YYYY-MM-DD，這個日期沒有更新"); return; }
      x[k] = v.v;
    });
    var s0 = old ? old.startDate : "", t0 = old ? old.targetDate : "";
    var s1 = x.startDate != null ? x.startDate : s0, t1 = x.targetDate != null ? x.targetDate : t0;
    if (s1 && t1 && s1 > t1){ warns.push((old ? "「" + old.name + "」" : id) + " 的預計開始 " + s1.slice(5) + " 晚於預計驗收 " + t1.slice(5) + "，這個階段沒有匯入"); badDate = true; }
    if (badDate) return;
    if (has("completedDate") && raw.completedDate) warns.push((old ? old.name : id) + "：實際完成日期要在網站上自己記錄，匯入不會改");
    if (has("status")){
      if (raw.status === "passed") warns.push((old ? old.name : id) + "：「已通過」要在網站上由你自己確認，狀態沒有改成已通過");
      else if (PHASE_STATUS[raw.status]) x.status = raw.status;
      else warns.push((old ? old.name : id) + " 的狀態「" + String(raw.status).slice(0, 20) + "」不認得，沒有更新");
    }
    var p = old || phaseNew(id, at), isNew = !old;
    var before = old ? old.questIds.slice() : [];
    var ch = phaseUpdate(p, x, "coach", at, raw.why || raw.reason);
    if (isNew){ list.push(p); ch.unshift("新增階段"); }
    before.forEach(function(qid){ if (p.questIds.indexOf(qid) < 0 && ctx.required[qid] && !ctx.done(qid)) removedReq.push({p:p, q:qid}); });
    if (ch.length){ changes.push({id:id, name:p.name, isNew:isNew, ch:ch}); touched.push(id); }
  });
  /* 驗收必要能力不能從所有階段消失 */
  removedReq.forEach(function(r){
    var still = list.some(function(p){ return p.questIds.indexOf(r.q) >= 0; });
    if (still) return;
    r.p.questIds.push(r.q);
    warns.push(r.q + "「" + ctx.title(r.q) + "」是公司驗收 " + ctx.required[r.q].join("、") + " 的必要能力，不能從學習階段移除，已留在「" + r.p.name + "」");
  });
  warns = warns.concat(phaseWarnings(list, ctx, touched));
  var un = phaseUnassigned(list, ctx);
  if (un.length && list.length) warns.push("還沒放進任何階段的驗收必要任務：" + un.join(" "));
  return {errs:errs, warns:warns, phases:list, changes:changes};
}
/* 自己在網站上改：同樣不能把驗收必要任務移出所有階段。回傳錯誤訊息（空字串＝可以） */
function phaseRemoveBlock(list, id, newQuestIds, ctx){
  var p = phaseFind(list, id); if (!p) return "";
  var gone = p.questIds.filter(function(q){ return newQuestIds.indexOf(q) < 0 && ctx.required[q] && !ctx.done(q); });
  gone = gone.filter(function(q){ return !list.some(function(o){ return o.id !== id && o.questIds.indexOf(q) >= 0; }); });
  return gone.length ? gone.join(" ") + " 是公司驗收必要能力，要先放進別的階段才能從這裡移除" : "";
}
