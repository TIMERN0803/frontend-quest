/* 課程內容：每個任務的觀念說明、範例、練習區、小測驗和知識卡（LESSONS）。 */
"use strict";

/* ---------- Lessons (learn → try → quiz → do) ---------- */
var LESSONS = {
  d1:{
    intro:"網頁是用 HTML 寫成的。HTML 用「標籤」告訴瀏覽器：這段文字是什麼。",
    blocks:[
      {h:"網頁是怎麼出現的？"},
      {p:"你在瀏覽器裡看到的每個網頁，背後都是一份文字檔。瀏覽器讀這份檔案，再把它「畫」成你看到的畫面。這份檔案使用的語言叫做 **HTML**（HyperText Markup Language，超文字標記語言）。"},
      {p:"HTML 不負責計算，它負責「標記」：告訴瀏覽器這段文字是標題、那段文字是段落。就像你讀課本時，用螢光筆標出「這是重點」。"},
      {h:"標籤長什麼樣子？"},
      {code:"<h1>我的學習網站</h1>"},
      {head:["部分","意思"], rows:[
        ["`<h1>`","開始標籤：告訴瀏覽器「標題從這裡開始」"],
        ["我的學習網站","內容：真正顯示在畫面上的文字"],
        ["`</h1>`","結束標籤：多了一個斜線 `/`，表示「標題到這裡結束」"]
      ]},
      {p:"開始標籤、內容、結束標籤合起來，叫做一個 **元素**（element）。"},
      {h:"h1 到 h6：六個層級的標題"},
      {p:"`h` 是 heading（標題）的縮寫，數字代表層級。`<h1>` 是最重要的大標題，通常一頁只有一個；`<h2>` 是章節標題；`<h3>` 是小節標題，一路到 `<h6>`。"},
      {code:"<h1>我的學習網站</h1>\n<h2>第一章：HTML</h2>\n<h3>1-1 標籤是什麼</h3>\n<h4>更小的標題</h4>", pv:true},
      {tip:"選標題層級要看「重要程度」，不是看「字的大小」。字的大小之後會用 CSS 調整。"}
    ],
    tr:{code:"<h1>我的學習網站</h1>\n<h2>改成你自己的章節標題</h2>\n<h3>再加一個小節標題試試</h3>", note:"改改看程式碼，預覽會馬上更新。試試把 h2 改成 h5，看看會發生什麼事。"},
    quiz:[
      {q:"`<h1>` 裡的 h 是什麼意思？", o:["height（高度）","heading（標題）","html","hello"], a:1, why:"h 是 heading 的縮寫，代表標題。"},
      {q:"下面哪一個是正確的結束標籤？", o:["`<h1/>`","`<\\h1>`","`</h1>`","`<h1>`"], a:2, why:"結束標籤是在標籤名稱前面加上斜線 `/`。"},
      {q:"一頁中最重要、通常只有一個的標題是？", o:["`<h1>`","`<h6>`","`<h3>`","`<head>`"], a:0, why:"`<h1>` 是最高層級的標題，通常代表整頁的主題。"}
    ],
    cards:[
      {k:"HTML", m:"用標籤標記內容的語言，告訴瀏覽器每段文字是什麼"},
      {k:"元素 element", m:"開始標籤 + 內容 + 結束標籤"},
      {k:"<h1> ~ <h6>", m:"標題，數字越小越重要；h = heading"}
    ]
  },
  d2:{
    intro:"一個網頁最常見的三種東西：段落、清單、連結。",
    blocks:[
      {h:"<p>：段落"},
      {p:"`p` 是 paragraph（段落）的縮寫。一段完整的文字就放進一個 `<p>`，瀏覽器會自動在段落之間留出空間。"},
      {code:"<p>大家好，我是小明。</p>\n<p>我正在學前端，今天是第二天。</p>", pv:true},
      {tip:"在 HTML 原始碼裡按 Enter 換行，畫面上 **不會** 跟著換行。要分段，就用新的 `<p>`。"},
      {h:"<ul>、<ol> 和 <li>：清單"},
      {p:"`ul` 是 unordered list（無序清單，前面是圓點），`li` 是 list item（清單項目）。可以把 `<ul>` 想成一個購物袋，每個 `<li>` 是袋子裡的一樣東西。想要有編號的清單，就把 `ul` 換成 `ol`（ordered list，有序清單）。"},
      {code:"<ul>\n  <li>HTML</li>\n  <li>CSS</li>\n  <li>JavaScript</li>\n</ul>\n<ol>\n  <li>先學觀念</li>\n  <li>再動手做</li>\n</ol>", pv:true},
      {p:"注意 `<li>` 放在 `<ul>` 的 **裡面**，這叫做「巢狀」：元素裡面可以再放元素。習慣上，裡面的元素會往右縮排兩格，方便看出層級。"},
      {h:"<a>：連結"},
      {p:"`a` 是 anchor（錨點）的縮寫。`href` 寫的是要前往的網址。像 `href=\"...\"` 這種寫在開始標籤裡的額外設定，叫做 **屬性**（attribute），寫法是「屬性名稱=\"值\"」。"},
      {code:"<a href=\"https://developer.mozilla.org/zh-TW/\">去 MDN 查資料</a>", pv:true},
      {head:["屬性","作用"], rows:[
        ["`href`","連結要前往的網址"],
        ["`target=\"_blank\"`","在新分頁打開連結"]
      ]}
    ],
    tr:{code:"<h1>小明的自我介紹</h1>\n<p>大家好，我正在學前端。</p>\n<ul>\n  <li>喜歡的食物：</li>\n  <li>喜歡的電影：</li>\n</ul>\n<a href=\"https://codepen.io\">我的 CodePen</a>", note:"把內容改成你自己的。試試把 ul 改成 ol，看前面的符號怎麼變。（練習區的連結不會真的跳轉）"},
    quiz:[
      {q:"想要一個「有編號」的清單，要用哪個標籤？", o:["`<ul>`","`<ol>`","`<li>`","`<list>`"], a:1, why:"ol = ordered list，有序清單會自動編號。"},
      {q:"`<a href=\"https://...\">` 裡的 href 是什麼？", o:["結束標籤","元素的內容","屬性，設定連結要去的網址","另一個標籤"], a:2, why:"寫在開始標籤裡的額外設定叫屬性，href 決定連結去哪裡。"},
      {q:"在 HTML 原始碼裡按 Enter 換行，畫面上會怎樣？", o:["跟著換行","不會換行，要用新的 `<p>` 分段","出現錯誤","變成清單"], a:1, why:"瀏覽器會把換行當成空白，分段要靠 `<p>`。"}
    ],
    cards:[
      {k:"<p>", m:"段落，paragraph"},
      {k:"<ul> / <ol>", m:"無序清單（圓點）/ 有序清單（編號）"},
      {k:"<li>", m:"清單裡的一個項目，要放在 ul 或 ol 裡面"},
      {k:"<a href=\"...\">", m:"連結，href 是要前往的網址"},
      {k:"屬性 attribute", m:"寫在開始標籤裡的設定，格式是 名稱=\"值\""}
    ]
  },
  d3:{
    intro:"圖片用 `<img>`，它是第一個「沒有結束標籤」的元素。",
    blocks:[
      {h:"<img>：圖片"},
      {p:"`img` 是 image 的縮寫。它和前面學的標籤不一樣：`<img>` 裡面不放文字，所以 **沒有結束標籤**，這種元素叫做「空元素」。"},
      {code:"<img src=\"cat.jpg\" alt=\"一隻在睡覺的橘貓\" width=\"200\">", pv:true},
      {head:["屬性","作用"], rows:[
        ["`src`","source（來源）：圖片的網址或檔案位置"],
        ["`alt`","alternative（替代）文字：圖片載不出來時顯示，螢幕閱讀器也會念給視障者聽"],
        ["`width`","寬度，單位是像素（px）"]
      ]},
      {tip:"`alt` 要描述「圖片裡有什麼」，例如「一隻在睡覺的橘貓」，不要只寫「圖片」。"},
      {h:"src 可以寫兩種位置"},
      {head:["寫法","意思"], rows:[
        ["`https://...`","網路上的圖片，叫做絕對路徑"],
        ["`images/cat.jpg`","和 HTML 放在同一個專案裡的檔案，叫做相對路徑"]
      ]},
      {tip:"練習區的預覽不能載入外部圖片，會用示意圖代替，並把 alt 文字寫在圖上。真正的圖片請在 CodePen 試。"}
    ],
    tr:{code:"<h2>我最喜歡的動物</h2>\n<img src=\"dog.jpg\" alt=\"一隻在草地上奔跑的柴犬\" width=\"240\">\n<p>柴犬很可愛。</p>", note:"改改看 alt 的內容和 width 的數字。"},
    quiz:[
      {q:"為什麼 `<img>` 沒有結束標籤？", o:["忘記寫了","它裡面不放內容，是空元素","結束標籤可寫可不寫","因為圖片很大"], a:1, why:"img 不包住任何內容，所以是空元素，只有一個標籤。"},
      {q:"`alt` 屬性的用途是？", o:["設定圖片大小","圖片載不出來時顯示，也讓螢幕閱讀器念出來","設定圖片網址","讓圖片變透明"], a:1, why:"alt 是替代文字，讓看不到圖的人也知道圖片內容。"},
      {q:"哪一個屬性設定圖片的來源？", o:["`href`","`alt`","`link`","`src`"], a:3, why:"src = source，圖片從哪裡來。連結才是用 href。"}
    ],
    cards:[
      {k:"<img>", m:"圖片，空元素，沒有結束標籤"},
      {k:"src", m:"source，圖片的來源網址或路徑"},
      {k:"alt", m:"替代文字，描述圖片內容"},
      {k:"相對路徑", m:"從目前檔案出發的位置，例如 images/cat.jpg"}
    ]
  },
  d4:{
    intro:"HTML 管「內容是什麼」，CSS 管「長什麼樣子」。",
    blocks:[
      {h:"CSS 是什麼？"},
      {p:"如果 HTML 是房子的骨架，**CSS**（Cascading Style Sheets，階層式樣式表）就是油漆和裝潢。CSS 告訴瀏覽器：「把所有 h1 塗成藍綠色」、「把段落的字放大」。"},
      {h:"一條 CSS 規則的結構"},
      {code:"h1 {\n  color: teal;\n}"},
      {head:["部分","意思"], rows:[
        ["`h1`","選擇器：要改哪些元素"],
        ["`{ }`","大括號：裡面放要改的設定"],
        ["`color`","屬性：要改什麼，這裡是文字顏色"],
        ["`teal`","值：改成什麼，這裡是藍綠色"],
        ["`;`","分號：一條設定的結尾，別忘了"]
      ]},
      {p:"顏色可以用英文名稱（`red`、`teal`）、十六進位色碼（`#0c7c71`），或 `rgb(12, 124, 113)`。"},
      {code:"<style>\n  h1 { color: teal; }\n  p { color: #b1412c; font-size: 20px; }\n</style>\n<h1>我的學習網站</h1>\n<p>這段文字變紅、也變大了</p>", pv:true},
      {tip:"在 CodePen 裡，CSS 寫在 CSS 欄位，不需要 `<style>`。練習區只有一個框，所以把 CSS 包在 `<style>` 標籤裡。"},
      {h:"常用的四個屬性"},
      {head:["屬性","作用","例子"], rows:[
        ["`color`","文字顏色","`color: navy;`"],
        ["`background-color`","背景顏色","`background-color: #fef3c7;`"],
        ["`font-size`","字體大小","`font-size: 24px;`"],
        ["`text-align`","文字對齊","`text-align: center;`"]
      ]}
    ],
    tr:{code:"<style>\n  h1 { color: teal; text-align: center; }\n  p { background-color: #fef3c7; font-size: 18px; }\n</style>\n<h1>我的學習網站</h1>\n<p>試著改改看顏色和大小</p>", note:"換幾個顏色試試，例如 tomato、royalblue，或 #8b5cf6。"},
    quiz:[
      {q:"`h1 { color: teal; }` 裡，哪一個是選擇器？", o:["`color`","`teal`","`h1`","`;`"], a:2, why:"選擇器寫在最前面，決定這條規則套用到誰。"},
      {q:"要改「背景」顏色，要用哪個屬性？", o:["`color`","`font-color`","`bg`","`background-color`"], a:3, why:"color 是文字顏色，background-color 才是背景。"},
      {q:"HTML 和 CSS 的分工是？", o:["HTML 管內容，CSS 管外觀","HTML 管外觀，CSS 管內容","兩個都在做計算","是同一種東西"], a:0, why:"HTML 決定「是什麼」，CSS 決定「長怎樣」。"}
    ],
    cards:[
      {k:"CSS", m:"控制網頁外觀的語言：顏色、大小、排版"},
      {k:"選擇器 { 屬性: 值; }", m:"一條 CSS 規則的基本結構"},
      {k:"color / background-color", m:"文字顏色 / 背景顏色"},
      {k:"font-size", m:"字體大小，例如 18px"}
    ]
  },
  d5:{
    intro:"選擇器決定 CSS 規則「要套用到誰」。CSS Diner 就是在練這個。",
    blocks:[
      {h:"最常用的四種選擇器"},
      {head:["選擇器","意思"], rows:[
        ["`p`","元素選擇器：所有的 `<p>`"],
        ["`.note`","class 選擇器：所有 `class=\"note\"` 的元素（前面加點）"],
        ["`#title`","id 選擇器：`id=\"title\"` 的那一個元素（前面加井字號）"],
        ["`ul li`","後代選擇器：在 `ul` 裡面的 `li`（中間空一格）"]
      ]},
      {code:"<style>\n  .note { color: teal; }\n  #title { color: #b1412c; }\n  ul li { font-weight: bold; }\n</style>\n<h1 id=\"title\">我是 id=\"title\"</h1>\n<p class=\"note\">我有 class=\"note\"</p>\n<p>我是普通段落，沒有被選到</p>\n<ul><li>我在 ul 裡面，所以變粗</li></ul>", pv:true},
      {p:"`class` 可以重複用在很多元素上，像是貼標籤；`id` 在一頁中只能出現一次，像是身分證字號。"},
      {tip:"CSS Diner 是英文介面，但每關右邊都有說明和範例。看不懂就先看範例，再對照這張表。"}
    ],
    tr:{code:"<style>\n  .highlight { background-color: yellow; }\n</style>\n<p class=\"highlight\">我被選到了</p>\n<p>我沒有</p>\n<p class=\"highlight\">我也被選到了</p>", note:"試著把第二個段落也加上 class=\"highlight\"。"},
    quiz:[
      {q:"要選取所有 `class=\"note\"` 的元素，選擇器要寫？", o:["`note`","`#note`","`.note`","`*note`"], a:2, why:"class 選擇器前面加一個點。"},
      {q:"`#title` 是哪一種選擇器？", o:["class 選擇器","id 選擇器","元素選擇器","後代選擇器"], a:1, why:"井字號 # 開頭的是 id 選擇器。"},
      {q:"哪一個在同一頁裡只能出現一次？", o:["class","id","標籤名稱","都可以重複"], a:1, why:"id 是唯一的，class 才可以重複使用。"}
    ],
    cards:[
      {k:".class", m:"class 選擇器，可以套用在很多元素上"},
      {k:"#id", m:"id 選擇器，一頁只能有一個"},
      {k:"ul li", m:"後代選擇器：在 ul 裡面的 li"}
    ]
  },
  d6:{
    intro:"先不要翻回去看，試著自己回想。回想比重讀更能記得牢。",
    blocks:[
      {p:"學習研究發現，「試著回想」比「再讀一遍」記得更久，這叫做 **提取練習**。下面的練習區和測驗都請先不要翻課程，答錯也沒關係，答錯的地方正好是需要複習的地方。"},
      {p:"做完測驗後，再寫下三行回顧：這週學會什麼、哪裡卡住、下週想做什麼。"}
    ],
    tr:{code:"", note:"不看課程，試著寫出：一個大標題、一個段落、一個有 3 個項目的清單，再用 CSS 把標題換個顏色。"},
    quiz:[
      {q:"一個完整的元素包含？", o:["只有開始標籤","開始標籤、內容、結束標籤","只有內容","屬性和值"], a:1, why:"像 `<p>你好</p>` 就是一個完整的元素。"},
      {q:"哪一個標籤用來放段落？", o:["`<p>`","`<a>`","`<li>`","`<h6>`"], a:0, why:"p = paragraph。"},
      {q:"連結要前往的網址寫在哪個屬性？", o:["`src`","`alt`","`href`","`link`"], a:2, why:"連結用 href，圖片才用 src。"},
      {q:"`p { font-size: 20px; }` 會做什麼？", o:["把段落的字變成 20 像素大","新增 20 個段落","段落間距變 20","這是錯誤語法"], a:0, why:"選擇器 p，屬性 font-size，值 20px。"}
    ],
    cards:[]
  },

  h1:{
    intro:"真正的網站是一個個檔案組成的。這一課認識程式編輯器，以及一份完整 HTML 文件的骨架。",
    blocks:[
      {h:"為什麼要用 VS Code？"},
      {p:"CodePen 很方便，但真正的網站是放在資料夾裡的檔案。**VS Code** 是免費的程式編輯器，會幫程式碼上色、提示錯誤、自動補完。一個資料夾就是一個 **專案**，首頁的檔案習慣命名為 `index.html`。"},
      {h:"一份完整 HTML 文件的骨架"},
      {code:"<!DOCTYPE html>\n<html lang=\"zh-Hant\">\n  <head>\n    <meta charset=\"UTF-8\">\n    <title>我的第一個網站</title>\n  </head>\n  <body>\n    <h1>Hello!</h1>\n  </body>\n</html>"},
      {head:["部分","意思"], rows:[
        ["`<!DOCTYPE html>`","告訴瀏覽器：這是一份 HTML5 文件"],
        ["`<html lang=\"zh-Hant\">`","整份文件的最外層，lang 說明內容是繁體中文"],
        ["`<head>`","給瀏覽器看的設定，不會顯示在畫面上"],
        ["`<meta charset=\"UTF-8\">`","文字編碼；少了它，中文可能變成亂碼"],
        ["`<title>`","顯示在瀏覽器分頁上的標題"],
        ["`<body>`","真正顯示在畫面上的內容，全部放在這裡"]
      ]},
      {tip:"在 VS Code 新的 .html 檔案裡輸入 `!` 再按 Tab，會自動產生這整段骨架。"},
      {p:"前幾天在 CodePen 寫的內容，其實都是 `<body>` 裡面的部分，CodePen 幫你把其他骨架藏起來了。"}
    ],
    quiz:[
      {q:"要顯示在畫面上的內容，放在哪裡？", o:["`<head>`","`<title>`","`<body>`","`<meta>`"], a:2, why:"body 是畫面上看得到的部分，head 是給瀏覽器的設定。"},
      {q:"`<title>` 裡的文字會出現在哪裡？", o:["頁面最上方的大標題","瀏覽器的分頁上","不會出現","頁尾"], a:1, why:"title 是分頁標題；畫面上的大標題要用 h1。"},
      {q:"中文變成亂碼，通常是少了什麼？", o:["`<meta charset=\"UTF-8\">`","`<title>`","`<h1>`","`<body>`"], a:0, why:"charset 設定文字編碼，UTF-8 才能正確顯示中文。"}
    ],
    cards:[
      {k:"<!DOCTYPE html>", m:"宣告這是 HTML5 文件，放在第一行"},
      {k:"<head>", m:"給瀏覽器的設定，不顯示在畫面上"},
      {k:"<body>", m:"畫面上看得到的所有內容"},
      {k:"<title>", m:"瀏覽器分頁上的標題"},
      {k:"<meta charset=\"UTF-8\">", m:"文字編碼，防止中文變成亂碼"},
      {k:"<meta name=\"viewport\">", m:"讓手機用真實的寬度顯示網頁（Lv2 響應式會再學）"},
      {k:"index.html", m:"網站首頁的慣用檔名"}
    ]
  },
  h2:{
    intro:"開發者工具是網頁的 X 光機，任何網站的 HTML 和 CSS 都看得到。",
    blocks:[
      {p:"每個網站送到你瀏覽器的 HTML 和 CSS 都是公開的。**開發者工具**（DevTools）讓你看到網頁背後的結構，也能暫時修改來做實驗。"},
      {head:["面板","用途"], rows:[
        ["Elements","看 HTML 結構，點兩下可以直接改文字"],
        ["Styles","在 Elements 旁邊，看到和修改選取元素的 CSS"],
        ["Console","看錯誤訊息、執行 JavaScript（Lv3 會常用）"],
        ["裝置切換","左上角的手機圖示，預覽網站在手機上的樣子"]
      ]},
      {tip:"最快的打開方式：在網頁上任何東西按 **右鍵 → 檢查**，開發者工具會打開，並直接跳到那個東西的 HTML。"},
      {tip:"在 DevTools 裡怎麼改都不會弄壞別人的網站，只是改了你自己畫面上的樣子，重新整理就恢復。放心玩。"},
      {p:"挑戰：打開任何新聞網站，找到最大的標題，看看它是不是用 `<h1>`。再試著在 Styles 裡把它的 `color` 改掉。"}
    ],
    quiz:[
      {q:"想看某個標題用了什麼標籤，要用哪個面板？", o:["Console","Network","Elements","Application"], a:2, why:"Elements 面板顯示整份 HTML 結構。"},
      {q:"在 DevTools 改了別人網站的文字，會怎樣？", o:["所有人都會看到","只有你的畫面暫時改變，重新整理就恢復","網站會壞掉","帳號會被封鎖"], a:1, why:"修改只發生在你的瀏覽器裡。"}
    ],
    cards:[
      {k:"DevTools", m:"開發者工具，F12 或 Cmd+Option+I 打開"},
      {k:"Elements 面板", m:"查看與暫時修改 HTML 和 CSS"}
    ]
  },
  h3:{
    intro:"語意標籤用名字說明區塊的用途，讓人和機器都看得懂網頁結構。",
    blocks:[
      {p:"語意（semantics）就是「意思」。只看到 `<div>`，不知道它是什麼；看到 `<footer>`，就知道這是頁尾。搜尋引擎、螢幕閱讀器，還有三個月後的你，都會感謝這些清楚的名字。"},
      {head:["標籤","用途"], rows:[
        ["`<header>`","頁首：Logo、網站名稱、導覽列"],
        ["`<nav>`","導覽連結"],
        ["`<main>`","主要內容，一頁只有一個"],
        ["`<section>`","一個主題的區塊，通常有自己的標題"],
        ["`<article>`","可以獨立存在的內容，例如一篇文章"],
        ["`<footer>`","頁尾：版權、聯絡方式"],
        ["`<div>`","沒有任何意思的盒子，找不到合適的語意標籤時才用"]
      ]},
      {code:"<header>\n  <h1>小明的學習網站</h1>\n</header>\n<main>\n  <section>\n    <h2>關於我</h2>\n    <p>我正在學前端。</p>\n  </section>\n</main>\n<footer>\n  <p>© 2026 小明</p>\n</footer>", pv:true},
      {tip:"語意標籤預設看起來和 `<div>` 差不多，差別在「意思」，不在「外觀」。"}
    ],
    tr:{code:"<header>\n  <h1>我的網站</h1>\n</header>\n<main>\n  <section>\n    <h2>關於我</h2>\n    <p></p>\n  </section>\n</main>\n<footer>\n  <p></p>\n</footer>", note:"把空的 <p> 填上內容，再加一個 section 介紹你的興趣。"},
    quiz:[
      {q:"放網站主要內容、一頁只有一個的是？", o:["`<header>`","`<section>`","`<div>`","`<main>`"], a:3, why:"main 是頁面的主要內容區。"},
      {q:"什麼時候才用 `<div>`？", o:["永遠用 div 最好","找不到合適的語意標籤時","放標題的時候","放圖片的時候"], a:1, why:"div 沒有意思，是最後的選擇。"},
      {q:"語意標籤最主要的好處是？", o:["字比較大","讓人和機器都看得懂內容結構","載入比較快","會自動加上顏色"], a:1, why:"好處在可讀性、搜尋引擎和無障礙。"}
    ],
    cards:[
      {k:"<header> / <footer>", m:"頁首 / 頁尾"},
      {k:"<main>", m:"主要內容，一頁一個"},
      {k:"<section>", m:"一個主題的區塊，通常有標題"},
      {k:"<div>", m:"沒有意思的盒子，最後才用"}
    ]
  },
  h4:{
    intro:"表格用來呈現「有欄有列」的資料，例如時間表、價目表。",
    blocks:[
      {head:["標籤","意思"], rows:[
        ["`<table>`","整張表格"],
        ["`<tr>`","table row，一列（橫的）"],
        ["`<th>`","table header，表頭儲存格，預設粗體置中"],
        ["`<td>`","table data，一般儲存格"],
        ["`<thead>` / `<tbody>`","表頭區 / 內容區"]
      ]},
      {code:"<table border=\"1\">\n  <thead>\n    <tr><th>星期</th><th>學什麼</th><th>時間</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>一</td><td>HTML</td><td>30 分鐘</td></tr>\n    <tr><td>二</td><td>CSS</td><td>30 分鐘</td></tr>\n  </tbody>\n</table>", pv:true},
      {p:"表格是「一列一列」寫的：先寫 `<tr>`，再在裡面放一格一格的 `<td>`。"},
      {tip:"`border=\"1\"` 是舊寫法，只是讓你看得到格線；之後會改用 CSS 畫框線。也不要用表格來排整個網頁的版面。"}
    ],
    tr:{code:"<table border=\"1\">\n  <tr><th>星期</th><th>學什麼</th><th>時間</th></tr>\n  <tr><td>一</td><td>HTML</td><td>30 分鐘</td></tr>\n</table>", note:"加上星期二到星期五的列。"},
    quiz:[
      {q:"`<tr>` 代表？", o:["一欄","一列","一格","表頭"], a:1, why:"tr = table row，一列。"},
      {q:"表頭的儲存格要用？", o:["`<td>`","`<thead>`","`<th>`","`<head>`"], a:2, why:"th = table header，一格表頭。"},
      {q:"表格適合用來？", o:["排整個網頁的版面","呈現有欄有列的資料","放圖片","做導覽列"], a:1, why:"表格只用在表格資料，排版交給 CSS。"}
    ],
    cards:[
      {k:"<table> / <tr>", m:"整張表格 / 一列"},
      {k:"<th> / <td>", m:"表頭儲存格 / 一般儲存格"}
    ]
  },
  h5:{
    intro:"表單用來收集使用者輸入的資料：登入、搜尋、聯絡我們。",
    blocks:[
      {head:["標籤","意思"], rows:[
        ["`<form>`","整份表單"],
        ["`<label>`","欄位的名稱；用 `for` 對應到輸入框的 `id`"],
        ["`<input>`","輸入框，`type` 決定種類；空元素，沒有結束標籤"],
        ["`<button>`","按鈕"]
      ]},
      {head:["input 的 type","作用"], rows:[
        ["`text`","一般文字"],
        ["`email`","Email，送出時會檢查格式"],
        ["`password`","密碼，打字會變成圓點"],
        ["`checkbox`","勾選框"]
      ]},
      {code:"<form>\n  <label for=\"name\">姓名</label>\n  <input id=\"name\" type=\"text\">\n  <br>\n  <label for=\"mail\">Email</label>\n  <input id=\"mail\" type=\"email\">\n  <br>\n  <button type=\"submit\">送出</button>\n</form>", pv:true},
      {tip:"`label` 的 `for` 和 `input` 的 `id` 一樣時，點文字就會跳到輸入框，對使用者和螢幕閱讀器都很重要。試著點上面預覽裡的「姓名」。"},
      {p:"現在按送出還不會真的把資料送到哪裡，要學了 JavaScript 或後端才能處理。"}
    ],
    tr:{code:"<form>\n  <label for=\"name\">姓名</label>\n  <input id=\"name\" type=\"text\">\n  <br>\n  <button type=\"submit\">送出</button>\n</form>", note:"加一個 Email 欄位和一個密碼欄位，記得每個都要有 label。"},
    quiz:[
      {q:"讓 label 對應到 input，要怎麼寫？", o:["label 的 for 等於 input 的 id","放在同一行就好","用一樣的 class","寫在同一個 p 裡"], a:0, why:"for 和 id 的值一樣，兩者就連在一起。"},
      {q:"打字會變成圓點的 input type 是？", o:["`text`","`hidden`","`secret`","`password`"], a:3, why:"type=\"password\" 會遮住輸入的內容。"},
      {q:"`<input>` 有結束標籤嗎？", o:["有","沒有，它和 `<img>` 一樣是空元素"], a:1, why:"input 不包住內容，所以是空元素。"}
    ],
    cards:[
      {k:"<form>", m:"表單，包住所有輸入欄位"},
      {k:"<label for>", m:"欄位名稱，for 對應 input 的 id"},
      {k:"<input type>", m:"輸入框，type 決定種類：text、email、password…"}
    ]
  },
  h6:{
    intro:"Git 是專案的存檔系統，每次存檔都留下紀錄，隨時可以回到過去。",
    blocks:[
      {p:"寫程式時常常改壞東西。**Git** 是「版本控制」工具，像遊戲的存檔點：每存一次就留下一筆紀錄，改壞了可以回到之前的版本。"},
      {head:["名詞","意思"], rows:[
        ["repository（repo）","一個被 Git 管理的專案資料夾"],
        ["commit","一次存檔，並附上一句說明"],
        ["branch","分支：另一條平行的存檔線，可以安心實驗"],
        ["merge","把分支合併回主線"]
      ]},
      {p:"**Git** 是裝在你電腦上的工具；**GitHub** 是放 Git 專案的網站，像是程式碼的雲端硬碟，加上可以和別人協作的社群。"},
      {tip:"Learn Git Branching 用動畫畫出 commit 和 branch 的關係，比讀文字好懂很多。卡住時可以在指令框輸入 `hint` 看提示。"}
    ],
    quiz:[
      {q:"commit 最接近什麼？", o:["遊戲存檔","刪除檔案","上傳圖片","關閉專案"], a:0, why:"每個 commit 都是一個可以回去的存檔點。"},
      {q:"Git 和 GitHub 的關係是？", o:["同一個東西","Git 是版本控制工具，GitHub 是放 Git 專案的網站","GitHub 是 Git 的舊名","沒有關係"], a:1, why:"Git 在你的電腦上，GitHub 在網路上。"},
      {q:"想安心實驗新功能、不影響主線，可以開一個？", o:["commit","repo","branch","merge"], a:2, why:"branch 是平行的分支，實驗失敗也不影響主線。"}
    ],
    cards:[
      {k:"Git / GitHub", m:"版本控制工具 / 放 Git 專案的網站"},
      {k:"commit", m:"一次存檔，附上說明"},
      {k:"branch", m:"平行的分支，用來安心實驗"}
    ]
  },
  h7:{
    intro:"在公司，不會直接改 main。標準流程是：開分支 → 改檔案 → commit → push 分支 → 發 PR。",
    blocks:[
      {code:"git switch -c feature/button-size\n# …修改檔案…\ngit add .\ngit commit -m \"按鈕新增 sm 尺寸\"\ngit push -u origin feature/button-size"},
      {head:["指令","意思"], rows:[
        ["`git switch -c 名稱`","開一個新分支並切過去，名稱常用 `feature/做什麼`"],
        ["`git add .`","把改過的檔案放進「準備存檔」區，`.` 代表全部"],
        ["`git commit -m \"說明\"`","正式存檔，`-m` 後面寫這次改了什麼"],
        ["`git push -u origin 名稱`","把這個分支上傳到公司的 Git 平台；`-u` 只有第一次需要"]
      ]},
      {p:"push 完分支後，到公司的 Git 平台就能為這個分支開 **Pull Request（PR）**：請同事看過你的修改，沒問題才合併進 main。公司的 main 通常是 **受保護** 的，不能直接 push。"},
      {p:"這些指令要打在 **終端機** 裡（VS Code：終端機 → 新增終端機）。mentor 也建議可以用 Sourcetree 或 GitHub Desktop 這類圖形介面工具，用按的完成一樣的事。"},
      {tip:"commit 說明要寫「做了什麼」，例如「按鈕新增 sm 尺寸」，不要只寫「update」。同事審 PR 時，第一眼看的就是這些說明。"}
    ],
    quiz:[
      {q:"在公司要修改 DS 元件，第一步應該？", o:["直接在 main 上改","開一個 feature 分支","先 git push","刪掉 main"], a:1, why:"所有修改都在自己的分支上做，再透過 PR 合併。"},
      {q:"`git push -u origin feature/x` 做了什麼？", o:["合併進 main","把 feature/x 分支上傳到遠端","刪除分支","建立新的 repo"], a:1, why:"push 是上傳，上傳的是你指定的分支。"},
      {q:"哪一個是好的 commit 說明？", o:["update","aaa","按鈕新增 sm 尺寸","改了"], a:2, why:"好的說明清楚寫出這次做了什麼。"}
    ],
    cards:[
      {k:"feature 分支", m:"為一個修改開的分支，例如 feature/button-size"},
      {k:"git push -u origin 分支", m:"把分支上傳到遠端，第一次要加 -u"},
      {k:"受保護的 main", m:"不能直接 push，只能透過 PR 合併"},
      {k:"Pull Request（PR）", m:"請同事審查，通過後把分支合併進 main"}
    ]
  },
  h8:{
    intro:"綜合練習：把這一關學過的標籤組合成一頁完整的作品。",
    blocks:[
      {p:"這是 Boss 戰前的暖身：標題、段落、圖片、連結、清單、表單全部用上。寫的時候對照你的知識圖鑑，想多練的話，freeCodeCamp 的貓咪相簿練習也是很好的延伸。"},
      {tip:"卡住時先自己試三次，再看提示（Hint）或論壇。直接看答案會讓你以為自己會了。"},
      {p:"練習時對照你的知識圖鑑：遇到學過的標籤，回想它的意思；遇到沒學過的，查 MDN 再加進自己的筆記。"}
    ],
    quiz:[
      {q:"練習卡住時，最好的做法是？", o:["直接看答案","先自己試幾次，再看提示","放棄這一題","跳過全部練習"], a:1, why:"自己卡過再看提示，記得最牢。"}
    ],
    cards:[]
  }
};
