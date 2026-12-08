/* 記憶殿堂（核心）：間隔複習排程（SRS）、知識熟練度、每日上限、錯題練習、每週試煉選題、筆記匯出。
   這個檔案不碰畫面，要在 lessons*.js、plan.js 之後、state.js 之前載入（state.js 的存檔遷移會用到這裡的函式）。
   跟「今天」有關的函式都要傳入 now（YYYY-MM-DD），方便測試跨日情境。

   名詞
   - 知識點（knowledgeId）：一堂課（LESSONS 的 key，例如 c1）。通過那一課的小測驗，就加入複習排程。
   - 熟練度 Lv.0–5：系統根據練習表現「估算」的指標，跟任務完成、XP、學習狀態分開計算，不代表真實的大腦記憶保留率。 */
"use strict";

var MEM_INTERVALS = [1, 3, 7, 14, 30, 60, 90];   // 第 1、3、7、14、30、60、90 天
var MEM_CAP_DEFAULT = 15;                        // 每日複習上限（知識點數）
var MEM_CAP_OPTIONS = [5, 10, 15, 20, 30];
var MEM_HIST_MAX = 40;                           // 每個知識點最多留幾筆複習紀錄
var MEM_ABYSS_MAX = 200;
var MEM_TYPES = {recall:"觀念回憶", fill:"程式碼填空", predict:"結果預測", debug:"錯誤排查", apply:"工作情境應用"};
var MEM_TYPE_ORDER = ["recall", "fill", "predict", "debug", "apply"];
var MEM_CODE_TYPES = ["fill", "predict", "debug"];
var MEM_SELF = {forgot:0, fuzzy:1, good:2};
var MEM_SELF_LABEL = {forgot:"忘記了", fuzzy:"有點模糊", good:"完全理解"};
var MEM_REASONS = ["觀念混淆", "語法記錯", "看錯題目或粗心", "完全沒印象", "被相似的知識搞混"];
var MASTERY = [
  {n:"尚未學習", how:"還沒通過這一課的小測驗"},
  {n:"有基本印象", how:"通過小測驗，已加入複習排程"},
  {n:"能主動回憶", how:"隔 1 天以上的複習中，不靠提示答對 1 次"},
  {n:"能獨立實作", how:"再用 2 種程式碼題型（填空、結果預測、錯誤排查）獨立答對，或通過程式實作的獨立挑戰"},
  {n:"能解釋、除錯與應用", how:"錯誤排查題和工作情境題都在間隔複習中獨立答對（至少 3 次有效複習）"},
  {n:"長期穩定", how:"到 Lv.4 之後，又在隔 14 天以上的複習中答對，而且連續答對 3 次以上（只算隔天以上的有效複習）"}
];
/* 每日學習流程（分鐘）。忙碌模式只複習。 */
var MEM_MODES = {
  busy:{n:"忙碌模式", total:10, review:10, learn:0, build:0, note:0, items:6},
  "30":{n:"30 分鐘", total:30, review:10, learn:15, build:5, note:0, items:8},
  "60":{n:"60 分鐘", total:60, review:10, learn:30, build:15, note:5, items:10},
  "90":{n:"90 分鐘", total:90, review:15, learn:45, build:20, note:10, items:15}
};

/* ---------- 日期（自己帶一份，測試時不用載入 state.js） ---------- */
function memPad(n){ return (n < 10 ? "0" : "") + n; }
function memFmt(d){ return d.getFullYear() + "-" + memPad(d.getMonth() + 1) + "-" + memPad(d.getDate()); }
function memParse(s){ var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
function memAdd(s, k){ var d = memParse(s); d.setDate(d.getDate() + k); return memFmt(d); }
function memDiff(a, b){ return Math.round((memParse(b) - memParse(a)) / 864e5); }   // b - a（天）
function memIsDate(s){ return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s); }
function memWeekKey(now){ var d = memParse(now), wd = (d.getDay() + 6) % 7; return memAdd(now, -wd); }   // 那一週的星期一

/* ---------- 資料結構 ---------- */
function memBlank(){
  return {v:1, items:{}, abyss:{}, notes:{}, trials:{}, days:{}, snap:{}, settings:{cap:MEM_CAP_DEFAULT, mode:"60"}, lastRebalance:"", imported:false};
}
function memNewItem(kid, learnedAt){
  return {knowledgeId:kid, learnedAt:learnedAt, masteryLevel:1, cap:5, step:0, lastReviewedAt:"", nextReviewAt:memAdd(learnedAt, 1),
    reviewCount:0, correctCount:0, incorrectCount:0, assistedCount:0, consecutiveCorrect:0, relearn:false, reviewHistory:[]};
}
function memObj(x){ return !!x && typeof x === "object" && !Array.isArray(x); }
function memNum(x, d){ return typeof x === "number" && isFinite(x) ? x : d; }
/* 把任何東西整理成合法的 mem 結構：壞掉的欄位補預設值，不認得的欄位原樣保留 */
function memNormalize(x){
  var m = memBlank();
  if (!memObj(x)) return m;
  Object.keys(x).forEach(function(k){ if (!m.hasOwnProperty(k)) m[k] = x[k]; });
  ["abyss", "notes", "trials", "days", "snap"].forEach(function(k){ m[k] = memObj(x[k]) ? x[k] : {}; });
  if (memObj(x.settings)){
    var cap = +x.settings.cap; m.settings.cap = cap >= 1 && cap <= 100 ? Math.round(cap) : MEM_CAP_DEFAULT;
    m.settings.mode = MEM_MODES[x.settings.mode] ? String(x.settings.mode) : "60";
  }
  m.lastRebalance = memIsDate(x.lastRebalance) ? x.lastRebalance : "";
  m.imported = !!x.imported;
  if (memObj(x.items)) Object.keys(x.items).forEach(function(k){
    var it = x.items[k]; if (!memObj(it) || !memIsDate(it.learnedAt)) return;
    var n = memNewItem(k, it.learnedAt);
    Object.keys(it).forEach(function(f){ n[f] = it[f]; });
    n.knowledgeId = k;
    n.step = Math.max(0, Math.min(MEM_INTERVALS.length - 1, Math.round(memNum(it.step, 0))));
    n.cap = Math.max(1, Math.min(5, Math.round(memNum(it.cap, 5))));
    n.masteryLevel = Math.max(0, Math.min(5, Math.round(memNum(it.masteryLevel, 1))));
    if (!memIsDate(n.nextReviewAt)) n.nextReviewAt = memAdd(n.learnedAt, 1);
    if (!memIsDate(n.lastReviewedAt)) n.lastReviewedAt = "";
    ["reviewCount", "correctCount", "incorrectCount", "assistedCount", "consecutiveCorrect"].forEach(function(f){ n[f] = Math.max(0, Math.round(memNum(it[f], 0))); });
    n.relearn = !!it.relearn;
    n.reviewHistory = Array.isArray(it.reviewHistory) ? it.reviewHistory.filter(memObj).slice(-MEM_HIST_MAX) : [];
    m.items[k] = n;
  });
  return m;
}
function memHasData(m){ return memObj(m) && ((memObj(m.items) && Object.keys(m.items).length > 0) || (memObj(m.notes) && Object.keys(m.notes).length > 0)); }

/* ---------- 每日負載與上限 ---------- */
function memCap(m){ return (m.settings && m.settings.cap) || MEM_CAP_DEFAULT; }
function memLoadMap(m, skip){
  var o = {}; Object.keys(m.items).forEach(function(k){ if (k !== skip){ var d = m.items[k].nextReviewAt; o[d] = (o[d] || 0) + 1; } }); return o;
}
/* 找一天放這個知識點：目標日當天滿了（達到 limit），就往後找負載最小的一天。
   window：最多往後延幾天（間隔越長，延後幾天影響越小） */
function memPlace(m, target, win, limit, skip, load){
  load = load || memLoadMap(m, skip);
  var best = target, bestN = Infinity;
  for (var i = 0; i <= win; i++){
    var d = memAdd(target, i), n = load[d] || 0;
    if (n < limit) return d;
    if (n < bestN){ bestN = n; best = d; }
  }
  return best;
}
function memWindow(iv){ return iv <= 1 ? 0 : Math.min(5, Math.max(1, Math.round(iv * 0.15))); }

/* ---------- 加入排程（通過小測驗之後） ----------
   learned：{知識點id: 通過日期}。很久以前學過的（舊存檔）不會全部擠在今天：每天最多放上限的一半，依優先順序往後排。 */
function memSeed(m, learned, now, priFn){
  var add = Object.keys(learned).filter(function(k){ return !m.items[k] && memIsDate(learned[k]); });
  if (!add.length) return 0;
  add.sort(function(a, b){ return (priFn ? priFn(b) - priFn(a) : 0) || (learned[a] < learned[b] ? -1 : learned[a] > learned[b] ? 1 : 0) || (a < b ? -1 : 1); });
  var load = memLoadMap(m), cap = memCap(m), limit = Math.max(1, Math.ceil(cap / 2));
  add.forEach(function(k){
    var it = memNewItem(k, learned[k]), target = it.nextReviewAt < now ? now : it.nextReviewAt;
    var old = learned[k] < memAdd(now, -1);   // 前天以前學的（舊存檔帶進來的）
    it.nextReviewAt = memPlace(m, target, old ? 30 : 2, old ? limit : cap, null, load);
    load[it.nextReviewAt] = (load[it.nextReviewAt] || 0) + 1;
    m.items[k] = it;
  });
  return add.length;
}

/* ---------- 今天要複習哪些 ---------- */
function memDue(m, now){ return Object.keys(m.items).filter(function(k){ return m.items[k].nextReviewAt <= now; }); }
function memOpenAbyss(m, kid){ return Object.keys(m.abyss).filter(function(e){ var a = m.abyss[e]; return !a.solved && (!kid || a.kid === kid); }); }
/* 排序分數：要重新學習 > 錯題練習 > 過期越久 > 熟練度越低 > 驗收直接用到（P0） */
function memPriority(m, kid, now, priFn){
  var it = m.items[kid], s = 0;
  if (it.relearn) s += 100;
  if (memOpenAbyss(m, kid).length) s += 50;
  s += Math.min(30, Math.max(0, memDiff(it.nextReviewAt, now))) * 2;
  s += (5 - it.masteryLevel) * 5;
  if (priFn) s += priFn(kid);
  return s;
}
function memReviewedToday(m, now){ var d = m.days[now]; return d && Array.isArray(d.ks) ? d.ks.length : 0; }
function memQueue(m, now, limit, priFn){
  var due = memDue(m, now).sort(function(a, b){ return memPriority(m, b, now, priFn) - memPriority(m, a, now, priFn) || (a < b ? -1 : 1); });
  var left = Math.max(0, memCap(m) - memReviewedToday(m, now));
  return due.slice(0, Math.min(left, limit == null ? left : limit));
}
/* 好幾天沒複習時：超過每日上限的部分，依優先順序平均排到之後幾天，不會一次堆在同一天。每天最多執行一次。 */
function memRebalance(m, now, priFn){
  if (m.lastRebalance === now) return 0;
  m.lastRebalance = now;
  var cap = memCap(m), due = memDue(m, now).sort(function(a, b){ return memPriority(m, b, now, priFn) - memPriority(m, a, now, priFn) || (a < b ? -1 : 1); });
  if (due.length <= cap) return 0;
  var move = due.slice(cap), load = memLoadMap(m);
  move.forEach(function(k){ load[m.items[k].nextReviewAt]--; });
  move.forEach(function(k){
    var d = memPlace(m, memAdd(now, 1), 60, cap, null, load);
    m.items[k].nextReviewAt = d; load[d] = (load[d] || 0) + 1;
  });
  return move.length;
}
function memUpcoming(m, now, days){
  var out = [];
  for (var i = 0; i < days; i++){
    var d = memAdd(now, i), n = Object.keys(m.items).filter(function(k){ var x = m.items[k].nextReviewAt; return i === 0 ? x <= d : x === d; }).length;
    out.push({date:d, n:n});
  }
  return out;
}

/* ---------- 評分 ----------
   客觀結果優先於自評：最後的分數取兩者「比較低」的那一個。
   correct = 2、assisted（用了提示或看了答案）= 1、wrong = 0；完全理解 = 2、有點模糊 = 1、忘記了 = 0 */
function memGrade(result, self){
  var o = result === "correct" ? 2 : result === "assisted" ? 1 : 0;
  var s = MEM_SELF.hasOwnProperty(self) ? MEM_SELF[self] : 2;
  return Math.min(o, s);
}

/* ---------- 熟練度（只看「有效複習」：隔 1 天以上、不靠提示、自評不是忘記了的答對） ---------- */
function memEvidence(item, indep){
  if (!item) return 0;
  var counted = item.reviewHistory.filter(function(h){ return h.k; });
  if (!counted.length) return 1;
  var types = {}; counted.forEach(function(h){ types[h.t] = 1; });
  var code = MEM_CODE_TYPES.filter(function(t){ return types[t]; }).length;
  if (!(counted.length >= 2 && (code >= 2 || indep))) return 2;
  if (!(counted.length >= 3 && types.debug && types.apply)) return 3;
  /* Lv.5：到 Lv.4 之後，還要再有一次隔 14 天以上的有效複習，而且目前連續答對 3 次以上 */
  var seen = {}, at4 = -1;
  for (var i = 0; i < counted.length && at4 < 0; i++){ seen[counted[i].t] = 1; if (i >= 2 && seen.debug && seen.apply) at4 = i; }
  var later = counted.slice(at4 + 1).some(function(h){ return h.gap >= 14; });
  if (!(item.consecutiveCorrect >= 3 && later)) return 4;
  return 5;
}
function memRecompute(m, indepFn){
  var changed = false;
  Object.keys(m.items).forEach(function(k){
    var it = m.items[k], lv = Math.min(memEvidence(it, indepFn ? indepFn(k) : false), it.cap);
    if (lv < 1) lv = 1;
    if (lv !== it.masteryLevel){ it.masteryLevel = lv; changed = true; }
  });
  return changed;
}

/* ---------- 記錄一次作答 ----------
   res：{qid, t（題型）, r:"correct"|"wrong"|"assisted", self:"forgot"|"fuzzy"|"good", ans, rec（錯題練習要存的題目快照）}
   ctx：review（到期複習，影響排程和熟練度）、trial（每週試煉）、practice（額外練習：不提升熟練度，答錯會提早複習） */
function memApply(m, kid, res, now, ctx, indep, priFn){
  var it = m.items[kid]; if (!it) return null;
  ctx = ctx || "review";
  var prevDate = it.lastReviewedAt || it.learnedAt, gap = Math.max(0, memDiff(prevDate, now));
  var g = memGrade(res.r, res.self), before = it.masteryLevel, beforeStep = it.step, beforeNext = it.nextReviewAt;
  var counted = ctx !== "practice" && res.r === "correct" && res.self !== "forgot" && gap >= 1;
  var schedule = ctx === "review" || (ctx === "trial" && (res.r === "wrong" || it.nextReviewAt <= now));

  if (ctx !== "practice"){
    it.reviewCount++;
    if (res.r === "correct") it.correctCount++; else if (res.r === "wrong") it.incorrectCount++; else it.assistedCount++;
    if (res.r !== "correct" || res.self === "forgot") it.consecutiveCorrect = 0;
    else if (g === 2 && counted) it.consecutiveCorrect++;   // 同一天重複答對不算「連續答對」
  }
  if (schedule){
    if (g === 2){ it.step = Math.min(it.step + 1, MEM_INTERVALS.length - 1); it.relearn = false; }
    else if (g === 1){ if (res.r === "assisted") it.step = Math.max(0, it.step - 1); }   // 有點模糊：維持；靠提示：縮短
    else { it.step = 0; it.relearn = true; }
    var iv = g === 0 ? 1 : MEM_INTERVALS[it.step];
    it.nextReviewAt = memPlace(m, memAdd(now, iv), memWindow(iv), memCap(m), kid);
    it.lastReviewedAt = now;
  } else if (ctx !== "review" && (res.r === "wrong" || res.self === "forgot")){
    // 練習或試煉中答錯：不重設進度，但退一階、提早到明天複習
    it.step = Math.max(0, it.step - 1);
    if (it.nextReviewAt > memAdd(now, 1)) it.nextReviewAt = memAdd(now, 1);
    if (ctx === "trial") it.lastReviewedAt = now;
  } else if (ctx === "trial") it.lastReviewedAt = now;

  if (ctx !== "practice"){
    if (g === 0 && res.r === "wrong") it.cap = Math.max(1, before - 1);   // 答錯：熟練度最多降 1 級，不會直接升
    else if (counted) it.cap = Math.min(5, it.cap + 1);
  }
  it.reviewHistory.push({d:now, q:res.qid || "", t:res.t || "recall", r:res.r, s:res.self || "", g:g, st:it.step, iv:memDiff(now, it.nextReviewAt), gap:gap, c:ctx, k:counted ? 1 : 0});
  if (it.reviewHistory.length > MEM_HIST_MAX) it.reviewHistory = it.reviewHistory.slice(-MEM_HIST_MAX);
  var lv = Math.min(memEvidence(it, indep), it.cap); it.masteryLevel = Math.max(1, lv);

  /* 每日統計：ks = 今天複習過的知識點（每日上限算這個）；practice 另外算，不給 XP */
  var day = m.days[now] || (m.days[now] = {n:0, ok:0, ks:[], p:0});
  if (!Array.isArray(day.ks)) day.ks = [];
  if (ctx === "practice") day.p = (day.p || 0) + 1;
  else { day.n++; if (res.r === "correct") day.ok++; if (day.ks.indexOf(kid) < 0) day.ks.push(kid); }

  /* 錯題練習 */
  if (res.rec && (res.r === "wrong" || res.abyss)) memAbyssAdd(m, kid, res.rec, now, res.ans);   // 答錯、看答案、自評忘記了
  memOpenAbyss(m, kid).forEach(function(e){
    var a = m.abyss[e]; a.due = it.nextReviewAt;
    if (counted && a.last < now){ a.fix = (a.fix || 0) + 1; if (a.fix >= 2){ a.solved = true; a.solvedAt = now; } }
    else if (res.r === "wrong" && a.last < now) a.fix = 0;
  });
  memSnap(m, now);
  return {before:before, after:it.masteryLevel, g:g, counted:counted, step:it.step, beforeStep:beforeStep, next:it.nextReviewAt, beforeNext:beforeNext};
}

/* ---------- 錯題練習 ----------
   rec：{qid, t, q, code, opts, right, why, mix:[容易混淆的知識點], reason} */
function memAbyssAdd(m, kid, rec, now, ans){
  var id = kid + "|" + (rec.qid || "?"), a = m.abyss[id], it = m.items[kid];
  var mix = (rec.mix || []).filter(function(x, i, arr){ return x && x !== kid && arr.indexOf(x) === i; }).slice(0, 4);
  if (a){
    a.n = (a.n || 1) + 1; a.last = now; a.solved = false; a.solvedAt = ""; a.fix = 0;
    a.ans = String(ans == null ? "" : ans).slice(0, 300); a.q = String(rec.q || a.q).slice(0, 600); a.code = String(rec.code || "").slice(0, 900);
    a.right = String(rec.right || a.right).slice(0, 300);
    mix.forEach(function(x){ if (a.mix.indexOf(x) < 0) a.mix.push(x); });
    if (!a.reason && rec.reason) a.reason = rec.reason;
  } else {
    m.abyss[id] = {id:id, kid:kid, qid:rec.qid || "", t:rec.t || "recall", q:String(rec.q || "").slice(0, 600), code:String(rec.code || "").slice(0, 900),
      ans:String(ans == null ? "" : ans).slice(0, 300), right:String(rec.right || "").slice(0, 300), why:String(rec.why || "").slice(0, 600),
      reason:rec.reason || "", mix:mix, first:now, last:now, n:1, fix:0, solved:false, solvedAt:"", due:it ? it.nextReviewAt : memAdd(now, 1)};
  }
  memAbyssPrune(m);
  return m.abyss[id];
}
function memAbyssPrune(m){
  var ids = Object.keys(m.abyss); if (ids.length <= MEM_ABYSS_MAX) return;
  ids.filter(function(e){ return m.abyss[e].solved; }).sort(function(a, b){ return m.abyss[a].solvedAt < m.abyss[b].solvedAt ? -1 : 1; })
    .slice(0, ids.length - MEM_ABYSS_MAX).forEach(function(e){ delete m.abyss[e]; });
}

/* ---------- 熟練度快照（趨勢圖用） ---------- */
function memSnap(m, now){
  var ks = Object.keys(m.items); if (!ks.length) return;
  var dist = [0, 0, 0, 0, 0, 0], sum = 0;
  ks.forEach(function(k){ var lv = m.items[k].masteryLevel; dist[lv]++; sum += lv; });
  m.snap[now] = {avg:Math.round(sum / ks.length * 100) / 100, n:ks.length, dist:dist};
  var keys = Object.keys(m.snap).sort(); if (keys.length > 120) keys.slice(0, keys.length - 120).forEach(function(d){ delete m.snap[d]; });
}

/* ---------- 每週記憶試煉選題 ----------
   只從「已學過」（已加入排程）的知識點選。分數：到期複習 > 曾經答錯 > 熟練度低 > 公司即將驗收的重要技能（priFn）。
   typesOf(kid)：這個知識點有哪些題型。回傳 [{kid, t}]，最多 n 題，觀念／程式碼閱讀／除錯／應用平均分配，同一個知識點最多 2 題。 */
function memTrialPlan(m, now, typesOf, priFn, stageOf, n){
  n = n || 12;
  var kids = Object.keys(m.items); if (kids.length < 4) return [];
  var score = {};
  kids.forEach(function(k){
    var it = m.items[k], s = 0;
    if (it.nextReviewAt <= now) s += 40;
    if (it.incorrectCount > 0 || memOpenAbyss(m, k).length) s += 30;
    s += (5 - it.masteryLevel) * 6;
    if (priFn) s += priFn(k);
    s += (k.charCodeAt(0) * 7 + k.length * 13 + memDiff(memWeekKey(now), now)) % 5;   // 每週有一點變化
    score[k] = s;
  });
  var slots = [["recall"], ["predict", "fill"], ["debug"], ["apply"]], per = Math.ceil(n / slots.length), used = {}, stageUse = {}, out = [];
  for (var round = 0; round < per; round++){
    slots.forEach(function(types){
      if (out.length >= n) return;
      var best = null, bestS = -Infinity, bestT = "";
      kids.forEach(function(k){
        if ((used[k] || 0) >= 2) return;
        var have = typesOf(k), t = types.filter(function(x){ return have.indexOf(x) >= 0; })[0];
        if (!t) return;
        var sg = stageOf ? stageOf(k) : 0, s = score[k] - (used[k] || 0) * 25 - (stageUse[sg] || 0) * 6;
        if (s > bestS){ bestS = s; best = k; bestT = t; }
      });
      if (best){ out.push({kid:best, t:bestT}); used[best] = (used[best] || 0) + 1; var sg = stageOf ? stageOf(best) : 0; stageUse[sg] = (stageUse[sg] || 0) + 1; }
    });
  }
  // 觀念題可能不夠（每個知識點都有觀念題，所以通常夠）；不夠時用觀念題補滿
  while (out.length < Math.min(n, kids.length * 2)){
    var k2 = kids.filter(function(k){ return (used[k] || 0) < 2; }).sort(function(a, b){ return score[b] - score[a]; })[0];
    if (!k2) break; out.push({kid:k2, t:"recall"}); used[k2] = (used[k2] || 0) + 1;
  }
  return out;
}

/* ---------- 費曼筆記匯出 ---------- */
var MEM_NOTE_FIELDS = [
  {k:"what", t:"這個知識是什麼？"},
  {k:"why", t:"為什麼需要它？"},
  {k:"figma", t:"它與 Figma 或既有設計知識有什麼關聯？"},
  {k:"when", t:"實際工作中什麼時候會使用？"}
];
function memNoteEmpty(n){ return !n || MEM_NOTE_FIELDS.every(function(f){ return !String(n[f.k] || "").trim(); }); }
function memNotesMarkdown(m, titleOf, now){
  var ks = Object.keys(m.notes).filter(function(k){ return !memNoteEmpty(m.notes[k]); }).sort();
  var md = "# 學習筆記（費曼學習法）\n\n> 匯出日期：" + now + "　·　共 " + ks.length + " 則\n";
  ks.forEach(function(k){
    var n = m.notes[k], it = m.items[k];
    md += "\n## " + (titleOf ? titleOf(k) : k) + "\n\n";
    if (it) md += "- 熟練度（系統估算）：Lv." + it.masteryLevel + " " + MASTERY[it.masteryLevel].n + "\n- 最後更新：" + (n.updatedAt || "") + "\n\n";
    MEM_NOTE_FIELDS.forEach(function(f){ var v = String(n[f.k] || "").trim(); if (v) md += "### " + f.t + "\n\n" + v + "\n\n"; });
  });
  return md;
}

/* ---------- 舊版錯題本 → 錯題練習 ---------- */
function memImportWrong(m, wrong, lessons){
  var n = 0;
  Object.keys(wrong || {}).forEach(function(key){
    var p = key.split(":"), L = lessons[p[0]], it = L && L.quiz && L.quiz[+p[1]], w = wrong[key];
    if (!it || !memObj(w)) return;
    var qid = p[0] + ":quiz:" + p[1], id = p[0] + "|" + qid; if (m.abyss[id]) return;
    var d = memIsDate(w.first) ? w.first : (memIsDate(w.due) ? w.due : "");
    m.abyss[id] = {id:id, kid:p[0], qid:qid, t:"recall", q:it.q, code:"", ans:"（舊版錯題本沒有記錄當時的答案）", right:it.o[it.a], why:it.why || "",
      reason:"", mix:[], first:d, last:d, n:memNum(w.n, 1), fix:w.step >= 2 ? 2 : (w.step || 0), solved:w.step >= 2, solvedAt:w.step >= 2 ? (w.due || d) : "", due:w.due || ""};
    n++;
  });
  return n;
}

/* ---------- 給徽章和畫面用的小統計 ---------- */
function memSolvedCount(m){ return memObj(m) && memObj(m.abyss) ? Object.keys(m.abyss).filter(function(e){ return m.abyss[e].solved; }).length : 0; }
function memNoteCount(m){ return memObj(m) && memObj(m.notes) ? Object.keys(m.notes).filter(function(k){ return !memNoteEmpty(m.notes[k]); }).length : 0; }
function memMaxLevel(m){ var x = 0; if (memObj(m) && memObj(m.items)) Object.keys(m.items).forEach(function(k){ x = Math.max(x, m.items[k].masteryLevel || 0); }); return x; }

/* ---------- 優先順序：P0（驗收直接用到）、30 天內就要驗收的技能 ---------- */
function memPriFn(now){
  return function(kid){
    if (typeof metaOf !== "function") return 0;
    var me = metaOf(kid), s = me.pri === "P0" ? 10 : me.pri === "P1" ? 4 : 0;
    var ms = typeof MS_INDEX !== "undefined" ? MS_INDEX[me.due] : null;
    if (ms){ var d = memDiff(now, ms.date); if (d >= 0 && d <= 30) s += 5; }
    return s;
  };
}
/* ---------- 跟主存檔同步（啟動時、每次存檔前、雲端存檔載入時呼叫）----------
   1. 第一次：把舊版錯題本（st.wrong）匯入錯題練習（st.wrong 原樣保留）
   2. 通過小測驗、還沒排程的知識點 → 加入排程
   3. 依最新的紀錄重算熟練度（程式實作的獨立挑戰也算「能獨立實作」的證據）
   4. 每天第一次：超過每日上限的到期複習，平均排到之後幾天 */
function memSync(s, now){
  if (!memObj(s.mem)) s.mem = memBlank();
  var m = s.mem, changed = false, pri = memPriFn(now), lessons = typeof LESSONS !== "undefined" ? LESSONS : {};
  if (!m.imported){ memImportWrong(m, s.wrong, lessons); m.imported = true; changed = true; }
  var learned = {};
  Object.keys(s.quiz || {}).forEach(function(k){ if (lessons[k] && (lessons[k].quiz || []).length && memIsDate(s.quiz[k])) learned[k] = s.quiz[k]; });
  if (memSeed(m, learned, now, pri)) changed = true;
  if (memRecompute(m, function(k){ return !!(s.level && s.level[k] && s.level[k].lv >= 3); })) changed = true;
  if (memRebalance(m, now, pri)) changed = true;
  return changed;
}
