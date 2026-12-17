/* 使用全新分頁，從第一課走到地圖，確認各操作的動畫與減少動態效果設定。 */
module.exports = async function(){
  const results = [], check = (ok, name) => results.push([!!ok, name]);
  const find = sel => document.querySelector(sel);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* Bit V5 起的平面插圖把動畫改名成 bit-v5-*；減少動態效果時 Bit 換成靜態 PNG（img.bit-static），沒有可動的部位 */
  const animates = (sel, name) => {
    const el = find(sel);
    if (!el && reduce && / \.bit-/.test(sel)){ const host = sel.split(" .bit-")[0], h = find(host); return !!(find(host + " img.bit-static") || (h && h.matches("img.bit-static"))); }
    const got = el && getComputedStyle(el).animationName;
    return !!el && (reduce ? got === "none" : got === name || got === name.replace(/^bit-/, "bit-v5-"));
  };
  check(reduce ? find("#npc img.heroart") && find("#path img.trail-bit") :
    animates("#npc .bit-arm-l","bit-type") && animates("#path .bit-look","bit-scan"), "首頁打字、地圖指路與靜態插圖");
  st.gpt = planBlank();
  st.gpt.days = [{date:today(), items:[{t:"閱讀筆記", min:10, s:"todo", done:false}], co:[]}];
  render();
  find("#today-lessons").open = true;
  find("#today-lessons .gpt-check").click();
  check(animates("#today-lessons li.ok .box", "reward-pop") && animates("#today-lessons .today-count", "reward-pop"), "今日清單勾選與完成數");
  openFlow("d1");
  openLesson("d1");
  showLessonPage(quizPage);
  const answer = (i, j) => find('[data-act="answer"][data-qi="'+i+'"][data-oi="'+j+'"]').click();
  const quiz = LESSONS.d1.quiz;
  answer(0, quiz[0].a === 0 ? 1 : 0);
  check(animates("#lesson-quiz .qopt.bad", "try-again") && animates("#qh-0 .hintbox", "bit-arrive"), "答錯只晃動錯誤選項並顯示提示");
  check(animates("#qfb-0 .bit-jump","bit-ponder"), "答錯時 Bit 歪頭思考");
  answer(0, quiz[0].a);
  check(animates("#qfb-0 .bit-jump","bit-nod"), "答對時 Bit 點頭");
  check(animates("#lesson-quiz .qopt.ok", "right-answer") && animates("#qfb-0", "bit-arrive"), "答對與解說");
  for (let i=1; i<quiz.length; i++) answer(i, quiz[i].a);
  showLessonPage(quizPage + quiz.length);
  check(animates(".study-reward .bit-jump","bit-hop"), "測驗全對時 Bit 跳起");
  const ids = Array.from(document.querySelectorAll(".bit [id]"), x => x.id);
  check(ids.length === new Set(ids).size, "每個 Bit 使用獨立的漸層和陰影");
  closeLesson();
  openWork("d1");
  find("#work-code").value = "<h1>第一課</h1>";
  await liveCheckWork(true);
  check(animates("#work-result .checks li.ok .mk", "unlock") && find("#work-result .verdict.ok"), "手動檢查逐項打勾");
  await liveCheckWork();
  check(!find("#work-result .checked-now"), "自動檢查不重播未改變的結果");
  closeWork();
  check(animates(".finish-banner .bit-jump", "bit-hop") && !!find(".finish-banner .reward-burst") === !reduce, "完成任務後顯示成果");
  check(animates(".finish-bit .bit-hat", "bit-hat") && animates(".finish-bit .bit-arm-l", "bit-cheer-arms") && animates(".finish-bit .bit-shadow", "bit-shadow"), "Bit 的帽子、手臂和影子分開動作");
  setView("map", true);
  check(!find("#path .stamped"), "專注學習視窗關閉前不播放地圖動畫");
  closeFlow();
  find("#trail-d1").scrollIntoView({block:"center"});
  for (let n=0; !reduce && !find("#path .stamped") && n<30; n++) await new Promise(r=>setTimeout(r, 30));
  check(animates("#trail-d1","stamp") && animates("#trail-d2","unlock") && animates("#path .outgoing","trail-light"), "回到地圖後點亮第一課到第二課的路徑");
  setView("world", true);
  find("#daily").scrollIntoView({block:"center"});
  for (let n=0; !find("#daily .achieved") && n<30; n++) await new Promise(r=>setTimeout(r, 30));
  check(animates("#daily .achieved .box", "reward-pop"), "回到首頁才播放每日達標回饋");
  showClear(0);
  check(animates("#clear .bit-jump","bit-hop"), "階段通關慶祝");
  hideClear();
  return results;
};
