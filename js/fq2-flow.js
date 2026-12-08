/* Frontend Quest 2.0：專注學習流程的規則（純函式：不碰畫面、不碰網路、不直接寫存檔）。
   要在 fq2-map.js、fq2-state.js、fq2-sched.js 之後、state.js 之前載入。畫面在 flow.js。

   Gate 3 確認的規則：
   - 一個任務的流程＝課程（觀念與示範）→ 一步步學（有的話）→ 小測驗 → 練功場（跟範例完成，Lv2）→ 獨立挑戰（不看提示，Lv3）。
     每一步完成與否只看真實資料（st.quiz、st.guide、st.work、學習狀態），流程本身不另外發 XP、不另外記完成。
   - 診斷：學過的可以先考小測驗；通過就略過課程與一步步學，直接動手做。不會自動完成任務、不會自動升 Lv3、不碰正式驗收。
   - 獨立挑戰：開始後到通過之前，只要看了提示，或打開同一個任務的課程／一步步學／一般練功場，這一次就記成「輔助」，
     通過也不升 Lv3；練功場沒有變化題，所以要「隔天」再從起始程式碼重新挑戰一次。重新整理、換頁、換裝置都洗不掉（記在 learningV2.indep，會同步）。
   - 提示四層：策略 → 觀念 → 步驟 → 完整示範（練功場不放完整解答，改成指向一步步學）。用了任何一層就是輔助。
   - 階段能力驗收的綜合挑戰＝現有 Boss 用不看提示的方式重做：CSS＝lv2＋lv3、Vue＝lv4、DS＝lv6。
     全部通過（都沒有用提示）才記 learningV2.checkpoints[id].challenge。
   - 接續：任務、步驟、嘗試次數、提示層數存在 learningV2.resume（同步）；程式草稿只存在這台裝置。 */
"use strict";

var FQ2_FLOW_KINDS = {learn:"課程：觀念與示範", guide:"一步步學", quiz:"小測驗", practice:"練功場：跟著做", indep:"獨立挑戰：不看提示"};
var FQ2_HINT_LAYERS = ["策略", "觀念", "步驟", "完整示範"];
var FQ2_CP_BOSS = {"fq2-cp-css":["boss-lv2", "boss-lv3"], "fq2-cp-vue":["boss-lv4"], "fq2-cp-ds":["boss-lv6"]};
var FQ2_INDEP_KEEP = 80;    // learningV2.indep 最多保留幾個任務
var FQ2_SEEN_KEEP = 120;    // learningV2.seen 最多保留幾個任務

function fq2FlowEnv(env){
  env = env || {};
  return {now:env.now, hasLesson:env.hasLesson || function(){ return false; }, hasGuide:env.hasGuide || function(){ return false; }, hasWork:env.hasWork || function(){ return false; }};
}
function fq2Flow2(s){ return (s && s.learningV2 && typeof s.learningV2 === "object") ? s.learningV2 : {}; }

/* ---------- 一個任務的步驟 ----------
   回傳 {id, steps:[{k, t, done, skipped}], cur（第一個還沒完成的步驟，-1＝都完成）, diag（可以先考小測驗）, diagPassed, taskDone, lv} */
function fq2FlowSteps(s, id, env){
  env = fq2FlowEnv(env); s = s || {};
  var quiz = !!(s.quiz && s.quiz[id]), work = !!(s.work && s.work[id]), guide = !!(s.guide && s.guide[id]);
  var seen = fq2Flow2(s).seen, read = !!(seen && seen[id]);
  var lv = fq2Level(s, id), steps = [];
  var push = function(k, done, skipped){ steps.push({k:k, t:FQ2_FLOW_KINDS[k], done:!!done, skipped:!!skipped}); };
  if (env.hasLesson(id)) push("learn", read || quiz || guide || lv >= 2, !read && quiz && !guide && lv < 2);
  if (env.hasGuide(id)) push("guide", guide || quiz || lv >= 2, !guide && (quiz || lv >= 2));
  if (env.hasLesson(id)) push("quiz", quiz);
  if (env.hasWork(id)) push("practice", work || lv >= 2);
  if (env.hasWork(id)) push("indep", lv >= 3);
  var cur = -1;
  steps.some(function(x, i){ if (!x.done){ cur = i; return true; } return false; });
  return {id:id, steps:steps, cur:cur, diag:env.hasLesson(id) && !quiz && lv < 2, diagPassed:quiz && !read, taskDone:!!(s.done && s.done[id]), lv:lv};
}
/* 看過課程（略過診斷時用來判斷「觀念」這步做過了）：回傳新的 seen */
function fq2FlowSeen(s, id, date){
  var cur = fq2Flow2(s).seen, o = {};
  if (cur && typeof cur === "object") Object.keys(cur).forEach(function(k){ o[k] = cur[k]; });
  if (!o[id]) o[id] = date;
  var keys = Object.keys(o).sort(function(a, b){ return o[a] < o[b] ? -1 : o[a] > o[b] ? 1 : (a < b ? -1 : 1); });
  while (keys.length > FQ2_SEEN_KEEP){ delete o[keys.shift()]; }
  return o;
}

/* ---------- 獨立挑戰的輔助紀錄 ----------
   learningV2.indep[id] = {date（這次開始的日期）, n（第幾次）, assisted（這次有沒有輔助）, hints（看到第幾層）, by（輔助原因）}
   只記「這次」；通過或隔天就是新的一次。 */
function fq2IndepRec(s, id){ var m = fq2Flow2(s).indep, r = m && m[id]; return r && typeof r === "object" ? r : null; }
/* 現在的狀態：{active（今天開始、還沒通過）, assisted（今天的挑戰用過輔助）, hints, canEarn（今天通過能不能升 Lv3）, retry（哪天可以再挑戰）}
   今天用過輔助，就算通過後同一天重新開始，也還是輔助（不能看完答案馬上重來） */
function fq2IndepState(s, id, now){
  var r = fq2IndepRec(s, id), td = !!(r && r.date === now), active = td && !r.passed;
  var assisted = td && r.assisted === true;
  return {active:active, assisted:assisted, hints:td ? (r.hints | 0) : 0, n:r ? (r.n | 0) : 0, canEarn:!assisted, retry:assisted ? memAdd(now, 1) : "", by:assisted ? (r.by || "") : ""};
}
function fq2IndepMap(s){
  var m = fq2Flow2(s).indep, o = {};
  if (m && typeof m === "object") Object.keys(m).forEach(function(k){ o[k] = JSON.parse(JSON.stringify(m[k])); });
  return o;
}
function fq2IndepTrim(o){
  var keys = Object.keys(o).sort(function(a, b){ return (o[a].date || "") < (o[b].date || "") ? -1 : 1; });
  while (keys.length > FQ2_INDEP_KEEP){ delete o[keys.shift()]; }
  return o;
}
/* 開始（或接續）一次獨立挑戰：今天已經開始、還沒通過的就接續同一次（不會因為重開而洗掉輔助）。回傳新的 indep */
function fq2IndepStart(s, id, now){
  var o = fq2IndepMap(s), r = o[id], td = !!(r && r.date === now);
  if (td && !r.passed) return o;
  o[id] = {date:now, n:(r ? r.n | 0 : 0) + 1, assisted:td && r.assisted === true, hints:td ? r.hints | 0 : 0};
  if (o[id].assisted && r.by) o[id].by = r.by;
  return fq2IndepTrim(o);
}
/* 這次挑戰用了輔助（看提示 layer、或打開課程／一步步學／一般練功場）。沒有進行中的挑戰就不記。回傳新的 indep，沒變回傳 null */
function fq2IndepAssist(s, id, now, by, layer){
  var st0 = fq2IndepState(s, id, now);
  if (!st0.active) return null;
  var o = fq2IndepMap(s), r = o[id];
  var hints = Math.max(r.hints | 0, layer == null ? 0 : Math.min(FQ2_HINT_LAYERS.length, layer | 0));
  if (r.assisted === true && hints === (r.hints | 0)) return null;
  r.assisted = true; r.hints = hints; if (!r.by) r.by = String(by || "").slice(0, 20);
  return o;
}
/* 通過檢查：回傳 {indep（新的 indep）, earn（能不能升 Lv3）} */
function fq2IndepPass(s, id, now){
  var o = fq2IndepMap(s), r = o[id], earn = !(r && r.date === now && r.assisted === true);
  if (!r) r = o[id] = {date:now, n:1, assisted:false, hints:0};
  r.passed = now; r.earned = earn;
  return {indep:fq2IndepTrim(o), earn:earn};
}
function fq2IndepNorm(x){
  if (!x || typeof x !== "object" || Array.isArray(x)) return {};
  var o = {};
  Object.keys(x).forEach(function(k){
    var r = x[k]; if (!/^[a-z]\d{1,2}$|^boss-lv\d$/.test(k) || !r || typeof r !== "object" || !memIsDate(r.date)) return;
    var n = {};
    Object.keys(r).forEach(function(f){ n[f] = r[f]; });   // 不認得的欄位保留
    n.date = r.date; n.n = Math.max(0, Math.min(9999, r.n | 0));
    n.hints = Math.max(0, Math.min(FQ2_HINT_LAYERS.length, r.hints | 0));
    n.assisted = r.assisted === true || n.hints > 0;      // 看過提示就是輔助，不能被洗掉
    if (r.passed != null && !memIsDate(r.passed)) delete n.passed;
    if (r.earned != null) n.earned = r.earned === true;
    o[k] = n;
  });
  return fq2IndepTrim(o);
}
function fq2SeenNorm(x){
  if (!x || typeof x !== "object" || Array.isArray(x)) return {};
  var o = {};
  Object.keys(x).forEach(function(k){ if (/^[a-z]\d{1,2}$/.test(k) && memIsDate(x[k])) o[k] = x[k]; });
  return o;
}

/* ---------- 階段能力驗收的綜合挑戰（沿用 Boss） ---------- */
/* 這個 Boss 屬於哪個（或哪些）驗收 */
function fq2CpOfBoss(key){ return Object.keys(FQ2_CP_BOSS).filter(function(cp){ return FQ2_CP_BOSS[cp].indexOf(key) >= 0; }); }
/* Boss 用不看提示的方式通過：回傳新的 checkpoints（沒用提示才記；全部 Boss 都通過才寫 challenge） */
function fq2ChallengePass(s, key, now, assisted){
  var v2 = fq2Flow2(s), cps = v2.checkpoints ? JSON.parse(JSON.stringify(v2.checkpoints)) : {};
  if (assisted) return cps;
  fq2CpOfBoss(key).forEach(function(cp){
    var r = cps[cp] && typeof cps[cp] === "object" ? cps[cp] : (cps[cp] = {});
    var b = r.bosses && typeof r.bosses === "object" ? r.bosses : (r.bosses = {});
    b[key] = now;
    if (FQ2_CP_BOSS[cp].every(function(k){ return memIsDate(b[k]); }) && !(r.challenge && memIsDate(r.challenge.date) && r.challenge.assisted !== true))
      r.challenge = {date:now, assisted:false, by:"boss"};
  });
  return cps;
}
/* 某個驗收的綜合挑戰還差哪些 Boss */
function fq2ChallengeLeft(s, cp){
  var r = fq2CpRecord(s, cp), b = r.bosses || {};
  return (FQ2_CP_BOSS[cp] || []).filter(function(k){ return !memIsDate(b[k]); });
}

/* ---------- 完成頁的摘要 ---------- */
/* before／after 是存檔（完成前、完成後）。只寫真的有變的東西；沒變的不寫，也不重複發獎勵 */
function fq2FlowSummary(before, after, id, env, now){
  var a = fq2FlowSteps(before, id, env), b = fq2FlowSteps(after, id, env), got = [];
  b.steps.forEach(function(x, i){ var y = a.steps[i]; if (x.done && !x.skipped && y && !y.done) got.push(x.k); });
  var mem = after && after.mem && after.mem.items && after.mem.items[id];
  return {id:id, got:got, lvFrom:a.lv, lvTo:b.lv, taskDone:b.taskDone && !a.taskDone, nextReview:mem && memIsDate(mem.nextReviewAt) ? mem.nextReviewAt : "", left:b.cur >= 0 ? b.steps[b.cur].k : ""};
}
