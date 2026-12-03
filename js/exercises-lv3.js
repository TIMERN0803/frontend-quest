/* Lv2 補充（Auto Layout）和 Lv3 工具山脈（Tailwind 與 token）的練功場題目。要在 exercises-lv2.js 之後載入。 */
"use strict";

function classesOf(d){ var out = []; Array.prototype.forEach.call(d.querySelectorAll("[class]"), function(e){ out = out.concat(e.getAttribute("class").split(/\s+/)); }); return out.filter(Boolean); }
function px(v){ return parseFloat(v) || 0; }
var TOKEN_CLASS = /^(?:[a-z]+:)?(bg|text|border)-(primary|on-primary|surface|surface-muted|text|text-muted|border|danger|on-danger)$/;

var C7_HTML = '<div class="toolbar">\n  <div>Logo</div>\n  <div>搜尋</div>\n  <div>登入</div>\n</div>\n<div class="stack">\n  <div>標題</div>\n  <div>內文</div>\n  <div>按鈕</div>\n</div>';
WORK.c7 = { live:true, liveWidth:600, start:"<style>\n  /* Figma 的 Auto Layout 設定，請翻譯成 CSS：\n     .toolbar → 方向：水平 →、Gap 12、Padding 上下 16 左右 24、垂直置中、Spacing mode：Space between\n     .stack   → 方向：垂直 ↓、Gap 8、Padding 16\n  */\n  .toolbar { background: #e8edf1; }\n  .stack { background: #fef3c7; margin-top: 12px; }\n  .toolbar div, .stack div { background: #0c7c71; color: white; padding: 4px 10px; }\n\n</style>\n" + C7_HTML + "\n", checks:[
  {t:"`.toolbar` 開了 Auto Layout，方向是水平", ok:function(d, src, live){ var c = cs(live.querySelector(".toolbar")); return c.display === "flex" && c.flexDirection === "row"; }, hint:"`.toolbar { display: flex; }`，水平是預設方向。"},
  {t:"`.toolbar` 的 Gap 12、Padding 上下 16 左右 24", ok:function(d, src, live){ var c = cs(live.querySelector(".toolbar")); return c.columnGap === "12px" && c.paddingTop === "16px" && c.paddingBottom === "16px" && c.paddingLeft === "24px" && c.paddingRight === "24px"; }, hint:"`gap: 12px; padding: 16px 24px;`（先寫上下、再寫左右）。"},
  {t:"`.toolbar` 垂直置中、Space between", ok:function(d, src, live){ var c = cs(live.querySelector(".toolbar")); return c.alignItems === "center" && c.justifyContent === "space-between"; }, hint:"`align-items: center; justify-content: space-between;`。"},
  {t:"`.stack` 是垂直的 Auto Layout，Gap 8、Padding 16", ok:function(d, src, live){ var c = cs(live.querySelector(".stack")); return c.display === "flex" && c.flexDirection === "column" && c.rowGap === "8px" && c.paddingTop === "16px" && c.paddingLeft === "16px"; }, hint:"`.stack { display: flex; flex-direction: column; gap: 8px; padding: 16px; }`。"},
  {t:"沒有修改原本的 HTML", ok:function(d){ return d.querySelectorAll(".toolbar > div").length === 3 && d.querySelectorAll(".stack > div").length === 3 && !d.querySelector("[style]"); }, hint:"練習的是 CSS，HTML 保持原樣。"}
]};

WORK.t1 = { live:true, tw:true, start:"<!-- 只用 Tailwind class 做一張卡片，不要寫 <style>，也不要用 style 屬性 -->\n<div class=\"\">\n  <h3 class=\"\">我的第一張 Tailwind 卡片</h3>\n  <p class=\"\">只用 class，沒有寫 CSS</p>\n</div>\n", checks:[
  {t:"沒有手寫 CSS（沒有 `<style>`、沒有 `style=`）", ok:function(d){ return !d.querySelector("style") && !d.querySelector("[style]"); }, hint:"這一題全部用 class 完成。"},
  {t:"卡片四邊都有內距", ok:function(d, src, live){ var c = cs(live.querySelector(".pv > div")); return px(c.paddingTop) >= 8 && px(c.paddingLeft) >= 8 && px(c.paddingRight) >= 8 && px(c.paddingBottom) >= 8; }, hint:"在外層 div 的 class 加上 `p-4`。"},
  {t:"卡片有圓角和陰影", ok:function(d, src, live){ var c = cs(live.querySelector(".pv > div")); return px(c.borderTopLeftRadius) > 0 && c.boxShadow !== "none"; }, hint:"`rounded-lg shadow-md`。"},
  {t:"卡片有背景色", ok:function(d, src, live){ var c = cs(live.querySelector(".pv > div")).backgroundColor; return c !== "rgba(0, 0, 0, 0)" && c !== "transparent"; }, hint:"例如 `bg-white` 或 `bg-teal-50`。預覽本身是白色，用淺色更看得出來。"},
  {t:"標題或內文改了文字顏色", ok:function(d, src, live){ return Array.prototype.some.call(live.querySelectorAll(".pv h3, .pv p"), function(e){ return cs(e).color !== "rgb(26, 26, 26)"; }); }, hint:"例如 `text-slate-500`、`text-teal-700`。"}
]};

WORK.t2 = { live:true, tw:true, liveWidth:600, start:"<!-- 用 Tailwind class 排出導覽列：Logo 在左、連結在右、上下置中，連結之間有間距。不寫 CSS -->\n<nav class=\"bg-slate-800 text-white\">\n  <b class=\"text-lg\">我的網站</b>\n  <div class=\"\">\n    <a>首頁</a>\n    <a>作品</a>\n    <a>關於</a>\n  </div>\n</nav>\n", checks:[
  {t:"沒有手寫 CSS", ok:function(d){ return !d.querySelector("style") && !d.querySelector("[style]"); }, hint:"全部用 class。"},
  {t:"`<nav>` 用了 `flex`", ok:function(d, src, live){ return cs(live.querySelector("nav")).display === "flex"; }, hint:"在 nav 的 class 加 `flex`。"},
  {t:"導覽列有內距", ok:function(d, src, live){ var c = cs(live.querySelector("nav")); return px(c.paddingLeft) >= 8 && px(c.paddingTop) >= 4; }, hint:"`px-6 py-3`。"},
  {t:"Logo 在左邊、連結靠右邊", ok:function(d, src, live){ var nav = live.querySelector("nav"), n = box(nav), c = cs(nav), logo = box(live.querySelector("nav b")), links = box(live.querySelector("nav div")); return logo.left < links.left && Math.abs(n.right - px(c.paddingRight) - links.right) <= 2; }, hint:"`justify-between` 會把 Logo 和連結推到兩端。"},
  {t:"Logo 和連結上下置中", ok:function(d, src, live){ return cs(live.querySelector("nav")).alignItems === "center"; }, hint:"`items-center`。"},
  {t:"三個連結排成一排，彼此至少相隔 12px", ok:function(d, src, live){ var a = live.querySelectorAll("nav a"); return a.length === 3 && sameRow(a) && box(a[1]).left - box(a[0]).right >= 12 && box(a[2]).left - box(a[1]).right >= 12; }, hint:"包住連結的 div 加上 `flex gap-4`。"}
]};

WORK.t3 = { live:true, tw:true, liveWidth:960, rwd:true, start:"<!-- 手機（375px）排一欄、電腦（960px）排三欄。只用 Tailwind class -->\n<div class=\"grid gap-4\">\n  <div class=\"p-4 bg-teal-100\">卡片 1</div>\n  <div class=\"p-4 bg-teal-100\">卡片 2</div>\n  <div class=\"p-4 bg-teal-100\">卡片 3</div>\n</div>\n", checks:[
  {t:"用了響應式前綴（`sm:`、`md:` 或 `lg:`）", ok:function(d){ return classesOf(d).some(function(c){ return /^(sm|md|lg):/.test(c); }); }, hint:"例如 `md:grid-cols-3`。"},
  {t:"電腦（960px）上三張卡片排成一排", ok:function(d, src, live, at){ var r = at(960); return sameRow(r.querySelectorAll(".pv > div > div")); }, hint:"在 grid 容器加 `md:grid-cols-3`。"},
  {t:"手機（375px）上三張卡片直排", ok:function(d, src, live, at){ return stacked(at(375).querySelectorAll(".pv > div > div")); }, hint:"沒有前綴的部分是手機版，`grid-cols-1` 或什麼都不加，就是一欄。"},
  {t:"沒有手寫 CSS", ok:function(d){ return !d.querySelector("style") && !d.querySelector("[style]"); }, hint:"這題用 class 就能完成。"}
]};

WORK.t4 = { live:true, tw:true, draftVer:2, start:"<style>\n  /* 公司的 token 檔（已經寫好，不用改）：primitive → semantic */\n  :root {\n    --primitive-teal-600: #0c7c71;\n    --primitive-white: #ffffff;\n    --color-action-primary: var(--primitive-teal-600);\n    --color-on-action-primary: var(--primitive-white);\n  }\n\n  /* Tailwind v4：在 @theme 裡把 semantic token 接進來。\n     1. 定義 --color-brand，指到 var(--color-action-primary)\n     2. 定義 --color-on-brand，指到 var(--color-on-action-primary) */\n  @theme inline {\n\n  }\n</style>\n<!-- 3. 用 bg-brand 和 text-on-brand 把 token 套到兩個按鈕上 -->\n<button class=\"px-4 py-2 rounded-md\">加入購物車</button>\n<button class=\"px-4 py-2 rounded-md\">立即購買</button>\n", checks:[
  {t:"在 `@theme` 裡定義了 `--color-brand` 和 `--color-on-brand`", ok:function(d){ var m = /@theme[^{]*\{([^}]*)\}/.exec(cssOf(d).replace(/\/\*[\s\S]*?\*\//g, "")); return !!m && /--color-brand\s*:\s*[^;]+;?/.test(m[1]) && /--color-on-brand\s*:\s*[^;]+;?/.test(m[1]); }, hint:"在 `@theme inline { }` 裡寫 `--color-brand: …;` 和 `--color-on-brand: …;`。"},
  {t:"`@theme` 引用 semantic token，而不是直接寫色碼", ok:function(d){ var m = /@theme[^{]*\{([^}]*)\}/.exec(cssOf(d).replace(/\/\*[\s\S]*?\*\//g, "")); return !!m && /--color-brand\s*:\s*var\(\s*--color-action-primary\s*\)/.test(m[1]) && /--color-on-brand\s*:\s*var\(\s*--color-on-action-primary\s*\)/.test(m[1]); }, hint:"`--color-brand: var(--color-action-primary);`。這樣 token 檔改了，Tailwind 的 class 會一起變。"},
  {t:"兩個按鈕都用了 `bg-brand` 和 `text-on-brand`", ok:function(d){ var b = d.querySelectorAll("button"); return b.length === 2 && Array.prototype.every.call(b, function(x){ return x.classList.contains("bg-brand") && x.classList.contains("text-on-brand"); }); }, hint:"兩個 button 的 class 都要加上這兩個。"},
  {t:"按鈕真的變成品牌色", ok:function(d, src, live){ var b = live.querySelectorAll("button"); return b.length === 2 && Array.prototype.every.call(b, function(x){ return cs(x).backgroundColor === "rgb(12, 124, 113)"; }); }, hint:"如果顏色沒出現，檢查 token 的名字是不是 `--color-brand`（要有 `--color-` 開頭）。"},
  {t:"沒有把色碼直接寫在按鈕上", ok:function(d){ return !d.querySelector("[style]") && !classesOf(d).some(function(c){ return /\[#/.test(c); }); }, hint:"顏色只寫在 token 裡一次，按鈕只用 token 的 class，之後改顏色才不用一個一個改。"}
]};

var T5_BTN = '<button class="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-2 text-sm font-medium text-on-primary hover:opacity-90 disabled:opacity-50">';
function lineAns(src, n){ var l = String(src).split("\n").filter(function(x){ return x.indexOf(n + ".") === 0; })[0] || ""; var m = /[：:]([^：:]*)$/.exec(l); return m ? m[1].trim() : ""; }
WORK.t5 = { mode:"text", start:"讀讀看這個按鈕上的 class，回答下面四題：\n" + T5_BTN + "\n\n1. 按鈕左右的內距是幾 px？（只寫數字）：\n2. 背景色來自哪裡？（A：Tailwind 內建色票　B：DS 的 token）：\n3. 哪一個 class 讓圖示和文字之間有距離？：\n4. 按鈕停用（disabled）時會怎樣？：\n", checks:[
  {t:"第 1 題：左右內距", ok:function(d, src){ return /^24\s*(px)?$/i.test(lineAns(src, 1)); }, hint:"左右是 x：`px-6`，數字 × 4。"},
  {t:"第 2 題：背景色的來源", ok:function(d, src){ return /^(B|Ｂ)\b|^(B|Ｂ)$|DS|token/i.test(lineAns(src, 2)); }, hint:"`primary` 不是「色名-數字」的格式。"},
  {t:"第 3 題：圖示和文字之間的距離", ok:function(d, src){ return /^`?gap-2`?$/.test(lineAns(src, 3)); }, hint:"排版那一組裡，管「項目之間距離」的 class。"},
  {t:"第 4 題：停用時的樣子", ok:function(d, src){ return /半透明|透明|變淡|淡|opacity|50/.test(lineAns(src, 4)); }, hint:"找 `disabled:` 開頭的那個 class。"}
]};

WORK["boss-lv3"] = { live:true, tw:true, tokens:true, liveWidth:960, rwd:true, start:"<!-- Boss 戰：只用 Tailwind class 和 DS token，做出一張商品卡片。\n     可以用的 token class：bg-primary、text-on-primary、bg-surface、bg-surface-muted、\n     text-text、text-text-muted、border-border\n     不要寫 <style>，也不要用 style 屬性 -->\n<div class=\"\">\n  <div class=\"\">商品圖</div>\n  <h3 class=\"\">手沖咖啡杯</h3>\n  <p class=\"\">NT$ 680</p>\n  <button class=\"\">加入購物車</button>\n</div>\n", checks:[
  {t:"沒有手寫 CSS（沒有 `<style>`、沒有 `style=`）", ok:function(d){ return !d.querySelector("style") && !d.querySelector("[style]"); }, hint:"全部用 class。token 已經幫你準備好了。"},
  {t:"用 flex 或 grid 排版", ok:function(d, src, live){ return anyLayout(live, ["flex", "grid", "inline-flex"]); }, hint:"例如外層卡片加 `flex flex-col gap-3`。"},
  {t:"至少用到一個 token 顏色 class", ok:function(d){ return classesOf(d).some(function(c){ return TOKEN_CLASS.test(c); }); }, hint:"例如按鈕用 `bg-primary text-on-primary`。"},
  {t:"沒有 `bg-[#hex]`、`p-[13px]` 這類硬寫值", ok:function(d){ return !classesOf(d).some(function(c){ return /\[/.test(c); }); }, hint:"顏色用 token class，間距和圓角用 `p-4`、`rounded-lg` 這種標準刻度。"},
  {t:"卡片有內距和圓角", ok:function(d, src, live){ var c = cs(live.querySelector(".pv > div")); return px(c.paddingTop) >= 8 && px(c.borderTopLeftRadius) > 0; }, hint:"外層 div 加 `p-4 rounded-lg`。"},
  {t:"按鈕有背景色和內距", ok:function(d, src, live){ var b = live.querySelector("button"); if (!b) return false; var c = cs(b); return c.backgroundColor !== "rgba(0, 0, 0, 0)" && c.backgroundColor !== "rgb(239, 239, 239)" && px(c.paddingLeft) >= 8; }, hint:"`bg-primary text-on-primary px-4 py-2 rounded-md`。"},
  {t:"手機（375px）上不會左右超出畫面", ok:function(d, src, live, at){ return fitsWidth(at(375), 375); }, hint:"不要用很大的固定寬度，用 `w-full` 或 `max-w-sm`。"}
]};

/* ---------- 新的學習計畫：t6 不准硬寫值 ---------- */
var T6_START = "<!-- 這兩顆 Button 是從別的專案複製來的，裡面有很多 [ ] 硬寫值。\n     把每一個 [ ] 都換掉：\n     顏色 → token class：bg-primary、text-on-primary、bg-surface-muted、text-text、border-border\n     間距、圓角、字級 → 標準刻度：px-4、py-2、gap-2、rounded-md、text-sm\n     不要寫 <style>，也不要用 style 屬性 -->\n<div class=\"flex gap-2\">\n  <button class=\"inline-flex items-center gap-[6px] rounded-[7px] bg-[#0c7c71] px-[15px] py-[9px] text-[13px] text-[#ffffff]\">送出</button>\n  <button class=\"rounded-[7px] border border-[#d1d5db] bg-[#f1f5f9] px-[15px] py-[9px] text-[13px] text-[#1f2937]\">取消</button>\n</div>\n";
WORK.t6 = { live:true, tw:true, tokens:true, start:T6_START, checks:[
  {t:"沒有任何 `[ ]` 硬寫值", ok:function(d){ return !classesOf(d).some(function(c){ return /\[/.test(c); }); }, hint:function(d){ var left = classesOf(d).filter(function(c){ return /\[/.test(c); }); return "還剩：" + left.map(function(c){ return "`" + c + "`"; }).join("、") + "。"; }},
  {t:"「送出」用 token：`bg-primary`、`text-on-primary`", ok:function(d){ var b = d.querySelectorAll("button")[0]; return !!b && b.classList.contains("bg-primary") && b.classList.contains("text-on-primary"); }, hint:"`bg-[#0c7c71]` → `bg-primary`，`text-[#ffffff]` → `text-on-primary`。"},
  {t:"「取消」用 token：`bg-surface-muted`、`text-text`、`border-border`", ok:function(d){ var b = d.querySelectorAll("button")[1]; return !!b && ["bg-surface-muted","text-text","border-border"].every(function(c){ return b.classList.contains(c); }); }, hint:"`bg-[#f1f5f9]` → `bg-surface-muted`，`text-[#1f2937]` → `text-text`，`border-[#d1d5db]` → `border-border`。"},
  {t:"兩顆按鈕還有內距、圓角和小字", ok:function(d, src, live){ var b = live.querySelectorAll("button"); return b.length === 2 && Array.prototype.every.call(b, function(x){ var c = cs(x); return px(c.paddingLeft) >= 8 && px(c.paddingTop) >= 4 && px(c.borderTopLeftRadius) > 0 && px(c.fontSize) <= 14; }); }, hint:"`px-[15px] py-[9px]` → `px-4 py-2`，`rounded-[7px]` → `rounded-md`，`text-[13px]` → `text-sm`。"},
  {t:"「送出」真的是主色、「取消」有邊框", ok:function(d, src, live){ var b = live.querySelectorAll("button"); return b.length === 2 && cs(b[0]).backgroundColor === "rgb(12, 124, 113)" && cs(b[1]).borderTopStyle === "solid" && cs(b[1]).borderTopColor === "rgb(209, 213, 219)"; }, hint:"確認 token class 的名字沒有拼錯。"},
  {t:"沒有手寫 CSS", ok:function(d){ return !d.querySelector("style") && !d.querySelector("[style]"); }, hint:"全部用 class。"}
]};
