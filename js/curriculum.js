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

  { id:"lv2", glyph:"{css}", name:"CSS 版面", weeks:"約 1 週", summary:"盒模型、Flexbox、Grid、響應式和 CSS 變數，並學會把 Figma 的 Auto Layout 翻譯成 CSS。",
    quests:[
      {id:"c1", t:"盒模型", d:"在練功場幫卡片加上 24px 內距、3px 邊框、16px 外距，並讓總寬度剛好 300px。", c:"內距、邊框、外距都正確，卡片總寬度 300px", xp:30, link:"https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Styling_basics/Box_model", lt:"盒模型（MDN 簡體中文）"},
      {id:"c2", t:"Flexbox 導覽列", d:"在練功場用 Flexbox 排出一條導覽列：Logo 在左、連結在右。", c:"Logo 在左、連結排成一排靠右、上下置中、彼此有間距", xp:80, link:"https://flexboxfroggy.com/#zh-tw", lt:"Flexbox Froggy（mentor 指定必看，約 2–3 小時）"},
      {id:"c3", t:"Grid 相簿", d:"在練功場用 CSS Grid 排出一面 3 欄的相簿，第一張照片橫跨 2 欄。", c:"3 欄、間距 12px、第一格橫跨 2 欄", xp:80, link:"https://cssgridgarden.com/#zh-tw", lt:"Grid Garden（mentor 指定必看，約 2–3 小時）"},
      {id:"c7", t:"Auto Layout 翻譯成 CSS", d:"照著一份 Figma Auto Layout 的設定，在練功場寫出對應的 Flexbox CSS。", c:"方向、間距、內距、對齊都跟設定一樣", xp:60, link:"https://www.joshwcomeau.com/css/interactive-guide-to-flexbox/", lt:"延伸：An Interactive Guide to Flexbox（英文，約 1 小時）"},
      {id:"c4", t:"響應式設計", d:"在練功場用 media query，讓三張卡片在電腦上橫排、在手機上直排。", c:"電腦橫排、手機直排，而且手機上不會左右超出畫面", xp:50, link:"https://developer.mozilla.org/zh-CN/docs/Web/CSS/Guides/Media_queries/Using", lt:"Media query（MDN 簡體中文）"},
      {id:"c5", t:"CSS 變數", d:"在練功場把重複的顏色整理成 CSS 變數 `--main-color`。", c:"在 `:root` 定義變數，三個地方都改用 `var()`，色碼只寫一次", xp:30, link:"https://developer.mozilla.org/zh-CN/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties", lt:"CSS 變數（MDN 簡體中文）"}
    ],
    boss:{ t:"個人作品集網站", xp:200, d:"之後每完成一個實作項目，都要放進這個作品集。",
      req:["有首頁、關於我、作品區","手機和電腦的排版都正常","用 Flex 或 Grid 排版、用 CSS 變數管理顏色"], bonus:"加分：完成一題 Frontend Mentor 的入門題目" } },

  { id:"lv3", glyph:"tw", name:"Tailwind 工具箱", weeks:"mentor 建議約 3 小時", summary:"不寫一整份 CSS，改用現成的 utility class 排版和上色，並了解設計系統的 token 怎麼接進 Tailwind。",
    quests:[
      {id:"t1", t:"Utility class 是什麼", d:"在練功場只用 Tailwind class（不寫 `<style>`），做出一張卡片。", c:"卡片有內距、圓角、陰影、背景色和文字顏色", xp:40, link:"https://tailwindcss.com/docs", lt:"Tailwind 官方文件（mentor 指定：先看 Utility-First）"},
      {id:"t2", t:"用 class 排版", d:"用 `flex`、`gap`、`p`、`items`、`justify` 這些 class 排出一條導覽列。", c:"不寫 CSS，做出 Logo 在左、連結在右、上下置中、彼此有間距", xp:50, link:"https://play.tailwindcss.com", lt:"延伸：Tailwind Play 線上實驗（選做）"},
      {id:"t3", t:"響應式前綴", d:"用 `md:` 前綴，讓卡片在手機上排一欄、在電腦上排三欄。", c:"手機 1 欄、電腦 3 欄", xp:50, link:"https://tailwindcss.com/docs/responsive-design", lt:"Responsive Design（mentor 指定）"},
      {id:"t4", t:"Token 接進 Tailwind", d:"定義顏色 token，再用 `bg-primary`、`text-on-primary` 這種 class 套到按鈕上。", c:"按鈕的顏色來自 token，改 token 按鈕就跟著變", xp:60, link:"https://tailwindcss.com/docs/theme", lt:"Theme 設定（官方文件）"},
      {id:"t5", t:"讀懂元件上的 class", d:"讀一個按鈕元件上的 class，回答它的樣式從哪裡來。", c:"4 題 class 解讀都答對", xp:40}
    ],
    boss:{ t:"不手刻 CSS 的商品卡片", xp:250, d:"只用 Tailwind class 和 token，做出一張商品卡片。",
      req:["不寫自訂 CSS 規則、也不用 style 屬性（token 區塊除外）","用 flex 或 grid 排版","至少用到一個 token 顏色 class"], bonus:"加分：用 `md:` 讓卡片在電腦上變成橫排" } },

  { id:"lv4", glyph:"<vue>", name:"Vue 元件", weeks:"mentor 建議約 1.5 天", summary:"用 Vue 的單檔元件（SFC）寫元件，學會元件的輸入（props）、輸出（emit）和插槽（slot），以及用 CVA 管理 variants。",
    quests:[
      {id:"v1", t:"SFC 的三個區塊", d:"寫一個 `.vue` 元件：在 `<script setup>` 宣告一個值，在 `<template>` 裡顯示出來。", c:"畫面顯示 script 裡宣告的值", xp:50, link:"https://vuejs.org/tutorial/", lt:"Vue 官方互動教學（mentor 指定，選 Composition API + SFC）"},
      {id:"v2", t:"模板語法", d:"用 `v-for` 把陣列畫成清單，再用 `v-if` 在沒有資料時顯示提示。", c:"清單項目數量跟陣列一樣，空陣列時顯示提示", xp:60, link:"https://vuejs.org/guide/essentials/template-syntax.html", lt:"Template Syntax（官方文件）"},
      {id:"v3", t:"props：元件的輸入", d:"做一個 Tag 元件，用 props 決定文字和樣式。", c:"傳入不同的 props，畫面跟著變", xp:60, link:"https://vuejs.org/guide/components/props.html", lt:"Props（mentor 指定）"},
      {id:"v4", t:"emit：元件的輸出", d:"做一個按鈕元件，被點擊時用 emit 通知外面。", c:"點擊後發出 press 事件，並帶上按鈕文字", xp:60, link:"https://vuejs.org/guide/components/events.html", lt:"Events（mentor 指定）"},
      {id:"v5", t:"slot：元件的插槽", d:"做一個卡片元件，用 slot 讓外面決定卡片的內容。", c:"有傳內容時顯示傳入的內容，沒傳時顯示預設文字", xp:60, link:"https://vuejs.org/guide/components/slots.html", lt:"Slots（mentor 指定）"},
      {id:"v6", t:"Variants 與 CVA", d:"用 `cva` 幫按鈕做出 primary、secondary 兩種 variant。", c:"傳入不同的 variant，按鈕套用不同的 class", xp:70, link:"https://cva.style/docs", lt:"CVA 官方文件（英文）"}
    ],
    boss:{ t:"DS 按鈕元件", xp:300, d:"做一個完整的按鈕元件：variant、size、disabled、slot 和 click 事件都要有。",
      req:["用 cva 管理 variant 和 size","disabled 時按鈕不能按","文字用 slot 傳進來","點擊時 emit click 事件"], bonus:"加分：在 Figma 裡找到對應的 Button 元件，對照它的 properties 和 variants" } },

  { id:"lv5", glyph:"git", name:"Git 與 PR", weeks:"mentor 建議約 3–4 小時", summary:"branch、commit、push、PR 四個動作，以及發 PR 前一定要能逐行說明自己改了什麼。",
    quests:[
      {id:"h6", t:"Git 存檔練習", d:"在模擬終端機裡，練習建立 repo、commit、開分支和合併。", c:"完成 init、在 main 上 commit 2 次、開分支並在分支上 commit、合併回 main", xp:50, link:"https://learngitbranching.js.org/?locale=zh_TW", lt:"Learn Git Branching（mentor 指定：完成基礎篇，約 2–3 小時）"},
      {id:"h7", t:"分支與上傳", d:"在模擬終端機開一個新分支、改檔案並 commit，再把這個分支 push 上去，準備發 PR。", c:"在新分支上 commit（說明寫清楚），並把分支 push 上去", xp:60, link:"https://www.atlassian.com/git/tutorials", lt:"Atlassian Git Tutorials（mentor 指定，約 1 小時）"},
      {id:"g3", t:"逐行說明 diff", d:"讀一段 diff，用自己的話逐行說明每一處改動在做什麼。", c:"每一處改動都有說明", xp:50},
      {id:"g4", t:"寫 PR 說明", d:"幫一個 PR 寫說明：做了什麼、為什麼、怎麼驗證。", c:"三段都有寫，而且提到這次改了什麼", xp:50}
    ],
    boss:{ t:"第一個 PR", xp:250, d:"在模擬終端機走完一次發 PR 前的完整流程。",
      req:["從 main 開一個 feature/ 開頭的分支","在分支上改檔案，commit 說明寫清楚","把分支 push 上去（不是 push main）"], bonus:"加分：在公司的 Git 平台上，看一個同事的 PR 是怎麼寫的" } },

  { id:"lv6", glyph:"DS", name:"DS 實戰", weeks:"在公司 repo 進行", summary:"在公司的設計系統 repo 裡實際動手：每個任務先在練功場用 Mini DS 模擬一次，再到公司 repo 做一次並發 PR。",
    quests:[
      {id:"p1", t:"結對操作", d:"跟 mentor 結對 30 分鐘，看一次完整流程：改元件 → Storybook 驗證 → commit → 發 PR。在練功場記下每一步的重點。", c:"四個步驟都記下自己看到的重點", xp:50},
      {id:"p2", t:"新增一個 story", d:"在練功場幫 Button 補一個 disabled 狀態的 story。", c:"模擬練習合格，並提交真實的 PR 連結", xp:80, realPR:true, real:"在公司的 DS repo 找一個缺少某個狀態（例如 disabled、loading）的元件，補上它的 story，用 Storybook 確認畫面，然後發 PR。"},
      {id:"p3", t:"調整或補一個 token", d:"在練功場補一個 danger token，並用在按鈕上。", c:"模擬練習合格，並提交真實的 PR 連結", xp:80, realPR:true, real:"在公司的 DS repo 調整一個 token 的值，或補一個缺少的 token，確認用到它的元件都正常，然後發 PR。"},
      {id:"p4", t:"為元件加一個 variant", d:"在練功場幫按鈕的 cva 加一個 danger variant。", c:"模擬練習合格，並提交真實的 PR 連結", xp:100, realPR:true, real:"在公司的 DS repo 為一個既有元件加一個 variant，同時補上它的 story，然後發 PR。"},
      {id:"p5", t:"元件盤點", d:"在練功場用固定格式寫一份元件盤點：已經有哪些元件、缺少哪些小元件。", c:"模擬練習合格，並提交真實的 PR 連結", xp:80, realPR:true, real:"對照 Figma 和 Storybook，盤點公司 DS 已經有的元件，記錄發現缺少的小元件，然後發 PR（或依 mentor 指定的方式提交）。"},
      {id:"p6", t:"用 DS 組 prototype", d:"在練功場只用 Mini DS 元件和 Tailwind class 組一個功能頁，不寫手刻 CSS。", c:"模擬練習合格，並提交真實的 PR 連結", xp:120, realPR:true, real:"在公司 repo 用 DS 元件組出一個功能頁 prototype，不寫手刻 CSS。沒有現成元件可用的地方，記下原因並回饋到「元件不足清單」，然後發 PR。"}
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
