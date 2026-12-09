/* 記憶殿堂的複習題庫。
   題型（MEM_TYPES）：recall 觀念回憶、fill 程式碼填空、predict 結果預測、debug 錯誤排查、apply 工作情境應用。
   來源有三種：
   1. MEM_BANK：手寫的「題目產生器」。同一題每次出現時，數值、資料、元件狀態、情境會換（用亂數種子），避免背答案。
   2. 知識卡（LESSONS[id].cards）：自動做成觀念回憶題（名詞 → 意思、意思 → 名詞），干擾選項優先用同一區、別的課的知識卡（交錯練習）。
   3. 原本的小測驗（LESSONS[id].quiz）：選項順序打亂，只在沒有其他題目時才用。
   要在 lessons*.js 之後、memory-core.js 之前或之後載入都可以（只在執行時才讀 LESSONS）。 */
"use strict";

/* ---------- 亂數（可重現） ---------- */
function memHash(s){ var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function memRx(seed){
  var a = seed >>> 0;
  var f = function(){ a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return {
    f:f,
    int:function(lo, hi){ return lo + Math.floor(f() * (hi - lo + 1)); },
    pick:function(arr){ return arr[Math.floor(f() * arr.length)]; },
    shuffle:function(arr){ var x = arr.slice(); for (var i = x.length - 1; i > 0; i--){ var j = Math.floor(f() * (i + 1)), t = x[i]; x[i] = x[j]; x[j] = t; } return x; }
  };
}

/* ---------- 題目格式 ----------
   選擇題 MC：{q, code, right, wrong:[文字 或 [文字, 容易混淆的知識點id]], why, hint, mix:[容易混淆的知識點]}
   填答題 TX：{q, code, accept:[可接受的答案], why, hint, mix} — 比對時忽略大小寫、空白、引號和分號 */
function MC(r, o){
  var wrong = r.shuffle(o.wrong).slice(0, 3).map(function(w){ return Array.isArray(w) ? w : [w, ""]; });
  var all = r.shuffle([[o.right, ""]].concat(wrong));
  return {kind:"mc", q:o.q, code:o.code || "", o:all.map(function(x){ return x[0]; }), omix:all.map(function(x){ return x[1]; }),
    a:all.map(function(x){ return x[0]; }).indexOf(o.right), why:o.why || "", hint:o.hint || "", mix:o.mix || []};
}
function TX(o){ return {kind:"text", q:o.q, code:o.code || "", accept:o.accept, show:o.show || o.accept[0], why:o.why || "", hint:o.hint || "", mix:o.mix || []}; }
function memNormAns(s){ return String(s == null ? "" : s).toLowerCase().replace(/[\s'"`;；。]/g, "").replace(/，/g, ","); }
function memCheckText(Q, ans){ var a = memNormAns(ans); return !!a && Q.accept.some(function(x){ return memNormAns(x) === a; }); }

/* ---------- 共用的小題目資料 ---------- */
var SPEC = [
  ["p", [0,0,1]], [".btn", [0,1,0]], ["button.btn", [0,1,1]], [".toolbar button", [0,1,1]], [".toolbar .btn", [0,2,0]],
  [".btn:hover", [0,2,0]], [".btn:disabled", [0,2,0]], ["#save", [1,0,0]], [".toolbar .btn:hover", [0,3,0]],
  [".btn.primary", [0,2,0]], [".card .title span", [0,2,1]], ["nav ul li a", [0,0,4]]
];
function specCmp(a, b){ for (var i = 0; i < 3; i++){ if (a[i] !== b[i]) return a[i] - b[i]; } return 0; }
var CVA_CODE = "const button = cva('rounded-md font-medium', {\n  variants: {\n    variant: {\n      primary: 'bg-primary text-on-primary',\n      secondary: 'bg-surface-muted border'\n    },\n    size: {\n      sm: 'px-3 py-1 text-sm',\n      md: 'px-4 py-2'\n    }\n  },\n  defaultVariants: { variant: 'primary', size: 'md' }\n})";
var CVA_V = {primary:"bg-primary text-on-primary", secondary:"bg-surface-muted border"}, CVA_S = {sm:"px-3 py-1 text-sm", md:"px-4 py-2"};
function cvaOut(v, s){ return "rounded-md font-medium " + CVA_V[v] + " " + CVA_S[s]; }

/* ---------- 手寫題目產生器 ---------- */
var MEM_BANK = {
  d5:[
    ["fill", function(r){ var n = r.pick(["price","title","note","badge","total"]), id = r.f() < 0.5;
      return TX({q:"要選到下面這個元素，空格要填什麼選擇器？", code:(id ? '<p id="' + n + '">…</p>' : '<p class="' + n + '">…</p>') + "\n\n____ { color: red; }",
        accept:[(id ? "#" : ".") + n], why:"class 用 `.名稱`，id 用 `#名稱`。工作上幾乎都用 class，因為同一種樣式通常會出現很多次。", hint:id ? "id 前面加的符號跟 class 不一樣" : "class 前面要加一個符號"}); }],
    ["predict", function(r){ var a = r.int(1,3), b = r.int(1,3), c = r.int(0,2), html = [];
      for (var i = 0; i < a; i++) html.push('<p class="tag">'); for (i = 0; i < b; i++) html.push("<p>"); for (i = 0; i < c; i++) html.push('<p class="tag new">');
      html = r.shuffle(html).map(function(t){ return t + "…</p>"; });
      return TX({q:"套用 `.tag { color: red; }` 之後，有幾個段落會變紅？（填數字）", code:html.join("\n"), accept:[String(a + c)],
        why:"`.tag` 會選到所有 class 裡「有」tag 的元素，`class=\"tag new\"` 也算；沒有 class 的 `<p>` 不會被選到。", hint:"一個元素可以同時有好幾個 class，用空白隔開"}); }],
    ["debug", function(r){ var n = r.pick(["price","status","label"]);
      return MC(r, {q:"段落沒有變紅，最可能的原因是？", code:'<p class="' + n + '">NT$ 120</p>\n\n' + n + " { color: red; }",
        right:"選擇器少了 `.`，現在是在找 `<" + n + ">` 這種標籤", wrong:["`color` 要寫成 `colour`","class 要用 `#` 選","CSS 要寫在 `<p>` 標籤裡面才有效"],
        why:"沒有 `.` 的選擇器是標籤選擇器。DevTools 的 Styles 面板裡根本看不到這條規則，就是選擇器沒選到的訊號。"}); }],
    ["apply", function(r){ var it = r.pick(["訂單狀態標籤","表格裡的金額","表單的錯誤訊息"]);
      return MC(r, {q:"設計稿上所有「" + it + "」都長一樣，頁面上會出現十幾次。要寫成哪種選擇器最合適？",
        right:"class 選擇器，例如 `." + (it === "表格裡的金額" ? "amount" : it === "訂單狀態標籤" ? "status-tag" : "field-error") + "`", wrong:["id 選擇器，每個元素各自取一個 id","標籤選擇器，直接選全部的 `<span>`","每個元素都寫 style 屬性"],
        why:"class 可以重複使用，對應 Figma 裡同一個元件的很多個 instance；id 一頁只能有一個，標籤選擇器會誤傷其他元素。"}); }]
  ],
  c1:[
    ["predict", function(r){ var w = r.pick([200,240,300,320]), p = r.pick([8,12,16,20,24]), b = r.pick([1,2,4]), bb = r.f() < 0.5;
      var total = bb ? w : w + 2 * p + 2 * b;
      return TX({q:"這張卡片在畫面上的總寬度是幾 px？（填數字）", code:".card {\n  box-sizing: " + (bb ? "border-box" : "content-box") + ";\n  width: " + w + "px;\n  padding: " + p + "px;\n  border: " + b + "px solid;\n}",
        accept:[String(total), total + "px"], why:bb ? "`border-box` 的 width 已經包含 padding 和 border，所以總寬就是 " + w + "px。" : "`content-box` 的 width 只算內容，總寬 = " + w + " + 左右 padding " + (2 * p) + " + 左右 border " + (2 * b) + " = " + total + "px。",
        hint:"先看 box-sizing：width 有沒有包含 padding 和 border？"}); }],
    ["fill", function(r){ return TX({q:"讓 width 包含 padding 和 border（跟 Figma 量到的寬度一致），空格填什麼？", code:"*, *::before, *::after {\n  box-sizing: ____;\n}", accept:["border-box"],
        why:"`border-box` 讓寬度＝看到的外框寬度，跟 Figma frame 的寬度一致，加 padding 不會撐大元素。", hint:"兩個英文單字，用 - 連起來"}); }],
    ["debug", function(r){ var p = r.pick([12,16,20]);
      return MC(r, {q:"兩張卡片各寫 `width: 50%`，結果第二張掉到下一行。最可能的原因？", code:".row { display: flex; flex-wrap: wrap; }\n.card { width: 50%; padding: " + p + "px; border: 1px solid; }",
        right:"預設 `content-box`，padding 和 border 加在 50% 外面，兩張加起來超過 100%", wrong:["flex 不能用百分比寬度","border 只能用 2px 以上","要改成 `width: 50px`"],
        why:"加上 `box-sizing: border-box`，50% 就會包含 padding 和 border。用 DevTools 的盒模型圖可以看到實際寬度。", mix:["c2"]}); }],
    ["apply", function(r){ var w = r.pick([320,360,400]), p = r.pick([16,24,32]);
      return MC(r, {q:"Figma 的卡片 frame 寬 " + w + "，Auto Layout padding 是 " + p + "。CSS 最貼近設計稿的寫法是？",
        right:"`box-sizing: border-box; width: " + w + "px; padding: " + p + "px;`", wrong:["`width: " + (w - 2 * p) + "px; margin: " + p + "px;`","`width: " + w + "px; margin: " + p + "px;`","`width: " + (w + 2 * p) + "px; padding: " + p + "px;`"],
        why:"Figma frame 的寬度包含 padding，等於 CSS 的 `border-box`；padding 是內距，不是 margin。", mix:["c7"]}); }]
  ],
  c2:[
    ["fill", function(r){ var t = r.f() < 0.5;
      return t ? TX({q:"導覽列三個項目要「左右分散、兩端貼齊」，空格填什麼？", code:".nav {\n  display: flex;\n  justify-content: ____;\n}", accept:["space-between"], why:"`space-between` 把多出來的空間平均放在項目「之間」，兩端貼齊容器。對應 Figma Auto Layout 的 Spacing：Auto。", hint:"space-…"})
        : TX({q:"橫向排列的按鈕和文字要「垂直置中」，空格填什麼？", code:".toolbar {\n  display: flex;\n  align-items: ____;\n}", accept:["center"], why:"在橫向 flex 裡，`align-items` 管垂直方向（交叉軸），`justify-content` 管水平方向（主軸）。", hint:"跟置中有關"}); }],
    ["predict", function(r){ var X = r.pick([600,640,720,800]), w = r.pick([100,120,150]), g = r.pick([8,12,16,24]), left = X - 3 * w - 2 * g;
      return TX({q:"容器裡有 3 個項目。最後一個項目的右邊，離容器右邊還剩幾 px？（填數字）", code:".row { display: flex; gap: " + g + "px; width: " + X + "px; }\n.item { width: " + w + "px; flex-shrink: 0; }",
        accept:[String(left), left + "px"], why:"3 個項目 " + (3 * w) + "px，加上 2 個 gap " + (2 * g) + "px，共 " + (3 * w + 2 * g) + "px，剩下 " + left + "px。gap 只放在項目之間，頭尾不會有。", hint:"gap 有幾個？"}); }],
    ["debug", function(r){ return MC(r, {q:"想讓 icon 和文字「垂直」置中，結果卻是整組跑到水平中間。哪裡寫錯了？", code:".item {\n  display: flex;\n  justify-content: center;\n}",
        right:"橫向 flex 的垂直方向要用 `align-items: center`", wrong:["要改成 `display: block`","要加 `text-align: center`","要把 icon 改成 `position: absolute`"],
        why:"`justify-content` 管主軸（橫向時是水平），`align-items` 管交叉軸（垂直）。", mix:["c7"]}); }],
    ["apply", function(r){ var s = r.pick([8,12,16]);
      return MC(r, {q:"Figma：Auto Layout 水平排列、Spacing between items = " + s + "、垂直對齊置中。翻成 CSS 是？",
        right:"`display: flex; gap: " + s + "px; align-items: center;`", wrong:["`display: flex; margin: " + s + "px; justify-content: center;`","`display: grid; padding: " + s + "px;`","`display: flex; flex-direction: column; gap: " + s + "px;`"],
        why:"Auto Layout 的水平排列 = `display: flex`；Spacing = `gap`；垂直對齊 = `align-items`。", mix:["c7"]}); }]
  ],
  c3:[
    ["fill", function(r){ var n = r.pick([2,3,4,5]);
      return TX({q:"一列 " + n + " 欄、每欄等寬，空格填什麼？", code:".gallery {\n  display: grid;\n  grid-template-columns: repeat(" + n + ", ____);\n  gap: 16px;\n}", accept:["1fr"], why:"`fr` 是「剩餘空間的份數」，每欄 1fr 就是平均分。", hint:"單位叫 fraction"}); }],
    ["predict", function(r){ var n = r.pick([2,3,4]), mm = r.int(5,11), rows = Math.ceil(mm / n);
      return TX({q:"相簿裡有 " + mm + " 張照片，會排成幾列？（填數字）", code:".gallery { display: grid; grid-template-columns: repeat(" + n + ", 1fr); }", accept:[String(rows)],
        why:mm + " 張、每列 " + n + " 張，需要 " + rows + " 列（最後一列可能不滿）。", hint:"除完有餘數的話要多一列"}); }],
    ["apply", function(r){ return MC(r, {q:"後台首頁的統計卡片要「寬度夠就多放幾張、不夠就自動換行，每張至少 200px」。最適合的寫法？",
        right:"`grid-template-columns: repeat(auto-fill, minmax(200px, 1fr))`", wrong:["`grid-template-columns: 200px 200px 200px`","`display: flex; width: 200px`","每個斷點都寫一個 `@media` 改欄數"],
        why:"`auto-fill` + `minmax()` 讓瀏覽器自己算放得下幾欄，不用寫一堆斷點。", mix:["c4"]}); }]
  ],
  c4:[
    ["predict", function(r){ var W = r.pick([375,600,767,768,1024,1280]), on = W >= 768;
      return TX({q:"畫面寬 " + W + "px 時，`.menu` 的 display 是？", code:".menu { display: block; }\n\n@media (min-width: 768px) {\n  .menu { display: flex; }\n}",
        accept:[on ? "flex" : "block"], why:"`min-width: 768px` 是「寬度 ≥ 768px 才套用」。" + W + "px " + (on ? "符合" : "不符合") + "，所以是 " + (on ? "flex" : "block") + "。", hint:"min-width 代表「至少這麼寬」"}); }],
    ["fill", function(r){ var w = r.pick([768,1024,1280]);
      return TX({q:"手機優先：先寫手機版，寬度 ≥ " + w + "px 才改成多欄。空格填什麼？", code:"@media (____: " + w + "px) {\n  .list { display: grid; grid-template-columns: 1fr 1fr; }\n}", accept:["min-width"],
        why:"手機優先就是「預設 = 手機」，再用 `min-width` 往大螢幕加。", hint:"min 還是 max？"}); }],
    ["apply", function(r){ return MC(r, {q:"設計稿有手機版和桌機版。用「手機優先」的寫法，CSS 的順序應該是？",
        right:"先寫手機版樣式，再用 `@media (min-width: …)` 加上桌機版的差異", wrong:["先寫桌機版，再用 `max-width` 一路往下改","手機版和桌機版各寫一個 CSS 檔","用 JavaScript 偵測寬度再換 class"],
        why:"手機優先時，基本樣式最簡單，大螢幕只「加」東西，覆寫比較少。Tailwind 的 `md:` 也是 min-width。", mix:["t3"]}); }]
  ],
  c5:[
    ["fill", function(r){ var n = r.pick(["--brand","--gap","--radius"]);
      return TX({q:"使用 CSS 變數，空格填什麼？", code:".btn {\n  " + (n === "--gap" ? "padding" : n === "--radius" ? "border-radius" : "background") + ": ____(" + n + ");\n}", accept:["var"], why:"讀 CSS 變數要用 `var(--名稱)`。", hint:"三個字母"}); }],
    ["predict", function(r){ var a = r.pick([4,8,12]), b = r.pick([16,20,24]), inside = r.f() < 0.5;
      return TX({q:"`.item` 的 padding 是幾 px？（填數字）", code:":root { --gap: " + a + "px; }\n.card { --gap: " + b + "px; }\n.item { padding: var(--gap); }\n\n" + (inside ? '<div class="card"><p class="item">在卡片裡</p></div>' : '<div class="card">…</div>\n<p class="item">在卡片外面</p>'),
        accept:[String(inside ? b : a), (inside ? b : a) + "px"], why:"CSS 變數會繼承：在 `.card` 裡面的元素讀到 " + b + "px；不在裡面的只讀得到 `:root` 的 " + a + "px。這就是 Theme 切換能「只改一層」的原因。", hint:"變數會從父元素往下繼承"}); }],
    ["predict", function(r){ var c = r.pick(["tomato","teal","orange","purple"]);
      return TX({q:"沒有任何地方定義 `--status-color`。`.tag` 的文字是什麼顏色？", code:".tag { color: var(--status-color, " + c + "); }", accept:[c],
        why:"`var()` 的第二個參數是備用值，變數不存在時才用。", hint:"看逗號後面"}); }],
    ["debug", function(r){ return MC(r, {q:"按鈕的背景沒有變成品牌色，原因是？", code:":root { --brand: #0c7c71; }\n.btn { background: var(brand); }",
        right:"`var()` 裡的變數名稱要寫完整，包含 `--`：`var(--brand)`", wrong:["`:root` 要改成 `body`","CSS 變數不能用在 background","顏色要寫成 rgb()"],
        why:"名字少了 `--` 就找不到變數，整條宣告失效。DevTools 會在這一行顯示警告。"}); }]
  ],
  c7:[
    ["apply", function(r){ var cases = [
        ["寬度設成 Hug contents", "`width: fit-content`（或不設寬度，讓內容決定）", ["`width: 100%`","`flex: 1`","`width: 0`"]],
        ["在水平 Auto Layout 裡，寬度設成 Fill container", "`flex: 1`", ["`width: fit-content`","`flex-shrink: 0`","`margin: auto`"]],
        ["Auto Layout 方向設成垂直（Vertical）", "`display: flex; flex-direction: column;`", ["`display: block; gap: 0;`","`flex-wrap: wrap`","`display: grid; grid-auto-flow: column;`"]],
        ["Spacing between items 設成 Auto", "`justify-content: space-between`", ["`gap: auto`","`margin: auto`","`align-items: stretch`"]]
      ], c = r.pick(cases);
      return MC(r, {q:"Figma 的 Auto Layout：「" + c[0] + "」，CSS 對應哪一個？", right:c[1], wrong:c[2], why:"Hug = 由內容決定；Fill = 分到剩下的空間；方向 = flex-direction；Spacing Auto = space-between。", mix:["c2"]}); }],
    ["fill", function(r){ var g = r.pick([8,12,16,24]);
      return TX({q:"Figma：垂直 Auto Layout、Spacing " + g + "。空格填什麼？", code:".form {\n  display: flex;\n  flex-direction: ____;\n  gap: " + g + "px;\n}", accept:["column"], why:"垂直排列 = `flex-direction: column`。", hint:"直的叫…"}); }],
    ["predict", function(r){ var t = r.pick([8,12]), x = r.pick([16,20,24]);
      return MC(r, {q:"Figma 的 padding：上下 " + t + "、左右 " + x + "。CSS 簡寫是？", right:"`padding: " + t + "px " + x + "px;`", wrong:["`padding: " + x + "px " + t + "px;`","`padding: " + t + "px;`","`margin: " + t + "px " + x + "px;`"],
        why:"兩個值的簡寫是「上下 左右」。", mix:["c1"]}); }]
  ],
  c8:[
    ["predict", function(r){ var a = r.pick(SPEC), b = r.pick(SPEC.filter(function(x){ return x[0] !== a[0]; })), c = specCmp(a[1], b[1]);
      var win = c > 0 ? "A：`" + a[0] + "`" : "B：`" + b[0] + "`";
      return MC(r, {q:"A 寫在前面、B 寫在後面，兩條都選到同一個按鈕。顏色由誰決定？", code:"/* A */ " + a[0] + " { color: red; }\n/* B */ " + b[0] + " { color: blue; }",
        right:win, wrong:[c > 0 ? "B：`" + b[0] + "`" : "A：`" + a[0] + "`", "兩條都不生效，用瀏覽器預設", "看 HTML 裡 class 的順序"],
        why:"A 的權重是 (" + a[1].join(",") + ")，B 是 (" + b[1].join(",") + ")。" + (c === 0 ? "權重一樣，寫在後面的 B 贏。" : "從左邊開始比，大的贏，跟順序無關。"), hint:"先數 (id, class, 標籤)，一樣才看順序"}); }],
    ["fill", function(r){ var s = r.pick(SPEC);
      return TX({q:"`" + s[0] + "` 的權重 (id, class, 標籤) 是？用逗號隔開，例如 0,1,0", accept:[s[1].join(","), "(" + s[1].join(",") + ")"],
        why:"id 算第一位；class、屬性、偽類（例如 `:hover`）算第二位；標籤算第三位。`" + s[0] + "` = (" + s[1].join(",") + ")。", hint:"偽類 :hover 跟 class 算同一位"}); }],
    ["debug", function(r){ return MC(r, {q:"改了 `.btn { background: teal; }` 卻沒效果，DevTools 顯示它被劃掉，上面有一條 `.toolbar button { background: gray; }`。比較好的修法是？",
        right:"把選擇器寫成權重一樣或更高，例如 `.toolbar .btn`，並放在後面", wrong:["加上 `!important`","改用 inline style","把 `.toolbar button` 整條刪掉，不管其他頁面"],
        why:"`.toolbar button` 是 (0,1,1)，`.btn` 是 (0,1,0)。用 `!important` 會讓之後更難覆寫，在 DS 裡通常禁止。", mix:["c11"]}); }],
    ["apply", function(r){ return MC(r, {q:"在頁面上用 DS 的 Button，想讓「這一頁」的按鈕寬度撐滿。比較好的做法是？",
        right:"在頁面加一個外層 class（例如 `.filter-actions .btn`），只影響這一頁", wrong:["直接改 DS 的 Button 原始碼","在全域 CSS 寫 `button { width: 100% !important }`","把 Button 複製一份改名"],
        why:"用權重較高、範圍較小的選擇器覆寫，不會影響其他頁面；需要改 DS 本身的，先記到元件調整清單。", mix:["p5"]}); }]
  ],
  c9:[
    ["fill", function(r){ var c = r.pick(["violet-600","teal-600","blue-700","orange-500"]);
      return TX({q:"讓 semantic token 指到 primitive token，空格填什麼？", code:":root {\n  --primitive-" + c + ": …;\n  --color-action-primary: ____(--primitive-" + c + ");\n}", accept:["var"],
        why:"semantic token 的值是 `var(--primitive-…)`，等於 Figma 裡 variable 的 alias。", hint:"讀變數的函式"}); }],
    ["debug", function(r){ return MC(r, {q:"做深色模式時，只改了 semantic token，但「送出」按鈕的顏色沒跟著變。最可能的原因？", code:".submit { background: var(--primitive-teal-600); }",
        right:"元件直接用了 primitive token，沒有經過 semantic 層", wrong:["深色模式只能用 JavaScript 切換","semantic token 不能有 `-`","primitive token 寫錯色號"],
        why:"元件要用 semantic token（例如 `--color-action-primary`），換主題時只改 semantic 的指向就好。"}); }],
    ["apply", function(r){ var from = r.pick(["藍綠色","藍色"]), to = r.pick(["紫色","橘色"]);
      return MC(r, {q:"品牌主色要從" + from + "換成" + to + "，影響範圍要最小。改哪裡？", right:"讓 `--color-action-primary` 指到" + to + "的 primitive token",
        wrong:["每個元件的 CSS 一個一個換色碼","把 primitive token 的名字改成 " + to, "在每一頁加 `!important` 覆寫"], why:"semantic 層就是「用在哪裡」，改指向一次，所有用到的元件都跟著變。", mix:["t4","b4"]}); }],
    ["predict", function(r){ var c = r.pick(["#7c3aed","#ea580c","#2563eb"]);
      return MC(r, {q:"把 `--primitive-teal-600` 的值改成 " + c + "，按鈕會？", code:":root {\n  --primitive-teal-600: #0c7c71;\n  --color-action-primary: var(--primitive-teal-600);\n}\n.btn { background: var(--color-action-primary); }",
        right:"變成 " + c + "（semantic 指到它，按鈕讀 semantic）", wrong:["不變，因為 semantic token 已經存了舊色碼","不變，primitive token 不能改","變成透明"], why:"`var()` 是即時讀值的，鏈上任何一層改了都會反映到畫面。"}); }]
  ],
  c10:[
    ["debug", function(r){ var n = r.pick(["客戶名稱","商品名稱","專案名稱"]);
      return MC(r, {q:"列表的「" + n + "」很長，已經加了 ellipsis，卻還是把整列撐開。少了什麼？", code:".row { display: flex; gap: 8px; }\n.name {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}",
        right:"`.name` 加上 `min-width: 0`", wrong:["`.row` 加上 `overflow: hidden`","把 `white-space` 拿掉","`.name` 加上 `width: 100%`"],
        why:"flex 子項預設 `min-width: auto`，不會縮到比內容短；加上 `min-width: 0` 才能縮，省略號才會出現。", mix:["c2"]}); }],
    ["fill", function(r){ var t = r.f() < 0.5;
      return t ? TX({q:"訂單表格在手機上太寬。只讓表格自己橫向捲動，空格填什麼？", code:".table-wrap {\n  overflow-x: ____;\n}", accept:["auto","scroll"], why:"`auto` 只有超出時才出現捲軸。加在表格的外層容器，不要加在 body。", hint:"讓瀏覽器自己判斷"})
        : TX({q:"長文字省略號三件套，空格填什麼？", code:".name {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: ____;\n}", accept:["nowrap"], why:"不換行（nowrap）文字才會超出一行，ellipsis 才有東西可以省略。", hint:"不要換行"}); }],
    ["apply", function(r){ return MC(r, {q:"B2B 訂單表格有 9 欄，在 375px 手機上超出卡片。最常見、也最安全的做法？",
        right:"表格外層包一個 `overflow-x: auto` 的容器", wrong:["把字縮到 8px","`body { overflow: hidden }` 把超出的藏起來","刪掉幾個欄位不告訴設計師"],
        why:"表格內容通常不能少，讓它在自己的容器裡捲動，頁面其他地方不會被撐開。欄位取捨要跟設計師討論。", mix:["h4","b2"]}); }],
    ["predict", function(r){ return MC(r, {q:"`.row` 寬 300px，裡面的 `.name` 文字很長而且不換行，`.name` 沒設 min-width。結果？", code:".row { display: flex; width: 300px; }\n.name { white-space: nowrap; }",
        right:"`.name` 不會縮，整列超出 300px", wrong:["`.name` 自動縮到剛好，出現省略號","文字自動換行","`.row` 自動變寬，但不會超出畫面"], why:"flex 子項的 `min-width` 預設是 auto（內容寬度），所以不會比文字更窄。"}); }]
  ],
  c11:[
    ["debug", function(r){ return MC(r, {q:"停用的按鈕，滑鼠移上去還是會變色。比較好的修法？", code:".btn:hover { background: var(--color-primary-hover); }\n.btn:disabled { opacity: .5; }",
        right:"hover 只對能按的按鈕生效：`.btn:hover:not(:disabled)`", wrong:["`.btn:disabled` 加 `!important`","把 hover 效果整個拿掉","停用時改用 `display: none`"],
        why:"`.btn:hover` 和 `.btn:disabled` 權重一樣，但 hover 寫在前面也可能被其他規則蓋過；用 `:not(:disabled)` 從源頭排除最清楚。", mix:["c8"]}); }],
    ["fill", function(r){ return TX({q:"只在「用鍵盤」聚焦時顯示外框，空格填什麼偽類？", code:".btn:____ {\n  outline: 2px solid var(--color-primary);\n  outline-offset: 2px;\n}", accept:["focus-visible"],
        why:"`:focus-visible` 只在鍵盤操作（Tab）時出現，滑鼠點擊不會。不要用 `outline: none` 拿掉。", hint:"focus-…"}); }],
    ["apply", function(r){ return MC(r, {q:"設計師覺得點按鈕時出現的外框很醜，請你拿掉。比較好的回應是？",
        right:"改用 `:focus-visible`：滑鼠點擊不出現，鍵盤操作時保留", wrong:["直接 `outline: none`","把外框改成透明","按鈕改成 `<div>`，就不會有外框"],
        why:"外框是鍵盤使用者知道自己在哪裡的唯一線索，屬於無障礙需求。", mix:["q2"]}); }]
  ],
  t1:[
    ["debug", function(r){ return MC(r, {q:"想讓按鈕裡的 icon 和文字橫向排列、垂直置中，結果還是上下排。少了什麼？", code:'<button class="flex-row items-center gap-2">\n  <Icon /> 儲存\n</button>',
        right:"少了 `flex`（`display: flex`），`flex-row`、`items-center` 才會有作用", wrong:["`items-center` 要改成 `align-center`","`gap-2` 要改成 `gap-[8px]`","要加 `inline`"],
        why:"`flex-row` 和 `items-center` 只在 flex 容器上有用。", mix:["c2"]}); }]
  ],
  t2:[
    ["fill", function(r){ var g = r.pick([1,2,3,4]);
      return TX({q:"水平排列、垂直置中、間距 " + (g * 4) + "px。空格填哪一個 class？", code:'<div class="flex ____ gap-' + g + '">…</div>', accept:["items-center"],
        why:"`items-center` = `align-items: center`。", hint:"items-…"}); }]
  ],
  t3:[
    ["predict", function(r){ var W = r.pick([375,640,767,768,1024]), on = W >= 768;
      return MC(r, {q:"畫面寬 " + W + "px 時，這個區塊看得到嗎？（`md` 是 ≥ 768px）", code:'<aside class="hidden md:block">篩選條件</aside>',
        right:on ? "看得到（display: block）" : "看不到（display: none）", wrong:[on ? "看不到（display: none）" : "看得到（display: block）"],
        why:"Tailwind 的前綴是 min-width：沒有前綴的是手機，`md:` 是寬度 ≥ 768px 才套用。", mix:["c4"]}); }]
  ],
  t4:[
    ["fill", function(r){ var n = r.pick(["brand","accent","danger","success","surface"]);
      return TX({q:"想用 `bg-" + n + "` 和 `text-" + n + "` 這兩個 class，`@theme` 裡的變數名稱要叫什麼？（不用寫 --）", code:"@theme inline {\n  --____: var(--color-" + n + "-token);\n}",
        accept:["color-" + n, "--color-" + n], why:"顏色類的 token 要放在 `--color-*` 命名空間，Tailwind 才會產生 `bg-*`、`text-*`、`border-*`。", hint:"顏色的命名空間"}); }],
    ["debug", function(r){ return MC(r, {q:"在 `@theme` 加了 `--brand: #7c3aed;`，但寫 `bg-brand` 沒有任何效果。原因是？",
        right:"顏色要放在 `--color-` 命名空間：`--color-brand`", wrong:["Tailwind v4 不支援自訂顏色","要寫在 tailwind.config.js","class 要寫成 `bg-[brand]`"], why:"Tailwind v4 依變數的前綴判斷要產生哪一類 class。", mix:["t6"]}); }],
    ["predict", function(r){ return MC(r, {q:"token 檔把 `--color-action-primary` 改成紫色，`bg-primary` 會？", code:"@theme inline {\n  --color-primary: var(--color-action-primary);\n}",
        right:"跟著變紫色", wrong:["不變，要重新寫 class","變成 Tailwind 內建的 primary 色","整個 class 失效"], why:"`@theme inline` 讓 class 直接引用那個 CSS 變數，token 換值 class 就跟著變。", mix:["c9"]}); }]
  ],
  t5:[
    ["predict", function(r){ var k = r.pick(["p","px","py","gap","mt"]), n = r.pick([1,2,3,4,5,6,8,10,12]);
      var name = {p:"四邊 padding", px:"左右 padding", py:"上下 padding", gap:"間距 gap", mt:"上方 margin"}[k];
      return TX({q:"`" + k + "-" + n + "` 的" + name + "是幾 px？（填數字）", accept:[String(n * 4), (n * 4) + "px"], why:"Tailwind 的間距刻度是 1 = 4px，所以 " + k + "-" + n + " = " + (n * 4) + "px。", hint:"1 格 = 4px"}); }],
    ["apply", function(r){ var b = r.pick(["bg-teal-600","bg-slate-200","bg-red-500"]);
      return MC(r, {q:"讀既有元件的 class 時，哪一個「最可能」是 DS 的 token，而不是 Tailwind 內建色票？", code:'<button class="rounded-md ' + b + ' px-4 py-2 text-on-primary">…</button>',
        right:"`text-on-primary`", wrong:["`" + b + "`","`px-4`","`rounded-md`"], why:"「色名-數字」（例如 teal-600）是內建色票；`primary`、`on-primary`、`surface` 這種語意名稱通常是 DS 的 token。", mix:["t4"]}); }],
    ["recall", function(r){ var c = r.pick([["hover:opacity-90","狀態"],["text-sm","文字"],["rounded-md","外觀"],["inline-flex","排版"],["px-4","間距"]]);
      return MC(r, {q:"讀 class 要分組。`" + c[0] + "` 屬於哪一組？", right:c[1], wrong:["排版","間距","外觀","文字","狀態"].filter(function(x){ return x !== c[1]; }),
        why:"分成排版、間距、外觀、顏色、文字、狀態幾組來讀，長長一串 class 就不可怕了。"}); }]
  ],
  t6:[
    ["apply", function(r){ var m = r.pick([[15,4],[7,2],[9,2],[13,3],[17,4],[23,6]]);
      return MC(r, {q:"Code review 看到 `px-[" + m[0] + "px]`。換成最接近的間距刻度 class？", right:"`px-" + m[1] + "`（" + (m[1] * 4) + "px）",
        wrong:[1,2,3,4,5,6].filter(function(x){ return x !== m[1]; }).map(function(x){ return "`px-" + x + "`（" + (x * 4) + "px）"; }),
        why:"刻度 1 = 4px。設計稿上的奇怪數字通常是誤差，對齊刻度；真的需要特殊值，要先跟設計師確認。", mix:["t5"]}); }],
    ["debug", function(r){ var h = r.pick(["#0c7c71","#0b7a70","#7c3aed"]);
      return MC(r, {q:"PR 的 diff 出現下面這行。Reviewer 會怎麼說？", code:'+ <button class="bg-[' + h + '] text-white">送出</button>',
        right:"不要硬寫色碼，換成 token class（例如 `bg-primary text-on-primary`）", wrong:["很好，顏色跟設計稿一模一樣","色碼要改成大寫","要改成 inline style 比較清楚"],
        why:"方括號硬寫值沒有接到 token，換主題、換品牌色時不會跟著變。", mix:["t4","c9"]}); }],
    ["apply", function(r){ return MC(r, {q:"設計稿用了一個 DS 沒有的灰色。你應該？", right:"記到「元件需新增／調整清單」，跟 DS 團隊討論要不要新增 token",
        wrong:["寫 `bg-[#e5e7eb]` 先過關","挑一個最接近的內建色 `bg-gray-200`，不告訴任何人","自己在元件裡新增一個 CSS 變數"], why:"token 是全公司共用的，新增要經過討論；先記錄、先問。", mix:["p5"]}); }]
  ],
  j1:[
    ["predict", function(r){ var a = r.int(2,9), b = r.int(1,9), c = r.int(2,4), v = (a + b) * c;
      return TX({q:"最後 `n` 是多少？（填數字）", code:"let n = " + a + "\nn = n + " + b + "\nn = n * " + c, accept:[String(v)], why:"`let` 可以重新指定：" + a + " → " + (a + b) + " → " + v + "。", hint:"一行一行算"}); }],
    ["predict", function(r){ var v = r.pick([["'5'","string"],["5","number"],["true","boolean"],["'true'","string"],["3.14","number"],["false","boolean"]]);
      return TX({q:"`typeof " + v[0] + "` 的結果是？", accept:[v[1]], why:"有引號的是字串（string），不管裡面寫什麼；沒有引號的數字是 number；true／false 是 boolean。", hint:"先看有沒有引號"}); }],
    ["debug", function(r){ var n = r.pick(["count","page","total"]);
      return MC(r, {q:"執行時出現錯誤 `TypeError: Assignment to constant variable.`，要怎麼改？", code:"const " + n + " = 0\n" + n + " = " + n + " + 1",
        right:"會被重新指定的變數改用 `let`", wrong:["改用 `var` 才是現代寫法","把 `0` 改成 `'0'`","在 `" + n + "` 前面加 `this.`"], why:"`const` 不能重新指定；值會變的用 `let`。預設先用 const，真的要改才換 let。"}); }],
    ["fill", function(r){ return TX({q:"這個變數之後會被改掉，空格要用哪個關鍵字？", code:"____ keyword = ''\nkeyword = '訂單'", accept:["let"], why:"會重新指定的用 `let`；不會的用 `const`。", hint:"三個字母"}); }]
  ],
  j2:[
    ["predict", function(r){ var a = [r.int(1,9), r.int(1,9), r.int(1,9)], k = r.int(2,5), out = a.map(function(x){ return x * k; });
      return TX({q:"`result` 是？（例如 [1,2,3]）", code:"const nums = [" + a.join(", ") + "]\nconst result = nums.map((n) => n * " + k + ")", accept:["[" + out.join(",") + "]", out.join(",")],
        why:"`map` 把每一項換成新的值，回傳一個一樣長的新陣列。", hint:"每一個數字都乘上 " + k}); }],
    ["predict", function(r){ var a = r.shuffle([r.int(1,20), r.int(1,20), r.int(1,20), r.int(1,20), r.int(1,20)]), t = r.int(5,14), n = a.filter(function(x){ return x > t; }).length;
      return TX({q:"`count` 是多少？（填數字）", code:"const prices = [" + a.join(", ") + "]\nconst count = prices.filter((p) => p > " + t + ").length", accept:[String(n)],
        why:"`filter` 留下回傳 true 的項目：大於 " + t + " 的有 " + n + " 個。", hint:"數一數比 " + t + " 大的"}); }],
    ["fill", function(r){ return TX({q:"箭頭函式，空格填什麼？", code:"const double = (n) ____ n * 2", accept:["=>"], why:"`(參數) => 回傳值`，是 `function` 的簡寫。", hint:"等號加大於"}); }],
    ["debug", function(r){ return MC(r, {q:"畫面上的「共 ? 筆」顯示 undefined。哪裡錯了？", code:"const orders = ['A01', 'A02']\nconst total = orders.lenght",
        right:"`length` 拼錯成 `lenght`", wrong:["陣列要用 `size`","要寫成 `orders.length()`","字串陣列沒有長度"], why:"物件上不存在的屬性會得到 undefined，不會報錯，所以拼錯很難發現。"}); }]
  ],
  j3:[
    ["predict", function(r){ var on = r.f() < 0.5, ab = r.pick([["opacity-50","opacity-100"],["bg-danger","bg-surface"],["text-danger","text-muted"]]);
      return TX({q:"`hasError` 是 " + on + " 時，`cls` 是？", code:"const cls = hasError ? '" + ab[0] + "' : '" + ab[1] + "'", accept:[on ? ab[0] : ab[1]],
        why:"`條件 ? 成立時 : 不成立時`。條件是 " + on + "，所以是 `" + (on ? ab[0] : ab[1]) + "`。", hint:"問號前面的條件成立嗎？"}); }],
    ["predict", function(r){ var x = r.pick(["sm","md","lg"]), y = r.pick(["sm","md","lg"].filter(function(v){ return v !== x; })), flip = r.f() < 0.5;
      return TX({q:"`c.size` 是？", code:"const a = { size: '" + x + "', tone: 'neutral' }\nconst b = { size: '" + y + "' }\nconst c = { " + (flip ? "...b, ...a" : "...a, ...b") + " }", accept:[flip ? x : y],
        why:"展開時同名的屬性，寫在後面的贏。這就是 `{ ...defaults, ...props }` 的意思。", hint:"誰寫在後面？"}); }],
    ["fill", function(r){ var p = r.pick(["label","size","variant"]);
      return TX({q:"用解構從 props 拿出 `" + p + "`，空格填什麼？", code:"const { ____ } = props", accept:[p], why:"`const { 名稱 } = 物件` 會拿出同名的屬性。", hint:"屬性名稱"}); }],
    ["debug", function(r){ return MC(r, {q:"外面明明傳了 `size: 'sm'`，結果卻是 md。哪裡寫反了？", code:"const defaults = { size: 'md' }\nconst merged = { ...props, ...defaults }",
        right:"順序反了，要寫 `{ ...defaults, ...props }`，props 才會蓋掉預設值", wrong:["展開不能用在物件","要改成 `defaults + props`","`size` 要用數字"], why:"同名屬性後面的贏。", mix:["v8"]}); }],
    ["apply", function(r){ return MC(r, {q:"`Button.stories.ts` 裡寫了 `const Disabled = { args: { disabled: true } }`，但 Storybook 側欄看不到這個 story。最可能少了？",
        right:"`export`：`export const Disabled = …`", wrong:["`import`","`return`","把 `const` 改成 `let`"], why:"Storybook 只讀得到 export 出來的 story。", mix:["s1","p2"]}); }]
  ],
  j4:[
    ["fill", function(r){ var n = r.pick(["count","page","qty"]);
      return TX({q:"在 `<script setup>` 裡把 `" + n + "` 加 1，空格填什麼？", code:"const " + n + " = ref(0)\n" + n + ".____++", accept:["value"], why:"script 裡要用 `.value` 讀寫 ref；template 裡不用。", hint:"ref 的值放在哪個屬性"}); }],
    ["predict", function(r){ var p = r.pick([50,80,120,200]), q = r.int(1,3), q2 = r.int(4,6);
      return TX({q:"最後 `total.value` 是多少？（填數字）", code:"const price = ref(" + p + ")\nconst qty = ref(" + q + ")\nconst total = computed(() => price.value * qty.value)\n\nqty.value = " + q2, accept:[String(p * q2)],
        why:"computed 的來源變了會自動重算：" + p + " × " + q2 + " = " + (p * q2) + "。", hint:"computed 會跟著 qty 變"}); }],
    ["debug", function(r){ return MC(r, {q:"搜尋框打字了，清單卻一直顯示全部。哪裡錯了？", code:"const keyword = ref('')\nconst filtered = computed(() =>\n  orders.filter((o) => o.includes(keyword))\n)",
        right:"script 裡要用 `keyword.value`", wrong:["computed 要改成 ref","`includes` 要改成 `contains`","要在 template 裡寫 `keyword.value`"], why:"`keyword` 是 ref 物件，不是字串；script 裡要 `.value`。", mix:["j2"]}); }],
    ["apply", function(r){ var w = r.pick(["訂單","會員","商品"]);
      return MC(r, {q:"查詢頁：使用者輸入關鍵字，下面顯示符合的" + w + "和筆數。「符合的" + w + "清單」最適合用？",
        right:"computed（從關鍵字和原始資料算出來）", wrong:["另一個 ref，每次打字手動更新","把結果存在 localStorage","寫在 template 的 `v-for` 裡面用 if 一個一個判斷"], why:"能從別的資料算出來的，就用 computed，來源變了會自動更新。", mix:["b1"]}); }]
  ],
  v1:[
    ["fill", function(r){ return TX({q:"讓元件的樣式只影響這個元件，空格填什麼？", code:"<style ____>\n.card { padding: 16px; }\n</style>", accept:["scoped"], why:"`<style scoped>` 讓 class 只作用在這個元件裡。", hint:"範圍限定"}); }],
    ["apply", function(r){ var c = r.pick([["props 的宣告","`<script setup>`"],["按鈕的 HTML 結構","`<template>`"],["只給這個元件用的 CSS","`<style scoped>`"]]);
      return MC(r, {q:"打開一個 `.vue` 檔，想找「" + c[0] + "」，要看哪一個區塊？", right:c[1], wrong:["`<template>`","`<script setup>`","`<style scoped>`","`<head>`"].filter(function(x){ return x !== c[1]; }),
        why:"SFC 的三個區塊：template 是結構、script 是邏輯和資料、style 是樣式。"}); }]
  ],
  v2:[
    ["predict", function(r){ var items = r.shuffle(["待付款","已出貨","已取消","處理中","已完成","退貨中"]).slice(0, r.int(2,5));
      return TX({q:"畫面上會出現幾個 `<li>`？（填數字）", code:"const statuses = ['" + items.join("', '") + "']\n\n<li v-for=\"s in statuses\" :key=\"s\">{{ s }}</li>", accept:[String(items.length)],
        why:"`v-for` 會依陣列的每一項各產生一個元素。", hint:"陣列有幾項？"}); }],
    ["predict", function(r){ var c = r.int(0,6), t = r.int(1,4), show = c > t;
      return MC(r, {q:"`count` 是 " + c + "，「清除篩選」按鈕會出現嗎？", code:'<button v-if="count > ' + t + '">清除篩選</button>',
        right:show ? "會出現" : "不會出現（連 DOM 都沒有）", wrong:[show ? "不會出現（連 DOM 都沒有）" : "會出現", "會出現，但被隱藏（display: none）"],
        why:"`v-if` 條件不成立時，元素根本不會被產生；要「隱藏但保留」才用 `v-show`。"}); }],
    ["fill", function(r){ return TX({q:"`v-for` 要給每一項一個唯一的識別，空格填什麼？", code:'<tr v-for="order in orders" ____="order.id">…</tr>', accept:[":key","v-bind:key"],
        why:"`:key` 讓 Vue 知道哪一列是哪一筆，排序、刪除時才不會錯位。", hint:"冒號開頭"}); }],
    ["debug", function(r){ return MC(r, {q:"圖片沒有出現，DevTools 看到 src 是字面上的 `{{ url }}`。要怎麼改？", code:'<img src="{{ url }}" alt="商品圖">',
        right:"屬性要用 `:src=\"url\"`（v-bind），`{{ }}` 只能用在文字內容", wrong:["改成 `src=\"${url}\"`","把 url 加上引號","改成 `v-model=\"url\"`"], why:"屬性綁定資料用 `:屬性名`；雙大括號只用在標籤之間的文字。", mix:["v3"]}); }]
  ],
  v3:[
    ["fill", function(r){ var d = r.pick(["'md'","'primary'","false"]);
      return TX({q:"外面沒傳值時用 " + d + "，空格填什麼？", code:"defineProps({\n  size: { type: String, ____: " + d + " }\n})", accept:["default"], why:"`default` 是外面沒傳時的預設值。", hint:"預設"}); }],
    ["predict", function(r){ var d = r.pick(["teal","gray","blue"]), o = r.pick(["red","orange"]), first = r.f() < 0.5;
      return TX({q:(first ? "第一個" : "第二個") + " Tag 的 class 會有哪個顏色？", code:"defineProps({\n  label: String,\n  color: { type: String, default: '" + d + "' }\n})\n\n<span :class=\"color\">{{ label }}</span>\n\n<!-- 使用 -->\n<Tag label=\"新品\" />\n<Tag label=\"特價\" color=\"" + o + "\" />",
        accept:[first ? d : o], why:"沒傳 color 就用 default（" + d + "）；有傳就用傳進來的值。", hint:"這一個有沒有傳 color？"}); }],
    ["debug", function(r){ return MC(r, {q:"在元件裡寫 `props.label = '已送出'`，console 出現警告，畫面也沒變。正確做法？",
        right:"props 只能讀；用 emit 通知外面，由外面改資料再傳進來", wrong:["改成 `this.label = '已送出'`","把 props 改成全域變數","在 template 裡直接寫死 `已送出`"], why:"props 往下傳、emit 往上報。資料只有一個主人。", mix:["v4"]}); }],
    ["apply", function(r){ var p = r.pick([["Show icon","布林（Boolean）"],["Label","文字（String）"],["Size：sm / md / lg","有限選項的字串（例如 'sm' | 'md' | 'lg'）"]]);
      return MC(r, {q:"Figma 元件有一個 Component Property「" + p[0] + "」。做成 Vue props 時，最適合的型別是？", right:p[1],
        wrong:["布林（Boolean）","文字（String）","有限選項的字串（例如 'sm' | 'md' | 'lg'）","陣列（Array）"].filter(function(x){ return x !== p[1]; }), why:"Component Properties 幾乎可以一對一對應到 props：開關 = Boolean、文字 = String、Variant = 有限選項。", mix:["v7"]}); }]
  ],
  v4:[
    ["fill", function(r){ var e = r.pick(["press","close","select","clear"]);
      return TX({q:"元件裡寫了 `emit('" + e + "')`。外面要怎麼接收？空格填什麼？", code:"<MyComponent ____=\"handle\" />", accept:["@" + e, "v-on:" + e], why:"監聽元件事件用 `@事件名`。", hint:"@ 開頭"}); }],
    ["debug", function(r){ var e = r.pick(["close","submit","select"]);
      return MC(r, {q:"按下按鈕，外面的 handler 都沒有被呼叫。哪裡不對？", code:"// 元件\nconst emit = defineEmits(['" + e + "'])\nemit('" + e + "')\n\n// 外面\n<Dialog @" + e + "ed=\"onDone\" />",
        right:"事件名稱不一致：emit 的是 `" + e + "`，外面聽的是 `" + e + "ed`", wrong:["defineEmits 要寫在 template 裡","外面要改成 `:" + e + "`","emit 只能用在 button 上"], why:"事件名稱要一字不差。"}); }],
    ["apply", function(r){ return MC(r, {q:"Dialog 元件右上角的「X」被按下時，Dialog 應該？",
        right:"`emit('close')`，讓外面決定要不要關（例如改掉 `open` 的值）", wrong:["自己把 props.open 改成 false","用 `document.querySelector` 把自己刪掉","重新整理頁面"], why:"開關狀態由外面管理（props 往下），Dialog 只負責通知（emit 往上）。", mix:["b3","v3"]}); }]
  ],
  v5:[
    ["fill", function(r){ return TX({q:"讓外面傳進來的內容放在按鈕裡，空格填什麼標籤名？", code:"<button class=\"btn\">\n  <____ />\n</button>", accept:["slot"], why:"`<slot />` 是元件留給外面放內容的位置。", hint:"插槽"}); }],
    ["predict", function(r){ var d = r.pick(["按鈕","確定","送出"]), give = r.pick(["儲存","刪除","匯出"]), empty = r.f() < 0.5;
      return TX({q:"這樣使用，按鈕上顯示什麼字？", code:"<!-- MyBtn.vue -->\n<button><slot>" + d + "</slot></button>\n\n<!-- 使用 -->\n" + (empty ? "<MyBtn />" : "<MyBtn>" + give + "</MyBtn>"), accept:[empty ? d : give],
        why:"slot 裡的文字是預設內容，外面沒傳時才顯示。", hint:"外面有沒有傳內容？"}); }]
  ],
  v6:[
    ["predict", function(r){ var calls = [["button()", "primary", "md"], ["button({ size: 'sm' })", "primary", "sm"], ["button({ variant: 'secondary' })", "secondary", "md"], ["button({ variant: 'secondary', size: 'sm' })", "secondary", "sm"]], c = r.pick(calls);
      var wrong = []; ["primary","secondary"].forEach(function(v){ ["sm","md"].forEach(function(s){ if (v !== c[1] || s !== c[2]) wrong.push("`" + cvaOut(v, s) + "`"); }); });
      return MC(r, {q:"`" + c[0] + "` 得到的 class 是？", code:CVA_CODE, right:"`" + cvaOut(c[1], c[2]) + "`", wrong:wrong,
        why:"基本 class 一定有；沒傳的那一項用 `defaultVariants`（primary、md）。", hint:"先看傳了哪些，沒傳的看 defaultVariants", mix:["v8"]}); }],
    ["apply", function(r){ var p = r.pick([["Size = Small","`variants.size.sm`"],["Type = Secondary","`variants.variant.secondary`"],["State = Disabled","不放 variants，用 `disabled` 屬性和 `disabled:` 狀態 class"]]);
      return MC(r, {q:"Figma 的 Variant property「" + p[0] + "」，在 cva 裡對應？", right:p[1], wrong:["`variants.size.sm`","`variants.variant.secondary`","基本 class（cva 的第一個參數）","`compoundVariants`"].filter(function(x){ return x !== p[1]; }),
        why:"Figma 的每個 Variant property 是 cva 的一組 variants；互動狀態（hover、disabled）通常交給元素狀態和狀態前綴。", mix:["v9"]}); }],
    ["debug", function(r){ return MC(r, {q:"`button({ size: 'small' })` 的按鈕沒有任何尺寸 class。原因？", code:"size: {\n  sm: 'px-3 py-1 text-sm',\n  md: 'px-4 py-2'\n}",
        right:"variants 裡只有 `sm` 和 `md`，沒有 `small`", wrong:["cva 不支援 size","要寫成 `size: ['small']`","size 一定要放在 defaultVariants"], why:"傳進去的值要跟 variants 的 key 一模一樣，TypeScript 型別可以幫你提早發現。", mix:["v7"]}); }]
  ],
  v8:[
    ["fill", function(r){ return TX({q:"什麼都不傳時，用 primary + md。空格填什麼？", code:"cva('…', {\n  variants: { … },\n  ____: { variant: 'primary', size: 'md' }\n})", accept:["defaultVariants"],
        why:"`defaultVariants` 是沒傳 props 時用的那一組。", hint:"default…"}); }],
    ["predict", function(r){ var v = r.pick(["primary","secondary"]), s = r.pick(["sm","md"]), on = v === "secondary" && s === "sm";
      return MC(r, {q:"`button({ variant: '" + v + "', size: '" + s + "' })` 會有 `text-text-muted` 嗎？", code:"compoundVariants: [\n  { variant: 'secondary', size: 'sm', class: 'text-text-muted' }\n]",
        right:on ? "會" : "不會", wrong:[on ? "不會" : "會"], why:"compoundVariants 要「所有條件同時成立」才加 class：secondary 而且 sm。"}); }]
  ],
  v9:[
    ["predict", function(r){ var s = r.pick(["on","off"]);
      return MC(r, {q:"這個按鈕現在的背景是主色嗎？", code:'<button data-state="' + s + '"\n  class="border data-[state=on]:bg-primary">進行中</button>',
        right:s === "on" ? "是，data-state=\"on\" 符合條件" : "不是，data-state 是 off", wrong:[s === "on" ? "不是，data-state 是 on 也不會套用" : "是，data-[state=on] 永遠會套用", "要看滑鼠有沒有移上去"],
        why:"`data-[state=on]:` 只在元素有 `data-state=\"on\"` 時生效，狀態由元件庫（例如 reka-ui）切換。", mix:["t5"]}); }],
    ["fill", function(r){ return TX({q:"切換按鈕要讓螢幕閱讀器知道「目前是按下的」，空格填什麼屬性？", code:'<button ____="true">只看未付款</button>', accept:["aria-pressed"],
        why:"`aria-pressed` 告訴輔助科技這是切換按鈕，以及目前的狀態。", hint:"aria-…"}); }],
    ["debug", function(r){ return MC(r, {q:"用 reka-ui 的 Toggle，樣式寫在 `.active` 上，點了卻沒有變色。最可能的原因？", code:".active { background: var(--color-primary); }",
        right:"元件庫切換的是 `data-state`，不會幫你加 `.active`；要改用 `data-[state=on]:`", wrong:["`.active` 權重太低，要加 `!important`","reka-ui 不能改樣式","要用 JavaScript 監聽 click 自己加 class"], why:"headless 元件庫用 data-state／aria 屬性表示狀態，樣式要掛在這些屬性上。", mix:["c8"]}); }]
  ],
  v7:[
    ["predict", function(r){ var v = r.pick(["'lg'","'large'","'xl'"]);
      return MC(r, {q:"傳了 `size=\"" + v.replace(/'/g, "") + "\"` 給這個元件，執行 vue-tsc 會？", code:"defineProps<{\n  size?: 'sm' | 'md'\n}>()",
        right:"報型別錯誤：只接受 'sm' 或 'md'", wrong:["沒事，字串都可以","自動改成 'md'","瀏覽器會當掉"], why:"聯集型別限制了能傳的值，vue-tsc 會在送 PR 前抓出來。", mix:["q1"]}); }],
    ["fill", function(r){ return TX({q:"讓 `icon` 這個 prop「可以不傳」，空格填什麼符號？", code:"defineProps<{\n  label: string\n  icon____: string\n}>()", accept:["?"], why:"`?` 代表可選（optional）。", hint:"一個標點符號"}); }]
  ],
  h6:[
    ["fill", function(r){ var f = r.pick(["README.md","src/Button.vue","tokens.css"]);
      return TX({q:"把 `" + f + "` 的修改放進暫存區（下一個 commit 要包含它），空格填什麼？", code:"git ____ " + f, accept:["add"], why:"`git add` 把改動放進暫存區，`git commit` 才會把暫存區存成一個版本。", hint:"加入"}); }],
    ["predict", function(r){ return MC(r, {q:"依序執行完，最後 `git status` 會說什麼？", code:"# 改了 Button.vue\ngit add Button.vue\ngit commit -m \"按鈕新增 sm 尺寸\"\ngit status",
        right:"nothing to commit, working tree clean", wrong:["Changes not staged for commit","Changes to be committed","Your branch is behind"], why:"add 再 commit 之後，工作目錄和暫存區都沒有新的改動。"}); }]
  ],
  h7:[
    ["fill", function(r){ var b = r.pick(["feature/button-size","feature/table-empty-state","fix/input-focus"]);
      return TX({q:"第一次把分支 `" + b + "` 上傳到遠端，空格填什麼？", code:"git push ____ origin " + b, accept:["-u","--set-upstream"], why:"`-u` 讓本機分支記住對應的遠端分支，之後只要打 `git push`。", hint:"一個減號加一個字母"}); }],
    ["debug", function(r){ return MC(r, {q:"`git push origin main` 被拒絕：protected branch。該怎麼做？",
        right:"開 feature 分支、push 分支、發 PR 請人審查", wrong:["用 `--force` 強制推上去","請管理員把保護拿掉","把檔案寄給 Mentor 請他推"], why:"受保護的 main 只能透過 PR 合併，這是公司流程的一部分。", mix:["g4"]}); }],
    ["apply", function(r){ var w = r.pick(["Button 要加 sm 尺寸","Table 的空狀態","Input 的錯誤樣式"]);
      return MC(r, {q:"Mentor 請你處理「" + w + "」。開始改程式之前，第一步是？", right:"從最新的 main 開一個 feature 分支",
        wrong:["直接在 main 上改","先 commit 再開分支","先發一個空的 PR"], why:"每個修改一個分支，main 保持乾淨，PR 的 diff 才會只有這次的改動。", mix:["g5"]}); }]
  ],
  g5:[
    ["fill", function(r){ return TX({q:"已經 `git add` 的改動，要用哪個指令看？空格填什麼？", code:"git diff ____", accept:["--staged","--cached"], why:"`git diff` 看還沒 add 的；`git diff --staged` 看已經 add、準備 commit 的。", hint:"暫存區叫 staged"}); }],
    ["apply", function(r){ return MC(r, {q:"想知道同事有沒有推新東西到遠端，但「先不要」動到自己正在改的檔案。用哪個？",
        right:"`git fetch`", wrong:["`git pull`","`git clone`","`git reset --hard`"], why:"fetch 只把遠端的資料拿回來，不合併；pull = fetch + 合併。", mix:["h7"]}); }],
    ["predict", function(r){ var f = r.pick(["node_modules/",".env","dist/"]);
      return MC(r, {q:"`.gitignore` 裡寫了 `" + f + "`。執行 `git status` 時，這個資料夾／檔案的改動會？", right:"不會出現在清單上，也不會被 commit",
        wrong:["會出現，但標成紅色","會被自動刪除","會被上傳但不顯示"], why:".gitignore 列的是 Git 要忽略的東西：可以重新產生的（node_modules、dist）或機密（.env）。"}); }]
  ],
  g6:[
    ["debug", function(r){ return MC(r, {q:"解完衝突、commit 之後，Storybook 整個壞掉。打開檔案看到下面這段。問題是？", code:"<<<<<<< HEAD\n  size: 'md'\n=======\n  size: 'sm'\n>>>>>>> feature/button-size",
        right:"衝突標記還留在檔案裡，要刪掉標記、留下正確的內容再 commit", wrong:["Storybook 版本太舊","要把兩個 size 都留著","要先 push 才會好"], why:"`<<<<<<<`、`=======`、`>>>>>>>` 是 Git 加的標記，不是程式碼。commit 前用 `git diff` 檢查一次。"}); }],
    ["apply", function(r){ return MC(r, {q:"PR 收到 Review 意見，要你改一個 class。改完之後應該？",
        right:"在同一個分支 commit、push，PR 會自動更新，再回覆 reviewer", wrong:["關掉 PR，開一個新的","在 main 上改","把整個分支刪掉重做"], why:"同一個 PR 的修改都留在同一個分支，reviewer 才看得到前後的差別。", mix:["g4"]}); }]
  ],
  g3:[
    ["predict", function(r){ var t = r.pick([["+","這一行是新增的"],["-","這一行被刪掉了"]]);
      return MC(r, {q:"diff 裡開頭是 `" + t[0] + "` 的行，代表？", code:"- <button class=\"bg-[#0c7c71]\">\n+ <button class=\"bg-primary\">", right:t[1],
        wrong:["這一行被刪掉了","這一行是新增的","這一行有錯誤","這一行沒有變"].filter(function(x){ return x !== t[1]; }), why:"`-` 是舊的（刪掉）、`+` 是新的（新增）。發 PR 前要能逐行說出每一行在做什麼。"}); }]
  ],
  g4:[
    ["apply", function(r){ var w = r.pick(["Button 新增 sm 尺寸","Input 補上 focus-visible 外框","Table 空狀態改用 token"]);
      return MC(r, {q:"PR「" + w + "」的說明，哪一個最完整？",
        right:"寫「為什麼改」「改了什麼」「怎麼驗證（Storybook 哪個 story、截圖）」，再附上相關單號", wrong:["只寫「修改」","把整段 diff 貼一次","寫「請幫我看看」就好"], why:"reviewer 要知道目的、範圍和驗證方式，才能快速審查。", mix:["g3"]}); }]
  ],
  q1:[
    ["debug", function(r){ var p = r.pick(["variant","size","label"]);
      return MC(r, {q:"console 出現 `[Vue warn]: Invalid prop: type check failed for prop \"" + p + "\"`。第一步該看哪裡？",
        right:"外面傳給這個元件的 `" + p + "` 值，跟元件宣告的型別是否一致", wrong:["重新安裝 node_modules","把 console 關掉","刪掉這個 prop 的宣告"], why:"警告已經說了是哪個 prop、什麼問題；先對照 defineProps 和使用的地方。", mix:["v7","v3"]}); }]
  ],
  q2:[
    ["debug", function(r){ var ic = r.pick(["垃圾桶","鉛筆","X"]);
      return MC(r, {q:"a11y 檢查說這個按鈕「沒有可辨識的名稱」。最好的修法？", code:"<button class=\"icon-btn\">\n  <svg><!-- " + ic + " 圖示 --></svg>\n</button>",
        right:"加上 `aria-label`，例如 `aria-label=\"" + (ic === "垃圾桶" ? "刪除" : ic === "鉛筆" ? "編輯" : "關閉") + "\"`", wrong:["加上 `title` 就夠了，不用別的","把 svg 改成 png","加 `role=\"button\"`"],
        why:"只有圖示的按鈕，螢幕閱讀器念不出它是做什麼的；`aria-label` 提供名稱。", mix:["v9"]}); }],
    ["fill", function(r){ var w = r.pick(["email","phone","keyword"]);
      return TX({q:"讓點 label 時游標跑到輸入框、螢幕閱讀器也念得出欄位名稱，空格填什麼屬性？", code:"<label ____=\"" + w + "\">…</label>\n<input id=\"" + w + "\">", accept:["for"], why:"`<label for>` 對應 input 的 `id`。", hint:"三個字母", mix:["h5"]}); }]
  ],
  h2:[
    ["apply", function(r){ var c = r.pick([["想知道為什麼這個按鈕的顏色不對","Elements → Styles，看哪條規則被劃掉"],["想知道為什麼頁面出現橫向捲軸","Elements，逐一檢查哪個元素比畫面寬"],["想知道按下按鈕後有沒有錯誤","Console，看有沒有紅色錯誤訊息"]]);
      return MC(r, {q:"「" + c[0] + "」，DevTools 先看哪裡？", right:c[1], wrong:["Elements → Styles，看哪條規則被劃掉","Elements，逐一檢查哪個元素比畫面寬","Console，看有沒有紅色錯誤訊息","Application → Cookies"].filter(function(x){ return x !== c[1]; }),
        why:"樣式問題看 Styles、版面問題找元素尺寸、程式問題看 Console。"}); }]
  ],
  s1:[
    ["apply", function(r){ var w = r.pick(["disabled 的樣子","很長的文字會不會爆版","sm 尺寸"]);
      return MC(r, {q:"在 Storybook 想快速看 Button「" + w + "」，最方便的是？", right:"在 Controls 面板改 args", wrong:["改元件原始碼再重新整理","開 DevTools 手動改 HTML","在 Figma 裡看"],
        why:"Controls 直接改 props，不用動程式；常用的組合再寫成一個 story。", mix:["p2"]}); }]
  ],
  e2:[
    ["predict", function(r){ var l = r.pick([["package-lock.json","npm"],["pnpm-lock.yaml","pnpm"],["yarn.lock","yarn"]]);
      return MC(r, {q:"專案根目錄有 `" + l[0] + "`。安裝套件應該用？", right:l[1], wrong:["npm","pnpm","yarn","bun"].filter(function(x){ return x !== l[1]; }),
        why:"lock 檔決定套件管理工具；混用會產生另一份 lock 檔、裝出不同版本。以 Mentor 和專案說明為準。"}); }]
  ],
  h5:[
    ["apply", function(r){ return MC(r, {q:"查詢表單的「訂單編號」欄位，設計稿上只有灰色的 placeholder，沒有標題。最好的做法？",
        right:"還是要有 label（可以視覺隱藏），placeholder 只當範例", wrong:["只用 placeholder 就好","用 `<b>` 寫一個標題","把欄位名稱寫在 title 屬性"], why:"placeholder 輸入後就消失，也不是每個螢幕閱讀器都會念；label 是欄位的名稱。", mix:["q2","b1"]}); }]
  ],
  p5:[
    ["apply", function(r){ return MC(r, {q:"盤點元件時發現：Table 在三個頁面的空狀態長得都不一樣。這應該記成？",
        right:"「需要調整」：統一空狀態的樣式，並寫出目前三種寫法和建議", wrong:["不用記，反正能用","直接改三個頁面的程式","刪掉空狀態"], why:"盤點清單記的是「新增」或「調整」，加上現況、原因和建議，Mentor 才能判斷優先順序。", mix:["b5"]}); }]
  ]
};

/* ---------- 模板清單 ---------- */
var _memTplCache = {};
function memTemplates(kid){
  if (_memTplCache[kid]) return _memTplCache[kid];
  var out = [];
  (MEM_BANK[kid] || []).forEach(function(row, i){ out.push({id:kid + ":" + row[0] + ":" + i, kid:kid, t:row[0], src:"bank", gen:row[1]}); });
  var L = (typeof LESSONS !== "undefined" && LESSONS[kid]) || null;
  if (L){
    (L.cards || []).forEach(function(c, i){ out.push({id:kid + ":card:" + i, kid:kid, t:"recall", src:"card", gen:function(r){ return memCardQ(kid, i, r); }}); });
    (L.quiz || []).forEach(function(q, i){ out.push({id:kid + ":quiz:" + i, kid:kid, t:"recall", src:"quiz", gen:function(r){ return memQuizQ(kid, i, r); }}); });
  }
  _memTplCache[kid] = out;
  return out;
}
function memTypesOf(kid){ var o = []; memTemplates(kid).forEach(function(t){ if (o.indexOf(t.t) < 0) o.push(t.t); }); return o; }
function memStageOf(kid){ return typeof QUEST_INDEX !== "undefined" && QUEST_INDEX[kid] ? QUEST_INDEX[kid].stage : 0; }

/* 知識卡 → 觀念回憶。干擾選項優先找同一區、別的課的卡片（容易混淆，也是交錯練習） */
function memCardPool(){
  if (memCardPool.c) return memCardPool.c;
  var o = [];
  if (typeof LESSONS !== "undefined") Object.keys(LESSONS).forEach(function(id){ (LESSONS[id].cards || []).forEach(function(c){ o.push({k:c.k, m:c.m, q:id}); }); });
  return (memCardPool.c = o);
}
function memCardQ(kid, i, r){
  var c = LESSONS[kid].cards[i], pool = memCardPool(), sg = memStageOf(kid);
  var others = pool.filter(function(x){ return x.q !== kid && x.k !== c.k && x.m !== c.m; });
  var near = r.shuffle(others.filter(function(x){ return memStageOf(x.q) === sg; })), far = r.shuffle(others.filter(function(x){ return memStageOf(x.q) !== sg; }));
  var pick = near.slice(0, 2).concat(far).slice(0, 3);
  if (r.f() < 0.5) return MC(r, {q:"「" + c.k + "」是什麼意思？先在心裡回答，再看選項。", right:c.m, wrong:pick.map(function(x){ return [x.m, x.q]; }), why:"「" + c.k + "」：" + c.m + "。"});
  return MC(r, {q:"哪一個名詞的意思是：「" + c.m + "」？先在心裡回答，再看選項。", right:c.k, wrong:pick.map(function(x){ return [x.k, x.q]; }), why:"「" + c.k + "」：" + c.m + "。"});
}
function memQuizQ(kid, i, r){
  var it = LESSONS[kid].quiz[i], right = it.o[it.a];
  return MC(r, {q:it.q, right:right, wrong:it.o.filter(function(o, oi){ return oi !== it.a; }), why:it.why || ""});
}

/* ---------- 出題 ----------
   依熟練度挑「還缺的題型」：Lv1 先觀念和填空，Lv2 程式碼題型，Lv3 除錯和應用，Lv4 以上混合。
   錯題深淵有這個知識點時，優先出「同一題型、不同題目」；只有一個題目時，同一個產生器換一組數值。
   最近出過的題目、原本的小測驗題，權重比較低。 */
function memPickTemplate(kid, item, opts){
  opts = opts || {};
  var tpls = memTemplates(kid); if (!tpls.length) return null;
  if (opts.t){ var only = tpls.filter(function(x){ return x.t === opts.t; }); if (only.length) tpls = only; }
  var recent = (item && item.reviewHistory || []).slice(-3).map(function(h){ return h.q; });
  var done = {}; (item && item.reviewHistory || []).forEach(function(h){ if (h.k) done[h.t] = 1; });
  var lv = item ? item.masteryLevel : 1;
  var want = lv <= 1 ? ["recall","fill"] : lv === 2 ? ["fill","predict","debug"] : lv === 3 ? ["debug","apply"] : MEM_TYPE_ORDER;
  var avoid = opts.avoid || [], wrongT = opts.wrongT || "";
  var r = memRx(opts.seed || 1), best = null, bestW = -Infinity;
  tpls.forEach(function(t){
    var w = r.f() * 3;
    if (want.indexOf(t.t) >= 0 && !done[t.t]) w += 6;
    if (t.src === "bank") w += 3; else if (t.src === "quiz") w -= 4;
    if (recent.indexOf(t.id) >= 0) w -= 8;
    if (avoid.indexOf(t.id) >= 0) w -= 20;
    if (wrongT && t.t === wrongT) w += 5;
    if (w > bestW){ bestW = w; best = t; }
  });
  return best;
}
function memMakeQ(tpl, seed){
  var Q = tpl.gen(memRx(seed));
  Q.id = tpl.id; Q.t = tpl.t; Q.kid = tpl.kid; Q.src = tpl.src; Q.seed = seed;
  return Q;
}
/* 錯題重新出現時，題目文字或程式碼至少要跟上次不一樣 */
function memQuestionFor(kid, item, abyssList, seed, forceT){
  var avoid = [], wrongT = "", lastQ = {};
  (abyssList || []).forEach(function(a){ avoid.push(a.qid); wrongT = wrongT || a.t; lastQ[a.q + "\n" + a.code] = 1; });
  for (var tries = 0; tries < 6; tries++){
    var tpl = memPickTemplate(kid, item, {seed:seed + tries * 97, avoid:avoid, wrongT:wrongT, t:forceT});
    if (!tpl) return null;
    var Q = memMakeQ(tpl, seed + tries * 131);
    if (!lastQ[Q.q + "\n" + Q.code] || tries === 5) return Q;
  }
  return null;
}
function memRightText(Q){ return Q.kind === "mc" ? Q.o[Q.a] : Q.show; }

/* ---------- 回想提示：兩段式，想不起來時一步一步給 ----------
   第 1 段「線索」：題目自己寫的 hint；沒有的話，選擇題刪掉一個錯的選項，填答題給開頭和字數。
   第 2 段「回到課本」：從課程內容找出最相關的段落，給段落標題，加上一句把答案挖空的原句，讓人照著回想。
   只用課程裡已有的文字，不另外寫答案；挖空後的原句不會直接出現答案。 */
var HINT_SNIP = 90;
function hintPlain(s){ return String(s == null ? "" : s).replace(/\*\*|`/g, "").replace(/\s+/g, " ").trim(); }
function hintTokens(s){
  var t = hintPlain(s).toLowerCase(), o = {};
  (t.match(/[a-z][a-z0-9-]*[a-z0-9]|[a-z]|\d{2,}/g) || []).forEach(function(w){ if (w.length >= 2) o[w] = 3; });
  t.split(/[^㐀-鿿]+/).forEach(function(seg){ for (var i = 0; i + 1 < seg.length; i++) o[seg.substr(i, 2)] = o[seg.substr(i, 2)] || 1; });
  return o;
}
function hintBlockText(b){
  if (!b) return "";
  if (b.p) return b.p;
  if (b.tip) return b.tip;
  if (b.h) return b.h;
  if (b.rows) return (b.head || []).concat.apply(b.head || [], b.rows).join(" ");
  if (b.code != null) return b.code;
  return "";
}
/* 找課程裡跟這題最相關的一段：題目＋答案＋說明的字詞跟各段比對，答案出現在段落裡加分 */
function hintSection(L, text, right){
  if (!L || !L.blocks || !L.blocks.length) return null;
  var want = hintTokens(text), r = hintPlain(right).toLowerCase(), best = -1, bestS = 0;
  var bestT = "";
  L.blocks.forEach(function(b, bi){
    if (b.h) return;
    /* 表格逐列比對，提示只帶最相關的那一列（附上表頭） */
    var cands = b.rows ? b.rows.map(function(row){ return row.map(function(c, j){ return (b.head && b.head[j] ? b.head[j] + "：" : "") + c; }).join("；"); }) : [hintBlockText(b)];
    cands.forEach(function(ct){
      var bt = hintPlain(ct).toLowerCase(), have = hintTokens(bt), s = 0;
      Object.keys(want).forEach(function(k){ if (have[k]) s += want[k]; });
      if (r.length >= 2 && bt.indexOf(r) >= 0) s += 6;
      if (b.code != null) s *= 0.7;
      if (s > bestS){ bestS = s; best = bi; bestT = ct; }
    });
  });
  if (best < 0 || bestS < 3) return null;
  var h = "";
  for (var i = best; i >= 0; i--) if (L.blocks[i].h){ h = hintPlain(L.blocks[i].h); break; }
  return {bi:best, h:h, text:bestT, code:L.blocks[best].code != null};
}
/* 原句挖空：把答案換成＿＿，太長就以答案為中心截一段 */
function hintMask(text, right){
  var t = hintPlain(text), r = hintPlain(right);
  if (!t) return "";
  var at = r.length >= 2 ? t.toLowerCase().indexOf(r.toLowerCase()) : -1;
  if (at >= 0){
    var re = new RegExp(r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    var start = Math.max(0, at - 40), cut = t.slice(start, start + HINT_SNIP + r.length);
    return (start > 0 ? "…" : "") + cut.replace(re, "＿\u2060＿") + (start + HINT_SNIP + r.length < t.length ? "…" : "");
  }
  return t.length > HINT_SNIP ? t.slice(0, HINT_SNIP) + "…" : t;
}
/* 答案的字詞有六成以上出現在原句裡，就算「幾乎等於答案」 */
function hintNear(snip, right){
  var r = hintTokens(right), have = hintTokens(snip), ks = Object.keys(r), hit = 0;
  if (ks.length < 3) return false;
  ks.forEach(function(k){ if (have[k]) hit++; });
  return hit / ks.length >= 0.6;
}
/* 選擇題要刪掉哪個錯的選項：跳過已經選錯的，優先刪「不是容易混淆」的那個 */
function hintElim(o, a, seed, skip){
  var cand = [];
  (o || []).forEach(function(x, i){ if (i !== a && (skip || []).indexOf(i) < 0) cand.push(i); });
  if (cand.length <= 1) return -1;   // 只剩一個錯的選項時不刪，不然等於直接給答案
  return cand[Math.abs(seed | 0) % cand.length];
}
/* Q：{kind:"mc"|"text", q, code, o, a, show, hint, why}；回傳最多兩段提示 */
function hintLadder(L, Q, opts){
  opts = opts || {};
  var right = Q.kind === "text" ? (Q.show || "") : (Q.o || [])[Q.a], steps = [], s1 = null;
  if (Q.hint) s1 = {kind:"clue", text:Q.hint};
  else if ((Q.kind === "text" || opts.noElim) && right){
    /* 填答題、或要先在心裡回想再看選項的題目：給開頭（短答案再給字數） */
    var ans = hintPlain(right).replace(/^[「『"'(（\[]+/, "");
    s1 = {kind:"clue", text:"答案開頭是「" + ans.charAt(0) + "」" + (ans.length <= 20 ? "，一共 " + ans.length + " 個字元" : "") + "。"};
  } else if (Q.kind !== "text"){
    var ei = hintElim(Q.o, Q.a, opts.seed || 0, opts.skip);
    if (ei >= 0) s1 = {kind:"elim", oi:ei, text:"「" + hintPlain(Q.o[ei]) + "」不是答案，先刪掉它。"};
  }
  var sec = hintSection(L, [Q.q, Q.code, right, Q.why].join(" "), right);
  var s2 = null;
  if (sec){
    var snip = sec.code ? "" : hintMask(sec.text, right);
    if (snip && hintNear(snip, right)) snip = "";   // 原句幾乎就是答案的換句話說：只給段落位置，不給原句
    s2 = {kind:"lesson", bi:sec.bi, h:sec.h, text:snip};
  } else if (L && L.cards && L.cards.length){
    var keys = L.cards.map(function(c){ return c.k; }).filter(function(k){ return hintPlain(k).toLowerCase() !== hintPlain(right).toLowerCase(); });
    if (keys.length) s2 = {kind:"lesson", bi:-1, h:"", text:"這一課的關鍵字：" + keys.join("、") + "。想想哪一個跟題目有關。"};
  }
  if (s1) steps.push(s1);
  if (s2) steps.push(s2);
  if (!steps.length) steps.push({kind:"lesson", bi:-1, h:"", text:"回想這一課的重點，再看一次題目裡的關鍵字。"});
  return steps;
}
