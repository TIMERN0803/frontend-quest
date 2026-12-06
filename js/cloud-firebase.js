/* 跨裝置同步（放在 GitHub Pages 這類一般網站時用）：Firebase Firestore，用「同步代碼」當鑰匙。
   - 每台裝置輸入同一個同步代碼，就會讀寫同一份存檔：Firestore 的 quest/{代碼}。
   - 存檔存成 JSON 字串（{json, updatedAt}），因為 Firestore 不收巢狀陣列。
   - 提供跟 claude.ai 雲端存檔一樣的介面（set、onSnapshot），main.js 的同步邏輯不用改。
   - 在 claude.ai 上打開時，不會用到這個檔案（用 claude 帳號同步）。
   - 安全規則要在 Firebase 主控台加上，代碼對了才能讀寫（見 README「上線成網站」）。 */
"use strict";

var FB_V = "10.12.2";
var FB_CONFIG = {
  apiKey: "AIzaSyBeVs60fjVIy58gFKyL4LT_sv0CaoSu24s",
  authDomain: "nagoya-trip-4cdde.firebaseapp.com",
  projectId: "nagoya-trip-4cdde",
  storageBucket: "nagoya-trip-4cdde.firebasestorage.app",
  messagingSenderId: "482045372080",
  appId: "1:482045372080:web:098614fd78475f937dbd75"
};
var FB_CODE_KEY = "fq:sync-code";
var fbMods = null;

function fbCode(){ try { return localStorage.getItem(FB_CODE_KEY) || ""; } catch(e){ return ""; } }
function fbSetCode(c){ try { if (c) localStorage.setItem(FB_CODE_KEY, c); else localStorage.removeItem(FB_CODE_KEY); } catch(e){} }
function fbValidCode(c){ return /^[^\/\s]{4,40}$/.test(c); }
function onClaude(){ return !!(window.claude && typeof window.claude.use === "function"); }

function fbLoad(){
  if (fbMods) return fbMods;
  var base = "https://www.gstatic.com/firebasejs/" + FB_V + "/";
  fbMods = Promise.all([import(base + "firebase-app.js"), import(base + "firebase-firestore.js")]).then(function(r){
    var A = r[0], F = r[1], app = A.initializeApp(FB_CONFIG, "frontend-quest"), db;
    try { db = F.initializeFirestore(app, {localCache: F.persistentLocalCache()}); } catch(e){ db = F.getFirestore(app); }
    return {F:F, db:db, app:app};
  });
  fbMods.catch(function(){ fbMods = null; });
  return fbMods;
}
/* 把 Firestore 的文件包成 main.js 用的 docRef 介面 */
function fbDocRef(code){
  return fbLoad().then(function(m){
    var ref = m.F.doc(m.db, "quest", code);
    return {
      set: function(o){ return m.F.setDoc(ref, {json: JSON.stringify(o.state), updatedAt: o.state.updatedAt || ""}); },
      onSnapshot: function(cb, errCb){
        return m.F.onSnapshot(ref, {includeMetadataChanges: true}, function(snap){
          var data = null;
          if (snap.exists()){ try { data = {state: JSON.parse(snap.data().json)}; } catch(e){ data = null; } }
          cb({exists: !!data, data: function(){ return data; }, metadata: snap.metadata});
        }, errCb);
      }
    };
  });
}

/* ---------- 選單裡的「跨裝置同步」卡片 ---------- */
var fbUI = {err:""};
function renderCloudCard(){
  var el = document.getElementById("cloudsync"); if (!el) return;
  if (onClaude()){ el.innerHTML = '<p class="hint">在 claude.ai 上打開時，進度會自動同步到你的 Claude 帳號，不需要同步代碼。</p>'; return; }
  var c = fbCode();
  el.innerHTML = c
    ? '<p class="hint">同步代碼：<b>' + esc(c) + '</b>。在手機和電腦輸入同一組代碼，進度就會互相同步。</p>' +
      '<div class="row"><button class="btn ghost small" data-act="fb-off">停止同步</button></div>'
    : '<p class="hint">想在手機和電腦之間同步進度，就在每台裝置輸入同一組同步代碼（4–40 個字，不能有空白和 /）。代碼就像密碼，不要給別人。</p>' +
      '<div class="row"><input class="mem-text" id="fb-code" autocomplete="off" aria-label="同步代碼" placeholder="同步代碼"><button class="btn small" data-act="fb-on">開始同步</button></div>' +
      (fbUI.err ? '<p class="hint gpt-err" role="alert">' + esc(fbUI.err) + '</p>' : "");
}
document.addEventListener("click", function(e){
  var el = e.target.closest("[data-act]"); if (!el) return;
  var act = el.getAttribute("data-act");
  if (act === "fb-on"){
    var inp = document.getElementById("fb-code"), c = inp ? inp.value.trim() : "";
    if (!fbValidCode(c)){ fbUI.err = "代碼要 4–40 個字，不能有空白和 /。"; renderCloudCard(); return; }
    fbUI.err = ""; fbSetCode(c); renderCloudCard(); initCloud();
  } else if (act === "fb-off"){
    fbSetCode(""); location.reload();
  }
});
document.addEventListener("keydown", function(e){
  if (e.key === "Enter" && e.target && e.target.id === "fb-code"){ var b = document.querySelector('[data-act="fb-on"]'); if (b) b.click(); }
});
