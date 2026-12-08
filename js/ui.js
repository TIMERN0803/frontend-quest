/* 畫面：通關動畫、共用小工具、HUD、選單、世界地圖畫面、冒險路線、任務對話框、圖鑑、提示訊息。 */
"use strict";

/* ---------- Quest clear banner ---------- */
var clearTimer = null;
function showClear(idx){
  var Rg = REGIONS[idx], next = REGIONS[idx+1];
  var box = document.getElementById("clear-box");
  box.innerHTML = '<canvas id="clear-sprite" width="14" height="13"></canvas>'+
    '<div class="big" id="clear-title">QUEST CLEAR!</div>'+
    '<p>打敗了「'+esc(Rg.boss)+'」，獲得稱號「'+esc(Rg.title)+'」</p>'+
    (next ? '<p class="px-label gold">NEW AREA · '+esc(next.name)+'</p><p class="hint">迷霧散開了，'+esc(next.name)+'解鎖！</p>' : '<p class="px-label gold">ALL CLEAR · 恭喜畢業</p>')+
    '<button class="btn" data-act="clear-close">繼續冒險</button>';
  drawBoss(document.getElementById("clear-sprite"), idx, true);
  document.getElementById("clear").hidden = false;
  var b = box.querySelector("button"); if (b) b.focus();
  clearTimeout(clearTimer); clearTimer = setTimeout(hideClear, 5000);
}
function hideClear(){ clearTimeout(clearTimer); document.getElementById("clear").hidden = true; }

/* ---------- Rendering ---------- */
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); }
function fmt(t){ return esc(t).replace(/`([^`]+)`/g, '<code class="ic">$1</code>').replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"); }
function needsQuiz(id){ return !!LESSONS[id] && !st.quiz[id] && !st.done[id]; }

function renderBadges(s){
  var got = earnedBadges(s), count = Object.keys(got).length;
  document.getElementById("badge-sub").textContent = "已獲得 "+count+" / "+BADGES.length;
  document.getElementById("badges").innerHTML = BADGES.map(function(b){
    var on = !!got[b.id];
    return '<div class="badge'+(on?" on":"")+'"><span class="g">'+esc(b.g)+'</span><span class="bt"><span class="bn">'+esc(b.n)+'</span><span class="bd">'+(on?"已獲得 · ":"")+esc(b.d)+'</span></span></div>';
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
  renderHUD(s); renderNav(s); renderWorld(s); renderMap(); renderAdventure(); renderCodex(s); renderBadges(s); renderReset(); renderCompany(); renderMemory(); renderGptCard(); renderBackup(); renderCloudCard(); renderCoachCard();
  refreshLesson(); renderDlg(); renderWorkResult(); renderMusicUI();
}

/* ---------- Game client: icons, NPC, chest ---------- */
function pxIcon(d){ return '<svg class="px" viewBox="0 0 8 8" aria-hidden="true"><path fill="currentColor" d="'+d+'"/></svg>'; }
var ICON = {
  world:  pxIcon("M0 1h2v6H0z M3 0h2v6H3z M6 1h2v6H6z M2 1h1v1H2z M5 1h1v1H5z M2 6h1v1H2z M5 6h1v1H5z"),
  sword:  pxIcon("M6 0h2v1H6z M7 1h1v1H7z M5 1h2v1H5z M4 2h2v1H4z M3 3h2v1H3z M2 4h2v1H2z M1 3h1v1H1z M3 5h1v1H3z M1 5h1v1H1z M0 6h2v2H0z"),
  book:   pxIcon("M0 1h3v1H0z M5 1h3v1H5z M0 2h1v5H0z M7 2h1v5H7z M1 6h2v1H1z M5 6h2v1H5z M3 2h2v6H3z M1 3h1v1H1z M6 3h1v1H6z"),
  trophy: pxIcon("M1 0h6v1H1z M0 1h8v1H0z M0 2h1v1H0z M7 2h1v1H7z M1 2h6v2H1z M2 4h4v1H2z M3 5h2v1H3z M2 6h4v2H2z"),
  menu:   pxIcon("M0 1h8v1H0z M0 3h8v2H0z M0 6h8v1H0z"),
  note:   pxIcon("M3 0h5v1H3z M3 1h1v4H3z M7 1h1v4H7z M1 5h3v2H1z M5 5h3v2H5z"),
  flame:  pxIcon("M3 0h1v1H3z M3 1h2v1H3z M1 2h1v1H1z M3 2h3v1H3z M1 3h5v1H1z M0 4h7v3H0z M1 7h5v1H1z"),
  gem:    pxIcon("M2 0h4v1H2z M1 1h6v1H1z M0 2h8v1H0z M1 3h6v1H1z M2 4h4v1H2z M3 5h2v1H3z"),
  card:   pxIcon("M1 0h6v1H1z M1 7h6v1H1z M1 1h1v6H1z M6 1h1v6H6z M3 3h2v1H3z M3 5h2v1H3z"),
  crystal:pxIcon("M3 0h2v1H3z M2 1h4v1H2z M1 2h6v2H1z M2 4h4v1H2z M3 5h2v1H3z M1 6h6v2H1z"),
  check:  pxIcon("M6 1h2v1H6z M5 2h2v1H5z M4 3h2v1H4z M0 3h2v1H0z M1 4h2v1H1z M2 5h3v1H2z M3 6h1v1H3z"),
  brief:  pxIcon("M2 0h4v1H2z M2 1h1v1H2z M5 1h1v1H5z M0 2h8v2H0z M0 4h3v1H0z M5 4h3v1H5z M0 5h8v2H0z M3 4h2v1H3z")
};
var SPR_OWL = [
  "..O......O..",
  ".OOO....OOO.",
  ".OOOOOOOOOO.",
  "OWWWWOOWWWWO",
  "OWWEWOOWEWWO",
  "OOWWOYYOWWOO",
  ".OOOOYYOOOO.",
  ".OLLLLLLLLO.",
  ".OLLMLLMLLO.",
  ".OLLLLLLLLO.",
  "..OOOOOOOO..",
  "...Y....Y..."
];
var PAL_OWL = {O:"#8A5A3C",W:"#F3EDDB",E:"#05070F",Y:"#FFC94A",L:"#D4AE84",M:"#8A5A3C"};
function drawNpc(canvas){
  if (!canvas) return;
  var g = canvas.getContext("2d");
  g.fillStyle = "#121833"; g.fillRect(0,0,16,16);
  g.fillStyle = "#6B4423"; g.fillRect(0,14,16,1); g.fillStyle = "#4A2F18"; g.fillRect(0,15,16,1);
  sprite(g, SPR_OWL, PAL_OWL, 2, 2);
}
var SPR_CHEST = [
  "..KKKKKKKKKK..",
  ".KWWWWWWWWWWK.",
  "KWWWWWWWWWWWWK",
  "KGGGGGGGGGGGGK",
  "KDDDDDGGDDDDDK",
  "KDDDDDGGDDDDDK",
  "KDDDDDDDDDDDDK",
  "KGGGGGGGGGGGGK",
  "KDDDDDDDDDDDDK",
  ".KKKKKKKKKKKK."
];
var SPR_CHEST_OPEN = [
  "..KKKKKKKKKK..",
  ".KWWWWWWWWWWK.",
  ".KKKKKKKKKKKK.",
  "KYYCYYYCYYYCYK",
  "KGGGGGGGGGGGGK",
  "KDDDDDGGDDDDDK",
  "KDDDDDDDDDDDDK",
  "KGGGGGGGGGGGGK",
  "KDDDDDDDDDDDDK",
  ".KKKKKKKKKKKK."
];
function drawChest(canvas, open, ready){
  if (!canvas) return;
  var g = canvas.getContext("2d"); g.clearRect(0,0,14,10);
  var pal = {K:"#05070F", W: ready||open ? "#C8873A" : "#6E5A4A", D: ready||open ? "#9A5F26" : "#4E4038", G: ready||open ? "#FFC94A" : "#8A8FA8", Y:"#FFC94A", C:"#FFFFFF"};
  sprite(g, open ? SPR_CHEST_OPEN : SPR_CHEST, pal, 0, 0);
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

/* ---------- Views ---------- */
var VIEWS = [
  {id:"world", label:"地圖", icon:"world"},
  {id:"adventure", label:"冒險", icon:"sword"},
  {id:"memory", label:"記憶", icon:"crystal"},
  {id:"company", label:"實務", icon:"brief"},
  {id:"codex", label:"圖鑑", icon:"book"},
  {id:"badges", label:"成就", icon:"trophy"},
  {id:"menu", label:"選單", icon:"menu"}
];
var view = "world";
function validView(v){ return VIEWS.some(function(x){ return x.id === v; }); }
function setView(v, fromHash){
  if (!validView(v)) v = "world";
  view = v;
  VIEWS.forEach(function(x){ document.getElementById("view-"+x.id).hidden = x.id !== v; });
  Array.prototype.forEach.call(document.querySelectorAll(".nav button"), function(b){
    if (b.getAttribute("data-v") === v) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current");
  });
  document.getElementById("main").scrollTop = 0;
  if (!fromHash && location.hash.slice(1) !== v){ try { location.hash = v; } catch(e){} }
  if (v === "world"){ drawMap(); scrollMapToCurrent(); }
}
window.addEventListener("hashchange", function(){ var v = location.hash.slice(1); if (validView(v) && v !== view) setView(v, true); });

function renderNav(s){
  var ti = todayInfo();
  document.getElementById("nav").innerHTML = VIEWS.map(function(x){
    var dot = (x.id === "world" && ti.ready && !ti.opened) || (x.id === "memory" && memDueCount() > 0);
    return '<button data-act="view" data-v="'+x.id+'"'+(x.id===view?' aria-current="page"':"")+'><span class="'+(dot?"dot":"")+'">'+ICON[x.icon]+'</span>'+x.label+'</button>';
  }).join("");
}

/* 下一個建議的任務：主線任務都完成、Boss 還沒打時，先去打 Boss；其他時候照順序找第一個還沒完成、而且能做的任務 */
function nextQuestId(i){
  if (stageState(i) === "open" && stageReady(i)) return null;
  var q = STAGES[i].quests.filter(function(q){ return !st.done[q.id] && questOpen(q.id); })[0];
  return q ? q.id : null;
}

function renderHUD(s){
  var ci = currentStage(), sg = STAGES[ci], Rg = REGIONS[ci], n = stageTotal(ci), dn = stageDone(ci);
  var cleared = stageState(ci) === "cleared";
  var allCleared = STAGES.every(function(x,i){ return stageState(i) === "cleared"; });
  var pct = cleared ? 100 : Math.round(dn / (n+1) * 100);
  var title = allCleared ? "畢業勇者" : Rg.title;
  document.getElementById("hud").innerHTML =
    '<canvas class="avatar" id="avatar" width="16" height="16" aria-hidden="true"></canvas>'+
    '<div class="who"><div class="line"><span class="lv">LV '+ci+'</span><span class="nm">冒險者 · '+esc(title)+'</span></div>'+
      '<div class="xpbar" role="progressbar" aria-label="'+esc(Rg.name)+' 區域進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><b style="width:'+pct+'%"></b></div></div>'+
    '<div class="counters">'+
      '<span class="counter flame'+(s.todayActive?"":" off")+'" title="連續天數'+(s.todayActive?"（今天已打卡）":"（今天還沒打卡）")+'">'+ICON.flame+s.streak+'</span>'+
      '<span class="counter gem" title="總經驗值">'+ICON.gem+s.xp+'</span>'+
      '<span class="counter kc" title="知識卡">'+ICON.card+s.cardCount+'</span>'+
      '<button class="hud-btn" id="hud-music" data-act="music" aria-pressed="'+musicOn+'" aria-label="'+(musicOn ? "關閉背景音樂" : "開啟背景音樂")+'">'+ICON.note+'</button>'+
    '</div>';
  drawAvatar(document.getElementById("avatar"));
}

function renderWorld(s){
  var ci = currentStage(), sg = STAGES[ci], Rg = REGIONS[ci], n = stageTotal(ci), dn = stageDone(ci);
  var allCleared = STAGES.every(function(x,i){ return stageState(i) === "cleared"; });
  var nid = nextQuestId(ci), nq = nid ? QUEST_INDEX[nid].q : null;
  var line, acts = "";
  if (allCleared){
    line = "你已經走完整張地圖，成為<b>畢業勇者</b>了！回頭看看你的作品集，想想學習網站 v2 要加什麼功能。";
  } else if (!nq){
    line = Rg.name+"的 Boss <b>「"+esc(Rg.boss)+"」</b>現身了！準備好就去挑戰它。";
    acts = '<button class="btn red" data-act="bossdlg" data-s="'+ci+'">挑戰 Boss</button>';
  } else {
    line = (s.todayActive ? "做得好，今天已經打卡了！想多學一點，下一個任務是" : "冒險者，歡迎回來！今天的目標是") +
      "<b>「"+esc(nq.t)+"」</b>。"+(LESSONS[nid] && !st.quiz[nid] ? "先讀課程、通過小測驗，再動手做。" : "完成它就能往 Boss 更近一步。");
    acts = '<button class="btn big" data-act="quest" data-q="'+nid+'">出發：'+esc(nq.t)+'</button>';
  }
  /* 2.0 專注學習：一個主要按鈕（有到期複習先複習；有接續的先接續；否則照今天的建議） */
  if (typeof flowTodayCta === "function"){
    var fc = flowTodayCta();
    acts = (fc.kind !== "none" ? '<button class="btn big green" data-act="flow-today">' + esc(fc.label) + '</button>' : '<span class="hint">' + esc(fc.reason) + '</span>') +
      acts.replace('btn big"', 'btn ghost"').replace('btn red"', 'btn ghost"') + '<button class="btn ghost" data-act="flow-cps">階段能力驗收</button>';
  }
  if (!s.todayActive && !allCleared) acts += '<button class="btn ghost" data-act="mini" title="打開昨天的程式碼，改一個字">今天太累？做迷你任務 +'+MINI_XP+' XP</button>';
  document.getElementById("npc").innerHTML =
    '<canvas id="npc-sprite" width="16" height="16" aria-hidden="true"></canvas>'+
    '<div class="say"><span class="who">貓頭鷹導師</span><p class="line">'+line+'</p><div class="acts">'+acts+'</div></div>';
  drawNpc(document.getElementById("npc-sprite"));

  var ti = todayInfo();
  document.getElementById("daily").innerHTML =
    '<h3>每日任務</h3>'+
    '<ul class="daily">'+ti.objs.map(function(o){
      return '<li class="'+(o.ok?"ok":"")+'"><span class="box" aria-hidden="true"></span><span class="txt">'+esc(o.t)+'</span><span class="prog">'+o.prog+'</span></li>';
    }).join("")+'</ul>'+
    '<div class="chest'+(ti.ready && !ti.opened ? " ready" : "")+'"><canvas id="chest-sprite" width="14" height="10" aria-hidden="true"></canvas><div class="ct">'+
      (ti.opened ? '<b>寶箱已打開</b><span class="hint">獲得 +'+CHEST_XP+' XP。明天會有新的寶箱。</span>'
        : ti.ready ? '<b>寶箱可以打開了！</b><div><button class="btn" data-act="chest">打開寶箱 +'+CHEST_XP+' XP</button></div>'
        : '<b>每日寶箱</b><span class="hint">完成上面三個目標，就能打開寶箱拿 +'+CHEST_XP+' XP。</span>')+
    '</div></div>';
  drawChest(document.getElementById("chest-sprite"), ti.opened, ti.ready);

  var pct = stageState(ci) === "cleared" ? 100 : Math.round(dn/(n+1)*100);
  document.getElementById("region-card").innerHTML =
    '<h3>目前區域</h3>'+
    '<div class="rc-top"><canvas id="rc-boss" width="14" height="13" aria-hidden="true"></canvas><div><span class="px-label gold">LV '+ci+'</span><div style="font-weight:900;font-size:17px">'+esc(Rg.name)+'</div><div class="hint">'+esc(sg.name)+' · '+esc(sg.weeks)+'</div></div></div>'+
    '<div class="xpbar"><b style="width:'+pct+'%"></b></div>'+
    '<span class="hint">任務 '+dn+' / '+n+'，Boss：'+esc(Rg.boss)+'</span>'+
    '<div><button class="btn sky" data-act="enter" data-s="'+ci+'">進入冒險路線</button></div>';
  drawBoss(document.getElementById("rc-boss"), ci, stageState(ci) === "cleared");
}

var ZIG = [0, 1, 1.5, 1, 0, -1, -1.5, -1];
function renderAdventure(){
  var i = selected, sg = STAGES[i], Rg = REGIONS[i], s = stageState(i);
  var n = stageTotal(i), dn = stageDone(i);
  var pct = s==="cleared" ? 100 : Math.round(dn/(n+1)*100);
  var nid = s !== "locked" ? nextQuestId(i) : null;
  document.getElementById("adv-head").innerHTML =
    '<button class="btn ghost arrow" data-act="region" data-d="-1" aria-label="上一個區域"'+(i===0?" disabled":"")+'>&lt;</button>'+
    '<div class="t"><span class="px-label gold">LV '+i+' · '+esc(sg.weeks)+'</span><h2 id="adv-h">'+esc(Rg.name)+'</h2>'+
      '<span class="sub">'+esc(sg.name)+' <code class="ic">'+esc(sg.glyph)+'</code> · '+(s==="cleared" ? "已通關" : s==="locked" ? "迷霧中" : "任務 "+dn+" / "+n)+'</span>'+
      '<div class="xpbar"><b style="width:'+pct+'%"></b></div></div>'+
    '<button class="btn ghost arrow" data-act="region" data-d="1" aria-label="下一個區域"'+(i===STAGES.length-1?" disabled":"")+'>&gt;</button>';
  var notes = '<p class="adv-note">'+esc(sg.summary)+'</p>';
  if (s === "locked") notes += '<p class="adv-note">這個區域還在迷霧中。可以先看看會學到什麼，但要先打敗 Lv'+(i-1)+'「'+esc(REGIONS[i-1].boss)+'」才能開始。</p>';
  var coQ = sg.quests.filter(function(q){ return q.track === "company"; });
  if (coQ.length && s === "locked") notes += '<p class="adv-note co-note">標著「支線」的 '+coQ.length+' 個任務是公司實務支線，不用等 Boss，現在就能做。</p>';
  if (sg.quests.some(function(q){ return q.gate === false && q.track !== "company"; })) notes += '<p class="adv-note">標著「NEW」的是第二階段新增的任務，和工作驗收有關，但不會影響這一區的 Boss 條件。</p>';
  Object.keys(SKIP_TESTS).forEach(function(tid){
    var ti = STAGES.map(function(x){ return x.id; }).indexOf(tid);
    if (st.skip[tid] || stageState(ti) !== "locked" || i > ti) return;
    notes += '<div class="adv-note skip-note"><span>'+(i === ti ? "已經會 HTML 和 CSS 的基礎了？" : "已經會 HTML 和 CSS 的基礎，想直接從 Lv"+ti+" "+esc(REGIONS[ti].name)+"開始？")+'做 6 題跳關小測驗，全對就直接解鎖。</span>'+
      '<button class="btn sky small" data-act="skip-test" data-s="'+tid+'">跳關小測驗</button></div>';
  });
  if (!sg.quests.some(function(q){ return LESSONS[q.id]; })) notes += '<p class="adv-note">這個區域的課程內容（觀念說明、練習區、小測驗）會在你快抵達時補上。</p>';
  document.getElementById("adv-notes").innerHTML = notes;

  var html = sg.quests.map(function(q, j){
    var stt = st.done[q.id] ? "done" : (!questOpen(q.id) ? "locked" : (q.id === nid ? "next" : "open"));
    var tag = q.track === "company" ? '<span class="node-tag co">支線</span>' : (q.gate === false ? '<span class="node-tag">NEW</span>' : "");
    var face = stt === "done" ? ICON.check.replace('class="px"','class="px" style="width:30px;height:30px"') : String(j+1);
    var book = (LESSONS[q.id] && st.quiz[q.id]) ? '<span class="book" title="課程測驗已通過">'+ICON.book.replace('fill="currentColor"','fill="#FFC94A"')+'</span>' : "";
    var lbl = stt==="done" ? "已完成" : stt==="locked" ? "未解鎖" : stt==="next" ? "下一步" : "可以挑戰";
    return '<div class="node-wrap" style="--k:'+ZIG[j % ZIG.length]+'">'+
      (stt === "next" ? '<span class="start-bubble">START</span>' : "")+
      '<button class="node" data-act="quest" data-q="'+q.id+'" data-st="'+stt+'" aria-label="'+esc((q.day ? q.day+" " : "任務 "+(j+1)+" ")+q.t+"（"+lbl+"）")+'">'+face+book+'</button>'+
      '<span class="node-label"><small>'+esc(q.day || ("QUEST "+(j+1)))+'</small>'+tag+esc(q.t)+'</span></div>';
  }).join("");
  var bossSt = s==="cleared" ? "cleared" : (s==="open" && dn===n ? "ready" : "waiting");
  html += '<div class="node-wrap" style="--k:0">'+
    (bossSt === "ready" ? '<span class="start-bubble">BOSS!</span>' : "")+
    '<button class="boss-node" data-act="bossdlg" data-s="'+i+'" data-st="'+bossSt+'" aria-label="Boss：'+esc(Rg.boss)+'"><canvas id="adv-boss" width="14" height="13"></canvas></button>'+
    '<span class="node-label"><small>BOSS</small>'+esc(Rg.boss)+'</span></div>';
  document.getElementById("path").innerHTML = html;
  drawBoss(document.getElementById("adv-boss"), i, bossSt === "cleared");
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
        '<button class="btn green" data-act="skip-go" data-s="'+ti+'">前往'+esc(REGIONS[ti].name)+'</button></div>';
    } else {
      var rv = {}; T.qs.forEach(function(q, qi){ if (ans[qi] !== q.a) rv[q.review] = 1; });
      end = '<div class="skip-end"><p><b>答對 '+right+' / '+total+' 題。</b>差一點！先把下面的單元看一下，再回來挑戰，跳關不會扣分。</p><div class="row">'+
        Object.keys(rv).map(function(id){ return '<button class="btn sky small" data-act="lesson" data-q="'+id+'">複習：'+esc(QUEST_INDEX[id].q.t)+'</button>'; }).join("")+
        '<button class="btn ghost small" data-act="skip-test" data-s="'+dlgState.id+'">重新挑戰</button></div></div>';
    }
  }
  box.innerHTML =
    '<div class="dlg-top"><div><span class="px-label gold">SKIP · LV '+ti+' '+esc(REGIONS[ti].name)+'</span><h3 id="dlg-title">'+esc(T.title)+'</h3></div>'+closeBtn+'</div>'+
    '<p class="hint">'+fmt(T.intro)+'</p><p class="quiz-status">每題只能選一次。已作答 '+answered+' / '+total+'</p>'+
    '<div class="quiz">'+qs+'</div>'+end;
}
function showDlg(){
  renderDlg();
  document.getElementById("dlg").hidden = false;
  var c = document.querySelector("#dlg-box .x-btn"); if (c) c.focus();
}
function closeDlg(){
  dlgState = null; document.getElementById("dlg").hidden = true;
  if (dlgOpener && document.contains(dlgOpener)) dlgOpener.focus();
}
function renderDlg(){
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
        '<span class="st">先看懂觀念（選做）</span><span class="cond">用白話和小練習，'+GUIDES[id].steps.length+' 個小步驟帶你走一次，再去練功場。</span>'+
        '<div class="row"><button class="btn small" data-act="guide" data-q="'+id+'">一步步學'+(st.guide[id] ? "（已完成）" : "（推薦）")+'</button></div></div></li>';
      k++;
    }
    var canDo = !L || passed;
    var act;
    if (done) act = '<span class="pass-tag">任務已完成</span>'+(stageOpen && !WORK[id] ? '<button class="linkbtn" data-act="toggle" data-q="'+id+'">取消完成</button>' : "");
    else if (sst === "locked") act = '<span class="hint">還不能開始：'+esc(lockedWhy(id))+'</span>';
    else if (!canDo) act = '<span class="hint">'+(WORK[id] ? "先完成第 1 步的小測驗；練功場也合格後，任務會自動完成。" : "先完成第 1 步的小測驗，就能完成任務。")+'</span>';
    else if (WORK[id] && !st.work[id]) act = '<span class="hint">在練功場通過檢查後，任務會自動完成。</span>';
    else act = '<button class="btn green" data-act="toggle" data-q="'+id+'">完成任務 +'+q.xp+' XP</button>';
    var workBtn = (WORK[id] && sst !== "locked") ? '<button class="btn sky small" data-act="work" data-k="'+id+'">'+(st.work[id] ? "打開練功場" : "在網站裡動手做")+'</button>'+(st.work[id] ? '<span class="pass-tag">作業合格</span>' : "") : "";
    steps += '<li class="step '+(done ? "ok" : (canDo && sst==="open" ? "cur" : ""))+'"><span class="num">'+(done ? "OK" : k)+'</span><div class="sb">'+
      '<span class="st">動手做</span><span>'+fmt(q.d)+'</span><span class="cond">完成條件：<b>'+fmt(q.c)+'</b></span>'+
      (q.link ? '<a href="'+esc(q.link)+'" target="_blank" rel="noopener">'+esc(q.lt||"開啟教材")+' ↗</a>' : "")+
      '<div class="row">'+workBtn+(q.realPR && !done ? "" : act)+'</div></div></li>';
    if (q.realPR){
      k++;
      var pr = st.pr[id], prAct;
      if (pr) prAct = '<span class="pass-tag">已提交 PR</span><a href="'+esc(/^https?:\/\//.test(pr.url) ? pr.url : "#")+'" target="_blank" rel="noopener">'+esc(pr.url)+'</a>';
      else if (sst === "locked") prAct = '<span class="hint">這個區域還沒解鎖。</span>';
      else prAct = '<div class="boss-form"><label class="hint" for="pr-'+id+'" style="flex-basis:100%">PR 連結（公司 Git 平台上的網址）</label><input id="pr-'+id+'" type="url" inputmode="url" placeholder="https://" autocomplete="off"><button class="btn small" data-act="pr-submit" data-q="'+id+'">提交 PR</button></div>';
      steps += '<li class="step '+(pr ? "ok" : (st.work[id] ? "cur" : ""))+'"><span class="num">'+(pr ? "OK" : k)+'</span><div class="sb">'+
        '<span class="st">實戰：在公司 repo 發 PR</span><span>'+fmt(q.real || "")+'</span>'+
        '<span class="cond">網站在模擬練習合格、PR 連結也提交之後，這個<b>遊戲任務</b>會自動完成。但「提交 PR 連結」不等於公司正式驗收：Review、Mentor 審核、合併和 12/29 驗收，請到「實務」頁的正式 PR 進度另外記錄。</span>'+
        '<div class="row">'+prAct+'</div>'+(done ? '<div class="row"><span class="pass-tag">任務已完成</span></div>' : "")+'</div></li>';
    }
    box.innerHTML =
      '<div class="dlg-top"><div><span class="px-label gold">LV '+si+' · '+esc(REGIONS[si].name)+(q.day ? " · "+esc(q.day) : "")+'</span><h3 id="dlg-title">'+esc(q.t)+'</h3></div>'+closeBtn+'</div>'+
      '<div><span class="chip">+'+q.xp+' XP</span></div>'+ metaChips(id) +
      (sst !== "locked" && typeof openFlow === "function" ? '<div class="row"><button class="btn green" data-act="flow" data-q="'+id+'">'+(done && levelOf(id) >= 3 ? "專注學習：再走一次" : "專注學習：一步步帶你做完")+'</button></div>' : "")+
      '<ol class="steps">'+steps+'</ol>' + levelSection(id) + memQuestLine(id);
  } else {
    var i = dlgState.i, sg = STAGES[i], Rg = REGIONS[i], s = stageState(i), n = stageTotal(i), dn = stageDone(i);
    var bossSt = s==="cleared" ? "cleared" : (s==="open" && dn===n ? "ready" : "waiting");
    var b = st.bosses[sg.id], body;
    if (bossSt === "cleared"){
      body = '<p><b class="pass-tag">已打敗</b>（'+esc(b.date)+'）'+(b.link ? '：<a href="'+esc(/^https?:\/\//.test(b.link)?b.link:"#")+'" target="_blank" rel="noopener">'+esc(b.link)+'</a>' : "")+'</p>';
    } else if (bossSt === "ready"){
      body = '<div class="boss-form"><label class="hint" for="boss-link-'+i+'" style="flex-basis:100%">作品連結（GitHub、CodePen 或網站網址，可以先空著）</label>'+
        '<input id="boss-link-'+i+'" type="url" inputmode="url" placeholder="https://" autocomplete="off">'+
        (WORK[bossWorkKey(i)] ? '<button class="btn sky small" data-act="work" data-k="'+bossWorkKey(i)+'">'+(st.work[bossWorkKey(i)] ? "打開練功場" : "在網站裡挑戰")+'</button>' : "")+
        ((WORK[bossWorkKey(i)] && !st.work[bossWorkKey(i)]) ? '<span class="hint" style="flex-basis:100%">在練功場通過檢查後，就能打敗 Boss。</span>' : '<button class="btn red" data-act="boss" data-s="'+i+'">打敗 Boss +'+sg.boss.xp+' XP</button>')+'</div>';
    } else {
      body = '<p class="hint">'+(s==="locked" ? "這個區域還在迷霧中。先打敗上一個區域的 Boss。" : "完成這個區域的 "+n+" 個任務後，Boss 才會現身（目前 "+dn+" / "+n+"）。")+'</p>';
    }
    box.innerHTML =
      '<div class="dlg-top"><div><span class="px-label red">BOSS · LV '+i+' '+esc(Rg.name)+(sg.boss.day ? " · "+esc(sg.boss.day) : "")+'</span><h3 id="dlg-title">'+esc(Rg.boss)+'</h3></div>'+closeBtn+'</div>'+
      '<div class="boss-dlg"><canvas id="dlg-boss" width="14" height="13" aria-hidden="true"></canvas><div style="display:flex;flex-direction:column;gap:10px;min-width:0">'+
        '<p class="boss-flavor">'+esc(Rg.flavor)+'</p>'+
        '<p><b>挑戰：'+esc(sg.boss.t)+'</b>　'+esc(sg.boss.d)+'<span class="hint">不看教學，自己完成。</span></p>'+
        '<ul class="req">'+sg.boss.req.map(function(r){ return "<li>"+esc(r)+"</li>"; }).join("")+'</ul>'+
        '<p class="hint">'+esc(sg.boss.bonus)+'</p>'+
        '<div><span class="chip">+'+sg.boss.xp+' XP</span></div>'+
      '</div></div>'+ body;
    drawBoss(document.getElementById("dlg-boss"), i, bossSt === "cleared");
  }
}

/* ---------- Codex as inventory ---------- */
function renderCodex(s){
  document.getElementById("codex-sub").textContent = "已收集 "+s.cardCount+" / "+ALL_CARDS.length;
  var html = '<div class="card panel"><h3>知識圖鑑挑戰</h3><p class="hint">從已收集的知識卡抽題，不同區域交錯出題。熟練度和複習排程在「記憶」頁。</p><div class="row"><button class="btn sky small" data-act="mem-codex-start"' + (st.mem && Object.keys(st.mem.items).length >= 3 ? "" : " disabled") + '>開始圖鑑挑戰</button><button class="btn ghost small" data-act="view" data-v="memory">打開記憶殿堂</button></div></div>' + renderWrongBook();
  STAGES.forEach(function(sg, i){
    var cards = ALL_CARDS.filter(function(c){ return QUEST_INDEX[c.q].stage === i; });
    if (!cards.length) return;
    var got = cards.filter(function(c){ return st.quiz[c.q]; }).length;
    html += '<div class="inv-group"><h3>LV '+i+' '+esc(REGIONS[i].name)+' · '+got+' / '+cards.length+'</h3><div class="kcards">'+
      cards.map(function(c){
        if (st.quiz[c.q]) return '<button class="kcard" data-act="lesson" data-q="'+c.q+'" title="回到課程複習"><span class="kt">'+esc(c.k)+'</span><span class="km">'+esc(c.m)+'</span></button>';
        return '<div class="kcard locked"><span class="kt">?</span><span class="km">通過「'+esc(QUEST_INDEX[c.q].q.t)+'」的測驗解鎖</span></div>';
      }).join("")+'</div></div>';
  });
  document.getElementById("codex").innerHTML = html;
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
