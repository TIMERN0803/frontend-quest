/* GPT 學習規劃（滾動式）、每日回報與同步代碼卡片（在瀏覽器裡執行，回傳 [[ok, 說明], ...]） */
module.exports = async () => {
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const saved = JSON.stringify(st), t = today(), y = memAdd(t, -1), tm = memAdd(t, 1);
  let wd = tm; while ([0, 6].includes(memParse(wd).getDay())) wd = memAdd(wd, 1);   // 明天以後的第一個平日
  const click = (sel) => { const b = document.querySelector(sel); if (!b) throw new Error("找不到 " + sel); b.click(); };
  const wrap = (o) => "說明…\n```json\n" + JSON.stringify(o) + "\n```";

  /* ---------- 提示詞 ---------- */
  gptUI.mode = "day"; gptUI.start = tm;
  let p = gptPrompt();
  ok(p.includes(tm) && p.includes("```json") && /驗收相關任務/.test(p) && /這一天/.test(p), "單日模式：提示詞從指定日期（明天）開始");
  ok(/下一次可用時間/.test(p) && /公司訓練/.test(p) && /晚上主要留給健身與休息/.test(p) && /不算在上面的分鐘數/.test(p), "提示詞有作息、下一次可用時間，公司訓練不算個人學習時間");
  ok(/公司驗收時程/.test(p) && /含前置還要約/.test(p) && /錯題本今天到期/.test(p) && /記憶殿堂與錯題/.test(p), "提示詞有驗收期限、剩餘任務時間、到期複習和錯題");
  const tl = gptTaskList();
  ok(tl.must.every(id => p.includes("- " + id + "｜")), "驗收相關任務和前置全部列出（" + tl.must.length + " 個，不受 18 個限制）");
  ok(tl.must.every(id => metaOf(id).pre.every(pre => st.done[pre] || tl.must.indexOf(pre) < 0 || tl.must.indexOf(pre) < tl.must.indexOf(id))), "前置任務排在需要它的任務前面");
  const firstId = gptOpenQuests(1)[0];
  ok(firstId && p.includes(firstId + "｜"), "提示詞列出可以做的任務（" + firstId + "）");
  gptUI.mode = "week"; gptUI.start = t;
  p = gptPrompt();
  ok(p.includes("連續 7 天") && p.includes(memAdd(t, 6).slice(5)), "一週模式：排 7 天");

  /* ---------- 解析 ---------- */
  ok(gptParse("沒有 JSON").err, "沒有 JSON 時會說明錯誤");
  ok(gptParse("```json\n{bad}\n```").err, "JSON 壞掉時會說明錯誤");
  const reply = wrap({note:"先補 P0", days:[
    {date:t, focus:"Git", items:[{id:"", t:"到期複習", min:10}, {id:firstId, t:"做任務", min:40}, {id:"zz99", t:"不存在的 id", min:5}, {t:""}]},
    {date:"2026/1/1", items:[{t:"日期錯"}]}]});
  const r = gptParse(reply);
  ok(r.plan && r.plan.days.length === 1 && r.plan.days[0].items.length === 3, "只留下日期正確、有名稱的項目（舊格式照樣能讀）");
  ok(r.plan && r.plan.days[0].items[1].id === firstId && r.plan.days[0].items[2].id === "" && r.plan.unknown[0] === "zz99", "存在的任務 id 保留，不存在的 id 清掉並提醒");

  /* ---------- 匯入：先檢查、再確認 ---------- */
  st.gpt = null; saveLocal();
  gptOpen("plan", t);
  ok(document.getElementById("gpt-prompt") && document.getElementById("gpt-prompt").value === gptPrompt(), "對話框顯示提示詞");
  ok(gptOpts().mode === "day" && !document.getElementById("gpt-reply"), "指定日期預設單日，第一步只設定範圍");
  ok(!document.getElementById("plan-adjust").open, "預設收合已帶入的日期和時間");
  document.getElementById("plan-adjust").open = true;
  click('[data-act="gpt-mode"][data-m="week"]');
  ok(document.querySelectorAll("#plan-adjust[open] li").length === 7, "切換一週保留展開並列出每天的時間");
  click('[data-act="gpt-mode"][data-m="day"]');
  click('[data-act="gpt-step"][data-v="2"]');
  ok(document.getElementById("gpt-reply") && !document.getElementById("gpt-prompt"), "第二步只處理回覆");
  gptUI.reply = "這不是計畫";
  click('[data-act="gpt-import"]');
  const replyBox = document.getElementById("gpt-reply");
  ok(replyBox.value === gptUI.reply && replyBox.getAttribute("aria-invalid") === "true" && document.getElementById("reply-error"), "計畫格式錯誤保留輸入並顯示可辨識的錯誤訊息");
  replyBox.value = reply;
  replyBox.dispatchEvent(new Event("input", {bubbles:true}));
  ok(!replyBox.hasAttribute("aria-invalid") && !document.getElementById("reply-error") && gptUI.reply === reply, "修改回覆時移除過期錯誤提示，保留同一輸入欄位");
  click('[data-act="gpt-import"]');
  ok(!st.gpt && document.querySelector('[data-act="gpt-confirm"]') && /zz99/.test(document.getElementById("dlg-box").textContent), "按「檢查計畫」先顯示預覽和提醒，還沒存");
  const source = document.getElementById("plan-source");
  ok(source.value === "" && planSource("unknown") === "" && planSource("chatgpt") === "ChatGPT", "舊計畫不猜來源，只接受已知的教練");
  source.value = "Claude";
  const nBk = listBackups().length;
  click('[data-act="gpt-confirm"]');
  ok(st.gpt && st.gpt.v === 2 && st.gpt.days.length === 1 && JSON.parse(localStorage.getItem("frontend-quest-log-v1")).gpt, "確認後存進存檔（v2）");
  ok(listBackups().length >= Math.min(nBk + 1, BACKUP_MAX) && /匯入 AI 計畫/.test(listBackups()[0].note), "匯入前自動備份");
  ok(st.gpt.hist[0].source === "Claude" && coachSnapshot().plan.imports[0].source === "Claude" && gptHistHTML().includes("Claude"), "預覽選擇的來源保留在匯入紀錄和共用快照");
  ok(st.gpt.hist.length === 1 && st.gpt.hist[0].from === t, "記下匯入紀錄");
  closeDlg();
  const card = document.getElementById("gptplan");
  ok(card.querySelectorAll(".gpt-list li").length === 3, "首頁卡片顯示今天的 3 個項目");
  ok(/今日清單/.test(card.textContent) && card.querySelector('[data-act="rp-open"]') && card.querySelector('[data-act="gpt-open"][data-start="' + tm + '"]') && card.querySelector('[data-act="view"][data-v="plan"]'), "今日清單卡片有今日回報、規劃明天，以及到「時程」看本週計畫的連結");
  setView("plan");
  const sched = document.getElementById("sched-body");
  ok(!sched.hidden && /本週時間預算/.test(sched.textContent) && sched.querySelector('[data-act="gpt-open"][data-tab="hist"]') && sched.querySelectorAll(".gpt-list li").length >= 3, "時程 › 本週：時間預算、本週每天的項目、歷史入口");
  setView("world");
  ok(/公司訓練/.test(card.textContent) && /個人學習/.test(card.textContent) && !/[AB] *軌/.test(card.textContent + p), "清單和提示詞以公司訓練和個人學習命名");
  ok(!card.querySelector("#today-lessons").open && !card.querySelector("#company-today").open, "今日清單預設收合學習和公司提醒");
  card.querySelector("#today-lessons summary").click();
  const nextMs = gptMsAhead(t)[0];
  ok(!nextMs || (memDiff(t, nextMs.date) <= 14 ? !card.querySelector(".gpt-ms") && document.getElementById("today-alert").textContent.includes(nextMs.t) : card.querySelector(".gpt-ms").textContent.includes(nextMs.t)), "最近的公司驗收倒數只出現一次：14 天內在今天頁頂端，更遠的在今日清單卡片");
  /* 計畫項目會依實際進度自動更新：今天的到期複習已經做完時，「到期複習」會自動完成。
     這裡要測手動勾選，先手動改回未開始（自動改過又被手動改回去的，之後不會再自動改） */
  if (st.gpt.days[0].items[0].s === "done"){
    ok(gptReviewed(t), "今天的到期複習做完了：「到期複習」項目自動完成");
    planSetStatus(st.gpt.days[0].items[0], "todo"); commit(stats());
    ok(st.gpt.days[0].items[0].s === "todo", "手動改回未開始後，不會又被自動改成完成");
  }
  card.querySelector('[data-act="gpt-done"]').click();
  ok(st.gpt.days[0].items[0].done === true && st.gpt.days[0].items[0].s === "done" && document.querySelector('#gptplan .gpt-list li.ok'), "勾選項目會記成完成");
  ok(card.querySelector("#today-lessons").open && /1 *\/ *3/.test(card.querySelector(".today-count").textContent), "勾選後保留展開狀態並更新完成數");
  const sel = document.querySelectorAll("#gptplan .gpt-st")[1];
  sel.value = "stuck"; sel.dispatchEvent(new Event("change", {bubbles:true}));
  ok(st.gpt.days[0].items[1].s === "stuck" && !st.gpt.days[0].items[1].done, "狀態可以改成卡關");
  ok(normalize(JSON.parse(JSON.stringify(st))).gpt.days[0].items[0].done, "重新載入存檔後計畫還在");

  /* ---------- 重新匯入：保留過去和有進度的項目 ---------- */
  st.gpt.days.unshift({date:y, focus:"昨天", co:[], items:[{id:"", t:"昨天的複習", min:10, s:"done", done:true}, {id:"", t:"昨天沒做完", min:20, s:"later", done:false}]});
  st.gpt.days.push({date:memAdd(t, 3), focus:"後天之後", co:[], items:[{id:"", t:"已經排好的", min:20, s:"todo", done:false}]});
  saveLocal();
  const r2 = gptParse(wrap({mode:"week", note:"新方向", days:[{date:y, items:[{t:"想改昨天", min:5}]}, {date:t, items:[{id:firstId, t:"做任務", min:30}, {t:"新的項目", min:15}]}, {date:tm, rest:true, items:[]}]}));
  const chk = gptCheck(r2.plan);
  ok(chk.warns.some(w => w.includes(y) && /保留/.test(w)) && chk.days.every(d => d.date >= t), "已經過去的日期不會被覆蓋，並提醒");
  st.gpt = planMerge(st.gpt, chk, {mode:r2.plan.mode, note:r2.plan.note}, t);
  const dy = planFind(st.gpt, y), dt = planFind(st.gpt, t);
  ok(dy.items.length === 2 && dy.items[0].s === "done" && dy.items[1].s === "later", "昨天的計畫和完成紀錄原樣保留");
  ok(dt.items.some(i => i.s === "done" && i.t === "到期複習") && dt.items.some(i => i.s === "stuck") && dt.items.some(i => i.t === "新的項目") && dt.items.filter(i => i.id === firstId).length === 1, "今天：已有進度的項目保留，新項目接上，不會重複");
  ok(planFind(st.gpt, tm).rest && planFind(st.gpt, memAdd(t, 3)), "休息日可以匯入；沒匯入到的未來日子保留");
  ok(st.gpt.week.note === "新方向" && st.gpt.hist.length === 2, "一週模式更新本週方向，匯入紀錄累積");
  gptUI.mode = "day"; gptUI.start = tm;
  ok(/昨天沒做完｜延後/.test(gptPrompt()) && /重新評估優先順序/.test(gptPrompt()), "沒完成的項目放進提示詞，請 GPT 重新評估");

  /* ---------- 階段能力驗收目標日（PR #25 併進 2.0）：AI 教練建議、使用者確認 ---------- */
  ok(/## 階段能力驗收/.test(gptPrompt()) && gptPrompt().includes("fq2-cp-css") && /"checkpoints":\[/.test(gptPrompt()) && /不代表公司驗收失敗/.test(gptPrompt()), "提示詞列出三個階段能力驗收和 checkpoints 的 JSON 範例");
  const cpSaved = JSON.stringify(st.learningV2 || null), gptSaved = JSON.stringify(st.gpt), msSaved = JSON.stringify(MILESTONES);
  const d1 = memAdd(t, 5), d2 = memAdd(t, 9);
  gptOpen("plan", t);
  click('[data-act="gpt-step"][data-v="2"]');
  gptUI.reply = wrap({note:"只調整目標日", days:[], checkpoints:[{id:"fq2-cp-css", targetDate:d1, why:"先把 CSS 打底"}, {id:"fq2-cp-nope", targetDate:d1}]});
  click('[data-act="gpt-import"]');
  const box = () => document.getElementById("dlg-box").textContent;
  ok(/階段能力驗收目標日/.test(box()) && /fq2-cp-nope/.test(box()) && document.querySelector('[data-act="gpt-confirm"]') && /1 個目標日/.test(document.querySelector('[data-act="gpt-confirm"]').textContent), "只有 checkpoints 的 JSON 可以匯入：預覽列出要改的目標日和跳過的 id");
  click('[data-act="gpt-confirm"]');
  const rc = fq2CpRecord(st, "fq2-cp-css");
  ok(rc.date === d1 && rc.confirmed && rc.hist[0].why === "AI 教練：先把 CSS 打底" && JSON.stringify(st.gpt) === gptSaved, "確認後只改目標日（留紀錄），每日計畫不動");
  ok(JSON.stringify(MILESTONES) === msSaved, "公司驗收日沒有被動到");
  closeDlg();
  openFlowCp();
  const di = document.getElementById("cpd-fq2-cp-css");
  ok(di && di.value === d1 && document.querySelector('[data-act="flow-cp-date"][data-id="fq2-cp-css"]') && /修改紀錄/.test(document.getElementById("flow-panel").textContent), "階段能力驗收頁可以調整目標日，看得到修改紀錄");
  di.value = d2; click('[data-act="flow-cp-date"][data-id="fq2-cp-css"]');
  ok(fq2CpRecord(st, "fq2-cp-css").date === d1 && /原因/.test(document.getElementById("flow-panel").textContent), "改已確認的日期沒寫原因：不存，提示要寫原因");
  document.getElementById("cpd-fq2-cp-css").value = d2; document.getElementById("cpw-fq2-cp-css").value = "公司專案加需求";
  click('[data-act="flow-cp-date"][data-id="fq2-cp-css"]');
  const rc2 = fq2CpRecord(st, "fq2-cp-css");
  ok(rc2.date === d2 && rc2.hist.length === 2 && rc2.hist[0].from === d1 && rc2.hist[0].why === "公司專案加需求" && JSON.parse(localStorage.getItem("frontend-quest-log-v1")).learningV2.checkpoints["fq2-cp-css"].date === d2, "寫了原因就存檔，保留舊日期");
  closeFlow();
  st.learningV2 = JSON.parse(cpSaved); if (!st.learningV2) delete st.learningV2; saveLocal(); render();

  /* ---------- 檢查：重複、前置、每日時間 ---------- */
  const pre = Object.keys(QUEST_META_RAW).find(id => metaOf(id).pre.some(x => !gptReady(x)));
  const chk2 = gptCheck({days:[{date:wd, focus:"", co:[], items:[{id:pre, t:"A", min:80}, {id:pre, t:"A 又一次", min:20}, {id:"", t:"複習", min:10}]}], unknown:[]});
  ok(chk2.warns.some(w => /重複/.test(w)) && chk2.days[0].items.length === 2, "同一天重複的任務會合併");
  ok(chk2.warns.some(w => /前置知識/.test(w)), "前置知識還沒學會提醒（" + pre + "）");
  ok(chk2.warns.some(w => /超過這天可用/.test(w)), "超過每日額外學習時間會提醒");

  /* ---------- 設定：個人學習時間和記憶殿堂分開 ---------- */
  const memMode = st.mem.settings.mode;
  gptOpen("set");
  click('[data-act="daily-min"][data-v="30"]');
  ok(st.daily.min === 30 && st.mem.settings.mode === memMode && /30 分鐘/.test(document.getElementById("gptplan").textContent + gptBudgetText(wd)), "學習時間可以設成 30 分鐘，記憶殿堂的模式不受影響");
  click('[data-act="daily-min"][data-v="0"]');
  ok(dailyBudget(st.daily, wd).min === 0 && /0 分鐘（休息/.test(gptBudgetText(wd)), "可以設成 0 分鐘");
  click('[data-act="daily-min"][data-v="75"]');
  closeDlg();

  /* ---------- 每日回報 ---------- */
  rpOpen(t);
  const setv = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event("input", {bubbles:true})); };
  const changeReport = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event("change", {bubbles:true})); };
  setv("rp-note", "保留草稿");
  click('[data-act="rp-time"][data-v="30"]');
  changeReport("rp-date", y);
  ok(document.getElementById("rp-note").value !== "保留草稿" && !document.querySelector('[data-then="plan"]'), "補填過去日期不會誤排明天或帶入今天的草稿");
  changeReport("rp-date", t);
  ok(document.getElementById("rp-note").value === "保留草稿" && document.getElementById("rp-actual").value === "30", "切換日期後還原草稿和快速選取的分鐘數");
  changeReport("rp-pick", "d1"); changeReport("rp-pick", "d1");
  ok(document.getElementById("rp-ev").value === "d1", "依課程選擇證據不重複加入");
  setv("rp-did", "看 https://git.example.com/pull/3");
  click('[data-act="rp-save"]');
  ok(!st.coLog[t] && /網址/.test(document.getElementById("dlg-box").textContent), "貼了網址（真實 PR 連結）不能存");
  setv("rp-did", "完成按鈕元件盤點");
  setv("rp-fb", "PR 說明要補測試步驟");
  setv("rp-next", "補 Storybook 範例");
  setv("rp-ev", "zz9");
  click('[data-act="rp-save"]');
  ok(!st.coLog[t] && /找不到任務 id/.test(document.getElementById("dlg-box").textContent), "不存在的任務 id 不能存");
  const evId = Object.keys(QUEST_INDEX).find(id => !st.done[id] && LESSONS[id]) || "c8", evDone = !!st.done[evId];
  setv("rp-ev", evId);
  setv("rp-actual", "50");
  click('[data-act="rp-save"]');
  ok(st.coLog[t] && st.coLog[t].fb === "PR 說明要補測試步驟" && st.coLog[t].ev[0] === evId && planFind(st.gpt, t).actual === 50, "回報存進工作紀錄和實際學習時間");
  gptUI.mode = "day"; gptUI.start = tm; p = gptPrompt();
  ok(/Mentor 回饋：PR 說明要補測試步驟/.test(p) && new RegExp(evId + " .*待知識驗收").test(p), "提示詞包含 Mentor 回饋和公司實作證據");
  ok(/補 Storybook 範例/.test(gptCoItems(tm).join()) && !/補 Storybook 範例/.test(gptCoItems(t).join()), "下一步會出現在隔天的公司訓練事項");
  ok(/每日工作紀錄/.test(document.getElementById("company").textContent) && /待知識驗收/.test(document.getElementById("company").textContent), "實務頁顯示工作紀錄和證據狀態");
  ok(!!st.done[evId] === evDone, "公司實作證據不會自動完成任務（標準不變）");

  rpOpen(t);
  click('#dlg [data-then="plan"]');
  ok(!!document.querySelector(".planner .rp-saved") && document.getElementById("gpt-start").value === tm, "儲存後接續規劃，顯示回報已儲存並選定明天");
  closeDlg();
  gptOpen("plan", tm);
  ok(!document.querySelector(".rp-saved"), "單獨開啟規劃不顯示上次的回報通知");
  closeDlg();
  /* ---------- 歷史 ---------- */
  gptOpen("hist");
  ok(document.getElementById("dlg-box").textContent.includes("昨天沒做完") && /匯入紀錄/.test(document.getElementById("dlg-box").textContent), "歷史分頁顯示過去的計畫和匯入紀錄");
  closeDlg();

  /* ---------- 舊版計畫遷移 ---------- */
  const old = normalize({v:3, done:{}, gpt:{at:"2026-11-30", start:"2026-11-30", note:"舊的", days:[{date:"2026-11-30", focus:"x", items:[{id:"d1", t:"舊項目", min:20, done:true}, {id:"", t:"沒做", min:10, done:false}]}]}});
  ok(old.gpt.v === 2 && old.gpt.days[0].items[0].s === "done" && old.gpt.days[0].items[1].s === "todo" && old.gpt.week.note === "舊的" && old.gpt.hist[0].migrated, "舊版計畫轉成 v2，完成狀態保留");

  /* ---------- 同步代碼與備份文字（原本的測試） ---------- */
  const cc = document.getElementById("cloudsync");
  ok(cc && cc.querySelector("#fb-code") && !fbCode(), "選單有同步代碼輸入框（預設不同步）");
  document.getElementById("fb-code").value = "a b";
  cc.querySelector('[data-act="fb-on"]').click();
  ok(!fbCode() && /4–40/.test(cc.textContent), "代碼格式錯時不會開始同步");
  st.done.d1 = t; saveLocal(); render();
  document.querySelector('[data-act="backup-copy"]').click();
  const txt = document.getElementById("backup-text") && document.getElementById("backup-text").value;
  ok(txt && JSON.parse(txt).state.done.d1 === t && JSON.parse(txt).state.coLog[t], "複製備份文字會顯示完整存檔（含工作紀錄）");
  delete st.done.d1; saveLocal(); render();
  document.querySelector('[data-act="backup-paste"]').click();
  document.getElementById("backup-in").value = "亂打";
  document.querySelector('[data-act="backup-paste-go"]').click();
  ok(!st.done.d1 && /JSON/.test(document.getElementById("backup-msg").textContent), "貼上錯的文字不會還原");
  document.getElementById("backup-in").value = txt;
  document.querySelector('[data-act="backup-paste-go"]').click();
  ok(st.done.d1 === t && !document.getElementById("backup-in") && st.gpt && planFind(st.gpt, y), "貼上備份文字後進度和計畫都還原");
  /* 回報的明日時間僅在驗證通過並儲存後套用 */
  st = normalize(blank()); st.learningV2 = fq2Normalize({auto:true}); commit(stats());
  rpOpen(t);
  ok(!!document.getElementById("rp-budget") && !document.querySelector('#dlg [data-then="plan"]'), "開啟自動排程後可直接設定明日時間");
  ok(document.querySelector('#dlg [data-act="rp-save"]').textContent.includes("自動排程"), "儲存前說明將自動排程");
  changeReport("rp-budget", "0"); closeDlg();
  ok(st.daily.over[tm] == null, "取消回報不改明天的時間");
  rpOpen(t); changeReport("rp-budget", "0"); setv("rp-note", "https://example.com/");
  click('[data-act="rp-save"]');
  ok(st.daily.over[tm] == null && document.querySelector(".report-panel [role=alert]"), "回報未通過檢查時不重排");
  setv("rp-note", "練習排版"); click('[data-act="rp-save"]');
  ok(st.daily.over[tm] === 0 && document.querySelector("#gptplan .rp-tomorrow") && !dlgState, "儲存回報套用明日時間，首頁顯示明日摘要");
  st = normalize(JSON.parse(saved)); saveLocal(); render();
  return out;
};
