/* 2.0 專注學習（Gate 3）：在瀏覽器裡執行，不連網路。對應 spec/04：L01–L08。
   用法（verify.cjs）：page.evaluate(require("./flow.cjs"), {sol})，sol 是 {任務 id: 正確答案}。
   全部跑完會把存檔還原。 */
module.exports = async ({sol}) => {
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const saved = JSON.stringify(st), t = today(), yest = memAdd(t, -1);
  // 換存檔時順便關掉「連續天數」整頁畫面（每天第一次打卡會跳出來，要按「繼續」才關）
  const fresh = () => { pendingStreak = false; hideClear(); st = normalize(blank()); st.learningV2 = fq2Normalize(undefined); saveLocal(); render(); };
  const ready = (id) => { (fq2Needed([id]) || []).forEach(p => { if (p !== id) st.done[p] = yest; }); };   // 前置都完成
  const setCode = async (key, src) => {
    if (WORK[key].mode === "terminal"){
      const inp = document.getElementById("term-in");
      for (const line of src.split("\n")){ inp.value = line; inp.dispatchEvent(new KeyboardEvent("keydown", {key:"Enter", bubbles:true})); }
    } else document.getElementById("work-code").value = src;
    await liveCheckWork(); await wait(30);
  };
  const flowSteps = () => [...document.querySelectorAll(".flow-steps li")].map(l => l.className);
  try {
    /* ---------- L01 每日入口 ---------- */
    fresh();
    let c = flowTodayCta();
    ok(c.kind === "flow" && c.id && QUEST_INDEX[c.id] && /開始今日學習/.test(c.label), "沒有到期複習：主要按鈕直接開始今天建議的第一個任務（" + c.id + "）");
    const npcBtn = document.querySelector('#npc [data-act="flow-today"]');
    ok(npcBtn && npcBtn.classList.contains("big") && document.querySelectorAll('#npc .btn.big').length === 1, "首頁只有一個主要按鈕（開始今日學習），階段驗收、迷你任務是次要按鈕");
    npcBtn.click();
    ok(lessonOpen === c.id && !st.learningV2.seen[c.id], "首頁直接進入課文，尚未記成讀完");
    const input = document.querySelector("#lesson .try-input");
    if (input) input.value = "<h1>暫存</h1>";
    document.getElementById("lesson-close").click();
    ok(!flowOpen && !lessonOpen && !st.learningV2.seen[c.id], "暫停課文回到首頁，未跳過閱讀");
    document.querySelector('#npc [data-act="flow-today"]').click();
    ok(lessonOpen === c.id && (!input || document.querySelector("#lesson .try-input").value === "<h1>暫存</h1>"), "同分頁續讀保留練習草稿");
    document.querySelector('#lesson [data-act="read-next"]').click();
    ok(!lessonOpen && flowOpen === c.id && st.learningV2.seen[c.id] === t, "讀完後回到步驟頁");
    closeFlow(); fresh();
    st.quiz.d1 = yest; memSync(st, t); Object.keys(st.mem.items).forEach(k => { st.mem.items[k].nextReviewAt = t; });
    c = flowTodayCta();
    ok(c.kind === "review" && /先複習/.test(c.label), "有到期複習：先複習真的到期的題目");
    fresh();
    c = flowTodayCta();
    ok(c.kind !== "review", "沒有到期就不會出現複習（不造題數）");

    /* ---------- 首頁的下一步照今日清單（唯一來源） ---------- */
    {
      fresh();
      const first = flowTodayCta().id;
      const alt = FQ2_ORDER.filter(id => QUEST_INDEX[id] && questOpen(id) && id !== first)[0];
      const mk = (id) => planItemNorm({id, t:QUEST_INDEX[id].q.t, min:20});
      st.gpt = planBlank(); st.gpt.days = [{date:t, focus:"", co:[], items:[mk(alt)]}]; saveLocal(); render();
      c = flowTodayCta();
      ok(c.kind === "flow" && c.id === alt && c.from === "today" && curTaskId() === alt, "首頁推薦照今日清單的第一項（" + alt + "），地圖的推薦節點也是同一項");
      ok(/今日清單/.test(document.querySelector("#npc .eyebrow").textContent) && document.querySelector("#npc .hero-title").textContent === QUEST_INDEX[alt].q.t, "主卡片標題是今日清單接下來要學的內容");
      st.quiz.d1 = yest; memSync(st, t); Object.keys(st.mem.items).forEach(k => { st.mem.items[k].nextReviewAt = t; }); render();
      c = flowTodayCta();
      ok(c.kind === "review" && c.id === alt && /先複習.*再學這一課/.test(c.label) && document.querySelector("#npc .hero-title").textContent === QUEST_INDEX[alt].q.t, "有到期複習：按鈕先開複習，卡片標題仍是接下來要學的那一課");
      fresh();
      const nxt = FQ2_ORDER.filter(id => QUEST_INDEX[id] && questOpen(id) && id !== alt)[0];
      const doneIt = mk(alt); doneIt.s = "done"; doneIt.done = true;
      st.gpt = planBlank(); st.gpt.days = [{date:t, focus:"", co:[], items:[doneIt]}, {date:memAdd(t, 1), focus:"", co:[], items:[mk(nxt)]}]; saveLocal(); render();
      c = flowTodayCta();
      ok(c.kind === "flow" && c.id === nxt && c.from === "ahead" && /提前學明天的/.test(c.label), "今天的清單做完了：推薦明天的第一項");
    }

    /* ---------- 流程步驟、接續（L04） ---------- */
    fresh();
    const xp0 = stats().xp;
    openFlow("d1");
    ok(flowOpen === "d1" && !document.getElementById("flow").hidden, "打開專注學習：d1");
    const F0 = fq2FlowSteps(st, "d1", flowEnv());
    ok(F0.steps.map(x => x.k).join() === "learn,guide,quiz,practice,indep" && F0.cur === 0, "d1 的步驟：課程 → 一步步學 → 小測驗 → 練功場 → 獨立挑戰");
    const fl = document.getElementById("flow");
    ok(fl.getAttribute("role") === "dialog" && document.getElementById("flow-title") && document.querySelector('#flow [role="progressbar"][aria-valuenow]') && document.querySelector('.flow-steps [aria-current="step"]'), "對話框有標題、進度條有數值、目前步驟有 aria-current");
    ok(document.activeElement && document.activeElement.id === "flow-main" && document.querySelectorAll("#flow .btn.big").length === 1, "打開時焦點在唯一的主要按鈕上");
    document.getElementById("flow-main").click();
    ok(lessonOpen === "d1" && st.learningV2.seen.d1 === t, "第 1 步打開原本的課程，記下看過");
    closeLesson();
    ok(fq2FlowSteps(st, "d1", flowEnv()).cur === 1 && flowSteps()[0] === "ok" && document.activeElement.id === "flow-main", "關掉課程回到流程：第 1 步打勾、焦點回到主要按鈕");
    ok(st.learningV2.resume && st.learningV2.resume.q === "d1" && st.learningV2.resume.step === 1, "接續點記在 learningV2.resume（任務、步驟）");
    ok(stats().xp === xp0, "只是看課程、走流程不會多拿 XP");
    document.dispatchEvent(new KeyboardEvent("keydown", {key:"Escape"}));
    ok(!flowOpen && document.getElementById("flow").hidden, "Esc 關閉專注學習");
    const reloaded = normalize(JSON.parse(localStorage.getItem("frontend-quest-log-v1")));
    ok(reloaded.learningV2.resume.q === "d1" && reloaded.learningV2.resume.step === 1 && reloaded.learningV2.seen.d1 === t, "重新整理後接續點和看過的課程都還在");
    c = flowTodayCta();
    ok(c.kind === "flow" && c.id === "d1" && /繼續/.test(c.label) && /第 2 \/ 5 步/.test(c.label), "首頁主要按鈕變成「繼續：第一行程式碼（第 2 / 5 步）」");

    /* ---------- L05 診斷略過 ---------- */
    fresh(); ready("c1");
    openFlow("c1");
    ok(!!document.querySelector('[data-act="flow-diag"]'), "還沒學過的任務有「我學過了，先考小測驗」");
    document.querySelector('[data-act="flow-diag"]').click();
    ok(lessonOpen === "c1", "診斷：打開課程的小測驗");
    st.quiz.c1 = t; commit(stats());   // 小測驗通過（作答本身由 tests/solutions.cjs 的介面測試涵蓋）
    closeLesson();
    let F = fq2FlowSteps(st, "c1", flowEnv());
    ok(F.steps[0].skipped && F.steps[F.cur].k === "practice", "診斷通過：略過課程和示範，直接到練功場");
    ok(!st.done.c1 && levelOf("c1") < 3 && !st.accept["m1"], "診斷通過不會自動完成任務、不會升 Lv3、不碰正式驗收");
    closeFlow();

    /* ---------- L06 各題型走完流程：跟著做（Lv2）→ 獨立挑戰（Lv3） ---------- */
    const types = Object.keys(sol);
    for (const k of types){
      fresh(); ready(k); if (LESSONS[k]) st.quiz[k] = yest; else if (typeof GUIDES !== "undefined" && GUIDES[k]) st.guide[k] = yest; commit(stats());   // 前面的觀念步驟做過了
      openFlow(k);
      F = fq2FlowSteps(st, k, flowEnv());
      const mode = WORK[k].mode || "html";
      ok(F.steps[F.cur] && F.steps[F.cur].k === "practice", k + "（" + mode + "）：從練功場開始");
      document.getElementById("flow-main").click();
      await wait(mode === "vue" || mode === "story" ? 600 : 50);
      ok(workOpen === k && !workIndep, k + "：打開原本的練功場（沿用原本的檢查器）");
      const checkBtn = document.querySelector('#work-panel [data-act="check-work"]');
      const primaryColor = getComputedStyle(checkBtn).backgroundColor;
      await setCode(k, sol[k]);
      ok(!!st.work[k], k + "：正確答案通過檢查（真的跑過預覽／模擬器）");
      const resultBtn = document.querySelector('#work-result [data-act="close-work"]');
      ok(resultBtn && resultBtn.textContent.includes("查看學習成果"), k + "：通過後直接前往學習成果");
      ok(resultBtn && getComputedStyle(resultBtn).backgroundColor === primaryColor &&
        getComputedStyle(checkBtn).backgroundColor !== primaryColor, k + "：通過後主色從檢查作業移到查看學習成果");
      if (resultBtn) resultBtn.click(); else closeWork();
      F = fq2FlowSteps(st, k, flowEnv());
      ok(F.steps[F.cur] && F.steps[F.cur].k === "indep" && document.querySelector("#flow .flow-card.done"), k + "：完成頁出現，下一步是獨立挑戰");
      document.querySelector('[data-act="flow-continue"]').click();
      document.getElementById("flow-main").click();
      await wait(mode === "vue" || mode === "story" ? 600 : 50);
      const startSrc = WORK[k].mode === "terminal" ? "" : document.getElementById("work-code").value;
      ok(workOpen === k && workIndep && (WORK[k].mode === "terminal" || startSrc === (WORK[k].start || "")), k + "：獨立挑戰從起始程式碼開始");
      await setCode(k, sol[k]);
      ok(levelOf(k) >= 3 && st.learningV2.indep[k].earned === true, k + "：不看提示通過，升到「能獨立實作」");
      closeWork(); closeFlow();
    }

    /* ---------- L03 提示＝輔助，重開洗不掉；隔天再挑戰才算 ---------- */
    const A = types.find(k => (WORK[k].mode || "html") === "html") || types[0];
    fresh(); ready(A); if (LESSONS[A]) st.quiz[A] = yest; st.work[A] = {date:yest, code:""}; commit(stats());
    openWork(A, {indep:true});
    ok(document.querySelector('[data-act="work-hint"]') && /記成輔助/.test(document.querySelector('[data-act="work-hint"]').textContent), "獨立挑戰有「看提示」，按下去前就說明會記成輔助");
    document.querySelector('[data-act="work-hint"]').click();
    ok(st.learningV2.indep[A].assisted === true && st.learningV2.indep[A].hints === 1 && /策略/.test(document.getElementById("work-hints").textContent), "看了第 1 層（策略）：這次記成輔助");
    document.querySelector('[data-act="work-hint"]').click(); document.querySelector('[data-act="work-hint"]').click(); document.querySelector('[data-act="work-hint"]').click();
    ok(st.learningV2.indep[A].hints === 4 && !document.querySelector('[data-act="work-hint"]') && /觀念/.test(document.getElementById("work-hints").textContent) && /步驟/.test(document.getElementById("work-hints").textContent), "提示依序：策略 → 觀念 → 步驟 → 完整示範");
    closeWork();
    openWork(A, {indep:true});
    ok(st.learningV2.indep[A].assisted === true && st.learningV2.indep[A].n === 1 && /用了輔助/.test(document.getElementById("indep-note").textContent), "關掉再打開同一天的挑戰：還是同一次、輔助紀錄還在");
    const reload2 = normalize(JSON.parse(localStorage.getItem("frontend-quest-log-v1")));
    ok(reload2.learningV2.indep[A].assisted === true && reload2.learningV2.indep[A].hints === 4, "重新整理（讀回存檔）也洗不掉");
    await setCode(A, sol[A]);
    ok(levelOf(A) < 3 && st.learningV2.indep[A].earned === false && st.learningV2.indep[A].passed === t, "用了提示後通過：記成輔助完成，不升 Lv3");
    closeWork();
    openWork(A, {indep:true});
    await setCode(A, sol[A]);
    ok(levelOf(A) < 3 && st.learningV2.indep[A].n === 2 && st.learningV2.indep[A].assisted === true, "同一天看完提示馬上重來一次：還是輔助，不升 Lv3");
    closeWork();
    st.learningV2.indep[A].date = yest; st.learningV2.indep[A].passed = yest; saveLocal();   // 換成隔天
    openWork(A, {indep:true});
    ok(st.learningV2.indep[A].n === 3 && st.learningV2.indep[A].assisted === false, "隔天是新的一次挑戰");
    await setCode(A, sol[A]);
    ok(levelOf(A) >= 3, "隔天不看提示通過：升到「能獨立實作」");
    closeWork();

    /* 挑戰期間切去看課程、一步步學、一般練功場＝輔助 */
    const B = types.find(k => LESSONS[k] && k !== A) || types[1];
    fresh(); ready(B); if (LESSONS[B]) st.quiz[B] = yest; st.work[B] = {date:yest, code:""}; commit(stats());
    openWork(B, {indep:true}); closeWork();
    openLesson(B); closeLesson();
    ok(st.learningV2.indep[B].assisted === true && st.learningV2.indep[B].by === "課程", "獨立挑戰中途打開同一個任務的課程：這次記成輔助（原因：課程）");
    fresh(); ready(B); if (LESSONS[B]) st.quiz[B] = yest; st.work[B] = {date:yest, code:""}; commit(stats());
    openWork(B); closeWork();
    ok(!st.learningV2.indep[B], "沒有進行中的挑戰時看課程或練功場，不會留下輔助紀錄");
    openFlow(B);
    st.learningV2.indep = fq2IndepAssist(Object.assign({}, st, {learningV2:Object.assign({}, st.learningV2, {indep:fq2IndepStart(st, B, t)})}), B, t, "提示", 1); saveLocal(); renderFlow();
    ok(/用了輔助/.test(document.getElementById("flow-panel").textContent) && new RegExp(md(memAdd(t, 1))).test(document.getElementById("flow-panel").textContent), "流程畫面說明這次已用輔助、哪天可以再挑戰");
    closeFlow();

    /* ---------- 階段驗收的綜合挑戰（沿用 Boss） ---------- */
    fresh();
    openFlowCp();
    const cpText = document.getElementById("flow-panel").textContent;
    ok(/CSS／樣式系統/.test(cpText) && /Vue 元件閱讀/.test(cpText) && /DS 綜合實作/.test(cpText) && document.querySelectorAll('[data-act="flow-boss"]').length === 4, "階段能力驗收：三個驗收、四個 Boss 挑戰（CSS 兩個、Vue 一個、DS 一個）");
    ok(/待確認/.test(cpText) && /不是公司正式驗收/.test(cpText), "目標日沒確認顯示「待確認」；說明不是公司正式驗收");
    openWork("boss-lv6", {indep:true, cp:true});
    ok(workIndep && !document.querySelector("#work-panel details.cheat") && document.querySelector('[data-act="work-hint"]'), "Boss 綜合挑戰：不顯示小抄，可以看提示（會記成輔助）");
    recordWorkPass("boss-lv6", WORK["boss-lv6"].start || "x");
    ok(fq2CpRecord(st, "fq2-cp-ds").challenge && fq2CpRecord(st, "fq2-cp-ds").challenge.assisted === false && fq2Checkpoints(st, fq2LiveEnv())[2].challenge, "DS：不看提示通過 Boss → 綜合挑戰記錄下來");
    closeWork();
    openWork("boss-lv2", {indep:true, cp:true}); recordWorkPass("boss-lv2", "x"); closeWork();
    ok(!fq2CpRecord(st, "fq2-cp-css").challenge && fq2ChallengeLeft(st, "fq2-cp-css").join() === "boss-lv3", "CSS 要 lv2、lv3 兩個 Boss 都過才算");
    openWork("boss-lv3", {indep:true, cp:true}); document.querySelector('[data-act="work-hint"]').click(); recordWorkPass("boss-lv3", "x"); closeWork();
    ok(!fq2CpRecord(st, "fq2-cp-css").challenge, "看了提示通過的 Boss 不算綜合挑戰");
    ok(/明天再挑戰/.test(document.getElementById("flow-panel").textContent), "驗收頁顯示「今天用了提示，明天再挑戰」");
    closeFlow();

    /* ---------- L08 完成一個單元就可以結束，打卡 ---------- */
    const C = types.find(k => LESSONS[k]) || types[0];
    fresh(); ready(C); if (LESSONS[C]) st.quiz[C] = t; commit(stats());
    ok(fq2FlowSteps(st, C, flowEnv()).steps[fq2FlowSteps(st, C, flowEnv()).cur].k === "practice", "（前提）" + C + " 小測驗已通過，下一步是練功場");
    const before = stats();
    openFlow(C); document.getElementById("flow-main").click(); await wait(400);
    await setCode(C, sol[C]); closeWork();
    const doneText = (document.querySelector("#flow .flow-card.done") || {}).textContent || "";
    ok(st.done[C] && stats().todayActive && /任務完成/.test(doneText) && /今天先到這裡/.test(doneText), "完成一個任務：完成頁顯示成果、今天打卡，可以直接結束（不用學滿時間）");
    ok(/下次複習/.test(doneText) || !LESSONS[C], "完成頁顯示下次複習日（記憶殿堂排的）");
    ok(stats().xp - before.xp === QUEST_INDEX[C].q.xp, "XP 只加任務本身的（" + QUEST_INDEX[C].q.xp + "），流程不另外發");
    const actions = [...document.querySelectorAll("#flow .done .flow-cta button")];
    ok(actions.length === 4 && actions.every(b => b.querySelector("svg[aria-hidden=true]") && b.offsetHeight >= 44 && getComputedStyle(b).backgroundColor !== "rgba(0, 0, 0, 0)"), "任務成果的每個操作都有圖示、按鈕底色和足夠的點擊高度");
    const meter = document.querySelector("#flow .xpbar"), fill = meter.querySelector("b");
    const fraction = +meter.getAttribute("aria-valuenow") / +meter.getAttribute("aria-valuemax");
    ok(fill.offsetHeight > 0 && fill.offsetWidth > 0 && Math.abs(fill.offsetWidth / meter.clientWidth - fraction) < 0.015, "完成頁的進度條有實際高度與寬度，比例符合無障礙數值");
    ok(document.querySelectorAll("#flow .earned-xp").length === 1 && document.querySelector("#flow .finish-bit"), "成果顯示一次任務 XP 和 Bit 插圖");
    const xp1 = stats().xp; renderFlow();
    document.querySelector('#flow [data-act="flow-report"]').click();
    ok(!flowOpen && dlgState && dlgState.t === "report" && document.querySelector(".rp-earned").textContent.includes(flowTitle(C)), "從完成頁直接回報，帶入已完成的任務");
    closeDlg(); openFlow(C); closeFlow();
    ok(stats().xp === xp1, "重開完成頁不會重領獎勵");
    ok(!st.learningV2.resume || st.learningV2.resume.q !== C || fq2FlowSteps(st, C, flowEnv()).cur >= 0, "接續點只留給還沒走完的任務");

    /* ---------- 外部教材照樣能打開 ---------- */
    const ext = Object.keys(QUEST_INDEX).filter(id => QUEST_INDEX[id].q.link);
    fresh(); ext.forEach(id => ready(id));
    ok(ext.length > 0 && ext.every(id => { openFlow(id); const a = document.querySelector('#flow-panel a[href="' + QUEST_INDEX[id].q.link + '"]'); closeFlow(); return !!a; }), "有外部教材的 " + ext.length + " 個任務，在專注學習裡都能直接打開教材連結");

    /* ---------- 依前置解鎖（Gate 1 確認的規則接上） ---------- */
    fresh();
    ok(questOpen("j1") && !questOpen("v1"), "沒有前置的 j1 直接能做；v1 要先完成 j1");
    openFlow("v1");
    ok(!flowOpen, "前置沒完成的任務打不開流程，會說缺哪個前置");
    st.done.j1 = t;
    ok(questOpen("v1"), "j1 完成後 v1 就能做");
  } catch (e){
    ok(false, "流程測試中斷：" + (e && e.stack || e));
  } finally {
    if (workOpen) closeWork(); if (lessonOpen) closeLesson(); if (guideOpen) closeGuide(); if (flowOpen) closeFlow();
    st = normalize(JSON.parse(saved)); saveLocal(); render();
  }
  return out;
};
