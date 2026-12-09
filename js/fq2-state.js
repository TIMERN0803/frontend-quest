/* Frontend Quest 2.0 的新增存檔欄位 learningV2（不碰畫面、不碰網路）。要在 daily-core.js 之後、state.js 之前載入。

   為什麼放在新的頂層欄位：
   - 舊版網站（手機裡快取的 App、還沒更新的裝置）的 normalize() 會原樣保留「不認得的頂層欄位」，
     但 daily／gpt 項目／coTrain／coLog 裡面只留認得的欄位和值（例如 daily.min 只認 0/30/60/75/90）。
     新資料如果塞進舊欄位，舊版存檔一次就會被刪掉，再透過同步蓋掉雲端；放在 learningV2 就不會。
   - 舊欄位（done、quiz、work、guide、level、mem、daily、gpt、coLog、coTrain、tmr…）的語意和格式完全不變；
     learningV2 只放舊欄位表達不了的東西，用舊任務 id 當外鍵，不複製 XP、熟練度、正式驗收。
   - 存檔版本 SAVE_VER 維持 5、key 不變（Gate 0 確認）；learningV2 自己有 ver。

   結構（ver 1）：
     ver          這個欄位的格式版本
     budget       單一時間入口 {min, buf, wk}：wk 是週六、週日各自的學習時間 {sat, sun}（0 不學習、null 和平日一樣、30/60/90/120 分）；min 是 null（沿用 daily）或 0/10/30/60/75/90；buf 是 null（沿用 daily.buf）或 0–30。
                  10 分鐘是新的忙碌模式，舊的 daily 表達不了，所以存在這裡；daily 本身不動。
     resume       專注學習的接續點 {q, unit, step, attempts, hints, assisted, startedAt, at}，沒有就是 null。
                  草稿本身仍然在程式實作原本的 localStorage key，這裡不存程式碼。
     checkpoints  階段能力驗收 {id: {date, confirmed, hist:[{at, from, to, why}], challenge:{date, assisted}, bosses:{階段挑戰 key: date}}}（fq2-sched.js、fq2-flow.js）
     auto         自動排程是否寫進每日計畫（預設 false：只顯示建議，不改計畫）
     sched        自動排程上次寫進計畫的紀錄 {date, fp, auto:[項目 key]}：哪些未開始項目是自動排的，重排時只換這些
     road         全程規劃（明天以後）上次寫進計畫的紀錄 {date, fp, keys:{日期:[項目 key]}}：每天重排時只換這些（fq2-sched.js 的 fq2Roadmap）
     indep        獨立挑戰的這一次 {任務id: {date, n, assisted, hints, by, passed, earned}}：看了提示或切去看課程，這次就不算獨立（fq2-flow.js）
     seen         專注學習裡看過課程的日期 {任務id: date}（略過診斷時判斷「觀念」那步做過了沒）
   不認得的欄位一律原樣保留；ver 比這版新的話整份原樣保留、不做任何修正（較新的網站寫的，交給它處理）。 */
"use strict";

var FQ2_VER = 1;
var FQ2_BUDGET_MIN = [0, 10, 30, 60, 75, 90];

function fq2Obj(x){ return !!x && typeof x === "object" && !Array.isArray(x); }
function fq2Int(x, lo, hi, d){ var n = Math.round(+x); return isFinite(n) && n >= lo && n <= hi ? n : d; }
function fq2Blank(){ var o = {ver:FQ2_VER, budget:{min:null, buf:null}, resume:null, checkpoints:{}, auto:false, sched:null}; if (typeof fq2IndepNorm === "function"){ o.indep = {}; o.seen = {}; } return o; }
function fq2SchedNorm(x){
  if (!fq2Obj(x) || typeof x.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(x.date)) return null;
  return {date:x.date, fp:typeof x.fp === "string" ? x.fp.slice(0, 20) : "", auto:(Array.isArray(x.auto) ? x.auto : []).filter(function(k){ return typeof k === "string" && k.length <= 100; }).slice(0, 20)};
}

function fq2RoadNorm(x){
  if (!fq2Obj(x) || typeof x.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(x.date)) return null;
  var keys = {};
  if (fq2Obj(x.keys)) Object.keys(x.keys).filter(function(d){ return /^\d{4}-\d{2}-\d{2}$/.test(d) && Array.isArray(x.keys[d]); }).sort().slice(-130).forEach(function(d){
    var a = x.keys[d].filter(function(k){ return typeof k === "string" && k.length <= 100; }).slice(0, 20);
    if (a.length) keys[d] = a;
  });
  return {date:x.date, fp:typeof x.fp === "string" ? x.fp.slice(0, 20) : "", keys:keys};
}
/* {sat, sun}：0 不學習、null 和平日一樣、30/60/90/120 分鐘；舊格式的一個數字（兩天一樣）轉成兩天各自的值 */
function fq2WkNorm(x){
  var ok = function(v){ v = v == null ? null : +v; return v === 0 || (typeof DAILY_WK_OPTS !== "undefined" && DAILY_WK_OPTS.indexOf(v) >= 0) ? v : null; };
  if (x == null) return null;
  if (!fq2Obj(x)){ var n = ok(x); return n == null ? null : {sat:n, sun:n}; }
  return {sat:ok(x.sat), sun:ok(x.sun)};
}
function fq2BudgetNorm(x){
  var o = {min:null, buf:null};
  if (!fq2Obj(x)) return o;
  Object.keys(x).forEach(function(k){ if (k !== "min" && k !== "buf") o[k] = x[k]; });
  if (x.min != null && FQ2_BUDGET_MIN.indexOf(+x.min) >= 0) o.min = +x.min;
  if (x.buf != null && typeof DAILY_BUF_OPTS !== "undefined" && DAILY_BUF_OPTS.indexOf(+x.buf) >= 0) o.buf = +x.buf;
  if (x.wk !== undefined) o.wk = fq2WkNorm(x.wk);   // 週六、週日各自的學習時間
  return o;
}
function fq2ResumeNorm(x){
  if (!fq2Obj(x) || typeof x.q !== "string" || !/^[a-z]\d{1,2}$|^boss-lv\d$/.test(x.q)) return null;
  var o = {};
  Object.keys(x).forEach(function(k){ o[k] = x[k]; });
  o.q = x.q;
  o.unit = typeof x.unit === "string" && /^fq2-[a-z0-9-]{1,40}$/.test(x.unit) ? x.unit : "";
  o.step = fq2Int(x.step, 0, 999, 0);
  o.attempts = fq2Int(x.attempts, 0, 9999, 0);
  o.hints = fq2Int(x.hints, 0, 99, 0);
  o.assisted = x.assisted === true || o.hints > 0;   // 用過提示就是輔助，接續時不能洗掉
  o.startedAt = typeof x.startedAt === "string" ? x.startedAt.slice(0, 30) : "";
  o.at = typeof x.at === "string" ? x.at.slice(0, 30) : "";
  return o;
}
function fq2Normalize(x){
  if (!fq2Obj(x)) return fq2Blank();
  var v = typeof x.ver === "number" ? x.ver : 0;
  if (v > FQ2_VER) return JSON.parse(JSON.stringify(x));   // 較新的格式：不碰
  var o = {};
  Object.keys(x).forEach(function(k){ o[k] = x[k]; });   // 不認得的欄位原樣保留
  o.ver = FQ2_VER;
  o.budget = fq2BudgetNorm(x.budget);
  o.resume = fq2ResumeNorm(x.resume);
  o.checkpoints = fq2Obj(x.checkpoints) ? x.checkpoints : {};
  o.auto = x.auto === true;
  o.sched = fq2SchedNorm(x.sched);
  if (x.road !== undefined) o.road = fq2RoadNorm(x.road);
  if (typeof fq2IndepNorm === "function"){ o.indep = fq2IndepNorm(x.indep); o.seen = fq2SeenNorm(x.seen); }   // Gate 3：獨立挑戰的輔助紀錄、看過的課程（fq2-flow.js）
  return o;
}
/* 存檔的 learningV2 是不是比這版網站新（新版網站寫的）：之後的版本防護用 */
function fq2Newer(s){ return !!(s && fq2Obj(s.learningV2) && typeof s.learningV2.ver === "number" && s.learningV2.ver > FQ2_VER); }
