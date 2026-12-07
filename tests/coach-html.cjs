/* 給 ChatGPT 讀的 HTML 快照頁（worker/coach-html.js）的測試，不需要瀏覽器也不連網路（Firestore 用假的 fetch）。
   - node tests/coach-html.cjs：用一份手寫的小快照測
   - tests/verify.cjs 會再用網站真的產生的快照（含一堆不能外流的資料）測一次
   檢查：路由、金鑰格式、撤銷後 404、伺服器回傳的 HTML 直接含有各區塊與完整 JSON、最後同步時間、跳脫、
   不收錄不快取、沒有 script、只讀 coach/{金鑰} 這一份文件。 */
const path = require("path"), { pathToFileURL } = require("url");

async function run(snapJson, token, secrets){
  const W = await import(pathToFileURL(path.join(__dirname, "..", "worker", "coach-html.js")).href);
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const updatedAt = new Date(Date.now() - 2 * 3600e3).toISOString();
  const store = {[token]: {fields: {json: {stringValue: snapJson}, updatedAt: {stringValue: updatedAt}, schema: {integerValue: "1"}}}};
  const calls = [];
  const fakeFetch = async (url) => {
    calls.push(url);
    const id = url.split("/documents/coach/")[1];
    if (!store[id]) return new Response(JSON.stringify({error: {code: 404}}), {status: 404});
    return new Response(JSON.stringify(store[id]), {status: 200, headers: {"Content-Type": "application/json"}});
  };
  const get = (p, init) => W.handle(new Request("https://fq-coach.test.workers.dev" + p, init), {}, fakeFetch);
  const snap = JSON.parse(snapJson);

  let r = await get("/s/" + token), html = await r.text();
  ok(r.status === 200 && /text\/html/.test(r.headers.get("content-type")) && html.startsWith("<!DOCTYPE html>"), "GET /s/{金鑰} 直接回傳 HTML");
  ok(calls.length === 1 && calls[0] === "https://firestore.googleapis.com/v1/projects/nagoya-trip-4cdde/databases/(default)/documents/coach/" + token, "伺服器端只讀 Firestore 的 coach/{金鑰}");
  ok(!/<script/i.test(html) && /script-src|default-src 'none'/.test(r.headers.get("content-security-policy")), "頁面沒有 JavaScript，內容全在伺服器回傳的 HTML 裡");
  ok(/noindex/.test(r.headers.get("x-robots-tag")) && /noindex/.test(html) && /no-store/.test(r.headers.get("cache-control")) && r.headers.get("referrer-policy") === "no-referrer", "不讓搜尋引擎收錄、不快取、不送 Referer");
  const sections = ["最後同步時間", "學習進度", "公司驗收日期", "到期複習", "知識弱點", "每日計畫", "計畫匯入 JSON 格式", "完整快照 JSON"];
  ok(sections.every(s => html.includes("<h2>" + s + "</h2>")), "有 8 個區塊：" + sections.join("、"));
  const tp = new Date(Date.parse(updatedAt) + 8 * 3600e3).toISOString().slice(0, 16).replace("T", " ");
  ok(html.includes(tp + "（台北時間）") && html.includes(updatedAt) && /2 小時前/.test(html) && !/已超過 24 小時/.test(html), "顯示最後同步時間（台北時間、UTC、多久以前）");
  const raw = /<pre id="snapshot-json">([\s\S]*?)<\/pre>/.exec(html);
  const unesc = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  ok(raw && JSON.stringify(JSON.parse(unesc(raw[1]))) === JSON.stringify(snap), "最後附上完整的快照 JSON，跟 Firestore 裡的一模一樣");
  ok(snap.quests.every(q => html.includes("<td>" + q.id + "</td>")), "全部任務都列出來（" + snap.quests.length + " 個）");
  ok(snap.milestones.every(m => html.includes(m.date)) && (snap.memory.weak || []).every(w => html.includes(w.id)), "每個公司驗收日期、每個知識弱點都在");
  ok(html.includes("planFormat") && (!snap.planSchema || html.includes("JSON Schema（planSchema）")), "有計畫匯入的範例和 JSON Schema");
  if (snap.companyTraining || snap.calendar) ok((!snap.companyTraining || (html.includes("<h2>公司訓練的實際執行（A 軌）</h2>") && snap.companyTraining.items.every(x => html.includes(x.dueDate)))) && (!snap.calendar || html.includes("<h2>行事曆、時間預算與學習統計</h2>")) && (!snap.plan.revisions || html.includes("計畫修改紀錄")), "有公司訓練執行狀態、行事曆與學習統計、計畫修改紀錄");
  if (snap.learningPhases) ok(html.includes("<h2>自主學習階段</h2>") && snap.learningPhases.phases.every(p => html.includes("<td>" + p.id + "</td>")), "有自主學習階段（" + snap.learningPhases.phases.length + " 個階段都列出來）");
  ok((secrets || []).every(s => !html.includes(s)) && !html.includes(token), "頁面不含不能外流的資料，也不含唯讀金鑰");

  /* 舊快照 */
  store[token].fields.updatedAt.stringValue = new Date(Date.now() - 30 * 3600e3).toISOString();
  html = await (await get("/s/" + token)).text();
  ok(/已超過 24 小時沒有更新/.test(html), "超過 24 小時會在頁面上提醒");

  /* 撤銷、格式錯誤、其他路徑 */
  delete store[token];
  r = await get("/s/" + token);
  ok(r.status === 404 && /找不到快照/.test(await r.text()), "快照刪掉（重新產生網址或停用）後，舊網址是 404");
  const before = calls.length;
  ok((await get("/s/short")).status === 404 && (await get("/s/" + token + "/../x")).status === 404 && (await get("/s/" + "a".repeat(31) + "%2Fquest%2Fx")).status === 404 && calls.length === before, "金鑰格式不對直接 404，不會去讀 Firestore");
  ok((await get("/s/" + token, {method: "POST", body: "x"})).status === 405, "只接受 GET／HEAD");
  const rb = await (await get("/robots.txt")).text();
  ok(/User-agent: ChatGPT-User\nAllow: \/s\//.test(rb) && /User-agent: \*\nDisallow: \//.test(rb), "robots.txt：只讓 ChatGPT 的瀏覽讀 /s/，其他爬蟲都不行");
  ok((await (await get("/")).text()).includes("沒有公開內容"), "首頁沒有任何資料");
  store.X = {fields: {json: {stringValue: "{not json"}}};
  const badTok = "B".repeat(32); store[badTok] = store.X;
  ok((await get("/s/" + badTok)).status === 502, "快照內容壞掉時回 502，不會出錯");
  store[badTok] = {fields: {json: {stringValue: JSON.stringify({app: "other"})}}};
  ok((await get("/s/" + badTok)).status === 404, "不是教練快照的文件不顯示");

  /* 跳脫 */
  const evil = W.renderSnapshotPage({app: "frontend-quest-coach", today: "2026-12-07", about: "<img src=x onerror=alert(1)>", rules: ["</pre><script>x</script>"], quests: [{id: "q\"1", t: "<b>"}]}, {updatedAt: "2026-12-07T00:00:00Z", now: Date.parse("2026-12-07T01:00:00Z")});
  ok(!/<img|<script|<b>/.test(evil) && evil.includes("&lt;img") && evil.includes("q&quot;1"), "所有文字都有跳脫（不會被塞 HTML）");
  ok(W.renderSnapshotPage({}, {}).includes("最後同步時間"), "欄位不齊全的快照也能顯示");
  return out;
}

/* 單獨執行時用的小快照 */
function sample(){
  return JSON.stringify({app: "frontend-quest-coach", schema: 1, generatedAt: new Date().toISOString(), today: "2026-12-07", weekday: "一", about: "說明", rules: ["規則一"],
    planFormat: '{"mode":"day|week","days":[]}', planSchema: {type: "object", required: ["days"]},
    preferences: {dailyMinutes: 75, slot: "上班前", weekend: "自由安排", reviewMode: {name: "60 分鐘", reviewMinutes: 15, cap: 20}, next14: [{date: "2026-12-07", min: 75, free: 0}], nextAvailable: {date: "2026-12-07", min: 75}},
    stats: {xp: 120, streak: 3, bestStreak: 5, questsDone: 1, questsTotal: 2, area: "新手村", quizzes: 1, reviewDays30: 2},
    areas: [{i: 0, name: "新手村", state: "open", boss: 0}],
    milestones: [{id: "m1", date: "2026-12-14", t: "驗收", daysLeft: 7, accepted: 0, items: [{t: "項目", checked: 0, quests: ["a1"]}], remainingTasks: ["a2"], remainingMinutes: 30, soft: null}],
    prStage: "尚未開始", nextTasks: {milestoneRelated: ["a2"], others: [], hidden: 0},
    quests: [{id: "a1", t: "任務一", area: 0, pri: "P0", min: 20, due: "m1", req: 1, done: "2026-12-01", quiz: "2026-12-01", level: 2}, {id: "a2", t: "任務二", area: 0, pri: "P1", min: 30, req: 0, pre: ["a1"]}],
    plan: {weekDirection: {start: "2026-12-07", note: "方向"}, lastNote: "重點", days: [{date: "2026-12-07", focus: "主題", items: [{id: "a2", t: "做任務二", min: 30, s: "doing"}]}], imports: []},
    companyLog: [{date: "2026-12-05", relatedTasks: ["a1"]}], companyLogText: "excluded", evidence: [{id: "a1", date: "2026-12-05", recognized: 1}],
    memory: {items: 3, byLevel: {0: 1, 2: 2}, dueToday: 2, next7: [{date: "2026-12-07", n: 2}], weak: [{id: "a1", t: "任務一", level: 0, right: 1, wrong: 3, next: "2026-12-08"}], abyssOpen: [{id: "a1", type: "debug"}], notes: 1, trials: [], reviewDays: []},
    mistakes: {open: 1, dueToday: 1, total: 2, byLesson: {a1: 1}}});
}

module.exports = run;
if (require.main === module){
  run(sample(), "T".repeat(32), ["SECRET_SHOULD_NOT_APPEAR"]).then(res => {
    let f = 0; res.forEach(([c, m]) => { if (!c) f++; console.log((c ? "  ok   " : "  FAIL ") + m); });
    console.log("\n" + res.length + " 項，" + (f ? f + " 項失敗" : "全部通過")); process.exit(f ? 1 : 0);
  }, e => { console.error(e); process.exit(1); });
}
