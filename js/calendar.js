/* B 軌學習行事曆（日／週／月）、每個項目的實際學習紀錄與計時器、學習統計、A 軌公司訓練的彈性管理。
   延伸原本的學習計畫（st.gpt）和每日可用時間（st.daily），沒有另外一套計畫系統；規則都在 daily-core.js，這裡只有畫面和事件。
   - 行事曆和統計是「學習計畫」視窗的兩個分頁；首頁卡片的項目可以直接計時。
   - 改動都留紀錄：原計畫（day.orig）不會被覆蓋，移到別天、新增、刪除、改預計時間都記在 st.gpt.rev。
   - 公司訓練的執行狀態顯示在實務頁的每個驗收項目下面；公司原定驗收日和正式驗收紀錄都不會被改到。
   要在 gpt-plan.js 之後、coach.js 之前載入。 */
"use strict";

var calUI = {v:"week", d:"", open:"", err:"", sv:"week", sd:"", addErr:""};
var CAL_VIEWS = [["day","日"],["week","週"],["month","月"]];
var TMR_MAX_MIN = 240;   // 計時超過 4 小時就不自動記錄，請手動補登

function calDate(){ if (!memIsDate(calUI.d)) calUI.d = today(); return calUI.d; }
function calNow(){ var d = new Date(); return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
function calMinutes(t0, t1){ var a = t0.split(":"), b = t1.split(":"), n = (+b[0] * 60 + +b[1]) - (+a[0] * 60 + +a[1]); return n < 0 ? n + 1440 : n; }
function calItem(date, i){ var d = planFind(gptPlan(), date); return d && d.items[i] ? {d:d, it:d.items[i]} : null; }
function calEnsurePlan(){ if (!st.gpt) st.gpt = planBlank(); return st.gpt; }
function calSeg(act, list, cur, label){
  return '<div class="seg" role="group" aria-label="' + label + '">' + list.map(function(x){ return '<button class="btn ghost small" data-act="' + act + '" data-v="' + x[0] + '" aria-pressed="' + (cur === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</div>';
}
function calBudgetLabel(b){ return b.free ? "假日自由" : b.min ? b.min + " 分" : "休息"; }

/* ---------- 行事曆 ---------- */
function calHTML(){
  var d = calDate(), v = calUI.v, label = v === "month" ? d.slice(0, 7).replace("-", " 年 ") + " 月" : v === "week" ? gptMd(memWeekKey(d)) + "–" + gptMd(memAdd(memWeekKey(d), 6)) : gptMd(d);
  return '<div class="row cal-nav">' + calSeg("cal-v", CAL_VIEWS, v, "行事曆檢視") +
    '<button class="btn ghost small" data-act="cal-step" data-n="-1" aria-label="上一個">‹</button><b class="cal-label">' + esc(label) + '</b><button class="btn ghost small" data-act="cal-step" data-n="1" aria-label="下一個">›</button>' +
    '<button class="linkbtn" data-act="cal-today">' + ICON.calendar + '回到今天</button></div>' +
    (v === "month" ? calMonthHTML(d) : v === "day" ? calDayHTML(d) : calWeekHTML(d));
}
function calWeekSummary(W){
  return '<p class="cal-budget"><b>時間預算</b> 可用 ' + W.budget + ' 分（緩衝 ' + W.buf + ' 分）· 可排 ' + W.plan + ' 分 · 已安排 ' + W.scheduled + ' 分 · <b class="' + (W.remaining < 0 ? "bad-ink" : "") + '">剩餘 ' + W.remaining + ' 分</b> · 實際 ' + W.actual + ' 分' + (W.optional ? ' · 假日選做 ' + W.optional + ' 分' : "") + '</p>';
}
function calWeekHTML(d){
  var g = gptPlan(), W = planWeek(g, st.daily, memWeekKey(d)), now = today();
  return calWeekSummary(W) + '<div class="cal-week">' + W.days.map(function(x){
    var pd = planFind(g, x.date), b = dailyBudget(st.daily, x.date);
    var items = pd ? pd.items.filter(function(it){ return !it.moved; }) : [];
    return '<div class="cal-col' + (x.date === now ? " is-today" : "") + (x.free ? " free" : "") + '"><button class="cal-head" data-act="cal-day" data-d="' + x.date + '"><b>' + gptMd(x.date) + '</b><span>' + calBudgetLabel(b) + (b.time ? " · " + b.time : "") + '</span></button>' +
      (pd && pd.rest ? '<p class="hint">休息日</p>' : items.length ? '<ul class="cal-items">' + items.map(function(it){ return '<li class="s-' + it.s + '">' + esc(it.t) + ' <span class="hint">' + it.min + (it.act != null ? "／" + it.act : "") + ' 分</span></li>'; }).join("") + '</ul>' : '<p class="hint">' + (x.free ? "自由安排" : "還沒排") + '</p>') +
      '<p class="hint cal-sum">排 ' + x.scheduled + (x.free ? "" : " / " + x.plan) + ' 分' + (x.actual ? " · 實際 " + x.actual : "") + '</p></div>';
  }).join("") + '</div><p class="hint">點日期可以調整那天的可用時間、時段和緩衝，記錄實際學習時間，或把項目移到別天。</p>';
}
function calMonthHTML(d){
  var g = gptPlan(), first = d.slice(0, 8) + "01", r = statRange("month", d), start = memWeekKey(first), now = today(), cells = [], tot = {budget:0, scheduled:0, actual:0, done:0, items:0};
  for (var i = 0; i < 42; i++){
    var date = memAdd(start, i); if (i % 7 === 0 && date > r.to) break;
    var inM = date >= r.from && date <= r.to, b = dailyBudget(st.daily, date), pd = planFind(g, date), live = pd ? pd.items.filter(function(it){ return !it.moved; }) : [];
    var sch = pd && !pd.rest ? planDayMin(pd) : 0, act = planDayActual(pd), done = live.filter(function(it){ return it.s === "done"; }).length;
    if (inM){ tot.budget += b.min; tot.scheduled += sch; tot.actual += act; tot.done += done; tot.items += live.length; }
    cells.push('<button class="cal-cell' + (inM ? "" : " out") + (date === now ? " is-today" : "") + (b.free ? " free" : "") + '" data-act="cal-day" data-d="' + date + '" aria-label="' + esc(gptMd(date) + "，可用 " + calBudgetLabel(b) + "，安排 " + sch + " 分，實際 " + act + " 分") + '">' +
      '<b>' + (+date.slice(8)) + '</b><span class="hint">' + calBudgetLabel(b) + '</span>' +
      (pd && pd.rest ? '<span class="cal-tag">休息</span>' : live.length ? '<span class="cal-tag">' + done + '/' + live.length + ' · ' + sch + '分</span>' : "") +
      (act ? '<span class="cal-act">實際 ' + act + '</span>' : "") + '</button>');
  }
  return '<p class="cal-budget"><b>這個月</b> 可用 ' + tot.budget + ' 分 · 已安排 ' + tot.scheduled + ' 分 · 實際 ' + tot.actual + ' 分 · 完成 ' + tot.done + ' / ' + tot.items + ' 項</p>' +
    '<div class="cal-month" role="group" aria-label="月曆"><span class="cal-wd">一</span><span class="cal-wd">二</span><span class="cal-wd">三</span><span class="cal-wd">四</span><span class="cal-wd">五</span><span class="cal-wd">六</span><span class="cal-wd">日</span>' + cells.join("") + '</div>';
}
function calOpt(list, cur, def){ return (def ? '<option value="">' + esc(def) + '</option>' : "") + list.map(function(x){ return '<option value="' + x[0] + '"' + (String(cur) === String(x[0]) ? " selected" : "") + '>' + esc(x[1]) + '</option>'; }).join(""); }
function calDayHTML(d){
  var g = gptPlan(), D = st.daily, b = dailyBudget(D, d), pd = planFind(g, d), sch = pd && !pd.rest ? planDayMin(pd) : 0;
  var html = '<section class="cal-day-set"><h3>' + gptMd(d) + ' 的時間</h3><div class="rp-grid">' +
    '<label class="hint" for="cal-min">可用時間</label><select id="cal-min" data-d="' + d + '">' + calOpt(DAILY_MIN_OPTS.map(function(n){ return [n, n + " 分鐘"]; }), D.over.hasOwnProperty(d) ? D.over[d] : "", "照設定（" + (dcWeekend(d) && D.weekend === "free" ? "假日自由" : D.min + " 分") + "）") + '</select>' +
    '<label class="hint" for="cal-slot">學習時段</label><select id="cal-slot" data-d="' + d + '">' + calOpt(Object.keys(DAILY_SLOTS).map(function(k){ return [k, DAILY_SLOTS[k]]; }), D.slotOver[d] || "", "照設定（" + DAILY_SLOTS[D.slot] + "）") + '</select>' +
    '<label class="hint" for="cal-time">開始時間（選填）</label><input type="time" id="cal-time" data-d="' + d + '" value="' + esc(D.timeOver[d] || "") + '">' +
    '<label class="hint" for="cal-buf">彈性緩衝</label><select id="cal-buf" data-d="' + d + '">' + calOpt(DAILY_BUF_OPTS.map(function(n){ return [n, n + " 分鐘"]; }), D.bufOver.hasOwnProperty(d) ? D.bufOver[d] : "", "照設定（" + D.buf + " 分）") + '</select></div>' +
    '<p class="hint">' + (b.free ? "假日自由安排，不強制學習；想學的話把可用時間改成幾分鐘。" : "可用 " + b.min + " 分 − 緩衝 " + b.buf + " 分 = 可排 " + b.plan + " 分；已安排 " + sch + " 分，剩 " + (b.plan - sch) + " 分。") + (b.custom ? ' <button class="linkbtn" data-act="cal-reset-day" data-d="' + d + '">' + ICON.restore + '這天改回預設</button>' : "") + '</p></section>';
  html += '<h3>學習項目</h3>';
  if (pd && pd.items.length){
    html += '<ul class="daily gpt-list cal-list">' + pd.items.map(function(it, i){
      var key = d + "|" + i, open = calUI.open === key;
      return gptItemHTML(d, i, it, {p:"cal", why:true}).replace(/<\/li>$/, '<button class="linkbtn cal-edit" data-act="cal-edit" data-d="' + d + '" data-i="' + i + '" aria-expanded="' + open + '">' + (open ? "收起" : ICON.edit + "紀錄") + '</button></li>') + (open ? calEditorHTML(d, i, it) : "");
    }).join("") + '</ul>';
  } else html += '<p class="hint">' + (pd && pd.rest ? "這天是休息日。" : "這天還沒有項目。可以用下面的表單新增，或到「規劃」請 GPT 排。") + '</p>';
  html += '<details class="lv-more cal-day-add"' + (calUI.addErr ? " open" : "") + '><summary>新增項目</summary><div class="rp-grid">' +
    '<label class="hint" for="cal-add-t">項目名稱</label><input type="text" id="cal-add-t" maxlength="80">' +
    '<label class="hint" for="cal-add-min">預計分鐘</label><input type="number" id="cal-add-min" min="0" max="240" step="5" value="20">' +
    '<label class="hint" for="cal-add-k">類型</label><select id="cal-add-k">' + calOpt(PLAN_KIND_KEYS.map(function(k){ return [k, PLAN_KINDS[k]]; }), "", "自動判斷") + '</select>' +
    '<label class="hint" for="cal-add-id">任務 id（選填，例如 c8）</label><input type="text" id="cal-add-id" maxlength="12" autocomplete="off"></div>' +
    (calUI.addErr ? '<p class="hint gpt-err" role="alert">' + esc(calUI.addErr) + '</p>' : "") +
    '<div class="row"><button class="btn small" data-act="cal-add" data-d="' + d + '">新增到 ' + gptMd(d) + '</button></div></details>';
  if (pd && pd.orig){
    var cur = planOrigOf(pd.items), changed = JSON.stringify(cur) !== JSON.stringify(pd.orig);
    if (changed) html += '<details class="lv-more"><summary>原計畫（第一次排進來的版本）</summary><ul class="rules">' + pd.orig.map(function(o){ return '<li>' + (o.id ? '<code class="ic">' + esc(o.id) + '</code> ' : "") + esc(o.t) + ' · ' + o.min + ' 分</li>'; }).join("") + '</ul></details>';
  }
  var rev = g && g.rev ? g.rev.filter(function(r){ return r.d === d || r.to === d; }) : [];
  if (rev.length) html += '<details class="lv-more"><summary>修改紀錄（' + rev.length + '）</summary><ul class="rules">' + rev.map(calRevText).join("") + '</ul></details>';
  return html + '<div class="row"><button class="btn ghost small" data-act="cal-v" data-v="week">回到週檢視</button><button class="btn ghost small" data-act="rp-open" data-date="' + (d <= today() ? d : today()) + '">' + ICON.report + '每日回報</button></div>';
}
function calRevText(r){
  var t = esc(r.t || ""), op = r.op === "move" ? "移到 " + gptMd(r.to || "") + "：" + t : r.op === "add" ? "新增：" + t + (r.n != null ? "（" + r.n + " 分）" : "") : r.op === "del" ? "刪除：" + t : r.op === "min" ? "預計時間 " + r.from + " → " + r.n + " 分：" + t : r.op === "replace" ? "重新匯入時換掉 " + (r.n || 0) + " 個未開始的項目：" + t : r.op + "：" + t;
  return '<li><span class="hint">' + esc(r.at || "") + (r.d ? " · " + esc(r.d.slice(5)) : "") + '</span> ' + op + '</li>';
}
function calEditorHTML(d, i, it){
  var id = "ce-", f = function(k, lbl, input){ return '<label class="hint" for="' + id + k + '">' + lbl + '</label>' + input; };
  var res = PLAN_RESULTS, resList = Object.keys(res).map(function(k){ return [k, res[k]]; });
  return '<li class="cal-editor"><div class="rp-grid">' +
    f("min", "預計學習時間（分鐘）", '<input type="number" id="ce-min" min="0" max="240" step="5" value="' + it.min + '">') +
    f("act", "實際學習時間（分鐘）", '<input type="number" id="ce-act" min="0" max="600" step="1" value="' + (it.act != null ? it.act : "") + '" placeholder="填開始和結束時間會自動算">') +
    f("t0", "開始時間", '<input type="time" id="ce-t0" value="' + esc(it.t0 || "") + '">') +
    f("t1", "結束時間", '<input type="time" id="ce-t1" value="' + esc(it.t1 || "") + '">') +
    f("s", "完成狀態", '<select id="ce-s">' + calOpt(PLAN_STATUS_KEYS.map(function(k){ return [k, PLAN_STATUS[k]]; }), it.s) + '</select>') +
    f("k", "類型", '<select id="ce-k">' + calOpt(PLAN_KIND_KEYS.map(function(k){ return [k, PLAN_KINDS[k]]; }), it.k || "", "自動判斷（" + (PLAN_KINDS[planKind(it)] || "其他") + "）") + '</select>') +
    f("dif", "學習難度", '<select id="ce-dif">' + calOpt([1, 2, 3, 4, 5].map(function(n){ return [n, n + " " + PLAN_DIFF[n]]; }), it.dif || "", "沒填") + '</select>') +
    f("quiz", "測驗成果", '<select id="ce-quiz">' + calOpt(resList, it.quiz || "", "沒有測驗") + '</select>') +
    f("work", "實作成果", '<select id="ce-work">' + calOpt(resList, it.work || "", "沒有實作") + '</select>') +
    f("res", "成果短句（選填）", '<input type="text" id="ce-res" maxlength="' + CO_TEXT_MAX + '" value="' + esc(it.res || "") + '">') +
    f("sr", "卡關或沒完成的原因", '<select id="ce-sr">' + calOpt(STUCK_KEYS.map(function(k){ return [k, STUCK_REASONS[k]]; }), it.sr || "", "沒有") + '</select>') +
    f("memo", "備註（選填）", '<input type="text" id="ce-memo" maxlength="' + CO_TEXT_MAX + '" value="' + esc(it.memo || "") + '">') +
    '</div>' + (it.m0 != null ? '<p class="hint">原本預計 ' + it.m0 + ' 分鐘。</p>' : "") + (it.from ? '<p class="hint">從 ' + gptMd(it.from) + ' 移過來的項目。</p>' : "") +
    (calUI.err ? '<p class="hint gpt-err" role="alert">' + esc(calUI.err) + '</p>' : "") +
    '<div class="row"><button class="btn green small" data-act="cal-it-save" data-d="' + d + '" data-i="' + i + '">儲存紀錄</button><button class="linkbtn" data-act="cal-edit" data-d="' + d + '" data-i="' + i + '">取消</button></div>' +
    (it.moved || it.s === "done" ? "" : '<div class="row"><label class="hint" for="ce-to">移到</label><input type="date" id="ce-to" value="' + memAdd(d, 1) + '"><button class="btn ghost small" data-act="cal-move" data-d="' + d + '" data-i="' + i + '">移過去</button><span class="hint">原本這筆會留著，標成「延後」。</span></div>') +
    (it.s === "todo" && it.act == null && !it.moved ? '<div class="row"><button class="linkbtn" data-act="cal-del" data-d="' + d + '" data-i="' + i + '">刪除這個項目</button></div>' : "") + '</li>';
}
function calSaveItem(d, i){
  var x = calItem(d, i); if (!x) return "找不到這個項目";
  var val = function(k){ var el = document.getElementById("ce-" + k); return el ? el.value.trim() : ""; };
  var act = val("act"), t0 = val("t0"), t1 = val("t1"), min = val("min");
  if (min === "" || !(+min >= 0 && +min <= 240)) return "預計時間要是 0–240 的數字";
  if (act !== "" && !(+act >= 0 && +act <= 600)) return "實際時間要是 0–600 的數字";
  if ((t0 && !dcTime(t0)) || (t1 && !dcTime(t1))) return "時間格式要是 HH:MM";
  if (act === "" && t0 && t1) act = String(calMinutes(t0, t1));
  var it = x.it, at = gptStamp();
  planEditMin(st.gpt, d, i, +min, at);
  if (act === "") delete it.act; else it.act = Math.round(+act);
  ["t0", "t1"].forEach(function(k){ var v = val(k); if (v) it[k] = v; else delete it[k]; });
  planSetStatus(it, val("s"));
  var k = val("k"); if (PLAN_KINDS[k]) it.k = k; else delete it.k;
  var dif = +val("dif"); if (dif >= 1 && dif <= 5) it.dif = dif; else delete it.dif;
  ["quiz", "work"].forEach(function(f){ var v = val(f); if (PLAN_RESULTS[v]) it[f] = v; else delete it[f]; });
  var sr = val("sr"); if (STUCK_REASONS[sr]) it.sr = sr; else delete it.sr;
  ["res", "memo"].forEach(function(f){ var v = val(f).slice(0, CO_TEXT_MAX); if (v) it[f] = v; else delete it[f]; });
  return "";
}

/* ---------- 計時器（選用） ---------- */
function calTimerBtn(date, ii, it){
  var T = st.tmr;
  if (T && T.date === date && T.i === ii) return '<button class="btn small red cal-tmr" data-act="tmr-stop" aria-label="停止計時：' + esc(it.t) + (calTimerStale() ? "（超過 4 小時，不會記錄）" : "") + '">■ <span class="tmr-clock">' + calClock() + '</span></button>';
  if (!T && date === today() && it.s !== "done" && it.s !== "rest") return '<button class="linkbtn cal-tmr" data-act="tmr-start" data-date="' + date + '" data-i="' + ii + '" aria-label="開始計時：' + esc(it.t) + '">' + ICON.play + '計時</button>';
  return "";
}
/* 超過 4 小時視為忘了停止：停止時不記錄，畫面也不再顯示一長串分鐘數 */
function calTimerStale(){ return !!st.tmr && (Date.now() - st.tmr.start) / 60000 > TMR_MAX_MIN; }
function calClock(){
  if (!st.tmr) return "";
  if (calTimerStale()) return "超過 4 小時，按這裡停止";
  var s = Math.max(0, Math.floor((Date.now() - st.tmr.start) / 1000)); return pad(Math.floor(s / 60)) + ":" + pad(s % 60);
}
setInterval(function(){ if (!st.tmr) return; var c = calClock(); Array.prototype.forEach.call(document.querySelectorAll(".tmr-clock"), function(el){ el.textContent = c; }); }, 1000);
function calTimerItem(){
  var T = st.tmr, d = T && planFind(gptPlan(), T.date); if (!d) return null;
  if (d.items[T.i] && d.items[T.i].t === T.t) return d.items[T.i];
  for (var i = 0; i < d.items.length; i++) if (d.items[i].t === T.t && !d.items[i].moved) return d.items[i];   // 中間有新增、刪除項目時用名稱找回來
  return null;
}

/* ---------- 學習統計 ---------- */
function statsBars(obj, labels, unit){
  var ks = Object.keys(obj).filter(function(k){ return obj[k] > 0; }).sort(function(a, b){ return obj[b] - obj[a]; });
  if (!ks.length) return '<p class="hint">還沒有資料。</p>';
  var max = Math.max.apply(null, ks.map(function(k){ return obj[k]; })), sum = ks.reduce(function(a, k){ return a + obj[k]; }, 0);
  return '<ul class="st-bars">' + ks.map(function(k){
    var v = obj[k], lbl = labels && labels[k] ? labels[k] : k;
    return '<li><span class="st-l">' + esc(lbl) + '</span><span class="st-bar" aria-hidden="true"><span style="width:' + Math.max(3, Math.round(v / max * 100)) + '%"></span></span><span class="st-v">' + v + ' ' + unit + (unit === "分" ? '（' + Math.round(v / sum * 100) + '%）' : "") + '</span></li>';
  }).join("") + '</ul>';
}
function statsHTML(){
  if (!memIsDate(calUI.sd)) calUI.sd = today();
  var now = today(), r = statRange(calUI.sv, calUI.sd), g = gptPlan();
  var S = planStats(g, r.from, r.to, {today:now, area:gptArea}), A = coStats(st.coLog, r.from, r.to), M = memSnapDelta(st.mem && st.mem.snap, r.from, r.to);
  var label = calUI.sv === "day" ? gptMd(r.from) : calUI.sv === "month" ? r.from.slice(0, 7).replace("-", " 年 ") + " 月" : gptMd(r.from) + "–" + gptMd(r.to);
  var html = '<div class="row cal-nav">' + calSeg("st-v", CAL_VIEWS, calUI.sv, "統計範圍") +
    '<button class="btn ghost small" data-act="st-step" data-n="-1" aria-label="上一段">‹</button><b class="cal-label">' + esc(label) + '</b><button class="btn ghost small" data-act="st-step" data-n="1" aria-label="下一段">›</button><button class="linkbtn" data-act="st-today">' + ICON.calendar + '回到今天</button></div>';
  html += '<section class="st-sec"><h3>個人學習</h3>';
  if (calUI.sv === "week"){ var W = planWeek(g, st.daily, r.from); html += calWeekSummary(W); }
  var maxT = Math.max(S.est, S.act, 1);
  html += '<ul class="st-bars"><li><span class="st-l">預計</span><span class="st-bar" aria-hidden="true"><span style="width:' + Math.round(S.est / maxT * 100) + '%"></span></span><span class="st-v">' + S.est + ' 分</span></li>' +
    '<li><span class="st-l">實際</span><span class="st-bar act" aria-hidden="true"><span style="width:' + Math.round(S.act / maxT * 100) + '%"></span></span><span class="st-v">' + S.act + ' 分' + (S.est ? '（' + Math.round(S.act / S.est * 100) + '%）' : "") + '</span></li></ul>' +
    '<p>計畫完成率 <b>' + (S.rate == null ? "—" : S.rate + "%") + '</b>（' + S.done + ' / ' + S.items + ' 項）' + (S.rest ? ' · 休息日 ' + S.rest + ' 天' : "") + (S.moved ? ' · 移到別天 ' + S.moved + ' 項' : "") + (S.dif ? ' · 平均難度 ' + S.dif + ' / 5' : "") + '</p>' +
    (S.estUsed ? '<p class="hint">有 ' + S.estUsed + ' 個完成的項目沒記實際時間，時間分布先用預計時間計算。</p>' : "") +
    '<h4>各知識領域的時間</h4>' + statsBars(S.byArea, null, "分") +
    '<h4>新知識、複習、實作</h4>' + statsBars(S.byKind, {"new":"新知識", review:"複習", practice:"實作", other:"其他"}, "分") +
    '<h4>沒完成的原因</h4>' + statsBars(S.open, null, "項") +
    '<h4>知識熟練度變化</h4>' + (M ? '<p>平均熟練度 Lv.' + M.avg0 + ' → <b>Lv.' + M.avg1 + '</b>（' + (M.delta >= 0 ? "+" : "") + M.delta + '）· 知識點 ' + M.n0 + ' → ' + M.n1 + ' 個</p><p class="hint">' + gptMd(M.from) + ' 到 ' + gptMd(M.to) + '，記憶殿堂的系統估算。Lv.0–5 分布：' + (M.dist1 || []).join("／") + '</p>' : '<p class="hint">這段時間還沒有記憶殿堂的熟練度紀錄。</p>') +
    '</section>';
  var ctl = gptCoTrainList(now), cnt = {}; ctl.forEach(function(x){ cnt[x.r.s] = (cnt[x.r.s] || 0) + 1; });
  var risky = ctl.filter(function(x){ return x.risk.length; }).length;
  html += '<section class="st-sec"><h3>公司訓練（分開統計）</h3>' +
    '<p>公司訓練時間 <b>' + A.min + ' 分</b>（' + Math.round(A.min / 6) / 10 + ' 小時，' + A.days + ' 天有記錄）· 工作紀錄 ' + A.logs + ' 筆</p>' +
    '<p class="hint">在「每日回報」填公司訓練的分鐘數就會算進來；不會算進個人學習時間。</p>' +
    '<h4>公司訓練項目的執行狀態（目前）</h4>' + statsBars(cnt, CO_TRAIN_STATUS, "項") +
    (risky ? '<p class="hint co-risk">有 ' + risky + ' 個項目要確認時程或驗收風險。<button class="linkbtn" data-act="view" data-v="company" data-target="training-h">查看待確認項目</button></p>' : "") + '</section>';
  return html;
}

/* ---------- A 軌：公司訓練的彈性管理（實務頁） ---------- */
function coTrainItemHTML(ms, it){
  var r = coTrainRec(st.coTrain, it.id), acc = !!(st.accept && st.accept[ms.id]), risk = coTrainRisk(ms.date, r, acc, today()), k = it.id;
  var hist = (st.coTrain.hist || []).filter(function(h){ return h.id === k; }).slice(0, 5);
  var sum = '執行狀態：' + CO_TRAIN_STATUS[r.s] + (r.plan ? " · 預計 " + md(r.plan) : "") + (r.act ? " · 實際 " + md(r.act) : "") + (r.note ? " · 有備註" : "");
  /* 欄位收在「編輯」裡，平常只看一行狀態 */
  return '<div class="ct-box"><details class="ct-edit" id="ct-edit-' + k + '"><summary>' + esc(sum) + '<span class="ct-edit-lbl">編輯</span></summary><div class="ct-row"><label class="hint" for="ct-s-' + k + '">執行狀態</label><select class="ct-in" id="ct-s-' + k + '" data-ct="' + k + '" data-f="s">' + calOpt(CO_TRAIN_KEYS.map(function(x){ return [x, CO_TRAIN_STATUS[x]]; }), r.s) + '</select>' +
    '<label class="hint" for="ct-plan-' + k + '">預計執行</label><input class="ct-in" type="date" id="ct-plan-' + k + '" data-ct="' + k + '" data-f="plan" value="' + (r.plan || "") + '">' +
    '<label class="hint" for="ct-act-' + k + '">實際執行</label><input class="ct-in" type="date" id="ct-act-' + k + '" data-ct="' + k + '" data-f="act" value="' + (r.act || "") + '"></div>' +
    '<div class="ct-row"><label class="hint" for="ct-note-' + k + '">Mentor 安排備註</label><input class="ct-in ct-note" type="text" id="ct-note-' + k + '" data-ct="' + k + '" data-f="note" maxlength="' + CO_TEXT_MAX + '" placeholder="例如：Git 實機操作等 Mentor 排時間" value="' + esc(r.note || "") + '"></div>' +
    '<p class="hint">原定驗收 ' + ymd(ms.date) + '（不變）· 正式驗收：' + (acc ? "已通過" : "未記錄") + (r.s === "ok" && !acc ? "（執行面已驗收，正式結果請在下面記錄）" : "") + '</p></details>' +
    (risk.length ? '<ul class="rules co-risk" aria-label="風險提醒">' + risk.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' : "") +
    (hist.length ? '<details class="lv-more"><summary>狀態紀錄（' + hist.length + '）</summary><ul class="rules">' + hist.map(function(h){ return '<li>' + esc(h.at) + ' · ' + CO_TRAIN_STATUS[h.s] + (h.plan ? " · 預計 " + esc(h.plan) : "") + (h.act ? " · 實際 " + esc(h.act) : "") + '</li>'; }).join("") + '</ul></details>' : "") + '</div>';
}
function coTrainSection(){
  var now = today(), list = gptCoTrainList(now), cnt = {};
  list.forEach(function(x){ cnt[x.r.s] = (cnt[x.r.s] || 0) + 1; });
  var risky = list.filter(function(x){ return x.risk.length; }), waiting = list.filter(function(x){ return x.r.s === "wait"; });
  var upcoming = list.filter(function(x){ return x.r.plan && (x.r.s === "set" || x.r.s === "doing") && x.r.plan >= now; }).sort(function(a, b){ return a.r.plan < b.r.plan ? -1 : 1; }).slice(0, 6);
  risky.sort(function(a,b){ return a.ms.date.localeCompare(b.ms.date); });
  function riskRows(rows){
    return '<ul class="training-risks">' + rows.map(function(x){
      return '<li><div><b>' + esc(x.it.t) + '</b><div class="hint">' + esc(x.risk.map(function(reason){ return reason.split("：")[0]; }).join("；")) + '</div></div>' +
        '<button class="btn secondary small" data-act="training-edit" data-target="ct-s-' + x.it.id + '" aria-label="編輯' + esc(x.it.t) + '">' + ICON.edit + '編輯</button></li>';
    }).join("") + '</ul>';
  }
  return '<section class="card panel co-wide"><h3 id="training-h" tabindex="-1">公司訓練進度 · ' + risky.length + ' 項待確認</h3>' +
    (risky.length ? riskRows(risky.slice(0,3)) : '<p class="hint">目前沒有要確認的驗收風險。</p>') +
    (risky.length > 3 ? '<details class="info-fold" id="training-more"><summary>其他 ' + (risky.length-3) + ' 項待確認</summary>' + riskRows(risky.slice(3)) + '</details>' : "") +
    '<details class="info-fold" id="training-stats"><summary>訓練統計與安排</summary><div class="fold-body">' +
    '<p>' + CO_TRAIN_KEYS.map(function(k){ return CO_TRAIN_STATUS[k] + ' <b>' + (cnt[k] || 0) + '</b>'; }).join(" · ") + '</p>' +
    (waiting.length ? '<p class="hint">等待 Mentor 的實務任務（' + waiting.map(function(x){ return esc(x.it.t); }).join("、") + '）不會自動轉進個人學習，規劃時也會提醒 GPT 不要排。</p>' : "") +
    (upcoming.length ? '<h4>接下來的安排</h4><ul class="rules">' + upcoming.map(function(x){ return '<li>' + gptMd(x.r.plan) + ' ' + esc(x.it.t) + ' <span class="tag">' + CO_TRAIN_STATUS[x.r.s] + '</span></li>'; }).join("") + '</ul>' : "") +
    '</div></details></section>';
}

/* ---------- 事件 ---------- */
document.addEventListener("change", function(e){
  var t = e.target; if (!t || !t.id) return;
  var before;
  if (t.id === "cal-min" || t.id === "cal-slot" || t.id === "cal-time" || t.id === "cal-buf"){
    var d = t.getAttribute("data-d"), D = st.daily, v = t.value; if (!memIsDate(d)) return;
    before = stats();
    if (t.id === "cal-min"){ if (v === "") delete D.over[d]; else D.over[d] = +v; }
    if (t.id === "cal-slot"){ if (v === "") delete D.slotOver[d]; else D.slotOver[d] = v; }
    if (t.id === "cal-time"){ if (!v) delete D.timeOver[d]; else if (dcTime(v)) D.timeOver[d] = v; }
    if (t.id === "cal-buf"){ if (v === "") delete D.bufOver[d]; else D.bufOver[d] = +v; }
    st.daily = dailyNormalize(D); commit(before); gptFocusAfter(t.id); return;
  }
  if (t.classList && t.classList.contains("ct-in")){
    var k = t.getAttribute("data-ct"), f = t.getAttribute("data-f"), x = {};
    if (f === "note"){ var bad = privacyIssues(t.value); if (bad.length){ toast("備註看起來有" + bad.join("、") + "，請改寫成自己的短句"); return; } }
    x[f] = t.value;
    var top = t.getBoundingClientRect().top;
    before = stats(); coTrainSet(st.coTrain, k, x, gptStamp()); commit(before); gptFocusAfter(t.id);
    window.scrollBy({top:document.getElementById(t.id).getBoundingClientRect().top - top, behavior:"instant"}); return;
  }
});
document.addEventListener("click", function(e){
  var el = e.target.closest("[data-act]"); if (!el || el.disabled) return;
  var act = el.getAttribute("data-act"), before, d, i, err, x;
  if (act === "cal-v"){ calUI.v = el.getAttribute("data-v"); calUI.open = ""; renderDlg(); return; }
  if (act === "cal-today"){ calUI.d = today(); renderDlg(); return; }
  if (act === "cal-step"){
    var n = +el.getAttribute("data-n"), cd = calDate();
    if (calUI.v === "month"){ var m = memParse(cd.slice(0, 8) + "01"); m.setMonth(m.getMonth() + n); calUI.d = dstr(m); }
    else calUI.d = memAdd(cd, calUI.v === "week" ? 7 * n : n);
    calUI.open = ""; renderDlg(); return;
  }
  if (act === "cal-day"){
    calUI.d = el.getAttribute("data-d"); calUI.v = "day"; calUI.open = ""; calUI.addErr = ""; calUI.err = "";
    if (el.closest(".week-picker")){
      setView("calendar");
      document.querySelector('#sched-body [data-act="cal-v"][data-v="day"]').focus();
    } else renderDlg();
    return;
  }
  if (act === "cal-edit"){ var key = el.getAttribute("data-d") + "|" + el.getAttribute("data-i"); calUI.open = calUI.open === key ? "" : key; calUI.err = ""; renderDlg(); return; }
  if (act === "cal-reset-day"){
    d = el.getAttribute("data-d"); before = stats();
    ["over", "slotOver", "timeOver", "bufOver"].forEach(function(f){ delete st.daily[f][d]; });
    commit(before); return;
  }
  if (act === "cal-it-save"){
    d = el.getAttribute("data-d"); i = +el.getAttribute("data-i"); before = stats();
    err = calSaveItem(d, i);
    if (err){ calUI.err = err; renderDlg(); return; }
    calUI.err = ""; calUI.open = ""; commit(before); toast("已儲存學習紀錄"); return;
  }
  if (act === "cal-move"){
    d = el.getAttribute("data-d"); i = +el.getAttribute("data-i");
    var to = (document.getElementById("ce-to") || {}).value || "";
    before = stats(); err = planMove(calEnsurePlan(), d, i, to, gptStamp());
    if (err){ calUI.err = err; renderDlg(); return; }
    if (st.tmr && st.tmr.date === d && st.tmr.i === i) st.tmr = null;
    calUI.err = ""; calUI.open = ""; commit(before); toast("已移到 " + gptMd(to) + "，原本那筆留著當紀錄"); return;
  }
  if (act === "cal-del"){
    d = el.getAttribute("data-d"); i = +el.getAttribute("data-i");
    before = stats(); err = planDelItem(calEnsurePlan(), d, i, gptStamp());
    if (err){ calUI.err = err; renderDlg(); return; }
    calUI.open = ""; commit(before); toast("已刪除（修改紀錄裡查得到）"); return;
  }
  if (act === "cal-add"){
    d = el.getAttribute("data-d");
    var val = function(id){ var f = document.getElementById(id); return f ? f.value.trim() : ""; };
    var qid = val("cal-add-id");
    if (qid && !QUEST_INDEX[qid]){ calUI.addErr = "找不到任務 id：" + qid; renderDlg(); return; }
    var min = +val("cal-add-min"); if (!(min >= 0 && min <= 240)){ calUI.addErr = "預計分鐘要是 0–240"; renderDlg(); return; }
    before = stats(); err = planAddItem(calEnsurePlan(), d, {t:val("cal-add-t") || (qid ? gptQuestTitle(qid) : ""), min:min, k:val("cal-add-k"), id:qid}, gptStamp());
    if (err){ calUI.addErr = err; renderDlg(); return; }
    calUI.addErr = ""; commit(before); toast("已新增到 " + gptMd(d)); return;
  }
  if (act === "st-v"){ calUI.sv = el.getAttribute("data-v"); renderDlg(); return; }
  if (act === "st-today"){ calUI.sd = today(); renderDlg(); return; }
  if (act === "st-step"){
    var sn = +el.getAttribute("data-n"), sd = memIsDate(calUI.sd) ? calUI.sd : today();
    if (calUI.sv === "month"){ var sm = memParse(sd.slice(0, 8) + "01"); sm.setMonth(sm.getMonth() + sn); calUI.sd = dstr(sm); }
    else calUI.sd = memAdd(sd, calUI.sv === "week" ? 7 * sn : sn);
    renderDlg(); return;
  }
  if (act === "tmr-start"){
    d = el.getAttribute("data-date"); i = +el.getAttribute("data-i"); x = calItem(d, i);
    if (!x || st.tmr) return;
    before = stats();
    st.tmr = {date:d, i:i, t:x.it.t, start:Date.now()};
    if (x.it.s === "todo") planSetStatus(x.it, "doing");
    if (!x.it.t0) x.it.t0 = calNow();
    commit(before); toast("開始計時：" + x.it.t); return;
  }
  if (act === "tmr-stop"){
    if (!st.tmr) return;
    var it = calTimerItem(), mins = Math.round((Date.now() - st.tmr.start) / 60000);
    before = stats();
    if (!it){ st.tmr = null; commit(before); toast("找不到計時中的項目，這次沒有記錄"); return; }
    if (mins > TMR_MAX_MIN){ st.tmr = null; commit(before); toast("計時超過 4 小時，可能忘了停止，這次沒有記錄；請在行事曆手動補登"); return; }
    mins = Math.max(1, mins);
    it.act = (it.act || 0) + mins; it.t1 = calNow(); st.tmr = null;
    commit(before); toast("記錄了 " + mins + " 分鐘。完成的話記得勾選，也可以到行事曆補難度和成果"); return;
  }
});
