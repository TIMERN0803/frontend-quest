/* DS 實戰與 B2B 情境的「一步步學」：結對、最小改動候選、元件清單、DS prototype、正式 PR、B2B 後台畫面。要在 guides-lv6.js 之後載入。 */
"use strict";

GUIDES.p1 = { title:"結對操作", steps:[
  { kind:"read", t:"兩個人看同一個螢幕",
    say:"**結對**（pair）就是兩個人一起看同一個螢幕工作。這次由 mentor 操作，你負責 **看、問、記**。",
    like:"像跟著師傅學做菜：第一次不用自己掌廚，專心看師傅先放什麼、火開多大、什麼時候試味道。看懂順序，下次就能自己做。" },
  { kind:"read", t:"注意看這四件事",
    say:"目標是看懂一次完整的流程。每一步都記下一個重點：",
    table:[["1. 改元件","打開了哪個資料夾、哪個檔案？怎麼找到要改的地方？"],["2. 在 Storybook 驗證","怎麼啟動？改完看哪一個 story？"],["3. commit","分支叫什麼名字？commit 說明怎麼寫？"],["4. 發 PR","在哪裡開 PR？說明寫了什麼？找誰審查？"]],
    th:["步驟","注意看"] },
  { kind:"predict", t:"看不懂的時候",
    say:"mentor 打了一個你沒看過的指令，畫面跑出一堆字。",
    q:"最好的做法是？", o:["假裝看懂","直接問「這一步在做什麼？」，或先記下來，結束後一起問","打斷他自己來","下次再說"], a:1, retry:"結對的目的是什麼？",
    ok:"結對就是為了讓你問。不想打斷流程，就先記下來，結束後一起問。" },
  { kind:"code", t:"準備三個問題",
    say:"結對之前先準備好問題，比較不會緊張。寫下三個你想問 mentor 的問題，一行一個。",
    goal:"寫三行問題，每一行以「？」或「?」結尾。",
    write:true,
    start:"1. \n2. \n3. ",
    answer:"1. 怎麼找到元件的檔案在哪個資料夾？\n2. 改完之後，要看哪幾個 story 才算驗證完？\n3. PR 要找誰審查？\n",
    hint:"可以從上一步的四件事各挑一個想問的，例如「分支名稱有什麼規則？」",
    check:function(src){ return src.split("\n").filter(function(l){ var t = l.replace(/^\s*\d+[.、]\s*/, "").trim(); return t.length >= 4 && /[？?]$/.test(t); }).length >= 3; },
    ok:"帶著問題去結對，收穫會多很多。結束後把答案補在旁邊，就是你自己的流程筆記。" }
]};

var GUIDE_P2_STORIES = "import DsTextInput from './DsTextInput.vue'\n\nexport default {\n  title: 'DS/TextInput',\n  component: DsTextInput,\n  args: { label: 'Email', placeholder: 'you@example.com', modelValue: '' }\n}\n\nexport const Default = {}\n\nexport const Invalid = {\n  args: { invalid: true, modelValue: 'abc@', helperText: 'Email 格式不對' }\n}\n\n";

GUIDES.p2 = { title:"補一個 story", steps:[
  { kind:"read", t:"story = 一種狀態",
    say:"story 是元件的一種狀態。新增 story，就是在 Storybook 裡多展示一種樣子。格式很固定：",
    table:[["`export default { title, component, args }`","這個檔案是哪個元件的、在左邊選單叫什麼、共用的 args"],["`export const Invalid = { args }`","一個叫 Invalid 的 story"],["`args`","傳給元件的 props，像在 Figma 切換 Properties"]],
    th:["寫法","意思"],
    like:"像在 Figma 元件頁多拉一個 instance，把 Disabled 打開，旁邊標上名字。只是這次是用程式碼寫。" },
  { kind:"predict", t:"最小改動",
    say:"要讓大家在 Storybook 看到 TextInput 的停用狀態。",
    q:"最小的改動是？", o:["改 DsTextInput.vue 的程式碼","在 stories 檔多 export 一個 Disabled story","重寫整個元件","在 Figma 加一個 variant"], a:1, retry:"元件本身已經支援 disabled 了，只是看不到。",
    ok:"只動 stories 檔，不改元件本身，這是最安全的最小改動。" },
  { kind:"code", t:"補一個 Disabled story",
    say:"右邊是模擬的 Storybook。照著 Invalid 的格式，在檔案最後補一個 `Disabled` story：輸入框停用，再加一句說明文字。",
    goal:"`export const Disabled = { args: { disabled: true, helperText: '目前無法修改' } }`。",
    vue:true, tw:true, tokens:true, story:"/ds/DsTextInput.stories.js",
    start:GUIDE_P2_STORIES,
    answer:GUIDE_P2_STORIES + "export const Disabled = {\n  args: { disabled: true, helperText: '目前無法修改' }\n}\n",
    hint:"在最後寫：`export const Disabled = {`、`  args: { disabled: true, helperText: '目前無法修改' }`、`}`。名稱開頭要大寫。",
    check:function(a){ var s = a.stories || [], i = a.q('[data-story="Disabled"] input'); return s.indexOf("Disabled") >= 0 && s.indexOf("Default") >= 0 && s.indexOf("Invalid") >= 0 && !!i && i.disabled && /\S/.test((a.q('[data-story="Disabled"]') || {}).textContent || ""); },
    ok:"Storybook 多了一個 Disabled 的虛線框，原本的兩個都還在。公司 repo 的 story 可能多一點東西，照著現有的 stories 檔格式寫最保險。" }
]};

GUIDES.p3 = { title:"補一個 token", steps:[
  { kind:"read", t:"token 三層",
    say:"複習 c9 的 token 分層，再多看一層（有些 DS 才有）：",
    table:[["primitive（色票層）","`--primitive-teal-600: #0c7c71`：所有原始色票，不直接用在元件上"],["semantic（語意層）","`--color-primary: var(--primitive-teal-600)`：主色、危險色、表面色"],["component（元件層，選用）","`--button-bg: var(--color-primary)`：某個元件專用"]],
    th:["層","例子"] },
  { kind:"predict", t:"改之前先做什麼",
    say:"你要把 `--color-danger` 改指到另一個紅色。",
    q:"改之前最該先做什麼？", o:["直接改，改完再說","在 repo 搜尋 `--color-danger`，看有哪些元件用到它","刪掉舊的 token","通知全公司"], a:1, retry:"這個 token 改了，會影響到誰？",
    ok:"先搜尋，知道影響範圍，改完才能一個一個在 Storybook 確認。" },
  { kind:"code", t:"補一個 warning token",
    say:"表單需要一個警告色。在 semantic 層補 `--color-warning`，指到 `--primitive-amber-500`，再讓 `.tag-warning` 用它。",
    goal:"`--color-warning: var(--primitive-amber-500);`，並讓 `.tag-warning` 的 background 用 `var(--color-warning)`。",
    start:"<style>\n  :root {\n    /* primitive */\n    --primitive-teal-600: #0c7c71;\n    --primitive-amber-500: #f59e0b;\n    /* semantic */\n    --color-primary: var(--primitive-teal-600);\n\n  }\n  .tag { display: inline-block; padding: 2px 10px; border-radius: 999px; color: white; }\n  .tag-primary { background: var(--color-primary); }\n  .tag-warning { }\n</style>\n<span class=\"tag tag-primary\">進行中</span>\n<span class=\"tag tag-warning\">即將到期</span>",
    answer:"<style>\n  :root {\n    /* primitive */\n    --primitive-teal-600: #0c7c71;\n    --primitive-amber-500: #f59e0b;\n    /* semantic */\n    --color-primary: var(--primitive-teal-600);\n    --color-warning: var(--primitive-amber-500);\n  }\n  .tag { display: inline-block; padding: 2px 10px; border-radius: 999px; color: white; }\n  .tag-primary { background: var(--color-primary); }\n  .tag-warning { background: var(--color-warning); }\n</style>\n<span class=\"tag tag-primary\">進行中</span>\n<span class=\"tag tag-warning\">即將到期</span>",
    hint:"semantic 下面的空行寫 `--color-warning: var(--primitive-amber-500);`；`.tag-warning { }` 裡寫 `background: var(--color-warning);`。",
    check:function(d, src, live){ var t = live.querySelector(".tag-warning"); return /--color-warning\s*:\s*var\(\s*--primitive-amber-500\s*\)/.test(src) && /\.tag-warning\s*\{[^}]*var\(\s*--color-warning\s*\)/.test(src) && getComputedStyle(t).backgroundColor === "rgb(245, 158, 11)"; },
    ok:"兩行就補好一個 token。這種改動小、好驗證，是正式 PR 的好候選。" }
]};

var GUIDE_P4_SRC = function(extra){ return "<template>\n  <button :class=\"button({ size })\">儲存</button>\n</template>\n\n<script setup>\nimport { cva } from 'class-variance-authority'\ndefineProps({ size: String })\nconst button = cva('inline-flex items-center rounded-md font-medium bg-primary text-on-primary', {\n  variants: {\n    size: {\n      sm: 'px-3 py-1 text-sm',\n      md: 'px-4 py-2'" + extra + "\n    }\n  }\n})\n</script>"; };

GUIDES.p4 = { title:"加一個 variant", steps:[
  { kind:"read", t:"加 variant 的三件事",
    say:"為元件加一個 variant，通常是這幾步：",
    table:[["1. 讀懂元件","找到 cva 和 props 在哪"],["2. 改 cva","在 variants 裡加一行，用 DS 的 token class"],["3. 補 story","`export const Large = { args: { size: 'lg' } }`"],["4. 在 Storybook 確認","新的 story 正常，原本的沒有壞"],["5. 發 PR","說明寫清楚三段，能逐行說明 diff"]],
    th:["步驟","做什麼"] },
  { kind:"predict", t:"名字怎麼取",
    say:"Figma 的 Button 元件，Size 有 Small、Medium、Large。程式碼裡已經有 `sm`、`md`。",
    q:"新的 size 叫什麼最好？", o:["`big`","`lg`","`size3`","`large-new`"], a:1, retry:"要跟現有的命名方式一致，也要對得上 Figma。",
    ok:"跟著現有的規則（sm、md）取 `lg`，對得上 Figma 的 Large。不要自己另取名字，大家才找得到。" },
  { kind:"code", t:"加一個 lg size",
    say:"幫按鈕的 cva 加一個 `lg` size（預覽傳入的是 `size=\"lg\"`）。",
    goal:"在 size 裡加一行 `lg: 'px-6 py-3 text-lg'`。",
    vue:true, tw:true, tokens:true, props:{size:"lg"},
    start:GUIDE_P4_SRC(""),
    answer:GUIDE_P4_SRC(",\n      lg: 'px-6 py-3 text-lg'"),
    hint:"在 `md: 'px-4 py-2'` 後面加逗號，下一行寫 `lg: 'px-6 py-3 text-lg'`。",
    check:function(a){ var b = a.q("button"); return !!b && b.classList.contains("px-6") && b.classList.contains("py-3"); },
    ok:"按鈕變大了。真正的 PR 還要補一個 Large story，並在 Storybook 確認 sm、md 沒有被影響。" }
]};

GUIDES.p5 = { title:"元件需新增／調整清單", steps:[
  { kind:"read", t:"你最清楚差在哪",
    say:"正式 PR 的第一個產出是一份清單。你是設計師，最清楚 Figma 和程式碼差在哪。做法：把 Figma 和 Storybook 擺在一起，一個元件一個元件比對。",
    table:[["Figma 有，程式碼沒有","新增","Button 缺 Danger variant"],["兩邊都有，但不一樣或不完整","調整","TextInput 有 invalid，但沒有 story"]].map(function(r){ return [r[0], r[1] + "，例如：" + r[2]]; }),
    th:["看到的狀況","類型"] },
  { kind:"predict", t:"新增還是調整",
    say:"FilterBar 的篩選按鈕已經有了，但選中時沒有 `aria-pressed`。",
    q:"這一項的類型是？", o:["新增","調整","不用寫","刪除"], a:1, retry:"程式碼裡有沒有這個元件？",
    ok:"元件已經有，只是不完整，所以是「調整」。" },
  { kind:"predict", t:"優先順序",
    say:"判斷優先：高 = 影響使用者（a11y、錯誤狀態）或很多畫面在用；中 = 設計稿有在用，但有替代做法；低 = 少見或還在討論。",
    q:"「篩選按鈕缺 aria-pressed，螢幕閱讀器不知道選了哪個」是？", o:["高","中","低","不用排"], a:0, retry:"這會不會影響使用者？",
    ok:"影響螢幕閱讀器使用者，是高優先。" },
  { kind:"code", t:"寫一列清單",
    say:"用 markdown 表格寫一列。格式是：元件｜類型｜內容｜原因｜優先。",
    goal:"在表頭下面補一列，類型寫「新增」或「調整」，優先寫「高」「中」或「低」，原因要寫。",
    write:true,
    start:"| 元件 | 類型 | 內容 | 原因 | 優先 |\n|---|---|---|---|---|\n",
    answer:"| 元件 | 類型 | 內容 | 原因 | 優先 |\n|---|---|---|---|---|\n| Button | 新增 | Danger variant | Figma 的刪除確認在用，工程師目前手刻 | 中 |\n",
    hint:"例如：`| Button | 新增 | Danger variant | Figma 的刪除確認在用，工程師目前手刻 | 中 |`",
    check:function(src){ return src.split("\n").slice(2).some(function(l){ var c = l.split("|").map(function(x){ return x.trim(); }); if (c.length < 7) return false; return c[1].length > 0 && /^(新增|調整)$/.test(c[2]) && c[3].length >= 2 && c[4].length >= 4 && /^(高|中|低)$/.test(c[5]); }); },
    ok:"清單裡寫「為什麼」比寫「怎麼做」重要。工程師可以決定怎麼做，但只有你知道 Figma 裡哪些畫面在等這個元件。" }
]};

var GUIDE_P6_START = "<template>\n  <DsCard title=\"訂閱電子報\">\n\n  </DsCard>\n</template>\n\n<script setup>\nimport DsCard from './ds/DsCard.vue'\nimport DsInput from './ds/DsInput.vue'\nimport DsButton from './ds/DsButton.vue'\n</script>";

GUIDES.p6 = { title:"用 DS 組 prototype", steps:[
  { kind:"read", t:"像拉 instance 一樣組畫面",
    say:"設計系統真正的用途：大部分畫面都能用現成元件組出來。就像在 Figma 裡拉 instance，只是這次寫成程式碼。",
    table:[["只用 DS 元件和排版 class","prototype 長得跟 DS 一致，之後好維護"],["不寫 `<style>`、不用 `style=`","需要手刻 CSS，代表 DS 少了某個東西"],["找不到元件就記下來","寫進元件不足清單，這是 DS 的下一步"]],
    th:["規則","為什麼"] },
  { kind:"predict", t:"這樣可以嗎",
    say:"你想讓兩顆按鈕中間多一點空。",
    q:"哪一種寫法符合規則？", o:["`<div style=\"margin-left: 13px\">`","`<div class=\"flex gap-2\">`","寫一個 `<style>`","在 DsButton.vue 裡改 margin"], a:1, retry:"規則是：只用 DS 元件和排版 class。",
    ok:"排版 class（flex、gap）可以用；`style=` 和 `<style>` 是手刻 CSS，不行。" },
  { kind:"code", t:"組一張訂閱卡",
    say:"在 DsCard 裡放一個 DsInput（label 是 Email），下面一排兩顆 DsButton：「訂閱」和 variant 是 secondary 的「稍後再說」。",
    goal:"卡片裡有一個 `<DsInput label=\"Email\" />`，和用 `flex gap-2` 排在一起的兩顆 DsButton。不寫 `<style>` 和 `style=`。",
    vue:true, tw:true, tokens:true,
    start:GUIDE_P6_START,
    answer:"<template>\n  <DsCard title=\"訂閱電子報\">\n    <DsInput label=\"Email\" placeholder=\"you@example.com\" />\n    <div class=\"flex gap-2\">\n      <DsButton>訂閱</DsButton>\n      <DsButton variant=\"secondary\">稍後再說</DsButton>\n    </div>\n  </DsCard>\n</template>\n\n<script setup>\nimport DsCard from './ds/DsCard.vue'\nimport DsInput from './ds/DsInput.vue'\nimport DsButton from './ds/DsButton.vue'\n</script>",
    hint:"在 DsCard 中間寫 `<DsInput label=\"Email\" />`，再寫 `<div class=\"flex gap-2\">`，裡面放兩顆 `<DsButton>`，第二顆加 `variant=\"secondary\"`。",
    check:function(a, src){ if (/<style|style\s*=/.test(src)) return false; var bs = a.qa("section button"); return !!a.q("section input") && /Email/.test(a.text()) && bs.length === 2 && /訂閱/.test(bs[0].textContent) && /稍後再說/.test(bs[1].textContent); },
    ok:"一行 CSS 都沒寫，畫面就組好了。真的組不出來的地方，記下「缺什麼、用在哪、為什麼需要」，這份清單本身就是很有價值的貢獻。" }
]};

GUIDES.p7 = { title:"選一個最小改動", steps:[
  { kind:"read", t:"小，才看得完",
    say:"正式 PR 只放 **一個最小改動**。小，審查的人才看得完；小，出錯了也容易找。",
    table:[["只動 1 個元件","審查的人只要專心看一個地方"],["30 行以內","一次看得完，你也能逐行說明"],["不改到其他元件的外觀","不會意外弄壞別人的畫面"],["在 Storybook 看得到差別","審查的人可以直接比對改前改後"]],
    th:["條件","為什麼"],
    like:"像第一次幫客戶改稿：先交一個小修改，讓對方快速確認，比一次改整份稿安全得多。" },
  { kind:"read", t:"三個候選",
    say:"你已經模擬過三種：",
    table:[["補 story（p2）","`TextInput.stories.ts`，5–15 行"],["補 token（p3）","token 檔，2–4 行"],["加 variant（p4）","`Button.vue` + `Button.stories.ts`，5–10 行"]],
    th:["候選","改的檔案、大約行數"] },
  { kind:"predict", t:"哪一個不是最小改動",
    say:"下面哪一個 **不適合** 放進第一個正式 PR？",
    q:"選出不適合的：", o:["補一個 Disabled story","補一個 danger token","把所有元件的圓角統一改掉","幫 Button 加一個 lg size"], a:2, retry:"哪一個會動到很多元件？",
    ok:"改所有元件的圓角，影響範圍太大，審查的人很難確認每個畫面都沒壞。這種改動要先跟 mentor 和設計討論。" },
  { kind:"predict", t:"第一次選哪個",
    say:"你還拿不定主意。",
    q:"第一次發正式 PR，最安全的是？", o:["補 story","加 variant","改 token 的值","重構元件"], a:0, retry:"哪一個完全不改元件本身？",
    ok:"補 story 不改元件本身，只會讓 Storybook 多一個畫面。還是拿不定主意，就問 mentor。" }
]};

GUIDES.p8 = { title:"正式 PR", steps:[
  { kind:"read", t:"時程",
    say:"最後一關：12/24 前送 review，留時間修改，目標 12/29 合併。",
    table:[["12/24 前","開分支、做完最小改動、跑完檢查、發 PR、找人 review"],["12/24–12/29","依照 review 的意見修改，再推上去"],["12/29","合併"]],
    th:["日期","要完成"] },
  { kind:"read", t:"發 PR 前的檢查清單",
    say:"每一項都是前面學過的：",
    table:[["vue-tsc 沒有錯誤","終端機跑型別檢查，0 個錯誤（q1）"],["Console 乾淨","打開那個 story，沒有紅色和黃色（q1）"],["a11y","Tab 走一遍、元素都有名字、狀態有 aria（q2）"],["Storybook 截圖","改之前、改之後各一張（s1）"],["逐行說明 diff","每一行都說得出在做什麼（g3）"]],
    th:["檢查","怎麼做"] },
  { kind:"predict", t:"檢查沒過",
    say:"vue-tsc 還有 1 個錯誤，但 12/24 就是今天。",
    q:"怎麼辦？", o:["先發 PR，錯誤之後再說","先修好；修不好就在 PR 說明寫清楚、並馬上問 mentor","把檢查關掉","勾選「vue-tsc 沒有錯誤」就好"], a:1, retry:"檢查清單上的勾，代表什麼？",
    ok:"勾選代表你真的做完了。修不好時誠實寫出來、找人幫忙，比假裝通過好得多。" },
  { kind:"predict", t:"收到修改意見",
    say:"Reviewer 留了三則修改意見。",
    q:"這代表？", o:["你做錯了，PR 失敗","很正常；每一則都回覆，改了就說「已修改」並附 commit，不同意就說明原因","全部忽略","關掉 PR 重開"], a:1, retry:"review 的目的是什麼？",
    ok:"收到修改意見很正常，不代表做錯。同一個分支改好再 push，PR 會自動更新。" },
  { kind:"code", t:"寫好驗證清單",
    say:"PR 說明的最後一段是驗證清單。把四項檢查都寫成 `- [x]` 勾選項目。",
    goal:"寫出至少 4 行 `- [x]`，要提到 vue-tsc、console、a11y、截圖。",
    write:true,
    start:"## 怎麼驗證\n",
    answer:"## 怎麼驗證\n- [x] vue-tsc 沒有錯誤\n- [x] 瀏覽器 console 沒有錯誤或警告\n- [x] a11y：鍵盤操作得到、元素有名字、狀態有 aria\n- [x] 附上 Storybook 截圖（改之前／改之後）\n",
    hint:"一行一項，開頭寫 `- [x] `。",
    check:function(src){ var lines = src.split("\n").filter(function(l){ return /^\s*-\s*\[x\]\s+\S/i.test(l); }).join("\n"); return lines.split("\n").length >= 4 && /vue-tsc/i.test(lines) && /console/i.test(lines) && /a11y|無障礙/i.test(lines) && /截圖|screenshot/i.test(lines); },
    ok:"只有真的做完的項目才打勾。準備好了，就去發你的第一個正式 PR 吧。" }
]};

/* ---------- B2B 情境（沒有課程，任務視窗直接顯示一步步學） ---------- */
var GUIDE_B1 = function(css){ return "<style>\n  .filterbar { display: flex; gap: 8px; align-items: flex-end; padding: 8px; border: 2px solid #0c7c71; " + css + " }\n  .filterbar label { display: flex; flex-direction: column; font-size: 13px; }\n  .filterbar input, .filterbar select { width: 140px; }\n</style>\n<form class=\"filterbar\">\n  <label>關鍵字 <input type=\"search\"></label>\n  <label>狀態 <select><option>全部</option></select></label>\n  <label>日期 <input type=\"date\"></label>\n  <button type=\"submit\">查詢</button>\n  <button type=\"reset\">重設</button>\n</form>"; };

GUIDES.b1 = { title:"查詢表單 + FilterBar", steps:[
  { kind:"read", t:"後台最常見的區塊",
    say:"幾乎每個後台列表頁上方，都有一條查詢區：輸入條件、按查詢、按重設。",
    table:[["每個欄位都有 `<label>`","螢幕閱讀器才念得出欄位名稱，點文字也能聚焦"],["查詢是 `type=\"submit\"`","按 Enter 就能送出"],["重設是 `type=\"reset\"`","一鍵清空所有欄位"],["窄畫面時換行","欄位多，筆電或手機上不能爆版"]],
    th:["重點","為什麼"],
    like:"像餐廳點餐單：每一格都要有標題（label），最下面一個「送出」、一個「重填」。格子太多寫不下時，就換到下一行，不會印到紙外面。" },
  { kind:"play", t:"窄畫面時",
    say:"同一條 FilterBar，在 360px 的手機寬度下。按按看：",
    base:GUIDE_B1("/*PLAY*/"),
    options:[
      {label:"沒加 flex-wrap", css:"", width:360, note:"欄位全擠在一排，超出畫面。"},
      {label:"加 flex-wrap: wrap", css:"flex-wrap: wrap;", width:360, note:"放不下的欄位自動換到下一行。"}
    ],
    ok:"`flex-wrap: wrap` 讓 flex 裡的項目放不下時換行。對應 Figma Auto Layout 的 Wrap。" },
  { kind:"predict", t:"按鈕的 type",
    say:"重設按鈕寫成：",
    code:"<button>重設</button>", noPv:true,
    q:"在 form 裡按下它會怎樣？", o:["清空欄位","送出表單（button 在 form 裡預設是 submit）","什麼都不做","出錯"], a:1, retry:"沒寫 type 時，form 裡的 button 預設是什麼？",
    ok:"form 裡的 button 沒寫 type，預設就是 submit。重設要明確寫 `type=\"reset\"`。" },
  { kind:"code", t:"讓 FilterBar 會換行",
    say:"幫 `.filterbar` 加上換行，讓它在窄畫面不會爆版。",
    goal:"`.filterbar` 加上 `flex-wrap: wrap`。",
    start:GUIDE_B1(""),
    answer:GUIDE_B1("flex-wrap: wrap;"),
    hint:"在 `.filterbar { … }` 的最後加 `flex-wrap: wrap;`。",
    check:function(d, src, live){ var f = live.querySelector(".filterbar"); return !!f && getComputedStyle(f).flexWrap === "wrap" && !!d.querySelector('button[type="reset"]') && d.querySelectorAll("label").length >= 3; },
    ok:"欄位放不下時會自動換行了。去練功場，做一條完整的查詢區。" }
]};

var GUIDE_B2 = function(wrap){ return "<style>\n  .card { width: 300px; border: 2px solid #0c7c71; padding: 8px; }\n  " + wrap + "\n  table { min-width: 420px; border-collapse: collapse; font-size: 14px; }\n  th, td { border-bottom: 1px solid #e5e7eb; padding: 6px 10px; text-align: left; }\n  .num { text-align: right; }\n</style>\n<div class=\"card\">\n  <div class=\"table-wrap\">\n    <table>\n      <tr><th scope=\"col\">訂單</th><th scope=\"col\">客戶</th><th scope=\"col\" class=\"num\">金額</th></tr>\n      <tr><td>A-102</td><td>大和商行</td><td class=\"num\">12,800</td></tr>\n      <tr><td>A-103</td><td>小林</td><td class=\"num\">960</td></tr>\n    </table>\n  </div>\n</div>"; };

GUIDES.b2 = { title:"Data Table", steps:[
  { kind:"read", t:"一張好讀的訂單表",
    say:"後台的表格有幾個固定規則：",
    table:[["表頭用 `<th scope=\"col\">`","螢幕閱讀器才知道每一格屬於哪一欄"],["金額靠右","個位數對齊，一眼看出大小"],["沒有資料時顯示空狀態","不是空白一片，而是告訴使用者「目前沒有訂單」"],["外層 `overflow-x: auto`","表格太寬時只有自己捲動，頁面不會被撐開"]],
    th:["規則","為什麼"] },
  { kind:"predict", t:"數字靠哪邊",
    say:"金額欄有 12,800 和 960 兩筆。",
    q:"金額欄應該怎麼對齊？", o:["靠左","置中","靠右","隨便"], a:2, retry:"想想看用直式加法時，數字怎麼對齊。",
    ok:"數字靠右，個位、十位、百位才會對齊，大小一眼就看得出來。" },
  { kind:"play", t:"表格太寬",
    say:"表格最小寬度 420px，卡片只有 300px。按按看：",
    base:GUIDE_B2("/*PLAY*/"),
    options:[
      {label:"沒處理", css:"", note:"表格衝出卡片。"},
      {label:".table-wrap 加 overflow-x: auto", css:".table-wrap { overflow-x: auto; }", note:"表格在卡片裡自己左右捲。"}
    ],
    ok:"跟 c10 學的一樣：`overflow-x: auto` 加在表格的外層。" },
  { kind:"code", t:"讓表格自己捲動",
    say:"幫 `.table-wrap` 加上橫向捲動，讓表格不再衝出卡片。",
    goal:"`.table-wrap { overflow-x: auto; }`。",
    start:GUIDE_B2(".table-wrap { }"),
    answer:GUIDE_B2(".table-wrap { overflow-x: auto; }"),
    hint:"在 `.table-wrap { }` 裡寫 `overflow-x: auto;`。",
    check:function(d, src, live){ var w = live.querySelector(".table-wrap"), c = live.querySelector(".card"); return !!w && getComputedStyle(w).overflowX === "auto" && w.getBoundingClientRect().right <= c.getBoundingClientRect().right + 0.5; },
    ok:"表格在卡片裡捲動，頁面沒被撐開。去練功場做一張完整的訂單表：表頭、金額靠右、空狀態、捲動。" }
]};

var GUIDE_B3 = function(attrs){ return "<style>\n  .dialog { max-width: 320px; padding: 16px; border: 1px solid var(--color-border); border-radius: 8px; background: var(--color-surface); }\n  .actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; }\n  .btn { padding: 6px 14px; border-radius: 6px; border: 1px solid var(--color-border); background: var(--color-surface); }\n  .btn-danger { background: var(--color-danger); color: var(--color-on-danger); border: 0; }\n</style>\n<div class=\"dialog\"" + attrs + ">\n  <h2 id=\"dlg-title\">刪除訂單？</h2>\n  <p>刪除後無法復原。</p>\n  <div class=\"actions\">\n    <button class=\"btn\">取消</button>\n    <button class=\"btn btn-danger\">刪除</button>\n  </div>\n</div>"; };

GUIDES.b3 = { title:"Dialog", steps:[
  { kind:"read", t:"螢幕閱讀器要知道這是對話框",
    say:"畫面上跳出一個確認框，看得到的人一眼就懂。但螢幕閱讀器需要三個屬性才知道：",
    table:[["`role=\"dialog\"`","這是一個對話框"],["`aria-modal=\"true\"`","後面的頁面現在不能操作"],["`aria-labelledby=\"dlg-title\"`","對話框的標題是 id 為 dlg-title 的那個元素"]],
    th:["屬性","告訴螢幕閱讀器"],
    like:"像有人在電話裡說：「現在跳出一個視窗，標題是『刪除訂單？』，你要先處理它才能回去。」這三個屬性就是在說這句話。" },
  { kind:"predict", t:"aria-labelledby 指到哪",
    say:"標題是 `<h2 id=\"dlg-title\">刪除訂單？</h2>`。",
    q:"`aria-labelledby` 要寫什麼？", o:["`刪除訂單？`","`dlg-title`","`#dlg-title`","`h2`"], a:1, retry:"它要的是元素的 id，不用加 #。",
    ok:"寫 id 本身：`aria-labelledby=\"dlg-title\"`。螢幕閱讀器會去找那個元素，念出它的文字。" },
  { kind:"predict", t:"危險按鈕的顏色",
    say:"「刪除」按鈕要是紅色。",
    q:"哪一種寫法對？", o:["`background: #dc2626`","`background: var(--color-danger)`","`background: red`","不用紅色"], a:1, retry:"DS 裡顏色要用什麼？",
    ok:"用 danger token。品牌換色或做深色模式時，它會跟著變。" },
  { kind:"code", t:"補上三個屬性",
    say:"這個 Dialog 看起來沒問題，但螢幕閱讀器不知道它是對話框。幫 `.dialog` 補上三個屬性。",
    goal:"`.dialog` 加上 `role=\"dialog\"`、`aria-modal=\"true\"`、`aria-labelledby=\"dlg-title\"`。",
    tokens:true,
    start:GUIDE_B3(""),
    answer:GUIDE_B3(" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"dlg-title\""),
    hint:"在 `<div class=\"dialog\"` 後面加三個屬性。",
    check:function(d){ var g = d.querySelector(".dialog"); if (!g) return false; var id = g.getAttribute("aria-labelledby"); return g.getAttribute("role") === "dialog" && g.getAttribute("aria-modal") === "true" && !!id && !!d.getElementById(id); },
    ok:"現在螢幕閱讀器會念「刪除訂單？對話框」。去練功場做一個完整的刪除確認 Dialog。" }
]};

var GUIDE_B4 = function(theme, extra){ return "<style>\n  [data-theme=\"light\"] { --color-brand: #0c7c71; --color-on-brand: #ffffff; --color-header-bg: #e6f4f2; }\n  " + (extra || "") + "\n  .wrap { padding: 12px; }\n  .btn { background: var(--color-brand); color: var(--color-on-brand); border: 0; padding: 6px 14px; border-radius: 6px; }\n  th { background: var(--color-header-bg); padding: 6px 10px; text-align: left; }\n</style>\n<div class=\"wrap\" data-theme=\"" + theme + "\">\n  <button class=\"btn\">新增訂單</button>\n  <table><tr><th>訂單</th><th>狀態</th></tr></table>\n</div>"; };
var GUIDE_B4_DARK = "[data-theme=\"dark\"] { --color-brand: #5eead4; --color-on-brand: #0f172a; --color-header-bg: #1e293b; }";

GUIDES.b4 = { title:"Token 與 Theme 切換", steps:[
  { kind:"read", t:"一組元件，兩套顏色",
    say:"深色模式或另一個品牌，都是同一件事：**元件只用 semantic token**，再讓每個 theme 給 token 不同的值。",
    code:"[data-theme=\"light\"] { --color-brand: #0c7c71; }\n[data-theme=\"dark\"]  { --color-brand: #5eead4; }\n\n.btn { background: var(--color-brand); }  /* 元件只認 token */",
    like:"像 Figma Variables 的 Mode：同一個變數，Light mode 一個值、Dark mode 一個值。切換 mode，所有用到它的圖層一起換。" },
  { kind:"play", t:"切換 data-theme",
    say:"按按看切換外層的 `data-theme`：",
    base:"/*PLAY*/",
    options:[
      {label:"data-theme=\"light\"", code:GUIDE_B4("light", GUIDE_B4_DARK)},
      {label:"data-theme=\"dark\"", code:GUIDE_B4("dark", GUIDE_B4_DARK), note:"只換了一個屬性，按鈕和表頭一起變色。元件的 CSS 一行都沒改。"}
    ],
    ok:"這就是 token 分層的威力：元件不知道現在是哪個 theme，它只認 token 的名字。" },
  { kind:"predict", t:"哪裡寫錯了",
    say:"同事的元件 CSS：",
    code:".btn { background: #0c7c71; color: var(--color-on-brand); }", noPv:true,
    q:"切到 dark theme 時會怎樣？", o:["整顆按鈕正常換色","背景還是舊的綠色，只有文字變了","整顆消失","出錯"], a:1, retry:"背景是 token 還是寫死的色碼？",
    ok:"背景寫死了色碼，不會跟著 theme 換；文字用 token，會換。結果就是深色模式下顏色搭不起來。" },
  { kind:"code", t:"補一套 dark theme",
    say:"現在只有 light theme，外層已經切到 dark，所以按鈕沒有顏色。幫 `[data-theme=\"dark\"]` 定義三個 token。",
    goal:"寫 `[data-theme=\"dark\"] { … }`，定義 `--color-brand`、`--color-on-brand`、`--color-header-bg`。",
    start:GUIDE_B4("dark", "/* 在這裡寫 [data-theme=\"dark\"] */"),
    answer:GUIDE_B4("dark", GUIDE_B4_DARK),
    hint:"`[data-theme=\"dark\"] { --color-brand: #5eead4; --color-on-brand: #0f172a; --color-header-bg: #1e293b; }`",
    check:function(d, src, live){ var b = live.querySelector(".btn"), th = live.querySelector("th"); if (!b || !th) return false; var bg = getComputedStyle(b).backgroundColor, hb = getComputedStyle(th).backgroundColor; return /\[data-theme=["']?dark["']?\]/.test(src) && bg !== "rgba(0, 0, 0, 0)" && bg !== "rgb(12, 124, 113)" && hb !== "rgba(0, 0, 0, 0)" && hb !== "rgb(230, 244, 242)"; },
    ok:"dark theme 補好了，元件的 CSS 完全沒動。去練功場做完整的 theme 切換。" }
]};

GUIDES.b5 = { title:"用既有 DS 組一頁管理頁面", steps:[
  { kind:"read", t:"把學過的全部組起來",
    say:"最後一個 B2B 任務：只用 Mini DS 元件，組出一頁「訂單管理」。用到的都是前面學過的：",
    table:[["FilterBar","查詢區（b1）"],["Button","新增、匯出"],["Badge","訂單狀態"],["表格","訂單列表（b2）"]],
    th:["元件","用在哪"],
    like:"像用公司的 Figma 元件庫排一頁新畫面：不畫新的形狀，只拉現成的 instance。" },
  { kind:"predict", t:"組不出來的時候",
    say:"設計稿裡的 Badge 有「紅色：已取消」，但 Mini DS 的 DsBadge 只有一種灰色。",
    q:"最好的做法是？", o:["自己寫 `style=\"background: red\"`","先用灰色組，並記下「DsBadge 缺 danger tone」","不放 Badge","改 DsBadge.vue"], a:1, retry:"這個任務要你只用 DS，還要記錄不足的地方。",
    ok:"組不出來就記下來。這份紀錄可以直接放進元件需新增／調整清單（p5）。" },
  { kind:"code", t:"記下兩項不足",
    say:"想像你正在組這一頁。寫下兩項 DS 不足或不一致的地方：缺什麼、用在哪、為什麼需要。",
    goal:"寫至少 2 行，每行以「- 」開頭，而且寫得出用在哪或為什麼。",
    write:true,
    start:"元件不足／不一致紀錄：\n- \n- ",
    answer:"元件不足／不一致紀錄：\n- DsBadge 缺 danger tone：訂單「已取消」要用紅色，目前只能用灰色\n- DsFilterBar 沒有日期欄位：查詢訂單要用日期區間篩選\n",
    hint:"例如：「- DsBadge 缺 danger tone：訂單已取消要用紅色，目前只有灰色」。",
    check:function(src){ return src.split("\n").filter(function(l){ var t = l.replace(/^\s*-\s*/, "").trim(); return /^\s*-\s*\S/.test(l) && t.length >= 10; }).length >= 2; },
    ok:"去練功場把整頁組起來。組好之後，這份紀錄就是你正式 PR 裡清單的素材。" }
]};
