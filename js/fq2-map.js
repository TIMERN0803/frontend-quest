/* Frontend Quest 2.0：七個能力階段的路徑對照（純資料與純函式，不碰畫面、不寫存檔）。
   要在 curriculum.js、plan.js 之後、state.js 之前載入。

   原則（Gate 0 確認）：
   - 只是「展示分組」：舊任務 id（d1、c2…）、Boss id（lv0–lv6）、存檔欄位一律不改。新 id 用 fq2- 開頭的獨立命名空間。
   - 每個舊任務只屬於一個 Unit；新 Unit 可以關聯好幾個舊任務，完成與否仍然看各自的舊紀錄（st.done 等）。
   - 解鎖：依前置任務（QUEST_META_RAW 的 pre）解鎖，不再要求先打敗前一關 Boss；原本就能做的任務不會被鎖起來。
   - alt（選修時改做哪一題）只有在「替代題的前置不包含原任務」時才有效；h4→b2、h5→b1 會繞回原題，所以 h4、h5 一律當必修前置。
   - 舊 Boss 保留，改稱「階段挑戰」，掛在它大部分主線任務所在的新階段，通關條件不變（coreQuests）。 */
"use strict";

var FQ2_LEVELS = [
  {id:"fq2-l01", n:"網頁基礎", sub:"新手村", world:1, units:[
    {id:"fq2-u01-html", n:"HTML 結構", q:["d1","d2","d3","h1","h3"]},
    {id:"fq2-u01-css", n:"CSS 語法", q:["d4","d5"]},
    {id:"fq2-u01-devtools", n:"開發者工具", q:["h2"]},
    {id:"fq2-u01-form", n:"表格與表單", q:["h4","h5"]},
    {id:"fq2-u01-review", n:"複合與回顧", q:["h8","d6"]}
  ]},
  {id:"fq2-l02", n:"版面與響應式", sub:"版面樂園", world:2, units:[
    {id:"fq2-u02-box", n:"盒模型", q:["c1"]},
    {id:"fq2-u02-flex", n:"Flexbox + Figma", q:["c2","c7"]},
    {id:"fq2-u02-grid", n:"Grid／RWD", q:["c3","c4"]},
    {id:"fq2-u02-debug", n:"版面除錯", q:["c10"]}
  ]},
  {id:"fq2-l03", n:"樣式系統", sub:"樣式之城", world:3, units:[
    {id:"fq2-u03-cascade", n:"權重與狀態", q:["c8","c11"]},
    {id:"fq2-u03-token", n:"CSS 變數與 Token", q:["c5","c9"]},
    {id:"fq2-u03-tw", n:"Tailwind utility", q:["t1","t2","t3","t5"]},
    {id:"fq2-u03-theme", n:"Tailwind theme 與規範", q:["t4","t6"]}
  ]},
  {id:"fq2-l04", n:"JavaScript 基礎", sub:"邏輯山谷", world:4, units:[
    {id:"fq2-u04-js", n:"JavaScript 基礎", q:["j1","j2","j3"]}
  ]},
  {id:"fq2-l05", n:"Vue 與元件系統", sub:"元件工坊", world:5, units:[
    {id:"fq2-u05-sfc", n:"SFC／模板", q:["v1","v2"]},
    {id:"fq2-u05-reactive", n:"反應式", q:["j4"]},
    {id:"fq2-u05-props", n:"Props 與型別", q:["v3","v7"]},
    {id:"fq2-u05-slot", n:"事件與插槽", q:["v4","v5"]},
    {id:"fq2-u05-cva", n:"CVA 與狀態", q:["v6","v8","v9"]}
  ]},
  {id:"fq2-l06", n:"開發協作流程", sub:"協作港口", world:6, units:[
    {id:"fq2-u06-env", n:"環境", q:["e1","e2","e3","e4"]},
    {id:"fq2-u06-git", n:"Git", q:["h6","h7","g5","g6"]},
    {id:"fq2-u06-story", n:"Storybook", q:["s1"]},
    {id:"fq2-u06-quality", n:"品質", q:["q1","q2"]},
    {id:"fq2-u06-pr", n:"Diff／PR／AI", q:["g3","g4","a1"]}
  ]},
  {id:"fq2-l07", n:"Design System 實戰", sub:"設計基地", world:7, units:[
    {id:"fq2-u07-pair", n:"結對與候選", q:["p1","p2","p3","p4"]},
    {id:"fq2-u07-b2b", n:"B2B 組合", q:["b1","b2","b3","b4","b5","p6"]},
    {id:"fq2-u07-inventory", n:"盤點與最小改動", q:["p5","p7"]},
    {id:"fq2-u07-pr", n:"正式 PR", q:["p8"]}
  ]}
];

/* 呈現分類（不是新的必修／選修，原本的 P0/P1/P2、req 都不變） */
var FQ2_CATS = {gate:"驗收必要", pre:"前置能力", core:"能力補強", ext:"延伸挑戰"};

/* ---------- 索引 ---------- */
var FQ2_Q = {};      // 舊任務 id → {level, unit, li, ui, order}
var FQ2_UNIT = {};   // unit id → {unit, level, li, ui}
var FQ2_ORDER = [];  // 新路徑的顯示順序（舊任務 id）
(function(){
  FQ2_LEVELS.forEach(function(L, li){
    L.units.forEach(function(U, ui){
      FQ2_UNIT[U.id] = {unit:U, level:L, li:li, ui:ui};
      U.q.forEach(function(id){
        if (!FQ2_Q[id]) FQ2_Q[id] = {level:L.id, unit:U.id, li:li, ui:ui, order:FQ2_ORDER.length};
        FQ2_ORDER.push(id);
      });
    });
  });
})();

/* ---------- 依賴圖 ---------- */
function fq2Meta(id){ return metaOf(id); }
/* curriculum 的任務索引（state.js 的 QUEST_INDEX 之前就要用，自己建一份） */
var FQ2_QIDX = null;
function QUEST_INDEX_FQ2(){
  if (FQ2_QIDX) return FQ2_QIDX;
  FQ2_QIDX = {};
  STAGES.forEach(function(sg, i){ sg.quests.forEach(function(q){ FQ2_QIDX[q.id] = {q:q, stage:i}; }); });
  return FQ2_QIDX;
}
/* 前置閉包（不含自己）；seen 可以傳進來累積 */
function fq2Closure(ids, seen){
  seen = seen || {};
  var stack = (Array.isArray(ids) ? ids : [ids]).slice();
  while (stack.length){
    fq2Meta(stack.pop()).pre.forEach(function(p){ if (!seen[p]){ seen[p] = 1; stack.push(p); } });
  }
  return seen;
}
/* alt 是否有效：替代題的前置閉包不能包含原任務，否則等於繞回原題 */
function fq2AltValid(id){
  var a = fq2Meta(id).alt; if (!a || !QUEST_INDEX_FQ2()[a]) return false;
  return !fq2Closure(a)[id];
}
function fq2AltOf(id){ return fq2AltValid(id) ? fq2Meta(id).alt : ""; }

/* 驗收檢核直接用到的任務（MILESTONES 的 items[].q） */
function fq2GateSet(){
  var o = {};
  MILESTONES.forEach(function(m){ m.items.forEach(function(it){ (it.q || []).forEach(function(id){ o[id] = m.id; }); }); });
  return o;
}
var FQ2_CAT = null;
function fq2Cat(id){
  if (!FQ2_CAT){
    FQ2_CAT = {};
    var gate = fq2GateSet(), pre = fq2Closure(Object.keys(gate));
    Object.keys(QUEST_INDEX_FQ2()).forEach(function(q){
      FQ2_CAT[q] = gate[q] ? "gate" : pre[q] ? "pre" : fq2Meta(q).req ? "core" : "ext";
    });
  }
  return FQ2_CAT[id] || "";
}
/* 某個目標（任務 id 陣列）需要的完整前置（含目標本身），依新路徑順序排好。選修但被依賴的（h4、h5）也會在裡面 */
function fq2Needed(targets){
  var s = fq2Closure(targets); (Array.isArray(targets) ? targets : [targets]).forEach(function(t){ s[t] = 1; });
  return Object.keys(s).filter(function(id){ return !!QUEST_INDEX_FQ2()[id]; }).sort(function(a, b){ return (FQ2_Q[a] ? FQ2_Q[a].order : 999) - (FQ2_Q[b] ? FQ2_Q[b].order : 999); });
}

/* ---------- 階段挑戰（舊 Boss） ----------
   每個舊 Boss 掛在「它的主線任務（gate 不是 false）最多的新階段」，同票取較後面的階段。通關條件仍然是舊的 coreQuests。 */
function fq2BossLevels(){
  var o = {};
  STAGES.forEach(function(sg){
    var cnt = {};
    sg.quests.filter(function(q){ return q.gate !== false; }).forEach(function(q){ var e = FQ2_Q[q.id]; if (e) cnt[e.li] = (cnt[e.li] || 0) + 1; });
    var best = -1; Object.keys(cnt).forEach(function(k){ k = +k; if (best < 0 || cnt[k] > cnt[best] || (cnt[k] === cnt[best] && k > best)) best = k; });
    o[sg.id] = best >= 0 ? FQ2_LEVELS[best].id : "";
  });
  return o;
}

/* ---------- 解鎖（新路徑） ----------
   s：存檔（st）；oldOpen：舊規則的判斷（state.js 的 questOpen），可省略。
   規則：已完成／已有進度／公司實務支線／前置都完成 → 可以做；舊規則本來就開著的也一律開著（不會因為改版被鎖住）。
   回傳 {open, why, missing}；why：done、progress、company、pre、stage、locked */
function fq2HasProgress(s, id){
  return !!(s && ((s.quiz && s.quiz[id]) || (s.work && s.work[id]) || (s.guide && s.guide[id]) || (s.level && s.level[id])));
}
function fq2OpenInfo(id, s, oldOpen){
  var e = QUEST_INDEX_FQ2()[id];
  if (!e) return {open:false, why:"unknown", missing:[]};
  var done = (s && s.done) || {};
  var missing = fq2Meta(id).pre.filter(function(p){ return !done[p]; });
  if (done[id]) return {open:true, why:"done", missing:missing};
  if (fq2HasProgress(s, id)) return {open:true, why:"progress", missing:missing};
  if (e.q.track === "company") return {open:true, why:"company", missing:missing};
  if (!missing.length) return {open:true, why:"pre", missing:missing};
  if (typeof oldOpen === "function" && oldOpen(id)) return {open:true, why:"stage", missing:missing};
  return {open:false, why:"locked", missing:missing};
}
function fq2Open(id, s, oldOpen){ return fq2OpenInfo(id, s, oldOpen).open; }

/* ---------- 一致性檢查（測試與日後的設定頁用） ---------- */
function fq2Audit(){
  var Q = QUEST_INDEX_FQ2(), ids = Object.keys(Q), seen = {}, out = {missing:[], duplicate:[], unknown:[], dangling:[], cycles:[], altCycles:[], optionalNeeded:[], unitIds:[]};
  FQ2_ORDER.forEach(function(id){ if (seen[id]) out.duplicate.push(id); seen[id] = 1; if (!Q[id]) out.unknown.push(id); });
  ids.forEach(function(id){ if (!seen[id]) out.missing.push(id); });
  ids.forEach(function(id){ fq2Meta(id).pre.forEach(function(p){ if (!Q[p]) out.dangling.push(id + "->" + p); }); });
  var color = {};
  function dfs(u, path){
    color[u] = 1; path.push(u);
    fq2Meta(u).pre.forEach(function(v){
      if (color[v] === 1) out.cycles.push(path.slice(path.indexOf(v)).concat(v).join(">"));
      else if (!color[v] && Q[v]) dfs(v, path);
    });
    path.pop(); color[u] = 2;
  }
  ids.forEach(function(id){ if (!color[id]) dfs(id, []); });
  ids.forEach(function(id){ var a = fq2Meta(id).alt; if (a && !fq2AltValid(id)) out.altCycles.push(id + "->" + a); });
  ids.forEach(function(id){ if (!fq2Meta(id).req && ids.some(function(o){ return fq2Meta(o).req && fq2Meta(o).pre.indexOf(id) >= 0; })) out.optionalNeeded.push(id); });
  var u = {}; FQ2_LEVELS.forEach(function(L){ [L.id].concat(L.units.map(function(x){ return x.id; })).forEach(function(k){ if (u[k] || Q[k] || !/^fq2-/.test(k)) out.unitIds.push(k); u[k] = 1; }); });
  return out;
}
