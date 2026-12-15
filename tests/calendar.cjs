/* 行事曆、實際學習紀錄、計時器、學習統計、公司訓練的彈性管理、教練快照的新欄位（在瀏覽器裡執行，回傳 [[ok, 說明], ...]） */
module.exports = async () => {
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const saved = JSON.stringify(st), t = today(), tm = memAdd(t, 1);
  const click = (sel) => { const b = document.querySelector(sel); if (!b) throw new Error("找不到 " + sel); b.click(); };
  const change = (id, v) => { const el = document.getElementById(id); if (!el) throw new Error("找不到 #" + id); el.value = v; el.dispatchEvent(new Event("change", {bubbles:true})); };
  const box = () => document.getElementById("dlg-box");

  /* ---------- 舊存檔（v4）升級：資料一筆都不少 ---------- */
  const v4 = {v:4, done:{d1:"2026-12-01"}, daily:{min:60, slot:"pm", weekend:"plan", over:{[t]:30}},
    coLog:{"2026-12-05":{did:"盤點元件", ev:["c8"], at:"x"}},
    gpt:{v:2, at:"2026-12-05", start:"2026-12-05", note:"n", week:{start:"2026-12-05", note:"w"}, hist:[{at:"2026-12-05", mode:"week", from:"2026-12-05", to:"2026-12-11", n:7}],
      days:[{date:"2026-12-05", actual:50, note:"心得", items:[{id:"d1", t:"舊項目", min:20, s:"done", done:true}, {id:"", t:"卡住", min:10, s:"stuck", done:false}]}]}};
  const up = normalize(JSON.parse(JSON.stringify(v4)));
  ok(up.v === SAVE_VER && SAVE_VER === 5 && up.done.d1 && up.coLog["2026-12-05"].did === "盤點元件", "v4 存檔升級成 v5：任務和公司紀錄都保留");
  ok(up.daily.min === 60 && up.daily.slot === "pm" && up.daily.weekend === "plan" && up.daily.over[t] === 30 && up.daily.buf === DAILY_BUF_DEFAULT, "原本的每日時間設定保留，補上預設緩衝");
  const ud = up.gpt.days[0];
  ok(ud.actual === 50 && ud.note === "心得" && ud.items[0].s === "done" && ud.items[1].s === "stuck" && up.gpt.hist.length === 1 && up.gpt.week.note === "w", "計畫、實際時間、心得、狀態和匯入紀錄都保留");
  ok(up.coTrain && Object.keys(up.coTrain.items).length === 0 && up.tmr === null, "公司訓練執行狀態從「尚未安排」開始，不會自動改任何驗收");

  /* ---------- 匯入新格式（含 k）與舊格式 ---------- */
  st.gpt = null; st.coTrain = coTrainBlank(); st.tmr = null; st.daily = dailyBlank(); saveLocal();
  const reply = "```json\n" + JSON.stringify({mode:"week", note:"x", days:[{date:t, items:[{id:"", t:"到期複習", min:10, k:"review"}, {id:"", t:"讀課程", min:30}]}, {date:tm, items:[{id:"", t:"練功場", min:40, k:"practice"}]}]}) + "\n```";
  const pr = gptParse(reply);
  ok(pr.plan.days[0].items[0].k === "review" && !("k" in pr.plan.days[0].items[1]), "匯入的 JSON 可以帶類型 k（不帶也可以）");
  st.gpt = planMerge(null, gptCheck(pr.plan), {mode:"week", note:"x", ts:gptStamp()}, t); commit(stats());
  ok(planFind(st.gpt, t).orig.length === 2, "匯入時記下原計畫");

  /* ---------- 行事曆：週、月、日 ---------- */
  gptOpen("cal");
  ok(box().querySelector(".cal-week") && /時間預算/.test(box().textContent) && /剩餘/.test(box().textContent), "行事曆預設週檢視，顯示每週時間預算、已安排和剩餘時間");
  click('[data-act="cal-v"][data-v="month"]');
  ok(box().querySelectorAll(".cal-cell").length >= 28 && box().querySelector(".cal-cell.is-today"), "月檢視");
  click('.cal-cell.is-today');
  ok(document.getElementById("cal-min") && document.getElementById("cal-buf") && document.getElementById("cal-slot") && document.getElementById("cal-time"), "日檢視可以調整那天的可用時間、時段、開始時間和緩衝");
  change("cal-buf", "20");
  ok(st.daily.bufOver[t] === 20 && dailyBudget(st.daily, t).plan === dailyBudget(st.daily, t).min - 20, "單日緩衝會存下來，可排時間跟著變");
  change("cal-time", "06:40"); change("cal-slot", "flex");
  ok(st.daily.timeOver[t] === "06:40" && st.daily.slotOver[t] === "flex", "單日的開始時間和時段");
  click('[data-act="cal-reset-day"]');
  ok(!st.daily.bufOver[t] && !st.daily.timeOver[t] && !st.daily.slotOver[t], "可以改回預設");

  /* ---------- 學習紀錄：手動補登 ---------- */
  click('[data-act="cal-edit"][data-i="1"]');
  ok(document.getElementById("ce-act") && document.getElementById("ce-sr") && document.getElementById("ce-dif") && document.getElementById("ce-quiz"), "每個項目可以記錄實際時間、開始結束、狀態、難度、成果、卡關原因和備註");
  document.getElementById("ce-t0").value = "07:05"; document.getElementById("ce-t1").value = "07:50";
  document.getElementById("ce-s").value = "stuck"; document.getElementById("ce-sr").value = "concept"; document.getElementById("ce-dif").value = "4";
  document.getElementById("ce-quiz").value = "fail"; document.getElementById("ce-memo").value = "flex 還不熟"; document.getElementById("ce-min").value = "35";
  click('[data-act="cal-it-save"]');
  let it = planFind(st.gpt, t).items[1];
  ok(it.act === 45 && it.t0 === "07:05" && it.t1 === "07:50" && it.s === "stuck" && it.sr === "concept" && it.dif === 4 && it.quiz === "fail" && it.memo, "只填開始和結束時間，實際分鐘自動算");
  ok(it.min === 35 && it.m0 === 30 && st.gpt.rev.some(r => r.op === "min"), "改預計時間會留原本的分鐘數和修改紀錄");
  click('[data-act="cal-edit"][data-i="1"]');
  document.getElementById("ce-act").value = "999";
  click('[data-act="cal-it-save"]');
  ok(/0–600/.test(box().textContent) && planFind(st.gpt, t).items[1].act === 45, "實際時間不合理時不存");
  click('[data-act="cal-edit"][data-i="1"]');

  /* ---------- 滾動式調整：移到別天 ---------- */
  click('[data-act="cal-edit"][data-i="1"]');
  document.getElementById("ce-to").value = memAdd(t, 2);
  click('[data-act="cal-move"]');
  it = planFind(st.gpt, t).items[1];
  ok(it.moved === memAdd(t, 2) && it.act === 45 && planFind(st.gpt, memAdd(t, 2)).items[0].from === t, "移到別天：原本那筆和實際時間都留著，新的那天多一筆");
  ok(/修改紀錄/.test(box().textContent) && /原計畫/.test(box().textContent), "日檢視顯示原計畫和修改紀錄");
  document.querySelector(".cal-day-add").open = true;
  document.getElementById("cal-add-t").value = "補複習"; document.getElementById("cal-add-min").value = "15";
  click('[data-act="cal-add"]');
  ok(planFind(st.gpt, t).items.some(x => x.t === "補複習" && x.add), "手動新增項目");
  closeDlg();

  /* ---------- 計時器 ---------- */
  const card = document.getElementById("gptplan");
  ok(card.querySelector('[data-act="view"][data-v="plan"]'), "今日清單卡片有到「時程」的連結");
  setView("calendar");
  ok(!!document.querySelector("#sched-body .cal-nav") && document.getElementById("view-company").hidden, "行事曆直接放在「時程 › 行事曆」，不用打開視窗");
  gptOpen("cal");
  ok(!document.querySelector("#sched-body .cal-nav") && document.querySelectorAll(".cal-nav").length === 1, "學習計畫視窗開著時，頁面上的行事曆先清掉（輸入欄位 id 不會重複）");
  closeDlg();
  ok(!!document.querySelector("#sched-body .cal-nav"), "關掉視窗後，頁面上的行事曆回來");
  setView("badges");
  ok(/學習統計/.test(document.getElementById("view-badges").textContent) && document.getElementById("me-stats").textContent.length > 20, "統計放在「我的」頁");
  setView("world");
  card.querySelector('[data-act="tmr-start"]').click();
  ok(st.tmr && st.tmr.date === t && document.querySelector('#gptplan [data-act="tmr-stop"]'), "可以開始計時（選用）");
  ok(!document.querySelector('#gptplan [data-act="tmr-start"]'), "一次只計時一個項目");
  st.tmr.start -= 12 * 60000;
  const ti = st.tmr.i;
  click('#gptplan [data-act="tmr-stop"]');
  const tit = planFind(st.gpt, t).items[ti];
  ok(!st.tmr && tit.act === 12 && tit.t0 && tit.t1 && tit.s === "doing", "停止計時會把分鐘加到實際時間，狀態改成進行中");
  card.querySelector('[data-act="tmr-start"]').click(); st.tmr.start -= 5 * 3600e3;
  const li = st.tmr.i, la = planFind(st.gpt, t).items[li].act;
  click('#gptplan [data-act="tmr-stop"]');
  ok(!st.tmr && planFind(st.gpt, t).items[li].act === la, "計時超過 4 小時不自動記錄（請手動補登）");

  /* ---------- 學習統計 ---------- */
  gptOpen("stats");
  const sx = box().textContent;
  ok(/預計/.test(sx) && /實際/.test(sx) && /計畫完成率/.test(sx) && /各知識領域的時間/.test(sx) && /新知識、複習、實作/.test(sx) && /沒完成的原因/.test(sx) && /知識熟練度變化/.test(sx), "統計有預計 vs 實際、完成率、知識領域、新知識／複習／實作、未完成原因、熟練度變化");
  ok(/公司訓練（分開統計）/.test(sx) && /個人學習/.test(sx), "公司訓練與個人學習分開統計");
  click('[data-act="st-v"][data-v="month"]'); ok(/年 .* 月/.test(box().querySelector(".cal-label").textContent), "可以切換每月統計");
  click('[data-act="st-v"][data-v="day"]'); click('[data-act="st-step"][data-n="-1"]'); ok(box().querySelector(".cal-label").textContent.includes(gptMd(memAdd(t, -1))), "可以切換每日統計、往前看");
  closeDlg();

  /* ---------- 每日回報：公司訓練分鐘數 ---------- */
  rpOpen(t);
  ok(document.getElementById("rp-min") && /各項目記錄的實際時間合計/.test(box().textContent), "每日回報可以填公司訓練分鐘數，並顯示項目實際時間合計");
  const duration = () => document.getElementById("rp-duration-text").textContent;
  const originalTime = document.getElementById("rp-actual").value;
  ok(!document.getElementById("rp-duration").open && duration().includes("分鐘"), "時間摘要預設收合");
  document.getElementById("rp-duration").open = true;
  click('[data-act="rp-time"][data-v="15"]');
  click('[data-act="rp-time"][data-v=""]');
  ok(duration() === "計時合計 " + planItemsActual(planFind(gptPlan(),t)) + " 分鐘" && dlgState.f.actual === "", "可恢復採用項目合計，不固定覆寫分鐘");
  document.getElementById("rp-actual").value = originalTime;
  document.getElementById("rp-actual").dispatchEvent(new Event("input", {bubbles:true}));
  document.getElementById("rp-min").value = "300"; document.getElementById("rp-min").dispatchEvent(new Event("input", {bubbles:true}));
  click('[data-act="rp-save"]');
  ok(st.coLog[t] && st.coLog[t].min === 300 && coStats(st.coLog, t, t).min === 300, "公司訓練時間存在 公司訓練紀錄，不算進個人學習時間");
  ok(planStats(st.gpt, t, t, {today:t}).act === planDayActual(planFind(st.gpt, t)), "個人學習時間不含公司訓練");

  /* ---------- 公司訓練的彈性管理 ---------- */
  setView("company");
  const before = MILESTONES.map(m => m.date).join();
  ok(document.getElementById("ct-s-m1-git") && document.getElementById("ct-plan-m1-git") && document.getElementById("ct-act-m1-git") && document.getElementById("ct-note-m1-git"), "實務頁每個驗收項目有執行狀態、預計執行日期、實際執行日期和 Mentor 安排備註");
  change("ct-s-m1-git", "wait");
  change("ct-plan-m1-git", "2026-12-20");
  change("ct-note-m1-git", "Git 實機等 Mentor 排時間");
  const r = coTrainRec(st.coTrain, "m1-git");
  ok(r.s === "wait" && r.plan === "2026-12-20" && r.note && st.coTrain.hist.length >= 2, "狀態、預計日期、備註都存下來，狀態變更留紀錄");
  change("ct-note-m1-git", "看 https://git.example/pr/1");
  ok(coTrainRec(st.coTrain, "m1-git").note === "Git 實機等 Mentor 排時間", "備註有網址之類的內容不會存");
  ok(MILESTONES.map(m => m.date).join() === before && !st.accept.m1, "公司原定驗收日期和正式驗收紀錄都沒有被改");
  ok(/原定驗收 2026\/12\/03（不變）/.test(document.getElementById("company").textContent), "畫面同時顯示原定驗收日（不變）、執行狀態和正式驗收狀態");
  if (t > "2026-12-03") ok(/原定 12\/03 驗收已過、尚未安排/.test(document.getElementById("company").textContent), "驗收日已過但尚未安排：保留原定日期並提示確認時程與驗收風險");
  const blk = gptBlocked();
  ok(blk.h6 && blk.g5 && gptOpenQuests(999).indexOf("g5") < 0 && gptTaskList().must.indexOf("h6") < 0, "等待 Mentor 的實務任務不會自動轉入個人學習");
  gptUI.mode = "day"; gptUI.start = tm;
  const p = gptPrompt();
  ok(/公司訓練的實際執行狀態/.test(p) && /等待 Mentor 安排的公司實務：.*h6/.test(p) && /不要排進個人學習/.test(p), "提示詞告訴 GPT 哪些公司實務在等 Mentor、不要排進個人學習");
  ok(/時間預算/.test(p) && /緩衝/.test(p) && /最近 7 天的實際學習紀錄/.test(p), "提示詞帶入每週時間預算、緩衝和最近的實際學習紀錄");
  const chk = gptCheck({unknown:[], days:[{date:tm, co:[], items:[{id:"h6", t:"Git", min:20, s:"todo", done:false}]}]});
  ok(chk.warns.some(w => /等待 Mentor/.test(w)), "匯入時排到等待 Mentor 的公司實務會提醒");

  /* ---------- 教練快照與 Dot ---------- */
  st.coach.co = false;
  let b = coachBuild(), sn = JSON.parse(b.json);
  ok(!b.leaks.length && b.bytes <= COACH_MAX_BYTES, "快照沒有外流、大小在上限內（" + Math.round(b.bytes / 1024) + " KB）");
  const ci = sn.companyTraining.items.find(x => x.id === "m1-git");
  ok(ci.status === "wait" && ci.plannedDate === "2026-12-20" && ci.dueDate === "2026-12-03" && ci.official === 0 && sn.companyTraining.blockedQuests.h6, "快照有公司訓練的執行狀態、Mentor 安排日期、原定驗收日和正式驗收");
  ok(ci.mentorNote && !/Git 實機/.test(ci.mentorNote), "沒打開「包含公司紀錄文字」時，Mentor 備註文字不放");
  st.coach.co = true; sn = JSON.parse(coachBuild().json);
  ok(sn.companyTraining.items.find(x => x.id === "m1-git").mentorNote === "Git 實機等 Mentor 排時間", "打開後才放 Mentor 安排備註");
  st.coach.co = false;
  const sd = sn.plan.days.find(d => d.date === t), si = sd.items.find(x => x.act === 45);
  ok(si && si.sr === "concept" && si.moved && si.t0 && sd.orig && sd.budget && sd.budget.buf != null, "快照有每個項目的實際學習紀錄、移動紀錄、原計畫和每天的時間預算");
  ok(sn.plan.revisions.length && sn.calendar.weeks.length === 3 && sn.preferences.next14[0].plan != null, "快照有修改紀錄、每週時間預算和每天的緩衝");
  ok(sn.learningStats.thisWeek.B && sn.learningStats.thisWeek.A.minutes >= 300 && sn.learningStats.thisMonth, "快照有每日、每週、每月學習統計，公司訓練與個人學習分開");
  ok(sn.roles && /規劃/.test(sn.roles.coach) && /追蹤/.test(sn.roles.dot) && /跨專案/.test(sn.roles.dot), "快照寫明分工：教練規劃教學，Dot 追蹤提醒、跨專案時間協調");
  ok(/Dot/.test(coachProjectInstructions()) && /你是 Dot/.test(coachDotInstructions()) && /不排學習計畫/.test(coachDotInstructions()), "教練指示和 Dot 指示都寫清楚分工");
  render();
  click('[data-act="coach-dot"]');
  ok(document.getElementById("coach-dot-ta") && document.getElementById("coach-dot-ta").value === coachDotInstructions(), "選單可以複製 Dot 指示");
  window.__calCoachCase = {json:JSON.stringify(sn)};

  /* ---------- 重新載入後資料都在 ---------- */
  const re = normalize(JSON.parse(localStorage.getItem("frontend-quest-log-v1")));
  ok(re.coTrain.items["m1-git"].s === "wait" && planFind(re.gpt, t).items.some(x => x.act === 45) && re.gpt.rev.length && re.coLog[t].min === 300, "重新載入存檔後，新的紀錄都還在");

  st = normalize(JSON.parse(saved)); saveLocal(); render(); closeDlg(); setView("world");
  return out;
};
