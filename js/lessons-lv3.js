/* Lv2 補充（Figma Auto Layout ↔ CSS）和 Lv3 工具山脈（Tailwind 與 token）的課程內容。要在 lessons-lv2.js 之後載入。 */
"use strict";

LESSONS.c7 = {
  intro:"Figma 的 Auto Layout，其實就是 CSS 的 Flexbox。學會對照，你就能把設計稿直接翻譯成 CSS。",
  blocks:[
    {p:"你在 Figma 裡幫 frame 開 Auto Layout 時，調的每一個設定，在 CSS 裡都有對應的寫法。開發者寫的 Flexbox，就是你的 Auto Layout。"},
    {head:["Figma Auto Layout","CSS"], rows:[
      ["開啟 Auto Layout","`display: flex`"],
      ["方向：水平 →","`flex-direction: row`（預設值，可以不寫）"],
      ["方向：垂直 ↓","`flex-direction: column`"],
      ["Gap（項目間距）12","`gap: 12px`"],
      ["Padding 上下 16、左右 24","`padding: 16px 24px`"],
      ["對齊：置中（跟方向垂直的那一軸）","`align-items: center`"],
      ["對齊：靠左 / 置中 / 靠右（沿著方向那一軸）","`justify-content: flex-start / center / flex-end`"],
      ["Spacing mode：Space between","`justify-content: space-between`"],
      ["Wrap","`flex-wrap: wrap`"]
    ]},
    {code:"<style>\n  .toolbar {\n    display: flex;          /* 開 Auto Layout */\n    flex-direction: row;    /* 方向：水平 */\n    gap: 12px;              /* Gap 12 */\n    padding: 16px 24px;     /* Padding 上下 16、左右 24 */\n    align-items: center;    /* 垂直置中 */\n    background: #e8edf1;\n  }\n  .toolbar span { background: #0c7c71; color: white; padding: 4px 10px; }\n</style>\n<div class=\"toolbar\"><span>A</span><span>B</span><span>C</span></div>", pv:true},
    {h:"子元素的尺寸：Hug、Fill、Fixed"},
    {p:"在 Figma 裡選一個 Auto Layout 裡面的子元素，右邊會看到寬度可以選 Hug、Fill 或 Fixed。它們也都有對應的 CSS："},
    {head:["Figma","CSS","意思"], rows:[
      ["Hug contents","不寫寬度（預設）","內容多寬就多寬"],
      ["Fill container","`flex: 1`","吃掉剩下的空間"],
      ["Fixed 200","`width: 200px`","固定寬度"]
    ]},
    {code:"<style>\n  .row { display: flex; gap: 8px; background: #e8edf1; padding: 8px; }\n  .row div { background: #a98bff; color: white; padding: 8px; }\n  .fill { flex: 1; }\n  .fixed { width: 120px; }\n</style>\n<div class=\"row\">\n  <div>Hug</div>\n  <div class=\"fill\">Fill container</div>\n  <div class=\"fixed\">Fixed 120</div>\n</div>", pv:true},
    {tip:"在 Figma 的 Dev Mode 選一個 frame，右邊的 Code 面板會直接顯示這些 CSS。可以拿它來對答案，但要自己看得懂每一行。"}
  ],
  tr:{code:"<style>\n  .bar {\n    display: flex;\n    gap: 12px;\n    padding: 16px;\n    align-items: center;\n    background: #e8edf1;\n  }\n  .bar div { background: #0c7c71; color: white; padding: 6px 12px; }\n</style>\n<div class=\"bar\">\n  <div>頭像</div>\n  <div>名字</div>\n  <div>按鈕</div>\n</div>", note:"把 gap 改大、把方向改成 `flex-direction: column`、或給「名字」加上 `flex: 1`，對照一下 Figma 裡同樣的設定長什麼樣子。"},
  quiz:[
    {q:"Figma Auto Layout 的方向選「垂直 ↓」，CSS 要寫？", o:["`flex-direction: row`","`flex-direction: column`","`display: block`","`align-items: center`"], a:1, why:"column 是直的一欄，項目由上往下排。"},
    {q:"Auto Layout 的 Gap 24，對應到？", o:["`margin: 24px`","`padding: 24px`","`gap: 24px`","`border: 24px`"], a:2, why:"Gap 是項目之間的距離，CSS 也叫 gap。"},
    {q:"子元素選「Fill container」，CSS 通常寫？", o:["`width: auto`","`flex: 1`","`display: none`","`gap: 1`"], a:1, why:"flex: 1 會吃掉剩下的空間，就像 Fill。"},
    {q:"Spacing mode 選「Space between」，對應到？", o:["`justify-content: space-between`","`align-items: stretch`","`gap: auto`","`padding: auto`"], a:0, why:"沿著方向的那一軸，把項目平均推到兩端。"}
  ],
  cards:[
    {k:"Auto Layout = Flexbox", m:"開 Auto Layout 就是 display: flex"},
    {k:"方向", m:"水平 → row；垂直 ↓ column"},
    {k:"Gap / Padding", m:"gap: 12px / padding: 16px 24px"},
    {k:"Hug / Fill / Fixed", m:"不寫寬度 / flex: 1 / width: 200px"}
  ]
};

LESSONS.t1 = {
  intro:"Tailwind 是一套現成的小 class，一個 class 只做一件事。不用另外寫 CSS，直接把 class 寫在 HTML 上。",
  blocks:[
    {p:"之前寫 CSS，要先取一個 class 名稱，再到 `<style>` 裡寫規則。**Tailwind** 換了一個做法：它事先準備好幾千個小 class，每個只負責一件事，例如 `p-4` 是內距、`rounded-lg` 是圓角。你只要把需要的 class 排在一起就好。這種做法叫 **utility-first**。"},
    {h:"同一張卡片，兩種寫法"},
    {code:"<style>\n  .card {\n    padding: 16px;\n    border-radius: 8px;\n    background: white;\n    box-shadow: 0 4px 6px rgb(0 0 0 / 0.1);\n  }\n</style>\n<div class=\"card\">手刻 CSS 的卡片</div>"},
    {code:"<div class=\"p-4 rounded-lg bg-white shadow-md\">Tailwind 的卡片</div>", pv:true, tw:true},
    {head:["class","等於 CSS","記法"], rows:[
      ["`p-4`","`padding: 1rem`（16px）","p = padding，數字 × 4 = px"],
      ["`px-4` / `py-2`","左右 16px / 上下 8px","x 是左右，y 是上下"],
      ["`m-4` / `mt-2`","外距 16px / 上外距 8px","m = margin，t = top"],
      ["`rounded-lg`","`border-radius: 8px`","sm、md、lg、full 越來越圓"],
      ["`shadow-md`","陰影","sm、md、lg 越來越深"],
      ["`bg-white`","背景白色","bg = background"],
      ["`text-slate-700`","文字顏色","色名 + 深淺 50～900"],
      ["`text-lg` / `font-bold`","字級 / 粗細","text 後面接尺寸就是字級"]
    ]},
    {p:"數字的規則很好記：**大部分的數字 × 4 就是 px**。`p-2` 是 8px，`p-4` 是 16px，`p-6` 是 24px。這也是為什麼設計稿的間距常常是 4 的倍數。"},
    {tip:"不用背！在官方文件右上角搜尋框打 padding、color，就能查到對應的 class。VS Code 裝 Tailwind CSS IntelliSense 外掛，打字時也會自動提示。"}
  ],
  tr:{tw:true, code:"<div class=\"p-4 rounded-lg bg-white shadow-md\">\n  <h3 class=\"text-lg font-bold text-slate-800\">Tailwind 卡片</h3>\n  <p class=\"text-sm text-slate-500\">只用 class，沒寫 CSS</p>\n</div>", note:"把 `p-4` 改成 `p-8`、`rounded-lg` 改成 `rounded-full`、`bg-white` 改成 `bg-teal-100`，看看預覽怎麼變。"},
  quiz:[
    {q:"`p-4` 是多少內距？", o:["4px","8px","16px","40px"], a:2, why:"數字 × 4：4 × 4 = 16px（1rem）。"},
    {q:"`px-6` 的 x 代表？", o:["上下","左右","全部四邊","只有右邊"], a:1, why:"x 是水平方向，也就是左右；y 是上下。"},
    {q:"utility-first 的意思是？", o:["先寫 JavaScript","用很多只做一件事的小 class 組出樣式","不能寫 HTML","每個元件要取一個 class 名稱"], a:1, why:"每個 class 只做一件事，排在一起就組成完整樣式。"},
    {q:"`mt-2` 是什麼？", o:["上外距 8px","上內距 8px","最大寬度","文字大小"], a:0, why:"m 是 margin，t 是 top，2 × 4 = 8px。"}
  ],
  cards:[
    {k:"utility-first", m:"用很多只做一件事的小 class 組出樣式"},
    {k:"p-4 / px-4 / py-2", m:"內距 16px / 左右 16px / 上下 8px"},
    {k:"數字 × 4 = px", m:"Tailwind 的間距數字乘 4 就是像素"},
    {k:"bg-* / text-*", m:"背景色 / 文字顏色或字級"}
  ]
};

LESSONS.t2 = {
  intro:"排版也能用 class 完成：`flex`、`gap-4`、`items-center`、`justify-between`。你在 Lv2 學的 Flexbox，全部都有對應的 class。",
  blocks:[
    {head:["Tailwind","等於 CSS","Figma Auto Layout"], rows:[
      ["`flex`","`display: flex`","開啟 Auto Layout"],
      ["`flex-col`","`flex-direction: column`","方向：垂直"],
      ["`gap-4`","`gap: 16px`","Gap 16"],
      ["`p-6`","`padding: 24px`","Padding 24"],
      ["`items-center`","`align-items: center`","垂直置中"],
      ["`justify-between`","`justify-content: space-between`","Space between"],
      ["`flex-1`","`flex: 1`","Fill container"],
      ["`grid grid-cols-3`","`display: grid` + 三欄","（Figma 的 Grid 版面）"]
    ]},
    {code:"<nav class=\"flex items-center justify-between px-6 py-3 bg-slate-800 text-white\">\n  <b>Logo</b>\n  <div class=\"flex gap-4\">\n    <a>首頁</a><a>元件</a><a>關於</a>\n  </div>\n</nav>", pv:true, tw:true},
    {p:"讀 Tailwind 的 class，就像讀 Figma 右邊的設定面板：`flex items-center justify-between px-6 py-3` 翻成白話是「開 Auto Layout、垂直置中、兩端對齊、左右 padding 24、上下 12」。"},
    {tip:"class 很長的時候，習慣上照「排版 → 間距 → 尺寸 → 顏色 → 文字」的順序排，比較好讀。公司 repo 可能有自動排序 class 的工具，存檔時會幫你排好。"}
  ],
  tr:{tw:true, code:"<div class=\"flex gap-4 p-4 bg-slate-100\">\n  <div class=\"p-4 bg-teal-600 text-white\">A</div>\n  <div class=\"p-4 bg-teal-600 text-white\">B</div>\n  <div class=\"p-4 bg-teal-600 text-white\">C</div>\n</div>", note:"加上 `flex-col` 改成直排、把 `gap-4` 改成 `gap-8`，或給 B 加上 `flex-1`，對照 Figma 裡 Fill container 的效果。"},
  quiz:[
    {q:"`flex flex-col gap-2` 對應到 Figma 的？", o:["水平 Auto Layout，Gap 2","垂直 Auto Layout，Gap 8","Grid 兩欄","沒有 Auto Layout"], a:1, why:"flex-col 是垂直，gap-2 = 8px。"},
    {q:"Logo 在左、選單在右，容器要加？", o:["`items-center`","`justify-between`","`flex-col`","`p-4`"], a:1, why:"space-between 把項目推到兩端。"},
    {q:"讓一個子元素「Fill container」，要加？", o:["`flex-1`","`w-4`","`gap-1`","`hidden`"], a:0, why:"flex-1 吃掉剩下的空間。"}
  ],
  cards:[
    {k:"flex / flex-col", m:"開 Auto Layout / 方向改成垂直"},
    {k:"items-center", m:"跟方向垂直的軸置中"},
    {k:"justify-between", m:"兩端對齊（Space between）"},
    {k:"flex-1", m:"Fill container，吃掉剩下的空間"}
  ]
};

LESSONS.t3 = {
  intro:"在 class 前面加 `md:`，意思是「螢幕寬度 768px 以上才套用」。一行 class 就能寫完手機版和電腦版。",
  blocks:[
    {p:"Lv2 學過用 media query 寫響應式。Tailwind 把它變成前綴：`md:grid-cols-3` 等於「寬度 ≥ 768px 時，分成 3 欄」。"},
    {head:["前綴","從多寬開始生效"], rows:[
      ["（沒有前綴）","所有寬度，也就是手機版"],
      ["`sm:`","640px 以上"],
      ["`md:`","768px 以上（平板）"],
      ["`lg:`","1024px 以上（電腦）"],
      ["`xl:`","1280px 以上"]
    ]},
    {p:"重點：Tailwind 是 **mobile-first**。不加前綴的 class 是手機版，再用 `md:`、`lg:` 幫大螢幕補規則。所以 `grid-cols-1 md:grid-cols-3` 的意思是「手機一欄，平板以上三欄」。"},
    {code:"<div class=\"grid grid-cols-1 md:grid-cols-3 gap-4\">\n  <div class=\"p-4 bg-teal-100\">1</div>\n  <div class=\"p-4 bg-teal-100\">2</div>\n  <div class=\"p-4 bg-teal-100\">3</div>\n</div>", pv:true, tw:true},
    {p:"另一種前綴是 **狀態**：`hover:` 滑鼠移上去、`focus:` 被選取、`disabled:` 停用時。例如 `hover:bg-teal-700`、`disabled:opacity-50`。這些對應到 Figma 元件的 State variant。"},
    {tip:"練功場的預覽可以切換「電腦 960px」和「手機 375px」，兩種版面都會檢查。"}
  ],
  tr:{tw:true, code:"<div class=\"flex flex-col md:flex-row gap-4\">\n  <div class=\"p-4 bg-amber-100\">側邊欄</div>\n  <div class=\"p-4 bg-teal-100 flex-1\">主要內容</div>\n</div>", note:"這個預覽是 600px 寬，比 md 的 768px 窄，所以是直排。把 `md:flex-row` 改成 `sm:flex-row`（640px 以上）也還是直排；改成沒有前綴的 `flex-row` 才會變橫排。"},
  quiz:[
    {q:"`md:grid-cols-3` 什麼時候生效？", o:["只有手機","寬度 768px 以上","寬度 768px 以下","永遠"], a:1, why:"md: 是 768px 以上。"},
    {q:"Tailwind 沒有加前綴的 class 是哪個版本？", o:["電腦版","手機版，也就是所有寬度","只有平板","列印版"], a:1, why:"mobile-first：先寫手機版，再用前綴幫大螢幕加規則。"},
    {q:"按鈕停用時變半透明，要寫？", o:["`hover:opacity-50`","`md:opacity-50`","`disabled:opacity-50`","`opacity-disabled`"], a:2, why:"disabled: 前綴只在停用狀態生效。"}
  ],
  cards:[
    {k:"md: 前綴", m:"寬度 768px 以上才套用"},
    {k:"mobile-first", m:"沒前綴是手機版，再用 md:、lg: 補大螢幕"},
    {k:"hover: / disabled:", m:"滑鼠移上去 / 停用時才套用"}
  ]
};

LESSONS.t4 = {
  intro:"`bg-primary` 這種 class 不是 Tailwind 內建的，是設計系統把自己的 token 接進 Tailwind 之後才有的。Tailwind v4 用 CSS 裡的 `@theme` 來接。",
  blocks:[
    {p:"`bg-teal-600` 是 Tailwind 內建的色票。公司的設計系統有自己的 token（Lv2 的 c9 學過：primitive → semantic）。把 semantic token 接進 Tailwind 之後，就能用 `bg-primary`、`text-on-primary` 這種有意義的名字。"},
    {h:"一條 token 的旅程"},
    {head:["在哪裡","長什麼樣子"], rows:[
      ["1. Figma Variables","`action/primary` → alias 到 `teal/600`"],
      ["2. token 檔（CSS 變數）","`--color-action-primary: var(--primitive-teal-600);`"],
      ["3. 接進 Tailwind（`@theme`）","`--color-primary: var(--color-action-primary);`"],
      ["4. 元件上的 class","`bg-primary`、`text-primary`、`border-primary`"]
    ]},
    {h:"Tailwind v4：設定寫在 CSS 裡"},
    {p:"v4 不再需要 `tailwind.config.js`。主要的 CSS 檔長這樣：先 `@import \"tailwindcss\"`，再用 `@theme` 定義 token。名字開頭決定會產生哪一類 class："},
    {head:["@theme 裡的名字","會產生的 class"], rows:[
      ["`--color-primary`","`bg-primary`、`text-primary`、`border-primary`…"],
      ["`--spacing`（基本單位）","`p-4`、`gap-2` 這些間距的倍數"],
      ["`--radius-lg`","`rounded-lg`"],
      ["`--text-sm`","`text-sm`"]
    ]},
    {code:"/* app.css（Tailwind v4） */\n@import \"tailwindcss\";\n\n/* token 檔已經定義了 --color-action-primary 等變數 */\n@theme inline {\n  --color-primary: var(--color-action-primary);\n  --color-on-primary: var(--color-on-action-primary);\n}"},
    {p:"`@theme inline` 的意思是：class 直接使用 `var(--color-action-primary)` 這個引用，所以 token 檔一換值（例如切到深色模式），畫面跟著變。值是另一個變數時，通常就用 `inline`。"},
    {code:"<style>\n  :root {\n    --primitive-teal-600: #0c7c71;\n    --color-action-primary: var(--primitive-teal-600);\n  }\n  @theme inline {\n    --color-primary: var(--color-action-primary);\n  }\n</style>\n<button class=\"px-4 py-2 rounded-md bg-primary text-white\">送出</button>", pv:true, tw:true},
    {p:"如果你在別的專案看到 `tailwind.config.js` 裡的 `theme.extend.colors`，那是 v3 的寫法，做的是同一件事。"},
    {tip:"公司的 DS 用哪一種？在 repo 裡搜尋 `@theme` 或 `tailwind.config`，就能找到 token 接進 Tailwind 的地方。"}
  ],
  tr:{tw:true, code:"<style>\n  :root {\n    --primitive-teal-600: #0c7c71;\n    --primitive-purple-600: #7c3aed;\n    --color-action-primary: var(--primitive-teal-600);\n  }\n  @theme inline {\n    --color-primary: var(--color-action-primary);\n    --color-on-primary: #ffffff;\n  }\n</style>\n<div class=\"flex gap-2\">\n  <button class=\"px-4 py-2 rounded-md bg-primary text-on-primary\">送出</button>\n  <button class=\"px-4 py-2 rounded-md border border-primary text-primary\">取消</button>\n</div>", note:"把 `--color-action-primary` 改成指到 `var(--primitive-purple-600)`，兩個按鈕會一起變紫色。Tailwind 的設定完全不用動。"},
  quiz:[
    {q:"`bg-primary` 的顏色是從哪裡來的？", o:["Tailwind 內建的色票","設計系統的 token 接進 Tailwind","瀏覽器預設","隨機"], a:1, why:"primary 不是內建色名，是 DS 自己定義的 token。"},
    {q:"Tailwind v4 在哪裡定義 token？", o:["CSS 檔裡的 `@theme`","`tailwind.config.js`（v4 一定要有）","`index.html` 的 `<title>`","`package.json`"], a:0, why:"v4 把設定搬進 CSS，用 @theme；tailwind.config.js 是 v3 的寫法。"},
    {q:"想產生 `bg-brand` 這個 class，`@theme` 裡的名字要叫？", o:["`--brand`","`--color-brand`","`--bg-brand`","`brand-color`"], a:1, why:"`--color-` 開頭的名字會產生 bg-、text-、border- 這些顏色 class。"},
    {q:"`@theme inline { --color-primary: var(--color-action-primary); }` 這樣寫的好處是？", o:["token 檔換值時，class 會跟著變","可以不用寫 CSS","按鈕會變大","沒有好處"], a:0, why:"class 直接引用 semantic token，換主題或深色模式時跟著變。"}
  ],
  cards:[
    {k:"token", m:"設計系統的變數，例如 --color-action-primary"},
    {k:"Variables → token 檔 → @theme → class", m:"Figma 的 Variable 變成 CSS 變數，再用 @theme 接進 Tailwind 成為 class"},
    {k:"@theme", m:"Tailwind v4 定義 token 的地方，寫在 CSS 裡，不需要 tailwind.config.js"},
    {k:"@theme inline", m:"值是另一個 CSS 變數時用，class 會直接引用那個變數"},
    {k:"bg-primary", m:"用 DS token 的背景色 class"}
  ]
};

LESSONS.t5 = {
  intro:"公司的元件上會有一長串 class。這一課練習把它們一個一個翻譯成白話。",
  blocks:[
    {p:"打開公司 DS 的任何一個元件，你都會看到像這樣的 class："},
    {code:"<button class=\"inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:opacity-90 disabled:opacity-50\">\n  送出\n</button>", pv:true, tw:true, tokens:true},
    {p:"讀法：先把 class 分組，再一組一組翻譯。"},
    {head:["class","分組","白話"], rows:[
      ["`inline-flex items-center gap-2`","排版","開 Auto Layout、垂直置中、圖示和文字間距 8px"],
      ["`rounded-md`","外觀","圓角 6px"],
      ["`bg-primary` / `text-on-primary`","顏色（token）","背景用主色，文字用「主色上面的文字色」"],
      ["`px-4 py-2`","間距","左右 16px、上下 8px"],
      ["`text-sm font-medium`","文字","小字、中等粗細"],
      ["`hover:opacity-90`","狀態","滑鼠移上去稍微變淡"],
      ["`disabled:opacity-50`","狀態","停用時半透明"]
    ]},
    {p:"判斷顏色從哪裡來：`bg-teal-600` 這種「色名-數字」是 Tailwind 內建色票；`bg-primary`、`text-on-primary` 這種有意義的名字，通常是 DS 的 token。"},
    {tip:"看不懂某個 class？用開發者工具選取那個元素，右邊的 Styles 面板會顯示它真正套用的 CSS。這也是 Lv1 開發者工具練習的延伸。"}
  ],
  quiz:[
    {q:"`py-2` 的意思是？", o:["左右 8px","上下 8px","四邊 2px","上外距 8px"], a:1, why:"p 是 padding，y 是上下，2 × 4 = 8px。"},
    {q:"`text-on-primary` 的顏色最可能來自？", o:["Tailwind 內建色票","DS 的 token","瀏覽器預設","圖片"], a:1, why:"on-primary 是 DS 的語意命名：放在主色上面的文字色。"},
    {q:"`hover:opacity-90` 什麼時候生效？", o:["一直生效","滑鼠移上去時","停用時","螢幕很寬時"], a:1, why:"hover: 前綴只在滑鼠移上去時生效。"},
    {q:"哪一個 class 是 Tailwind 內建色票？", o:["`bg-primary`","`bg-surface`","`bg-teal-600`","`text-on-primary`"], a:2, why:"色名加上 50～900 的數字，是內建色票的格式。"}
  ],
  cards:[
    {k:"讀 class 的方法", m:"分組：排版、間距、外觀、顏色、文字、狀態"},
    {k:"色名-數字", m:"例如 teal-600，是 Tailwind 內建色票"},
    {k:"語意名稱", m:"例如 primary、surface，通常是 DS 的 token"}
  ]
};

/* ---------- 新的學習計畫：t6 不准硬寫值 ---------- */
LESSONS.t6 = {
  intro:"Tailwind 允許你寫 `bg-[#0c7c71]`、`p-[13px]` 這種「方括號硬寫值」。很方便，但在設計系統裡是禁止的。",
  blocks:[
    {p:"方括號裡可以塞任何值，Tailwind 都會照做。問題是：這個值沒有接到 token，也不在標準刻度上。"},
    {head:["硬寫值","應該寫","為什麼"], rows:[
      ["`bg-[#0c7c71]`","`bg-primary`","品牌換色時，硬寫的色碼不會跟著變"],
      ["`text-[#ffffff]`","`text-on-primary`","深色模式時，這個白色可能要變"],
      ["`px-[15px]`","`px-4`（16px）","15px 不在 4 的倍數刻度上，跟其他元件對不齊"],
      ["`rounded-[7px]`","`rounded-md`","圓角要跟 DS 的 radius token 一致"],
      ["`text-[13px]`","`text-sm`","字級要用 DS 的字級表"]
    ]},
    {p:"判斷方法很簡單：**class 裡出現 `[` 就停下來**。先想想 DS 有沒有對應的 token 或刻度；真的沒有，代表 DS 缺東西，要記到清單裡回報，而不是自己硬寫。"},
    {code:"<div class=\"flex gap-2\">\n  <button class=\"rounded-[7px] bg-[#0c7c71] px-[15px] py-[9px] text-[13px] text-[#fff]\">硬寫值</button>\n  <button class=\"rounded-md bg-primary px-4 py-2 text-sm text-on-primary\">token 和刻度</button>\n</div>", pv:true, tw:true, tokens:true},
    {p:"兩顆看起來幾乎一樣，差別要等到「改的那天」才會出現：改 token 時，左邊那顆不會跟著變。"},
    {tip:"在公司 repo 搜尋 `-\\[#` 或 `\\[\\d+px\\]`，可以找到所有硬寫值。這也是元件需新增／調整清單的好素材。"}
  ],
  tr:{tw:true, tokens:true, code:"<button class=\"inline-flex items-center gap-[6px] rounded-[7px] bg-[#0c7c71] px-[15px] py-[9px] text-[13px] text-[#ffffff]\">送出</button>", note:"一個一個換掉：`bg-[#0c7c71]` → `bg-primary`、`px-[15px]` → `px-4`……換完之後，外觀幾乎一樣，但每個值都接到了 DS。"},
  quiz:[
    {q:"在 DS 的元件裡看到 `bg-[#0c7c71]`，應該？", o:["換成對應的 token class，例如 `bg-primary`","沒關係，顏色一樣就好","改成 style 屬性","加上 !important"], a:0, why:"硬寫的色碼不會跟著 token 變，換色或深色模式時會漏掉。"},
    {q:"`px-[15px]` 最適合換成？", o:["`px-4`","`px-[16px]`","`p-15`","不用換"], a:0, why:"用標準刻度（4 的倍數），px-4 = 16px。`px-[16px]` 雖然數字一樣，還是硬寫值。"},
    {q:"DS 真的沒有你需要的顏色，怎麼辦？", o:["自己寫 `bg-[#hex]`","記到元件需新增／調整清單，跟 DS 團隊討論要不要新增 token","隨便挑一個接近的","放棄這個設計"], a:1, why:"缺的東西要回饋給 DS，而不是各自硬寫。"}
  ],
  cards:[
    {k:"方括號硬寫值", m:"bg-[#hex]、p-[13px] 這類，沒有接到 token，DS 裡禁止"},
    {k:"看到 [ 就停下來", m:"先找 DS 的 token 或刻度；真的沒有，就記下來回報"}
  ]
};
