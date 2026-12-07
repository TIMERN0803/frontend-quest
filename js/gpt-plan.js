/* GPT 學習規劃（雙軌、滾動式）：把目前的進度整理成一段提示詞，複製到 ChatGPT；GPT 回覆的計畫（JSON）貼回來，
   檢查過後「按日期合併」進 st.gpt（v2，格式見 daily-core.js）。不呼叫任何 API、不需要金鑰。
   - 建議用法：每週排一次 7 天的方向，之後每天晚上滾動規劃「明天」。也可以指定從哪一天開始。
   - 重新匯入不會整份取代：已經過去的日子、已經有進度的項目都保留，只更新指定日期和之後。
   - A 軌（公司訓練）的每日紀錄存在 st.coLog，只放去識別化的短句；不算進 B 軌的個人學習時間。
   id 是任務 id（例如 c8），GPT 給的 id 不存在時當成一般待辦。要在 memory.js 之後、main.js 之前載入。 */
"use strict";

var GPT_DAYS = 7;
var GPT_TASK_CAP = 40;   // 提示詞裡「其他可以做的任務」最多列到總數 40 個；驗收相關任務和前置一律全列
var gptUI = {reply:"", err:"", mode:"", start:"", tab:"plan", preview:null};

function gptWeekday(d){ return "日一二三四五六".charAt(memParse(d).getDay()); }
function gptMd(d){ return d.slice(5).replace("-", "/") + "（" + gptWeekday(d) + "）"; }
function gptQuestTitle(id){ var e = QUEST_INDEX[id]; return e ? e.q.t : ""; }
function gptReady(id){ return !!(st.done[id] || st.quiz[id]); }
/* 等待 Mentor 安排的公司實務（A 軌）：對應的公司實務支線任務不自動排進 B 軌 */
function gptBlocked(){ return coTrainBlocked(MILESTONES, st.coTrain, isCompany); }
function gptStamp(){ var d = new Date(); return today() + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()); }
function gptQuestStatus(id){
  if (st.done[id]) return "已完成";
  if (!st.quiz[id] && !st.work[id]) return "未開始";
  var s = [];
  if (LESSONS[id]) s.push(st.quiz[id] ? "小測驗已過" : "小測驗未過");
  if (WORK[id]) s.push(st.work[id] ? "練功場已合格" : "練功場未做");
  return s.join("、") || "未開始";
}
/* ---------- 自主學習階段（規則在 phase-core.js）：提示詞、匯入檢查、實務頁、教練快照共用 ---------- */
function gptPreOf(id){ return metaOf(id).pre; }
function gptPriOf(id){ return metaOf(id).pri; }
var gptCritMemo = null;
/* 驗收前置：P1、P2 但卻是驗收必要任務的前置條件（課程資料固定，算一次就好） */
function gptCritical(){ if (!gptCritMemo) gptCritMemo = phaseCriticalPre(Object.keys(QUEST_INDEX), gptPreOf, gptPriOf, MILESTONES); return gptCritMemo; }
function gptPhases(){ return Array.isArray(st.learningPhases) ? st.learningPhases : []; }
function gptReviewMin(){ var m = st.mem, mode = MEM_MODES[(m && m.settings && m.settings.mode) || "60"] || MEM_MODES["60"]; return mode.review; }
function gptPhaseCtx(){
  var now = today(), blk = gptBlocked(), done = function(id){ return !!st.done[id]; };
  return {today:now, at:gptStamp(), daily:st.daily, review:gptReviewMin(), speed:phaseSpeed(gptPlan(), memAdd(now, -14), memAdd(now, -1)),
    done:done, min:function(id){ return metaOf(id).min; }, blocked:function(id){ return !!blk[id]; },
    quest:function(id){ return !!QUEST_INDEX[id]; }, title:gptQuestTitle, msDate:function(m){ return MS_INDEX[m] ? MS_INDEX[m].date : ""; },
    preOf:gptPreOf, required:phaseRequiredMap(MILESTONES, gptPreOf, done), accepted:function(m){ return !!(st.accept && st.accept[m]); }};
}
/* 任務的學習目標（所屬階段）；沒有就是 null */
function gptPhaseOf(id){ return phaseOfQuest(gptPhases(), id); }

/* 接下來可以做的任務：已開放、沒完成。P0 和「驗收前置」（P1、P2 但是驗收必要任務的前置）排第一層，再來 P1、P2；
   同一層看學習階段的目標日、再看對應驗收日；最後確保前置排在依賴它的任務前面 */
function gptOpenQuests(limit){
  var list = [];
  var blk = gptBlocked(), crit = gptCritical();
  STAGES.forEach(function(sg){ sg.quests.forEach(function(q){ if (!st.done[q.id] && questOpen(q.id) && !blk[q.id]) list.push(q.id); }); });
  var due = function(id){ var m = MS_INDEX[metaOf(id).due]; return m ? m.date : "9999"; };
  var tgt = function(id){ var p = gptPhaseOf(id); return p && p.status !== "passed" && p.targetDate ? p.targetDate : "9999"; };
  list.sort(function(a, b){
    var ra = phaseRank(a, gptPriOf, crit), rb = phaseRank(b, gptPriOf, crit);
    if (ra !== rb) return ra - rb;
    if (tgt(a) !== tgt(b)) return tgt(a) < tgt(b) ? -1 : 1;
    return due(a) < due(b) ? -1 : due(a) > due(b) ? 1 : 0;
  });
  return phaseTopo(list, gptPreOf).slice(0, limit);
}
/* 還沒驗收、日期還沒到的公司驗收 */
function gptMsAhead(from){ from = from || today(); return MILESTONES.filter(function(m){ return m.date >= from && !(st.accept && st.accept[m.id]); }); }
/* 某個驗收還要做的任務（含還沒完成的前置知識），前置排在前面 */
function gptMsTasks(ms, seen, out){
  seen = seen || {}; out = out || [];
  var blk = gptBlocked();
  var visit = function(id){ if (seen[id] || !QUEST_INDEX[id] || st.done[id] || blk[id]) return; seen[id] = 1; metaOf(id).pre.forEach(visit); out.push(id); };
  ms.items.forEach(function(it){ (it.q || []).forEach(visit); });
  return out;
}
function gptMins(ids){ return ids.reduce(function(a, id){ return a + metaOf(id).min; }, 0); }
/* 提示詞的任務清單：驗收相關（最近兩個有對應任務的驗收）＋前置一律列出，其餘依優先順序補到 GPT_TASK_CAP 個。
   以前固定只列 18 個，驗收任務或前置可能被切掉。 */
function gptTaskList(cap){
  cap = cap || GPT_TASK_CAP;
  var seen = {}, must = [];
  gptMsAhead().filter(function(m){ return m.items.some(function(it){ return it.q && it.q.length; }); }).slice(0, 2).forEach(function(ms){ gptMsTasks(ms, seen, must); });
  var rest = gptOpenQuests(999).filter(function(id){ return !seen[id]; }), room = Math.max(0, cap - must.length);
  return {must:must, extra:rest.slice(0, room), hidden:Math.max(0, rest.length - room)};
}
/* 公司已經做過的實作（每日紀錄裡標的任務）：可以當學習證據，但要通過知識驗收（小測驗＋用自己的話解釋）才認列 */
function gptEvidence(){
  var o = {};
  Object.keys(st.coLog || {}).sort().forEach(function(d){ (st.coLog[d].ev || []).forEach(function(id){ if (QUEST_INDEX[id]) o[id] = d; }); });
  return o;
}
function gptEvidenceOk(id){ return (!LESSONS[id] || !!st.quiz[id]) && !!(st.explain && st.explain[id] && st.explain[id].text); }
function gptQuestLine(id, ev){
  var me = metaOf(id), pre = me.pre.filter(function(p){ return !gptReady(p); }), s = gptQuestStatus(id);
  if (ev[id]) s += "；公司實作已做過（" + ev[id].slice(5) + "），" + (gptEvidenceOk(id) ? "知識驗收已通過" : "待知識驗收");
  if (!questOpen(id)) s += "；還沒開放（要先完成前面的區域）";
  var ph = gptPhaseOf(id);
  return "- " + id + "｜" + gptQuestTitle(id) + "｜" + me.pri + (gptCritical()[id] ? "（驗收前置）" : "") + "｜" + me.min + "｜" + s + (pre.length ? "｜還沒學：" + pre.join(" ") : "") +
    (ph ? "｜階段 " + ph.id + (ph.targetDate ? " 目標 " + ph.targetDate.slice(5) : "") : "");
}
function gptDefaultStart(){ return new Date().getHours() >= 12 ? memAdd(today(), 1) : today(); }   // 中午以後規劃，預設排明天
function gptDefaultMode(start){ var g = gptPlan(); return !g || !g.week || memDiff(g.week.start, start) >= GPT_DAYS || memDiff(g.week.start, start) < 0 ? "week" : "day"; }
function gptOpts(){
  if (!memIsDate(gptUI.start) || gptUI.start < today()) gptUI.start = gptDefaultStart();
  if (gptUI.mode !== "day" && gptUI.mode !== "week") gptUI.mode = gptDefaultMode(gptUI.start);
  var n = gptUI.mode === "week" ? GPT_DAYS : 1, dates = [];
  for (var i = 0; i < n; i++) dates.push(memAdd(gptUI.start, i));
  return {mode:gptUI.mode, start:gptUI.start, dates:dates};
}
function gptBudgetText(date){
  var b = dailyBudget(st.daily, date);
  if (b.free) return gptMd(date) + " 假日自由安排（不排必做，可以排選做）";
  if (!b.min) return gptMd(date) + " 0 分鐘（休息，不排課）";
  return gptMd(date) + " " + b.min + " 分鐘（" + DAILY_SLOTS[b.slot] + (b.time ? " " + b.time + " 開始" : "") + (b.buf ? "；保留 " + b.buf + " 分鐘緩衝，排 " + b.plan + " 分鐘內" : "") + "）";
}

/* 計畫 JSON 的 phases 範例（提示詞、教練快照的 planFormat 共用） */
var GPT_PHASE_EXAMPLE = '"phases":[{"id":"ph1","name":"階段名稱","questIds":["任務id"],"startDate":"YYYY-MM-DD","targetDate":"YYYY-MM-DD","criteria":["這個階段要能做到什麼（能力驗收條件）"],"status":"planned","milestoneIds":["m3"],"why":"為什麼這樣排／為什麼調整日期"}]';
/* 提示詞的「自主學習階段」段落 */
function gptPhaseLines(now){
  var L = [], list = phaseSorted(gptPhases()), ctx = gptPhaseCtx(), load = phaseLoad(list, ctx), crit = gptCritical();
  L.push("");
  L.push("## 自主學習階段（第二層：由你規劃的階段目標日期，可以依進度調整；第一層是上面的公司驗收，不能改；第三層是每天的排程）");
  if (!list.length) L.push("- 還沒有學習階段。請依公司驗收日、前置條件、每日可用時間、到期複習、實際學習速度和 Mentor 安排規劃階段，放在 JSON 的 phases（選填）");
  list.forEach(function(p){
    var pr = phaseProgress(p, ctx), Ld = load[p.id], left = p.targetDate ? memDiff(now, p.targetDate) : null;
    L.push("- " + p.id + "｜" + p.name + "｜" + PHASE_STATUS[p.status] +
      "｜" + (p.startDate ? p.startDate.slice(5) : "未定") + " → " + (p.targetDate ? p.targetDate.slice(5) : "未定") +
      (left == null ? "" : left >= 0 ? "（剩 " + left + " 天）" : "（已過 " + (-left) + " 天：請重新評估，不是公司驗收失敗）") +
      (p.completedDate ? "｜實際完成 " + p.completedDate.slice(5) : "") +
      "｜任務 " + pr.done + " / " + pr.total + (pr.left.length ? "，還沒完成：" + pr.left.join(" ") + "（約 " + pr.leftMin + " 分鐘）" : "") +
      (Ld ? "｜累計需要約 " + Ld.need + " 分鐘、可排約 " + Ld.cap + " 分鐘" + (Ld.ok ? "" : "（不夠）") : "") +
      (p.milestoneIds.length ? "｜關聯公司驗收 " + p.milestoneIds.map(function(m){ return MS_INDEX[m] ? m + " " + MS_INDEX[m].date.slice(5) : m; }).join("、") : "") +
      (pr.blocked.length ? "｜等待 Mentor：" + pr.blocked.join(" ") : "") +
      (p.criteria.length ? "｜能力驗收條件：" + p.criteria.join("；") : "") +
      (p.dateHistory.length ? "｜日期已調整 " + p.dateHistory.length + " 次" : ""));
  });
  L.push("- 最近 14 天的實際學習速度：實際／預估 ×" + ctx.speed + "；每個學習日到期複習約 " + ctx.review + " 分鐘（可排時間已扣掉緩衝和複習）");
  var un = phaseUnassigned(list, ctx);
  if (list.length && un.length) L.push("- 還沒放進任何階段的驗收必要任務：" + un.join(" "));
  var cr = Object.keys(crit).filter(function(id){ return !st.done[id]; });
  if (cr.length) L.push("- 驗收前置（P1、P2，但是驗收必要任務的前置條件，排程時跟 P0 一樣優先）：" + cr.join(" "));
  return L;
}

function gptPrompt(){
  var o = gptOpts(), now = today(), m = st.mem, s = stats(), g = gptPlan(), D = st.daily, ev = gptEvidence();
  var mode = MEM_MODES[(m.settings && m.settings.mode) || "60"] || MEM_MODES["60"];
  var total = 0, done = 0;
  STAGES.forEach(function(sg){ sg.quests.forEach(function(q){ total++; if (st.done[q.id]) done++; }); });
  var last = o.dates[o.dates.length - 1], L = [];
  L.push("你是我的前端學習教練。我是 UI/UX 設計師，同時在跑兩條線：A 軌是公司新人訓練（上班時間，依公司驗收日和 Mentor 指示）；B 軌是個人前端學習（HTML、CSS、Tailwind、Vue 元件、Git、Storybook、設計系統）。請用「每週定方向、每天滾動調整隔天」的方式幫我排 B 軌。");
  L.push("這次請排：" + (o.mode === "week" ? gptMd(o.start) + " 起連續 " + GPT_DAYS + " 天，並寫出這週的方向" : gptMd(o.start) + " 這一天"));
  L.push("");
  L.push("## 作息與可用時間（B 軌）");
  L.push("- 今天：" + gptMd(now) + "；平日以上班前學習為主，下班後可以彈性安排；晚上主要留給健身與休息，不要排晚上的長任務");
  L.push("- 平日每天預設 " + D.min + " 分鐘（" + DAILY_SLOTS[D.slot] + "），每天保留 " + D.buf + " 分鐘彈性緩衝；假日" + (D.weekend === "free" ? "自由安排，不強制完成課程" : "照平日時間排"));
  L.push("- 要排的日期：" + o.dates.map(gptBudgetText).join("；"));
  var wkb = planWeek(g, D, memWeekKey(o.start));
  L.push("- " + gptMd(wkb.start) + " 那一週的時間預算：可用 " + wkb.budget + " 分鐘、扣掉緩衝可排 " + wkb.plan + " 分鐘、已安排 " + wkb.scheduled + " 分鐘、剩餘 " + wkb.remaining + " 分鐘" + (wkb.optional ? "（假日選做另有 " + wkb.optional + " 分鐘）" : ""));
  var nx = dailyNextAvail(D, o.start);
  L.push("- 下一次可用時間：" + (nx ? gptMd(nx.date) + " " + nx.min + " 分鐘（" + DAILY_SLOTS[D.slot] + "）" : "接下來三週沒有排 B 軌時間"));
  L.push("- A 軌（公司訓練）在上班時間做，不算在上面的分鐘數裡");
  L.push("- 學習網站進度：任務 " + done + " / " + total + "，目前區域：" + STAGES[currentStage()].name + "，連續 " + s.streak + " 天");
  if (o.mode === "day" && g && g.week && g.week.note) L.push("- 這週的方向（" + gptMd(g.week.start) + " 起）：" + g.week.note);
  var ms = gptMsAhead(now);
  if (ms.length){
    L.push("");
    L.push("## 公司驗收時程（最重要：日期不能改，也不能降低驗收標準）");
    ms.forEach(function(x){
      var qs = [], ok = 0, left = gptMsTasks(x);
      x.items.forEach(function(it){ (it.q || []).forEach(function(id){ qs.push(id); if (st.done[id]) ok++; }); });
      L.push("- " + x.date + "（剩 " + memDiff(now, x.date) + " 天）" + x.t + (qs.length ? "：相關任務完成 " + ok + " / " + qs.length + "，含前置還要約 " + Math.round(gptMins(left) / 6) / 10 + " 小時" : "：教材由公司提供，在上班時間準備") + (x.soft && x.soft.date >= now ? "；" + x.soft.date + " " + x.soft.t : ""));
    });
    if (st.prFlow && st.prFlow.s) L.push("- 正式 PR 進度：" + PR_STEPS[st.prFlow.s].n);
  }
  gptPhaseLines(now).forEach(function(x){ L.push(x); });
  var ctl = gptCoTrainLines(now);
  if (ctl.length){
    L.push("");
    L.push("## 公司訓練的實際執行狀態（A 軌，由 Mentor 安排順序；原定驗收日和標準都不變）");
    ctl.forEach(function(x){ L.push(x); });
    var blk = Object.keys(gptBlocked());
    if (blk.length) L.push("- 等待 Mentor 安排的公司實務：" + blk.join(" ") + "。這些不要排進 B 軌（不要拿個人時間補公司的實務操作），等 Mentor 安排後在上班時間做");
  }
  var rec = planStats(g, memAdd(o.start, -7), memAdd(o.start, -1), {today:now, area:gptArea});
  if (rec.items){
    L.push("");
    L.push("## 最近 7 天的實際學習紀錄（B 軌）");
    L.push("- 預計 " + rec.est + " 分鐘、實際 " + rec.act + " 分鐘；完成率 " + rec.rate + "%（" + rec.done + " / " + rec.items + " 項）" + (rec.dif ? "；平均難度 " + rec.dif + " / 5" : ""));
    var oks = Object.keys(rec.open);
    if (oks.length) L.push("- 沒完成的原因：" + oks.map(function(k){ return k + " " + rec.open[k] + " 項"; }).join("、"));
    L.push("- 請依實際時間調整份量：實際明顯少於預計時，下一天少排一點；常常卡關的主題拆小。");
  }
  var logs = Object.keys(st.coLog || {}).filter(function(d){ return d <= o.start; }).sort().slice(-3);
  if (logs.length){
    L.push("");
    L.push("## 最近的公司訓練（A 軌，已去識別化）");
    logs.forEach(function(d){
      var e = st.coLog[d], p = [];
      if (e.did) p.push("工作成果：" + e.did);
      if (e.issue) p.push("遇到的問題：" + e.issue);
      if (e.fb) p.push("Mentor 回饋：" + e.fb);
      if (e.next) p.push("下一步：" + e.next);
      if (e.ev.length) p.push("相關任務：" + e.ev.join(" "));
      L.push("- " + gptMd(d) + " " + p.join("；"));
    });
  }
  var evIds = Object.keys(ev).filter(function(id){ return !st.done[id] || !gptEvidenceOk(id); });
  if (evIds.length){
    L.push("");
    L.push("## 公司已做過的實作（可以當學習證據）");
    evIds.forEach(function(id){ L.push("- " + id + " " + gptQuestTitle(id) + "：" + (gptEvidenceOk(id) ? "知識驗收已通過" : "待知識驗收（小測驗＋用自己的話解釋）")); });
    L.push("- 這些不要重複排「一步步學」或從頭練習；排知識驗收就好。任務本身的完成條件（小測驗、練功場）不變，練功場可以直接做獨立挑戰。");
  }
  var open = planOpenBefore(g, memAdd(o.start, -7), o.start), planned = [];
  o.dates.forEach(function(d){ var pd = planFind(g, d); if (pd) pd.items.forEach(function(it){ planned.push({date:d, it:it}); }); });
  if (open.length || planned.length){
    L.push("");
    L.push("## 還沒完成的項目（請重新評估優先順序，不要整批搬過來變成學習債）");
    open.forEach(function(x){ L.push("- " + gptMd(x.date) + " " + (x.it.id ? x.it.id + " " : "") + x.it.t + "｜" + PLAN_STATUS[x.it.s]); });
    if (planned.length) L.push("- 要排的日期原本已經有：" + planned.map(function(x){ return x.date.slice(5) + " " + (x.it.id || x.it.t) + "（" + PLAN_STATUS[x.it.s] + "）"; }).join("、") + "。已經開始的項目網站會保留，你只要排其他的");
  }
  var up = memUpcoming(m, o.start, o.dates.length), abyss = memOpenAbyss(m), wrongDue = typeof dueReviews === "function" ? dueReviews().length : 0;
  var weak = Object.keys(m.items).filter(function(k){ var it = m.items[k]; return it.masteryLevel <= 1 || it.incorrectCount > it.correctCount; })
    .sort(function(a, b){ return m.items[a].masteryLevel - m.items[b].masteryLevel; }).slice(0, 8);
  var stuck = planOpenBefore(g, memAdd(o.start, -14), o.start).filter(function(x){ return x.it.s === "stuck"; });
  var issues = logs.map(function(d){ return st.coLog[d].issue; }).filter(Boolean);
  if (weak.length || stuck.length || issues.length){
    L.push("");
    L.push("## 能力缺口");
    if (stuck.length) L.push("- 最近卡關：" + stuck.map(function(x){ return (x.it.id ? x.it.id + " " : "") + x.it.t; }).join("、"));
    if (issues.length) L.push("- 公司工作遇到的問題：" + issues.join("；"));
    if (weak.length) L.push("- 記憶殿堂比較弱的知識點：" + weak.map(function(k){ return k + " " + (gptQuestTitle(k) || k) + "（Lv." + m.items[k].masteryLevel + "）"; }).join("、"));
  }
  var tl = gptTaskList();
  L.push("");
  L.push("## 驗收相關任務與前置知識（全部列出，不能漏排；id｜名稱｜優先｜預估分鐘｜狀態｜前置｜學習階段）");
  if (tl.must.length) tl.must.forEach(function(id){ L.push(gptQuestLine(id, ev)); });
  else L.push("- （最近的驗收沒有對應的網站任務，或都完成了）");
  if (tl.extra.length){
    L.push("");
    L.push("## 其他可以做的任務");
    tl.extra.forEach(function(id){ L.push(gptQuestLine(id, ev)); });
  }
  if (tl.hidden) L.push("- 另外還有 " + tl.hidden + " 個優先度比較低的任務沒有列出");
  L.push("");
  L.push("## 記憶殿堂與錯題");
  L.push("- 複習模式：" + mode.n + "（跟 B 軌時間分開設定）；到期複習每天約 " + mode.review + " 分鐘，算在 B 軌時間裡；每天上限 " + memCap(m) + " 個");
  L.push("- 要排的日期到期：" + up.map(function(u){ return u.date.slice(5) + " " + u.n + " 個"; }).join("、"));
  L.push("- 錯題本今天到期 " + wrongDue + " 題；錯題深淵還沒解決 " + abyss.length + " 題");
  L.push("");
  L.push("## 規劃原則");
  L.push("1. 有到期複習的日子先做複習（約 " + mode.review + " 分鐘），再學新任務。");
  L.push("2. 優先排驗收相關的 P0 和它的前置知識；前置還沒學的，先排前置。");
  L.push("3. 每天 B 軌的總分鐘不能超過上面寫的可用時間，而且要留下緩衝（排在「排 X 分鐘內」以內）；0 分鐘的日子回傳 \"rest\":true、items 空著；假日自由安排的日子只排選做，項目名稱前面加「（選做）」。");
  L.push("4. 沒完成的項目依驗收期限和前置條件重新評估：不重要的可以拿掉，不用硬補；卡關的拆成更小的步驟，或改成「整理問題問 Mentor」。");
  L.push("5. 公司已做過的實作只排知識驗收，避免重複練習；但不能降低任務和公司正式驗收的標準。");
  L.push("6. 只能用上面列出的任務 id；複習、錯題、筆記、休息這類項目 id 寫 \"\"。");
  L.push("7. 公司訓練（A 軌）只能寫成提醒放在 co，不要放進 items，也不要寫公司內部資料。等待 Mentor 安排的公司實務不要轉成 B 軌項目。卡住超過 20 分鐘就先停，把問題記下來問 Mentor。");
  L.push("8. 每個項目可以加 \"k\" 標類型：new（新知識）、review（複習）、practice（實作），網站會用來統計時間分布。");
  L.push("9. 標「驗收前置」的 P1、P2 是驗收必要任務的前置條件，排程時跟 P0 一樣優先，而且要排在依賴它的任務前面。");
  L.push("10. 學習階段的目標日期由你規劃、可以依實際進度調整：要考量前置任務、每日可用時間、到期複習、最近的實際學習速度和 Mentor 安排。不用把所有課程都塞在公司驗收前，但公司驗收的必要能力不能從階段裡拿掉，公司驗收日期和標準也不能改。階段目標超過了只代表要重新評估，不是公司驗收失敗。");
  L.push("");
  L.push("## 回覆格式");
  L.push("先用 3–5 句話說明重點和理由，然後給一段 ```json 程式碼區塊（日期從 " + o.start + " 到 " + last + "）：");
  L.push("```json");
  var ex = tl.must[0] || gptOpenQuests(1)[0] || "";
  L.push('{"mode":"' + o.mode + '","note":"' + (o.mode === "week" ? "這週的方向" : "這天的重點") + '","days":[{"date":"' + o.start + '","focus":"這天的主題","rest":false,"co":["公司訓練提醒（選填）"],"items":[{"id":"","t":"到期複習","min":' + mode.review + ',"k":"review"},{"id":"' + ex + '","t":"' + (ex ? "讀 " + ex + " 課程並通過小測驗" : "動手做") + '","min":40,"k":"new","why":"為什麼排這個"}]}]}');
  L.push("```");
  L.push("學習階段要新增或調整時（選填），在同一個 JSON 加上 \"phases\"。只寫要新增或要改的階段與欄位；沒寫到的階段不會被刪掉。只調整階段、不排每天的話，days 可以是空陣列：");
  L.push(GPT_PHASE_EXAMPLE);
  L.push("- status 可以是 none、planned、active、review、mentor（「已通過」和實際完成日期由我在網站上記錄）；改日期時在 why 寫原因，網站會留下調整歷史。");
  return L.join("\n");
}

/* 任務屬於哪個知識領域（統計用） */
function gptArea(id){ var e = QUEST_INDEX[id]; return e ? STAGES[e.stage].name : "其他"; }
/* 每個公司訓練項目的執行狀態與風險（提示詞、首頁卡片、快照共用） */
function gptCoTrainList(now){
  var out = [];
  MILESTONES.forEach(function(ms){
    var acc = !!(st.accept && st.accept[ms.id]);
    ms.items.forEach(function(it){
      var r = coTrainRec(st.coTrain, it.id);
      out.push({ms:ms, it:it, r:r, acc:acc, risk:coTrainRisk(ms.date, r, acc, now)});
    });
  });
  return out;
}
function gptCoTrainLines(now){
  return gptCoTrainList(now).filter(function(x){ return !x.acc && (x.r.s !== "none" || x.risk.length || x.r.plan); }).map(function(x){
    return "- " + x.it.t + "｜原定驗收 " + x.ms.date + "｜" + CO_TRAIN_STATUS[x.r.s] + (x.r.plan ? "｜預計 " + x.r.plan : "") + (x.r.act ? "｜實際執行 " + x.r.act : "") + (x.risk.length ? "｜注意：" + x.risk.join("；") : "");
  });
}

/* 解析 GPT 的回覆：找 ```json 區塊，找不到就找第一個 { 到最後一個 }。舊格式（只有 note、days、items 的 id/t/min）照樣能讀 */
function gptParse(text){
  text = String(text || "");
  var m = /```(?:json)?\s*([\s\S]*?)```/i.exec(text), raw = m ? m[1] : "";
  if (!raw){ var a = text.indexOf("{"), b = text.lastIndexOf("}"); if (a >= 0 && b > a) raw = text.slice(a, b + 1); }
  if (!raw) return {err:"找不到計畫的 JSON。請確認有把 GPT 回覆裡的 ```json 區塊一起貼上。"};
  var x;
  try { x = JSON.parse(raw); } catch(e){ return {err:"JSON 格式有錯，沒辦法讀。可以請 GPT「只重新輸出 JSON 區塊」，再貼一次。"}; }
  if (!x || typeof x !== "object") return {err:"JSON 裡沒有 days（每天的計畫）。"};
  var hasPh = x.phases != null && !(Array.isArray(x.phases) && !x.phases.length);   // phases（學習階段）是選填的
  if ((!Array.isArray(x.days) || !x.days.length) && !hasPh) return {err:"JSON 裡沒有 days（每天的計畫）。"};
  var days = [], unknown = [], dates = {};
  (Array.isArray(x.days) ? x.days : []).slice(0, 14).forEach(function(d){
    if (!d || !memIsDate(d.date) || dates[d.date]) return;
    var co = Array.isArray(d.co) ? d.co.slice(0, 6).map(function(s){ return String(s == null ? "" : s).slice(0, 80).trim(); }).filter(Boolean) : [];
    var items = (Array.isArray(d.items) ? d.items : []).slice(0, PLAN_DAY_ITEMS).map(function(it){
      if (!it) return null;
      var rid = typeof it.id === "string" ? it.id.trim() : "", id = QUEST_INDEX[rid] ? rid : "";
      if (rid && !id && unknown.indexOf(rid) < 0) unknown.push(rid);
      var t = String(it.t || it.title || (id ? gptQuestTitle(id) : "")).slice(0, 80).trim();
      if (!t) return null;
      if (it.track === "A"){ if (co.length < 6) co.push(t); return null; }   // 公司訓練不算 B 軌時間
      var o = {id:id, t:t, min:Math.max(0, Math.min(240, Math.round(+it.min || 0))), s:"todo", done:false};
      if (it.why) o.why = String(it.why).slice(0, 120);
      if (PLAN_KINDS[it.k]) o.k = it.k;
      return o;
    }).filter(Boolean);
    if (items.length || d.rest === true || co.length){
      dates[d.date] = 1;
      var day = {date:d.date, focus:String(d.focus || "").slice(0, 60), co:co, items:items};
      if (d.rest === true) day.rest = true;
      days.push(day);
    }
  });
  if (!days.length && !hasPh) return {err:"days 裡沒有可以用的日期和項目（日期要是 YYYY-MM-DD）。"};
  days.sort(function(a, b){ return a.date < b.date ? -1 : 1; });
  var mode = x.mode === "day" || x.mode === "week" ? x.mode : (days.length > 1 ? "week" : "day");
  var plan = {at:today(), start:days.length ? days[0].date : "", mode:mode, note:String(x.note || "").slice(0, 400), days:days, unknown:unknown};
  if (hasPh) plan.phases = Array.isArray(x.phases) ? x.phases.slice(0, PHASE_MAX) : x.phases;
  return {plan:plan};
}
function gptPlan(){ var g = st.gpt; return g && Array.isArray(g.days) && (g.days.length || (g.hist && g.hist.length)) ? g : null; }
function gptDay(date){ var g = gptPlan(); if (!g) return null; for (var i = 0; i < g.days.length; i++) if (g.days[i].date === date) return {i:i, d:g.days[i]}; return null; }
/* 匯入前檢查：每天的計畫（planCheck）＋學習階段（phaseCheck，選填）。只有階段、沒有每天的計畫也可以匯入 */
function gptCheck(plan){
  var chk = plan.days.length ? planCheck(plan, {today:today(), daily:st.daily, done:function(id){ return !!st.done[id]; }, ready:gptReady,
    pre:function(id){ return metaOf(id).pre; }, title:gptQuestTitle, blocked:function(id){ return !!gptBlocked()[id]; }}) : {errs:[], warns:[], days:[]};
  if (plan.phases != null){
    var pc = phaseCheck(gptPhases(), plan.phases, gptPhaseCtx());
    if (!chk.days.length && chk.errs.length && pc.changes.length){ chk.warns = chk.errs.concat(chk.warns); chk.errs = []; }   // 每天的計畫都在過去，但階段可以更新
    chk.phase = pc;
    chk.errs = chk.errs.concat(pc.errs);
    chk.warns = chk.warns.concat(pc.warns);
    if (!chk.days.length && !pc.changes.length && !chk.errs.length) chk.errs.push("學習階段跟目前的一樣，沒有要更新的內容。");
  }
  return chk;
}
/* A 軌：某天看到的公司訓練事項 = 前一筆紀錄寫的「下一步」＋計畫裡的提醒 */
function gptCoItems(date){
  var out = [], prev = Object.keys(st.coLog || {}).filter(function(d){ return d < date; }).sort().pop(), pd = planFind(gptPlan(), date);
  if (prev && st.coLog[prev].next) out.push(st.coLog[prev].next);
  if (pd && pd.co) pd.co.forEach(function(c){ if (out.indexOf(c) < 0) out.push(c); });
  return out;
}

/* ---------- 共用：一個項目（勾選＋狀態） ---------- */
function gptItemHTML(date, ii, it, opt){
  var lbl = esc(it.t) + (it.min ? '<span class="hint"> · ' + it.min + ' 分</span>' : "") + (it.act != null ? '<span class="hint"> · 實際 ' + it.act + ' 分</span>' : "") + (it.moved ? '<span class="hint"> · 已移到 ' + gptMd(it.moved) + '</span>' : "");
  var sel = '<select class="gpt-st" id="gst-' + (opt && opt.p || "") + date + '-' + ii + '" data-date="' + date + '" data-i="' + ii + '" aria-label="狀態：' + esc(it.t) + '">' +
    PLAN_STATUS_KEYS.map(function(k){ return '<option value="' + k + '"' + (it.s === k ? " selected" : "") + '>' + PLAN_STATUS[k] + '</option>'; }).join("") + '</select>';
  return '<li class="' + (it.done ? "ok" : "") + ' s-' + it.s + '"><button class="gpt-check" data-act="gpt-done" data-date="' + date + '" data-i="' + ii + '" aria-pressed="' + !!it.done + '" aria-label="' + (it.done ? "取消完成：" : "標記完成：") + esc(it.t) + '"><span class="box" aria-hidden="true"></span></button>' +
    '<span class="txt">' + (it.id ? '<button class="linkbtn" data-act="quest" data-q="' + it.id + '">' + lbl + '</button>' : lbl) + (opt && opt.why && it.why ? '<span class="hint gpt-why">' + esc(it.why) + '</span>' : "") + '</span>' + sel +
    (typeof calTimerBtn === "function" && !it.moved ? calTimerBtn(date, ii, it) : "") + '</li>';
}
function gptDayHTML(d, opt){
  var b = dailyBudget(st.daily, d.date), sum = planDayMin(d), done = d.items.filter(function(x){ return x.done; }).length;
  return '<section class="gpt-day' + (d.date === today() ? " is-today" : "") + '"><h4>' + gptMd(d.date) + (d.focus ? ' ' + esc(d.focus) : "") +
    '<span class="hint"> · ' + (d.rest ? "休息" : done + " / " + d.items.length + " · 預估 " + sum + (b.free ? " 分（假日自由）" : " / " + b.min + " 分")) + (d.actual != null || planItemsActual(d) != null ? " · 實際 " + planDayActual(d) + " 分" : "") + '</span></h4>' +
    (d.items.length ? '<ul class="daily gpt-list">' + d.items.map(function(it, ii){ return gptItemHTML(d.date, ii, it, opt); }).join("") + '</ul>' : "") +
    (d.co && d.co.length ? '<p class="hint">公司訓練提醒：' + d.co.map(esc).join("、") + '</p>' : "") +
    (d.note ? '<p class="hint">心得：' + esc(d.note) + '</p>' : "") + '</section>';
}

/* ---------- 首頁卡片：以今天為主 ---------- */
function renderGptCard(){
  var el = document.getElementById("gptplan"); if (!el) return;
  var g = gptPlan(), now = today(), td = planFind(g, now), b = dailyBudget(st.daily, now), D = st.daily;
  var html = '<h3>今日學習計畫</h3>';
  var ms = gptMsAhead(now)[0];
  if (ms){ var left = memDiff(now, ms.date); html += '<p class="gpt-ms"><span class="tag">公司驗收</span> ' + ms.date.slice(5).replace("-", "/") + ' ' + esc(ms.t) + ' <b>' + (left ? "剩 " + left + " 天" : "就是今天") + '</b></p>'; }
  var phNow = phaseSorted(gptPhases()).filter(function(p){ return p.status !== "passed" && p.targetDate; })[0];
  if (phNow){ var pl = memDiff(now, phNow.targetDate); html += '<p class="gpt-ms"><span class="tag ph-tag">學習目標</span> ' + phNow.targetDate.slice(5).replace("-", "/") + ' ' + esc(phNow.name) + ' <b>' + (pl > 0 ? "剩 " + pl + " 天" : pl === 0 ? "就是今天" : "已過 " + (-pl) + " 天") + '</b>' + (pl < 0 ? ' <span class="hint">請重新評估階段日期（不是公司驗收失敗）</span>' : "") + '</p>'; }
  /* B 軌 */
  html += '<h4 class="gpt-h">個人學習（B 軌）<span class="hint"> · ' + (b.free ? "假日自由安排" : b.min ? "今天 " + b.min + " 分鐘・" + DAILY_SLOTS[b.slot] + (b.time ? " " + b.time : "") + (b.buf ? "・緩衝 " + b.buf + " 分" : "") : "今天不排課") + '</span></h4>';
  if (td && td.rest) html += '<p class="hint">今天是休息日。好好休息，明天再繼續。</p>';
  else if (td && td.items.some(function(x){ return !x.moved; })){
    var live = td.items.filter(function(x){ return !x.moved; }), n = live.filter(function(x){ return x.done; }).length;
    html += '<p class="hint">' + (td.focus ? esc(td.focus) + '　' : "") + n + ' / ' + live.length + ' · 預估 ' + planDayMin(td) + ' 分' + (b.free ? "（選做）" : "") + '</p>' +
      '<ul class="daily gpt-list">' + td.items.map(function(it, ii){ return it.moved ? "" : gptItemHTML(now, ii, it, {p:"c"}); }).join("") + '</ul>';   // 移到別天的項目只在行事曆和歷史裡當紀錄
  } else html += '<p class="hint">' + (b.free ? "假日不強制上課，想學再排就好。" : g ? "今天還沒有排個人學習。" : "讓 ChatGPT 依照公司驗收日、到期複習和你的作息排計畫。不用 API 金鑰：複製提示詞、貼到 ChatGPT，再把回覆貼回來。") + '</p>';
  /* A 軌 */
  var co = gptCoItems(now), log = st.coLog && st.coLog[now];
  var ctl = gptCoTrainList(now), coAct = ctl.filter(function(x){ return x.r.s === "doing" || (x.r.s === "set" && x.r.plan && x.r.plan <= memAdd(now, 1)); }), risky = ctl.filter(function(x){ return x.risk.length; });
  html += '<h4 class="gpt-h">公司訓練（A 軌）<span class="hint"> · 上班時間</span></h4>' +
    (co.length ? '<ul class="co-list">' + co.map(function(c){ return '<li>' + esc(c) + '</li>'; }).join("") + '</ul>' : '<p class="hint">依公司驗收日和 Mentor 指示進行。</p>') +
    (coAct.length ? '<ul class="co-list">' + coAct.map(function(x){ return '<li>' + esc(x.it.t) + ' <span class="tag">' + CO_TRAIN_STATUS[x.r.s] + (x.r.plan ? " " + gptMd(x.r.plan) : "") + '</span></li>'; }).join("") + '</ul>' : "") +
    (risky.length ? '<p class="hint co-risk">有 ' + risky.length + ' 個公司訓練項目要確認時程或驗收風險 <button class="linkbtn" data-act="view" data-v="company">到實務頁看</button></p>' : "") +
    '<p class="hint">' + (log ? "今天的工作紀錄已回報 ✓" : "下班前花 2 分鐘回報今天的進度和 Mentor 回饋。") + '</p>';
  var y = planOpenBefore(g, memAdd(now, -1), now).length;
  if (y) html += '<p class="hint">昨天有 ' + y + ' 項沒完成：規劃明天時會請 GPT 重新評估，不會變成欠債。</p>';
  var wk = planWeek(g, D, memWeekKey(now));
  html += '<p class="hint">本週時間預算：可排 ' + wk.plan + ' 分 · 已安排 ' + wk.scheduled + ' 分 · 剩餘 ' + wk.remaining + ' 分 · 實際 ' + wk.actual + ' 分</p>';
  html += '<div class="row"><button class="btn small" data-act="rp-open">今日回報</button><button class="btn sky small" data-act="gpt-open" data-tab="plan" data-start="' + memAdd(now, 1) + '">規劃明天</button><button class="btn ghost small" data-act="gpt-open" data-tab="week">本週計畫／歷史</button><button class="btn ghost small" data-act="gpt-open" data-tab="cal">行事曆</button><button class="btn ghost small" data-act="gpt-open" data-tab="stats">統計</button></div>' +
    '<p class="hint">平日 ' + D.min + ' 分鐘 · ' + DAILY_SLOTS[D.slot] + ' · 緩衝 ' + D.buf + ' 分 · 假日' + (D.weekend === "free" ? "自由" : "照排") + ' <button class="linkbtn" data-act="gpt-open" data-tab="set">調整</button></p>';
  el.innerHTML = html;
}

/* ---------- GPT 對話框：規劃／本週／歷史／設定 ---------- */
function gptOpen(tab, start){
  dlgOpener = document.activeElement; gptUI.err = ""; gptUI.preview = null;
  gptUI.tab = tab || "plan";
  if (start){ gptUI.start = start; gptUI.mode = ""; }
  dlgState = {t:"gpt"}; showDlg();
}
var GPT_TABS = [["plan","規劃"],["cal","行事曆"],["week","本週"],["stats","統計"],["hist","歷史"],["set","設定"]];
function renderGptDlg(box, closeBtn){
  var html = closeBtn + '<span class="px-label gold">GPT Plan</span><h2 id="dlg-title">學習計畫</h2>' +
    '<div class="seg" role="group" aria-label="切換">' + GPT_TABS.map(function(t){ return '<button class="btn ghost small" data-act="gpt-tab" data-tab="' + t[0] + '" aria-pressed="' + (gptUI.tab === t[0]) + '">' + t[1] + '</button>'; }).join("") + '</div>';
  if (gptUI.tab === "cal" && typeof calHTML === "function") html += calHTML();
  else if (gptUI.tab === "stats" && typeof statsHTML === "function") html += statsHTML();
  else if (gptUI.tab === "week") html += gptWeekHTML();
  else if (gptUI.tab === "hist") html += gptHistHTML();
  else if (gptUI.tab === "set") html += gptSetHTML();
  else html += gptPlanHTML();
  box.innerHTML = html;
}
function gptPlanHTML(){
  var o = gptOpts(), g = gptPlan(), b = dailyBudget(st.daily, o.start), html = "";
  if (gptUI.preview) return gptPreviewHTML();
  html += '<h3>1. 要排哪幾天</h3><div class="seg" role="group" aria-label="規劃範圍">' +
    '<button class="btn ghost small" data-act="gpt-mode" data-m="day" aria-pressed="' + (o.mode === "day") + '">單日（每天滾動）</button>' +
    '<button class="btn ghost small" data-act="gpt-mode" data-m="week" aria-pressed="' + (o.mode === "week") + '">一週方向（7 天）</button></div>' +
    '<div class="row"><label class="hint" for="gpt-start">從</label><input type="date" id="gpt-start" value="' + o.start + '">' +
    '<button class="linkbtn" data-act="gpt-start" data-d="' + today() + '">今天</button><button class="linkbtn" data-act="gpt-start" data-d="' + memAdd(today(), 1) + '">明天</button></div>' +
    (o.mode === "day" ? '<div class="row"><label class="hint" for="gpt-avail">' + gptMd(o.start) + ' 可以學</label><select id="gpt-avail"><option value="">照設定（' + (b.free && !b.set ? "假日自由" : b.min + " 分") + '）</option>' +
      DAILY_MIN_OPTS.map(function(n){ return '<option value="' + n + '"' + (b.set && b.min === n ? " selected" : "") + '>' + n + ' 分鐘</option>'; }).join("") + '</select></div>' : "") +
    '<p class="hint">' + (o.mode === "week" ? "建議每週排一次方向，之後每天晚上滾動規劃隔天。" : "已經過去的日子和已經開始的項目會保留，只更新 " + gptMd(o.start) + "。") + (g && g.week && g.week.note ? " 這週方向：" + esc(g.week.note) : "") + '</p>' +
    '<h3>2. 複製提示詞，貼到 ChatGPT</h3>' +
    '<p class="hint">內容包含公司驗收期限、最近的工作紀錄和 Mentor 回饋、能力缺口、前置條件、到期複習、錯題、剩餘時間和下一次可用時間，每次打開都是最新的。</p>' +
    '<textarea class="gpt-ta" id="gpt-prompt" readonly aria-label="給 GPT 的提示詞">' + esc(gptPrompt()) + '</textarea>' +
    '<div class="row"><button class="btn" data-act="gpt-copy">複製提示詞</button><a class="btn ghost" href="https://chatgpt.com/" target="_blank" rel="noopener">打開 ChatGPT ↗</a></div>' +
    '<h3>3. 把 GPT 的回覆整段貼回來</h3>' +
    '<textarea class="gpt-ta" id="gpt-reply" aria-label="GPT 的回覆" placeholder="把 GPT 的回覆整段貼在這裡（要包含 ```json 的部分）">' + esc(gptUI.reply) + '</textarea>' +
    (gptUI.err ? '<p class="hint gpt-err" role="alert">' + esc(gptUI.err) + '</p>' : "") +
    '<div class="row"><button class="btn green" data-act="gpt-import">檢查計畫</button></div>';
  return html;
}
function gptPreviewHTML(){
  var P = gptUI.preview, c = P.chk;
  return '<h3>匯入前檢查</h3>' +
    (c.errs.length ? '<ul class="rules gpt-err" role="alert">' + c.errs.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' : "") +
    (c.warns.length ? '<p class="hint">有 ' + c.warns.length + ' 個提醒，看過之後仍然可以匯入：</p><ul class="rules gpt-warn">' + c.warns.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' : (c.errs.length ? "" : '<p class="hint">日期、任務 id、前置條件、每日時間和重複任務都檢查過了，沒有問題。</p>')) +
    (P.plan.note ? '<p class="g-say">' + esc(P.plan.note) + '</p>' : "") +
    '<div class="gpt-week">' + c.days.map(function(d){
      var b = dailyBudget(st.daily, d.date);
      return '<section><h4>' + gptMd(d.date) + (d.focus ? ' ' + esc(d.focus) : "") + '<span class="hint"> · ' + (d.rest ? "休息" : planDayMin(d) + (b.free ? " 分（假日自由）" : " / " + b.min + " 分")) + '</span></h4><ul class="gpt-pvl">' +
        d.items.map(function(it){ return '<li class="gpt-pv">' + (it.id ? '<code class="ic">' + esc(it.id) + '</code> ' : "") + esc(it.t) + ' · ' + it.min + ' 分</li>'; }).join("") + (d.co.length ? '<li class="hint gpt-pv">公司訓練提醒：' + d.co.map(esc).join("、") + '</li>' : "") + '</ul></section>';
    }).join("") + '</div>' +
    (c.phase && c.phase.changes.length ? '<h3>學習階段的變更</h3><p class="hint">只改 JSON 裡寫到的階段和欄位；日期調整會記在每個階段的歷史裡。公司驗收日期不會被改。</p><ul class="rules ph-changes">' + c.phase.changes.map(function(x){
      return '<li><b>' + esc(x.name) + '</b> <code class="ic">' + esc(x.id) + '</code>：' + x.ch.map(esc).join("；") + '</li>'; }).join("") + '</ul>' : "") +
    '<p class="hint">匯入前會先自動備份目前的存檔（選單 → 存檔備份）。過去的日子和已經開始的項目不會被覆蓋。</p>' +
    '<div class="row">' + (c.errs.length ? "" : '<button class="btn green" data-act="gpt-confirm">' + gptConfirmLabel(c) + '</button>') + '<button class="btn ghost" data-act="gpt-cancel">回去修改</button></div>';
}
function gptConfirmLabel(c){
  var n = c.phase ? c.phase.changes.length : 0;
  return "確認匯入" + (c.days.length ? " " + c.days.length + " 天" : "") + (c.days.length && n ? "、" : "") + (n ? "更新 " + n + " 個學習階段" : "");
}
function gptWeekHTML(){
  var g = gptPlan(), now = today(), wk = memWeekKey(now), end = memAdd(wk, 6);
  if (!g || !g.days.length) return '<p class="hint">還沒有計畫。到「規劃」排一份吧。</p><div class="row"><button class="btn" data-act="gpt-tab" data-tab="plan">去規劃</button></div>';
  var days = g.days.filter(function(d){ return d.date >= wk; });
  return (g.week && g.week.note ? '<p class="g-say"><b>這週方向（' + gptMd(g.week.start) + ' 起）</b> ' + esc(g.week.note) + '</p>' : "") +
    '<p class="hint">' + gptMd(wk) + '–' + gptMd(end) + '，以及之後已經排好的日子。狀態可以直接改；改成「延後」或「卡關」的項目，規劃下一天時會請 GPT 重新評估。</p>' +
    (days.length ? '<div class="gpt-week">' + days.map(function(d){ return gptDayHTML(d, {why:true, p:"w"}); }).join("") + '</div>' : '<p class="hint">這週還沒有排。</p>') +
    '<div class="row"><button class="btn small" data-act="gpt-tab" data-tab="plan">規劃下一天</button><button class="btn ghost small" data-act="rp-open">今日回報</button></div>';
}
function gptHistHTML(){
  var g = gptPlan(), now = today(), past = g ? g.days.filter(function(d){ return d.date < now; }).slice(-30).reverse() : [];
  var logs = Object.keys(st.coLog || {}).filter(function(d){ return d < now && !planFind(g, d); });
  var all = past.map(function(d){ return d.date; }).concat(logs).sort().reverse().slice(0, 30);
  var html = '<h3>每日紀錄</h3><p class="hint">已經過去的日子會一直保留，重新匯入計畫也不會被覆蓋（最多保留 ' + PLAN_KEEP_DAYS + ' 天）。</p>';
  html += all.length ? '<div class="gpt-week">' + all.map(function(date){
    var d = planFind(g, date), e = st.coLog && st.coLog[date];
    return (d ? gptDayHTML(d, {p:"h"}) : '<section><h4>' + gptMd(date) + '</h4></section>') +
      (e ? '<p class="hint co-log">公司：' + esc([e.did, e.issue && "問題：" + e.issue, e.fb && "Mentor：" + e.fb].filter(Boolean).join("；")) + (e.ev.length ? "（相關任務 " + esc(e.ev.join(" ")) + "）" : "") + '</p>' : "");
  }).join("") + '</div>' : '<p class="hint">還沒有過去的紀錄。</p>';
  if (g && g.hist && g.hist.length) html += '<details class="lv-more"><summary>匯入紀錄（' + g.hist.length + '）</summary><ul class="rules">' + g.hist.map(function(h){
    return '<li>' + esc(h.at || "") + ' · ' + (h.mode === "week" ? "一週方向" : "單日") + ' · ' + esc(String(h.from || "").slice(5)) + (h.to && h.to !== h.from ? "–" + esc(String(h.to).slice(5)) : "") + (h.warn ? " · " + h.warn + " 個提醒" : "") + (h.migrated ? "（從舊版計畫轉換）" : "") + (h.note ? '<br><span class="hint">' + esc(h.note) + '</span>' : "") + '</li>'; }).join("") + '</ul></details>';
  if (g) html += '<div class="row"><button class="linkbtn" data-act="gpt-clear">刪除所有計畫（會先自動備份）</button></div>';
  return html;
}
function gptSetHTML(){
  var D = st.daily, mode = MEM_MODES[(st.mem.settings && st.mem.settings.mode) || "60"] || MEM_MODES["60"];
  var seg = function(act, list, cur){ return '<div class="seg" role="group">' + list.map(function(x){ return '<button class="btn ghost small" data-act="' + act + '" data-v="' + x[0] + '" aria-pressed="' + (String(cur) === String(x[0])) + '">' + x[1] + '</button>'; }).join("") + '</div>'; };
  return '<h3>B 軌：每天的個人學習時間</h3><p class="hint">公司訓練（A 軌）在上班時間進行，不算在這裡。</p>' +
    seg("daily-min", DAILY_MIN_OPTS.map(function(n){ return [n, n + " 分"]; }), D.min) +
    '<h3>彈性緩衝</h3><p class="hint">每天保留的空檔，用來吸收拖延、補複習或休息；排課時會從可用時間扣掉。單一天要調整，到「行事曆」點那一天。</p>' +
    seg("daily-buf", DAILY_BUF_OPTS.map(function(n){ return [n, n + " 分"]; }), D.buf) +
    '<h3>主要時段</h3>' + seg("daily-slot", Object.keys(DAILY_SLOTS).map(function(k){ return [k, DAILY_SLOTS[k]]; }), D.slot) +
    '<p class="hint">晚上主要留給健身與休息，下班後只排短的、彈性的項目。</p>' +
    '<h3>假日</h3>' + seg("daily-weekend", [["free","自由安排（不強制）"],["plan","照平日時間排"]], D.weekend) +
    '<h3>記憶殿堂的複習模式</h3><p class="hint">跟學習時間分開設定。目前是「' + esc(mode.n) + '」，到期複習每天約 ' + mode.review + ' 分鐘，規劃時會算進 B 軌時間。</p>' +
    '<div class="row"><button class="btn ghost small" data-act="gpt-to-mem">到記憶殿堂調整</button></div>';
}

/* ---------- 每日回報（B 軌成果＋A 軌工作紀錄） ---------- */
var RP_FIELDS = [["did","今天的工作進度","例如：完成 Button 元件盤點的一半，Storybook 跑起來了"], ["issue","遇到的問題","例如：不確定 token 命名規則"], ["fb","Mentor 回饋","例如：PR 說明要補測試步驟"], ["next","下一個工作日的公司訓練事項","例如：照 Mentor 建議補 Storybook 範例"]];
function rpOpen(date){ dlgOpener = document.activeElement; dlgState = {t:"report", date:date || today(), f:null, err:""}; showDlg(); }
function rpFields(S){
  if (S.f) return S.f;
  var e = (st.coLog && st.coLog[S.date]) || {}, d = planFind(gptPlan(), S.date) || {};
  S.f = {did:e.did || "", issue:e.issue || "", fb:e.fb || "", next:e.next || "", ev:(e.ev || []).join(" "), min:e.min ? String(e.min) : "", actual:d.actual != null ? String(d.actual) : "", note:d.note || "", rest:!!d.rest};
  return S.f;
}
function renderReportDlg(box, closeBtn){
  var S = dlgState, f = rpFields(S), d = planFind(gptPlan(), S.date), b = dailyBudget(st.daily, S.date);
  box.innerHTML = closeBtn + '<span class="px-label gold">Daily Report</span><h2 id="dlg-title">每日回報 · ' + gptMd(S.date) + '</h2>' +
    '<div class="row"><label class="hint" for="rp-date">日期</label><input type="date" id="rp-date" value="' + S.date + '" max="' + today() + '"></div>' +
    '<h3>B 軌：個人學習成果</h3>' +
    (d && d.items.length ? '<ul class="daily gpt-list">' + d.items.map(function(it, ii){ return gptItemHTML(S.date, ii, it, {p:"r"}); }).join("") + '</ul>' : '<p class="hint">這天沒有排計畫項目。有學的話一樣可以記實際時間。</p>') +
    (d && planItemsActual(d) != null ? '<p class="hint">各項目記錄的實際時間合計 ' + planItemsActual(d) + ' 分鐘；下面沒填的話，統計就用這個數字。</p>' : "") +
    '<div class="rp-grid"><label class="hint" for="rp-actual">實際學了幾分鐘' + (b.free ? "（假日自由）" : "（可用 " + b.min + " 分）") + '</label><input type="number" id="rp-actual" min="0" max="600" step="5" value="' + esc(f.actual) + '">' +
    '<label class="hint" for="rp-note">一句心得或卡住的地方（選填）</label><input type="text" id="rp-note" maxlength="' + CO_TEXT_MAX + '" value="' + esc(f.note) + '"></div>' +
    '<label class="ck"><input type="checkbox" id="rp-rest"' + (f.rest ? " checked" : "") + '> <span>這天是休息日（不算沒完成）</span></label>' +
    '<h3>A 軌：公司訓練紀錄</h3>' +
    '<p class="warn-note">只寫自己看得懂的短句摘要。不要貼公司教材、原始碼、真實 PR 連結、會員資料或任何機密；這些紀錄會存在瀏覽器，開了同步也會存到雲端，並會放進給 ChatGPT 的提示詞。</p>' +
    '<div class="rp-grid">' + RP_FIELDS.map(function(x){ return '<label class="hint" for="rp-' + x[0] + '">' + x[1] + '</label><textarea id="rp-' + x[0] + '" rows="2" maxlength="' + CO_TEXT_MAX + '" placeholder="' + esc(x[2]) + '">' + esc(f[x[0]]) + '</textarea>'; }).join("") +
    '<label class="hint" for="rp-min">今天公司訓練花了幾分鐘（A 軌，跟個人學習分開統計，選填）</label><input type="number" id="rp-min" min="0" max="720" step="15" value="' + esc(f.min) + '">' +
    '<label class="hint" for="rp-ev">跟哪些學習任務有關（任務 id，用空白隔開，例如 c8 v3）。公司做過的實作可以當學習證據，通過知識驗收後就不用重複練習</label><input type="text" id="rp-ev" value="' + esc(f.ev) + '" autocomplete="off"></div>' +
    (S.err ? '<p class="hint gpt-err" role="alert">' + esc(S.err) + '</p>' : "") +
    '<div class="row"><button class="btn green" data-act="rp-save">儲存回報</button><button class="btn sky" data-act="rp-save" data-then="plan">儲存並規劃明天</button></div>';
}
function rpSave(){
  var S = dlgState, f = rpFields(S), bad = [];
  ["did","issue","fb","next","note"].forEach(function(k){ privacyIssues(f[k]).forEach(function(t){ if (bad.indexOf(t) < 0) bad.push(t); }); });
  if (bad.length) return "看起來有" + bad.join("、") + "。為了避免公司資料外流，請改寫成自己的話再存。";
  var ev = f.ev.split(/[\s,，、]+/).filter(Boolean), wrongId = ev.filter(function(id){ return !QUEST_INDEX[id]; });
  if (wrongId.length) return "找不到任務 id：" + wrongId.join(" ") + "（任務 id 在任務視窗和課程總表裡，例如 c8）";
  var actual = f.actual === "" ? null : Math.round(+f.actual);
  if (actual != null && !(actual >= 0 && actual <= 600)) return "實際分鐘數要是 0–600 的數字";
  var cmin = f.min === "" ? 0 : Math.round(+f.min);
  if (!(cmin >= 0 && cmin <= 720)) return "公司訓練分鐘數要是 0–720 的數字";
  var e = {did:f.did.trim(), issue:f.issue.trim(), fb:f.fb.trim(), next:f.next.trim(), ev:ev.filter(function(id, i){ return ev.indexOf(id) === i; }).slice(0, 8), at:new Date().toISOString()};
  if (cmin) e.min = cmin;
  if (e.did || e.issue || e.fb || e.next || e.ev.length || e.min) st.coLog[S.date] = e; else delete st.coLog[S.date];
  if (!st.gpt) st.gpt = planBlank();
  var d = planEnsureDay(st.gpt, S.date);
  if (actual != null) d.actual = actual; else delete d.actual;
  if (f.note.trim()) d.note = f.note.trim().slice(0, CO_TEXT_MAX); else delete d.note;
  if (f.rest) d.rest = true; else delete d.rest;
  return "";
}

/* ---------- 實務頁：A 軌每日工作紀錄 ---------- */
function gptCoSection(){
  var now = today(), ds = Object.keys(st.coLog || {}).sort().reverse().slice(0, 5), ev = gptEvidence(), evIds = Object.keys(ev);
  return '<section class="card panel co-wide"><h3>每日工作紀錄（A 軌）</h3>' +
    '<p class="hint">記錄公司新人訓練每天的進度、遇到的問題和 Mentor 回饋，規劃隔天的個人學習時會一起參考。公司訓練不算進個人學習時間。只寫去識別化的短句：不要貼教材、原始碼、真實 PR 連結、會員資料或機密。</p>' +
    '<div class="row"><button class="btn small" data-act="rp-open">' + (st.coLog[now] ? "修改今天的紀錄" : "記錄今天") + '</button><button class="btn ghost small" data-act="gpt-open" data-tab="hist">看全部歷史</button></div>' +
    (ds.length ? '<ul class="rules">' + ds.map(function(d){ var e = st.coLog[d];
      return '<li><b>' + gptMd(d) + '</b> ' + esc(e.did || "") + (e.issue ? '<br><span class="hint">問題：' + esc(e.issue) + '</span>' : "") + (e.fb ? '<br><span class="hint">Mentor：' + esc(e.fb) + '</span>' : "") + (e.next ? '<br><span class="hint">下一步：' + esc(e.next) + '</span>' : "") +
        ' <button class="linkbtn" data-act="rp-open" data-date="' + d + '">修改</button></li>'; }).join("") + '</ul>' : '<p class="hint">還沒有紀錄。</p>') +
    (evIds.length ? '<h4>公司實作當學習證據</h4><p class="hint">公司做過的實作，通過知識驗收（小測驗＋在任務視窗用自己的話解釋）後就認列，規劃時不會再排重複練習。任務的完成條件和公司正式驗收的標準都不變。</p><ul class="rules">' + evIds.map(function(id){
      return '<li><button class="linkbtn" data-act="quest" data-q="' + id + '">' + esc(gptQuestTitle(id)) + '</button>（' + ev[id].slice(5) + '）' + (gptEvidenceOk(id) ? '<span class="pass-tag">已認列</span>' : '<span class="tag">待知識驗收</span>') + '</li>'; }).join("") + '</ul>' : "") +
    '</section>';
}

/* ---------- 事件 ---------- */
function gptFocusAfter(id){ var el = id && document.getElementById(id); if (el) el.focus(); }
document.addEventListener("input", function(e){
  var t = e.target; if (!t || !t.id) return;
  if (t.id === "gpt-reply") gptUI.reply = t.value;
  if (dlgState && dlgState.t === "report" && /^rp-/.test(t.id) && t.id !== "rp-date"){ var f = rpFields(dlgState), k = t.id.slice(3); if (f.hasOwnProperty(k)) f[k] = t.type === "checkbox" ? t.checked : t.value; }
});
document.addEventListener("change", function(e){
  var t = e.target; if (!t) return;
  var before;
  if (t.classList && t.classList.contains("gpt-st")){
    var d = planFind(gptPlan(), t.getAttribute("data-date")), it = d && d.items[+t.getAttribute("data-i")];
    if (!it) return;
    before = stats(); planSetStatus(it, t.value); commit(before); gptFocusAfter(t.id); return;
  }
  if (t.id === "rp-rest" && dlgState && dlgState.t === "report"){ rpFields(dlgState).rest = t.checked; return; }
  if (t.id === "rp-date" && dlgState && dlgState.t === "report"){ if (memIsDate(t.value) && t.value <= today()){ dlgState = {t:"report", date:t.value, f:null, err:""}; renderDlg(); gptFocusAfter("rp-date"); } return; }
  if (t.id === "gpt-start"){ if (memIsDate(t.value)){ gptUI.start = t.value; renderDlg(); gptFocusAfter("gpt-start"); } return; }
  if (t.id === "gpt-avail"){
    var o = gptOpts(); before = stats();
    if (t.value === "") delete st.daily.over[o.start]; else st.daily.over[o.start] = +t.value;
    commit(before); gptFocusAfter("gpt-avail"); return;
  }
});
document.addEventListener("click", function(e){
  var el = e.target.closest("[data-act]"); if (!el || el.disabled) return;
  var act = el.getAttribute("data-act"), before, v;
  if (act === "gpt-open"){ gptOpen(el.getAttribute("data-tab"), el.getAttribute("data-start")); return; }
  if (act === "gpt-tab"){ gptUI.tab = el.getAttribute("data-tab"); gptUI.preview = null; renderDlg(); return; }
  if (act === "gpt-mode"){ gptUI.mode = el.getAttribute("data-m"); renderDlg(); return; }
  if (act === "gpt-start"){ gptUI.start = el.getAttribute("data-d"); renderDlg(); return; }
  if (act === "gpt-to-mem"){ closeDlg(); setView("memory"); return; }
  if (act === "gpt-copy"){
    var ta = document.getElementById("gpt-prompt"), txt = ta ? ta.value : gptPrompt();
    var manual = function(){ if (ta){ ta.focus(); ta.select(); } toast("請按 Ctrl+C（Mac 按 Cmd+C）複製已選取的提示詞"); };
    try { navigator.clipboard.writeText(txt).then(function(){ toast("已複製，貼到 ChatGPT 吧"); }, manual); } catch(err){ manual(); }
    return;
  }
  if (act === "gpt-import"){
    var r = gptParse(gptUI.reply);
    if (r.err){ gptUI.err = r.err; renderDlg(); var rp = document.getElementById("gpt-reply"); if (rp) rp.focus(); return; }
    gptUI.err = ""; gptUI.preview = {plan:r.plan, chk:gptCheck(r.plan)}; renderDlg(); return;
  }
  if (act === "gpt-cancel"){ gptUI.preview = null; renderDlg(); return; }
  if (act === "gpt-confirm"){
    var P = gptUI.preview; if (!P || P.chk.errs.length) return;
    backupRaw(JSON.stringify(st), "匯入 GPT 計畫之前的自動備份");
    before = stats();
    if (P.chk.days.length) st.gpt = planMerge(gptPlan(), P.chk, {mode:P.plan.mode, note:P.plan.note, ts:gptStamp()}, today());
    var phN = P.chk.phase ? P.chk.phase.changes.length : 0;
    if (phN) st.learningPhases = P.chk.phase.phases;
    gptUI.reply = ""; gptUI.err = ""; gptUI.preview = null; gptUI.tab = P.chk.days.length ? "week" : "plan";
    commit(before); toast((P.chk.days.length ? "已更新 " + P.chk.days.length + " 天的計畫，過去的紀錄都保留" : "") + (P.chk.days.length && phN ? "；" : "") + (phN ? "已更新 " + phN + " 個學習階段" : "")); return;
  }
  if (act === "gpt-done"){
    var d = planFind(gptPlan(), el.getAttribute("data-date")), it = d && d.items[+el.getAttribute("data-i")];
    if (!it) return;
    before = stats(); planSetStatus(it, it.done ? "todo" : "done"); commit(before); return;
  }
  if (act === "gpt-clear"){ backupRaw(JSON.stringify(st), "刪除 GPT 計畫之前的自動備份"); before = stats(); st.gpt = null; commit(before); toast("計畫已刪除（已先自動備份）"); return; }
  if (act === "daily-min" || act === "daily-slot" || act === "daily-weekend" || act === "daily-buf"){
    v = el.getAttribute("data-v"); before = stats();
    if (act === "daily-min") st.daily.min = +v; else if (act === "daily-buf") st.daily.buf = +v; else if (act === "daily-slot") st.daily.slot = v; else st.daily.weekend = v;
    st.daily = dailyNormalize(st.daily); commit(before); return;
  }
  if (act === "rp-open"){ rpOpen(el.getAttribute("data-date")); return; }
  if (act === "rp-save"){
    var S = dlgState; if (!S || S.t !== "report") return;
    before = stats(); var err = rpSave();
    if (err){ S.err = err; renderDlg(); return; }
    var then = el.getAttribute("data-then");
    commit(before); closeDlg(); toast("已儲存 " + S.date.slice(5) + " 的回報");
    if (then === "plan") gptOpen("plan", memAdd(S.date, 1));
    return;
  }
});
