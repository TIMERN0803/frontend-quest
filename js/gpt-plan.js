/* AI 學習規劃（滾動式）：把目前的進度整理成一段提示詞，交給 ChatGPT 或 Claude；AI 回覆的計畫（JSON）貼回來，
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
  if (WORK[id]) s.push(st.work[id] ? "程式實作已合格" : "程式實作未做");
  return s.join("、") || "未開始";
}
/* 接下來可以做的任務：已開放、沒完成；P0 → P1 → P2，同優先看對應驗收日 */
function gptOpenQuests(limit){
  var list = [];
  var blk = gptBlocked();
  STAGES.forEach(function(sg){ sg.quests.forEach(function(q){ if (!st.done[q.id] && questOpen(q.id) && !blk[q.id]) list.push(q.id); }); });
  var due = function(id){ var m = MS_INDEX[metaOf(id).due]; return m ? m.date : "9999"; };
  list.sort(function(a, b){ var ma = metaOf(a), mb = metaOf(b); return ma.pri < mb.pri ? -1 : ma.pri > mb.pri ? 1 : due(a) < due(b) ? -1 : due(a) > due(b) ? 1 : 0; });
  return list.slice(0, limit);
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
  return "- " + id + "｜" + gptQuestTitle(id) + "｜" + me.pri + "｜" + me.min + "｜" + s + (pre.length ? "｜還沒學：" + pre.join(" ") : "");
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

/* ---------- 階段能力驗收（2.0 的 fq2Checkpoints）：提示詞段落、計畫 JSON 範例 ---------- */
var GPT_CP_EXAMPLE = '"checkpoints":[{"id":"fq2-cp-css","targetDate":"YYYY-MM-DD","why":"為什麼這樣排／為什麼調整日期"}]';
function gptCpLines(){
  if (typeof fq2Checkpoints !== "function") return [];
  var cps; try { cps = fq2Checkpoints(st, fq2LiveEnv()); } catch(e){ return []; }
  var L = ["", "## 階段能力驗收（自己的能力檢核，不是公司正式驗收；目標日可以由你建議調整）"];
  cps.forEach(function(c){
    L.push("- " + c.id + "｜" + c.n + "｜" + FQ2_RISK_LABEL[c.risk] + "｜目標日 " + (c.deadline ? c.deadline + (c.deadlineKind === "confirmed" ? "（已確認）" : c.deadlineKind === "soft" ? "（建議送審日前一天，尚未確認）" : "（公司驗收前一天，尚未確認）") : "尚未確認") +
      (c.passed ? "" : "｜剩約 " + c.remainMin + " 分鐘" + (c.estimate ? "，照目前時間估計 " + c.estimate + " 完成" : "")) +
      (c.dateHistory && c.dateHistory.length ? "｜目標日已調整 " + c.dateHistory.length + " 次" : "") +
      (c.reasons.length && !c.passed ? "｜" + c.reasons.join("；") : ""));
  });
  return L;
}

function gptPrompt(){
  var o = gptOpts(), now = today(), m = st.mem, s = stats(), g = gptPlan(), D = st.daily, ev = gptEvidence();
  var mode = MEM_MODES[(m.settings && m.settings.mode) || "60"] || MEM_MODES["60"];
  var total = 0, done = 0;
  STAGES.forEach(function(sg){ sg.quests.forEach(function(q){ total++; if (st.done[q.id]) done++; }); });
  var last = o.dates[o.dates.length - 1], L = [];
  L.push("你是我的前端學習教練。我是 UI/UX 設計師，正在參加公司新人訓練（上班時間，依公司驗收日和 Mentor 指示），也在自學前端（HTML、CSS、Tailwind、Vue 元件、Git、Storybook、設計系統）。請用「每週定方向、每天滾動調整隔天」的方式幫我排個人學習。");
  L.push("這次請排：" + (o.mode === "week" ? gptMd(o.start) + " 起連續 " + GPT_DAYS + " 天，並寫出這週的方向" : gptMd(o.start) + " 這一天"));
  L.push("");
  L.push("## 作息與可用時間");
  L.push("- 今天：" + gptMd(now) + "；平日以上班前學習為主，下班後可以彈性安排；晚上主要留給健身與休息，不要排晚上的長任務");
  L.push("- 平日每天預設 " + D.min + " 分鐘（" + DAILY_SLOTS[D.slot] + "），每天保留 " + D.buf + " 分鐘彈性緩衝；假日" + (D.weekend === "free" ? "自由安排，不強制完成課程" : "照平日時間排"));
  L.push("- 要排的日期：" + o.dates.map(gptBudgetText).join("；"));
  var wkb = planWeek(g, D, memWeekKey(o.start));
  L.push("- " + gptMd(wkb.start) + " 那一週的時間預算：可用 " + wkb.budget + " 分鐘、扣掉緩衝可排 " + wkb.plan + " 分鐘、已安排 " + wkb.scheduled + " 分鐘、剩餘 " + wkb.remaining + " 分鐘" + (wkb.optional ? "（假日選做另有 " + wkb.optional + " 分鐘）" : ""));
  var nx = dailyNextAvail(D, o.start);
  L.push("- 下一次可用時間：" + (nx ? gptMd(nx.date) + " " + nx.min + " 分鐘（" + DAILY_SLOTS[D.slot] + "）" : "接下來三週沒有排個人學習時間"));
  L.push("- 公司訓練在上班時間做，不算在上面的分鐘數裡");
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
  var ctl = gptCoTrainLines(now);
  if (ctl.length){
    L.push("");
    L.push("## 公司訓練的實際執行狀態（由 Mentor 安排順序；原定驗收日和標準都不變）");
    ctl.forEach(function(x){ L.push(x); });
    var blk = Object.keys(gptBlocked());
    if (blk.length) L.push("- 等待 Mentor 安排的公司實務：" + blk.join(" ") + "。這些不要排進個人學習（不要拿個人時間補公司的實務操作），等 Mentor 安排後在上班時間做");
  }
  gptCpLines().forEach(function(x){ L.push(x); });
  var rec = planStats(g, memAdd(o.start, -7), memAdd(o.start, -1), {today:now, area:gptArea});
  if (rec.items){
    L.push("");
    L.push("## 最近 7 天的實際學習紀錄");
    L.push("- 預計 " + rec.est + " 分鐘、實際 " + rec.act + " 分鐘；完成率 " + rec.rate + "%（" + rec.done + " / " + rec.items + " 項）" + (rec.dif ? "；平均難度 " + rec.dif + " / 5" : ""));
    var oks = Object.keys(rec.open);
    if (oks.length) L.push("- 沒完成的原因：" + oks.map(function(k){ return k + " " + rec.open[k] + " 項"; }).join("、"));
    L.push("- 請依實際時間調整份量：實際明顯少於預計時，下一天少排一點；常常卡關的主題拆小。");
  }
  var logs = Object.keys(st.coLog || {}).filter(function(d){ return d <= o.start; }).sort().slice(-3);
  if (logs.length){
    L.push("");
    L.push("## 最近的公司訓練（已去識別化）");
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
    L.push("- 這些不要重複排「一步步學」或從頭練習；排知識驗收就好。任務本身的完成條件（小測驗、程式實作）不變，程式實作可以直接做獨立挑戰。");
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
  L.push("## 驗收相關任務與前置知識（全部列出，不能漏排；id｜名稱｜優先｜預估分鐘｜狀態｜前置）");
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
  L.push("- 複習模式：" + mode.n + "（跟個人學習時間分開設定）；到期複習每天約 " + mode.review + " 分鐘，算在個人學習時間裡；每天上限 " + memCap(m) + " 個");
  L.push("- 要排的日期到期：" + up.map(function(u){ return u.date.slice(5) + " " + u.n + " 個"; }).join("、"));
  L.push("- 錯題本今天到期 " + wrongDue + " 題；錯題練習還沒解決 " + abyss.length + " 題");
  L.push("");
  L.push("## 規劃原則");
  L.push("1. 有到期複習的日子先做複習（約 " + mode.review + " 分鐘），再學新任務。");
  L.push("2. 優先排驗收相關的 P0 和它的前置知識；前置還沒學的，先排前置。");
  L.push("3. 每天個人學習的總分鐘不能超過上面寫的可用時間，而且要留下緩衝（排在「排 X 分鐘內」以內）；0 分鐘的日子回傳 \"rest\":true、items 空著；假日自由安排的日子只排選做，項目名稱前面加「（選做）」。");
  L.push("4. 沒完成的項目依驗收期限和前置條件重新評估：不重要的可以拿掉，不用硬補；卡關的拆成更小的步驟，或改成「整理問題問 Mentor」。");
  L.push("5. 公司已做過的實作只排知識驗收，避免重複練習；但不能降低任務和公司正式驗收的標準。");
  L.push("6. 只能用上面列出的任務 id；複習、錯題、筆記、休息這類項目 id 寫 \"\"。");
  L.push("7. 公司訓練只能寫成提醒放在 co，不要放進 items，也不要寫公司內部資料。等待 Mentor 安排的公司實務不要轉成個人學習項目。卡住超過 20 分鐘就先停，把問題記下來問 Mentor。");
  L.push("8. 每個項目可以加 \"k\" 標類型：new（新知識）、review（複習）、practice（實作），網站會用來統計時間分布。");
  L.push("9. 階段能力驗收的目標日可以依實際進度、前置任務、每日可用時間、複習和 Mentor 安排調整（JSON 加選填的 checkpoints）；公司驗收日期和標準不能改，也不能標成已通過。超過階段目標日只代表要重新評估，不代表公司驗收失敗。");
  L.push("");
  L.push("## 回覆格式");
  L.push("請在 JSON 最外層加上 source，填你自己的名稱 ChatGPT 或 Claude，無法確認時省略。");
  L.push("先用 3–5 句話說明重點和理由，然後給一段 ```json 程式碼區塊（日期從 " + o.start + " 到 " + last + "）：");
  L.push("```json");
  var ex = tl.must[0] || gptOpenQuests(1)[0] || "";
  L.push('{"mode":"' + o.mode + '","note":"' + (o.mode === "week" ? "這週的方向" : "這天的重點") + '","days":[{"date":"' + o.start + '","focus":"這天的主題","rest":false,"co":["公司訓練提醒（選填）"],"items":[{"id":"","t":"到期複習","min":' + mode.review + ',"k":"review"},{"id":"' + ex + '","t":"' + (ex ? "讀 " + ex + " 課程並通過小測驗" : "動手做") + '","min":40,"k":"new","why":"為什麼排這個"}]}]}');
  L.push("```");
  L.push("要調整階段能力驗收的目標日時（選填），在同一個 JSON 加上 checkpoints，只寫要改的；只調整目標日、不排每天的話，days 可以是空陣列：");
  L.push(GPT_CP_EXAMPLE);
  L.push("- id 只能用上面「階段能力驗收」列出的；改已確認的日期一定要在 why 寫原因，網站會保留舊日期。");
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
  if (!raw) return {err:"找不到計畫內容。請貼上 AI 的完整回覆，包含 JSON 區塊。"};
  var x;
  try { x = JSON.parse(raw); } catch(e){ return {err:"JSON 格式有錯，沒辦法讀。可以請 AI「只重新輸出 JSON 區塊」，再貼一次。"}; }
  if (!x || typeof x !== "object") return {err:"JSON 裡沒有 days（每天的計畫）。"};
  /* checkpoints（選填）：調整階段能力驗收的目標日，只留 id、targetDate、why；真正的檢查在 fq2CpImport */
  var cps = (Array.isArray(x.checkpoints) ? x.checkpoints : []).slice(0, 10).filter(function(c){ return c && typeof c === "object"; }).map(function(c){
    var o = {id:String(c.id == null ? "" : c.id).slice(0, 40), targetDate:String(c.targetDate == null ? "" : c.targetDate).slice(0, 10)};
    if (c.why != null) o.why = String(c.why).slice(0, 120);
    return o;
  });
  if ((!Array.isArray(x.days) || !x.days.length) && !cps.length) return {err:"JSON 裡沒有 days（每天的計畫）。"};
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
      if (it.track === "A"){ if (co.length < 6) co.push(t); return null; }   // 公司訓練不算個人學習時間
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
  if (!days.length && !cps.length) return {err:"days 裡沒有可以用的日期和項目（日期要是 YYYY-MM-DD）。"};
  days.sort(function(a, b){ return a.date < b.date ? -1 : 1; });
  var mode = x.mode === "day" || x.mode === "week" ? x.mode : (days.length > 1 ? "week" : "day");
  var plan = {source:planSource(x.source), at:today(), start:days.length ? days[0].date : today(), mode:mode, note:String(x.note || "").slice(0, 400), days:days, unknown:unknown};
  if (cps.length) plan.cps = cps;
  return {plan:plan};
}
function gptPlan(){ var g = st.gpt; return g && Array.isArray(g.days) && (g.days.length || (g.hist && g.hist.length)) ? g : null; }
function gptDay(date){ var g = gptPlan(); if (!g) return null; for (var i = 0; i < g.days.length; i++) if (g.days[i].date === date) return {i:i, d:g.days[i]}; return null; }
function gptCheck(plan){
  return planCheck(plan, {today:today(), daily:st.daily, done:function(id){ return !!st.done[id]; }, ready:gptReady,
    pre:function(id){ return metaOf(id).pre; }, title:gptQuestTitle, blocked:function(id){ return !!gptBlocked()[id]; }});
}
/* A 軌：某天看到的公司訓練事項 = 前一筆紀錄寫的「下一步」＋計畫裡的提醒 */
function gptCoItems(date){
  var out = [], prev = Object.keys(st.coLog || {}).filter(function(d){ return d < date; }).sort().pop(), pd = planFind(gptPlan(), date);
  if (prev && st.coLog[prev].next) out.push(st.coLog[prev].next);
  if (pd && pd.co) pd.co.forEach(function(c){ if (out.indexOf(c) < 0) out.push(c); });
  return out;
}

/* 依實際進度自動更新計畫項目（規則在 daily-core.js 的 planAutoSync）。存在 st.planSync（頂層欄位，舊版網站會原樣保留） */
function gptReviewed(date){
  var dd = st.mem && st.mem.days && st.mem.days[date], n = dd ? dd.n || 0 : 0;
  if (!n) return false;
  return date < today() || (typeof memDueCount === "function" && memDueCount() === 0);
}
function gptAutoSync(){
  var g = gptPlan(); if (!g) return false;
  var r = planAutoSync(g, st.planSync, {now:today(), done:function(id){ return !!st.done[id]; }, quiz:function(id){ return !!st.quiz[id]; }, reviewed:gptReviewed});
  if (!r.changed) return false;
  st.planSync = r.seen;
  return true;
}

/* ---------- 共用：一個項目（勾選＋狀態） ---------- */
function gptItemHTML(date, ii, it, opt){
  var lbl = esc(it.t) + (it.min ? '<span class="hint"> · ' + it.min + ' 分</span>' : "") + (it.act != null ? '<span class="hint"> · 實際 ' + it.act + ' 分</span>' : "") + (it.moved ? '<span class="hint"> · 已移到 ' + gptMd(it.moved) + '</span>' : "");
  var sel = '<select class="gpt-st" id="gst-' + (opt && opt.p || "") + date + '-' + ii + '" data-date="' + date + '" data-i="' + ii + '" aria-label="狀態：' + esc(it.t) + '">' +
    PLAN_STATUS_KEYS.map(function(k){ return '<option value="' + k + '"' + (it.s === k ? " selected" : "") + '>' + PLAN_STATUS[k] + '</option>'; }).join("") + '</select>';
  return '<li class="' + (it.done ? "ok" : "") + ' s-' + it.s + '"><button class="gpt-check" data-item="' + esc(it.id || it.t) + '" data-act="gpt-done" data-date="' + date + '" data-i="' + ii + '" aria-pressed="' + !!it.done + '" aria-label="' + (it.done ? "取消完成：" : "標記完成：") + esc(it.t) + '"><span class="box" aria-hidden="true">' + (it.done ? ICON.check : "") + '</span></button>' +
    '<span class="txt">' + (it.id && !(opt && opt.report) ? '<button class="linkbtn" data-act="quest" data-q="' + it.id + '">' + lbl + '</button>' : lbl) + (opt && opt.why && it.why ? '<span class="hint gpt-why">' + esc(it.why) + '</span>' : "") + '</span>' + sel +
    (typeof calTimerBtn === "function" && !it.moved && !(opt && opt.report) ? calTimerBtn(date, ii, it) : "") + '</li>';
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
  var g = gptPlan(), now = today(), td = planFind(g, now), b = dailyBudget(st.daily, now);
  var html = '<div class="today-head"><h3>今日清單</h3><button class="btn action-outline" data-act="view" data-v="plan" aria-label="本週計畫與行事曆">' + ICON.calendar + '時程</button></div>';
  var ms = gptMsAhead(now)[0];
  /* 14 天內的公司驗收倒數已經在今天頁頂端的提醒；更遠的才在這裡顯示一行 */
  if (ms && memDiff(now, ms.date) > 14){ var left = memDiff(now, ms.date); html += '<p class="gpt-ms"><span class="tag">驗收</span> ' + ms.date.slice(5).replace("-", "/") + ' ' + esc(ms.t) + ' <b>剩 ' + left + ' 天</b></p>'; }
  /* AI 每日排程寫回的摘要（48 小時內才顯示） */
  var AN = st.coach && st.coach.aiNote;
  if (AN && AN.at && Date.now() - Date.parse(AN.at) < 48 * 3600 * 1000){
    var notice = AN.err ? "計畫未匯入" : "已更新 " + AN.n + " 天的計畫";
    var lastNote = el.querySelector(".ai-note");
    html += '<details class="ai-note" data-at="' + esc(AN.at) + '"' +
      ((lastNote && lastNote.dataset.at === AN.at ? lastNote.open : AN.err) ? ' open' : '') +
      '><summary>AI 教練 · ' + notice + '</summary><p class="hint">' + esc(coachLocalAt(AN.at)) + '</p>' +
      (AN.err ? '<p class="gpt-err">' + esc(AN.err) + '</p>' : "") +
      (AN.text ? '<p class="g-say">' + esc(AN.text) + '</p>' : "") + '</details>';
  }
  var actual = td && (td.actual != null || planItemsActual(td) != null) ? "已學 " + planDayActual(td) + " 分鐘" : "";
  if (td && td.rest) html += '<p class="hint">今天是休息日' + (actual ? " · " + actual : "") + '</p>';
  else if (td && td.items.some(function(x){ return !x.moved; })){
    var live = td.items.filter(function(x){ return !x.moved; }), n = live.filter(function(x){ return x.done; }).length;
    var priorList = el.querySelector("#today-lessons"), timing = st.tmr && st.tmr.date === now;
    var openList = priorList && priorList.dataset.date === now ? priorList.open : timing;
    var progress = timing ? '計時中 <span class="tmr-clock">' + calClock() + '</span>' :
      n === live.length ? "全部完成" : "已完成 " + n + " / " + live.length;
    html += '<details id="today-lessons" data-date="' + now + '"' + (openList ? ' open' : '') + '><summary>' + ICON.book +
      '個人學習<span class="today-count">' + progress + '</span></summary>' +
      '<p class="hint">' + (td.focus ? esc(td.focus) + ' · ' : "") + '預估 ' + planDayMin(td) + ' 分鐘' + (b.free ? "（選做）" : "") +
      (actual ? " · " + actual : "") + '</p>' +
      '<ul class="daily gpt-list">' + td.items.map(function(it, ii){ return it.moved ? "" : gptItemHTML(now, ii, it, {p:"c"}); }).join("") + '</ul></details>';
  } else if (!g && !b.free && b.min && !Object.keys(st.done).length && !Object.keys(st.quiz).length && !autoSchedOn()){
    var intro = el.querySelector("#first-lesson-help");
    html += '<details id="first-lesson-help"' + (intro && intro.open ? ' open' : '') + '><summary>' + ICON.book + '第一次學習？看入門步驟</summary>' +
      '<ol><li>按「開始今日學習」，先讀一小段課文。</li><li>試寫程式，再做小測驗。答錯可以看提示重試。</li><li>完成後填寫今日回報，或到「時程」開啟自動排程。</li></ol></details>';
  } else html += '<p class="hint">' + (actual || (b.free ? "今天自由安排" : !b.min ? "今天不排課" : "今天尚未排課，可直接開始推薦課程。")) + '</p>';
  var co = gptCoItems(now), log = st.coLog && st.coLog[now];
  var ctl = gptCoTrainList(now), coAct = ctl.filter(function(x){ return x.r.s === "doing" || (x.r.s === "set" && x.r.plan && x.r.plan <= memAdd(now, 1)); }), risky = ctl.filter(function(x){ return x.risk.length; });
  var prior = el.querySelector("#company-today");
  var coStatus = [];
  if (log) coStatus.push("已回報");
  if (co.length || coAct.length) coStatus.push((co.length + coAct.length) + " 則提醒");
  if (risky.length) coStatus.push(risky.length + " 項待確認");
  html += '<details id="company-today" class="plan-more"' + (prior && prior.open ? ' open' : '') + '><summary>' + ICON.flag +
    '公司訓練<span class="today-count">' + coStatus.join(" · ") + '</span></summary>' +
    (co.length ? '<ul class="co-list">' + co.map(function(c){ return '<li>' + esc(c) + '</li>'; }).join("") + '</ul>' : '<p class="hint">依公司驗收日和 Mentor 指示進行。</p>') +
    (coAct.length ? '<ul class="co-list">' + coAct.map(function(x){ return '<li>' + esc(x.it.t) + ' <span class="tag">' + CO_TRAIN_STATUS[x.r.s] + (x.r.plan ? " " + gptMd(x.r.plan) : "") + '</span></li>'; }).join("") + '</ul>' : "") +
    (risky.length ? '<button class="btn secondary small" data-act="view" data-v="company" data-target="training-h">查看 ' + risky.length + ' 項待確認</button>' : "") +
    '<p class="hint">' + (log ? "今天的工作紀錄已回報 ✓" : "下班前花 2 分鐘回報今天的進度和 Mentor 回饋。") + '</p></details>';
  var y = planOpenBefore(g, memAdd(now, -1), now).length;
  if (y && !autoSchedOn()) html += '<p class="hint">昨天有 ' + y + ' 項未完成，規劃時會重新評估。</p>';
  /* 本週預算、行事曆、統計、時間設定都搬到「時程」和「我的」；這裡只留今天會用到的兩個動作 */
  if (autoSchedOn()) html += rpTomorrowHTML();
  html += '<div class="today-actions"><button class="btn action-outline" data-act="rp-open">' + ICON.report + '今日回報</button>' +
    (autoSchedOn() ? "" : '<button class="btn action-soft" data-act="gpt-open" data-tab="plan" data-start="' + memAdd(now, 1) + '" aria-label="用 AI 規劃明天">' + ICON.magic + '規劃明天</button>') + '</div>';
  var newlyDone = [];
  if (priorList && priorList.dataset.date === now){
    priorList.querySelectorAll('.gpt-check[aria-pressed="false"]').forEach(function(btn){
      var index = +btn.dataset.i, item = td.items[index];
      if (item && item.done && btn.dataset.item === (item.id || item.t)) newlyDone.push(index);
    });
  }
  el.innerHTML = html;
  newlyDone.forEach(function(index){
    var btn = el.querySelector('#today-lessons .gpt-check[data-i="' + index + '"]');
    if (btn) btn.closest("li").classList.add("achieved");
  });
  if (newlyDone.length) el.querySelector("#today-lessons").classList.add("count-up");
}

/* ---------- GPT 對話框：規劃／本週／歷史／設定 ---------- */
function gptOpen(tab, start, savedReport){
  dlgOpener = document.activeElement; gptUI.err = ""; gptUI.preview = null;
  gptUI.tab = tab || "plan";
  gptUI.step = 1;
  if (start){ gptUI.start = start; gptUI.mode = "day"; }
  dlgState = {t:"gpt", savedReport:!!savedReport}; showDlg();
}
var GPT_TABS = [["plan","規劃"],["cal","行事曆"],["week","本週"],["stats","統計"],["hist","歷史"],["set","設定"]];
function renderGptDlg(box, closeBtn){
  if (gptUI.tab === "plan"){
    var step = gptUI.preview ? 3 : gptUI.step;
    var adjust = dlgState.planRendered && box.querySelector("#plan-adjust[open]");
    dlgState.planRendered = true;
    box.innerHTML = '<div class="planner" data-step="' + step + '"><div class="dlg-top"><span class="planner-symbol">' + [null,ICON.calendar,ICON.report,ICON.check][step] + '</span><div><span class="eyebrow">AI 規劃 · ' + step + ' / 3</span><h2 id="dlg-title" tabindex="-1">' +
      ["", "選擇學習時間", "貼上回覆", "確認計畫"][step] + '</h2></div>' + closeBtn + '</div>' +
      '<div class="plan-progress" aria-hidden="true"><i style="width:' + step * 100 / 3 + '%"></i></div>' +
      '<ol class="plan-stages">' + ["安排時間","貼上回覆","確認匯入"].map(function(label,i){
        return '<li' + (step === i + 1 ? ' aria-current="step"' : '') + '>' + (step > i + 1 ? '✓ ' : '') + label + '</li>';
      }).join("") + '</ol>' +
      (step === 1 && dlgState.savedReport ? '<p class="rp-saved" role="status">' + ICON.check + '今日回報已儲存</p>' : '') + gptPlanHTML() + '</div>';
    if (adjust && step === 1) box.querySelector("#plan-adjust").open = true;
    return;
  }
  var title = GPT_TABS.filter(function(t){ return t[0] === gptUI.tab; })[0];
  var html = '<div class="dlg-top"><h2 id="dlg-title">' + (title ? title[1] : "學習計畫") + '</h2>' + closeBtn + '</div>';
  if (gptUI.tab === "cal" && typeof calHTML === "function") html += calHTML();
  else if (gptUI.tab === "stats" && typeof statsHTML === "function") html += statsHTML();
  else if (gptUI.tab === "week") html += gptWeekHTML();
  else if (gptUI.tab === "hist") html += gptHistHTML();
  else if (gptUI.tab === "set") html += gptSetHTML();
  else html += gptPlanHTML();
  box.innerHTML = html;
}
function planTimeSummary(o){
  var b = dailyBudget(st.daily, o.start);
  var when = (o.start === today() ? "今天 " : o.start === memAdd(today(), 1) ? "明天 " : "") + gptMd(o.start);
  var info = b.free ? "假日自由安排" : !b.min ? "休息，不排課" :
    DAILY_SLOTS[b.slot] + (b.time ? " " + b.time : "") + " · 可排 " + b.plan + " 分鐘" + (b.buf ? " · 預留 " + b.buf + " 分" : "");
  if (o.mode === "week"){
    when = gptMd(o.start) + " – " + gptMd(o.dates[o.dates.length - 1]);
    var mins = o.dates.map(function(date){ return dailyBudget(st.daily, date).plan; });
    info = mins.filter(Boolean).length + " 天可排課 · 共 " + mins.reduce(function(a,b){ return a+b; },0) + " 分鐘";
  }
  return '<span><b>' + esc(when) + '</b><small>' + esc(info) + '</small></span>';
}
function gptPlanHTML(){
  var o = gptOpts(), b = dailyBudget(st.daily, o.start), html = "";
  if (gptUI.preview) return gptPreviewHTML();
  if (gptUI.step === 2) return '<p class="hint">把提示詞交給其中一個 AI，再貼上完整回覆。匯入前可預覽並確認來源。</p>' +
    '<div class="ai-links"><a class="btn action-outline" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT ↗</a><a class="btn action-outline" href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">Claude ↗</a></div>' +
    '<textarea class="gpt-ta" id="gpt-reply"' + (gptUI.err ? ' aria-invalid="true" aria-describedby="reply-error"' : '') + ' aria-label="AI 的回覆" placeholder="貼上完整回覆，包含 JSON">' + esc(gptUI.reply) + '</textarea>' +
    (gptUI.err ? '<p id="reply-error" class="hint gpt-err" role="alert">' + esc(gptUI.err) + '</p>' : "") +
    '<div class="plan-buttons"><button class="btn green" data-act="gpt-import">' + ICON.check + '檢查計畫</button><button class="btn action-outline" data-act="gpt-step" data-v="1">' + ICON.prev + '上一步</button></div>';
  html += '<div class="seg" role="group" aria-label="規劃範圍">' +
    '<button class="btn ghost small" data-act="gpt-mode" data-m="day" aria-pressed="' + (o.mode === "day") + '">單日</button>' +
    '<button class="btn ghost small" data-act="gpt-mode" data-m="week" aria-pressed="' + (o.mode === "week") + '">連續 7 天</button></div>' +
    '<details class="plan-more" id="plan-adjust"><summary>' + planTimeSummary(o) + '<span class="adjust-label">調整</span></summary>' +
    '<div class="row"><label class="hint" for="gpt-start">日期</label><input type="date" id="gpt-start" min="' + today() + '" value="' + o.start + '">' +
    '<button class="btn action-outline small" data-act="gpt-start" aria-pressed="' + (o.start === today()) + '" data-d="' + today() + '">今天</button><button class="btn action-outline small" data-act="gpt-start" aria-pressed="' + (o.start === memAdd(today(), 1)) + '" data-d="' + memAdd(today(), 1) + '">明天</button></div>' +
    (o.mode === "day" ? '<div class="row"><label class="hint" for="gpt-avail">' + gptMd(o.start) + ' 可以學</label><select id="gpt-avail"><option value="">依每日設定</option>' +
      DAILY_MIN_OPTS.map(function(n){ return '<option value="' + n + '"' + (b.set && b.min === n ? " selected" : "") + '>' + n + ' 分鐘</option>'; }).join("") + '</select></div><p class="hint">變更分鐘數會同步更新當天的行事曆。</p>' :
      '<ul class="rules">' + o.dates.map(function(date){ return '<li>' + esc(gptBudgetText(date)) + '</li>'; }).join("") + '</ul>') + '</details>' +
    '<p class="hint">提示詞含學習進度、公司驗收日、工作紀錄與 Mentor 回饋。請先確認可分享的內容。</p>' +
    '<details class="plan-more"><summary>查看提示詞</summary><textarea class="gpt-ta" id="gpt-prompt" readonly aria-label="給 AI 的提示詞">' + esc(gptPrompt()) + '</textarea></details>' +
    '<div class="plan-buttons"><button class="btn green" data-act="gpt-copy">' + ICON.copy + '複製提示詞並繼續</button>' +
    '<button class="btn action-outline" data-act="gpt-step" data-v="2">' + ICON.report + (gptUI.reply ? '繼續編輯回覆' : '已有回覆，直接貼上') + '</button></div>';
  return html;
}
/* 這次匯入會改幾樣東西（天數＋階段驗收目標日） */
function gptPreviewCount(P){ return P.chk.days.length + (P.cp ? P.cp.changes.length : 0); }
/* 預覽：AI 教練調整的階段能力驗收目標日 */
function gptCpPreviewHTML(cp){
  if (!cp) return "";
  var L = cp.changes.map(function(c){ return '<li>' + esc(c.n) + '：' + (c.from ? gptMd(c.from) + ' → ' : "") + '<b>' + gptMd(c.to) + '</b>' + (c.why ? '<span class="hint">（' + esc(c.why) + '）</span>' : "") + '</li>'; });
  cp.skipped.forEach(function(x){ L.push('<li class="hint">沒有套用 ' + esc(x.n || x.id || "（沒有 id）") + '：' + esc(x.why) + '</li>'); });
  cp.warns.forEach(function(t){ L.push('<li class="hint">' + esc(t) + '</li>'); });
  return '<section class="gpt-cp"><h4>階段能力驗收目標日</h4>' + (L.length ? '<ul class="rules">' + L.join("") + '</ul>' : '<p class="hint">目標日跟目前一樣，不用改。</p>') +
    '<p class="hint">這是自己的能力檢核，不是公司正式驗收；公司驗收日和標準不會改。舊日期和原因會留在修改紀錄。</p></section>';
}
function gptPreviewHTML(){
  var P = gptUI.preview, c = P.chk, n = gptPreviewCount(P);
  return '<h3>匯入前檢查</h3>' +
    (c.days.length ? '<div class="rp-line"><label for="plan-source">計畫來源</label><select id="plan-source">' +
      ["", "ChatGPT", "Claude"].map(function(name){
        return '<option value="' + name + '"' + (P.plan.source === name ? " selected" : "") + '>' + (name || "未標記") + '</option>';
      }).join("") + '</select></div>' : "") +
    (c.errs.length ? '<ul class="rules gpt-err" role="alert">' + c.errs.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' : "") +
    (c.warns.length ? '<p class="hint">有 ' + c.warns.length + ' 個提醒，看過之後仍然可以匯入：</p><ul class="rules gpt-warn">' + c.warns.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' : (c.errs.length || !c.days.length ? "" : '<p class="hint">日期、任務 id、前置條件、每日時間和重複任務都檢查過了，沒有問題。</p>')) +
    (P.plan.note ? '<p class="g-say">' + esc(P.plan.note) + '</p>' : "") +
    '<div class="gpt-week">' + c.days.map(function(d){
      var b = dailyBudget(st.daily, d.date);
      return '<section><h4>' + gptMd(d.date) + (d.focus ? ' ' + esc(d.focus) : "") + '<span class="hint"> · ' + (d.rest ? "休息" : planDayMin(d) + (b.free ? " 分（假日自由）" : " / " + b.min + " 分")) + '</span></h4><ul class="gpt-pvl">' +
        d.items.map(function(it){ return '<li class="gpt-pv">' + (it.id ? '<code class="ic">' + esc(it.id) + '</code> ' : "") + esc(it.t) + ' · ' + it.min + ' 分</li>'; }).join("") + (d.co.length ? '<li class="hint gpt-pv">公司訓練提醒：' + d.co.map(esc).join("、") + '</li>' : "") + '</ul></section>';
    }).join("") + '</div>' + gptCpPreviewHTML(P.cp) +
    '<p class="hint">匯入前會先自動備份目前的存檔（選單 → 存檔備份）。過去的日子和已經開始的項目不會被覆蓋。</p>' +
    '<div class="row plan-buttons">' + (c.errs.length || !n ? "" : '<button class="btn green" data-act="gpt-confirm">確認匯入' + (c.days.length ? " " + c.days.length + " 天" : "") + (P.cp && P.cp.changes.length ? (c.days.length ? "＋" : " ") + P.cp.changes.length + " 個目標日" : "") + '</button>') + '<button class="btn action-outline" data-act="gpt-cancel">' + ICON.prev + '回去修改</button></div>';
}
function gptWeekHTML(inPage){
  var g = gptPlan(), now = today(), wk = memWeekKey(now), end = memAdd(wk, 6);
  var days = g ? g.days.filter(function(d){ return d.date >= wk; }) : [];
  var week = days.filter(function(d){ return d.date <= end; }), later = days.filter(function(d){ return d.date > end; });
  function list(ds){ return '<div class="gpt-week">' + ds.map(function(d){ return gptDayHTML(d, {why:true, p:"w"}); }).join("") + '</div>'; }
  return (g && g.week && g.week.note ? '<p class="g-say"><b>這週方向（' + gptMd(g.week.start) + ' 起）</b> ' + esc(g.week.note) + '</p>' : "") +
    (week.length ? list(week) : '<p class="hint">本週還沒有排課。</p>') +
    (later.length ? '<details class="plan-more"><summary>下週以後 · ' + later.length + ' 天</summary>' + list(later) + '</details>' : '') +
    (inPage ? '' : '<div class="row"><button class="btn small" data-act="gpt-tab" data-tab="plan">規劃</button><button class="btn ghost small" data-act="rp-open">' + ICON.report + '今日回報</button></div>');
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
    return '<li>' + esc(h.at || "") + ' · ' + (planSource(h.source) || "未標記") + ' · ' + (h.mode === "week" ? "一週方向" : "單日") + ' · ' + esc(String(h.from || "").slice(5)) + (h.to && h.to !== h.from ? "–" + esc(String(h.to).slice(5)) : "") + (h.warn ? " · " + h.warn + " 個提醒" : "") + (h.migrated ? "（從舊版計畫轉換）" : "") + (h.note ? '<br><span class="hint">' + esc(h.note) + '</span>' : "") + '</li>'; }).join("") + '</ul></details>';
  if (g) html += '<div class="row"><button class="linkbtn" data-act="gpt-clear">刪除所有計畫（會先自動備份）</button></div>';
  return html;
}
/* 週六、週日各自要不要學習、學多久：設定頁和時程頁的全程規劃共用。單一天（例如放假日）到行事曆點那一天調整 */
function weekendNow(){
  var wk = st.learningV2 && st.learningV2.budget ? fq2WkNorm(st.learningV2.budget.wk) : null;
  if (st.daily.weekend === "free") return {sat:0, sun:0};
  return wk || {sat:null, sun:null};
}
function weekendSetHTML(){
  var W = weekendNow();
  var row = function(d, n){
    var cur = W[d] === 0 ? "free" : W[d] == null ? "same" : String(W[d]);
    return '<p class="wk-day"><b>' + n + '</b></p><div class="seg" role="group" aria-label="' + n + '的學習時間">' + [["free","不學習"],["same","和平日一樣（" + st.daily.min + " 分）"]].concat(DAILY_WK_OPTS.map(function(x){ return [String(x), x + " 分"]; })).map(function(x){
      return '<button class="btn ghost small" data-act="v2-weekend" data-d="' + d + '" data-v="' + x[0] + '" aria-pressed="' + (cur === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</div>';
  };
  return '<h3>假日（週六、週日分開設定）</h3><p class="hint">選擇週六、週日要不要學習、各學多久。要學習的話，自動排程會把那天也排進進度。單獨某一天（例如放假或有事）到「行事曆」點那一天調整。</p>' +
    row("sat", "週六") + row("sun", "週日");
}
function gptSetHTML(compact){
  var D = st.daily, mode = MEM_MODES[(st.mem.settings && st.mem.settings.mode) || "60"] || MEM_MODES["60"];
  var seg = function(act, list, cur){ return '<div class="seg" role="group">' + list.map(function(x){ return '<button class="btn ghost small" data-act="' + act + '" data-v="' + x[0] + '" aria-pressed="' + (String(cur) === String(x[0])) + '">' + x[1] + '</button>'; }).join("") + '</div>'; };
  return (compact ? '' : '<h3>每日個人學習時間</h3>') + '<p class="hint">公司訓練在上班時間進行，不算在這裡。</p>' +
    seg("daily-min", DAILY_MIN_OPTS.map(function(n){ return [n, n + " 分"]; }), D.min) +
    (compact ? autoSchedHTML() + '<details class="info-fold" id="budget-extra"><summary>時段、緩衝、週末與複習</summary><div class="fold-body">' : "") +
    '<h3>彈性緩衝</h3><p class="hint">每天保留的空檔，用來吸收拖延、補複習或休息；排課時會從可用時間扣掉。單一天要調整，到「行事曆」點那一天。</p>' +
    seg("daily-buf", DAILY_BUF_OPTS.map(function(n){ return [n, n + " 分"]; }), D.buf) +
    '<h3>主要時段</h3>' + seg("daily-slot", Object.keys(DAILY_SLOTS).map(function(k){ return [k, DAILY_SLOTS[k]]; }), D.slot) +
    '<p class="hint">晚上主要留給健身與休息，下班後只排短的、彈性的項目。</p>' +
    weekendSetHTML() +
    '<h3>複習方式</h3><p class="hint">跟學習時間分開設定。目前是「' + esc(mode.n) + '」，到期複習每天約 ' + mode.review + ' 分鐘，規劃時會算進個人學習時間。</p>' +
    '<div class="row"><button class="btn ghost small" data-act="gpt-to-mem">' + ICON.gear + '到記憶殿堂調整</button></div>' + (compact ? '</div></details>' : '');
}

/* ---------- 每日回報（B 軌成果＋A 軌工作紀錄） ---------- */
var RP_FIELDS = [["did","今天的工作進度","例如：完成 Button 元件盤點的一半，Storybook 跑起來了"], ["issue","遇到的問題","例如：不確定 token 命名規則"], ["fb","Mentor 回饋","例如：PR 說明要補測試步驟"], ["next","下一個工作日的公司訓練事項","例如：照 Mentor 建議補 Storybook 範例"]];
function rpOpen(date, company){ dlgOpener = document.activeElement; dlgState = {t:"report", company:!!company, date:date || today(), f:null, err:""}; showDlg(); }
function rpFields(S){
  if (S.f) return S.f;
  var e = (st.coLog && st.coLog[S.date]) || {}, d = planFind(gptPlan(), S.date) || {};
  S.f = {did:e.did || "", issue:e.issue || "", fb:e.fb || "", next:e.next || "", ev:(e.ev || []).join(" "), min:e.min ? String(e.min) : "", actual:d.actual != null ? String(d.actual) : "", note:d.note || "", rest:!!d.rest};
  return S.f;
}
function rpDurationLabel(actual, tracked){
  return (actual === "" ? "計時合計 " + tracked : "手動填寫 " + actual) + " 分鐘";
}
function rpTomorrowHTML(){
  var date = memAdd(today(), 1), d = planFind(gptPlan(), date);
  var items = d && !d.rest ? d.items.filter(function(it){ return !it.moved && !it.done && it.s !== "rest" && it.s !== "later"; }) : [];
  var rest = (d && d.rest) || !fq2DayBudget(st, date).min;
  var title = items.length ? esc(items[0].t) + (items.length > 1 ? " 等 " + items.length + " 項" : "") :
    rest ? "明天不排新課" : "明天暫無待辦";
  return '<div class="rp-tomorrow"><span class="eyebrow">明天 · ' + gptMd(date) + '</span><b>' + title + '</b></div>';
}
function renderReportDlg(box, closeBtn){
  var S = dlgState, f = rpFields(S), d = planFind(gptPlan(), S.date), tracked = planItemsActual(d);
  var current = S.date === today(), auto = current && autoSchedOn(), tomorrow = memAdd(S.date, 1);
  var live = d ? d.items.filter(function(it){ return !it.moved; }) : [];
  var finished = Object.keys(st.done).filter(function(id){ return st.done[id] === S.date && QUEST_INDEX[id]; });
  var keep = function(id){ var el = box.querySelector("#" + id); return S.rendered && el && el.open && el.dataset.date === S.date; };
  var work = S.company || keep("rp-company") || S.badCompany;
  S.company = false; S.rendered = true;
  var budget = auto ? fq2DayBudget(st, tomorrow) : null;
  var reviewed = st.mem.days[S.date] ? st.mem.days[S.date].n || 0 : 0;
  var completed = live.filter(function(it){ return it.s === "done"; });
  var summary = finished.length ? "完成 " + finished.length + " 個任務" : reviewed ? "已複習 " + reviewed + " 次" : "記下學習成果";
  var earned = finished.slice(0,2).map(gptQuestTitle).join("、") + (finished.length > 2 ? " 等" : "");
  if (reviewed && finished.length) earned += " · 複習 " + reviewed + " 次";
  var total = tracked == null ? "" : "各項目記錄的實際時間合計 " + tracked + " 分鐘，留空會自動採用。";
  box.innerHTML = '<div class="report-panel"><div class="dlg-top"><span class="planner-symbol">' + ICON.report + '</span><div><span class="eyebrow">每日回報</span><h2 id="dlg-title">' + summary + '</h2></div>' + closeBtn + '</div>' +
    '<div class="rp-line"><label for="rp-date">回報日期</label><input type="date" id="rp-date" value="' + S.date + '" max="' + today() + '"></div>' +
    (earned ? '<p class="rp-earned">' + ICON.check + '<span>' + esc(earned) + '</span></p>' : '') +
    (live.length ? '<details class="rp-fold" id="rp-items" data-date="' + S.date + '"' + (keep("rp-items") ? " open" : "") + '><summary>課表 · 已完成 ' + completed.length + ' / ' + live.length + ' 項</summary><p class="hint">變更項目狀態會立即儲存。</p><ul class="daily gpt-list">' +
      d.items.map(function(it, ii){ return it.moved ? "" : gptItemHTML(S.date, ii, it, {p:"r", report:true}); }).join("") + '</ul></details>' : '') +
    (tracked == null ? "" : '<details class="rp-fold" id="rp-duration" data-date="' + S.date + '"' + (keep("rp-duration") ? " open" : "") + '><summary><span id="rp-duration-text">' + rpDurationLabel(f.actual, tracked) + '</span><span class="adjust-label">調整</span></summary>') +
    '<div class="rp-entry"><label for="rp-actual">實際學習時間（分鐘）</label><div class="rp-times">' +
    [15,30,60].map(function(n){ return '<button class="btn ghost small" data-act="rp-time" data-v="' + n + '" aria-pressed="' + (f.actual === String(n)) + '">' + n + '</button>'; }).join("") +
    '<input type="number" id="rp-actual" aria-describedby="rp-total" inputmode="numeric" min="0" max="600" placeholder="' + (tracked == null ? "自訂" : tracked) + '" value="' + esc(f.actual) + '"></div><p class="hint" id="rp-total"' + (total ? "" : " hidden") + '>' + total + '</p></div>' +
    (tracked == null ? "" : '<button class="btn ghost small" data-act="rp-time" data-v="">' + ICON.restore + '使用計時合計</button></details>') +
    '<div class="rp-entry"><label for="rp-note">心得或卡住的地方（選填）</label><input type="text" id="rp-note" maxlength="' + CO_TEXT_MAX + '" placeholder="用一句話記下來" value="' + esc(f.note) + '"></div>' +
    '<label class="ck rp-rest"><input type="checkbox" id="rp-rest"' + (f.rest ? " checked" : "") + '> <span>休息日，不計未完成項目</span></label>' +
    '<details class="rp-fold" data-date="' + S.date + '" id="rp-company"' + (work ? " open" : "") + '><summary>公司訓練與 Mentor 回饋 · ' + (st.coLog[S.date] ? "已記錄" : "選填") + '</summary>' +
    '<p class="warn-note">請用自己的話摘要，勿貼公司教材、原始碼、連結、個資或機密。紀錄會存於瀏覽器，開啟同步後也會存到雲端，並納入 AI 提示詞。</p>' +
    '<div class="rp-grid">' + RP_FIELDS.map(function(x){ return '<label for="rp-' + x[0] + '">' + x[1] + '</label><textarea id="rp-' + x[0] + '" rows="2" maxlength="' + CO_TEXT_MAX + '" placeholder="' + esc(x[2]) + '">' + esc(f[x[0]]) + '</textarea>'; }).join("") +
    '<label for="rp-min">公司訓練分鐘數（分開統計）</label><input type="number" id="rp-min" min="0" max="720" value="' + esc(f.min) + '">' +
    '<label for="rp-pick">加入相關任務（選填）</label><select id="rp-pick"><option value="">從課程中選擇</option>' +
    Object.keys(QUEST_INDEX).map(function(id){ return '<option value="' + esc(id) + '">' + esc(gptQuestTitle(id)) + ' · ' + esc(id) + '</option>'; }).join("") + '</select>' +
    '<label for="rp-ev">任務代碼（可直接修改，最多 8 個）</label><input type="text" id="rp-ev" placeholder="例如 c8 v3" value="' + esc(f.ev) + '" autocomplete="off"></div></details>' +
    (auto ? '<section class="rp-auto"><div class="rp-line"><label for="rp-budget">明天可用時間</label><select id="rp-budget"><option value="">維持目前（' + (budget.free ? "假日自由" : budget.min + " 分") + '）</option>' +
      DAILY_MIN_OPTS.map(function(n){ return '<option value="' + n + '"' + (S.budget === String(n) ? " selected" : "") + '>' + (n ? n + " 分鐘" : "不排新課") + '</option>'; }).join("") +
      '</select></div><p class="hint">自動排程會保留手動、AI 和已開始的項目。</p></section>' : '') +
    (S.err ? '<p class="gpt-err" role="alert" tabindex="-1">' + esc(S.err) + '</p>' : "") +
    '<div class="rp-actions"><button class="btn" data-act="rp-save">' + ICON.check + (auto ? '儲存並自動排程' : '儲存回報') + '</button>' +
    (current && !auto ? '<button class="btn action-soft" data-act="rp-save" data-then="plan">' + ICON.magic + '儲存並用 AI 規劃明天</button>' : '') + '</div></div>';
}
function rpSave(){
  var S = dlgState, f = rpFields(S), bad = [];
  ["did","issue","fb","next","note"].forEach(function(k){ privacyIssues(f[k]).forEach(function(t){ if (bad.indexOf(t) < 0) bad.push(t); }); });
  if (bad.length) return "看起來有" + bad.join("、") + "。為了避免公司資料外流，請改寫成自己的話再存。";
  var ev = f.ev.split(/[\s,，、]+/).filter(Boolean), wrongId = ev.filter(function(id){ return !QUEST_INDEX[id]; });
  if (wrongId.length) return "找不到任務 id：" + wrongId.join(" ") + "。請從課程清單選擇，或修改代碼。";
  if (new Set(ev).size > 8) return "相關任務最多 8 個，請移除多餘的代碼。";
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
  if (S.date === today() && autoSchedOn() && S.budget && DAILY_MIN_OPTS.indexOf(+S.budget) >= 0){
    st.daily.over[memAdd(S.date, 1)] = +S.budget;
  }
  return "";
}

/* ---------- 實務頁：A 軌每日工作紀錄 ---------- */
function gptCoSection(){
  var now = today(), ds = Object.keys(st.coLog || {}).sort().reverse().slice(0, 5), ev = gptEvidence(), evIds = Object.keys(ev);
  return '<details class="info-fold co-wide" id="work-logs"><summary>每日工作紀錄</summary><div class="fold-body">' +
    '<p class="hint">記錄公司新人訓練每天的進度、遇到的問題和 Mentor 回饋，規劃隔天的個人學習時會一起參考。公司訓練不算進個人學習時間。只寫去識別化的短句：不要貼教材、原始碼、真實 PR 連結、會員資料或機密。</p>' +
    '<div class="row"><button class="btn small" data-act="rp-open">' + (st.coLog[now] ? "修改今天的紀錄" : "記錄今天") + '</button><button class="btn ghost small" data-act="gpt-open" data-tab="hist">' + ICON.clock + '看全部歷史</button></div>' +
    (ds.length ? '<ul class="rules">' + ds.map(function(d){ var e = st.coLog[d];
      return '<li><b>' + gptMd(d) + '</b> ' + esc(e.did || "") + (e.issue ? '<br><span class="hint">問題：' + esc(e.issue) + '</span>' : "") + (e.fb ? '<br><span class="hint">Mentor：' + esc(e.fb) + '</span>' : "") + (e.next ? '<br><span class="hint">下一步：' + esc(e.next) + '</span>' : "") +
        ' <button class="linkbtn" data-act="rp-open" data-date="' + d + '">' + ICON.report + '修改</button></li>'; }).join("") + '</ul>' : '<p class="hint">還沒有紀錄。</p>') +
    (evIds.length ? '<h4>公司實作當學習證據</h4><p class="hint">公司做過的實作，通過知識驗收（小測驗＋在任務視窗用自己的話解釋）後就認列，規劃時不會再排重複練習。任務的完成條件和公司正式驗收的標準都不變。</p><ul class="rules">' + evIds.map(function(id){
      return '<li><button class="linkbtn" data-act="quest" data-q="' + id + '">' + esc(gptQuestTitle(id)) + '</button>（' + ev[id].slice(5) + '）' + (gptEvidenceOk(id) ? '<span class="pass-tag">已認列</span>' : '<span class="tag">待知識驗收</span>') + '</li>'; }).join("") + '</ul>' : "") +
    '</div></details>';
}

/* ---------- 事件 ---------- */
function gptShowStep(step){
  gptUI.step = step; gptUI.preview = null; gptUI.err = "";
  renderDlg(); gptFocusAfter("dlg-title");
}
function gptFocusAfter(id){ var el = id && document.getElementById(id); if (id === "dlg-title") document.getElementById("dlg-box").scrollTop = 0; if (el) el.focus({preventScroll:id !== "dlg-title" && id !== "gpt-reply"}); }
document.addEventListener("input", function(e){
  var t = e.target; if (!t || !t.id) return;
  if (t.id === "rp-actual"){
    document.querySelectorAll(".rp-times button").forEach(function(b){ b.setAttribute("aria-pressed", String(t.value === b.dataset.v)); });
    var label = document.getElementById("rp-duration-text");
    if (label) label.textContent = rpDurationLabel(t.value, t.placeholder);
  }
  if (t.id === "gpt-reply"){
    gptUI.reply = t.value;
    if (gptUI.err){
      gptUI.err = "";
      t.removeAttribute("aria-invalid"); t.removeAttribute("aria-describedby");
      var err = document.getElementById("reply-error"); if (err) err.remove();
    }
  }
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
  if (t.id === "rp-pick" && t.value && dlgState && dlgState.t === "report"){
    var codes = document.getElementById("rp-ev"), ids = codes.value.split(/[\s,，、]+/).filter(Boolean);
    if (ids.indexOf(t.value) < 0){
      if (ids.length < 8) ids.push(t.value);
      else { toast("相關任務最多 8 個"); t.value = ""; return; }
    }
    codes.value = ids.join(" "); rpFields(dlgState).ev = codes.value;
    t.value = ""; return;
  }
  if (t.id === "rp-budget" && dlgState && dlgState.t === "report"){ dlgState.budget = t.value; return; }
  if (t.id === "rp-date" && dlgState && dlgState.t === "report"){
    var S = dlgState;
    if (!memIsDate(t.value) || t.value > today()){ t.value = S.date; toast("請選今天或更早的日期"); return; }
    if (!S.drafts) S.drafts = {};
    S.drafts[S.date] = S.f;
    S.date = t.value; S.f = S.drafts[S.date] || null; S.err = ""; S.badCompany = false;
    renderDlg(); gptFocusAfter("rp-date"); return;
  }
  if (t.id === "gpt-start"){ if (memIsDate(t.value) && t.value >= today()) gptUI.start = t.value; else toast("請選今天或之後的日期"); renderDlg(); gptFocusAfter("gpt-start"); return; }
  if (t.id === "gpt-avail"){
    var o = gptOpts(); before = stats();
    if (t.value === "") delete st.daily.over[o.start]; else st.daily.over[o.start] = +t.value;
    commit(before); gptFocusAfter("gpt-avail"); return;
  }
});
document.addEventListener("click", function(e){
  var el = e.target.closest("[data-act]"); if (!el || el.disabled) return;
  var act = el.getAttribute("data-act"), before, v;
  if (act === "gpt-open"){
    /* 本週和行事曆在「時程」頁、統計在「我的」頁；從頁面上的按鈕打開時直接換頁，不另開視窗 */
    var pg = {week:"plan", cal:"calendar", stats:"badges"}[el.getAttribute("data-tab")];
    if (pg && !el.closest("#dlg")){ setView(pg); return; }
    gptOpen(el.getAttribute("data-tab"), el.getAttribute("data-start")); return;
  }
  if (act === "gpt-step"){ gptShowStep(+el.getAttribute("data-v")); return; }
  if (act === "gpt-tab"){ gptUI.step = 1; gptUI.tab = el.getAttribute("data-tab"); gptUI.preview = null; renderDlg(); return; }
  if (act === "gpt-mode"){ gptUI.mode = el.getAttribute("data-m"); renderDlg(); document.querySelector('[data-act="gpt-mode"][aria-pressed="true"]').focus({preventScroll:true}); return; }
  if (act === "gpt-start"){
    gptUI.start = el.getAttribute("data-d"); renderDlg();
    var picked = document.querySelector('.planner [data-act="gpt-start"][aria-pressed="true"]');
    if (picked) picked.focus({preventScroll:true});
    return;
  }
  if (act === "gpt-to-mem"){ closeDlg(); setView("memory"); return; }
  if (act === "gpt-copy"){
    var ta = document.getElementById("gpt-prompt"), txt = ta ? ta.value : gptPrompt();
    var original = el.innerHTML;
    el.disabled = true; el.setAttribute("aria-busy", "true"); el.textContent = "複製中…";
    function manual(){
      if (!ta || !ta.isConnected) return;
      el.disabled = false; el.removeAttribute("aria-busy"); el.innerHTML = original;
      ta.closest("details").open = true; ta.focus(); ta.select();
      toast("請手動複製選取的文字，再按下方按鈕貼上回覆");
    }
    try { navigator.clipboard.writeText(txt).then(function(){ if (ta && ta.isConnected && dlgState && dlgState.t === "gpt"){ gptShowStep(2); toast("已複製，可貼到 ChatGPT 或 Claude"); } }, manual); } catch(err){ manual(); }
    return;
  }
  if (act === "gpt-import"){
    var r = gptParse(gptUI.reply);
    if (r.err){ gptUI.err = r.err; renderDlg(); var rp = document.getElementById("gpt-reply"); if (rp) rp.focus(); return; }
    var cpi = r.plan.cps ? fq2CpImport(st, r.plan.cps, today(), gptStamp()) : null;
    gptUI.err = ""; gptUI.preview = {plan:r.plan, chk:r.plan.days.length ? gptCheck(r.plan) : {errs:[], warns:[], days:[]}, cp:cpi}; renderDlg(); gptFocusAfter("dlg-title"); return;
  }
  if (act === "gpt-cancel"){ gptShowStep(2); gptFocusAfter("gpt-reply"); return; }
  if (act === "gpt-confirm"){
    var P = gptUI.preview; if (!P || P.chk.errs.length || !gptPreviewCount(P)) return;
    var source = document.getElementById("plan-source");
    if (source) P.plan.source = planSource(source.value);
    backupRaw(JSON.stringify(st), "匯入 AI 計畫之前的自動備份");
    before = stats();
    if (P.chk.days.length) st.gpt = planMerge(gptPlan(), P.chk, {source:P.plan.source, mode:P.plan.mode, note:P.plan.note, ts:gptStamp()}, today());
    if (P.cp && P.cp.cps){   // 匯入那一刻重新套一次，避免預覽之後在別處改過目標日
      var cpNow = fq2CpImport(st, P.plan.cps, today(), gptStamp());
      if (cpNow.cps){ if (!st.learningV2 || typeof st.learningV2 !== "object") st.learningV2 = fq2Normalize(undefined); st.learningV2.checkpoints = cpNow.cps; }
    }
    gptUI.reply = ""; gptUI.err = ""; gptUI.preview = null; gptUI.step = 1; gptUI.tab = P.chk.days.length ? "week" : "plan";
    closeDlg(); commit(before); toast(P.chk.days.length ? "已更新 " + P.chk.days.length + " 天的計畫，過去的紀錄都保留" + (P.cp && P.cp.changes.length ? "；階段驗收目標日也更新了" : "") : "已更新階段驗收目標日，舊日期留在修改紀錄"); return;
  }
  if (act === "gpt-done"){
    var d = planFind(gptPlan(), el.getAttribute("data-date")), it = d && d.items[+el.getAttribute("data-i")];
    if (!it) return;
    before = stats(); planSetStatus(it, it.done ? "todo" : "done"); commit(before); return;
  }
  if (act === "gpt-clear"){ backupRaw(JSON.stringify(st), "刪除 AI 計畫之前的自動備份"); before = stats(); st.gpt = null; commit(before); toast("計畫已刪除（已先自動備份）"); return; }
  if (act === "daily-min" || act === "daily-slot" || act === "daily-weekend" || act === "daily-buf"){
    v = el.getAttribute("data-v"); before = stats();
    if (act === "daily-min") st.daily.min = +v; else if (act === "daily-buf") st.daily.buf = +v; else if (act === "daily-slot") st.daily.slot = v; else st.daily.weekend = v;
    st.daily = dailyNormalize(st.daily); commit(before); return;
  }
  if (act === "rp-time"){
    var input = document.getElementById("rp-actual");
    input.value = input.value === el.dataset.v ? "" : el.dataset.v;
    input.dispatchEvent(new Event("input", {bubbles:true})); return;
  }
  if (act === "rp-open"){ rpOpen(el.getAttribute("data-date"), el.closest(".co-wide")); return; }
  if (act === "rp-save"){
    var S = dlgState; if (!S || S.t !== "report") return;
    var invalid = document.querySelector(".report-panel :invalid");
    if (invalid){
      var fold = invalid.closest("details"); if (fold) fold.open = true;
      invalid.focus(); invalid.reportValidity(); return;
    }
    before = stats(); var err = rpSave();
    if (err){
      S.err = err; S.badCompany = /任務 id|公司訓練|相關任務/.test(err) || ["did","issue","fb","next"].some(function(k){ return privacyIssues(S.f[k]).length; });
      renderDlg(); document.querySelector(".report-panel [role=alert]").focus(); return;
    }
    var then = el.getAttribute("data-then");
    commit(before); closeDlg();
    if (then === "plan") gptOpen("plan", memAdd(S.date, 1), true);
    else toast(S.date === today() && autoSchedOn() ? "已儲存回報，明天的安排可在時程查看" : "已儲存 " + S.date.slice(5) + " 的回報");
    return;
  }
});
