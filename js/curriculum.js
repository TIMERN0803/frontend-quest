/* 課程地圖資料（依照 mentor 的前端入門課表排序）：7 個關卡（STAGES）、每關的任務與 Boss 挑戰。想新增或修改任務，改這個檔案。 */
"use strict";

/* ---------- Curriculum ---------- */
var MDN = "https://developer.mozilla.org/zh-TW/docs/";
var JSI = "https://zh.javascript.info/";
var STAGES = [
  { id:"lv0", glyph:"~/", name:"新手村", weeks:"第 1 週", summary:"不用安裝任何東西，直接在瀏覽器裡寫出你的第一個網頁。每個任務先讀課程、通過小測驗，再動手做。每天 15–25 分鐘就好。",
    quests:[
      {id:"d1", day:"Day 1", t:"第一行程式碼", d:"在練功場輸入 `<h1>我的學習網站</h1>`。", c:"預覽出現一個大標題", xp:30, link:"https://codepen.io/pen/", lt:"延伸：CodePen 線上編輯器（選做）"},
      {id:"d2", day:"Day 2", t:"網頁的組成", d:"加上一段 `<p>` 自我介紹、一個 `<ul>` 清單和一個 `<a>` 連結。", c:"三種元素都出現在預覽裡，連結點得開", xp:30, link:"https://developer.mozilla.org/zh-CN/docs/Web/HTML/Reference/Elements", lt:"HTML 元素一覽（MDN 簡體中文）"},
      {id:"d3", day:"Day 3", t:"放一張圖", d:"用 `<img>` 放一張你喜歡的圖片，記得寫 `alt` 說明文字。", c:"預覽出現圖片", xp:30, link:"https://developer.mozilla.org/zh-CN/docs/Web/HTML/Reference/Elements/img", lt:"<img> 說明（MDN 簡體中文）"},
      {id:"d4", day:"Day 4", t:"第一次改顏色", d:"在 `<style>` 裡寫 `h1 { color: teal; }`，換成你喜歡的顏色。", c:"標題的顏色變了", xp:30, link:"https://developer.mozilla.org/zh-CN/docs/Web/CSS/Reference/Properties/color", lt:"color 屬性（MDN 簡體中文）"},
      {id:"d5", day:"Day 5", t:"選擇器挑戰", d:"在練功場用 class、id、後代三種選擇器幫頁面上色。", c:"三種選擇器各寫一條規則，而且不修改 HTML", xp:50, link:"https://flukeout.github.io/", lt:"延伸：CSS Diner 闖關遊戲（選做）"},
      {id:"d6", day:"Day 6", t:"一週回顧", d:"寫下三行：這週學會什麼、哪裡卡住、下週想做什麼。紙本或筆記都可以。", c:"寫完三行", xp:20}
    ],
    boss:{ day:"Day 7", t:"自我介紹頁", xp:100, d:"不看教學，把這週學到的東西組合成一頁。",
      req:["有標題和一段自我介紹","有一個清單和一張圖片","至少用 CSS 改一個顏色"], bonus:"加分：在 CodePen 存檔，把 Pen 的網址貼上來" } },

  { id:"lv1", glyph:"<html>", name:"HTML 結構與開發者工具", weeks:"約 1 週", summary:"網頁的完整結構：文件骨架、語意標籤、表格、表單，並學會用開發者工具查看任何網頁的 HTML 和 CSS。",
    quests:[
      {id:"h1", t:"HTML 文件骨架", d:"骨架不用背：練功場已經放好 VS Code 打 `! + Tab` 會自動產生的骨架，把它改成你自己的網頁。有自己的電腦的話，也安裝 VS Code 試試看。", c:"語言改成繁體中文、分頁名稱改成自己的，並在 body 裡寫標題和段落", xp:30, link:"https://code.visualstudio.com/", lt:"延伸：下載 VS Code（選做）"},
      {id:"h2", t:"認識開發者工具", d:"在電腦上用開發者工具，找出練功場預覽裡寶箱上的密語，以及寶箱用的是哪個顏色 token：在寶箱上按右鍵 → 檢查。", c:"寫出密語、標題的標籤，以及寶箱背景色的 token 名稱", xp:20, link:"https://developer.chrome.com/docs/devtools?hl=zh-tw", lt:"Chrome 開發者工具"},
      {id:"h3", t:"語意標籤", d:"用 header、main、section、footer 重新整理你的自我介紹頁。", c:"頁面至少分成 3 個區塊", xp:30, link:"https://developer.mozilla.org/zh-CN/docs/Glossary/Semantics", lt:"什麼是語意（MDN 簡體中文）"},
      {id:"h4", t:"表格", d:"用 `<table>` 做一張「我的每週學習時間表」。", c:"至少 3 列 3 欄，而且有表頭", xp:30, link:"https://developer.mozilla.org/zh-TW/docs/Web/HTML/Reference/Elements/table", lt:"<table> 說明（MDN）"},
      {id:"h5", t:"表單", d:"做一個有姓名、Email 和送出按鈕的表單。", c:"每個欄位都有 `<label>`", xp:30, link:"https://developer.mozilla.org/zh-TW/docs/Web/HTML/Reference/Elements/form", lt:"<form> 說明（MDN）"},
      {id:"h8", t:"綜合練習：我的相簿頁", d:"把這一關學過的標籤組合起來，做一頁相簿介紹。", c:"包含標題、段落、圖片、連結、兩種清單和一個表單", xp:50, link:"https://www.freecodecamp.org/learn/", lt:"延伸：freeCodeCamp 貓咪相簿練習（選做）"}
    ],
    boss:{ t:"我最愛的食譜（或電影）介紹頁", xp:150, d:"選一個你喜歡的主題，做一頁結構完整的介紹。",
      req:["使用語意標籤分出區塊","至少有清單、表格、圖片、連結","用開發者工具檢查一次自己的頁面結構"], bonus:"加分：加一份聯絡表單" } },

  { id:"lv2", glyph:"{css}", name:"CSS 版面", weeks:"約 1 週", summary:"盒模型、Flexbox、Grid、響應式和 CSS 變數，學會把 Figma 的 Auto Layout 翻譯成 CSS，再搞懂樣式衝突時誰會贏，以及 token 為什麼要分層。",
    quests:[
      {id:"c1", t:"盒模型", d:"在練功場幫卡片加上 24px 內距、3px 邊框、16px 外距，並讓總寬度剛好 300px。", c:"內距、邊框、外距都正確，卡片總寬度 300px", xp:30, link:"https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Styling_basics/Box_model", lt:"盒模型（MDN 簡體中文）"},
      {id:"c2", t:"Flexbox 導覽列", d:"在練功場用 Flexbox 排出一條導覽列：Logo 在左、連結在右。", c:"Logo 在左、連結排成一排靠右、上下置中、彼此有間距", xp:80, link:"https://flexboxfroggy.com/#zh-tw", lt:"Flexbox Froggy（mentor 指定必看，約 2–3 小時）"},
      {id:"c3", t:"Grid 相簿", d:"在練功場用 CSS Grid 排出一面 3 欄的相簿，第一張照片橫跨 2 欄。", c:"3 欄、間距 12px、第一格橫跨 2 欄", xp:80, link:"https://cssgridgarden.com/#zh-tw", lt:"Grid Garden（mentor 指定必看，約 2–3 小時）"},
      {id:"c7", t:"Auto Layout 翻譯成 CSS", d:"照著一份 Figma Auto Layout 的設定，在練功場寫出對應的 Flexbox CSS。", c:"方向、間距、內距、對齊都跟設定一樣", xp:60, link:"https://www.joshwcomeau.com/css/interactive-guide-to-flexbox/", lt:"延伸：An Interactive Guide to Flexbox（英文，約 1 小時）"},
      {id:"c4", t:"響應式設計", d:"在練功場用 media query，讓三張卡片在電腦上橫排、在手機上直排。", c:"電腦橫排、手機直排，而且手機上不會左右超出畫面", xp:50, link:"https://developer.mozilla.org/zh-CN/docs/Web/CSS/Guides/Media_queries/Using", lt:"Media query（MDN 簡體中文）"},
      {id:"c5", t:"CSS 變數", d:"在練功場把重複的顏色整理成 CSS 變數 `--main-color`。", c:"在 `:root` 定義變數，三個地方都改用 `var()`，色碼只寫一次", xp:30, link:"https://developer.mozilla.org/zh-CN/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties", lt:"CSS 變數（MDN 簡體中文）"},
      {id:"c8", t:"Cascade 與 Specificity", d:"在練功場，有好幾條規則同時想幫按鈕和標籤上色。先猜誰會贏，再用「提高權重」和「調整順序」讓指定的規則生效。", c:"按鈕和標籤都變成指定的顏色，沒有用 `!important`，也沒有改 HTML", xp:50, link:"https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Styling_basics/Handling_conflicts", lt:"處理樣式衝突（MDN 簡體中文）"},
      {id:"c9", t:"Design Token 分層（primitive → semantic）", d:"在練功場補一層 semantic token，讓按鈕和連結不再直接用色票。", c:"semantic token 指到 primitive，元件只用 semantic；換一個值，按鈕和連結一起變", xp:60, link:"https://www.designtokens.org/", lt:"延伸：Design Tokens 社群規格（英文，選做）"},
      {id:"c10", gate:false, t:"CSS 除錯 1：Overflow、min-width、長文字、表格", d:"後台的 FilterBar 和 Data Table 在窄畫面爆版了。先用 DevTools 找出是哪個元素、哪個屬性造成的，把原因寫在註解裡，再改 CSS。", c:"先寫下原因；長文字用省略號、搜尋框可以縮、表格只在自己的容器裡橫向捲動，頁面不再左右超出", xp:70, link:"https://developer.chrome.com/docs/devtools/css/overflow?hl=zh-tw", lt:"DevTools：找出造成溢出的元素"},
      {id:"c11", gate:false, t:"CSS 除錯 2：權重覆蓋與 Hover、Focus-visible、Disabled", d:"Button 的 hover 蓋掉了 disabled、鍵盤聚焦看不到外框。先用 DevTools 的 Styles 面板看是哪條規則贏了，寫下原因，再修好四種狀態。", c:"先寫下原因；disabled 不會因為 hover 變色、focus-visible 有清楚外框，沒有用 `!important`、沒有改 HTML", xp:70, link:"https://developer.chrome.com/docs/devtools/css/reference?hl=zh-tw#pseudo-classes", lt:"DevTools：強制觸發 :hover、:focus-visible 狀態"}
    ],
    boss:{ t:"個人作品集網站", xp:200, d:"之後每完成一個實作項目，都要放進這個作品集。",
      req:["有首頁、關於我、作品區","手機和電腦的排版都正常","用 Flex 或 Grid 排版、用 CSS 變數管理顏色"], bonus:"加分：完成一題 Frontend Mentor 的入門題目" } },

  { id:"lv3", glyph:"tw", name:"Tailwind 工具箱", weeks:"mentor 建議約 3 小時", summary:"不寫一整份 CSS，改用現成的 utility class 排版和上色；了解 Tailwind v4 怎麼用 `@theme` 把設計系統的 token 接進來，以及為什麼不准寫 `bg-[#hex]` 這種硬寫值。",
    quests:[
      {id:"t1", t:"Utility class 是什麼", d:"在練功場只用 Tailwind class（不寫 `<style>`），做出一張卡片。", c:"卡片有內距、圓角、陰影、背景色和文字顏色", xp:40, link:"https://tailwindcss.com/docs", lt:"Tailwind 官方文件（mentor 指定：先看 Utility-First）"},
      {id:"t2", t:"用 class 排版", d:"用 `flex`、`gap`、`p`、`items`、`justify` 這些 class 排出一條導覽列。", c:"不寫 CSS，做出 Logo 在左、連結在右、上下置中、彼此有間距", xp:50, link:"https://play.tailwindcss.com", lt:"延伸：Tailwind Play 線上實驗（選做）"},
      {id:"t3", t:"響應式前綴", d:"用 `md:` 前綴，讓卡片在手機上排一欄、在電腦上排三欄。", c:"手機 1 欄、電腦 3 欄", xp:50, link:"https://tailwindcss.com/docs/responsive-design", lt:"Responsive Design（mentor 指定）"},
      {id:"t4", t:"Token 接進 Tailwind（v4 的 @theme）", d:"在 Tailwind v4 的 `@theme` 裡，把 semantic token 接成 `--color-brand`，再用 `bg-brand`、`text-on-brand` 套到按鈕上。", c:"`@theme` 引用 semantic token，按鈕的顏色來自 token，改 token 按鈕就跟著變", xp:60, link:"https://tailwindcss.com/docs/theme", lt:"Theme variables（官方文件，v4）"},
      {id:"t5", t:"讀懂元件上的 class", d:"讀一個按鈕元件上的 class，回答它的樣式從哪裡來。", c:"4 題 class 解讀都答對", xp:40},
      {id:"t6", t:"不准硬寫值", d:"Button 裡有 `bg-[#0c7c71]`、`px-[15px]` 這類硬寫值，把它們全部換成 token class 或標準刻度的 class。", c:"沒有任何 `[ ]` 硬寫值，顏色都用 token class，按鈕外觀還在", xp:50, link:"https://tailwindcss.com/docs/adding-custom-styles", lt:"Adding custom styles（官方文件，看「arbitrary values」那段）"}
    ],
    boss:{ t:"不手刻 CSS 的商品卡片", xp:250, d:"只用 Tailwind class 和 token，做出一張商品卡片。",
      req:["不寫自訂 CSS 規則、也不用 style 屬性（token 區塊除外）","不寫 `bg-[#hex]` 這類硬寫值","用 flex 或 grid 排版","至少用到一個 token 顏色 class"], bonus:"加分：用 `md:` 讓卡片在電腦上變成橫排" } },

  { id:"lv4", glyph:"<vue>", name:"Vue 元件（讀懂就好）", weeks:"mentor 建議約 1.5 天", summary:"目標是「讀懂元件、會改一小處」，不用從零寫出元件。看懂單檔元件（SFC）的輸入（props）、輸出（emit）、插槽（slot），讀得懂 TypeScript 型別；CVA 和元件庫的狀態屬性（data-state、aria）要學深一點，因為 DS 的改動大多在這裡。",
    quests:[
      {id:"j1", gate:false, t:"JS 橋接 1：const、let 與資料型別", d:"讀一段元件裡的 JavaScript，說出每個變數存的是什麼型別、哪些可以重新指定。", c:"6 題程式碼閱讀都答對（答案要寫出實際的值或型別）", xp:40, link:"https://zh.javascript.info/variables", lt:"現代 JavaScript 教程：變數"},
      {id:"j2", gate:false, t:"JS 橋接 2：Object、Array、Function、Arrow Function", d:"讀 DS 元件常見的物件、陣列和函式，預測程式跑出來的結果。", c:"6 題結果預測都答對", xp:40, link:"https://zh.javascript.info/object", lt:"現代 JavaScript 教程：物件"},
      {id:"j3", gate:false, t:"JS 橋接 3：條件、三元、解構、展開、import／export", d:"讀 `<script setup>` 最常見的寫法：三元運算子決定 class、解構 props、展開合併設定、import 元件。", c:"6 題程式碼閱讀都答對", xp:50, link:"https://zh.javascript.info/destructuring-assignment", lt:"現代 JavaScript 教程：解構賦值"},
      {id:"j4", gate:false, t:"JS 橋接 4：ref、computed、v-model", d:"讀懂元件裡會變的資料：用 `ref` 存搜尋文字、`computed` 算出篩選結果、`v-model` 綁住輸入框。", c:"輸入文字時清單跟著篩選，數量顯示正確，清除按鈕能把輸入清空", xp:60, link:"https://vuejs.org/guide/essentials/reactivity-fundamentals.html", lt:"Vue：Reactivity Fundamentals（官方文件）"},
      {id:"v1", t:"SFC 的三個區塊", d:"讀懂 `.vue` 檔的三個區塊，再改一小處：在 `<script setup>` 宣告一個值，在 `<template>` 裡顯示出來。", c:"畫面顯示 script 裡宣告的值", xp:50, link:"https://vuejs.org/tutorial/", lt:"Vue 官方互動教學（mentor 指定，選 Composition API + SFC）"},
      {id:"v2", t:"模板語法", d:"讀懂 `v-for` 和 `v-if`：補上幾個字，把陣列畫成清單，沒有資料時顯示提示。", c:"清單項目數量跟陣列一樣，空陣列時顯示提示", xp:60, link:"https://vuejs.org/guide/essentials/template-syntax.html", lt:"Template Syntax（官方文件）"},
      {id:"v3", t:"props：元件的輸入", d:"讀懂 props 是元件的輸入：幫 Tag 元件補上 props 宣告，用它決定文字和樣式。", c:"傳入不同的 props，畫面跟著變", xp:60, link:"https://vuejs.org/guide/components/props.html", lt:"Props（mentor 指定）"},
      {id:"v7", t:"TypeScript 讀型別", d:"讀 TextInput 的 `defineProps<{ … }>()` 型別，回答哪些 prop 必填、可以填哪些值，以及 vue-tsc 會抓到什麼錯。", c:"5 題型別解讀都答對", xp:50, link:"https://vuejs.org/guide/typescript/composition-api.html#typing-component-props", lt:"Typing Component Props（官方文件）"},
      {id:"v4", t:"emit：元件的輸出", d:"讀懂 emit 是元件的輸出：幫按鈕補兩行，被點擊時通知外面。", c:"點擊後發出 press 事件，並帶上按鈕文字", xp:60, link:"https://vuejs.org/guide/components/events.html", lt:"Events（mentor 指定）"},
      {id:"v5", t:"slot：元件的插槽", d:"讀懂 slot 是元件的空位：在卡片裡放一個 slot，讓外面決定卡片的內容。", c:"有傳內容時顯示傳入的內容，沒傳時顯示預設文字", xp:60, link:"https://vuejs.org/guide/components/slots.html", lt:"Slots（mentor 指定）"},
      {id:"v6", t:"Variants 與 CVA", d:"用 `cva` 幫按鈕做出 primary、secondary 兩種 variant。", c:"傳入不同的 variant，按鈕套用不同的 class", xp:70, link:"https://cva.style/docs", lt:"CVA 官方文件（英文）"},
      {id:"v8", t:"CVA 加深：size、預設值、組合條件", d:"幫 Button 的 cva 加上 `size`、`defaultVariants` 和 `compoundVariants`。", c:"沒傳 props 時用預設值；sm 比 md 小；只有「secondary 而且 sm」才套上組合樣式", xp:80, link:"https://cva.style/docs/getting-started/variants", lt:"CVA：Variants（英文，看 compound 和 default 兩段）"},
      {id:"v9", t:"讀懂 data-state 與 aria 狀態", d:"reka-ui／shadcn-vue 的元件會自己掛上 `data-state`、`aria-*` 屬性。用 `data-[state=on]:`、`aria-disabled:` 這類 class，幫 FilterBar 的篩選按鈕做出選中和停用的樣子。", c:"選中的按鈕是主色、停用的半透明；切換 data-state 時樣式跟著變", xp:70, link:"https://tailwindcss.com/docs/hover-focus-and-other-states#data-attributes", lt:"Tailwind：data 和 aria 狀態（官方文件）"}
    ],
    boss:{ t:"DS 按鈕元件", xp:300, d:"做一個完整的按鈕元件：variant、size、disabled、slot 和 click 事件都要有。",
      req:["用 cva 管理 variant 和 size","disabled 時按鈕不能按","文字用 slot 傳進來","點擊時 emit click 事件"], bonus:"加分：在 Figma 裡找到對應的 Button 元件，對照它的 properties 和 variants" } },

  { id:"lv5", glyph:"git", name:"工作流程：Storybook、Git、品質檢查、Claude Code", weeks:"約 1 週", summary:"一次改動的完整流程：在 Storybook 看元件、用 Git 開分支和 commit、跑品質檢查（vue-tsc、console、a11y）、寫 PR 說明，並學會怎麼請 Claude Code 幫忙又不失控。發 PR 前一定要能逐行說明自己改了什麼。",
    quests:[
      {id:"s1", track:"company", t:"Storybook 閱讀與操作", d:"讀 TextInput 的 stories 檔，對照模擬的 Storybook 回答問題，再改一個 story 的 args，讓它顯示錯誤狀態。", c:"3 題答對，Invalid story 出現錯誤狀態，其他 story 沒被改壞", xp:50, link:"https://storybook.js.org/docs/writing-stories/args", lt:"Storybook：Args（官方文件）"},
      {id:"h6", track:"company", t:"Git 存檔練習", d:"在模擬終端機裡，練習建立 repo、commit、開分支和合併。", c:"完成 init、在 main 上 commit 2 次、開分支並在分支上 commit、合併回 main", xp:50, link:"https://learngitbranching.js.org/?locale=zh_TW", lt:"Learn Git Branching（mentor 指定：完成基礎篇，約 2–3 小時）"},
      {id:"h7", track:"company", t:"分支與上傳", d:"在模擬終端機開一個新分支、改檔案並 commit，再把這個分支 push 上去，準備發 PR。", c:"在新分支上 commit（說明寫清楚），並把分支 push 上去", xp:60, link:"https://www.atlassian.com/git/tutorials", lt:"Atlassian Git Tutorials（mentor 指定，約 1 小時）"},
      {id:"g3", t:"逐行說明 diff", d:"讀一段 diff，用自己的話逐行說明每一處改動在做什麼。", c:"每一處改動都有說明", xp:50},
      {id:"q1", t:"品質檢查：讀懂 vue-tsc 和 console", d:"讀一段 vue-tsc 和瀏覽器 console 的輸出，找出是哪個檔案、第幾行、什麼問題，以及哪一個要先修。", c:"6 題都答對", xp:50, link:"https://github.com/vuejs/language-tools/tree/master/packages/tsc", lt:"vue-tsc 說明（英文）"},
      {id:"q2", t:"品質檢查：a11y", d:"修好 FilterBar 的三個無障礙問題：搜尋框沒有名字、圖示按鈕沒有名字、篩選按鈕沒有告訴螢幕閱讀器哪個被選中。", c:"三個問題都修好，外觀沒有改變", xp:60, link:"https://developer.mozilla.org/zh-TW/docs/Web/Accessibility/ARIA", lt:"ARIA（MDN）"},
      {id:"g4", track:"company", t:"寫 PR 說明", d:"幫一個 PR 寫說明：做了什麼、為什麼、怎麼驗證。", c:"三段都有寫，而且提到這次改了什麼", xp:50},
      {id:"a1", t:"Claude Code 與 skills 工作流", d:"用固定格式寫一份交給 Claude Code 的最小改動指令，並回答 CLAUDE.md 和 skill 各負責什麼。", c:"五段指令都寫清楚（含範圍、驗證、要它交回 diff），3 題問答答對", xp:60, link:"https://docs.claude.com/en/docs/claude-code/overview", lt:"Claude Code 官方文件"},
      {id:"e1", track:"company", gate:false, t:"正式開發環境建置（本機）", d:"分清楚三種環境：網站裡的模擬練習、自己電腦的本機環境、公司正式專案。照 Mentor 給的步驟在自己電腦裝好工具，把實際指令的輸出貼回來。", c:"貼上 `node -v`、套件管理工具版本、`git --version` 的真實輸出，並寫下 Mentor 指定的版本", xp:50, link:"https://nodejs.org/zh-tw/learn/getting-started/how-to-install-nodejs", lt:"Node.js：怎麼安裝"},
      {id:"e2", track:"company", gate:false, t:"讀 package.json，辨識套件管理工具", d:"讀一份範例 package.json 和資料夾裡的 lock 檔，說出要用哪個套件管理工具、哪個指令啟動 Storybook、哪個指令做型別檢查。", c:"6 題都答對；公司專案的實際答案另外跟 Mentor 確認", xp:50, link:"https://docs.npmjs.com/cli/configuring-npm/package-json", lt:"npm：package.json 說明（英文）"},
      {id:"e3", track:"company", gate:false, t:"在本機啟動 Storybook", d:"在公司 DS repo（或 Mentor 指定的專案）照 package.json 的 scripts 啟動 Storybook，找到 Button 元件的頁面。", c:"貼上啟動時終端機的真實輸出（含網址）、寫下用的指令和看到的元件", xp:60, link:"https://storybook.js.org/docs/get-started/install", lt:"Storybook：安裝與啟動（官方文件）"},
      {id:"e4", track:"company", gate:false, t:"執行專案既有的品質檢查", d:"找出專案 scripts 裡負責檢查的指令（例如 lint、type-check、test），實際跑一次，讀懂輸出。哪些要跑、怎麼跑，以 Mentor 的說明為準。", c:"貼上至少一個檢查指令的真實輸出，說出它檢查什麼、結果是通過還是有錯", xp:60, link:"https://docs.npmjs.com/cli/commands/npm-run-script", lt:"npm run：執行 scripts（英文）"},
      {id:"g5", track:"company", gate:false, t:"真實 Git 1：clone、pull、fetch、diff、.gitignore", d:"在自己的電腦上 clone 這個學習網站的 repo，練習 fetch、pull、看 diff 和 diff --staged，並找出 .gitignore 擋掉了哪些檔案。", c:"貼上 clone、diff、diff --staged、status 的真實輸出，並說出 diff 和 diff --staged 的差別", xp:70, link:"https://git-scm.com/book/zh-tw/v2", lt:"Pro Git（繁體中文）"},
      {id:"g6", track:"company", gate:false, t:"真實 Git 2：Merge Conflict 與 Review 後重新提交", d:"在本機故意做出一次衝突，解掉它；再模擬 Review 留言，在同一個分支補 commit、push，讓 PR 自動更新。", c:"貼上衝突標記、解完後的檔案、以及修正後 push 的真實輸出", xp:80, link:"https://git-scm.com/book/zh-tw/v2/Git-%E5%88%86%E6%94%AF-%E5%88%86%E6%94%AF%E5%92%8C%E5%90%88%E4%BD%B5%E7%9A%84%E5%9F%BA%E6%9C%AC%E7%94%A8%E6%B3%95", lt:"Pro Git：分支和合併的基本用法"}
    ],
    boss:{ t:"第一個 PR", xp:250, d:"在模擬終端機走完一次發 PR 前的完整流程。",
      req:["從 main 開一個 feature/ 開頭的分支","在分支上改檔案，commit 說明寫清楚","把分支 push 上去（不是 push main）"], bonus:"加分：在公司的 Git 平台上，看一個同事的 PR 是怎麼寫的" } },

  { id:"lv6", glyph:"DS", name:"DS 實戰", weeks:"12/24 前送 review · 12/29 正式 PR", summary:"目標是 12/29 的正式 PR：一份「元件需新增／調整清單」加上一個最小改動，12/24 前送 review。前面的任務先在練功場用 Mini DS（Button、TextInput、FilterBar）模擬，最後一個任務才到公司 repo 交真的 PR。",
    quests:[
      {id:"p1", track:"company", t:"結對操作", d:"跟 mentor 結對 30 分鐘，看一次完整流程：改元件 → Storybook 驗證 → commit → 發 PR。在練功場記下每一步的重點。", c:"四個步驟都記下自己看到的重點", xp:50},
      {id:"p2", t:"最小改動候選 1：補一個 story", d:"在練功場幫 TextInput 補一個 Disabled 狀態的 story。這是最小改動的候選之一，只要模擬，不用交 PR。", c:"模擬練習合格", xp:60},
      {id:"p3", t:"最小改動候選 2：補一個 token", d:"在練功場補一個 danger 的 semantic token，並用在按鈕上。這是最小改動的候選之一，只要模擬，不用交 PR。", c:"模擬練習合格", xp:60},
      {id:"p4", t:"最小改動候選 3：加一個 variant", d:"在練功場幫 Button 的 cva 加一個 danger variant。這是最小改動的候選之一，只要模擬，不用交 PR。", c:"模擬練習合格", xp:80},
      {id:"p5", t:"元件需新增／調整清單", d:"用固定格式，為 Button、TextInput、FilterBar 寫一份「元件需新增／調整清單」。這份清單會放進 12/29 的正式 PR。", c:"三個元件都有一列，每一列的五欄都填好，至少一項標成高優先", xp:80},
      {id:"p6", t:"用 DS 組 prototype（練習）", d:"在練功場只用 Mini DS 元件和 Tailwind class 組一個功能頁，不寫手刻 CSS。這一關只要模擬，不用交 PR。", c:"模擬練習合格", xp:80},
      {id:"p7", t:"選一個最小改動", d:"從清單和前面三個候選裡，選一個放進正式 PR 的最小改動，寫下改哪個元件、哪個檔案、預計改幾行、怎麼驗證。", c:"六項都寫好，改動在 30 行以內，驗證方式至少兩種", xp:60},
      {id:"b1", gate:false, t:"B2B 情境：查詢表單 + FilterBar", d:"做一個後台的查詢區：關鍵字、狀態下拉、日期，加上「查詢」和「重設」按鈕。窄畫面時欄位要能換行。", c:"每個欄位都有 label、查詢是 submit、重設是 reset、窄畫面不爆版", xp:60},
      {id:"b2", gate:false, t:"B2B 情境：Data Table", d:"做一張訂單列表：表頭、數字靠右、狀態用 Badge、沒有資料時顯示空狀態，表格太寬時只在自己的容器裡捲動。", c:"表頭用 th 加 scope、金額靠右、有空狀態列、表格外層可以橫向捲動", xp:70},
      {id:"b3", gate:false, t:"B2B 情境：Dialog", d:"做一個「刪除訂單」確認 Dialog：螢幕閱讀器要知道這是對話框、標題是什麼，危險按鈕要用 danger token。", c:"有 role=dialog、aria-modal、aria-labelledby 指到標題，取消和刪除兩個按鈕，刪除用 danger token", xp:60},
      {id:"b4", gate:false, t:"B2B 情境：Token 與 Theme 切換", d:"同一組元件，切換 `data-theme` 就能換成另一套顏色。元件只用 semantic token，不寫死色碼。", c:"切換 data-theme 時，按鈕和表頭顏色一起變；元件規則裡沒有色碼", xp:60},
      {id:"b5", gate:false, t:"B2B 實戰：用既有 DS 組一頁管理頁面", d:"只用 Mini DS 元件組出一頁「訂單管理」：FilterBar、Button、Badge、表格，並記錄元件不足和不一致的地方。這份紀錄可以直接放進元件盤點清單。", c:"只用 DS 元件和排版 class、沒有手寫 CSS，畫面有篩選、按鈕、狀態 Badge、表格，至少記下 2 項不足或不一致", xp:120},
      {id:"p8", t:"正式 PR（12/24 前送 review）", d:"在練功場把正式 PR 的說明寫好、把檢查清單打勾，再到公司 repo 發 PR、貼回連結。", c:"PR 說明完整、四項檢查都打勾、12/24 前送 review，並提交真實的 PR 連結", xp:200, realPR:true, real:"在公司的 DS repo 開一個 feature 分支，放進「元件需新增／調整清單」和你選的最小改動。跑過 vue-tsc、確認 console 乾淨、做 a11y 檢查、附上 Storybook 截圖，12/24 前送 review，目標 12/29 合併。"}
    ],
    boss:{ t:"Figma ↔ 程式碼對照", xp:500, d:"把 Figma 的六種概念，一一對到程式碼裡的對應物。這張對照表就是你之後每天工作的地圖。",
      req:["Variables、Component Properties、Variants","Auto Layout、Instance swap、元件頁面","六種都寫出程式碼裡的對應物"], bonus:"加分：請 mentor 用公司的 Button 元件，跟你一起對照一次" } }
];

/* 跳關小測驗：已經會基礎的人，答對全部題目就能直接解鎖某個區域（前面的區域也會一起打開，之後想補隨時回去做）。
   每題只能選一次；答錯會告訴你該複習哪個單元。 */
var SKIP_TESTS = {
  lv2: {
    title: "跳關小測驗：直接進入版面花園",
    intro: "盒模型的練習都建立在兩件事上：看得懂 HTML 的標籤和 class，會寫一條 CSS 規則。6 題全對，就直接解鎖 Lv2 版面花園；新手村和標籤森林也會一起打開，之後想補隨時回去做。",
    qs: [
      {q:"`<p class=\"note\">重點</p>` 裡，class 的值是？", o:["`p`","`note`","`重點`","`class`"], a:1, why:"等號後面、引號裡面的才是值。", review:"d5"},
      {q:"要用 CSS 選到上面那個段落，選擇器要寫？", o:["`note`","`.note`","`#note`","`<note>`"], a:1, why:"class 選擇器前面要加一個點；`#` 是給 id 用的。", review:"d5"},
      {q:"哪一行是正確的 CSS 規則？", o:["`.card { padding: 24px; }`","`.card ( padding = 24px )`","`<card padding=\"24px\">`","`card: padding 24px`"], a:0, why:"格式是 `選擇器 { 屬性: 值; }`。", review:"d4"},
      {q:"`h1 { color: teal; }` 裡，`color` 是？", o:["選擇器","屬性","值","標籤"], a:1, why:"`h1` 是選擇器，`color` 是屬性，`teal` 是值。", review:"d4"},
      {q:"哪一個是正確的巢狀（標籤裡面放標籤）？", o:["`<ul><li>A</li></ul>`","`<ul><li>A</ul></li>`","`<li><ul>A</li></ul>`","`<ul>A<li></ul>`"], a:0, why:"先打開的標籤要後關：ul 包住 li，li 要在 ul 結束之前關好。", review:"d2"},
      {q:"想讓頁面上所有卡片都套用同一個樣式，最好的做法是？", o:["每張卡片都寫 `style` 屬性","每張卡片都加 `class=\"card\"`，再寫一條 `.card { }`","每張卡片取不同的 id","把卡片都改成 `<h1>`"], a:1, why:"同一個 class 可以給很多元素用，改一條規則全部一起變。", review:"d5"}
    ]
  }
};
