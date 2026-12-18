/* 程式實作：每個任務的自動檢查規則（WORK）、模擬 Git 終端機、請 Claude 導師給回饋。 */
"use strict";

/* ---------- Workbench: do the task in-site, auto-check, optional Claude feedback ---------- */
function hasText(el){ return !!el && el.textContent.trim().length > 0; }
function cssOf(doc){
  var t = "";
  Array.prototype.forEach.call(doc.querySelectorAll("style"), function(s){ t += s.textContent + "\n"; });
  return t;
}
var GENERIC_ALT = ["圖片","图片","image","img","photo","照片","picture","pic"];
var WORK = {
  d1:{ start:"<!-- 在這裡寫你的程式碼，可即時預覽 -->\n", checks:[
    {t:"有一個 `<h1>` 標題", ok:function(d){ return !!d.querySelector("h1"); }, hint:"試著輸入 `<h1>` 開頭的標題。"},
    {t:"`<h1>` 裡面有文字", ok:function(d){ return hasText(d.querySelector("h1")); }, hint:"開始標籤和結束標籤中間要放文字。"},
    {t:"有寫結束標籤 `</h1>`", ok:function(d, src){ return /<\/h1\s*>/i.test(src); }, hint:"結束標籤要在名稱前加斜線 `/`。"}
  ]},
  d2:{ start:"<h1>我的學習網站</h1>\n\n<!-- 在下面加上段落、清單和連結 -->\n", checks:[
    {t:"有一段 `<p>`，裡面有文字", ok:function(d){ return Array.prototype.some.call(d.querySelectorAll("p"), hasText); }, hint:"用 `<p>` 寫一段自我介紹。"},
    {t:"有一個 `<ul>` 清單", ok:function(d){ return !!d.querySelector("ul"); }, hint:"清單外層要用 `<ul>` 包起來。"},
    {t:"清單裡至少有 2 個 `<li>`", ok:function(d){ return d.querySelectorAll("ul > li").length >= 2; }, hint:"每個項目都用 `<li>`，而且要放在 `<ul>` 裡面。"},
    {t:"有一個 `<a>` 連結，而且寫了 `href`", ok:function(d){ return Array.prototype.some.call(d.querySelectorAll("a[href]"), function(a){ return a.getAttribute("href").trim().length > 0; }); }, hint:"連結的網址寫在 `href=\"...\"` 裡。"},
    {t:"連結有顯示的文字", ok:function(d){ return Array.prototype.some.call(d.querySelectorAll("a"), hasText); }, hint:"`<a>` 和 `</a>` 中間要放使用者看得到的文字。"}
  ]},
  d3:{ start:"<h2>我最喜歡的東西</h2>\n\n<!-- 用 <img> 放一張圖片 -->\n", checks:[
    {t:"有一個 `<img>`", ok:function(d){ return !!d.querySelector("img"); }, hint:"圖片標籤是 `<img>`，它沒有結束標籤。"},
    {t:"`<img>` 有寫 `src`", ok:function(d){ var i = d.querySelector("img"); return !!i && (i.getAttribute("src")||"").trim().length > 0; }, hint:"`src` 是圖片的網址或檔名。"},
    {t:"`alt` 有描述圖片的內容", ok:function(d){ var i = d.querySelector("img"); var a = i ? (i.getAttribute("alt")||"").trim() : ""; return a.length >= 2 && GENERIC_ALT.indexOf(a.toLowerCase()) < 0; }, hint:"alt 要描述圖片裡有什麼，例如「一隻在睡覺的橘貓」，不要只寫「圖片」。"}
  ]},
  d4:{ start:"<style>\n  /* 在這裡寫 CSS */\n</style>\n<h1>我的學習網站</h1>\n", checks:[
    {t:"有 `<h1>` 標題", ok:function(d){ return !!d.querySelector("h1"); }, hint:"頁面上要有一個 `<h1>`。"},
    {t:"用 `<style>` 寫了 CSS", ok:function(d){ return cssOf(d).replace(/\/\*[\s\S]*?\*\//g,"").trim().length > 0; }, hint:"CSS 寫在 `<style>` 和 `</style>` 中間。"},
    {t:"幫 `h1` 設定了 `color`", ok:function(d){ return /(^|[\s,}])h1[^{]*\{[^}]*\bcolor\s*:\s*[^;}\s]/i.test(cssOf(d)) || /color\s*:/i.test((d.querySelector("h1")||{getAttribute:function(){return "";}}).getAttribute("style")||""); }, hint:"格式是 `h1 { color: 顏色; }`。"},
    {t:"大括號有成對", ok:function(d){ var c = cssOf(d); return (c.match(/\{/g)||[]).length === (c.match(/\}/g)||[]).length; }, hint:"每個 `{` 都要有一個 `}`。"}
  ]},
  d6:{ mode:"text", start:"這週學會：\n卡住的地方：\n下週想做：\n", checks:[
    {t:"寫了「這週學會」", ok:function(d, src){ return /這週學會[：:]\s*\S{2,}/.test(src); }, hint:"在「這週學會：」後面寫下至少一件事。"},
    {t:"寫了「卡住的地方」", ok:function(d, src){ return /卡住的地方[：:]\s*\S{2,}/.test(src); }, hint:"沒有卡住也可以寫「沒有，但 ___ 還不太熟」。"},
    {t:"寫了「下週想做」", ok:function(d, src){ return /下週想做[：:]\s*\S{2,}/.test(src); }, hint:"寫一個下週想完成的小目標。"}
  ]},
  "boss-lv0":{ start:"<!-- 階段挑戰：不看教學，做出你的自我介紹頁 -->\n", checks:[
    {t:"有標題 `<h1>`，而且有文字", ok:function(d){ return hasText(d.querySelector("h1")); }, hint:"頁面最上方放一個大標題。"},
    {t:"有一段自我介紹 `<p>`", ok:function(d){ return Array.prototype.some.call(d.querySelectorAll("p"), hasText); }, hint:"用段落介紹你自己。"},
    {t:"有一個清單（`<ul>` 或 `<ol>`），至少 2 項", ok:function(d){ return d.querySelectorAll("ul > li, ol > li").length >= 2; }, hint:"例如列出你的興趣。"},
    {t:"有一張圖片，`alt` 有描述內容", ok:function(d){ var i = d.querySelector("img"); var a = i ? (i.getAttribute("alt")||"").trim() : ""; return !!i && a.length >= 2 && GENERIC_ALT.indexOf(a.toLowerCase()) < 0; }, hint:"記得 alt 要描述圖片。"},
    {t:"用 CSS 改了至少一個顏色", ok:function(d){ return /color\s*:\s*[^;}\s]/i.test(cssOf(d)) || !!d.querySelector('[style*="color"]'); }, hint:"在 `<style>` 裡用 `color` 或 `background-color`。"}
  ]},
  h3:{ start:"<!-- 用語意標籤整理你的自我介紹頁 -->\n", checks:[
    {t:"有 `<header>` 頁首", ok:function(d){ return !!d.querySelector("header"); }, hint:"網站名稱或大標題放在 `<header>` 裡。"},
    {t:"有 `<main>`，而且只有一個", ok:function(d){ return d.querySelectorAll("main").length === 1; }, hint:"主要內容放在唯一的 `<main>` 裡。"},
    {t:"`<main>` 裡至少有一個 `<section>`", ok:function(d){ return !!d.querySelector("main section"); }, hint:"用 `<section>` 分出主題區塊，放在 `<main>` 裡面。"},
    {t:"有 `<footer>` 頁尾", ok:function(d){ return !!d.querySelector("footer"); }, hint:"版權或聯絡方式放在 `<footer>`。"}
  ]},
  h4:{ start:"<table border=\"1\">\n  <!-- 我的每週學習時間表 -->\n</table>\n", checks:[
    {t:"有一個 `<table>`", ok:function(d){ return !!d.querySelector("table"); }, hint:"表格最外層是 `<table>`。"},
    {t:"有表頭 `<th>`", ok:function(d){ return !!d.querySelector("table th"); }, hint:"第一列用 `<th>` 寫欄位名稱。"},
    {t:"至少 3 列（`<tr>`）", ok:function(d){ return d.querySelectorAll("table tr").length >= 3; }, hint:"每一列都是一個 `<tr>`。"},
    {t:"每一列至少 3 格", ok:function(d){ var rows = d.querySelectorAll("table tr"); return rows.length > 0 && Array.prototype.every.call(rows, function(r){ return r.querySelectorAll("th, td").length >= 3; }); }, hint:"每個 `<tr>` 裡要有 3 個以上的 `<th>` 或 `<td>`。"}
  ]},
  h5:{ start:"<form>\n  <!-- 姓名、Email、送出按鈕 -->\n</form>\n", checks:[
    {t:"有一個 `<form>`", ok:function(d){ return !!d.querySelector("form"); }, hint:"欄位都要放在 `<form>` 裡。"},
    {t:"有姓名欄位（`type=\"text\"`）", ok:function(d){ return !!d.querySelector('form input[type="text"], form input:not([type])'); }, hint:"`<input type=\"text\">`。"},
    {t:"有 Email 欄位（`type=\"email\"`）", ok:function(d){ return !!d.querySelector('form input[type="email"]'); }, hint:"`<input type=\"email\">` 會幫忙檢查格式。"},
    {t:"有送出按鈕", ok:function(d){ return !!d.querySelector('form button, form input[type="submit"]'); }, hint:"`<button type=\"submit\">送出</button>`。"},
    {t:"每個輸入欄位都有 `<label>`", ok:function(d){
      var ins = d.querySelectorAll('form input:not([type="submit"]):not([type="hidden"]):not([type="button"])');
      return ins.length > 0 && Array.prototype.every.call(ins, function(inp){
        if (inp.closest("label")) return true;
        var id = inp.getAttribute("id"); if (!id) return false;
        return Array.prototype.some.call(d.querySelectorAll("label[for]"), function(l){ return l.getAttribute("for") === id; });
      }); }, hint:"`<label for=\"xxx\">` 的 for 要和 input 的 `id=\"xxx\"` 一樣。"}
  ]}
};
/* 檢查的種類：格式（寫法、欄位有沒有填）、行為（真的跑起來看結果）、理解（自己的話、答對推理題）、實務（真實環境的輸出，Mentor 抽查） */
var CHECK_KINDS = {format:"格式", behavior:"行為", explain:"理解", real:"實務"};
function checkKind(w, c){
  if (c.kind) return c.kind;
  if (w.kind) return w.kind;
  return w.mode === "text" ? "format" : "behavior";
}
/* 文字題防抄：提示裡「例如：……」的範例句，整句出現在答案裡就不算 */
function copiedHint(w, src){
  var start = w.start || "", body = String(src);
  var ex = [];
  (w.checks || []).forEach(function(c){
    if (typeof c.hint !== "string") return;
    var m = /例如[：:]\s*([^。]{8,})/.exec(c.hint.replace(/`/g, ""));
    if (m) ex.push(m[1].replace(/[「」"]/g, "").trim());
  });
  for (var i = 0; i < ex.length; i++){
    var e = ex[i];
    if (e.length >= 8 && body.indexOf(e) >= 0 && start.indexOf(e) < 0) return e.slice(0, 40);
  }
  return "";
}
function bossWorkKey(i){ return "boss-" + STAGES[i].id; }
function runChecks(key, src){
  var w = WORK[key]; if (!w) return [];
  var subject, live = null, hosts = [];
  function at(W){
    var h = document.createElement("div");
    h.style.cssText = "position:absolute;left:-99999px;top:0;width:" + W + "px;visibility:hidden";
    document.body.appendChild(h); hosts.push(h);
    var r = h.attachShadow({mode:"open"});
    r.innerHTML = '<style>:host{display:block}.pv{all:initial;display:block;box-sizing:border-box;width:' + W + 'px;font-family:system-ui,sans-serif;color:#1a1a1a;background:#fff;padding:14px 16px;line-height:1.5;font-size:16px}' + (w.tokens ? DS_TOKENS : "") + '</style><div class="pv">' + prepSrc(src, W) + '</div>';
    if (w.tw) twInject(r, W);
    return r;
  }
  if (w.mode === "terminal") subject = termReplay(key, src.split("\n"));
  else subject = new DOMParser().parseFromString(w.mode === "text" ? "" : src, "text/html");
  if (w.live) live = at(w.liveWidth || 600);
  var res = w.checks.map(function(c){
    var ok = false, hint = c.hint;
    try { ok = !!c.ok(subject, src, live, at); } catch(e){ ok = false; }
    if (typeof hint === "function"){ try { hint = hint(subject, src, live); } catch(e){ hint = ""; } }   // 提示可以是函式，依目前的程式碼給更具體的提示
    return {t:c.t, hint:hint, ok:ok, kind:checkKind(w, c)};
  });
  if (w.mode === "text" && w.noCopy !== false){
    var copied = copiedHint(w, src);
    res.push({t:"答案是自己寫的，不是照抄提示裡的範例", hint: copied ? "這一句跟提示的範例一模一樣：「" + copied + "」。請用自己的話重寫。" : "", ok:!copied, kind:"explain"});
  }
  hosts.forEach(function(h){ h.remove(); });
  return res;
}
/* Vue 題目的檢查是非同步的：每個檢查拿到一個 T，用 T.render({props, slots}) 在畫面外掛載元件來測試 */
function computeChecks(key, src){
  var w = WORK[key];
  if (w.mode !== "vue" && w.mode !== "story") return Promise.resolve(runChecks(key, src));
  var base = {tw: w.tw, tokens: w.tokens, files: w.files, story: w.mode === "story", entry: w.entry, props: w.previewProps, slots: w.previewSlots};
  if (w.mode === "story"){ base.files = Object.assign({}, w.files); base.files[w.entry] = src; }
  var T = { src: src, render: function(o){ return vueTest(w.mode === "story" ? "" : src, Object.assign({}, base, o || {})); } };
  var first = T.render();
  return first.then(function(a){
    var compiled = !a.error;
    return w.checks.reduce(function(chain, c){
      return chain.then(function(out){
        var kd = checkKind(w, c);
        if (!compiled && !c.always){ out.push({t:c.t, hint: c.hint, ok:false, kind:kd}); return out; }
        return Promise.resolve().then(function(){ return c.ok(a, T, src); }).then(function(ok){ out.push({t:c.t, hint:c.hint, ok:!!ok, kind:kd}); return out; },
          function(){ out.push({t:c.t, hint:c.hint, ok:false, kind:kd}); return out; });
      });
    }, Promise.resolve([])).then(function(out){
      a.done();
      if (!compiled) out.unshift({t:"程式碼可以正常編譯", hint:"預覽區有紅色的錯誤訊息，先照著它修好。" + esc(friendlyVueError(a.error)).slice(0, 120), ok:false, kind:"behavior"});
      return out;
    });
  });
}
function workSource(){
  if (!workOpen) return "";
  if (WORK[workOpen].mode === "terminal") return termHist.join("\n");
  var ta = document.getElementById("work-code"); return ta ? ta.value : "";
}
/* ---------- More in-site exercises ---------- */
var D5_HTML = '<h1 id="title">我的學習筆記</h1>\n<p class="note">重點：HTML 管內容</p>\n<p>這是一段普通的段落</p>\n<p class="note">重點：CSS 管外觀</p>\n<ul>\n  <li>標題</li>\n  <li>段落</li>\n</ul>';
WORK.d5 = { live:true, start:"<style>\n  /* 在這裡寫三條 CSS 規則，不要修改下面的 HTML */\n\n</style>\n" + D5_HTML + "\n", checks:[
  {t:"用 class 選擇器 `.note` 寫了一條規則", ok:function(d){ return /\.note\s*(\{|,)/.test(cssOf(d)); }, hint:"class 選擇器前面要加點：`.note { ... }`。"},
  {t:"兩段 `.note` 都變成藍綠色（`teal`）", ok:function(d, src, live){ var ns = live.querySelectorAll(".note"); return ns.length === 2 && Array.prototype.every.call(ns, function(n){ return getComputedStyle(n).color === "rgb(0, 128, 128)"; }); }, hint:"在 `.note` 規則裡寫 `color: teal;`。"},
  {t:"普通段落沒有被選到", ok:function(d, src, live){ var p = live.querySelector("p:not(.note)"); return !!p && getComputedStyle(p).color !== "rgb(0, 128, 128)"; }, hint:"不要用 `p { }` 把全部段落都改掉，只選有 class 的那兩段。"},
  {t:"用 id 選擇器 `#title` 改了標題顏色", ok:function(d, src, live){ var h = live.querySelector("#title"); return /#title\s*(\{|,)/.test(cssOf(d)) && !!h && getComputedStyle(h).color !== "rgb(26, 26, 26)"; }, hint:"id 選擇器前面加井字號：`#title { color: ...; }`。"},
  {t:"用後代選擇器 `ul li` 讓清單變粗體", ok:function(d, src, live){ var li = live.querySelector("ul li"); return /ul\s+li\s*(\{|,)/.test(cssOf(d)) && !!li && parseInt(getComputedStyle(li).fontWeight, 10) >= 600; }, hint:"`ul li { font-weight: bold; }`，ul 和 li 中間要空一格。"},
  {t:"沒有修改原本的 HTML", ok:function(d){ return d.querySelectorAll("p.note").length === 2 && !!d.querySelector("h1#title") && d.querySelectorAll("ul > li").length === 2 && !d.querySelector("[style]"); }, hint:"練習的是選擇器，所以 HTML 保持原樣，也不要用 style 屬性。"}
]};
/* 文件骨架不用背：起始內容就是 VS Code 打「! + Tab」自動產生的骨架，任務是把它改成自己的網頁 */
var VSCODE_SKELETON = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n  <title>Document</title>\n</head>\n<body>\n\n</body>\n</html>\n";
WORK.h1 = { draftVer:2, start:VSCODE_SKELETON, checks:[
  {t:"把語言改成繁體中文：`lang=\"zh-Hant\"`", ok:function(d, src){ return /<html[^>]*\blang\s*=\s*["']zh-(hant|tw)["']/i.test(src); },
   hint:"第二行的 `lang=\"en\"` 是英文，把 en 改成 zh-Hant。"},
  {t:"把分頁名稱改成你自己的", ok:function(d, src){ var h = skHead(src); var m = h && /<title>([^<]*)<\/title>/i.exec(h); return !!m && m[1].trim().length > 0 && m[1].trim() !== "Document"; },
   hint:"找到 `<title>Document</title>`，把 Document 改成你的網站名稱。title 在 head（信封）裡。"},
  {t:"在 body 裡寫一個 `<h1>` 標題", ok:function(d, src){ var b = skBody(src); return b !== null && /<h1[^>]*>\s*\S[\s\S]*?<\/h1>/i.test(b); },
   hint:"畫面上的內容要寫在 `<body>` 和 `</body>` 中間的空行，例如 `<h1>小明的網站</h1>`。"},
  {t:"在 body 裡寫一段 `<p>` 介紹", ok:function(d, src){ var b = skBody(src); return b !== null && /<p[^>]*>\s*\S[\s\S]*?<\/p>/i.test(b); },
   hint:"在標題下面加一行 `<p>…</p>`。"},
  {t:"骨架的其他部分都還在", ok:function(d, src){ return /^\s*<!doctype html>/i.test(src) && /<meta[^>]*charset\s*=\s*["']?utf-8/i.test(src) && skHead(src) !== null && skBody(src) !== null && /<\/html>/i.test(src); },
   hint:"有一部分骨架被刪掉了。按「還原起始內容」重來，只改需要改的地方就好。"}
]};
/* 開發者工具尋寶：密語放在「看得到的寶箱」上，在寶箱上按右鍵 → 檢查，開發者工具就會直接跳到那一行 */
WORK.h2 = { mode:"text", draftVer:2,
  preview:'<style>\n  :root { --color-treasure: #c8873a; }\n  .chest { display: inline-block; padding: 14px 20px; background: var(--color-treasure); color: #fff; border: 4px solid #5a3a12; font-weight: 700; font-size: 18px; }\n</style>\n<h3>寶藏地圖</h3>\n<p>密語不在畫面上，而是寫在寶箱的程式碼裡。</p>\n<div class="chest" data-secret="OWL-7319">寶箱：在我身上按右鍵 → 檢查</div>',
  howto:[
    "這一題要用電腦做（手機沒有開發者工具）。",
    "在右邊預覽裡的 **寶箱** 上按 **滑鼠右鍵**，選 **「檢查」**（英文是 Inspect）。Mac 的觸控板是兩指一起按。",
    "開發者工具會打開，而且 **自動跳到寶箱那一行**，那一行會被反白。",
    "在反白的那一行裡找 `data-secret=\"…\"`，引號裡面就是密語，把它寫在下面。",
    "再用同樣的方法，在 **「寶藏地圖」** 這幾個字上按右鍵 → 檢查，看反白那一行開頭是哪個標籤。",
    "回到寶箱那一行，看開發者工具的 **Styles** 面板（樣式）：找到 `.chest` 的 `background`，`var( )` 括號裡、`--` 開頭的名字就是 token。查公司 DS 元件用了哪個 token，也是這樣查。"
  ],
  start:"密語：\n標題標籤：\n寶箱顏色 token：\n", checks:[
  {t:"找到寶箱上的密語", ok:function(d, src){ return /密語[：:]\s*OWL-?7319/i.test(src); }, hint:"在寶箱上按右鍵 → 檢查，反白的那一行裡有 `data-secret=\"…\"`，密語是引號裡面那串英文和數字。"},
  {t:"說出標題用的是哪個標籤", ok:function(d, src){ return /標題標籤[：:]\s*<?\s*h3\s*>?/i.test(src); }, hint:"在「寶藏地圖」上按右鍵 → 檢查，反白那一行開頭的 `<` 後面就是標籤名稱，例如 h1、h2……"},
  {t:"找出寶箱背景色用的 token", ok:function(d, src){ return /寶箱顏色 token[：:]\s*`?(var\(\s*)?--color-treasure\b/i.test(src); }, hint:"選取寶箱後看 Styles 面板，`.chest` 的 `background: var(--…)`，把 `--` 開頭的名字抄下來。"}
]};
WORK.h6 = { mode:"terminal", scenario:{inited:false, remote:false, commits:0, files:{"index.html":"new"}}, checks:[
  {t:"用 `git init` 建立 repository", ok:function(s){ return s.inited; }, hint:"第一步輸入 `git init`。"},
  {t:"在 main 上至少 commit 2 次", ok:function(s){ return s.commits.filter(function(c){ return c.branch === "main" && !c.merge; }).length >= 2; }, hint:"`git add .` → `git commit -m \"說明\"`；要再 commit 一次，先用 `edit` 假裝改了檔案。"},
  {t:"開了一個新分支並切換過去", ok:function(s){ return Object.keys(s.branches).some(function(b){ return b !== "main"; }) && s.switched; }, hint:"`git switch -c 分支名稱`，或 `git branch 名稱` 再 `git switch 名稱`。"},
  {t:"在新分支上 commit 至少 1 次", ok:function(s){ return s.commits.some(function(c){ return c.branch !== "main" && !c.merge; }); }, hint:"切到分支後，`edit` → `git add .` → `git commit -m \"...\"`。"},
  {t:"切回 main，把分支合併回來", ok:function(s){ return s.commits.some(function(c){ return c.merge && c.branch === "main"; }); }, hint:"`git switch main`，再 `git merge 分支名稱`。"}
]};
var FEATURE_SCN = {inited:true, remote:true, protectMain:true, commits:2, files:{"src/DsButton.vue":"clean", "src/DsButton.stories.js":"clean"}};
function branchPushed(s){ return Object.keys(s.pushedBranches || {}).filter(function(b){ return b !== "main"; }); }
WORK.h7 = { mode:"terminal", scenario:FEATURE_SCN, checks:[
  {t:"開一個新分支並切換過去", ok:function(s){ return s.head !== "main" || Object.keys(s.branches).length > 1; }, hint:"`git switch -c feature/button-size`。"},
  {t:"在新分支上改檔案、add、commit（說明寫清楚）", ok:function(s){ return s.commits.some(function(c){ return c.user && c.goodMsg && c.branch !== "main"; }); }, hint:"`edit` → `git add .` → `git commit -m \"按鈕新增 sm 尺寸\"`。"},
  {t:"把這個分支 push 上去", ok:function(s){ return branchPushed(s).length > 0; }, hint:"`git push -u origin 分支名稱`。直接 push main 會被擋下來。"}
]};
WORK["boss-lv5"] = { mode:"terminal", scenario:FEATURE_SCN, checks:[
  {t:"分支名稱用 `feature/` 開頭", ok:function(s){ return Object.keys(s.branches).some(function(b){ return /^feature\/[\w.-]+$/.test(b); }); }, hint:"例如 `git switch -c feature/badge-color`。"},
  {t:"在分支上 commit，說明寫清楚做了什麼", ok:function(s){ return s.commits.some(function(c){ return c.user && c.goodMsg && /^feature\//.test(c.branch); }); }, hint:"`edit` → `git add .` → `git commit -m \"Badge 新增 danger 顏色\"`。"},
  {t:"改兩個檔案（元件和它的 story 都要改）", ok:function(s){ return s.touched && Object.keys(s.touched).length >= 2; }, hint:"`edit src/DsButton.vue` 和 `edit src/DsButton.stories.js`，改元件時通常也要更新 story。"},
  {t:"把 feature 分支 push 上去，而且沒有留下沒存檔的修改", ok:function(s){ return branchPushed(s).some(function(b){ return /^feature\//.test(b) && s.pushedBranches[b] === s.commits.filter(function(c){ return c.branch === b && !c.merge; }).length; }) && !Object.keys(s.files).some(function(f){ return s.files[f] !== "clean"; }); }, hint:"最後一次 commit 之後要再 push 一次；`git status` 應該顯示 working tree clean。"}
]};
WORK.h8 = { start:"<!-- 綜合練習：我的相簿頁 -->\n", checks:[
  {t:"有 `<h1>` 和至少一個 `<h2>`", ok:function(d){ return hasText(d.querySelector("h1")) && hasText(d.querySelector("h2")); }, hint:"大標題用 h1，區塊標題用 h2。"},
  {t:"有一段介紹 `<p>`", ok:function(d){ return Array.prototype.some.call(d.querySelectorAll("p"), hasText); }, hint:"用段落寫一段介紹。"},
  {t:"有一張圖片，alt 有描述內容", ok:function(d){ var i = d.querySelector("img"); var a = i ? (i.getAttribute("alt")||"").trim() : ""; return a.length >= 2 && GENERIC_ALT.indexOf(a.toLowerCase()) < 0; }, hint:"記得寫 alt。"},
  {t:"有一個連結 `<a href>`", ok:function(d){ return Array.prototype.some.call(d.querySelectorAll("a[href]"), function(a){ return a.getAttribute("href").trim() && hasText(a); }); }, hint:"連結要有 href 和顯示文字。"},
  {t:"有無序清單 `<ul>` 和有序清單 `<ol>`，各至少 2 項", ok:function(d){ return d.querySelectorAll("ul > li").length >= 2 && d.querySelectorAll("ol > li").length >= 2; }, hint:"例如「喜歡的東西」用 ul，「排行榜」用 ol。"},
  {t:"有一個表單：輸入框有 label，還有送出按鈕", ok:function(d){
    var f = d.querySelector("form"); if (!f) return false;
    var ins = f.querySelectorAll('input:not([type="submit"]):not([type="hidden"]):not([type="button"])');
    var labeled = ins.length > 0 && Array.prototype.every.call(ins, function(inp){ if (inp.closest("label")) return true; var id = inp.getAttribute("id"); return !!id && Array.prototype.some.call(d.querySelectorAll("label[for]"), function(l){ return l.getAttribute("for") === id; }); });
    return labeled && !!f.querySelector('button, input[type="submit"]'); }, hint:"`<label for>` 對應 input 的 id，再加一個送出按鈕。"}
]};
WORK["boss-lv1"] = { start:"<!-- 階段挑戰：不看教學，做出你最愛的食譜（或電影）介紹頁 -->\n", checks:[
  {t:"用 `<header>`、`<main>`、`<footer>` 分出區塊", ok:function(d){ return !!d.querySelector("header") && d.querySelectorAll("main").length === 1 && !!d.querySelector("footer"); }, hint:"頁首、主要內容、頁尾。"},
  {t:"至少有一個 `<section>`", ok:function(d){ return !!d.querySelector("section"); }, hint:"例如「材料」、「步驟」各一個 section。"},
  {t:"有清單（ul 或 ol），至少 2 項", ok:function(d){ return d.querySelectorAll("ul > li, ol > li").length >= 2; }, hint:"材料清單或步驟清單。"},
  {t:"有表格，含表頭 `<th>`", ok:function(d){ return !!d.querySelector("table th"); }, hint:"例如營養成分或評分表。"},
  {t:"有圖片，alt 有描述內容", ok:function(d){ var i = d.querySelector("img"); var a = i ? (i.getAttribute("alt")||"").trim() : ""; return a.length >= 2 && GENERIC_ALT.indexOf(a.toLowerCase()) < 0; }, hint:"記得 alt。"},
  {t:"有一個連結 `<a href>`", ok:function(d){ return !!d.querySelector("a[href]"); }, hint:"例如連到食譜來源或電影介紹。"}
]};

/* ---------- Git terminal simulator ---------- */
var GENERIC_MSG = ["update","updates","aaa","test","fix","commit","asdf","改了","修改","更新","123"];
function termNew(scn){
  var s = {inited:scn.inited, remote:scn.remote, files:JSON.parse(JSON.stringify(scn.files)), staged:{}, commits:[], branches:{}, head:"main", pushed:0, everAdded:false, switched:false, n:0, out:[]};
  if (scn.inited){ s.branches.main = null; }
  for (var i=0;i<scn.commits;i++){ s.n++; var id = hashId(s.n); s.commits.push({id:id, msg:"初始版本", branch:"main"}); s.branches.main = id; }
  if (scn.remote) s.pushed = s.commits.length;
  if (scn.remoteUrl) s.remoteUrl = scn.remoteUrl;
  if (scn.protectMain) s.protectMain = true;
  return s;
}
function hashId(n){ return ((n * 2654435761) >>> 0).toString(16).slice(0,7); }
function termRun(s, line){
  var say = function(t, k){ s.out.push({k:k||"out", t:t}); };
  line = line.trim(); if (!line) return;
  s.out.push({k:"cmd", t:line});
  var m;
  if (line === "help"){ say("可以用的指令：\n  git init / git status / git add . / git commit -m \"說明\"\n  git branch / git branch 名稱 / git switch 名稱 / git switch -c 名稱 / git checkout -b 名稱\n  git merge 名稱 / git log / git push\n  ls（看檔案）/ edit（假裝修改並存檔第一個檔案）/ edit 檔名 / clear"); return; }
  if (line === "clear"){ s.out = []; return; }
  if (line === "ls"){ say(Object.keys(s.files).join("  ")); return; }
  if (/^(edit|touch)(\s+\S+)?$/.test(line)){ var f = (line.split(/\s+/)[1]) || Object.keys(s.files)[0] || "index.html"; s.files[f] = s.files[f] === "new" ? "new" : (s.files[f] ? "modified" : "new"); s.touched = s.touched || {}; s.touched[f] = true; say("（你在編輯器裡修改了 "+f+" 並存檔）"); return; }
  if (!/^git(\s|$)/.test(line)){ say("找不到指令："+line+"。輸入 help 看可以用的指令。", "err"); return; }
  if (line === "git init"){ if (s.inited){ say("這裡已經是 Git 專案了。"); return; } s.inited = true; s.branches.main = null; say("Initialized empty Git repository（建立好 Git 專案了，目前在 main 分支）"); return; }
  if (!s.inited){ say("fatal: not a git repository（這裡還不是 Git 專案，先輸入 git init）", "err"); return; }
  var changed = Object.keys(s.files).filter(function(f){ return s.files[f] !== "clean" && !s.staged[f]; });
  if (line === "git status"){
    var stg = Object.keys(s.staged);
    say("On branch "+s.head+"\n"+(stg.length ? "準備 commit 的檔案：\n  "+stg.join("\n  ")+"\n" : "")+(changed.length ? "改過但還沒 add 的檔案：\n  "+changed.join("\n  ") : (stg.length ? "" : "nothing to commit, working tree clean（沒有需要存檔的變更）")));
    return;
  }
  if ((m = /^git add\s+(.+)$/.exec(line))){
    var target = m[1].trim(), list = target === "." || target === "-A" || target === "--all" ? changed : changed.filter(function(f){ return f === target; });
    if (target !== "." && target !== "-A" && target !== "--all" && !s.files[target]){ say("fatal: pathspec '"+target+"' did not match any files（找不到這個檔案）", "err"); return; }
    list.forEach(function(f){ s.staged[f] = true; });
    if (list.length){ s.everAdded = true; say("（"+list.join("、")+" 放進準備區了）"); } else say("沒有需要 add 的變更。先用 edit 修改檔案。");
    return;
  }
  if (/^git commit\s*$/.test(line)){ say("請用 -m 加上說明，例如：git commit -m \"新增自我介紹頁\"", "err"); return; }
  if ((m = /^git commit\s+-m\s+["'“「](.+?)["'”」]\s*$/.exec(line))){
    var stg2 = Object.keys(s.staged);
    if (!stg2.length){ say("nothing to commit（準備區是空的，先 git add）", "err"); return; }
    s.n++; var id = hashId(s.n), msg = m[1].trim();
    var good = msg.length >= 4 && GENERIC_MSG.indexOf(msg.toLowerCase()) < 0;
    s.commits.push({id:id, msg:msg, branch:s.head, user:true, goodMsg:good});
    s.branches[s.head] = id;
    stg2.forEach(function(f){ s.files[f] = "clean"; }); s.staged = {};
    say("["+s.head+" "+id+"] "+msg+"\n （存檔完成）"+(good ? "" : "\n小提醒：說明最好寫清楚做了什麼，例如「新增聯絡表單」。"));
    return;
  }
  if (line === "git branch"){ say(Object.keys(s.branches).map(function(b){ return (b === s.head ? "* " : "  ") + b; }).join("\n")); return; }
  if ((m = /^git branch\s+(\S+)$/.exec(line))){
    if (!s.commits.length){ say("至少要先 commit 一次，才能開分支。", "err"); return; }
    if (s.branches.hasOwnProperty(m[1])){ say("分支 "+m[1]+" 已經存在。", "err"); return; }
    s.branches[m[1]] = s.branches[s.head]; say("（建立分支 "+m[1]+"，還沒切換過去）"); return;
  }
  if ((m = /^git (?:switch -c|checkout -b)\s+(\S+)$/.exec(line))){
    if (!s.commits.length){ say("至少要先 commit 一次，才能開分支。", "err"); return; }
    if (s.branches.hasOwnProperty(m[1])){ say("分支 "+m[1]+" 已經存在。", "err"); return; }
    s.branches[m[1]] = s.branches[s.head]; s.head = m[1]; s.switched = true; say("Switched to a new branch '"+m[1]+"'（開了新分支並切換過去）"); return;
  }
  if ((m = /^git (?:switch|checkout)\s+(\S+)$/.exec(line))){
    if (!s.branches.hasOwnProperty(m[1])){ say("找不到分支 "+m[1]+"。用 git branch 看有哪些分支。", "err"); return; }
    s.head = m[1]; if (m[1] !== "main") s.switched = true; say("Switched to branch '"+m[1]+"'"); return;
  }
  if ((m = /^git merge\s+(\S+)$/.exec(line))){
    if (!s.branches.hasOwnProperty(m[1])){ say("找不到分支 "+m[1]+"。", "err"); return; }
    if (m[1] === s.head){ say("不能把分支合併到自己身上。先切到 main。", "err"); return; }
    var has = s.commits.some(function(c){ return c.branch === m[1] && !c.merge; });
    if (!has){ say("Already up to date（"+m[1]+" 沒有新的 commit 可以合併）"); return; }
    s.n++; var mid = hashId(s.n);
    s.commits.push({id:mid, msg:"Merge branch '"+m[1]+"'", branch:s.head, merge:m[1]}); s.branches[s.head] = mid;
    say("Merge made by the 'ort' strategy.（把 "+m[1]+" 的修改合併進 "+s.head+" 了）"); return;
  }
  if (line === "git log" || line === "git log --oneline"){
    if (!s.commits.length){ say("還沒有任何 commit。"); return; }
    say(s.commits.slice().reverse().map(function(c){ return c.id+" ("+c.branch+") "+c.msg; }).join("\n")); return;
  }
  if (line === "git remote -v"){ say(s.remote ? "origin  https://github.com/you/my-first-site.git" : "（還沒有設定遠端）"); return; }
  if ((m = /^git push(\s+(-u\s+)?origin(\s+(\S+))?)?\s*$/.exec(line))){
    if (!s.remote){ say("fatal: No configured push destination（這個練習不需要 push，專心練 commit 和分支吧）", "err"); return; }
    var target = m[4] || s.head;
    if (target !== s.head){ say("你現在在 " + s.head + " 分支，要上傳的是 " + target + "。先切到那個分支，或寫 git push -u origin " + s.head + "。", "err"); return; }
    if (s.head !== "main"){
      s.pushedBranches = s.pushedBranches || {};
      var onBranch = s.commits.filter(function(c){ return c.branch === s.head && !c.merge; }).length;
      if (!onBranch){ say("這個分支還沒有新的 commit，先改檔案、add、commit。", "err"); return; }
      if (s.pushedBranches[s.head] === onBranch){ say("Everything up-to-date（沒有新的 commit 要上傳）"); return; }
      var isNew = !s.pushedBranches[s.head];
      s.pushedBranches[s.head] = onBranch;
      say("To " + (s.remoteUrl || "https://git.example.com/team/design-system.git") + "\n" + (isNew ? " * [new branch]      " : "   ") + s.head + " -> " + s.head + "\n（分支上傳成功！到公司的 Git 平台，就能為這個分支開 PR）");
      return;
    }
    if (s.protectMain){ say("remote: main 分支受保護，不能直接 push（公司 repo 的 main 只能透過 PR 合併）。\n先用 git switch -c feature/名稱 開一個分支，在分支上 commit，再 push 那個分支。", "err"); return; }
    if (s.pushed === s.commits.length){ say("Everything up-to-date（沒有新的 commit 要上傳）"); return; }
    s.pushed = s.commits.length; say("To https://github.com/you/my-first-site.git\n   main -> main（上傳成功！GitHub 上看得到最新版本了）"); return;
  }
  say("這個練習還不支援這個指令："+line+"。輸入 help 看可以用的指令。", "err");
}
function termReplay(key, lines){
  var s = termNew(WORK[key].scenario);
  lines.forEach(function(l){ termRun(s, l); });
  return s;
}
var termState = null, termHist = [], termCursor = 0;
function renderTerm(){
  var out = document.getElementById("term-out"); if (!out || !termState) return;
  out.innerHTML = termState.out.map(function(o){
    return o.k === "cmd" ? '<div class="cmd">$ '+esc(o.t)+'</div>' : '<div class="'+(o.k === "err" ? "err" : "out")+'">'+esc(o.t)+'</div>';
  }).join("") || '<div class="out">輸入 help 看可以用的指令。</div>';
  out.scrollTop = out.scrollHeight;
}

function draftKey(key){ return "frontend-quest-draft-" + key + (WORK[key] && WORK[key].draftVer ? "-v" + WORK[key].draftVer : "") + (workIndep && key === workOpen ? "-indep" : ""); }
function loadDraft(key){
  if (workIndep) return WORK[key].start || "";   // 獨立挑戰：每次都從起始程式碼開始
  try { var d = localStorage.getItem(draftKey(key)); if (d != null) return d; } catch(e){}
  if (st.work[key] && st.work[key].code) return st.work[key].code;
  return WORK[key].start || "";
}
var workOpen = null, workResults = null, workTimer = null, aiCtl = null, workPvW = 960, workIndep = false, aiLevel = {};
function paintWork(src){
  var w = WORK[workOpen]; if (!w) return;
  var o = {tw: w.tw, tokens: w.tokens, width: w.rwd ? workPvW : undefined};
  if (w.mode === "vue" || w.mode === "story"){
    o.vue = true; o.files = Object.assign({}, w.files || {}); o.props = w.previewProps; o.slots = w.previewSlots;
    if (w.mode === "story"){ o.story = true; o.entry = w.entry; o.files[w.entry] = src; }
  }
  paintAny(document.getElementById("work-pv"), src, o);
}
function workMeta(key){
  if (key.indexOf("boss-") === 0){
    var idx = STAGES.map(function(s){ return s.id; }).indexOf(key.slice(5)), sg = STAGES[idx];
    return {title:"階段挑戰：" + sg.boss.t, desc:sg.boss.d, cond:sg.boss.req.join("、"), stage:idx, label:"階段挑戰 · "+sg.name};
  }
  var info = QUEST_INDEX[key], q = info.q;
  return {title:q.t, desc:q.d, cond:q.c, stage:info.stage, label:(typeof flowUnitName === "function" && flowUnitName(key) ? flowUnitName(key) : STAGES[info.stage].name)+(q.day ? " · "+q.day : "")};
}
function openWork(key, opts){
  if (!WORK[key]) return;
  workIndep = !!(opts && opts.indep) && (key.indexOf("boss-") !== 0 || !!(opts && opts.cp));
  /* 2.0：獨立挑戰開始（今天已開始的就接續同一次）；一般程式實作打開同一個任務＝這次挑戰用了輔助 */
  if (typeof fq2IndepStart === "function"){ if (workIndep) flowIndepStart(key); else flowAssist(key, "一般程式實作"); }
  workOpen = key; workResults = null;
  var w = WORK[key], m = workMeta(key), mode = w.mode || "html";
  var panel = document.getElementById("work-panel"), editor;
  if (mode === "terminal"){
    termHist = (loadDraft(key) || "").split("\n").filter(function(l){ return l.trim(); });
    termState = termReplay(key, termHist); termCursor = termHist.length;
    editor = '<h3>模擬終端機</h3><p class="hint">這是練習用的終端機，指令和真正的 Git 一樣，但不會動到任何真的檔案。輸入 <code class="ic">help</code> 看可以用的指令。</p>'+
      '<div class="term" id="term-out" aria-live="polite"></div>'+
      '<div class="term-in"><span aria-hidden="true">$</span><input id="term-in" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="輸入指令" placeholder="例如 git init"></div>';
  } else if (mode === "text"){
    editor = '<h3>'+(w.preview ? "寫下你的答案" : "寫下你的回顧")+'</h3>'+
      (w.howto && !workIndep ? '<ol class="howto">' + w.howto.map(function(t){ return '<li>' + fmt(t) + '</li>'; }).join("") + '</ol>' : "")+
      '<div class="'+(w.preview ? "try" : "")+'"><textarea id="work-code" class="work-input" spellcheck="false" aria-label="作業內容">'+esc(loadDraft(key))+'</textarea>'+
      (w.preview ? '<div class="pv-host" id="work-pv" role="region" aria-label="要調查的頁面"></div>' : "")+'</div>';
  } else {
    workPvW = 960;
    var isVue = mode === "vue" || mode === "story";
    editor = '<h3>' + (mode === "story" ? "寫 stories 檔案" : isVue ? "寫 Vue 元件（.vue）" : "寫程式碼") + '</h3>' +
      (isVue ? '<p class="hint">這裡跑的是真的 Vue 3（Composition API + &lt;script setup&gt;）。第一次打開要下載 Vue，需要幾秒鐘。</p>' : '<p class="hint">可直接輸入或貼上程式碼，草稿會自動保存在這台裝置。</p>') +
      (w.tw ? '<p class="hint">預覽支援常用的 Tailwind class（練習用的簡化版，沒支援的 class 會被忽略）。</p>' : "") +
      (w.howto && !workIndep ? '<ol class="howto">' + w.howto.map(function(t){ return '<li>' + fmt(t) + '</li>'; }).join("") + '</ol>' : "") +
      (w.showFiles ? w.showFiles.map(function(f){ return '<details class="cheat"><summary>參考檔案：' + esc(f) + '（唯讀）</summary><pre class="code">' + hl(DS_FILES[f] || (w.files || {})[f] || "") + '</pre></details>'; }).join("") : "")+
      '<div class="try"><textarea id="work-code" class="work-input" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="作業內容">'+esc(loadDraft(key))+'</textarea>'+
      '<div class="pv-col">'+(w.rwd ? '<div class="pv-modes" role="group" aria-label="預覽寬度"><button class="btn ghost small" data-act="pv-width" data-w="960" aria-pressed="true">電腦 960px</button><button class="btn ghost small" data-act="pv-width" data-w="375" aria-pressed="false">手機 375px</button></div>' : "")+
      '<div class="pv-host" id="work-pv" role="region" aria-label="預覽"></div></div></div>';
  }
  panel.innerHTML =
    '<div class="lesson-bar"><span class="eyebrow">程式實作 · '+esc(m.label)+(workIndep ? " · 獨立挑戰" : "")+'</span><button class="btn ghost" data-act="close-work" id="work-close">關閉</button></div>'+
    '<div class="lsec"><h2 id="work-title">'+esc(m.title)+'</h2><p class="intro">'+fmt(m.desc)+'</p><p class="hint">完成條件：'+fmt(m.cond)+'</p>'+
      (workIndep ? '<p class="indep-note" id="indep-note">' + indepNote(key) + '</p>' : "")+'</div>'+
    (workIndep ? "" : cheatHTML(key))+
    '<section class="lsec">'+editor+
      '<div class="try-actions"><button class="btn green" data-act="check-work">'+ICON.check+'檢查作業</button>'+
        '<button class="btn sky" data-act="ai-work" id="ai-btn" hidden>看不出哪裡錯？問 Claude 導師</button>'+
        '<button class="btn ghost small" data-act="copy-work">'+ICON.copy+'複製程式碼</button>'+
        '<button class="btn ghost small" data-act="reset-work">'+ICON.restore+(mode === "terminal" ? "重新開始" : "還原起始內容")+'</button></div></section>'+
    (workIndep ? '<section class="lsec" id="work-hints">' + hintLadderHTML(key) + '</section>' : "")+
    '<section class="lsec" id="work-result" aria-live="polite"></section>'+
    '<section class="lsec" id="work-ai" hidden><h3>Claude 導師的回饋</h3><div class="ai-box" id="ai-text"></div></section>'+
    (workIndep || onClaudeHost() ? "" : askWebHTML());
  var split = panel.querySelector(".try:has(.pv-col)");
  if (split) split.insertAdjacentHTML("beforebegin", '<div class="editor-switch" role="group" aria-label="實作畫面"><button aria-pressed="true" data-pane="edit">寫程式</button><button aria-pressed="false" data-pane="preview">預覽結果</button></div>');
  if (mode === "html" || mode === "vue" || mode === "story") paintWork(document.getElementById("work-code").value);
  if (mode === "text" && w.preview) paint(document.getElementById("work-pv"), w.preview);
  if (mode === "terminal") renderTerm();
  if (workSource().trim() && workSource() !== (w.start || "")) setTimeout(liveCheckWork, 0);
  document.getElementById("work").hidden = false;
  document.body.style.overflow = "hidden";
  panel.scrollTop = 0;
  renderWorkResult();
  var c = document.getElementById("work-close"); if (c) c.focus();
  if (!workIndep && window.claude && typeof window.claude.use === "function"){
    window.claude.use("sample").then(function(sm){ var b = document.getElementById("ai-btn"); if (sm && b && workOpen === key) b.hidden = false; }).catch(function(){});
  }
}
/* 2.0 獨立挑戰的說明與四層提示（策略 → 觀念 → 步驟 → 完整示範）。看了任何一層，這次就記成輔助 */
function indepNote(key){
  var I = typeof fq2IndepState === "function" ? fq2IndepState(st, key, today()) : {assisted:false};
  var boss = key.indexOf("boss-") === 0;
  if (I.assisted) return '<img class="note-art" src="img/retry.png" alt=""><b>這次用了輔助（' + esc(I.by || "提示") + '）：</b>通過也記成「輔助完成」，' + (boss ? "不算綜合挑戰" : "不會升到「能獨立實作」") + '。' + esc(md(I.retry)) + ' 起再從起始程式碼挑戰一次。';
  return '<b>' + (boss ? "綜合挑戰" : "獨立挑戰") + '：</b>從起始程式碼重新開始，不顯示提示、步驟說明和小抄，也不能問 Claude 導師。通過就' + (boss ? "記為階段驗收的綜合挑戰" : "升到「能獨立實作」") + '。真的卡住可以看下面的提示，但這次就不算獨立。你之前的作答不會被覆蓋。';
}
function hintLadderHTML(key){
  var I = typeof fq2IndepState === "function" ? fq2IndepState(st, key, today()) : {hints:0};
  var n = I.hints || 0, html = '<h3>卡住了？</h3>';
  var res = workResults || [], fail = res.filter(function(r){ return !r.ok; });
  var checks = (WORK[key].checks || []).map(function(c){ return c.t; });
  var layers = [
    function(){ return '<p>先看完成條件，一次只改一項，改完看預覽確認。從第一個還沒打勾的開始：</p><ul class="rules">' + checks.map(function(t){ return '<li>' + fmt(t) + '</li>'; }).join("") + '</ul>'; },
    function(){ var c = cheatHTML(key); return c ? c.replace('<details class="cheat"', '<details class="cheat" open') : '<p class="hint">這一題沒有知識卡，回想一下任務說明裡提到的語法。</p>'; },
    function(){ var list = (fail.length ? fail : res.length ? [] : (WORK[key].checks || [])).filter(function(r){ return r.hint; }); return list.length ? '<ul class="rules">' + list.map(function(r){ return '<li>' + fmt(r.t) + '：' + fmt(r.hint) + '</li>'; }).join("") + '</ul>' : '<p class="hint">目前的檢查都通過了。</p>'; },
    function(){ var w = WORK[key]; return (w.howto ? '<ol class="howto">' + w.howto.map(function(t){ return '<li>' + fmt(t) + '</li>'; }).join("") + '</ol>' : "") + (typeof GUIDES !== "undefined" && GUIDES[key] ? '<p>完整的步驟示範在「一步步學」：</p><button class="btn small" data-act="guide" data-q="' + key + '">打開一步步學</button>' : (w.howto ? "" : '<p class="hint">這一題沒有完整示範；先關掉回到一般程式實作或課程複習，明天再挑戰。</p>')); }
  ];
  for (var i = 0; i < n && i < layers.length; i++) html += '<div class="hint-layer"><span class="px-label">提示 ' + (i + 1) + '：' + FQ2_HINT_LAYERS[i] + '</span>' + layers[i]() + '</div>';
  if (n < layers.length) html += '<button class="btn ghost small" data-act="work-hint">' + ICON.hint + '看提示 ' + (n + 1) + '：' + FQ2_HINT_LAYERS[n] + (n === 0 ? "（這次就記成輔助）" : "") + '</button>';
  return html;
}
function showHintLayer(){
  var key = workOpen; if (!key || !workIndep) return;
  var I = fq2IndepState(st, key, today());
  if (!I.active) flowIndepStart(key);
  flowAssist(key, "提示", (I.active ? I.hints : 0) + 1);
  var box = document.getElementById("work-hints"); if (box) box.innerHTML = hintLadderHTML(key);
  var note = document.getElementById("indep-note"); if (note) note.innerHTML = indepNote(key);
  renderWorkResult();
}
/* 小抄：程式實作裡隨時可以打開這一課的知識卡，不用靠記憶 */
function cheatHTML(key){
  var cards = [];
  if (key.indexOf("boss-") === 0){
    var idx = STAGES.map(function(s){ return s.id; }).indexOf(key.slice(5));
    STAGES[idx].quests.forEach(function(q){ if (LESSONS[q.id]) cards = cards.concat(LESSONS[q.id].cards || []); });
  } else if (LESSONS[key]) cards = LESSONS[key].cards || [];
  if (!cards.length) return "";
  return '<details class="cheat"' + (key === "h1" ? " open" : "") + '><summary>小抄：這一課的重點（' + cards.length + ' 張知識卡）</summary>' +
    '<p class="hint">不用背，忘記的時候打開來看。寫程式的人也是一直在查資料。</p><div class="kcards">' +
    cards.map(function(c){ return '<div class="kcard"><span class="kt">' + esc(c.k) + '</span><span class="km">' + esc(c.m) + '</span></div>'; }).join("") + '</div></details>';
}
function closeWork(){
  if (aiCtl){ try { aiCtl.abort(); } catch(e){} aiCtl = null; }
  var key = workOpen; workOpen = null; workIndep = false;
  document.getElementById("work").hidden = true;
  document.body.style.overflow = "";
  var back = key && document.querySelector('#dlg-box [data-act="work"][data-k="'+key+'"]');
  if (back) back.focus({preventScroll:true});
  if (typeof flowAfterPanel === "function") flowAfterPanel();
}
/* 合格時記錄下來（第一次合格會跳提示） */
function recordWorkPass(key, code){
  var before = stats(), first = !st.work[key], autoQ = false, autoB = -1, si;
  /* 2.0：這次挑戰用了輔助就不升 Lv3、不算綜合挑戰（要隔天再挑戰一次） */
  var earn = true, cpNote = "";
  if (workIndep && typeof fq2IndepPass === "function"){
    var PI = fq2IndepPass(st, key, today()); earn = PI.earn;
    if (key.indexOf("boss-") === 0){ var before2 = fq2CpOfBoss(key).filter(function(c){ return !fq2CpRecord(st, c).challenge; }); flowV2().checkpoints = fq2ChallengePass(st, key, today(), !earn);
      cpNote = earn ? (before2.filter(function(c){ return fq2CpRecord(st, c).challenge; }).length ? "綜合挑戰全部通過！" : "綜合挑戰通過一關") : ""; }
    flowV2().indep = PI.indep;
  }
  var indepUp = workIndep && earn && QUEST_INDEX[key] && levelOf(key) < 3;
  if (workIndep && earn && QUEST_INDEX[key]) setLevel(key, 3, {by:"indep"});
  if (workIndep && earn) memOnIndepPass(key);   // 每週記憶試煉的綜合實作
  if (first || !workIndep) st.work[key] = {date: today(), code: code.slice(0, 20000)};
  if (key.indexOf("boss-") === 0){
    si = STAGES.map(function(s){ return s.id; }).indexOf(key.slice(5));
    if (tryAutoBoss(si)) autoB = si;
  } else {
    autoQ = tryAutoQuest(key);
    si = QUEST_INDEX[key].stage;
    if (autoQ && tryAutoBoss(si)) autoB = si;
  }
  if (autoB >= 0 && autoB + 1 < STAGES.length) selected = autoB + 1;
  var fresh = commit(before);
  if (workIndep && !earn){ sfx("correct"); toast("通過了！這次用了輔助，記成「輔助完成」；明天再從起始程式碼挑戰一次，才算" + (key.indexOf("boss-") === 0 ? "綜合挑戰" : "能獨立實作")); renderWorkResult(); return; }
  if (cpNote && autoB < 0){ sfx("quest"); toast(cpNote); renderWorkResult(); return; }
  if (indepUp && !autoQ && autoB < 0){ sfx("quest"); toast("獨立挑戰通過！學習狀態升到「能獨立實作」"); return; }
  announceAuto(key, autoQ, autoB, fresh, first ? (key.indexOf("boss-") === 0 ? "作業合格！完成這一區的所有任務後，就會自動完成階段挑戰" : (needsQuiz(key) ? "作業合格！再通過課程測驗，任務就會自動完成" : (QUEST_INDEX[key].q.realPR && !st.pr[key] ? "模擬練習合格！到公司 repo 發 PR 後，把連結貼回任務視窗" : "作業合格！"))) : "");
}
/* 自動完成之後的提示：任務完成跳 XP，完成階段挑戰播放通關畫面 */
function announceAuto(id, autoQ, autoB, fresh, fallback){
  if (autoQ) queueTrail(id);
  var badge = fresh && fresh.length ? " · 獲得徽章「" + esc(fresh[0].n) + "」" : "";
  if (autoB >= 0){
    sfx("boss");
    if (workOpen) closeWork();
    if (lessonOpen) closeLesson();
    if (dlgState) closeDlg();
    toast('<span class="x">+' + STAGES[autoB].boss.xp + ' XP</span> 自動完成階段挑戰「' + esc(REGIONS[autoB].boss) + '」' + badge);
    showClear(autoB);
  } else if (autoQ){
    var info = QUEST_INDEX[id], sg = STAGES[info.stage];
    sfx("quest");
    toast('<span class="x">+' + info.q.xp + ' XP</span> 條件都達成了，任務自動完成：' + esc(info.q.t) + (info.q.gate !== false && stageReady(info.stage) && stageState(info.stage) === "open" ? " · 階段挑戰開放了！" : "") + badge);
  } else if (fallback){
    sfx("correct"); toast(fallback + badge);
  }
}
/* 邊打字邊檢查：停下來半秒就檢查一次，全部達成時自動合格 */
var liveTimer = null, liveSeq = 0;
function liveCheckWork(manual){
  if (!workOpen) return Promise.resolve();
  var key = workOpen, src = workSource(), seq = ++liveSeq;
  var button = document.querySelector('#work-panel [data-act="check-work"]');
  if (button) button.setAttribute("aria-busy", "true");
  var previous = workResults;
  return computeChecks(key, src).then(function(res){
    if (seq !== liveSeq || workOpen !== key) return;
    workResults = res;
    var allOk = workResults.every(function(r){ return r.ok; });
    var rec = typeof fq2IndepRec === "function" ? fq2IndepRec(st, key) : null, indepOpen = workIndep && !(rec && rec.passed && rec.date === today());   // 這一次已經通過就不再重記
    if (allOk && (!st.work[key] || (indepOpen && (key.indexOf("boss-") === 0 ? true : QUEST_INDEX[key] && levelOf(key) < 3)))) recordWorkPass(key, src);
    else renderWorkResult();
    // 手動檢查逐項回饋，自動檢查只提示剛達成的條件。
    var delay = 0;
    document.querySelectorAll("#work-result .checks li").forEach(function(row, i){
      if (row.classList.contains("ok") && (manual || !previous || !previous[i] || !previous[i].ok)){
        row.style.setProperty("--delay", Math.min(delay, 360) + "ms");
        row.classList.add("checked-now");
        delay += 75;
      } else if (manual && row.classList.contains("next")) row.classList.add("check-focus");
    });
  }).finally(function(){
    if (button && seq === liveSeq) button.removeAttribute("aria-busy");
  });
}
function scheduleLiveCheck(){ clearTimeout(liveTimer); liveTimer = setTimeout(liveCheckWork, 500); }
function renderWorkResult(){
  var el = document.getElementById("work-result"); if (!el || !workOpen) return;
  var key = workOpen, passed = !!st.work[key];
  if (!workResults){
    el.innerHTML = passed ? '<p class="pass-tag">這份作業之前已經檢查合格了。改過內容的話，會自動再檢查一次。</p>' : '<p class="hint">開始寫之後，每停下來半秒我就會自動檢查一次，達成的條件會即時打勾。</p>';
    return;
  }
  var allOk = workResults.every(function(r){ return r.ok; });
  var nextIdx = -1;
  workResults.some(function(r, i){ if (!r.ok){ nextIdx = i; return true; } return false; });
  var list = '<ul class="checks">'+workResults.map(function(r, i){
    var cls = r.ok ? "ok" : (i === nextIdx ? "next" : "todo");
    return '<li class="'+cls+'"><span class="mk" aria-hidden="true">'+(r.ok ? "✓" : (i === nextIdx ? "→" : ""))+'</span><div><span>'+(r.kind ? '<span class="ck-kind k-'+r.kind+'">'+CHECK_KINDS[r.kind]+'</span>' : "")+fmt(r.t)+'</span>'+(i === nextIdx && !workIndep ? '<span class="hint">提示：'+fmt(r.hint)+'</span>' : "")+'</div></li>';
  }).join("")+'</ul>';
  var verdict;
  if (allOk){
    var next = "";
    if (key.indexOf("boss-") === 0){
      next = '<button class="btn red" data-act="close-work">回到階段挑戰</button>';
    } else {
      var q = QUEST_INDEX[key].q;
      if (st.done[key] && typeof flowOpen !== "undefined" && flowOpen === key && flowMode === "task"){
        var label = flowHasNewResult(key) ? "查看學習成果" : "回到學習流程";
        next = '<button class="btn" data-act="close-work">' + ICON.next + label + '</button>';
      } else if (st.done[key]) next = '<span class="pass-tag">任務已完成</span>';
      else if (q.realPR && !st.pr[key]) next = '<span class="hint">模擬練習合格了！下一步：到公司 repo 實際做一次並發 PR，再把連結貼回任務視窗。</span><button class="btn sky small" data-act="quest" data-q="'+key+'">打開任務視窗</button>';
      else if (needsQuiz(key)) next = '<span class="hint">還差一步：先通過這一課的小測驗，就能領取任務 XP。</span><button class="btn sky small" data-act="lesson" data-q="'+key+'">去上課</button>';
      else if (!questOpen(key)) next = '<span class="hint">這個區域還沒解鎖。</span>';
      else next = '<button class="btn green" data-act="toggle" data-q="'+key+'">完成任務 +'+q.xp+' XP</button>';
    }
    verdict = '<div class="verdict ok"><b>所有條件都已達成</b><div class="try-actions">'+next+'</div></div>';
  } else {
    var n = workResults.filter(function(r){ return !r.ok; }).length;
    verdict = workIndep ? '<div class="try-nudge"><span class="px-label">還差 '+n+' 項</span><span>獨立挑戰不顯示提示。真的卡住，先關掉回到一般程式實作複習，再回來挑戰。</span></div>'
      : n === 1
      ? '<div class="try-nudge close"><span class="px-label gold">就差一步！</span><span>'+fmt(workResults[nextIdx].hint)+'</span></div>'
      : '<div class="try-nudge"><span class="px-label">還差 '+n+' 項</span><span>先完成箭頭指的那一項，提示就在它下面。</span></div>';
  }
  var done = workResults.filter(function(r){ return r.ok; }).length;
  var kinds = {}; workResults.forEach(function(r){ if (r.kind) kinds[r.kind] = 1; });
  var kindNote = (kinds.format && !kinds.behavior && !kinds.explain) ? '<p class="warn-note">這一題的自動檢查只能確認<b>格式</b>（欄位有填、提到關鍵字），不代表真的理解。通過後，到任務視窗用「用自己的話解釋」或請 Mentor 確認。</p>' : "";
  el.innerHTML = '<h3>完成條件 '+done+' / '+workResults.length+'</h3>' + list + verdict + kindNote;
}
document.addEventListener("input", function(e){
  var t = e.target;
  if (!t || t.id !== "work-code" || !workOpen) return;
  var key = workOpen;
  clearTimeout(workTimer);
  workTimer = setTimeout(function(){
    try { localStorage.setItem(draftKey(key), t.value); } catch(err){}
    var md = WORK[key].mode;
    if (!md || md === "vue" || md === "story") paintWork(t.value);
    scheduleLiveCheck();
  }, 250);
});
document.addEventListener("keydown", function(e){
  var t = e.target; if (!t || t.id !== "term-in" || !workOpen || !termState) return;
  if (!e.isComposing && e.keyCode !== 229 && e.key === "Enter"){
    e.preventDefault();
    var line = t.value.trim(); t.value = "";
    if (!line) return;
    termRun(termState, line); termHist.push(line); termCursor = termHist.length;
    scheduleLiveCheck();
    try { localStorage.setItem(draftKey(workOpen), termHist.join("\n")); } catch(err){}
    renderTerm();
  } else if (e.key === "ArrowUp"){
    e.preventDefault(); var cmds = termHist.filter(function(l){ return l !== "clear"; });
    if (termCursor > 0){ termCursor--; t.value = termHist[termCursor] || ""; }
  } else if (e.key === "ArrowDown"){
    e.preventDefault(); if (termCursor < termHist.length){ termCursor++; t.value = termHist[termCursor] || ""; }
  }
});
/* 給 Claude 的題目背景：任務、要求、完成條件、自動檢查結果和作業內容 */
function aiContext(m, results, code){
  return "你是一位溫和、具體的前端程式導師。學生是有三年經驗的 UI/UX 設計師，熟悉 Figma、Auto Layout、Design System、Design Token，正在學讀懂和修改前端程式碼。可以用設計工具的概念來比喻。\n" +
    "任務：" + m.title + "\n要求：" + m.desc.replace(/`/g, "") + "\n完成條件：" + m.cond.replace(/`/g, "") + "\n" +
    "自動檢查結果：\n" + (results.length ? "" : "（還沒檢查）") + results.map(function(r){ return (r.ok ? "[通過] " : "[未通過] ") + r.t.replace(/`/g, ""); }).join("\n") + "\n\n" +
    "學生的作業內容：\n<<<\n" + code + "\n>>>\n\n";
}
function onClaudeHost(){ return !!(window.claude && typeof window.claude.use === "function"); }
/* 不在 claude.ai 裡打開時（例如 GitHub Pages），每一題的「有疑問？」入口：帶著題目到 claude.ai 開新對話 */
function askWebHTML(){
  return '<section class="lsec" id="work-ask"><h3>有疑問？問 Claude</h3>' +
    '<p class="hint">會開一個 claude.ai 新分頁，把題目、完成條件、自動檢查結果和你的程式碼一起帶過去，也會複製到剪貼簿。沒有自動帶入的話，在對話框貼上就好。</p>' +
    '<label class="ask-label" for="ask-q">想問什麼？（可以不填）</label>' +
    '<textarea id="ask-q" class="ask-q" rows="2" placeholder="例如：為什麼按鈕看不到？"></textarea>' +
    '<div class="try-actions"><button class="btn action-outline" data-act="ask-claude-web">帶著這題去問 Claude ↗</button></div></section>';
}
var ASK_URL_MAX = 12000;
function askClaudeWeb(){
  var key = workOpen; if (!key) return;
  var code = workSource().slice(0, 4000);
  var m = workMeta(key), results = workResults || [];
  var qEl = document.getElementById("ask-q"), q = qEl ? qEl.value.trim() : "";
  var failing = results.some(function(r){ return !r.ok; });
  var prompt = aiContext(m, results, code) +
    (q ? "學生的問題：" + q + "\n\n" : "") +
    "請用繁體中文（台灣用語）回答" + (q ? "學生的問題" : (failing ? "：學生卡住了，看不出哪裡錯" : "：請看看這份作業有沒有可以更好的寫法")) + "。" +
    "先指出問題在程式碼的哪一段、為什麼會這樣，用提示引導學生自己改；學生明確要求答案時，再給完整的修正版並說明每個改動。";
  var url = "https://claude.ai/new?q=" + encodeURIComponent(prompt);
  /* 先在點擊當下開分頁，避免被瀏覽器擋掉；網址太長時只開空白對話，靠剪貼簿貼上 */
  window.open(url.length <= ASK_URL_MAX ? url : "https://claude.ai/new", "_blank", "noopener");
  var tip = url.length <= ASK_URL_MAX ? "已在新分頁打開 Claude，問題也複製好了" : "內容太長，已複製問題：到 Claude 新分頁貼上就好";
  try { navigator.clipboard.writeText(prompt).then(function(){ toast(tip); }, function(){ toast("已在新分頁打開 Claude"); }); }
  catch(err){ toast("已在新分頁打開 Claude"); }
}
function askClaude(){
  var key = workOpen; if (!key) return;
  var code = workSource().slice(0, 6000);
  var m = workMeta(key), results = workResults || runChecks(key, code);
  var box = document.getElementById("work-ai"), out = document.getElementById("ai-text"), btn = document.getElementById("ai-btn");
  box.hidden = false; out.textContent = "導師正在看你的作業…"; btn.disabled = true;
  var failing = results.some(function(r){ return !r.ok; });
  var lvl = failing ? Math.min(3, (aiLevel[key] || 0) + 1) : 0;
  if (failing) aiLevel[key] = lvl;
  /* 分層提示：第 1 次只問引導問題，第 2 次說明原因和方向，第 3 次才示範一個關鍵片段；任何一層都不給完整答案 */
  var tier = [
    "",
    "這是學生第 1 次求助：只能問 1 到 2 個引導問題，並指出該看哪一個完成條件、程式碼的哪一區（引用那一小段，用「」框起來）。不要說出要改成什麼、不要給任何程式碼。",
    "這是學生第 2 次求助：用白話說明造成第一個「未通過」項目的原因，以及要往哪個方向改，可以說出要用的屬性或語法名稱，但不要寫出可以直接貼上的程式碼。",
    "這是學生第 3 次求助：說明原因，並示範一個關鍵寫法的片段（最多一行，換成跟題目不同的名稱或數值，讓學生自己套用），絕對不要給出完整答案或整段程式碼。"
  ][lvl];
  var prompt = aiContext(m, results, code) +
    (results.some(function(r){ return !r.ok; })
      ? "學生卡住了，看不出哪裡錯。請用繁體中文（台灣用語）回覆，總共 2 到 5 句，不要用標題。" + tier + "語氣溫和，像在旁邊陪著寫。"
      : "請用繁體中文（台灣用語）回覆，總共 3 到 5 句，不要用標題或條列：先具體稱讚一個做得好的地方；如果有常見錯誤或可以更好的寫法，用提示的方式說明；最後給一個可以再挑戰的小延伸。");
  aiCtl = new AbortController();
  window.claude.use("sample").then(function(sample){
    if (!sample) throw {code:"unavailable"};
    return sample(prompt, {modelTier:"quick", signal:aiCtl.signal, onText:function(p){ if (workOpen === key) out.textContent = p.text; }});
  }).then(function(r){
    if (workOpen === key) out.textContent = r.text;
  }).catch(function(err){
    if (workOpen !== key) return;
    var code2 = err && err.code;
    out.textContent = code2 === "not_granted" ? "沒有開啟 Claude 回饋的權限，所以這次沒辦法給回饋。自動檢查一樣可以用。"
      : code2 === "rate_limited" ? "請求太頻繁了，等一下再試。"
      : (err && err.text) ? err.text : "暫時拿不到回饋，等一下再試。自動檢查一樣可以用。";
  }).then(function(){ aiCtl = null; if (btn){ btn.disabled = false; if (failing) btn.textContent = lvl >= 3 ? "再問一次 Claude 導師（已是最詳細的提示）" : "還是不懂？請導師說得更具體一點（第 " + (lvl + 1) + " 層提示）"; } });
}

document.getElementById("work-panel").addEventListener("click", function(e){
  var button = e.target.closest("[data-pane]");
  if (!button) return;
  var group = button.parentElement;
  group.querySelectorAll("button").forEach(function(b){ b.setAttribute("aria-pressed", b === button); });
  group.nextElementSibling.classList.toggle("previewing", button.dataset.pane === "preview");
});
