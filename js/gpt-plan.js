/* GPT 學習規劃：把目前的進度整理成一段提示詞，複製到 ChatGPT；GPT 回覆的計畫（JSON）貼回來，存成「本週計畫」。
   不呼叫任何 API、不需要金鑰。計畫存在 st.gpt（跟著存檔和雲端同步）：
     {at:"匯入日期", start:"第一天", note:"GPT 的說明", days:[{date, focus, items:[{id, t, min, done}]}]}
   id 是任務 id（例如 c8），GPT 給的 id 不存在時當成一般待辦。要在 memory.js 之後、main.js 之前載入。 */
"use strict";

var GPT_DAYS = 7;
var gptUI = {reply:"", err:""};

function gptWeekday(d){ return "日一二三四五六".charAt(memParse(d).getDay()); }
function gptQuestTitle(id){ var e = QUEST_INDEX[id]; return e ? e.q.t : ""; }
function gptQuestStatus(id){
  if (st.done[id]) return "已完成";
  if (!st.quiz[id] && !st.work[id]) return "未開始";
  var s = [];
  if (LESSONS[id]) s.push(st.quiz[id] ? "小測驗已過" : "小測驗未過");
  if (WORK[id]) s.push(st.work[id] ? "練功場已合格" : "練功場未做");
  return s.join("、") || "未開始";
}
/* 接下來可以做的任務：已開放、沒完成；P0 → P1 → P2，同優先看對應驗收日 */
function gptOpenQuests(limit){
  var list = [];
  STAGES.forEach(function(sg){ sg.quests.forEach(function(q){ if (!st.done[q.id] && questOpen(q.id)) list.push(q.id); }); });
  var due = function(id){ var m = MS_INDEX[metaOf(id).due]; return m ? m.date : "9999"; };
  list.sort(function(a, b){ var ma = metaOf(a), mb = metaOf(b); return ma.pri < mb.pri ? -1 : ma.pri > mb.pri ? 1 : due(a) < due(b) ? -1 : due(a) > due(b) ? 1 : 0; });
  return list.slice(0, limit);
}
function gptPrompt(){
  var now = today(), m = st.mem, s = stats(), mode = MEM_MODES[(m.settings && m.settings.mode) || "60"] || MEM_MODES["60"];
  var total = 0, done = 0;
  STAGES.forEach(function(sg){ sg.quests.forEach(function(q){ total++; if (st.done[q.id]) done++; }); });
  var L = [];
  L.push("你是我的前端學習教練。我是 UI/UX 設計師，正在公司的新人訓練裡學前端（HTML、CSS、Tailwind、Vue 元件、Git、Storybook、設計系統）。請根據下面的進度，幫我排接下來 " + GPT_DAYS + " 天的學習計畫。");
  L.push("");
  L.push("## 基本狀況");
  L.push("- 今天：" + now + "（星期" + gptWeekday(now) + "）");
  L.push("- 每天可以學：約 " + mode.total + " 分鐘（" + mode.n + "；建議分配：複習 " + mode.review + "、新課 " + mode.learn + "、動手做 " + mode.build + "、筆記 " + mode.note + " 分鐘）");
  L.push("- 學習網站進度：任務 " + done + " / " + total + "，目前區域：" + STAGES[currentStage()].name + "，XP " + s.xp + "，連續 " + s.streak + " 天");
  var ms = MILESTONES.filter(function(x){ return x.date >= now; });
  if (ms.length){
    L.push("");
    L.push("## 公司驗收時程（最重要，日期不能改）");
    ms.forEach(function(x){
      var qs = [], ok = 0;
      x.items.forEach(function(it){ (it.q || []).forEach(function(id){ qs.push(id); if (st.done[id]) ok++; }); });
      L.push("- " + x.date + "（剩 " + memDiff(now, x.date) + " 天）" + x.t + (qs.length ? "：相關任務完成 " + ok + " / " + qs.length : "：教材由公司提供") + (x.soft && x.soft.date >= now ? "；" + x.soft.date + " " + x.soft.t : ""));
    });
  }
  if (st.prFlow && st.prFlow.s) L.push("- 正式 PR 進度：" + PR_STEPS[st.prFlow.s].n);
  L.push("");
  L.push("## 接下來可以做的任務（id｜名稱｜優先｜預估分鐘｜狀態｜前置）");
  gptOpenQuests(18).forEach(function(id){
    var me = metaOf(id), pre = me.pre.filter(function(p){ return !st.done[p] && !st.quiz[p]; });
    L.push("- " + id + "｜" + gptQuestTitle(id) + "｜" + me.pri + "｜" + me.min + "｜" + gptQuestStatus(id) + (pre.length ? "｜還沒學：" + pre.join(" ") : ""));
  });
  var up = memUpcoming(m, now, GPT_DAYS), abyss = memOpenAbyss(m);
  var weak = Object.keys(m.items).filter(function(k){ var it = m.items[k]; return it.masteryLevel <= 1 || it.incorrectCount > it.correctCount; })
    .sort(function(a, b){ return m.items[a].masteryLevel - m.items[b].masteryLevel; }).slice(0, 8);
  L.push("");
  L.push("## 記憶殿堂（間隔複習）");
  L.push("- 已加入複習的知識點：" + Object.keys(m.items).length + " 個；每天複習上限 " + memCap(m) + " 個");
  L.push("- 未來 " + GPT_DAYS + " 天每天到期：" + up.map(function(u){ return u.date.slice(5) + " " + u.n + " 個"; }).join("、"));
  L.push("- 錯題深淵還沒解決：" + abyss.length + " 題");
  if (weak.length) L.push("- 比較弱的知識點：" + weak.map(function(k){ return k + " " + (gptQuestTitle(k) || k) + "（Lv." + m.items[k].masteryLevel + "）"; }).join("、"));
  L.push("");
  L.push("## 規劃原則");
  L.push("1. 每天先做到期複習（約 " + mode.review + " 分鐘），再學新任務。");
  L.push("2. 優先排 P0、而且對應驗收日比較近的任務；前置知識還沒學的，先排前置。");
  L.push("3. 每天總時間不要超過 " + mode.total + " 分鐘；週末可以多一點，但要讓我休息至少半天。");
  L.push("4. 只能用上面列出的任務 id；複習、錯題、筆記、休息這類項目 id 寫 \"\"。");
  L.push("5. 卡住超過 20 分鐘就先停，把問題記下來問 Mentor。");
  L.push("");
  L.push("## 回覆格式");
  L.push("先用 3–5 句話說明這週的重點和理由，然後給一段 ```json 程式碼區塊，格式如下（日期從 " + now + " 開始，連續 " + GPT_DAYS + " 天）：");
  L.push("```json");
  var ex = gptOpenQuests(1)[0] || "";
  L.push('{"note":"這週的重點","days":[{"date":"' + now + '","focus":"今天的主題","items":[{"id":"","t":"到期複習","min":' + mode.review + '},{"id":"' + ex + '","t":"' + (ex ? "讀 " + ex + " 課程並通過小測驗" : "動手做") + '","min":40}]}]}');
  L.push("```");
  return L.join("\n");
}

/* 解析 GPT 的回覆：找 ```json 區塊，找不到就找第一個 { 到最後一個 } */
function gptParse(text){
  text = String(text || "");
  var m = /```(?:json)?\s*([\s\S]*?)```/i.exec(text), raw = m ? m[1] : "";
  if (!raw){ var a = text.indexOf("{"), b = text.lastIndexOf("}"); if (a >= 0 && b > a) raw = text.slice(a, b + 1); }
  if (!raw) return {err:"找不到計畫的 JSON。請確認有把 GPT 回覆裡的 ```json 區塊一起貼上。"};
  var x;
  try { x = JSON.parse(raw); } catch(e){ return {err:"JSON 格式有錯，沒辦法讀。可以請 GPT「只重新輸出 JSON 區塊」，再貼一次。"}; }
  if (!x || !Array.isArray(x.days) || !x.days.length) return {err:"JSON 裡沒有 days（每天的計畫）。"};
  var days = [];
  x.days.slice(0, 14).forEach(function(d){
    if (!d || !memIsDate(d.date) || !Array.isArray(d.items)) return;
    var items = d.items.slice(0, 12).map(function(it){
      if (!it) return null;
      var id = typeof it.id === "string" && QUEST_INDEX[it.id.trim()] ? it.id.trim() : "";
      var t = String(it.t || it.title || (id ? gptQuestTitle(id) : "")).slice(0, 80).trim();
      var min = Math.max(0, Math.min(240, Math.round(+it.min || 0)));
      return t ? {id:id, t:t, min:min, done:false} : null;
    }).filter(Boolean);
    if (items.length) days.push({date:d.date, focus:String(d.focus || "").slice(0, 60), items:items});
  });
  if (!days.length) return {err:"days 裡沒有可以用的日期和項目（日期要是 YYYY-MM-DD）。"};
  days.sort(function(a, b){ return a.date < b.date ? -1 : 1; });
  return {plan:{at:today(), start:days[0].date, note:String(x.note || "").slice(0, 400), days:days}};
}
function gptPlan(){ var g = st.gpt; return g && Array.isArray(g.days) && g.days.length ? g : null; }
function gptDay(date){ var g = gptPlan(); if (!g) return null; for (var i = 0; i < g.days.length; i++) if (g.days[i].date === date) return {i:i, d:g.days[i]}; return null; }

/* ---------- 首頁卡片 ---------- */
function gptItemHTML(di, ii, it){
  var lbl = esc(it.t) + (it.min ? '<span class="hint"> · ' + it.min + ' 分</span>' : "");
  return '<li class="' + (it.done ? "ok" : "") + '"><button class="gpt-check" data-act="gpt-done" data-d="' + di + '" data-i="' + ii + '" aria-pressed="' + !!it.done + '" aria-label="' + (it.done ? "取消完成：" : "標記完成：") + esc(it.t) + '"><span class="box" aria-hidden="true"></span></button>' +
    '<span class="txt">' + (it.id ? '<button class="linkbtn" data-act="quest" data-q="' + it.id + '">' + lbl + '</button>' : lbl) + '</span></li>';
}
function renderGptCard(){
  var el = document.getElementById("gptplan"); if (!el) return;
  var g = gptPlan(), now = today(), html = '<h3>本週學習計畫</h3>';
  if (!g){
    html += '<p class="hint">讓 ChatGPT 依照你的進度、到期複習和公司驗收日，排接下來 ' + GPT_DAYS + ' 天的計畫。不用 API 金鑰：複製提示詞、貼到 ChatGPT，再把回覆貼回來。</p>' +
      '<div><button class="btn" data-act="gpt-open">請 GPT 排計畫</button></div>';
  } else {
    var td = gptDay(now), last = g.days[g.days.length - 1].date;
    if (td){
      var n = td.d.items.filter(function(x){ return x.done; }).length;
      html += '<p class="hint">今天（' + now.slice(5) + '）' + (td.d.focus ? "：" + esc(td.d.focus) : "") + '　' + n + ' / ' + td.d.items.length + '</p>' +
        '<ul class="daily gpt-list">' + td.d.items.map(function(it, ii){ return gptItemHTML(td.i, ii, it); }).join("") + '</ul>';
    } else if (now < g.start){
      html += '<p class="hint">計畫從 ' + g.start.slice(5) + ' 開始。</p>';
    } else {
      html += '<p class="hint">這份計畫到 ' + last.slice(5) + ' 結束了。請 GPT 依照最新進度再排一份吧。</p>';
    }
    html += '<div class="row"><button class="btn ghost small" data-act="gpt-open">' + (now > last ? "重新排計畫" : "看整週／重新排") + '</button></div>';
  }
  el.innerHTML = html;
}

/* ---------- 對話框 ---------- */
function gptOpen(){ dlgOpener = document.activeElement; gptUI.err = ""; dlgState = {t:"gpt"}; showDlg(); }
function renderGptDlg(box, closeBtn){
  var g = gptPlan(), html = closeBtn + '<span class="px-label gold">GPT Plan</span><h2 id="dlg-title">請 GPT 排學習計畫</h2>';
  if (g){
    html += '<h3>目前的計畫（' + g.days[0].date.slice(5) + '–' + g.days[g.days.length - 1].date.slice(5) + '）</h3>' + (g.note ? '<p class="g-say">' + esc(g.note) + '</p>' : "") +
      '<div class="gpt-week">' + g.days.map(function(d, di){
        return '<section><h4>' + d.date.slice(5) + '（' + gptWeekday(d.date) + '）' + (d.focus ? ' ' + esc(d.focus) : "") + '</h4><ul class="daily gpt-list">' + d.items.map(function(it, ii){ return gptItemHTML(di, ii, it); }).join("") + '</ul></section>';
      }).join("") + '</div>' +
      '<div class="row"><button class="linkbtn" data-act="gpt-clear">刪除這份計畫</button></div>';
  }
  html += '<h3>1. 複製提示詞，貼到 ChatGPT</h3>' +
    '<p class="hint">內容是你目前的進度、到期複習、比較弱的知識點和公司驗收日，每次打開都是最新的。</p>' +
    '<textarea class="gpt-ta" id="gpt-prompt" readonly aria-label="給 GPT 的提示詞">' + esc(gptPrompt()) + '</textarea>' +
    '<div class="row"><button class="btn" data-act="gpt-copy">複製提示詞</button><a class="btn ghost" href="https://chatgpt.com/" target="_blank" rel="noopener">打開 ChatGPT ↗</a></div>' +
    '<h3>2. 把 GPT 的回覆整段貼回來</h3>' +
    '<textarea class="gpt-ta" id="gpt-reply" aria-label="GPT 的回覆" placeholder="把 GPT 的回覆整段貼在這裡（要包含 ```json 的部分）">' + esc(gptUI.reply) + '</textarea>' +
    (gptUI.err ? '<p class="hint gpt-err" role="alert">' + esc(gptUI.err) + '</p>' : "") +
    '<div class="row"><button class="btn green" data-act="gpt-import">' + (g ? "用新的計畫取代" : "存成本週計畫") + '</button></div>';
  box.innerHTML = html;
}

document.addEventListener("input", function(e){ if (e.target && e.target.id === "gpt-reply") gptUI.reply = e.target.value; });
document.addEventListener("click", function(e){
  var el = e.target.closest("[data-act]"); if (!el || el.disabled) return;
  var act = el.getAttribute("data-act"), before;
  if (act === "gpt-open"){ gptOpen(); return; }
  if (act === "gpt-copy"){
    var ta = document.getElementById("gpt-prompt"), txt = ta ? ta.value : gptPrompt();
    var manual = function(){ if (ta){ ta.focus(); ta.select(); } toast("請按 Ctrl+C（Mac 按 Cmd+C）複製已選取的提示詞"); };
    try { navigator.clipboard.writeText(txt).then(function(){ toast("已複製，貼到 ChatGPT 吧"); }, manual); } catch(err){ manual(); }
    return;
  }
  if (act === "gpt-import"){
    var r = gptParse(gptUI.reply);
    if (r.err){ gptUI.err = r.err; renderDlg(); var rp = document.getElementById("gpt-reply"); if (rp) rp.focus(); return; }
    before = stats(); st.gpt = r.plan; gptUI.reply = ""; gptUI.err = "";
    commit(before); toast("已存成本週計畫：" + r.plan.days.length + " 天"); return;
  }
  if (act === "gpt-done"){
    var g = gptPlan(), d = g && g.days[+el.getAttribute("data-d")], it = d && d.items[+el.getAttribute("data-i")];
    if (!it) return;
    before = stats(); it.done = !it.done; commit(before); return;
  }
  if (act === "gpt-clear"){ before = stats(); st.gpt = null; commit(before); toast("計畫已刪除"); return; }
});
