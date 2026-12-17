/* 連續天數：休息日不中斷、每天第一次打卡的整頁畫面、小測驗連對、第一次答題詢問音效。
   在全新分頁執行（node tests/verify.cjs 會呼叫）。 */
module.exports = async function(){
  const results = [], check = (ok, name) => results.push([!!ok, name]);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const realToday = today;
  const ids = Object.keys(QUEST_INDEX).slice(0, 6);
  let mon = realToday(); while (new Date(mon + "T00:00").getDay() !== 1) mon = shift(mon, -1);
  try {
    st = normalize(blank()); st.daily.weekend = "free";
    [shift(mon, -5), shift(mon, -4), shift(mon, -3), mon].forEach((d, i) => st.done[ids[i]] = d);
    today = () => mon;
    check(stats().streak === 4 && stats().bestStreak === 4, "週末設定不學習：週五學完、週一再學，連續天數接上（4 天）");
    today = () => shift(mon, -1);
    check(stats().streak === 3, "週日還沒學：顯示到週五的 3 天，不歸零");
    st.daily.weekend = "plan"; today = () => mon;
    check(stats().streak === 1, "週末有排學習卻沒學：照常中斷");
    st.daily.weekend = "free"; today = () => mon;
    render();
    check(document.querySelectorAll("#streak-card .day.rest").length >= 1, "最近 7 天把沒學的休息日標成「休」");
  } finally { today = realToday; }

  /* 每天第一次打卡 */
  st = normalize(blank()); render(); hideClear();
  const before = stats();
  st.mini[today()] = 1;
  commit(before);
  check(!!pendingStreak, "第一次打卡後排入連續天數畫面");
  await wait(600);
  const box = document.getElementById("clear-box");
  check(!document.getElementById("clear").hidden && box.classList.contains("streak-box") && /連續 1 天/.test(box.textContent), "整頁顯示「連續 1 天！」");
  check(document.activeElement && document.activeElement.dataset.act === "clear-close", "焦點在「繼續」按鈕");
  await wait(5200);
  check(!document.getElementById("clear").hidden, "不會自己消失，要按「繼續」");
  box.querySelector('[data-act="clear-close"]').click();
  check(document.getElementById("clear").hidden, "按「繼續」關閉");
  const b2 = stats(); st.mini[shift(today(), -30)] = 1; commit(b2); await wait(600);
  check(document.getElementById("clear").hidden, "今天已經打過卡：不再跳出");

  /* 課程視窗開著時先等，關掉後才顯示 */
  st = normalize(blank()); render();
  openLesson("d1");
  const b3 = stats(); st.mini[today()] = 1; commit(b3); await wait(600);
  check(document.getElementById("clear").hidden, "課程視窗開著時不打斷");
  closeLesson(); await wait(1200);
  check(!document.getElementById("clear").hidden, "關掉課程後才顯示連續天數");
  hideClear();

  /* 小測驗連對、音效詢問 */
  localStorage.removeItem("frontend-quest-sound"); soundOn = false; soundAsked = false;
  st = normalize(blank()); render();
  const lid = Object.keys(LESSONS).find(k => LESSONS[k].quiz && LESSONS[k].quiz.length >= 3);
  openLesson(lid); showLessonPage(quizPage);
  const answer = (i, j) => document.querySelector('[data-act="answer"][data-qi="' + i + '"][data-oi="' + j + '"]').click();
  const quiz = LESSONS[lid].quiz;
  answer(0, quiz[0].a);
  check(document.querySelector("#qfb-0 .sound-ask"), "沒設定過音效：第一次答題問要不要開");
  check(!document.querySelector("#qfb-0 .combo-chip"), "答對 1 題不顯示連對");
  answer(1, quiz[1].a);
  check(/連對 2 題/.test(document.getElementById("qfb-1").textContent), "連續答對 2 題顯示「連對 2 題」");
  document.querySelector('#qfb-1 [data-act="sound-set"][data-v="off"]').click();
  check(localStorage.getItem("frontend-quest-sound") === "off" && !document.querySelector(".sound-ask"), "選「先不用」：記住，不再詢問");
  answer(2, quiz[2].a === 0 ? 1 : 0);
  answer(2, quiz[2].a);
  check(!document.querySelector("#qfb-2 .combo-chip"), "答錯後再答對：連對重新計算");
  closeLesson(); hideClear(); pendingStreak = false;
  return results;
};
