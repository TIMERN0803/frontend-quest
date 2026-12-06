/* AI 教練唯讀同步的規則（不碰畫面、不碰網路）。要在 daily-core.js 之後、state.js 之前載入。
   存檔欄位 coach：{on, token, co, at}
     on     是否發布教練快照
     token  唯讀金鑰（Firestore 文件 coach/{token} 的 id）。跟同步代碼無關，知道它只能「讀」快照
     co     快照要不要包含公司工作紀錄的文字（預設 false：只放日期和相關任務 id）
     at     最後一次成功發布的時間（ISO）
   金鑰存在存檔裡，會跟著同步代碼同步到其他裝置，所以每台裝置都發布到同一份快照。 */
"use strict";

var COACH_SCHEMA = 1;
var COACH_MAX_BYTES = 60000;   // ChatGPT Actions 的回應大約 100 KB 會被拒絕，留一半空間
var COACH_TOKEN_RE = /^[A-Za-z0-9_-]{32,64}$/;

function coachBlank(){ return {on:false, token:"", co:false, at:""}; }
function coachNormalize(x){
  var c = coachBlank(); if (!x || typeof x !== "object" || Array.isArray(x)) return c;
  c.token = typeof x.token === "string" && COACH_TOKEN_RE.test(x.token) ? x.token : "";
  c.on = x.on === true && !!c.token;
  c.co = x.co === true;
  c.at = typeof x.at === "string" ? x.at.slice(0, 30) : "";
  return c;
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
