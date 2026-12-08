/* 課程面板：打開課程、練習區即時預覽、小測驗作答。 */
"use strict";

/* ---------- Lesson panel ---------- */
var lessonOpen = null, quizSession = null, tryTimer = null, tryDone = false;
/* 練習區的即時進度：每打一個字就重新檢查目標，只剩最後一項時給「就差一步」的提示 */
function updateTryGoals(){
  var box = document.getElementById("try-goals"), ta = lessonOpen && document.getElementById("try-" + lessonOpen);
  if (!box || !ta) return;
  var goals = LESSONS[lessonOpen].tr.goals, src = ta.value;
  var d = new DOMParser().parseFromString(src, "text/html"), pv = document.getElementById("try-pv"), live = pv && pv.shadowRoot;
  var res = goals.map(function(g){ var ok = false; try { ok = !!g.ok(d, src, live); } catch(e){ ok = false; } return ok; });
  var left = res.filter(function(x){ return !x; }).length, next = res.indexOf(false), nudge = "";
  if (left === 0){
    nudge = '<div class="verdict ok"><span class="px-label green">Clear</span><b>全部完成！你已經掌握這一課的重點了。</b></div>';
    if (!tryDone){ tryDone = true; sfx("correct"); }
  } else {
    tryDone = false;
    var g = goals[next], h = typeof g.hint === "function" ? (function(){ try { return g.hint(d, src, live); } catch(e){ return ""; } })() : g.hint;
    nudge = left === 1
      ? '<div class="try-nudge close"><span class="px-label gold">就差一步！</span><span>' + fmt(h || "") + '</span></div>'
      : '<div class="try-nudge"><span class="px-label">下一步</span><span>' + fmt(g.t) + (src.trim() && src !== LESSONS[lessonOpen].tr.code ? "　" + fmt(h || "") : "") + '</span></div>';
  }
  box.innerHTML = '<span class="px-label">目標 ' + (goals.length - left) + ' / ' + goals.length + '</span><ul class="try-list">' +
    goals.map(function(g, i){ return '<li class="' + (res[i] ? "ok" : "") + '"><span class="mk" aria-hidden="true">' + (res[i] ? "✓" : "") + '</span><span>' + fmt(g.t) + '</span></li>'; }).join("") + '</ul>' + nudge;
}
function hl(code){
  return esc(code)
    .replace(/(&lt;\/?)([a-zA-Z0-9!]+)/g, '$1<span class="tk">$2</span>')
    .replace(/(&quot;[^&]*?&quot;)/g, '<span class="sv">$1</span>');
}
function placeholder(alt, src){
  var label = alt ? "alt：" + alt : (src || "圖片");
  if (label.length > 20) label = label.slice(0, 19) + "…";
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="150" viewBox="0 0 240 150">'+
    '<rect width="240" height="150" fill="#dfe7ec"/><path d="M0 150 L80 72 L128 118 L170 84 L240 150Z" fill="#b5c6d0"/>'+
    '<circle cx="190" cy="48" r="15" fill="#efc35a"/>'+
    '<text x="12" y="24" font-family="sans-serif" font-size="12" fill="#2b3a46">示意圖 · '+esc(label)+'</text></svg>';
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
/* 預覽前處理：讓 :root、body 在預覽框裡也能生效；需要時模擬某個螢幕寬度的 media query */
function evalMedia(cond, W){
  var c = cond.toLowerCase().replace(/only\s+/g, "").replace(/screen\s+and\s+/g, "").replace(/screen/g, "");
  var re = /\(\s*(max|min)-width\s*:\s*([\d.]+)(px|em|rem)\s*\)/g, m, found = false, ok = true;
  while ((m = re.exec(c))){ found = true; var v = parseFloat(m[2]) * (m[3] === "px" ? 1 : 16); if (m[1] === "max" ? !(W <= v) : !(W >= v)) ok = false; }
  return found ? ok : null;
}
function simMedia(css, W){
  return css.replace(/@media([^{]+)\{/g, function(all, cond){ var r = evalMedia(cond, W); return r === null ? all : "@media " + (r ? "all" : "not all") + " {"; });
}
function prepSrc(src, simW){
  return String(src).replace(/<style([^>]*)>([\s\S]*?)<\/style>/gi, function(all, attrs, css){
    css = css.replace(/@theme\s*(?:inline\s*)?\{/g, ":host{").replace(/:root\b/g, ":host").replace(/(^|[\s,{}])(?:html|body)(?=\s*[,{])/g, "$1.pv");
    if (simW) css = simMedia(css, simW);
    return "<style" + attrs + ">" + css + "</style>";
  });
}
/* 預覽：一般 HTML 用 paint，Vue 元件用 vueMount */
function paintAny(host, src, opts){
  if (opts && opts.vue) return vueMount(host, src, opts);
  paint(host, src, opts); return Promise.resolve({root: host && host.shadowRoot});
}
function trOpts(L){ return L && L.tr ? {tw: L.tr.tw, tokens: L.tr.tokens, vue: L.tr.vue, files: L.tr.files, props: L.tr.props} : null; }
function paint(host, html, opts){
  if (!host) return;
  html = prepSrc(html, opts && opts.width);
  var root = host.shadowRoot;
  if (!root){
    root = host.attachShadow({mode:"open"});
    root.addEventListener("click", function(e){
      var a = e.target && e.target.closest ? e.target.closest("a") : null;
      if (a){ e.preventDefault(); toast("練習區的連結不會真的打開，放到 CodePen 或你的網站上就會了"); }
    });
    root.addEventListener("submit", function(e){ e.preventDefault(); toast("表單送出了！練習區不會真的傳送資料"); }, true);
  }
  root.innerHTML = '<style>:host{display:block}.pv{all:initial;display:block;font-family:system-ui,-apple-system,"PingFang TC","Microsoft JhengHei",sans-serif;color:#1a1a1a;background:#fff;padding:14px 16px;line-height:1.5;font-size:16px;min-height:20px}</style><div class="pv">'+html+'</div>';
  Array.prototype.forEach.call(root.querySelectorAll("img"), function(img){
    var src = img.getAttribute("src") || "";
    if (!/^data:/i.test(src)) img.src = placeholder(img.getAttribute("alt"), src);
  });
  if (opts && opts.tokens){ var tk = document.createElement("style"); tk.textContent = DS_TOKENS; root.insertBefore(tk, root.firstChild); }
  if (opts && opts.tw) twInject(root, opts.width);
  var pv = root.querySelector(".pv");
  if (opts && opts.width){
    var sc = Math.min(1, host.clientWidth / opts.width);
    pv.style.boxSizing = "border-box"; pv.style.width = opts.width + "px";
    pv.style.transformOrigin = "0 0"; pv.style.transform = sc < 1 ? "scale(" + sc + ")" : "";
    host.style.overflow = "hidden"; host.style.height = Math.ceil(pv.offsetHeight * sc) + "px";
  } else { host.style.overflow = ""; host.style.height = ""; }
}
function lessonHTML(id){
  var L = LESSONS[id], info = QUEST_INDEX[id], q = info.q, sg = STAGES[info.stage], pv = [], pvo = [];
  var blocks = L.blocks.map(function(b){
    if (b.h) return '<h3>'+fmt(b.h)+'</h3>';
    if (b.p) return '<p class="lp">'+fmt(b.p)+'</p>';
    if (b.tip) return '<p class="ltip"><b>小提醒　</b>'+fmt(b.tip)+'</p>';
    if (b.code != null){
      var out = '<pre class="code">'+hl(b.code)+'</pre>';
      if (b.pv){ pv.push(b.code); pvo.push({tw:b.tw, tokens:b.tokens, vue:b.vue, files:b.files, props:b.props}); out = '<div class="pv-wrap">'+out+'<span class="pv-label">畫面上會長這樣 ↓</span><div class="pv-host" data-pv="'+(pv.length-1)+'"></div></div>'; }
      return out;
    }
    if (b.rows){
      return '<div class="ltable-wrap"><table class="lt">'+
        (b.head ? '<thead><tr>'+b.head.map(function(h){ return '<th>'+esc(h)+'</th>'; }).join("")+'</tr></thead>' : "")+
        '<tbody>'+b.rows.map(function(r){ return '<tr>'+r.map(function(c){ return '<td>'+fmt(c)+'</td>'; }).join("")+'</tr>'; }).join("")+'</tbody></table></div>';
    }
    return "";
  }).join("");
  var tryHTML = L.tr ? '<section class="lsec"><h3>練習區：自己寫寫看</h3><p class="hint">'+fmt(L.tr.note)+'</p>'+
      '<div class="try"><textarea id="try-'+id+'" class="try-input" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="練習區程式碼" placeholder="在這裡輸入 HTML…">'+esc(L.tr.code)+'</textarea>'+
      '<div class="pv-host" id="try-pv" aria-label="練習區預覽"></div></div>'+
      (L.tr.goals ? '<div class="try-goals" id="try-goals" aria-live="polite"></div>' : "")+
      '<div class="try-actions"><button class="btn ghost" data-act="try-reset" data-q="'+id+'">還原範例</button><span class="hint">預覽會跟著你打的字更新</span></div></section>' : "";
  var quizHTML = '<section class="lsec"><h3>小測驗</h3><p class="quiz-status" id="quiz-status"></p><div class="quiz">'+
    L.quiz.map(function(it, qi){
      return '<div class="qitem"><div class="qq">'+(qi+1)+'. '+fmt(it.q)+'</div><div class="qopts">'+
        it.o.map(function(o, oi){ return '<button class="qopt" data-act="answer" data-qi="'+qi+'" data-oi="'+oi+'">'+fmt(o)+'</button>'; }).join("")+
        '</div><div class="qfb" id="qfb-'+qi+'" aria-live="polite"></div></div>';
    }).join("")+'</div></section>';
  var html =
    '<div class="lesson-bar"><span class="eyebrow">課程 · '+esc(typeof flowUnitName === "function" && flowUnitName(id) ? flowUnitName(id) : sg.name)+(q.day ? ' · '+q.day : "")+'</span>'+
      '<button class="btn ghost" data-act="close-lesson" id="lesson-close">關閉</button></div>'+
    '<div class="lsec"><h2 id="lesson-title">'+esc(q.t)+'</h2><p class="intro">'+fmt(L.intro)+'</p></div>'+
    (GUIDES[id] ? '<div class="g-callout"><span>覺得太抽象？用白話和小練習，'+GUIDES[id].steps.length+' 個小步驟帶你一步步學。</span><button class="btn sky small" data-act="guide" data-q="'+id+'">一步步學</button></div>' : "")+
    '<div class="lsec">'+blocks+'</div>'+
    tryHTML+ quizHTML+
    '<section class="lsec" id="lesson-cards"></section>'+
    '<section class="lsec"><h3>動手做</h3><div id="lesson-task"></div></section>';
  return {html:html, pv:pv, pvo:pvo};
}
function refreshLesson(){
  if (!lessonOpen) return;
  var id = lessonOpen, L = LESSONS[id], info = QUEST_INDEX[id], q = info.q;
  var passed = !!st.quiz[id], done = !!st.done[id], stState = questOpen(id) ? "open" : "locked";
  var okCount = Object.keys(quizSession.ok).length;
  var status = document.getElementById("quiz-status");
  if (status) status.textContent = passed ? "已通過，獲得 +"+QUIZ_XP+" XP 和這一課的知識卡。想再練習也可以繼續作答。"
                                          : "全部答對就能通過（目前 "+okCount+" / "+L.quiz.length+"）。答錯沒關係，可以再選一次。";
  var cardsEl = document.getElementById("lesson-cards");
  if (cardsEl){
    cardsEl.innerHTML = (L.cards && L.cards.length) ? '<h3>這一課的知識卡</h3><div class="kcards">'+L.cards.map(function(c){
      return passed ? '<div class="kcard"><span class="kt">'+esc(c.k)+'</span><span class="km">'+esc(c.m)+'</span></div>'
                    : '<div class="kcard locked"><span class="kt">？？？</span><span class="km">通過小測驗後解鎖</span></div>';
    }).join("")+'</div>' : "";
  }
  var taskEl = document.getElementById("lesson-task");
  if (taskEl){
    var action;
    if (done) action = '<span class="pass-tag">任務已完成</span>';
    else if (stState === "locked") action = '<span class="hint">'+esc(lockedWhy(id))+'</span>';
    else if (!passed) action = '<span class="hint">'+(WORK[id] ? "通過上面的小測驗、程式實作也合格之後，任務會自動完成。" : "先通過上面的小測驗，就能完成任務。")+'</span>';
    else if (WORK[id] && !st.work[id]) action = '<span class="hint">在程式實作通過檢查後，任務會自動完成。</span>';
    else action = '<div><button class="btn" data-act="toggle" data-q="'+id+'">完成任務 +'+q.xp+' XP</button></div>';
    if (WORK[id] && stState !== "locked") action = '<div class="try-actions"><button class="btn sky" data-act="work" data-k="'+id+'">'+(st.work[id] ? "打開程式實作" : "在網站裡動手做")+'</button>'+(st.work[id] ? '<span class="pass-tag">作業合格</span>' : "")+'</div>' + action;
    taskEl.innerHTML = '<div class="task-box'+((passed||done)?"":" wait")+'"><b>'+fmt(q.d)+'</b><span class="cond">完成條件：'+fmt(q.c)+'</span>'+
      (q.link ? '<a href="'+esc(q.link)+'" target="_blank" rel="noopener">'+esc(q.lt||"開啟教材")+' ↗</a>' : "")+action+'</div>';
  }
}
function openLesson(id){
  if (!LESSONS[id]) return;
  if (typeof flowAssist === "function") flowAssist(id, "課程");   // 2.0：獨立挑戰期間看課程＝這次用了輔助
  lessonOpen = id; quizSession = {ok:{}};
  var built = lessonHTML(id), panel = document.getElementById("lesson-panel");
  panel.innerHTML = built.html;
  Array.prototype.forEach.call(panel.querySelectorAll("[data-pv]"), function(host){ var bi = +host.getAttribute("data-pv"); paintAny(host, built.pv[bi], built.pvo[bi]); });
  var ta = document.getElementById("try-"+id);
  tryDone = false;
  if (ta){ paintAny(document.getElementById("try-pv"), ta.value, trOpts(LESSONS[id])).then(updateTryGoals); }
  document.getElementById("lesson").hidden = false;
  document.body.style.overflow = "hidden";
  panel.scrollTop = 0;
  refreshLesson();
  var c = document.getElementById("lesson-close"); if (c) c.focus();
}
function closeLesson(){
  var id = lessonOpen;
  document.getElementById("lesson").hidden = true;
  document.body.style.overflow = "";
  lessonOpen = null;
  var back = id && document.querySelector('#dlg-box [data-act="lesson"][data-q="'+id+'"]');
  if (back) back.focus();
  if (typeof flowAfterPanel === "function") flowAfterPanel();
}
document.addEventListener("input", function(e){
  var t = e.target;
  if (!t || !t.classList || !t.classList.contains("try-input")) return;
  clearTimeout(tryTimer);
  tryTimer = setTimeout(function(){ paintAny(document.getElementById("try-pv"), t.value, trOpts(LESSONS[lessonOpen])).then(updateTryGoals); }, 200);
});
document.addEventListener("keydown", function(e){
  if (e.key === "Escape"){ if (!document.getElementById("clear").hidden) hideClear(); else if (guideOpen) closeGuide(); else if (lessonOpen) closeLesson(); else if (workOpen) closeWork(); else if (typeof flowOpen !== "undefined" && flowOpen) closeFlow(); else if (dlgState) closeDlg(); }
});
