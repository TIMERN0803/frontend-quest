/* Google 帳號同步（在瀏覽器裡執行，不連 Firebase）：跳轉登入回來的檢查、切換前備份、選單卡片、規則 */
module.exports = async () => {
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const saved = JSON.stringify(st), savedCode = fbCode(), savedMode = fbMode(), savedUser = fbUser;
  const b64 = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const jwt = c => b64({alg:"RS256"}) + "." + b64(c) + ".sig";
  const now = Date.now(), o = {state:"S1", nonce:"N1", intent:"sync", at:now}, so = JSON.stringify(o);
  const good = jwt({aud:FB_GOOGLE_CLIENT_ID, nonce:"N1", email:"x@example.com"});

  ok(fbParseReturn("#world", so, now) === null && fbParseReturn("", so, now) === null, "一般的 #分頁 不會被當成登入回來");
  const r = fbParseReturn("#state=S1&id_token=" + good + "&authuser=0", so, now);
  ok(r && r.idToken === good && r.intent === "sync" && !r.err, "state 和 nonce 都對：拿到 id_token 和用途");
  ok(fbParseReturn("#state=XX&id_token=" + good, so, now).err, "state 不對就不登入（防止別人塞登入結果）");
  ok(fbParseReturn("#state=S1&id_token=" + jwt({aud:FB_GOOGLE_CLIENT_ID, nonce:"bad"}), so, now).err, "nonce 不對就不登入");
  ok(fbParseReturn("#state=S1&id_token=" + jwt({aud:"other", nonce:"N1"}), so, now).err, "不是這個網站的用戶端 ID 就不登入");
  ok(fbParseReturn("#state=S1&id_token=" + good, so, now + 20 * 60000).err, "超過 15 分鐘就失效");
  ok(fbParseReturn("#state=S1&id_token=" + good, "", now).err, "沒有從這台開始登入就不接受");
  ok(/取消/.test(fbParseReturn("#state=S1&error=access_denied", so, now).err), "取消登入有清楚的訊息");

  const u = new URL(fbAuthUrl({state:"S9", nonce:"N9"}));
  ok(u.origin === "https://accounts.google.com" && u.searchParams.get("response_type") === "id_token" && u.searchParams.get("client_id") === FB_GOOGLE_CLIENT_ID &&
    u.searchParams.get("redirect_uri") === fbRedirectUri() && u.searchParams.get("state") === "S9" && u.searchParams.get("nonce") === "N9" && /openid/.test(u.searchParams.get("scope")), "跳轉登入的網址：Google、id_token、state、nonce、回到這個網站");
  ok(!/index\.html$/.test(fbRedirectUri()) && fbRedirectUri().startsWith(location.origin), "回來的網址固定是網站根目錄（不含 index.html）");
  ok(typeof fbUseRedirect() === "boolean" && !fbUseRedirect(), "電腦上用彈出視窗，不跳轉");
  ok(/request\.auth\.uid == uid/.test(fbUserRules("U1")) && /uid == "U1"/.test(fbUserRules("U1")) && !/if true/.test(fbUserRules("U1")), "規則：只有自己的 UID 能讀寫 users/自己");

  /* 第一次接上 Google：進度多的贏，不是單看時間 */
  const rich = normalize({done:{h1:"2026-01-01", h2:"2026-01-02", h3:"2026-01-03"}, quiz:{h1:"2026-01-01"}}); rich.updatedAt = 100;
  const empty = normalize({mini:{"2026-12-07":true}}); empty.updatedAt = 999;
  ok(fbPick([empty, null, rich]) === 2 && fbPick([rich, null, empty]) === 0, "進度多的那份贏，即使另一份比較新");
  const rich2 = normalize(JSON.parse(JSON.stringify(rich))); rich2.updatedAt = 200;
  ok(fbPick([rich, rich2, null]) === 1, "進度一樣多時，新的贏");
  ok(fbPick([empty, null, null]) === 0 && fbScore(null) < 0, "只有這台的時候用這台的");
  /* 模擬：手機（進度多、比較舊）第一次接上，Google 帳號裡是電腦那份（幾乎沒進度、比較新） */
  const realRead = fbReadOnce;
  fbReadOnce = (id, col) => Promise.resolve(col === "users" ? JSON.parse(JSON.stringify(empty)) : null);
  st = normalize(JSON.parse(JSON.stringify(rich))); localStorage.setItem("fq:sync-merge", "1");
  const t0 = Date.now(); await fbMergeFirst("U1");
  ok(Object.keys(st.done).length === 3 && st.updatedAt >= t0 && !localStorage.getItem("fq:sync-merge"), "手機的進度保留，並標成最新（接上後會寫回 Google 帳號）");
  ok(/Google 帳號/.test(listBackups()[0].note) && JSON.parse(listBackups()[0].raw).mini["2026-12-07"], "Google 帳號原本那份存成備份");
  fbReadOnce = () => Promise.resolve(JSON.parse(JSON.stringify(rich)));
  st = normalize(JSON.parse(JSON.stringify(empty))); localStorage.setItem("fq:sync-merge", "1");
  await fbMergeFirst("U1");
  ok(Object.keys(st.done).length === 3, "反過來：電腦第一次接上時，拿 Google 帳號裡比較多的進度");
  await fbMergeFirst("U1");
  fbReadOnce = realRead;

  /* iPhone 跳轉回來：Firebase 一開始回報「沒登入」，之後才用 id_token 登入，要以登入後的狀態為準 */
  const real = {fbFinishReturn, fbAuth, fbMergeFirst, fbDocRef}, savedMode2 = fbMode();
  let attached = null;
  fbFinishReturn = () => { fbUser = {uid:"U_RET", email:""}; return Promise.resolve(fbUser); };
  fbAuth = () => Promise.resolve({ready:Promise.resolve(null)});
  fbMergeFirst = () => Promise.resolve();
  fbDocRef = (id, col) => { attached = col + "/" + id; return Promise.resolve({set:() => Promise.resolve(), onSnapshot:() => () => {}}); };
  fbSetMode("google"); docRef = null;
  initGoogleCloud(); await new Promise(r => setTimeout(r, 50));
  ok(attached === "users/U_RET" && docState === "google", "跳轉登入回來後直接接上 Google 帳號（不會顯示「沒有登入」）");
  clearTimeout(slowTimer); docRef = null; setSync("local");
  fbFinishReturn = real.fbFinishReturn; fbAuth = real.fbAuth; fbMergeFirst = real.fbMergeFirst; fbDocRef = real.fbDocRef; fbSetMode(savedMode2); fbUser = savedUser;

  /* 切換到 Google：先備份、記得要比對同步代碼那份、同步代碼保留 */
  fbSetCode("mycode1234"); fbSetMode("");
  localStorage.removeItem("fq:sync-merge");
  const n0 = listBackups().length; st.updatedAt = Date.now(); st.mini["2020-01-01"] = true;
  fbSwitchToGoogle(false);
  ok(fbMode() === "google" && fbCode() === "mycode1234" && localStorage.getItem("fq:sync-merge") === "1", "改用 Google：同步代碼暫停但保留，下次連線先比對同步代碼那份");
  ok(listBackups().length >= Math.min(n0 + 1, BACKUP_MAX) && /Google/.test(listBackups()[0].note), "切換前自動備份");

  /* 選單卡片 */
  const card = document.getElementById("cloudsync");
  fbUser = null; renderCloudCard();
  ok(card.querySelector('[data-act="fb-g-in"]') && card.querySelector('[data-act="fb-code-back"]') && !card.querySelector("#fb-code"), "Google 模式但沒登入：顯示登入和改回同步代碼");
  fbUser = {uid:"UID_T", email:"me@example.com"}; renderCloudCard();
  ok(/me@example\.com/.test(card.textContent) && /已暫停/.test(card.textContent) && card.querySelector("#fb-rules").value.includes('"UID_T"') && card.querySelector('[data-act="fb-g-out"]'), "已登入：顯示帳號、同步代碼暫停、填好 UID 的規則、登出");
  fbSetMode(""); renderCloudCard();
  ok(card.querySelector('[data-act="fb-g-on"]') && card.querySelector('[data-act="fb-off"]') && /mycode1234/.test(card.textContent), "同步代碼模式：上面有「用 Google 帳號同步」，同步代碼照舊");
  fbSetCode(""); renderCloudCard();
  ok(card.querySelector('[data-act="fb-g-on"]') && card.querySelector("#fb-code"), "都沒設定：可以選 Google 或輸入同步代碼");

  setSync("google");
  ok(/Google 帳號/.test(document.getElementById("sync-text").textContent), "同步狀態顯示「已同步到 Google 帳號」");
  setSync("badgoogle");
  ok(/users 規則/.test(document.getElementById("sync-text").textContent), "沒加規則時提示要加 users 規則");
  setSync("local");

  localStorage.removeItem("fq:sync-merge");
  fbUser = savedUser; fbSetCode(savedCode); fbSetMode(savedMode);
  st = normalize(JSON.parse(saved)); saveLocal(); render();
  return out;
};
