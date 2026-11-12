/* Lv2 樣式花園的「一步步學」：盒模型、Flexbox、Grid、響應式設計、CSS 變數、網站上線。要在 guide.js 之後載入。 */
"use strict";

var BOX_BASE = "<style>\n  .box { background: #fef3c7; outline: 2px dashed #b1412c; /*PLAY*/ }\n  .wrap { background: #e8edf1; padding: 1px; }\n</style>\n<div class=\"wrap\"><div class=\"box\">我是盒子</div><div class=\"box\">我是另一個盒子</div></div>";

GUIDES.c1 = { title:"盒模型", steps:[
  { kind:"read", t:"每個元素都是一個盒子",
    say:"在瀏覽器眼中，畫面上每一個元素，不管是標題、段落還是圖片，都是一個 **長方形的盒子**。盒子由內到外有四層：",
    code:"<style>\n  .demo { margin: 20px; border: 6px solid #0c7c71;\n          padding: 20px; background: #fef3c7; }\n</style>\n<div style=\"background:#e8edf1;padding:1px\"><div class=\"demo\">content 內容</div></div>",
    pv:true,
    table:[["content","內容本身（米色的字）"],["padding","內距：內容和邊框之間，背景色會延伸到這裡"],["border","邊框（綠色的線）"],["margin","外距：邊框外面，和別人保持的距離（灰色區域）"]],
    th:["層","在哪裡"],
    like:"想像一幅裱框的畫掛在牆上：畫本身是 content，畫和框之間的白色留白是 padding，畫框是 border，跟旁邊那幅畫保持的距離是 margin。" },
  { kind:"play", t:"內距 padding",
    say:"按按看不同的 padding。注意背景色會跟著長大，因為 padding 在盒子的 **裡面**：",
    base:BOX_BASE,
    options:[{label:"padding: 0", css:"padding: 0;"},{label:"padding: 12px", css:"padding: 12px;"},{label:"padding: 32px", css:"padding: 32px;"}],
    ok:"padding 讓內容不要貼著邊緣，比較好讀。" },
  { kind:"play", t:"外距 margin",
    say:"再按按看 margin。這次背景色不會變大，變的是盒子和盒子之間的距離，因為 margin 在盒子的 **外面**：",
    base:BOX_BASE,
    options:[{label:"margin: 0", css:"margin: 0;"},{label:"margin: 12px", css:"margin: 12px;"},{label:"margin: 32px", css:"margin: 32px;"}],
    ok:"記法：padding 是自己穿的羽絨衣（自己變胖），margin 是跟別人保持的社交距離。" },
  { kind:"predict", t:"盒子到底多寬？",
    say:"這是盒模型最容易搞混的地方。看看這個盒子：",
    code:".box {\n  width: 200px;\n  padding: 20px;\n  border: 5px solid;\n}",
    q:"這個盒子實際占了多寬？", o:["200px","240px","250px","225px"], a:2, retry:"左右兩邊都有 padding，也都有 border。",
    ok:"預設情況下，width 只算內容。左右再各加 20px 的 padding 和 5px 的 border：200 + 20×2 + 5×2 = 250px。很反直覺，對吧？" },
  { kind:"play", t:"box-sizing：寫多寬就是多寬",
    say:"加上 `box-sizing: border-box`，width 就會把 padding 和 border 算進去。兩個盒子都寫了 `width: 200px`，按按看差別：",
    base:"<style>\n  .box { width: 200px; padding: 20px; border: 5px solid #0c7c71; background: #fef3c7; /*PLAY*/ }\n</style>\n<div style=\"width:200px;background:#b1412c;color:white;font-size:12px;padding:2px 4px;box-sizing:border-box\">↔ 這條紅線是 200px</div>\n<div class=\"box\">寫了 width: 200px</div>",
    options:[{label:"預設 content-box", css:"box-sizing: content-box;", note:"盒子比紅線寬，因為 padding 和 border 是額外加上去的。"},{label:"border-box", css:"box-sizing: border-box;", note:"盒子剛好跟紅線一樣寬。"}],
    ok:"所以很多網站一開始就寫 `* { box-sizing: border-box; }`，排版比較好算。" },
  { kind:"code", t:"自己調一個盒子",
    say:"最後換你。幫卡片加上內距和外距。",
    goal:"讓 `.card` 的內距是 `24px`、外距是 `16px`。",
    start:"<style>\n  .card {\n    background: #d7efeb;\n    border: 3px solid #0c7c71;\n  }\n</style>\n<div class=\"card\">卡片 A</div>\n<div class=\"card\">卡片 B</div>",
    answer:"<style>\n  .card {\n    background: #d7efeb;\n    border: 3px solid #0c7c71;\n    padding: 24px;\n    margin: 16px;\n  }\n</style>\n<div class=\"card\">卡片 A</div>\n<div class=\"card\">卡片 B</div>",
    hint:"在 `.card { }` 裡加兩行：`padding: 24px;` 和 `margin: 16px;`。",
    check:function(d, src, live){ var c = getComputedStyle(live.querySelector(".card")); return c.paddingTop === "24px" && c.paddingLeft === "24px" && (c.marginTop === "16px" || c.marginBottom === "16px"); },
    ok:"你已經會控制盒子的四層了。之後排版時，打開開發者工具看盒模型圖，就知道空白是 padding 還是 margin 造成的。" }
]};

var FLEX_ITEMS = "<div class=\"row\">\n  <div>A</div>\n  <div>B</div>\n  <div>C</div>\n</div>";
var FLEX_BASE = "<style>\n  .row { background: #e0f2f1; padding: 8px; /*PLAY*/ }\n  .row div { background: #0c7c71; color: white; padding: 8px 14px; }\n</style>\n" + FLEX_ITEMS;

GUIDES.c2 = { title:"Flexbox", steps:[
  { kind:"read", t:"Flexbox 是一個書架",
    say:"Flexbox 用來排「一排東西」：導覽列的連結、一排按鈕、一排卡片。",
    like:"想像一個書架：**書架** 是容器（container），**書** 是裡面的項目（item）。你只要對書架下指令：「書靠左」「書置中」「書平均分開」，書就會自己排好。重點是：**指令下給書架，不是下給書**。" },
  { kind:"play", t:"打開 flex",
    say:"三個 div 預設會一個疊一個（直排）。對容器寫 `display: flex`，看看會發生什麼事：",
    base:FLEX_BASE,
    options:[{label:"沒有 flex", css:"", note:"div 預設會占滿一整行，所以一個疊一個。"},{label:"display: flex", css:"display: flex;", note:"容器變成書架，裡面的項目排成一排。"}],
    ok:"只要一行 `display: flex`，項目就排成一排了。" },
  { kind:"play", t:"左右怎麼分配：justify-content",
    say:"書排成一排後，剩下的空間要怎麼分？用 `justify-content`。每一種都按按看：",
    base:FLEX_BASE,
    options:[
      {label:"flex-start", css:"display: flex; justify-content: flex-start;", note:"全部靠左（預設）。"},
      {label:"center", css:"display: flex; justify-content: center;", note:"全部擠在中間。"},
      {label:"flex-end", css:"display: flex; justify-content: flex-end;", note:"全部靠右。"},
      {label:"space-between", css:"display: flex; justify-content: space-between;", note:"頭尾貼齊兩邊，中間平均分開。導覽列最常用。"}
    ], ok:"justify-content 管的是「排列方向」上的空間，橫排時就是左右。" },
  { kind:"play", t:"上下怎麼對齊：align-items",
    say:"如果書架比書高，書要靠上、置中還是靠下？用 `align-items`：",
    base:"<style>\n  .row { background: #e0f2f1; padding: 8px; height: 120px; display: flex; gap: 8px; /*PLAY*/ }\n  .row div { background: #0c7c71; color: white; padding: 8px 14px; }\n</style>\n" + FLEX_ITEMS,
    options:[
      {label:"stretch", css:"align-items: stretch;", note:"預設：項目被拉長，填滿整個高度。"},
      {label:"flex-start", css:"align-items: flex-start;", note:"靠上。"},
      {label:"center", css:"align-items: center;", note:"上下置中。最常用。"},
      {label:"flex-end", css:"align-items: flex-end;", note:"靠下。"}
    ], ok:"記法：`justify-content` 管排列的方向，`align-items` 管另一個方向。" },
  { kind:"predict", t:"改成直排的話？",
    say:"`flex-direction: column` 會讓書架變成「直的」，項目從上往下排。這時候兩個屬性負責的方向會互換：",
    code:"<style>\n  .row { display: flex; flex-direction: column; justify-content: center;\n         height: 180px; background: #e0f2f1; }\n  .row div { background: #0c7c71; color: white; padding: 6px 12px; }\n</style>\n" + FLEX_ITEMS,
    q:"這時 `justify-content: center` 會讓項目怎樣？", o:["左右置中","上下置中","沒有任何效果"], a:1, retry:"直排時，排列的方向變成上下。",
    ok:"直排時，排列方向變成上下，所以 justify-content 管上下、align-items 管左右。只要記住「justify 跟著排列方向走」就不會亂。" },
  { kind:"code", t:"排一條導覽列",
    say:"用剛學的兩個屬性，排出最常見的導覽列：Logo 在左、連結在右，上下置中。",
    goal:"`.nav` 用 `display: flex`、`justify-content: space-between`、`align-items: center`。",
    start:"<style>\n  .nav {\n    background: #15202b; color: white; padding: 10px 16px;\n\n  }\n  .links { display: flex; gap: 16px; list-style: none; margin: 0; padding: 0; }\n</style>\n<nav class=\"nav\">\n  <b>小明的網站</b>\n  <ul class=\"links\"><li>首頁</li><li>作品</li><li>聯絡</li></ul>\n</nav>",
    answer:"<style>\n  .nav {\n    background: #15202b; color: white; padding: 10px 16px;\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n  }\n  .links { display: flex; gap: 16px; list-style: none; margin: 0; padding: 0; }\n</style>\n<nav class=\"nav\">\n  <b>小明的網站</b>\n  <ul class=\"links\"><li>首頁</li><li>作品</li><li>聯絡</li></ul>\n</nav>",
    hint:"三行都加在 `.nav { }` 裡面，那個空行就是留給你的。",
    check:function(d, src, live){ var c = getComputedStyle(live.querySelector(".nav")); return c.display === "flex" && c.justifyContent === "space-between" && c.alignItems === "center"; },
    ok:"這就是網站上最常見的導覽列寫法。注意 `.links` 本身也是一個 flex 書架：書架裡面還可以再放書架。" }
]};

var GRID_ITEMS = "<div class=\"g\">\n  <div>1</div><div>2</div><div>3</div>\n  <div>4</div><div>5</div><div>6</div>\n</div>";
GUIDES.c3 = { title:"Grid", steps:[
  { kind:"read", t:"Grid 是便當盒的格子",
    say:"Flexbox 排「一排」，Grid 排「一整面」：同時決定有幾欄、每欄多寬。",
    like:"Grid 像便當盒：先決定盒子分成幾格（欄和列），再把菜放進格子裡。菜會自動一格一格填進去，放滿一排就換下一排。" },
  { kind:"play", t:"決定欄數：grid-template-columns",
    say:"容器寫 `display: grid`，再用 `grid-template-columns` 決定欄數和寬度。按按看：",
    base:"<style>\n  .g { display: grid; gap: 8px; /*PLAY*/ }\n  .g div { background: #a98bff; color: white; padding: 14px; text-align: center; }\n</style>\n" + GRID_ITEMS,
    options:[
      {label:"1fr 1fr", css:"grid-template-columns: 1fr 1fr;", note:"兩欄，一樣寬。"},
      {label:"repeat(3, 1fr)", css:"grid-template-columns: repeat(3, 1fr);", note:"三欄。repeat(3, 1fr) 就是 1fr 1fr 1fr 的簡寫。"},
      {label:"1fr 2fr", css:"grid-template-columns: 1fr 2fr;", note:"兩欄，右邊是左邊的兩倍寬。"},
      {label:"100px 1fr", css:"grid-template-columns: 100px 1fr;", note:"左邊固定 100px，右邊吃掉剩下的空間。"}
    ], ok:"只改一行，同樣 6 個格子就能排出完全不同的版面。" },
  { kind:"predict", t:"fr 是什麼？",
    say:"`fr` 是 fraction（份）的意思，代表「剩下的空間分幾份」。",
    like:"像分披薩：`1fr 2fr` 就是把披薩切成 3 份，第一個人拿 1 份，第二個人拿 2 份。",
    code:".g {\n  width: 300px;\n  display: grid;\n  grid-template-columns: 1fr 2fr;\n}",
    q:"容器寬 300px，第一欄會是多寬？", o:["100px","150px","200px","300px"], a:0, retry:"總共 1 + 2 = 3 份，300 ÷ 3 = 每份多少？",
    ok:"總共 3 份，每份 100px。第一欄拿 1 份是 100px，第二欄拿 2 份是 200px。" },
  { kind:"play", t:"讓一格變大：span",
    say:"想讓某一格占好幾欄（像便當的主菜格比較大），對那一格寫 `grid-column: span 數字`：",
    base:"<style>\n  .g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }\n  .g div { background: #a98bff; color: white; padding: 14px; text-align: center; }\n  .g .big { background: #6c4fd1; /*PLAY*/ }\n</style>\n<div class=\"g\">\n  <div class=\"big\">主菜</div><div>2</div><div>3</div>\n  <div>4</div><div>5</div><div>6</div>\n</div>",
    options:[{label:"span 1", css:"grid-column: span 1;"},{label:"span 2", css:"grid-column: span 2;"},{label:"span 3", css:"grid-column: span 3;"}],
    ok:"其他格子會自動往後排，不用你一個一個安排。" },
  { kind:"code", t:"排一面相簿",
    say:"換你排一面 3 欄的相簿。",
    goal:"讓 `.g` 變成 3 欄的 Grid，格子之間的間距是 `10px`。",
    start:"<style>\n  .g {\n\n  }\n  .g div { background: #a98bff; color: white; padding: 14px; text-align: center; }\n</style>\n" + GRID_ITEMS,
    answer:"<style>\n  .g {\n    display: grid;\n    grid-template-columns: repeat(3, 1fr);\n    gap: 10px;\n  }\n  .g div { background: #a98bff; color: white; padding: 14px; text-align: center; }\n</style>\n" + GRID_ITEMS,
    hint:"三行：`display: grid;`、`grid-template-columns: repeat(3, 1fr);`、`gap: 10px;`。",
    check:function(d, src, live){ var c = getComputedStyle(live.querySelector(".g")); return c.display === "grid" && c.gridTemplateColumns.trim().split(/\s+/).length === 3 && c.columnGap === "10px"; },
    ok:"一個網頁常常兩個一起用：整體版面和卡片牆用 Grid，導覽列這種一排的東西用 Flexbox。" }
]};

var RWD_CODE = "<style>\n  .cards { display: flex; gap: 10px; }\n  .card { flex: 1; background: #d7efeb; padding: 14px; }\n  @media (max-width: 600px) {\n    .cards { flex-direction: column; }\n  }\n</style>\n<div class=\"cards\">\n  <div class=\"card\">HTML</div>\n  <div class=\"card\">CSS</div>\n  <div class=\"card\">JS</div>\n</div>";
GUIDES.c4 = { title:"響應式設計", steps:[
  { kind:"read", t:"一件衣服，不同身材都要合身",
    say:"同一個網頁，可能在 27 吋螢幕上看，也可能在手機上看。**響應式設計**（RWD）就是讓同一份網頁，自動配合螢幕寬度調整版面。",
    like:"像水倒進不同的杯子：倒進寬杯子就鋪開，倒進細長的杯子就變高。內容一樣，只是形狀跟著容器變。" },
  { kind:"read", t:"media query 就是「如果……就……」",
    say:"CSS 用 **media query** 來判斷螢幕寬度：",
    code:"@media (max-width: 600px) {\n  .cards { flex-direction: column; }\n}",
    like:"讀成一句話：「**如果** 螢幕寬度 **最多 600px**，**就** 讓卡片改成直排。」就像「如果下雨，就帶傘」。條件不成立的時候，大括號裡的規則就不會生效。" },
  { kind:"play", t:"同一份程式碼，兩種螢幕",
    say:"下面是同一份程式碼。按按看在不同寬度的螢幕上，畫面長什麼樣子：",
    options:[
      {label:"電腦 960px", code:RWD_CODE, width:960, note:"960 大於 600，條件不成立，卡片維持橫排。"},
      {label:"平板 700px", code:RWD_CODE, width:700, note:"700 還是大於 600，維持橫排。"},
      {label:"手機 375px", code:RWD_CODE, width:375, note:"375 沒有超過 600，條件成立，卡片變直排。"}
    ], ok:"程式碼一個字都沒改，版面卻跟著螢幕變了。這就是響應式。" },
  { kind:"predict", t:"考考你", say:"",
    code:"@media (max-width: 800px) {\n  h1 { font-size: 24px; }\n}",
    q:"在寬度 1000px 的螢幕上，h1 會變成 24px 嗎？", o:["會","不會"], a:1, retry:"max-width: 800px 是「最多 800px」。1000 有超過嗎？",
    ok:"max-width 是「最多」：螢幕寬度不超過 800px 才生效。1000px 超過了，所以不會。" },
  { kind:"read", t:"還有一行不能忘",
    say:"想讓手機用真實的寬度顯示網頁，`<head>` 裡一定要有這一行：",
    code:"<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">",
    like:"少了它，手機會假裝自己是一台電腦，用 980px 的寬度畫網頁再整個縮小，字就會小到看不清楚，你寫的 media query 也不會生效。" },
  { kind:"code", t:"自己寫一個 media query",
    say:"讓這三張卡片在手機上改成直排。",
    goal:"寫一個 `@media (max-width: 600px)`，在裡面讓 `.cards` 改成 `flex-direction: column`。",
    start:"<style>\n  .cards { display: flex; gap: 10px; }\n  .card { flex: 1; background: #d7efeb; padding: 14px; }\n\n</style>\n<div class=\"cards\">\n  <div class=\"card\">HTML</div>\n  <div class=\"card\">CSS</div>\n  <div class=\"card\">JS</div>\n</div>",
    answer:RWD_CODE,
    hint:"格式是 `@media (max-width: 600px) { .cards { flex-direction: column; } }`，注意有兩層大括號。",
    check:function(d, src, live, at){ return /@media/i.test(src) && sameRow(at(960).querySelectorAll(".card")) && stacked(at(375).querySelectorAll(".card")); },
    ok:"我在背後用 960px 和 375px 各排版了一次：電腦橫排、手機直排，兩個都對。" }
]};

GUIDES.c5 = { title:"CSS 變數", steps:[
  { kind:"read", t:"把值存起來，取一個名字",
    say:"網站的主色可能出現在標題、按鈕、外框……十幾個地方。要換顏色時，一個一個改很容易漏掉。**CSS 變數** 讓你把值存起來，取一個名字，到處使用。",
    like:"像手機通訊錄：你不會背朋友的電話號碼，而是存成「媽媽」。朋友換號碼時，只要改通訊錄裡的那一筆，所有地方打出去都會是新號碼。" },
  { kind:"read", t:"怎麼寫",
    say:"分成「定義」和「使用」兩步：",
    code:":root {\n  --main-color: #0c7c71;\n}\nh1 {\n  color: var(--main-color);\n}",
    parts:[["`:root { }`","整個網頁的最上層，放全站共用的變數"],["`--main-color: #0c7c71;`","定義：名字一定要用兩條橫線開頭"],["`var(--main-color)`","使用：用 var() 把名字包起來"]] },
  { kind:"play", t:"改一個地方，全部跟著變",
    say:"下面的標題、按鈕、外框都用了同一個變數。按按看，只改變數的值：",
    base:"<style>\n  :root { /*PLAY*/ }\n  h2 { color: var(--main-color); }\n  .btn { background: var(--main-color); color: white; padding: 8px 14px; display: inline-block; }\n  .box { border: 3px solid var(--main-color); padding: 10px; margin-top: 10px; }\n</style>\n<h2>我的作品集</h2>\n<span class=\"btn\">聯絡我</span>\n<div class=\"box\">最新作品</div>",
    options:[{label:"藍綠色", css:"--main-color: #0c7c71;"},{label:"番茄紅", css:"--main-color: tomato;"},{label:"皇家藍", css:"--main-color: royalblue;"},{label:"紫色", css:"--main-color: #8b5cf6;"}],
    ok:"三個地方只寫了一次顏色。這也是這個學習網站的做法：`css/style.css` 最上面就是一排變數。" },
  { kind:"predict", t:"考考你", say:"",
    q:"使用變數的正確寫法是？", o:["`color: --main-color;`","`color: var(--main-color);`","`color: $main-color;`","`color: var(main-color);`"], a:1, retry:"要用 var() 包起來，而且名字要有兩條橫線。",
    ok:"定義時寫 `--名字`，使用時寫 `var(--名字)`。" },
  { kind:"code", t:"自己改成變數",
    say:"這段 CSS 把同一個顏色寫了兩次。改成用變數。",
    goal:"在 `:root` 定義 `--main-color`，並讓 `h1` 和 `.btn` 都用 `var(--main-color)`。",
    start:"<style>\n  :root {\n\n  }\n  h1 { color: #0c7c71; }\n  .btn { background: #0c7c71; color: white; padding: 8px 14px; display: inline-block; }\n</style>\n<h1>我的作品集</h1>\n<span class=\"btn\">聯絡我</span>",
    answer:"<style>\n  :root {\n    --main-color: #0c7c71;\n  }\n  h1 { color: var(--main-color); }\n  .btn { background: var(--main-color); color: white; padding: 8px 14px; display: inline-block; }\n</style>\n<h1>我的作品集</h1>\n<span class=\"btn\">聯絡我</span>",
    hint:"先在 `:root { }` 裡寫 `--main-color: #0c7c71;`，再把下面兩個色碼都換成 `var(--main-color)`。",
    check:function(d){ var c = cssOf(d); return /:root\s*\{[^}]*--main-color\s*:/.test(c) && (c.match(/var\(\s*--main-color\s*\)/g) || []).length >= 2; },
    ok:"之後想換主色，只要改 `:root` 裡的那一行。" }
]};

GUIDES.c6 = { title:"網站上線", steps:[
  { kind:"read", t:"作品放在家裡，沒人看得到",
    say:"你寫的網頁目前只在自己的電腦或練功場裡。要讓別人用網址打開，就要把檔案放到一台 **一直開著、連上網路** 的電腦上，這台電腦叫做 **主機**（hosting）。",
    like:"像開店：作品放在家裡，只有你看得到。租一間店面（主機），再給客人一個地址（網址），大家就都能來逛。**GitHub Pages** 就是 GitHub 送你的免費店面。" },
  { kind:"read", t:"開店五步驟",
    say:"在 GitHub 上開店，照著這五步走：",
    table:[["1","把網站檔案 push 到 GitHub 的 repo，首頁要叫 `index.html`，放在最外層"],["2","免費帳號要把 repo 設成 Public（Settings → General 最下面）"],["3","Settings → Pages：Branch 選 `main`、資料夾選 `/ (root)`，按 Save"],["4","等 1～2 分鐘，Pages 頁面最上方會出現網址"],["5","之後每次 push，網站都會自動更新"]],
    th:["步驟","做什麼"] },
  { kind:"predict", t:"你的店面地址", say:"GitHub Pages 的網址有固定的格式。假設帳號是 xiaoming、repo 叫 portfolio：",
    q:"網址會是哪一個？", o:["`https://xiaoming.github.io/portfolio/`","`https://github.com/xiaoming/portfolio`","`https://portfolio.com`"], a:0, retry:"`github.com/...` 是 GitHub 上放程式碼的頁面，不是網站本身。",
    ok:"格式是 `https://帳號.github.io/repo名稱/`。第二個是放程式碼的倉庫頁面，第三個要另外花錢買網域。" },
  { kind:"predict", t:"店面要重新裝潢的話？", say:"",
    q:"網站上線後，你改了一個錯字。要怎麼讓線上的網站也更新？", o:["重新申請一次 Pages","add、commit、push，等一兩分鐘","刪掉 repo 重建","上線後就不能改了"], a:1, retry:"還記得 Git 每天重複的那三個指令嗎？",
    ok:"跟平常一樣存檔上傳就好，GitHub 會自動重新發布。" }
]};
