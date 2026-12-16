/* 記憶殿堂 Memory Sanctuary：畫面與操作。
   排程和熟練度的規則在 memory-core.js，題庫在 memory-bank.js。這個檔案只負責：
   今日複習入口、每日學習流程（30／60／90 分鐘、忙碌模式）、未來七天排程、熟練度總覽、錯題練習、
   每週記憶試煉、知識卡挑戰、學習筆記（費曼學習法）、學習歷史與趨勢、存檔備份與還原。
   要在 company.js 之後、main.js 之前載入。 */
"use strict";

var memUI = {drafts:{}, q:"", note:"", abyssAll:false, notesAll:false};

function memTitle(kid){ var e = QUEST_INDEX[kid]; return e ? e.q.t : kid; }
function memRegion(kid){ var e = QUEST_INDEX[kid]; return e ? "Lv" + e.stage + " " + REGIONS[e.stage].name : ""; }
function memLv(lv){ return '<span class="mtag m' + lv + '">Lv.' + lv + ' ' + esc(MASTERY[lv].n) + '</span>'; }
function memIndep(kid){ return !!(st.level[kid] && st.level[kid].lv >= 3); }
function memKnowledge(){ return Object.keys(LESSONS).filter(function(k){ return QUEST_INDEX[k] && (LESSONS[k].quiz || []).length; }); }
function memCode(c){ return c ? '<pre class="mem-code"><code>' + esc(c) + '</code></pre>' : ""; }
function memMode(){ return MEM_MODES[st.mem.settings.mode] ? st.mem.settings.mode : "60"; }
function memDueCount(){ return st.mem ? memQueue(st.mem, today(), null, memPriFn(today())).length : 0; }

/* ---------- 主畫面 ---------- */
function renderMemory(){
  var el = document.getElementById("memory"); if (!el || !st.mem) return;
  var m = st.mem, now = today(), pri = memPriFn(now), queue = memQueue(m, now, null, pri), due = memDue(m, now);
  var sub = document.getElementById("memory-sub");
  if (sub) sub.textContent = Object.keys(m.items).length ? "今天待複習 " + queue.length + " 個知識點" : "通過任何一課的小測驗，知識點就會加入複習排程";
  var expanded = Array.from(el.querySelectorAll("details[id][open]"), function(d){ return d.id; });
  function group(id, title, content){
    return '<details class="card plan-more mem-group" id="' + id + '"><summary>' + title + '</summary><div class="mem-grid">' + content + '</div></details>';
  }
  var info = '<p class="hint mem-wide">複習間隔為 1、3、7、14、30、60、90 天。熟練度 Lv.0–5 依練習表現估算，不是真實的大腦記憶保留率，也不影響任務進度或 XP。</p>';
  el.innerHTML = memSecToday(m, now, queue, due, pri) +
    group("mem-errors", "錯題練習 · " + memOpenAbyss(m).length + " 題待練習", memSecAbyss(m, now)) +
    group("mem-journal", "學習筆記 · " + memNoteCount(m) + " 則", memSecNotes(m)) +
    group("mem-progress", "複習日程與熟練度", memSecWeek(m, now) + memSecMastery(m, now) + info + memSecHistory(m, now)) +
    group("mem-challenges", "每週試煉與知識卡挑戰", memSecTrial(m, now) + memSecCodex(m));
  expanded.forEach(function(id){ var d = document.getElementById(id); if (d) d.open = true; });
}

function memSecToday(m, now, queue, due, pri){
  var mode = memMode(), M = MEM_MODES[mode], cap = memCap(m), doneToday = memReviewedToday(m, now);
  var modes = Object.keys(MEM_MODES).map(function(k){ return '<button class="btn ghost small" data-act="mem-mode" data-m="' + k + '" aria-pressed="' + (k === mode) + '">' + esc(MEM_MODES[k].n) + '</button>'; }).join("");
  var n = Math.min(M.items, queue.length);
  var step1 = queue.length ? '<button class="btn" data-act="mem-start">開始每日複習（' + n + ' 題）</button>' :
    (doneToday ? '<span class="pass-tag">今天的複習完成了（' + doneToday + ' 個知識點）</span>' : '<span class="hint">今天沒有到期的知識點。</span>');
  if (!queue.length) step1 += '<button class="btn secondary" data-act="view" data-v="world">查看今天的學習任務</button>';
  var rows = ['<li><b>舊知識複習 · ' + M.review + ' 分鐘</b><span class="hint">今天到期 ' + queue.length + ' 個（每日上限 ' + cap + '，已複習 ' + doneToday + '）</span></li>'];
  if (M.learn){
    var ci = currentStage(), nid = nextQuestId(ci), co = Object.keys(QUEST_INDEX).filter(function(id){ return isCompany(id) && !st.done[id] && metaOf(id).pri === "P0"; })[0];
    rows.push('<li><b>新知識學習 · ' + M.learn + ' 分鐘</b><span class="hint">照原本的主線或公司實務支線往前走，複習不會擋住它們。</span><span class="row">' +
      (nid ? '<button class="btn sky small" data-act="quest" data-q="' + nid + '">主線：' + esc(memTitle(nid)) + '</button>' : "") +
      (co ? '<button class="btn ghost small" data-act="quest" data-q="' + co + '">支線：' + esc(memTitle(co)) + '</button>' : "") + '</span></li>');
  }
  if (M.build){
    var b = Object.keys(QUEST_INDEX).filter(function(id){ return WORK[id] && st.work[id] && levelOf(id) < 3 && questOpen(id); }).sort(function(a, c){ return (m.items[a] ? m.items[a].masteryLevel : 9) - (m.items[c] ? m.items[c].masteryLevel : 9); })[0];
    rows.push('<li><b>獨立實作 · ' + M.build + ' 分鐘</b><span class="hint">不看提示，從起始程式碼重做一題做過的程式實作。</span>' +
      (b ? '<button class="btn ghost small" data-act="work-indep" data-k="' + b + '">獨立挑戰：' + esc(memTitle(b)) + '</button>' : '<span class="hint">目前沒有可以獨立挑戰的題目（要先在程式實作合格過）。</span>') + '</li>');
  }
  if (M.note){
    var nk = Object.keys(m.items).filter(function(k){ return memNoteEmpty(m.notes[k]); }).sort(function(a, c){ return m.items[c].masteryLevel - m.items[a].masteryLevel; })[0];
    rows.push('<li><b>知識筆記 · ' + M.note + ' 分鐘（選填）</b><span class="hint">用自己的話寫四個問題，不寫也不扣分。</span>' +
      (nk ? '<button class="btn ghost small" data-act="mem-note-open" data-k="' + nk + '">' + ICON.edit + '寫「' + esc(memTitle(nk)) + '」的筆記</button>' : '<span class="hint">學過的知識點都寫過筆記了。</span>') + '</li>');
  }
  var backlog = due.length - queue.length - doneToday;
  var first = queue.length ? '<p>先從「' + esc(memTitle(queue[0])) + '」開始 · 預留 ' + M.review + ' 分鐘</p>' : "";
  return '<section class="card panel mem-today"><h3>今日記憶複習</h3>' + first + step1 +
    '<details id="mem-settings"><summary>調整學習時間與上限 · ' + esc(M.n) + '</summary>' +
    '<div class="row mem-modes" role="group" aria-label="今天的學習時間">' + modes + '</div>' +
    '<ol class="mem-flow">' + rows.join("") + '</ol>' +
    (backlog > 0 ? '<p class="hint">還有 ' + backlog + ' 個到期的知識點超過今天的上限，會自動排到之後幾天，不會一次堆在同一天。</p>' : "") +
    '<p class="hint">複習不會鎖住任何任務；跳過一天也不會扣分、不會重設進度，排程會自動往後調整。' + (mode === "busy" ? "忙碌模式只做 5～10 分鐘的複習，其他都可以明天再說。" : "") + '</p>' +
    '<label class="hint mem-cap">每日複習上限 <select id="mem-cap">' + MEM_CAP_OPTIONS.map(function(c){ return '<option value="' + c + '"' + (c === memCap(m) ? " selected" : "") + '>' + c + ' 個知識點</option>'; }).join("") + '</select></label></details></section>';
}

function memSecWeek(m, now){
  var up = memUpcoming(m, now, 7), cap = memCap(m), max = Math.max(cap, 1);
  up.forEach(function(d){ if (d.n > max) max = d.n; });
  var wd = ["日","一","二","三","四","五","六"];
  return '<section class="card panel"><h3>未來七天的複習排程</h3><p class="hint">每天最多 ' + cap + ' 個知識點；超過的會自動往後排。今天包含已過期的。</p>' +
    '<ol class="mem-week">' + up.map(function(d, i){ var p = memParse(d.date);
      return '<li title="' + d.date + '：' + d.n + ' 個知識點"><span class="mw-n">' + d.n + '</span><span class="mw-bar"><b style="height:' + Math.round(d.n / max * 100) + '%"></b></span><span class="mw-d">' + (i === 0 ? "今天" : (p.getMonth() + 1) + "/" + p.getDate()) + '<br>週' + wd[p.getDay()] + '</span></li>'; }).join("") + '</ol></section>';
}

function memSecMastery(m, now){
  var ks = memKnowledge(), dist = [0,0,0,0,0,0];
  ks.forEach(function(k){ dist[m.items[k] ? m.items[k].masteryLevel : 0]++; });
  var bars = dist.map(function(n, lv){ return '<li><span class="md-l">' + memLv(lv) + '</span><span class="md-bar"><b class="m' + lv + '" style="width:' + (ks.length ? Math.round(n / ks.length * 100) : 0) + '%"></b></span><span class="md-n">' + n + '</span></li>'; }).join("");
  var groups = STAGES.map(function(sg, i){
    var ids = ks.filter(function(k){ return QUEST_INDEX[k].stage === i; }); if (!ids.length) return "";
    var learned = ids.filter(function(k){ return m.items[k]; }).length;
    return '<details class="lv-more"><summary>LV ' + i + ' ' + esc(REGIONS[i].name) + '（已學 ' + learned + ' / ' + ids.length + '）</summary><div class="ltable-wrap"><table class="lt mem-table"><thead><tr><th scope="col">知識點</th><th scope="col">熟練度（估算）</th><th scope="col">任務進度</th><th scope="col">下次複習</th><th scope="col">已獨立答對的題型</th></tr></thead><tbody>' +
      ids.map(function(k){
        var it = m.items[k], ty = {};
        if (it) it.reviewHistory.forEach(function(h){ if (h.k) ty[h.t] = 1; });
        var have = memTypesOf(k);
        return '<tr><td><button class="linkbtn" data-act="lesson" data-q="' + k + '">' + esc(memTitle(k)) + '</button></td><td>' + memLv(it ? it.masteryLevel : 0) + '</td>' +
          '<td>' + (st.done[k] ? '<span class="ok-ink">任務完成</span>' : '<span class="hint">未完成</span>') + '</td>' +
          '<td>' + (it ? (it.nextReviewAt <= now ? "今天" : md(it.nextReviewAt)) : "—") + '</td>' +
          '<td class="mem-types">' + MEM_TYPE_ORDER.map(function(t){ return have.indexOf(t) < 0 ? "" : '<span class="ty' + (ty[t] ? " on" : "") + '" title="' + MEM_TYPES[t] + (ty[t] ? "：已獨立答對" : "：還沒") + '">' + MEM_TYPES[t].slice(0, 2) + '</span>'; }).join("") + '</td></tr>';
      }).join("") + '</tbody></table></div></details>';
  }).join("");
  return '<section class="card panel mem-wide"><h3>知識熟練度總覽</h3>' +
    '<p class="hint">熟練度只看複習表現：隔 1 天以上、不靠提示的答對才算數；同一天重複答題、閱讀次數、XP 都不會讓它上升，答錯最多降 1 級。任務完成是另一回事，分開顯示。</p>' +
    '<ul class="mem-dist">' + bars + '</ul>' +
    '<details class="lv-more"><summary>每一級怎麼達成</summary><ul class="rules">' + MASTERY.map(function(L, i){ return '<li><b>Lv.' + i + ' ' + esc(L.n) + '</b>' + esc(L.how) + '</li>'; }).join("") +
    '<li><b>題型不足時</b>有些知識點的題庫只有觀念回憶題，熟練度最高估算到 Lv.2（通過程式實作獨立挑戰可到 Lv.3）。</li></ul></details>' + groups + '</section>';
}

function memSecAbyss(m, now){
  var open = memOpenAbyss(m).sort(function(a, b){ return m.abyss[b].last < m.abyss[a].last ? -1 : 1; }), solved = memSolvedCount(m);
  var list = (memUI.abyssAll ? open : open.slice(0, 6)).map(function(e){
    var a = m.abyss[e], it = m.items[a.kid];
    return '<li class="abyss-item"><div class="ab-head"><b>' + esc(memTitle(a.kid)) + '</b><span class="tag">' + esc(MEM_TYPES[a.t] || "") + '</span><span class="hint">答錯 ' + a.n + ' 次 · 下次複習 ' + (it ? (it.nextReviewAt <= now ? "今天" : md(it.nextReviewAt)) : "—") + '</span></div>' +
      '<div class="ab-q">' + fmt(a.q) + '</div>' + memCode(a.code) +
      '<dl class="ab-dl"><dt>你的答案</dt><dd>' + fmt(a.ans || "（沒有作答）") + '</dd><dt>正確答案</dt><dd>' + fmt(a.right) + '</dd>' + (a.why ? '<dt>解析</dt><dd>' + fmt(a.why) + '</dd>' : "") +
      '<dt>錯誤原因</dt><dd><select data-abyss="' + esc(e) + '" aria-label="錯誤原因"><option value="">（選一個）</option>' + MEM_REASONS.map(function(r){ return '<option' + (a.reason === r ? " selected" : "") + '>' + esc(r) + '</option>'; }).join("") + '</select></dd>' +
      (a.mix && a.mix.length ? '<dt>容易混淆</dt><dd>' + a.mix.filter(function(k){ return QUEST_INDEX[k]; }).map(function(k){ return '<button class="linkbtn" data-act="lesson" data-q="' + k + '">' + esc(memTitle(k)) + '</button>'; }).join("、") + '</dd>' : "") + '</dl></li>';
  }).join("");
  return '<section class="card panel mem-wide"><h3>錯題練習</h3>' +
    '<p class="hint">答錯、看了答案、或自評「忘記了」的題目會掉進這裡。再出現時會換成同一觀念的變化題；在到期複習中隔天以上連續答對 2 次，就會離開深淵。</p>' +
    '<p>深淵裡還有 <b>' + open.length + '</b> 題 · 已脫離 ' + solved + ' 題</p>' +
    (open.length ? '<div class="row"><button class="btn small" data-act="mem-abyss-start">練習變化題</button><span class="hint">到期的會算正式複習，沒到期的只算練習（不提升熟練度）。</span></div><ul class="abyss">' + list + '</ul>' +
      (open.length > 6 ? '<button class="linkbtn" data-act="mem-abyss-all">' + (memUI.abyssAll ? "只看最近 6 題" : "看全部 " + open.length + " 題") + '</button>' : "") : '<p class="hint">深淵是空的。</p>') + '</section>';
}

function memSecTrial(m, now){
  var wk = memWeekKey(now), T = m.trials[wk], learned = Object.keys(m.items).length;
  var past = Object.keys(m.trials).filter(function(w){ return w !== wk && m.trials[w].end; }).sort().reverse().slice(0, 4);
  var body;
  if (learned < 4) body = '<p class="hint">學過至少 4 個知識點（通過 4 課的小測驗）後，每週會有一場跨章節的記憶試煉。目前 ' + learned + ' 個。</p>';
  else if (!T) body = '<p>本週（' + md(wk) + ' 起）的試煉還沒開始。約 30～45 分鐘：12 題（觀念、程式碼閱讀、除錯、工作情境）＋ 1 題綜合實作。</p><p class="hint">只從你學過的知識點出題，優先：到期複習、曾經答錯、熟練度較低、公司即將驗收的重要技能。</p><button class="btn red" data-act="mem-trial-start">挑戰本週記憶試煉</button>';
  else if (!T.end) body = '<p>本週試煉進行中：已答 ' + T.qs.length + ' / ' + T.plan.length + ' 題。</p><button class="btn red" data-act="mem-trial-start">繼續試煉</button>';
  else body = memTrialResult(T);
  return '<section class="card panel"><h3>每週記憶試煉</h3>' + body +
    (past.length ? '<details class="lv-more"><summary>過去的試煉</summary><ul class="rules">' + past.map(function(w){ var P = m.trials[w]; return '<li>' + md(w) + ' 那一週：答對 ' + P.right + ' / ' + P.plan.length + (P.build && P.build.ok ? "，綜合實作通過" : "") + '</li>'; }).join("") + '</ul></details>' : "") + '</section>';
}
function memTrialResult(T){
  var by = {}; T.qs.forEach(function(q){ var b = by[q.t] || (by[q.t] = [0, 0]); b[1]++; if (q.r === "correct") b[0]++; });
  var b = T.build, bq = b && b.id && QUEST_INDEX[b.id];
  return '<p><span class="pass-tag">本週試煉完成</span> ' + esc(T.end) + ' · 答對 ' + T.right + ' / ' + T.plan.length + ' · 用時約 ' + (T.min || "?") + ' 分鐘</p>' +
    '<ul class="rules">' + MEM_TYPE_ORDER.filter(function(t){ return by[t]; }).map(function(t){ return '<li>' + MEM_TYPES[t] + '：' + by[t][0] + ' / ' + by[t][1] + '</li>'; }).join("") + '</ul>' +
    (bq ? (b.ok ? '<p class="pass-tag">綜合實作「' + esc(bq.q.t) + '」通過</p>' : '<p class="hint">綜合實作：在程式實作不看提示重做「' + esc(bq.q.t) + '」。</p><button class="btn ghost small" data-act="mem-trial-build">開始綜合實作</button>') : "");
}

function memSecCodex(m){
  var n = Object.keys(m.items).filter(function(k){ return (LESSONS[k].cards || []).length; }).length;
  return '<section class="card panel"><h3>知識卡挑戰</h3><p class="hint">從你已收集的知識卡抽 6 題，不同階段交錯出題，先在心裡回答再看選項。到期的知識點算正式複習；沒到期的只算練習，不提升熟練度，答錯會提早複習。</p>' +
    (n >= 3 ? '<button class="btn sky" data-act="mem-codex-start">開始圖鑑挑戰</button>' : '<p class="hint">先收集 3 課以上的知識卡。</p>') + '</section>';
}

function memNoteResults(m){
  var ks = memKnowledge().filter(function(k){ return m.items[k] || !memNoteEmpty(m.notes[k]); }), q = memUI.q.trim().toLowerCase();
  if (q) ks = ks.filter(function(k){ var n = m.notes[k] || {}; return (memTitle(k) + " " + MEM_NOTE_FIELDS.map(function(f){ return n[f.k] || ""; }).join(" ")).toLowerCase().indexOf(q) >= 0; });
  ks.sort(function(a, b){ return (memNoteEmpty(m.notes[a]) ? 1 : 0) - (memNoteEmpty(m.notes[b]) ? 1 : 0) || QUEST_INDEX[a].stage - QUEST_INDEX[b].stage; });
  var hidden = 0;
  if (!q && !memUI.notesAll){ var blank0 = 0; ks = ks.filter(function(k){ if (!memNoteEmpty(m.notes[k]) || k === memUI.note) return true; blank0++; if (blank0 <= 8) return true; hidden++; return false; }); }
  var rows = ks.map(function(k){
    var n = m.notes[k] || {}, has = !memNoteEmpty(n);
    if (memUI.note === k) return '<li class="note-edit"><b>' + esc(memTitle(k)) + '</b>' + MEM_NOTE_FIELDS.map(function(f){
        return '<label class="hint" for="note-' + f.k + '">' + esc(f.t) + '</label><textarea class="work-input note-ta" id="note-' + f.k + '">' + esc((memUI.drafts[k] || n)[f.k] || "") + '</textarea>'; }).join("") +
      '<div class="row"><button class="btn sky small" data-act="mem-note-save" data-k="' + k + '">儲存筆記</button><button class="btn ghost small" data-act="mem-note-cancel">取消</button>' + (has ? '<button class="linkbtn" data-act="mem-note-del" data-k="' + k + '">清空這則筆記</button>' : "") + '</div></li>';
    return '<li><div class="note-row"><b>' + esc(memTitle(k)) + '</b>' + (m.items[k] ? memLv(m.items[k].masteryLevel) : "") + '<button class="btn ghost small" data-act="mem-note-open" data-k="' + k + '">' + ICON.edit + (has ? "編輯" : "寫筆記") + '</button></div>' +
      (has ? '<div class="note-view">' + MEM_NOTE_FIELDS.filter(function(f){ return String(n[f.k] || "").trim(); }).map(function(f){ return '<p><span class="hint">' + esc(f.t) + '</span><br>' + esc(n[f.k]) + '</p>'; }).join("") + '<span class="hint">更新：' + esc(n.updatedAt || "") + '</span></div>' : "") + '</li>';
  }).join("");
  return (rows ? '<ul class="notes">' + rows + '</ul>' : '<p class="hint">' + (q ? "找不到符合的筆記。" : "通過小測驗的知識點會出現在這裡。") + '</p>') +
    (hidden ? '<button class="linkbtn" data-act="mem-notes-all">還有 ' + hidden + ' 個知識點還沒寫筆記，全部顯示</button>' : (memUI.notesAll && !q ? '<button class="linkbtn" data-act="mem-notes-all">收合</button>' : ""));
}

function memSecNotes(m){
  var count = memNoteCount(m);
  return '<section class="card panel mem-wide" id="mem-notes"><h3>學習筆記（費曼學習法）</h3>' +
    '<p class="hint">選填：用自己的話回答四個問題——是什麼、為什麼需要、跟 Figma 或設計知識的關聯、工作上什麼時候用。寫不出來的地方，就是還沒真的懂的地方。不寫也不會扣分。</p>' +
    '<div class="row"><input type="search" id="mem-note-q" placeholder="搜尋知識點或筆記內容" value="' + esc(memUI.q) + '" aria-label="搜尋筆記"><button class="btn ghost small" data-act="mem-note-export"' + (count ? "" : " disabled") + '>匯出 Markdown（' + count + ' 則）</button></div>' +
    '<div id="mem-note-results">' + memNoteResults(m) + '</div></section>';
}

/* 趨勢：單一數列的長條圖（每天複習幾題）和折線圖（平均熟練度），旁邊附表格 */
function memSecHistory(m, now){
  var days = [], i, maxN = 1;
  for (i = 13; i >= 0; i--){ var d = memAdd(now, -i), x = m.days[d] || {}; days.push({d:d, n:x.n || 0, ok:x.ok || 0, p:x.p || 0}); if ((x.n || 0) > maxN) maxN = x.n; }
  var W = 280, H = 90, bw = W / 14;
  var bars = days.map(function(x, j){ var h = Math.round(x.n / maxN * (H - 14));
    return '<g><rect class="bar-hit" x="' + (j * bw) + '" y="0" width="' + bw + '" height="' + H + '"><title>' + x.d + '：複習 ' + x.n + ' 題，答對 ' + x.ok + '</title></rect>' +
      (h ? '<rect class="bar" x="' + (j * bw + 2) + '" y="' + (H - h) + '" width="' + (bw - 4) + '" height="' + h + '" rx="2"><title>' + x.d + '：複習 ' + x.n + ' 題，答對 ' + x.ok + '</title></rect>' : "") + '</g>'; }).join("");
  var snaps = Object.keys(m.snap).sort().slice(-30), line = "";
  if (snaps.length >= 2){
    var pts = snaps.map(function(d, j){ return [Math.round(j / (snaps.length - 1) * (W - 8)) + 4, Math.round(H - 6 - (m.snap[d].avg / 5) * (H - 14))]; });
    line = '<polyline class="line" points="' + pts.map(function(p){ return p.join(","); }).join(" ") + '"/>' + pts.map(function(p, j){ return '<circle class="dot" cx="' + p[0] + '" cy="' + p[1] + '" r="4"><title>' + snaps[j] + '：平均 Lv.' + m.snap[snaps[j]].avg + '</title></circle>'; }).join("");
  }
  var tot = days.reduce(function(a, x){ return a + x.n; }, 0), ok = days.reduce(function(a, x){ return a + x.ok; }, 0);
  return '<section class="card panel mem-wide"><h3>學習歷史與熟練度趨勢</h3>' +
    '<p class="hint">最近 14 天：到期複習 ' + tot + ' 題，答對率 ' + (tot ? Math.round(ok / tot * 100) : 0) + '%。熟練度是估算值。</p>' +
    '<div class="mem-charts"><figure><figcaption>每天的到期複習題數（最近 14 天）</figcaption><svg class="mem-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="最近 14 天每天的複習題數"><line class="axis" x1="0" y1="' + H + '" x2="' + W + '" y2="' + H + '"/>' + bars + '</svg></figure>' +
    '<figure><figcaption>平均熟練度（估算，0–5）</figcaption>' + (line ? '<svg class="mem-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="平均熟練度的變化"><line class="axis" x1="0" y1="' + (H - 6) + '" x2="' + W + '" y2="' + (H - 6) + '"/>' + line + '</svg>' : '<p class="hint">複習兩天以上就會出現趨勢。</p>') + '</figure></div>' +
    '<details class="lv-more"><summary>表格檢視</summary><div class="ltable-wrap"><table class="lt"><thead><tr><th scope="col">日期</th><th scope="col">到期複習</th><th scope="col">答對</th><th scope="col">額外練習</th><th scope="col">平均熟練度</th></tr></thead><tbody>' +
      days.slice().reverse().map(function(x){ return '<tr><td>' + x.d + '</td><td>' + x.n + '</td><td>' + x.ok + '</td><td>' + x.p + '</td><td>' + (m.snap[x.d] ? m.snap[x.d].avg : "—") + '</td></tr>'; }).join("") + '</tbody></table></div></details>' +
    memRecent(m) + '</section>';
}
function memRecent(m){
  var all = [];
  Object.keys(m.items).forEach(function(k){ m.items[k].reviewHistory.forEach(function(h){ all.push([k, h]); }); });
  all.sort(function(a, b){ return a[1].d < b[1].d ? 1 : a[1].d > b[1].d ? -1 : 0; });
  if (!all.length) return "";
  var lab = {correct:"答對", wrong:"答錯", assisted:"輔助完成"}, ctx = {review:"到期複習", trial:"每週試煉", practice:"額外練習"};
  return '<details class="lv-more"><summary>最近的作答紀錄</summary><ul class="rules">' + all.slice(0, 20).map(function(x){ var h = x[1];
    return '<li>' + esc(h.d) + '　' + esc(memTitle(x[0])) + ' · ' + esc(MEM_TYPES[h.t] || "") + ' · ' + esc(lab[h.r] || h.r) + (h.s ? '（自評：' + esc(MEM_SELF_LABEL[h.s] || h.s) + '）' : "") + ' · ' + esc(ctx[h.c] || "") + (h.k ? ' · <span class="ok-ink">有效複習</span>' : "") + '</li>'; }).join("") + '</ul></details>';
}

/* ---------- 任務視窗裡的一行：熟練度和任務進度分開顯示 ---------- */
function memQuestLine(id){
  if (!LESSONS[id] || !st.mem) return "";
  var it = st.mem.items[id];
  return '<div class="mem-line"><b>記憶殿堂</b>' + memLv(it ? it.masteryLevel : 0) +
    (it ? '<span class="hint">下次複習：' + (it.nextReviewAt <= today() ? "今天" : md(it.nextReviewAt)) + '（跟任務完成分開計算）</span>' : '<span class="hint">通過小測驗後加入複習排程</span>') +
    '<button class="linkbtn" data-act="mem-note-open" data-k="' + id + '">' + ICON.edit + (memNoteEmpty(st.mem.notes[id]) ? "寫費曼筆記" : "看我的筆記") + '</button></div>';
}

/* ---------- 複習對話框 ----------
   ctx：review（每日複習）、auto（到期的算複習、沒到期的算練習）、trial（每週試煉） */
function memOpenSession(kind){
  var m = st.mem, now = today(), pri = memPriFn(now), list = [], ctx = "auto", title = "";
  if (kind === "daily"){ list = memQueue(m, now, MEM_MODES[memMode()].items, pri).map(function(k){ return {kid:k}; }); ctx = "review"; title = "每日記憶複習"; }
  else if (kind === "abyss"){
    var seen = {}; memOpenAbyss(m).sort(function(a, b){ return m.abyss[b].last < m.abyss[a].last ? -1 : 1; }).forEach(function(e){ var k = m.abyss[e].kid; if (m.items[k] && !seen[k] && list.length < 8){ seen[k] = 1; list.push({kid:k}); } });
    title = "錯題練習：變化題";
  } else if (kind === "codex"){
    var ks = Object.keys(m.items).filter(function(k){ return (LESSONS[k].cards || []).length; }), rx = memRx(memHash(now + ":codex:" + Date.now()));
    var by = {}; rx.shuffle(ks).forEach(function(k){ var s = QUEST_INDEX[k].stage; (by[s] = by[s] || []).push(k); });
    var stages = Object.keys(by); for (var r = 0; list.length < 6 && r < 6; r++) stages.forEach(function(s){ if (by[s][r] && list.length < 6) list.push({kid:by[s][r], t:"recall", card:true}); });
    title = "知識卡挑戰";
  } else if (kind === "trial"){
    var wk = memWeekKey(now), T = m.trials[wk];
    if (!T){
      var plan = memTrialPlan(m, now, memTypesOf, pri, memStageOf, 12);
      if (!plan.length){ toast("學過 4 個以上的知識點後才能挑戰"); return; }
      T = m.trials[wk] = {start:now, startAt:Date.now(), plan:plan, qs:[], right:0, end:"", build:null};
      saveLocal();
    }
    list = T.plan.slice(T.qs.length); ctx = "trial"; title = "每週記憶試煉";
  }
  if (!list.length){ toast(kind === "daily" ? "今天沒有要複習的知識點" : "目前沒有可以出的題目"); return; }
  dlgOpener = document.activeElement;
  dlgState = {t:"mem", kind:kind, ctx:ctx, title:title, list:list, i:0, q:null, ph:"ask", salt:Date.now() % 100000, log:[]};
  memResetQ(); showDlg();
}
function memResetQ(){ var S = dlgState; S.q = null; S.ph = "ask"; S.reveal = false; S.hint = false; S.hintN = 0; S.lad = null; S.peek = false; S.pick = -1; S.text = ""; S.res = ""; S.reason = ""; S.pickMix = ""; }
function memCurQ(){
  var S = dlgState, e = S.list[S.i]; if (!e) return null;
  if (!S.q){
    var m = st.mem, it = m.items[e.kid], ab = memOpenAbyss(m, e.kid).map(function(x){ return m.abyss[x]; });
    var seed = memHash(e.kid + ":" + today() + ":" + (it ? it.reviewCount : 0) + ":" + S.i + ":" + S.salt);
    S.q = memQuestionFor(e.kid, it, ab, seed, e.t);
    if (S.q && e.card && S.q.src === "quiz"){ var alt = memTemplates(e.kid).filter(function(t){ return t.src === "card"; }); if (alt.length) S.q = memMakeQ(alt[seed % alt.length], seed); }
  }
  return S.q;
}
function renderMemDlg(box, closeBtn){
  var S = dlgState, total = S.list.length, Q = memCurQ();
  var head = '<div class="dlg-top"><div><span class="px-label ' + (S.ctx === "trial" ? "red" : "gold") + '">' + (S.ctx === "trial" ? "WEEKLY TRIAL" : "MEMORY") + ' · ' + Math.min(S.i + 1, total) + ' / ' + total + '</span><h3 id="dlg-title">' + esc(S.title) + '</h3></div>' + closeBtn + '</div>';
  if (S.ctx === "trial"){
    var T = st.mem.trials[memWeekKey(today())], hp = T ? Math.max(0, 100 - Math.round((T.right || 0) / T.plan.length * 100)) : 100;
    head += '<div class="trial-hp"><span class="px-label red">遺忘魔像 HP</span><span class="xpbar"><b style="width:' + hp + '%"></b></span></div>';
  }
  if (!Q){ box.innerHTML = head + memSessionEnd(); return; }
  var it = st.mem.items[Q.kid], done = S.ph === "done", steps = memHintSteps(Q), elim = steps.slice(0, S.hintN).filter(function(x){ return x.kind === "elim"; }).map(function(x){ return x.oi; });
  var body = '<p class="hint"><span class="tag">' + esc(MEM_TYPES[Q.t]) + '</span> ' + (done ? "出自：" + esc(memTitle(Q.kid)) + "（" + esc(memRegion(Q.kid)) + "）" : "先自己想，再作答。") + '</p>' +
    '<div class="quiz"><div class="qitem"><div class="qq">' + fmt(Q.q) + '</div>' + memCode(Q.code);
  if (Q.kind === "mc"){
    if (Q.t === "recall" && !S.reveal && !done) body += '<div class="row"><button class="btn small" data-act="mem-reveal">我想好了，顯示選項</button></div>';
    else body += '<div class="qopts">' + Q.o.map(function(o, oi){
      var cls = done && oi === Q.a ? " ok" : (done && oi === S.pick ? " bad" : ""), el = !done && elim.indexOf(oi) >= 0;
      return '<button class="qopt' + cls + (el ? " elim" : "") + '" data-act="mem-pick" data-oi="' + oi + '"' + (done || el ? " disabled" : "") + (el ? ' aria-label="' + esc(o) + '（提示：不是答案）"' : "") + '>' + fmt(o) + '</button>'; }).join("") + '</div>';
  } else {
    body += '<div class="row"><input type="text" id="mem-text" class="mem-text" autocomplete="off" spellcheck="false" aria-label="你的答案" value="' + esc(S.text) + '"' + (done ? " disabled" : "") + '>' +
      (done ? "" : '<button class="btn small" data-act="mem-submit">送出答案</button>') + '</div>';
  }
  if (!done){
    body += steps.slice(0, S.hintN).map(function(sp, i){ return memHintStepHTML(sp, i + 1, Q); }).join("");
    body += '<div class="row qhint-row">' + (S.hintN < steps.length ? '<button class="btn ghost small hint-btn" data-act="mem-hint">' + ICON.hint + (S.hintN ? "再給一點提示（" + (S.hintN + 1) + " / " + steps.length + "）" : "想不起來？給我提示") + '</button>' : "") +
      '<button class="linkbtn" data-act="mem-peek">我不會，直接看答案</button></div>' +
      (S.hintN ? '<p class="hint">用了提示，這題會記成「輔助完成」，不會提升熟練度。</p>' : '<p class="hint">用提示也沒關係，只是這題會記成「輔助完成」，不會提升熟練度。</p>');
  } else {
    var lab = S.res === "correct" ? "答對了！" : S.res === "assisted" ? (S.peek ? "看了答案：記成「輔助完成」，會放進錯題練習。" : "答對了，但用了提示：記成「輔助完成」，不會提升熟練度。") : "答錯了，這題會放進錯題練習，明天換一題變化題。";
    body += '<div class="qfb ' + (S.res === "correct" ? "ok" : "bad") + '">' + bitArt(S.res === "correct" ? "yes" : "think", "answer-bit") + (S.res === "correct" ? comboChip(S.combo) : "") + lab + soundAskHTML() + '</div>' +
      (Q.kind === "text" && S.res !== "correct" ? '<p>正確答案：' + fmt("`" + Q.show + "`") + '</p>' : "") +
      '<p class="hint">' + fmt(Q.why) + '</p>';
    if (S.res === "wrong") body += '<div class="row mem-reasons"><span class="hint">錯誤原因：</span>' + MEM_REASONS.map(function(r){ return '<button class="btn ghost small" data-act="mem-reason" data-r="' + esc(r) + '" aria-pressed="' + (S.reason === r) + '">' + esc(r) + '</button>'; }).join("") + '</div>';
    body += '<p class="hint">' + (S.res === "correct" ? "你覺得自己掌握得怎麼樣？" : "客觀結果優先：答錯或輔助完成時，選「完全理解」也不會延長間隔。") + '</p>' +
      '<div class="row mem-rate"><button class="btn red small" data-act="mem-rate" data-s="forgot">忘記了</button><button class="btn ghost small" data-act="mem-rate" data-s="fuzzy">有點模糊</button><button class="btn green small" data-act="mem-rate" data-s="good">完全理解</button></div>';
  }
  body += '</div></div>';
  box.innerHTML = head + body;
}
/* 回想提示（兩段式，見 memory-bank.js 的 hintLadder）。題目換了才重算，同一題的提示不會變 */
function memHintSteps(Q){
  var S = dlgState;
  if (!S.lad || S.lad.id !== Q.id + ":" + Q.seed) S.lad = {id:Q.id + ":" + Q.seed, steps:hintLadder(typeof LESSONS !== "undefined" ? LESSONS[Q.kid] : null, Q, {seed:Q.seed, noElim:Q.t === "recall"})};
  return S.lad.steps;
}
function memHintStepHTML(sp, n, Q){
  if (sp.kind === "lesson"){
    /* 課名本身就是答案時（例如問「盒模型」這個名詞），不寫課名 */
    var r = hintPlain(memRightText(Q)).toLowerCase(), tt = memTitle(Q.kid), src = r.length >= 2 && hintPlain(tt).toLowerCase().indexOf(r) >= 0 ? "出自這一課" : "出自「" + esc(tt) + "」";
    return '<div class="hintbox"><b>提示 ' + n + '．回到課本</b><span>' + src + (sp.h ? "的「" + esc(sp.h) + "」" : "") + (sp.text ? "：" + fmt(sp.text) : (sp.h ? "那一段。想想課程裡怎麼解釋。" : "。想想課程裡怎麼解釋。")) + '</span></div>';
  }
  return '<div class="hintbox"><b>提示 ' + n + '．線索</b><span>' + fmt(sp.text) + '</span></div>';
}
function memSessionEnd(){
  var S = dlgState, right = S.log.filter(function(x){ return x.r === "correct"; }).length, up = S.log.filter(function(x){ return x.out && x.out.after > x.out.before; }), down = S.log.filter(function(x){ return x.out && x.out.after < x.out.before; });
  var html = '<p>完成了！答對 ' + right + ' / ' + S.log.length + ' 題。</p>';
  if (up.length) html += '<p class="ok-ink">熟練度上升：' + up.map(function(x){ return esc(memTitle(x.kid)) + " → Lv." + x.out.after; }).join("、") + '</p>';
  if (down.length) html += '<p class="hint">熟練度下降：' + down.map(function(x){ return esc(memTitle(x.kid)) + " → Lv." + x.out.after; }).join("、") + '（明天會先複習這些）</p>';
  html += '<ul class="rules">' + S.log.map(function(x){ return '<li>' + esc(memTitle(x.kid)) + ' · ' + esc(MEM_TYPES[x.t]) + ' · ' + (x.r === "correct" ? "答對" : x.r === "wrong" ? "答錯" : "輔助完成") + (x.out && x.ctx !== "practice" ? ' · 下次 ' + md(x.out.next) : ' · 額外練習（不影響排程）') + '</li>'; }).join("") + '</ul>';
  if (S.ctx === "trial"){ var T = st.mem.trials[memWeekKey(today())]; if (T && T.end) html += memTrialResult(T); }
  return html + '<div class="row"><button class="btn" data-act="close-dlg">關閉</button>' + (S.ctx !== "trial" ? '<button class="btn ghost" data-act="view" data-v="memory">回記憶殿堂</button>' : "") + '</div>';
}

function memAnswer(correct, ansText, oi){
  var S = dlgState, Q = S.q;
  S.ph = "done"; S.res = correct ? (S.hint ? "assisted" : "correct") : "wrong";
  S.combo = S.res === "correct" ? (S.combo || 0) + 1 : 0;
  S.ans = ansText;
  if (!correct && Q.kind === "mc" && Q.omix && Q.omix[oi]){ S.pickMix = Q.omix[oi]; S.reason = "被相似的知識搞混"; }
  sfx(S.combo >= 3 ? "combo" : correct ? "correct" : "wrong"); buzz(correct ? 15 : [30, 40, 30]); renderDlg();
}
function memRate(self){
  var S = dlgState, Q = S.q, now = today(), kid = Q.kid, m = st.mem, it = m.items[kid]; if (!it) return;
  var ctx = S.ctx;
  if (ctx === "auto") ctx = it.nextReviewAt <= now && (m.days[now] && m.days[now].ks || []).indexOf(kid) < 0 ? "review" : "practice";
  var rec = {qid:Q.id, t:Q.t, q:Q.q, code:Q.code, right:memRightText(Q), why:Q.why, mix:(Q.mix || []).concat(S.pickMix ? [S.pickMix] : []), reason:S.reason};
  var res = {qid:Q.id, t:Q.t, r:S.res, self:self, ans:S.peek ? "（看了答案）" : S.ans, rec:rec, abyss:S.peek || self === "forgot"};
  var before = stats(), out = memApply(m, kid, res, now, ctx, memIndep(kid), memPriFn(now));
  S.log.push({kid:kid, t:Q.t, r:S.res, ctx:ctx, out:out});
  if (S.ctx === "trial"){
    var T = m.trials[memWeekKey(now)];
    if (T){ T.qs.push({kid:kid, t:Q.t, qid:Q.id, r:S.res}); if (S.res === "correct") T.right++;
      if (T.qs.length >= T.plan.length && !T.end){ T.end = now; T.min = Math.max(1, Math.round((Date.now() - (T.startAt || Date.now())) / 60000)); T.build = memTrialBuild(T); sfx("boss"); } }
  }
  S.i++; memResetQ();
  commit(before);
  document.getElementById("dlg-box").scrollTop = 0;
}
/* 綜合實作：試煉出題的知識點裡，有程式實作、而且合格過的任務，挑熟練度最低的一題做獨立挑戰 */
function memTrialBuild(T){
  var ids = T.plan.map(function(p){ return p.kid; }).filter(function(k, i, a){ return a.indexOf(k) === i && WORK[k] && st.work[k] && questOpen(k); });
  if (!ids.length) ids = Object.keys(st.work).filter(function(k){ return QUEST_INDEX[k] && WORK[k] && questOpen(k); });
  ids.sort(function(a, b){ return (st.mem.items[a] ? st.mem.items[a].masteryLevel : 9) - (st.mem.items[b] ? st.mem.items[b].masteryLevel : 9); });
  return ids.length ? {id:ids[0], ok:false} : null;
}
/* 程式實作的獨立挑戰通過時（workbench.js 會呼叫） */
function memOnIndepPass(key){
  var T = st.mem && st.mem.trials[memWeekKey(today())];
  if (T && T.build && T.build.id === key && !T.build.ok){ T.build.ok = true; T.build.date = today(); }
}

/* ---------- 筆記 ---------- */
function memSaveNote(k){
  var n = {}, any = false;
  MEM_NOTE_FIELDS.forEach(function(f){ var el = document.getElementById("note-" + f.k); n[f.k] = el ? el.value.trim().slice(0, 3000) : ""; if (n[f.k]) any = true; });
  var before = stats(), old = st.mem.notes[k];
  if (any){ n.createdAt = old && old.createdAt || today(); n.updatedAt = today(); st.mem.notes[k] = n; } else delete st.mem.notes[k];
  delete memUI.drafts[memUI.note]; memUI.note = ""; commit(before); toast(any ? "筆記已儲存" : "筆記已清空");
}
function memDownload(name, text, type){
  try {
    var a = document.createElement("a"), url = URL.createObjectURL(new Blob([text], {type:type}));
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    return true;
  } catch(e){ return false; }
}

/* ---------- 存檔備份與還原（選單） ---------- */
function renderBackup(){
  var el = document.getElementById("backup"); if (!el) return;
  var bk = listBackups(), bad = listCorrupt();
  el.innerHTML = (saveBlocked ? '<p class="hint" role="alert" id="save-blocked"><b>本機存檔讀不出來，已暫停存檔。</b>原始內容另外保留了，不會被覆蓋。請從下面的自動備份或備份檔還原；有開同步的話，雲端的進度載入後會自動恢復。也可以先下載原始內容留存。</p>' : "") +
    (bad.length ? '<div class="row"><button class="btn ghost small" data-act="backup-corrupt-dl">下載讀不出來的原始存檔（' + esc(bad[0].at.replace("T", " ").slice(0, 16)) + '）</button></div>' : "") +
    '<p class="hint">把所有進度（任務、階段挑戰、學習狀態、正式 PR、記憶殿堂、筆記）下載成一個 JSON 檔，或複製成一段文字。換電腦、換網站或清除瀏覽器資料前，先備份一份。</p>' +
    '<div class="row"><button class="btn ghost small" data-act="backup-dl">' + ICON.download + '下載備份</button><label class="btn ghost small file-btn">從備份檔還原<input type="file" id="backup-file" accept="application/json,.json"></label></div>' +
    '<div class="row"><button class="btn ghost small" data-act="backup-copy">' + ICON.copy + '複製備份文字</button><button class="btn ghost small" data-act="backup-paste">貼上備份文字還原</button></div>' +
    (backupUI.mode === "copy" ? '<p class="hint">在 claude.ai 上不能下載檔案時用這個：把下面整段文字複製起來（已經幫你全選，按 Ctrl+C／Cmd+C），到另一個網站按「貼上備份文字還原」貼上。</p><textarea class="gpt-ta" id="backup-text" readonly aria-label="備份文字">' + esc(backupText()) + '</textarea>'
      : backupUI.mode === "paste" ? '<p class="hint">把備份文字整段貼在下面，再按「還原」。原本的進度會先自動備份一份。</p><textarea class="gpt-ta" id="backup-in" aria-label="貼上備份文字"></textarea><div class="row"><button class="btn small" data-act="backup-paste-go">還原</button><button class="linkbtn" data-act="backup-close">取消</button></div>' : "") +
    '<p class="hint" id="backup-msg"></p>' +
    (bk.length ? '<details class="lv-more"><summary>自動備份（' + bk.length + '）</summary><ul class="rules">' + bk.map(function(b, i){
      return '<li>' + esc(b.at.replace("T", " ").slice(0, 16)) + ' · ' + esc(b.note) + ' <button class="linkbtn" data-act="backup-auto" data-i="' + i + '">還原這一份</button></li>'; }).join("") + '</ul></details>' : "");
}
var backupUI = {mode:""};
function backupText(){ return JSON.stringify({app:"frontend-quest", exportedAt:new Date().toISOString(), saveVersion:SAVE_VER, state:st}); }
function memRestore(raw, label){
  var x; try { x = JSON.parse(raw); } catch(e){ return "這不是有效的備份檔（JSON 格式錯誤）"; }
  if (isObj(x) && x.app === "frontend-quest" && isObj(x.state)) x = x.state;
  if (!isObj(x) || !OBJ_FIELDS.some(function(k){ return isObj(x[k]); })) return "這個檔案看起來不是扣叮 CodeDing 的進度";
  var next = normalize(x);
  backupRaw(JSON.stringify(st), "還原「" + label + "」之前的自動備份");
  unblockSave();   // 從備份還原：解除「存檔讀不出來」的暫停寫入
  var keep = {}; mKeys(next).forEach(function(k){ keep[k] = 1; });   // 還原拿掉的紀錄記成「取消」，不然下次同步又會從另一台合併回來
  mKeys(st).forEach(function(k){ if (!keep[k]){ if (!isObj(next.del)) next.del = {}; next.del[k] = Date.now(); } });
  var before = stats(); st = next; st.updatedAt = Date.now(); memSync(st, today()); selected = null;
  commit(before);
  return "";
}

/* ---------- 按鈕 ---------- */
document.addEventListener("click", function(e){
  var el = e.target.closest("[data-act]"); if (!el || el.disabled) return;
  var act = el.getAttribute("data-act"), S = dlgState, before, k;
  if (act === "mem-start"){ memOpenSession("daily"); return; }
  if (act === "mem-abyss-start"){ memOpenSession("abyss"); return; }
  if (act === "mem-codex-start"){ memOpenSession("codex"); return; }
  if (act === "mem-trial-start"){ memOpenSession("trial"); return; }
  if (act === "mem-notes-all"){ memUI.notesAll = !memUI.notesAll; renderMemory(); return; }
  if (act === "mem-abyss-all"){ memUI.abyssAll = !memUI.abyssAll; renderMemory(); return; }
  if (act === "mem-mode"){ before = stats(); st.mem.settings.mode = el.getAttribute("data-m"); commit(before); return; }
  if (act === "mem-trial-build"){
    var T = st.mem.trials[memWeekKey(today())]; if (!T || !T.build) return;
    closeDlg(); openWork(T.build.id, {indep:true}); return;
  }
  if (act === "mem-note-open"){ memUI.note = el.getAttribute("data-k"); memUI.q = ""; if (dlgState) closeDlg(); if (lessonOpen) closeLesson();
    if (view !== "memory") setView("memory");
    renderMemory();
    document.getElementById("mem-journal").open = true;
    var ta = document.getElementById("note-what"); if (ta){ ta.scrollIntoView({block:"nearest"}); if (!window.matchMedia("(any-pointer: coarse)").matches) ta.focus({preventScroll:true}); } return; }
  if (act === "mem-note-cancel"){ delete memUI.drafts[memUI.note]; memUI.note = ""; renderMemory(); return; }
  if (act === "mem-note-save"){ memSaveNote(el.getAttribute("data-k")); return; }
  if (act === "mem-note-del"){ k = el.getAttribute("data-k"); before = stats(); delete st.mem.notes[k]; delete memUI.drafts[memUI.note]; memUI.note = ""; commit(before); return; }
  if (act === "mem-note-export"){
    var md0 = memNotesMarkdown(st.mem, memTitle, today());
    if (!memDownload("frontend-quest-notes-" + today() + ".md", md0, "text/markdown")) toast("無法下載，請改用複製");
    return;
  }
  if (act === "backup-corrupt-dl"){
    var cb = listCorrupt()[0]; if (!cb) return;
    toast(memDownload("frontend-quest-backup-corrupt-" + today() + ".json", cb.raw, "application/json") ? "已下載原始存檔" : "無法下載"); return;
  }
  if (act === "backup-dl"){
    var ok = memDownload("frontend-quest-backup-" + today() + ".json", JSON.stringify({app:"frontend-quest", exportedAt:new Date().toISOString(), saveVersion:SAVE_VER, state:st}, null, 1), "application/json");
    toast(ok ? "已下載備份" : "無法下載備份"); return;
  }
  if (act === "backup-copy"){
    var txt = backupText(); backupUI.mode = "copy"; renderBackup();
    var ta = document.getElementById("backup-text"); if (ta){ ta.focus(); ta.select(); }
    var manual = function(){ toast("請按 Ctrl+C（Mac 按 Cmd+C）複製已選取的備份文字"); };
    try { navigator.clipboard.writeText(txt).then(function(){ toast("已複製備份文字"); }, manual); } catch(err){ manual(); }
    return;
  }
  if (act === "backup-paste"){ backupUI.mode = "paste"; renderBackup(); var bi = document.getElementById("backup-in"); if (bi) bi.focus(); return; }
  if (act === "backup-close"){ backupUI.mode = ""; renderBackup(); return; }
  if (act === "backup-paste-go"){
    var inEl = document.getElementById("backup-in"), raw = inEl ? inEl.value.trim() : "";
    if (!raw){ toast("先把備份文字貼上"); return; }
    var e2 = memRestore(raw, "貼上的備份文字");
    if (e2){ var m2 = document.getElementById("backup-msg"); if (m2) m2.textContent = e2; toast(e2); return; }
    backupUI.mode = ""; renderBackup(); var m3 = document.getElementById("backup-msg"); if (m3) m3.textContent = "已還原。原本的進度已自動備份一份。"; toast("已還原備份"); return;
  }
  if (act === "backup-auto"){
    var b = listBackups()[+el.getAttribute("data-i")]; if (!b) return;
    var err = memRestore(b.raw, "自動備份 " + b.at.slice(0, 10)); toast(err || "已還原自動備份"); return;
  }
  if (!S || S.t !== "mem") return;
  if (act === "mem-reveal"){ S.reveal = true; renderDlg(); return; }
  if (act === "mem-hint"){ S.hintN = Math.min((S.hintN || 0) + 1, memHintSteps(S.q).length); S.hint = true; renderDlg(); var hb = document.querySelector("#dlg-box .hintbox:last-of-type"); if (hb){ hb.setAttribute("tabindex", "-1"); hb.focus(); } return; }
  if (act === "mem-peek"){ S.peek = true; S.ph = "done"; S.res = "assisted"; S.ans = "（看了答案）"; if (S.q.kind === "mc") S.pick = -1; renderDlg(); return; }
  if (act === "mem-pick"){ if (S.ph !== "ask") return; var oi = +el.getAttribute("data-oi"); S.pick = oi; memAnswer(oi === S.q.a, S.q.o[oi], oi); return; }
  if (act === "mem-submit"){ if (S.ph !== "ask") return; var inp = document.getElementById("mem-text"), v = inp ? inp.value : "";
    if (!v.trim()){ toast("先寫下你的答案；真的不會可以按「直接看答案」"); return; } S.text = v; memAnswer(memCheckText(S.q, v), v); return; }
  if (act === "mem-reason"){ S.reason = el.getAttribute("data-r"); renderDlg(); return; }
  if (act === "mem-rate"){ if (S.ph !== "done") return; memRate(el.getAttribute("data-s")); return; }
});
document.addEventListener("keydown", function(e){
  if (!e.isComposing && e.keyCode !== 229 && e.key === "Enter" && e.target && e.target.id === "mem-text"){ e.preventDefault(); var b = document.querySelector('[data-act="mem-submit"]'); if (b) b.click(); }
});
document.addEventListener("input", function(e){
  if (e.target && e.target.id === "mem-note-q"){
    memUI.q = e.target.value;
    document.getElementById("mem-note-results").innerHTML = memNoteResults(st.mem);
  } else if (memUI.note && e.target.matches(".note-ta")){
    var draft = memUI.drafts[memUI.note] || (memUI.drafts[memUI.note] = {});
    MEM_NOTE_FIELDS.forEach(function(f){ draft[f.k] = document.getElementById("note-" + f.k).value; });
  }
});
document.addEventListener("change", function(e){
  var t = e.target; if (!t) return;
  if (t.id === "mem-cap"){ var before = stats(); st.mem.settings.cap = +t.value; st.mem.lastRebalance = ""; commit(before); return; }
  if (t.getAttribute && t.getAttribute("data-abyss")){ var a = st.mem.abyss[t.getAttribute("data-abyss")]; if (a){ var b0 = stats(); a.reason = t.value; commit(b0); } return; }
  if (t.id === "backup-file" && t.files && t.files[0]){
    var f = t.files[0], rd = new FileReader();
    rd.onload = function(){ var err = memRestore(String(rd.result), f.name); var msg = document.getElementById("backup-msg"); if (msg) msg.textContent = err || "已從「" + f.name + "」還原。原本的進度已自動備份一份。"; toast(err || "已還原備份"); };
    rd.readAsText(f);
  }
});

/* 課程小測驗答錯（main.js 會呼叫）：原本的錯題本照舊，另外放進錯題練習；已經在排程裡的知識點提早到明天複習 */
function memNoteQuizWrong(lid, qi, oi){
  var L = LESSONS[lid], q = L && L.quiz[qi]; if (!q || !st.mem) return;
  var now = today(), m = st.mem;
  memAbyssAdd(m, lid, {qid:lid + ":quiz:" + qi, t:"recall", q:q.q, code:"", right:q.o[q.a], why:q.why || "", mix:[]}, now, q.o[oi]);
  var it = m.items[lid];
  if (it && it.nextReviewAt > memAdd(now, 1)){ it.nextReviewAt = memAdd(now, 1); it.step = Math.max(0, it.step - 1); }
}
