/* Lv2 樣式花園的練功場題目：用真的瀏覽器排版結果來檢查 CSS。要在 workbench.js 之後載入。 */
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

WORK.c6 = { mode:"text", start:"我的網址：\n首頁的檔名：\n", checks:[
  {t:"寫出 GitHub Pages 網址", ok:function(d, src){ return /我的網址[：:]\s*https:\/\/[a-z0-9-]+\.github\.io(\/[\w.\-]*)*\/?\s*$/im.test(src); }, hint:"格式是 `https://帳號.github.io/repo名稱/`，帳號要用小寫。"},
  {t:"首頁的檔名正確", ok:function(d, src){ return /首頁的檔名[：:]\s*index\.html\s*$/im.test(src); }, hint:"GitHub Pages 會找哪一個檔案當首頁？"}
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
