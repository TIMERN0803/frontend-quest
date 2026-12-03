/* 第二階段新增的練功場題目：CSS 除錯（c10、c11）、JS 橋接（j1–j4）、公司實務支線的真實環境任務（e1–e4、g5、g6）、
   B2B 後台情境（b1–b5）。要在 exercises-lv5.js 之後載入（會用到 ans、cssOf、sameRow、fitsWidth、templateOf、scriptOf 這些小工具）。
   檢查分四種（kind）：format 格式、behavior 行為、explain 理解、real 實務（貼真實輸出，Mentor 抽查）。 */
"use strict";

/* ---------- 小工具 ---------- */
/* 「1. 問題？：答案」：取出第 n 題「？：」後面的答案 */
function qans(src, n){
  var m = new RegExp("^\\s*" + n + "\\.\\s[^\\n]*$", "m").exec(String(src)); if (!m) return "";
  var line = m[0], k = line.search(/[？?]\s*[：:]/);
  if (k >= 0) return line.slice(k).replace(/^[？?]\s*[：:]/, "").trim();
  k = Math.max(line.lastIndexOf("："), line.lastIndexOf(":"));
  return k < 0 ? "" : line.slice(k + 1).trim();
}
/* 第 n 題到第 n+1 題（或下一個「A.」「B.」小標）之間貼上的多行內容，不含題目那一行 */
function qblock(src, n){
  var lines = String(src).split("\n"), out = [], on = false;
  for (var i = 0; i < lines.length; i++){
    var l = lines[i];
    if (new RegExp("^\\s*" + n + "\\.\\s").test(l)){ on = true; var a = qans(src, n); if (a) out.push(a); continue; }
    if (on && (/^\s*\d+\.\s/.test(l) || /^[A-Z]\.\s/.test(l))) break;
    if (on) out.push(l);
  }
  return out.join("\n").replace(/（貼在[^）]*）/g, "").trim();
}
function nospace(s){ return String(s).replace(/[\s'"`「」]/g, ""); }
/* CSS 裡「原因：」註解寫了什麼 */
function causeOf(css){ var m = /原因[：:]\s*([^*]*)\*\//.exec(css); return m ? m[1].replace(/（[^）]*）/g, "").trim() : ""; }
/* 把 :hover、:focus-visible 換成 class，在畫面外畫出來，就能檢查「滑過去」「鍵盤聚焦」時的樣子 */
function pseudoRender(src, W, tokens){
  var css = String(src).replace(/:hover/g, ".__hover").replace(/:focus-visible/g, ".__fv").replace(/:focus(?![-\w])/g, ".__focus");
  var h = document.createElement("div");
  h.style.cssText = "position:absolute;left:-99999px;top:0;width:" + W + "px;visibility:hidden";
  document.body.appendChild(h);
  var r = h.attachShadow({mode:"open"});
  r.innerHTML = '<style>:host{display:block}.pv{all:initial;display:block;box-sizing:border-box;width:' + W + 'px;font-family:system-ui,sans-serif;color:#1a1a1a;background:#fff;padding:14px 16px;line-height:1.5;font-size:16px}' + (tokens ? DS_TOKENS : "") + '</style><div class="pv">' + prepSrc(css, W) + '</div>';
  return {root:r, done:function(){ h.remove(); }};
}
function withPseudo(src, fn){ var R = pseudoRender(src, 600); try { return fn(R.root); } finally { R.done(); } }
/* CSS 規則（去掉註解）：[{sel, body}] */
function cssRules(css){
  var out = [], re = /([^{}]+)\{([^{}]*)\}/g, m, c = String(css).replace(/\/\*[\s\S]*?\*\//g, "");
  while ((m = re.exec(c))) out.push({sel:m[1].trim(), body:m[2]});
  return out;
}
var COLOR_LITERAL = /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|\b(red|blue|green|teal|black|white|gray|grey|orange)\b/i;

/* ---------- Lv2：CSS 除錯 ---------- */
var C10_START = "<style>\n  /* 原因：（先用 DevTools 找出是哪個元素、哪個屬性讓畫面超出去，寫在這裡，再改下面的 CSS） */\n" +
  "  .filterbar { display: flex; gap: 8px; padding: 8px; border: 1px solid #d1d5db; }\n" +
  "  .filterbar .search { width: 320px; flex-shrink: 0; }\n" +
  "  .row { display: flex; gap: 8px; align-items: center; padding: 8px 0; }\n" +
  "  .row .name { white-space: nowrap; }\n" +
  "  .table-wrap { margin-top: 8px; }\n" +
  "  table { min-width: 640px; border-collapse: collapse; }\n" +
  "  th, td { border: 1px solid #d1d5db; padding: 4px 8px; text-align: left; }\n" +
  "</style>\n" +
  "<div class=\"filterbar\">\n  <input class=\"search\" placeholder=\"搜尋訂單編號或客戶\">\n  <button>查詢</button>\n  <button>重設</button>\n</div>\n" +
  "<div class=\"row\">\n  <span class=\"badge\">處理中</span>\n  <span class=\"name\">PATRON-WK-ENTERPRISE-ANNUAL-LICENSE-RENEWAL-2027-TAIPEI-HQ</span>\n  <button>編輯</button>\n</div>\n" +
  "<div class=\"table-wrap\">\n  <table>\n    <tr><th>訂單</th><th>客戶</th><th>狀態</th><th>金額</th><th>建立日期</th></tr>\n    <tr><td>A001</td><td>台北總公司</td><td>處理中</td><td>12,000</td><td>2026/12/01</td></tr>\n  </table>\n</div>\n";
WORK.c10 = { live:true, liveWidth:360, rwd:true, start:C10_START, howto:[
    "右邊預覽切到 **手機 375px**，畫面會左右超出去。先不要改程式碼。",
    "在預覽上按右鍵 → 檢查，用 DevTools 一個一個點元素，看是誰比畫面還寬（Elements 面板選到元素時，畫面上會標出它的寬度）。",
    "把你找到的原因寫在最上面的 `原因：` 註解裡，寫出是哪個元素、哪個屬性。",
    "再改 CSS：搜尋框要能縮、長名稱變成一行加省略號、表格只在自己的容器裡橫向捲動。不要改 HTML。"
  ], checks:[
  {t:"先寫下原因：哪個元素、哪個屬性造成超出", kind:"explain", ok:function(d){ var c = causeOf(cssOf(d)); return c.length >= 10 && [/flex-shrink|shrink|縮/i, /min-width|最小寬/i, /nowrap|不換行|white-space/i, /overflow|捲動|溢出|超出/i, /320|寬度|width/i].filter(function(r){ return r.test(c); }).length >= 2; },
   hint:"原因要寫出至少兩個你在 DevTools 看到的關鍵：例如哪個元素設了固定寬度又不准縮、哪段文字不換行。"},
  {t:"窄畫面時 FilterBar 沒有超出框線，搜尋框會縮", ok:function(d, src, live, at){ var r = at(360), f = r.querySelector(".filterbar"), s = r.querySelector(".search"); return !!f && !!s && f.scrollWidth <= f.clientWidth + 1 && s.getBoundingClientRect().width < 320 && s.getBoundingClientRect().width >= 60; },
   hint:"flex 子項預設會縮（flex-shrink: 1），但這裡被關掉了；固定寬度也可以改成 `flex: 1` 加上 `min-width: 0`。"},
  {t:"長名稱只顯示一行，超出的部分變成省略號", ok:function(d, src, live, at){ var r = at(360), n = r.querySelector(".row .name"), row = r.querySelector(".row"); if (!n || !row) return false; var c = getComputedStyle(n); return c.textOverflow === "ellipsis" && c.whiteSpace === "nowrap" && /hidden|clip/.test(c.overflowX) && row.scrollWidth <= row.clientWidth + 1 && n.getBoundingClientRect().right <= row.getBoundingClientRect().right + 1; },
   hint:"省略號要三件事一起：`overflow: hidden`、`text-overflow: ellipsis`、`white-space: nowrap`。在 flex 裡還要讓它能縮到比文字短：`min-width: 0`。"},
  {t:"表格太寬時，只在自己的容器裡橫向捲動", ok:function(d, src, live, at){ var r = at(360), w = r.querySelector(".table-wrap"), t = r.querySelector("table"); if (!w || !t) return false; return /auto|scroll/.test(getComputedStyle(w).overflowX) && t.getBoundingClientRect().width >= 600 && w.getBoundingClientRect().width <= 340; },
   hint:"表格本身維持 640px，讓外面的 `.table-wrap` 負責捲動：`overflow-x: auto`。"},
  {t:"整頁在手機上不再左右超出", ok:function(d, src, live, at){ return fitsWidth(at(360), 360); }, hint:"上面三項都修好，整頁就不會超出了。"},
  {t:"沒有改 HTML、沒有用 `!important`", kind:"format", ok:function(d){ return !!d.querySelector(".filterbar .search") && !!d.querySelector(".row .name") && !!d.querySelector(".table-wrap table") && !/!important/.test(cssOf(d)) && !d.querySelector("[style]"); }, hint:"這一題只改 CSS。"}
]};

var C11_START = "<style>\n  /* 原因：（先在 DevTools 的 Styles 面板強制開啟 :hover，看是哪一條規則贏了，寫在這裡） */\n" +
  "  .toolbar .btn:hover { background: #0a5f57; }\n" +
  "  .btn { background: #0c7c71; color: #fff; border: 0; padding: 8px 16px; border-radius: 6px; cursor: pointer; }\n" +
  "  .btn:disabled { background: #cbd5e1; color: #64748b; cursor: not-allowed; }\n" +
  "  .btn:focus { outline: none; }\n" +
  "</style>\n<div class=\"toolbar\">\n  <button class=\"btn\">儲存</button>\n  <button class=\"btn\" disabled>匯出</button>\n</div>\n";
WORK.c11 = { live:true, start:C11_START, howto:[
    "在電腦上：右鍵點「匯出」按鈕 → 檢查。在 Styles 面板按 `:hov`，勾選 `:hover`，看 background 是哪一條規則給的，哪一條被劃掉了。",
    "數一數兩條規則的權重：`.toolbar .btn:hover` 和 `.btn:disabled` 各有幾個 class／偽類？",
    "用 Tab 鍵移到「儲存」：看得到聚焦的外框嗎？找出是哪一行把它拿掉的。",
    "把原因寫在 `原因：` 註解裡，再修 CSS。不能用 `!important`，也不能改 HTML。"
  ], checks:[
  {t:"先寫下原因：哪一條規則贏了、為什麼", kind:"explain", ok:function(d){ var c = causeOf(cssOf(d)); return c.length >= 10 && /權重|specificity|優先|贏|覆蓋|蓋掉/i.test(c) && /hover|disabled|toolbar|outline|focus/i.test(c); },
   hint:"寫出是哪兩條規則在搶、誰的權重比較高；也可以順便寫 outline 是被哪一行拿掉的。"},
  {t:"滑過停用的「匯出」時，顏色不會變", ok:function(d, src){ return withPseudo(src, function(r){ var b = r.querySelector(".btn[disabled]"); if (!b) return false; b.classList.add("__hover"); return getComputedStyle(b).backgroundColor === "rgb(203, 213, 225)"; }); },
   hint:"讓 hover 只對能按的按鈕生效（例如 `:not(:disabled)`），或讓 disabled 的規則權重夠高。"},
  {t:"滑過可以按的「儲存」時，還是會變深色", ok:function(d, src){ return withPseudo(src, function(r){ var b = r.querySelector(".btn:not([disabled])"); if (!b) return false; var base = getComputedStyle(b).backgroundColor; b.classList.add("__hover"); return getComputedStyle(b).backgroundColor === "rgb(10, 95, 87)" && base === "rgb(12, 124, 113)"; }); },
   hint:"修 disabled 的時候，不要把一般按鈕的 hover 效果一起拿掉。"},
  {t:"用鍵盤聚焦時有清楚的外框（`:focus-visible`）", ok:function(d, src){ if (!/:focus-visible/.test(cssOf(d))) return false; return withPseudo(src, function(r){ var b = r.querySelector(".btn:not([disabled])"); if (!b) return false; b.classList.add("__fv", "__focus"); var c = getComputedStyle(b); return c.outlineStyle !== "none" && parseFloat(c.outlineWidth) >= 2; }); },
   hint:"`.btn:focus-visible { outline: 2px solid ...; outline-offset: 2px; }`，只在鍵盤操作時出現。"},
  {t:"沒有用 `!important`、沒有改 HTML", kind:"format", ok:function(d){ return !/!important/.test(cssOf(d)) && d.querySelectorAll(".toolbar .btn").length === 2 && d.querySelectorAll(".btn[disabled]").length === 1 && !d.querySelector("[style]"); }, hint:"用權重或選擇器解決，不要靠 `!important`。"}
]};

/* ---------- Lv4：JS 橋接（讀懂就好，答案要寫出實際的值） ---------- */
WORK.j1 = { mode:"text", kind:"explain", start:"讀下面這段程式碼（就像元件的 <script setup> 裡會看到的），在每題的「？：」後面寫答案。\n\nconst size = 'md'\nlet count = 3\nconst disabled = false\nconst price = '120'\nconst total = Number(price) + 30\ncount = count + 1\n\n1. size 的型別是 String、Number 還是 Boolean？：\n2. disabled 的型別是什麼？：\n3. 執行完之後，count 是多少？：\n4. total 是多少？：\n5. 如果寫 price + 30（沒有 Number），會得到什麼？：\n6. 下面哪一行會出錯？A. count = 10　B. size = 'lg'？：\n", checks:[
  {t:"第 1 題：size 的型別", ok:function(d, src){ return /^(string|字串)$/i.test(qans(src, 1)); }, hint:"值有用引號包起來的，就是文字。"},
  {t:"第 2 題：disabled 的型別", ok:function(d, src){ return /^(boolean|布林|布林值)$/i.test(qans(src, 2)); }, hint:"只有 true 和 false 兩種值的型別。"},
  {t:"第 3 題：count 最後的值", ok:function(d, src){ return /^4$/.test(qans(src, 3)); }, hint:"let 可以重新指定：一開始 3，最後一行又加了 1。"},
  {t:"第 4 題：total", ok:function(d, src){ return /^150$/.test(qans(src, 4)); }, hint:"`Number('120')` 會把文字變成數字。"},
  {t:"第 5 題：文字加數字", ok:function(d, src){ return /^12030$/.test(nospace(qans(src, 5))); }, hint:"文字 + 數字，JavaScript 會把它們「接起來」，不是相加。"},
  {t:"第 6 題：哪一行會出錯", ok:function(d, src){ return /^(B|Ｂ)\b|^B$/i.test(qans(src, 6).replace(/^[（(]?/, "")); }, hint:"const 宣告之後不能重新指定；let 可以。"}
]};
WORK.j2 = { mode:"text", kind:"explain", start:"讀下面這段程式碼，在每題的「？：」後面寫出結果。陣列請用 [ ] 寫，例如 [1, 2]。\n\nconst user = { name: 'Amy', role: 'admin', tags: ['vip', 'new'] }\nconst items = [3, 8, 12]\nconst double = (n) => n * 2\nfunction label(text) { return '【' + text + '】' }\nconst big = items.filter((n) => n > 5)\nconst names = [{ id: 1, t: '草稿' }, { id: 2, t: '已送出' }].map((o) => o.t)\n\n1. user.role 是什麼？：\n2. user.tags[1] 是什麼？：\n3. items.length 是多少？：\n4. double(items[0]) 是多少？：\n5. big 是什麼？：\n6. names 是什麼？：\n", checks:[
  {t:"第 1 題：讀物件的屬性", ok:function(d, src){ return nospace(qans(src, 1)) === "admin"; }, hint:"`物件.屬性名稱` 拿到冒號右邊的值。"},
  {t:"第 2 題：陣列從 0 開始數", ok:function(d, src){ return nospace(qans(src, 2)) === "new"; }, hint:"[0] 是第一個、[1] 是第二個。"},
  {t:"第 3 題：陣列長度", ok:function(d, src){ return /^3$/.test(qans(src, 3)); }, hint:"length 是有幾個元素。"},
  {t:"第 4 題：呼叫箭頭函式", ok:function(d, src){ return /^6$/.test(qans(src, 4)); }, hint:"items[0] 是 3，丟進 double。"},
  {t:"第 5 題：filter 留下符合條件的", ok:function(d, src){ return nospace(qans(src, 5)) === "[8,12]"; }, hint:"filter 只留下讓條件成立的元素，順序不變。"},
  {t:"第 6 題：map 把每個元素換成新的值", ok:function(d, src){ return nospace(qans(src, 6)) === "[草稿,已送出]"; }, hint:"map 把每個物件換成它的 t。"}
]};
WORK.j3 = { mode:"text", kind:"explain", start:"讀下面這段程式碼，在每題的「？：」後面寫出結果。\n\nimport DsButton from './DsButton.vue'\nconst props = { variant: 'danger', size: 'sm', disabled: true }\nconst { variant, size } = props\nconst cls = variant === 'primary' ? 'bg-primary' : 'bg-danger'\nconst base = { size: 'md', rounded: true }\nconst merged = { ...base, ...props }\nconst more = [...['A', 'B'], 'C']\nexport const Default = { args: { label: 'OK' } }\n\n1. size（解構出來的）是什麼？：\n2. cls 是什麼？：\n3. merged.size 是什麼？：\n4. merged.rounded 是什麼？：\n5. more 是什麼？：\n6. `export const Default` 是給誰用的？A. 只有這個檔案自己　B. 其他檔案（例如 Storybook）可以 import？：\n", checks:[
  {t:"第 1 題：解構", ok:function(d, src){ return nospace(qans(src, 1)) === "sm"; }, hint:"`const { size } = props` 就是 `const size = props.size`。"},
  {t:"第 2 題：三元運算子", ok:function(d, src){ return nospace(qans(src, 2)) === "bg-danger"; }, hint:"`條件 ? 成立時 : 不成立時`。variant 是 'danger'，不等於 'primary'。"},
  {t:"第 3 題：展開時誰會贏", ok:function(d, src){ return nospace(qans(src, 3)) === "sm"; }, hint:"同名的屬性，寫在後面的會蓋掉前面的。"},
  {t:"第 4 題：沒被蓋掉的屬性", ok:function(d, src){ return /^true$/i.test(nospace(qans(src, 4))); }, hint:"props 裡沒有 rounded，所以留下 base 的值。"},
  {t:"第 5 題：陣列展開", ok:function(d, src){ return nospace(qans(src, 5)) === "[A,B,C]"; }, hint:"`...` 把陣列攤開，再接上後面的元素。"},
  {t:"第 6 題：export 的用途", ok:function(d, src){ return /^(B|Ｂ)\b|^B$/i.test(qans(src, 6)); }, hint:"export 出去，別的檔案才能 import。"}
]};
var J4_START = "<template>\n  <div class=\"p-3 flex flex-col gap-2\">\n    <!-- 1. 用 v-model 把輸入框綁到 keyword -->\n    <input placeholder=\"搜尋訂單\" class=\"border border-border rounded-md px-2 py-1\" />\n    <button type=\"button\" class=\"clear\">清除</button>\n    <!-- 3. 把 0 換成 filtered 的數量 -->\n    <p class=\"count\">共 0 筆</p>\n    <ul>\n      <!-- 4. 改成畫出 filtered -->\n      <li v-for=\"o in orders\" :key=\"o\">{{ o }}</li>\n    </ul>\n  </div>\n</template>\n\n<script setup>\nimport { ref, computed } from 'vue'\nconst orders = ['A001 台北', 'A002 台中', 'B003 台北', 'B004 高雄']\nconst keyword = ref('')\n// 2. 用 computed 算出 filtered：只留下包含 keyword 的訂單（提示：o.includes(...)）\n// 5. 清除按鈕被點擊時，把 keyword 改回 ''\n</script>\n";
function typeInto(api, text){ var i = api.q("input"); if (!i) return Promise.resolve(false); i.value = text; i.dispatchEvent(new Event("input")); return window.Vue.nextTick().then(function(){ return true; }); }
WORK.j4 = { mode:"vue", tw:true, tokens:true, start:J4_START, checks:[
  {t:"script 裡用了 `computed`", kind:"format", ok:function(a, T, src){ return /computed\s*\(/.test(scriptOf(src)); }, hint:"`const filtered = computed(() => orders.filter(...))`。", always:true},
  {t:"輸入「台北」時，清單只剩 2 筆", ok:function(a, T){ return T.render().then(function(b){ return typeInto(b, "台北").then(function(){ var ok = b.qa("li").length === 2; b.done(); return ok; }); }); }, hint:"輸入框要用 `v-model=\"keyword\"`，清單要畫 filtered。computed 裡讀 ref 的值要用 `.value`。"},
  {t:"「共 N 筆」跟著篩選結果變", ok:function(a, T){ return T.render().then(function(b){ return typeInto(b, "B00").then(function(){ var c = b.q(".count"), ok = !!c && /共\s*2\s*筆/.test(c.textContent) && b.qa("li").length === 2; b.done(); return ok; }); }); }, hint:"在 template 裡用 `{{ filtered.length }}`（template 裡不用寫 .value）。"},
  {t:"沒輸入時，4 筆都在", ok:function(a){ var c = a.q(".count"); return a.qa("li").length === 4 && !!c && /共\s*4\s*筆/.test(c.textContent); }, hint:"keyword 是空字串時，每個訂單都「包含」空字串。"},
  {t:"按「清除」會把輸入框清空，清單恢復 4 筆", ok:function(a, T){ return T.render().then(function(b){ return typeInto(b, "高雄").then(function(){ return b.click(".clear"); }).then(function(){ var i = b.q("input"), ok = !!i && i.value === "" && b.qa("li").length === 4; b.done(); return ok; }); }); }, hint:"`@click=\"keyword = ''\"`。在 template 裡改 ref 也不用寫 .value。"}
]};

/* ---------- 公司實務支線：本機真實環境（貼真實輸出，Mentor 可以抽查） ---------- */
WORK.e1 = { mode:"text", kind:"real", start:"三種環境要分清楚：\n- 瀏覽器模擬練習：這個網站的練功場和模擬終端機，改壞了也不會影響任何東西\n- 本機真實技術環境：你自己電腦上的 Node.js、套件管理工具、Git、編輯器\n- 公司正式專案：公司的 repo、分支規則、檢查流程、Jira，要照公司規範操作\n\n照 Mentor 給的步驟安裝好之後，在自己電腦的終端機執行指令，把「真實輸出」貼在「？：」後面。\n\n1. node -v 的輸出是什麼？：\n2. 套件管理工具的版本（npm -v、pnpm -v 或 yarn -v，照 Mentor 說的）是什麼？：\n3. git --version 的輸出是什麼？：\n4. Mentor 指定的 Node 版本是什麼（還沒問就寫「待確認」）？：\n5. Mentor 指定的套件管理工具是什麼（還沒問就寫「待確認」）？：\n", checks:[
  {t:"第 1 題：貼上 node -v 的真實輸出", ok:function(d, src){ return /^v\d+\.\d+\.\d+$/.test(qans(src, 1)); }, hint:"輸出長得像 `v22.11.0`，開頭有 v。"},
  {t:"第 2 題：貼上套件管理工具的版本", ok:function(d, src){ return /^\d+\.\d+\.\d+/.test(qans(src, 2)); }, hint:"只貼數字，長得像 `10.9.0`。"},
  {t:"第 3 題：貼上 git --version 的輸出", ok:function(d, src){ return /^git version \d+\.\d+/i.test(qans(src, 3)); }, hint:"輸出長得像 `git version 2.47.0`。"},
  {t:"第 4、5 題：寫下 Mentor 指定的版本和工具", kind:"format", ok:function(d, src){ return qans(src, 4).length >= 1 && qans(src, 5).length >= 1; }, hint:"網站不知道公司用哪個版本，請問 Mentor；還沒問到就先寫「待確認」。"},
  {t:"本機的 Node 主版本跟 Mentor 指定的一樣", ok:function(d, src){ var want = /(\d+)/.exec(qans(src, 4)), have = /^v(\d+)/.exec(qans(src, 1)); if (!want) return /待確認/.test(qans(src, 4)) && !!have; return !!have && have[1] === want[1]; }, hint:"主版本（第一個數字）不一樣的話，跟 Mentor 確認要不要換版本（例如用 nvm 切換）。"}
]};
var E2_START = "這是一個「範例專案」，不是公司的專案，只是用來練習讀 package.json。公司專案的實際答案，請另外跟 Mentor 確認。\n\n資料夾裡有：\n  package.json\n  pnpm-lock.yaml\n  src/\n  .storybook/\n\npackage.json：\n{\n  \"name\": \"demo-design-system\",\n  \"private\": true,\n  \"packageManager\": \"pnpm@9.12.0\",\n  \"scripts\": {\n    \"dev\": \"vite\",\n    \"build\": \"vue-tsc -b && vite build\",\n    \"storybook\": \"storybook dev -p 6006\",\n    \"build-storybook\": \"storybook build\",\n    \"type-check\": \"vue-tsc --noEmit\",\n    \"lint\": \"eslint .\"\n  },\n  \"dependencies\": { \"vue\": \"^3.5.0\" },\n  \"devDependencies\": { \"storybook\": \"^8.4.0\", \"vue-tsc\": \"^2.1.0\", \"eslint\": \"^9.0.0\", \"vite\": \"^6.0.0\" }\n}\n\n1. 這個專案用哪個套件管理工具？：\n2. 第一次拿到專案，安裝套件的完整指令是什麼？：\n3. 啟動 Storybook 的完整指令是什麼？：\n4. Storybook 會開在哪個 port？：\n5. 只做型別檢查、不打包，完整指令是什麼？：\n6. vue 寫 ^3.5.0，代表可以裝哪些版本？A. 只能 3.5.0　B. 3.5.0 以上、但不到 4.0.0　C. 任何版本？：\n";
WORK.e2 = { mode:"text", kind:"explain", start:E2_START, checks:[
  {t:"第 1 題：從 lock 檔和 packageManager 看出工具", ok:function(d, src){ return /^pnpm$/i.test(nospace(qans(src, 1))); }, hint:"看 lock 檔的名字：package-lock.json 是 npm、pnpm-lock.yaml 是 pnpm、yarn.lock 是 yarn。"},
  {t:"第 2 題：安裝指令", ok:function(d, src){ return /^pnpm\s+(install|i)$/i.test(qans(src, 2)); }, hint:"用第 1 題的工具加上 install。混用不同工具會產生另一份 lock 檔。"},
  {t:"第 3 題：啟動 Storybook", ok:function(d, src){ return /^pnpm\s+(run\s+)?storybook$/i.test(qans(src, 3)); }, hint:"scripts 裡的名稱要用「工具 run 名稱」執行，pnpm 可以省略 run。"},
  {t:"第 4 題：port", ok:function(d, src){ return /^6006$/.test(nospace(qans(src, 4))); }, hint:"看 storybook 那行的 -p。"},
  {t:"第 5 題：型別檢查", ok:function(d, src){ return /^pnpm\s+(run\s+)?type-check$/i.test(qans(src, 5)); }, hint:"找 scripts 裡執行 `vue-tsc --noEmit` 的那個名稱。"},
  {t:"第 6 題：^ 的意思", ok:function(d, src){ return /^(B|Ｂ)\b|^B$/i.test(qans(src, 6)); }, hint:"^ 允許更新小版本，但不會跳到下一個主版本。"}
]};
WORK.e3 = { mode:"text", kind:"real", start:"在公司 DS repo（或 Mentor 指定的專案）照 package.json 的 scripts 啟動 Storybook。\n\n1. 我用的啟動指令是什麼？：\n2. 終端機的真實輸出（貼上有網址的那幾行）？：\n（貼在這一行下面）\n\n3. 我打開的元件頁面（例如 Components/Button）是哪一個？：\n4. 我在 Controls 改了哪個 arg，畫面怎麼變？：\n", checks:[
  {t:"第 1 題：寫出實際用的指令", ok:function(d, src){ return /(npm|pnpm|yarn|bun|npx)\s+.*storybook/i.test(qans(src, 1)); }, hint:"照 package.json 的 scripts 和專案用的套件管理工具。"},
  {t:"第 2 題：貼上真實輸出，裡面有 Storybook 的網址", ok:function(d, src){ return /https?:\/\/(localhost|127\.0\.0\.1|[\w.-]+):\d{2,5}/i.test(qblock(src, 2)); }, hint:"啟動成功時，終端機會印出 `Local: http://localhost:6006/` 這類網址。"},
  {t:"第 3 題：寫出打開的元件頁面", kind:"format", ok:function(d, src){ return qans(src, 3).length >= 3; }, hint:"左側選單上的路徑。"},
  {t:"第 4 題：改了哪個 arg、畫面怎麼變", kind:"explain", ok:function(d, src){ return qans(src, 4).length >= 8; }, hint:"寫出 arg 的名字和你看到的變化。"}
]};
WORK.e4 = { mode:"text", kind:"real", start:"找出專案 scripts 裡負責檢查的指令（例如 lint、type-check、test），實際跑一次。哪些要跑、怎麼跑，以 Mentor 的說明為準。\n\n1. package.json 裡負責檢查的 scripts 有哪些（寫名稱，用、隔開）？：\n2. 我實際跑的指令是什麼？：\n3. 真實輸出（貼在下面）？：\n\n4. 結果是通過還是有錯？：\n5. 這個檢查在檢查什麼（用自己的話）？：\n", checks:[
  {t:"第 1 題：列出檢查用的 scripts", kind:"format", ok:function(d, src){ return qans(src, 1).length >= 3; }, hint:"打開 package.json 的 scripts，找跟檢查有關的名稱。"},
  {t:"第 2 題：寫出實際跑的指令", ok:function(d, src){ return /^(npm|pnpm|yarn|bun|npx)\s+\S+/i.test(qans(src, 2)); }, hint:"例如「套件管理工具 run 名稱」。"},
  {t:"第 3 題：貼上真實輸出（至少兩行）", ok:function(d, src){ var b = qblock(src, 3); return b.split("\n").filter(function(l){ return l.trim(); }).length >= 2 && b.length >= 30; }, hint:"把終端機的輸出整段貼上來。"},
  {t:"第 4 題：判斷結果", ok:function(d, src){ return /通過|有錯|錯誤|失敗|pass|fail|error|warning|警告/i.test(qans(src, 4)); }, hint:"輸出最後通常會寫有沒有錯、有幾個。"},
  {t:"第 5 題：用自己的話說明這個檢查", kind:"explain", ok:function(d, src){ return qans(src, 5).length >= 12; }, hint:"例如它看型別、看寫法規範，還是跑測試。"}
]};
WORK.g5 = { mode:"text", kind:"real", start:"在自己的電腦，用終端機做下面的事，把真實輸出貼回來（只貼關鍵幾行也可以）。\n練習用的 repo：這個學習網站（或 Mentor 指定的練習 repo）。不要拿公司正式專案練習。\n\n1. git clone 的輸出？：\n（貼在這裡）\n\n2. 改一個檔案後，git diff 的輸出？：\n\n3. git add 那個檔案之後，git diff --staged 的輸出？：\n\n4. git status 的輸出？：\n\n5. git fetch 和 git pull 差在哪（用自己的話）？：\n6. git diff 和 git diff --staged 差在哪（用自己的話）？：\n7. .gitignore 擋掉了哪些檔案或資料夾？：\n", checks:[
  {t:"第 1 題：clone 的真實輸出", ok:function(d, src){ return /Cloning into|正複製到/i.test(qblock(src, 1)); }, hint:"git clone 會先印出 `Cloning into '資料夾名稱'...`。"},
  {t:"第 2 題：git diff 的真實輸出", ok:function(d, src){ var b = qblock(src, 2); return /diff --git a\//.test(b) && /^[-+][^-+]/m.test(b); }, hint:"diff 的開頭是 `diff --git a/檔名 b/檔名`，下面有 - 和 + 開頭的行。"},
  {t:"第 3 題：git diff --staged 的真實輸出", ok:function(d, src){ return /diff --git a\//.test(qblock(src, 3)); }, hint:"先 `git add 檔名`，再跑 `git diff --staged`。"},
  {t:"第 4 題：git status 的真實輸出", ok:function(d, src){ return /On branch|位於分支|HEAD detached/i.test(qblock(src, 4)); }, hint:"第一行通常是 `On branch 分支名稱`。"},
  {t:"第 5 題：fetch 和 pull 的差別", kind:"explain", ok:function(d, src){ var a = qans(src, 5); return a.length >= 10 && /合併|merge|下載|拿|抓|更新|不會改|不改/i.test(a); }, hint:"一個只把遠端的新東西拿回來，一個拿回來之後還會合併進你目前的分支。"},
  {t:"第 6 題：diff 和 diff --staged 的差別", kind:"explain", ok:function(d, src){ var a = qans(src, 6); return a.length >= 10 && /add|staged|暫存|準備區|還沒/i.test(a); }, hint:"一個看「還沒 add」的改動，一個看「已經 add、準備 commit」的改動。"},
  {t:"第 7 題：.gitignore 擋掉了什麼", kind:"format", ok:function(d, src){ return qans(src, 7).length >= 2; }, hint:"打開專案根目錄的 .gitignore 看看。"}
]};
WORK.g6 = { mode:"text", kind:"real", start:"A. 在本機做出一次衝突並解掉（例如兩個分支改同一行，再 merge）\n1. 衝突時，檔案裡的衝突標記（貼上 <<<<<<< 到 >>>>>>> 那一段）？：\n\n2. 解完之後，那一段變成什麼（貼上）？：\n\n3. 解完衝突後，git add 和 git commit 的輸出？：\n\nB. Review 後重新提交\n4. 假設 Review 留言「按鈕 hover 顏色請改用 token」，你在同一個分支補 commit 後，git push 的輸出？：\n\n5. 為什麼不用另外開一個新的 PR（用自己的話）？：\n", checks:[
  {t:"第 1 題：貼上真實的衝突標記", ok:function(d, src){ var b = qblock(src, 1); return /^<{7}/m.test(b) && /^={7}/m.test(b) && /^>{7}/m.test(b); }, hint:"衝突時，Git 會在檔案裡放 `<<<<<<<`、`=======`、`>>>>>>>` 三種標記。"},
  {t:"第 2 題：解完之後沒有殘留標記", ok:function(d, src){ var b = qblock(src, 2); return b.length >= 2 && !/<{7}|={7}|>{7}/.test(b); }, hint:"解衝突就是決定要留下哪些內容，並把三種標記都刪掉。"},
  {t:"第 3 題：commit 的真實輸出", ok:function(d, src){ return /\[[^\]\s]+ [0-9a-f]{7,}\]/.test(qblock(src, 3)); }, hint:"commit 成功會印出 `[分支名稱 1a2b3c4] 說明`。"},
  {t:"第 4 題：push 的真實輸出", ok:function(d, src){ var b = qblock(src, 4); return /->/.test(b) && /^To\s/m.test(b); }, hint:"push 成功會有 `To 網址` 和 `分支 -> 分支` 這兩行。"},
  {t:"第 5 題：為什麼不用開新的 PR", kind:"explain", ok:function(d, src){ var a = qans(src, 5); return a.length >= 10 && /同一個分支|同一個\s*PR|自動更新|branch|分支/i.test(a); }, hint:"PR 是跟著分支走的。"}
]};

/* ---------- B2B 後台情境 ---------- */
function labeled(d, el){ if (!el) return false; if (el.closest("label")) return true; var id = el.getAttribute("id"); return !!id && Array.prototype.some.call(d.querySelectorAll("label[for]"), function(l){ return l.getAttribute("for") === id; }); }
WORK.b1 = { live:true, rwd:true, start:"<style>\n  .filterbar { /* 用 flex 或 grid 排成一排，窄畫面時自動換行 */ }\n</style>\n<form class=\"filterbar\">\n  <!-- 關鍵字（text）、狀態（select：全部／處理中／已完成）、建立日期（date），每個欄位都要有 label -->\n  <!-- 查詢（submit）、重設（reset） -->\n</form>\n", checks:[
  {t:"關鍵字、狀態、日期三個欄位都有 label", ok:function(d){ var f = d.querySelector("form"); if (!f) return false; var t = f.querySelector('input[type="text"], input[type="search"], input:not([type])'), s = f.querySelector("select"), dt = f.querySelector('input[type="date"]'); return labeled(d, t) && labeled(d, s) && labeled(d, dt); }, hint:"`<label for=\"kw\">關鍵字</label><input id=\"kw\">`，select 和 date 也一樣。"},
  {t:"狀態下拉至少有 3 個選項", ok:function(d){ return d.querySelectorAll("form select option").length >= 3; }, hint:"全部、處理中、已完成。"},
  {t:"「查詢」是 submit、「重設」是 reset", ok:function(d){ var bs = Array.prototype.slice.call(d.querySelectorAll("form button, form input[type=submit], form input[type=reset]")); var txt = function(b){ return (b.textContent || b.value || "").trim(); }; return bs.some(function(b){ return /查詢/.test(txt(b)) && (b.type === "submit"); }) && bs.some(function(b){ return /重設/.test(txt(b)) && b.type === "reset"; }); }, hint:"`<button type=\"submit\">查詢</button>`、`<button type=\"reset\">重設</button>`；type 決定按下去會發生什麼事。"},
  {t:"電腦版欄位排成一排", ok:function(d, src, live, at){ var r = at(960), els = r.querySelectorAll("form input, form select"); return els.length >= 3 && sameRow(els); }, hint:"`.filterbar { display: flex; gap: 12px; align-items: flex-end; }`；label 和欄位可以包成一組。"},
  {t:"手機版不爆版（會換行）", ok:function(d, src, live, at){ var r = at(375); return fitsWidth(r, 375) && !sameRow(r.querySelectorAll("form input, form select, form button")); }, hint:"`flex-wrap: wrap`，或用 grid 的 `repeat(auto-fit, minmax(160px, 1fr))`。"}
]};
WORK.b2 = { live:true, rwd:true, start:"<style>\n  table { min-width: 640px; border-collapse: collapse; }\n  th, td { border-bottom: 1px solid #e5e7eb; padding: 6px 10px; text-align: left; }\n  .badge { display: inline-block; padding: 0 8px; border-radius: 999px; background: #f1f5f9; font-size: 12px; }\n  /* 在這裡補：表格外層可以橫向捲動、金額靠右 */\n</style>\n<h3>訂單列表</h3>\n<div class=\"table-wrap\">\n  <table>\n    <!-- 表頭：訂單編號、客戶、狀態、金額（th 加 scope） -->\n    <!-- 至少 3 列資料：狀態用 <span class=\"badge\">，金額的 td 加 class=\"num\" -->\n  </table>\n</div>\n<h3>沒有資料時</h3>\n<div class=\"table-wrap\">\n  <table>\n    <!-- 同樣的表頭，加一列空狀態：一個 td 用 colspan 橫跨所有欄位，寫「目前沒有訂單」 -->\n  </table>\n</div>\n", checks:[
  {t:"表頭至少 4 欄，每個 th 都有 `scope=\"col\"`", ok:function(d){ var t = d.querySelector("table"), th = t ? t.querySelectorAll("th") : []; return th.length >= 4 && Array.prototype.every.call(th, function(h){ return h.getAttribute("scope") === "col"; }); }, hint:"`<th scope=\"col\">客戶</th>`，螢幕閱讀器才知道它是哪一欄的標題。"},
  {t:"至少 3 列資料，狀態用 Badge", ok:function(d){ var t = d.querySelector("table"); if (!t) return false; var rows = Array.prototype.filter.call(t.querySelectorAll("tr"), function(r){ return r.querySelectorAll("td").length >= 4; }); return rows.length >= 3 && rows.every(function(r){ return !!r.querySelector(".badge"); }); }, hint:"每一列的狀態欄放 `<span class=\"badge\">處理中</span>`。"},
  {t:"金額欄靠右對齊", ok:function(d, src, live, at){ var n = at(960).querySelectorAll("td.num"); return n.length >= 3 && Array.prototype.every.call(n, function(c){ return /right|end/.test(getComputedStyle(c).textAlign); }); }, hint:"數字靠右才好比大小：`td.num { text-align: right; }`。"},
  {t:"有空狀態：一格 colspan 橫跨所有欄位", ok:function(d){ var ts = d.querySelectorAll("table"); if (ts.length < 2) return false; var cols = ts[1].querySelectorAll("th").length, c = ts[1].querySelector("td[colspan]"); return cols >= 4 && !!c && +c.getAttribute("colspan") === cols && /\S/.test(c.textContent); }, hint:"`<td colspan=\"4\">目前沒有訂單</td>`，colspan 等於欄位數。"},
  {t:"手機版：表格在自己的容器裡捲動，整頁不爆版", ok:function(d, src, live, at){ var r = at(375), w = r.querySelector(".table-wrap"); return !!w && /auto|scroll/.test(getComputedStyle(w).overflowX) && fitsWidth(r, 375); }, hint:"`.table-wrap { overflow-x: auto; }`。"}
]};
WORK.b3 = { live:true, tokens:true, start:"<style>\n  .dialog { max-width: 360px; padding: 16px; border: 1px solid var(--color-border); border-radius: 8px; background: var(--color-surface); }\n  .actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }\n  .btn { padding: 6px 14px; border-radius: 6px; border: 1px solid var(--color-border); background: var(--color-surface); }\n  .btn-danger { background: #dc2626; color: #fff; border: 0; }\n</style>\n<div class=\"dialog\">\n  <h3>刪除訂單</h3>\n  <p>刪除後無法復原，確定要刪除訂單 A001 嗎？</p>\n  <div class=\"actions\">\n    <button class=\"btn\">取消</button>\n    <button class=\"btn btn-danger\">刪除</button>\n  </div>\n</div>\n", checks:[
  {t:"對話框有 `role=\"dialog\"` 和 `aria-modal=\"true\"`", ok:function(d){ var g = d.querySelector('[role="dialog"]'); return !!g && g.getAttribute("aria-modal") === "true"; }, hint:"加在最外層的 `.dialog` 上。"},
  {t:"`aria-labelledby` 指到標題", ok:function(d){ var g = d.querySelector('[role="dialog"]'); if (!g) return false; var id = g.getAttribute("aria-labelledby"), h = id && d.getElementById(id); return !!h && /^H[1-6]$/.test(h.tagName) && /\S/.test(h.textContent); }, hint:"標題加 `id=\"del-title\"`，對話框寫 `aria-labelledby=\"del-title\"`。"},
  {t:"兩個按鈕都寫 `type=\"button\"`", ok:function(d){ var b = d.querySelectorAll('[role="dialog"] button'); return b.length >= 2 && Array.prototype.every.call(b, function(x){ return x.getAttribute("type") === "button"; }); }, hint:"沒寫 type 的 button 在 form 裡會變成 submit。"},
  {t:"刪除按鈕用 danger token，不寫死色碼", ok:function(d, src, live){ var del = Array.prototype.filter.call(live.querySelectorAll("button"), function(b){ return /刪除/.test(b.textContent); })[0]; if (!del) return false; var rules = cssRules(cssOf(d)).filter(function(r){ return /danger/.test(r.sel); }); return getComputedStyle(del).backgroundColor === "rgb(220, 38, 38)" && rules.length > 0 && rules.every(function(r){ return !COLOR_LITERAL.test(r.body); }) && rules.some(function(r){ return /var\(--color-danger\)/.test(r.body); }); }, hint:"`.btn-danger { background: var(--color-danger); color: var(--color-on-danger); }`。"}
]};
WORK.b4 = { live:true, start:"<style>\n  /* 1. 在 [data-theme] 上定義 semantic token：--color-brand、--color-on-brand、--color-header-bg */\n\n  /* 2. 元件只用 token，不寫死色碼 */\n  .btn { background: #0c7c71; color: #fff; border: 0; padding: 6px 14px; border-radius: 6px; }\n  th { background: #f1f5f9; padding: 6px 10px; text-align: left; }\n</style>\n<div class=\"theme\" data-theme=\"light\">\n  <button class=\"btn\">新增訂單</button>\n  <table><tr><th>訂單</th><th>狀態</th></tr></table>\n</div>\n<div class=\"theme\" data-theme=\"dark\">\n  <button class=\"btn\">新增訂單</button>\n  <table><tr><th>訂單</th><th>狀態</th></tr></table>\n</div>\n", checks:[
  {t:"在 `[data-theme]` 上定義了 semantic token", kind:"format", ok:function(d){ var r = cssRules(cssOf(d)); return ["light","dark"].every(function(t){ return r.some(function(x){ return new RegExp("data-theme\\s*=\\s*[\"']?" + t).test(x.sel) && /--color-brand\s*:/.test(x.body) && /--color-header-bg\s*:/.test(x.body); }); }); }, hint:"`[data-theme=\"light\"] { --color-brand: …; --color-header-bg: …; }`，dark 也寫一份。"},
  {t:"切換 data-theme 時，按鈕顏色跟著變", ok:function(d, src, live){ var b = live.querySelectorAll(".btn"); return b.length === 2 && getComputedStyle(b[0]).backgroundColor !== getComputedStyle(b[1]).backgroundColor && getComputedStyle(b[0]).backgroundColor !== "rgba(0, 0, 0, 0)"; }, hint:"`.btn { background: var(--color-brand); }`。"},
  {t:"切換 data-theme 時，表頭顏色跟著變", ok:function(d, src, live){ var h = live.querySelectorAll("th"); return h.length >= 4 && getComputedStyle(h[0]).backgroundColor !== getComputedStyle(h[2]).backgroundColor; }, hint:"`th { background: var(--color-header-bg); }`。"},
  {t:"元件規則裡沒有寫死的色碼", ok:function(d){ return cssRules(cssOf(d)).filter(function(r){ return !/data-theme|:root/.test(r.sel); }).every(function(r){ return !COLOR_LITERAL.test(r.body); }); }, hint:"色碼只能出現在 `[data-theme]` 的 token 定義裡；`.btn`、`th` 只用 `var(--…)`。"},
  {t:"沒有改 HTML", kind:"format", ok:function(d){ return d.querySelectorAll('.theme[data-theme="light"] .btn, .theme[data-theme="dark"] .btn').length === 2 && !d.querySelector("[style]"); }, hint:"這一題只改 CSS。"}
]};
var B5_START = "<template>\n  <!-- 用 Mini DS 組一頁「訂單管理」：\n       上面放 DsFilterBar，右上角放「新增訂單」DsButton，\n       下面放訂單表格（至少 3 列），狀態用 DsBadge。\n       只用 DS 元件和 Tailwind 排版 class，不寫 <style>，也不要用 style= -->\n  <div class=\"p-4\">\n\n  </div>\n  <!-- 元件不足或不一致（至少 2 項，每項一行，用 - 開頭）：\n  -->\n</template>\n\n<script setup>\nimport DsFilterBar from './ds/DsFilterBar.vue'\nimport DsButton from './ds/DsButton.vue'\nimport DsBadge from './ds/DsBadge.vue'\n</script>\n";
WORK.b5 = { mode:"vue", tw:true, tokens:true, showFiles:["/ds/DsFilterBar.vue","/ds/DsButton.vue","/ds/DsBadge.vue"], start:B5_START, checks:[
  {t:"沒有手寫 CSS（沒有 `<style>`、沒有 `style=`）", kind:"format", ok:function(a, T, src){ return !/<style[\s>]/i.test(src) && !/\sstyle\s*=/.test(templateOf(src)); }, hint:"樣式交給 DS 元件，排版用 class。", always:true},
  {t:"用了 DsFilterBar、DsButton、DsBadge", kind:"format", ok:function(a, T, src){ var t = templateOf(src); return ["DsFilterBar","DsButton","DsBadge"].every(function(n){ return new RegExp("<" + n + "[\\s>/]").test(t); }); }, hint:"三種元件都要出現在 template 裡。"},
  {t:"畫面上有搜尋框、篩選按鈕和「新增訂單」", ok:function(a){ return !!a.q('[role="search"] input') && Array.prototype.some.call(a.qa("button"), function(b){ return /新增/.test(b.textContent); }); }, hint:"`<DsFilterBar />`、`<DsButton>新增訂單</DsButton>`。"},
  {t:"表格有表頭和至少 3 列，每列都有狀態 Badge", ok:function(a){ var rows = Array.prototype.filter.call(a.qa("tr"), function(r){ return r.querySelectorAll("td").length >= 2; }); return a.qa("th").length >= 3 && rows.length >= 3 && rows.every(function(r){ return !!r.querySelector("span.rounded-full"); }); }, hint:"Mini DS 沒有 Table 元件，可以先用 `<table>`，並把它記成「元件不足」。"},
  {t:"記下至少 2 項元件不足或不一致", kind:"explain", ok:function(a, T, src){ var m = /元件不足或不一致[^\n]*\n([\s\S]*?)-->/.exec(src); if (!m) return false; return m[1].split("\n").filter(function(l){ return /^\s*-\s*\S.{5,}/.test(l); }).length >= 2; }, hint:"例如：DsBadge 沒有 tone，所有狀態都是灰色；沒有 Table 元件。寫你實際組的時候遇到的。"}
]};

/* ---------- 加強舊題的假性通關 ---------- */
/* g4：「為什麼」原本只看字數，打 8 個 a 也會過；改成至少 5 種不同的字，而且要像一句話 */
function realSentence(s){ var t = String(s).replace(/\s/g, ""); var u = {}; t.split("").forEach(function(c){ u[c] = 1; }); return t.length >= 8 && Object.keys(u).length >= 5; }
WORK.g4.checks[1].ok = function(d, src){ return realSentence(section(src, "為什麼")); };
WORK.g4.checks[0].ok = (function(old){ return function(d, src){ return old(d, src) && realSentence(section(src, "做了什麼")); }; })(WORK.g4.checks[0].ok);
