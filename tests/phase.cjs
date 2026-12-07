/* 自主學習階段（三層時間管理）：課程總表、實務頁、計畫匯入（phases 選填）、提示詞、教練快照（在瀏覽器裡執行，回傳 [[ok, 說明], ...]） */
module.exports = async () => {
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const saved = JSON.stringify(st), t = today(), tm = memAdd(t, 1);
  const click = (sel) => { const b = document.querySelector(sel); if (!b) throw new Error("找不到 " + sel); b.click(); };
  const change = (id, v) => { const el = document.getElementById(id); if (!el) throw new Error("找不到 #" + id); el.value = v; el.dispatchEvent(new Event("change", {bubbles:true})); };
  const wrap = (o) => "說明…\n```json\n" + JSON.stringify(o) + "\n```";
  const box = () => document.getElementById("dlg-box");
  const msBefore = JSON.stringify(MILESTONES);

  /* ---------- 舊存檔：沒有 learningPhases，其他資料不動 ---------- */
  const old = {v:5, done:{d1:"2026-12-01"}, quiz:{d1:"2026-12-01"}, level:{d1:{lv:4, date:"2026-12-02"}}, wrong:{"d1:0":{first:"2026-12-01", n:1, step:0, due:"2026-12-02"}},
    accept:{m1:{date:"2026-12-03", mentor:"王", note:""}}, coTrain:{items:{"m2-op":{s:"wait"}}, hist:[]}};
  const up = normalize(JSON.parse(JSON.stringify(old)));
  ok(Array.isArray(up.learningPhases) && up.learningPhases.length === 0 && up.v === SAVE_VER, "沒有 learningPhases 的存檔：載入後是空陣列，存檔版本不變");
  ok(up.done.d1 && up.quiz.d1 && up.level.d1.lv === 4 && up.wrong["d1:0"] && up.accept.m1.mentor === "王" && up.coTrain.items["m2-op"].s === "wait", "任務、學習狀態、錯題、公司驗收、公司訓練資料都保留");
  ok(typeof blank().learningPhases === "object" && blank().learningPhases.length === 0, "新存檔沒有任何寫死的階段或日期");

  /* ---------- 課程總表：公司驗收、學習目標兩欄 ---------- */
  /* 從乾淨的進度開始（結束時還原）：驗收必要任務都還沒完成 */
  st.done = {}; st.quiz = {}; st.work = {}; st.accept = {}; st.coTrain = coTrainBlank();
  st.learningPhases = []; st.gpt = null; saveLocal(); render(); setView("company");
  const co = () => document.getElementById("company");
  const th = [...co().querySelectorAll("#course-table thead th")].map(x => x.textContent);
  ok(th.indexOf("公司驗收") >= 0 && th.indexOf("學習目標") >= 0 && th.indexOf("驗收") < 0, "課程總表的「驗收」改名「公司驗收」，新增「學習目標」欄");
  ok(co().querySelectorAll("#course-table .co-table tbody tr").length >= 68 && /未排入階段/.test(co().querySelector("#course-table").textContent), "還沒有階段：學習目標顯示「未排入階段」");
  ok(co().querySelectorAll("#course-table .pri-P0").length && co().querySelectorAll("#course-table .pri-P1").length && co().querySelectorAll("#course-table .pri-P2").length, "保留 P0、P1、P2 優先級");
  const crit = gptCritical();
  ok(crit.d5 && crit.d1 && metaOf("d5").pri !== "P0" && co().querySelector("#course-table .tag.crit"), "P1／P2 是驗收必要任務的前置時標「驗收前置」（例如 d5 是 h2 的前置）");
  ok(/還沒有學習階段/.test(co().querySelector("#phases").textContent) && /三層時間管理/.test(co().querySelector("#phases").textContent), "實務頁有「自主學習階段」區塊，說明三層時間管理");

  /* ---------- 排程優先順序：驗收前置跟 P0 一樣優先，而且排在依賴它的任務前面 ---------- */
  const oq = gptOpenQuests(999);
  const firstP1 = oq.findIndex(id => metaOf(id).pri !== "P0" && !crit[id]);
  ok(oq.slice(0, firstP1 < 0 ? oq.length : firstP1).every(id => metaOf(id).pri === "P0" || crit[id]), "可以做的任務：P0 和驗收前置排在第一層");
  ok(oq.every((id, i) => metaOf(id).pre.every(p => oq.indexOf(p) < 0 || oq.indexOf(p) < i)), "前置一定排在依賴它的任務前面");

  /* ---------- 提示詞 ---------- */
  gptUI.mode = "day"; gptUI.start = tm;
  let p = gptPrompt();
  ok(/自主學習階段/.test(p) && /還沒有學習階段/.test(p) && /phases/.test(p) && /驗收前置/.test(p), "提示詞有自主學習階段、驗收前置，並說明可以在 JSON 加 phases");
  ok(/不用把所有課程都塞在公司驗收前/.test(p) && /必要能力不能從階段裡拿掉/.test(p) && /不是公司驗收失敗/.test(p), "提示詞寫明：不強制塞在 12/29 前、不能移除驗收必要能力、逾期不是驗收失敗");

  /* ---------- 匯入：只有 phases（days 空陣列） ---------- */
  const phReply = wrap({mode:"day", note:"先排階段", days:[], phases:[
    {id:"ph1", name:"CSS 打底", questIds:["d4", "d5", "c1"], startDate:t, targetDate:memAdd(t, 6), criteria:["能用 DevTools 找出盒模型問題"], status:"active", milestoneIds:["m3"], why:"先補前置"},
    {id:"ph2", name:"Vue 元件", questIds:["j1", "v1", "zz99"], startDate:memAdd(t, 7), targetDate:memAdd(t, 14), status:"passed"}]});
  const pr = gptParse(phReply);
  ok(pr.plan && pr.plan.days.length === 0 && pr.plan.phases.length === 2, "只有 phases、沒有每天計畫的 JSON 也能讀");
  ok(gptParse(wrap({note:"x"})).err && /days/.test(gptParse(wrap({note:"x"})).err), "沒有 days 也沒有 phases：照舊說明錯誤");
  const nBk = listBackups().length, doneBefore = JSON.stringify(st.done);
  gptOpen("plan", t); gptUI.reply = phReply; click('[data-act="gpt-import"]');
  ok(!st.learningPhases.length && /學習階段的變更/.test(box().textContent) && /新增階段/.test(box().textContent) && /更新 2 個學習階段/.test(box().textContent), "先預覽階段的變更，還沒存");
  ok(/zz99/.test(box().textContent) && /已通過」要在網站上/.test(box().textContent), "不存在的任務 id、AI 教練標成已通過都會提醒");
  click('[data-act="gpt-confirm"]');
  const ph1 = () => st.learningPhases.find(x => x.id === "ph1"), ph2 = () => st.learningPhases.find(x => x.id === "ph2");
  ok(st.learningPhases.length === 2 && ph1().targetDate === memAdd(t, 6) && ph1().status === "active" && ph1().criteria[0] === "能用 DevTools 找出盒模型問題" && ph1().milestoneIds.join() === "m3", "確認後存進 learningPhases：日期、狀態、能力驗收條件、關聯里程碑");
  ok(ph2().status === "planned" && ph2().questIds.join() === "j1,v1", "AI 教練不能直接標已通過；不存在的任務 id 拿掉");
  ok(ph1().dateHistory.some(h => h.field === "targetDate" && h.by === "coach" && h.reason === "先補前置"), "階段日期的設定留在調整歷史");
  ok(!st.gpt && JSON.stringify(st.done) === doneBefore && JSON.stringify(MILESTONES) === msBefore, "只更新階段：每天的計畫、任務進度、公司驗收日期都不動");
  ok(listBackups().length >= Math.min(nBk + 1, BACKUP_MAX) && JSON.parse(localStorage.getItem("frontend-quest-log-v1")).learningPhases.length === 2, "匯入前自動備份，存檔裡有 learningPhases");

  /* ---------- 滾動調整：同時匯入每天的計畫和階段日期 ---------- */
  const both = wrap({mode:"day", note:"延後一點", days:[{date:tm, items:[{id:"", t:"到期複習", min:10, k:"review"}, {id:"d4", t:"讀 d4", min:30, k:"new"}]}],
    phases:[{id:"ph1", targetDate:memAdd(t, 9), why:"實際速度比預估慢"}, {id:"ph1", targetDate:memAdd(t, 20)}]});
  gptOpen("plan", tm); gptUI.reply = both; click('[data-act="gpt-import"]');
  ok(/確認匯入 1 天、更新 1 個學習階段/.test(box().textContent) && /出現兩次/.test(box().textContent), "每天的計畫和階段可以一起匯入；同一個階段寫兩次只用第一次");
  click('[data-act="gpt-confirm"]');
  ok(planFind(st.gpt, tm).items.length === 2 && ph1().targetDate === memAdd(t, 9) && ph1().dateHistory[0].from === memAdd(t, 6) && ph1().dateHistory[0].reason === "實際速度比預估慢", "目標日延後：保留舊日期到新日期的歷史和原因");
  ok(ph1().name === "CSS 打底" && ph1().criteria.length === 1 && ph1().status === "active", "沒寫到的欄位保留");

  /* ---------- 舊格式：沒有 phases，階段不會被動到 ---------- */
  const phSnap = JSON.stringify(st.learningPhases);
  gptOpen("plan", tm); gptUI.reply = wrap({note:"舊格式", days:[{date:tm, items:[{id:"", t:"整理筆記", min:15}]}]}); click('[data-act="gpt-import"]');
  ok(/確認匯入 1 天/.test(box().textContent) && !/學習階段的變更/.test(box().textContent), "舊版每日計畫（沒有 phases）照樣匯入");
  click('[data-act="gpt-confirm"]'); closeDlg();
  ok(JSON.stringify(st.learningPhases) === phSnap && planFind(st.gpt, tm).items.some(x => x.t === "整理筆記"), "舊格式匯入不會改到學習階段");

  /* ---------- 不能移除公司驗收必要能力 ---------- */
  gptOpen("plan", tm); gptUI.reply = wrap({days:[], phases:[{id:"ph1", questIds:["c1"]}]}); click('[data-act="gpt-import"]');
  click('[data-act="gpt-confirm"]'); closeDlg();
  ok(ph1().questIds.indexOf("d5") >= 0 && ph1().questIds.indexOf("d4") >= 0, "AI 教練拿掉驗收必要任務（d4、d5）：保留在階段裡");

  /* ---------- 課程總表：學習目標、篩選、分組 ---------- */
  render(); setView("company");
  const rowOf = (id) => [...co().querySelectorAll("#course-table tr")].find(tr => tr.querySelector('[data-q="' + id + '"]'));
  ok(rowOf("d5") && rowOf("d5").textContent.includes(md(memAdd(t, 9))) && rowOf("d5").textContent.includes("CSS 打底"), "學習目標欄顯示所屬階段和目標日期");
  change("co-phase", "ph1");
  const ids = [...co().querySelectorAll("#course-table .co-table tbody tr [data-act=quest]")].map(b => b.getAttribute("data-q"));
  ok(ids.length === ph1().questIds.length && ids.every(id => ph1().questIds.indexOf(id) >= 0), "可以只看某個學習階段的任務");
  change("co-group", "phase");
  ok(/CSS 打底（目標/.test(co().querySelector("#course-table").textContent) && !/Vue 元件（目標/.test(co().querySelector("#course-table").textContent), "依學習階段分組（加上篩選只顯示那一組）");
  change("co-phase", "all");
  ok(/Vue 元件（目標/.test(co().querySelector("#course-table").textContent) && /未排入階段（/.test(co().querySelector("#course-table").textContent), "分組顯示全部階段和「未排入階段」");
  change("co-group", "pri");

  /* ---------- 階段目標超過：提示重新評估，不認定公司驗收失敗 ---------- */
  st.learningPhases.push(phaseNorm({id:"late", name:"過期階段", questIds:["d6"], startDate:memAdd(t, -10), targetDate:memAdd(t, -2), status:"active"}));
  commit(stats()); setView("company");
  const lateCard = document.getElementById("phase-late");
  ok(lateCard && /已經過了/.test(lateCard.textContent) && /不代表/.test(lateCard.textContent) && /公司驗收失敗/.test(lateCard.textContent), "階段目標已過：提示重新評估，寫明不代表公司驗收失敗");
  ok(rowOf("d6") && /請重新評估/.test(rowOf("d6").textContent) && !Object.keys(st.accept).some(k => st.accept[k] === false), "課程總表的學習目標標「請重新評估」，公司驗收紀錄不受影響");
  ok(/已過/.test(gptPrompt()) && /重新評估/.test(gptPrompt()), "提示詞把逾期的階段交給 AI 教練重新評估");

  /* ---------- 自己在網站上編輯 ---------- */
  const fv = (n, k, v) => { document.getElementById("ph-" + n + "-" + k).value = v; };
  fv("target", "late", memAdd(t, 5)); fv("why", "late", "跟 Mentor 討論後延後"); fv("status", "late", "review");
  click('[data-act="phase-save"][data-p="late"]');
  const late = () => st.learningPhases.find(x => x.id === "late");
  ok(late().targetDate === memAdd(t, 5) && late().status === "review" && late().dateHistory[0].by === "self" && late().dateHistory[0].reason === "跟 Mentor 討論後延後", "可以自己改日期和狀態（待驗收），一樣留歷史");
  fv("done", "late", t); fv("status", "late", "passed");
  click('[data-act="phase-save"][data-p="late"]');
  ok(late().status === "passed" && late().completedDate === t, "自己記錄實際完成日期和「已通過」");
  fv("q", "ph1", "c1");
  click('[data-act="phase-save"][data-p="ph1"]');
  ok(ph1().questIds.indexOf("d5") >= 0 && /必要能力/.test(document.getElementById("ph-fb-ph1").textContent), "自己改也不能把驗收必要任務移出所有階段");
  fv("name", "ph1", "看 https://example.com");
  click('[data-act="phase-save"][data-p="ph1"]');
  ok(ph1().name === "CSS 打底" && /網址/.test(document.getElementById("ph-fb-ph1").textContent), "隱私檢查：名稱或條件有網址不能存");
  fv("id", "new", "mentor1"); fv("name", "new", "等 Mentor 的實務"); fv("status", "new", "mentor"); fv("q", "new", "h1");
  click('[data-act="phase-save"][data-p="new"]');
  ok(st.learningPhases.find(x => x.id === "mentor1").status === "mentor", "可以自己新增階段（等待 Mentor）");
  click('[data-act="phase-del"][data-p="mentor1"]');
  ok(st.learningPhases.find(x => x.id === "mentor1") && /再按一次/.test(co().textContent), "刪除要按兩次");
  click('[data-act="phase-del"][data-p="mentor1"]');
  ok(!st.learningPhases.find(x => x.id === "mentor1") && /刪除學習階段/.test(listBackups()[0].note), "刪除前自動備份");

  /* ---------- 任務視窗和首頁 ---------- */
  openQuest("d5");
  ok(/學習目標/.test(box().textContent) && /驗收前置/.test(box().textContent) && /對應驗收/.test(box().textContent), "任務視窗顯示學習目標、驗收前置，公司驗收照舊");
  closeDlg(); setView("map");
  ok(/學習目標/.test(document.getElementById("gptplan").textContent) && /公司驗收/.test(document.getElementById("gptplan").textContent), "首頁卡片分開顯示公司驗收和學習目標");

  /* ---------- 教練快照 ---------- */
  const snap = coachSnapshot(), lp = snap.learningPhases;
  ok(lp && lp.phases.length === st.learningPhases.length && lp.statusLabels.mentor === "等待 Mentor" && lp.speedFactor && lp.reviewMinutesPerDay >= 0, "快照有完整的 learningPhases（狀態名稱、實際速度、複習分鐘）");
  const sp = lp.phases.find(x => x.id === "ph1");
  ok(sp.questIds.length && sp.targetDate && sp.startDate && sp.criteria.length && sp.milestoneDates.m3 === MS_INDEX.m3.date && sp.dateHistory.length >= 2 && sp.progress.total === sp.questIds.length && sp.load, "每個階段：任務、日期、條件、關聯里程碑日期、調整歷史、進度、份量");
  ok(Array.isArray(lp.criticalPrerequisites) && lp.criticalPrerequisites.indexOf("d5") >= 0 && Array.isArray(lp.unassignedRequired) && Array.isArray(lp.warnings), "快照有驗收前置、未排入階段的必要任務、提醒");
  ok(snap.quests.find(q => q.id === "d5").phase === "ph1" && snap.quests.find(q => q.id === "d5").criticalPre === 1, "任務清單標出所屬階段和驗收前置");
  ok(snap.planSchema.properties.phases && snap.planSchema.properties.phases.items.properties.targetDate && snap.planSchema.properties.phases.items.properties.status.enum.indexOf("passed") < 0, "planSchema 有選填的 phases（AI 教練不能設成已通過）");
  ok(/"phases"/.test(snap.planFormat) && snap.planFormatNote && snap.rules.some(r => /learningPhases/.test(r)), "planFormat、規則都更新");
  const ex = JSON.parse(snap.planFormat.replace("day|week", "day"));
  ok(Array.isArray(ex.phases) && gptParse("```json\n" + JSON.stringify(Object.assign(ex, {days:[Object.assign(ex.days[0], {date:t})]})) + "\n```").plan.phases.length === 1, "照 planFormat 寫的計畫（含 phases）可以讀");
  ok(/learningPhases/.test(coachProjectInstructions()) && /learningPhases/.test(coachDotInstructions()), "教練和 Dot 的指示都提到學習階段");
  const b = coachBuild();
  ok(!b.leaks.length && b.bytes <= COACH_MAX_BYTES, "快照沒有外流、大小在上限內（" + Math.round(b.bytes / 1024) + " KB）");
  window.__phaseCoachCase = {json:b.json};

  st = normalize(JSON.parse(saved)); saveLocal(); render();
  return out;
};
