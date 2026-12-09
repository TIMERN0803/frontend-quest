/* 畫面：完成動畫、共用小工具、頂端列、四個入口（學習／驗收／知識庫／我的成長）＋設定、七階段總覽與節點路徑、任務對話框、知識卡、提示訊息。（V2.1） */
"use strict";

/* ---------- Quest clear banner ---------- */
var clearTimer = null;
function showClear(idx){
  var sg = STAGES[idx], next = STAGES[idx+1];
  var box = document.getElementById("clear-box");
  box.innerHTML = '<img class="clear-art" src="img/celebrate.png" alt="">'+
    '<h2 class="clear-h" id="clear-title">階段挑戰通過！</h2>'+
    '<p>完成「'+esc(sg.boss.t)+'」，獲得稱號「'+esc(REGIONS[idx].title)+'」</p>'+
    (next ? '<p class="hint">「'+esc(next.name)+'」的任務也打開了。</p>' : '<p class="hint">所有階段挑戰都完成了，恭喜畢業！</p>')+
    '<button class="btn green" data-act="clear-close">繼續學習</button>';
  document.getElementById("clear").hidden = false;
  var b = box.querySelector("button"); if (b) b.focus();
  clearTimeout(clearTimer); clearTimer = setTimeout(hideClear, 5000);
}
function hideClear(){ clearTimeout(clearTimer); document.getElementById("clear").hidden = true; }

/* ---------- Rendering ---------- */
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); }
/* 2.0 用詞：課程與任務內容裡的舊名稱，顯示時換成新名稱（內容資料本身不改，避免動到驗收與存檔比對） */
function term(t){ return String(t).replace(/練功場/g, "程式實作").replace(/錯題深淵/g, "錯題練習"); }
function fmt(t){ return esc(term(t)).replace(/`([^`]+)`/g, '<code class="ic">$1</code>').replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"); }
function needsQuiz(id){ return !!LESSONS[id] && !st.quiz[id] && !st.done[id]; }

function renderBadges(s){
  var got = earnedBadges(s), count = Object.keys(got).length, pics = ["badge_star.png", "badge_code.png", "badge_check.png"];
  document.getElementById("badge-sub").textContent = "連續學習、經驗值、成就徽章。已獲得 "+count+" / "+BADGES.length+" 個徽章";
  document.getElementById("badges").innerHTML = BADGES.map(function(b, i){
    var on = !!got[b.id];
    return '<div class="achievement badge'+(on?" on":" locked")+'"><img src="img/'+pics[i % pics.length]+'" alt="" loading="lazy"><b class="bn">'+esc(b.n)+'</b><small class="bd">'+(on?"已獲得 · ":"未獲得 · ")+esc(b.d)+'</small></div>';
  }).join("");
}

function renderReset(){
  document.getElementById("reset").innerHTML = resetArmed
    ? '<span>確定要清除所有進度嗎？這個動作無法復原。</span><button class="btn red" data-act="reset-yes">清除進度</button><button class="btn ghost" data-act="reset-no">取消</button>'
    : '<button class="linkbtn" data-act="reset">重設所有進度</button>';
}

function render(){
  if (selected === null) selected = currentStage();
  var s = stats();
  renderHUD(s); renderNav(s); renderWorld(s); renderAdventure(); renderCodex(s); renderBadges(s); renderGrowth(s); renderReset(); renderCompany(); renderCpList(); renderMemory(); renderGptCard(); renderSchedule(); renderBudgetSet(); renderBackup(); renderCloudCard(); renderCoachCard();
  refreshLesson(); renderDlg(); renderWorkResult(); renderMusicUI();
}

/* ---------- V2.1 圖示（線條 SVG）與插圖 ---------- */
function svgIco(d, cls){ return '<svg class="ico' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
var ICON = {
  check: svgIco('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  lock:  svgIco('<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
  play:  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
  star:  svgIco('<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>'),
  flag:  svgIco('<path d="M6 21V4"/><path d="M6 4.5h11l-2.5 4 2.5 4H6"/>'),
  gear:  svgIco('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  clock: svgIco('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  chev:  svgIco('<path d="M9.5 6l6 6-6 6"/>'),
  prev:  svgIco('<path d="M14.5 6l-6 6 6 6"/>'),
  plus:  svgIco('<path d="M12 5v14M5 12h14"/>'),
  flame: '<svg class="ico flame" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.6 3.2 4.5 5 5.6 9 1 3.8-1.4 9-5.6 9s-6.8-3.4-6-7.4c.5-2.3 2-3.2 2.4-5.4 1.4 1.1 1.6 2.6 1.6 2.6s2.6-2.2 2-7.8z" fill="#ff9600"/><path d="M12 12.5c1.6 1.6 3 3 2.4 5.2-.4 1.5-1.4 2.3-2.4 2.3s-2.4-.9-2.4-2.6c0-1.5 1.3-2.4 2.4-4.9z" fill="#ffc800"/></svg>',
  book:  svgIco('<path d="M4 5.5c3-1 5.5-.6 8 1.2 2.5-1.8 5-2.2 8-1.2V19c-3-1-5.5-.6-8 1.2-2.5-1.8-5-2.2-8-1.2z"/><path d="M12 6.7v13.5"/>')
};
function art(name, alt, cls){ return '<img class="' + (cls || "art") + '" src="img/' + name + '" alt="' + esc(alt || "") + '"' + (alt ? "" : ' aria-hidden="true"') + ' loading="lazy" decoding="async">'; }
/* 第 2 階段的章節圖（world2）跟內容不合，先用章節色帶代替（Gate 4 決定：不使用有問題的圖） */
function worldArt(li, cls){
  var L = FQ2_LEVELS[li];
  if (!L) return '<span class="' + (cls || "art") + ' band" aria-hidden="true"><b>' + (li + 1) + '</b></span>';
  return art("world" + L.world + ".png", "", cls);
}

/* ---------- Daily quests + chest ---------- */
var CHEST_XP = 20;
function todayInfo(){
  var t = today(), actions = 0, xp = 0;
  Object.keys(st.done).forEach(function(id){ if (st.done[id] === t && QUEST_INDEX[id]){ actions++; xp += QUEST_INDEX[id].q.xp; } });
  Object.keys(st.quiz).forEach(function(id){ if (st.quiz[id] === t && LESSONS[id]){ actions++; xp += QUIZ_XP; } });
  STAGES.forEach(function(sg){ var b = st.bosses[sg.id]; if (b && b.date === t){ actions++; xp += sg.boss.xp; } });
  if (st.mini[t]) xp += MINI_XP;
  var rv = st.mem && st.mem.days[t] ? st.mem.days[t].n || 0 : 0;
  if (rv >= 5) actions++;   // 做了 5 題以上的到期複習，算推進 1 步
  var active = actions > 0 || !!st.mini[t] || rv > 0;
  var objs = [
    {t:"今日打卡：完成任何一件事", ok:active, prog:(active?1:0)+"/1"},
    {t:"推進 2 步：完成任務或通過測驗", ok:actions>=2, prog:Math.min(actions,2)+"/2"},
    {t:"今天獲得 60 XP", ok:xp>=60, prog:Math.min(xp,60)+"/60"}
  ];
  var ready = objs.every(function(o){ return o.ok; });
  return {objs:objs, ready:ready, opened:!!st.chest[t], xp:xp, actions:actions};
}

/* ---------- 五個入口（以「今天」為中心） ----------
   照「多常需要看」分頁：今天（每天）、地圖（想看路線時）、時程（每週：本週／行事曆／驗收）、知識庫（需要時）、我的（成長、統計、設定）。
   舊的分頁 id（world、adventure、memory、company、codex、badges、menu）都保留，舊網址的 #hash 照樣能用。 */
var NAV = [
  {v:"world", label:"今天", art:"nav_learn.svg", views:["world"]},
  {v:"map", label:"地圖", art:"nav_map.svg", views:["map", "adventure"]},
  {v:"plan", label:"時程", art:"nav_schedule.svg", views:["plan", "calendar", "company"]},
  {v:"codex", label:"知識庫", art:"nav_knowledge.svg", views:["codex", "memory"]},
  {v:"badges", label:"我的", art:"nav_progress.svg", views:["badges", "menu"]}
];
var VIEWS = [{id:"world"}, {id:"map"}, {id:"adventure"}, {id:"plan"}, {id:"calendar"}, {id:"company"}, {id:"memory"}, {id:"codex"}, {id:"badges"}, {id:"menu"}];
var VIEW_ALIAS = {today:"world", learn:"world", path:"adventure", assess:"company", schedule:"plan", week:"plan", cal:"calendar", knowledge:"codex", review:"memory", growth:"badges", me:"badges", settings:"menu"};
var SECTIONS = ["world", "map", "plan", "codex", "memory", "badges", "menu"];
var view = "world";
function validView(v){ v = VIEW_ALIAS[v] || v; return VIEWS.some(function(x){ return x.id === v; }); }
function viewSection(v){ return v === "adventure" ? "map" : (v === "calendar" || v === "company") ? "plan" : v; }
function navOf(v){ var n = NAV.filter(function(x){ return x.views.indexOf(v) >= 0; })[0]; return n ? n.v : "world"; }
function setView(v, fromHash){
  v = VIEW_ALIAS[v] || v;
  if (!validView(v)) v = "world";
  view = v;
  var sec = viewSection(v), top = navOf(v);
  SECTIONS.forEach(function(id){ document.getElementById("view-" + id).hidden = id !== sec; });
  Array.prototype.forEach.call(document.querySelectorAll('.nav [data-act="view"], .nav-mobile [data-act="view"]'), function(b){
    var on = b.getAttribute("data-v") === top;
    if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    b.classList.toggle("active", on);
  });
  Array.prototype.forEach.call(document.querySelectorAll("#side-settings, #top-settings"), function(b){ if (v === "menu") b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); b.classList.toggle("active", v === "menu"); });
  if (typeof renderSchedule === "function") renderSchedule();
  if (v === "adventure"){ var p = document.getElementById("view-adventure"); if (p && p.scrollIntoView) p.scrollIntoView({block:"start"}); }
  else { try { window.scrollTo(0, 0); } catch(e){} document.getElementById("main").scrollTop = 0; }
  if (!fromHash && location.hash.slice(1) !== v){ try { history.replaceState(null, "", "#" + v); } catch(e){ try { location.hash = v; } catch(e2){} } }
}

/* ---------- 時程（本週／行事曆／驗收）與「我的」裡的統計 ----------
   本週和行事曆直接用學習計畫視窗的同一份畫面（gptWeekHTML、calHTML），統計用 statsHTML。
   學習計畫視窗開著時，頁面上這幾塊先清空：兩邊的輸入欄位 id 相同，不能同時存在。 */
function schedTab(){ return view === "calendar" ? "cal" : view === "company" ? "assess" : "week"; }
function renderSchedule(){
  var body = document.getElementById("sched-body"), co = document.getElementById("view-company"), ms = document.getElementById("me-stats");
  if (!body || !co) return;
  var dlgBusy = typeof dlgState !== "undefined" && dlgState && dlgState.t === "gpt", tab = schedTab();
  Array.prototype.forEach.call(document.querySelectorAll(".sched-tabs [data-v]"), function(b){
    var on = b.getAttribute("data-v") === view || (b.getAttribute("data-v") === "plan" && tab === "week");
    b.classList.toggle("active", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  co.hidden = tab !== "assess";
  var onPlan = viewSection(view) === "plan" && tab !== "assess";
  body.hidden = !onPlan;
  if (!onPlan || dlgBusy) body.innerHTML = dlgBusy && onPlan ? '<p class="hint">學習計畫視窗開著，關掉後這裡會更新。</p>' : "";
  else if (tab === "cal") body.innerHTML = '<div class="card panel sched-card">' + (typeof calHTML === "function" ? calHTML() : "") + '</div>';
  else body.innerHTML = schedWeekHTML();
  if (ms){
    var onMe = view === "badges";
    ms.innerHTML = onMe && !dlgBusy && typeof statsHTML === "function" ? statsHTML() : "";
  }
}
function schedWeekHTML(){
  var now = today(), g = typeof gptPlan === "function" ? gptPlan() : null, wk = g ? planWeek(g, st.daily, memWeekKey(now)) : null;
  var html = '<div class="card panel sched-card">' +
    '<div class="row sched-acts"><button class="btn sky small" data-act="gpt-open" data-tab="plan" data-start="' + memAdd(now, 1) + '">規劃明天</button><button class="btn small" data-act="rp-open">今日回報</button><button class="btn ghost small" data-act="gpt-open" data-tab="hist">歷史</button><button class="btn ghost small" data-act="gpt-open" data-tab="set">時間設定</button></div>' +
    (wk ? '<p class="hint">本週時間預算：可排 ' + wk.plan + ' 分 · 已安排 ' + wk.scheduled + ' 分 · 剩餘 ' + wk.remaining + ' 分 · 實際 ' + wk.actual + ' 分</p>' : "") +
    (typeof gptWeekHTML === "function" ? gptWeekHTML().replace(/<div class="row"><button class="btn small" data-act="gpt-tab"[\s\S]*$/, "").replace(/data-act="gpt-tab" data-tab="plan"/g, 'data-act="gpt-open" data-tab="plan"') : "") +
    '</div>' + roadHTML();
  return html;
}

window.addEventListener("hashchange", function(){ var v = location.hash.slice(1); v = VIEW_ALIAS[v] || v; if (validView(v) && v !== view) setView(v, true); });

function renderNav(s){
  var ti = todayInfo(), cur = navOf(view);
  var item = function(x){
    var dot = (x.v === "world" && ti.ready && !ti.opened) || (x.v === "codex" && memDueCount() > 0);
    return '<button class="navbtn' + (x.v === cur ? " active" : "") + '" data-act="view" data-v="' + x.v + '"' + (x.v === cur ? ' aria-current="page"' : "") + '>' +
      '<img class="navart" src="img/' + x.art + '" alt="" aria-hidden="true">' + '<span>' + x.label + '</span>' +
      (dot ? '<span class="dot"><span class="visually-hidden">（有新項目）</span></span>' : "") + '</button>';
  };
  var html = NAV.map(item).join("");
  document.getElementById("nav").innerHTML = html;
  document.getElementById("nav-m").innerHTML = html;
  var sb = document.getElementById("side-settings");
  if (sb){ sb.innerHTML = ICON.gear + '<span>設定</span>'; sb.classList.toggle("active", cur === "menu"); if (cur === "menu") sb.setAttribute("aria-current", "page"); else sb.removeAttribute("aria-current"); }
}

/* 下一個建議的任務：主線任務都完成、階段挑戰還沒打時，先去做階段挑戰；其他時候照順序找第一個還沒完成、而且能做的任務 */
function nextQuestId(i){
  if (stageState(i) === "open" && stageReady(i)) return null;
  var q = STAGES[i].quests.filter(function(q){ return !st.done[q.id] && questOpen(q.id); })[0];
  return q ? q.id : null;
}

/* 目前推薦的任務（首頁和節點路徑共用）：照「開始今日學習」的建議；沒有的話，照新路徑順序找第一個能做、還沒完成的 */
var homeCta = null;
function curTaskId(){
  if (homeCta && homeCta.id) return homeCta.id;
  return FQ2_ORDER.filter(function(id){ return QUEST_INDEX[id] && !st.done[id] && questOpen(id); })[0] || null;
}
var pathLevel = null;   // 節點路徑目前看的階段（FQ2_LEVELS 的 index）；null＝跟著推薦任務
function pathLevelIdx(){
  if (pathLevel != null) return pathLevel;
  var id = curTaskId();
  return id && FQ2_Q[id] ? FQ2_Q[id].li : 0;
}
function levelOfStage(i){ var m = fq2BossLevels(), id = STAGES[i] && m[STAGES[i].id]; var li = FQ2_LEVELS.map(function(L){ return L.id; }).indexOf(id); return li < 0 ? 0 : li; }
function levelTasks(li){ var o = []; FQ2_LEVELS[li].units.forEach(function(U){ U.q.forEach(function(id){ if (QUEST_INDEX[id]) o.push(id); }); }); return o; }
function levelBosses(li){ var m = fq2BossLevels(); return STAGES.map(function(sg, i){ return i; }).filter(function(i){ return m[STAGES[i].id] === FQ2_LEVELS[li].id; }); }
function levelInfo(li){
  var ids = levelTasks(li), done = ids.filter(function(id){ return !!st.done[id]; }).length, cur = curTaskId();
  var bosses = levelBosses(li), bossDone = bosses.filter(function(i){ return stageState(i) === "cleared"; }).length;
  var anyOpen = ids.some(function(id){ return questOpen(id); });
  var all = done === ids.length && bossDone === bosses.length;
  var stt = all ? "done" : (cur && FQ2_Q[cur] && FQ2_Q[cur].li === li) ? "current" : (done > 0 ? "doing" : anyOpen ? "open" : "locked");
  return {ids:ids, done:done, total:ids.length, bosses:bosses, bossDone:bossDone, st:stt, pct:ids.length ? Math.round(done / ids.length * 100) : 0};
}
var LEVEL_ST = {done:["已完成", "green"], current:["學習中", ""], doing:["進行中", ""], open:["可以開始", "gray"], locked:["未解鎖", "gray"]};
function pad2(n){ return (n < 10 ? "0" : "") + n; }
function nextCheckpoint(){
  try { var cps = fq2Checkpoints(st, fq2LiveEnv()); return cps.filter(function(c){ return !c.passed; })[0] || null; } catch(e){ return null; }
}
function riskChip(c){
  var cls = {pass:"green", ok:"green", push:"orange", risk:"orange", late:"red", overdue:"red", unknown:"gray"}[c.risk] || "gray";
  return '<span class="status ' + cls + '">' + esc(FQ2_RISK_LABEL[c.risk] || "待確認") + '</span>';
}

/* ---------- 頂端列：手機品牌、連續天數、設定 ---------- */
function renderHUD(s){
  document.getElementById("hud").innerHTML =
    '<div class="mobilebrand brand"><span class="brandmark" aria-hidden="true">&lt;/&gt;</span><span>frontend quest</span></div>' +
    '<span class="tag">Frontend Quest 2.0</span>' +
    '<div class="topright">' +
      '<span class="streakstat' + (s.todayActive ? "" : " off") + '" title="連續學習天數' + (s.todayActive ? "（今天已打卡）" : "（今天還沒打卡）") + '">' + ICON.flame + '<span>' + s.streak + ' 天</span><span class="visually-hidden">連續學習' + (s.todayActive ? "，今天已打卡" : "，今天還沒打卡") + '</span></span>' +
      '<button class="iconbtn" id="top-settings" data-act="view" data-v="menu" aria-label="設定"' + (navOf(view) === "menu" ? ' aria-current="page"' : "") + '>' + ICON.gear + '</button>' +
    '</div>';
}

/* ---------- 學習（首頁） ---------- */
function renderWorld(s){
  var ci = currentStage();
  var allCleared = STAGES.every(function(x,i){ return stageState(i) === "cleared"; });
  var nid = nextQuestId(ci);
  homeCta = typeof flowTodayCta === "function" ? flowTodayCta() : {kind:"none", reason:""};
  var fc = homeCta, id = fc.kind === "flow" || fc.kind === "review" ? fc.id : null;
  var eyebrow, title, sub, img, acts = "", side = "";
  var FROM = {today:"今日清單 · 下一項", resume:"繼續上次", ahead:"今天的清單做完了 · 明天的第一項", site:"推薦學習"};
  if (id){
    var e = FQ2_Q[id], q = QUEST_INDEX[id].q;
    eyebrow = (FROM[fc.from] || "推薦學習") + (e ? " · LEVEL " + pad2(e.li + 1) : ""); title = q.t;
    sub = (flowUnitName(id) ? flowUnitName(id) + "。" : "") +
      (fc.kind === "review" ? "開始前先複習 " + fc.rev.n + " 題（約 " + fc.rev.min + " 分），喚醒之前學過的，再學這一課。" : fc.from === "resume" ? "從上次停下的地方接續。" : "一步一步帶你做完。");
    img = "hero.png";
  } else if (fc.kind === "review"){
    eyebrow = "今日複習"; title = "先喚醒之前學過的知識"; sub = "記憶複習有 " + memDueCount() + " 題到期，複習完再開始新課。"; img = "hero.png";
  } else if (allCleared){
    eyebrow = "全部完成"; title = "你已經走完七個能力階段了！"; sub = "回頭看看作品，想想下一步想學什麼。"; img = "celebrate.png";
  } else {
    eyebrow = "今天"; title = "今天可以休息"; sub = fc.reason || "今天沒有建議的項目。"; img = "rest.png";
  }
  if (fc.kind !== "none"){
    var est = (id ? metaOf(id).min : 0) + (fc.kind === "review" && fc.rev ? fc.rev.min : 0);
    acts = '<button class="btn big green" data-act="flow-today">' + ICON.play + '<span>' + esc(fc.label) + '</span></button>' + (est ? '<small>約 ' + est + ' 分鐘</small>' : "");
  }
  if (!nid && !allCleared && stageState(ci) === "open") side += '<button class="btn ghost sm" data-act="bossdlg" data-s="' + ci + '">階段挑戰：' + esc(STAGES[ci].boss.t) + '</button>';
  if (id) side += '<button class="btn ghost sm" data-act="quest" data-q="' + id + '">任務說明</button>';
  side += '<button class="btn ghost sm" data-act="flow-cps">階段能力驗收</button>';
  if (!s.todayActive && !allCleared) side += '<button class="btn ghost sm" data-act="mini" title="打開昨天的程式碼，改一個字">今天太累？做迷你任務 +' + MINI_XP + ' XP</button>';
  document.getElementById("npc").innerHTML =
    '<div class="herocopy"><span class="eyebrow">' + esc(eyebrow) + '</span><h2 class="hero-title">' + esc(title) + '</h2><p>' + esc(sub) + '</p>' +
    '<div class="lessoncall">' + acts + '</div><div class="acts">' + side + '</div></div>' + art(img, "", "heroart");

  /* 每日時間 */
  var b = fq2DayBudget(st, today());
  document.getElementById("budget-pill").innerHTML = '<button class="pilltime" data-act="budget-jump" aria-label="今天可用時間 ' + b.min + ' 分鐘，調整">' + ICON.clock + '<span>' + b.min + ' 分鐘</span></button>';

  /* 連續學習 */
  var wd = ["日", "一", "二", "三", "四", "五", "六"], t = today(), days = [];
  for (var k = 6; k >= 0; k--) days.push(shift(t, -k));
  document.getElementById("streak-card").innerHTML =
    '<div class="between"><h3>連續學習</h3><span class="streakstat">' + art("streak.png", "", "streak-art") + s.streak + ' 天</span></div>' +
    '<ol class="week" aria-label="最近 7 天打卡">' + days.map(function(d){
      var on = !!(s.dates && s.dates[d]), p = d.split("-"), w = wd[new Date(+p[0], +p[1] - 1, +p[2]).getDay()];
      return '<li class="day' + (on ? " done" : "") + (d === t ? " today" : "") + '"><span>' + w + '</span><b>' + (on ? ICON.check : d === t ? "·" : "") + '</b><span class="visually-hidden">' + esc(md(d)) + (on ? " 已打卡" : " 沒有打卡") + '</span></li>';
    }).join("") + '</ol>' +
    '<p class="small">完成一個有效學習單元，就算今天打卡（迷你任務也算）。最長紀錄 ' + s.bestStreak + ' 天。</p>';

  /* 頂端的提醒：最近的公司驗收（14 天內）和有時程風險的階段能力驗收；沒有要注意的就不出現 */
  document.getElementById("today-alert").innerHTML = todayAlertHTML();
  var wdN = ["日", "一", "二", "三", "四", "五", "六"], tp = today().split("-");
  document.getElementById("world-date").textContent = "今天 · " + md(today()) + "（" + wdN[new Date(+tp[0], +tp[1] - 1, +tp[2]).getDay()] + "）";

  /* 每日任務＋寶箱 */
  var ti = todayInfo();
  document.getElementById("daily").innerHTML =
    '<h3>每日任務</h3>' +
    '<ul class="daily">' + ti.objs.map(function(o){
      return '<li class="' + (o.ok ? "ok" : "") + '"><span class="box" aria-hidden="true">' + (o.ok ? ICON.check : "") + '</span><span class="txt">' + esc(o.t) + (o.ok ? '<span class="visually-hidden">（已完成）</span>' : "") + '</span><span class="prog">' + o.prog + '</span></li>';
    }).join("") + '</ul>' +
    '<div class="chest' + (ti.ready && !ti.opened ? " ready" : "") + (ti.opened ? " opened" : "") + '">' + art("chest.png", "", "chest-art") + '<div class="ct">' +
      (ti.opened ? '<b>寶箱已打開</b><span class="hint">獲得 +' + CHEST_XP + ' XP。明天會有新的寶箱。</span>'
        : ti.ready ? '<b>寶箱可以打開了！</b><div><button class="btn sm" data-act="chest">打開寶箱 +' + CHEST_XP + ' XP</button></div>'
        : '<b>每日寶箱</b><span class="hint">完成上面三個目標，就能打開寶箱拿 +' + CHEST_XP + ' XP。</span>') +
    '</div></div>';

  renderStages();
}

function todayAlertHTML(){
  var t = today(), rows = [];
  var ms = MILESTONES.filter(function(m){ return daysBetween(t, m.date) >= 0 && !st.accept[m.id]; })[0];
  if (ms && daysBetween(t, ms.date) <= 14){
    var left = daysBetween(t, ms.date), unset = 0;
    try { unset = gptCoTrainList(t).filter(function(x){ return x.ms.id === ms.id && x.risk.length; }).length; } catch(e){}
    rows.push('<button class="today-alert warn" data-act="view" data-v="company"><span class="ta-n"><b>' + left + '</b><small>' + (left ? "天後" : "今天") + '</small></span>' +
      '<span class="ta-t"><b>' + esc(md(ms.date)) + ' ' + esc(ms.t) + '</b><small>' + (unset ? unset + " 項要確認時程或驗收風險" : "公司驗收・準備狀況到時程頁看") + '</small></span>' + ICON.chev + '</button>');
  }
  var cp = null;
  try { cp = fq2Checkpoints(st, fq2LiveEnv()).filter(function(c){ return !c.passed && /^(late|overdue|risk)$/.test(c.risk); })[0] || null; } catch(e){}
  if (cp)
    rows.push('<button class="today-alert risk" data-act="view" data-v="company"><span class="ta-n">' + ICON.flag + '</span>' +
      '<span class="ta-t"><b>' + (cp.deadline ? esc(md(cp.deadline)) + " " : "") + esc(cp.n) + '</b><small>階段能力驗收・' + esc(FQ2_RISK_LABEL[cp.risk] || "") + '</small></span>' + ICON.chev + '</button>');
  return rows.join("");
}

/* ---------- 七階段總覽 ---------- */
function renderStages(){
  var sel = pathLevelIdx(), doneN = 0;
  var html = FQ2_LEVELS.map(function(L, li){
    var I = levelInfo(li), S = LEVEL_ST[I.st];
    if (I.st === "done") doneN++;
    return '<button class="stage' + (li === sel ? " sel" : "") + ' st-' + I.st + '" data-act="level" data-l="' + li + '"' + (li === sel ? ' aria-current="true"' : "") +
      ' aria-label="LEVEL ' + pad2(li + 1) + ' ' + esc(L.n) + '：' + S[0] + '，任務 ' + I.done + ' / ' + I.total + '">' +
      worldArt(li, "stage-art") + '<span class="stage-t"><small>LEVEL ' + pad2(li + 1) + '</small><b>' + esc(L.n) + '</b>' +
      '<span class="bar" aria-hidden="true"><span style="width:' + I.pct + '%"></span></span><span class="stage-m"><span class="status ' + S[1] + '">' + S[0] + '</span><small>' + I.done + ' / ' + I.total + '</small></span></span></button>';
  }).join("");
  document.getElementById("stages").innerHTML = html;
  document.getElementById("stages-sub").textContent = "已完成 " + doneN + " / " + FQ2_LEVELS.length + " 個階段";
}

/* ---------- 節點路徑（一個階段） ---------- */
var ZIG = [0, -56, -84, -56, 0, 56, 84, 56];
function renderAdventure(){
  var li = pathLevelIdx(), L = FQ2_LEVELS[li], I = levelInfo(li), cur = curTaskId();
  document.getElementById("adv-head").innerHTML =
    '<button class="iconbtn arrow" data-act="region" data-d="-1" aria-label="上一個階段"' + (li === 0 ? " disabled" : "") + '>' + ICON.prev + '</button>' +
    worldArt(li, "wh-art") +
    '<div class="wh-t"><span class="eyebrow">LEVEL ' + pad2(li + 1) + ' · ' + L.units.length + ' 個單元</span><h2 id="adv-h">' + esc(L.n) + '</h2>' +
      '<p>' + esc(L.units.map(function(U){ return U.n; }).join("、")) + ' · 任務 ' + I.done + ' / ' + I.total + '</p>' +
      '<div class="bar" role="progressbar" aria-label="' + esc(L.n) + ' 進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + I.pct + '"><span style="width:' + I.pct + '%"></span></div></div>' +
    '<button class="iconbtn arrow" data-act="region" data-d="1" aria-label="下一個階段"' + (li === FQ2_LEVELS.length - 1 ? " disabled" : "") + '>' + ICON.chev + '</button>';

  var notes = "";
  if (I.st === "locked") notes += '<p class="adv-note">這個階段還沒解鎖：前置任務完成後就能開始。可以先看看會學到什麼。</p>';
  var coN = I.ids.filter(function(id){ return QUEST_INDEX[id].q.track === "company"; }).length;
  if (coN) notes += '<p class="adv-note co-note">標著「公司實務」的 ' + coN + ' 個任務隨時都能做，不用等前面的階段挑戰。</p>';
  Object.keys(SKIP_TESTS).forEach(function(tid){
    var ti = STAGES.map(function(x){ return x.id; }).indexOf(tid);
    if (st.skip[tid] || stageState(ti) !== "locked") return;
    var tl = STAGES[ti].quests[0] && FQ2_Q[STAGES[ti].quests[0].id] ? FQ2_Q[STAGES[ti].quests[0].id].li : -1;
    if (li !== 0 && li !== tl) return;
    notes += '<div class="adv-note skip-note"><span>已經會 HTML 和 CSS 的基礎，想直接從「' + esc(STAGES[ti].name) + '」開始？做 6 題跳關小測驗，全對就直接解鎖。</span>' +
      '<button class="btn secondary sm" data-act="skip-test" data-s="' + tid + '">跳關小測驗</button></div>';
  });
  document.getElementById("adv-notes").innerHTML = notes;

  var k = 0, html = "";
  L.units.forEach(function(U, ui){
    var ids = U.q.filter(function(id){ return QUEST_INDEX[id]; });
    html += '<div class="unit-label"><span>UNIT ' + pad2(ui + 1) + ' · ' + esc(U.n) + '</span></div>';
    ids.forEach(function(id){
      var q = QUEST_INDEX[id].q, stt = st.done[id] ? "done" : (!questOpen(id) ? "locked" : (id === cur ? "next" : "open"));
      var cls = stt === "done" ? "past" : stt === "next" ? "current" : stt === "open" ? "open" : "locked";
      var face = stt === "done" ? ICON.check : stt === "next" ? ICON.play : stt === "locked" ? ICON.lock : ICON.star;
      var lbl = stt === "done" ? "已完成" : stt === "locked" ? "未解鎖" : stt === "next" ? "推薦學習" : "可以開始";
      var star = fq2Level(st, id) >= 3 ? '<span class="tiny-star" title="能獨立實作（Lv3）">★</span>' : "";
      var tag = q.track === "company" ? '<span class="status">公司實務</span>' : "";
      html += '<div class="node-row"><div class="node-wrap" style="--offset:' + ZIG[k++ % ZIG.length] + 'px">' +
        '<button class="node ' + cls + '" data-act="quest" data-q="' + id + '" data-st="' + stt + '"' + (stt === "next" ? ' aria-current="step"' : "") + ' aria-label="' + esc(q.t + "（" + lbl + "）") + '">' + face + star + '</button>' +
        '<span class="node-label">' + esc(q.t) + '<small>' + lbl + (fq2Level(st, id) >= 3 ? " · 能獨立實作" : "") + '</small>' + tag + '</span></div></div>';
    });
  });
  I.bosses.forEach(function(i){
    var s = stageState(i), n = stageTotal(i), dn = stageDone(i), sg = STAGES[i];
    var bossSt = s === "cleared" ? "cleared" : (s === "open" && dn === n ? "ready" : "waiting");
    var lbl = bossSt === "cleared" ? "已通過" : bossSt === "ready" ? "可以挑戰" : "完成主線任務後開放（" + dn + " / " + n + "）";
    html += '<div class="node-row boss-row"><div class="node-wrap" style="--offset:0px">' +
      '<button class="boss-node" data-act="bossdlg" data-s="' + i + '" data-st="' + bossSt + '" aria-label="階段挑戰：' + esc(sg.boss.t) + '（' + esc(lbl) + '）">' + art(bossSt === "cleared" ? "badge_star.png" : "chest.png", "") + '</button>' +
      '<span class="node-label">階段挑戰：' + esc(sg.boss.t) + '<small>' + esc(lbl) + '</small></span></div></div>';
  });
  if (I.st === "done") html += '<div class="pathend">' + art("celebrate.png", "") + '<p><b>這個階段完成了！</b>可以往下一個階段前進。</p></div>';
  document.getElementById("path").innerHTML = html;
}

/* ---------- Quest / boss dialog ---------- */
var dlgState = null, dlgOpener = null;
function openQuest(id){ if (!QUEST_INDEX[id]) return; dlgOpener = document.activeElement; dlgState = {t:"q", id:id}; showDlg(); }
function openBoss(i){ dlgOpener = document.activeElement; dlgState = {t:"b", i:i}; showDlg(); }
function openSkipTest(id){ dlgOpener = document.activeElement; dlgState = {t:"skip", id:id, ans:{}}; showDlg(); }
function renderSkipDlg(box, closeBtn){
  var T = SKIP_TESTS[dlgState.id], ans = dlgState.ans, ti = STAGES.map(function(x){ return x.id; }).indexOf(dlgState.id);
  var answered = Object.keys(ans).length, total = T.qs.length;
  var right = T.qs.filter(function(q, qi){ return ans[qi] === q.a; }).length;
  var qs = T.qs.map(function(it, qi){
    var picked = ans.hasOwnProperty(qi);
    return '<div class="qitem"><div class="qq">'+(qi+1)+'. '+fmt(it.q)+'</div><div class="qopts">'+
      it.o.map(function(o, oi){
        var cls = picked && oi === it.a ? " ok" : (picked && oi === ans[qi] ? " bad" : "");
        return '<button class="qopt'+cls+'" data-act="skip-pick" data-qi="'+qi+'" data-oi="'+oi+'"'+(picked ? " disabled" : "")+'>'+fmt(o)+'</button>';
      }).join("")+'</div>'+
      (picked ? '<div class="qfb'+(ans[qi] === it.a ? " ok" : "")+'">'+(ans[qi] === it.a ? "答對了！" : "不對喔。")+fmt(it.why)+'</div>' : "")+'</div>';
  }).join("");
  var end = "";
  if (answered === total){
    if (right === total){
      end = '<div class="skip-end ok"><p><b>全對！Lv'+ti+' '+esc(REGIONS[ti].name)+'解鎖了。</b>前面的區域也打開了，之後想補隨時回去做。</p>'+
        '<button class="btn green" data-act="skip-go" data-s="'+ti+'">前往「'+esc(STAGES[ti].name)+'」</button></div>';
    } else {
      var rv = {}; T.qs.forEach(function(q, qi){ if (ans[qi] !== q.a) rv[q.review] = 1; });
      end = '<div class="skip-end"><p><b>答對 '+right+' / '+total+' 題。</b>差一點！先把下面的單元看一下，再回來挑戰，跳關不會扣分。</p><div class="row">'+
        Object.keys(rv).map(function(id){ return '<button class="btn sky small" data-act="lesson" data-q="'+id+'">複習：'+esc(QUEST_INDEX[id].q.t)+'</button>'; }).join("")+
        '<button class="btn ghost small" data-act="skip-test" data-s="'+dlgState.id+'">重新挑戰</button></div></div>';
    }
  }
  box.innerHTML =
    '<div class="dlg-top"><div><span class="eyebrow">跳關小測驗 · '+esc(STAGES[ti].name)+'</span><h3 id="dlg-title">'+esc(T.title)+'</h3></div>'+closeBtn+'</div>'+
    '<p class="hint">'+fmt(T.intro)+'</p><p class="quiz-status">每題只能選一次。已作答 '+answered+' / '+total+'</p>'+
    '<div class="quiz">'+qs+'</div>'+end;
}
function showDlg(){
  renderDlg();
  document.getElementById("dlg").hidden = false;
  var c = document.querySelector("#dlg-box .x-btn"); if (c) c.focus();
}
function closeDlg(){
  var wasGpt = dlgState && dlgState.t === "gpt";
  dlgState = null; document.getElementById("dlg").hidden = true;
  if (wasGpt) renderSchedule();
  if (dlgOpener && document.contains(dlgOpener)) dlgOpener.focus();
}
function renderDlg(){
  renderSchedule();   // 時程頁的本週／行事曆和視窗共用同一組事件，視窗沒開時也要跟著更新
  if (!dlgState) return;
  var box = document.getElementById("dlg-box");
  var closeBtn = '<button class="btn ghost x-btn" data-act="close-dlg" aria-label="關閉">X</button>';
  if (dlgState.t === "skip"){ renderSkipDlg(box, closeBtn); return; }
  if (dlgState.t === "review"){ renderReviewDlg(box, closeBtn); return; }
  if (dlgState.t === "mem"){ renderMemDlg(box, closeBtn); return; }
  if (dlgState.t === "gpt"){ renderGptDlg(box, closeBtn); return; }
  if (dlgState.t === "report"){ renderReportDlg(box, closeBtn); return; }
  if (dlgState.t === "q"){
    var id = dlgState.id, info = QUEST_INDEX[id], q = info.q, L = LESSONS[id], si = info.stage, sst = questOpen(id) ? "open" : "locked", stageOpen = stageState(si) === "open" || q.track === "company";
    var passed = !!st.quiz[id], done = !!st.done[id];
    var steps = "", k = 1;
    if (L){
      steps += '<li class="step '+(passed ? "ok" : "cur")+'"><span class="num">'+(passed ? "OK" : k)+'</span><div class="sb">'+
        '<span class="st">學習課程</span><span class="cond">讀觀念說明、在練習區試寫，最後通過小測驗。</span>'+
        '<div class="row">'+(GUIDES[id] ? '<button class="btn small" data-act="guide" data-q="'+id+'">一步步學'+(st.guide[id] ? "（已完成）" : "（推薦）")+'</button>' : "")+'<button class="btn sky small" data-act="lesson" data-q="'+id+'">'+(passed ? "複習課程" : "開始學習")+'</button>'+
        (passed ? '<span class="pass-tag">測驗通過 +'+QUIZ_XP+' XP'+((L.cards||[]).length ? "，收集 "+L.cards.length+" 張知識卡" : "")+'</span>' : '<span class="hint">+'+QUIZ_XP+' XP</span>')+'</div></div></li>';
      k++;
    } else if (GUIDES[id]){
      steps += '<li class="step '+(st.guide[id] ? "ok" : "cur")+'"><span class="num">'+(st.guide[id] ? "OK" : k)+'</span><div class="sb">'+
        '<span class="st">先看懂觀念（選做）</span><span class="cond">用白話和小練習，'+GUIDES[id].steps.length+' 個小步驟帶你走一次，再去程式實作。</span>'+
        '<div class="row"><button class="btn small" data-act="guide" data-q="'+id+'">一步步學'+(st.guide[id] ? "（已完成）" : "（推薦）")+'</button></div></div></li>';
      k++;
    }
    var canDo = !L || passed;
    var act;
    if (done) act = '<span class="pass-tag">任務已完成</span>'+(stageOpen && !WORK[id] ? '<button class="linkbtn" data-act="toggle" data-q="'+id+'">取消完成</button>' : "");
    else if (sst === "locked") act = '<span class="hint">還不能開始：'+esc(lockedWhy(id))+'</span>';
    else if (!canDo) act = '<span class="hint">'+(WORK[id] ? "先完成第 1 步的小測驗；程式實作也合格後，任務會自動完成。" : "先完成第 1 步的小測驗，就能完成任務。")+'</span>';
    else if (WORK[id] && !st.work[id]) act = '<span class="hint">在程式實作通過檢查後，任務會自動完成。</span>';
    else act = '<button class="btn green" data-act="toggle" data-q="'+id+'">完成任務 +'+q.xp+' XP</button>';
    var workBtn = (WORK[id] && sst !== "locked") ? '<button class="btn sky small" data-act="work" data-k="'+id+'">'+(st.work[id] ? "打開程式實作" : "在網站裡動手做")+'</button>'+(st.work[id] ? '<span class="pass-tag">作業合格</span>' : "") : "";
    steps += '<li class="step '+(done ? "ok" : (canDo && sst==="open" ? "cur" : ""))+'"><span class="num">'+(done ? "OK" : k)+'</span><div class="sb">'+
      '<span class="st">動手做</span><span>'+fmt(q.d)+'</span><span class="cond">完成條件：<b>'+fmt(q.c)+'</b></span>'+
      (q.link ? '<a href="'+esc(q.link)+'" target="_blank" rel="noopener">'+esc(q.lt||"開啟教材")+' ↗</a>' : "")+
      '<div class="row">'+workBtn+(q.realPR && !done ? "" : act)+'</div></div></li>';
    if (q.realPR){
      k++;
      var pr = st.pr[id], prAct;
      if (pr) prAct = '<span class="pass-tag">已提交 PR</span><a href="'+esc(/^https?:\/\//.test(pr.url) ? pr.url : "#")+'" target="_blank" rel="noopener">'+esc(pr.url)+'</a>';
      else if (sst === "locked") prAct = '<span class="hint">這個任務還沒解鎖。</span>';
      else prAct = '<div class="boss-form"><label class="hint" for="pr-'+id+'" style="flex-basis:100%">PR 連結（公司 Git 平台上的網址）</label><input id="pr-'+id+'" type="url" inputmode="url" placeholder="https://" autocomplete="off"><button class="btn small" data-act="pr-submit" data-q="'+id+'">提交 PR</button></div>';
      steps += '<li class="step '+(pr ? "ok" : (st.work[id] ? "cur" : ""))+'"><span class="num">'+(pr ? "OK" : k)+'</span><div class="sb">'+
        '<span class="st">實戰：在公司 repo 發 PR</span><span>'+fmt(q.real || "")+'</span>'+
        '<span class="cond">網站在模擬練習合格、PR 連結也提交之後，這個<b>遊戲任務</b>會自動完成。但「提交 PR 連結」不等於公司正式驗收：Review、Mentor 審核、合併和 12/29 驗收，請到「驗收」頁的正式 PR 進度另外記錄。</span>'+
        '<div class="row">'+prAct+'</div>'+(done ? '<div class="row"><span class="pass-tag">任務已完成</span></div>' : "")+'</div></li>';
    }
    box.innerHTML =
      '<div class="dlg-top"><div><span class="eyebrow">'+(FQ2_Q[id] ? "LEVEL "+pad2(FQ2_Q[id].li+1)+" · "+esc(flowUnitName(id)) : esc(STAGES[si].name))+(q.day ? " · "+esc(q.day) : "")+'</span><h3 id="dlg-title">'+esc(q.t)+'</h3></div>'+closeBtn+'</div>'+
      '<div><span class="chip">+'+q.xp+' XP</span></div>'+ metaChips(id) +
      (sst !== "locked" && typeof openFlow === "function" ? '<div class="row"><button class="btn green" data-act="flow" data-q="'+id+'">'+(done && levelOf(id) >= 3 ? "專注學習：再走一次" : "專注學習：一步步帶你做完")+'</button></div>' : "")+
      '<ol class="steps">'+steps+'</ol>' + levelSection(id) + memQuestLine(id);
  } else {
    var i = dlgState.i, sg = STAGES[i], Rg = REGIONS[i], s = stageState(i), n = stageTotal(i), dn = stageDone(i);
    var bossSt = s==="cleared" ? "cleared" : (s==="open" && dn===n ? "ready" : "waiting");
    var b = st.bosses[sg.id], body;
    if (bossSt === "cleared"){
      body = '<p><b class="pass-tag">已通過</b>（'+esc(b.date)+'）'+(b.link ? '：<a href="'+esc(/^https?:\/\//.test(b.link)?b.link:"#")+'" target="_blank" rel="noopener">'+esc(b.link)+'</a>' : "")+'</p>';
    } else if (bossSt === "ready"){
      body = '<div class="boss-form"><label class="hint" for="boss-link-'+i+'" style="flex-basis:100%">作品連結（GitHub、CodePen 或網站網址，可以先空著）</label>'+
        '<input id="boss-link-'+i+'" type="url" inputmode="url" placeholder="https://" autocomplete="off">'+
        (WORK[bossWorkKey(i)] ? '<button class="btn secondary small" data-act="work" data-k="'+bossWorkKey(i)+'">'+(st.work[bossWorkKey(i)] ? "打開程式實作" : "在網站裡挑戰")+'</button>' : "")+
        ((WORK[bossWorkKey(i)] && !st.work[bossWorkKey(i)]) ? '<span class="hint" style="flex-basis:100%">在程式實作通過檢查後，就完成階段挑戰。</span>' : '<button class="btn green" data-act="boss" data-s="'+i+'">完成階段挑戰 +'+sg.boss.xp+' XP</button>')+'</div>';
    } else {
      body = '<p class="hint">'+(s==="locked" ? "前面的階段挑戰還沒完成，這個挑戰還不能開始。" : "完成這個階段的 "+n+" 個主線任務後，就能挑戰（目前 "+dn+" / "+n+"）。")+'</p>';
    }
    box.innerHTML =
      '<div class="dlg-top"><div><span class="eyebrow">階段挑戰 · '+esc(sg.name)+(sg.boss.day ? " · "+esc(sg.boss.day) : "")+'</span><h3 id="dlg-title">'+esc(sg.boss.t)+'</h3></div>'+closeBtn+'</div>'+
      '<div class="boss-dlg"><img class="boss-art" src="img/'+(bossSt === "cleared" ? "badge_star.png" : "chest.png")+'" alt=""><div style="display:flex;flex-direction:column;gap:10px;min-width:0">'+
        '<p><b>挑戰：'+esc(sg.boss.t)+'</b>　'+esc(sg.boss.d)+'<span class="hint">不看教學，自己完成。</span></p>'+
        '<ul class="req">'+sg.boss.req.map(function(r){ return "<li>"+esc(r)+"</li>"; }).join("")+'</ul>'+
        '<p class="hint">'+esc(sg.boss.bonus)+'</p>'+
        '<div><span class="chip">+'+sg.boss.xp+' XP</span></div>'+
      '</div></div>'+ body;
  }
}

/* ---------- 知識庫：知識卡（依七個能力階段分組）＋搜尋 ---------- */
function renderCodex(s){
  document.getElementById("codex-sub").textContent = "已收集 "+s.cardCount+" / "+ALL_CARDS.length+" 張知識卡";
  var html = '<div class="card"><h3>每週知識挑戰</h3><p class="hint">從已收集的知識卡抽題，不同階段交錯出題。熟練度和複習排程在「複習、錯題練習與筆記」。</p><div class="row"><button class="btn secondary small" data-act="mem-codex-start"' + (st.mem && Object.keys(st.mem.items).length >= 3 ? "" : " disabled") + '>開始知識挑戰</button><button class="btn ghost small" data-act="view" data-v="memory">打開複習</button></div></div>' + renderWrongBook();
  FQ2_LEVELS.forEach(function(L, li){
    var cards = ALL_CARDS.filter(function(c){ return FQ2_Q[c.q] ? FQ2_Q[c.q].li === li : false; });
    if (!cards.length) return;
    var got = cards.filter(function(c){ return st.quiz[c.q]; }).length;
    html += '<div class="inv-group"><h3>LEVEL '+pad2(li+1)+' '+esc(L.n)+' · '+got+' / '+cards.length+'</h3><div class="kcards">'+
      cards.map(function(c){
        var key = esc((c.k+" "+c.m+" "+QUEST_INDEX[c.q].q.t).toLowerCase());
        if (st.quiz[c.q]) return '<button class="kcard" data-act="lesson" data-q="'+c.q+'" data-key="'+key+'" title="回到課程複習"><span class="kt">'+esc(c.k)+'</span><span class="km">'+esc(c.m)+'</span></button>';
        return '<div class="kcard locked" data-key="'+key+'"><span class="kt">?</span><span class="km">通過「'+esc(QUEST_INDEX[c.q].q.t)+'」的測驗解鎖</span></div>';
      }).join("")+'</div></div>';
  });
  var orphan = ALL_CARDS.filter(function(c){ return !FQ2_Q[c.q]; });
  if (orphan.length) html += '<div class="inv-group"><h3>其他</h3><div class="kcards">'+orphan.map(function(c){ return st.quiz[c.q] ? '<button class="kcard" data-act="lesson" data-q="'+c.q+'"><span class="kt">'+esc(c.k)+'</span><span class="km">'+esc(c.m)+'</span></button>' : ""; }).join("")+'</div></div>';
  document.getElementById("codex").innerHTML = html;
  codexFilter();
}
/* 搜尋知識卡：只在畫面上篩選，不改存檔 */
function codexFilter(){
  var inp = document.getElementById("codex-q"); if (!inp) return;
  var q = inp.value.trim().toLowerCase(), shown = 0;
  Array.prototype.forEach.call(document.querySelectorAll("#codex .kcard[data-key]"), function(c){ var on = !q || c.getAttribute("data-key").indexOf(q) >= 0; c.hidden = !on; if (on) shown++; });
  Array.prototype.forEach.call(document.querySelectorAll("#codex .inv-group"), function(g){ g.hidden = !!q && !g.querySelector(".kcard:not([hidden])"); });
  var m = document.getElementById("codex-q-n"); if (m) m.textContent = q ? "找到 "+shown+" 張" : "";
}
document.addEventListener("input", function(e){ if (e.target && e.target.id === "codex-q") codexFilter(); });

/* ---------- 驗收：階段能力驗收摘要（詳細的缺口與綜合挑戰在專注頁） ---------- */
function renderCpList(){
  var el = document.getElementById("cp-list"); if (!el) return;
  var cps = []; try { cps = fq2Checkpoints(st, fq2LiveEnv()); } catch(e){}
  el.innerHTML = '<div class="between"><h2>階段能力驗收</h2><button class="btn secondary sm" data-act="flow-cps">查看缺口與綜合挑戰</button></div>'+
    '<p class="small">只看證據：必要任務能獨立實作（Lv3）、知識熟練度 Lv.2 以上，再加一次不看提示的綜合挑戰。</p>'+
    '<ul class="cp-rows">'+cps.map(function(c){
      return '<li class="datecard"><span class="datemark">'+(c.deadline ? esc(md(c.deadline)) : "—")+'<small>'+(c.deadline ? (c.deadlineKind === "soft" ? "建議日" : "目標日") : "待確認")+'</small></span>'+
        '<span class="cp-t"><b>'+esc(c.n)+'</b> '+riskChip(c)+'<small>'+esc(c.passed ? "已通過" : (c.reasons[0] || ""))+'</small></span></li>';
    }).join("")+'</ul>';
}

/* ---------- 自動排程開關（設定頁和時程頁共用） ---------- */
function autoSchedOn(){ return !!(st.learningV2 && st.learningV2.auto === true); }
function autoSchedHTML(){
  var on = autoSchedOn();
  return '<h3>自動排程</h3><p class="hint">開啟後，網站依你每天的時間、到期複習、前置順序和難度，把今天到最後一個驗收日的學習都排好；每天依實際完成狀況重排：沒做完的接續，隔天太重就往後延。你自己加的、已開始或有紀錄的項目都不會被換掉。</p>' +
    '<div class="seg" role="group" aria-label="自動排程">' + [["on","開啟"],["off","關閉"]].map(function(x){ return '<button class="btn ghost small" data-act="v2-auto" data-v="' + x[0] + '" aria-pressed="' + ((x[0] === "on") === on) + '">' + x[1] + '</button>'; }).join("") + '</div>';
}
/* 時程頁：全程規劃的摘要（各個驗收來不來得及、接下來兩週排了什麼、排不下的） */
function roadHTML(){
  if (typeof fq2Roadmap !== "function") return "";
  var html = '<div class="card panel sched-card road-card"><h3>全程規劃</h3>';
  if (!autoSchedOn()) return html + '<p class="hint">目前只有你自己（或 AI）排的計畫。打開自動排程，網站會把到最後一個驗收日的學習都排好，並且每天依進度重排。</p><div class="row"><button class="btn sky small" data-act="v2-auto" data-v="on">開啟自動排程</button></div></div>';
  html += weekendSetHTML().replace('<h3>', '<h4 class="gpt-h">').replace('</h3>', '</h4>');
  var rd = st.learningV2.road, R = fq2Roadmap(st, fq2LiveEnv(), {autoKeys:rd && rd.keys ? rd.keys : {}}), now = today();
  html += '<p class="hint">排到 ' + esc(md(R.days.length ? R.days[R.days.length - 1].date : now)) + '，共 ' + R.days.length + ' 天、' + R.total + ' 分鐘。每次有進度變化都會重排。</p>';
  html += '<ul class="road-ms">' + R.ms.map(function(m){
    var st2 = !m.open ? "必要任務都完成了" : m.miss ? m.miss + " 個任務排不進去" : (m.last > m.date ? "預計 " + md(m.last) + " 才排完，晚 " + memDiff(m.date, m.last) + " 天" : "預計 " + md(m.last) + " 排完，來得及");
    return '<li class="' + (m.late ? "bad-ink" : "") + '"><b>' + esc(md(m.date)) + '</b> ' + esc(m.t) + '<small> · ' + (m.n ? st2 : "公司安排的項目，不排進個人學習") + '</small></li>';
  }).join("") + '</ul>';
  var soon = R.days.filter(function(d){ return memDiff(now, d.date) <= 14; });
  if (soon.length) html += '<details class="road-days"><summary>接下來兩週</summary><ul>' + soon.map(function(d){
    return '<li><b>' + esc(md(d.date)) + '</b> ' + (d.review ? '複習<span class="hint">（' + d.review.min + ' 分）</span>、' : "") + d.items.map(function(it){ return esc(it.t) + '<span class="hint">（' + it.min + ' 分' + (it.part ? '，第 ' + it.part + ' 天' : "") + '）</span>'; }).join("、") + '</li>';
  }).join("") + '</ul></details>';
  if (R.unplaced.length) html += '<p class="hint bad-ink">排不進去：' + R.unplaced.slice(0, 6).map(function(u){ return esc(u.t) + "（" + esc(u.why) + "）"; }).join("、") + (R.unplaced.length > 6 ? " 等 " + R.unplaced.length + " 項" : "") + '</p>';
  return html + '</div>';
}

/* ---------- 設定：每日學習時間（沿用學習規劃的同一組設定按鈕） ---------- */
function renderBudgetSet(){
  var el = document.getElementById("budget-set"); if (!el || typeof gptSetHTML !== "function") return;
  el.innerHTML = '<h2 class="set-h">每日學習時間</h2>' + autoSchedHTML() + gptSetHTML();
}

/* ---------- 我的成長 ---------- */
function renderGrowth(s){
  var el = document.getElementById("growth"); if (!el) return;
  var t = today(), wk = 0, days = [];
  for (var k = 27; k >= 0; k--){ var d = shift(t, -k); days.push(d); if (k < 7 && s.dates && s.dates[d]) wk++; }
  el.innerHTML = '<div class="metric">'+
      '<div class="card"><small>連續學習</small><div class="bignum">'+s.streak+' 天</div><small>最長 '+s.bestStreak+' 天</small></div>'+
      '<div class="card"><small>本週打卡</small><div class="bignum">'+wk+' / 7</div><small>學過的天數</small></div>'+
      '<div class="card"><small>經驗值</small><div class="bignum">'+s.xp+'</div><small>任務 '+s.questCount+'、知識卡 '+s.cardCount+'</small></div>'+
    '</div>'+
    '<div class="card"><div class="between"><h3>最近 4 週</h3><span class="small">有學習的日子會亮起來</span></div><ol class="heat" aria-label="最近 28 天的打卡紀錄">'+
      days.map(function(d){ var on = !!(s.dates && s.dates[d]); return '<li class="'+(on ? "on" : "")+(d === t ? " today" : "")+'" title="'+esc(md(d))+(on ? " 有學習" : "")+'"><span class="visually-hidden">'+esc(md(d))+(on ? " 有學習" : " 沒有學習")+'</span></li>'; }).join("")+
    '</ol><p class="small">學習時數和統計在下面的「學習統計」；每天的計畫和行事曆在「時程」頁。</p></div>';
}

/* ---------- Toast ---------- */
var toastTimer = null;
function toast(html, ms){
  var t = document.getElementById("toast");
  t.innerHTML = html; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(function(){ t.classList.remove("show"); }, ms || 2600);
}

/* 會橫向捲動的程式碼與表格要能用鍵盤捲動（WCAG：可捲動區域要能取得焦點）。畫面常重畫，所以用 MutationObserver 補上 tabindex。 */
var scrollFocusQueued = false;
function scrollFocusable(){
  scrollFocusQueued = false;
  document.querySelectorAll("pre:not([tabindex]), .ltable-wrap:not([tabindex])").forEach(function(el){
    el.setAttribute("tabindex", "0");
    if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", el.tagName === "PRE" ? "程式碼（可捲動）" : "表格（可捲動）");
  });
}
if (typeof MutationObserver === "function"){
  var scrollFocusObs = new MutationObserver(function(){ if (!scrollFocusQueued){ scrollFocusQueued = true; requestAnimationFrame(scrollFocusable); } });
  scrollFocusObs.observe(document.body, {childList:true, subtree:true});
}

/* 對話框與專注頁的鍵盤焦點：開著的時候 Tab／Shift+Tab 只在最上層那一個裡面循環；
   關掉後如果焦點掉到頁面外（body），送回當初打開它的按鈕。各頁原本自己的焦點處理照舊優先。 */
var OVERLAYS = ["clear", "guide", "lesson", "work", "flow", "dlg"];   // 由上到下（和 Escape 的順序一樣）
function topOverlay(){
  for (var i = 0; i < OVERLAYS.length; i++){ var el = document.getElementById(OVERLAYS[i]); if (el && !el.hidden) return el; }
  return null;
}
function focusablesIn(el){
  return Array.prototype.filter.call(el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, iframe, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'),
    function(x){ return x.getClientRects().length > 0 && !x.closest("[hidden]") && !x.closest("[inert]"); });
}
var focusCur = null, focusPrev = null, overlayOpener = {};
function openerSel(el){
  if (el.id) return "#" + CSS.escape(el.id);
  var a = el.getAttribute("data-act"); if (!a) return "";
  return '[data-act="' + CSS.escape(a) + '"]' + ["data-q", "data-v", "data-s", "data-l"].map(function(k){ var v = el.getAttribute(k); return v === null ? "" : "[" + k + '="' + CSS.escape(v) + '"]'; }).join("");
}
document.addEventListener("focusin", function(e){ if (e.target !== focusCur){ focusPrev = focusCur; focusCur = e.target; } });
document.addEventListener("keydown", function(e){
  if (e.key !== "Tab") return;
  var top = topOverlay(); if (!top) return;
  var f = focusablesIn(top); if (!f.length){ e.preventDefault(); return; }
  var a = document.activeElement, first = f[0], last = f[f.length - 1];
  if (!top.contains(a)){ e.preventDefault(); (e.shiftKey ? last : first).focus(); }
  else if (e.shiftKey && a === first){ e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && a === last){ e.preventDefault(); first.focus(); }
});
if (typeof MutationObserver === "function"){
  var overlayObs = new MutationObserver(function(list){
    list.forEach(function(m){
      var el = m.target, id = el.id;
      if (!el.hidden){
        var o = focusCur && !el.contains(focusCur) ? focusCur : focusPrev;
        if (o && !el.contains(o) && o !== document.body) overlayOpener[id] = {el:o, sel:openerSel(o)};
      } else {
        setTimeout(function(){
          var a = document.activeElement, top = topOverlay();
          if (a && a !== document.body && !a.closest("[hidden]")) return;   // 原本的程式已經處理好焦點
          var rec = overlayOpener[id], o = null; overlayOpener[id] = null;
          if (rec){ o = rec.el; if (!document.contains(o) && rec.sel){ try { o = document.querySelector(rec.sel); } catch(e){ o = null; } } }   // 畫面重畫過：找同一個動作的按鈕
          if (top){ var f = focusablesIn(top); if (o && top.contains(o) && document.contains(o)) o.focus(); else if (f.length) f[0].focus(); }
          else if (o && document.contains(o) && !o.closest("[hidden]")) o.focus();
        }, 0);
      }
    });
  });
  OVERLAYS.forEach(function(id){ var el = document.getElementById(id); if (el) overlayObs.observe(el, {attributes:true, attributeFilter:["hidden"]}); });
}
