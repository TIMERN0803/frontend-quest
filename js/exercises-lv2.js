/* Lv2 版面花園的練功場題目：用真的瀏覽器排版結果來檢查 CSS。要在 workbench.js 之後載入。 */
"use strict";

function cs(el){ return getComputedStyle(el); }
function box(el){ return el.getBoundingClientRect(); }
function sameRow(els){ var t = box(els[0]).top; return Array.prototype.every.call(els, function(e){ return Math.abs(box(e).top - t) < 4; }); }
function stacked(els){ for (var i=1;i<els.length;i++){ if (box(els[i]).top < box(els[i-1]).bottom - 2) return false; } return els.length > 1; }
function fitsWidth(root, W){ var pv = root.querySelector(".pv"); return pv.scrollWidth <= W + 1; }
function anyLayout(root, kinds){ return Array.prototype.some.call(root.querySelectorAll(".pv *"), function(e){ return kinds.indexOf(cs(e).display) >= 0; }); }

WORK.c1 = { live:true, start:"<style>\n  .card {\n    width: 300px;\n    background: #fef3c7;\n    /* 在這裡加上 padding、border、margin 和 box-sizing */\n  }\n</style>\n<div class=\"card\">我的作品卡片</div>\n<div class=\"card\">另一張卡片</div>\n", checks:[
  {t:"卡片四邊的內距都是 24px", ok:function(d, src, live){ var c = cs(live.querySelector(".card")); return c.paddingTop === "24px" && c.paddingRight === "24px" && c.paddingBottom === "24px" && c.paddingLeft === "24px"; }, hint:"`padding: 24px;`。"},
  {t:"卡片有 3px 的實線邊框", ok:function(d, src, live){ var c = cs(live.querySelector(".card")); return c.borderTopWidth === "3px" && c.borderTopStyle === "solid" && c.borderLeftWidth === "3px"; }, hint:"`border: 3px solid 顏色;`。"},
  {t:"卡片之間有 16px 的外距", ok:function(d, src, live){ var c = cs(live.querySelector(".card")); return c.marginTop === "16px" || c.marginBottom === "16px"; }, hint:"`margin: 16px 0;` 或 `margin-bottom: 16px;`。"},
  {t:"卡片的總寬度剛好 300px", ok:function(d, src, live){ return live.querySelector(".card").offsetWidth === 300; }, hint:"加上 `box-sizing: border-box;`，width 就會包含 padding 和 border。"}
]};

WORK.c2 = { live:true, liveWidth:600, start:"<style>\n  .nav { background: #15202b; color: white; padding: 10px 16px; }\n  .links { list-style: none; margin: 0; padding: 0; }\n  /* 在這裡用 Flexbox 排出導覽列 */\n</style>\n<nav class=\"nav\">\n  <b class=\"logo\">小明的網站</b>\n  <ul class=\"links\">\n    <li>首頁</li>\n    <li>作品</li>\n    <li>聯絡</li>\n  </ul>\n</nav>\n", checks:[
  {t:"`.nav` 用了 `display: flex`", ok:function(d, src, live){ return cs(live.querySelector(".nav")).display === "flex"; }, hint:"容器要寫 `display: flex;`。"},
  {t:"Logo 在左邊、連結靠右邊", ok:function(d, src, live){ var nav = box(live.querySelector(".nav")), logo = box(live.querySelector(".logo")), links = box(live.querySelector(".links")); return logo.left < links.left && Math.abs(nav.right - 16 - links.right) <= 2 && logo.left - nav.left <= 18; }, hint:"在 `.nav` 加上 `justify-content: space-between;`。"},
  {t:"Logo 和連結上下置中", ok:function(d, src, live){ return cs(live.querySelector(".nav")).alignItems === "center"; }, hint:"在 `.nav` 加上 `align-items: center;`。"},
  {t:"三個連結排成一排", ok:function(d, src, live){ return sameRow(live.querySelectorAll(".links li")); }, hint:"`.links` 也要寫 `display: flex;`。"},
  {t:"連結之間至少有 12px 的距離", ok:function(d, src, live){ var li = live.querySelectorAll(".links li"); return li.length === 3 && box(li[1]).left - box(li[0]).right >= 12 && box(li[2]).left - box(li[1]).right >= 12; }, hint:"在 `.links` 加上 `gap: 16px;`。"}
]};

WORK.c3 = { live:true, liveWidth:600, start:"<style>\n  .item { background: #a98bff; color: white; padding: 20px; text-align: center; }\n  /* 在這裡用 Grid 排出相簿 */\n</style>\n<div class=\"gallery\">\n  <div class=\"item first\">1</div>\n  <div class=\"item\">2</div>\n  <div class=\"item\">3</div>\n  <div class=\"item\">4</div>\n  <div class=\"item\">5</div>\n  <div class=\"item\">6</div>\n</div>\n", checks:[
  {t:"`.gallery` 用了 `display: grid`", ok:function(d, src, live){ return cs(live.querySelector(".gallery")).display === "grid"; }, hint:"容器要寫 `display: grid;`。"},
  {t:"分成 3 欄", ok:function(d, src, live){ return cs(live.querySelector(".gallery")).gridTemplateColumns.trim().split(/\s+/).length === 3; }, hint:"`grid-template-columns: repeat(3, 1fr);`。"},
  {t:"格子之間的間距是 12px", ok:function(d, src, live){ var c = cs(live.querySelector(".gallery")); return c.columnGap === "12px" && c.rowGap === "12px"; }, hint:"`gap: 12px;`。"},
  {t:"第一張照片橫跨 2 欄", ok:function(d, src, live){ var it = live.querySelectorAll(".item"); return Math.abs(box(it[0]).width - (box(it[1]).width * 2 + 12)) <= 3; }, hint:"寫一條 `.first { grid-column: span 2; }`。"},
  {t:"沒有修改原本的 HTML", ok:function(d){ return d.querySelectorAll(".gallery > .item").length === 6 && !!d.querySelector(".item.first"); }, hint:"練習的是 CSS，HTML 保持原樣。"}
]};

WORK.c4 = { live:true, liveWidth:960, rwd:true, start:"<style>\n  .cards { display: flex; gap: 12px; }\n  .card { flex: 1; background: #d7efeb; padding: 16px; }\n  /* 在這裡加上 media query：螢幕窄的時候，卡片改成直排 */\n</style>\n<div class=\"cards\">\n  <div class=\"card\">HTML</div>\n  <div class=\"card\">CSS</div>\n  <div class=\"card\">JavaScript</div>\n</div>\n", checks:[
  {t:"寫了一個跟寬度有關的 media query", ok:function(d){ return /@media[^{]*(max|min)-width/i.test(cssOf(d)); }, hint:"例如 `@media (max-width: 600px) { ... }`。"},
  {t:"電腦（960px）上三張卡片橫排", ok:function(d, src, live, at){ return sameRow(at(960).querySelectorAll(".card")); }, hint:"大螢幕時維持 `display: flex` 的橫排。"},
  {t:"手機（375px）上三張卡片直排", ok:function(d, src, live, at){ return stacked(at(375).querySelectorAll(".card")); }, hint:"在 media query 裡寫 `.cards { flex-direction: column; }`。"},
  {t:"手機上沒有左右超出畫面", ok:function(d, src, live, at){ return fitsWidth(at(375), 375); }, hint:"不要用固定的大寬度，改用 %、fr 或 flex。"}
]};

WORK.c5 = { live:true, start:"<style>\n  /* 把重複的顏色整理成 CSS 變數 --main-color */\n  h1 { color: #0c7c71; }\n  .btn { background: #0c7c71; color: white; padding: 8px 14px; display: inline-block; }\n  .box { border: 3px solid #0c7c71; padding: 12px; margin-top: 12px; }\n</style>\n<h1>我的作品集</h1>\n<span class=\"btn\">聯絡我</span>\n<div class=\"box\">最新作品</div>\n", checks:[
  {t:"在 `:root` 定義了 `--main-color`", ok:function(d){ return /:root\s*\{[^}]*--main-color\s*:/i.test(cssOf(d)); }, hint:"`:root { --main-color: #0c7c71; }`。"},
  {t:"三個地方都改用 `var(--main-color)`", ok:function(d){ return (cssOf(d).match(/var\(\s*--main-color\s*[,)]/g) || []).length >= 3; }, hint:"h1、.btn、.box 都要用 `var(--main-color)`。"},
  {t:"色碼 `#0c7c71` 只寫在變數裡一次", ok:function(d){ return (cssOf(d).match(/#0c7c71/gi) || []).length <= 1; }, hint:"其他地方的色碼都換成 var()。"},
  {t:"標題、按鈕、外框的顏色一致", ok:function(d, src, live){ var a = cs(live.querySelector("h1")).color, b = cs(live.querySelector(".btn")).backgroundColor, c = cs(live.querySelector(".box")).borderTopColor; return a === b && b === c && a !== "rgb(26, 26, 26)"; }, hint:"三個地方用同一個變數，顏色就會一樣。"}
]};
WORK["boss-lv2"] = { live:true, liveWidth:960, rwd:true, start:"<!-- Boss 戰：做出你的個人作品集網站。記得用 Flexbox 或 Grid、media query 和 CSS 變數 -->\n", checks:[
  {t:"有 `<header>`、`<main>`、`<footer>`", ok:function(d){ return !!d.querySelector("header") && d.querySelectorAll("main").length === 1 && !!d.querySelector("footer"); }, hint:"用語意標籤分出頁首、主要內容、頁尾。"},
  {t:"有導覽列 `<nav>`，裡面至少 2 個連結", ok:function(d){ return d.querySelectorAll("nav a").length >= 2; }, hint:"例如連到「關於我」和「作品」。"},
  {t:"有「關於我」區塊", ok:function(d){ return Array.prototype.some.call(d.querySelectorAll("section h2, section h3"), function(h){ return /關於/.test(h.textContent); }); }, hint:"一個 section，標題裡有「關於」。"},
  {t:"作品區至少 2 張卡片", ok:function(d){ return d.querySelectorAll(".card, article").length >= 2; }, hint:"每個作品用 `<article>` 或 `class=\"card\"`。"},
  {t:"用了 Flexbox 或 Grid 排版", ok:function(d, src, live){ return anyLayout(live, ["flex", "grid"]); }, hint:"導覽列用 flex、作品區用 grid 是常見的組合。"},
  {t:"用了 CSS 變數", ok:function(d){ return /var\(\s*--/.test(cssOf(d)); }, hint:"把主色做成 `--main-color`。"},
  {t:"有 media query，而且手機（375px）上不會左右超出畫面", ok:function(d, src, live, at){ return /@media[^{]*width/i.test(cssOf(d)) && fitsWidth(at(375), 375); }, hint:"切到「手機 375px」預覽看看哪裡太寬。"}
]};

/* ---------- 新的學習計畫：c8 Cascade 與 Specificity、c9 Token 分層 ---------- */
/* 把任意一段程式碼畫在畫面外，用來做「改一個值，看會不會跟著變」這種測試；用完要呼叫 done() */
function renderHtml(src, W, opts){
  opts = opts || {}; W = W || 600;
  var h = document.createElement("div");
  h.style.cssText = "position:absolute;left:-99999px;top:0;width:" + W + "px;visibility:hidden";
  document.body.appendChild(h);
  var r = h.attachShadow({mode:"open"});
  r.innerHTML = '<style>:host{display:block}.pv{all:initial;display:block;box-sizing:border-box;width:' + W + 'px;font-family:system-ui,sans-serif;color:#1a1a1a;background:#fff;padding:14px 16px;line-height:1.5;font-size:16px}' + (opts.tokens ? DS_TOKENS : "") + '</style><div class="pv">' + prepSrc(src, W) + '</div>';
  if (opts.tw) twInject(r, W);
  return {root: r, done: function(){ h.remove(); }};
}
/* 去掉 CSS 註解，避免註解裡的字被當成規則 */
function cssNoComments(d){ return cssOf(d).replace(/\/\*[\s\S]*?\*\//g, ""); }

var C8_HTML = '<div class="toolbar">\n  <button class="btn">儲存</button>\n</div>\n<p>\n  <span class="tag tag-new">新品</span>\n</p>';
WORK.c8 = { live:true, start:"<style>\n  /* 第 1 部分：權重（Specificity）\n     三條規則都想幫按鈕上色。 */\n  .toolbar button { background: #94a3b8; }  /* A */\n  .btn { background: #0c7c71; color: white; }  /* B */\n  button { background: #dc2626; }  /* C */\n  /* 先猜：現在按鈕是哪一條規則的顏色？把答案寫在冒號後面（A、B 或 C）\n     原本贏的是：\n     任務：讓 B 的藍綠色生效。可以改 B 的選擇器，但不能用 !important，也不能刪掉 A。 */\n\n  /* 第 2 部分：順序（Cascade）\n     兩條規則的權重一樣，現在標籤是灰色。\n     任務：讓「新品」標籤變成紅色。不改選擇器、不加 !important，只調整順序。 */\n  .tag-new { color: #dc2626; }\n  .tag { color: #64748b; font-weight: 700; }\n</style>\n" + C8_HTML + "\n", checks:[
  {t:"猜對了：原本是 A 贏", ok:function(d, src){ var m = /原本贏的是\s*[：:]\s*([ABCＡＢＣ])/.exec(src); return !!m && /[AＡ]/.test(m[1]); }, hint:"`.toolbar button` 有一個 class 加一個標籤，權重是 (0,1,1)，比 `.btn` 的 (0,1,0) 高。把 A 寫在「原本贏的是：」後面。"},
  {t:"按鈕變成 B 的藍綠色", ok:function(d, src, live){ var b = live.querySelector(".btn"); return !!b && cs(b).backgroundColor === "rgb(12, 124, 113)"; }, hint:"把 B 的選擇器改成權重更高的寫法，例如 `.toolbar .btn`（兩個 class，(0,2,0)）。"},
  {t:"A 規則還在", ok:function(d){ return /\.toolbar\s+button\s*\{[^}]*#94a3b8/i.test(cssNoComments(d)); }, hint:"不要刪掉或改掉 A，練習的是「讓 B 贏過它」。"},
  {t:"「新品」標籤變成紅色", ok:function(d, src, live){ var t = live.querySelector(".tag-new"); return !!t && cs(t).color === "rgb(220, 38, 38)"; }, hint:"權重一樣時，寫在後面的規則贏。把 `.tag-new { … }` 搬到 `.tag { … }` 下面。"},
  {t:"兩條標籤規則還是單一 class 的選擇器", ok:function(d){ var c = cssNoComments(d); return /(^|[\s}])\.tag-new\s*\{/.test(c) && /(^|[\s}])\.tag\s*\{/.test(c); }, hint:"第 2 部分只調整順序，選擇器保持 `.tag-new` 和 `.tag`。"},
  {t:"沒有用 `!important`，也沒有改 HTML", ok:function(d){ return !/!\s*important/i.test(cssNoComments(d)) && !!d.querySelector(".toolbar > button.btn") && !!d.querySelector("p > span.tag.tag-new") && !d.querySelector("[style]"); }, hint:"`!important` 會讓之後的人很難再蓋過它，DS 裡幾乎不用。HTML 保持原樣。"}
]};

var C9_HTML = '<button class="btn">送出</button>\n<a class="link">了解更多</a>';
WORK.c9 = { live:true, start:"<style>\n  :root {\n    /* 第一層 primitive：色票，只描述「是什麼顏色」 */\n    --primitive-teal-600: #0c7c71;\n    --primitive-purple-600: #7c3aed;\n    --primitive-white: #ffffff;\n\n    /* 第二層 semantic：描述「用在哪裡」。請在這裡補兩個 token：\n       --color-action-primary：主要動作的顏色，指到 teal-600\n       --color-on-action-primary：放在主要動作上的文字色，指到 white */\n\n  }\n  /* 元件現在直接用色票。改成用 semantic token */\n  .btn { background: var(--primitive-teal-600); color: var(--primitive-white); padding: 8px 16px; border: 0; border-radius: 6px; }\n  .link { color: var(--primitive-teal-600); margin-left: 12px; text-decoration: underline; }\n</style>\n" + C9_HTML + "\n", checks:[
  {t:"補了兩個 semantic token，而且都指到 primitive", ok:function(d){ var c = cssNoComments(d); return /--color-action-primary\s*:\s*var\(\s*--primitive-[a-z0-9-]+\s*\)/.test(c) && /--color-on-action-primary\s*:\s*var\(\s*--primitive-[a-z0-9-]+\s*\)/.test(c); }, hint:"在 :root 裡寫 `--color-action-primary: var(--primitive-teal-600);`，另一個指到 `--primitive-white`。不要直接寫色碼。"},
  {t:"`.btn` 和 `.link` 只用 semantic token", ok:function(d){ var c = cssNoComments(d).replace(/:root\s*\{[^}]*\}/, ""); return /\.btn\s*\{[^}]*var\(\s*--color-action-primary\s*\)/.test(c) && /\.link\s*\{[^}]*var\(\s*--color-action-primary\s*\)/.test(c) && !/--primitive-/.test(c) && !/#[0-9a-f]{3,8}\b/i.test(c); }, hint:"把 `.btn`、`.link` 裡的 `var(--primitive-…)` 換成 `var(--color-action-primary)` 和 `var(--color-on-action-primary)`。"},
  {t:"按鈕和連結還是藍綠色", ok:function(d, src, live){ var b = live.querySelector(".btn"), a = live.querySelector(".link"); return !!b && !!a && cs(b).backgroundColor === "rgb(12, 124, 113)" && cs(a).color === "rgb(12, 124, 113)" && cs(b).color === "rgb(255, 255, 255)"; }, hint:"semantic token 要指到 `--primitive-teal-600`，文字色指到 `--primitive-white`。"},
  {t:"換主色測試：semantic 改指到紫色，按鈕和連結一起變", ok:function(d, src){
    if (!/--color-action-primary\s*:/.test(src)) return false;
    var r = renderHtml(src.replace(/(--color-action-primary\s*:\s*)[^;]+;/, "$1var(--primitive-purple-600);"));
    var b = r.root.querySelector(".btn"), a = r.root.querySelector(".link");
    var ok = !!b && !!a && cs(b).backgroundColor === "rgb(124, 58, 237)" && cs(a).color === "rgb(124, 58, 237)";
    r.done(); return ok; }, hint:"網站會把 `--color-action-primary` 改指到紫色，看按鈕和連結有沒有一起變。兩個元件都要用這個 token。"},
  {t:"沒有改 HTML", ok:function(d){ return !!d.querySelector("button.btn") && !!d.querySelector("a.link") && !d.querySelector("[style]"); }, hint:"這題只改 CSS。"}
]};
