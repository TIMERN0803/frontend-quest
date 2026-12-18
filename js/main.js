/* 主程式：處理所有按鈕點擊（事件委派）、雲端存檔，最後啟動遊戲。這個檔案要最後載入。 */
"use strict";

/* ---------- Actions ---------- */
/* 2.0 自動排程：只有開啟（learningV2.auto）時才把今天的建議寫進計畫；建議沒變（指紋相同）就不動。
   已開始、有紀錄、計時中的項目和手動／GPT 匯入的項目都保留。回傳有沒有改 */
function fq2AutoTick(){
  if (typeof fq2Propose !== "function" || !st.learningV2 || st.learningV2.auto !== true) return false;
  var now = today(), P = fq2Propose(st, fq2LiveEnv()), sc = st.learningV2.sched;
  if (sc && sc.date === now && sc.fp === P.fp) return false;
  var r = fq2PlanApply(st.gpt, st.tmr, P, new Date().toISOString(), sc && sc.date === now ? sc.auto : []);
  st.learningV2.sched = {date:now, fp:P.fp, auto:r.auto};
  if (r.changed){ st.gpt = r.plan; st.tmr = r.tmr; }
  return true;
}
/* 假日另外設定的分鐘數只屬於目前的存檔（行事曆、統計用 dailyBudget 時才看得到） */
dailyWkHook = function(daily){ var b = typeof st !== "undefined" && st && daily === st.daily && st.learningV2 && st.learningV2.budget; return b && b.wk != null ? b.wk : null; };
/* 全程規劃：自動排程開著時，明天到最後一個驗收日的每一天也排好；每次有進度變化就從頭重排（滾動調整）。
   只換上次自動排、還沒開始的項目；你自己或 AI 排的、已開始的都保留。結果沒變（指紋相同）就不動。回傳有沒有改存檔 */
function fq2RoadTick(){
  if (typeof fq2Roadmap !== "function" || !st.learningV2 || st.learningV2.auto !== true) return false;
  var now = today(), rd = st.learningV2.road, keys = rd && rd.keys ? rd.keys : {};
  var R = fq2Roadmap(st, fq2LiveEnv(), {autoKeys:keys});
  if (rd && rd.date === now && rd.fp === R.fp) return false;
  var r = fq2RoadApply(st.gpt, st.tmr, R, keys, new Date().toISOString());
  st.learningV2.road = {date:now, fp:R.fp, keys:r.keys};
  if (r.changed){ st.gpt = r.plan; st.tmr = r.tmr; }
  return true;
}
function commit(before){
  memSync(st, today());   // 新通過的小測驗加入複習排程、重算熟練度
  fq2AutoTick();
  if (typeof gptAutoSync === "function") gptAutoSync();   // 計畫項目依實際進度自動更新
  fq2RoadTick();   // 全程規劃依最新進度滾動重排
  st.updatedAt = Date.now();
  saveLocal(); scheduleRemote();
  if (typeof coachSchedule === "function") coachSchedule();   // AI 教練快照（有開、有登入才會發布）
  var after = stats();
  if (!before.todayActive && after.todayActive) queueStreak();
  var b0 = earnedBadges(before), b1 = earnedBadges(after);
  var fresh = BADGES.filter(function(b){ return b1[b.id] && !b0[b.id]; });
  render();
  return fresh;
}

document.addEventListener("click", function(e){
  var el = e.target.closest("[data-act]");
  // 點視窗外面的暗色區域不會關閉課程、程式實作和任務視窗，避免誤觸；要關閉請按「關閉」或 X（鍵盤可按 Esc）。
  if (!el){ if (e.target && e.target.id === "clear") hideClear(); return; }
  if (el.disabled) return;
  var act = el.getAttribute("data-act");
  var before = stats();
  if (act === "toggle"){
    var id = el.getAttribute("data-q"), info = QUEST_INDEX[id];
    if (!info || !questOpen(id)) return;
    if (st.done[id]) { if (stageState(info.stage) !== "open" && !isCompany(id)) return; delete st.done[id]; commit(before); toast("已取消完成：" + esc(info.q.t)); return; }
    if (needsQuiz(id)) { if (lessonOpen !== id) openLesson(id); toast("先讀課程、通過小測驗，再回來完成任務"); return; }
    if (WORK[id] && !st.work[id]) { if (workOpen !== id) openWork(id); toast("先在程式實作通過檢查，再完成任務"); return; }
    st.done[id] = today();
    var fresh = commit(before);
    queueTrail(id);
    var msg = '<span class="x">+'+info.q.xp+' XP</span> '+esc(info.q.t);
    if (!before.todayActive) msg += " · 今天打卡成功";
    if (info.q.gate !== false && stageReady(info.stage) && stageState(info.stage) === "open") msg += " · 階段挑戰開放了！";
    if (fresh.length) msg += " · 獲得徽章「"+esc(fresh[0].n)+"」";
    sfx("quest");
    toast(msg);
  } else if (act === "boss"){
    var i = +el.getAttribute("data-s"), sg = STAGES[i];
    if (stageState(i) !== "open" || !stageReady(i)) return;
    if (WORK[bossWorkKey(i)] && !st.work[bossWorkKey(i)]) { openWork(bossWorkKey(i)); return; }
    var inp = document.getElementById("boss-link-"+i);
    var link = inp ? inp.value.trim().slice(0, 300) : "";
    st.bosses[sg.id] = {date: today(), link: link};
    if (i+1 < STAGES.length) selected = i+1;
    var fresh2 = commit(before);
    var m = '<span class="x">+'+sg.boss.xp+' XP</span> 完成階段挑戰「'+esc(sg.boss.t)+'」';
    m += (i+1 < STAGES.length) ? " · 解鎖 Lv"+(i+1)+" "+esc(STAGES[i+1].name) : " · 恭喜畢業！";
    if (fresh2.length) m += " · 獲得徽章「"+esc(fresh2[0].n)+"」";
    sfx("boss");
    closeDlg();
    toast(m);
    showClear(i);
  } else if (act === "select" || act === "enter"){
    selected = +el.getAttribute("data-s"); pathLevel = levelOfStage(selected); renderStages(); renderAdventure(); setView("adventure");
  } else if (act === "locate-task"){
    toggleLevels(false);
    pathLevel = null; renderStages(); renderAdventure();
    var current = document.querySelector('#path [aria-current="step"]');
    if (current){ current.focus(); current.scrollIntoView({block:"center"}); }
    else document.getElementById("stage-picker").focus();
  } else if (act === "pick-level"){
    toggleLevels(document.getElementById("all-levels").hidden);
  } else if (act === "level"){
    toggleLevels(false);
    document.getElementById("stage-picker").focus();
    pathLevel = Math.max(0, Math.min(FQ2_LEVELS.length-1, +el.getAttribute("data-l"))); renderStages(); renderAdventure();
    var ph = document.getElementById("adv-head"); if (ph && ph.scrollIntoView) ph.scrollIntoView({block:"nearest"});
  } else if (act === "region"){
    pathLevel = Math.max(0, Math.min(FQ2_LEVELS.length-1, pathLevelIdx() + (+el.getAttribute("data-d")))); renderStages(); renderAdventure();
    var rb = document.querySelector('#adv-head [data-d="'+el.getAttribute("data-d")+'"]'); if (rb && !rb.disabled) rb.focus(); else document.querySelector("#adv-head button:not(:disabled)").focus();
  } else if (act === "v2-auto"){
    if (typeof fq2Normalize !== "function") return;
    if (!st.learningV2) st.learningV2 = fq2Normalize(undefined);   // 2.0 之前的存檔還沒有這個欄位
    var on = el.getAttribute("data-v") === "on";
    if (st.learningV2.auto === on) return;
    st.learningV2.auto = on;
    if (!on){ st.learningV2.sched = null; st.learningV2.road = null; }   // 關掉後重新打開時，從頭判斷要排什麼
    commit(before);
    toast(on ? "已開啟自動排程：今天和到驗收前的每一天都排好了，每天會依進度重排" : "已關閉自動排程：計畫不再自動更動，已排的項目都保留");
  } else if (act === "v2-weekend"){
    if (typeof fq2Normalize !== "function") return;
    var wv = el.getAttribute("data-v"), wday = el.getAttribute("data-d") === "sun" ? "sun" : "sat";
    if (!st.learningV2) st.learningV2 = fq2Normalize(undefined);
    var W = weekendNow();
    W[wday] = wv === "free" ? 0 : (DAILY_WK_OPTS.indexOf(+wv) >= 0 ? +wv : null);
    st.daily.weekend = W.sat === 0 && W.sun === 0 ? "free" : "plan";   // 舊版網站看得懂：有一天要學習就是「照平日時間排」
    st.learningV2.budget = Object.assign({}, st.learningV2.budget, {wk:W});
    commit(before);
    toast((wday === "sat" ? "週六" : "週日") + (W[wday] === 0 ? "不排學習" : "學習 " + (W[wday] || st.daily.min) + " 分鐘") + (autoSchedOn() ? "，已經重新排好" : ""));
  } else if (act === "budget-jump"){
    setView("menu");
    var gs = document.querySelector('#budget-set [data-act="daily-min"][aria-pressed="true"]') || document.querySelector("#budget-set button"); if (gs) gs.focus();
  } else if (act === "me-ref"){
    /* 「我的」裡的參考資料：課程總表在時程 › 驗收的最下面，學習規則在設定的最下面 */
    var k = el.getAttribute("data-k");
    setView(k === "table" ? "company" : "menu");
    revealArea(k === "table" ? "course-table-h" : "rules-h");
  } else if (act === "assess-tab"){
    showAssessment(el.getAttribute("aria-controls"));
  } else if (act === "training-edit"){
    revealArea(el.dataset.target);
  } else if (act === "view"){
    if (el.getAttribute("data-v") === "adventure" && view !== "adventure"){ pathLevel = null; renderStages(); renderAdventure(); }
    setView(el.getAttribute("data-v"), false, !!el.closest("#nav-m"));
    if (el.dataset.target) revealArea(el.dataset.target);
  } else if (act === "quest"){
    var qid = el.getAttribute("data-q"); if (QUEST_INDEX[qid]) selected = QUEST_INDEX[qid].stage;
    openQuest(qid);
  } else if (act === "bossdlg"){
    openBoss(+el.getAttribute("data-s"));
  } else if (act === "guide"){
    openGuide(el.getAttribute("data-q"));
  } else if (act === "close-guide"){
    closeGuide();
  } else if (act === "guide-next"){
    if (guideOpen && guideStep < GUIDES[guideOpen].steps.length - 1){ guideStep++; renderGuide(); }
  } else if (act === "guide-prev"){
    if (guideOpen && guideStep > 0){ guideStep--; renderGuide(); }
  } else if (act === "guide-hint"){
    var gs = GUIDES[guideOpen].steps[guideStep], gh = document.getElementById("g-hint");
    if (gh && gh.getAttribute("data-shown") && gs.answer){
      if (gs.kind === "code"){ var gc = document.getElementById("g-code"); gc.value = gs.answer; updateCode(); gh.innerHTML = "已經幫你填上答案，對照看看哪裡不一樣。"; }
      else if (gs.kind === "term") gh.innerHTML = "依序輸入：" + gs.answer.split("\n").map(function(c){ return fmt("`" + c + "`"); }).join(" → ");
      else gh.innerHTML = "答案是：" + fmt("`" + gs.answer + "`");
    } else if (gh) gh.innerHTML = "提示：" + fmt(gs.hint);
    if (gh) gh.setAttribute("data-shown", "1");
    if (gs.answer) el.textContent = "還是不會？看答案";
  } else if (act === "guide-play"){
    playOption(+el.getAttribute("data-i"));
  } else if (act === "guide-pick"){
    var ps = GUIDES[guideOpen].steps[guideStep], pi = +el.getAttribute("data-i");
    if (pi === ps.a){
      guideSolved[guideStep] = true; sfx("correct");
      el.classList.add("ok");
      Array.prototype.forEach.call(el.parentNode.querySelectorAll(".qopt"), function(b){ b.disabled = true; });
      revealPredict();
    } else {
      el.classList.add("bad"); el.disabled = true; sfx("wrong");
      document.getElementById("g-fb").innerHTML = '<p class="hint">' + fmt(ps.retry || "不太對，再想想看。") + '</p>';
    }
  } else if (act === "guide-finish"){
    var gid = guideOpen;
    if (!st.guide[gid]){ st.guide[gid] = today(); commit(before); toast('<span class="x">+'+GUIDE_XP+' XP</span> 完成一步步學：'+esc(GUIDES[gid].title)); }
    closeGuide();
    if (lessonOpen) closeLesson();
    if (WORK[gid] && questOpen(gid) && !workOpen && !(typeof flowOpen !== "undefined" && flowOpen)) openWork(gid);   // 從程式實作或專注學習打開的：回到原本的地方
  } else if (act === "work"){
    openWork(el.getAttribute("data-k"));
  } else if (act === "close-work"){
    closeWork();
  } else if (act === "reset-work"){
    var wk = workOpen; if (!wk) return;
    try { localStorage.removeItem(draftKey(wk)); } catch(err){}
    clearTimeout(liveTimer);
    if (WORK[wk].mode === "terminal"){ termHist = []; termCursor = 0; termState = termNew(WORK[wk].scenario); renderTerm(); }
    else { var ta2 = document.getElementById("work-code"); ta2.value = WORK[wk].start || ""; var wmd = WORK[wk].mode; if (!wmd || wmd === "vue" || wmd === "story") paintWork(ta2.value); }
    workResults = null; renderWorkResult();
  } else if (act === "pv-width"){
    workPvW = +el.getAttribute("data-w");
    Array.prototype.forEach.call(document.querySelectorAll('[data-act="pv-width"]'), function(b){ b.setAttribute("aria-pressed", String(b === el)); });
    paintWork(workSource());
  } else if (act === "pr-submit"){
    var pid = el.getAttribute("data-q"), pin = document.getElementById("pr-" + pid), purl = pin ? pin.value.trim() : "";
    if (!/^https?:\/\/\S+$/.test(purl)){ toast("請貼上完整的 PR 網址（https:// 開頭）"); if (pin) pin.focus(); return; }
    st.pr[pid] = {url: purl.slice(0, 300), date: today()};
    var pAuto = tryAutoQuest(pid), pBoss = -1, psi = QUEST_INDEX[pid].stage;
    if (pAuto && tryAutoBoss(psi)){ pBoss = psi; if (psi + 1 < STAGES.length) selected = psi + 1; }
    var pf = commit(before);
    if (pAuto || pBoss >= 0) announceAuto(pid, pAuto, pBoss, pf, "");
    else { sfx("correct"); toast("PR 已提交！" + (!st.work[pid] ? "在程式實作完成模擬練習後，任務會自動完成" : (needsQuiz(pid) ? "通過課程測驗後，任務會自動完成" : ""))); }
  } else if (act === "copy-work"){
    var cw = workSource();
    var copied = function(){ toast("已複製，可以貼到留言裡問我"); };
    try {
      navigator.clipboard.writeText(cw).then(copied, function(){ var ta3 = document.getElementById("work-code"); if (ta3){ ta3.focus(); ta3.select(); } toast("請按 Ctrl+C（Mac 按 Cmd+C）複製已選取的程式碼"); });
    } catch(err){ var ta4 = document.getElementById("work-code"); if (ta4){ ta4.focus(); ta4.select(); } toast("請按 Ctrl+C（Mac 按 Cmd+C）複製已選取的程式碼"); }
  } else if (act === "ai-work"){
    askClaude();
  } else if (act === "ask-claude-web"){
    askClaudeWeb();
  } else if (act === "check-work"){
    var ck = workOpen; if (!ck) return;
    try { localStorage.setItem(draftKey(ck), workSource()); } catch(err){}
    clearTimeout(liveTimer);
    liveCheckWork(true).then(function(){
      if (workResults && !workResults.every(function(r){ return r.ok; })) sfx("wrong");
      var wr = document.getElementById("work-result"); if (wr) wr.scrollIntoView({block:"nearest"});
    });
  } else if (act === "skip-test"){
    if (dlgState && dlgState.t === "skip"){ dlgState = {t:"skip", id:el.getAttribute("data-s"), ans:{}}; renderDlg(); }
    else openSkipTest(el.getAttribute("data-s"));
  } else if (act === "skip-pick"){
    if (!dlgState || dlgState.t !== "skip") return;
    var sqi = +el.getAttribute("data-qi"), soi = +el.getAttribute("data-oi"), sT = SKIP_TESTS[dlgState.id];
    if (dlgState.ans.hasOwnProperty(sqi)) return;
    dlgState.ans[sqi] = soi; sfx(soi === sT.qs[sqi].a ? "correct" : "wrong");
    var allRight = Object.keys(dlgState.ans).length === sT.qs.length && sT.qs.every(function(q, k){ return dlgState.ans[k] === q.a; });
    if (allRight && !st.skip[dlgState.id]){ var sb = stats(); st.skip[dlgState.id] = today(); commit(sb); sfx("boss"); }
    renderDlg();
    var sfb = document.querySelectorAll("#dlg-box .qitem")[sqi]; if (sfb) { var nb = document.querySelectorAll("#dlg-box .qitem")[sqi+1] || document.querySelector("#dlg-box .skip-end"); if (nb) nb.scrollIntoView({block:"nearest"}); }
  } else if (act === "skip-go"){
    closeDlg(); selected = +el.getAttribute("data-s"); pathLevel = levelOfStage(selected); renderStages(); renderAdventure(); setView("adventure");
  } else if (act === "close-dlg"){
    closeDlg();
  } else if (act === "chest"){
    var tinfo = todayInfo();
    if (!tinfo.ready || tinfo.opened) return;
    st.chest[today()] = true;
    var fc = commit(before);
    var chest = document.querySelector("#daily .chest.opened");
    chest.classList.add("opening");
    setTimeout(function(){ chest.classList.remove("opening"); }, 700);
    rewardBurst(chest);
    sfx("boss");
    toast('<span class="x">+'+CHEST_XP+' XP</span> 打開每日寶箱！'+(fc.length ? " · 獲得徽章「"+esc(fc[0].n)+"」" : ""));
  } else if (act === "mini"){
    if (before.todayActive) return;
    st.mini[today()] = true;
    var fresh3 = commit(before);
    sfx("mini");
    toast('<span class="x">+'+MINI_XP+' XP</span> 迷你任務完成，連續天數保住了'+(fresh3.length ? " · 獲得徽章「"+esc(fresh3[0].n)+"」" : ""));
  } else if (act === "music"){
    toggleMusic();
  } else if (act === "sound-set"){
    setSound(el.getAttribute("data-v") === "on");
    Array.prototype.forEach.call(document.querySelectorAll(".sound-ask"), function(x){ x.remove(); });
    toast(soundOn ? "已開啟音效與震動，可在設定關閉" : "保持靜音，可在設定開啟");
    if (soundOn) sfx("correct");
  } else if (act === "sound"){
    setSound(!soundOn); sfx("correct");
  } else if (act === "clear-close"){
    hideClear();
  } else if (act === "lesson"){
    openLesson(el.getAttribute("data-q"));
  } else if (act === "close-lesson"){
    closeLesson();
  } else if (act === "try-reset"){
    var tid = el.getAttribute("data-q"), ta = document.getElementById("try-"+tid);
    if (ta && LESSONS[tid].tr){ ta.value = LESSONS[tid].tr.code; paintAny(document.getElementById("try-pv"), ta.value, trOpts(LESSONS[tid])).then(updateTryGoals); }
  } else if (act === "answer"){
    var lid = lessonOpen; if (!lid) return;
    var qi = +el.getAttribute("data-qi"), oi = +el.getAttribute("data-oi"), item = LESSONS[lid].quiz[qi];
    if (quizSession.ok[qi]) return;
    var fb = document.getElementById("qfb-"+qi);
    if (oi === item.a){
      quizSession.ok[qi] = 1;
      el.classList.add("ok");
      Array.prototype.forEach.call(el.parentNode.querySelectorAll(".qopt"), function(b){ b.disabled = true; });
      /* 連對：一次就答對才算，答錯或看了提示就重新算 */
      quizSession.combo = quizSession.bad[qi] || quizSession.hint[qi] ? 0 : (quizSession.combo || 0) + 1;
      if (typeof flowQuiz === "object" && flowOpen === lid){ flowQuiz.n++; if (quizSession.combo) flowQuiz.ok++; }
      fb.className = "qfb ok"; fb.innerHTML = bitArt("yes", "answer-bit") + comboChip(quizSession.combo) + "答對了！" + fmt(item.why) + soundAskHTML();
      quizHintRender(qi);
      sfx(quizSession.combo >= 3 ? "combo" : "correct"); buzz(15);
      if (Object.keys(quizSession.ok).length === LESSONS[lid].quiz.length && !st.quiz[lid]){
        st.quiz[lid] = today();
        var qAuto = tryAutoQuest(lid), qBoss = -1, qsi = QUEST_INDEX[lid].stage;
        if (qAuto && tryAutoBoss(qsi)){ qBoss = qsi; if (qsi + 1 < STAGES.length) selected = qsi + 1; }
        var fq = commit(before);
        var nc = (LESSONS[lid].cards||[]).length;
        if (qAuto || qBoss >= 0) announceAuto(lid, qAuto, qBoss, fq, "");
        else toast('<span class="x">+'+QUIZ_XP+' XP</span> 測驗通過'+(nc ? "，收集到 "+nc+" 張知識卡" : "")+(WORK[lid] && !st.work[lid] ? " · 程式實作合格後，任務會自動完成" : "")+(before.todayActive ? "" : " · 今天打卡成功")+(fq.length ? " · 獲得徽章「"+esc(fq[0].n)+"」" : ""));
      } else refreshLesson();
    } else {
      el.classList.add("bad"); el.disabled = true;
      (quizSession.bad[qi] = quizSession.bad[qi] || {})[oi] = 1;
      var more = (quizSession.hint[qi] || 0) < quizLadder(qi).length;
      quizSession.combo = 0;
      fb.className = "qfb bad"; fb.innerHTML = bitArt("think", "answer-bit") + "不太對，再想想看。" + (more ? "下面多給你一段提示。" : "") + "這一題已收進錯題本，明天會再複習一次。" + soundAskHTML();
      if (more) quizHint(qi, true);
      noteWrong(lid, qi); memNoteQuizWrong(lid, qi, oi); commit(before);
      sfx("wrong"); buzz([30, 40, 30]);
    }
    if (compactLesson.matches && lessonOpen){
      showLessonPage(quizPage + qi, true);
      fb.scrollIntoView({block:"nearest"});
    }
  } else if (act === "quiz-hint"){
    if (lessonOpen) quizHint(+el.getAttribute("data-qi"));
  } else if (act === "quiz-goto"){
    if (lessonOpen) quizGoto(+el.getAttribute("data-qi"), +el.getAttribute("data-bi"));
  } else if (act === "quiz-back"){
    if (lessonOpen) quizBack(+el.getAttribute("data-qi"));
  } else if (act === "reset"){
    resetArmed = true; renderReset();
  } else if (act === "reset-no"){
    resetArmed = false; renderReset();
  } else if (act === "reset-yes"){
    backupRaw(JSON.stringify(st), "重設進度之前的自動備份");
    unblockSave();   // 使用者明確選擇重新開始：讀不出來的原始存檔仍然留在 CORRUPT_KEY
    memUI.drafts = {}; memUI.q = memUI.note = "";
    resetArmed = false; st = blank(); st.updatedAt = Date.now(); st.resetAt = st.updatedAt; selected = null;   // resetAt：另一台裝置重設以前的紀錄不會被合併回來
    saveLocal(); scheduleRemote(); render(); toast("進度已清除，從第一個階段重新開始");
  }
});

/* ---------- Cloud save (per-viewer, private) ---------- */
var docRef = null, docState = "cloud", writing = false, pending = false, writeTimer = null, slowTimer = null;
function setSync(s){
  var el = document.getElementById("sync");
  el.setAttribute("data-s", s);
  document.getElementById("sync-text").textContent = {
    local:"進度存在這個瀏覽器", connecting:"正在連線到你的帳號…", cloud:"進度已同步到你的帳號",
    slow:"暫時連不上雲端，進度先存在這個瀏覽器", error:"雲端存檔失敗，進度先存在這個瀏覽器",
    code:"進度已用同步代碼同步", badcode:"同步代碼沒有權限（請確認代碼或 Firebase 規則），進度先存在這個瀏覽器",
    google:"進度已同步到你的 Google 帳號", signedout:"Google 帳號沒有登入，進度先存在這個瀏覽器",
    badgoogle:"Google 帳號沒有寫入權限（請在 Firebase 加上 users 規則），進度先存在這個瀏覽器"
  }[s] || "";
}
function scheduleRemote(){
  if (!docRef) return;
  clearTimeout(writeTimer);
  writeTimer = setTimeout(flush, 700);
}
function flush(){
  if (!docRef || saveBlocked) return;   // 本機存檔讀不出來時不上傳，避免空白進度蓋掉雲端
  if (writing){ pending = true; return; }
  writing = true;
  var okState = docState;
  docRef.set({state: JSON.parse(JSON.stringify(st))}).then(function(){
    setSync(okState);
  }, function(err){
    if (err && err.code === "invalid_argument"){ docRef = null; setSync("local"); }
    else if (err && err.code === "permission-denied"){ docRef = null; setSync(okState === "google" ? "badgoogle" : "badcode"); }
    else setSync("error");
  }).then(function(){
    writing = false;
    if (pending){ pending = false; flush(); }
  });
}
function initCloud(){
  if (onClaude()){ initClaudeCloud(); return; }
  if (docRef) return;
  if (fbReturn || fbMode() === "google"){ initGoogleCloud(); return; }
  var code = fbCode(); if (!code) return;
  setSync("connecting");
  fbDocRef(code).then(function(ref){ attachCloud(ref, "code"); }, function(){ setSync("slow"); });
}
/* Google 帳號同步：先處理跳轉回來的登入，等登入狀態確定，再接上 users/{uid} */
function initGoogleCloud(){
  setSync("connecting");
  fbFinishReturn().then(function(){
    if (fbMode() !== "google"){ renderCloudCard(); initCloud(); return; }   // 登入失敗或只是 AI 教練登入：照原本的方式
    return fbAuth().then(function(M){ return M.ready.then(function(){ return fbUser; }); }).then(function(u){
      renderCloudCard();
      if (!u){ setSync("signedout"); return; }
      return fbMergeFirst(u.uid).then(function(){ return fbDocRef(u.uid, "users"); }).then(function(ref){ if (!docRef) attachCloud(ref, "google"); });
    });
  }).catch(function(){ setSync("slow"); });
}
function initClaudeCloud(){
  setSync("connecting");
  Promise.all([window.claude.use("db"), window.claude.use("user")]).then(function(r){
    var db = r[0], user = r[1];
    if (!db || !user) { setSync("local"); return; }
    return user.id().then(function(uid){
      if (!uid) { setSync("local"); return; }
      var ref;
      try { ref = db.doc("data/users/" + uid + "/progress"); } catch(e){ setSync("local"); return; }
      attachCloud(ref, "cloud");
    });
  }).catch(function(){ setSync("local"); });
}
/* 接上雲端文件（claude.ai 帳號或 Firebase 同步代碼都走這裡）：比 updatedAt，新的贏 */
function attachCloud(ref, okState){
  docRef = ref; docState = okState;
  slowTimer = setTimeout(function(){ setSync("slow"); }, 10000);
  var first = true;
  docRef.onSnapshot(function(snap){
    if (!snap.metadata.fromCache){ clearTimeout(slowTimer); }
    if (snap.metadata.hasPendingWrites) return;
    var remote = snap.exists ? normalize((snap.data()||{}).state) : null;
    if (remote && saveBlocked && hasProgress(remote)){
      unblockSave(); toast("本機存檔讀不出來，已改用雲端的進度（原始內容另外保留）");
      st = remote; memSync(st, today()); saveLocal(); if (sweepAutoComplete()) scheduleRemote(); render();
    } else if (remote && !saveBlocked){
      /* 跨裝置合併（D07 選項 A）：兩份不一樣時，學習紀錄取聯集、設定用比較新的；見 state.js mergeStates */
      var M = mergeStates(st, remote), remoteNewer = remote.updatedAt > st.updatedAt;
      if (!M.changed.remote){
        if (remoteNewer){ st = remote; memSync(st, today()); saveLocal(); if (sweepAutoComplete()) scheduleRemote(); render(); }
        else if (M.changed.local){   // 這台存檔時間比較新（例如一打開就自動存檔），但少了雲端的紀錄：補上，設定留這台的，再送上去
          st = M.state; st.updatedAt = Date.now(); memSync(st, today()); saveLocal(); sweepAutoComplete(); setTimeout(flush, 0); render();
        }
      } else if (!M.changed.local){
        if (first || remoteNewer){ if (remoteNewer) st.updatedAt = Date.now(); saveLocal(); setTimeout(flush, 0); }   // 本機已經包含雲端的全部：把本機這份送上去
      } else {
        backupRaw(JSON.stringify(st), "合併另一台裝置的進度之前的本機備份");
        var got = M.add.local, kept = lostByRemote(M.state, remote) ? M.add.remote : 0;
        st = M.state; st.updatedAt = Date.now(); memSync(st, today()); saveLocal(); sweepAutoComplete(); setTimeout(flush, 0); render();   // 合併結果馬上送上去，另一台才拿得到
        if (got || kept) toast("已合併另一台裝置的進度" + (got ? "：帶進 " + got + " 筆紀錄" : "") + (kept ? (got ? "，" : "：") + "保留這台的 " + kept + " 筆" : "") + "。合併前的進度已自動備份，到「設定 → 存檔備份」可以還原", 12000);
      }
    } else if (first && !snap.metadata.fromCache && hasProgress(st) && !remote){
      setTimeout(flush, 0);
    }
    if (!snap.metadata.fromCache){ first = false; setSync(okState); }
  }, function(err){
    clearTimeout(slowTimer); docRef = null;
    setSync(err && err.code === "permission-denied" ? (okState === "google" ? "badgoogle" : "badcode") : "local");
  });
}

sweepAutoComplete();
if (memSync(st, today()) | fq2AutoTick() | gptAutoSync() | fq2RoadTick()) saveLocal();
render();
if (saveBlocked) toast("本機存檔讀不出來，已暫停存檔（原始內容另外保留）。請到選單「存檔備份」還原");
if (typeof coachInit === "function") coachInit();
setView(validView(location.hash.slice(1)) ? location.hash.slice(1) : "world", true);
renderSoundBtn();
document.getElementById("music-vol").value = Math.round(musicVol * 100);
document.getElementById("music-vol").addEventListener("input", function(e){ setMusicVol((+e.target.value) / 100); });
renderMusicUI();
armMusic();
initCloud();

document.querySelectorAll(".me-links button").forEach(function(btn){
  var icon = btn.dataset.k === "table" ? ICON.book : btn.dataset.k === "rules" ? ICON.report : ICON.gear;
  btn.insertAdjacentHTML("afterbegin", icon);
});
document.querySelector("#view-menu .heading button").insertAdjacentHTML("afterbegin", ICON.prev);

/* PWA：放在一般網站（https 或本機）時註冊離線快取；claude.ai 裡不註冊 */
(function(){
  try {
    if (!("serviceWorker" in navigator) || onClaude()) return;
    if (!(location.protocol === "https:" || location.hostname === "localhost")) return;
    if (/claude\.(ai|site)|claudeusercontent/.test(location.hostname)) return;
    window.addEventListener("load", function(){ navigator.serviceWorker.register("sw.js").catch(function(){}); });
  } catch(e){}
})();

function showAssessment(id){
  document.querySelectorAll('[data-act="assess-tab"]').forEach(function(btn){
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    panel.hidden = panel.id !== id;
    btn.setAttribute("aria-pressed", String(!panel.hidden));
  });
}

// 跨頁捷徑先展開所屬區塊，讓觸控和鍵盤使用者到達同一位置。
function revealArea(id){
  var target = document.getElementById(id);
  if (!target) return;
  var panel = target.closest("#company, #cp-list");
  if (panel) showAssessment(panel.id);
  for (var node = target; node; node = node.parentElement){
    if (node.tagName === "DETAILS") node.open = true;
  }
  target.focus({preventScroll:true});
  var anchor = target.closest(".ms-items > li, .ms") || target;
  anchor.scrollIntoView({block:"start", behavior:"instant"});
}
