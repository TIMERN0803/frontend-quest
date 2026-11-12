/* Lv2 樣式花園的課程內容：盒模型、Flexbox、Grid、響應式設計、CSS 變數、網站上線。要在 state.js 之前載入。 */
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

LESSONS.c6 = {
  intro:"把網站放上網路，拿到一個可以分享給任何人的網址。",
  blocks:[
    {p:"目前你的網頁只在自己的電腦或練功場裡。要讓別人看到，要把檔案放到一台一直開著、連上網路的電腦上，這叫做 **主機**（hosting）。**GitHub Pages** 是 GitHub 提供的免費主機，可以把 repo 裡的檔案直接變成網站。"},
    {h:"用 GitHub Pages 發布的步驟"},
    {head:["步驟","做什麼"], rows:[
      ["1","把網站檔案 push 到 GitHub 的 repo。首頁的檔名要是 `index.html`，而且放在 repo 最外層"],
      ["2","免費帳號要把 repo 設成 Public（Settings → General 最下面的 Danger Zone）"],
      ["3","到 Settings → Pages，Branch 選 `main`、資料夾選 `/ (root)`，按 Save"],
      ["4","等 1～2 分鐘，Pages 頁面上方會出現網址"],
      ["5","之後每次 push，網站都會自動更新"]
    ]},
    {h:"網址長什麼樣子"},
    {code:"https://你的帳號.github.io/repo名稱/"},
    {p:"例如帳號是 xiaoming、repo 叫 portfolio，網址就是 `https://xiaoming.github.io/portfolio/`。網址裡的帳號一律是小寫。"},
    {tip:"網站打不開時，先檢查三件事：檔名是不是 `index.html`、是不是放在 repo 最外層、push 之後有沒有等一兩分鐘。"},
    {p:"還沒有自己的作品集也沒關係，可以先用這個學習網站的 repo 練習發布。"}
  ],
  quiz:[
    {q:"GitHub Pages 的首頁檔名要叫什麼？", o:["`home.html`","`index.html`","`main.html`","`start.html`"], a:1, why:"主機預設會找 index.html 當首頁。"},
    {q:"GitHub Pages 的網址格式是？", o:["`https://帳號.github.io/repo名稱/`","`https://github.com/帳號`","`https://repo名稱.com`","`http://localhost`"], a:0, why:"github.com/帳號 是你的 GitHub 個人頁，不是網站。"},
    {q:"改了網站內容後，怎麼更新線上的網站？", o:["重新申請一次 Pages","再 push 一次，等一兩分鐘","刪掉 repo 重建","上線後就不能改了"], a:1, why:"每次 push 都會自動重新發布。"}
  ],
  cards:[
    {k:"主機 hosting", m:"一直開著、連上網路，放網站檔案的電腦"},
    {k:"GitHub Pages", m:"GitHub 的免費主機，repo 直接變網站"},
    {k:"index.html", m:"網站的首頁檔名，放在最外層"}
  ]
};
