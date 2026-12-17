/* AI 教練：把學習進度整理成一份「教練快照」。
   - 主要用法：按「複製教練快照」貼進 ChatGPT 專案（不用登入、不用網路）。
     ChatGPT Plus 的網頁瀏覽打不開 API 網址，自訂 GPT 的動作也會在 2026/12/11 隨 GPT 停用。
   - 進階：發布到 Firestore 的 coach/{唯讀金鑰}，給能用 HTTPS 讀取的工具用。
   - 跟原本的同步代碼完全分開：quest/{同步代碼} 照舊讀寫；coach/{金鑰} 任何人知道金鑰只能讀，
     只有登入的 Google 帳號（Firestore 規則寫死的 UID）能寫入或刪除。
   - 快照只放白名單裡的欄位：真實 PR 連結、Mentor 名字、程式碼、筆記和解釋全文、同步代碼都不會出現；
     公司工作紀錄的文字預設不放（st.coach.co 打開才放，而且一樣過隱私檢查）。
   - 撤銷：刪掉舊的快照文件，換一把新金鑰重新發布，舊網址立刻失效。
   - 給 ChatGPT 讀的 HTML 快照頁：自己部署的 Cloudflare Worker（worker/coach-html.js）用同一把唯讀金鑰，
     伺服器端讀 coach/{金鑰} 後直接回傳整頁 HTML（{服務網址}/s/{金鑰}）。撤銷方式相同：換金鑰或停用，舊網址就 404。
   要在 gpt-plan.js 之後、main.js 之前載入。 */
"use strict";

var COACH_MIN_GAP = 60000;   // 兩次發布至少隔 1 分鐘
var coachUI = {user:null, err:"", busy:false, preview:false, gpt:false, proj:false, pasted:"", adv:false, codex:false, chatgpt:false, last:"", lastAt:0, timer:null, uidNeeded:false};

/* 計畫匯入的 JSON Schema（跟 gpt-plan.js 的 gptParse 的規則一致）。快照的字串不能有網址，所以不寫 $schema */
function coachPlanSchema(){
  return {title:"扣叮 CodeDing 的學習計畫（匯入用）", type:"object", required:["days"],
    properties:{
      source:{type:"string", enum:["ChatGPT","Claude"], description:"填寫產生計畫的 AI 名稱，不確定時省略"},
      mode:{type:"string", enum:["day", "week"], description:"day＝單日滾動規劃；week＝一週方向（7 天）"},
      note:{type:"string", maxLength:400, description:"這次規劃的重點；week 時是這週的方向"},
      days:{type:"array", minItems:0, maxItems:14, description:"每天一筆，日期不能重複；今天以前的日子不會被覆蓋。只調整 checkpoints（階段能力驗收目標日）時可以是空陣列", items:{type:"object", required:["date", "items"],
        properties:{
          date:{type:"string", pattern:"^[0-9]{4}-[0-9]{2}-[0-9]{2}$", description:"YYYY-MM-DD"},
          focus:{type:"string", maxLength:60, description:"這天的主題"},
          rest:{type:"boolean", description:"true＝休息日"},
          co:{type:"array", maxItems:6, items:{type:"string", maxLength:80}, description:"公司訓練提醒（選填，不算個人學習時間）"},
          items:{type:"array", maxItems:PLAN_DAY_ITEMS, description:"個人學習項目，總分鐘不超過這天的可用分鐘", items:{type:"object", required:["id", "t", "min"],
            properties:{
              id:{type:"string", description:"quests 裡存在的任務 id；複習、錯題、休息類項目用空字串"},
              t:{type:"string", minLength:1, maxLength:80, description:"項目名稱；已完成的任務要複習時寫上「複習」"},
              min:{type:"integer", minimum:0, maximum:240, description:"分鐘"},
              k:{type:"string", enum:["new", "review", "practice"], description:"類型（選填）：new 新知識、review 複習、practice 實作，網站用來統計時間分布"},
              why:{type:"string", maxLength:120, description:"為什麼排這個"}}}}}}},
      checkpoints:{type:"array", maxItems:3, description:"選填：調整階段能力驗收（learningPath.checkpoints）的目標日。只寫要改的；不能標通過，也不能改公司驗收日（milestones）",
        items:{type:"object", required:["id", "targetDate"], properties:{
          id:{type:"string", enum:(typeof FQ2_CHECKPOINTS !== "undefined" ? FQ2_CHECKPOINTS : []).map(function(c){ return c.id; }), description:"階段能力驗收 id"},
          targetDate:{type:"string", pattern:"^[0-9]{4}-[0-9]{2}-[0-9]{2}$", description:"新的目標日（不能早於今天）；超過只代表要重新評估，不代表公司驗收失敗"},
          why:{type:"string", maxLength:100, description:"為什麼這樣排／調整的原因；改已確認的日期時必填"}}}}}};
}

/* ---------- 快照內容 ---------- */
function coachQuests(){
  var out = [];
  STAGES.forEach(function(sg, si){ sg.quests.forEach(function(q){
    var me = metaOf(q.id), o = {id:q.id, t:q.t, area:si, pri:me.pri, min:me.min, due:me.due, req:me.req ? 1 : 0};
    if (me.pre.length) o.pre = me.pre;
    if (st.done[q.id]) o.done = st.done[q.id];
    if (st.quiz[q.id]) o.quiz = st.quiz[q.id];
    if (WORK[q.id]) o.work = st.work[q.id] ? 1 : 0;
    var lv = typeof levelOf === "function" ? levelOf(q.id) : 0; if (lv) o.level = lv;
    if (st.explain && st.explain[q.id] && st.explain[q.id].text) o.explained = st.explain[q.id].date || 1;
    if (!questOpen(q.id)) o.locked = 1;
    if (q.track === "company") o.side = 1;
    out.push(o);
  }); });
  return out;
}
function coachPlanItem(it){
  var x = {t:coachText(it.t, 80) || "（項目）", min:it.min, s:it.s, k:planKind(it)}; if (it.id) x.id = it.id;
  if (it.act != null) x.act = it.act;
  ["t0", "t1", "dif", "quiz", "work", "sr", "moved", "from", "m0"].forEach(function(k){ if (it[k] != null && it[k] !== "") x[k] = it[k]; });
  ["res", "memo"].forEach(function(k){ var t = coachText(it[k]); if (t) x[k] = t; });
  return x;
}
function coachPlanDay(d){
  var o = {date:d.date, items:d.items.map(coachPlanItem)};
  var b = dailyBudget(st.daily, d.date); o.budget = {min:b.min, buf:b.buf, plan:b.plan, slot:b.slot, free:b.free ? 1 : 0}; if (b.time) o.budget.time = b.time;
  var ia = planItemsActual(d); if (ia != null) o.itemsActual = ia;
  if (d.orig && JSON.stringify(planOrigOf(d.items)) !== JSON.stringify(d.orig)) o.orig = d.orig.map(function(x){ var y = {t:coachText(x.t, 80) || "（項目）", min:x.min}; if (x.id) y.id = x.id; return y; });
  if (d.focus) o.focus = coachText(d.focus, 60);
  if (d.rest) o.rest = true;
  if (d.actual != null) o.actual = d.actual;
  if (d.note){ var n = coachText(d.note); if (n) o.note = n; }
  if (st.coach.co && d.co && d.co.length) o.co = d.co.map(function(c){ return coachText(c, 80); }).filter(Boolean);
  return o;
}
function coachSnapshot(opt){
  opt = opt || {};
  var now = today(), s = stats(), m = st.mem, g = gptPlan(), D = st.daily, mode = MEM_MODES[(m.settings && m.settings.mode) || "60"] || MEM_MODES["60"];
  var days = opt.days == null ? 14 : opt.days;
  var total = 0, done = 0;
  STAGES.forEach(function(sg){ sg.quests.forEach(function(q){ total++; if (st.done[q.id]) done++; }); });
  var weak = Object.keys(m.items).filter(function(k){ var it = m.items[k]; return it.masteryLevel <= 1 || it.incorrectCount > it.correctCount; })
    .sort(function(a, b){ return m.items[a].masteryLevel - m.items[b].masteryLevel; }).slice(0, 15);
  var lvCount = {}; Object.keys(m.items).forEach(function(k){ var l = m.items[k].masteryLevel; lvCount[l] = (lvCount[l] || 0) + 1; });
  var wrongKeys = Object.keys(st.wrong || {}), wrongOpen = wrongKeys.filter(function(k){ return st.wrong[k].step < 2; });
  var byLesson = {}; wrongOpen.forEach(function(k){ var id = k.split(":")[0]; byLesson[id] = (byLesson[id] || 0) + 1; });
  var ev = gptEvidence(), tl = gptTaskList();
  var reviewDays = Object.keys(m.days || {}).filter(function(d){ return d >= memAdd(now, -30) && m.days[d] && m.days[d].n > 0; }).sort();
  var snap = {
    app:"frontend-quest-coach", schema:COACH_SCHEMA, generatedAt:new Date().toISOString(), today:now, weekday:gptWeekday(now),
    roles:{coach:"前端學習教練（ChatGPT 或 Claude）：負責規劃、教學和計畫調整，回覆 planFormat 的 JSON 由使用者貼回網站", dot:"Dot：負責追蹤、提醒和跨專案的時間協調；讀快照看進度、到期複習、公司訓練的 Mentor 安排與風險，不直接改學習計畫，需要調整時提醒使用者找前端學習教練"},
    about:"扣叮 CodeDing 的唯讀學習快照。使用者是 UI/UX 設計師，正在公司新人訓練中學前端。公司新人訓練（上班時間，依公司驗收日和 Mentor 指示，不算個人學習時間）；個人前端學習（平日上班前為主，晚上留給健身與休息）。這份資料只能讀，計畫請用 planFormat 的 JSON 回覆，由使用者貼回網站。",
    planFormat:'{"mode":"day|week","note":"重點","days":[{"date":"YYYY-MM-DD","focus":"主題","rest":false,"co":["公司訓練提醒（選填）"],"items":[{"id":"任務id或空字串","t":"項目","min":30,"why":"理由"}]}],' + GPT_CP_EXAMPLE + '}',
    planFormatNote:"回覆時在 JSON 最外層以 source 標記自己的名稱 ChatGPT 或 Claude，不確定時省略。checkpoints 是選填的：只在要調整階段能力驗收的目標日時加上；只調整目標日時 days 可以是空陣列。沒有 checkpoints 的舊格式照樣可以匯入。",
    planSchema:coachPlanSchema(),
    rules:["公司驗收日期不能改，也不能降低驗收標準", "個人學習每天不超過 preferences 的可用分鐘；假日自由安排的日子只排選做", "先排到期複習，再排驗收相關的 P0 和還沒學的前置", "沒完成的項目重新評估優先順序，不要整批補做", "公司已做過的實作（evidence）只排知識驗收（小測驗＋用自己的話解釋），不重複練習", "只用 quests 裡存在的任務 id；複習、錯題、休息類項目 id 用空字串", "階段能力驗收（learningPath.checkpoints）的目標日可以依實際進度用 checkpoints 調整，改已確認的日期要寫原因；不能標成已通過。超過目標日（overdue）只代表要重新評估，不代表公司驗收失敗"],
    preferences:{dailyMinutes:D.min, slot:DAILY_SLOTS[D.slot], bufferMinutes:D.buf, weekend:D.weekend === "free" ? "自由安排（不強制）" : "照平日時間", reviewMode:{name:mode.n, reviewMinutes:mode.review, cap:memCap(m)},
      next14:Array.apply(null, Array(14)).map(function(_, i){ var d = memAdd(now, i), b = dailyBudget(D, d), o = {date:d, min:b.min, free:b.free ? 1 : 0, buf:b.buf, plan:b.plan, slot:b.slot}; if (b.time) o.time = b.time; if (b.custom) o.custom = 1; return o; }),
      nextAvailable:dailyNextAvail(D, now)},
    calendar:{weeks:[memAdd(memWeekKey(now), -7), memWeekKey(now), memAdd(memWeekKey(now), 7)].map(function(wk){ var W = planWeek(g, D, wk); delete W.days; return W; })},
    learningStats:coachStats(now, g),
    companyTraining:{note:"公司訓練的實際執行狀態，依 Mentor 安排調整順序。dueDate 是公司原定驗收日（不會改），status 是執行狀態，official 是公司正式驗收（只看 milestones.accepted）。等待 Mentor（wait）的實務任務不要排進個人學習。",
      statusLabels:CO_TRAIN_STATUS, blockedQuests:gptBlocked(),
      items:gptCoTrainList(now).map(function(x){
        var o = {ms:x.ms.id, id:x.it.id, t:x.it.t, dueDate:x.ms.date, status:x.r.s, official:x.acc ? 1 : 0};
        if (x.r.plan) o.plannedDate = x.r.plan;
        if (x.r.act) o.actualDate = x.r.act;
        if (x.risk.length) o.risk = x.risk;
        if (st.coach.co && x.r.note){ var t = coachText(x.r.note); if (t) o.mentorNote = t; }
        else if (x.r.note) o.mentorNote = "（有備註，使用者選擇不放文字）";
        return o;
      }),
      history:(st.coTrain.hist || []).slice(0, 20)},
    stats:{xp:s.xp, streak:s.streak, bestStreak:s.bestStreak, questsDone:done, questsTotal:total, area:STAGES[currentStage()].name, quizzes:s.quizCount, reviewDays30:reviewDays.length},
    areas:STAGES.map(function(sg, i){ return {i:i, name:sg.name, state:stageState(i), boss:st.bosses[sg.id] ? st.bosses[sg.id].date || 1 : 0}; }),
    milestones:MILESTONES.map(function(x){
      var left = gptMsTasks(x);
      return {id:x.id, date:x.date, t:x.t, daysLeft:memDiff(now, x.date), accepted:st.accept && st.accept[x.id] ? st.accept[x.id].date || 1 : 0,
        items:x.items.map(function(it){ var o = {t:it.t, checked:st.checks && st.checks[it.id] ? 1 : 0}; if (it.q) o.quests = it.q; if (it.src) o.src = it.src; return o; }),
        remainingTasks:left, remainingMinutes:gptMins(left), soft:x.soft || null};
    }),
    prStage:st.prFlow && st.prFlow.s ? PR_STEPS[st.prFlow.s].n : PR_STEPS[0].n,
    nextTasks:{milestoneRelated:tl.must, others:tl.extra, hidden:tl.hidden},
    quests:coachQuests(),
    plan:{weekDirection:g && g.week ? {start:g.week.start, note:coachText(g.week.note, 400)} : null, lastNote:g ? coachText(g.note, 400) : "",
      days:g ? g.days.filter(function(d){ return d.date >= memAdd(now, -days) && d.date <= memAdd(now, days); }).map(coachPlanDay) : [],
      imports:g && g.hist ? g.hist.slice(0, 10).map(function(h){ return {at:h.at, source:planSource(h.source), mode:h.mode, from:h.from, to:h.to, n:h.n}; }) : [],
      revisions:g && g.rev ? g.rev.slice(0, 30).map(function(r){ var o = {at:r.at, d:r.d, op:r.op, t:coachText(r.t, 160)}; if (r.to) o.to = r.to; if (r.n != null) o.n = r.n; if (r.from != null) o.from = r.from; return o; }) : [],
      timer:st.tmr ? {date:st.tmr.date, t:coachText(st.tmr.t, 80), startedAt:new Date(st.tmr.start).toISOString()} : null},
    companyLog:Object.keys(st.coLog || {}).filter(function(d){ return d >= memAdd(now, -days); }).sort().map(function(d){
      var e = st.coLog[d], o = {date:d};
      if (e.ev.length) o.relatedTasks = e.ev;
      if (e.min) o.minutes = e.min;
      if (st.coach.co){ ["did", "issue", "fb", "next"].forEach(function(k){ var t = coachText(e[k]); if (t) o[k] = t; }); }
      return o;
    }),
    companyLogText:st.coach.co ? "included" : "excluded",
    evidence:Object.keys(ev).map(function(id){ return {id:id, date:ev[id], recognized:gptEvidenceOk(id) ? 1 : 0}; }),
    memory:{items:Object.keys(m.items).length, byLevel:lvCount, dueToday:memUpcoming(m, now, 1)[0].n, next7:memUpcoming(m, now, 7),
      weak:weak.map(function(k){ var it = m.items[k]; return {id:k, t:gptQuestTitle(k) || k, level:it.masteryLevel, right:it.correctCount, wrong:it.incorrectCount, next:it.nextReviewAt}; }),
      abyssOpen:memOpenAbyss(m).map(function(e){ var a = m.abyss[e]; return {id:a.kid, type:a.t}; }).slice(0, 30),
      notes:Object.keys(m.notes || {}).length,
      trials:Object.keys(m.trials || {}).sort().slice(-4).map(function(w){ return {week:w, done:m.trials[w] && m.trials[w].end ? 1 : 0}; }),
      reviewDays:reviewDays},
    mistakes:{open:wrongOpen.length, dueToday:typeof dueReviews === "function" ? dueReviews().length : 0, total:wrongKeys.length, byLesson:byLesson}
  };
  var lp = coachLearningPath(); if (lp) snap.learningPath = lp;
  return snap;
}
/* 2.0 新增的選填欄位（舊的讀者不認得也不影響）：網站自動排程的今日建議、七個能力階段的進度、階段能力驗收與時程風險。
   只放 id、數字和固定說明，不放使用者自己寫的文字（改日期的原因除外，會先過 coachText 的外流檢查） */
function coachLearningPath(){
  if (typeof fq2Propose !== "function") return null;
  try {
    var env = fq2LiveEnv(), P = fq2Propose(st, env), v2 = st.learningV2 || {};
    return {schema:1,
      note:"網站依本地規則自動產生（不是 AI）。checkpoints 是階段能力驗收，不是公司正式驗收；公司驗收看 milestones。risk 依 R＝剩餘必要分鐘 ÷ 目標日前可排新課分鐘：≤0.8 進度正常、≤1.0 需要加強、≤1.3 有時程風險、>1.3 預估無法如期完成；目標日未確認或等待 Mentor 時是「待確認」。",
      autoPlan:v2.auto === true,
      budgetToday:{min:P.budget.min, buffer:P.budget.buf, review:P.budget.review, learn:P.budget.learn, busy:P.budget.busy, source:P.budget.src, usedMinutes:P.used, leftMinutes:P.left},
      today:{cta:P.cta, review:P.review, items:P.items.map(function(i){ var o = {id:i.id, kind:i.kind, min:i.min, category:FQ2_CATS[i.cat] || ""}; if (i.split) o.split = true; return o; }),
        blocked:P.blocked, reason:P.reason},
      levels:FQ2_LEVELS.map(function(L){ var ids = []; L.units.forEach(function(u){ ids = ids.concat(u.q); }); return {id:L.id, name:L.n, done:ids.filter(function(id){ return !!st.done[id]; }).length, total:ids.length}; }),
      checkpoints:P.checkpoints.map(function(c){
        var o = {id:c.id, name:c.n, passed:c.passed, risk:c.risk, riskLabel:FQ2_RISK_LABEL[c.risk], R:c.R, deadline:c.deadline, deadlineKind:c.deadlineKind, estimate:c.estimate, suggestedEarly:c.suggest,
          remainingMinutes:c.remainMin, cumulativeMinutes:c.cumMin, availableMinutes:c.availMin == null ? null : c.availMin, challengeDone:c.challenge,
          gaps:{notDone:c.gaps.todo, needIndependent:c.gaps.lv, masteryBelow2:c.gaps.mastery}, waitMentor:c.wait, reasons:c.reasons};
        if (c.dateHistory) o.dateHistory = c.dateHistory.slice(0, 10).map(function(h){ return {at:h.at, from:h.from, to:h.to, why:coachText(h.why, 120)}; });
        return o;
      })};
  } catch(e){ return {schema:1, error:"learningPath 產生失敗"}; }
}
/* 學習統計（B 軌和 A 軌分開）：這週、上週、這個月、上個月 */
function coachStats(now, g){
  var mk = function(r){
    var S = planStats(g, r.from, r.to, {today:now, area:gptArea}), A = coStats(st.coLog, r.from, r.to), M = memSnapDelta(st.mem && st.mem.snap, r.from, r.to);
    return {from:r.from, to:r.to, B:{estMinutes:S.est, actualMinutes:S.act, items:S.items, done:S.done, completionRate:S.rate, restDays:S.rest, moved:S.moved, avgDifficulty:S.dif,
      byArea:S.byArea, byKind:S.byKind, unfinishedReasons:S.open, stuckReasons:S.stuck, estimatedForMissingActual:S.estUsed},
      A:{minutes:A.min, daysWithMinutes:A.days, logs:A.logs}, mastery:M ? {from:M.from, to:M.to, avg0:M.avg0, avg1:M.avg1, delta:M.delta} : null};
  };
  var lastWk = memAdd(memWeekKey(now), -7), lm = memParse(now.slice(0, 8) + "01"); lm.setMonth(lm.getMonth() - 1);
  return {note:"個人學習（實際分鐘優先用每日回報，沒有就用各項目記錄的實際時間）；公司訓練（每日回報填的分鐘數），兩者分開統計", today:mk(statRange("day", now)),
    thisWeek:mk(statRange("week", now)), lastWeek:mk(statRange("week", lastWk)), thisMonth:mk(statRange("month", now)), lastMonth:mk(statRange("month", dstr(lm)))};
}
/* 給 Dot（追蹤、提醒、跨專案時間協調）的指示：讀同一份快照，不負責排學習計畫 */
function coachDotInstructions(){
  var src = coachHtmlUrl() ? "用網頁瀏覽打開這個唯讀網頁：" + coachHtmlUrl() : (st.coach.on && st.coach.token ? "用 HTTPS GET 讀這個唯讀網址（fields.json.stringValue 是 JSON）：" + coachUrl() : "我會貼上網站產生的「學習進度快照」JSON，以我最近貼的為準");
  return [
    "你是 Dot，負責追蹤、提醒和跨專案的時間協調。我是 UI/UX 設計師，同時在跑公司新人訓練（上班時間）和個人前端學習（上班前為主），還有其他專案。",
    "",
    "學習進度的來源：" + src,
    "- 分工：前端學習教練（另一個 ChatGPT 專案）負責規劃、教學和調整學習計畫；你不排學習計畫、不改 JSON，只追蹤和提醒。需要調整計畫時，提醒我把快照交給前端學習教練。",
    "- 每天幫我看：今天個人學習排了什麼、預計和實際時間（plan.days 的 min、act、itemsActual）、還沒完成或卡關的項目、到期複習數量（memory.dueToday）、計時器有沒有忘了停（plan.timer）。",
    "- 公司訓練（companyTraining）：追蹤 Mentor 安排的預計執行日期、等待 Mentor 的項目和 risk；原定驗收日（dueDate）不能改，正式驗收只看 milestones.accepted。等待 Mentor 的實務不要建議我用個人時間補做。",
    "- 階段能力驗收（learningPath.checkpoints）：目標日快到或已經超過（overdue）時提醒我；超過時只提醒我找前端學習教練重新評估，不要說成公司驗收失敗，也不要自己改目標日。",
    "- 時間協調：看 calendar（每週可用、已安排、剩餘時間）和 preferences.next14（每天可用時間、緩衝、時段），跟我其他專案的時間對照；個人學習時間不夠時，建議我縮減或延後，不要壓縮健身和休息。",
    "- 每週提醒一次 learningStats（預計 vs 實際、完成率、未完成原因、公司訓練與個人學習分開的時間）。",
    "- 快照的 generatedAt 超過 24 小時就提醒我更新。不要要求同步代碼、唯讀網址或公司內部資料。用繁體中文，簡短、先講結論。"
  ].join("\n");
}
/* 轉成 JSON：太大就縮小計畫範圍；最後檢查有沒有漏出去的東西。回傳 {json, bytes, leaks} */
function coachBuild(){
  var days = 14, json;
  for (;;){
    json = JSON.stringify(coachSnapshot({days:days}));
    if (new Blob([json]).size <= COACH_MAX_BYTES || days <= 3) break;
    days = Math.floor(days / 2);
  }
  return {json:json, bytes:new Blob([json]).size, leaks:coachLeaks(json, [fbCode(), st.coach.token, st.coach.inbox])};
}
/* 給 ChatGPT 讀的 HTML 快照頁（要先在選單填好服務網址） */
function coachHtmlUrl(){ return st.coach.html && st.coach.token ? st.coach.html + "/s/" + st.coach.token : ""; }
function coachUrl(t){ return "https://firestore.googleapis.com/v1/projects/" + FB_CONFIG.projectId + "/databases/(default)/documents/coach/" + (t || st.coach.token); }

/* ---------- 給自訂 GPT 的設定 ---------- */
function coachOpenApi(){
  var p = {}; p["/" + st.coach.token] = {get:{operationId:"getLearningSnapshot", summary:"讀取最新的前端學習進度快照（唯讀）",
    description:"回傳 Firestore 文件。學習進度在 fields.json.stringValue（一段 JSON 字串），fields.updatedAt.stringValue 是發布時間。",
    responses:{"200":{description:"學習進度快照", content:{"application/json":{schema:{type:"object", properties:{fields:{type:"object", properties:{
      json:{type:"object", properties:{stringValue:{type:"string", description:"學習進度快照（JSON 字串）"}}},
      updatedAt:{type:"object", properties:{stringValue:{type:"string"}}}}}}}}}},
      "404":{description:"快照不存在（金鑰已撤銷或還沒發布）"}}}};
  return JSON.stringify({openapi:"3.1.0", info:{title:"CodeDing Coach（唯讀）", version:"1.0.0", description:"扣叮 CodeDing 的唯讀學習進度。只有 GET。"},
    servers:[{url:"https://firestore.googleapis.com/v1/projects/" + FB_CONFIG.projectId + "/databases/(default)/documents/coach"}], paths:p}, null, 2);
}
function coachInstructions(){
  return [
    "你是我的長期前端學習教練。我是 UI/UX 設計師，正在公司新人訓練（上班時間）中，並在上班前自學前端。",
    "",
    "每次我問到學習進度、今天或明天要學什麼、排計畫、複習或驗收準備時，先呼叫 getLearningSnapshot 讀最新快照：把 fields.json.stringValue 當 JSON 解析。",
    "- 先看 generatedAt：超過 24 小時就提醒我打開網站更新快照，但仍然可以用舊資料回答。",
    "- 依快照的 rules、milestones（公司驗收）、preferences（每天可用時間、假日、下一次可用時間）、plan（最近的計畫和狀態）、memory 和 mistakes（到期複習、弱點、錯題）、evidence（公司已做過的實作）規劃。",
    "- 公司驗收日期不能改，也不能降低任務或驗收標準。沒完成的項目重新評估，不要整批補做。",
    "- 分工：你是前端學習教練，負責規劃、教學和計畫調整；Dot 負責追蹤、提醒和跨專案時間協調（快照的 roles）。",
    "- 參考 calendar（每週時間預算）、preferences.next14 的緩衝（排課控制在 plan 分鐘內）、learningStats（預計 vs 實際、完成率、未完成原因）和 plan.days 的實際學習紀錄調整份量；companyTraining 裡等待 Mentor（wait）的實務任務不要排進個人學習。",
    "- 階段能力驗收（learningPath.checkpoints）是自己的能力檢核，不是公司正式驗收：目標日可以依進度、前置任務、每日可用時間、複習和 Mentor 安排調整（計畫 JSON 加選填的 checkpoints，改日期要寫 why）；公司驗收日期和標準不能改。超過目標日只代表要重新評估，不代表公司驗收失敗。",
    "- 要給我新的計畫時，最後附上一段 ```json 區塊，格式照快照的 planFormat，只用 quests 裡存在的任務 id。我會把整段回覆貼回網站匯入。",
    "- 這個介面只能讀，你沒辦法改我的存檔；不要叫我提供同步代碼或公司內部資料。",
    "- 用繁體中文回答，簡潔、具體，先講結論。"
  ].join("\n");
}

/* ---------- Firebase：登入、發布、刪除 ---------- */
/* 登入跟「跨裝置同步」共用（cloud-firebase.js 的 fbAuth） */
function coachLoad(){ return fbAuth(); }
fbOnAuth(function(u){ coachUI.user = u; renderCoachCard(); if (u) coachSchedule(); });
function coachErr(e){
  var c = e && e.code || "";
  if (c === "permission-denied") return "Firestore 規則還沒加，或 UID 不對（看下面的「Firestore 規則」）。";
  if (/popup-blocked|popup-closed|cancelled-popup/.test(c)) return "登入視窗被擋或被關掉了，請再按一次「用 Google 登入」。";
  if (c === "auth/unauthorized-domain") return "這個網域還沒加到 Firebase Authentication 的授權網域。";
  if (c === "auth/operation-not-allowed") return "Firebase Authentication 還沒啟用 Google 登入。";
  return "連不上 Firebase（" + (c || (e && e.message) || "未知錯誤") + "）";
}
function coachSignIn(){
  coachUI.err = ""; coachUI.busy = true; renderCoachCard();
  return fbSignIn("coach")
    .then(function(){ coachUI.busy = false; renderCoachCard(); }, function(e){ coachUI.busy = false; coachUI.err = coachErr(e); renderCoachCard(); });
}
function coachSignOut(){ coachLoad().then(function(M){ return M.A.signOut(M.auth); }); }
/* 發布：force 時不等間隔、內容沒變也寫 */
function coachPublish(force){
  if (!st.coach.on || !st.coach.token || !coachUI.user) return Promise.resolve(false);
  var b = coachBuild();
  if (b.leaks.length){ coachUI.err = "快照裡出現了" + b.leaks.join("、") + "，為了安全這次不發布。請檢查計畫或紀錄的文字。"; renderCoachCard(); return Promise.resolve(false); }
  var key = b.json.replace(/"generatedAt":"[^"]*",/, "");
  if (!force && key === coachUI.last) return Promise.resolve(false);
  var token = st.coach.token;
  coachUI.busy = true;
  return coachLoad().then(function(M){
    return M.F.setDoc(M.F.doc(M.db, "coach", token), {json:b.json, updatedAt:new Date().toISOString(), schema:COACH_SCHEMA});
  }).then(function(){
    coachUI.busy = false; coachUI.err = ""; coachUI.last = key; coachUI.lastAt = Date.now();
    st.coach.at = new Date().toISOString(); saveLocal(); renderCoachCard(); return true;
  }, function(e){ coachUI.busy = false; coachUI.err = coachErr(e); renderCoachCard(); return false; });
}
function coachDelete(token){
  return coachLoad().then(function(M){ return M.F.deleteDoc(M.F.doc(M.db, "coach", token)); });
}
/* 進度有變動時呼叫（main.js 的 commit）：至少隔 COACH_MIN_GAP 才寫一次 */
function coachSchedule(){
  if (!st.coach || !st.coach.on || !coachUI.user) return;
  clearTimeout(coachUI.timer);
  var wait = Math.max(3000, COACH_MIN_GAP - (Date.now() - coachUI.lastAt));
  coachUI.timer = setTimeout(function(){ coachPublish(false); }, wait);
}
/* 開網站時：教練同步有開就載入登入狀態（已登入會自動發布一次）；有開 AI 收件匣就讀回 AI 排好的計畫 */
function coachInit(){
  if (!onClaude() && st.coach && st.coach.on) coachLoad().catch(function(){});
  setTimeout(function(){ coachInboxPull(false); }, 3000);
}

/* ---------- AI 收件匣：Claude 每日排程寫回的計畫 ----------
   Claude 讀唯讀快照 → 排計畫 → 寫進 Firestore 的 coachInbox/{收件匣金鑰}（{json, at, by}）。
   網站打開時（之後每 10 分鐘最多一次）讀回來：時間戳是新的就用原本的匯入規則處理——
   gptParse → gptCheck（有錯就不匯入，只記下原因）→ 自動備份 → planMerge（今天以前不動、已有進度的項目保留）。
   不需要登入就能讀；寫入只要知道收件匣金鑰（規則見 coachInboxRules）。 */
var COACH_INBOX_GAP = 10 * 60 * 1000;
function coachInboxUrl(k){ return "https://firestore.googleapis.com/v1/projects/" + FB_CONFIG.projectId + "/databases/(default)/documents/coachInbox/" + (k || st.coach.inbox); }
function coachInboxPull(force){
  var C = st.coach;
  if (!C || !C.inbox || typeof fetch !== "function") return Promise.resolve(false);
  if (!force && coachUI.inAt && Date.now() - coachUI.inAt < COACH_INBOX_GAP) return Promise.resolve(false);
  coachUI.inAt = Date.now();
  return fetch(coachInboxUrl(), {cache:"no-store"}).then(function(r){
    if (r.status === 404) return {err:"收件匣是空的"};
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json().then(coachInboxRead);
  }).then(function(R){
    if (!R.at || R.at === st.coach.inSeen) return false;
    var before = stats(), note = {at:R.at, text:R.report || "", n:0, warn:0, err:""};
    if (R.err){ note.err = R.err; }
    else {
      var P = gptParse(R.text);
      if (P.err) note.err = P.err;
      else {
        var chk = gptCheck(P.plan);
        if (chk.errs.length) note.err = chk.errs.join("；");
        else {
          backupRaw(JSON.stringify(st), "AI 寫回計畫之前的自動備份");
          st.gpt = planMerge(gptPlan(), chk, {source:R.source || P.plan.source, mode:P.plan.mode, note:P.plan.note, ts:gptStamp() + " AI"}, today());
          note.n = chk.days.length; note.warn = chk.warns.length;
          if (!note.text) note.text = P.plan.note || "";
        }
      }
    }
    st.coach.inSeen = R.at; st.coach.aiNote = coachNoteNorm(note);
    commit(before);
    toast(note.err ? "AI 寫回的計畫沒有匯入：" + esc(note.err) : "AI 已更新 " + note.n + " 天的計畫" + (note.warn ? "（有 " + note.warn + " 個提醒，看「本週計畫／歷史」）" : ""));
    return true;
  }).catch(function(e){ coachUI.inErr = "讀不到 AI 收件匣（" + (e && e.message || "網路錯誤") + "）"; renderCoachCard(); return false; });
}
document.addEventListener("visibilitychange", function(){ if (document.visibilityState === "visible") coachInboxPull(false); });
function coachInboxRules(uid){
  return "match /coachInbox/{key} {\n  allow get: if key.size() >= 32;\n  allow list: if false;\n  allow create, update: if key.size() >= 32\n    && request.resource.data.keys().hasOnly([\"json\", \"at\", \"by\"])\n    && request.resource.data.json is string && request.resource.data.json.size() < 60000\n    && request.resource.data.at is string && request.resource.data.at.size() < 40;\n  allow delete: if request.auth != null && request.auth.uid == \"" + (uid || "你的 UID") + "\";\n}";
}
/* 給 Claude 每日排程的設定：讀哪裡、寫哪裡。裡面有兩把金鑰，只給自己的排程用 */
function coachInboxSetup(){
  return [
    "扣叮 CodeDing · Claude 每日排程設定（像密碼一樣保管，不要公開）",
    "唯讀快照（讀）：" + (st.coach.on && st.coach.token ? coachUrl() : "（還沒開啟唯讀網址，請先在上面開啟）"),
    "AI 收件匣（寫）：" + coachInboxUrl(),
    "寫入格式：PATCH 收件匣網址，body 為 {\"fields\":{\"json\":{\"stringValue\":\"<計畫 JSON 字串>\"},\"at\":{\"stringValue\":\"<ISO 時間>\"},\"by\":{\"stringValue\":\"claude\"}}}",
    "計畫 JSON 跟貼回網站的格式相同（mode、note、days[].date/focus/items[].id/t/min/k/why），另外可以加 report：給學習者的一段話（600 字以內）。"
  ].join("\n");
}
function coachInboxCard(C){
  var N = C.aiNote, U = coachUI.user;
  var html = '<h4 class="gpt-h">AI 自動寫回（Claude 每日排程）</h4>' +
    '<p class="hint">Claude 每天讀唯讀快照、排好計畫後寫進「AI 收件匣」，網站打開時自動匯入：一樣會先檢查、自動備份，今天以前的紀錄和已經開始的項目都不會被改。Mentor 確認和公司正式驗收還是要你自己記錄。</p>';
  if (!C.inbox) return html + '<div class="row"><button class="btn ghost small" data-act="coach-inbox-on">開啟 AI 收件匣</button></div>';
  html += (N ? '<p class="hint">最後一次 AI 寫回：' + esc(coachLocalAt(N.at)) + (N.err ? ' · 沒有匯入：' + esc(N.err) : ' · 更新 ' + N.n + ' 天' + (N.warn ? '，' + N.warn + ' 個提醒' : '')) + '</p>' : '<p class="hint">還沒有收到 AI 寫回的計畫。</p>') +
    (coachUI.inErr ? '<p class="hint gpt-err">' + esc(coachUI.inErr) + '</p>' : "") +
    '<div class="row"><button class="btn ghost small" data-act="coach-inbox-pull">立即檢查</button><button class="btn ghost small" data-act="coach-inbox-setup" aria-pressed="' + !!coachUI.inSetup + '">給 Claude 的設定</button></div>' +
    (coachUI.inSetup ? '<textarea class="gpt-ta" id="coach-inbox-ta" readonly aria-label="給 Claude 的設定">' + esc(coachInboxSetup()) + '</textarea><div class="row"><button class="btn ghost small" data-act="coach-copy" data-t="coach-inbox-ta">' + ICON.copy + '複製設定</button></div>' : "") +
    '<details class="lv-more"><summary>Firestore 規則（收件匣）</summary><p class="hint">加在 Firebase 主控台 → Firestore Database → 規則，原本的規則不要動：</p><textarea class="gpt-ta" id="coach-inbox-rules" readonly aria-label="收件匣的 Firestore 規則">' + esc(coachInboxRules(U && U.uid)) + '</textarea><div class="row"><button class="btn ghost small" data-act="coach-copy" data-t="coach-inbox-rules">' + ICON.copy + '複製規則</button></div></details>' +
    '<div class="row"><button class="linkbtn" data-act="coach-inbox-off">關閉 AI 收件匣（換掉金鑰，舊的設定立刻失效）</button></div>';
  return html;
}

/* ---------- 共用學習快照（不用登入、不用網路） ----------
   ChatGPT Plus 的網頁瀏覽打不開 API 網址，自訂 GPT 的「動作」也會在 12/11 隨 GPT 停用，
   所以主要用法是：按一下複製快照，貼進同一個 ChatGPT 專案。 */
function coachPasteText(){
  var b = coachBuild(), snap = JSON.parse(b.json);
  if (b.leaks.length) return {err:"快照裡出現了" + b.leaks.join("、") + "，為了安全不提供複製。請檢查計畫或紀錄的文字。"};
  return {text:"這是我最新的學習進度快照（" + snap.today + " " + snap.generatedAt.slice(11, 16) + " UTC 產生）。請依照專案指示，先用 3 句話總結我的狀況，再回答我的問題；要排計畫時最後附上 planFormat 格式的 ```json 區塊。\n\n```json\n" + b.json + "\n```", bytes:b.bytes};
}
function coachProjectInstructions(){
  return [
    "你是我的長期前端學習教練。我是 UI/UX 設計師，正在公司新人訓練（上班時間）中，並在上班前自學前端。",
    "",
    "我會貼上「學習進度快照」（網站產生的 JSON）。在這個專案裡，永遠以我最近一次貼的快照為準；我沒貼、或快照的 generatedAt 超過 24 小時，就提醒我到網站按「複製教練快照」再貼一次，但仍然可以先用舊資料回答。",
    "- 依快照的 rules、milestones（公司驗收）、preferences（每天可用時間、假日、下一次可用時間）、plan（最近的計畫和狀態）、memory 和 mistakes（到期複習、弱點、錯題）、evidence（公司已做過的實作）規劃。",
    "- 公司驗收日期不能改，也不能降低任務或驗收標準。沒完成的項目重新評估，不要整批補做。",
    "- 分工：你是前端學習教練，負責規劃、教學和計畫調整；Dot 負責追蹤、提醒和跨專案時間協調（快照的 roles）。",
    "- 參考 calendar（每週時間預算）、preferences.next14 的緩衝（排課控制在 plan 分鐘內）、learningStats（預計 vs 實際、完成率、未完成原因）和 plan.days 的實際學習紀錄調整份量；companyTraining 裡等待 Mentor（wait）的實務任務不要排進個人學習。",
    "- 階段能力驗收（learningPath.checkpoints）是自己的能力檢核，不是公司正式驗收：目標日可以依進度、前置任務、每日可用時間、複習和 Mentor 安排調整（計畫 JSON 加選填的 checkpoints，改日期要寫 why）；公司驗收日期和標準不能改。超過目標日只代表要重新評估，不代表公司驗收失敗。",
    "- 要給我新的計畫時，最後附上一段 ```json 區塊，格式照快照的 planFormat，只用 quests 裡存在的任務 id。我會把整段回覆貼回網站匯入。",
    "- 不要叫我提供同步代碼、唯讀網址或公司內部資料。",
    "- 用繁體中文回答，簡潔、具體，先講結論。"
  ].join("\n");
}

/* 給 ChatGPT 專案：指示裡直接帶 HTML 快照頁的網址，請 ChatGPT 用網頁瀏覽打開（手動貼快照照樣可以用） */
function coachChatGptInstructions(){
  return [
    "你是我的長期前端學習教練。我是 UI/UX 設計師，正在公司新人訓練（上班時間）中，並在上班前自學前端。",
    "",
    "每次我問到學習進度、今天或明天要學什麼、排計畫、複習或驗收準備時，先用網頁瀏覽打開這個唯讀網頁，讀最新的學習快照：",
    coachHtmlUrl(),
    "- 這一頁是伺服器直接產生的 HTML，內容包含最後同步時間、學習進度、公司驗收日期、到期複習、知識弱點、每日計畫、計畫匯入的 JSON 格式與 JSON Schema，最後是完整的快照 JSON（數值以那份 JSON 為準）。",
    "- 先看「最後同步時間」：超過 24 小時就提醒我打開網站更新，但仍然可以用舊資料回答。網頁打不開時，請我到網站按「複製教練快照」貼給你；同一個對話裡我貼的快照比較新時，以貼的為準。",
    "- 這個網址只能讀，像密碼一樣：不要在回答裡重複網址，也不要叫我公開分享。",
    "- 依快照的 rules、milestones（公司驗收）、preferences（每天可用時間、假日、下一次可用時間）、plan（最近的計畫和狀態）、memory 和 mistakes（到期複習、弱點、錯題）、evidence（公司已做過的實作）規劃。",
    "- 公司驗收日期不能改，也不能降低任務或驗收標準。沒完成的項目重新評估，不要整批補做。",
    "- 分工：你是前端學習教練，負責規劃、教學和計畫調整；Dot 負責追蹤、提醒和跨專案時間協調（快照的 roles）。",
    "- 參考 calendar（每週時間預算）、preferences.next14 的緩衝（排課控制在 plan 分鐘內）、learningStats（預計 vs 實際、完成率、未完成原因）和 plan.days 的實際學習紀錄調整份量；companyTraining 裡等待 Mentor（wait）的實務任務不要排進個人學習。",
    "- 階段能力驗收（learningPath.checkpoints）是自己的能力檢核，不是公司正式驗收：目標日可以依進度、前置任務、每日可用時間、複習和 Mentor 安排調整（計畫 JSON 加選填的 checkpoints，改日期要寫 why）；公司驗收日期和標準不能改。超過目標日只代表要重新評估，不代表公司驗收失敗。",
    "- 要給我新的計畫時，最後附上一段 ```json 區塊，格式照網頁的 planFormat 與 planSchema，只用 quests 裡存在的任務 id。我會把整段回覆貼回網站匯入。",
    "- 不要叫我提供同步代碼或公司內部資料。用繁體中文回答，簡潔、具體，先講結論。"
  ].join("\n");
}

/* 給 Codex 這類能發 HTTPS 請求的工具：指示裡直接帶唯讀網址 */
function coachCodexInstructions(){
  return [
    "你是我的長期前端學習教練。我是 UI/UX 設計師，正在公司新人訓練（上班時間）中，並在上班前自學前端。",
    "",
    "每次我問到學習進度、今天或明天要學什麼、排計畫、複習或驗收準備時，先用 HTTPS GET 讀這個唯讀網址（不用驗證）：",
    coachUrl(),
    "回應是 Firestore 文件：把 fields.json.stringValue 當 JSON 解析，那就是我的學習進度快照。這個網址只能讀，不要嘗試寫入，也不要把網址貼到公開的地方或 commit 進任何 repo。",
    "- 先看 generatedAt：超過 24 小時就提醒我打開網站更新快照，但仍然可以用舊資料回答。",
    "- 依快照的 rules、milestones（公司驗收）、preferences（每天可用時間、假日、下一次可用時間）、plan（最近的計畫和狀態）、memory 和 mistakes（到期複習、弱點、錯題）、evidence（公司已做過的實作）規劃。",
    "- 公司驗收日期不能改，也不能降低任務或驗收標準。沒完成的項目重新評估，不要整批補做。",
    "- 分工：你是前端學習教練，負責規劃、教學和計畫調整；Dot 負責追蹤、提醒和跨專案時間協調（快照的 roles）。",
    "- 參考 calendar（每週時間預算）、preferences.next14 的緩衝（排課控制在 plan 分鐘內）、learningStats（預計 vs 實際、完成率、未完成原因）和 plan.days 的實際學習紀錄調整份量；companyTraining 裡等待 Mentor（wait）的實務任務不要排進個人學習。",
    "- 階段能力驗收（learningPath.checkpoints）是自己的能力檢核，不是公司正式驗收：目標日可以依進度、前置任務、每日可用時間、複習和 Mentor 安排調整（計畫 JSON 加選填的 checkpoints，改日期要寫 why）；公司驗收日期和標準不能改。超過目標日只代表要重新評估，不代表公司驗收失敗。",
    "- 要給我新的計畫時，最後附上一段 ```json 區塊，格式照快照的 planFormat，只用 quests 裡存在的任務 id。我會把整段回覆貼回網站匯入。",
    "- 不要叫我提供同步代碼或公司內部資料。用繁體中文回答，簡潔、具體，先講結論。"
  ].join("\n");
}

/* ---------- 選單卡片 ---------- */
function renderCoachCard(){
  var el = document.getElementById("coachsync"); if (!el) return;
  var C = st.coach, U = coachUI.user, cloud = !onClaude();
  var html = '<p class="hint">ChatGPT 和 Claude 可共用同一份學習快照。快照只放學習資料：真實 PR 連結、Mentor 名字、程式碼、筆記全文一律不放，公司工作紀錄的文字預設不放。</p>' +
    '<h4 class="gpt-h">共用學習快照</h4>' +
    '<p class="hint">按「複製教練快照」貼到任一 AI。切換教練前請重新複製，確保兩邊看到最新進度。使用專案時可先加入下方的專案指示。</p>' +
    '<div class="row"><button class="btn small" data-act="coach-paste">複製教練快照</button><button class="btn ghost small" data-act="coach-proj" aria-pressed="' + coachUI.proj + '">專案指示</button><button class="btn ghost small" data-act="coach-preview" aria-pressed="' + coachUI.preview + '">預覽快照</button><button class="btn ghost small" data-act="coach-dot" aria-pressed="' + !!coachUI.dot + '">Dot 指示</button></div>' +
    '<label class="ck"><input type="checkbox" id="coach-co"' + (C.co ? " checked" : "") + '> <span>包含公司工作紀錄的文字（進度、問題、Mentor 回饋、下一步）。關掉時只放日期和相關任務 id</span></label>' +
    (coachUI.pasted ? '<textarea class="gpt-ta" id="coach-paste-ta" readonly aria-label="教練快照">' + esc(coachUI.pasted) + '</textarea>' : "") +
    (coachUI.proj ? '<textarea class="gpt-ta" id="coach-proj-ta" readonly aria-label="專案指示">' + esc(coachProjectInstructions()) + '</textarea><div class="row"><button class="btn ghost small" data-act="coach-copy" data-t="coach-proj-ta">' + ICON.copy + '複製專案指示</button></div>' : "") +
    (coachUI.dot ? '<p class="hint">Dot 負責追蹤、提醒和跨專案時間協調，讀同一份快照，但不排學習計畫（那是前端學習教練的工作）。</p><textarea class="gpt-ta" id="coach-dot-ta" readonly aria-label="Dot 指示">' + esc(coachDotInstructions()) + '</textarea><div class="row"><button class="btn ghost small" data-act="coach-copy" data-t="coach-dot-ta">' + ICON.copy + '複製 Dot 指示</button></div>' : "") +
    (coachUI.preview ? '<textarea class="gpt-ta" id="coach-json" readonly aria-label="快照內容">' + esc(JSON.stringify(JSON.parse(coachBuild().json), null, 1)) + '</textarea>' : "");
  /* 進階：唯讀網址（給能讀網址的工具；ChatGPT Plus 的瀏覽目前讀不到） */
  html += '<details class="lv-more"' + (U || C.on || (coachUI.err && coachUI.adv) ? " open" : "") + '><summary>進階：唯讀網址（需要 Google 登入）</summary>' +
    '<p class="hint">把快照發布成一個只能讀的 HTTPS 網址，給能用 HTTPS 讀取的工具用（實測 Codex 可以）。ChatGPT 網頁版的瀏覽打不開這個網址，自訂 GPT 的「動作」也會在 12/11 停用，所以在 ChatGPT 裡用上面的複製。唯讀網址改不了、也刪不掉你的存檔。</p>';
  if (!cloud) html += '<p class="hint">唯讀網址要在 GitHub Pages 版的網站設定。</p>';
  else if (!U){
    html += '<div class="row"><button class="btn ghost small" data-act="coach-login"' + (coachUI.busy ? " disabled" : "") + '>用 Google 登入</button></div>';
  } else {
    html += '<p class="hint">已登入：' + esc(U.email || "Google 帳號") + ' <button class="linkbtn" data-act="coach-logout">登出</button></p>' +
      '<details class="lv-more"' + (coachUI.err && /規則|UID/.test(coachUI.err) ? " open" : "") + '><summary>Firestore 規則（你的 UID：' + esc(U.uid) + '）</summary><p class="hint">加在 Firebase 主控台 → Firestore Database → 規則，原本的 quest 規則不要動：</p><textarea class="gpt-ta" id="coach-rules" readonly aria-label="Firestore 規則">' + esc(coachRules(U.uid)) + '</textarea><div class="row"><button class="btn ghost small" data-act="coach-copy" data-t="coach-rules">' + ICON.copy + '複製規則</button></div></details>';
    if (!C.on){
      html += '<div class="row"><button class="btn ghost small" data-act="coach-on"' + (coachUI.busy ? " disabled" : "") + '>開啟並產生唯讀網址</button></div>';
    } else {
      html += '<p class="hint">狀態：' + (coachUI.busy ? "發布中…" : C.at ? "最後發布 " + esc(C.at.replace("T", " ").slice(0, 16)) : "還沒發布") + ' · 快照 ' + Math.round(coachBuild().bytes / 1024) + ' KB</p>' +
        '<label class="hint" for="coach-url">唯讀網址（像密碼一樣保管，不要公開）</label><input class="mem-text" id="coach-url" readonly value="' + esc(coachUrl()) + '">' +
        '<div class="row"><button class="btn ghost small" data-act="coach-push"' + (coachUI.busy ? " disabled" : "") + '>立即更新</button><button class="btn ghost small" data-act="coach-copy" data-t="coach-url">' + ICON.copy + '複製網址</button><button class="btn ghost small" data-act="coach-codex" aria-pressed="' + coachUI.codex + '">Codex 指示</button><button class="btn ghost small" data-act="coach-gpt" aria-pressed="' + coachUI.gpt + '">OpenAPI 設定</button></div>' +
        (coachUI.codex ? '<p class="hint">Codex 會自己用 HTTPS 讀這個網址。把下面的指示放進 Codex 的自訂指示，或貼在對話的第一則。裡面有唯讀網址，不要放進公開的 repo。</p><textarea class="gpt-ta" id="coach-codex-ta" readonly aria-label="Codex 指示">' + esc(coachCodexInstructions()) + '</textarea><div class="row"><button class="btn ghost small" data-act="coach-copy" data-t="coach-codex-ta">' + ICON.copy + '複製 Codex 指示</button></div>' : "") +
        (coachUI.gpt ? '<p class="hint">給支援 OpenAPI 動作的工具用（驗證選「無」）。Schema 裡有唯讀金鑰，只能設定成自己用。</p>' +
          '<label class="hint" for="coach-inst">指示</label><textarea class="gpt-ta" id="coach-inst" readonly>' + esc(coachInstructions()) + '</textarea><div class="row"><button class="btn ghost small" data-act="coach-copy" data-t="coach-inst">' + ICON.copy + '複製指示</button></div>' +
          '<label class="hint" for="coach-schema">Schema（OpenAPI）</label><textarea class="gpt-ta" id="coach-schema" readonly>' + esc(coachOpenApi()) + '</textarea><div class="row"><button class="btn ghost small" data-act="coach-copy" data-t="coach-schema">' + ICON.copy + '複製 Schema</button></div>' : "") +
        coachHtmlCard(C) + coachInboxCard(C) +
        '<div class="row"><button class="linkbtn" data-act="coach-rotate">重新產生網址（舊網址立刻失效）</button><button class="linkbtn" data-act="coach-off">停用並刪除快照</button></div>';
    }
  }
  html += '</details>';
  if (coachUI.err) html += '<p class="hint gpt-err" role="alert">' + esc(coachUI.err) + '</p>';
  el.innerHTML = html;
}
/* 給 ChatGPT 讀的 HTML 快照頁：填服務網址 → 顯示網址和 ChatGPT 指示 */
function coachHtmlCard(C){
  var url = coachHtmlUrl();
  return '<h4 class="gpt-h">給 ChatGPT／Claude 讀的 HTML 快照頁</h4>' +
    '<p class="hint">ChatGPT 的網頁瀏覽讀不到上面的 API 網址，但可以讀一般網頁。照 README「給 ChatGPT 讀的 HTML 快照頁」部署一次免費的 Cloudflare Worker，把它的網址填在這裡。網頁用同一把唯讀金鑰，重新產生網址或停用時一起失效。Claude 也能讀這個網址（Worker 要是 2026/12/17 之後重新部署的版本）。</p>' +
    '<label class="hint" for="coach-html-base">HTML 快照頁服務網址（例如 https://fq-coach.你的帳號.workers.dev）</label>' +
    '<input class="mem-text" id="coach-html-base" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://….workers.dev" value="' + esc(C.html) + '">' +
    '<div class="row"><button class="btn ghost small" data-act="coach-html-save">' + (C.html ? "更新服務網址" : "儲存服務網址") + '</button>' + (C.html ? '<button class="linkbtn" data-act="coach-html-clear">不用 HTML 快照頁</button>' : "") + '</div>' +
    (url ? '<label class="hint" for="coach-html-url">ChatGPT／Claude 讀的網址（像密碼一樣保管，不要公開）</label><input class="mem-text" id="coach-html-url" readonly value="' + esc(url) + '">' +
      '<div class="row"><button class="btn ghost small" data-act="coach-copy" data-t="coach-html-url">' + ICON.copy + '複製網址</button><button class="btn ghost small" data-act="coach-chatgpt" aria-pressed="' + coachUI.chatgpt + '">ChatGPT 專案指示（自動讀網頁）</button></div>' +
      (coachUI.chatgpt ? '<p class="hint">放進 ChatGPT 專案的「指示」（取代上面那份也可以）。之後在專案裡問進度，ChatGPT 會自己打開網頁讀最新快照；讀不到時照樣可以手動貼快照。裡面有網址，不要分享這個專案。</p><textarea class="gpt-ta" id="coach-chatgpt-ta" readonly aria-label="ChatGPT 專案指示">' + esc(coachChatGptInstructions()) + '</textarea><div class="row"><button class="btn ghost small" data-act="coach-copy" data-t="coach-chatgpt-ta">' + ICON.copy + '複製 ChatGPT 指示</button></div>' : "") : "");
}
function coachRules(uid){
  return "match /coach/{token} {\n  allow get: if token.size() >= 32;\n  allow list: if false;\n  allow create, update: if request.auth != null && request.auth.uid == \"" + uid + "\"\n    && request.resource.data.json is string && request.resource.data.json.size() < 200000;\n  allow delete: if request.auth != null && request.auth.uid == \"" + uid + "\";\n}";
}

/* ---------- 按鈕 ---------- */
document.addEventListener("change", function(e){
  if (e.target && e.target.id === "coach-co"){ var before = stats(); st.coach.co = e.target.checked; coachUI.pasted = ""; commit(before); coachPublish(true); }
});
document.addEventListener("click", function(e){
  var el = e.target.closest("[data-act]"); if (!el || el.disabled) return;
  var act = el.getAttribute("data-act"), before;
  if (act === "coach-login"){ coachUI.adv = true; coachSignIn(); return; }
  if (act === "coach-codex"){ coachUI.codex = !coachUI.codex; renderCoachCard(); return; }
  if (act === "coach-chatgpt"){ coachUI.chatgpt = !coachUI.chatgpt; renderCoachCard(); return; }
  if (act === "coach-html-save" || act === "coach-html-clear"){
    var inp = document.getElementById("coach-html-base"), raw = act === "coach-html-clear" ? "" : (inp ? inp.value : ""), base = coachHtmlBase(raw);
    if (raw.trim() && !base){ coachUI.err = "服務網址要是 https:// 開頭的網域，例如 https://fq-coach.你的帳號.workers.dev"; renderCoachCard(); return; }
    before = stats(); st.coach.html = base; coachUI.err = ""; if (!base) coachUI.chatgpt = false; commit(before); renderCoachCard();
    toast(base ? "已儲存，打開「ChatGPT／Claude 讀的網址」確認看得到快照" : "已移除 HTML 快照頁的服務網址");
    return;
  }
  if (act === "coach-proj"){ coachUI.proj = !coachUI.proj; renderCoachCard(); return; }
  if (act === "coach-dot"){ coachUI.dot = !coachUI.dot; renderCoachCard(); return; }
  if (act === "coach-paste"){
    var r = coachPasteText();
    if (r.err){ coachUI.err = r.err; coachUI.pasted = ""; renderCoachCard(); return; }
    coachUI.err = ""; coachUI.pasted = r.text; renderCoachCard();
    var pt = document.getElementById("coach-paste-ta");
    var manualP = function(){ if (pt){ pt.focus(); pt.select(); } toast("請按 Ctrl+C（Mac 按 Cmd+C）複製已選取的快照"); };
    try { navigator.clipboard.writeText(r.text).then(function(){ toast("已複製教練快照（" + Math.round(r.bytes / 1024) + " KB），貼到 ChatGPT 或 Claude 專案吧"); }, manualP); } catch(err){ manualP(); }
    return;
  }
  if (act === "coach-logout"){ coachSignOut(); return; }
  if (act === "coach-preview"){ coachUI.preview = !coachUI.preview; renderCoachCard(); return; }
  if (act === "coach-gpt"){ coachUI.gpt = !coachUI.gpt; renderCoachCard(); return; }
  if (act === "coach-copy"){
    var ta = document.getElementById(el.getAttribute("data-t")); if (!ta) return;
    var manual = function(){ ta.focus(); ta.select(); toast("請按 Ctrl+C（Mac 按 Cmd+C）複製"); };
    try { navigator.clipboard.writeText(ta.value).then(function(){ toast("已複製"); }, manual); } catch(err){ manual(); }
    return;
  }
  if (act === "coach-on"){
    before = stats(); st.coach.on = true; if (!st.coach.token) st.coach.token = coachNewToken(); commit(before);
    coachPublish(true).then(function(ok){ if (ok) toast("唯讀網址已建立"); }); return;
  }
  if (act === "coach-inbox-on"){ before = stats(); st.coach.inbox = coachNewToken(); delete st.coach.inSeen; coachUI.inSetup = true; commit(before); toast("已開啟 AI 收件匣：記得加上 Firestore 規則，再把「給 Claude 的設定」交給 Claude"); return; }
  if (act === "coach-inbox-off"){ before = stats(); delete st.coach.inbox; delete st.coach.inSeen; coachUI.inSetup = false; commit(before); toast("已關閉 AI 收件匣"); return; }
  if (act === "coach-inbox-setup"){ coachUI.inSetup = !coachUI.inSetup; renderCoachCard(); return; }
  if (act === "coach-inbox-pull"){ coachUI.inErr = ""; coachInboxPull(true).then(function(ch){ if (!ch && !coachUI.inErr) toast("沒有新的 AI 計畫"); renderCoachCard(); }); return; }
  if (act === "coach-push"){ coachPublish(true).then(function(ok){ if (ok) toast("快照已更新"); }); return; }
  if (act === "coach-rotate" || act === "coach-off"){
    var old = st.coach.token;
    coachUI.busy = true; renderCoachCard();
    (old ? coachDelete(old) : Promise.resolve()).then(function(){
      before = stats(); coachUI.last = ""; coachUI.busy = false; coachUI.err = "";
      if (act === "coach-off"){ var keep = st.coach; st.coach = coachBlank(); st.coach.html = keep.html; ["inbox", "inSeen", "aiNote"].forEach(function(k){ if (keep[k]) st.coach[k] = keep[k]; }); commit(before); toast("已停用，快照已刪除"); return; }
      st.coach.token = coachNewToken(); st.coach.at = ""; commit(before);
      return coachPublish(true).then(function(ok){ toast(ok ? "已換成新網址，記得更新 ChatGPT／Codex 指示裡的網址" : "舊網址已失效，新網址還沒發布成功"); });
    }, function(err){ coachUI.busy = false; coachUI.err = "舊的快照刪不掉，網址沒有換：" + coachErr(err); renderCoachCard(); });
    return;
  }
});
