/* 遊戲規則與進度：XP 數值、成就徽章、進度存檔格式、日期工具、統計（XP、連續天數）。 */
"use strict";

var MINI_XP = 5;
var QUIZ_XP = 10;
var ALL_CARDS = [];
Object.keys(LESSONS).forEach(function(id){ (LESSONS[id].cards||[]).forEach(function(c){ ALL_CARDS.push({k:c.k, m:c.m, q:id}); }); });
var BADGES = [
  {id:"first", g:"1st", n:"踏出第一步", d:"完成第 1 個任務", ok:function(s){return s.questCount>=1;}},
  {id:"s3", g:"3d", n:"三日不輟", d:"連續打卡 3 天", ok:function(s){return s.bestStreak>=3;}},
  {id:"s7", g:"7d", n:"一週全勤", d:"連續打卡 7 天", ok:function(s){return s.bestStreak>=7;}},
  {id:"boss1", g:"Lv0", n:"初次討伐", d:"打敗第一個 Boss", ok:function(s){return !!st.bosses.lv0;}},
  {id:"push", g:"git", n:"第一次 Push", d:"在模擬終端機把自己的分支 push 上去", ok:function(){return !!st.done.h7;}},
  {id:"pr1", g:"PR", n:"第一個真實 PR", d:"在公司 repo 發出第一個 PR 並回報連結", ok:function(){return Object.keys(st.pr||{}).length>=1;}},
  {id:"mini", g:"+1", n:"累了也不放棄", d:"用迷你任務守住連續天數", ok:function(s){return s.miniCount>=1;}},
  {id:"xp500", g:"500", n:"小有成就", d:"累積 500 XP", ok:function(s){return s.xp>=500;}},
  {id:"tw", g:"tw", n:"不手刻 CSS", d:"打敗 Tailwind 的 Boss", ok:function(){return !!st.bosses.lv3;}},
  {id:"xp2000", g:"2k", n:"經驗豐富", d:"累積 2000 XP", ok:function(s){return s.xp>=2000;}},
  {id:"vue", g:"</>", n:"元件工匠", d:"打敗 Vue 的 Boss", ok:function(){return !!st.bosses.lv4;}},
  {id:"quiz1", g:"A+", n:"好學生", d:"通過第一次課程小測驗", ok:function(s){return s.quizCount>=1;}},
  {id:"cards20", g:"20", n:"圖鑑收藏家", d:"收集 20 張知識卡", ok:function(s){return s.cardCount>=20;}},
  {id:"chest1", g:"BOX", n:"寶箱獵人", d:"打開第一個每日寶箱", ok:function(s){return s.chestCount>=1;}},
  {id:"grad", g:"GG", n:"畢業", d:"完成 Figma ↔ 程式碼對照", ok:function(){return !!st.bosses.lv6;}}
];

/* ---------- State ---------- */
var LS_KEY = "frontend-quest-log-v1";
function blank(){ return {v:1, done:{}, bosses:{}, mini:{}, quiz:{}, chest:{}, work:{}, guide:{}, pr:{}, skip:{}, updatedAt:0}; }
function normalize(x){
  var b = blank();
  if (!x || typeof x !== "object") return b;
  b.done = (x.done && typeof x.done === "object") ? x.done : {};
  b.bosses = (x.bosses && typeof x.bosses === "object") ? x.bosses : {};
  b.mini = (x.mini && typeof x.mini === "object") ? x.mini : {};
  b.quiz = (x.quiz && typeof x.quiz === "object") ? x.quiz : {};
  b.chest = (x.chest && typeof x.chest === "object") ? x.chest : {};
  b.work = (x.work && typeof x.work === "object") ? x.work : {};
  b.guide = (x.guide && typeof x.guide === "object") ? x.guide : {};
  b.pr = (x.pr && typeof x.pr === "object") ? x.pr : {};
  b.skip = (x.skip && typeof x.skip === "object") ? x.skip : {};
  b.updatedAt = typeof x.updatedAt === "number" ? x.updatedAt : 0;
  return b;
}
function loadLocal(){ try { var r = localStorage.getItem(LS_KEY); return r ? normalize(JSON.parse(r)) : blank(); } catch(e){ return blank(); } }
function saveLocal(){ try { localStorage.setItem(LS_KEY, JSON.stringify(st)); } catch(e){} }
function hasProgress(x){ return Object.keys(x.done).length + Object.keys(x.bosses).length + Object.keys(x.mini).length + Object.keys(x.quiz).length + Object.keys(x.chest).length + Object.keys(x.work).length + Object.keys(x.guide).length + Object.keys(x.pr).length + Object.keys(x.skip || {}).length > 0; }

var st = loadLocal();
var selected = null;
var resetArmed = false;

/* ---------- Dates ---------- */
function pad(n){ return (n<10?"0":"")+n; }
function dstr(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
function today(){ return dstr(new Date()); }
function shift(s, k){ var p = s.split("-"); return dstr(new Date(+p[0], +p[1]-1, +p[2]+k)); }

/* ---------- Derived stats ---------- */
var QUEST_INDEX = {};
STAGES.forEach(function(sg, i){ sg.quests.forEach(function(q){ QUEST_INDEX[q.id] = {q:q, stage:i}; }); });

function stats(){
  var xp = 0, questCount = 0, dates = {};
  Object.keys(st.done).forEach(function(id){ var e = QUEST_INDEX[id]; if (e){ xp += e.q.xp; questCount++; dates[st.done[id]] = 1; } });
  STAGES.forEach(function(sg){ var b = st.bosses[sg.id]; if (b){ xp += sg.boss.xp; dates[b.date] = 1; } });
  var quizCount = 0, cardCount = 0;
  Object.keys(st.quiz).forEach(function(id){ if (LESSONS[id]){ xp += QUIZ_XP; quizCount++; cardCount += (LESSONS[id].cards||[]).length; dates[st.quiz[id]] = 1; } });
  var chestCount = 0;
  Object.keys(st.chest).forEach(function(d){ xp += CHEST_XP; chestCount++; });
  Object.keys(st.guide).forEach(function(id){ xp += GUIDE_XP; dates[st.guide[id]] = 1; });
  var miniCount = 0;
  Object.keys(st.mini).forEach(function(d){ xp += MINI_XP; miniCount++; dates[d] = 1; });
  var t = today();
  var streak = 0, cur = dates[t] ? t : shift(t, -1);
  while (dates[cur]) { streak++; cur = shift(cur, -1); }
  var best = 0, sorted = Object.keys(dates).sort(), run = 0, prev = null;
  sorted.forEach(function(d){ run = (prev && shift(prev,1) === d) ? run+1 : 1; if (run > best) best = run; prev = d; });
  return {xp:xp, chestCount:chestCount, questCount:questCount, quizCount:quizCount, cardCount:cardCount, miniCount:miniCount, streak:streak, bestStreak:best, todayActive:!!dates[t], todayMini:!!st.mini[t]};
}
/* 跳關小測驗解鎖到的最遠區域（沒有跳關就是 -1） */
function skipIdx(){
  var m = -1;
  Object.keys(st.skip || {}).forEach(function(id){ for (var i=0;i<STAGES.length;i++){ if (STAGES[i].id === id && i > m) m = i; } });
  return m;
}
function stageState(i){
  if (st.bosses[STAGES[i].id]) return "cleared";
  if (i === 0 || st.bosses[STAGES[i-1].id] || i <= skipIdx()) return "open";
  return "locked";
}
function currentStage(){
  for (var i=Math.max(0, skipIdx());i<STAGES.length;i++){ if (stageState(i) === "open") return i; }
  for (i=0;i<STAGES.length;i++){ if (stageState(i) === "open") return i; }
  return STAGES.length-1;
}
function stageDone(i){ return STAGES[i].quests.filter(function(q){ return !!st.done[q.id]; }).length; }
/* 自動完成：網站能自己檢查的任務（有練功場的任務），條件都達成就自動完成，不用再按按鈕
   條件：區域已解鎖、有課程的話測驗已通過、練功場已合格 */
function laterDate(a, b){ return !a ? b : (!b ? a : (a > b ? a : b)); }
function tryAutoQuest(id){
  var info = QUEST_INDEX[id];
  if (!info || st.done[id] || !WORK[id] || !st.work[id]) return false;
  if (stageState(info.stage) !== "open") return false;
  if (LESSONS[id] && !st.quiz[id]) return false;
  if (info.q.realPR && !st.pr[id]) return false;
  st.done[id] = laterDate(laterDate(st.work[id].date, st.quiz[id]), st.pr[id] && st.pr[id].date) || today();
  return true;
}
function tryAutoBoss(i){
  var sg = STAGES[i], k = "boss-" + sg.id;
  if (st.bosses[sg.id] || stageState(i) !== "open" || stageDone(i) !== sg.quests.length) return false;
  if (!WORK[k] || !st.work[k]) return false;
  st.bosses[sg.id] = {date: today(), link: ""};
  return true;
}
/* 載入時補上：以前已經達成條件、但還沒按完成的任務 */
function sweepAutoComplete(){
  var changed = false, again = true;
  while (again){
    again = false;
    Object.keys(QUEST_INDEX).forEach(function(id){ if (tryAutoQuest(id)) again = changed = true; });
    STAGES.forEach(function(sg, i){ if (tryAutoBoss(i)){ st.bosses[sg.id].date = st.work["boss-" + sg.id].date || today(); again = changed = true; } });
  }
  if (changed){ st.updatedAt = Date.now(); saveLocal(); }
  return changed;
}
function earnedBadges(s){ var o = {}; BADGES.forEach(function(b){ if (b.ok(s)) o[b.id] = 1; }); return o; }
