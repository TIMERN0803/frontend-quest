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
function lessonHTML(id, direct){
  var L = LESSONS[id], info = QUEST_INDEX[id], q = info.q, sg = STAGES[info.stage], pv = [], pvo = [];
  var blocks = L.blocks.map(function(b, bi){
    var bid = ' id="lb-'+bi+'"';   // 小測驗的「回到課程這一段」靠這個 id 捲過去
    if (b.h) return '<h3'+bid+'>'+fmt(b.h)+'</h3>';
    if (b.p) return '<p class="lp"'+bid+'>'+fmt(b.p)+'</p>';
    if (b.tip) return '<p class="ltip"'+bid+'><b>小提醒　</b>'+fmt(b.tip)+'</p>';
    if (b.code != null){
      var out = '<pre class="code"'+(b.pv ? "" : bid)+'>'+hl(b.code)+'</pre>';
      if (b.pv){ pv.push(b.code); pvo.push({tw:b.tw, tokens:b.tokens, vue:b.vue, files:b.files, props:b.props}); out = '<div class="pv-wrap"'+bid+'>'+out+'<span class="pv-label">畫面上會長這樣 ↓</span><div class="pv-host" data-pv="'+(pv.length-1)+'"></div></div>'; }
      return out;
    }
    if (b.rows){
      return '<div class="ltable-wrap"'+bid+'><table class="lt">'+
        (b.head ? '<thead><tr>'+b.head.map(function(h){ return '<th>'+esc(h)+'</th>'; }).join("")+'</tr></thead>' : "")+
        '<tbody>'+b.rows.map(function(r){ return '<tr>'+r.map(function(c){ return '<td>'+fmt(c)+'</td>'; }).join("")+'</tr>'; }).join("")+'</tbody></table></div>';
    }
    return "";
  }).join("");
  var tryHTML = L.tr ? '<section class="lsec" id="lesson-try" tabindex="-1"><h3>練習區：自己寫寫看</h3><p class="hint">'+fmt(L.tr.note)+'</p>'+
      '<div class="try"><textarea id="try-'+id+'" class="try-input" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="練習區程式碼" placeholder="在這裡輸入 HTML…">'+esc(L.tr.code)+'</textarea>'+
      '<div class="pv-host" id="try-pv" aria-label="練習區預覽"></div></div>'+
      (L.tr.goals ? '<div class="try-goals" id="try-goals" aria-live="polite"></div>' : "")+
      '<div class="try-actions"><button class="btn ghost" data-act="try-reset" data-q="'+id+'">' + ICON.restore + '還原範例</button><span class="hint">預覽會跟著你打的字更新</span></div></section>' : "";
  var quizHTML = '<section class="lsec" id="lesson-quiz" tabindex="-1"><h3>小測驗</h3><p class="quiz-status" id="quiz-status"></p><div class="quiz">'+
    L.quiz.map(function(it, qi){
      return '<div class="qitem"><div class="qq">'+(qi+1)+'. '+fmt(it.q)+'</div><div class="qopts">'+
        it.o.map(function(o, oi){ return '<button class="qopt" data-act="answer" data-qi="'+qi+'" data-oi="'+oi+'">'+fmt(o)+'</button>'; }).join("")+
        '</div><div class="qfb" id="qfb-'+qi+'" aria-live="polite"></div>'+
        '<div class="qhints" id="qh-'+qi+'" aria-live="polite"></div>'+
        '<div class="row qhint-row" id="qhr-'+qi+'"><button class="btn ghost small hint-btn" data-act="quiz-hint" data-qi="'+qi+'">' + ICON.hint + '想不起來？給我提示</button></div></div>';
    }).join("")+'</div></section>';
  var html =
    '<div class="lesson-bar"><span class="eyebrow">課程 · '+esc(typeof flowUnitName === "function" && flowUnitName(id) ? flowUnitName(id) : sg.name)+(q.day ? ' · '+q.day : "")+'</span>'+
      '<button class="btn ghost lesson-x" data-act="close-lesson" id="lesson-close" aria-label="'+(direct ? "暫停" : "關閉")+'"><span aria-hidden="true">✕</span><span class="lesson-x-t">'+(direct ? "暫停" : "關閉")+'</span></button></div>'+
    '<div class="lesson-links" role="group" aria-label="課程捷徑"><button data-act="lesson-jump" data-to="lesson-intro">觀念</button>' +
    (L.tr ? '<button data-act="lesson-jump" data-to="lesson-try">練習</button>' : '') +
    '<button data-act="lesson-jump" data-to="lesson-quiz">小測驗</button>' +
    (direct ? '<button class="read-next" data-act="read-next">讀完了 →</button>' : '') + '</div>'+
    '<div class="lsec" id="lesson-intro" tabindex="-1"><h2 id="lesson-title">'+esc(q.t)+'</h2><p class="intro">'+fmt(L.intro)+'</p></div>'+
    (GUIDES[id] ? '<div class="g-callout"><span>需要示範嗎？共 '+GUIDES[id].steps.length+' 步</span><button class="btn sky small" data-act="guide" data-q="'+id+'">一步步學</button></div>' : "")+
    '<div class="lsec" id="lesson-copy">'+blocks+'</div>'+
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
function openLesson(id, direct){
  if (!LESSONS[id]) return;
  if (typeof flowAssist === "function") flowAssist(id, "課程");   // 2.0：獨立挑戰期間看課程＝這次用了輔助
  lessonOpen = id; quizSession = {ok:{}, bad:{}, hint:{}, lad:{}};
  var built = lessonHTML(id, direct), panel = document.getElementById("lesson-panel");
  panel.innerHTML = built.html;
  Array.prototype.forEach.call(panel.querySelectorAll("[data-pv]"), function(host){ var bi = +host.getAttribute("data-pv"); paintAny(host, built.pv[bi], built.pvo[bi]); });
  var ta = document.getElementById("try-"+id);
  tryDone = false;
  if (direct && ta && readingPlace.id === id && readingPlace.code != null) ta.value = readingPlace.code;
  if (ta){ paintAny(document.getElementById("try-pv"), ta.value, trOpts(LESSONS[id])).then(updateTryGoals); }
  document.getElementById("lesson").hidden = false;
  document.body.style.overflow = "hidden";
  panel.scrollTop = 0;
  refreshLesson();
  setupLessonPages(panel, direct && readingPlace.id === id ? readingPlace.page : 0);
  var c = document.getElementById("lesson-close"); if (c) c.focus();
  if (direct && readingPlace.id === id && (!compactLesson.matches || readingPlace.page === lessonPage)) panel.scrollTop = readingPlace.y;
  updateLessonLinks();
}
/* ---------- 小測驗的回想提示 ----------
   想不起來時一段一段給：先刪掉一個錯的選項，再指回課程裡講過的那一段（附上挖空的原句）。
   答錯一次會自動多給一段。提示只是幫忙回想，不影響通過。 */
function quizLadder(qi){
  var L = LESSONS[lessonOpen], it = L.quiz[qi];
  if (!quizSession.lad[qi]) quizSession.lad[qi] = hintLadder(L, {kind:"mc", q:it.q, o:it.o, a:it.a, why:it.why}, {seed:qi + lessonOpen.length, skip:Object.keys(quizSession.bad[qi] || {}).map(Number)});
  return quizSession.lad[qi];
}
function quizHintStepHTML(step, n, qi){
  if (step.kind === "lesson"){
    var where = step.h ? "課程的「" + esc(step.h) + "」這一段" : "課程裡講過";
    return '<div class="hintbox"><b>提示 ' + n + '．回到課本</b><span>' + where + (step.text ? "：" + fmt(step.text) : "，回去看看怎麼說的。") + '</span>' +
      (step.bi >= 0 ? '<button class="linkbtn" data-act="quiz-goto" data-qi="' + qi + '" data-bi="' + step.bi + '">' + ICON.book + '捲到這一段看看</button>' : "") + '</div>';
  }
  return '<div class="hintbox"><b>提示 ' + n + '．線索</b><span>' + fmt(step.text) + '</span></div>';
}
function quizHintRender(qi){
  var box = document.getElementById("qh-" + qi), row = document.getElementById("qhr-" + qi); if (!box) return;
  var lad = quizLadder(qi), n = Math.min(quizSession.hint[qi] || 0, lad.length), done = !!quizSession.ok[qi];
  box.innerHTML = lad.slice(0, n).map(function(s, i){ return quizHintStepHTML(s, i + 1, qi); }).join("");
  lad.slice(0, n).forEach(function(s){
    if (s.kind !== "elim" || done) return;
    var b = document.querySelector('.qopt[data-qi="' + qi + '"][data-oi="' + s.oi + '"]');
    if (b){ b.disabled = true; b.classList.add("elim"); b.setAttribute("aria-label", b.textContent + "（提示：不是答案）"); }
  });
  if (row){
    row.hidden = done || n >= lad.length;
    var btn = row.querySelector("button"); if (btn) btn.textContent = n ? "再給一點提示（" + (n + 1) + " / " + lad.length + "）" : "想不起來？給我提示";
  }
  if (done) box.innerHTML = "";
}
function quizHint(qi, auto){
  var lad = quizLadder(qi), n = quizSession.hint[qi] || 0;
  if (n >= lad.length) return;
  quizSession.hint[qi] = n + 1; quizHintRender(qi);
  if (!auto){ var hb = document.querySelector("#qh-" + qi + " .hintbox:last-child"); if (hb) hb.setAttribute("tabindex", "-1"), hb.focus(); }
}
function quizGoto(qi, bi){
  var el = document.getElementById("lb-" + bi); if (!el) return;
  Array.prototype.forEach.call(document.querySelectorAll(".quiz-back"), function(x){ x.remove(); });
  Array.prototype.forEach.call(document.querySelectorAll(".hint-flash"), function(x){ x.classList.remove("hint-flash"); });
  if (compactLesson.matches) showLessonPage(+el.dataset.page);
  el.classList.add("hint-flash");
  var back = document.createElement("div"); back.className = "row quiz-back";
  back.innerHTML = '<button class="btn small" data-act="quiz-back" data-qi="' + qi + '">看完了，回到第 ' + (qi + 1) + ' 題</button>';
  el.parentNode.insertBefore(back, el.nextSibling);
  el.scrollIntoView({block:"center"});
  var bb = back.querySelector("button"); if (bb) bb.focus({preventScroll:true});
}
function quizBack(qi){
  Array.prototype.forEach.call(document.querySelectorAll(".quiz-back"), function(x){ x.remove(); });
  Array.prototype.forEach.call(document.querySelectorAll(".hint-flash"), function(x){ x.classList.remove("hint-flash"); });
  var q = document.getElementById("qfb-" + qi); if (!q) return;
  if (compactLesson.matches) showLessonPage(quizPage + qi);
  var item = q.parentNode; item.scrollIntoView({block:"center"});
  var first = item.querySelector(".qopt:not(:disabled)") || item.querySelector("button"); if (first) first.focus({preventScroll:true});
}
// 僅在這個分頁暫存閱讀位置，不將程式碼或測驗答案存入同步資料。
var readingPlace = {};
function updateLessonLinks(){
  var panel = document.getElementById("lesson-panel"), links = panel.querySelector(".lesson-links");
  if (!links || !lessonOpen || compactLesson.matches) return;
  var line = links.getBoundingClientRect().bottom + 28, current = "lesson-intro";
  links.querySelectorAll("[data-to]").forEach(function(btn){
    if (document.getElementById(btn.dataset.to).getBoundingClientRect().top <= line) current = btn.dataset.to;
  });
  links.querySelectorAll("[data-to]").forEach(function(btn){
    if (btn.dataset.to === current) btn.setAttribute("aria-current","location");
    else btn.removeAttribute("aria-current");
  });
}
document.getElementById("lesson-panel").addEventListener("scroll", updateLessonLinks);
document.addEventListener("click", function(e){
  var btn = e.target.closest("#lesson [data-act]");
  if (!btn || !lessonOpen) return;
  if (btn.dataset.act === "lesson-jump"){
    if (compactLesson.matches){
      var dest = btn.dataset.to;
      showLessonPage(dest === "lesson-quiz" ? quizPage + currentQuestion : dest === "lesson-try" ? quizPage - 1 : lastConcept);
      return;
    }
    var target = document.getElementById(btn.dataset.to);
    target.focus({preventScroll:true}); target.scrollIntoView({block:"start"});
  }
  if (btn.dataset.act === "read-next" && lessonOpen === flowOpen){
    flowV2().seen = fq2FlowSeen(st, lessonOpen, today()); flowSave();
    readingPlace = {}; closeLesson(true);
  }
});
function closeLesson(finishedReading){
  var id = lessonOpen;
  var pause = !finishedReading && id && id === flowOpen && document.querySelector("#lesson .read-next") && !st.quiz[id] && !st.guide[id];
  if (pause){
    var draft = document.getElementById("try-" + id);
    readingPlace = {id:id, page:lessonPage, y:document.getElementById("lesson-panel").scrollTop, code:draft && draft.value};
  } else if (readingPlace.id === id) readingPlace = {};
  document.getElementById("lesson").hidden = true;
  document.body.style.overflow = "";
  lessonOpen = null;
  var back = id && document.querySelector('#dlg-box [data-act="lesson"][data-q="'+id+'"]');
  if (back) back.focus({preventScroll:true});
  if (pause) closeFlow();
  else if (typeof flowAfterPanel === "function") flowAfterPanel();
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

/* 手機以課文小標分頁。保留同一份 DOM，範例、草稿與答題狀態不會因換頁重建。 */
var compactLesson = window.matchMedia("(max-width: 700px)");
var lessonPage = 0, lastConcept = 0, currentQuestion = 0, conceptCount = 0, quizPage = 0;
function setupLessonPages(panel, resume){
  var page = 0, heading = false;
  panel.querySelectorAll("#lesson-copy > *").forEach(function(block){
    if (block.tagName === "H3"){
      if (heading) page++;
      heading = true;
    }
    block.dataset.page = page;
  });
  conceptCount = page + 1;
  quizPage = conceptCount + (panel.querySelector("#lesson-try") ? 1 : 0);
  currentQuestion = lastConcept = 0;
  panel.insertAdjacentHTML("beforeend", '<div class="study-dock"><button class="btn ghost" data-act="study-back">上一步</button><button class="btn green" data-act="study-next"></button></div>');
  panel.querySelector(".lesson-links").insertAdjacentHTML("afterend", '<div class="study-meter"><span aria-live="polite"></span><progress aria-label="目前位置"></progress></div>');
  showLessonPage(Math.min(resume || 0, quizPage), true);
}
function showLessonPage(page, initial){
  if (!lessonOpen) return;
  var panel = document.getElementById("lesson-panel"), count = LESSONS[lessonOpen].quiz.length;
  var end = quizPage + count;
  lessonPage = Math.max(0, Math.min(page, end));
  var concept = lessonPage < conceptCount, quiz = lessonPage >= quizPage && lessonPage < end;
  if (concept) lastConcept = lessonPage;
  panel.querySelectorAll(".quiz-back").forEach(function(back){
    back.classList.toggle("page-away", !concept || +back.previousElementSibling.dataset.page !== lessonPage);
  });
  if (quiz) currentQuestion = lessonPage - quizPage;
  var active = concept ? "lesson-intro" : lessonPage < quizPage ? "lesson-try" : "lesson-quiz";
  panel.querySelectorAll(".lesson-links [data-to]").forEach(function(b){
    if (b.dataset.to === active) b.setAttribute("aria-current","location");
    else b.removeAttribute("aria-current");
  });
  panel.querySelectorAll("#lesson-intro,.g-callout").forEach(function(el){ el.classList.toggle("page-away", lessonPage !== 0); });
  panel.querySelector("#lesson-copy").classList.toggle("page-away", !concept);
  panel.querySelectorAll("#lesson-copy > [data-page]").forEach(function(el){ el.classList.toggle("page-away", +el.dataset.page !== lessonPage); });
  var tr = panel.querySelector("#lesson-try");
  if (tr) tr.classList.toggle("page-away", active !== "lesson-try");
  panel.querySelector("#lesson-quiz").classList.toggle("page-away", !quiz);
  panel.querySelectorAll(".qitem").forEach(function(el, i){ el.classList.toggle("page-away", i !== currentQuestion); });
  panel.querySelectorAll("#lesson-cards,#lesson-cards + section").forEach(function(el){ el.classList.toggle("page-away", lessonPage !== end); });
  var results = panel.querySelector(".study-reward");
  if (lessonPage === end && !results){
    panel.querySelector("#lesson-cards").insertAdjacentHTML("beforebegin", '<div class="study-reward">' + bitArt("cheer", "quiz-bit") + '<div><strong>小測驗全對！</strong><p>答對 ' + count + ' 題 · 已解鎖 ' + (LESSONS[lessonOpen].cards || []).length + ' 張知識卡</p></div></div>');
  } else if (lessonPage !== end && results) results.remove();
  var meter = panel.querySelector(".study-meter"), progress = meter.querySelector("progress");
  progress.max = concept ? conceptCount : quiz ? count : 1;
  progress.value = concept ? lessonPage + 1 : quiz ? currentQuestion + 1 : 1;
  meter.querySelector("span").textContent = (concept ? "觀念" : quiz ? "小測驗" : lessonPage === end ? "本課成果" : "動手練習") +
    (concept || quiz ? "  " + progress.value + " / " + progress.max : "");
  panel.querySelector('[data-act="study-back"]').hidden = lessonPage === 0;
  var next = panel.querySelector('[data-act="study-next"]');
  next.disabled = quiz && !quizSession.ok[currentQuestion];
  dockFeedback(panel, quiz && !next.disabled ? currentQuestion : -1);
  next.textContent = lessonPage === end ? (flowOpen ? "回到學習流程" : "結束本課") : quiz ? (next.disabled ? "請選擇答案" : currentQuestion + 1 < count ? "繼續" : "查看學習成果") :
    lessonPage + 1 < conceptCount ? "下一段" : lessonPage + 1 < quizPage ? "動手練習" : "開始小測驗";
  if (!initial && compactLesson.matches){
    document.getElementById("toast").classList.remove("show");
    panel.scrollTop = 0;
    meter.tabIndex = -1; meter.focus({preventScroll:true});
  }
}
/* 手機版答對時，把解說搬到畫面底部、和「繼續」按鈕放在一起（多鄰國的底部回饋列）。
   換題或答錯時搬回題目下方；元素本身不重建，id 和朗讀（aria-live）都不變。 */
function dockFeedback(panel, qi){
  var dock = panel.querySelector(".study-dock"); if (!dock) return;
  var held = dock.querySelector(".qfb");
  if (held && (qi < 0 || held.id !== "qfb-" + qi)){
    var home = document.getElementById("qh-" + held.id.slice(4));
    if (home) home.parentNode.insertBefore(held, home);
    held = null;
  }
  var fb = qi >= 0 && document.getElementById("qfb-" + qi);
  var ok = !!(fb && fb.classList.contains("ok"));
  if (ok && !held) dock.insertBefore(fb, dock.firstChild);
  dock.classList.toggle("dock-ok", ok);
}
document.addEventListener("click", function(e){
  var btn = e.target.closest("#lesson-panel [data-act]");
  if (!btn || !lessonOpen || !compactLesson.matches) return;
  if (btn.dataset.act === "study-back") showLessonPage(lessonPage - 1);
  if (btn.dataset.act === "study-next"){
    if (lessonPage === quizPage + LESSONS[lessonOpen].quiz.length) closeLesson();
    else showLessonPage(lessonPage + 1);
  }
});
compactLesson.addEventListener("change", function(){
  if (!lessonOpen) return;
  if (compactLesson.matches){
    var current = document.querySelector("#lesson-panel .lesson-links [aria-current]");
    if (current && current.dataset.to === "lesson-quiz"){
      var first = LESSONS[lessonOpen].quiz.findIndex(function(q,i){ return !quizSession.ok[i]; });
      showLessonPage(quizPage + (first < 0 ? currentQuestion : first));
    } else if (current && current.dataset.to === "lesson-try") showLessonPage(quizPage - 1);
    else showLessonPage(lastConcept);
  }
  else {
    var panel = document.getElementById("lesson-panel");
    dockFeedback(panel, -1);   // 桌面版沒有底部列：解說搬回題目下方
    var target = panel.querySelector(".qitem:not(.page-away)");
    if (lessonPage >= quizPage && target) target.scrollIntoView({block:"start"});
    else (panel.querySelector("#lesson-try:not(.page-away),#lesson-copy > [data-page]:not(.page-away)") || panel).scrollIntoView({block:"start"});
    updateLessonLinks();
  }
});
