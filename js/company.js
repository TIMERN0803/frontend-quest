/* 公司實務：驗收時程總覽、公司實務支線、學習狀態（遊戲通關 ≠ 正式驗收）、正式 PR 進度、錯題本與複習、第二三個月規劃。
   要在 ui.js、lesson.js、workbench.js 之後，main.js 之前載入。資料定義在 plan.js。 */
"use strict";

/* ---------- 日期 ---------- */
function daysBetween(a, b){ var pa = a.split("-"), pb = b.split("-"); return Math.round((new Date(+pb[0], +pb[1]-1, +pb[2]) - new Date(+pa[0], +pa[1]-1, +pa[2])) / 864e5); }
function md(d){ var p = d.split("-"); return (+p[1]) + "/" + (+p[2]); }
function ymd(d){ return d.replace(/-/g, "/"); }
function dueLabel(d){
  var n = daysBetween(today(), d);
  return n === 0 ? "今天" : n > 0 ? "還有 " + n + " 天" : "已過 " + (-n) + " 天";
}

/* ---------- 學習狀態 ---------- */
function autoLevel(id){
  if (st.done[id] || st.work[id]) return 2;
  if (st.quiz[id]) return 1;
  return 0;
}
function levelOf(id){
  var m = st.level[id], lv = autoLevel(id);
  if (m && m.lv === 5 && m.mentor) return 5;
  if (m && m.lv >= 3 && m.lv <= 4) lv = Math.max(lv, m.lv);
  return lv;
}
function setLevel(id, lv, extra){
  var cur = st.level[id] || {};
  if (lv < 5 && cur.lv === 5) return;   // 已經由 Mentor 確認的，不會被自評蓋掉
  if (lv < 5 && (cur.lv || 0) >= lv) return;
  st.level[id] = Object.assign({lv:lv, date:today()}, extra || {});
}
function levelPills(id){
  var lv = levelOf(id);
  return '<ol class="lvl" aria-label="學習狀態：' + esc(LEVELS[lv].n) + '">' + LEVELS.map(function(L, i){
    return '<li class="' + (i <= lv ? "on" : "") + (i === lv ? " cur" : "") + (i === 5 ? " real" : "") + '" title="' + esc(L.how) + '">' + esc(L.n) + '</li>';
  }).join("") + '</ol>';
}

/* 用自己的話解釋：太短、或整段從課程抄來的，不算 */
function norm(t){ return String(t).replace(/[\s`*，。、：:；;！!？?（）()「」"'\-]/g, "").toLowerCase(); }
function copiedFrom(text, src){
  var a = norm(text), b = norm(src), W = 14;
  if (a.length < W) return false;
  for (var i = 0; i + W <= a.length; i += 3){ if (b.indexOf(a.slice(i, i + W)) >= 0) return true; }
  return false;
}
function lessonBlob(id){
  var L = LESSONS[id], q = QUEST_INDEX[id] ? QUEST_INDEX[id].q : {}, w = WORK[id] || {};
  var hints = (w.checks || []).map(function(c){ return typeof c.hint === "string" ? c.hint : ""; }).join("\n");
  return JSON.stringify(L || {}) + "\n" + (q.d || "") + (q.c || "") + "\n" + hints + "\n" + (w.howto || []).join("\n");
}
function explainProblem(id, text){
  if (norm(text).length < 40) return "再多寫一點：至少 40 個字，寫出「為什麼這樣寫」和「如果寫錯會看到什麼」。";
  if (copiedFrom(text, lessonBlob(id))) return "有一段跟課程或提示的文字一模一樣。請換成你自己的說法，例如用工作上的例子來解釋。";
  return "";
}

/* ---------- 任務對話框裡的「學習資訊」和「學習狀態」 ---------- */
function metaChips(id){
  var m = metaOf(id), ms = MS_INDEX[m.due], q = QUEST_INDEX[id].q;
  var pre = m.pre.filter(function(p){ return QUEST_INDEX[p]; });
  return '<div class="meta-row">' +
    '<span class="tag pri-' + m.pri + '">' + m.pri + '</span>' +
    '<span class="tag ' + (m.req ? "req" : "opt") + '">' + (m.req ? "必修" : "選修") + '</span>' +
    (q.track === "company" ? '<span class="tag co">公司實務支線</span>' : "") +
    (q.gate === false && q.track !== "company" ? '<span class="tag new">第二階段新增 · 不影響 Boss</span>' : "") +
    '<span class="tag">約 ' + m.min + ' 分鐘</span>' +
    (ms ? '<span class="tag due">對應驗收 ' + md(ms.date) + '</span>' : "") +
    (typeof gptCritical === "function" && gptCritical()[id] ? '<span class="tag crit" title="這個 P1／P2 是驗收必要任務的前置條件，排程時跟 P0 一樣優先">驗收前置</span>' : "") +
    (typeof gptPhaseOf === "function" ? phaseChip(id) : "") + '</div>' +
    (pre.length ? '<p class="hint">前置知識：' + pre.map(function(p){ return '<button class="linkbtn" data-act="quest" data-q="' + p + '">' + esc(QUEST_INDEX[p].q.t) + (st.done[p] ? " ✓" : "") + '</button>'; }).join("、") + '</p>' : "") +
    (m.alt && QUEST_INDEX[m.alt] ? '<p class="hint">這題是選修，工作上更常用的是 B2B 情境題：<button class="linkbtn" data-act="quest" data-q="' + m.alt + '">' + esc(QUEST_INDEX[m.alt].q.t) + '</button></p>' : "");
}
function levelSection(id){
  var lv = levelOf(id), open = questOpen(id), m = st.level[id] || {}, ex = st.explain[id];
  var html = '<div class="lv-box"><div class="lv-head"><b>學習狀態</b><span class="hint">遊戲任務完成只代表「能跟著範例完成」，不等於正式驗收。</span></div>' + levelPills(id);
  html += '<p class="hint">目前：<b>' + esc(LEVELS[lv].n) + '</b>' + (lv < 5 ? '。下一級「' + esc(LEVELS[lv + 1].n) + '」：' + esc(LEVELS[lv + 1].how) + '。' : '（' + esc(m.mentor) + ' · ' + esc(m.date) + '）') + '</p>';
  var acts = [];
  if (WORK[id] && open && lv >= 2 && lv < 3) acts.push('<button class="btn small" data-act="work-indep" data-k="' + id + '">獨立挑戰（不看提示重做）</button>');
  if (WORK[id] && open && lv >= 3) acts.push('<button class="btn ghost small" data-act="work-indep" data-k="' + id + '">再做一次獨立挑戰</button>');
  if (acts.length) html += '<div class="row">' + acts.join("") + '</div>';
  if (lv >= 2 || ex){
    html += '<details class="lv-more"' + (lv === 3 && !ex ? " open" : "") + '><summary>用自己的話解釋' + (ex ? "（已寫）" : "") + '</summary>' +
      '<p class="hint">寫出：這段程式碼為什麼這樣寫？如果寫錯，畫面或 DevTools 會看到什麼？怎麼找出原因？不要抄課程的句子。</p>' +
      '<textarea class="work-input lv-ta" id="explain-' + id + '" aria-label="用自己的話解釋">' + esc(ex ? ex.text : "") + '</textarea>' +
      '<div class="row"><button class="btn sky small" data-act="explain-save" data-q="' + id + '">儲存我的解釋</button><span class="hint" id="explain-fb-' + id + '">' + (ex ? "上次儲存：" + esc(ex.date) : "") + '</span></div></details>';
  }
  html += '<details class="lv-more"><summary>Mentor 確認：正式實務驗收</summary>' +
    (m.lv === 5 ? '<p><span class="pass-tag">已由 ' + esc(m.mentor) + ' 確認</span> ' + esc(m.date) + (m.note ? "：" + esc(m.note) : "") + '</p><button class="linkbtn" data-act="mentor-undo" data-q="' + id + '">記錯了，取消這筆紀錄</button>'
      : '<p class="hint">只有在公司正式專案裡做到、而且 Mentor 當面或在 PR 上確認過，才記錄這一級。網站不會自動給。</p>' +
        '<div class="boss-form"><label class="hint" for="mentor-' + id + '">Mentor 名字</label><input id="mentor-' + id + '" type="text" autocomplete="off">' +
        '<label class="hint" for="mnote-' + id + '">在哪裡做到（例如 PR 名稱、Jira 單號）</label><input id="mnote-' + id + '" type="text" autocomplete="off">' +
        '<button class="btn small" data-act="mentor-ok" data-q="' + id + '">記錄 Mentor 確認</button></div>') + '</details></div>';
  return html;
}

/* ---------- 自主學習階段（第二層時間管理；規則在 phase-core.js） ---------- */
var coUI = {group:"pri", phase:"all", delArm:""};
function phaseChip(id){
  var p = gptPhaseOf(id); if (!p) return "";
  var od = phaseOverdue(p, today());
  return '<span class="tag ph-tag' + (od ? " ph-over" : "") + '" title="自主學習階段：' + esc(p.name) + '">學習目標 ' + (p.targetDate ? md(p.targetDate) : "未定") + (od ? "・已過" : "") + '</span>';
}
/* 課程總表的「學習目標」欄 */
function phaseCell(id){
  var p = gptPhaseOf(id); if (!p) return '<span class="hint">未排入階段</span>';
  var od = phaseOverdue(p, today());
  return '<span class="ph-cell">' + (p.targetDate ? '<b>' + md(p.targetDate) + '</b> ' : '<b>未定</b> ') + '<span class="hint">' + esc(p.name) + '・' + PHASE_STATUS[p.status] + '</span>' +
    (od ? '<br><span class="tag ph-over" title="階段目標已過：請重新評估（不代表公司驗收失敗）">請重新評估</span>' : "") + '</span>';
}
function phaseMsLabel(m){ return MS_INDEX[m] ? m + " " + md(MS_INDEX[m].date) : m; }
function phaseForm(p){
  var key = p ? p.id : "new", f = function(n){ return 'ph-' + n + '-' + key; }, v = p || {name:"", questIds:[], startDate:"", targetDate:"", completedDate:"", criteria:[], status:"none", milestoneIds:[], note:""};
  return '<div class="boss-form ph-form">' +
    (p ? "" : '<label class="hint" for="' + f("id") + '">階段 id（英數字、- 或 _，例如 ph1；之後 AI 教練用這個 id 調整）</label><input id="' + f("id") + '" type="text" autocomplete="off" maxlength="20">') +
    '<label class="hint" for="' + f("name") + '">階段名稱</label><input id="' + f("name") + '" type="text" autocomplete="off" maxlength="40" value="' + esc(v.name) + '">' +
    '<label class="hint" for="' + f("start") + '">預計開始日期</label><input id="' + f("start") + '" type="date" value="' + esc(v.startDate) + '">' +
    '<label class="hint" for="' + f("target") + '">預計驗收日期（階段目標，可以滾動調整）</label><input id="' + f("target") + '" type="date" value="' + esc(v.targetDate) + '">' +
    '<label class="hint" for="' + f("done") + '">實際完成日期</label><input id="' + f("done") + '" type="date" value="' + esc(v.completedDate) + '">' +
    '<label class="hint" for="' + f("status") + '">階段狀態</label><select id="' + f("status") + '">' + PHASE_STATUS_KEYS.map(function(k){ return '<option value="' + k + '"' + (v.status === k ? " selected" : "") + '>' + PHASE_STATUS[k] + '</option>'; }).join("") + '</select>' +
    '<label class="hint" for="' + f("q") + '">關聯任務 id（用空白隔開，例如 c1 c2 t1）</label><input id="' + f("q") + '" type="text" autocomplete="off" value="' + esc(v.questIds.join(" ")) + '">' +
    '<label class="hint" for="' + f("crit") + '">階段能力驗收條件（一行一條）</label><textarea id="' + f("crit") + '" rows="3">' + esc(v.criteria.join("\n")) + '</textarea>' +
    '<fieldset class="ph-ms"><legend class="hint">關聯公司里程碑（只是關聯，不會改公司驗收日期）</legend>' + MILESTONES.map(function(m){
      return '<label class="ck"><input type="checkbox" name="' + f("ms") + '" value="' + m.id + '"' + (v.milestoneIds.indexOf(m.id) >= 0 ? " checked" : "") + '> <span>' + esc(phaseMsLabel(m.id)) + ' ' + esc(m.t) + '</span></label>'; }).join("") + '</fieldset>' +
    '<label class="hint" for="' + f("note") + '">備註（選填）</label><input id="' + f("note") + '" type="text" autocomplete="off" maxlength="200" value="' + esc(v.note) + '">' +
    '<label class="hint" for="' + f("why") + '">這次調整的原因（會記進日期調整歷史，選填）</label><input id="' + f("why") + '" type="text" autocomplete="off" maxlength="120">' +
    '<div class="row"><button class="btn small" data-act="phase-save" data-p="' + key + '">' + (p ? "儲存這個階段" : "新增階段") + '</button>' +
    (p ? '<button class="linkbtn" data-act="phase-del" data-p="' + key + '">' + (coUI.delArm === key ? "再按一次確認刪除（會先自動備份）" : "刪除這個階段") + '</button>' : "") +
    '<span class="hint" id="ph-fb-' + key + '" role="status"></span></div></div>';
}
function phaseCard(p, ctx, load){
  var now = today(), pr = phaseProgress(p, ctx), L = load[p.id], od = phaseOverdue(p, now), left = p.targetDate ? daysBetween(now, p.targetDate) : null;
  var hist = p.dateHistory.map(function(h){ return '<li>' + esc(h.at) + '　' + esc(PHASE_FIELD_NAMES[h.field]) + ' ' + esc(h.from ? md(h.from) : "未定") + ' → ' + esc(h.to ? md(h.to) : "未定") + '（' + (h.by === "coach" ? "AI 教練" : "自己") + '）' + (h.reason ? '<span class="hint">' + esc(h.reason) + '</span>' : "") + '</li>'; })
    .concat(p.statusHistory.map(function(h){ return '<li>' + esc(h.at) + '　狀態 ' + esc(PHASE_STATUS[h.from] || "") + ' → ' + esc(PHASE_STATUS[h.to]) + '（' + (h.by === "coach" ? "AI 教練" : "自己") + '）' + (h.reason ? '<span class="hint">' + esc(h.reason) + '</span>' : "") + '</li>'; }));
  return '<article class="ph-card s-' + p.status + (od ? " over" : "") + '" id="phase-' + esc(p.id) + '"><div class="ph-head"><h4>' + esc(p.name) + ' <code class="ic">' + esc(p.id) + '</code></h4><span class="tag ph-st">' + PHASE_STATUS[p.status] + '</span></div>' +
    '<p class="hint">預計 ' + (p.startDate ? md(p.startDate) : "未定") + ' → <b>' + (p.targetDate ? md(p.targetDate) : "未定") + '</b>' + (left == null ? "" : left >= 0 ? "（剩 " + left + " 天）" : "（已過 " + (-left) + " 天）") +
      (p.completedDate ? '・實際完成 ' + md(p.completedDate) : "") + '・任務 ' + pr.done + ' / ' + pr.total + (pr.leftMin ? '・還要約 ' + Math.round(pr.leftMin / 6) / 10 + ' 小時' : "") +
      (L ? '・到目標日累計需要 ' + L.need + ' 分、可排 ' + L.cap + ' 分' : "") + '</p>' +
    (od ? '<p class="warn-note">階段目標 ' + md(p.targetDate) + ' 已經過了：請依實際進度重新評估（把快照交給 AI 學習教練，或自己調整日期）。這<b>不代表</b>公司驗收失敗，公司驗收日期與結果另外看上面的時程。</p>' : "") +
    (L && !L.ok && !od ? '<p class="hint co-risk">依每日可用時間（已扣緩衝和複習）估算，到 ' + md(p.targetDate) + ' 排不完：建議請 AI 教練重新評估份量或日期。</p>' : "") +
    (p.milestoneIds.length ? '<p class="hint">關聯公司驗收：' + p.milestoneIds.map(function(m){ return esc(phaseMsLabel(m)); }).join("、") + '（公司驗收日期不會因為階段調整而改變）</p>' : "") +
    (pr.blocked.length ? '<p class="hint">等待 Mentor 安排：' + pr.blocked.map(function(id){ return esc(id); }).join(" ") + '</p>' : "") +
    (p.criteria.length ? '<p class="hint">階段能力驗收條件：</p><ul class="rules">' + p.criteria.map(function(c){ return '<li>' + esc(c) + '</li>'; }).join("") + '</ul>' : "") +
    (p.questIds.length ? '<p class="hint">任務：' + p.questIds.map(function(id){ return QUEST_INDEX[id] ? '<button class="linkbtn" data-act="quest" data-q="' + id + '">' + esc(QUEST_INDEX[id].q.t) + (st.done[id] ? " ✓" : "") + '</button>' : esc(id); }).join("、") + '</p>' : "") +
    (p.note ? '<p class="hint">備註：' + esc(p.note) + '</p>' : "") +
    (hist.length ? '<details class="lv-more"><summary>日期調整歷史（' + hist.length + '）</summary><ul class="rules">' + hist.join("") + '</ul></details>' : "") +
    '<details class="lv-more"><summary>編輯這個階段</summary>' + phaseForm(p) + '</details></article>';
}
function phaseSection(){
  var list = phaseSorted(gptPhases()), ctx = gptPhaseCtx(), load = phaseLoad(list, ctx), warns = phaseWarnings(list, ctx), un = phaseUnassigned(list, ctx);
  return '<section class="card panel co-wide" id="phases"><h3>自主學習階段</h3>' +
    '<p class="hint">三層時間管理：① 公司正式驗收日期（上面的時程，不會改）② 自主學習階段的目標日期（這裡，由 AI 前端學習教練規劃，可以依進度滾動調整，每次改日期都留歷史）③ 每日學習排程（學習計畫與行事曆）。階段目標超過只代表要重新評估，不等於公司驗收失敗。</p>' +
    (list.length ? '<div class="ph-list">' + list.map(function(p){ return phaseCard(p, ctx, load); }).join("") + '</div>'
      : '<p class="hint">還沒有學習階段。階段日期由 AI 前端學習教練規劃：到「學習計畫 → 規劃」複製提示詞（或複製教練快照），教練回覆的 JSON 加上 phases 就能匯入；也可以在下面自己新增。</p>') +
    (list.length && un.length ? '<p class="hint co-risk">還沒放進任何階段的驗收必要任務：' + un.map(function(id){ return '<button class="linkbtn" data-act="quest" data-q="' + id + '">' + esc(id) + '</button>'; }).join(" ") + '</p>' : "") +
    (warns.length ? '<details class="lv-more"' + (warns.length <= 3 ? " open" : "") + '><summary>排程提醒（' + warns.length + '）</summary><ul class="rules gpt-warn">' + warns.map(function(w){ return '<li>' + esc(w) + '</li>'; }).join("") + '</ul></details>' : "") +
    '<div class="row"><button class="btn sky small" data-act="gpt-open" data-tab="plan">請 AI 教練規劃／調整階段</button></div>' +
    '<details class="lv-more"><summary>自己新增一個階段</summary>' + phaseForm(null) + '</details></section>';
}
/* 讀表單、檢查、存起來。回傳 {err} 或 {ch} */
function phaseSave(key){
  var g = function(n){ var el = document.getElementById("ph-" + n + "-" + key); return el ? el.value.trim() : ""; };
  var list = phaseNormalize(JSON.parse(JSON.stringify(gptPhases()))), id = key === "new" ? g("id") : key;
  if (!PHASE_ID_RE.test(id)) return {err:"階段 id 只能用英數字、- 或 _（最多 20 字）"};
  if (key === "new" && phaseFind(list, id)) return {err:"已經有 id「" + id + "」的階段"};
  if (key === "new" && list.length >= PHASE_MAX) return {err:"階段最多 " + PHASE_MAX + " 個"};
  var name = g("name"), note = g("note"), why = g("why"), crit = g("crit").split(/\n+/).map(function(c){ return c.trim(); }).filter(Boolean);
  var bad = [];
  [name, note, why].concat(crit).forEach(function(t){ privacyIssues(t).forEach(function(x){ if (bad.indexOf(x) < 0) bad.push(x); }); });
  if (bad.length) return {err:"看起來有" + bad.join("、") + "。請改寫成自己的話再存。"};
  var qs = g("q").split(/[\s,，、]+/).filter(Boolean).filter(function(q, i, a){ return a.indexOf(q) === i; }), badQ = qs.filter(function(q){ return !QUEST_INDEX[q]; });
  if (badQ.length) return {err:"找不到任務 id：" + badQ.join(" ")};
  var start = g("start"), target = g("target"), done = g("done"), status = g("status");
  if (start && target && start > target) return {err:"預計開始日期不能晚於預計驗收日期"};
  if (status === "passed" && !done) done = today();
  var ms = Array.prototype.slice.call(document.querySelectorAll('input[name="ph-ms-' + key + '"]:checked')).map(function(x){ return x.value; });
  var block = phaseRemoveBlock(list, id, qs, gptPhaseCtx());
  if (block) return {err:block};
  var p = phaseFind(list, id);
  if (!p){ p = phaseNew(id, gptStamp()); list.push(p); }
  var ch = phaseUpdate(p, {name:name || id, questIds:qs, startDate:start, targetDate:target, completedDate:done, criteria:crit, status:status, milestoneIds:ms, note:note}, "self", gptStamp(), why);
  st.learningPhases = list;
  return {ch:key === "new" ? ["新增階段"].concat(ch) : ch};
}
/* 課程總表：依優先級或學習階段分組，可以只看某個階段 */
function courseTable(byPri){
  var list = phaseSorted(gptPhases()), f = coUI.phase;
  if (f !== "all" && f !== "none" && !phaseFind(list, f)) f = coUI.phase = "all";
  var keep = function(id){ if (f === "all") return true; var inAny = list.some(function(p){ return p.questIds.indexOf(id) >= 0; }); return f === "none" ? !inAny : phaseFind(list, f).questIds.indexOf(id) >= 0; };
  var ctl = '<div class="row co-ctl"><label class="hint" for="co-group">分組</label><select id="co-group"><option value="pri"' + (coUI.group === "pri" ? " selected" : "") + '>優先級（P0／P1／P2）</option><option value="phase"' + (coUI.group === "phase" ? " selected" : "") + '>學習階段</option></select>' +
    '<label class="hint" for="co-phase">篩選學習階段</label><select id="co-phase"><option value="all">全部任務</option>' + list.map(function(p){ return '<option value="' + esc(p.id) + '"' + (f === p.id ? " selected" : "") + '>' + esc(p.name) + (p.targetDate ? "（" + md(p.targetDate) + "）" : "") + '</option>'; }).join("") +
    '<option value="none"' + (f === "none" ? " selected" : "") + '>未排入階段</option></select></div>';
  var html = "";
  if (coUI.group === "phase"){
    var groups = list.map(function(p){ return {k:p.id, t:p.name + "（目標 " + (p.targetDate ? md(p.targetDate) : "未定") + "・" + PHASE_STATUS[p.status] + (phaseOverdue(p, today()) ? "・已過，請重新評估" : "") + "）", ids:p.questIds.filter(function(id){ return QUEST_INDEX[id]; })}; });
    var inAny = {}; list.forEach(function(p){ p.questIds.forEach(function(id){ inAny[id] = 1; }); });
    groups.push({k:"none", t:"未排入階段", ids:Object.keys(QUEST_INDEX).filter(function(id){ return !inAny[id]; })});
    groups = groups.filter(function(gp){ return f === "all" || gp.k === f; });
    html = groups.map(function(gp){
      var ids = phaseTopo(gp.ids.slice().sort(function(a, b){ var ra = phaseRank(a, gptPriOf, gptCritical()), rb = phaseRank(b, gptPriOf, gptCritical()); return ra - rb; }), gptPreOf);
      return '<details class="lv-more" open><summary>' + esc(gp.t) + '（' + ids.length + ' 個任務）</summary>' + (ids.length ? questTable(ids, true) : '<p class="hint">沒有任務。</p>') + '</details>';
    }).join("");
  } else {
    html = ["P0","P1","P2"].map(function(p){ var ids = byPri[p].filter(keep); return '<details class="lv-more"' + (p === "P0" || f !== "all" ? " open" : "") + '><summary>' + p + '（' + ids.length + ' 個任務）</summary>' + questTable(ids, true) + '</details>'; }).join("");
  }
  return ctl + html;
}

/* ---------- 實務畫面 ---------- */
function companyQuests(){ var o = []; STAGES.forEach(function(sg){ sg.quests.forEach(function(q){ if (q.track === "company") o.push(q.id); }); }); return o; }
function questRow(id, showDue){
  var e = QUEST_INDEX[id], q = e.q, m = metaOf(id), lv = levelOf(id);
  var crit = typeof gptCritical === "function" && gptCritical()[id];
  return '<tr><td><button class="linkbtn" data-act="quest" data-q="' + id + '">' + esc(q.t) + '</button>' + (q.track === "company" ? ' <span class="tag co">支線</span>' : "") + '</td>' +
    '<td><span class="tag pri-' + m.pri + '">' + m.pri + '</span>' + (crit ? ' <span class="tag crit" title="P1／P2，但是驗收必要任務的前置條件，排程時跟 P0 一樣優先">驗收前置</span>' : "") + '</td><td>' + (m.req ? "必修" : "選修") + '</td><td>' + m.min + '</td>' +
    (showDue ? '<td>' + (MS_INDEX[m.due] ? md(MS_INDEX[m.due].date) : "") + '</td><td>' + (typeof gptPhaseOf === "function" ? phaseCell(id) : "") + '</td>' : "") +
    '<td>' + (st.done[id] ? '<span class="ok-ink">完成</span>' : (questOpen(id) ? "可以做" : "未解鎖")) + '</td>' +
    '<td><span class="lvtag l' + lv + '">' + esc(LEVELS[lv].n) + '</span></td></tr>';
}
function questTable(ids, showDue){
  return '<div class="ltable-wrap"><table class="lt co-table"><thead><tr><th scope="col">任務</th><th scope="col">優先</th><th scope="col">必／選</th><th scope="col">分鐘</th>' + (showDue ? '<th scope="col">公司驗收</th><th scope="col">學習目標</th>' : "") + '<th scope="col">遊戲進度</th><th scope="col">學習狀態</th></tr></thead><tbody>' +
    ids.map(function(id){ return questRow(id, showDue); }).join("") + '</tbody></table></div>';
}
function msProgress(ms){
  var ids = [], done = 0, real = 0, items = ms.items, chk = 0;
  items.forEach(function(it){ (it.q || []).forEach(function(id){ if (ids.indexOf(id) < 0) ids.push(id); }); if (st.checks[it.id]) chk++; });
  ids.forEach(function(id){ if (st.done[id]) done++; if (levelOf(id) === 5) real++; });
  return {ids:ids, done:done, real:real, chk:chk};
}
function renderMilestone(ms){
  var p = msProgress(ms), acc = st.accept[ms.id], n = daysBetween(today(), ms.date);
  var cls = acc ? "accepted" : n < 0 ? "past" : n <= 14 ? "soon" : "";
  var items = ms.items.map(function(it){
    var on = !!st.checks[it.id];
    var qs = (it.q || []).map(function(id){ return '<button class="linkbtn" data-act="quest" data-q="' + id + '">' + esc(QUEST_INDEX[id].q.t) + (st.done[id] ? " ✓" : "") + '</button>'; }).join("、");
    return '<li><label class="ck"><input type="checkbox" data-act="ms-check" data-c="' + it.id + '"' + (on ? " checked" : "") + '> <span>' + esc(it.t) + '</span></label>' +
      (it.src === "company" ? '<span class="hint">教材由公司／Mentor 提供，網站不另外編內容；準備好了就自己打勾。</span>' : '<span class="hint">網站練習：' + qs + '</span>') +
      (typeof coTrainItemHTML === "function" ? coTrainItemHTML(ms, it) : "") + '</li>';
  }).join("");
  return '<article class="ms ' + cls + '"><div class="ms-date"><b>' + ymd(ms.date) + '</b><span>' + (acc ? "已驗收" : dueLabel(ms.date)) + '</span></div><div class="ms-body">' +
    '<h4>' + esc(ms.t) + '</h4>' +
    (ms.soft ? '<p class="soft-date">' + ymd(ms.soft.date) + '：' + esc(ms.soft.t) + '（' + dueLabel(ms.soft.date) + '）</p>' : "") +
    '<ul class="ms-items">' + items + '</ul>' +
    '<p class="hint">準備進度：自己打勾 ' + p.chk + ' / ' + ms.items.length + (p.ids.length ? '，網站任務完成 ' + p.done + ' / ' + p.ids.length + '，Mentor 確認 ' + p.real + ' / ' + p.ids.length : "") + '。打勾和任務完成都只是準備，正式驗收要公司確認。</p>' +
    (acc ? '<p><span class="pass-tag">公司正式驗收通過</span> ' + esc(acc.date) + ' · ' + esc(acc.mentor) + (acc.note ? '：' + esc(acc.note) : "") + ' <button class="linkbtn" data-act="ms-unaccept" data-m="' + ms.id + '">取消紀錄</button></p>'
      : '<details class="lv-more"><summary>記錄公司正式驗收結果</summary><div class="boss-form"><label class="hint" for="acc-' + ms.id + '">確認的 Mentor／主管</label><input id="acc-' + ms.id + '" type="text" autocomplete="off"><label class="hint" for="accn-' + ms.id + '">備註（可以空著）</label><input id="accn-' + ms.id + '" type="text" autocomplete="off"><button class="btn small" data-act="ms-accept" data-m="' + ms.id + '">記錄驗收通過</button></div></details>') +
    '</div></article>';
}
function renderPrFlow(){
  var f = st.prFlow || {s:0, url:"", hist:[], mentor:""}, s = f.s || 0, nx = PR_STEPS[s + 1];
  var steps = PR_STEPS.map(function(P, i){ return '<li class="' + (i < s ? "on" : "") + (i === s ? " cur" : "") + '"><span>' + (i + 1) + '</span>' + esc(P.n) + '</li>'; }).join("");
  var form = "";
  if (nx){
    form = '<div class="boss-form">' +
      (s + 1 >= 3 ? '<label class="hint" for="pr-url">PR 網址' + (s + 1 === 3 ? "" : "（可以不改）") + '</label><input id="pr-url" type="url" inputmode="url" placeholder="https://" autocomplete="off" value="' + esc(f.url || "") + '">' : "") +
      (nx.mentor ? '<label class="hint" for="pr-mentor">是哪位 Mentor 確認的（必填）</label><input id="pr-mentor" type="text" autocomplete="off" value="' + esc(f.mentor || "") + '">' : "") +
      '<button class="btn small" data-act="pr-next">記錄：' + esc(nx.n) + '</button>' + (s > 0 ? '<button class="linkbtn" data-act="pr-back">記錯了，退回上一步</button>' : "") + '</div>' +
      '<p class="hint">下一步「' + esc(nx.n) + '」：' + esc(nx.tip) + '</p>';
  } else form = '<p><span class="pass-tag">PR 已合併</span> <button class="linkbtn" data-act="pr-back">記錯了，退回上一步</button></p>';
  var p8 = st.done.p8 ? '網站的「正式 PR」任務已完成（遊戲進度）。' : '網站的「正式 PR」任務還沒完成。';
  return '<ol class="prsteps">' + steps + '</ol>' +
    (f.url ? '<p class="hint">PR：<a href="' + esc(/^https?:\/\//.test(f.url) ? f.url : "#") + '" target="_blank" rel="noopener">' + esc(f.url) + '</a>' + (f.mentor ? ' · Mentor：' + esc(f.mentor) : "") + '</p>' : "") + form +
    '<p class="warn-note">' + p8 + '有 PR 網址、甚至已合併，都<b>不等於</b>公司正式驗收；12/29 的驗收結果請在上面的時程裡另外記錄。</p>' +
    (f.hist && f.hist.length ? '<details class="lv-more"><summary>紀錄（' + f.hist.length + '）</summary><ul class="rules">' + f.hist.map(function(h){ return '<li>' + esc(h.date || "") + '　' + esc((PR_STEPS[h.s] || {}).n || "") + (h.by ? "（" + esc(h.by) + "）" : "") + '</li>'; }).join("") + '</ul></details>' : "");
}
function renderFuture(){
  var F = FUTURE, plan = st.plan3;
  return '<div class="future"><div class="card panel"><h4>' + esc(F.m2.t) + '</h4><p class="hint">對應驗收：' + F.m2.due.map(function(m){ return ymd(MS_INDEX[m].date); }).join("、") + '。教材還沒做，先列方向。</p><ul class="rules">' +
    F.m2.topics.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") + '</ul></div>' +
    '<div class="card panel"><h4>' + esc(F.m3.t) + '</h4><p class="hint">對應驗收：' + ymd(MS_INDEX.m6.date) + '。</p>' +
    F.m3.plans.map(function(P){ return '<div class="plan-opt' + (plan === P.id ? " on" : "") + '"><b>' + esc(P.t) + '</b><ul class="rules">' + P.topics.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' +
      '<button class="btn ghost small" data-act="plan3" data-p="' + P.id + '" aria-pressed="' + (plan === P.id) + '">' + (plan === P.id ? "暫定這個方案（再按一次取消）" : "暫定這個方案") + '</button></div>'; }).join("") +
    '<p class="warn-note">' + esc(F.m3.warn) + '</p><p class="hint">選擇只是暫定，存在你自己的進度裡，正式方案以 Mentor 確認為準。</p></div></div>';
}
function renderCompany(){
  var el = document.getElementById("company"); if (!el) return;
  var t = today(), next = MILESTONES.filter(function(m){ return daysBetween(t, m.date) >= 0 && !st.accept[m.id]; })[0];
  var co = companyQuests(), coDone = co.filter(function(id){ return st.done[id]; }).length;
  var all = Object.keys(QUEST_INDEX);
  var byPri = {P0:[], P1:[], P2:[]}; all.forEach(function(id){ byPri[metaOf(id).pri].push(id); });
  var mins = function(ids){ return ids.filter(function(id){ return !st.done[id]; }).reduce(function(a, id){ return a + metaOf(id).min; }, 0); };
  var due = dueReviews();
  document.getElementById("company-sub").textContent = next ? "下一個驗收：" + md(next.date) + "（" + dueLabel(next.date) + "）" : "所有驗收都記錄完了";
  el.innerHTML =
    '<div class="co-grid">' +
    '<section class="card panel co-wide"><h3>公司驗收時程</h3><p class="hint">這裡的日期是公司原定的正式驗收日（不會因為實際執行順序改變）；12/24 是網站建議的 PR 提前送審日，兩者分開看。網站任務完成、打勾，都只是「準備」。每一項的「執行狀態」記錄 Mentor 實際安排的時間，正式驗收結果在每個驗收下面另外記錄。</p>' +
      '<div class="ms-list">' + MILESTONES.map(renderMilestone).join("") + '</div></section>' +
    (typeof coTrainSection === "function" ? coTrainSection() : "") +
    (typeof gptCoSection === "function" ? gptCoSection() : "") +
    (typeof gptPhaseCtx === "function" ? phaseSection() : "") +
    '<section class="card panel"><h3>公司實務支線</h3><p class="hint">這些任務不用先打敗 Lv0～Lv4 的 Boss，隨時都能做（' + coDone + ' / ' + co.length + ' 完成）。真實環境的任務要在自己的電腦上做，把真實的輸出貼回來。</p>' + questTable(co, true) + '</section>' +
    '<section class="card panel"><h3>正式 PR 進度</h3><p class="hint">手動記錄，不會連到公司的 Git 平台。每一步都記上日期，Mentor 審核和合併要寫是誰確認的。</p>' + renderPrFlow() + '</section>' +
    '<section class="card panel"><h3>今天的複習</h3>' + (memDueCount() ? '<p>記憶殿堂今天有 <b>' + memDueCount() + '</b> 個知識點要複習。</p><button class="btn sky small" data-act="view" data-v="memory">打開記憶殿堂</button>' : "") + (due.length ? '<p>有 <b>' + due.length + '</b> 題錯題該複習了。</p><button class="btn" data-act="review-start">開始複習</button>' : '<p class="hint">今天沒有要複習的錯題。小測驗答錯的題目會自動收進錯題本，隔天和一週後各複習一次。</p>') + '<p><button class="linkbtn" data-act="view" data-v="codex">打開錯題本</button></p></section>' +
    '<section class="card panel co-wide" id="course-table"><h3>課程總表</h3><p class="hint">P0 = 驗收直接用到；P1 = 打底；P2 = 有空再做。標「驗收前置」的 P1、P2 是驗收必要任務的前置條件，排程時跟 P0 一樣優先。尚未完成的預估時間：P0 約 ' + Math.round(mins(byPri.P0) / 60) + ' 小時、P1 約 ' + Math.round(mins(byPri.P1) / 60) + ' 小時、P2 約 ' + Math.round(mins(byPri.P2) / 60) + ' 小時。</p>' +
      '<p class="hint">「公司驗收」是公司原定的正式驗收日（不會改）；「學習目標」是這個任務所屬自主學習階段的目標日期，由 AI 學習教練規劃、可以調整，超過時請重新評估，不代表公司驗收失敗。</p>' +
      courseTable(byPri) + '</section>' +
    '<section class="co-wide"><h3 class="co-h">第二、三個月（規劃中）</h3>' + renderFuture() + '</section>' +
    '</div>';
}

/* ---------- 錯題本與複習：答錯自動收藏，隔天複習一次、一週後再複習一次 ---------- */
function noteWrong(lid, qi){
  var k = lid + ":" + qi, w = st.wrong[k];
  if (w && w.step >= 2) w.step = 0;
  st.wrong[k] = {first: w ? w.first : today(), n: (w ? w.n : 0) + 1, step: 0, due: shift(today(), 1)};
}
function dueReviews(){
  var t = today();
  return Object.keys(st.wrong).filter(function(k){ var w = st.wrong[k], p = k.split(":"); return w.step < 2 && w.due <= t && LESSONS[p[0]] && LESSONS[p[0]].quiz[+p[1]]; }).sort();
}
function wrongItem(k){ var p = k.split(":"); return LESSONS[p[0]].quiz[+p[1]]; }
function renderWrongBook(){
  var keys = Object.keys(st.wrong).filter(function(k){ var p = k.split(":"); return LESSONS[p[0]] && LESSONS[p[0]].quiz[+p[1]]; });
  var due = dueReviews();
  if (!keys.length) return '<div class="card panel wrongbook"><h3>錯題本</h3><p class="hint">還沒有錯題。小測驗答錯的題目會自動收進來，隔天和一週後各複習一次；也會同步到記憶殿堂的「錯題深淵」，用變化題再考一次。</p></div>';
  var label = function(w){ return w.step >= 2 ? "已熟練" : w.step === 1 ? "一週後複習（" + md(w.due) + "）" : (w.due <= today() ? "今天要複習" : "隔天複習（" + md(w.due) + "）"); };
  return '<div class="card panel wrongbook"><h3>錯題本 · ' + keys.length + ' 題</h3><p class="hint">小測驗的原題複習。錯題也會同步到記憶殿堂的「錯題深淵」，那裡會用同一觀念的變化題再考你。</p>' +
    (due.length ? '<p>今天有 <b>' + due.length + '</b> 題要複習。</p><button class="btn" data-act="review-start">開始複習</button>' : '<p class="hint">今天沒有到期的題目。</p>') +
    '<details class="lv-more"><summary>全部錯題</summary><ul class="rules">' + keys.map(function(k){
      var w = st.wrong[k], id = k.split(":")[0];
      return '<li><b>' + esc(QUEST_INDEX[id].q.t) + '</b> ' + fmt(wrongItem(k).q) + '<span class="hint">答錯 ' + w.n + ' 次 · ' + label(w) + '</span></li>';
    }).join("") + '</ul></details></div>';
}
function openReview(){ var ks = dueReviews(); if (!ks.length){ toast("今天沒有要複習的題目"); return; } dlgOpener = document.activeElement; dlgState = {t:"review", ks:ks, i:0, pick:null, right:0}; showDlg(); }
function renderReviewDlg(box, closeBtn){
  var R = dlgState, k = R.ks[R.i];
  var head = '<div class="dlg-top"><div><span class="px-label gold">REVIEW · ' + Math.min(R.i + 1, R.ks.length) + ' / ' + R.ks.length + '</span><h3 id="dlg-title">錯題複習</h3></div>' + closeBtn + '</div>';
  if (!k){ box.innerHTML = head + '<p>複習完了！答對 ' + R.right + ' / ' + R.ks.length + ' 題。答對的題目一週後會再出現一次；答錯的明天再複習。</p><button class="btn" data-act="close-dlg">關閉</button>'; return; }
  var it = wrongItem(k), id = k.split(":")[0], picked = R.pick !== null;
  box.innerHTML = head + '<p class="hint">出自：' + esc(QUEST_INDEX[id].q.t) + '。先自己想答案，再選。</p>' +
    '<div class="quiz"><div class="qitem"><div class="qq">' + fmt(it.q) + '</div><div class="qopts">' + it.o.map(function(o, oi){
      var cls = picked && oi === it.a ? " ok" : (picked && oi === R.pick ? " bad" : "");
      return '<button class="qopt' + cls + '" data-act="review-pick" data-oi="' + oi + '"' + (picked ? " disabled" : "") + '>' + fmt(o) + '</button>'; }).join("") + '</div>' +
    (picked ? '<div class="qfb' + (R.pick === it.a ? " ok" : "") + '">' + (R.pick === it.a ? "答對了！" : "還不對，明天再複習一次。") + fmt(it.why) + '</div><div class="row"><button class="btn small" data-act="review-next">下一題</button><button class="btn ghost small" data-act="lesson" data-q="' + id + '">回課程看看</button></div>' : "") +
    '</div></div>';
}

/* ---------- 按鈕 ---------- */
document.addEventListener("click", function(e){
  var el = e.target.closest("[data-act]"); if (!el || el.disabled) return;
  var act = el.getAttribute("data-act"), before, id, v;
  if (act === "work-indep"){ openWork(el.getAttribute("data-k"), {indep:true}); return; }
  if (act === "review-start"){ openReview(); return; }
  if (act === "review-pick"){
    if (!dlgState || dlgState.t !== "review" || dlgState.pick !== null) return;
    var R = dlgState, k = R.ks[R.i], w = st.wrong[k], oi = +el.getAttribute("data-oi");
    before = stats(); R.pick = oi;
    if (oi === wrongItem(k).a){ R.right++; w.step = (w.step || 0) + 1; w.due = shift(today(), 7); sfx("correct"); }
    else { w.n++; w.step = 0; w.due = shift(today(), 1); sfx("wrong"); }
    commit(before); return;
  }
  if (act === "review-next"){ if (dlgState && dlgState.t === "review"){ dlgState.i++; dlgState.pick = null; renderDlg(); } return; }
  if (act === "explain-save"){
    id = el.getAttribute("data-q"); var ta = document.getElementById("explain-" + id), fb = document.getElementById("explain-fb-" + id), txt = ta ? ta.value.trim() : "";
    var prob = explainProblem(id, txt);
    if (prob){ if (fb) fb.textContent = prob; sfx("wrong"); return; }
    before = stats(); st.explain[id] = {text: txt.slice(0, 4000), date: today()};
    var up = levelOf(id) >= 3; if (up) setLevel(id, 4, {by:"self"});
    commit(before); toast(up ? "已儲存，學習狀態升到「能解釋與除錯」（自評）" : "已儲存。完成獨立挑戰後，就會升到「能解釋與除錯」"); return;
  }
  if (act === "mentor-ok"){
    id = el.getAttribute("data-q"); var mn = (document.getElementById("mentor-" + id) || {}).value || "", note = (document.getElementById("mnote-" + id) || {}).value || "";
    if (!mn.trim()){ toast("請寫下確認的 Mentor 名字"); return; }
    before = stats(); var prev = st.level[id] && st.level[id].lv < 5 ? st.level[id] : null;
    st.level[id] = {lv:5, by:"mentor", mentor:mn.trim().slice(0, 60), note:note.trim().slice(0, 200), date:today(), prev:prev};
    commit(before); toast("已記錄 Mentor 確認：正式實務驗收"); return;
  }
  if (act === "mentor-undo"){
    id = el.getAttribute("data-q"); before = stats();
    var pv = st.level[id] && st.level[id].prev; if (pv) st.level[id] = pv; else delete st.level[id];
    commit(before); return;
  }
  if (act === "ms-check"){ v = el.getAttribute("data-c"); before = stats(); if (el.checked) st.checks[v] = today(); else delete st.checks[v]; commit(before); return; }
  if (act === "ms-accept"){
    v = el.getAttribute("data-m"); var who = (document.getElementById("acc-" + v) || {}).value || "", an = (document.getElementById("accn-" + v) || {}).value || "";
    if (!who.trim()){ toast("請寫下確認驗收的 Mentor 或主管"); return; }
    before = stats(); st.accept[v] = {date:today(), mentor:who.trim().slice(0, 60), note:an.trim().slice(0, 200)}; commit(before); sfx("boss"); toast("已記錄公司正式驗收"); return;
  }
  if (act === "ms-unaccept"){ before = stats(); delete st.accept[el.getAttribute("data-m")]; commit(before); return; }
  if (act === "pr-next" || act === "pr-back"){
    var f = st.prFlow || {s:0, url:"", hist:[], mentor:""}, ns = act === "pr-next" ? f.s + 1 : f.s - 1;
    if (ns < 0 || ns >= PR_STEPS.length) return;
    if (act === "pr-next"){
      var u = document.getElementById("pr-url"), mt = document.getElementById("pr-mentor");
      var url = u ? u.value.trim() : f.url;
      if (ns >= 3 && !/^https?:\/\/\S+$/.test(url || "")){ toast("請貼上完整的 PR 網址（https:// 開頭）"); if (u) u.focus(); return; }
      if (PR_STEPS[ns].mentor && !(mt && mt.value.trim())){ toast("這一步要寫下是哪位 Mentor 確認的"); if (mt) mt.focus(); return; }
      f.url = (url || "").slice(0, 300); if (mt && mt.value.trim()) f.mentor = mt.value.trim().slice(0, 60);
    }
    before = stats(); f.s = ns; f.hist = (f.hist || []).concat([{s:ns, date:today(), by: act === "pr-back" ? "退回" : (PR_STEPS[ns].mentor ? f.mentor : "")}]); st.prFlow = f;
    commit(before); if (act === "pr-next") sfx(ns === 7 ? "boss" : "correct"); return;
  }
  if (act === "plan3"){ v = el.getAttribute("data-p"); before = stats(); st.plan3 = st.plan3 === v ? "" : v; commit(before); return; }
  if (act === "phase-save"){
    v = el.getAttribute("data-p"); before = stats();
    var r = phaseSave(v), fbEl = document.getElementById("ph-fb-" + v);
    if (r.err){ if (fbEl) fbEl.textContent = r.err; sfx("wrong"); return; }
    coUI.delArm = ""; commit(before); toast(r.ch.length ? "已儲存學習階段：" + r.ch.slice(0, 3).join("；") : "沒有變更"); return;
  }
  if (act === "phase-del"){
    v = el.getAttribute("data-p");
    var blockDel = phaseRemoveBlock(gptPhases(), v, [], gptPhaseCtx());
    if (blockDel){ var fbD = document.getElementById("ph-fb-" + v); if (fbD) fbD.textContent = blockDel; sfx("wrong"); return; }
    if (coUI.delArm !== v){ coUI.delArm = v; renderCompany(); return; }
    backupRaw(JSON.stringify(st), "刪除學習階段之前的自動備份");
    before = stats(); coUI.delArm = ""; st.learningPhases = gptPhases().filter(function(p){ return p.id !== v; }); commit(before); toast("已刪除學習階段（已先自動備份）"); return;
  }
});
document.addEventListener("change", function(e){
  var t = e.target; if (!t) return;
  if (t.id === "co-group" || t.id === "co-phase"){
    if (t.id === "co-group") coUI.group = t.value === "phase" ? "phase" : "pri"; else coUI.phase = t.value;
    renderCompany(); var again = document.getElementById(t.id); if (again) again.focus();
  }
});
