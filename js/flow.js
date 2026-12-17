/* 2.0 專注學習（Gate 3）：把課程、一步步學、小測驗、程式實作、獨立挑戰串成一條流程，加上階段驗收的綜合挑戰。
   規則在 fq2-flow.js（純函式）；這裡只負責畫面、打開原本的課程／程式實作面板，和把結果寫回存檔。
   不另外發 XP、不另外記完成：每一步做完沒有，都看原本的資料（小測驗、一步步學、程式實作、學習狀態）。
   外觀先沿用現在的樣式，Gate 4 再換成 V2.1 設計。要在 lesson.js、guide.js、workbench.js、company.js、memory.js 之後，main.js 之前載入。 */
"use strict";

var flowOpen = null, flowBefore = null, flowMode = "", flowView = "", flowOpener = null;
/* 結算畫面用：這次開始的時間、小測驗一次就答對幾題（只在畫面上顯示，不存進存檔） */
var flowStartedAt = 0, flowQuiz = {n:0, ok:0};

function flowEnv(){
  return {now:today(), hasLesson:function(id){ return !!LESSONS[id]; }, hasGuide:function(id){ return typeof GUIDES !== "undefined" && !!GUIDES[id]; }, hasWork:function(id){ return !!WORK[id]; }};
}
function flowV2(){ if (!st.learningV2 || typeof st.learningV2 !== "object") st.learningV2 = fq2Normalize(undefined); return st.learningV2; }
function flowSave(){ st.updatedAt = Date.now(); saveLocal(); scheduleRemote(); }
function flowTitle(id){ var e = QUEST_INDEX[id]; return e ? e.q.t : id; }
function flowUnitName(id){
  var e = FQ2_Q[id]; if (!e) return "";
  var L = FQ2_LEVELS[e.li], U = L && L.units[e.ui];
  return L ? L.n + (U && U.n ? " · " + U.n : "") : "";
}

/* ---------- 打開、關閉 ---------- */
function openFlow(id){
  if (!QUEST_INDEX[id]) return;
  if (!questOpen(id)){
    var miss = fq2OpenInfo(id, st, null).missing;
    toast("還不能開始「" + esc(flowTitle(id)) + "」：先完成 " + miss.map(function(p){ return esc(flowTitle(p)); }).join("、"));
    return;
  }
  if (dlgState) closeDlg();
  flowOpener = document.activeElement;
  flowOpen = id; flowMode = "task"; flowView = ""; flowBefore = JSON.parse(JSON.stringify(st)); flowStartedAt = Date.now(); flowQuiz = {n:0, ok:0};
  flowResume();
  showFlow();
}
function openFlowCp(){
  if (dlgState) closeDlg();
  flowOpener = document.activeElement;
  flowOpen = "cp"; flowMode = "cp"; flowView = ""; flowBefore = null;
  showFlow();
}
function showFlow(){
  document.getElementById("flow").hidden = false;
  document.body.style.overflow = "hidden";
  renderFlow();
  document.getElementById("flow-panel").scrollTop = 0;
  var c = document.getElementById("flow-main") || document.getElementById("flow-close"); if (c) c.focus({preventScroll:true});
}
function closeFlow(){
  flowOpen = null; flowMode = ""; flowView = ""; flowBefore = null;
  document.getElementById("flow").hidden = true;
  document.body.style.overflow = "";
  render();
  if (flowOpener && flowOpener.focus && document.body.contains(flowOpener)) flowOpener.focus({preventScroll:true});
  else if (flowOpener && flowOpener.dataset.act === "flow-today"){
    var home = document.querySelector('#npc [data-act="flow-today"]');
    if (home) home.focus({preventScroll:true});
  }
  flowOpener = null;
}
/* 課程、一步步學、程式實作關掉之後回到流程：重新看真實資料決定下一步 */
function flowAfterPanel(){
  if (!flowOpen) return;
  if (!document.getElementById("lesson").hidden || !document.getElementById("guide").hidden || !document.getElementById("work").hidden) return;
  document.body.style.overflow = "hidden";
  if (flowMode === "task") flowResume();
  renderFlow();
  var c = document.getElementById("flow-main") || document.getElementById("flow-close"); if (c) c.focus({preventScroll:true});
}
/* 接續點：任務、步驟、嘗試次數、提示層數（同步）；草稿不在這裡 */
function flowResume(){
  if (flowMode !== "task") return;
  var id = flowOpen, F = fq2FlowSteps(st, id, flowEnv()), v2 = flowV2(), old = v2.resume;
  if (F.cur < 0 && F.taskDone){ if (old && old.q === id){ v2.resume = null; flowSave(); } return; }
  var I = fq2IndepState(st, id, today()), e = FQ2_Q[id];
  var r = {q:id, unit:e ? e.unit : "", step:Math.max(0, F.cur), attempts:I.n, hints:I.hints, assisted:I.assisted, startedAt:old && old.q === id && old.startedAt ? old.startedAt : new Date().toISOString(), at:new Date().toISOString()};
  if (old && old.q === r.q && old.step === r.step && old.attempts === r.attempts && old.hints === r.hints && old.assisted === r.assisted) return;
  v2.resume = fq2ResumeNorm(r); flowSave();
}

/* ---------- 獨立挑戰期間切去看資料＝輔助（所有入口都一樣，不只流程） ---------- */
function flowAssist(id, by, layer){
  if (!id || !QUEST_INDEX[id] && id.indexOf("boss-") !== 0) return false;
  var o = fq2IndepAssist(st, id, today(), by, layer);
  if (!o) return false;
  flowV2().indep = o; flowSave();
  return true;
}
function flowIndepStart(key){
  flowV2().indep = fq2IndepStart(st, key, today()); flowSave();
}

/* ---------- 畫面 ---------- */
function flowHasNewResult(id){
  return flowView !== "next" && flowBefore && ((st.done[id] && !flowBefore.done[id]) || (levelOf(id) >= 3 && fq2Level(flowBefore, id) < 3));
}
function renderFlow(){
  var panel = document.getElementById("flow-panel"); if (!panel || !flowOpen) return;
  if (flowMode === "cp"){ panel.innerHTML = flowCpHTML(); return; }
  var id = flowOpen, F = fq2FlowSteps(st, id, flowEnv()), n = F.steps.length;
  if (flowHasNewResult(id)) flowView = "done";
  var at = F.steps.filter(function(x){ return x.done; }).length, pct = Math.round(at / Math.max(1, n) * 100);
  var html = '<div class="lesson-bar flow-bar"><span class="eyebrow">專注學習 · ' + esc(flowUnitName(id)) + '</span>' +
    '<button class="btn ghost" data-act="flow-close" id="flow-close">' + (F.cur < 0 ? "離開" : "暫停學習") + '</button></div>' +
    '<div class="g-prog"><span class="px-label gold" aria-hidden="true">已完成 ' + at + ' / ' + n + ' 步</span>' +
    '<div class="xpbar gold" role="progressbar" aria-label="這個任務的進度" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + at + '" aria-valuetext="已完成 ' + at + ' 步，共 ' + n + ' 步"><b style="width:' + pct + '%"></b></div></div>' +
    (flowView === "done" ? '<h2 id="flow-title">' + esc(flowTitle(id)) + '</h2>' :
    '<div class="lsec"><h2 id="flow-title">' + esc(flowTitle(id)) + '</h2><p class="intro">' + fmt(QUEST_INDEX[id].q.d) + '</p>' +
      (QUEST_INDEX[id].q.link ? '<p><a href="' + esc(QUEST_INDEX[id].q.link) + '" target="_blank" rel="noopener">' + esc(QUEST_INDEX[id].q.lt || "開啟教材") + ' ↗</a><span class="hint">（Mentor 指定的外部教材，照原本的方式做）</span></p>' : "") + '</div>');
  html += flowView === "done" ? flowDoneHTML(id, F) : flowStepHTML(id, F);
  if (flowView === "done") html += '<details class="flow-reference"><summary>任務說明與教材</summary><p>' + fmt(QUEST_INDEX[id].q.d) + '</p>' +
    (QUEST_INDEX[id].q.link ? '<a href="' + esc(QUEST_INDEX[id].q.link) + '" target="_blank" rel="noopener">' + esc(QUEST_INDEX[id].q.lt || "開啟教材") + ' ↗</a>' : "") + '<p>正式驗收進度請到「時程」查看。</p></details>';
  html += '<section class="lsec"><h3>步驟</h3><ol class="flow-steps">' + F.steps.map(function(x, i){
    var cls = x.skipped ? "skip" : x.done ? "ok" : i === F.cur ? "cur" : "todo";
    var tag = x.skipped ? "略過（小測驗已通過）" : x.done ? "完成" : i === F.cur ? "目前" : "待完成";
    return '<li class="' + cls + '"' + (i === F.cur ? ' aria-current="step"' : "") + '><span class="mk" aria-hidden="true">' + (x.done ? "✓" : i + 1) + '</span><span>' + esc(x.t) + '</span><span class="hint">' + tag + '</span></li>';
  }).join("") + '</ol></section>';
  panel.innerHTML = html;
  if (flowView === "done"){
    panel.scrollTop = 0;
    rewardBurst(panel.querySelector(".finish-banner"));
  }
}
var FLOW_HOW = {
  learn:"先讀觀念說明和範例，在練習區試寫看看。",
  guide:"用白話和小練習一步步走一次（示範）。",
  quiz:"小測驗全部答對才算通過；答錯會說明原因，可以再選一次。",
  practice:"在程式實作跟著提示做，檢查全部打勾就算完成（能跟著範例做出來）。",
  indep:"從起始程式碼重新做，不顯示提示和步驟說明。卡住可以看提示，但這次就記成「輔助完成」，要隔天再挑戰一次才算能獨立實作。"
};
var FLOW_CTA = {learn:"開始上課", guide:"開始一步步學", quiz:"去做小測驗", practice:"打開程式實作", indep:"開始獨立挑戰"};
function flowStepHTML(id, F){
  if (F.cur < 0){
    return '<section class="lsec flow-card"><b>這個任務的步驟都完成了。</b><p class="hint">之後記憶殿堂會在到期時找你複習。要往下走，回到「開始今日學習」看下一個建議。</p>' +
      '<div class="flow-cta"><button class="btn big green" data-act="flow-next" id="flow-main">' + ICON.next + '看下一個建議</button></div></section>';
  }
  var x = F.steps[F.cur], note = "", sub = "";
  if (x.k === "indep"){
    var I = fq2IndepState(st, id, today());
    if (I.assisted) note = '<p class="warn-note" role="status">這次挑戰已經用了輔助（' + esc(I.by || "提示") + '）：通過也記成「輔助完成」，不會升到能獨立實作。' + esc(md(I.retry)) + ' 起再從起始程式碼挑戰一次。</p>';
    else if (I.active) note = '<p class="hint">今天已經開始挑戰（第 ' + I.n + ' 次），可以接著做；草稿只存在這台裝置。</p>';
  }
  if (F.diag && (x.k === "learn" || x.k === "guide")) sub = '<button class="btn action-outline" data-act="flow-diag">' + ICON.check + '我學過了，先考小測驗</button>';
  return '<section class="lsec flow-card"><span class="px-label">第 ' + (F.cur + 1) + ' 步</span><h3>' + esc(x.t) + '</h3><p>' + fmt(FLOW_HOW[x.k]) + '</p>' + note +
    (F.diag && (x.k === "learn" || x.k === "guide") ? '<p class="hint">通過小測驗就能跳過示範，直接進入實作。</p>' : "") +
    '<div class="flow-cta"><button class="btn big green" data-act="flow-step" data-k="' + x.k + '" id="flow-main">' + FLOW_CTA[x.k] + '</button>' + sub + '</div></section>';
}
/* 結算的三張卡：獲得 XP、用時、正確率（多鄰國的結算畫面做法） */
function flowStatsHTML(xp){
  var min = flowStartedAt ? Math.max(1, Math.round((Date.now() - flowStartedAt) / 60000)) : 0;
  var acc = flowQuiz.n ? Math.round(100 * flowQuiz.ok / flowQuiz.n) : -1, perfect = acc === 100;
  var card = function(cls, label, value, bcls){ return '<li class="fstat ' + cls + '"><span>' + label + '</span><b' + (bcls ? ' class="' + bcls + '"' : "") + '>' + value + '</b></li>'; };
  return '<ul class="finish-stats" aria-label="本次統計">' +
    card("xp", "獲得 XP", xp ? '<img src="img/xp.png" alt="" decoding="async">+' + xp + ' XP' : "—", xp ? "earned-xp" : "") +
    card("time", "用時", min ? min + " 分" : "—") +
    card("acc" + (perfect ? " perfect" : ""), perfect ? "完美！" : "一次答對", acc < 0 ? "—" : acc + "%") + '</ul>';
}
function flowDoneHTML(id, F){
  var S = fq2FlowSummary(flowBefore, st, id, flowEnv(), today()), q = QUEST_INDEX[id].q, li = [];
  var milestone = S.taskDone ? "任務完成" : "獨立挑戰成功";
  if (S.got.length) li.push("完成了" + S.got.map(function(k){ return FQ2_FLOW_KINDS[k].split("：")[0]; }).join("、"));
  if (S.lvTo > S.lvFrom) li.push(LEVELS[S.lvFrom].n + " → " + LEVELS[S.lvTo].n);
  if (S.nextReview) li.push("下次複習 · " + md(S.nextReview));
  return '<section class="lsec flow-card done" role="status"><div class="finish-banner">' +
    bitArt("cheer", "finish-bit") + '<div><span class="eyebrow">本次成果</span><h3>' + milestone + '！</h3>' +
    (S.taskDone ? '<span class="finish-day">今天已打卡</span>' : "") +
    '</div></div>' + flowStatsHTML(S.taskDone ? q.xp : 0) + '<ul class="finish-list">' + li.map(function(t){ return '<li>' + ICON.check + esc(t) + '</li>'; }).join("") + '</ul>' +
    (F.cur >= 0 && F.steps[F.cur].k === "indep" ? '<p class="hint">下一步可以不看提示再做一次，也可以改天挑戰。</p>' : "") +
    '<div class="flow-cta">' + (F.cur >= 0 ? '<button class="btn big green" data-act="flow-continue" id="flow-main">' + ICON.play + '繼續' + esc(F.steps[F.cur].t.split('：')[0]) + '</button><button class="btn action-outline" data-act="flow-next">' + ICON.next + '看下一個建議</button>'
      : '<button class="btn big green" data-act="flow-next" id="flow-main">' + ICON.next + '看下一個建議</button>') + '<button class="btn action-outline" data-act="flow-close">' + ICON.pause + '今天先到這裡</button><button class="btn action-soft" data-act="flow-report">' + ICON.report + '結束並填寫今日回報</button></div></section>';
}
/* 階段能力驗收：狀態、缺口和綜合挑戰（現有階段挑戰不看提示重做） */
function flowCpHTML(){
  var cps = fq2Checkpoints(st, fq2LiveEnv());
  return '<div class="lesson-bar flow-bar"><span class="eyebrow">階段能力驗收</span><button class="btn ghost" data-act="flow-close" id="flow-close">關閉</button></div>' +
    '<div class="lsec"><h2 id="flow-title">階段能力驗收</h2><p class="intro">只看證據、不看 XP：必要任務都能獨立實作（Lv3）、相關知識點熟練度 Lv.2 以上，再加一次不看提示的綜合挑戰。這是自己的能力檢核，不是公司正式驗收。</p></div>' +
    cps.map(function(c){
      var left = fq2ChallengeLeft(st, c.id), boss = FQ2_CP_BOSS[c.id];
      var gaps = [];
      if (c.gaps.todo.length) gaps.push("還沒完成：" + c.gaps.todo.length + " 個任務");
      if (c.gaps.lv.length) gaps.push("還沒獨立實作：" + c.gaps.lv.map(flowTitle).slice(0, 6).join("、") + (c.gaps.lv.length > 6 ? " 等 " + c.gaps.lv.length + " 個" : ""));
      if (c.gaps.mastery.length) gaps.push("熟練度未到 Lv.2：" + c.gaps.mastery.length + " 個知識點");
      if (c.wait.length) gaps.push("等待 Mentor：" + c.wait.join(" "));
      return '<section class="lsec flow-card"><h3>' + esc(c.n) + '</h3><p><span class="px-label' + (c.risk === "pass" ? " green" : "") + '">' + esc(FQ2_RISK_LABEL[c.risk]) + '</span> ' +
        (c.deadline ? "目標日 " + esc(md(c.deadline)) + (c.deadlineKind === "soft" ? "（12/24 建議送審日的前一天）" : "") : "目標日還沒確認") + '</p>' +
        (c.reasons.length ? '<p class="hint">' + esc(c.reasons.join("；")) + '</p>' : "") +
        (c.passed ? "" : flowCpDateHTML(c)) +
        (gaps.length ? '<ul class="rules">' + gaps.map(function(g){ return '<li>' + esc(g) + '</li>'; }).join("") + '</ul>' : "") +
        '<p><b>綜合挑戰</b>（不看提示重做階段挑戰，' + (c.challenge ? "已通過" : "還差 " + left.length + " 個") + '）</p><div class="flow-cta">' +
        boss.map(function(k){
          var ok = left.indexOf(k) < 0, I = fq2IndepState(st, k, today());
          return '<button class="btn ' + (ok ? "ghost" : "sky") + ' small" data-act="flow-boss" data-k="' + k + '">' + esc(workMeta(k).title) + (ok ? "（已通過）" : I.assisted ? "（今天用了提示，明天再挑戰）" : "") + '</button>';
        }).join("") + '</div></section>';
    }).join("");
}

/* 確認或調整目標日（PR #25 併進 2.0）：第一次確認不用原因，改已確認的日期一定要寫原因；舊日期留在修改紀錄 */
var flowCpErr = {}, flowCpDraft = {};   // 沒存成功時保留使用者輸入的日期和原因
function flowCpDateHTML(c){
  var rec = fq2CpRecord(st, c.id), confirmed = !!(rec.confirmed && rec.date), dr = flowCpDraft[c.id] || {}, val = dr.date || c.deadline || c.estimate || c.suggest || "", hist = Array.isArray(rec.hist) ? rec.hist : [];
  return '<div class="cp-date"><div class="row"><label class="cp-f">' + (confirmed ? "調整目標日" : "確認目標日") + ' <input type="date" id="cpd-' + c.id + '" value="' + esc(val) + '" min="' + today() + '"></label>' +
    '<label class="cp-f">原因' + (confirmed ? "（必填）" : "（選填）") + ' <input type="text" id="cpw-' + c.id + '" maxlength="100" placeholder="例如：公司專案臨時加需求" value="' + esc(dr.why || "") + '"' + (flowCpErr[c.id] ? ' aria-describedby="cpe-' + c.id + '"' : "") + '></label>' +
    '<button class="btn small" data-act="flow-cp-date" data-id="' + c.id + '">' + (confirmed ? "儲存新日期" : "確認") + '</button></div>' +
    (flowCpErr[c.id] ? '<p class="hint gpt-err" role="alert" id="cpe-' + c.id + '">' + esc(flowCpErr[c.id]) + '</p>' : "") +
    (hist.length ? '<details class="lv-more"><summary>修改紀錄（' + hist.length + '）</summary><ul class="rules">' + hist.slice(0, 10).map(function(h){
      return '<li>' + esc(String(h.at || "").slice(0, 16)) + '：' + (h.from ? esc(md(h.from)) + ' → ' : "確認 ") + esc(md(h.to)) + (h.why ? '（' + esc(h.why) + '）' : "") + '</li>'; }).join("") + '</ul></details>' : "") +
    '<p class="hint">超過目標日只代表要重新評估，不代表公司驗收失敗；公司驗收日不會改。AI 教練也可以在計畫 JSON 裡建議新的目標日。</p></div>';
}
function flowCpSaveDate(id){
  var d = document.getElementById("cpd-" + id), w = document.getElementById("cpw-" + id), date = d ? d.value : "", why = w ? w.value : "";
  var rec = fq2CpRecord(st, id);
  if (!memIsDate(date)) flowCpErr[id] = "請選一個日期。";
  else if (date < today()) flowCpErr[id] = "目標日不能早於今天。";
  else if (rec.confirmed && rec.date === date) flowCpErr[id] = "跟目前的目標日一樣，不用改。";
  else {
    var cps = fq2CpSetDate(st, id, date, why, gptStamp());
    if (!cps) flowCpErr[id] = "改已確認的日期要寫原因。";
    else { delete flowCpErr[id]; delete flowCpDraft[id]; backupRaw(JSON.stringify(st), "修改階段驗收目標日之前的自動備份"); flowV2().checkpoints = cps; flowSave(); toast("目標日已更新為 " + md(date)); }
  }
  if (flowCpErr[id]) flowCpDraft[id] = {date:date, why:why};
  renderFlow();
  var f = document.getElementById(flowCpErr[id] ? "cpw-" + id : "cpd-" + id); if (f) f.focus();
}

/* ---------- 每日入口 ---------- */
/* 主要按鈕：有到期複習先複習；有接續的先接續；否則照排程建議開始第一項 */
/* 首頁的「下一步」：只有一個來源，照今日清單的順序。
   1. 做到一半的任務 → 繼續
   2. 今日清單裡第一個還沒做完、能開始的學習項目 → 開始（清單是空的才用網站自己的建議 fq2Propose）
   3. 今天的清單都做完了 → 計畫裡之後最近一天的第一項（提前學）
   有到期複習時不換掉要學的內容，而是當成前面的一小步：按鈕先開複習，卡片標題仍是接下來要學的那一課。 */
function flowPlanNext(){
  var g = typeof gptPlan === "function" ? gptPlan() : null, now = today();
  if (!g || !g.days) return null;
  var usable = function(it){ return it.id && !it.moved && QUEST_INDEX[it.id] && !st.done[it.id] && it.s !== "done" && it.s !== "rest" && it.s !== "later" && questOpen(it.id); };
  var td = planFind(g, now), hasToday = !!(td && td.items.some(function(it){ return it.id && !it.moved && QUEST_INDEX[it.id]; }));
  if (td && !td.rest){ var it = td.items.filter(usable)[0]; if (it) return {id:it.id, from:"today"}; }
  if (!hasToday) return null;
  var later = g.days.filter(function(d){ return d.date > now && !d.rest; }).sort(function(x, y){ return x.date < y.date ? -1 : 1; });
  for (var i = 0; i < later.length; i++){ var n = later[i].items.filter(usable)[0]; if (n) return {id:n.id, from:"ahead", date:later[i].date}; }
  return null;
}
function flowTodayCta(){
  var P = fq2Propose(st, fq2LiveEnv()), r = st.learningV2 && st.learningV2.resume, next = null, label = "";
  if (r && r.q && QUEST_INDEX[r.q] && questOpen(r.q) && !st.done[r.q]){
    var F = fq2FlowSteps(st, r.q, flowEnv());
    if (F.cur >= 0){ next = {id:r.q, from:"resume"}; label = "繼續：" + flowTitle(r.q) + "（第 " + (F.cur + 1) + " / " + F.steps.length + " 步）"; }
  }
  if (!next) next = flowPlanNext();
  if (!next){ var it = P.items.filter(function(i){ return QUEST_INDEX[i.id] && questOpen(i.id); })[0]; if (it) next = {id:it.id, from:"site"}; }
  if (next && !label) label = (next.from === "ahead" ? "提前學明天的：" : "開始今日學習：") + flowTitle(next.id);
  if (P.cta && P.cta.kind === "review")
    return {kind:"review", id:next ? next.id : null, from:next ? next.from : "", label:"開始：先複習 " + P.review.n + " 題" + (next ? "，再學這一課" : ""), rev:P.review, P:P};
  if (next) return {kind:"flow", id:next.id, from:next.from, label:label, P:P};
  return {kind:"none", label:"", reason:P.reason || "今天沒有建議的項目", P:P};
}
function flowNext(){
  var c = flowTodayCta();
  if (c.kind === "flow" && c.id !== flowOpen){ flowOpen = null; openFlow(c.id); return; }
  if (c.kind === "review"){ closeFlow(); memOpenSession("daily"); return; }
  flowView = "next";
  var panel = document.getElementById("flow-panel");
  var box = document.createElement("section"); box.className = "lsec flow-card"; box.setAttribute("role", "status");
  box.innerHTML = '<b>' + esc(c.kind === "flow" ? "接下來還是這個任務：" + flowTitle(c.id) : c.reason || "今天的建議都完成了，可以休息了。") + '</b>';
  var old = panel.querySelector(".flow-card"); if (old) old.replaceWith(box); else panel.appendChild(box);
}

/* ---------- 按鈕 ---------- */
document.addEventListener("click", function(e){
  var el = e.target.closest("[data-act]"); if (!el || el.disabled) return;
  var act = el.getAttribute("data-act");
  if (act === "flow"){ openFlow(el.getAttribute("data-q")); return; }
  if (act === "flow-cps"){ openFlowCp(); return; }
  if (act === "flow-today"){
    var c = flowTodayCta();
    if (c.kind === "review") memOpenSession("daily");
    else if (c.kind === "flow"){
      openFlow(c.id);
      if (flowOpen !== c.id || fq2IndepState(st, c.id, today()).active) return;
      var F = fq2FlowSteps(st, c.id, flowEnv()), next = F.steps[F.cur];
      // 從首頁進入課文不算讀完。獨立挑戰要先看規則，再自行開始。
      if (next && next.k === "learn") openLesson(c.id, true);
      else if (next && next.k !== "indep") flowStartStep(c.id, next.k);
    }
    else toast(esc(c.reason));
    return;
  }
  if (act === "work-hint"){ showHintLayer(); return; }
  if (!flowOpen) return;
  if (act === "flow-report"){ closeFlow(); rpOpen(today()); return; }
  if (act === "flow-close"){ closeFlow(); return; }
  if (act === "flow-next"){ flowNext(); return; }
  if (act === "flow-continue"){ flowView = ""; flowBefore = JSON.parse(JSON.stringify(st)); flowStartedAt = Date.now(); flowQuiz = {n:0, ok:0}; renderFlow(); var m = document.getElementById("flow-main"); if (m) m.focus(); return; }
  if (act === "flow-diag"){ flowView = ""; openLesson(flowOpen); flowToQuiz(); return; }
  if (act === "flow-step"){
    flowStartStep(flowOpen, el.getAttribute("data-k"));
    return;
  }
  if (act === "flow-cp-date"){ flowCpSaveDate(el.getAttribute("data-id")); return; }
  if (act === "flow-boss"){ openWork(el.getAttribute("data-k"), {indep:true, cp:true}); return; }
});
function flowStartStep(id, k){
  flowView = "";
  if (k === "learn"){ flowV2().seen = fq2FlowSeen(st, id, today()); flowSave(); openLesson(id); }
  else if (k === "guide") openGuide(id);
  else if (k === "quiz"){ openLesson(id); flowToQuiz(); }
  else if (k === "practice") openWork(id);
  else if (k === "indep") openWork(id, {indep:true});
}
function flowToQuiz(){
  if (compactLesson.matches){ showLessonPage(quizPage); return; }
  var q = document.getElementById("quiz-status");
  if (q){ var sec = q.closest(".lsec"); if (sec && sec.scrollIntoView) sec.scrollIntoView({block:"start"}); var b = sec && sec.querySelector(".qopt"); if (b) b.focus(); }
}
