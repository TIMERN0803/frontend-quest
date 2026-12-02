/* 新單元的「一步步學」：Auto Layout ↔ CSS、Tailwind、token、Vue 元件、讀 diff。要在 guides-lv2.js 之後載入。 */
"use strict";

var AL_BASE = "<style>\n  .frame { display: flex; background: #e8edf1; /*PLAY*/ }\n  .frame div { background: #0c7c71; color: white; padding: 6px 12px; }\n</style>\n<div class=\"frame\"><div>A</div><div>B</div><div>C</div></div>";

GUIDES.c7 = { title:"Auto Layout 翻譯成 CSS", steps:[
  { kind:"read", t:"你早就會 Flexbox 了",
    say:"在 Figma 幫 frame 按下 Auto Layout（Shift + A）的那一刻，你做的事情，在 CSS 裡就是 `display: flex`。右邊面板的每個設定，都有一行 CSS 對應。",
    like:"Figma 是用滑鼠調設定，CSS 是用文字寫設定。就像同一道菜，一個是看圖做，一個是照食譜做，做出來的東西一樣。",
    table:[["方向 → / ↓","`flex-direction: row` / `column`"],["Gap","`gap`"],["Padding","`padding`"],["對齊","`align-items`、`justify-content`"]],
    th:["Figma","CSS"] },
  { kind:"play", t:"方向",
    say:"按按看兩種方向：",
    base:AL_BASE,
    options:[{label:"水平 →", css:"flex-direction: row;", note:"Figma 的水平方向，CSS 是 row，也是預設值。"},{label:"垂直 ↓", css:"flex-direction: column;", note:"Figma 的垂直方向，CSS 是 column。"}],
    ok:"方向決定了「主軸」：水平時主軸是橫的，垂直時主軸是直的。" },
  { kind:"play", t:"Gap 和 Padding",
    say:"Gap 是項目之間的距離，Padding 是外框和內容之間的距離。按按看：",
    base:AL_BASE,
    options:[{label:"Gap 0", css:"gap: 0;"},{label:"Gap 16", css:"gap: 16px;"},{label:"Gap 16 + Padding 24", css:"gap: 16px; padding: 24px;"}],
    ok:"跟 Figma 一模一樣：Gap 只影響項目之間，Padding 影響外框的四周。" },
  { kind:"play", t:"對齊和 Space between",
    say:"Figma 對齊面板的九宮格，在 CSS 拆成兩個屬性：沿著方向的是 `justify-content`，跟方向垂直的是 `align-items`。",
    base:"<style>\n  .frame { display: flex; height: 90px; background: #e8edf1; /*PLAY*/ }\n  .frame div { background: #0c7c71; color: white; padding: 6px 12px; }\n</style>\n<div class=\"frame\"><div>A</div><div>B</div><div>C</div></div>",
    options:[{label:"靠左上", css:"", note:"預設：從左上角開始排。"},{label:"置中", css:"justify-content: center; align-items: center;", note:"兩個方向都置中，就是九宮格正中間那一格。"},{label:"Space between", css:"justify-content: space-between; align-items: center;", note:"Figma 的 Spacing mode 選 Space between，項目被推到兩端。"}],
    ok:"記法：justify 管「沿著方向」，align 管「另一個方向」。" },
  { kind:"code", t:"自己翻譯一次",
    say:"這是一個 Figma 的設定：**水平、Gap 12、Padding 16、垂直置中**。幫 `.bar` 寫出對應的 CSS。",
    goal:"讓 `.bar` 變成水平 Auto Layout：`gap` 12px、`padding` 16px、`align-items: center`。",
    start:"<style>\n  .bar {\n    background: #e8edf1;\n\n  }\n  .bar div { background: #0c7c71; color: white; padding: 4px 10px; }\n</style>\n<div class=\"bar\"><div>頭像</div><div>名字</div><div>按鈕</div></div>",
    answer:"<style>\n  .bar {\n    background: #e8edf1;\n    display: flex;\n    gap: 12px;\n    padding: 16px;\n    align-items: center;\n  }\n  .bar div { background: #0c7c71; color: white; padding: 4px 10px; }\n</style>\n<div class=\"bar\"><div>頭像</div><div>名字</div><div>按鈕</div></div>",
    hint:"四行：`display: flex;`、`gap: 12px;`、`padding: 16px;`、`align-items: center;`。",
    check:function(d, src, live){ var c = getComputedStyle(live.querySelector(".bar")); return c.display === "flex" && c.flexDirection === "row" && c.columnGap === "12px" && c.paddingTop === "16px" && c.paddingLeft === "16px" && c.alignItems === "center"; },
    ok:"完全正確！以後看到開發者寫的 Flexbox，你都能在腦中把它變回 Figma 的設定。" }
]};

GUIDES.t1 = { title:"Utility class 是什麼", steps:[
  { kind:"read", t:"兩種寫樣式的方法",
    say:"之前寫 CSS：先幫元素取一個 class 名稱（例如 `.card`），再到 `<style>` 裡寫規則。Tailwind 的做法不一樣：它事先準備好幾千個 **小 class**，每個只做一件事，你直接把需要的排在一起。",
    like:"手刻 CSS 像自己調顏料畫畫；Tailwind 像一盒樂高，每一塊都是現成的，「p-4」是一塊內距積木、「rounded-lg」是一塊圓角積木，你只負責組合。" },
  { kind:"play", t:"一塊一塊加上去",
    say:"按按看，每多一個 class，卡片就多一種樣式：",
    tw:true,
    options:[
      {label:"什麼都沒有", code:"<div class=\"\">我的卡片</div>"},
      {label:"+ p-4", code:"<div class=\"p-4\">我的卡片</div>", note:"`p-4` = padding 16px。"},
      {label:"+ bg-teal-100", code:"<div class=\"p-4 bg-teal-100\">我的卡片</div>", note:"`bg-` 開頭是背景色。"},
      {label:"+ rounded-lg shadow-md", code:"<div class=\"p-4 bg-teal-100 rounded-lg shadow-md\">我的卡片</div>", note:"圓角和陰影。"}
    ],
    ok:"每個 class 只做一件事，排在一起就組成完整的樣式。" },
  { kind:"predict", t:"數字的規則",
    say:"Tailwind 的間距數字有一個規則：**數字 × 4 = px**。",
    code:"<div class=\"p-6\">…</div>", noPv:true,
    q:"`p-6` 是多少內距？", o:["6px","12px","24px","60px"], a:2, retry:"6 × 4 = ?",
    ok:"6 × 4 = 24px。設計稿的間距常是 4 的倍數，就是這個原因。" },
  { kind:"code", t:"自己組一張卡片",
    say:"用 class 幫卡片加上內距、圓角和背景色。不要寫 `<style>`。",
    goal:"讓 div 有 `p-4`、`rounded-lg` 和任何一個 `bg-` 背景色。",
    tw:true,
    start:"<div class=\"\">\n  只用 class 的卡片\n</div>",
    answer:"<div class=\"p-4 rounded-lg bg-teal-100\">\n  只用 class 的卡片\n</div>",
    hint:"在 `class=\"\"` 的引號裡寫：`p-4 rounded-lg bg-teal-100`，class 之間用空白隔開。",
    check:function(d, src, live){ var el = live.querySelector(".pv > div"); if (!el) return false; var c = getComputedStyle(el); return !d.querySelector("style") && c.paddingTop === "16px" && parseFloat(c.borderTopLeftRadius) > 0 && c.backgroundColor !== "rgba(0, 0, 0, 0)"; },
    ok:"你寫出第一張 Tailwind 卡片了，而且一行 CSS 都沒寫。" }
]};

GUIDES.t3 = { title:"響應式前綴", steps:[
  { kind:"read", t:"md: 是什麼意思",
    say:"在 class 前面加 `md:`，意思是「螢幕寬度 **768px 以上** 才套用」。沒有前綴的 class 則是所有寬度都套用，也就是手機版。",
    table:[["`grid-cols-1`","所有寬度：一欄"],["`md:grid-cols-3`","768px 以上：改成三欄"]],
    th:["class","白話"],
    like:"像衣服的尺寸標籤：沒標的是基本款，人人都穿；標了 `md:` 的是「身高 768 以上才換這件」。" },
  { kind:"play", t:"切換螢幕寬度",
    say:"同一段 class `grid grid-cols-1 md:grid-cols-3 gap-2`，在不同寬度下：",
    tw:true,
    options:[
      {label:"手機 375px", width:375, code:"<div class=\"grid grid-cols-1 md:grid-cols-3 gap-2\"><div class=\"p-3 bg-teal-100\">1</div><div class=\"p-3 bg-teal-100\">2</div><div class=\"p-3 bg-teal-100\">3</div></div>", note:"375 < 768，`md:` 還沒生效，所以是一欄。"},
      {label:"電腦 960px", width:960, code:"<div class=\"grid grid-cols-1 md:grid-cols-3 gap-2\"><div class=\"p-3 bg-teal-100\">1</div><div class=\"p-3 bg-teal-100\">2</div><div class=\"p-3 bg-teal-100\">3</div></div>", note:"960 ≥ 768，`md:grid-cols-3` 生效，變成三欄。"}
    ],
    ok:"一行 class 就寫完手機版和電腦版，不用另外寫 media query。" },
  { kind:"predict", t:"mobile-first",
    say:"Tailwind 是 mobile-first：先寫手機版，再用前綴幫大螢幕補規則。",
    code:"<div class=\"flex flex-col lg:flex-row\">…</div>", noPv:true,
    q:"在 800px 寬的平板上，這個 div 是？", o:["橫排","直排","看不到","一半一半"], a:1, retry:"`lg:` 是 1024px 以上。800 有沒有超過 1024？",
    ok:"800 < 1024，`lg:flex-row` 還沒生效，所以維持 `flex-col` 直排。" }
]};

GUIDES.t4 = { title:"Token 接進 Tailwind", steps:[
  { kind:"read", t:"內建色票 vs. 設計系統的顏色",
    say:"`bg-teal-600` 是 Tailwind 內建的顏色，全世界用 Tailwind 的人都有。但你們公司的「主色」只有你們有，而且可能哪天會換。所以設計系統會把顏色做成 **token**，再接進 Tailwind，就能寫 `bg-primary`。",
    like:"內建色票像文具店買的標準色號；token 像公司自己的「品牌綠」。大家都說「用品牌綠」，哪天品牌綠換了色號，所有東西一起換，不用一個一個重漆。" },
  { kind:"read", t:"一條 token 的旅程",
    say:"同一個顏色，在四個地方換了四種樣子：",
    table:[["Figma Variables","`color/primary`"],["CSS 變數","`--color-primary: #0c7c71;`"],["Tailwind","`@theme` 裡的 `--color-primary` 產生 class"],["元件","`class=\"bg-primary\"`"]],
    th:["在哪裡","長什麼樣子"] },
  { kind:"play", t:"改 token，元件一起變",
    say:"兩個按鈕都用 `bg-primary`。按按看換掉 token 的值：",
    tw:true,
    options:[
      {label:"--color-primary: #0c7c71", code:"<style>@theme { --color-primary: #0c7c71; }</style><div class=\"flex gap-2\"><button class=\"px-4 py-2 rounded-md bg-primary text-white\">儲存</button><button class=\"px-4 py-2 rounded-md bg-primary text-white\">送出</button></div>"},
      {label:"--color-primary: #7c3aed", code:"<style>@theme { --color-primary: #7c3aed; }</style><div class=\"flex gap-2\"><button class=\"px-4 py-2 rounded-md bg-primary text-white\">儲存</button><button class=\"px-4 py-2 rounded-md bg-primary text-white\">送出</button></div>", note:"只改了一個值，兩個按鈕一起變紫色。"}
    ],
    ok:"這就是設計系統好維護的原因：改一個 token，所有用到它的地方都跟著變。" },
  { kind:"code", t:"自己定義一個 token",
    say:"定義一個 `--color-brand`，再用 `bg-brand` 套到按鈕上。",
    goal:"在 `@theme` 裡寫 `--color-brand`，並在按鈕的 class 加上 `bg-brand`。",
    tw:true,
    start:"<style>\n  @theme {\n\n  }\n</style>\n<button class=\"px-4 py-2 rounded-md text-white\">加入購物車</button>",
    answer:"<style>\n  @theme {\n    --color-brand: #0c7c71;\n  }\n</style>\n<button class=\"px-4 py-2 rounded-md text-white bg-brand\">加入購物車</button>",
    hint:"`@theme` 裡寫 `--color-brand: #0c7c71;`，button 的 class 加上 `bg-brand`。",
    check:function(d, src, live){ var b = live.querySelector("button"); return /--color-brand\s*:/.test(src) && !!b && b.classList.contains("bg-brand") && getComputedStyle(b).backgroundColor !== "rgba(0, 0, 0, 0)" && getComputedStyle(b).backgroundColor !== "rgb(239, 239, 239)"; },
    ok:"`--color-` 開頭的 token，會自動變成 `bg-`、`text-`、`border-` 的 class。" }
]};

GUIDES.v1 = { title:"SFC 的三個區塊", steps:[
  { kind:"read", t:"一個檔案，一個元件",
    say:"Vue 的元件寫在 `.vue` 檔裡。打開公司 DS 的 Button.vue，你會看到三個區塊：",
    table:[["`<template>`","畫面：這個元件長什麼樣子"],["`<script setup>`","邏輯：資料、props、事件"],["`<style>`","樣式（用 Tailwind 的話常常沒有）"]],
    th:["區塊","放什麼"],
    like:"像一張元件說明卡：正面是元件的樣子（template），背面寫著它有哪些設定和行為（script），角落附上樣式規格（style）。" },
  { kind:"read", t:"把資料放進畫面",
    say:"在 script 裡宣告的值，用 `{{ }}` 就能放進畫面：",
    code:"<template>\n  <h2>哈囉，{{ name }}！</h2>\n</template>\n\n<script setup>\nconst name = '小明'\n</script>",
    pv:true, vue:true },
  { kind:"predict", t:"猜猜畫面",
    say:"看看這個元件：",
    code:"<template>\n  <p>{{ item }} 只要 {{ price }} 元</p>\n</template>\n\n<script setup>\nconst item = '咖啡'\nconst price = 60\n</script>",
    vue:true,
    q:"畫面上會顯示？", o:["{{ item }} 只要 {{ price }} 元","咖啡 只要 60 元","item 只要 price 元","什麼都沒有"], a:1, retry:"`{{ }}` 會換成 script 裡的值。",
    ok:"`{{ item }}` 換成「咖啡」，`{{ price }}` 換成 60。" },
  { kind:"code", t:"自己寫一個",
    say:"宣告一個 `name`，再把它顯示在 h2 裡。",
    goal:"在 script 寫 `const name = '你的名字'`，在 h2 裡用 `{{ name }}` 顯示。",
    vue:true,
    start:"<template>\n  <h2>哈囉！</h2>\n</template>\n\n<script setup>\n\n</script>",
    answer:"<template>\n  <h2>哈囉，{{ name }}！</h2>\n</template>\n\n<script setup>\nconst name = '小明'\n</script>",
    hint:"script 裡寫 `const name = '小明'`；h2 改成 `<h2>哈囉，{{ name }}！</h2>`。",
    check:function(a, src){ var m = /const\s+name\s*=\s*['"`]([^'"`]+)['"`]/.exec(src); return !!m && /\{\{\s*name\s*\}\}/.test(src) && a.text().indexOf(m[1]) >= 0; },
    ok:"這就是一個完整的 Vue 元件了。" }
]};

GUIDES.v3 = { title:"props：元件的輸入", steps:[
  { kind:"read", t:"props 就是 Component Properties",
    say:"在 Figma 選一個 Button instance，右邊可以改文字、切換有沒有圖示。這些可以調的設定，在 Vue 裡就是 **props**。",
    like:"元件像一台販賣機，props 是你按的按鈕：按「可樂」出可樂，按「綠茶」出綠茶。機器本身不變，輸入不同，結果就不同。" },
  { kind:"read", t:"宣告和使用",
    say:"元件裡用 `defineProps` 宣告有哪些 props，template 就能直接用：",
    code:"<template>\n  <span class=\"tag\">{{ label }}</span>\n</template>\n\n<script setup>\ndefineProps({ label: String })\n</script>\n\n<style scoped>\n.tag { background: #0c7c71; color: white; padding: 2px 10px; border-radius: 999px; }\n</style>",
    pv:true, vue:true, props:{label:"新品"},
    after:"外面使用時寫 `<Tag label=\"新品\" />`，上面的預覽就是傳入「新品」的樣子。" },
  { kind:"predict", t:"預設值",
    say:"這個元件的 size 有預設值：",
    code:"defineProps({\n  size: { type: String, default: 'md' }\n})", noPv:true,
    q:"外面寫 `<DsButton />`，沒有傳 size，size 會是？", o:["undefined","'md'","'sm'","會出錯"], a:1, retry:"default 的作用是什麼？",
    ok:"沒傳就用 default。這就像 Figma 元件拉出來時的預設 variant。" },
  { kind:"code", t:"幫元件加一個 prop",
    say:"這個 Tag 現在只會顯示「標籤」。幫它加一個 `label` prop，讓外面可以決定文字（預覽傳入的是「特價」）。",
    goal:"用 `defineProps` 宣告 label，並在 span 裡顯示 `{{ label }}`。",
    vue:true, props:{label:"特價"},
    start:"<template>\n  <span class=\"tag\">標籤</span>\n</template>\n\n<script setup>\n\n</script>\n\n<style scoped>\n.tag { background: #0c7c71; color: white; padding: 2px 10px; border-radius: 999px; }\n</style>",
    answer:"<template>\n  <span class=\"tag\">{{ label }}</span>\n</template>\n\n<script setup>\ndefineProps({ label: String })\n</script>\n\n<style scoped>\n.tag { background: #0c7c71; color: white; padding: 2px 10px; border-radius: 999px; }\n</style>",
    hint:"script 寫 `defineProps({ label: String })`；span 裡改成 `{{ label }}`。",
    check:function(a){ return a.text() === "特價"; },
    ok:"預覽顯示「特價」了，這個字是從外面傳進來的。" }
]};

GUIDES.v4 = { title:"emit：元件的輸出", steps:[
  { kind:"read", t:"元件只負責通知",
    say:"按鈕被點了，要做什麼？送出表單、關掉視窗、還是加入購物車？按鈕自己不知道，也不該知道。它只負責大喊一聲「我被點了！」，這就是 **emit**。",
    like:"像門鈴：門鈴只負責發出「叮咚」，要不要開門、誰去開門，是屋子裡的人決定的。" },
  { kind:"read", t:"發出和接收",
    say:"兩邊各一行：",
    table:[["元件裡","`const emit = defineEmits(['press'])`，點擊時 `emit('press')`"],["使用的地方","`<MyButton @press=\"送出表單\" />`"]],
    th:["在哪裡","寫什麼"] },
  { kind:"predict", t:"props 還是 emit？",
    say:"記法：**props 往下傳、emit 往上報**。",
    q:"Modal 視窗右上角的 ✕ 被點了，要通知外面「請關掉我」，用？", o:["props","emit","slot","token"], a:1, retry:"這是元件要「通知外面」，還是「從外面收資料」？",
    ok:"往上報，用 emit，例如 `emit('close')`。外面收到後把 Modal 關掉。" },
  { kind:"code", t:"讓按鈕發出通知",
    say:"幫按鈕加上 emit：點擊時發出 press 事件。",
    goal:"`defineEmits(['press'])`，並在 button 加 `@click=\"emit('press')\"`。",
    vue:true,
    start:"<template>\n  <button>按我</button>\n</template>\n\n<script setup>\n\n</script>",
    answer:"<template>\n  <button @click=\"emit('press')\">按我</button>\n</template>\n\n<script setup>\nconst emit = defineEmits(['press'])\n</script>",
    hint:"script 寫 `const emit = defineEmits(['press'])`；button 加 `@click=\"emit('press')\"`。",
    check:function(a){ return a.click("button").then(function(){ return a.events.some(function(e){ return e.name === "press"; }); }); },
    ok:"檢查器點了按鈕，也收到了 press 事件。外面就能用 `@press` 接收了。" }
]};

GUIDES.v5 = { title:"slot：元件的插槽", steps:[
  { kind:"read", t:"預留一個空位",
    say:"卡片的外框都一樣，裡面放的東西每次不同。與其每種內容做一個元件，不如在卡片裡 **留一個空位**，讓外面自己放內容。這個空位就是 `<slot>`。",
    like:"像相框：相框（元件）是固定的，裡面要放哪張照片（slot 的內容）由你決定。Figma 的 Instance swap 也是一樣的概念。" },
  { kind:"read", t:"預設內容",
    say:"`<slot>` 中間可以寫預設內容，外面沒傳東西時就顯示它：",
    code:"<template>\n  <section class=\"card\">\n    <slot>這裡還沒有內容</slot>\n  </section>\n</template>\n\n<style scoped>\n.card { border: 1px solid #d1d5db; border-radius: 8px; padding: 16px; }\n</style>",
    pv:true, vue:true,
    after:"上面的預覽沒有從外面傳內容，所以顯示預設內容。外面寫 `<Card>完成 3 個練功場</Card>` 時，就會變成那段文字。" },
  { kind:"predict", t:"DS 按鈕的文字",
    say:"公司 DS 的按鈕通常這樣用：",
    code:"<DsButton variant=\"secondary\">取消</DsButton>", noPv:true,
    q:"「取消」這兩個字，是透過什麼傳進按鈕的？", o:["props","slot","emit","token"], a:1, retry:"它寫在開始標籤和結束標籤的中間。",
    ok:"寫在標籤中間的內容，會放進元件的 slot。" },
  { kind:"code", t:"幫卡片留空位",
    say:"在卡片裡加一個 slot（預覽會從外面傳入「完成 3 個練功場」）。",
    goal:"在 section 裡加 `<slot>`。",
    vue:true, slots:{"default":"完成 3 個練功場"},
    start:"<template>\n  <section class=\"card\">\n    <h3>本週任務</h3>\n\n  </section>\n</template>\n\n<style scoped>\n.card { border: 1px solid #d1d5db; border-radius: 8px; padding: 16px; }\n</style>",
    answer:"<template>\n  <section class=\"card\">\n    <h3>本週任務</h3>\n    <slot>這裡還沒有內容</slot>\n  </section>\n</template>\n\n<style scoped>\n.card { border: 1px solid #d1d5db; border-radius: 8px; padding: 16px; }\n</style>",
    hint:"在 h3 下面那一行寫 `<slot>這裡還沒有內容</slot>`。",
    check:function(a){ return /完成 3 個練功場/.test(a.text()); },
    ok:"外面傳進來的內容，出現在你留的空位裡了。" }
]};

GUIDES.v6 = { title:"Variants 與 CVA", steps:[
  { kind:"read", t:"Variants 變成一張表",
    say:"Figma 的 Button 元件有 Type（Primary / Secondary）和 Size（Small / Medium）。程式碼裡用 **CVA** 把「哪一種 variant 用哪些 class」整理成一張表：",
    code:"const button = cva('rounded-md font-medium', {\n  variants: {\n    variant: {\n      primary: 'bg-primary text-on-primary',\n      secondary: 'bg-surface-muted text-text border border-border'\n    }\n  }\n})",
    like:"像飲料店的菜單：基本款都有杯子和吸管（基本 class），選「大杯」就多加冰，選「無糖」就不加糖（variant 對應的 class）。",
    after:"`button({ variant: 'secondary' })` 會回傳 `'rounded-md font-medium bg-surface-muted text-text border border-border'`。" },
  { kind:"play", t:"切換 variant",
    say:"同一個元件，傳入不同的 variant：",
    tw:true,
    options:[
      {label:"variant: 'primary'", code:"<button class=\"px-4 py-2 rounded-md font-medium bg-primary text-on-primary\">儲存</button>", note:"基本 class + primary 的 class。"},
      {label:"variant: 'secondary'", code:"<button class=\"px-4 py-2 rounded-md font-medium bg-surface-muted text-text border border-border\">儲存</button>", note:"基本 class 不變，換成 secondary 的 class。"}
    ],
    ok:"基本 class 每種都有，variant 只負責「不一樣的部分」。" },
  { kind:"code", t:"加一個 danger",
    say:"幫按鈕的 cva 加一個 danger variant（預覽傳入的是 `variant=\"danger\"`）。",
    goal:"在 variant 裡加一行 `danger: 'bg-danger text-on-danger'`。",
    vue:true, tw:true, tokens:true, props:{variant:"danger"},
    start:"<template>\n  <button :class=\"button({ variant })\">刪除</button>\n</template>\n\n<script setup>\nimport { cva } from 'class-variance-authority'\ndefineProps({ variant: String })\nconst button = cva('px-4 py-2 rounded-md font-medium', {\n  variants: {\n    variant: {\n      primary: 'bg-primary text-on-primary',\n      secondary: 'bg-surface-muted text-text border border-border'\n    }\n  }\n})\n</script>",
    answer:"<template>\n  <button :class=\"button({ variant })\">刪除</button>\n</template>\n\n<script setup>\nimport { cva } from 'class-variance-authority'\ndefineProps({ variant: String })\nconst button = cva('px-4 py-2 rounded-md font-medium', {\n  variants: {\n    variant: {\n      primary: 'bg-primary text-on-primary',\n      secondary: 'bg-surface-muted text-text border border-border',\n      danger: 'bg-danger text-on-danger'\n    }\n  }\n})\n</script>",
    hint:"在 secondary 那一行的結尾加逗號，下一行寫 `danger: 'bg-danger text-on-danger'`。",
    check:function(a){ var b = a.q("button"); return !!b && b.classList.contains("bg-danger"); },
    ok:"在公司 DS 加 variant，就是這樣在表裡加一行，再補一個 story。" }
]};

GUIDES.g3 = { title:"逐行說明 diff", steps:[
  { kind:"read", t:"diff 是改動的對照表",
    say:"打開一個 PR，你會看到 **diff**：紅色 `-` 是刪掉的行，綠色 `+` 是新增的行。",
    code:"-  <h2>舊標題</h2>\n+  <h2>{{ title }}</h2>",
    like:"像 Figma 的版本紀錄對照：左邊是舊版、右邊是新版，只標出有改的地方。" },
  { kind:"predict", t:"翻成白話",
    say:"看這段 diff：",
    code:"-  <button class=\"bg-teal-600 text-white\">\n+  <button class=\"bg-primary text-on-primary\">", noPv:true,
    q:"這個改動在做什麼？", o:["刪掉按鈕","把寫死的內建色票，換成 DS 的 token","改按鈕文字","新增一個按鈕"], a:1, retry:"比較 - 和 + 兩行，哪裡不一樣？",
    ok:"換成 token 之後，主色改了，按鈕就會跟著變。能這樣講出來，就是「逐行說明 diff」。" },
  { kind:"read", t:"用 AI 的兩個規則",
    say:"mentor 的兩個規則：",
    table:[["1. 先請 AI 解釋，再請它修改","先懂現在的程式碼，才看得出 AI 改得對不對"],["2. 發 PR 前，要能逐行說明 diff","PR 上每一行都是你負責的"]],
    th:["規則","為什麼"],
    after:"卡住的時候，可以把 diff 貼給 AI 問：「請逐行解釋這段 diff 在做什麼」。但最後要用自己的話說得出來。" }
]};
