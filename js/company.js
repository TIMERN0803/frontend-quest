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
    (q.gate === false && q.track !== "company" ? '<span class="tag new">第二階段新增 · 不影響階段挑戰</span>' : "") +
    '<span class="tag">約 ' + m.min + ' 分鐘</span>' +
    (ms ? '<span class="tag due">對應驗收 ' + md(ms.date) + '</span>' : "") + '</div>' +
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

/* ---------- 實務畫面 ---------- */
function companyQuests(){ var o = []; STAGES.forEach(function(sg){ sg.quests.forEach(function(q){ if (q.track === "company") o.push(q.id); }); }); return o; }
function questRow(id, showDue){
  var e = QUEST_INDEX[id], q = e.q, m = metaOf(id), lv = levelOf(id);
  return '<tr><td><button class="linkbtn" data-act="quest" data-q="' + id + '">' + esc(q.t) + '</button>' + (q.track === "company" ? ' <span class="tag co">支線</span>' : "") + '</td>' +
    '<td><span class="tag pri-' + m.pri + '">' + m.pri + '</span></td><td>' + (m.req ? "必修" : "選修") + '</td><td>' + m.min + '</td>' +
    (showDue ? '<td>' + (MS_INDEX[m.due] ? md(MS_INDEX[m.due].date) : "") + '</td><td class="goal">' + questGoal(id) + '</td>' : "") +
    '<td>' + (st.done[id] ? '<span class="ok-ink">完成</span>' : (questOpen(id) ? "可以做" : "未解鎖")) + '</td>' +
    '<td><span class="lvtag l' + lv + '">' + esc(LEVELS[lv].n) + '</span></td></tr>';
}
/* 任務屬於哪個階段能力驗收（學習目標）：顯示名稱和目標日；不在任何範圍就空白 */
function questGoal(id){
  if (typeof fq2CpScopes !== "function") return "";
  var sc = fq2CpScopes(), cp = null;
  FQ2_CHECKPOINTS.forEach(function(c){ if (!cp && sc[c.id] && sc[c.id].all.indexOf(id) >= 0) cp = c; });
  if (!cp) return "";
  var dl = fq2CpDeadline(st, cp);
  return esc(cp.n) + (dl.date ? '<br><span class="hint">' + esc(md(dl.date)) + (dl.kind === "confirmed" ? "" : "（未確認）") + '</span>' : "");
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
/* 預設展開：下一個還沒驗收的，以及有時程風險要確認的；其他收起來，只看標題和進度（欄位都還在，展開就能改） */
function msRisky(ms){
  if (st.accept[ms.id] || typeof coTrainRisk !== "function" || typeof coTrainRec !== "function" || !st.coTrain) return false;
  return ms.items.some(function(it){ return coTrainRisk(ms.date, coTrainRec(st.coTrain, it.id), false, today()).length > 0; });
}
function msFocus(ms){
  if (st.accept[ms.id]) return false;
  var t = today(), next = MILESTONES.filter(function(m){ return daysBetween(t, m.date) >= 0 && !st.accept[m.id]; })[0];
  return ms === next || msRisky(ms);
}
function renderMilestone(ms){
  var p = msProgress(ms), acc = st.accept[ms.id], n = daysBetween(today(), ms.date);
  var cls = acc ? "accepted" : n < 0 ? "past" : n <= 14 ? "soon" : "";
  var focus = msFocus(ms), risky = msRisky(ms);
  var items = ms.items.map(function(it){
    var on = !!st.checks[it.id];
    var qs = (it.q || []).map(function(id){ return '<button class="linkbtn" data-act="quest" data-q="' + id + '">' + esc(QUEST_INDEX[id].q.t) + (st.done[id] ? " ✓" : "") + '</button>'; }).join("、");
    return '<li><label class="ck"><input type="checkbox" data-act="ms-check" data-c="' + it.id + '"' + (on ? " checked" : "") + '> <span>' + esc(it.t) + '</span></label>' +
      (it.src === "company" ? '<span class="hint">教材由公司／Mentor 提供，網站不另外編內容；準備好了就自己打勾。</span>' : '<span class="hint">網站練習：' + qs + '</span>') +
      (typeof coTrainItemHTML === "function" ? coTrainItemHTML(ms, it) : "") + '</li>';
  }).join("");
  var brief = (acc ? "已正式驗收" : (risky ? "有時程風險要確認" : "")) + (acc || risky ? " · " : "") + (p.ids.length ? "網站任務 " + p.done + " / " + p.ids.length + " · " : "") + "自己打勾 " + p.chk + " / " + ms.items.length;
  return '<article class="ms ' + cls + (focus ? " focus" : " folded") + '"><div class="ms-date"><b>' + ymd(ms.date) + '</b><span>' + (acc ? "已驗收" : dueLabel(ms.date)) + '</span></div><div class="ms-body">' +
    '<h4>' + esc(ms.t) + '</h4>' +
    (ms.soft ? '<p class="soft-date">' + ymd(ms.soft.date) + '：' + esc(ms.soft.t) + '（' + dueLabel(ms.soft.date) + '）</p>' : "") +
    '<details class="ms-fold" id="group-' + ms.id + '"><summary id="milestone-' + ms.id + '">' + esc(brief) + '</summary>' +
    '<ul class="ms-items">' + items + '</ul>' +
    '<p class="hint">準備進度：自己打勾 ' + p.chk + ' / ' + ms.items.length + (p.ids.length ? '，網站任務完成 ' + p.done + ' / ' + p.ids.length + '，Mentor 確認 ' + p.real + ' / ' + p.ids.length : "") + '。打勾和任務完成都只是準備，正式驗收要公司確認。</p>' +
    (acc ? '<p><span class="pass-tag">公司正式驗收通過</span> ' + esc(acc.date) + ' · ' + esc(acc.mentor) + (acc.note ? '：' + esc(acc.note) : "") + ' <button class="linkbtn" data-act="ms-unaccept" data-m="' + ms.id + '">取消紀錄</button></p>'
      : '<details class="lv-more"><summary>記錄公司正式驗收結果</summary><div class="boss-form"><label class="hint" for="acc-' + ms.id + '">確認的 Mentor／主管</label><input id="acc-' + ms.id + '" type="text" autocomplete="off"><label class="hint" for="accn-' + ms.id + '">備註（可以空著）</label><input id="accn-' + ms.id + '" type="text" autocomplete="off"><button class="btn small" data-act="ms-accept" data-m="' + ms.id + '">記錄驗收通過</button></div></details>') +
    '</details>' +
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
      '<button class="btn small" data-act="pr-next">記錄：' + esc(nx.n) + '</button>' + (s > 0 ? '<button class="linkbtn" data-act="pr-back">' + ICON.restore + '記錯了，退回上一步</button>' : "") + '</div>' +
      '<p class="hint">下一步「' + esc(nx.n) + '」：' + esc(nx.tip) + '</p>';
  } else form = '<p><span class="pass-tag">PR 已合併</span> <button class="linkbtn" data-act="pr-back">' + ICON.restore + '記錯了，退回上一步</button></p>';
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
  var expanded = Array.from(el.querySelectorAll("details[open][id]"), function(d){ return d.id; });
  el.innerHTML =
    '<div class="co-grid">' +
    (typeof coTrainSection === "function" ? coTrainSection() : "") +
    '<section class="card panel co-wide"><h3>公司驗收時程</h3><p class="hint">訓練順序可調整，正式驗收日不變。12/24 為建議的 PR 送審日。展開各階段記錄公司確認的結果。</p>' +
      '<div class="ms-list">' + MILESTONES.map(renderMilestone).join("") + '</div></section>' +
    (typeof gptCoSection === "function" ? gptCoSection() : "") +
    '<details class="info-fold co-wide" id="work-quests"><summary id="work-quests-h">公司實務支線</summary><div class="fold-body"><p class="hint">這些任務不用先打敗 Lv0～Lv4 的階段挑戰，隨時都能做（' + coDone + ' / ' + co.length + ' 完成）。真實環境的任務要在自己的電腦上做，把真實的輸出貼回來。</p>' + questTable(co, true) + '</div></details>' +
    '<details class="info-fold co-wide" id="work-pr"><summary id="work-pr-h">正式 PR 進度</summary><div class="fold-body"><p class="hint">手動記錄，不會連到公司的 Git 平台。每一步都記上日期，Mentor 審核和合併要寫是誰確認的。</p>' + renderPrFlow() + '</div></details>' +
    /* 「今天的複習」拿掉了：首頁主按鈕和知識庫已經有，這裡不再重複 */
    '<details class="info-fold co-wide" id="course-table"><summary id="course-table-h">課程總表</summary><div class="fold-body"><p class="hint">P0 = 驗收直接用到；P1 = 打底；P2 = 有空再做。尚未完成的預估時間：P0 約 ' + Math.round(mins(byPri.P0) / 60) + ' 小時、P1 約 ' + Math.round(mins(byPri.P1) / 60) + ' 小時、P2 約 ' + Math.round(mins(byPri.P2) / 60) + ' 小時。</p>' +
      ["P0","P1","P2"].map(function(p){ return '<details class="lv-more"' + (p === "P0" ? " open" : "") + '><summary>' + p + '（' + byPri[p].length + ' 個任務）</summary>' + questTable(byPri[p], true) + '</details>'; }).join("") + '</div></details>' +
    '<details class="info-fold co-wide" id="future-topics"><summary id="future-topics-h">第二、三個月（規劃中）</summary><div class="fold-body">' + renderFuture() + '</div></details>' +
    '</div>';
  expanded.forEach(function(id){
    var d = document.getElementById(id);
    if (d && el.contains(d)) d.open = true;
  });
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
  if (!keys.length) return '<div class="card panel wrongbook"><h3>錯題本</h3><p class="hint">還沒有錯題。小測驗答錯的題目會自動收進來，隔天和一週後各複習一次；也會同步到記憶殿堂的「錯題練習」，用變化題再考一次。</p></div>';
  var label = function(w){ return w.step >= 2 ? "已熟練" : w.step === 1 ? "一週後複習（" + md(w.due) + "）" : (w.due <= today() ? "今天要複習" : "隔天複習（" + md(w.due) + "）"); };
  return '<div class="card panel wrongbook"><h3>錯題本 · ' + keys.length + ' 題</h3><p class="hint">小測驗的原題複習。錯題也會同步到記憶殿堂的「錯題練習」，那裡會用同一觀念的變化題再考你。</p>' +
    (due.length ? '<p>今天有 <b>' + due.length + '</b> 題要複習。</p><button class="btn" data-act="review-start">開始複習</button>' : '<p class="hint">今天沒有到期的題目。</p>') +
    '<details class="lv-more"><summary>全部錯題</summary><ul class="rules">' + keys.map(function(k){
      var w = st.wrong[k], id = k.split(":")[0];
      return '<li><b>' + esc(QUEST_INDEX[id].q.t) + '</b> ' + fmt(wrongItem(k).q) + '<span class="hint">答錯 ' + w.n + ' 次 · ' + label(w) + '</span></li>';
    }).join("") + '</ul></details></div>';
}
function openReview(){ var ks = dueReviews(); if (!ks.length){ toast("今天沒有要複習的題目"); return; } dlgOpener = document.activeElement; dlgState = {t:"review", ks:ks, i:0, pick:null, right:0}; showDlg(); }
/* 錯題本的回想提示：跟小測驗同一套（memory-bank.js 的 hintLadder） */
function reviewLadder(k){
  var R = dlgState;
  if (!R.lad || R.lad.k !== k){ var it = wrongItem(k), id = k.split(":")[0]; R.lad = {k:k, steps:hintLadder(LESSONS[id], {kind:"mc", q:it.q, o:it.o, a:it.a, why:it.why}, {seed:k.length + R.i})}; }
  return R.lad.steps;
}
function renderReviewDlg(box, closeBtn){
  var R = dlgState, k = R.ks[R.i];
  var head = '<div class="dlg-top"><div><span class="px-label gold">REVIEW · ' + Math.min(R.i + 1, R.ks.length) + ' / ' + R.ks.length + '</span><h3 id="dlg-title">錯題複習</h3></div>' + closeBtn + '</div>';
  if (!k){ box.innerHTML = head + '<p>複習完了！答對 ' + R.right + ' / ' + R.ks.length + ' 題。答對的題目一週後會再出現一次；答錯的明天再複習。</p><button class="btn" data-act="close-dlg">關閉</button>'; return; }
  var it = wrongItem(k), id = k.split(":")[0], picked = R.pick !== null;
  var lad = reviewLadder(k), hn = R.hintN || 0, elim = lad.slice(0, hn).filter(function(x){ return x.kind === "elim"; }).map(function(x){ return x.oi; });
  var hints = picked ? "" : lad.slice(0, hn).map(function(sp, i){
      return '<div class="hintbox"><b>提示 ' + (i + 1) + '．' + (sp.kind === "lesson" ? "回到課本" : "線索") + '</b><span>' +
        (sp.kind === "lesson" ? (sp.h ? "課程的「" + esc(sp.h) + "」這一段" : "課程裡講過") + (sp.text ? "：" + fmt(sp.text) : "，回去想想怎麼說的。") : fmt(sp.text)) + '</span></div>'; }).join("") +
    '<div class="row qhint-row">' + (hn < lad.length ? '<button class="btn ghost small hint-btn" data-act="review-hint">' + ICON.hint + (hn ? "再給一點提示（" + (hn + 1) + " / " + lad.length + "）" : "想不起來？給我提示") + '</button>' : "") +
    '<span class="hint">' + (hn ? "用了提示答對的話，明天會再複習一次。" : "用提示也沒關係，答對後明天會再複習一次。") + '</span></div>';
  var ok = R.pick === it.a;
  box.innerHTML = head + '<p class="hint">出自：' + esc(QUEST_INDEX[id].q.t) + '。先自己想答案，再選。</p>' +
    '<div class="quiz"><div class="qitem"><div class="qq">' + fmt(it.q) + '</div><div class="qopts">' + it.o.map(function(o, oi){
      var cls = picked && oi === it.a ? " ok" : (picked && oi === R.pick ? " bad" : ""), el = !picked && elim.indexOf(oi) >= 0;
      return '<button class="qopt' + cls + (el ? " elim" : "") + '" data-act="review-pick" data-oi="' + oi + '"' + (picked || el ? " disabled" : "") + (el ? ' aria-label="' + esc(o) + '（提示：不是答案）"' : "") + '>' + fmt(o) + '</button>'; }).join("") + '</div>' + hints +
    (picked ? '<div class="qfb' + (ok ? " ok" : "") + '">' + (ok ? (hn ? "答對了！用了提示，明天再複習一次。" : "答對了！") : "還不對，明天再複習一次。") + fmt(it.why) + '</div><div class="row"><button class="btn small" data-act="review-next">下一題</button><button class="btn ghost small" data-act="lesson" data-q="' + id + '">回課程看看</button></div>' : "") +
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
    if (oi === wrongItem(k).a && R.hintN){ R.right++; w.due = shift(today(), 1); sfx("correct"); }   // 靠提示答對：還不算記住，明天再來
    else if (oi === wrongItem(k).a){ R.right++; w.step = (w.step || 0) + 1; w.due = shift(today(), 7); sfx("correct"); }
    else { w.n++; w.step = 0; w.due = shift(today(), 1); sfx("wrong"); }
    commit(before); return;
  }
  if (act === "review-next"){ if (dlgState && dlgState.t === "review"){ dlgState.i++; dlgState.pick = null; dlgState.hintN = 0; renderDlg(); } return; }
  if (act === "review-hint"){ if (dlgState && dlgState.t === "review" && dlgState.pick === null){ dlgState.hintN = Math.min((dlgState.hintN || 0) + 1, reviewLadder(dlgState.ks[dlgState.i]).length); renderDlg(); var hb = document.querySelector("#dlg-box .hintbox:last-of-type"); if (hb){ hb.setAttribute("tabindex", "-1"); hb.focus(); } } return; }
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
});
