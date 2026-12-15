/* AI 教練唯讀同步的規則（不碰畫面、不碰網路）。要在 daily-core.js 之後、state.js 之前載入。
   存檔欄位 coach：{on, token, co, at, html}
     on     是否發布教練快照
     token  唯讀金鑰（Firestore 文件 coach/{token} 的 id）。跟同步代碼無關，知道它只能「讀」快照
     co     快照要不要包含公司工作紀錄的文字（預設 false：只放日期和相關任務 id）
     at     最後一次成功發布的時間（ISO）
     html   給 ChatGPT 讀的 HTML 快照頁服務網址（自己部署的 Cloudflare Worker，例如 https://xxx.workers.dev）。
            只存服務的網址，不含金鑰；完整網址是 {html}/s/{token}
     inbox  AI 收件匣金鑰（Firestore 文件 coachInbox/{inbox} 的 id）。Claude 的每日排程把排好的計畫寫進去，
            網站打開時讀回來，照原本的匯入規則（檢查、自動備份、只更新今天以後）自動匯入。跟唯讀金鑰分開
     inSeen 最後一次匯入的收件匣時間戳（同一份不會匯入兩次）
     aiNote 最後一次 AI 寫回的摘要 {at, text, n, warn, err}：首頁卡片顯示
   金鑰存在存檔裡，會跟著同步代碼同步到其他裝置，所以每台裝置都發布到同一份快照。 */
"use strict";

var COACH_SCHEMA = 1;
var COACH_MAX_BYTES = 60000;   // ChatGPT Actions 的回應大約 100 KB 會被拒絕，留一半空間
var COACH_TOKEN_RE = /^[A-Za-z0-9_-]{32,64}$/;

function coachBlank(){ return {on:false, token:"", co:false, at:"", html:""}; }   // inbox、inSeen、aiNote 只有用到時才存（舊存檔的形狀不變）
var COACH_NOTE_MAX = 600;
function coachNoteNorm(x){
  if (!x || typeof x !== "object" || Array.isArray(x) || typeof x.at !== "string") return null;
  return {at:x.at.slice(0, 30), text:typeof x.text === "string" ? x.text.slice(0, COACH_NOTE_MAX) : "", n:Math.max(0, Math.min(14, +x.n || 0)), warn:Math.max(0, Math.min(99, +x.warn || 0)), err:typeof x.err === "string" ? x.err.slice(0, 200) : ""};
}
/* HTML 快照頁的服務網址：只接受 https 的網域（貼整個 /s/{金鑰} 網址也可以，會只留網域）。不合格回傳空字串 */
function coachHtmlBase(x){
  var s = typeof x === "string" ? x.trim().replace(/[?#].*$/, "").replace(/\/s\/[A-Za-z0-9_-]*\/?$/, "").replace(/\/+$/, "").toLowerCase() : "";
  return /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(s) && s.length <= 200 ? s : "";
}
function coachNormalize(x){
  var c = coachBlank(); if (!x || typeof x !== "object" || Array.isArray(x)) return c;
  c.token = typeof x.token === "string" && COACH_TOKEN_RE.test(x.token) ? x.token : "";
  c.on = x.on === true && !!c.token;
  c.co = x.co === true;
  c.at = typeof x.at === "string" ? x.at.slice(0, 30) : "";
  c.html = coachHtmlBase(x.html);
  if (typeof x.inbox === "string" && COACH_TOKEN_RE.test(x.inbox)) c.inbox = x.inbox;
  if (typeof x.inSeen === "string" && x.inSeen) c.inSeen = x.inSeen.slice(0, 40);
  var an = coachNoteNorm(x.aiNote); if (an) c.aiNote = an;
  return c;
}
/* ISO 時間 → 本地時間「MM/DD HH:MM」（AI 寫的是 UTC，畫面顯示要用自己的時區） */
function coachLocalAt(iso){
  var d = new Date(Date.parse(iso)), p2 = function(n){ return (n < 10 ? "0" : "") + n; };
  return isNaN(d.getTime()) ? String(iso || "").slice(5, 16) : p2(d.getMonth() + 1) + "/" + p2(d.getDate()) + " " + p2(d.getHours()) + ":" + p2(d.getMinutes());
}
/* 讀 Firestore REST 回傳的收件匣文件：{fields:{json:{stringValue}, at:{stringValue}}}。
   回傳 {at, text, report} 或 {err}；text 是給 gptParse 讀的 ```json 區塊，report 是 AI 給你的一段話（可以沒有） */
function coachInboxRead(doc){
  var f = doc && doc.fields, at = f && f.at && f.at.stringValue, json = f && f.json && f.json.stringValue;
  if (typeof at !== "string" || typeof json !== "string" || !at) return {err:"收件匣是空的"};
  var x;
  try { x = JSON.parse(json); } catch(e){ return {at:at, err:"AI 寫回的內容不是正確的 JSON"}; }
  if (!x || typeof x !== "object") return {at:at, err:"AI 寫回的內容格式不對"};
  var report = typeof x.report === "string" ? x.report.trim().slice(0, COACH_NOTE_MAX) : "";
  return {at:at.slice(0, 40), source:planSource(f.by && f.by.stringValue), text:"```json\n" + json + "\n```", report:report};
}
/* 192 位元的亂數，base64url（32 個字）。rand(n) 回傳 n 個 0–255 的數字；預設用 crypto */
function coachNewToken(rand){
  rand = rand || function(n){ var a = new Uint8Array(n); crypto.getRandomValues(a); return Array.prototype.slice.call(a); };
  var b = rand(24), abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", s = "";
  for (var i = 0; i < 24; i += 3){
    var n = (b[i] << 16) | (b[i + 1] << 8) | b[i + 2];
    s += abc[(n >> 18) & 63] + abc[(n >> 12) & 63] + abc[(n >> 6) & 63] + abc[n & 63];
  }
  return s;
}
/* 快照裡的自由文字：過長截斷，看起來像網址、Email、長數字、程式碼、密碼的整段拿掉 */
function coachText(t, n){
  t = typeof t === "string" ? t.trim().slice(0, n || 200) : "";
  return t && !privacyIssues(t).length ? t : "";
}
/* 最後一道防線：整份快照的字串裡不能出現這些東西（網址、Email、同步代碼、金鑰）。回傳找到的問題 */
function coachLeaks(json, secrets){
  var out = [];
  if (/https?:\/\//i.test(json)) out.push("網址");
  if (/[\w.+-]+@[\w-]+\.[\w.-]+/.test(json)) out.push("Email");
  (secrets || []).forEach(function(s){ if (s && s.length >= 8 && json.indexOf(s) >= 0) out.push("密鑰"); });
  return out;
}
