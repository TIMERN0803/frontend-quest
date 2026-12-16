/* 遊戲規則與進度：XP 數值、成就徽章、進度存檔格式、日期工具、統計（XP、連續天數）。 */
"use strict";

var MINI_XP = 5;
var QUIZ_XP = 10;
var MEM_XP = 2;      // 到期複習：每答 1 題 +2 XP，一天最多算 10 題（額外練習不給 XP）
var TRIAL_XP = 40;   // 完成每週記憶試煉
var ALL_CARDS = [];
Object.keys(LESSONS).forEach(function(id){ (LESSONS[id].cards||[]).forEach(function(c){ ALL_CARDS.push({k:c.k, m:c.m, q:id}); }); });
var BADGES = [
  {id:"first", g:"1st", n:"踏出第一步", d:"完成第 1 個任務", ok:function(s){return s.questCount>=1;}},
  {id:"s3", g:"3d", n:"三日不輟", d:"連續打卡 3 天", ok:function(s){return s.bestStreak>=3;}},
  {id:"s7", g:"7d", n:"一週全勤", d:"連續打卡 7 天", ok:function(s){return s.bestStreak>=7;}},
  {id:"boss1", g:"Lv0", n:"初次討伐", d:"通過第一個階段挑戰", ok:function(s){return !!st.bosses.lv0;}},
  {id:"push", g:"git", n:"第一次 Push", d:"在模擬終端機把自己的分支 push 上去", ok:function(){return !!st.done.h7;}},
  {id:"pr1", g:"PR", n:"第一個真實 PR", d:"在公司 repo 發出第一個 PR 並回報連結", ok:function(){return Object.keys(st.pr||{}).length>=1;}},
  {id:"mini", g:"+1", n:"累了也不放棄", d:"用迷你任務守住連續天數", ok:function(s){return s.miniCount>=1;}},
  {id:"xp500", g:"500", n:"小有成就", d:"累積 500 XP", ok:function(s){return s.xp>=500;}},
  {id:"tw", g:"tw", n:"不手刻 CSS", d:"通過 Tailwind 的階段挑戰", ok:function(){return !!st.bosses.lv3;}},
  {id:"xp2000", g:"2k", n:"經驗豐富", d:"累積 2000 XP", ok:function(s){return s.xp>=2000;}},
  {id:"vue", g:"</>", n:"元件工匠", d:"通過 Vue 的階段挑戰", ok:function(){return !!st.bosses.lv4;}},
  {id:"quiz1", g:"A+", n:"好學生", d:"通過第一次課程小測驗", ok:function(s){return s.quizCount>=1;}},
  {id:"cards20", g:"20", n:"圖鑑收藏家", d:"收集 20 張知識卡", ok:function(s){return s.cardCount>=20;}},
  {id:"chest1", g:"BOX", n:"寶箱獵人", d:"打開第一個每日寶箱", ok:function(s){return s.chestCount>=1;}},
  {id:"grad", g:"GG", n:"畢業", d:"完成 Figma ↔ 程式碼對照", ok:function(){return !!st.bosses.lv6;}},
  /* 記憶殿堂 */
  {id:"mem1", g:"SRS", n:"記憶點燈", d:"完成第一次到期複習", ok:function(s){return s.reviewCount>=1;}},
  {id:"mem7", g:"7x", n:"溫故知新", d:"在 7 個不同的日子做過到期複習", ok:function(s){return s.reviewDays>=7;}},
  {id:"trial1", g:"WK", n:"試煉勇者", d:"完成一次每週記憶試煉", ok:function(s){return s.trialCount>=1;}},
  {id:"abyss3", g:"UP", n:"深淵歸來", d:"讓 3 題錯題離開錯題練習（隔天以上連續答對 2 次）", ok:function(){return memSolvedCount(st.mem)>=3;}},
  {id:"note5", g:"FN", n:"費曼學徒", d:"寫下 5 則費曼筆記", ok:function(){return memNoteCount(st.mem)>=5;}},
  {id:"lv4", g:"Lv4", n:"融會貫通", d:"有一個知識點的熟練度到 Lv.4（系統估算）", ok:function(){return memMaxLevel(st.mem)>=4;}}
];

/* ---------- State ---------- */
/* 存檔格式
   v1：done、bosses、mini、quiz、chest、work、guide、pr、skip
   v2（第二階段）：多了下面幾個欄位，舊欄位完全不動，所以 v1 的進度直接沿用：
     level   手動記錄的學習狀態 {任務id: {lv, date, by, note}}（自動判斷的部分不存）
     explain 「用自己的話解釋」{任務id: {text, date}}
     prFlow  正式 PR 的進度 {s, url, hist:[{s, date}], mentor, note}
     accept  公司正式驗收 {驗收id: {date, mentor, note}}，只能手動記錄、要寫 Mentor
     checks  驗收日的實務檢核清單 {項目id: 日期}
     wrong   錯題本 {"課程id:題號": {first, n, step, due}}
     plan3   第三個月方案（"A"／"B"，Mentor 確認前只是暫定）
   v3（記憶殿堂）：多了 mem（結構見 memory-core.js 和 learning-roadmap.md），其他欄位完全不動。
     升級前會把原本的存檔另外備份一份（frontend-quest-backup），可以在「選單 → 存檔備份」還原。
   v4（雙軌學習與滾動式排程）：多了 daily（B 軌每天可用時間）、coLog（A 軌每日工作紀錄），
     gpt 從「整份取代」改成 v2（保留過去、按日期更新），結構見 daily-core.js。舊的 gpt 會直接轉換，日期和完成狀態都保留。
     之後新增 coach（AI 教練唯讀同步的開關和唯讀金鑰，結構見 coach-core.js）；沒有這個欄位的存檔就是「關閉」，不用升級版本。
   v5（行事曆與學習紀錄）：多了 coTrain（A 軌公司訓練的執行狀態、Mentor 安排、預計／實際執行日期）和 tmr（進行中的學習計時器）；
     daily 多了緩衝和每天的時段、開始時間；計畫項目多了實際學習紀錄、原計畫（orig）和修改紀錄（rev）；coLog 多了公司訓練分鐘數。
     全部都是「新增」欄位，舊資料一筆都不刪；升級前一樣會自動備份。結構見 daily-core.js。
   Frontend Quest 2.0（仍是 v5，不升版）：多了頂層欄位 learningV2（結構見 fq2-state.js）。放在頂層是因為舊版網站會原樣保留
     不認得的頂層欄位，但舊欄位裡面只留認得的值；舊欄位一律不動。沒有這個欄位的存檔不會被自動加上。
   存檔 key 不變（frontend-quest-log-v1），不認得的欄位也會原樣保留，舊版網站讀到新存檔不會壞。 */
var LS_KEY = "frontend-quest-log-v1";
var SAVE_VER = 5;
var OBJ_FIELDS = ["done","bosses","mini","quiz","chest","work","guide","pr","skip","level","explain","accept","checks","wrong"];
function blank(){ var b = {v:SAVE_VER, updatedAt:0, prFlow:null, plan3:"", mem:memBlank(), daily:dailyBlank(), coLog:{}, gpt:null, coach:coachBlank(), coTrain:coTrainBlank(), tmr:null}; OBJ_FIELDS.forEach(function(k){ b[k] = {}; }); return b; }
function isObj(x){ return !!x && typeof x === "object" && !Array.isArray(x); }
/* 學習計時器：{date, i, t（項目名稱，核對用）, start（毫秒）} */
function tmrNormalize(x){ return isObj(x) && memIsDate(x.date) && typeof x.i === "number" && typeof x.start === "number" && isFinite(x.start) ? {date:x.date, i:x.i, t:typeof x.t === "string" ? x.t.slice(0, 80) : "", start:x.start} : null; }
function normalize(x){
  var b = blank();
  if (!isObj(x)) return b;
  Object.keys(x).forEach(function(k){ if (!b.hasOwnProperty(k)) b[k] = x[k]; });   // 保留不認得的欄位
  OBJ_FIELDS.forEach(function(k){ b[k] = isObj(x[k]) ? x[k] : {}; });
  b.updatedAt = typeof x.updatedAt === "number" ? x.updatedAt : 0;
  b.plan3 = (x.plan3 === "A" || x.plan3 === "B") ? x.plan3 : "";
  b.prFlow = isObj(x.prFlow) ? x.prFlow : null;
  b.mem = memNormalize(x.mem);   // v2 以前沒有 mem：給一份空的，排程由 memSync() 依小測驗紀錄補上
  b.daily = dailyNormalize(x.daily);   // v3 以前沒有：預設每天 75 分鐘、上班前、假日自由
  b.coLog = coLogNormalize(x.coLog);
  b.gpt = planNormalize(x.gpt);         // 舊版（整份取代）的計畫轉成 v2，日期和完成狀態都保留
  b.coach = coachNormalize(x.coach);    // AI 教練唯讀同步（沒有就是關閉），結構見 coach-core.js
  b.coTrain = coTrainNormalize(x.coTrain);   // v4 以前沒有：公司訓練全部是「尚未安排」，原定驗收日不變
  b.tmr = tmrNormalize(x.tmr);
  if (x.learningV2 !== undefined && typeof fq2Normalize === "function") b.learningV2 = fq2Normalize(x.learningV2);   // 2.0 新增，見 fq2-state.js
  migrate(b, typeof x.v === "number" ? x.v : 1);
  b.v = SAVE_VER;
  return b;
}
/* v1 → v2：只「補」資料，不刪也不改舊欄位。
   以前在 p8 貼過 PR 連結的人，正式 PR 進度從「已送出 PR」開始；不會自動變成 Mentor 審核通過、已合併或正式驗收。 */
function migrate(b, from){
  if (!b.prFlow && b.pr && b.pr.p8 && b.pr.p8.url){
    b.prFlow = {s:3, url:b.pr.p8.url, hist:[{s:3, date:b.pr.p8.date || ""}], mentor:"", note:"從舊版存檔帶入：PR 連結已提交"};
  }
  if (b.prFlow){
    var s = +b.prFlow.s; b.prFlow.s = (s >= 0 && s <= 7) ? s : 0;
    if (!Array.isArray(b.prFlow.hist)) b.prFlow.hist = [];
    b.prFlow.url = typeof b.prFlow.url === "string" ? b.prFlow.url : "";
    b.prFlow.mentor = typeof b.prFlow.mentor === "string" ? b.prFlow.mentor : "";
  }
  return b;
}
/* 存檔讀不出來（JSON 壞掉或格式錯誤）時：原始內容另外留一份（CORRUPT_KEY，不佔用一般備份的 5 個位置），
   而且暫停寫入（saveBlocked），避免空白進度蓋掉本機的原始存檔或雲端的進度。
   解除方式：雲端有存檔時載入雲端那份；或在選單「存檔備份」還原；或重設進度。 */
var CORRUPT_KEY = "frontend-quest-corrupt";
var CORRUPT_MAX = 2;
var saveBlocked = "";
function keepCorrupt(raw, why){
  try {
    var a = []; try { a = JSON.parse(localStorage.getItem(CORRUPT_KEY) || "[]"); } catch(e){ a = []; }
    if (!Array.isArray(a)) a = [];
    if (!a.length || a[0].raw !== raw) a.unshift({at:new Date().toISOString(), why:String(why || "").slice(0, 200), raw:raw});
    localStorage.setItem(CORRUPT_KEY, JSON.stringify(a.slice(0, CORRUPT_MAX)));
    return true;
  } catch(e){ return false; }
}
function listCorrupt(){ try { var a = JSON.parse(localStorage.getItem(CORRUPT_KEY) || "[]"); return Array.isArray(a) ? a.filter(function(c){ return c && typeof c.raw === "string"; }) : []; } catch(e){ return []; } }
function unblockSave(){ saveBlocked = ""; }
function loadLocal(){
  var r = null;
  try { r = localStorage.getItem(LS_KEY); } catch(e){ return blank(); }   // 瀏覽器不給用 localStorage：沒有東西要保護
  if (!r) return blank();
  try {
    var x = JSON.parse(r);
    if (!isObj(x)) throw new Error("存檔不是物件");
    if ((typeof x.v === "number" ? x.v : 1) < SAVE_VER) backupRaw(r, "升級到 v" + SAVE_VER + " 之前的自動備份");
    return normalize(x);
  } catch(e){
    keepCorrupt(r, e && e.message);
    saveBlocked = "corrupt";
    return blank();
  }
}
/* 自動備份：存檔格式升級前、從備份還原前、匯入 GPT 計畫前，把原本的存檔留一份（最多 5 份），選單裡可以還原 */
var BACKUP_KEY = "frontend-quest-backup";
var BACKUP_MAX = 5;
function listBackups(){ try { var a = JSON.parse(localStorage.getItem(BACKUP_KEY) || "[]"); return Array.isArray(a) ? a.filter(function(b){ return b && typeof b.raw === "string"; }) : []; } catch(e){ return []; } }
function backupRaw(raw, note){
  try {
    var a = listBackups();
    if (a.length && a[0].raw === raw) return;
    a.unshift({at:new Date().toISOString(), note:note || "", raw:raw});
    localStorage.setItem(BACKUP_KEY, JSON.stringify(a.slice(0, BACKUP_MAX)));
  } catch(e){}
}
function saveLocal(){ if (saveBlocked) return; delTrack(); try { localStorage.setItem(LS_KEY, JSON.stringify(st)); } catch(e){} }
/* ---------- 跨裝置進度合併（D07 選項 A） ----------
   同步原本是「整份存檔、updatedAt 新的贏」。現在兩邊都有、而且不一樣時，改成合併：
   - 學習紀錄（下面 MERGE_MAPS 列的，都是「key → 紀錄」）取聯集；設定、計畫等其他欄位用比較新的那份。
   - 同一筆兩邊都有：記憶複習合併複習歷史、用最近一次複習的結果；兩邊都是日期就取比較早的（第一次完成的那天，不重複算 XP）；
     其他用比較新的那份。
   - 取消／刪除：saveLocal 時比對上一次存檔，消失的 key 記在 st.del（key → 毫秒），之後在這台重新加回來就清掉。
     合併時，只有一邊有、另一邊記錄過刪除的：紀錄的日期晚於刪除那天才保留，否則照刪除。
   - 重設進度：st.resetAt（毫秒）。另一台在重設那天以前（含當天）的紀錄不帶回來。
   del、resetAt 是存檔裡新增的可選欄位，存檔格式仍是 v5；舊版網站會原樣保留但不使用。 */
var MERGE_MAPS = OBJ_FIELDS.map(function(k){ return [k]; }).concat([["coLog"], ["coTrain", "items"], ["mem", "items"], ["mem", "abyss"], ["mem", "notes"], ["mem", "trials"], ["mem", "days"], ["learningV2", "indep"], ["learningV2", "seen"]]);
var DEL_KEEP_DAYS = 120, DEL_MAX = 3000;
function mPath(x, p){ var o = x; for (var i = 0; i < p.length; i++){ if (!isObj(o)) return null; o = o[p[i]]; } return isObj(o) ? o : null; }
function mKeys(x){ var a = []; if (!isObj(x)) return a; MERGE_MAPS.forEach(function(p){ var m = mPath(x, p); if (m) Object.keys(m).forEach(function(k){ a.push(p.join(".") + "|" + k); }); }); return a; }
function mDay(ms){ var d = new Date(ms); return isNaN(d) ? "" : d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function mIsDay(v){ return typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v); }
function mRecDay(v){
  if (mIsDay(v)) return v.slice(0, 10);
  if (isObj(v)) { var f = ["date", "lastReviewedAt", "updatedAt", "learnedAt", "createdAt", "at", "d"]; for (var i = 0; i < f.length; i++) if (mIsDay(v[f[i]])) return v[f[i]].slice(0, 10); }
  return "";
}
/* 本機有、對方沒有的紀錄筆數（D07 提醒、測試用） */
function lostByRemote(local, remote){
  if (!isObj(local) || !isObj(remote)) return 0;
  var r = {}; mKeys(remote).forEach(function(k){ r[k] = 1; });
  return mKeys(local).filter(function(k){ return !r[k]; }).length;
}
/* saveLocal 時記下被刪掉的 key（只比對同一份 st；整份換掉時重新記，不算刪除） */
var delSnap = {owner:null, keys:null};
function delTrack(){
  if (!isObj(st)) return;
  var now = mKeys(st), set = {}; now.forEach(function(k){ set[k] = 1; });
  if (delSnap.owner === st && delSnap.keys){
    Object.keys(delSnap.keys).forEach(function(k){ if (!set[k]){ if (!isObj(st.del)) st.del = {}; st.del[k] = Date.now(); } });
  }
  if (isObj(st.del)){
    var cut = Date.now() - DEL_KEEP_DAYS * 864e5, ks = Object.keys(st.del);
    ks.forEach(function(k){ if (set[k] || typeof st.del[k] !== "number" || st.del[k] < cut) delete st.del[k]; });
    ks = Object.keys(st.del); if (ks.length > DEL_MAX) ks.sort(function(a, b){ return st.del[a] - st.del[b]; }).slice(0, ks.length - DEL_MAX).forEach(function(k){ delete st.del[k]; });
    if (!Object.keys(st.del).length) delete st.del;
  }
  delSnap = {owner:st, keys:set};
}
function mergeMemItem(a, b){   // a：比較新的那份存檔裡的
  var base = (b.lastReviewedAt || "") > (a.lastReviewedAt || "") ? b : a, o = JSON.parse(JSON.stringify(base));
  var seen = {}, h = [];
  (a.reviewHistory || []).concat(b.reviewHistory || []).forEach(function(e){ var j = JSON.stringify(e); if (!seen[j]){ seen[j] = 1; h.push(e); } });
  h.sort(function(x, y){ var dx = String(x && x.d || ""), dy = String(y && y.d || ""); return dx < dy ? -1 : dx > dy ? 1 : 0; });
  o.reviewHistory = h.slice(-(typeof MEM_HIST_MAX === "number" ? MEM_HIST_MAX : 50));
  ["reviewCount", "correctCount", "incorrectCount", "assistedCount"].forEach(function(f){ o[f] = Math.max(+a[f] || 0, +b[f] || 0); });
  if (mIsDay(a.learnedAt) && mIsDay(b.learnedAt)) o.learnedAt = a.learnedAt < b.learnedAt ? a.learnedAt : b.learnedAt;
  return o;
}
/* 合併兩份存檔。回傳 {state, add:{local,remote}（合併後多出的筆數）, changed:{local,remote}} */
function mergeStates(local, remote){
  var newer = (remote.updatedAt || 0) > (local.updatedAt || 0) ? remote : local, older = newer === remote ? local : remote;
  var out = JSON.parse(JSON.stringify(newer));
  Object.keys(older).forEach(function(k){ if (!out.hasOwnProperty(k) && k !== "del" && k !== "resetAt") out[k] = JSON.parse(JSON.stringify(older[k])); });   // 只有舊那份有的欄位（例如新版網站加的）也保留
  var del = {}; [local.del, remote.del].forEach(function(d){ if (isObj(d)) Object.keys(d).forEach(function(k){ if (typeof d[k] === "number" && !(del[k] >= d[k])) del[k] = d[k]; }); });
  var rN = typeof newer.resetAt === "number" ? newer.resetAt : 0, rO = typeof older.resetAt === "number" ? older.resetAt : 0, reset = Math.max(rN, rO);
  var resetSide = reset && rN !== rO ? (rN > rO ? newer : older) : null, resetDay = resetSide ? mDay(reset) : "";   // 兩台都已經知道這次重設（時間一樣）就不用再濾，不然重設當天新學的會被丟掉
  MERGE_MAPS.forEach(function(p){
    var nm = mPath(newer, p), om = mPath(older, p);
    if (!nm && !om) return;
    var parent = out; for (var i = 0; i < p.length - 1; i++){ if (!isObj(parent[p[i]])) parent[p[i]] = isObj(older[p[i]]) ? JSON.parse(JSON.stringify(older[p[i]])) : {}; parent = parent[p[i]]; }
    var res = {}, key = p.join("."), mem = key === "mem.items", rsMap = resetSide ? mPath(resetSide, p) : null;
    Object.keys(nm || {}).concat(Object.keys(om || {})).forEach(function(k){
      if (res.hasOwnProperty(k)) return;
      var inN = !!nm && nm.hasOwnProperty(k), inO = !!om && om.hasOwnProperty(k), v;
      if (inN && inO){
        var a = nm[k], b = om[k];
        if (mem && isObj(a) && isObj(b)) v = mergeMemItem(a, b);
        else if (mIsDay(a) && mIsDay(b)) v = a <= b ? a : b;
        else v = a;
      } else {
        v = inN ? nm[k] : om[k];
        var t = del[key + "|" + k];
        if (t && !(mRecDay(v) > mDay(t))) return;   // 另一邊刪掉了，而且這筆不是刪除之後才有的
      }
      if (resetSide && !(rsMap && rsMap.hasOwnProperty(k)) && !(mRecDay(v) > resetDay)) return;   // 重設以前的紀錄不帶回來
      res[k] = JSON.parse(JSON.stringify(v));
    });
    parent[p[p.length - 1]] = res;
  });
  Object.keys(del).forEach(function(k){ var i = k.indexOf("|"), m = mPath(out, k.slice(0, i).split(".")); if (m && m.hasOwnProperty(k.slice(i + 1))) delete del[k]; });
  if (Object.keys(del).length) out.del = del; else delete out.del;
  if (reset) out.resetAt = reset;
  out.updatedAt = Math.max(local.updatedAt || 0, remote.updatedAt || 0);
  var diff = function(x){ var xs = {}, n = 0, ch = false; mKeys(x).forEach(function(k){ xs[k] = 1; });
    mKeys(out).forEach(function(k){ if (!xs[k]) n++; });
    if (!ch) ch = n > 0 || mKeys(out).length !== mKeys(x).length;
    if (!ch) MERGE_MAPS.forEach(function(p){ var a = mPath(out, p), b = mPath(x, p); if (!ch && JSON.stringify(a || {}) !== JSON.stringify(b || {})) ch = true; });
    return {add:n, changed:ch}; };
  var dl = diff(local), dr = diff(remote);
  return {state:out, add:{local:dl.add, remote:dr.add}, changed:{local:dl.changed, remote:dr.changed}};
}
function hasProgress(x){ return OBJ_FIELDS.some(function(k){ return x[k] && Object.keys(x[k]).length > 0; }) || !!x.prFlow || !!x.plan3 || memHasData(x.mem) || (isObj(x.coLog) && Object.keys(x.coLog).length > 0) || (isObj(x.gpt) && Array.isArray(x.gpt.days) && x.gpt.days.length > 0) || (isObj(x.coTrain) && isObj(x.coTrain.items) && Object.keys(x.coTrain.items).length > 0); }

var st = loadLocal();
delTrack();   // 記下載入時有哪些紀錄，之後被刪掉才知道（跨裝置合併用）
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
  /* 記憶殿堂：有做到期複習的那天也算打卡；XP 跟熟練度無關 */
  var mem = st.mem || {}, reviewDays = 0, reviewCount = 0, trialCount = 0;
  Object.keys(mem.days || {}).forEach(function(d){ var n = (mem.days[d] && mem.days[d].n) || 0; if (n > 0){ xp += Math.min(n, 10) * MEM_XP; reviewDays++; reviewCount += n; dates[d] = 1; } });
  Object.keys(mem.trials || {}).forEach(function(w){ var T = mem.trials[w]; if (T && T.end){ xp += TRIAL_XP; trialCount++; dates[T.end] = 1; } });
  /* 2.0：公司訓練紀錄標了任務、而且那個任務的知識驗收已通過（有課程的要過小測驗＋自己的話解釋），那天也算打卡。不加 XP */
  if (typeof fq2CheckinDates === "function") Object.keys(fq2CheckinDates(st, {hasQuiz:function(id){ return !!LESSONS[id]; }})).forEach(function(d){ dates[d] = 1; });
  var t = today();
  /* 休息日保護：時間設定是「不學習」的日子（假日自由、單日設 0 分鐘）沒學不算斷，只是不加天數。 */
  var rest = streakRestFn();
  var streak = 0, cur = dates[t] ? t : shift(t, -1), restDays = 0;
  for (var guard = 0; guard < 4000; guard++){
    if (dates[cur]) streak++;
    else if (rest(cur) && hasEarlier(dates, cur)) restDays++;
    else break;
    cur = shift(cur, -1);
  }
  var best = 0, sorted = Object.keys(dates).sort(), run = 0, prev = null;
  sorted.forEach(function(d){ run = (prev && bridged(prev, d, rest)) ? run+1 : 1; if (run > best) best = run; prev = d; });
  return {xp:xp, chestCount:chestCount, questCount:questCount, quizCount:quizCount, cardCount:cardCount, miniCount:miniCount, streak:streak, bestStreak:best, todayActive:!!dates[t], todayMini:!!st.mini[t],
    reviewDays:reviewDays, reviewCount:reviewCount, trialCount:trialCount, dates:dates};
}
/* 休息日：用目前的時間設定判斷（沒有排程模組時，例如舊版測試環境，就沒有休息日）。 */
function streakRestFn(){
  if (typeof fq2DayBudget !== "function" || typeof st === "undefined" || !st || !st.daily) return function(){ return false; };
  var memo = {};
  return function(d){ if (!(d in memo)) { try { memo[d] = fq2DayBudget(st, d).min === 0; } catch(e){ memo[d] = false; } } return memo[d]; };
}
function hasEarlier(dates, d){ return Object.keys(dates).some(function(x){ return x < d; }); }
/* prev 和 d 之間只隔著休息日，就算連續 */
function bridged(prev, d, rest){
  var c = shift(prev, 1);
  for (var i = 0; i < 14 && c < d; i++){ if (!rest(c)) return false; c = shift(c, 1); }
  return c === d;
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
/* 階段挑戰只看原本的主線任務（gate 不是 false 的）；第二階段新增的任務標成 gate:false，不會讓已經在打的階段挑戰突然多出條件 */
function coreQuests(i){ return STAGES[i].quests.filter(function(q){ return q.gate !== false; }); }
function stageTotal(i){ return coreQuests(i).length; }
function stageDone(i){ return coreQuests(i).filter(function(q){ return !!st.done[q.id]; }).length; }
function stageReady(i){ return stageDone(i) === stageTotal(i); }
/* 任務能不能做：區域打開（或已通關）就能做；公司實務支線（track:"company"）不管主線階段挑戰，隨時都能做 */
function isCompany(id){ var e = QUEST_INDEX[id]; return !!e && e.q.track === "company"; }
/* 2.0（Gate 1 確認「依前置解鎖」，Gate 3 接上）：原本能做的一律還是能做；另外前置任務都完成、或已經有進度的也能做（fq2-map.js） */
function questOpen(id){ var e = QUEST_INDEX[id]; if (!e) return false; if (stageState(e.stage) !== "locked" || e.q.track === "company") return true; return typeof fq2Open === "function" && fq2Open(id, st, null); }
function lockedWhy(id){ var m = typeof fq2OpenInfo === "function" ? fq2OpenInfo(id, st, null).missing : []; return m.length ? "先完成前置任務：" + m.map(function(p){ return QUEST_INDEX[p] ? QUEST_INDEX[p].q.t : p; }).join("、") + "。" : "先通過上一關的階段挑戰。"; }
/* 自動完成：網站能自己檢查的任務（有程式實作的任務），條件都達成就自動完成，不用再按按鈕
   條件：區域已解鎖、有課程的話測驗已通過、程式實作已合格 */
function laterDate(a, b){ return !a ? b : (!b ? a : (a > b ? a : b)); }
function tryAutoQuest(id){
  var info = QUEST_INDEX[id];
  if (!info || st.done[id] || !WORK[id] || !st.work[id]) return false;
  if (!questOpen(id)) return false;
  if (LESSONS[id] && !st.quiz[id]) return false;
  if (info.q.realPR && !st.pr[id]) return false;
  st.done[id] = laterDate(laterDate(st.work[id].date, st.quiz[id]), st.pr[id] && st.pr[id].date) || today();
  return true;
}
function tryAutoBoss(i){
  var sg = STAGES[i], k = "boss-" + sg.id;
  if (st.bosses[sg.id] || stageState(i) !== "open" || !stageReady(i)) return false;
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
  if (typeof gptAutoSync === "function" && gptAutoSync()) changed = true;   // 雲端進度載入後，計畫項目也跟著更新
  if (changed){ st.updatedAt = Date.now(); saveLocal(); }
  return changed;
}
function earnedBadges(s){ var o = {}; BADGES.forEach(function(b){ if (b.ok(s)) o[b.id] = 1; }); return o; }
