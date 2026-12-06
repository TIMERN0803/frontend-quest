/* GPT 學習規劃與同步代碼卡片（在瀏覽器裡執行，回傳 [[ok, 說明], ...]） */
module.exports = async () => {
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const saved = JSON.stringify(st), t = today();
  const p = gptPrompt();
  ok(p.includes(t) && p.includes("```json") && /接下來可以做的任務/.test(p), "提示詞有今天日期、任務清單和 JSON 格式說明");
  const firstId = gptOpenQuests(1)[0];
  ok(firstId && p.includes(firstId + "｜"), "提示詞列出可以做的任務（" + firstId + "）");
  ok(gptParse("沒有 JSON").err, "沒有 JSON 時會說明錯誤");
  ok(gptParse("```json\n{bad}\n```").err, "JSON 壞掉時會說明錯誤");
  const reply = "這週重點是…\n```json\n" + JSON.stringify({note:"先補 P0", days:[
    {date:t, focus:"Git", items:[{id:"", t:"到期複習", min:10}, {id:firstId, t:"做任務", min:40}, {id:"zz99", t:"不存在的 id", min:5}, {t:""}]},
    {date:"2026/1/1", items:[{t:"日期錯"}]}]}) + "\n```";
  const r = gptParse(reply);
  ok(r.plan && r.plan.days.length === 1 && r.plan.days[0].items.length === 3, "只留下日期正確、有名稱的項目");
  ok(r.plan && r.plan.days[0].items[1].id === firstId && r.plan.days[0].items[2].id === "", "存在的任務 id 保留，不存在的 id 清掉");
  gptOpen();
  ok(document.getElementById("gpt-prompt") && document.getElementById("gpt-prompt").value === gptPrompt(), "對話框顯示提示詞");
  gptUI.reply = reply;
  document.querySelector('[data-act="gpt-import"]').click();
  ok(st.gpt && st.gpt.days.length === 1 && JSON.parse(localStorage.getItem("frontend-quest-log-v1")).gpt, "匯入後存進存檔");
  closeDlg();
  const card = document.getElementById("gptplan");
  ok(card.querySelectorAll(".gpt-list li").length === 3, "首頁卡片顯示今天的 3 個項目");
  card.querySelector('[data-act="gpt-done"]').click();
  ok(st.gpt.days[0].items[0].done === true && document.querySelector('#gptplan .gpt-list li.ok'), "勾選項目會記成完成");
  ok(normalize(JSON.parse(JSON.stringify(st))).gpt.days[0].items[0].done, "重新載入存檔後計畫還在");
  const cc = document.getElementById("cloudsync");
  ok(cc && cc.querySelector("#fb-code") && !fbCode(), "選單有同步代碼輸入框（預設不同步）");
  document.getElementById("fb-code").value = "a b";
  cc.querySelector('[data-act="fb-on"]').click();
  ok(!fbCode() && /4–40/.test(cc.textContent), "代碼格式錯時不會開始同步");
  /* 備份文字：複製再貼回，進度不變 */
  st.done.d1 = t; saveLocal(); render();
  document.querySelector('[data-act="backup-copy"]').click();
  const txt = document.getElementById("backup-text") && document.getElementById("backup-text").value;
  ok(txt && JSON.parse(txt).state.done.d1 === t, "複製備份文字會顯示完整存檔");
  delete st.done.d1; saveLocal(); render();
  document.querySelector('[data-act="backup-paste"]').click();
  document.getElementById("backup-in").value = "亂打";
  document.querySelector('[data-act="backup-paste-go"]').click();
  ok(!st.done.d1 && /JSON/.test(document.getElementById("backup-msg").textContent), "貼上錯的文字不會還原");
  document.getElementById("backup-in").value = txt;
  document.querySelector('[data-act="backup-paste-go"]').click();
  ok(st.done.d1 === t && !document.getElementById("backup-in"), "貼上備份文字後進度還原");
  st = normalize(JSON.parse(saved)); saveLocal(); render();
  return out;
};
