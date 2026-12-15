/* 一步步學：把抽象觀念拆成很小的步驟，每一步只講一件事，並且馬上動手試。
   第一套是「CSS 選擇器 = 點名」。要在 lesson.js 之後、main.js 之前載入。 */
"use strict";

var GUIDE_XP = 15;
var SCENE_PAGE =
  '<h1 id="title">我的學習筆記</h1>\n' +
  '<p class="note">重點：HTML 管內容</p>\n' +
  '<p>這是一段普通的段落</p>\n' +
  '<p class="note important">重點：CSS 管外觀</p>\n' +
  '<ul>\n  <li>標題</li>\n  <li>段落</li>\n</ul>\n' +
  '<ol>\n  <li>先學</li>\n  <li>再做</li>\n</ol>';

var GUIDES = {
  d5: { title:"CSS 選擇器", steps:[
    { kind:"read", t:"CSS 其實只做兩件事",
      say:"每一條 CSS 規則都在說一句話：**找到誰 → 對他做什麼**。",
      code:"h1 { color: red; }",
      parts:[["`h1`","找誰：這個部分叫做「選擇器」"],["`{ color: red; }`","做什麼：把字變成紅色"]],
      like:"就像老師在教室裡說：「所有戴眼鏡的同學，請站起來。」「所有戴眼鏡的同學」是選擇器，「請站起來」是要做的事。**選擇器就是在點名。**",
      after:"接下來幾步，我們只練「點名」這一半。下面是一個小網頁：每個方框是一個元素，方框左上角的灰字是它的「名牌」，寫著它叫什麼、身上貼了什麼。",
      scene:SCENE_PAGE },
    { kind:"lab", t:"用名字點名",
      say:"最簡單的點名方式，是直接叫標籤的名字。在下面輸入 `h1`，看看誰被選到。",
      scene:SCENE_PAGE, answer:"h1", hint:"直接輸入 h1 這兩個字。",
      ok:"被選到的方框會變成黃色。這頁只有一個 h1，所以只亮一個。" },
    { kind:"lab", t:"同名的全部都會被叫到",
      say:"現在叫 `p` 試試。注意：叫名字的時候，**所有叫這個名字的人**都會站起來。",
      scene:SCENE_PAGE, answer:"p", hint:"輸入 p。",
      ok:"三個 p 全部被選到了，連普通段落也是。如果只想選其中幾個，就需要下一步的「貼紙」。" },
    { kind:"lab", t:"class 是貼在身上的貼紙",
      say:"看看名牌：有兩個 p 身上寫著 `class=\"note\"`，就像貼了一張寫著 note 的貼紙。用貼紙點名時，要在名字前面加一個 **點**：`.note`。",
      scene:SCENE_PAGE, answer:".note", hint:"點加上貼紙的名字，中間不要空格。",
      ok:"選到兩個！中間那段沒有貼紙，所以沒被叫到。為什麼一定要加點？因為不加點，瀏覽器會以為你在找一個叫 `<note>` 的標籤。" },
    { kind:"lab", t:"一個人可以貼很多張貼紙",
      say:"最後一段的名牌是 `class=\"note important\"`。中間有空格，代表它同時貼了 note 和 important **兩張**貼紙。試著只選出它。",
      scene:SCENE_PAGE, answer:".important", hint:"它身上有一張別人都沒有的貼紙。",
      ok:"答對了。也可以寫 `.note.important`（中間沒有空格），意思是「同時貼著這兩張貼紙的人」。" },
    { kind:"lab", t:"id 是身分證",
      say:"名牌上的 `id=\"title\"` 像身分證字號，**一頁裡只能有一個人用**。用 id 點名，前面要加 **井字號**：`#title`。",
      scene:SCENE_PAGE, answer:"#title", hint:"井字號 # 加上 id 的名字。",
      ok:"貼紙（class）可以很多人貼同一張，身分證（id）只有一個人有。所以要重複使用的樣式，通常用 class。" },
    { kind:"lab", t:"空格的意思是「裡面的」",
      say:"頁面上有兩個清單：ul 和 ol，各有兩個 li。如果只想選 **ul 裡面的** li 呢？寫 `ul li`，中間的空格念作「裡面的」。",
      scene:SCENE_PAGE, answer:"ul li", hint:"先寫外面的 ul，空一格，再寫裡面的 li。",
      ok:"如果只寫 `li`，四個都會被選到。加上空格，就能用「地址」縮小範圍，像是「三班裡的小明」。" },
    { kind:"lab", t:"逗號的意思是「和」",
      say:"想一次叫兩群人，用 **逗號** 隔開。`h1, .note` 就是「h1 **和** 有 note 貼紙的人」。試著一次選出標題和兩段重點。",
      scene:SCENE_PAGE, answer:"h1, .note", hint:"把前面學過的 h1 和 .note 用逗號接起來。",
      ok:"小心別搞混：`ul li` 是「ul 裡面的 li」，`ul, li` 是「ul 和 li」。差一個逗號，意思完全不同。" },
    { kind:"predict", t:"兩條規則點到同一個人，聽誰的？",
      say:"現在把「做什麼」接回來。下面兩條規則都會點到第一段（它是 p，也有 note 貼紙），但一條說藍色、一條說藍綠色。",
      code:"<style>\n  p { color: blue; }\n  .note { color: teal; }\n</style>\n<p class=\"note\">重點：我有 note 貼紙</p>\n<p>普通段落</p>",
      q:"第一段最後會是什麼顏色？", o:["藍色","藍綠色（teal）","兩種顏色混在一起","黑色"], a:1, retry:"再想想看：哪一條規則點名點得比較準確？",
      ok:"瀏覽器會比較誰點得比較 **具體**：叫名字（p）最籠統，叫貼紙（.note）比較具體，叫身分證（#id）最具體。所以 .note 贏了。這個比較規則叫做「權重」（specificity）。" },
    { kind:"predict", t:"一樣具體的時候呢？",
      say:"如果兩條規則一樣具體，例如都是用貼紙點名：",
      code:"<style>\n  .note { color: red; }\n  .note { color: green; }\n</style>\n<p class=\"note\">我會是什麼顏色？</p>",
      q:"最後是什麼顏色？", o:["紅色","綠色","看瀏覽器心情","兩條都不生效"], a:1, retry:"兩條一樣具體時，看誰寫在後面。",
      ok:"一樣具體時，**寫在後面的贏**。CSS 的第一個字 C 就是 Cascading（層疊），意思就是規則像水一樣一層一層往下，後面的蓋過前面的。" },
    { kind:"read", t:"整理一下：點名的符號表",
      say:"恭喜你走完了！把今天學的整理成一張表，之後忘記了回來看就好：",
      table:[["`p`","沒有符號：叫名字，同名的全部都會被選到"],["`.note`","點：用貼紙（class）點名"],["`#title`","井字號：用身分證（id）點名，一頁只有一個"],["`ul li`","空格：「裡面的」"],["`h1, .note`","逗號：「和」"],["`.note.important`","黏在一起：同時符合"]],
      after:"**規則打架時：** 身分證 > 貼紙 > 名字；一樣具體的時候，寫在後面的贏。\n\n準備好了就去程式實作，用這些點名方式幫真正的網頁上色吧。" }
  ]}
};

var guideOpen = null, guideStep = 0, guideSolved = {}, guideTimer = null, guideDoc = null, guideBoxes = [], guideTried = {}, guideTerm = null;

function sceneLabel(el){
  var s = "<" + el.tagName.toLowerCase();
  if (el.id) s += ' id="' + el.id + '"';
  if (el.getAttribute("class")) s += ' class="' + el.getAttribute("class") + '"';
  if (el.getAttribute("href")) s += ' href="' + el.getAttribute("href") + '"';
  if (el.getAttribute("type")) s += ' type="' + el.getAttribute("type") + '"';
  return s + ">";
}
function sceneHTML(el){
  var own = Array.prototype.filter.call(el.childNodes, function(n){ return n.nodeType === 3; }).map(function(n){ return n.textContent; }).join("").trim();
  var i = guideBoxes.length; guideBoxes.push(el);
  var kids = Array.prototype.map.call(el.children, sceneHTML).join("");
  return '<div class="el" data-i="' + i + '"><span class="nm">' + esc(sceneLabel(el)) + '</span>' + (own ? '<span class="tx">' + esc(own) + '</span>' : "") + kids + '</div>';
}
function renderScene(src){
  guideDoc = new DOMParser().parseFromString(src, "text/html");
  guideBoxes = [];
  return '<div class="scene" id="g-scene">' + Array.prototype.map.call(guideDoc.body.children, sceneHTML).join("") + '</div>';
}
function pick(sel){
  try { return {list: Array.prototype.slice.call(guideDoc.body.querySelectorAll(sel))}; } catch(e){ return {error:true}; }
}
function sameSet(a, b){ return a.length === b.length && a.every(function(x){ return b.indexOf(x) >= 0; }); }
/* 在畫面外用指定寬度排版一次，給「寫寫看」檢查 media query 用 */
var guideTw = false;
function guideAt(src, W, hosts){
  var h = document.createElement("div");
  h.style.cssText = "position:absolute;left:-99999px;top:0;width:" + W + "px;visibility:hidden";
  document.body.appendChild(h); hosts.push(h);
  var r = h.attachShadow({mode:"open"});
  r.innerHTML = '<style>:host{display:block}.pv{all:initial;display:block;box-sizing:border-box;width:' + W + 'px;font-family:system-ui,sans-serif;color:#1a1a1a;background:#fff;padding:14px 16px;line-height:1.5;font-size:16px}' + (guideTw ? DS_TOKENS : "") + '</style><div class="pv">' + prepSrc(src, W) + '</div>';
  if (guideTw) twInject(r, W);
  return r;
}
function okBox(text){ return '<div class="verdict ok"><span class="px-label green">Nice</span><span>' + fmt(text) + '</span></div>'; }
function enableNext(){ var nx = document.getElementById("g-next"); if (nx) nx.disabled = false; }
function markSolved(){ if (!guideSolved[guideStep]){ guideSolved[guideStep] = true; sfx("correct"); } enableNext(); }

function openGuide(id){
  if (!GUIDES[id]) return;
  if (typeof flowAssist === "function") flowAssist(id, "一步步學");   // 2.0：獨立挑戰期間看示範＝這次用了輔助
  guideOpen = id; guideStep = 0; guideSolved = {}; guideTried = {};
  document.getElementById("guide").hidden = false;
  document.body.style.overflow = "hidden";
  renderGuide();
}
function closeGuide(){
  var id = guideOpen; guideOpen = null;
  document.getElementById("guide").hidden = true;
  document.body.style.overflow = "";
  var back = id && document.querySelector('[data-act="guide"][data-q="' + id + '"]');
  if (back) back.focus({preventScroll:true});
  if (typeof flowAfterPanel === "function") flowAfterPanel();
}
function readBlocks(s){
  var html = "";
  if (s.code && !s.pvOnly) html += '<pre class="code">' + hl(s.code) + '</pre>';
  if (s.pv) html += (s.pvOnly ? "" : '<span class="pv-label">畫面上會長這樣 ↓</span>') + '<div class="pv-host" id="g-pv"></div>';
  if (s.parts) html += '<div class="ltable-wrap"><table class="lt"><tbody>' + s.parts.map(function(r){ return '<tr><td>' + fmt(r[0]) + '</td><td>' + fmt(r[1]) + '</td></tr>'; }).join("") + '</tbody></table></div>';
  if (s.like) html += '<p class="g-like"><b>打個比方　</b>' + fmt(s.like) + '</p>';
  if (s.table) html += '<div class="ltable-wrap"><table class="lt"><thead><tr><th>' + esc((s.th || ["寫法","白話"])[0]) + '</th><th>' + esc((s.th || ["寫法","白話"])[1]) + '</th></tr></thead><tbody>' + s.table.map(function(r){ return '<tr><td>' + fmt(r[0]) + '</td><td>' + fmt(r[1]) + '</td></tr>'; }).join("") + '</tbody></table></div>';
  if (s.after) html += s.after.split("\n\n").map(function(p){ return '<p class="g-say">' + fmt(p) + '</p>'; }).join("");
  if (s.scene) html += (s.sceneNote ? '<p class="hint">' + fmt(s.sceneNote) + '</p>' : "") + renderScene(s.scene);
  return html;
}
function renderGuide(){
  var G = GUIDES[guideOpen], s = G.steps[guideStep], n = G.steps.length;
  var solved = s.kind === "read" || !!guideSolved[guideStep];
  var last = guideStep === n - 1, html = "";
  html += '<div class="lesson-bar"><span class="eyebrow">一步步學 · ' + esc(G.title) + '</span><button class="btn ghost" data-act="close-guide" id="guide-close">關閉</button></div>';
  html += '<div class="g-prog"><span class="px-label gold">Step ' + (guideStep + 1) + ' / ' + n + '</span><div class="xpbar gold"><b style="width:' + Math.round((guideStep + 1) / n * 100) + '%"></b></div></div>';
  html += '<div class="lsec"><h2 id="guide-title">' + esc(s.t) + '</h2><p class="g-say">' + fmt(s.say) + '</p></div>';
  if (s.kind === "read"){
    html += readBlocks(s);
  } else if (s.kind === "lab"){
    html += '<div class="g-lab"><label class="px-label" for="guide-sel">你的選擇器</label>' +
      '<input id="guide-sel" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="在這裡輸入選擇器" value="' + esc(guideSolved[guideStep] ? s.answer : "") + '">' +
      '<p class="g-status" id="g-status" aria-live="polite"></p></div>' + renderScene(s.scene) +
      '<div class="g-fb" id="g-fb"></div>' +
      '<div class="try-actions"><button class="btn ghost small" data-act="guide-hint">' + ICON.hint + '給我提示</button><span class="hint" id="g-hint"></span></div>';
  } else if (s.kind === "predict"){
    if (s.like) html += '<p class="g-like"><b>打個比方　</b>' + fmt(s.like) + '</p>';
    if (s.code) html += '<pre class="code">' + hl(s.code) + '</pre>';
    html += '<p class="qq"><b>' + fmt(s.q) + '</b></p><div class="qopts">' +
      s.o.map(function(o, i){ return '<button class="qopt' + (guideSolved[guideStep] && i === s.a ? " ok" : "") + '" data-act="guide-pick" data-i="' + i + '"' + (guideSolved[guideStep] ? " disabled" : "") + '>' + fmt(o) + '</button>'; }).join("") +
      '</div><div class="g-fb" id="g-fb"></div><div class="pv-host" id="g-pv" hidden></div>';
  } else if (s.kind === "play"){
    var tried = guideTried[guideStep] || {};
    html += '<div class="g-play" role="group" aria-label="試試不同的寫法">' + s.options.map(function(o, i){
      return '<button class="btn ghost small" data-act="guide-play" data-i="' + i + '" aria-pressed="false">' + (tried[i] ? "✓ " : "") + esc(o.label) + '</button>';
    }).join("") + '</div>' +
      '<pre class="code" id="g-play-code"></pre><span class="pv-label" id="g-play-w">畫面上會長這樣 ↓</span><div class="pv-host" id="g-pv"></div>' +
      '<div class="g-fb" id="g-fb"></div><p class="hint" id="g-play-left"></p>';
  } else if (s.kind === "code"){
    html += '<p class="g-goal"><span class="px-label gold">Goal</span><span>' + fmt(s.goal) + '</span></p>' +
      '<div class="try' + (s.write ? ' g-write' : '') + '"><textarea id="g-code" class="try-input-g" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="寫寫看">' + esc(guideSolved[guideStep] && s.answer ? s.answer : s.start || "") + '</textarea>' +
      (s.write ? '' : '<div class="pv-host" id="g-pv" aria-label="預覽"></div>') + '</div>' +
      '<div class="g-fb" id="g-fb"></div>' +
      '<div class="try-actions"><button class="btn ghost small" data-act="guide-hint">' + ICON.hint + '給我提示</button><span class="hint" id="g-hint"></span></div>';
  } else if (s.kind === "term"){
    html += '<p class="g-goal"><span class="px-label gold">Goal</span><span>' + fmt(s.goal) + '</span></p>' +
      '<div class="term" id="g-term-out" aria-live="polite"></div>' +
      '<div class="term-in"><span aria-hidden="true">$</span><input id="g-term-in" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="輸入指令" placeholder="輸入 help 看可以用的指令"></div>' +
      '<div class="g-fb" id="g-fb"></div>' +
      '<div class="try-actions"><button class="btn ghost small" data-act="guide-hint">' + ICON.hint + '給我提示</button><span class="hint" id="g-hint"></span></div>';
  }
  html += '<div class="g-nav"><button class="btn ghost" data-act="guide-prev"' + (guideStep === 0 ? " disabled" : "") + '>上一步</button>' +
    (last ? '<button class="btn green" data-act="guide-finish" id="g-next"' + (solved ? "" : " disabled") + '>' + (WORK[guideOpen] ? "完成，去程式實作" : "完成") + '</button>'
          : '<button class="btn" data-act="guide-next" id="g-next"' + (solved ? "" : " disabled") + '>下一步</button>') + '</div>';
  var panel = document.getElementById("guide-panel");
  panel.innerHTML = html; panel.scrollTop = 0;
  if (s.kind === "read" && s.pv) paintAny(document.getElementById("g-pv"), s.code, {tw:s.tw, tokens:s.tw || s.tokens, vue:s.vue, files:s.files, props:s.props});
  if (s.kind === "lab"){ updateLab(); var inp = document.getElementById("guide-sel"); if (inp) guideInputFocus(inp); }
  else if (s.kind === "predict" && guideSolved[guideStep]) revealPredict();
  else if (s.kind === "play") playOption(guideTried[guideStep] ? +Object.keys(guideTried[guideStep]).pop() : 0, true);
  else if (s.kind === "code") updateCode();
  else if (s.kind === "term"){ guideTerm = termNew(s.scenario); renderGuideTerm(); var ti = document.getElementById("g-term-in"); if (ti) guideInputFocus(ti); }
  else { var c = document.getElementById("guide-close"); if (c) c.focus(); }
}
function updateLab(){
  var s = GUIDES[guideOpen].steps[guideStep], inp = document.getElementById("guide-sel"); if (!inp) return;
  var v = inp.value.trim(), status = document.getElementById("g-status"), fb = document.getElementById("g-fb");
  Array.prototype.forEach.call(document.querySelectorAll("#g-scene .el"), function(b){ b.classList.remove("hit"); });
  if (!v){ status.textContent = "輸入選擇器後，被選到的方框會亮起來。"; fb.innerHTML = ""; return; }
  var r = pick(v);
  if (r.error){ status.textContent = "這還不是完整的選擇器，可能打錯了符號。"; fb.innerHTML = ""; return; }
  r.list.forEach(function(el){ var i = guideBoxes.indexOf(el); if (i >= 0) document.querySelector('#g-scene .el[data-i="' + i + '"]').classList.add("hit"); });
  status.textContent = "選到 " + r.list.length + " 個元素";
  var target = pick(s.answer).list;
  if (sameSet(r.list, target)){ fb.innerHTML = okBox(s.ok); markSolved(); }
  else fb.innerHTML = '<p class="hint">還不太對：目標是選到 ' + target.length + ' 個，你現在選到 ' + r.list.length + ' 個。</p>';
}
function revealPredict(){
  var s = GUIDES[guideOpen].steps[guideStep];
  var showPv = s.code && /</.test(s.code) && !s.noPv;
  document.getElementById("g-fb").innerHTML = okBox(s.ok) + (showPv ? '<span class="pv-label">實際畫面 ↓</span>' : "");
  if (showPv){ var pv = document.getElementById("g-pv"); pv.hidden = false; paintAny(pv, s.code, {width:s.width, tw:s.tw, tokens:s.tw, vue:s.vue, files:s.files, props:s.props}); }
  enableNext();
}
function playOption(i, quiet){
  var s = GUIDES[guideOpen].steps[guideStep], o = s.options[i]; if (!o) return;
  var tried = guideTried[guideStep] = guideTried[guideStep] || {};
  tried[i] = true;
  Array.prototype.forEach.call(document.querySelectorAll('[data-act="guide-play"]'), function(b){
    var bi = +b.getAttribute("data-i"); b.setAttribute("aria-pressed", String(bi === i));
    b.textContent = (tried[bi] ? "✓ " : "") + s.options[bi].label;
  });
  var code = o.code || ((s.base || "").replace("/*PLAY*/", o.css || ""));
  document.getElementById("g-play-code").innerHTML = hl(o.css && !o.code ? o.css : code);
  document.getElementById("g-play-w").textContent = o.width ? "螢幕寬度 " + o.width + "px 時的畫面 ↓" : "畫面上會長這樣 ↓";
  paint(document.getElementById("g-pv"), code, {width:o.width, tw:s.tw, tokens:s.tw});
  var left = s.options.length - Object.keys(tried).length;
  document.getElementById("g-fb").innerHTML = o.note ? '<p class="g-note">' + fmt(o.note) + '</p>' : "";
  document.getElementById("g-play-left").textContent = left > 0 ? "還有 " + left + " 種寫法沒試過，每一種都按按看。" : "";
  if (left <= 0){ if (s.ok) document.getElementById("g-fb").innerHTML += okBox(s.ok); if (quiet && guideSolved[guideStep]) enableNext(); else markSolved(); }
}
function updateCode(){
  var s = GUIDES[guideOpen].steps[guideStep], ta = document.getElementById("g-code"); if (!ta) return;
  var src = ta.value, pv = document.getElementById("g-pv"), gid = guideOpen, gstep = guideStep;
  if (s.write){
    var wok = false;
    try { wok = !!s.check(src); } catch(e){ wok = false; }
    var wfb = document.getElementById("g-fb");
    if (wok){ wfb.innerHTML = okBox(s.ok); markSolved(); }
    else wfb.innerHTML = src.trim() && src !== s.start ? '<p class="hint">還沒達成目標，照著上面的 Goal 再改改看。</p>' : "";
    return;
  }
  if (s.vue){
    var vo = {tw: s.tw, tokens: s.tokens, files: s.files, props: s.props, slots: s.slots};
    if (s.story){ vo.files = {}; Object.keys(s.files || {}).forEach(function(k){ vo.files[k] = s.files[k]; }); vo.files[s.story] = src; vo.entry = s.story; vo.story = true; }
    vueMount(pv, src, vo).then(function(){
      return vueTest(src, vo).then(function(a){
        return Promise.resolve(a.error ? false : s.check(a, src)).catch(function(){ return false; }).then(function(ok){ a.done(); return ok; });
      });
    }).then(function(ok){
      if (guideOpen !== gid || guideStep !== gstep) return;
      var fb2 = document.getElementById("g-fb");
      if (ok){ fb2.innerHTML = okBox(s.ok); markSolved(); }
      else fb2.innerHTML = src.trim() && src !== s.start ? '<p class="hint">還沒達成目標，照著上面的 Goal 再改改看。</p>' : "";
    });
    return;
  }
  paint(pv, src, {tw: s.tw, tokens: s.tokens});
  var doc = new DOMParser().parseFromString(src, "text/html"), hosts = [], ok = false;
  guideTw = !!s.tw;
  try { ok = !!s.check(doc, src, pv.shadowRoot, function(W){ return guideAt(src, W, hosts); }); } catch(e){ ok = false; }
  hosts.forEach(function(h){ h.remove(); });
  var fb = document.getElementById("g-fb");
  if (ok){ fb.innerHTML = okBox(s.ok); markSolved(); }
  else fb.innerHTML = src.trim() && src !== s.start ? '<p class="hint">還沒達成目標，照著上面的 Goal 再改改看。</p>' : "";
}
function renderGuideTerm(){
  var out = document.getElementById("g-term-out"); if (!out || !guideTerm) return;
  out.innerHTML = guideTerm.out.map(function(o){
    return o.k === "cmd" ? '<div class="cmd">$ ' + esc(o.t) + '</div>' : '<div class="' + (o.k === "err" ? "err" : "out") + '">' + esc(o.t) + '</div>';
  }).join("") || '<div class="out">輸入 help 看可以用的指令。</div>';
  out.scrollTop = out.scrollHeight;
  var s = GUIDES[guideOpen].steps[guideStep], ok = false;
  try { ok = !!s.check(guideTerm); } catch(e){ ok = false; }
  if (ok){ document.getElementById("g-fb").innerHTML = okBox(s.ok); markSolved(); }
}
document.addEventListener("input", function(e){
  if (!e.target) return;
  if (e.target.id === "guide-sel"){ clearTimeout(guideTimer); guideTimer = setTimeout(updateLab, 120); }
  if (e.target.id === "g-code"){ clearTimeout(guideTimer); guideTimer = setTimeout(updateCode, 250); }
});
document.addEventListener("keydown", function(e){
  if (e.isComposing || e.keyCode === 229 || !e.target || e.target.id !== "g-term-in" || e.key !== "Enter" || !guideTerm) return;
  e.preventDefault();
  var line = e.target.value.trim(); e.target.value = "";
  if (line){ termRun(guideTerm, line); renderGuideTerm(); }
});

function guideInputFocus(field){
  var target = window.matchMedia("(any-pointer: coarse)").matches ? document.getElementById("guide-close") : field;
  if (target) target.focus({preventScroll:true});
}
