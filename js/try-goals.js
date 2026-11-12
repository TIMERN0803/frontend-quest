/* 課程練習區的小目標：邊打字邊打勾，只剩最後一項時給針對性的提示。
   每個目標：t（要做什麼）、ok（有沒有做到）、hint（還沒做到時的提示，可以是文字或函式）。
   要在 lessons.js、lessons-lv2.js 之後載入。 */
"use strict";

var DEFAULT_TEXT = "rgb(26, 26, 26)";
function tgCount(d, sel){ return d.querySelectorAll(sel).length; }
function tgStyle(live, sel, prop){ var el = live && live.querySelector(sel); return el ? getComputedStyle(el)[prop] : ""; }

var TRY_GOALS = {
  d1:[
    {t:"有一個 `<h1>` 大標題", ok:function(d){ return hasText(d.querySelector("h1")); }, hint:"`<h1>標題</h1>`。"},
    {t:"把 `<h2>` 改成 `<h5>`，看看字變多小", ok:function(d){ return !!d.querySelector("h5") && !d.querySelector("h2"); },
     hint:function(d, src){ return /<h5/i.test(src) && /<\/h2>/i.test(src) ? "開始標籤改了，結束標籤 `</h2>` 也要改成 `</h5>`。" : "把 `<h2>` 和 `</h2>` 裡的 2 都改成 5。"; }}
  ],
  d2:[
    {t:"清單改成有編號的 `<ol>`", ok:function(d){ return !!d.querySelector("ol") && !d.querySelector("ul"); },
     hint:function(d, src){ return /<ol/i.test(src) ? "還有一個 `ul` 沒改到，記得開始和結束標籤都要改。" : "把 `<ul>` 和 `</ul>` 都改成 ol。"; }},
    {t:"清單至少有 3 項", ok:function(d){ return tgCount(d, "li") >= 3; },
     hint:function(d){ return "現在有 " + tgCount(d, "li") + " 項，再加一組 `<li>…</li>`。"; }},
    {t:"每一項都有填內容", ok:function(d){ var li = d.querySelectorAll("li"); return li.length > 0 && Array.prototype.every.call(li, function(x){ var t = x.textContent, k = t.search(/[：:]/); return (k >= 0 ? t.slice(k + 1) : t).trim().length > 0; }); },
     hint:"在「喜歡的食物：」後面寫上你的答案。"}
  ],
  d3:[
    {t:"alt 改成描述你自己的照片", ok:function(d){ var i = d.querySelector("img"); var a = i ? (i.getAttribute("alt") || "").trim() : ""; return a.length >= 4 && a !== "一隻在草地上奔跑的柴犬"; },
     hint:"描述照片裡有什麼，例如「一碗冒著熱氣的牛肉麵」。"},
    {t:"把圖片寬度改成 300", ok:function(d){ var i = d.querySelector("img"); return !!i && i.getAttribute("width") === "300"; },
     hint:function(d){ var i = d.querySelector("img"); return i && i.getAttribute("width") ? "現在 width 是 " + i.getAttribute("width") + "，改成 `width=\"300\"`。" : "在 `<img>` 裡加上 `width=\"300\"`。"; }}
  ],
  d4:[
    {t:"標題換成藍綠色以外的顏色", ok:function(d, src, live){ var c = tgStyle(live, "h1", "color"); return !!c && c !== "rgb(0, 128, 128)" && c !== DEFAULT_TEXT; },
     hint:"把 `teal` 換成 `tomato`、`royalblue` 或 `#8b5cf6` 這種顏色。"},
    {t:"段落的字放大到 24px", ok:function(d, src, live){ return tgStyle(live, "p", "fontSize") === "24px"; },
     hint:function(d, src, live){ var f = tgStyle(live, "p", "fontSize"); return f ? "現在是 " + f + "，把 `font-size` 改成 `24px`。" : "在 `p { }` 裡寫 `font-size: 24px;`。"; }}
  ],
  d5:[
    {t:"三個段落都被選到（都變黃）", ok:function(d, src, live){ var ps = live ? live.querySelectorAll("p") : []; return ps.length >= 3 && Array.prototype.every.call(ps, function(p){ return getComputedStyle(p).backgroundColor === "rgb(255, 255, 0)"; }); },
     hint:function(d){ var n = tgCount(d, "p.highlight"); return "現在有 " + n + " 段貼了 highlight 貼紙。幫第二段的 `<p>` 也加上 `class=\"highlight\"`。"; }}
  ],
  d6:[
    {t:"一個 `<h1>` 大標題", ok:function(d){ return hasText(d.querySelector("h1")); },
     hint:function(d, src){ return /<h1/i.test(src) ? "標題裡要有文字，最後記得 `</h1>`。" : "從 `<h1>` 開始寫。"; }},
    {t:"一段 `<p>` 文字", ok:function(d){ return Array.prototype.some.call(d.querySelectorAll("p"), hasText); },
     hint:"段落用 `<p>…</p>` 包起來。"},
    {t:"一個清單，有 3 個項目", ok:function(d){ return tgCount(d, "ul > li, ol > li") >= 3; },
     hint:function(d){ var n = tgCount(d, "ul > li, ol > li"); if (!d.querySelector("ul, ol")) return "清單外面要先有袋子 `<ul>`，裡面再放 `<li>`。"; return "清單裡現在有 " + n + " 項，還差 " + (3 - n) + " 項。每一項都是一組 `<li>…</li>`。"; }},
    {t:"用 CSS 把標題換個顏色", ok:function(d, src, live){ var c = tgStyle(live, "h1", "color"); return !!c && c !== DEFAULT_TEXT; },
     hint:function(d, src){ if (!/<style/i.test(src)) return "在最上面加 `<style>`，裡面寫 `h1 { color: teal; }`。"; if (!/h1\s*\{/i.test(cssOf(d))) return "`<style>` 有了，裡面寫一條 `h1 { color: teal; }`。"; return "檢查一下：冒號、分號有沒有寫，大括號有沒有成對。"; }}
  ],
  h3:[
    {t:"「關於我」的段落有內容", ok:function(d){ var p = d.querySelector("main section p"); return hasText(p); }, hint:"在第一個 section 的 `<p></p>` 中間寫一句自我介紹。"},
    {t:"頁尾的段落有內容", ok:function(d){ return hasText(d.querySelector("footer p")); }, hint:"在 footer 的 `<p></p>` 中間寫版權，例如「© 2026 小明」。"},
    {t:"main 裡有 2 個 section", ok:function(d){ return tgCount(d, "main section") >= 2; },
     hint:"複製整個 `<section>…</section>`，貼在第一個下面，再改成「我的興趣」。"}
  ],
  h4:[
    {t:"加到星期五：至少 6 列", ok:function(d){ return tgCount(d, "table tr") >= 6; },
     hint:function(d){ var n = tgCount(d, "table tr"); return "現在有 " + n + " 列（含表頭），還差 " + Math.max(0, 6 - n) + " 列。複製最後一行 `<tr>…</tr>` 再改內容。"; }},
    {t:"每一列都有 3 格", ok:function(d){ var rows = d.querySelectorAll("table tr"); return rows.length > 0 && Array.prototype.every.call(rows, function(r){ return r.querySelectorAll("th, td").length === 3; }); },
     hint:"有一列的格子數不對，數數每個 `<tr>` 裡是不是剛好 3 個 `<td>`。"}
  ],
  h5:[
    {t:"加一個 Email 欄位", ok:function(d){ return !!d.querySelector('input[type="email"]'); }, hint:"`<input id=\"mail\" type=\"email\">`。"},
    {t:"加一個密碼欄位", ok:function(d){ return !!d.querySelector('input[type="password"]'); }, hint:"`<input id=\"pw\" type=\"password\">`。"},
    {t:"每個欄位都有對應的 label", ok:function(d){ var ins = d.querySelectorAll('input:not([type="submit"])'); return ins.length > 0 && Array.prototype.every.call(ins, function(i){ var id = i.getAttribute("id"); return !!id && Array.prototype.some.call(d.querySelectorAll("label[for]"), function(l){ return l.getAttribute("for") === id; }); }); },
     hint:"每個 input 前面放一個 `<label for=\"…\">`，for 要跟 input 的 id 一樣。"}
  ],
  c1:[
    {t:"把卡片的 padding 改成 24px", ok:function(d, src, live){ return tgStyle(live, ".card", "paddingTop") === "24px"; },
     hint:function(d, src, live){ return "現在是 " + tgStyle(live, ".card", "paddingTop") + "，把 `padding` 改成 `24px`。"; }},
    {t:"把卡片之間的 margin 改成 0，看兩張貼在一起", ok:function(d, src, live){ return tgStyle(live, ".card", "marginTop") === "0px"; },
     hint:"把 `margin: 12px;` 改成 `margin: 0;`。"}
  ],
  c2:[
    {t:"讓 A、B、C 頭尾貼齊兩邊", ok:function(d, src, live){ return tgStyle(live, ".row", "justifyContent") === "space-between"; },
     hint:function(d, src, live){ var j = tgStyle(live, ".row", "justifyContent"); return "現在是 `" + j + "`，改成 `space-between`。"; }},
    {t:"把 gap 改大到 16px 以上", ok:function(d, src, live){ return parseInt(tgStyle(live, ".row", "columnGap"), 10) >= 16; },
     hint:"把 `gap: 8px;` 改成 `gap: 16px;`。不過用了 space-between 之後，gap 的效果會比較不明顯喔。"}
  ],
  c3:[
    {t:"改成 4 欄", ok:function(d, src, live){ var g = tgStyle(live, ".g", "gridTemplateColumns"); return !!g && g.trim().split(/\s+/).length === 4; },
     hint:"把 `repeat(3, 1fr)` 的 3 改成 4。"},
    {t:"讓第一格橫跨 2 欄", ok:function(d, src, live){ var it = live ? live.querySelectorAll(".g > div") : []; return it.length > 1 && it[0].getBoundingClientRect().width > it[1].getBoundingClientRect().width * 1.6; },
     hint:function(d){ return d.querySelector(".g > div[class]") ? "那一格有 class 了，再寫一條規則：`.big { grid-column: span 2; }`。" : "幫第一個 `<div>` 加上 `class=\"big\"`，再寫 `.big { grid-column: span 2; }`。"; }}
  ],
  c5:[
    {t:"把 `--main-color` 換成別的顏色", ok:function(d, src, live){ var c = tgStyle(live, "h2", "color"); return !!c && c !== "rgb(12, 124, 113)" && c !== DEFAULT_TEXT; },
     hint:"只改 `:root` 裡那一行的色碼，例如換成 `tomato`。"},
    {t:"加一個 `--radius` 變數，讓按鈕變圓角", ok:function(d, src, live){ return /--radius\s*:/.test(cssOf(d)) && parseFloat(tgStyle(live, ".btn", "borderTopLeftRadius")) > 0; },
     hint:function(d){ return /--radius\s*:/.test(cssOf(d)) ? "變數定義好了，在 `.btn` 裡加 `border-radius: var(--radius);`。" : "在 `:root` 裡加 `--radius: 8px;`，再讓 `.btn` 用 `border-radius: var(--radius);`。"; }}
  ]
};

Object.keys(TRY_GOALS).forEach(function(id){ if (LESSONS[id] && LESSONS[id].tr) LESSONS[id].tr.goals = TRY_GOALS[id]; });
