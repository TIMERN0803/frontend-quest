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
    {code:"import DsTextInput from './DsTextInput.vue'\n\nexport default {\n  title: 'DS/TextInput',\n  component: DsTextInput,\n  args: { label: 'Email', modelValue: '' }\n}\n\nexport const Default = {}\n\nexport const Invalid = {\n  args: { invalid: true, helperText: 'Email 格式不對' }\n}"},
    {head:["寫法","意思"], rows:[
      ["`export default { title, component }`","這個檔案是哪個元件的 stories，在 Storybook 左邊選單叫什麼"],
      ["`export const Invalid = { args }`","一個 story，名字是 Invalid"],
      ["`args`","傳給元件的 props，就像在 Figma 裡切換 Properties"]
    ]},
    {p:"所以要新增一個 Disabled 狀態，只要再 `export` 一個 story，在 args 裡加上 `disabled: true`。這就是最小改動的第一個候選：只動一個 stories 檔，不改元件本身。"},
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
    {p:"在 Lv2 的 c9 學過 token 分層，這裡複習一次，再多看一層（有些 DS 才有）："},
    {head:["層","例子","用途"], rows:[
      ["primitive（色票層）","`--primitive-teal-600: #0c7c71`","所有可以用的原始色票，不直接用在元件上"],
      ["semantic（語意層）","`--color-primary: var(--primitive-teal-600)`","有意義的名字：主色、危險色、表面色"],
      ["component（元件層，選用）","`--button-bg: var(--color-primary)`","某個元件專用"]
    ]},
    {p:"分層的好處：想換主色，只要改 semantic 的 `--color-primary` 指到哪個色票；元件完全不用動。補一個 token，也是最小改動的候選之一。"},
    {code:"<style>\n  :root {\n    --primitive-teal-600: #0c7c71;\n    --primitive-red-600: #dc2626;\n    --color-primary: var(--primitive-teal-600);\n    --color-danger: var(--primitive-red-600);\n  }\n</style>\n<div class=\"flex gap-2\">\n  <span class=\"px-3 py-1 rounded-md bg-primary text-white\">primary</span>\n  <span class=\"px-3 py-1 rounded-md bg-danger text-white\">danger</span>\n</div>", pv:true, tw:true},
    {tip:"改 token 前，先在 repo 裡搜尋這個 token 的名字，看看有哪些元件用到它，改完要一個一個在 Storybook 確認。"}
  ],
  quiz:[
    {q:"元件應該直接用哪一層的 token？", o:["primitive 層，例如 --primitive-teal-600","semantic 或元件層，例如 --color-primary","隨便","直接寫色碼"], a:1, why:"元件用有意義的名字，換色時才只要改一個地方。"},
    {q:"改 token 之前應該先？", o:["搜尋有哪些元件用到它","刪掉 Storybook","直接 push main","不用檢查"], a:0, why:"知道影響範圍，改完才知道要檢查哪些元件。"},
    {q:"`--color-danger: var(--primitive-red-600)` 的意思是？", o:["危險色指向 primitive 色票的紅色","把紅色刪掉","新增一個元件","一個 Git 指令"], a:0, why:"semantic 層的 token 引用 primitive 層的色票。"}
  ],
  cards:[
    {k:"token 三層", m:"primitive → semantic →（選用）component"},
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
  intro:"12/29 正式 PR 的第一個產出：一份「元件需新增／調整清單」。你是設計師，最清楚 Figma 和程式碼差在哪。",
  blocks:[
    {p:"做法：把 Figma 和 Storybook 擺在一起，一個元件一個元件比對。這次先看三個：**Button、TextInput、FilterBar**。"},
    {head:["看到的狀況","類型","例子"], rows:[
      ["Figma 有，程式碼沒有","新增","Button 缺 Danger variant、FilterBar 缺「清除全部」"],
      ["兩邊都有，但不一樣或不完整","調整","TextInput 有 invalid，但 Storybook 沒有 story；FilterBar 的篩選按鈕缺 aria-pressed"]
    ]},
    {h:"固定格式"},
    {p:"每一列五欄，用 markdown 表格寫，之後可以直接貼進 PR 說明："},
    {code:"| 元件 | 類型 | 內容 | 原因 | 優先 |\n|---|---|---|---|---|\n| TextInput | 調整 | 補 Invalid、Disabled 兩個 story | 程式碼已支援，但審查的人看不到 | 高 |\n| FilterBar | 調整 | 篩選按鈕加 aria-pressed | 螢幕閱讀器不知道選了哪個 | 高 |\n| Button | 新增 | Danger variant | Figma 的刪除確認在用，工程師目前手刻 | 中 |"},
    {head:["優先","怎麼判斷"], rows:[
      ["高","影響使用者（a11y、錯誤狀態），或很多畫面都在用"],
      ["中","設計稿有在用，但目前有替代做法"],
      ["低","少見、或還在討論的設計"]
    ]},
    {tip:"清單裡寫「為什麼」比寫「怎麼做」重要。工程師可以決定怎麼做，但只有你知道 Figma 裡哪些畫面在等這個元件。"}
  ],
  quiz:[
    {q:"TextInput 程式碼已經有 invalid，但 Storybook 沒有 story，類型是？", o:["新增","調整","不用記","刪除"], a:1, why:"元件已經存在，只是不完整，所以是調整。"},
    {q:"哪一項最適合排「高」優先？", o:["篩選按鈕缺 aria-pressed，螢幕閱讀器不知道選了哪個","某個很少用的裝飾圖示","還在討論的新設計","換字型"], a:0, why:"影響使用者能不能正常使用的，優先處理。"},
    {q:"清單用固定的表格格式，好處是？", o:["可以直接貼進 PR，大家好比較、好排優先","比較好看","可以不寫原因","沒有好處"], a:0, why:"格式一致，審查和排程都方便。"}
  ],
  cards:[
    {k:"元件需新增／調整清單", m:"元件｜類型｜內容｜原因｜優先，會放進正式 PR"},
    {k:"新增 vs 調整", m:"程式碼沒有的是新增；有但不一樣或不完整的是調整"}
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

/* ---------- 新的學習計畫：Lv5 的 Storybook、品質檢查、Claude Code ---------- */
LESSONS.s1 = {
  intro:"Storybook 是元件的展示間。在 DS 工作，你會花很多時間在這裡：看元件有哪些狀態、改 props 看效果、截圖放進 PR。",
  blocks:[
    {h:"Storybook 的畫面"},
    {head:["區域","做什麼","對應 Figma"], rows:[
      ["左邊的選單","每個元件一個資料夾，裡面是它的 story","Layers / Assets 面板"],
      ["中間的畫布","畫出目前選的 story","Canvas"],
      ["下方的 Controls","直接改 props，畫面即時變","右邊的 Component properties"],
      ["Docs 分頁","自動產生的說明：props 表、所有 story 一次看","元件的說明頁"],
      ["上方工具列","切換背景、尺寸（viewport）、深色模式","切換 frame 尺寸、mode"],
      ["Accessibility 分頁（有裝 a11y addon 時）","自動檢查對比、label 等問題","—"]
    ]},
    {h:"讀 stories 檔"},
    {code:"import DsTextInput from './DsTextInput.vue'\n\nexport default {\n  title: 'DS/TextInput',          // 左邊選單的位置\n  component: DsTextInput,         // 這些 story 是哪個元件的\n  args: { label: 'Email' }        // 每個 story 都會有的 args\n}\n\nexport const Default = {}         // 一個 story：只用共用 args\n\nexport const Invalid = {\n  args: { invalid: true, helperText: 'Email 格式不對' }   // 自己的 args 會跟共用的合併\n}"},
    {p:"讀法：`export default` 是這個檔案的設定；每個 `export const` 是一個 story。一個 story 最後拿到的 args = 共用的 args + 自己的 args（同名時自己的蓋過共用的）。"},
    {tip:"在 Controls 裡改 props 只是暫時的，重新整理就不見。想把某個狀態固定下來讓大家都看得到，就要寫成一個 story。"}
  ],
  quiz:[
    {q:"想暫時看看 TextInput 加長文字會不會斷行，最快的方法是？", o:["在 Controls 改 label","改元件的原始碼","發一個 PR","重新安裝 Storybook"], a:0, why:"Controls 可以即時改 props，不用動程式碼。"},
    {q:"`export default` 裡的 `args` 和 story 自己的 `args` 都有 label，畫面用哪一個？", o:["export default 的","story 自己的","兩個都顯示","報錯"], a:1, why:"story 自己的 args 會蓋過共用的。"},
    {q:"想讓審查的人看到「錯誤狀態」長什麼樣，應該？", o:["寫一個 Invalid story","口頭描述","在 Controls 改好、截圖就好，不用寫 story","改 Figma"], a:0, why:"寫成 story，每個人打開都看得到，之後也能拿來檢查有沒有被改壞。"}
  ],
  cards:[
    {k:"Controls", m:"Storybook 下方的面板，可以即時改 props"},
    {k:"Docs 分頁", m:"自動產生的元件說明：props 表、所有 story"},
    {k:"共用 args", m:"寫在 export default 裡，每個 story 都有；story 自己的 args 會蓋過它"}
  ]
};

LESSONS.q1 = {
  intro:"發 PR 前要跑品質檢查。第一步是看得懂工具在說什麼：vue-tsc 的型別錯誤，和瀏覽器 Console 的訊息。",
  blocks:[
    {h:"vue-tsc：型別檢查"},
    {p:"在終端機跑 `npx vue-tsc --noEmit`（公司 repo 可能包成 `npm run type-check` 之類的指令，看 package.json 的 scripts）。它會檢查每個元件有沒有照著 props 的型別使用。沒有輸出、或顯示 0 個錯誤，就是通過。"},
    {code:"src/components/FilterBar.vue:14:5 - error TS2322: Type '\"lg\"' is not assignable to type '\"sm\" | \"md\" | undefined'."},
    {head:["片段","意思"], rows:[
      ["`src/components/FilterBar.vue`","哪個檔案"],
      ["`:14:5`","第 14 行、第 5 個字"],
      ["`error TS2322`","錯誤代碼，可以拿去搜尋"],
      ["`Type '\"lg\"' is not assignable to type '\"sm\" | \"md\"…'`","你給了 lg，但這裡只能是 sm 或 md"],
      ["`Property 'label' is missing…`","少傳了必填的 label"]
    ]},
    {h:"Console：瀏覽器的訊息"},
    {p:"打開開發者工具的 Console 分頁（右鍵 → 檢查 → Console）。"},
    {head:["長相","嚴重程度","怎麼辦"], rows:[
      ["紅色、`Uncaught …Error`","錯誤：程式停在那裡，畫面可能壞掉","一定要修，先修這個"],
      ["黃色、`[Vue warn]: …`","警告：畫面還能動，但有地方用錯","發 PR 前也要清掉"],
      ["後面的 `at FilterBar.vue:38:22`","出事的位置","照著檔名和行號去找"]
    ]},
    {tip:"看不懂錯誤訊息時，把整段複製給 Claude Code，請它「用白話解釋這個錯誤，並告訴我是哪一行」，而不是直接叫它修。自己看懂，才說得出 diff 每一行在做什麼。"}
  ],
  quiz:[
    {q:"`Button.vue:22:9 - error TS2322` 的錯誤在第幾行？", o:["22","9","2322","不知道"], a:0, why:"檔名後面第一個數字是行號，第二個是第幾個字。"},
    {q:"Console 同時有一則 `[Vue warn]` 和一則 `Uncaught TypeError`，先修哪個？", o:["Uncaught TypeError","[Vue warn]","都不用修","看心情"], a:0, why:"Uncaught 的錯誤會讓程式停下來，影響最大。"},
    {q:"vue-tsc 什麼時候算通過？", o:["0 個錯誤","少於 5 個錯誤","有跑就算","只要畫面看起來正常"], a:0, why:"型別檢查要全部通過；畫面正常不代表型別沒錯。"}
  ],
  cards:[
    {k:"vue-tsc", m:"Vue 的型別檢查工具，發 PR 前要 0 個錯誤"},
    {k:"檔名:行:字", m:"錯誤訊息裡的位置，例如 FilterBar.vue:14:5"},
    {k:"Uncaught Error vs Vue warn", m:"紅色錯誤先修；黃色警告也要在發 PR 前清掉"}
  ]
};

LESSONS.q2 = {
  intro:"a11y（accessibility，無障礙）檢查：確認用鍵盤和螢幕閱讀器的人也能用你的元件。設計師最常漏的是「名字」和「狀態」。",
  blocks:[
    {p:"螢幕閱讀器會把每個可以操作的元素念成「名字 + 角色 + 狀態」，例如「搜尋任務，搜尋框」「全部，切換按鈕，已按下」。少了任何一個，使用者就不知道這是什麼。"},
    {head:["問題","為什麼","怎麼修"], rows:[
      ["輸入框只有 placeholder","placeholder 不算名字，打字後就消失","`<label>` 包起來，或加 `aria-label=\"搜尋任務\"`"],
      ["按鈕只有圖示（✕、🔍）","螢幕閱讀器念不出圖示的意思","`aria-label=\"清除搜尋\"`"],
      ["選中狀態只靠顏色","看不到顏色的人不知道選了哪個","`aria-pressed=\"true\"`／`\"false\"`"],
      ["停用只靠變淡","不知道為什麼按不下去","`disabled` 或 `aria-disabled=\"true\"`"]
    ]},
    {code:"<div role=\"search\" class=\"flex items-center gap-2\">\n  <input type=\"search\" aria-label=\"搜尋任務\" placeholder=\"搜尋任務\" class=\"rounded-md border border-border px-3 py-2 text-sm\">\n  <button type=\"button\" aria-label=\"清除搜尋\" class=\"px-2\">✕</button>\n  <button type=\"button\" aria-pressed=\"true\" class=\"rounded-full px-3 py-1 text-sm bg-primary text-on-primary\">全部</button>\n</div>", pv:true, tw:true, tokens:true},
    {h:"三分鐘自我檢查"},
    {head:["步驟","看什麼"], rows:[
      ["1. 只用 Tab 鍵走一遍","每個能按的東西都走得到，焦點看得見"],
      ["2. 用開發者工具的 Accessibility 面板","每個元素都有 Name，Role 正確"],
      ["3. Storybook 的 Accessibility 分頁（有裝的話）","沒有紅色的違規"]
    ]},
    {tip:"用 reka-ui／shadcn-vue 的元件時，很多 aria 已經幫你做好了；但「名字」通常要你自己給，例如圖示按鈕的 aria-label。"}
  ],
  quiz:[
    {q:"輸入框只有 `placeholder=\"搜尋\"`，螢幕閱讀器夠用嗎？", o:["夠，placeholder 就是名字","不夠，要加 label 或 aria-label","不用管輸入框","加 alt 就好"], a:1, why:"placeholder 不是可靠的名字，打字後就消失。"},
    {q:"只有 ✕ 圖示的按鈕，應該加什麼？", o:["`aria-label=\"清除搜尋\"`","`alt=\"✕\"`","`title` 就夠","什麼都不用"], a:0, why:"aria-label 給按鈕一個念得出來的名字。"},
    {q:"篩選按鈕的「選中」只靠背景色，要補什麼？", o:["`aria-pressed`","`!important`","更深的顏色","`data-color`"], a:0, why:"aria-pressed 告訴輔助科技這顆按鈕有沒有被按下。"}
  ],
  cards:[
    {k:"名字 + 角色 + 狀態", m:"螢幕閱讀器念每個元素的方式，三個都要有"},
    {k:"aria-label", m:"幫沒有文字的元素取名字，例如圖示按鈕"},
    {k:"aria-pressed", m:"切換按鈕有沒有被按下：true / false"}
  ]
};

LESSONS.a1 = {
  intro:"Claude Code 可以幫你讀程式碼、改檔案、跑檢查。關鍵是：範圍給得夠小、驗證方式說清楚，最後你自己逐行看 diff。",
  blocks:[
    {p:"**Claude Code** 是在終端機（或編輯器）裡工作的 AI 助手。它可以直接讀 repo、改檔案、跑 vue-tsc 這類指令。能力很強，所以更要把「做什麼、不做什麼」講清楚。"},
    {h:"交給 Claude Code 的指令：五段格式"},
    {head:["段落","寫什麼","例子"], rows:[
      ["目標","一句話，要完成什麼","幫 TextInput 補 Invalid story"],
      ["範圍","只能改哪些檔案","只改 `TextInput.stories.ts`"],
      ["不要做的事","明確禁止的","不要改元件本身、不要寫 `bg-[#hex]`、不要動其他元件"],
      ["怎麼驗證","做完要跑什麼、看什麼","跑 vue-tsc 要 0 錯誤；說明在 Storybook 看哪個 story"],
      ["交回什麼","要它給你什麼","diff，和每一處改動的一句話說明"]
    ]},
    {h:"CLAUDE.md 和 skill"},
    {head:["","是什麼","適合放什麼"], rows:[
      ["`CLAUDE.md`","放在 repo 裡的說明檔，Claude Code 每次開始工作都會先讀","專案規則：顏色只能用 token、元件放在哪個資料夾、用什麼指令跑檢查"],
      ["skill","一份可以重複使用的做事步驟（說明書），需要時才載入","固定流程：「新增 variant：改 cva → 補 story → 跑 vue-tsc → 寫 PR 說明」"]
    ]},
    {p:"簡單記：**規則**放 CLAUDE.md，每次都要遵守；**流程**做成 skill，做某件事時照著跑。"},
    {h:"兩個不變的規則"},
    {p:"1. 範圍越小越好：一次只做一個最小改動。2. 發 PR 前，你要能逐行說明 diff。看不懂的地方，請它解釋，而不是直接接受。"},
    {tip:"先請它「讀懂並解釋」，再請它「改」。例如：「先讀 TextInput.vue，用白話告訴我 invalid 這個 prop 影響了哪些 class，先不要改任何檔案。」"}
  ],
  quiz:[
    {q:"「顏色只能用 token，不准寫 bg-[#hex]」這條規則，最適合放在哪？", o:["CLAUDE.md","每次重新打字","commit 說明","Figma 註解"], a:0, why:"每次工作都要遵守的專案規則，放 CLAUDE.md。"},
    {q:"給 Claude Code 的指令，哪一段最能避免它改太多？", o:["範圍：只能改哪些檔案","寫得越長越好","不用寫範圍","只寫目標"], a:0, why:"明確的範圍，讓改動維持在最小。"},
    {q:"Claude Code 改完了，下一步是？", o:["直接發 PR","自己逐行讀 diff，看不懂的請它解釋","刪掉分支","請它再改大一點"], a:1, why:"你要為這個 PR 負責，發 PR 前要能逐行說明。"}
  ],
  cards:[
    {k:"給 Claude Code 的五段指令", m:"目標、範圍、不要做的事、怎麼驗證、交回什麼"},
    {k:"CLAUDE.md", m:"repo 裡的專案規則，Claude Code 每次都會先讀"},
    {k:"skill", m:"可以重複使用的做事步驟，需要時才載入"}
  ]
};

/* ---------- 新的學習計畫：Lv6 的最小改動、正式 PR ---------- */
LESSONS.p7 = {
  intro:"正式 PR 只放「一個最小改動」。小，審查的人才看得完；小，出錯了也容易找。",
  blocks:[
    {p:"你已經模擬過三個候選：補 story（p2）、補 token（p3）、加 variant（p4）。現在從清單裡挑一個，放進 12/29 的正式 PR。"},
    {head:["條件","為什麼"], rows:[
      ["只動 1 個元件","審查的人只要專心看一個地方"],
      ["30 行以內","一次看得完，你也能逐行說明"],
      ["不改到其他元件的外觀","不會意外弄壞別人的畫面"],
      ["在 Storybook 看得到差別","審查的人可以直接比對改前改後"]
    ]},
    {head:["候選","通常會改的檔案","大約行數"], rows:[
      ["補 story（例如 TextInput 的 Invalid、Disabled）","`TextInput.stories.ts`","5–15 行"],
      ["補 token（例如 danger）","token 檔","2–4 行"],
      ["加 variant（例如 Button 的 danger）","`Button.vue` + `Button.stories.ts`","5–10 行"]
    ]},
    {tip:"第一次發正式 PR，選「補 story」最安全：不改元件本身，只會讓 Storybook 多一個畫面。拿不定主意就問 mentor。"}
  ],
  quiz:[
    {q:"哪一個最符合「最小改動」？", o:["幫 TextInput 補兩個 story","同時改 Button、TextInput、FilterBar 的樣式","重寫整個 token 檔","換掉整個元件庫"], a:0, why:"只動一個檔案、行數少、不影響其他元件。"},
    {q:"改動預估超過 30 行，應該？", o:["拆成兩個 PR，這次只放最小的","硬塞進同一個 PR","不用估","刪掉一些測試"], a:0, why:"拆小，審查和除錯都比較容易。"}
  ],
  cards:[
    {k:"最小改動", m:"1 個元件、30 行以內、不影響其他元件、Storybook 看得到差別"}
  ]
};

LESSONS.p8 = {
  intro:"最後一關：12/24 前把正式 PR 送去 review，目標 12/29 合併。內容是一份元件需新增／調整清單，加上一個最小改動。",
  blocks:[
    {head:["日期","要完成"], rows:[
      ["12/24 前","開分支、做完最小改動、跑完檢查、發 PR、找人 review"],
      ["12/24–12/29","依照 review 的意見修改，再推上去"],
      ["12/29","合併"]
    ]},
    {h:"發 PR 前的檢查清單"},
    {head:["檢查","怎麼做"], rows:[
      ["vue-tsc 沒有錯誤","在終端機跑型別檢查，結果是 0 個錯誤（q1）"],
      ["Console 乾淨","打開 Storybook 的那個 story，Console 沒有紅色錯誤和黃色警告（q1）"],
      ["a11y","Tab 走一遍、元素都有名字、狀態有 aria（q2）"],
      ["Storybook 截圖","改之前、改之後各一張，貼進 PR 說明"],
      ["逐行說明 diff","每一行都說得出在做什麼（g3）"]
    ]},
    {h:"PR 說明的結構"},
    {code:"## 做了什麼\n## 為什麼\n## 元件需新增／調整清單\n（p5 的表格）\n## 怎麼驗證\n- [x] vue-tsc 沒有錯誤\n- [x] 瀏覽器 console 沒有錯誤或警告\n- [x] a11y：鍵盤操作得到、元素有名字、狀態有 aria\n- [x] 附上 Storybook 截圖（改之前／改之後）"},
    {tip:"送出後收到修改意見很正常，不代表做錯。每一則都回覆：改了就說「已修改」並附上 commit；不同意就說明原因，跟對方討論。"}
  ],
  quiz:[
    {q:"為什麼要 12/24 前送 review，而不是 12/29 當天？", o:["留時間給審查和修改","12/29 不能發 PR","越早越沒人看","沒有原因"], a:0, why:"review 通常會有修改意見，要留緩衝時間。"},
    {q:"檢查清單的 `- [ ]` 什麼時候可以改成 `- [x]`？", o:["真的做完那一項之後","發 PR 前全部先打勾","審查的人說可以","永遠不用打勾"], a:0, why:"打勾代表你真的確認過，審查的人會相信它。"},
    {q:"收到 review 的修改意見，應該？", o:["每一則都回覆，改了附上 commit，不同意就說明原因","不理它","關掉 PR","全部照改、不用回覆"], a:0, why:"回覆讓審查的人知道每個意見的處理狀況。"}
  ],
  cards:[
    {k:"12/24 → 12/29", m:"12/24 前送 review，留時間修改，12/29 合併"},
    {k:"PR 檢查清單", m:"vue-tsc、console、a11y、Storybook 截圖，做完才打勾"}
  ]
};
