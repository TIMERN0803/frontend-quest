/* Lv2 版面花園的課程內容：盒模型、Flexbox、Grid、響應式設計、CSS 變數。要在 state.js 之前載入。 */
"use strict";

LESSONS.c1 = {
  intro:"每個元素都是一個盒子。盒模型說明這個盒子由內到外有四層。",
  blocks:[
    {h:"由內到外的四層"},
    {head:["層","意思"], rows:[
      ["content","內容：文字或圖片本身"],
      ["padding","內距：內容和邊框之間的空間，背景色會延伸到這裡"],
      ["border","邊框"],
      ["margin","外距：盒子和其他元素之間的距離，永遠是透明的"]
    ]},
    {code:"<style>\n  .box {\n    background: #fef3c7;\n    padding: 24px;\n    border: 4px solid #0c7c71;\n    margin: 16px;\n  }\n</style>\n<div class=\"box\">我是一個盒子</div>\n<div class=\"box\">我是另一個盒子</div>", pv:true},
    {p:"可以想像一幅裱框的畫：畫本身是 content，畫和框之間的留白是 padding，畫框是 border，牆上兩幅畫之間的距離是 margin。"},
    {h:"寬度怎麼算？"},
    {p:"預設情況下，`width` 只算內容的寬度，padding 和 border 會再往外加。寫 `width: 300px; padding: 20px; border: 2px solid` 的盒子，實際寬度是 300 + 20×2 + 2×2 = **344px**。"},
    {p:"加上 `box-sizing: border-box` 後，`width` 會把 padding 和 border 算進去，寫 300px 就真的是 300px。很多網站一開始就會幫所有元素加上這一行："},
    {code:"* {\n  box-sizing: border-box;\n}"},
    {h:"四個方向分開設定"},
    {head:["寫法","意思"], rows:[
      ["`padding: 10px`","四邊都是 10px"],
      ["`padding: 10px 20px`","上下 10px、左右 20px"],
      ["`padding: 5px 10px 15px 20px`","上、右、下、左，順時針"],
      ["`margin-top: 8px`","只設定上方"]
    ]},
    {tip:"在開發者工具的 Elements → Styles 最下面，有一張彩色的盒模型圖。滑過去就能看到每一層的大小。"}
  ],
  tr:{code:"<style>\n  .card {\n    background: #d7efeb;\n    padding: 16px;\n    border: 3px solid #0c7c71;\n    margin: 12px;\n  }\n</style>\n<div class=\"card\">卡片 A</div>\n<div class=\"card\">卡片 B</div>", note:"改改看 padding 和 margin 的數字，觀察盒子和盒子之間怎麼變。"},
  quiz:[
    {q:"內容和邊框之間的空間叫做？", o:["margin","padding","border","content"], a:1, why:"padding 是內距，在邊框裡面。"},
    {q:"想拉開兩個盒子之間的距離，要用？", o:["padding","border","margin","width"], a:2, why:"margin 是外距，在邊框外面。"},
    {q:"`box-sizing: border-box` 的作用是？", o:["幫盒子加上邊框","讓 width 包含 padding 和 border","讓盒子置中","移除 margin"], a:1, why:"這樣寫多寬就是多寬，排版比較好算。"},
    {q:"`padding: 10px 20px` 代表？", o:["上下 10px、左右 20px","上 10px、下 20px","左右 10px、上下 20px","四邊都是 15px"], a:0, why:"兩個值時，第一個是上下，第二個是左右。"}
  ],
  cards:[
    {k:"盒模型", m:"由內到外：content → padding → border → margin"},
    {k:"padding", m:"內距，內容和邊框之間的空間"},
    {k:"margin", m:"外距，盒子和其他元素之間的距離"},
    {k:"box-sizing: border-box", m:"讓 width 包含 padding 和 border"}
  ]
};

LESSONS.c2 = {
  intro:"Flexbox 讓一排東西輕鬆排好：左右分開、置中、平均分配。",
  blocks:[
    {p:"對一個容器寫 `display: flex`，它裡面的 **直接子元素** 就會排成一排。容器叫 flex container，裡面的元素叫 flex item。"},
    {code:"<style>\n  .row { display: flex; gap: 8px; background: #e0f2f1; padding: 8px; }\n  .row div { background: #0c7c71; color: white; padding: 8px 12px; }\n</style>\n<div class=\"row\">\n  <div>A</div>\n  <div>B</div>\n  <div>C</div>\n</div>", pv:true},
    {h:"最常用的屬性（寫在容器上）"},
    {head:["屬性","作用"], rows:[
      ["`display: flex`","讓子元素排成一排"],
      ["`flex-direction`","`row` 橫排（預設），`column` 直排"],
      ["`justify-content`","主軸（橫排時就是左右）怎麼分配：`flex-start`、`center`、`space-between`"],
      ["`align-items`","交錯軸（橫排時就是上下）怎麼對齊：`center`、`stretch`"],
      ["`gap`","項目之間的間距"],
      ["`flex-wrap: wrap`","一排放不下時換行"]
    ]},
    {h:"最常見的例子：導覽列"},
    {code:"<style>\n  .nav { display: flex; justify-content: space-between; align-items: center;\n         background: #15202b; color: white; padding: 10px 16px; }\n  .links { display: flex; gap: 16px; list-style: none; margin: 0; padding: 0; }\n</style>\n<nav class=\"nav\">\n  <b>小明</b>\n  <ul class=\"links\"><li>首頁</li><li>作品</li><li>聯絡</li></ul>\n</nav>", pv:true},
    {p:"容器用 `space-between` 把 Logo 推到左邊、連結推到右邊，`align-items: center` 讓它們上下置中。連結清單本身也是一個 flex 容器，用 `gap` 拉開距離。"},
    {tip:"記法：`justify-content` 管排列的方向（主軸），`align-items` 管垂直的方向（交錯軸）。把 `flex-direction` 改成 `column` 時，兩者負責的方向會互換。"}
  ],
  tr:{code:"<style>\n  .row { display: flex; justify-content: flex-start; gap: 8px; background: #e0f2f1; padding: 8px; }\n  .row div { background: #0c7c71; color: white; padding: 8px 12px; }\n</style>\n<div class=\"row\">\n  <div>A</div>\n  <div>B</div>\n  <div>C</div>\n</div>", note:"試試把 justify-content 改成 center 或 space-between，再把 gap 改大。"},
  quiz:[
    {q:"要讓子元素排成一排，`display: flex` 寫在哪裡？", o:["每個子元素上","容器（父元素）上","body 上","寫在哪裡都一樣"], a:1, why:"flex 寫在容器上，裡面的直接子元素才會排成一排。"},
    {q:"想讓 Logo 在左、連結在右，`justify-content` 要用？", o:["`center`","`flex-start`","`space-between`","`stretch`"], a:2, why:"space-between 把空間平均分到項目「之間」，頭尾貼齊兩邊。"},
    {q:"橫排時讓項目上下置中，要用？", o:["`justify-content: center`","`align-items: center`","`text-align: center`","`vertical-align: middle`"], a:1, why:"橫排時，上下方向是交錯軸，由 align-items 負責。"},
    {q:"項目之間要留距離，最簡單的寫法是？", o:["`gap`","`padding`","`border`","`flex-wrap`"], a:0, why:"gap 只會加在項目之間，頭尾不會多出空白。"}
  ],
  cards:[
    {k:"display: flex", m:"寫在容器上，讓子元素排成一排"},
    {k:"justify-content", m:"主軸方向怎麼分配，例如 space-between"},
    {k:"align-items", m:"交錯軸方向怎麼對齊，例如 center"},
    {k:"gap", m:"項目之間的間距"}
  ]
};

LESSONS.c3 = {
  intro:"Grid 是二維排版：同時控制欄和列，最適合相簿和卡片牆。",
  blocks:[
    {p:"Flexbox 擅長排「一排」，Grid 擅長排「一整面」。容器寫 `display: grid`，再用 `grid-template-columns` 決定要幾欄、每欄多寬。"},
    {code:"<style>\n  .g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }\n  .g div { background: #a98bff; color: white; padding: 16px; text-align: center; }\n</style>\n<div class=\"g\">\n  <div>1</div><div>2</div><div>3</div>\n  <div>4</div><div>5</div><div>6</div>\n</div>", pv:true},
    {head:["寫法","意思"], rows:[
      ["`grid-template-columns: 200px 1fr`","第一欄 200px，第二欄吃掉剩下的空間"],
      ["`1fr`","一份剩餘空間（fr 是 fraction，分數）"],
      ["`repeat(3, 1fr)`","重複 3 次，等於 `1fr 1fr 1fr`"],
      ["`gap: 12px`","格子之間的間距"],
      ["`grid-column: span 2`","寫在格子上：這一格橫跨 2 欄"]
    ]},
    {code:"<style>\n  .g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }\n  .g div { background: #a98bff; color: white; padding: 16px; text-align: center; }\n  .g .big { grid-column: span 2; background: #6c4fd1; }\n</style>\n<div class=\"g\">\n  <div class=\"big\">大照片</div><div>2</div>\n  <div>3</div><div>4</div><div>5</div>\n</div>", pv:true},
    {tip:"一個網頁常常兩個一起用：整體版面和卡片牆用 Grid，導覽列這種一排的東西用 Flexbox。"}
  ],
  tr:{code:"<style>\n  .g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }\n  .g div { background: #a98bff; color: white; padding: 16px; text-align: center; }\n</style>\n<div class=\"g\">\n  <div>1</div><div>2</div><div>3</div>\n  <div>4</div><div>5</div><div>6</div>\n</div>", note:"把 repeat(3, 1fr) 改成 4 欄或 2 欄看看，也試試給某一格加上 grid-column: span 2。"},
  quiz:[
    {q:"`1fr` 是什麼意思？", o:["1 像素","一份剩餘空間","一個字的寬度","100%"], a:1, why:"fr 會把剩下的空間按比例分配。"},
    {q:"`repeat(4, 1fr)` 會產生幾欄？", o:["1 欄","4 欄","5 欄","不一定"], a:1, why:"等於 1fr 1fr 1fr 1fr。"},
    {q:"讓一格橫跨兩欄，要寫？", o:["`grid-column: span 2`","`width: 200%`","`colspan=\"2\"`","`flex: 2`"], a:0, why:"colspan 是表格用的，Grid 用 grid-column。"},
    {q:"哪一個最適合用 Grid？", o:["相簿和卡片牆","單行的導覽列","一段文字","按鈕裡的小圖示"], a:0, why:"有欄有列的二維排版最適合 Grid。"}
  ],
  cards:[
    {k:"display: grid", m:"二維排版，同時控制欄和列"},
    {k:"grid-template-columns", m:"決定欄數和每欄寬度，例如 repeat(3, 1fr)"},
    {k:"fr", m:"一份剩餘空間"},
    {k:"grid-column: span 2", m:"這一格橫跨 2 欄"}
  ]
};

LESSONS.c4 = {
  intro:"響應式設計：同一個網頁，在電腦和手機上都好看。",
  blocks:[
    {p:"手機螢幕窄，電腦螢幕寬。**響應式設計**（Responsive Web Design，簡稱 RWD）的做法是：用同一份 HTML，再用 CSS 依照螢幕寬度調整版面。"},
    {h:"第一步：viewport 設定"},
    {code:"<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"},
    {p:"這一行放在 `<head>` 裡。少了它，手機會假裝自己是寬螢幕，把整頁縮得很小。"},
    {h:"第二步：media query"},
    {code:".cards { display: flex; gap: 12px; }\n\n@media (max-width: 600px) {\n  .cards { flex-direction: column; }\n}"},
    {p:"意思是：螢幕寬度 **600px 以下** 時，大括號裡的規則才會生效。所以電腦上卡片橫排，手機上變成直排。"},
    {head:["寫法","意思"], rows:[
      ["`@media (max-width: 600px)`","寬度 ≤ 600px 時生效：先寫電腦版，再補手機版"],
      ["`@media (min-width: 600px)`","寬度 ≥ 600px 時生效：先寫手機版，再補電腦版，這種做法叫 mobile-first"]
    ]},
    {h:"其他好習慣"},
    {head:["寫法","為什麼"], rows:[
      ["`img { max-width: 100%; }`","圖片不會撐破版面"],
      ["用 `%`、`fr` 代替固定的 px 寬度","寬度會跟著螢幕變"],
      ["`flex-wrap: wrap`","一排放不下時自動換行"]
    ]},
    {tip:"練功場的預覽可以切換「電腦 960px」和「手機 375px」，不用縮放視窗就能看到兩種版面。開發者工具左上角的手機圖示也能做到一樣的事。"}
  ],
  quiz:[
    {q:"`@media (max-width: 600px)` 什麼時候生效？", o:["寬度大於 600px 時","寬度小於等於 600px 時","永遠都生效","只在電腦上"], a:1, why:"max-width 是「最大寬度」，寬度不超過 600px 時才生效。"},
    {q:"viewport 的 `<meta>` 要放在哪裡？", o:["`<body>` 裡","`<head>` 裡","CSS 裡","`<footer>` 裡"], a:1, why:"meta 是給瀏覽器的設定，放在 head。"},
    {q:"哪一個可以讓圖片不撐破版面？", o:["`img { max-width: 100%; }`","`img { width: 1000px; }`","`img { display: none; }`","`img { float: left; }`"], a:0, why:"最多只會跟容器一樣寬。"},
    {q:"mobile-first 是先寫哪一個版本？", o:["電腦版","手機版","平板版","列印版"], a:1, why:"先寫手機版，再用 min-width 幫大螢幕加規則。"}
  ],
  cards:[
    {k:"RWD 響應式設計", m:"同一份 HTML，用 CSS 依螢幕寬度調整版面"},
    {k:"viewport meta", m:"放在 head，讓手機用真實寬度顯示"},
    {k:"@media (max-width: 600px)", m:"寬度 600px 以下才生效的規則"},
    {k:"img { max-width: 100% }", m:"圖片不會撐破版面"}
  ]
};

LESSONS.c5 = {
  intro:"CSS 變數：把重複的值取一個名字，改一個地方，全站一起改。",
  blocks:[
    {p:"同一個主色寫在十個地方，要換顏色就得改十次，還很容易漏掉。CSS 變數讓你把值存起來，到處引用。"},
    {code:"<style>\n  :root {\n    --main-color: #0c7c71;\n    --radius: 8px;\n  }\n  h2 { color: var(--main-color); }\n  .btn { background: var(--main-color); color: white;\n         border-radius: var(--radius); padding: 8px 14px; display: inline-block; }\n</style>\n<h2>我的作品集</h2>\n<span class=\"btn\">聯絡我</span>", pv:true},
    {head:["寫法","意思"], rows:[
      ["`:root`","整份文件的最上層，全站共用的變數通常定義在這裡"],
      ["`--main-color: #0c7c71;`","定義變數，名稱一定要用兩條橫線開頭"],
      ["`var(--main-color)`","使用變數"],
      ["`var(--gap, 8px)`","第二個值是備用值：變數不存在時才使用"]
    ]},
    {tip:"網站通常會把顏色、字體、間距都做成變數，這就是「設計系統」的起點。這個學習網站的 `css/style.css` 最上面也是這樣寫的，可以去看看。"}
  ],
  tr:{code:"<style>\n  :root { --main-color: #0c7c71; }\n  h2 { color: var(--main-color); }\n  .btn { background: var(--main-color); color: white; padding: 8px 14px; display: inline-block; }\n</style>\n<h2>我的作品集</h2>\n<span class=\"btn\">聯絡我</span>", note:"把 --main-color 換成別的顏色，看標題和按鈕一起變。"},
  quiz:[
    {q:"CSS 變數的名稱要用什麼開頭？", o:["`$`","`--`","`@`","`#`"], a:1, why:"例如 --main-color。"},
    {q:"使用變數的寫法是？", o:["`var(--main-color)`","`$main-color`","`--main-color()`","`use(--main-color)`"], a:0, why:"用 var() 把變數包起來。"},
    {q:"全站共用的變數通常定義在哪裡？", o:["`:root`","`.card`","`@media`","`h1`"], a:0, why:":root 是最上層，裡面的變數整頁都用得到。"}
  ],
  cards:[
    {k:"--變數名稱", m:"定義 CSS 變數，例如 --main-color: #0c7c71;"},
    {k:"var()", m:"使用變數，例如 color: var(--main-color);"},
    {k:":root", m:"文件最上層，放全站共用的變數"}
  ]
};


/* ---------- 新的學習計畫：Cascade 與 Specificity、Design Token 分層 ---------- */
LESSONS.c8 = {
  intro:"同一個元素被好幾條 CSS 規則同時選到時，瀏覽器要決定聽誰的。搞懂這件事，你就知道「為什麼我改了顏色卻沒變」。",
  blocks:[
    {p:"CSS 的全名是 Cascading Style Sheets，**Cascade**（層疊）就是「好幾條規則疊在一起時，誰贏」的規則。瀏覽器依序比兩件事："},
    {head:["先比","白話","例子"], rows:[
      ["1. 權重（Specificity）","選擇器越「精準」，越優先","`#title` > `.note` > `p`"],
      ["2. 順序","權重一樣時，寫在後面的贏","兩條 `.tag`，後面那條贏"]
    ]},
    {h:"權重怎麼算：數三種東西"},
    {p:"把選擇器裡的 id、class（含 `:hover`、`[data-state]` 這種屬性）、標籤各數一次，寫成 (id, class, 標籤)。從左邊開始比，大的贏。"},
    {head:["選擇器","權重","說明"], rows:[
      ["`button`","(0,0,1)","一個標籤"],
      ["`.btn`","(0,1,0)","一個 class"],
      ["`.toolbar button`","(0,1,1)","一個 class 加一個標籤，比 `.btn` 高"],
      ["`.toolbar .btn`","(0,2,0)","兩個 class，又更高"],
      ["`#save`","(1,0,0)","一個 id，比任何數量的 class 都高"]
    ]},
    {code:"<style>\n  .toolbar button { background: #94a3b8; }  /* (0,1,1) 贏 */\n  .btn { background: #0c7c71; color: white; }  /* (0,1,0) 輸 */\n</style>\n<div class=\"toolbar\"><button class=\"btn\">儲存</button></div>", pv:true},
    {h:"為什麼 DS 和 Tailwind 要在意這個"},
    {p:"Tailwind 的 class 幾乎都是 (0,1,0)，權重都一樣，所以誰贏要看 CSS 產生的順序。如果有人寫了一條權重更高的舊規則（例如 `.page button`），你的 `bg-primary` 就會蓋不過去。所以 DS 的元件會盡量只用一個 class 的選擇器，讓大家的權重一樣低。"},
    {tip:"看到「改了沒效果」時，打開開發者工具的 Styles 面板：被劃掉的那條就是輸掉的規則，最上面沒劃掉的是贏的。盡量不要用 `!important` 硬蓋，它會讓下一個人更難改。"}
  ],
  tr:{code:"<style>\n  .card p { color: #64748b; }\n  .highlight { color: #dc2626; }\n</style>\n<div class=\"card\">\n  <p class=\"highlight\">這段是紅色還是灰色？</p>\n</div>", note:"`.card p` 是 (0,1,1)，`.highlight` 是 (0,1,0)，所以灰色贏。試著把 `.highlight` 改成 `.card .highlight`，看看紅色會不會贏。"},
  quiz:[
    {q:"`.toolbar button` 和 `.btn` 同時選到一個按鈕，誰贏？", o:["`.btn`，因為比較短","`.toolbar button`，因為權重比較高","寫在後面的那條","兩個顏色混在一起"], a:1, why:"(0,1,1) 比 (0,1,0) 高，權重高的先贏，不用看順序。"},
    {q:"兩條規則都是 `.tag`，一條寫灰色、一條寫紅色，結果是？", o:["寫在後面的贏","寫在前面的贏","灰色","都不生效"], a:0, why:"權重一樣時，看順序，後面的贏。"},
    {q:"改了樣式卻沒效果，第一步最好做什麼？", o:["加 `!important`","用開發者工具看哪條規則被劃掉","刪掉所有 CSS","換一個顏色"], a:1, why:"先找出是誰贏了，再決定怎麼改。"}
  ],
  cards:[
    {k:"Cascade 層疊", m:"多條規則選到同一個元素時，決定誰贏的規則"},
    {k:"Specificity 權重", m:"數 (id, class, 標籤)，從左邊開始比，大的贏"},
    {k:"順序", m:"權重一樣時，寫在後面的贏"}
  ]
};

LESSONS.c9 = {
  intro:"token 不是一張色票表就結束。DS 會把 token 分層：先有「是什麼顏色」，再有「用在哪裡」。元件只認後者。",
  blocks:[
    {p:"在 c5 你學過 CSS 變數。設計系統的 token 就是一堆 CSS 變數，只是會分成兩層（有些 DS 還有第三層「元件層」）："},
    {head:["層","名字長怎樣","描述什麼","誰可以用"], rows:[
      ["primitive（色票層）","`--primitive-teal-600`","是什麼顏色","只給 semantic 層引用"],
      ["semantic（語意層）","`--color-action-primary`","用在哪裡","元件、頁面"]
    ]},
    {code:"<style>\n  :root {\n    /* primitive：是什麼 */\n    --primitive-teal-600: #0c7c71;\n    --primitive-white: #ffffff;\n    /* semantic：用在哪裡，指到 primitive */\n    --color-action-primary: var(--primitive-teal-600);\n    --color-on-action-primary: var(--primitive-white);\n  }\n  .btn { background: var(--color-action-primary); color: var(--color-on-action-primary); padding: 8px 16px; border: 0; border-radius: 6px; }\n</style>\n<button class=\"btn\">送出</button>", pv:true},
    {h:"為什麼要分層"},
    {p:"品牌換色時，只要把 `--color-action-primary` 改指到另一個色票，所有主要按鈕、連結一起變；`--primitive-teal-600` 本身不動，其他還在用藍綠色的地方也不會被誤傷。做深色模式也是一樣：換一組 semantic 的指向就好。"},
    {head:["Figma Variables","程式碼"], rows:[
      ["Primitives collection 裡的 `teal/600`","`--primitive-teal-600`"],
      ["Semantic collection 裡的 `action/primary`，值是 alias 到 `teal/600`","`--color-action-primary: var(--primitive-teal-600)`"],
      ["Light / Dark mode","同一個 semantic token，在不同 mode 指到不同 primitive"]
    ]},
    {tip:"讀公司 DS 的 token 檔時，先找「誰在引用誰」：值是 `var(--…)` 的就是 semantic，值是色碼的就是 primitive。元件裡如果直接出現 primitive 或色碼，通常就是可以回報的改進點。"}
  ],
  tr:{code:"<style>\n  :root {\n    --primitive-teal-600: #0c7c71;\n    --primitive-purple-600: #7c3aed;\n    --color-action-primary: var(--primitive-teal-600);\n  }\n  .btn { background: var(--color-action-primary); color: white; padding: 8px 16px; border: 0; border-radius: 6px; }\n  .link { color: var(--color-action-primary); margin-left: 12px; }\n</style>\n<button class=\"btn\">送出</button>\n<a class=\"link\">了解更多</a>", note:"把 `--color-action-primary` 改成 `var(--primitive-purple-600)`，按鈕和連結會一起變紫色。"},
  quiz:[
    {q:"`--primitive-teal-600` 和 `--color-action-primary`，元件應該用哪一個？", o:["`--primitive-teal-600`","`--color-action-primary`","兩個都可以","直接寫 #0c7c71"], a:1, why:"元件用描述「用在哪裡」的 semantic token。"},
    {q:"品牌主色要從藍綠色換成紫色，最好改哪裡？", o:["改 `--primitive-teal-600` 的值變成紫色","讓 `--color-action-primary` 指到紫色的 primitive","每個按鈕一個一個改","加 !important"], a:1, why:"改 semantic 的指向；色票本身還是名副其實的藍綠色。"},
    {q:"Figma 裡 semantic variable 的值是「alias 到另一個 variable」，在 CSS 裡長什麼樣？", o:["`var(--primitive-…)`","`#0c7c71`","`!important`","`@media`"], a:0, why:"alias 就是引用，CSS 用 var() 引用另一個變數。"}
  ],
  cards:[
    {k:"primitive token", m:"色票層：描述是什麼顏色，例如 --primitive-teal-600"},
    {k:"semantic token", m:"語意層：描述用在哪裡，例如 --color-action-primary，指到 primitive"},
    {k:"token 分層的好處", m:"換色或做深色模式時，只改 semantic 的指向"}
  ]
};
