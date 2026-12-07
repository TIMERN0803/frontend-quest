/* 教練快照的唯讀 HTML 頁（Cloudflare Worker，免費方案即可）
   給 ChatGPT 的網頁瀏覽讀：GET /s/{唯讀金鑰} → 伺服器向 Firestore 讀 coach/{唯讀金鑰}，直接回傳整頁 HTML。
   - 不存任何資料：每次都即時讀 Firestore，所以「重新產生網址／停用並刪除快照」後，舊網址立刻變成 404。
   - 只讀 coach/{金鑰} 這一種文件，金鑰格式不對直接 404，不能拿來讀其他 Firestore 資料。
   - 頁面不含 JavaScript：內容全部在伺服器回傳的 HTML 裡，最後附上完整的快照 JSON。
   - 不讓搜尋引擎收錄（X-Robots-Tag、meta robots、robots.txt），也不快取。
   部署方式見 README「AI 教練 → 給 ChatGPT 讀的 HTML 快照頁」。這個檔案不依賴網站的其他程式。 */

const DEFAULT_PROJECT_ID = "nagoya-trip-4cdde";   // 跟 js/cloud-firebase.js 的 FB_CONFIG.projectId 相同；可用環境變數 PROJECT_ID 覆蓋
const TOKEN_RE = /^[A-Za-z0-9_-]{32,64}$/;         // 跟 js/coach-core.js 的 COACH_TOKEN_RE 相同
const STALE_HOURS = 24;
const LEVEL_NAMES = ["尚未學習", "已理解觀念", "能跟著範例完成", "能獨立實作", "能解釋與除錯", "正式實務驗收"];
const STATUS_NAMES = {todo:"未開始", doing:"進行中", done:"完成", stuck:"卡關", later:"延後", rest:"休息"};
const KIND_NAMES = {"new":"新知識", review:"複習", practice:"實作", other:"其他"};   // 跟 js/daily-core.js 相同
const RESULT_NAMES = {pass:"通過", partial:"部分完成", fail:"未通過"};
const STUCK_NAMES = {time:"時間不夠", concept:"觀念不懂", env:"環境或工具問題", mentor:"等待 Mentor／公司資源", tired:"太累或身體狀況", prio:"優先順序改變", other:"其他"};
const REV_NAMES = {replace:"重新匯入換掉未開始的項目", move:"移到別天", add:"新增", del:"刪除", min:"改預計時間"};
const AREA_STATE = {cleared:"已通關", open:"進行中", locked:"未解鎖"};
const MEM_TYPES = {recall:"觀念回憶", fill:"程式碼填空", predict:"結果預測", debug:"錯誤排查", apply:"工作情境應用"};   // 跟 js/memory-core.js 相同

const SECURITY_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
};
/* ChatGPT 的瀏覽（ChatGPT-User）可以讀 /s/，其他爬蟲一律不收錄 */
const ROBOTS = "User-agent: ChatGPT-User\nAllow: /s/\nDisallow: /\n\nUser-agent: *\nDisallow: /\n";

/* ---------- 小工具 ---------- */
const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[c]));
const arr = (x) => Array.isArray(x) ? x : [];
const obj = (x) => x && typeof x === "object" && !Array.isArray(x) ? x : {};
const yes = (v) => v ? "是" : "否";
const dateOrNo = (v) => v ? (typeof v === "string" ? v : "是") : "否";
/* 台灣沒有日光節約時間，固定 +8 */
function taipei(iso){
  const t = Date.parse(iso || "");
  return isNaN(t) ? "" : new Date(t + 8 * 3600e3).toISOString().slice(0, 16).replace("T", " ") + "（台北時間）";
}
function age(iso, now){
  const t = Date.parse(iso || ""); if (isNaN(t)) return null;
  const h = Math.max(0, (now - t) / 3600e3);
  return {h, text: h < 1 ? Math.round(h * 60) + " 分鐘前" : h < 48 ? Math.round(h) + " 小時前" : Math.round(h / 24) + " 天前"};
}
function table(head, rows){
  if (!rows.length) return "<p>（無）</p>";
  return "<table><thead><tr>" + head.map((h) => "<th>" + esc(h) + "</th>").join("") + "</tr></thead><tbody>" +
    rows.map((r) => "<tr>" + r.map((c) => "<td>" + esc(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table>";
}
const list = (items) => items.length ? "<ul>" + items.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" : "<p>（無）</p>";
const kv = (pairs) => "<dl>" + pairs.map(([k, v]) => "<dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd>").join("") + "</dl>";
const section = (id, title, body) => '<section id="' + id + '"><h2>' + esc(title) + "</h2>" + body + "</section>";

/* ---------- 快照 → HTML ---------- */
function renderSnapshotPage(snap, meta){
  meta = meta || {};
  const now = meta.now || Date.now();
  const s = obj(snap), st = obj(s.stats), m = obj(s.memory), mk = obj(s.mistakes), p = obj(s.plan), pf = obj(s.preferences);
  const titles = {}; arr(s.quests).forEach((q) => { if (q && q.id) titles[q.id] = q.t; });
  const qt = (id) => titles[id] ? id + "「" + titles[id] + "」" : String(id);
  const syncedAt = meta.updatedAt || s.generatedAt || "";
  const ag = age(syncedAt, now), stale = !ag || ag.h > STALE_HOURS;
  const out = [];

  /* 最後同步時間 */
  out.push('<section id="sync"><h2>最後同步時間</h2>' + kv([
    ["最後同步", (taipei(syncedAt) || "不明") + (ag ? "，" + ag.text : "")],
    ["同步時間（UTC，ISO 8601）", syncedAt || "不明"],
    ["快照產生時間（UTC）", s.generatedAt || "不明"],
    ["快照的「今天」", (s.today || "") + (s.weekday ? "（" + s.weekday + "）" : "")],
    ["頁面讀取時間（UTC）", new Date(now).toISOString()]
  ]) + (stale ? '<p class="warn"><strong>注意：快照已超過 ' + STALE_HOURS + ' 小時沒有更新。</strong>請提醒使用者打開網站（登入 Google）讓快照重新發布；在那之前仍可用這份舊資料回答。</p>' : "") + "</section>");

  /* 說明與規則 */
  const roles = obj(s.roles);
  out.push(section("about", "這份資料是什麼", "<p>" + esc(s.about) + "</p>" +
    (roles.coach || roles.dot ? "<h3>分工</h3>" + kv([].concat(roles.coach ? [["前端學習教練", roles.coach]] : [], roles.dot ? [["Dot", roles.dot]] : [])) : "") +
    "<h3>規劃規則</h3>" + list(arr(s.rules))));

  /* 學習進度 */
  out.push(section("progress", "學習進度",
    kv([["XP", st.xp], ["連續天數", st.streak + "（最佳 " + st.bestStreak + "）"], ["任務完成", st.questsDone + " / " + st.questsTotal],
      ["目前區域", st.area], ["通過的小測驗", st.quizzes], ["最近 30 天有複習的天數", st.reviewDays30], ["正式 PR 階段", s.prStage]]) +
    "<h3>區域</h3>" + table(["#", "區域", "狀態", "Boss 擊敗"], arr(s.areas).map((a) => [a.i, a.name, AREA_STATE[a.state] || a.state, dateOrNo(a.boss)])) +
    "<h3>全部任務</h3><p>學習狀態：" + esc(LEVEL_NAMES.map((n, i) => i + "＝" + n).join("、")) + "。完成／小測驗欄是日期。</p>" +
    table(["id", "任務", "區域", "優先", "分鐘", "公司驗收", "學習目標（階段）", "必修", "前置", "完成", "小測驗", "練功場", "學習狀態", "已寫解釋", "鎖住", "支線"],
      arr(s.quests).map((q) => [q.id, q.t, q.area, q.pri + (q.criticalPre ? "（驗收前置）" : ""), q.min, q.due || "", q.phase ? q.phase + (q.phaseTarget ? " " + q.phaseTarget : "") : "", q.req ? "必修" : "選修", arr(q.pre).join("、"), q.done || "", q.quiz || "",
        q.work == null ? "—" : q.work ? "合格" : "未合格", (q.level || 0) + " " + (LEVEL_NAMES[q.level || 0] || ""), q.explained ? dateOrNo(q.explained) : "", q.locked ? "是" : "", q.side ? "是" : ""])) +
    "<h3>接下來的任務</h3>" + kv([["驗收相關（含前置）", arr(obj(s.nextTasks).milestoneRelated).map(qt).join("、") || "（無）"],
      ["其他（依優先順序）", arr(obj(s.nextTasks).others).map(qt).join("、") || "（無）"], ["未列出", obj(s.nextTasks).hidden || 0]])));

  /* 公司驗收 */
  out.push(section("milestones", "公司驗收日期",
    "<p>公司驗收日期不能改，也不能降低驗收標準。</p>" + arr(s.milestones).map((x) =>
      "<h3>" + esc(x.date + " " + x.t) + "</h3>" + kv([["id", x.id], ["剩餘天數", x.daysLeft], ["已正式驗收", dateOrNo(x.accepted)],
        ["還沒完成的任務", arr(x.remainingTasks).map(qt).join("、") || "（無）"], ["剩餘任務分鐘", x.remainingMinutes]].concat(x.soft ? [["彈性說明", typeof x.soft === "string" ? x.soft : JSON.stringify(x.soft)]] : [])) +
      table(["驗收項目", "已勾選", "對應任務", "來源"], arr(x.items).map((it) => [it.t, yes(it.checked), arr(it.quests).join("、"), it.src || ""]))).join("")));

  /* 自主學習階段（第二層時間管理） */
  const lp = obj(s.learningPhases), psl = obj(lp.statusLabels);
  if (s.learningPhases) out.push(section("phases", "自主學習階段",
    "<p>" + esc(lp.note || "") + "</p>" + kv([["最近的實際學習速度（實際／預估）", lp.speedFactor == null ? "—" : "×" + lp.speedFactor], ["每個學習日的複習分鐘", lp.reviewMinutesPerDay],
      ["還沒放進任何階段的驗收必要任務", arr(lp.unassignedRequired).map(qt).join("、") || "（無）"], ["驗收前置（P1、P2，跟 P0 一樣優先）", arr(lp.criticalPrerequisites).map(qt).join("、") || "（無）"]]) +
    (arr(lp.phases).length ? table(["id", "階段", "狀態", "預計開始", "預計驗收", "實際完成", "剩餘天數", "任務完成", "剩餘分鐘", "需要／可排分鐘", "關聯公司驗收", "能力驗收條件", "需要重新評估"],
      arr(lp.phases).map((p) => { const pr = obj(p.progress), ld = p.load; return [p.id, p.name, psl[p.status] || p.status, p.startDate || "未定", p.targetDate || "未定", p.completedDate || "", p.daysLeft == null ? "" : p.daysLeft,
        (pr.done || 0) + " / " + (pr.total || 0), pr.remainingMinutes || 0, ld ? ld.needMinutes + " / " + ld.capacityMinutes : "", Object.keys(obj(p.milestoneDates)).map((m) => m + " " + p.milestoneDates[m]).join("、"),
        arr(p.criteria).join("；"), p.overdue ? "是（不是公司驗收失敗）" : ""]; })) +
      arr(lp.phases).filter((p) => arr(p.dateHistory).length).map((p) => "<h3>" + esc(p.name + " 的日期調整歷史") + "</h3>" +
        table(["時間", "欄位", "從", "到", "由誰", "原因"], arr(p.dateHistory).map((h) => [h.at, h.field, h.from || "未定", h.to || "未定", h.by === "coach" ? "AI 教練" : "使用者", h.reason || ""]))).join("")
      : "<p>（還沒有學習階段）</p>") +
    (arr(lp.warnings).length ? "<h3>排程提醒</h3><ul>" + arr(lp.warnings).map((w) => "<li>" + esc(w) + "</li>").join("") + "</ul>" : "")));

  /* 公司訓練的實際執行（A 軌） */
  const ct = obj(s.companyTraining), cl = obj(ct.statusLabels);
  if (arr(ct.items).length) out.push(section("training", "公司訓練的實際執行（A 軌）",
    "<p>" + esc(ct.note || "") + "</p>" +
    table(["驗收項目", "原定驗收日（不變）", "執行狀態", "預計執行", "實際執行", "正式驗收", "風險", "Mentor 安排備註"], arr(ct.items).map((x) => [x.t, x.dueDate, cl[x.status] || x.status, x.plannedDate || "", x.actualDate || "", yes(x.official), arr(x.risk).join("；"), x.mentorNote || ""])) +
    "<p>等待 Mentor、不要排進 B 軌的任務：" + esc(Object.keys(obj(ct.blockedQuests)).map(qt).join("、") || "（無）") + "</p>" +
    (arr(ct.history).length ? "<h3>狀態紀錄</h3>" + table(["時間", "項目", "狀態", "預計", "實際"], arr(ct.history).map((h) => [h.at, h.id, cl[h.s] || h.s, h.plan || "", h.act || ""])) : "")));

  /* 行事曆與學習統計 */
  const cal = obj(s.calendar), ls = obj(s.learningStats);
  if (arr(cal.weeks).length || ls.thisWeek) {
    const statRow = (name, x) => { x = obj(x); const B = obj(x.B), A = obj(x.A), M = x.mastery;
      return [name, (x.from || "") + "–" + (x.to || ""), B.estMinutes, B.actualMinutes, B.completionRate == null ? "—" : B.completionRate + "%", (B.done || 0) + " / " + (B.items || 0), A.minutes, M ? M.avg0 + " → " + M.avg1 : ""]; };
    const dist = (o) => Object.keys(obj(o)).map((k) => k + " " + o[k]).join("、") || "（無）";
    out.push(section("calendar", "行事曆、時間預算與學習統計",
      "<h3>每週時間預算（B 軌）</h3>" + table(["週", "可用", "緩衝", "可排", "已安排", "剩餘", "假日選做", "實際"], arr(cal.weeks).map((w) => [w.start + "–" + w.end, w.budget, w.buf, w.plan, w.scheduled, w.remaining, w.optional, w.actual])) +
      "<h3>學習統計（A 軌和 B 軌分開）</h3><p>" + esc(ls.note || "") + "</p>" +
      table(["範圍", "日期", "B 預計分鐘", "B 實際分鐘", "B 完成率", "B 完成項目", "A 公司訓練分鐘", "熟練度平均"], [["今天", ls.today], ["這週", ls.thisWeek], ["上週", ls.lastWeek], ["這個月", ls.thisMonth], ["上個月", ls.lastMonth]].filter((r) => r[1]).map((r) => statRow(r[0], r[1]))) +
      (ls.thisWeek ? kv([["這週各知識領域（分）", dist(obj(ls.thisWeek.B).byArea)], ["這週新知識／複習／實作（分）", dist(obj(ls.thisWeek.B).byKind)], ["這週沒完成的原因", dist(obj(ls.thisWeek.B).unfinishedReasons)]]) : "")));
  }

  /* 到期複習 */
  out.push(section("reviews", "到期複習",
    kv([["今天到期（記憶殿堂）", m.dueToday], ["記憶殿堂知識點", m.items], ["錯題本今天到期", mk.dueToday], ["錯題本未完成", mk.open + " / " + mk.total],
      ["費曼筆記數", m.notes]]) +
    "<h3>未來 7 天</h3>" + table(["日期", "到期數"], arr(m.next7).map((d) => [d.date, d.n])) +
    "<h3>熟練度分布</h3>" + table(["熟練度", "知識點數"], Object.keys(obj(m.byLevel)).sort().map((k) => ["Lv." + k, m.byLevel[k]])) +
    "<h3>最近的每週記憶試煉</h3>" + table(["週", "完成"], arr(m.trials).map((t) => [t.week, yes(t.done)])) +
    "<p>最近 30 天有複習的日子：" + esc(arr(m.reviewDays).join("、") || "（無）") + "</p>"));

  /* 知識弱點 */
  out.push(section("weak", "知識弱點",
    "<h3>熟練度低或錯比對多的知識點</h3>" + table(["id", "知識點", "熟練度", "答對", "答錯", "下次複習"], arr(m.weak).map((w) => [w.id, w.t, "Lv." + w.level, w.right, w.wrong, w.next])) +
    "<h3>錯題深淵（還沒清掉）</h3>" + table(["知識點", "題型"], arr(m.abyssOpen).map((a) => [qt(a.id), MEM_TYPES[a.type] || a.type])) +
    "<h3>錯題本：各課程未完成的錯題數</h3>" + table(["課程", "錯題數"], Object.keys(obj(mk.byLesson)).map((k) => [qt(k), mk.byLesson[k]]))));

  /* 每日計畫 */
  const rm = obj(pf.reviewMode), na = pf.nextAvailable;
  out.push(section("plan", "每日計畫",
    "<h3>學習偏好（B 軌）</h3>" + kv([["每天可用分鐘", pf.dailyMinutes], ["時段", pf.slot], ["假日", pf.weekend],
      ["複習模式", (rm.name || "") + "（複習 " + rm.reviewMinutes + " 分鐘，每日上限 " + rm.cap + " 題）"],
      ["下一次可用", na ? na.date + "，" + na.min + " 分鐘" : "未來 3 週都沒有排學習時間"]]) +
    "<h3>未來 14 天可用時間</h3>" + table(["日期", "可用分鐘", "自由安排", "緩衝", "可排", "時段", "開始"], arr(pf.next14).map((d) => [d.date, d.min, d.free ? "是" : "", d.buf == null ? "" : d.buf, d.plan == null ? "" : d.plan, d.slot || "", d.time || ""])) +
    "<h3>計畫方向</h3>" + kv([["這週方向", p.weekDirection ? p.weekDirection.start + " 起：" + (p.weekDirection.note || "") : "（無）"], ["最近一次匯入的重點", p.lastNote || "（無）"]]) +
    "<h3>每天的項目（前後 14 天內）</h3>" + (arr(p.days).length ? arr(p.days).map((d) =>
      "<h4>" + esc(d.date + (d.focus ? " · " + d.focus : "") + (d.rest ? " · 休息日" : "")) + "</h4>" +
      table(["任務 id", "項目", "預計分鐘", "實際分鐘", "開始–結束", "狀態", "類型", "難度", "測驗／實作", "卡關原因", "備註"], arr(d.items).map((it) => [it.id || "", it.t + (it.moved ? "（已移到 " + it.moved + "）" : "") + (it.from ? "（從 " + it.from + " 移來）" : ""), it.min, it.act == null ? "" : it.act,
        it.t0 || it.t1 ? (it.t0 || "") + "–" + (it.t1 || "") : "", STATUS_NAMES[it.s] || it.s, KIND_NAMES[it.k] || it.k || "", it.dif || "", [it.quiz, it.work].filter(Boolean).map((r) => RESULT_NAMES[r] || r).join("／"), STUCK_NAMES[it.sr] || it.sr || "", [it.res, it.memo].filter(Boolean).join("；")])) +
      (d.actual != null || d.itemsActual != null || d.note || arr(d.co).length || d.budget ? kv([].concat(d.budget ? [["這天可用", obj(d.budget).min + " 分（緩衝 " + obj(d.budget).buf + "，可排 " + obj(d.budget).plan + "）"]] : [], d.actual != null ? [["實際分鐘（每日回報）", d.actual]] : [], d.itemsActual != null ? [["各項目實際分鐘合計", d.itemsActual]] : [], d.note ? [["心得", d.note]] : [], arr(d.co).length ? [["公司訓練提醒", arr(d.co).join("；")]] : [])) : "") +
      (arr(d.orig).length ? "<p>原計畫：" + esc(arr(d.orig).map((o) => (o.id ? o.id + " " : "") + o.t + " " + o.min + " 分").join("、")) + "</p>" : "")).join("") : "<p>（還沒有計畫）</p>") +
    "<h3>匯入紀錄</h3>" + table(["時間", "模式", "從", "到", "天數"], arr(p.imports).map((h) => [h.at, h.mode === "week" ? "一週方向" : "單日", h.from, h.to, h.n])) +
    "<h3>計畫修改紀錄（原計畫和成果都保留）</h3>" + table(["時間", "日期", "動作", "項目", "移到／數值"], arr(p.revisions).map((r) => [r.at, r.d, REV_NAMES[r.op] || r.op, r.t, r.to || (r.from != null ? r.from + " → " + r.n : r.n == null ? "" : r.n)])) +
    (p.timer ? "<p>計時中：" + esc(p.timer.t + "（" + p.timer.date + " 開始於 " + taipei(p.timer.startedAt) + "）") + "</p>" : "") +
    "<h3>公司工作紀錄（A 軌，不算個人學習時間）</h3><p>文字內容：" + esc(s.companyLogText === "included" ? "有放" : "使用者選擇不放，只有日期和相關任務") + "</p>" +
    table(["日期", "公司訓練分鐘", "相關任務", "做了什麼", "問題", "回饋", "下一步"], arr(s.companyLog).map((c) => [c.date, c.minutes || "", arr(c.relatedTasks).join("、"), c.did || "", c.issue || "", c.fb || "", c.next || ""])) +
    "<h3>公司實作證據</h3><p>已在公司做過的實作只排知識驗收（小測驗＋用自己的話解釋），不重複練習。</p>" +
    table(["任務", "日期", "已通過知識驗收"], arr(s.evidence).map((e) => [qt(e.id), e.date, yes(e.recognized)]))));

  /* 計畫匯入格式 */
  out.push(section("import", "計畫匯入 JSON 格式",
    "<p>要給新計畫時，在回覆最後附上一段 <code>```json</code> 區塊，使用者會整段貼回網站匯入。只用上面「全部任務」裡存在的任務 id；複習、錯題、休息類項目 id 用空字串。</p>" +
    "<h3>範例（planFormat）</h3><pre>" + esc(s.planFormat) + "</pre>" +
    (s.planFormatNote ? "<p>" + esc(s.planFormatNote) + "</p>" : "") +
    (s.planSchema ? "<h3>JSON Schema（planSchema）</h3><pre>" + esc(JSON.stringify(s.planSchema, null, 2)) + "</pre>" : "")));

  /* 完整 JSON */
  out.push(section("raw", "完整快照 JSON", "<p>上面的內容都來自這份 JSON（schema " + esc(s.schema) + "）。要精確的數值時以這裡為準。</p><pre id=\"snapshot-json\">" + esc(JSON.stringify(s, null, 1)) + "</pre>"));

  return page("前端學習快照（唯讀）· " + (s.today || ""),
    "<header><h1>前端學習快照（唯讀）</h1><p>前端冒險地圖產生的學習進度。這一頁只能讀，不能修改任何資料。最後同步：<strong>" + esc(taipei(syncedAt) || "不明") + "</strong>" + (ag ? "（" + esc(ag.text) + "）" : "") + "</p>" +
    '<nav>目錄：<a href="#sync">最後同步時間</a> · <a href="#progress">學習進度</a> · <a href="#milestones">公司驗收日期</a> · <a href="#phases">自主學習階段</a> · <a href="#training">公司訓練執行</a> · <a href="#calendar">行事曆與統計</a> · <a href="#reviews">到期複習</a> · <a href="#weak">知識弱點</a> · <a href="#plan">每日計畫</a> · <a href="#import">計畫匯入 JSON 格式</a> · <a href="#raw">完整快照 JSON</a></nav></header>' +
    "<main>" + out.join("") + "</main>");
}

function page(title, body){
  return '<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="robots" content="noindex,nofollow,noarchive,nosnippet"><meta name="referrer" content="no-referrer"><title>' + esc(title) + "</title>" +
    "<style>body{font:15px/1.6 system-ui,sans-serif;max-width:980px;margin:0 auto;padding:16px;color:#1d2430}h2{border-bottom:2px solid #ccd;margin-top:2em}" +
    "table{border-collapse:collapse;width:100%;font-size:13px;margin:.5em 0}th,td{border:1px solid #ccd;padding:3px 6px;text-align:left;vertical-align:top}th{background:#eef}" +
    "dl{display:grid;grid-template-columns:max-content 1fr;gap:2px 12px}dt{font-weight:600}dd{margin:0}pre{white-space:pre-wrap;word-break:break-all;background:#f5f5f8;padding:8px;font-size:12px}" +
    ".warn{background:#fff3cd;padding:8px}</style></head><body>" + body + "</body></html>";
}

function respond(status, body, type){
  return new Response(body, {status, headers: Object.assign({"Content-Type": (type || "text/html") + "; charset=utf-8"}, SECURITY_HEADERS)});
}
const notFound = () => respond(404, page("找不到快照", "<h1>找不到快照</h1><p>這個網址不存在，或唯讀網址已經重新產生、停用。請到網站的「AI 教練」複製最新的網址。</p>"));

/* ---------- 請求處理 ---------- */
async function handle(request, env, fetchImpl){
  env = env || {}; fetchImpl = fetchImpl || fetch;
  if (request.method !== "GET" && request.method !== "HEAD") return respond(405, "Method Not Allowed", "text/plain");
  const url = new URL(request.url), path = url.pathname;
  if (path === "/robots.txt") return respond(200, ROBOTS, "text/plain");
  if (path === "/") return respond(200, page("唯讀快照", "<h1>唯讀快照</h1><p>這裡沒有公開內容。</p>"));
  const mt = /^\/s\/([^/]+)\/?$/.exec(path);
  if (!mt || !TOKEN_RE.test(mt[1])) return notFound();
  const project = env.PROJECT_ID || DEFAULT_PROJECT_ID;
  const api = "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(project) + "/databases/(default)/documents/coach/" + mt[1];
  let res;
  try { res = await fetchImpl(api, {headers: {"Accept": "application/json"}, cf: {cacheTtl: 0, cacheEverything: false}}); }
  catch (e) { return respond(502, page("暫時讀不到", "<h1>暫時讀不到快照</h1><p>連不上資料庫，請稍後再試。</p>")); }
  if (res.status === 404 || res.status === 403) return notFound();
  if (!res.ok) return respond(502, page("暫時讀不到", "<h1>暫時讀不到快照</h1><p>資料庫回應 " + esc(res.status) + "，請稍後再試。</p>"));
  let snap, updatedAt;
  try {
    const doc = await res.json(), f = obj(doc.fields);
    snap = JSON.parse(obj(f.json).stringValue);
    updatedAt = obj(f.updatedAt).stringValue || "";
  } catch (e) { return respond(502, page("快照格式錯誤", "<h1>快照格式錯誤</h1><p>請到網站按「立即更新」重新發布。</p>")); }
  if (!snap || snap.app !== "frontend-quest-coach") return notFound();
  return respond(200, renderSnapshotPage(snap, {updatedAt, now: Date.now()}));
}

export { renderSnapshotPage, handle, TOKEN_RE, ROBOTS };
export default { fetch: (request, env) => handle(request, env) };
