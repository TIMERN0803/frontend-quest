/* 第二階段新增課程的「一步步學」：CSS 權重、token 分層、CSS 除錯、Tailwind 排版與讀 class。要在 guides-lv3.js 之後載入。 */
"use strict";

GUIDES.c8 = { title:"Cascade 與 Specificity", steps:[
  { kind:"read", t:"兩條規則搶同一個元素",
    say:"你寫了 `.btn { background: teal; }`，按鈕卻還是灰色。通常不是寫錯，而是 **另一條規則也選到了這顆按鈕**，而且那條贏了。",
    like:"像兩個老師同時叫同一個學生：一個說「站起來」，一個說「坐下」。學校要有一套規則決定聽誰的：先看誰的職位高（權重），職位一樣就聽後來說的那個（順序）。",
    table:[["1. 先比權重","選擇器越精準，越優先"],["2. 再比順序","權重一樣時，寫在後面的贏"]],
    th:["瀏覽器怎麼判","白話"] },
  { kind:"read", t:"權重怎麼數",
    say:"把選擇器裡的東西分三種數一數，寫成 **(id, class, 標籤)**，從左邊開始比，大的贏。`:hover`、`[data-state]` 這種也算在 class 那一格。",
    table:[["`button`","(0,0,1)"],["`.btn`","(0,1,0)"],["`.toolbar button`","(0,1,1)"],["`.toolbar .btn`","(0,2,0)"],["`#save`","(1,0,0)"]],
    th:["選擇器","(id, class, 標籤)"],
    after:"一個 id 比任何數量的 class 都大；一個 class 比任何數量的標籤都大。就像比分數，先比百位數。" },
  { kind:"play", t:"誰贏了？",
    say:"段落的標籤規則寫的是灰色。按按看加上不同的規則，段落會變成什麼顏色：",
    base:"<style>\n  p { color: #64748b; }\n  /*PLAY*/\n</style>\n<div class=\"card\">\n  <p class=\"note\">這段文字是什麼顏色？</p>\n</div>",
    options:[
      {label:"只有 p", css:"", note:"只有一條規則，所以是灰色。"},
      {label:"+ .note 紅色", css:".note { color: #dc2626; }", note:"`.note` 是 (0,1,0)，比 `p` 的 (0,0,1) 高，紅色贏。"},
      {label:"+ .card p 綠色、.note 紅色", css:".card p { color: #0c7c71; }\n  .note { color: #dc2626; }", note:"`.card p` 是 (0,1,1)，比 `.note` 的 (0,1,0) 高。就算 `.note` 寫在後面，還是綠色贏。"},
      {label:"+ 兩條 .note", css:".note { color: #dc2626; }\n  .note { color: #7c3aed; }", note:"兩條權重一樣，寫在後面的紫色贏。"}
    ],
    ok:"記住順序：先比權重，權重一樣才比誰寫在後面。" },
  { kind:"predict", t:"猜猜看",
    say:"看這兩條規則：",
    code:"<style>\n  .toolbar button { background: #94a3b8; color: white; }\n  .btn { background: #0c7c71; color: white; }\n</style>\n<div class=\"toolbar\"><button class=\"btn\">儲存</button></div>",
    q:"「儲存」按鈕是什麼顏色？", o:["藍綠色，因為 `.btn` 寫在後面","灰色，因為 `.toolbar button` 權重比較高","兩個顏色混在一起","沒有顏色"], a:1, retry:"先數權重：`.toolbar button` 是 (0,1,1)，`.btn` 是 (0,1,0)。權重不一樣時，還需要看順序嗎？",
    ok:"(0,1,1) 比 (0,1,0) 高，灰色贏。順序只在權重一樣時才有用。" },
  { kind:"code", t:"讓紅色贏，不用 !important",
    say:"段落現在是灰色，因為 `.card p` 的權重比 `.highlight` 高。只改 `.highlight` 這條規則的 **選擇器**，讓紅色贏。不要改 HTML，也不要用 `!important`。",
    goal:"把 `.highlight` 改成權重更高的選擇器，讓段落變成紅色。",
    start:"<style>\n  .card p { color: #64748b; }\n  .highlight { color: #dc2626; }\n</style>\n<div class=\"card\">\n  <p class=\"highlight\">這段要是紅色</p>\n</div>",
    answer:"<style>\n  .card p { color: #64748b; }\n  .card .highlight { color: #dc2626; }\n</style>\n<div class=\"card\">\n  <p class=\"highlight\">這段要是紅色</p>\n</div>",
    hint:"`.card p` 是 (0,1,1)。改成 `.card .highlight` 就是 (0,2,0)，比它高。",
    check:function(d, src, live){ var p = live.querySelector("p"); return !/!important/.test(src) && !!d.querySelector(".card > p.highlight") && getComputedStyle(p).color === "rgb(220, 38, 38)"; },
    ok:"紅色贏了。遇到「改了沒效果」，先打開開發者工具看哪條被劃掉，再決定怎麼調選擇器，而不是直接加 `!important`。" }
]};

var TOKEN_PLAY_BASE = "<style>\n  :root {\n    --primitive-teal-600: #0c7c71;\n    --primitive-purple-600: #7c3aed;\n    --primitive-orange-600: #ea580c;\n    /*PLAY*/\n  }\n  .btn { background: var(--color-action-primary); color: white; padding: 8px 16px; border: 0; border-radius: 6px; }\n  .link { color: var(--color-action-primary); margin-left: 12px; font-weight: 600; }\n</style>\n<button class=\"btn\">送出</button>\n<a class=\"link\">了解更多</a>";

GUIDES.c9 = { title:"Design Token 分層", steps:[
  { kind:"read", t:"兩層 token",
    say:"在 c5 學過 CSS 變數。設計系統把顏色變數分成兩層：",
    table:[["primitive（色票層）","`--primitive-teal-600: #0c7c71`","是什麼顏色"],["semantic（語意層）","`--color-action-primary: var(--primitive-teal-600)`","用在哪裡"]].map(function(r){ return [r[0], r[1] + "：" + r[2]]; }),
    th:["層","例子"],
    like:"primitive 像顏料盒裡的每一管顏料，名字只說它是什麼色；semantic 像便利貼，寫著「主要按鈕用這管」。換主色時，只要把便利貼貼到另一管顏料上，顏料本身不用動。" },
  { kind:"predict", t:"分得出來嗎",
    say:"看這兩行：",
    code:":root {\n  --primitive-red-600: #dc2626;\n  --color-danger: var(--primitive-red-600);\n}", noPv:true,
    q:"哪一個是 semantic token？", o:["`--primitive-red-600`","`--color-danger`","兩個都是","兩個都不是"], a:1, retry:"semantic 描述的是「用在哪裡」，而且值通常是 `var(--…)`。",
    ok:"`--color-danger` 說的是用途（危險、錯誤），值指到 primitive。值是色碼的是 primitive，值是 `var(--…)` 的是 semantic。" },
  { kind:"play", t:"只換便利貼",
    say:"按鈕和連結都只用 `--color-action-primary`。按按看讓它指到不同的色票：",
    base:TOKEN_PLAY_BASE,
    options:[
      {label:"指到 teal-600", css:"--color-action-primary: var(--primitive-teal-600);"},
      {label:"指到 purple-600", css:"--color-action-primary: var(--primitive-purple-600);", note:"只改了一行，按鈕和連結一起變紫色。"},
      {label:"指到 orange-600", css:"--color-action-primary: var(--primitive-orange-600);", note:"色票本身都沒動，所以其他還在用 teal 的地方不會被誤傷。"}
    ],
    ok:"品牌換色、做深色模式，都是換 semantic 的指向，元件完全不用改。" },
  { kind:"code", t:"補一個 semantic token",
    say:"「刪除」按鈕需要一個危險色。在 `:root` 裡補一個 semantic token `--color-danger`，指到 `--primitive-red-600`，再讓 `.btn-danger` 用它。",
    goal:"`--color-danger: var(--primitive-red-600);`，並讓 `.btn-danger` 的 background 用 `var(--color-danger)`。",
    start:"<style>\n  :root {\n    --primitive-teal-600: #0c7c71;\n    --primitive-red-600: #dc2626;\n    --color-action-primary: var(--primitive-teal-600);\n\n  }\n  .btn { color: white; padding: 8px 16px; border: 0; border-radius: 6px; }\n  .btn-primary { background: var(--color-action-primary); }\n  .btn-danger { }\n</style>\n<button class=\"btn btn-primary\">儲存</button>\n<button class=\"btn btn-danger\">刪除</button>",
    answer:"<style>\n  :root {\n    --primitive-teal-600: #0c7c71;\n    --primitive-red-600: #dc2626;\n    --color-action-primary: var(--primitive-teal-600);\n    --color-danger: var(--primitive-red-600);\n  }\n  .btn { color: white; padding: 8px 16px; border: 0; border-radius: 6px; }\n  .btn-primary { background: var(--color-action-primary); }\n  .btn-danger { background: var(--color-danger); }\n</style>\n<button class=\"btn btn-primary\">儲存</button>\n<button class=\"btn btn-danger\">刪除</button>",
    hint:"`:root` 裡的空行寫 `--color-danger: var(--primitive-red-600);`；`.btn-danger { }` 裡寫 `background: var(--color-danger);`。",
    check:function(d, src, live){ var b = live.querySelector(".btn-danger"); return /--color-danger\s*:\s*var\(\s*--primitive-red-600\s*\)/.test(src) && /\.btn-danger\s*\{[^}]*var\(\s*--color-danger\s*\)/.test(src) && getComputedStyle(b).backgroundColor === "rgb(220, 38, 38)"; },
    ok:"元件只認 semantic 的名字，不直接碰色碼或 primitive。之後要換危險色，只改 `--color-danger` 這一行。" }
]};

var C10_NAME_BASE = "<style>\n  .row { display: flex; align-items: center; gap: 8px; width: 260px; padding: 8px; border: 2px solid #0c7c71; }\n  .avatar { width: 32px; height: 32px; border-radius: 50%; background: #a98bff; flex-shrink: 0; }\n  .name { /*PLAY*/ }\n</style>\n<div class=\"row\">\n  <span class=\"avatar\"></span>\n  <span class=\"name\">國際物流股份有限公司台北分公司採購部</span>\n</div>";
var C10_TABLE = "<style>\n  .card { width: 300px; border: 2px solid #0c7c71; padding: 8px; }\n  table { min-width: 480px; border-collapse: collapse; }\n  td, th { border-bottom: 1px solid #d1d5db; padding: 4px 8px; text-align: left; }\n  /*PLAY*/\n</style>\n<div class=\"card\">\n  <div class=\"table-wrap\">\n    <table>\n      <tr><th>訂單</th><th>客戶</th><th>狀態</th><th>金額</th></tr>\n      <tr><td>A-102</td><td>大和商行</td><td>處理中</td><td>12,800</td></tr>\n    </table>\n  </div>\n</div>";

GUIDES.c10 = { title:"CSS 除錯 1：Overflow 與長文字", steps:[
  { kind:"read", t:"先找原因，再改",
    say:"後台畫面最常見的爆版：長名稱把整列撐開、表格超出卡片、窄畫面時輸入框擠出去。不要一看到就亂加 `overflow: hidden`，照這三步走：",
    table:[["1. 找出誰太寬","Elements 面板一個一個點，看哪個元素比畫面寬"],["2. 看是哪個屬性","Styles 看 width、min-width、flex、white-space；Computed 看最後算出的值"],["3. 改一個值驗證","直接在 Styles 面板改，畫面好了，再回去改程式碼"]],
    th:["步驟","在 DevTools 做什麼"],
    like:"像看醫生：先找到哪裡痛、為什麼痛，才開藥。直接吃止痛藥（`overflow: hidden`）只是把問題藏起來。" },
  { kind:"play", t:"長名稱撐破了卡片",
    say:"卡片寬 260px，名字很長。按按看不同的寫法：",
    base:C10_NAME_BASE,
    options:[
      {label:"什麼都沒寫", css:"", note:"文字自動換行，不會爆版，但列表會變得高高低低。"},
      {label:"white-space: nowrap", css:"white-space: nowrap;", note:"不准換行，文字就衝出邊框外了。這就是「長文字把整列撐開」。"},
      {label:"省略號三件套", css:"white-space: nowrap; overflow: hidden; text-overflow: ellipsis;", note:"一行顯示，超出的部分變成「…」。Figma 文字的 Truncate text 就是這個。"}
    ],
    ok:"省略號要三件一起寫：`white-space: nowrap` + `overflow: hidden` + `text-overflow: ellipsis`。" },
  { kind:"read", t:"min-width: 0 是什麼",
    say:"flex 裡的子項預設 `min-width: auto`：**不會縮到比裡面的文字還短**。所以如果省略號寫在更裡面的元素上，外面那層 flex 子項還是會被文字撐開，這時要幫它加 `min-width: 0`，才允許它縮小。",
    code:".name {\n  min-width: 0;            /* 在 flex 裡允許縮到比文字短 */\n  overflow: hidden;\n  text-overflow: ellipsis; /* 超出的部分變成 … */\n  white-space: nowrap;\n}",
    after:"上一步的省略號直接寫在 flex 子項上：`overflow: hidden` 會讓瀏覽器自動把它的最小寬度當成 0，所以剛好沒事。結構多一層時，記得自己補 `min-width: 0`。" },
  { kind:"play", t:"表格比卡片寬",
    say:"表格有 480px 的最小寬度，卡片只有 300px。按按看：",
    base:C10_TABLE,
    options:[
      {label:"沒處理", css:"", note:"表格整個衝出卡片。放在頁面上，會讓整頁都可以左右捲。"},
      {label:".table-wrap 加 overflow-x: auto", css:".table-wrap { overflow-x: auto; }", note:"只有表格自己在卡片裡左右捲，頁面不會被撐開。"}
    ],
    ok:"`overflow-x: auto` 加在表格的 **外層容器**，不是加在 body 上。" },
  { kind:"predict", t:"輸入框擠出去了",
    say:"FilterBar 在窄畫面時，搜尋框衝出了外框。DevTools 看到它的樣式是：",
    code:".search { width: 280px; flex-shrink: 0; }", noPv:true,
    q:"最可能的修法是？", o:["外面加 `overflow: hidden` 藏起來","拿掉 `flex-shrink: 0`，改成 `flex: 1; min-width: 0`","把寬度改成 `!important`","把字變小"], a:1, retry:"`flex-shrink: 0` 的意思是「不准縮」。",
    ok:"原因是固定寬度又不准縮。改成 `flex: 1; min-width: 0`，它就能跟著空間伸縮。Figma 裡就是把 Fixed 改成 Fill container。" },
  { kind:"code", t:"幫長名稱加上省略號",
    say:"客戶名稱太長，衝出卡片了。幫 `.name` 補上省略號三件套。",
    goal:"讓 `.name` 一行顯示，超出的部分變成「…」，而且不會超出卡片。",
    start:"<style>\n  .row { display: flex; align-items: center; gap: 8px; width: 260px; padding: 8px; border: 2px solid #0c7c71; }\n  .avatar { width: 32px; height: 32px; border-radius: 50%; background: #a98bff; flex-shrink: 0; }\n  .name {\n    white-space: nowrap;\n\n  }\n</style>\n<div class=\"row\">\n  <span class=\"avatar\"></span>\n  <span class=\"name\">國際物流股份有限公司台北分公司採購部</span>\n</div>",
    answer:"<style>\n  .row { display: flex; align-items: center; gap: 8px; width: 260px; padding: 8px; border: 2px solid #0c7c71; }\n  .avatar { width: 32px; height: 32px; border-radius: 50%; background: #a98bff; flex-shrink: 0; }\n  .name {\n    white-space: nowrap;\n    overflow: hidden;\n    text-overflow: ellipsis;\n    min-width: 0;\n  }\n</style>\n<div class=\"row\">\n  <span class=\"avatar\"></span>\n  <span class=\"name\">國際物流股份有限公司台北分公司採購部</span>\n</div>",
    hint:"在空行加 `overflow: hidden;` 和 `text-overflow: ellipsis;`，再加一行 `min-width: 0;` 比較保險。",
    check:function(d, src, live){ var n = live.querySelector(".name"), r = live.querySelector(".row"); if (!n || !r) return false; var c = getComputedStyle(n); return c.textOverflow === "ellipsis" && c.overflow === "hidden" && c.whiteSpace === "nowrap" && n.getBoundingClientRect().right <= r.getBoundingClientRect().right + 0.5; },
    ok:"名字一行顯示，結尾變成「…」，卡片也沒被撐開。記得跟設計師確認：被截掉的全名要在哪裡看得到（例如 hover 提示或詳細頁）。" }
]};

GUIDES.c11 = { title:"CSS 除錯 2：Hover、Focus、Disabled", steps:[
  { kind:"read", t:"元件的四種狀態",
    say:"一顆按鈕至少有四種狀態，設計稿上每一種都要對得上：",
    table:[["一般","平常的樣子"],["hover","滑鼠移上去；disabled 時不能有 hover 效果"],["focus-visible","用鍵盤 Tab 過來時的外框，不能拿掉"],["disabled","不能按：變淡、游標變 not-allowed"]],
    th:["狀態","要對齊什麼"],
    after:"在 DevTools 的 Styles 面板按 `:hov`，可以強制打開 hover、focus-visible 狀態，不用一直把滑鼠放在按鈕上。" },
  { kind:"predict", t:"停用的按鈕還會變色？",
    say:"這是 bug 報告：「停用的按鈕，滑過去還是會變深色」。CSS 長這樣：",
    code:".btn:disabled { background: #cbd5e1; }\n.toolbar .btn:hover { background: #075e55; }", noPv:true,
    q:"為什麼停用的按鈕滑過去會變深？", o:["瀏覽器的 bug","`.toolbar .btn:hover` 權重比較高，蓋掉了 disabled 的顏色","disabled 寫錯了","hover 寫在後面，所以一定贏"], a:1, retry:"數權重：`.btn:disabled` 是 (0,2,0)，`.toolbar .btn:hover` 呢？",
    ok:"`.toolbar .btn:hover` 是 (0,3,0)，比 `.btn:disabled` 的 (0,2,0) 高。兩條規則在搶，hover 贏了。" },
  { kind:"predict", t:"怎麼修比較好",
    say:"知道是兩條規則在搶之後，有幾種修法：",
    q:"哪一種修法最好？", o:["`.btn:disabled { background: #cbd5e1 !important; }`","把 hover 改成 `.btn:hover:not(:disabled)`，只讓能按的按鈕有 hover","刪掉 hover 效果","把 disabled 按鈕藏起來"], a:1, retry:"想一想：哪一個是從源頭說清楚「什麼時候才有 hover」？",
    ok:"`:not(:disabled)` 讓 hover 規則一開始就不會選到停用的按鈕，兩條規則不再搶。`!important` 雖然有效，但之後的人會更難改。" },
  { kind:"read", t:"focus-visible：鍵盤使用者的游標",
    say:"有些人不用滑鼠，用 Tab 鍵在頁面上移動。`:focus-visible` 就是「用鍵盤移到這裡時」的樣子，通常是一圈外框。",
    code:"/* 鍵盤操作時才出現外框，滑鼠點擊不會 */\n.btn:focus-visible {\n  outline: 2px solid var(--color-primary);\n  outline-offset: 2px;\n}",
    like:"外框就像鍵盤使用者的滑鼠游標。寫 `outline: none` 把它拿掉，等於把人家的游標藏起來，他就不知道自己現在在哪裡了。" },
  { kind:"code", t:"修好兩個狀態",
    say:"修兩個地方：1. hover 只對能按的按鈕生效；2. 補上鍵盤的外框。",
    goal:"把 `.btn:hover` 改成 `.btn:hover:not(:disabled)`，並加一條 `.btn:focus-visible`，寫 `outline: 2px solid` 加任何顏色。",
    start:"<style>\n  .btn { background: #0c7c71; color: white; border: 0; padding: 8px 16px; border-radius: 6px; }\n  .btn:hover { background: #075e55; }\n  .btn:disabled { background: #cbd5e1; cursor: not-allowed; }\n\n</style>\n<button class=\"btn\">儲存</button>\n<button class=\"btn\" disabled>無法儲存</button>",
    answer:"<style>\n  .btn { background: #0c7c71; color: white; border: 0; padding: 8px 16px; border-radius: 6px; }\n  .btn:hover:not(:disabled) { background: #075e55; }\n  .btn:disabled { background: #cbd5e1; cursor: not-allowed; }\n  .btn:focus-visible { outline: 2px solid #0c7c71; outline-offset: 2px; }\n</style>\n<button class=\"btn\">儲存</button>\n<button class=\"btn\" disabled>無法儲存</button>",
    hint:"第二行的選擇器後面加上 `:not(:disabled)`；在空行寫 `.btn:focus-visible { outline: 2px solid #0c7c71; outline-offset: 2px; }`。",
    check:function(d, src){ var css = (d.querySelector("style") || {}).textContent || ""; return /\.btn:hover:not\(\s*:disabled\s*\)\s*\{/.test(css) && !/\.btn:hover\s*\{/.test(css) && /\.btn:focus-visible\s*\{[^}]*outline\s*:\s*2px\s+solid/.test(css) && !/outline\s*:\s*(none|0)\b/.test(css) && !/!important/.test(css); },
    ok:"停用的按鈕不會再有 hover，鍵盤使用者也看得到自己在哪裡。驗收時用 DevTools 的 `:hov` 把每個狀態都打開看一次。" }
]};

GUIDES.t2 = { title:"用 class 排版", steps:[
  { kind:"read", t:"Auto Layout 的每個設定都有一個 class",
    say:"在 Lv2 學的 Flexbox，Tailwind 都準備好了對應的 class。讀它們就像讀 Figma 右邊的 Auto Layout 面板：",
    table:[["`flex`","開啟 Auto Layout"],["`flex-col`","方向：垂直"],["`gap-4`","Gap 16"],["`p-6`","Padding 24"],["`items-center`","垂直置中"],["`justify-between`","Space between"],["`flex-1`","Fill container"]],
    th:["Tailwind","Figma Auto Layout"] },
  { kind:"play", t:"一個一個加上去",
    say:"按按看，同一排方塊加上不同的 class：",
    tw:true,
    options:[
      {label:"flex gap-4", code:"<div class=\"flex gap-4 p-4 bg-slate-100\">\n  <div class=\"p-4 bg-teal-600 text-white\">A</div>\n  <div class=\"p-4 bg-teal-600 text-white\">B</div>\n  <div class=\"p-4 bg-teal-600 text-white\">C</div>\n</div>", note:"水平排列，間距 16px。"},
      {label:"+ flex-col", code:"<div class=\"flex flex-col gap-4 p-4 bg-slate-100\">\n  <div class=\"p-4 bg-teal-600 text-white\">A</div>\n  <div class=\"p-4 bg-teal-600 text-white\">B</div>\n  <div class=\"p-4 bg-teal-600 text-white\">C</div>\n</div>", note:"方向改成垂直。"},
      {label:"B 加 flex-1", code:"<div class=\"flex gap-4 p-4 bg-slate-100\">\n  <div class=\"p-4 bg-teal-600 text-white\">A</div>\n  <div class=\"flex-1 p-4 bg-teal-600 text-white\">B</div>\n  <div class=\"p-4 bg-teal-600 text-white\">C</div>\n</div>", note:"B 吃掉剩下的空間，就是 Figma 的 Fill container。"},
      {label:"justify-between", code:"<div class=\"flex justify-between p-4 bg-slate-100\">\n  <div class=\"p-4 bg-teal-600 text-white\">A</div>\n  <div class=\"p-4 bg-teal-600 text-white\">B</div>\n  <div class=\"p-4 bg-teal-600 text-white\">C</div>\n</div>", note:"Space between：推到兩端，剩下的空間平均分。"}
    ],
    ok:"每個 class 都對得到 Figma 的一個設定。" },
  { kind:"predict", t:"翻成 Figma 的設定",
    say:"這是公司導覽列的 class：",
    code:"<nav class=\"flex items-center justify-between px-6 py-3\">…</nav>", noPv:true,
    q:"翻成 Figma 的 Auto Layout 設定，是哪一個？", o:["垂直方向、Gap 24","水平、垂直置中、Space between、左右 Padding 24、上下 12","水平、靠左、Padding 6","Grid 3 欄"], a:1, retry:"`px-6` 是左右，`py-3` 是上下。數字 × 4 = px。",
    ok:"`flex` 開 Auto Layout、`items-center` 垂直置中、`justify-between` 兩端對齊、`px-6` 左右 24、`py-3` 上下 12。" },
  { kind:"code", t:"排一條導覽列",
    say:"只用 class，排出「Logo 在左、連結在右、上下置中」的導覽列。不要寫 `<style>`。",
    goal:"`nav` 加上 `flex`、`items-center`、`justify-between`；右邊的連結也用 `flex` 和 `gap-4` 排成一排。",
    tw:true,
    start:"<nav class=\"px-6 py-3 bg-slate-800 text-white\">\n  <b>Logo</b>\n  <div class=\"\">\n    <a>首頁</a><a>元件</a><a>關於</a>\n  </div>\n</nav>",
    answer:"<nav class=\"flex items-center justify-between px-6 py-3 bg-slate-800 text-white\">\n  <b>Logo</b>\n  <div class=\"flex gap-4\">\n    <a>首頁</a><a>元件</a><a>關於</a>\n  </div>\n</nav>",
    hint:"nav 的 class 前面加 `flex items-center justify-between`；div 的 class 寫 `flex gap-4`。",
    check:function(d, src, live){ var n = live.querySelector("nav"), l = live.querySelector("nav > div"); if (!n || !l || d.querySelector("style")) return false; var c = getComputedStyle(n), c2 = getComputedStyle(l); return c.display === "flex" && c.alignItems === "center" && c.justifyContent === "space-between" && c2.display === "flex" && c2.columnGap === "16px"; },
    ok:"這就是網站上最常見的導覽列，一行 CSS 都沒寫。" }
]};

GUIDES.t5 = { title:"讀懂元件上的 class", steps:[
  { kind:"read", t:"一長串 class 不用怕",
    say:"打開公司 DS 的按鈕，會看到這樣一長串：",
    code:"<button class=\"inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:opacity-90 disabled:opacity-50\">\n  送出\n</button>",
    pv:true, tw:true,
    after:"讀法：**先分組，再一組一組翻譯**。排版、外觀、顏色、間距、文字、狀態，各自一組。",
    like:"像讀一份食材清單：先分出「主菜、配菜、調味料」，再看每一項是什麼，就不會被一長串嚇到。" },
  { kind:"read", t:"分組翻譯",
    say:"同一串 class，分組之後：",
    table:[["`inline-flex items-center gap-2`","排版：開 Auto Layout、垂直置中、間距 8px"],["`rounded-md`","外觀：圓角"],["`bg-primary` / `text-on-primary`","顏色：DS 的 token"],["`px-4 py-2`","間距：左右 16、上下 8"],["`text-sm font-medium`","文字：小字、中等粗細"],["`hover:` / `disabled:`","狀態：滑過、停用時才生效"]],
    th:["class","白話"] },
  { kind:"predict", t:"顏色從哪裡來",
    say:"兩顆按鈕：",
    code:"<button class=\"bg-teal-600\">A</button>\n<button class=\"bg-primary\">B</button>", noPv:true,
    q:"哪一顆的顏色是 DS 的 token？", o:["A：`bg-teal-600`","B：`bg-primary`","兩顆都是","兩顆都不是"], a:1, retry:"「色名-數字」是 Tailwind 內建色票；有意義的名字通常是 token。",
    ok:"`primary`、`surface`、`on-primary` 這種有意義的名字是 DS 的 token；`teal-600` 是 Tailwind 內建色票，換主色時不會跟著變。" },
  { kind:"play", t:"狀態前綴什麼時候生效",
    say:"`disabled:opacity-50` 只在按鈕停用時才生效。按按看：",
    tw:true,
    options:[
      {label:"一般", code:"<button class=\"inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-on-primary disabled:opacity-50\">送出</button>", note:"`disabled:opacity-50` 寫在那裡，但現在沒有生效。"},
      {label:"加上 disabled", code:"<button disabled class=\"inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-on-primary disabled:opacity-50\">送出</button>", note:"按鈕停用了，`disabled:opacity-50` 生效，變成半透明。"}
    ],
    ok:"冒號前面是「條件」，冒號後面是「要做的事」。`hover:`、`md:`、`disabled:` 都是同一個規則。" },
  { kind:"predict", t:"最後一題",
    say:"看這段 class：",
    code:"<span class=\"rounded-full bg-surface-muted px-2 text-xs text-text-muted\">草稿</span>", noPv:true,
    q:"這個元件最可能是？", o:["一個大按鈕","一個小小的狀態標籤（Badge）","一張卡片","導覽列"], a:1, retry:"`rounded-full` 是膠囊形，`text-xs` 是很小的字。",
    ok:"膠囊形、小字、淺色背景，就是 Badge。能從 class 想像出長相，就讀懂了。看不懂的 class，用開發者工具看 Styles 面板最準。" }
]};

GUIDES.t6 = { title:"不准硬寫值", steps:[
  { kind:"read", t:"方括號是緊急出口",
    say:"Tailwind 允許你寫 `bg-[#0c7c71]`、`p-[13px]`：方括號裡塞什麼值，它都照做。很方便，但在設計系統裡是禁止的。",
    like:"像在公司共用的色票之外，自己偷偷調了一桶顏料。看起來一樣，但哪天公司換品牌色，大家的東西都換了，只有你那桶沒換。" },
  { kind:"play", t:"兩顆看起來一樣的按鈕",
    say:"左邊硬寫值，右邊用 token。先看預設的品牌色，再按按看「品牌換色」：",
    tw:true,
    options:[
      {label:"現在的品牌色", code:"<div class=\"flex gap-2\">\n  <button class=\"rounded-[7px] bg-[#0c7c71] px-[15px] py-[9px] text-[13px] text-[#fff]\">硬寫值</button>\n  <button class=\"rounded-md bg-primary px-4 py-2 text-sm text-on-primary\">token</button>\n</div>", note:"兩顆幾乎一模一樣。"},
      {label:"品牌換成紫色", code:"<style>.pv { --color-primary: #7c3aed; }</style>\n<div class=\"flex gap-2\">\n  <button class=\"rounded-[7px] bg-[#0c7c71] px-[15px] py-[9px] text-[13px] text-[#fff]\">硬寫值</button>\n  <button class=\"rounded-md bg-primary px-4 py-2 text-sm text-on-primary\">token</button>\n</div>", note:"token 那顆跟著變紫，硬寫的那顆還是舊顏色。差別要等到「改的那天」才會出現。"}
    ],
    ok:"這就是為什麼 DS 禁止硬寫值：它不會跟著 token 一起變。" },
  { kind:"predict", t:"換成什麼",
    say:"`px-[15px]` 要換掉。Tailwind 的間距刻度是「數字 × 4 = px」。",
    q:"最接近、而且在刻度上的是？", o:["`px-[16px]`","`px-4`","`px-15`","`px-[1rem]`"], a:1, retry:"要找的是「刻度上的 class」，不是另一個方括號。",
    ok:"`px-4` = 16px，在 4 的倍數刻度上，跟其他元件對得齊。15px 這種值多半是手動拉出來的誤差。" },
  { kind:"code", t:"把硬寫值全部換掉",
    say:"這顆按鈕全部是硬寫值。換成 DS 的 token 和刻度，class 裡不能再有 `[`。",
    goal:"改用 `rounded-md bg-primary px-4 py-2 text-sm text-on-primary`，class 裡不出現 `[`。",
    tw:true, tokens:true,
    start:"<button class=\"inline-flex items-center rounded-[7px] bg-[#0c7c71] px-[15px] py-[9px] text-[13px] text-[#ffffff]\">送出</button>",
    answer:"<button class=\"inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm text-on-primary\">送出</button>",
    hint:"一個一個換：`rounded-[7px]` → `rounded-md`、`bg-[#0c7c71]` → `bg-primary`、`px-[15px]` → `px-4`、`py-[9px]` → `py-2`、`text-[13px]` → `text-sm`、`text-[#ffffff]` → `text-on-primary`。",
    check:function(d, src, live){ var b = d.querySelector("button"), lb = live.querySelector("button"); if (!b || !lb) return false; var cls = b.getAttribute("class") || ""; return cls.indexOf("[") < 0 && b.classList.contains("bg-primary") && b.classList.contains("text-on-primary") && getComputedStyle(lb).paddingLeft === "16px"; },
    ok:"外觀幾乎沒變，但每個值都接到了 DS。之後在公司 repo 看到 `[`，先停下來找 token；真的找不到，就記進元件需新增／調整清單。" }
]};
