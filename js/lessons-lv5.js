/* Lv5 協作王城（Git 與 PR）和 Lv6 設計系統之塔（DS 實戰）的課程內容。要在 lessons-lv4.js 之後載入。 */
"use strict";

LESSONS.g3 = {
  intro:"發 PR 之前，你要能逐行說明自己改了什麼。這一課學會讀 diff，以及用 AI 幫忙的兩個規則。",
  blocks:[
    {p:"**diff** 是「改了哪些地方」的對照表。在公司的 Git 平台打開 PR，看到的就是 diff。開頭是 `-` 的行是刪掉的，`+` 的行是新增的，沒有符號的是沒改、只是給你看上下文。"},
    {code:"--- a/src/DsBadge.vue\n+++ b/src/DsBadge.vue\n-  <span class=\"rounded-full px-2 bg-surface-muted\">\n+  <span :class=\"badge({ tone })\">\n     <slot />\n   </span>"},
    {head:["符號","意思"], rows:[
      ["`---` / `+++`","改之前的檔案 / 改之後的檔案"],
      ["`-` 開頭","這一行被刪掉了"],
      ["`+` 開頭","這一行是新增的"],
      ["沒有符號","沒有改，只是上下文"]
    ]},
    {p:"上面這段 diff 翻成白話：「Badge 原本的 class 是寫死的，現在改成用 `badge()` 依照 tone 這個 prop 算出 class。」能這樣講出來，才算真的懂。"},
    {h:"用 AI 的兩個規則"},
    {head:["規則","為什麼"], rows:[
      ["1. 先請 AI **解釋**，再請它 **修改**","先搞懂現在的程式碼在做什麼，才知道該怎麼改，也才看得出 AI 改得對不對"],
      ["2. 發 PR 前，要能 **逐行說明 diff**","PR 上的每一行都是你負責的。同事問「這行為什麼這樣改」，你要答得出來"]
    ]},
    {p:"好用的問法：「請解釋這個元件每一段在做什麼，不要修改」→ 看懂之後 →「我想加一個 danger 的 tone，請告訴我要改哪裡，並解釋每一處改動」。"},
    {tip:"這個學習網站也是這樣做的：每次改動都有一則說明，寫清楚改了什麼、為什麼改。"}
  ],
  quiz:[
    {q:"diff 裡 `+` 開頭的行代表？", o:["被刪掉的行","新增的行","沒改的行","錯誤"], a:1, why:"+ 是新增，- 是刪除。"},
    {q:"用 AI 改公司 DS 的元件，第一步應該？", o:["直接請 AI 改好，再發 PR","先請 AI 解釋現在的程式碼","不要用 AI","複製別人的 PR"], a:1, why:"先懂再改：先請 AI 解釋，再請它修改。"},
    {q:"發 PR 之前，你應該做到？", o:["能逐行說明 diff","PR 越大越好","不用看 diff","只寫 update"], a:0, why:"每一行改動你都要能說明。"}
  ],
  cards:[
    {k:"diff", m:"改了哪些地方的對照：- 刪除、+ 新增"},
    {k:"AI 規則 1", m:"先請 AI 解釋，再請它修改"},
    {k:"AI 規則 2", m:"發 PR 前，要能逐行說明 diff"}
  ]
};

LESSONS.g4 = {
  intro:"PR 說明是寫給審查的同事看的：做了什麼、為什麼、怎麼驗證。三段寫清楚，審查就會很快。",
  blocks:[
    {p:"同事打開你的 PR，第一眼看到的是說明。好的說明讓人不用看程式碼，就知道這個 PR 在做什麼、要怎麼確認它是對的。"},
    {code:"## 做了什麼\nDsBadge 新增 tone 這個 prop，有 neutral 和 danger 兩種。\n\n## 為什麼\n表單錯誤訊息旁邊需要紅色的 Badge，設計稿已經有，但 DS 還沒有。\n\n## 怎麼驗證\n1. 打開 Storybook 的 Badge 頁面\n2. 看 Danger story：背景是 danger token 的紅色\n3. 原本的 Default story 沒有變"},
    {head:["段落","寫什麼","不要寫"], rows:[
      ["做了什麼","改了哪個元件或 token、加了什麼","「修改了一些東西」"],
      ["為什麼","需求從哪來（設計稿、元件不足清單、mentor 交代）","不寫原因"],
      ["怎麼驗證","審查的人要打開哪個 story、看什麼","「應該沒問題」"]
    ]},
    {tip:"有畫面改動的 PR，附上改前、改後的截圖，審查的人會很感謝你。公司 repo 可能有自己的 PR 範本，打開 PR 時會自動帶出來，照著填就好。"}
  ],
  quiz:[
    {q:"PR 說明的三個段落是？", o:["做了什麼、為什麼、怎麼驗證","標題、日期、簽名","問題、答案、分數","HTML、CSS、JS"], a:0, why:"讓審查的人知道內容、原因、怎麼確認。"},
    {q:"「怎麼驗證」應該寫？", o:["應該沒問題","要打開哪個 story、看什麼","我的心得","程式碼全文"], a:1, why:"具體寫出審查的人要做的步驟。"},
    {q:"畫面有改動的 PR，最好附上？", o:["改前改後的截圖","全部程式碼","密碼","什麼都不用"], a:0, why:"截圖讓人一眼看出差別。"}
  ],
  cards:[
    {k:"PR 說明三段", m:"做了什麼、為什麼、怎麼驗證"},
    {k:"改前改後截圖", m:"畫面有改動時附上，審查更快"}
  ]
};

LESSONS.p1 = {
  intro:"第一個實戰任務：跟 mentor 結對 30 分鐘，看一次完整的流程。這一課先告訴你要注意看什麼。",
  blocks:[
    {p:"**結對**（pair）就是兩個人一起看同一個螢幕工作。這次由 mentor 操作，你負責看、問、記。目標是看懂一次完整的流程："},
    {head:["步驟","注意看"], rows:[
      ["1. 改元件","mentor 打開了哪個資料夾、哪個檔案？怎麼找到要改的地方？"],
      ["2. 在 Storybook 驗證","怎麼啟動 Storybook？改完之後看哪一個 story？"],
      ["3. commit","分支叫什麼名字？commit 說明怎麼寫？"],
      ["4. 發 PR","在公司的 Git 平台上點哪裡開 PR？說明寫了什麼？找誰審查？"]
    ]},
    {h:"Storybook 是什麼？"},
    {p:"**Storybook** 是元件的展示間：每個元件都有一個頁面，列出它的各種狀態（每一種叫一個 **story**），例如 Primary、Secondary、Disabled。它就像 Figma 裡的元件頁面，只是裡面的元件是真的程式碼。"},
    {tip:"看到不懂的指令或畫面，直接問「這一步在做什麼？」。把問題記下來，結對結束後一起問也可以。"}
  ],
  quiz:[
    {q:"結對時，你主要的任務是？", o:["自己埋頭寫程式","看、問、記下每一步的重點","只看不問","幫 mentor 寫 PR"], a:1, why:"這次是觀察和提問，把流程看懂。"},
    {q:"Storybook 最接近 Figma 的什麼？", o:["元件頁面（展示元件的各種狀態）","Prototype 連線","匯出圖片","註解"], a:0, why:"都是用來展示一個元件的各種樣子。"},
    {q:"一個 story 代表？", o:["一個元件的一種狀態","一個 commit","一個分支","一個 PR"], a:0, why:"例如 Button 的 Disabled 狀態就是一個 story。"}
  ],
  cards:[
    {k:"結對 pair", m:"兩個人一起看同一個螢幕工作"},
    {k:"Storybook", m:"元件的展示間，對應 Figma 的元件頁面"},
    {k:"story", m:"元件的一種狀態，例如 Disabled"}
  ]
};

LESSONS.p2 = {
  intro:"story 是一個元件的一種狀態。新增 story，就是在 Storybook 裡多展示一種樣子。",
  blocks:[
    {p:"Storybook 的 story 寫在 `元件名稱.stories.js`（或 `.ts`）檔裡。格式很固定："},
    {code:"import DsButton from './DsButton.vue'\n\nexport default {\n  title: 'DS/Button',\n  component: DsButton\n}\n\nexport const Primary = {\n  args: { variant: 'primary', label: '送出' }\n}\n\nexport const Secondary = {\n  args: { variant: 'secondary', label: '取消' }\n}"},
    {head:["寫法","意思"], rows:[
      ["`export default { title, component }`","這個檔案是哪個元件的 stories，在 Storybook 左邊選單叫什麼"],
      ["`export const Primary = { args }`","一個 story，名字是 Primary"],
      ["`args`","傳給元件的 props，就像在 Figma 裡切換 Properties"]
    ]},
    {p:"所以要新增一個 Disabled 狀態，只要再 `export` 一個 story，在 args 裡加上 `disabled: true`。"},
    {tip:"公司 repo 的 story 寫法可能多一點東西（例如 `argTypes`、`render`），先找一個現有的 stories 檔，照著它的格式寫最保險。"}
  ],
  quiz:[
    {q:"新增一個 story，要在 stories 檔裡？", o:["`export const 名稱 = { args }`","改元件的 CSS","刪掉 default export","新增一個 .vue 檔"], a:0, why:"每個具名的 export 就是一個 story。"},
    {q:"story 的 `args` 是？", o:["傳給元件的 props","CSS class","Git 指令","檔案名稱"], a:0, why:"args 會變成元件的 props。"},
    {q:"`export default` 裡的 `component` 是用來？", o:["告訴 Storybook 這些 story 是哪個元件的","設定顏色","設定網址","沒有用"], a:0, why:"Storybook 要知道要把 args 傳給哪個元件。"}
  ],
  cards:[
    {k:"*.stories.js", m:"放某個元件所有 story 的檔案"},
    {k:"export const X = { args }", m:"新增一個叫 X 的 story"},
    {k:"args", m:"傳給元件的 props"}
  ]
};

LESSONS.p3 = {
  intro:"token 是設計系統的變數。調整或補一個 token，就能一次改到所有用到它的元件。",
  blocks:[
    {p:"在 Lv3 學過：token 從 Figma Variables 開始，變成 CSS 變數，再接進 Tailwind。設計系統的 token 通常還會 **分層**："},
    {head:["層","例子","用途"], rows:[
      ["原始層（ref）","`--ref-teal-600: #0c7c71`","所有可以用的原始色票，不直接用在元件上"],
      ["語意層（sys）","`--color-primary: var(--ref-teal-600)`","有意義的名字：主色、危險色、表面色"],
      ["元件層（comp）","`--button-bg: var(--color-primary)`","某個元件專用"]
    ]},
    {p:"分層的好處：想換主色，只要改語意層 `--color-primary` 指到哪個原始色票；元件完全不用動。"},
    {code:"<style>\n  :root {\n    --ref-teal-600: #0c7c71;\n    --ref-red-600: #dc2626;\n    --color-primary: var(--ref-teal-600);\n    --color-danger: var(--ref-red-600);\n  }\n</style>\n<div class=\"flex gap-2\">\n  <span class=\"px-3 py-1 rounded-md bg-primary text-white\">primary</span>\n  <span class=\"px-3 py-1 rounded-md bg-danger text-white\">danger</span>\n</div>", pv:true, tw:true},
    {tip:"改 token 前，先在 repo 裡搜尋這個 token 的名字，看看有哪些元件用到它，改完要一個一個在 Storybook 確認。"}
  ],
  quiz:[
    {q:"元件應該直接用哪一層的 token？", o:["原始層，例如 --ref-teal-600","語意層或元件層，例如 --color-primary","隨便","直接寫色碼"], a:1, why:"元件用有意義的名字，換色時才只要改一個地方。"},
    {q:"改 token 之前應該先？", o:["搜尋有哪些元件用到它","刪掉 Storybook","直接 push main","不用檢查"], a:0, why:"知道影響範圍，改完才知道要檢查哪些元件。"},
    {q:"`--color-danger: var(--ref-red-600)` 的意思是？", o:["危險色指向原始色票的紅色","把紅色刪掉","新增一個元件","一個 Git 指令"], a:0, why:"語意層的 token 引用原始層的色票。"}
  ],
  cards:[
    {k:"token 分層", m:"原始（ref）→ 語意（sys）→ 元件（comp）"},
    {k:"語意 token", m:"例如 --color-primary，元件用這一層"},
    {k:"改 token 前", m:"先搜尋哪些元件用到它"}
  ]
};

LESSONS.p4 = {
  intro:"為元件加一個 variant，通常是三件事：在 cva 加一行、確認 props 收得到、補一個 story。",
  blocks:[
    {p:"在 Lv4 學過，元件的 variants 用 cva 管理。所以加一個 danger variant："},
    {code:"const button = cva('inline-flex items-center rounded-md font-medium', {\n  variants: {\n    variant: {\n      primary: 'bg-primary text-on-primary',\n      secondary: 'bg-surface-muted text-text border border-border',\n+     danger: 'bg-danger text-on-danger'\n    }\n  }\n})"},
    {head:["步驟","做什麼"], rows:[
      ["1. 讀懂元件","先請 AI 解釋（或自己讀），找到 cva 和 props 在哪"],
      ["2. 改 cva","在 variants 裡加一行，用 DS 的 token class"],
      ["3. 補 story","`export const Danger = { args: { variant: 'danger' } }`"],
      ["4. 在 Storybook 確認","新的 story 正常，原本的 story 沒有壞"],
      ["5. 發 PR","PR 說明寫清楚三段，並能逐行說明 diff"]
    ]},
    {tip:"variant 的名字和 class 要跟 Figma 的 Variant property 對得上。Figma 叫 Danger，程式碼就叫 danger，不要自己另取名字。"}
  ],
  quiz:[
    {q:"為按鈕加 danger variant，最主要要改？", o:["cva 的 variants 表","index.html","Git 設定","圖片"], a:0, why:"variant 對應的 class 都在 cva 的表裡。"},
    {q:"加完 variant 之後，還應該？", o:["補一個 story","刪掉舊的 variant","直接 merge","什麼都不用"], a:0, why:"新的狀態要在 Storybook 展示出來，審查的人才看得到。"},
    {q:"variant 名稱應該？", o:["跟 Figma 的 Variant 名稱一致","自己隨便取","越長越好","用數字"], a:0, why:"設計和程式碼用同一套名字，溝通才不會出錯。"}
  ],
  cards:[
    {k:"加 variant 三件事", m:"cva 加一行、props 收得到、補 story"},
    {k:"命名一致", m:"程式碼的 variant 名稱跟 Figma 一樣"}
  ]
};

LESSONS.p5 = {
  intro:"元件盤點：對照 Figma 和 Storybook，列出 DS 已經有什麼、還缺什麼。",
  blocks:[
    {p:"你是設計師，最清楚 Figma 裡有哪些元件。盤點就是把 Figma 和 Storybook 擺在一起比對，找出兩邊的差異："},
    {head:["狀況","記錄什麼"], rows:[
      ["Figma 有，Storybook 也有","已經有的元件；順便看 variants 和 props 是否對得上"],
      ["Figma 有，Storybook 沒有","缺少的元件：寫下名字和用在哪些畫面"],
      ["兩邊都有，但不一樣","例如 Figma 有 Danger variant，程式碼沒有：記錄差異"]
    ]},
    {p:"記錄格式要固定，例如每一列寫：元件名稱、狀態（已有 / 缺少 / 有差異）、說明、用在哪些畫面。格式一致，之後才好排優先順序。"},
    {tip:"小元件最容易被漏掉，例如 Divider、Tag、Tooltip、Avatar。它們很小，但每個畫面都會用到。"}
  ],
  quiz:[
    {q:"盤點時，Figma 有但 Storybook 沒有的元件，應該？", o:["記錄為缺少的元件","忽略","直接刪掉 Figma 的","自己偷偷做一個"], a:0, why:"記錄下來，之後才能排進開發。"},
    {q:"盤點記錄用固定格式的好處是？", o:["之後好整理、好排優先順序","比較好看","可以不用寫","沒有好處"], a:0, why:"格式一致才容易比較和追蹤。"}
  ],
  cards:[
    {k:"元件盤點", m:"對照 Figma 和 Storybook，列出已有、缺少、有差異的元件"}
  ]
};

LESSONS.p6 = {
  intro:"最後一個實戰任務：只用 DS 元件組出一個功能頁的 prototype，不寫手刻 CSS。",
  blocks:[
    {p:"這是設計系統真正的用途：大部分畫面都能用現成元件組出來。你的任務是像在 Figma 裡拉 instance 一樣，把 DS 元件組成一個頁面。"},
    {code:"<template>\n  <DsCard title=\"訂閱電子報\">\n    <DsInput label=\"Email\" placeholder=\"you@example.com\" />\n    <div class=\"flex gap-2\">\n      <DsButton>訂閱</DsButton>\n      <DsButton variant=\"secondary\">稍後再說</DsButton>\n    </div>\n  </DsCard>\n</template>\n\n<script setup>\nimport DsCard from './ds/DsCard.vue'\nimport DsInput from './ds/DsInput.vue'\nimport DsButton from './ds/DsButton.vue'\n</script>", pv:true, vue:true, tw:true, tokens:true},
    {head:["規則","為什麼"], rows:[
      ["只用 DS 元件和排版 class","prototype 長得跟 DS 一致，之後也好維護"],
      ["不寫 `<style>`、不用 `style=`","需要手刻 CSS，代表 DS 少了某個東西"],
      ["找不到元件就記下來","寫進「元件不足清單」，這份清單會變成 DS 的下一步"]
    ]},
    {tip:"組不出來的地方不要硬做。寫下「缺什麼、用在哪、為什麼需要」，回饋給 DS，這本身就是很有價值的貢獻。"}
  ],
  quiz:[
    {q:"組 prototype 時，找不到合適的 DS 元件，應該？", o:["自己寫一堆 CSS 硬做","記到「元件不足清單」","放棄","複製別的專案的元件"], a:1, why:"不足的地方要回饋給 DS，而不是各自手刻。"},
    {q:"`<DsButton variant=\"secondary\">稍後再說</DsButton>` 裡，「稍後再說」是透過什麼傳進去的？", o:["props","slot","emit","token"], a:1, why:"開始和結束標籤中間的內容會放進 slot。"}
  ],
  cards:[
    {k:"DS prototype", m:"只用 DS 元件和排版 class 組畫面"},
    {k:"元件不足清單", m:"組不出來的地方，記下缺什麼、用在哪"}
  ]
};
