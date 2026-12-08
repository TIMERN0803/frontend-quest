/* AI 教練唯讀同步（在瀏覽器裡執行，不連 Firebase）：快照只放白名單欄位、大小限制、隱私、GPT 設定、選單卡片 */
module.exports = async () => {
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const saved = JSON.stringify(st), t = today(), savedCode = fbCode();
  const SECRET = ["SECRETCODE_X", "王小明", "陳主管", "林Mentor", "MENTORNOTE_X", "EXPLAIN_X", "NOTE_X", "DIDTEXT_X", "FBTEXT_X", "git.corp.example", "mysynccode12345"];
  /* 放進一堆不能外流的資料 */
  st.prFlow = {s:3, url:"https://git.corp.example/ds/pull/9", hist:[], mentor:"王小明", note:"MENTORNOTE_X"};
  st.pr.p8 = {url:"https://git.corp.example/ds/pull/9", date:t};
  st.accept.m1 = {date:t, mentor:"陳主管", note:"MENTORNOTE_X"};
  st.level.h6 = {lv:5, by:"mentor", mentor:"林Mentor", note:"MENTORNOTE_X", date:t};
  st.explain.d1 = {text:"EXPLAIN_X 我的解釋", date:t};
  st.work.d1 = {date:t, code:"<p>SECRETCODE_X</p>"};
  st.mem.notes.d1 = {what:"NOTE_X", why:"NOTE_X"};
  st.coLog[t] = {did:"DIDTEXT_X 完成盤點", issue:"", fb:"FBTEXT_X 補測試", next:"", ev:["c8"], at:""};
  st.gpt = planMerge(null, {warns:[], days:[{date:t, focus:"Git", co:["DIDTEXT_X 提醒"], items:[{id:"h6", t:"看 https://git.corp.example/x", min:30, s:"doing", done:false}, {id:"", t:"到期複習", min:10, s:"done", done:true}]}]}, {mode:"week", note:"方向"}, t);
  planFind(st.gpt, t).note = "DAYNOTE_OK 心得";
  fbSetCode("mysynccode12345");
  const tok = coachNewToken();
  st.coach = coachNormalize({on:true, token:tok, co:false});
  ok(/^[A-Za-z0-9_-]{32}$/.test(tok) && tok !== coachNewToken(), "唯讀金鑰是 32 個字的亂數，每次都不一樣");

  let b = coachBuild(), snap = JSON.parse(b.json);
  ok(!b.leaks.length, "快照通過外流檢查（沒有網址、Email、同步代碼、金鑰）");
  ok(SECRET.every(s => !b.json.includes(s)) && !b.json.includes(tok), "PR 連結、Mentor 名字、程式碼、筆記和解釋全文、工作紀錄文字、同步代碼、金鑰都不在快照裡");
  ok(b.bytes <= COACH_MAX_BYTES, "快照大小 " + b.bytes + " bytes，在 " + COACH_MAX_BYTES + " 以內");
  ok(snap.schema === 1 && snap.today === t && snap.generatedAt && snap.about && snap.planFormat && snap.rules.length, "有版本、日期、說明、規則和計畫格式");
  const ps = snap.planSchema, its = ps && ps.properties.days.items.properties.items;
  ok(ps && ps.type === "object" && ps.required[0] === "days" && its.maxItems === PLAN_DAY_ITEMS && its.items.properties.min.maximum === 240 && !("$schema" in ps), "快照附上計畫匯入的 JSON Schema（跟匯入規則一致，不含網址）");
  const ex = JSON.parse(snap.planFormat.replace("day|week", "day")), parsed = gptParse("```json\n" + JSON.stringify(Object.assign(ex, {days:[Object.assign(ex.days[0], {date:t})]})) + "\n```");
  ok(parsed.plan && parsed.plan.days.length === 1, "照 planFormat 寫的計畫可以匯入");
  const cpS = ps.properties.checkpoints;
  ok(cpS && cpS.items.properties.id.enum.length === 3 && parsed.plan.cps && parsed.plan.cps[0].id === "fq2-cp-css" && snap.planFormatNote && /不代表公司驗收失敗/.test(snap.rules.join("")), "planFormat／planSchema 有選填的 checkpoints（只能用三個階段驗收 id）");
  ok(snap.quests.length === Object.keys(QUEST_INDEX).length && snap.quests.find(q => q.id === "d1").explained && snap.quests.find(q => q.id === "h6").level === 5, "任務進度：全部任務、學習狀態，只標示「有寫解釋」");
  ok(snap.milestones.length === MILESTONES.length && snap.milestones.every(m => "daysLeft" in m && "remainingMinutes" in m) && snap.milestones[0].accepted === t, "公司驗收：倒數、剩餘時間、是否驗收（不含 Mentor 名字）");
  ok(snap.prStage === PR_STEPS[3].n, "正式 PR 只給階段，不給連結");
  const pd = snap.plan.days.find(d => d.date === t);
  ok(pd && pd.items.length === 2 && pd.items[0].s === "doing" && pd.items[0].t === "（項目）" && pd.note === "DAYNOTE_OK 心得" && !pd.co && snap.plan.weekDirection.note === "方向", "每日計畫：狀態和自己的學習心得保留，含網址的文字被拿掉，公司提醒不放");
  ok(snap.companyLog.length === 1 && snap.companyLog[0].relatedTasks[0] === "c8" && !snap.companyLog[0].did && snap.companyLogText === "excluded", "工作紀錄預設只放日期和相關任務");
  ok(snap.evidence.some(e => e.id === "c8"), "公司實作證據");
  ok(snap.memory && "dueToday" in snap.memory && snap.memory.next7.length === 7 && Array.isArray(snap.memory.weak) && snap.memory.notes >= 1, "記憶殿堂：到期、未來 7 天、弱點、筆記數量");
  ok(snap.mistakes && "open" in snap.mistakes && "dueToday" in snap.mistakes, "錯題");
  ok(snap.preferences.dailyMinutes === st.daily.min && snap.preferences.next14.length === 14 && snap.preferences.reviewMode.name, "學習偏好：每天時間、未來 14 天可用時間、複習模式");

  st.coach.co = true;
  b = coachBuild(); snap = JSON.parse(b.json);
  ok(snap.companyLog[0].did === "DIDTEXT_X 完成盤點" && snap.companyLog[0].fb === "FBTEXT_X 補測試" && snap.companyLogText === "included" && !b.leaks.length && !b.json.includes("git.corp.example"), "打開後才放工作紀錄文字，網址仍然不會出現");
  st.coach.co = false;

  /* 自訂 GPT 設定 */
  const api = JSON.parse(coachOpenApi()), paths = Object.keys(api.paths);
  ok(api.openapi === "3.1.0" && paths.length === 1 && paths[0] === "/" + tok && Object.keys(api.paths[paths[0]]).join() === "get" && api.paths[paths[0]].get.operationId === "getLearningSnapshot", "OpenAPI 只有一個 GET，路徑是唯讀金鑰");
  ok(api.servers[0].url.startsWith("https://firestore.googleapis.com/") && coachUrl().endsWith("/coach/" + tok), "用 HTTPS 讀 Firestore 的 coach 文件");
  ok(/getLearningSnapshot/.test(coachInstructions()) && /只能讀/.test(coachInstructions()) && !coachInstructions().includes(tok), "GPT 指示：先讀快照、介面唯讀，不含金鑰");
  ok(/allow list: if false/.test(coachRules("U1")) && /request.auth.uid == "U1"/.test(coachRules("U1")) && !/allow write: if true/.test(coachRules("U1")), "規則：可以 get、不能 list，只有自己的 UID 能寫和刪");

  /* 選單卡片 */
  coachUI.user = null; render();
  const card = document.getElementById("coachsync");
  ok(card && card.querySelector('[data-act="coach-login"]') && !card.querySelector("#coach-url"), "沒登入時只顯示 Google 登入");
  ok(await coachPublish(true) === false, "沒登入不會發布");
  ok(card.querySelector('[data-act="coach-paste"]') && card.querySelector('[data-act="coach-proj"]'), "不用登入就能複製教練快照和專案指示");
  const pt = coachPasteText();
  ok(pt.text && /```json\n\{/.test(pt.text) && JSON.parse(pt.text.split("```json\n")[1].split("\n```")[0]).app === "frontend-quest-coach" && SECRET.every(x => !pt.text.includes(x)) && !pt.text.includes(tok), "複製的快照是完整 JSON，一樣不含敏感資料和金鑰");
  card.querySelector('[data-act="coach-paste"]').click();
  ok(document.getElementById("coach-paste-ta") && document.getElementById("coach-paste-ta").value.includes('"app":"frontend-quest-coach"') && /專案指示/.test(document.getElementById("coach-paste-ta").value), "按「複製教練快照」會顯示可以手動複製的文字");
  card.querySelector('[data-act="coach-proj"]').click();
  ok(/學習進度快照/.test(document.getElementById("coach-proj-ta").value) && !/getLearningSnapshot/.test(coachProjectInstructions()), "專案指示說明怎麼用貼上的快照（不靠動作）");
  coachUI.pasted = ""; coachUI.proj = false;
  coachUI.user = {uid:"UID_TEST", email:""}; renderCoachCard();
  ok(card.querySelector("#coach-url").value === coachUrl() && card.querySelector("#coach-rules").value.includes("UID_TEST"), "登入後顯示唯讀網址和填好 UID 的規則");
  card.querySelector('[data-act="coach-codex"]').click();
  ok(document.getElementById("coach-codex-ta").value.includes(coachUrl()) && /只能讀/.test(coachCodexInstructions()), "Codex 指示帶唯讀網址，說明只能讀");
  ok(card.querySelector("#coach-html-base") && !card.querySelector("#coach-html-url") && coachHtmlUrl() === "", "還沒填服務網址時，只顯示填網址的欄位");
  card.querySelector("#coach-html-base").value = "http://bad.example";
  card.querySelector('[data-act="coach-html-save"]').click();
  ok(st.coach.html === "" && /https/.test(coachUI.err), "服務網址不是 https 會擋下來");
  card.querySelector("#coach-html-base").value = "https://fq-coach.test.workers.dev/";
  card.querySelector('[data-act="coach-html-save"]').click();
  ok(st.coach.html === "https://fq-coach.test.workers.dev" && coachHtmlUrl() === "https://fq-coach.test.workers.dev/s/" + tok && card.querySelector("#coach-html-url").value === coachHtmlUrl() && !coachUI.err, "儲存服務網址後顯示 ChatGPT 讀的網址（同一把唯讀金鑰）");
  card.querySelector('[data-act="coach-chatgpt"]').click();
  const cgi = document.getElementById("coach-chatgpt-ta").value;
  ok(cgi.includes(coachHtmlUrl()) && /網頁瀏覽/.test(cgi) && /最後同步時間/.test(cgi) && /複製教練快照/.test(cgi) && /planSchema/.test(cgi), "ChatGPT 專案指示：用網頁瀏覽讀網址、看同步時間、讀不到時改貼快照");
  ok(!coachBuild().json.includes("workers.dev") && !coachLeaks(coachBuild().json, [st.coach.token]).length, "服務網址不會進到快照裡");
  card.querySelector('[data-act="coach-gpt"]').click();
  ok(document.getElementById("coach-schema").value === coachOpenApi() && document.getElementById("coach-inst"), "可以複製自訂 GPT 的指示和 Schema");
  card.querySelector('[data-act="coach-preview"]').click();
  ok(JSON.parse(document.getElementById("coach-json").value).app === "frontend-quest-coach", "可以預覽快照");
  coachUI.user = null; coachUI.preview = coachUI.gpt = coachUI.codex = coachUI.chatgpt = false;
  /* 給 tests/coach-html.cjs 測 Worker 用：含一堆不能外流資料的真實快照 */
  window.__coachHtmlCase = {json:coachBuild().json, token:tok, secrets:SECRET};

  /* 存檔 */
  const n = normalize(JSON.parse(JSON.stringify(st)));
  ok(n.coach.on && n.coach.token === tok && !n.coach.co && n.coach.html === "https://fq-coach.test.workers.dev", "教練設定（含 HTML 快照頁服務網址）跟著存檔（同步到其他裝置）");
  ok(!normalize({coach:{on:true, token:"short"}}).coach.on && !normalize({}).coach.on, "金鑰格式不對或沒有設定時是關閉");
  ok(st.v === SAVE_VER && typeof JSON.parse(localStorage.getItem("frontend-quest-log-v1")).quest === "undefined", "原本的存檔格式和同步不受影響");

  fbSetCode(savedCode);
  st = normalize(JSON.parse(saved)); saveLocal(); render();
  return out;
};
