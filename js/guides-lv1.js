/* Lv1 標籤森林的「一步步學」：文件骨架、開發者工具、語意標籤、表格、表單、Git、Push、綜合練習。要在 guide.js 之後載入。 */
"use strict";

GUIDES.h1 = { title:"HTML 文件骨架", steps:[
  { kind:"read", t:"一份完整的網頁，像一封正式的信",
    say:"之前在練功場只寫了「畫面上的內容」。一份真正的 HTML 檔案，外面還有一層固定的骨架。",
    like:"一封正式的信有 **信封** 和 **信紙**。信封上的資訊（收件人、郵票）是給郵差看的；信紙上的內容才是給收件人看的。HTML 也一樣：`<head>` 是信封，給瀏覽器看；`<body>` 是信紙，給使用者看。",
    code:"<!DOCTYPE html>\n<html lang=\"zh-Hant\">\n  <head>\n    <meta charset=\"UTF-8\">\n    <title>我的網站</title>\n  </head>\n  <body>\n    <h1>Hello!</h1>\n  </body>\n</html>" },
  { kind:"read", t:"一行一行看",
    say:"每一行都有固定的用途，不用背，知道它們在做什麼就好：",
    table:[["`<!DOCTYPE html>`","第一行：跟瀏覽器說「這是 HTML 文件」"],["`<html lang=\"zh-Hant\">`","最外層的大盒子，lang 說明內容是繁體中文"],["`<head>`","信封：給瀏覽器的設定，不會出現在畫面上"],["`<meta charset=\"UTF-8\">`","文字編碼；少了它，中文可能變成亂碼"],["`<title>`","瀏覽器分頁上的名字"],["`<body>`","信紙：畫面上看得到的東西都放這裡"]],
    th:["這一行","在做什麼"] },
  { kind:"predict", t:"title 會出現在哪裡？", say:"",
    q:"`<title>我的網站</title>` 的文字，會出現在哪裡？", o:["頁面最上方的大標題","瀏覽器分頁上","頁面最下方","不會出現在任何地方"], a:1, retry:"title 寫在 head（信封）裡，不在畫面上。",
    ok:"title 是分頁上的名字。畫面上的大標題要用 body 裡的 `<h1>`。" },
  { kind:"code", t:"自己寫一份骨架",
    say:"不看上面的範例，試著寫出一份完整的骨架。卡住了可以按「給我提示」。",
    goal:"寫出 `<!DOCTYPE html>`、`<html>`、`<head>`（裡面有 `<meta charset>` 和 `<title>`）、`<body>`（裡面有一個 `<h1>`）。",
    start:"", answer:"<!DOCTYPE html>\n<html lang=\"zh-Hant\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>我的網站</title>\n</head>\n<body>\n  <h1>Hello!</h1>\n</body>\n</html>",
    hint:"順序是：DOCTYPE → html → head（meta、title）→ body（h1）→ 把 body、html 關起來。",
    check:function(d, src){ return /<!doctype html>/i.test(src) && /<html[^>]*>/i.test(src) && /<head\s*>/i.test(src) && /<meta[^>]*charset/i.test(src) && /<title>\s*[^<\s][^<]*<\/title>/i.test(src) && /<body[^>]*>/i.test(src) && hasText(d.querySelector("body h1")); },
    ok:"完成了！之後在 VS Code 裡，新的 .html 檔案輸入 `!` 再按 Tab，就會自動產生這整段骨架。" }
]};

GUIDES.h2 = { title:"開發者工具", steps:[
  { kind:"read", t:"網頁的 X 光機",
    say:"每個網站送到你瀏覽器的 HTML 和 CSS 都是公開的。**開發者工具**（DevTools）能讓你看到網頁背後的結構。",
    like:"就像醫院的 X 光機：從外面只看到人，照了 X 光才看得到骨頭怎麼排。打開開發者工具，就能看到網頁的「骨架」（HTML）和「裝潢」（CSS）。",
    after:"打開方式：在電腦上按 **F12**，Mac 按 **Cmd + Option + I**。手機沒有這個功能，請用電腦試。" },
  { kind:"read", t:"Elements 面板是一棵家族樹",
    say:"打開後最常用的是 **Elements** 面板。它把網頁顯示成一層一層的結構，誰在誰裡面，一看就知道。就像下面這樣：",
    scene:"<header>\n  <h1>我的網站</h1>\n</header>\n<main>\n  <p>一段文字</p>\n  <ul>\n    <li>項目</li>\n  </ul>\n</main>",
    like:"像家族樹：main 是爸媽，裡面的 p 和 ul 是小孩，li 是孫子。點左邊的小三角形，就能展開或收起一層。" },
  { kind:"read", t:"兩個最好用的功能",
    say:"記住這兩個就夠用了：",
    table:[["左上角的箭頭（選取工具）","點畫面上任何東西，Elements 會自動跳到它的 HTML"],["右邊的 Styles","看到這個元素用了哪些 CSS，還可以直接改數字試試看"]],
    th:["功能","可以做什麼"] },
  { kind:"predict", t:"會不會弄壞別人的網站？", say:"",
    q:"你在開發者工具裡把新聞網站的標題改成「我好帥」，會發生什麼事？", o:["所有人都會看到","只有你的畫面變了，重新整理就恢復","網站會壞掉","帳號會被封鎖"], a:1, retry:"改的是你瀏覽器裡的那一份副本。",
    ok:"你改的只是自己瀏覽器裡的副本，重新整理就恢復。所以放心玩，這是學 CSS 最好的實驗室。" }
]};

GUIDES.h3 = { title:"語意標籤", steps:[
  { kind:"read", t:"幫區塊取一個有意義的名字",
    say:"一個網頁通常分成幾個大區塊：頁首、主要內容、頁尾。HTML 有專門的標籤，用名字直接說明這個區塊的用途，叫做 **語意標籤**。",
    like:"搬家時，在紙箱寫上「廚房」「臥室」「書房」，搬家工人一看就知道要放哪裡。如果每個箱子都只寫「箱子」（這就是 `<div>`），大家只能一個個打開來看。" },
  { kind:"read", t:"最常用的幾個",
    say:"一個典型的網頁長這樣，每個方框都是一個語意標籤：",
    scene:"<header>\n  <h1>小明的網站</h1>\n  <nav><a href=\"#\">首頁</a><a href=\"#\">作品</a></nav>\n</header>\n<main>\n  <section><h2>關於我</h2><p>我正在學前端。</p></section>\n  <section><h2>作品</h2><p>學習網站</p></section>\n</main>\n<footer><p>© 2026 小明</p></footer>",
    table:[["`<header>`","頁首：網站名稱、導覽"],["`<nav>`","導覽連結"],["`<main>`","主要內容，一頁只有一個"],["`<section>`","一個主題的區塊，通常有自己的標題"],["`<footer>`","頁尾：版權、聯絡方式"]],
    th:["標籤","用途"] },
  { kind:"code", t:"自己分區",
    say:"把下面這些散開的內容，用語意標籤分成頁首、主要內容、頁尾。",
    goal:"用 `<header>` 包住標題、用 `<main>` 包住段落、用 `<footer>` 包住版權文字。",
    start:"<h1>小明的網站</h1>\n<p>我正在學前端。</p>\n<p>© 2026 小明</p>",
    answer:"<header>\n  <h1>小明的網站</h1>\n</header>\n<main>\n  <p>我正在學前端。</p>\n</main>\n<footer>\n  <p>© 2026 小明</p>\n</footer>",
    hint:"每個區塊都是一對標籤，把內容包在中間，例如 `<header>…</header>`。",
    check:function(d){ return !!d.querySelector("header h1") && !!d.querySelector("main p") && !!d.querySelector("footer p") && d.querySelectorAll("main").length === 1; },
    ok:"畫面看起來沒什麼變化，對吧？語意標籤改變的是「意思」，不是外觀。搜尋引擎和螢幕閱讀器都會讀懂這些名字。" },
  { kind:"predict", t:"div 什麼時候用？", say:"",
    q:"什麼時候才用 `<div>`？", o:["永遠用 div 最方便","找不到合適的語意標籤時","放標題的時候","放圖片的時候"], a:1, retry:"div 就是那個只寫「箱子」的紙箱。",
    ok:"div 沒有任何意思，是最後的選擇。常見的用途是單純為了排版，把幾個東西包在一起。" }
]};

GUIDES.h4 = { title:"表格", steps:[
  { kind:"read", t:"表格是一列一列寫的",
    say:"HTML 的表格跟 Excel 很像，但寫法有一個重點：**一列一列寫**。先開一列，再把這一列的格子一格一格放進去。",
    like:"像在填出席表：先寫第一列「星期、學什麼、時間」，寫完換下一列「一、HTML、30 分鐘」，依此類推。",
    table:[["`<table>`","整張表格"],["`<tr>`","table row：一列"],["`<th>`","table header：表頭格，預設粗體置中"],["`<td>`","table data：一般的格子"]],
    th:["標籤","意思"] },
  { kind:"read", t:"看看它的結構",
    say:"下面是一個 2 列的表格。注意格子（th、td）都住在列（tr）裡面：",
    scene:"<table>\n  <tr><th>星期</th><th>學什麼</th></tr>\n  <tr><td>一</td><td>HTML</td></tr>\n</table>",
    sceneNote:"瀏覽器會自動在 table 和 tr 中間加一層 tbody，不用管它。" },
  { kind:"predict", t:"數數看", say:"",
    code:"<table border=\"1\">\n  <tr><th>星期</th><th>學什麼</th></tr>\n  <tr><td>一</td><td>HTML</td></tr>\n  <tr><td>二</td><td>CSS</td></tr>\n</table>",
    q:"這個表格有幾「列」？", o:["2 列","3 列","6 列"], a:1, retry:"數數有幾組 `<tr>`。",
    ok:"有幾個 `<tr>` 就有幾列。表頭那一列也算。" },
  { kind:"code", t:"加一列",
    say:"幫這張學習時間表加上「星期三」那一列。",
    goal:"表格至少要有 4 列，而且每一列都有 3 格。",
    start:"<table border=\"1\">\n  <tr><th>星期</th><th>學什麼</th><th>時間</th></tr>\n  <tr><td>一</td><td>HTML</td><td>30 分鐘</td></tr>\n  <tr><td>二</td><td>CSS</td><td>30 分鐘</td></tr>\n</table>",
    answer:"<table border=\"1\">\n  <tr><th>星期</th><th>學什麼</th><th>時間</th></tr>\n  <tr><td>一</td><td>HTML</td><td>30 分鐘</td></tr>\n  <tr><td>二</td><td>CSS</td><td>30 分鐘</td></tr>\n  <tr><td>三</td><td>複習</td><td>20 分鐘</td></tr>\n</table>",
    hint:"複製「二」那一整行 `<tr>…</tr>`，貼在下面再改內容。",
    check:function(d){ var rows = d.querySelectorAll("table tr"); return rows.length >= 4 && Array.prototype.every.call(rows, function(r){ return r.querySelectorAll("th, td").length >= 3; }); },
    ok:"複製一列再修改，就是寫表格最快的方法。" }
]};

GUIDES.h5 = { title:"表單", steps:[
  { kind:"read", t:"表單就是一張申請表",
    say:"登入、搜尋、聯絡我們，都是表單。它由三種東西組成：",
    like:"想像一張紙本申請表：每一格前面印著「姓名」「Email」，這是 **label**；後面讓你填的空格是 **input**；最下面的「送出」是 **button**。整張紙就是 **form**。" },
  { kind:"play", t:"不同種類的輸入格",
    say:"`<input>` 的 `type` 屬性決定它是哪一種輸入格。按按看，也可以在預覽裡打字試試：",
    options:[
      {label:"type=\"text\"", code:"<label for=\"a\">姓名</label>\n<input id=\"a\" type=\"text\">", note:"一般的文字。"},
      {label:"type=\"email\"", code:"<label for=\"b\">Email</label>\n<input id=\"b\" type=\"email\">", note:"Email，送出時會檢查有沒有 @。"},
      {label:"type=\"password\"", code:"<label for=\"c\">密碼</label>\n<input id=\"c\" type=\"password\">", note:"打字會變成圓點，旁邊的人看不到。"},
      {label:"type=\"checkbox\"", code:"<input id=\"d\" type=\"checkbox\">\n<label for=\"d\">我同意使用條款</label>", note:"可以打勾的方框。"}
    ], ok:"同一個 `<input>`，換一個 type 就變成不同的輸入格。input 跟 img 一樣是空元素，沒有結束標籤。" },
  { kind:"read", t:"label 和 input 怎麼連起來？",
    say:"label 的 `for` 要等於 input 的 `id`，兩個就連在一起了。連起來之後，點文字也能跳到輸入格：",
    code:"<label for=\"name\">姓名</label>\n<input id=\"name\" type=\"text\">",
    like:"像幫兩個人配對：label 手上拿著寫了 name 的號碼牌（for），input 胸前也別著 name（id），號碼一樣就是一組。",
    pv:true },
  { kind:"code", t:"自己配對",
    say:"下面的 label 和 input 還沒連起來。幫它們配對。",
    goal:"讓 Email 的 `<label for>` 和 `<input id>` 一樣。",
    start:"<label>Email</label>\n<input type=\"email\">", answer:"<label for=\"mail\">Email</label>\n<input id=\"mail\" type=\"email\">",
    hint:"在 label 加 `for=\"mail\"`，在 input 加 `id=\"mail\"`。",
    check:function(d){ var l = d.querySelector("label[for]"), i = d.querySelector("input[id]"); return !!l && !!i && l.getAttribute("for") === i.getAttribute("id") && l.getAttribute("for").trim() !== ""; },
    ok:"配對成功！現在點預覽裡的「Email」文字，游標會跳進輸入格。" }
]};

GUIDES.h6 = { title:"Git 存檔", steps:[
  { kind:"read", t:"Git 是專案的存檔系統",
    say:"寫程式常常改壞東西。**Git** 會幫你的專案存檔，每存一次就留下一筆紀錄，改壞了可以回到之前的版本。",
    like:"像打遊戲的存檔點：打 Boss 前先存檔，打輸了就讀檔重來。也像寫報告時存「報告_第一版」「報告_第二版」，只是 Git 幫你整理得很乾淨。" },
  { kind:"read", t:"存檔分兩步：add 和 commit",
    say:"Git 存檔分成兩個動作：",
    table:[["`git add .`","把這次要存的檔案放進「準備區」"],["`git commit -m \"說明\"`","正式存檔，並寫一句這次做了什麼"]],
    th:["指令","做什麼"],
    like:"像拍團體照：`add` 是叫大家站到鏡頭前，`commit` 是按下快門。先決定誰要入鏡，再拍。" },
  { kind:"term", t:"第一次存檔",
    say:"這是一個練習用的終端機，指令跟真的 Git 一樣。你的資料夾裡有一個 index.html。",
    goal:"建立 Git 專案，然後存一次檔：`git init` → `git add .` → `git commit -m \"說明\"`。",
    scenario:{inited:false, remote:false, commits:0, files:{"index.html":"new"}},
    answer:"git init\ngit add .\ngit commit -m \"第一版首頁\"",
    hint:"一次打一行，打完按 Enter。commit 的說明要用雙引號包起來。",
    check:function(s){ return s.inited && s.commits.length >= 1; },
    ok:"你存下第一個存檔點了！輸入 `git log` 可以看到存檔紀錄。" },
  { kind:"read", t:"分支：平行世界",
    say:"想實驗一個新功能，又怕改壞原本的版本？開一個 **分支**（branch）。",
    like:"分支像遊戲裡的平行世界，或是忍者的影分身：分身出去冒險，本體留在原地。冒險成功，就把分身的經驗合併回本體（merge）；失敗了，丟掉分身就好，本體毫髮無傷。",
    table:[["`git switch -c 名稱`","開一個新分支，並切換過去"],["`git switch main`","切回主線"],["`git merge 名稱`","把分支的修改合併回來"]],
    th:["指令","做什麼"] },
  { kind:"term", t:"開分支、合併回來",
    say:"這個專案已經有一個存檔了。這次要開分支做實驗，再合併回主線。",
    goal:"開分支 → 在分支上改檔案並 commit → 切回 main → merge。",
    scenario:{inited:true, remote:false, commits:1, files:{"index.html":"clean"}},
    answer:"git switch -c style\nedit\ngit add .\ngit commit -m \"加上顏色\"\ngit switch main\ngit merge style",
    hint:"`edit` 會假裝你改了 index.html。要 commit 之前記得先 add。",
    check:function(s){ return s.commits.some(function(c){ return c.merge && c.branch === "main"; }); },
    ok:"平行世界的修改，成功合併回主線了。在 GitHub 上，這個流程會變成你已經看過的 Pull Request。" }
]};

GUIDES.h7 = { title:"推上 GitHub", steps:[
  { kind:"read", t:"Git 在電腦裡，GitHub 在網路上",
    say:"到目前為止，存檔都在你自己的電腦裡。**GitHub** 是放 Git 專案的網站，`git push` 會把存檔上傳到那裡。",
    like:"Git 像手機裡的相簿，GitHub 像雲端相簿。手機壞了，雲端還有一份；換一支新手機，也能把照片全部下載回來。`push` 就是「上傳備份」。" },
  { kind:"read", t:"三個指令走一遍",
    say:"每次改完程式碼，都是一樣的三步：",
    code:"git add .\ngit commit -m \"新增自我介紹頁\"\ngit push",
    parts:[["`add`","挑好要存的檔案"],["`commit`","在電腦裡存檔"],["`push`","把存檔上傳到 GitHub"]] },
  { kind:"term", t:"上傳到 GitHub",
    say:"這個專案已經連上 GitHub 了，而且你剛改好 index.html。把它存檔並上傳。",
    goal:"add → commit（說明寫清楚做了什麼）→ push。",
    scenario:{inited:true, remote:true, commits:1, files:{"index.html":"modified"}},
    answer:"git add .\ngit commit -m \"新增自我介紹頁\"\ngit push",
    hint:"commit 說明不要只寫 update，寫出這次做了什麼。",
    check:function(s){ return s.commits.some(function(c){ return c.user && c.goodMsg; }) && s.pushed === s.commits.length && s.pushed > 1; },
    ok:"上傳成功！這就是你之後每天會重複的流程。" },
  { kind:"predict", t:"好的存檔說明", say:"三個月後你回頭看存檔紀錄，哪一則最有用？",
    q:"哪一個是好的 commit 說明？", o:["update","aaa","新增聯絡表單","改了一些東西"], a:2, retry:"想像三個月後的你，只看這句話能不能知道當時改了什麼。",
    ok:"好的說明會寫出「做了什麼」。這個學習網站的 GitHub 存檔紀錄，就是這樣寫的。" }
]};

GUIDES.h8 = { title:"規劃一頁網頁", steps:[
  { kind:"read", t:"先想內容，再寫標籤",
    say:"要做一整頁的時候，很多人會直接開始寫程式碼，寫到一半就亂掉。比較好的順序是：**先列內容 → 再挑標籤 → 最後才排版**。",
    like:"像煮一桌菜：先想好菜單，再去買菜，最後才開火。不會一邊炒菜一邊想下一道要煮什麼。" },
  { kind:"read", t:"把內容對到標籤",
    say:"拿「我的相簿頁」當例子，先用中文列出要放什麼，再一項一項對到學過的標籤：",
    table:[["頁面的大標題","`<h1>`"],["每個區塊的小標題","`<h2>`"],["一段介紹","`<p>`"],["照片","`<img>`，記得 alt"],["喜歡的東西","`<ul>` + `<li>`"],["排行榜","`<ol>` + `<li>`"],["更多照片的連結","`<a href>`"],["留言表單","`<form>` + `<label>` + `<input>` + `<button>`"]],
    th:["想放的內容","用哪個標籤"] },
  { kind:"predict", t:"考考你", say:"",
    q:"「我最喜歡的三部電影，第一名到第三名」用哪個標籤最適合？", o:["`<ul>`","`<ol>`","`<p>`","`<table>`"], a:1, retry:"它有名次，也就是有順序。",
    ok:"有名次就有順序，用 ol。先想清楚「這是什麼內容」，標籤就自然選出來了。" },
  { kind:"read", t:"準備好了",
    say:"現在去練功場，照著這張對照表，一項一項把相簿頁做出來。寫完一項就看一下預覽，不要一次寫完才檢查。" }
]};
