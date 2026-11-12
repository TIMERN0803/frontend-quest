/* 課程地圖資料：7 個關卡（STAGES）、每關的任務與 Boss 挑戰。想新增或修改任務，改這個檔案。 */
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

  { id:"lv1", glyph:"<html>", name:"HTML 骨架", weeks:"2 週", summary:"學會網頁的骨架：語意標籤、表格、表單。也開始用 Git 幫程式碼存檔。",
    quests:[
      {id:"h1", t:"HTML 文件骨架", d:"骨架不用背：練功場已經放好 VS Code 打 `! + Tab` 會自動產生的骨架，把它改成你自己的網頁。有自己的電腦的話，也安裝 VS Code 試試看。", c:"語言改成繁體中文、分頁名稱改成自己的，並在 body 裡寫標題和段落", xp:30, link:"https://code.visualstudio.com/", lt:"延伸：下載 VS Code（選做）"},
      {id:"h2", t:"認識開發者工具", d:"在電腦上按 F12（Mac 按 Cmd + Option + I）打開開發者工具，找出練功場預覽裡藏起來的密語。", c:"寫出正確的密語，以及標題用的標籤", xp:20, link:"https://developer.chrome.com/docs/devtools?hl=zh-tw", lt:"Chrome 開發者工具"},
      {id:"h3", t:"語意標籤", d:"用 header、main、section、footer 重新整理你的自我介紹頁。", c:"頁面至少分成 3 個區塊", xp:30, link:"https://developer.mozilla.org/zh-CN/docs/Glossary/Semantics", lt:"什麼是語意（MDN 簡體中文）"},
      {id:"h4", t:"表格", d:"用 `<table>` 做一張「我的每週學習時間表」。", c:"至少 3 列 3 欄，而且有表頭", xp:30, link:"https://developer.mozilla.org/zh-TW/docs/Web/HTML/Reference/Elements/table", lt:"<table> 說明（MDN）"},
      {id:"h5", t:"表單", d:"做一個有姓名、Email 和送出按鈕的表單。", c:"每個欄位都有 `<label>`", xp:30, link:"https://developer.mozilla.org/zh-TW/docs/Web/HTML/Reference/Elements/form", lt:"<form> 說明（MDN）"},
      {id:"h6", t:"Git 存檔練習", d:"在練功場的模擬終端機裡，練習建立 repo、commit、開分支和合併。", c:"完成 init、在 main 上 commit 2 次、開分支並在分支上 commit、合併回 main", xp:50, link:"https://learngitbranching.js.org/?locale=zh_TW", lt:"延伸：Learn Git Branching 動畫關卡（選做）"},
      {id:"h7", t:"第一次 Push", d:"在模擬終端機裡，用 add → commit → push 把改好的檔案推上 GitHub。之後在自己的電腦上也是用一樣的指令。", c:"commit 說明寫清楚，而且 push 成功", xp:60, link:"https://docs.github.com/zh/get-started/start-your-journey/hello-world", lt:"延伸：GitHub 官方入門，註冊真正的帳號（選做）"},
      {id:"h8", t:"綜合練習：我的相簿頁", d:"把這一關學過的標籤組合起來，做一頁相簿介紹。", c:"包含標題、段落、圖片、連結、兩種清單和一個表單", xp:50, link:"https://www.freecodecamp.org/learn/", lt:"延伸：freeCodeCamp 貓咪相簿練習（選做）"}
    ],
    boss:{ t:"我最愛的食譜（或電影）介紹頁", xp:150, d:"選一個你喜歡的主題，做一頁結構完整的介紹。",
      req:["使用語意標籤分出區塊","至少有清單、表格、圖片、連結","程式碼放上 GitHub"], bonus:"加分：加一份聯絡表單" } },

  { id:"lv2", glyph:"{css}", name:"CSS 外觀", weeks:"3 週", summary:"讓網頁變好看，在手機上也排得整齊，最後把網站正式發布上線。",
    quests:[
      {id:"c1", t:"盒模型", d:"在練功場幫卡片加上 24px 內距、3px 邊框、16px 外距，並讓總寬度剛好 300px。", c:"內距、邊框、外距都正確，卡片總寬度 300px", xp:30, link:"https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Styling_basics/Box_model", lt:"盒模型（MDN 簡體中文）"},
      {id:"c2", t:"Flexbox 導覽列", d:"在練功場用 Flexbox 排出一條導覽列：Logo 在左、連結在右。", c:"Logo 在左、連結排成一排靠右、上下置中、彼此有間距", xp:80, link:"https://flexboxfroggy.com/#zh-tw", lt:"延伸：Flexbox Froggy 闖關遊戲（選做）"},
      {id:"c3", t:"Grid 相簿", d:"在練功場用 CSS Grid 排出一面 3 欄的相簿，第一張照片橫跨 2 欄。", c:"3 欄、間距 12px、第一格橫跨 2 欄", xp:80, link:"https://cssgridgarden.com/#zh-tw", lt:"延伸：Grid Garden 闖關遊戲（選做）"},
      {id:"c4", t:"響應式設計", d:"在練功場用 media query，讓三張卡片在電腦上橫排、在手機上直排。", c:"電腦橫排、手機直排，而且手機上不會左右超出畫面", xp:50, link:"https://developer.mozilla.org/zh-CN/docs/Web/CSS/Guides/Media_queries/Using", lt:"Media query（MDN 簡體中文）"},
      {id:"c5", t:"CSS 變數", d:"在練功場把重複的顏色整理成 CSS 變數 `--main-color`。", c:"在 `:root` 定義變數，三個地方都改用 `var()`，色碼只寫一次", xp:30, link:"https://developer.mozilla.org/zh-CN/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties", lt:"CSS 變數（MDN 簡體中文）"},
      {id:"c6", t:"網站上線", d:"照著課程用 GitHub Pages 發布一個網站（作品集，或這個學習網站的 repo 都可以），再把網址寫在練功場。", c:"寫出正確格式的 GitHub Pages 網址", xp:80, link:"https://docs.github.com/zh/pages/getting-started-with-github-pages", lt:"GitHub Pages 教學"}
    ],
    boss:{ t:"個人作品集網站", xp:200, d:"之後每完成一個實作項目，都要放進這個作品集。",
      req:["有首頁、關於我、作品區","手機和電腦的排版都正常","部署在 GitHub Pages"], bonus:"加分：完成一題 Frontend Mentor 的入門題目" } },

  { id:"lv3", glyph:"fn()", name:"JavaScript 基礎", weeks:"5 週", summary:"讓網頁動起來。這是最關鍵的一關，慢慢來沒關係。",
    quests:[
      {id:"j1", t:"變數與型別", d:"在瀏覽器的 console 用 let、const 宣告字串、數字和布林值。", c:"用 console.log 印出每一個變數", xp:30, link:JSI+"variables", lt:"變數（javascript.info）"},
      {id:"j2", t:"條件判斷", d:"寫一段程式：分數大於等於 60 印出「及格」，否則印出「再加油」。", c:"換不同分數都能印出正確結果", xp:30, link:JSI+"ifelse", lt:"if 判斷（javascript.info）"},
      {id:"j3", t:"迴圈", d:"用 for 迴圈印出 1 到 10。", c:"console 出現 1 到 10", xp:30, link:JSI+"while-for", lt:"迴圈（javascript.info）"},
      {id:"j4", t:"函式", d:"寫一個函式 addXp(current, amount)，回傳加完後的 XP。", c:"addXp(30, 20) 回傳 50", xp:40, link:JSI+"function-basics", lt:"函式（javascript.info）"},
      {id:"j5", t:"陣列與物件", d:"用陣列存 3 個任務物件（名稱、XP、是否完成）。", c:"印出所有任務的名稱", xp:40, link:JSI+"array", lt:"陣列（javascript.info）"},
      {id:"j6", t:"操作網頁元素", d:"用 `document.querySelector` 抓到標題，用程式改掉它的文字。", c:"重新整理後，標題變成程式設定的文字", xp:40, link:MDN+"Web/API/Document/querySelector", lt:"querySelector（MDN）"},
      {id:"j7", t:"事件", d:"做一個按鈕，按下去畫面上的數字就 +1。", c:"連按 5 下，數字變成 5", xp:50, link:JSI+"introduction-browser-events", lt:"瀏覽器事件（javascript.info）"}
    ],
    boss:{ t:"待辦清單", xp:250, d:"做出你的第一個互動式小工具。",
      req:["可以新增、完成、刪除任務","顯示還剩幾項沒做","放進作品集"], bonus:"加分：做一個猜數字遊戲" } },

  { id:"lv4", glyph:"{json}", name:"資料與存檔", weeks:"3 週", summary:"學會處理資料：存檔、讀檔、向外部服務要資料。",
    quests:[
      {id:"k1", t:"JSON", d:"把你的任務清單改寫成 JSON 格式。", c:"用 JSON.parse 讀回來不會出錯", xp:30, link:JSI+"json", lt:"JSON（javascript.info）"},
      {id:"k2", t:"localStorage", d:"讓待辦清單重新整理後資料還在。", c:"關掉分頁再打開，任務都還在", xp:50, link:MDN+"Web/API/Window/localStorage", lt:"localStorage（MDN）"},
      {id:"k3", t:"fetch", d:"用 fetch 讀取一個 JSON 檔，把內容顯示在畫面上。", c:"畫面顯示 JSON 裡的資料", xp:50, link:JSI+"fetch", lt:"fetch（javascript.info）"},
      {id:"k4", t:"async / await", d:"把上一題的 fetch 改寫成 async / await。", c:"功能和改寫前一樣", xp:40, link:JSI+"async-await", lt:"async/await（javascript.info）"},
      {id:"k5", t:"除錯", d:"用 console.log 和中斷點，找出一個你自己的 bug。", c:"說得出 bug 的原因並修好它", xp:30, link:"https://developer.chrome.com/docs/devtools/javascript?hl=zh-tw", lt:"用開發者工具除錯"}
    ],
    boss:{ t:"測驗 App", xp:250, d:"做一個選擇題測驗，答對可以拿分。",
      req:["題庫放在 JSON 檔","會計分，最後顯示成績","會記住最高分"], bonus:"加分：串接公開 API，做一個天氣查詢" } },

  { id:"lv5", glyph:"<App/>", name:"React 框架", weeks:"6 週", summary:"用元件的方式組網站，這是現在業界最常見的寫法。",
    quests:[
      {id:"r1", t:"npm 與 Vite", d:"用 npm create vite@latest 建立一個 React 專案並跑起來。", c:"瀏覽器打開 localhost 看到 Vite 的畫面", xp:50, link:"https://vite.dev/guide/", lt:"Vite 入門"},
      {id:"r2", t:"元件與 props", d:"把任務卡片做成 <TaskCard> 元件，用 props 傳入標題和 XP。", c:"同一個元件顯示 3 張不同的卡片", xp:50, link:"https://react.dev/learn/your-first-component", lt:"第一個元件（react.dev）"},
      {id:"r3", t:"state", d:"用 useState 做一個計數器。", c:"按按鈕，數字會變", xp:50, link:"https://react.dev/learn/state-a-components-memory", lt:"State（react.dev）"},
      {id:"r4", t:"列表渲染", d:"用 map 把任務陣列渲染成清單。", c:"新增一筆資料，畫面自動多一項", xp:40, link:"https://react.dev/learn/rendering-lists", lt:"渲染列表（react.dev）"},
      {id:"r5", t:"useEffect", d:"state 改變時，自動存到 localStorage。", c:"重新整理後資料還在", xp:50, link:"https://react.dev/learn/synchronizing-with-effects", lt:"Effect（react.dev）"},
      {id:"r6", t:"分支與 Pull Request", d:"在新的 branch 開發一個功能，再用 Pull Request 合併。", c:"GitHub 上看得到一個已合併的 PR", xp:50, link:"https://docs.github.com/zh/pull-requests", lt:"Pull Request 說明"},
      {id:"r7", t:"部署到 Vercel", d:"把 React 專案連到 Vercel，自動部署。", c:"拿到一個 vercel.app 網址", xp:50, link:"https://vercel.com/docs", lt:"Vercel 文件"}
    ],
    boss:{ t:"React 待辦清單或記帳本", xp:300, d:"用 React 重做一個完整的小工具。",
      req:["用 Vite 建立專案","拆成至少 3 個元件","部署到 Vercel，並放進作品集"], bonus:"加分：用 React Router 做出多個頁面" } },

  { id:"lv6", glyph:"ship()", name:"進階與畢業", weeks:"選修", summary:"補上進階工具，最後自己動手做出這個學習網站的 v2。",
    quests:[
      {id:"s1", t:"TypeScript 入門", d:"幫一個函式的參數和回傳值加上型別。", c:"故意傳錯型別時，編輯器會報錯", xp:50, link:"https://www.typescriptlang.org/docs/", lt:"TypeScript 文件"},
      {id:"s2", t:"Tailwind CSS", d:"用 Tailwind 重做一張任務卡片。", c:"卡片長得跟原本一樣", xp:50, link:"https://tailwindcss.com/docs", lt:"Tailwind 文件"},
      {id:"s3", t:"登入與雲端存檔", d:"用 Supabase 做出登入，把資料存到雲端。", c:"換一台裝置登入，資料還在", xp:80, link:"https://supabase.com/docs", lt:"Supabase 文件"},
      {id:"s4", t:"需求與線框圖", d:"為學習網站 v2 寫 5 條使用者故事，再畫出線框圖。", c:"每個頁面都有一張線框圖", xp:50}
    ],
    boss:{ t:"畢業專案：學習網站 v2", xp:500, d:"用你學到的一切，做出取代這個網站的自己的版本。",
      req:["包含 XP、等級、連續天數、課程地圖","有登入和雲端存檔","部署上線，放進作品集"], bonus:"加分：邀請朋友一起用，加上排行榜" } }
];
