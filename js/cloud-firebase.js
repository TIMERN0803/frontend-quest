/* 跨裝置同步（放在 GitHub Pages 這類一般網站時用）：Firebase Firestore，用「同步代碼」當鑰匙。
   - 每台裝置輸入同一個同步代碼，就會讀寫同一份存檔：Firestore 的 quest/{代碼}。
   - 存檔存成 JSON 字串（{json, updatedAt}），因為 Firestore 不收巢狀陣列。
   - 提供跟 claude.ai 雲端存檔一樣的介面（set、onSnapshot），main.js 的同步邏輯不用改。
   - 在 claude.ai 上打開時，不會用到這個檔案（用 claude 帳號同步）。
   - 安全規則要在 Firebase 主控台加上，代碼對了才能讀寫（見 README「上線成網站」）。
   Google 帳號同步（建議）：登入後改用 users/{uid}，同步代碼自動暫停（保留，可以隨時改回）。
   - 電腦用彈出視窗登入。iPhone 主畫面 App 打不開彈出視窗，Firebase 的 signInWithRedirect
     在 GitHub Pages 上又會被 Safari 擋第三方儲存，所以改成整頁跳到 Google 登入，
     拿到 id_token 回來後用 signInWithCredential 登入 Firebase（Firebase 文件的「自行處理供應商登入」）。
   - 切換前先自動備份；第一次連線時，這台的、同步代碼那份、Google 帳號那份，進度多的贏（之後才是新的贏）。 */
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
var FB_MODE_KEY = "fq:sync-mode";        // "google"：用 Google 帳號同步（同步代碼暫停）
var FB_MERGE_KEY = "fq:sync-merge";      // 剛切換到 Google：第一次連線先比較各份進度
var FB_OAUTH_KEY = "fq:oauth";           // 跳轉登入前存的 {state, nonce, intent, at}
/* Firebase 專案的 Google 網頁用戶端 ID（公開資訊，不是密碼）。iPhone 的跳轉登入要用，
   而且要在 Google Cloud 主控台把網站網址加進這個用戶端的「已授權的重新導向 URI」 */
var FB_GOOGLE_CLIENT_ID = "482045372080-8dbmt16e6ernqu6o5vuq4rls9858cvfl.apps.googleusercontent.com";
var fbMods = null;

function fbCode(){ try { return localStorage.getItem(FB_CODE_KEY) || ""; } catch(e){ return ""; } }
function fbSetCode(c){ try { if (c) localStorage.setItem(FB_CODE_KEY, c); else localStorage.removeItem(FB_CODE_KEY); } catch(e){} }
function fbValidCode(c){ return /^[^\/\s]{4,40}$/.test(c); }
function onClaude(){ return !!(window.claude && typeof window.claude.use === "function"); }
function fbLS(k, v){ try { if (v === undefined) return localStorage.getItem(k) || ""; if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch(e){} return ""; }
function fbMode(){ return fbLS(FB_MODE_KEY) === "google" ? "google" : ""; }
function fbSetMode(m){ fbLS(FB_MODE_KEY, m === "google" ? "google" : ""); }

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
function fbDocRef(code, col){
  return fbLoad().then(function(m){
    var ref = m.F.doc(m.db, col || "quest", code);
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

/* 只讀一次（切換到 Google 時，把同步代碼那份拉回來比較用）。回傳存檔或 null */
function fbReadOnce(code, col){
  return fbLoad().then(function(m){ return m.F.getDoc(m.F.doc(m.db, col || "quest", code)); }).then(function(snap){
    if (!snap.exists()) return null;
    try { return JSON.parse(snap.data().json); } catch(e){ return null; }
  });
}

/* ---------- Google 登入（跨裝置同步和 AI 教練共用） ---------- */
var fbAuthP = null, fbUser = null, fbAuthSubs = [];
function fbIOS(){ var n = navigator; return /iP(hone|ad|od)/.test(n.userAgent || "") || (n.platform === "MacIntel" && n.maxTouchPoints > 1); }
function fbStandalone(){ try { return navigator.standalone === true || matchMedia("(display-mode: standalone)").matches; } catch(e){ return false; } }
/* iPhone 主畫面 App：彈出視窗不會回來，用整頁跳轉 */
function fbUseRedirect(){ return fbIOS() && fbStandalone(); }
function fbOnAuth(fn){ fbAuthSubs.push(fn); }
function fbAuth(){
  if (fbAuthP) return fbAuthP;
  fbAuthP = fbLoad().then(function(m){
    return import("https://www.gstatic.com/firebasejs/" + FB_V + "/firebase-auth.js").then(function(A){
      var auth, ready;
      /* 主畫面 App 不載入彈出視窗用的 iframe（iOS 會卡住好幾秒） */
      try { auth = A.initializeAuth(m.app, {persistence:[A.indexedDBLocalPersistence, A.browserLocalPersistence],
        popupRedirectResolver: fbUseRedirect() ? undefined : A.browserPopupRedirectResolver}); }
      catch(e){ auth = A.getAuth(m.app); }
      ready = new Promise(function(res){
        var first = true;
        A.onAuthStateChanged(auth, function(u){
          fbUser = u ? {uid:u.uid, email:u.email || ""} : null;
          fbAuthSubs.forEach(function(f){ try { f(fbUser); } catch(e){} });
          if (first){ first = false; res(fbUser); }
        });
      });
      return {F:m.F, db:m.db, app:m.app, A:A, auth:auth, ready:ready};
    });
  });
  fbAuthP.catch(function(){ fbAuthP = null; });
  return fbAuthP;
}
function fbRedirectUri(){ return location.origin + location.pathname.replace(/index\.html$/, ""); }
function fbRand(){ var a = new Uint8Array(16); crypto.getRandomValues(a); return Array.prototype.map.call(a, function(b){ return ("0" + b.toString(16)).slice(-2); }).join(""); }
function fbAuthUrl(o){
  return "https://accounts.google.com/o/oauth2/v2/auth?" + [
    ["client_id", FB_GOOGLE_CLIENT_ID], ["redirect_uri", fbRedirectUri()], ["response_type", "id_token"],
    ["scope", "openid email"], ["state", o.state], ["nonce", o.nonce], ["prompt", "select_account"]
  ].map(function(p){ return p[0] + "=" + encodeURIComponent(p[1]); }).join("&");
}
/* 整頁跳到 Google 登入；回來時網址的 # 後面會帶 id_token */
function fbRedirectStart(intent){
  var o = {state:fbRand(), nonce:fbRand(), intent:intent || "", at:Date.now()};
  fbLS(FB_OAUTH_KEY, JSON.stringify(o));
  location.assign(fbAuthUrl(o));
  return new Promise(function(){});   // 頁面會離開
}
/* 解析跳轉回來的網址（純函式，測試會直接呼叫）。回傳 null（不是登入回來）或 {idToken, intent} / {err, intent} */
function fbParseReturn(hash, saved, now){
  if (!/^#.*\b(id_token|error)=/.test(hash || "")) return null;
  var p = {};
  hash.slice(1).split("&").forEach(function(kv){ var i = kv.indexOf("="); if (i > 0) try { p[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, " ")); } catch(e){} });
  var o = null; try { o = JSON.parse(saved || "null"); } catch(e){}
  var intent = o && o.intent || "";
  if (!o || !p.state || p.state !== o.state) return {err:"這次登入不是從這個網站開始的，請再按一次登入。", intent:intent};
  if (now - (o.at || 0) > 15 * 60000) return {err:"登入等太久了，請再按一次登入。", intent:intent};
  if (p.error) return {err:p.error === "access_denied" ? "你取消了 Google 登入。" : "Google 登入失敗（" + p.error + "）", intent:intent};
  var claims = null;
  try { claims = JSON.parse(decodeURIComponent(escape(atob(p.id_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))))); } catch(e){}
  if (!claims || claims.nonce !== o.nonce || claims.aud !== FB_GOOGLE_CLIENT_ID) return {err:"Google 登入的回應不對，請再按一次登入。", intent:intent};
  return {idToken:p.id_token, intent:intent};
}
/* 這一頁是不是剛從 Google 登入回來：在 main.js 讀網址的 # 之前先處理掉 */
var fbReturn = (function(){
  var r = null;
  try {
    r = fbParseReturn(location.hash, fbLS(FB_OAUTH_KEY), Date.now());
    if (r){ fbLS(FB_OAUTH_KEY, ""); history.replaceState(null, "", location.pathname + location.search); }
  } catch(e){}
  return r;
})();
function fbErr(e){
  var c = e && e.code || "";
  if (/popup-closed|cancelled-popup/.test(c)) return "登入視窗被關掉了，請再按一次登入。";
  if (c === "auth/unauthorized-domain") return "這個網域還沒加到 Firebase Authentication 的授權網域。";
  if (c === "auth/operation-not-allowed") return "Firebase Authentication 還沒啟用 Google 登入。";
  if (c === "auth/network-request-failed") return "網路連不上，請稍後再試。";
  return "Google 登入失敗（" + (c || (e && e.message) || "未知錯誤") + "）";
}
/* 登入。電腦用彈出視窗；iPhone 主畫面 App、或彈出視窗被擋時，整頁跳轉 */
function fbSignIn(intent){
  if (fbUseRedirect()) return fbRedirectStart(intent);
  return fbAuth().then(function(M){ return M.A.signInWithPopup(M.auth, new M.A.GoogleAuthProvider()); }).then(function(){ return fbUser; }, function(e){
    if (/popup-blocked|operation-not-supported|web-storage-unsupported/.test(e && e.code || "")) return fbRedirectStart(intent);
    throw e;
  });
}
/* 處理跳轉回來的登入結果。回傳 Promise（登入的使用者或 null） */
function fbFinishReturn(){
  var r = fbReturn; fbReturn = null;
  if (!r) return Promise.resolve(null);
  if (r.err){ fbUI.err = r.err; if (r.intent === "coach" && typeof coachUI === "object"){ coachUI.err = r.err; coachUI.adv = true; } return Promise.resolve(null); }
  return fbAuth().then(function(M){ return M.A.signInWithCredential(M.auth, M.A.GoogleAuthProvider.credential(r.idToken)); }).then(function(){
    if (r.intent === "sync") fbSwitchToGoogle(false);
    if (r.intent === "coach" && typeof coachUI === "object") coachUI.adv = true;
    return fbUser;
  }, function(e){ fbUI.err = fbErr(e); return null; });
}
/* 改成用 Google 帳號同步：先備份，之後第一次連線時把同步代碼那份拉回來比較。reload：重新整理讓同步改走 Google */
function fbSwitchToGoogle(reload){
  backupRaw(JSON.stringify(st), "改用 Google 帳號同步之前的自動備份");
  fbLS(FB_MERGE_KEY, "1");
  fbSetMode("google");
  if (reload) location.reload();
}
/* 進度多寡：有完成、通過、紀錄的項目數（第一次接上 Google 時用來選哪一份） */
function fbScore(x){
  if (!x) return -1;
  var n = 0;
  OBJ_FIELDS.forEach(function(k){ if (x[k] && typeof x[k] === "object") n += Object.keys(x[k]).length; });
  if (x.coLog && typeof x.coLog === "object") n += Object.keys(x.coLog).length;
  if (x.gpt && Array.isArray(x.gpt.days)) n += x.gpt.days.length;
  if (x.mem && x.mem.items && typeof x.mem.items === "object") n += Object.keys(x.mem.items).length;
  return n;
}
/* 從幾份存檔裡選一份：進度多的贏，一樣多再比 updatedAt。回傳 index（純函式，測試會直接呼叫） */
function fbPick(list){
  var best = -1;
  list.forEach(function(x, i){
    if (!x) return;
    if (best < 0 || fbScore(x) > fbScore(list[best]) || (fbScore(x) === fbScore(list[best]) && (x.updatedAt || 0) > (list[best].updatedAt || 0))) best = i;
  });
  return best;
}
/* 這台第一次接上 Google 帳號：這台的、同步代碼那份、Google 帳號那份，進度多的贏（不是單看時間，
   避免沒什麼進度但比較新的裝置蓋掉別台）。沒選上的先存成備份；選上的標成最新，接上後會寫回 Google 帳號 */
function fbMergeFirst(uid){
  if (fbLS(FB_MERGE_KEY) !== "1") return Promise.resolve();
  var code = fbCode();
  return Promise.all([code ? fbReadOnce(code).catch(function(){ return null; }) : null, fbReadOnce(uid, "users")]).then(function(r){
    var list = [st, r[0] ? normalize(r[0]) : null, r[1] ? normalize(r[1]) : null], names = ["這台裝置", "同步代碼", "Google 帳號"];
    var w = fbPick(list);
    list.forEach(function(x, i){ if (x && i !== w && hasProgress(x)) backupRaw(JSON.stringify(x), "第一次 Google 同步時沒選上的進度（" + names[i] + "）"); });
    if (w > 0){ st = list[w]; memSync(st, today()); if (saveBlocked) unblockSave(); }
    st.updatedAt = Date.now(); saveLocal(); render();
    fbLS(FB_MERGE_KEY, "");
    if (w !== 2 && list[2] && hasProgress(list[2])) toast("已用" + names[w] + "的進度（比較多）；Google 帳號原本那份已存成備份");
  });
}
function fbUserRules(uid){
  return "match /users/{uid} {\n  allow read, write: if request.auth != null && request.auth.uid == uid\n    && uid == \"" + uid + "\";\n}";
}

/* ---------- 選單裡的「跨裝置同步」卡片 ---------- */
var fbUI = {err:"", busy:false};
fbOnAuth(function(){ renderCloudCard(); });
function renderCloudCard(){
  var el = document.getElementById("cloudsync"); if (!el) return;
  if (onClaude()){ el.innerHTML = '<p class="hint">在 claude.ai 上打開時，進度會自動同步到你的 Claude 帳號，不需要同步代碼。</p>'; return; }
  var c = fbCode(), U = fbUser, g = fbMode() === "google", html = "", busy = fbUI.busy ? " disabled" : "";
  var iosHint = fbUseRedirect() ? '<p class="hint">iPhone 主畫面 App：按下去會整頁跳到 Google 登入，選好帳號會自動回到這裡。</p>' : "";
  if (g){
    if (U){
      html += '<p class="hint">已用 Google 帳號同步：<b>' + esc(U.email || "Google 帳號") + '</b>。手機和電腦登入同一個 Google 帳號，進度就會互相同步。</p>' +
        (c ? '<p class="hint">同步代碼「' + esc(c) + '」已暫停，需要時可以改回。</p>' : "") +
        '<details class="lv-more"' + (fbUI.err && /規則|權限/.test(fbUI.err) ? " open" : "") + '><summary>Firestore 規則（你的 UID：' + esc(U.uid) + '）</summary><p class="hint">加在 Firebase 主控台 → Firestore Database → 規則，原本的 quest、coach 規則不要動：</p><textarea class="gpt-ta" id="fb-rules" readonly aria-label="Google 同步的 Firestore 規則">' + esc(fbUserRules(U.uid)) + '</textarea><div class="row"><button class="btn ghost small" data-act="fb-copy-rules">' + ICON.copy + '複製規則</button></div></details>' +
        '<div class="row">' + (c ? '<button class="btn ghost small" data-act="fb-code-back">改回同步代碼</button>' : "") + '<button class="btn ghost small" data-act="fb-g-out">登出 Google</button></div>';
    } else {
      html += '<p class="hint">這台裝置設定用 Google 帳號同步，但現在沒有登入，進度先存在這個瀏覽器。</p>' + iosHint +
        '<div class="row"><button class="btn small" data-act="fb-g-in"' + busy + '>用 Google 登入</button>' + (c ? '<button class="btn ghost small" data-act="fb-code-back">改回同步代碼</button>' : "") + '</div>';
    }
  } else {
    html += '<p class="hint"><b>建議：用 Google 帳號同步</b>。手機和電腦登入同一個 Google 帳號就好，不用記代碼。' + (c ? "登入後同步代碼會自動暫停（不會刪掉，可以改回），切換前會先自動備份。" : "") + '</p>' + iosHint +
      '<div class="row"><button class="btn small" data-act="fb-g-on"' + busy + '>用 Google 帳號同步</button></div>';
    html += c
      ? '<p class="hint">目前用同步代碼：<b>' + esc(c) + '</b>。在手機和電腦輸入同一組代碼，進度就會互相同步。</p>' +
        '<div class="row"><button class="btn ghost small" data-act="fb-off">停止同步</button></div>'
      : '<p class="hint">或用同步代碼：在每台裝置輸入同一組代碼（4–40 個字，不能有空白和 /）。代碼就像密碼，不要給別人。</p>' +
        '<div class="row"><input class="mem-text" id="fb-code" autocomplete="off" aria-label="同步代碼" placeholder="同步代碼"><button class="btn ghost small" data-act="fb-on">開始同步</button></div>';
  }
  if (fbUI.err) html += '<p class="hint gpt-err" role="alert">' + esc(fbUI.err) + '</p>';
  el.innerHTML = html;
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
  } else if (act === "fb-g-on" || act === "fb-g-in"){
    fbUI.err = ""; fbUI.busy = true; renderCloudCard();
    fbSignIn("sync").then(function(u){
      fbUI.busy = false;
      if (u) fbSwitchToGoogle(true);
    }, function(err){ fbUI.busy = false; fbUI.err = fbErr(err); renderCloudCard(); });
  } else if (act === "fb-code-back"){
    fbSetMode(""); location.reload();
  } else if (act === "fb-g-out"){
    fbAuth().then(function(M){ return M.A.signOut(M.auth); }).then(function(){ fbSetMode(""); location.reload(); }, function(){ fbSetMode(""); location.reload(); });
  } else if (act === "fb-copy-rules"){
    var ta = document.getElementById("fb-rules"); if (!ta) return;
    var manual = function(){ ta.focus(); ta.select(); toast("請按 Ctrl+C（Mac 按 Cmd+C）複製"); };
    try { navigator.clipboard.writeText(ta.value).then(function(){ toast("已複製規則"); }, manual); } catch(err){ manual(); }
  }
});
document.addEventListener("keydown", function(e){
  if (e.key === "Enter" && e.target && e.target.id === "fb-code"){ var b = document.querySelector('[data-act="fb-on"]'); if (b) b.click(); }
});
