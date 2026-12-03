/* 第二階段新增的課程：CSS 除錯（c10、c11）、JS 橋接（j1–j4）、公司實務支線（e1–e4、g5、g6）。
   要在 lessons-lv5.js 之後、state.js 之前載入（state.js 會從 LESSONS 收集知識卡）。
   公司內部的實際規範（版本、指令、分支規則）網站不知道，課程裡都寫成「照 Mentor 說明」，不自己編。 */
"use strict";

LESSONS.c10 = {
  intro:"後台畫面最常見的爆版：FilterBar 在窄畫面擠出去、長名稱把整列撐開、表格超出容器。這一課學的是「先找原因、再改」：用 DevTools 找出是誰比畫面寬，再決定改哪個屬性。",
  blocks:[
    {h:"除錯三步驟"},
    {head:["步驟","在 DevTools 做什麼"], rows:[
      ["1. 找出誰太寬","Elements 面板一個一個點，畫面上會標出元素的寬度；找到比畫面還寬的那一個"],
      ["2. 看是哪個屬性","Styles 面板看它的 width、min-width、flex、white-space；Computed 面板看最後算出來的值"],
      ["3. 改一個值驗證","直接在 Styles 面板改值、看畫面有沒有好，確定了再改程式碼"]
    ]},
    {h:"三個常見原因"},
    {head:["現象","原因","常見改法"], rows:[
      ["flex 裡的輸入框擠出去","固定寬度又設了 `flex-shrink: 0`，不准縮","拿掉 shrink 限制，或改成 `flex: 1; min-width: 0`"],
      ["長文字把整列撐開","`white-space: nowrap` 不換行；flex 子項預設 `min-width: auto`，不會縮到比文字短","`overflow: hidden; text-overflow: ellipsis; min-width: 0`"],
      ["表格超出卡片","表格有最小寬度，外面的容器沒處理溢出","外層 `overflow-x: auto`，只讓表格自己捲動"]
    ]},
    {code:".name {\n  min-width: 0;            /* 在 flex 裡允許縮到比文字短 */\n  overflow: hidden;\n  text-overflow: ellipsis; /* 超出的部分變成 … */\n  white-space: nowrap;\n}\n.table-wrap { overflow-x: auto; } /* 表格在自己的容器裡捲動 */"},
    {tip:"對應到 Figma：Auto Layout 的子物件設成「Fixed」又不准縮，跟 `flex-shrink: 0` 是同一件事；文字的「Truncate text」就是 ellipsis。"}
  ],
  quiz:[
    {q:"flex 子項有一段很長、不換行的文字，加了 ellipsis 卻還是把整列撐開，最可能少了？", o:["`min-width: 0`","`display: block`","`!important`","`z-index`"], a:0, why:"flex 子項預設 `min-width: auto`，不會縮到比內容短，ellipsis 就沒機會出現。"},
    {q:"表格欄位很多，在手機上超出卡片。比較好的做法是？", o:["把字體縮到 8px","表格外層加 `overflow-x: auto`","整頁 `overflow: hidden`","把欄位刪掉"], a:1, why:"只讓表格自己的容器捲動，頁面其他部分不受影響。整頁 hidden 會把內容藏起來。"},
    {q:"遇到爆版，第一步應該？", o:["先改 CSS 試試看","用 DevTools 找出是哪個元素比畫面寬","重新整理","加 `!important`"], a:1, why:"先找到原因再改，才不會改到不相關的地方。"}
  ],
  cards:[
    {k:"min-width: 0", m:"flex 子項預設不會縮到比內容短；加上它才能縮、才能出現省略號"},
    {k:"ellipsis 三件套", m:"overflow: hidden + text-overflow: ellipsis + white-space: nowrap"},
    {k:"overflow-x: auto", m:"表格太寬時，加在外層容器，只讓表格自己捲動"}
  ]
};

LESSONS.c11 = {
  intro:"元件的四種狀態：一般、hover、focus-visible、disabled。很多 bug 不是寫錯，而是兩條規則在搶，權重高的贏了。這一課學會用 DevTools 看出誰贏，再修。",
  blocks:[
    {p:"在 DevTools 的 Styles 面板按 `:hov`，可以強制開啟 `:hover`、`:focus-visible` 狀態，不用一直把滑鼠放在上面。被劃掉的屬性就是「輸了」的規則。"},
    {head:["選擇器","權重（id, class, 標籤）"], rows:[
      ["`.btn:disabled`","0, 2, 0（一個 class、一個偽類）"],
      ["`.toolbar .btn:hover`","0, 3, 0（兩個 class、一個偽類）← 贏"],
      ["`.btn:hover:not(:disabled)`","0, 3, 0，而且只在可以按的時候生效"]
    ]},
    {code:"/* 只讓能按的按鈕有 hover 效果 */\n.btn:hover:not(:disabled) { background: var(--color-primary-hover); }\n\n/* 鍵盤操作時才出現外框，滑鼠點擊不會 */\n.btn:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }"},
    {head:["狀態","設計稿要對齊什麼"], rows:[
      ["hover","滑過時的顏色；disabled 時不能有 hover"],
      ["focus-visible","鍵盤 Tab 過來時的外框，不能用 `outline: none` 直接拿掉"],
      ["disabled","不能按：顏色變淡、游標變 not-allowed，hover 也不變色"]
    ]},
    {tip:"`!important` 會讓之後的人更難覆蓋，DS 裡幾乎不用。先想辦法讓選擇器寫得剛剛好。"}
  ],
  quiz:[
    {q:"`.toolbar .btn:hover` 和 `.btn:disabled` 同時套到停用的按鈕上，誰贏？", o:["`.btn:disabled`，因為寫在後面","`.toolbar .btn:hover`，因為權重比較高","兩個都不生效","看瀏覽器心情"], a:1, why:"權重先比，權重一樣才看順序。0,3,0 大於 0,2,0。"},
    {q:"為什麼不要用 `outline: none` 把聚焦外框拿掉？", o:["會讓按鈕變大","用鍵盤操作的人看不到自己在哪裡","會讓顏色變淡","沒有差別"], a:1, why:"鍵盤使用者靠外框知道目前聚焦在哪。想要滑鼠點擊時不出現，用 `:focus-visible`。"},
    {q:"在 DevTools 想看 hover 的樣式，最方便的做法是？", o:["一直把滑鼠放在上面","在 Styles 面板按 `:hov` 勾選 `:hover`","改 HTML","重新整理"], a:1, why:"強制開啟狀態，就能慢慢看是哪條規則生效。"}
  ],
  cards:[
    {k:"權重先比、順序後比", m:"class／偽類越多權重越高；權重一樣，寫在後面的贏"},
    {k:":not(:disabled)", m:"讓 hover 只對能按的元素生效"},
    {k:":focus-visible", m:"鍵盤聚焦時的外框；不要用 outline: none 拿掉"}
  ]
};

LESSONS.j1 = {
  intro:"讀 Vue 元件之前，先認得 JavaScript 最基本的單位：變數和資料型別。目標是看得懂，不用背語法。",
  blocks:[
    {code:"const size = 'md'      // 文字 String：用引號包起來\nlet count = 3           // 數字 Number：不用引號\nconst disabled = false  // 布林 Boolean：只有 true 和 false\ncount = count + 1       // let 可以重新指定，const 不行"},
    {head:["寫法","意思","設計工具的比喻"], rows:[
      ["`const`","之後不會再改的值","元件的固定屬性"],
      ["`let`","之後可能會改的值","可以被覆寫的設定"],
      ["`'md'`、`\"md\"`","文字（String）","Figma 的文字屬性"],
      ["`3`、`1.5`","數字（Number）","數值，例如 padding"],
      ["`true`、`false`","布林（Boolean）","Figma 的開關屬性（Boolean property）"]
    ]},
    {p:"最常見的陷阱：`'120'` 是文字，不是數字。`'120' + 30` 會得到 `'12030'`（接起來），要先用 `Number('120')` 變成數字才能相加。"},
    {tip:"元件裡看到 `disabled: Boolean`、`size: String`，就是在說這個 prop 要傳哪一種型別。"}
  ],
  quiz:[
    {q:"`const label = '送出'`，label 的型別是？", o:["String","Number","Boolean","Object"], a:0, why:"有引號就是文字。"},
    {q:"哪一個可以在宣告之後重新指定？", o:["const","let","兩個都可以","兩個都不行"], a:1, why:"let 可以重新指定；const 不行。"},
    {q:"`'5' + 1` 會得到？", o:["6","'51'","錯誤","undefined"], a:1, why:"文字加數字會接起來。"}
  ],
  cards:[
    {k:"const／let", m:"const 宣告後不能重新指定；let 可以"},
    {k:"三種基本型別", m:"String 文字、Number 數字、Boolean true／false"},
    {k:"文字 + 數字", m:"會接起來；要相加先用 Number() 轉成數字"}
  ]
};

LESSONS.j2 = {
  intro:"DS 元件的設定幾乎都是物件和陣列：variants 是物件、選項清單是陣列、事件處理是函式。看懂這三種，就能讀懂大部分的 `<script setup>`。",
  blocks:[
    {code:"const user = { name: 'Amy', role: 'admin' }   // 物件：一組「名稱: 值」\nuser.role                                      // 'admin'\n\nconst items = [3, 8, 12]                       // 陣列：有順序的清單\nitems[0]                                       // 3（從 0 開始數）\nitems.length                                   // 3\n\nfunction label(text) { return '【' + text + '】' }  // 函式\nconst double = (n) => n * 2                    // 箭頭函式，同樣是函式"},
    {head:["常見的陣列方法","做什麼","結果"], rows:[
      ["`items.filter((n) => n > 5)`","留下符合條件的","`[8, 12]`"],
      ["`items.map((n) => n * 2)`","每個都換成新的值","`[6, 16, 24]`"],
      ["`items.includes(8)`","有沒有包含","`true`"]
    ]},
    {p:"`(n) => n * 2` 讀成「給我 n，還你 n × 2」。箭頭右邊如果沒有大括號，就是直接回傳那個值。"},
    {tip:"Figma 的 Variant 屬性面板，就像一個物件：`{ variant: 'primary', size: 'md' }`。"}
  ],
  quiz:[
    {q:"`const tags = ['vip', 'new']`，`tags[0]` 是？", o:["'vip'","'new'","undefined","2"], a:0, why:"陣列從 0 開始數。"},
    {q:"`[1, 2, 3].map((n) => n + 1)` 會得到？", o:["[1, 2, 3]","[2, 3, 4]","6","[2]"], a:1, why:"map 把每個元素都換成新的值。"},
    {q:"`[1, 6, 9].filter((n) => n > 5)` 會得到？", o:["[1]","[6, 9]","true","2"], a:1, why:"filter 只留下讓條件成立的。"}
  ],
  cards:[
    {k:"物件 { }", m:"一組「名稱: 值」，用 物件.名稱 讀取"},
    {k:"陣列 [ ]", m:"有順序的清單，從 0 開始數，length 是數量"},
    {k:"filter／map", m:"filter 留下符合條件的；map 把每個換成新的值"}
  ]
};

LESSONS.j3 = {
  intro:"`<script setup>` 裡最常見的幾種「簡寫」：三元運算子、解構、展開、import／export。看起來像符號，其實都是很短的白話。",
  blocks:[
    {head:["寫法","白話"], rows:[
      ["`a ? b : c`","如果 a 成立就用 b，不然用 c"],
      ["`const { size } = props`","從 props 裡拿出 size，等於 `const size = props.size`"],
      ["`{ ...base, ...props }`","把兩個物件合在一起；同名的，後面的蓋掉前面的"],
      ["`[...list, 'C']`","把陣列攤開，再接上新的元素"],
      ["`import X from './X.vue'`","從別的檔案拿東西進來用"],
      ["`export const Default = …`","把東西給別的檔案用（Storybook 的 story 就是這樣被讀到的）"]
    ]},
    {code:"const cls = variant === 'primary' ? 'bg-primary' : 'bg-danger'\nconst merged = { ...defaults, ...props }   // props 有寫的，蓋掉 defaults\nif (!disabled) emit('click')               // ! 是「不是」"},
    {tip:"`===` 是「完全相等」，`!==` 是「不相等」。看到 `if (...)` 就是「如果」。"}
  ],
  quiz:[
    {q:"`disabled ? 'opacity-50' : ''`，disabled 是 true 時得到？", o:["`''`","`'opacity-50'`","true","錯誤"], a:1, why:"條件成立，用問號後面的值。"},
    {q:"`{ ...{ size: 'md' }, ...{ size: 'sm' } }` 的 size 是？", o:["'md'","'sm'","兩個都有","錯誤"], a:1, why:"後面的蓋掉前面的。"},
    {q:"stories 檔裡的 `export const Invalid = {…}`，為什麼要 export？", o:["讓 Storybook 讀得到這個 story","讓它跑得比較快","沒有用","讓它變成 const"], a:0, why:"Storybook 會 import stories 檔，讀出每個 export 的 story。"}
  ],
  cards:[
    {k:"三元運算子", m:"條件 ? 成立時 : 不成立時"},
    {k:"解構 { a } = obj", m:"從物件拿出同名的屬性"},
    {k:"展開 ...", m:"把物件或陣列攤開；物件同名時後面的贏"},
    {k:"import／export", m:"export 給別人用，import 拿別人的來用"}
  ]
};

LESSONS.j4 = {
  intro:"元件裡「會變的資料」用 `ref` 存，「從別的資料算出來的」用 `computed`，輸入框跟資料綁在一起用 `v-model`。讀懂這三個，就看得懂 FilterBar 這類有互動的元件。",
  blocks:[
    {code:"<script setup>\nimport { ref, computed } from 'vue'\nconst keyword = ref('')                 // 會變的資料\nconst filtered = computed(() =>         // 從 keyword 算出來的\n  orders.filter((o) => o.includes(keyword.value))\n)\n</script>\n\n<template>\n  <input v-model=\"keyword\" />            <!-- 打字時 keyword 跟著變 -->\n  <p>共 {{ filtered.length }} 筆</p>\n</template>"},
    {head:["語法","做什麼","注意"], rows:[
      ["`ref('')`","存一個會變的值","在 script 裡讀寫要加 `.value`；在 template 裡不用"],
      ["`computed(() => …)`","從別的資料算出來，來源一變就自動重算","不要在裡面改資料，只負責「算」"],
      ["`v-model=\"keyword\"`","輸入框和資料雙向綁定","元件上的 v-model 對應 `modelValue` prop 和 `update:modelValue` 事件"]
    ]},
    {tip:"Figma 的 Variables 改一個值、所有用到的地方一起變；computed 也是：來源變了，算出來的結果自動更新。"}
  ],
  quiz:[
    {q:"在 `<script setup>` 裡讀 `const n = ref(0)` 的值，要寫？", o:["`n`","`n.value`","`ref.n`","`{{ n }}`"], a:1, why:"script 裡要 .value；template 會自動拆開，不用寫。"},
    {q:"「篩選後的清單」最適合用什麼？", o:["ref","computed","import","export"], a:1, why:"它是從關鍵字和原始清單算出來的。"},
    {q:"DsTextInput 寫 `@input=\"emit('update:modelValue', …)\"`，是為了？", o:["讓外面可以用 v-model 綁它","讓它變紅色","讓它不能輸入","沒有用"], a:0, why:"元件的 v-model = modelValue prop + update:modelValue 事件。"}
  ],
  cards:[
    {k:"ref", m:"會變的資料；script 裡用 .value，template 裡不用"},
    {k:"computed", m:"從別的資料算出來，來源變了自動重算"},
    {k:"v-model", m:"輸入框和資料雙向綁定；元件上 = modelValue + update:modelValue"}
  ]
};

LESSONS.e1 = {
  intro:"網站裡的練功場是「模擬」，公司專案是「正式」，中間還有一層你自己電腦上的「本機真實環境」。這一課先把三者分清楚，再把本機的基本工具裝好。",
  blocks:[
    {head:["環境","是什麼","改壞了會怎樣"], rows:[
      ["瀏覽器模擬練習","這個網站的練功場、模擬終端機","不會怎樣，按「還原」就好"],
      ["本機真實技術環境","你電腦上的 Node.js、套件管理工具、Git、編輯器","只影響你自己的電腦"],
      ["公司正式專案","公司的 repo、分支規則、檢查流程、Jira","會影響同事，要照公司規範"]
    ]},
    {head:["工具","用途","確認的指令"], rows:[
      ["Node.js","在電腦上執行 JavaScript 工具（Storybook、檢查工具都靠它）","`node -v`"],
      ["套件管理工具","安裝專案需要的套件（npm、pnpm 或 yarn，看專案）","`npm -v` 或 `pnpm -v`"],
      ["Git","版本控制","`git --version`"]
    ]},
    {p:"要裝哪個版本、用哪個套件管理工具，**以 Mentor 和公司專案為準**。網站不知道公司用的版本，所以這一課的作業要你把真實的輸出貼回來，再寫下 Mentor 指定的版本，兩者對照。"},
    {tip:"版本不一樣時，不要自己硬裝，先問 Mentor：有些專案會用 `.nvmrc` 或 `engines` 指定版本。"}
  ],
  quiz:[
    {q:"在網站的模擬終端機打 `git push`，會發生什麼？", o:["推到公司 repo","什麼都不會影響，只是練習","刪掉檔案","寄信給 Mentor"], a:1, why:"模擬環境不會動到任何真的東西。"},
    {q:"專案要用哪個 Node 版本，應該照什麼？", o:["網路上最新的版本","Mentor 和專案的設定","隨便","網站的建議"], a:1, why:"每個專案可能指定不同版本，以公司專案為準。"},
    {q:"`node -v` 是用來？", o:["安裝 Node","看目前裝的 Node 版本","啟動專案","刪除 Node"], a:1, why:"-v 是看版本。"}
  ],
  cards:[
    {k:"三種環境", m:"模擬練習、本機真實環境、公司正式專案，影響範圍一個比一個大"},
    {k:"版本以專案為準", m:"Node 和套件管理工具的版本，照 Mentor 和專案設定"}
  ]
};

LESSONS.e2 = {
  intro:"拿到一個新專案，第一個要讀的檔案就是 `package.json`：它告訴你專案用了哪些套件、有哪些指令可以跑。再看資料夾裡的 lock 檔，就知道要用哪個套件管理工具。",
  blocks:[
    {head:["看到的檔案","代表"], rows:[
      ["`package-lock.json`","用 npm"],
      ["`pnpm-lock.yaml`","用 pnpm"],
      ["`yarn.lock`","用 yarn"],
      ["`\"packageManager\": \"pnpm@9…\"`","專案直接寫明要用哪個工具和版本"]
    ]},
    {code:"\"scripts\": {\n  \"storybook\": \"storybook dev -p 6006\",\n  \"type-check\": \"vue-tsc --noEmit\",\n  \"lint\": \"eslint .\"\n}\n\n# 執行方式：工具 run 名稱\npnpm run storybook     # pnpm 可以省略 run：pnpm storybook\nnpm run type-check"},
    {head:["版本寫法","意思"], rows:[
      ["`3.5.0`","只能這個版本"],
      ["`^3.5.0`","3.5.0 以上、不到 4.0.0"],
      ["`~3.5.0`","3.5.0 以上、不到 3.6.0"]
    ]},
    {tip:"不要混用工具：專案用 pnpm，你卻打 `npm install`，會多出一份 package-lock.json，PR 裡就會出現不該有的檔案。"}
  ],
  quiz:[
    {q:"資料夾裡有 `yarn.lock`，安裝套件應該用？", o:["npm install","yarn install","pnpm install","都可以"], a:1, why:"lock 檔決定工具。"},
    {q:"scripts 裡有 `\"lint\": \"eslint .\"`，用 npm 要怎麼執行？", o:["npm lint","npm run lint","eslint run","npm install lint"], a:1, why:"npm 執行 scripts 要寫 run。"},
    {q:"`\"vue\": \"^3.5.0\"` 允許裝 4.0.0 嗎？", o:["可以","不行","看心情","只有 4.0.0 可以"], a:1, why:"^ 不會跳主版本。"}
  ],
  cards:[
    {k:"lock 檔決定工具", m:"package-lock → npm、pnpm-lock → pnpm、yarn.lock → yarn"},
    {k:"scripts", m:"專案的指令清單，用「工具 run 名稱」執行"},
    {k:"^ 版本", m:"允許小版本更新，不跳主版本"}
  ]
};

LESSONS.e3 = {
  intro:"在網站裡你看的是模擬的 Storybook；這一課要在自己電腦上，把公司 DS repo（或 Mentor 指定的專案）的 Storybook 真的跑起來。",
  blocks:[
    {head:["步驟","做什麼"], rows:[
      ["1. clone 專案","照 Mentor 給的 repo 網址，在自己電腦 clone 下來"],
      ["2. 安裝套件","用專案的套件管理工具 install（看 lock 檔）"],
      ["3. 找啟動指令","打開 package.json 的 scripts，找跟 storybook 有關的那一行"],
      ["4. 啟動","執行它，終端機會印出網址，例如 `http://localhost:6006/`"],
      ["5. 打開元件","在瀏覽器打開網址，從左側找到 Button 之類的元件，玩一下 Controls"]
    ]},
    {p:"啟動之後終端機要一直開著，關掉 Storybook 就停了。要停止，在終端機按 `Ctrl + C`。"},
    {tip:"跑不起來時，把錯誤訊息完整複製下來問 Mentor，或請 Claude 先「解釋」錯誤訊息，不要急著亂改設定。"}
  ],
  quiz:[
    {q:"Storybook 的啟動指令要去哪裡找？", o:["package.json 的 scripts","網路上隨便找","Figma","Jira"], a:0, why:"每個專案的指令不一樣，以 scripts 為準。"},
    {q:"Storybook 跑起來後，要停止它？", o:["關掉瀏覽器分頁","在終端機按 Ctrl + C","刪掉專案","重開機"], a:1, why:"它是終端機裡執行的程式。"},
    {q:"Controls 面板是用來？", o:["改 args，看元件不同狀態","改程式碼","發 PR","安裝套件"], a:0, why:"Controls 直接改 story 的 args。"}
  ],
  cards:[
    {k:"啟動 Storybook", m:"照 scripts 用專案的工具執行，終端機會印出網址"},
    {k:"Ctrl + C", m:"停止終端機裡正在跑的程式"}
  ]
};

LESSONS.e4 = {
  intro:"發 PR 前要先跑專案既有的品質檢查。每個專案的檢查不一樣，常見的有型別檢查、寫法規範（lint）、測試。這一課學會找出它們、跑一次、讀懂輸出。",
  blocks:[
    {head:["常見的 script 名稱","通常在檢查什麼"], rows:[
      ["`type-check`、`vue-tsc`","型別：prop 傳錯型別、少傳必填的 prop"],
      ["`lint`","寫法規範：未使用的變數、不一致的寫法"],
      ["`test`","自動測試：元件的行為有沒有壞"],
      ["`build`","能不能正常打包"]
    ]},
    {p:"上面只是常見名稱。**公司專案實際有哪些檢查、哪些一定要跑、要不要等 CI，以 Mentor 的說明為準**。"},
    {head:["輸出裡的字","意思"], rows:[
      ["`error`","一定要修，不然通常不能合併"],
      ["`warning`","建議修，看團隊規定"],
      ["`0 errors`、`✓`","通過"]
    ]},
    {tip:"錯誤很多時，從第一個開始修：後面的錯誤常常是第一個錯誤連帶造成的。"}
  ],
  quiz:[
    {q:"`vue-tsc` 檢查的是？", o:["型別","顏色","圖片大小","Jira 狀態"], a:0, why:"vue-tsc 是 Vue 的型別檢查。"},
    {q:"輸出有很多錯誤，應該先修？", o:["最後一個","第一個","隨便一個","都不用修"], a:1, why:"後面的錯誤常是第一個連帶造成的。"},
    {q:"專案要跑哪些檢查，以什麼為準？", o:["網站的建議","公司專案和 Mentor 的說明","網路文章","自己決定"], a:1, why:"每個專案的規範不一樣。"}
  ],
  cards:[
    {k:"品質檢查", m:"型別（vue-tsc）、寫法（lint）、測試（test）；以專案的 scripts 為準"},
    {k:"從第一個錯誤修起", m:"後面的錯誤常是連帶造成的"}
  ]
};

LESSONS.g5 = {
  intro:"模擬終端機練的是 commit 和分支；這一課在自己電腦上用真的 Git，補上每天都會用到的 clone、pull、fetch、diff，以及 .gitignore。",
  blocks:[
    {head:["指令","做什麼"], rows:[
      ["`git clone 網址`","把遠端的 repo 整個複製到自己電腦"],
      ["`git fetch`","把遠端的新東西拿回來，但不動你的檔案"],
      ["`git pull`","fetch 之後，再合併進你目前的分支"],
      ["`git diff`","看「改了但還沒 add」的內容"],
      ["`git diff --staged`","看「已經 add、準備 commit」的內容"],
      ["`git status`","目前在哪個分支、哪些檔案改了、哪些已經 add"]
    ]},
    {p:"`.gitignore` 列出 Git 要忽略的檔案，例如 `node_modules/`（套件，很大、可以重新安裝）、`.env`（密碼和金鑰，不能上傳）。被忽略的檔案不會出現在 `git status` 裡。"},
    {code:"git clone https://github.com/你的帳號/frontend-quest.git\ncd frontend-quest\ngit switch -c practice/diff\n# 用編輯器改一個檔案\ngit diff\ngit add README.md\ngit diff --staged\ngit status"},
    {tip:"練習請用這個學習網站或 Mentor 指定的練習 repo，不要在公司正式專案上試指令。"}
  ],
  quiz:[
    {q:"想看遠端有沒有新東西，但先不要動到自己的檔案，用？", o:["git pull","git fetch","git push","git clone"], a:1, why:"fetch 只拿回來，不合併。"},
    {q:"已經 `git add` 的改動，用哪個看？", o:["git diff","git diff --staged","git log","git status --hidden"], a:1, why:"--staged 看準備區。"},
    {q:"`node_modules/` 通常放在 .gitignore，因為？", o:["很大，而且可以用 install 重新產生","它是祕密","Git 不能存資料夾","沒有原因"], a:0, why:"套件可以重新安裝，不用放進 repo。"}
  ],
  cards:[
    {k:"fetch vs pull", m:"fetch 只拿回來；pull = fetch + 合併"},
    {k:"diff vs diff --staged", m:"diff 看還沒 add 的；--staged 看已經 add 的"},
    {k:".gitignore", m:"Git 要忽略的檔案，例如 node_modules、.env"}
  ]
};

LESSONS.g6 = {
  intro:"兩種一定會遇到的情況：兩個人改到同一行（Merge Conflict），以及 Review 留言要你修改。這一課在本機實際做一次。",
  blocks:[
    {code:"<<<<<<< HEAD\n  background: var(--color-primary);\n=======\n  background: var(--color-brand);\n>>>>>>> feature/brand-token"},
    {head:["標記","意思"], rows:[
      ["`<<<<<<< HEAD` 到 `=======`","你目前分支的版本"],
      ["`=======` 到 `>>>>>>>`","要合併進來的版本"],
      ["解衝突","決定留下哪些內容（可以兩邊都留、改寫），刪掉三種標記，再 add、commit"]
    ]},
    {h:"Review 後重新提交"},
    {p:"PR 是跟著**分支**走的。收到 Review 留言後，在同一個分支改好、commit、push，PR 就會自動更新，不用開新的 PR。回覆留言時說明你改了什麼。"},
    {code:"git switch feature/button-size\n# 照留言修改\ngit add .\ngit commit -m \"Button hover 改用 token\"\ngit push"},
    {tip:"做一次衝突的方法：開兩個分支，各自改同一個檔案的同一行並 commit，再把其中一個 merge 進另一個。"}
  ],
  quiz:[
    {q:"解完衝突後，檔案裡還可以留著 `=======` 嗎？", o:["可以","不行，三種標記都要刪掉","只留一個","看心情"], a:1, why:"標記只是 Git 告訴你哪裡衝突，解完要刪掉。"},
    {q:"Review 留言要你修改，正確的做法是？", o:["關掉 PR 重開一個","在同一個分支補 commit 再 push","直接改 main","刪掉分支"], a:1, why:"PR 跟著分支走，push 後自動更新。"},
    {q:"`<<<<<<< HEAD` 下面那段是？", o:["要合併進來的版本","你目前分支的版本","被刪掉的版本","Mentor 的版本"], a:1, why:"HEAD 是你目前所在的分支。"}
  ],
  cards:[
    {k:"Merge Conflict", m:"兩邊改到同一處；決定留哪些、刪掉標記、再 add 和 commit"},
    {k:"Review 後修改", m:"同一個分支補 commit 再 push，PR 會自動更新"}
  ]
};
