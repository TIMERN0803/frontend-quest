/* 2.0 V2.1 介面（Gate 4）：四個入口＋設定、舊網址相容、七階段總覽、節點路徑、知識卡搜尋、設定裡的每日時間。
   用法（verify.cjs）：page.evaluate(require("./ui-v21.cjs"))。全部跑完會把存檔和畫面還原。
   各尺寸不會橫向捲動、手機底部 Tab、減少動態效果另外在 verify.cjs 用不同視窗大小檢查。 */
module.exports = async () => {
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const saved = JSON.stringify(st), t = today();
  const vis = (el) => !!el && !el.closest("[hidden]") && el.getClientRects().length > 0;
  try {
    st = normalize(blank()); st.learningV2 = fq2Normalize(undefined); saveLocal(); render();

    /* ---------- 五個入口（以「今天」為中心）＋設定 ---------- */
    const navs = [...document.querySelectorAll("#nav .navbtn")].map(b => b.textContent.trim());
    ok(navs.join() === "今天,地圖,時程,知識庫,我的" && document.querySelectorAll("#nav-m .navbtn").length === 5, "主要入口有五個：今天、地圖、時程、知識庫、我的（手機底部 Tab 同一組）");
    ok(!!document.getElementById("side-settings") && !!document.getElementById("top-settings"), "設定放在側欄下方與頂端齒輪，也歸在「我的」底下");
    const map = {world:["world","今天"], map:["map","地圖"], adventure:["map","地圖"], plan:["plan","時程"], calendar:["plan","時程"], company:["plan","時程"], codex:["codex","知識庫"], memory:["memory","知識庫"], badges:["badges","我的"], menu:["menu","我的"]};
    let allOk = true;
    Object.keys(map).forEach(v => {
      setView(v);
      const sec = map[v][0], cur = document.querySelector('#nav [aria-current="page"]');
      const shown = ["world","map","plan","codex","memory","badges","menu"].filter(id => !document.getElementById("view-" + id).hidden);
      if (shown.join() !== sec || !cur || cur.textContent.trim() !== map[v][1]) allOk = false;
    });
    ok(allOk, "舊的分頁 id 都還能用，各自歸到對的入口，導覽用 aria-current 標示目前位置");
    setView("company");
    ok(!document.getElementById("view-company").hidden && document.getElementById("sched-body").hidden, "#company 打開「時程 › 驗收」");
    setView("menu");
    ok(document.getElementById("top-settings").getAttribute("aria-current") === "page" && document.getElementById("side-settings").getAttribute("aria-current") === "page", "在設定頁時，齒輪與側欄的「設定」標示目前位置");
    const alias = {learn:"world", today:"world", assess:"company", schedule:"plan", cal:"calendar", knowledge:"codex", review:"memory", growth:"badges", me:"badges", settings:"menu"};
    let aliasOk = true;
    for (const a of Object.keys(alias)){ location.hash = a; await wait(30); if (view !== alias[a]) aliasOk = false; }
    ok(aliasOk, "網址 #today、#learn、#schedule、#cal、#assess、#knowledge、#review、#growth、#me、#settings 都能直接打開");
    setView("world");

    /* ---------- 首頁 ---------- */
    ok(document.querySelectorAll('#npc .btn.big').length === 1 && !!document.querySelector('#npc .heroart .bit-laptop, #npc .heroart[src$="coding.webp"]'), "首頁主視覺：一個主要按鈕＋Bit 程式學習插圖");
    ok(!document.querySelector("canvas#map, #npc canvas, .hud .avatar") && !/貓頭鷹/.test(document.body.textContent), "像素地圖、貓頭鷹導師都換掉了");
    ok(/分鐘/.test(document.getElementById("budget-pill").textContent) && !!document.querySelector("#streak-card .week") && document.querySelectorAll("#streak-card .day").length === 7, "首頁有每日時間、連續學習（最近 7 天）");
    ok(!document.getElementById("stages").closest("#view-world") && !document.getElementById("path").closest("#view-world"), "今天頁不放七階段和節點路徑（搬到「地圖」）");
    ok([...document.querySelectorAll("#today-alert [data-act]")].every(b => b.getAttribute("data-v") === "company"), "今天頁頂端的驗收提醒都連到「時程 › 驗收」；沒有要注意的就不出現");

    const dl = document.getElementById("deadline-list");
    if (dl){
      dl.open = !dl.open;
      const state = dl.open;
      renderWorld(stats());
      ok(document.getElementById("deadline-list").open === state, "今日驗收提醒重繪時保留展開或收合狀態");
    }

    /* ---------- 七階段總覽與節點路徑 ---------- */
    const stages = document.querySelectorAll("#stages .stage");
    ok(stages.length === FQ2_LEVELS.length && stages.length === 7, "七階段總覽：7 個階段");
    ok([...stages].every((b, i) => { const im = b.querySelector("img"); return !!im && new RegExp("world" + FQ2_LEVELS[i].world + "\\.png").test(im.src); }), "七個階段都用各自的章節圖（第 2 階段換回原始 world2.png）");
    let pathOk = true;
    for (let li = 0; li < FQ2_LEVELS.length; li++){
      document.querySelector('#stages [data-l="' + li + '"]').click(); await wait(10);
      const ids = [...document.querySelectorAll("#path .node")].map(n => n.getAttribute("data-q"));
      const want = []; FQ2_LEVELS[li].units.forEach(U => U.q.forEach(id => { if (QUEST_INDEX[id]) want.push(id); }));
      const bosses = [...document.querySelectorAll("#path .boss-node")].map(n => STAGES[+n.getAttribute("data-s")].id);
      const wantB = Object.keys(fq2BossLevels()).filter(k => fq2BossLevels()[k] === FQ2_LEVELS[li].id);
      if (ids.join() !== want.join() || bosses.join() !== wantB.join() || document.querySelector('#stages [aria-current="true"]').getAttribute("data-l") !== String(li)) pathOk = false;
    }
    ok(pathOk, "點每個階段，節點路徑照新路徑順序列出那個階段的全部任務，最後是掛在這個階段的階段挑戰（舊 Boss）");
    document.querySelector('#adv-head [data-d="-1"]').click(); await wait(10);
    ok(document.querySelector('#stages [aria-current="true"]').getAttribute("data-l") === "5", "上一個／下一個階段的按鈕可以切換");
    { /* 節點裡淺色的內層要和圖示同一個中心，不能偏上（原本偏上 7px，看起來兩層沒對齊） */
      const nd = document.querySelector("#path .node"), ic = nd.querySelector(".ico, svg"), r = nd.getBoundingClientRect(), cs = getComputedStyle(nd, "::before");
      const t = parseFloat(cs.top), b = parseFloat(cs.bottom), l = parseFloat(cs.left), rr = parseFloat(cs.right), ir = ic.getBoundingClientRect();
      const hy = r.top + t + (r.height - t - b) / 2, hx = r.left + l + (r.width - l - rr) / 2, iy = ir.top + ir.height / 2, ix = ir.left + ir.width / 2;
      ok(Math.abs(hy - iy) <= 1 && Math.abs(hx - ix) <= 1, "任務節點：淺色內層和勾勾／圖示同一個中心（兩層對齊）"); }
    pathLevel = null; renderStages(); renderAdventure(); setView("adventure"); await wait(10);
    const cur = curTaskId(), curNode = document.querySelector('#path .node[aria-current="step"]');
    ok(pathLevel === null && curNode && curNode.getAttribute("data-q") === cur && /推薦學習/.test(curNode.getAttribute("aria-label")), "回到路徑時跟著推薦任務：推薦的節點有 aria-current 和文字標示（不只靠顏色）");
    ok(document.querySelectorAll("#path .trail-bit").length === 1 && curNode.closest(".trail-current"), "Bit 只標示目前推薦的任務");
    document.querySelector('label[for="trail-' + cur + '"]').click();
    ok(dlgState && dlgState.id === cur, "點課名也可以開啟任務");
    closeDlg();
    const locked = [...document.querySelectorAll("#path .node.locked")];
    ok(locked.length > 0 && locked.every(n => /未解鎖/.test(n.getAttribute("aria-label"))), "鎖住的節點用文字說「未解鎖」");
    st.done.d1 = t; commit(stats()); pathLevel = 0; renderStages(); renderAdventure();
    const d1 = document.querySelector('#path .node[data-q="d1"]');
    ok(d1 && d1.classList.contains("past") && /已完成/.test(d1.getAttribute("aria-label")), "完成的任務顯示已完成（打勾）");
    d1.click(); await wait(10);
    ok(dlgState && dlgState.id === "d1" && /LEVEL 01/.test(document.getElementById("dlg-box").textContent), "點節點打開任務說明，標頭用新的階段名稱");
    closeDlg();
    openBoss(0);
    ok(/階段挑戰/.test(document.getElementById("dlg-box").textContent) && !document.querySelector("#dlg-box canvas") && !/Boss/.test(document.getElementById("dlg-box").textContent), "舊 Boss 的視窗改稱「階段挑戰」，不再用像素怪物");
    closeDlg();

    /* ---------- 知識庫 ---------- */
    st.quiz.d1 = t; st.quiz.c2 = t; commit(stats()); setView("codex");
    const q = document.getElementById("codex-q"), all = document.querySelectorAll("#codex .kcard:not([hidden])").length;
    q.value = "flex"; q.dispatchEvent(new Event("input", {bubbles:true}));
    const hit = [...document.querySelectorAll("#codex .kcard")].filter(c => !c.hidden);
    ok(all > 10 && hit.length > 0 && hit.length < all && hit.every(c => /flex/.test(c.getAttribute("data-key"))) && /找到/.test(document.getElementById("codex-q-n").textContent), "知識卡可以搜尋（只篩選畫面，不改存檔）");
    q.value = ""; q.dispatchEvent(new Event("input", {bubbles:true}));
    ok(document.querySelectorAll("#codex .kcard:not([hidden])").length === all, "清空搜尋就全部顯示");
    ok(/錯題練習/.test(document.getElementById("view-memory").textContent) && !/錯題深淵/.test(document.getElementById("view-memory").textContent), "用詞換成「錯題練習」");

    setView("memory");
    const journal = document.getElementById("mem-journal");
    journal.open = true;
    const search = document.getElementById("mem-note-q");
    search.focus();
    search.value = "中文";
    search.dispatchEvent(new Event("input", {bubbles:true}));
    ok(search.isConnected && search === document.activeElement, "筆記搜尋只更新結果，保留中文輸入焦點");
    search.value = "";
    search.dispatchEvent(new Event("input", {bubbles:true}));
    renderMemory();
    ok(document.getElementById("mem-journal").open, "複習頁重繪後保留已展開的筆記區");
    document.getElementById("mem-journal").open = false;

    /* ---------- 我的成長、驗收 ---------- */
    setView("badges");
    ok(document.querySelectorAll("#growth .metric .card").length === 3 && document.querySelectorAll("#growth .heat li").length === 28 && document.querySelectorAll("#badges .achievement").length === BADGES.length, "我的成長：連續學習、近 7 天、經驗值、最近 4 週、徽章");
    setView("company");
    ok(document.querySelectorAll("#cp-list .cp-rows li").length === fq2Checkpoints(st, fq2LiveEnv()).length && !!document.querySelector('#cp-list [data-act="flow-cps"]'), "驗收入口先列出階段能力驗收（日期與風險），可以打開缺口與綜合挑戰");

    const companyPanel = document.getElementById("company");
    ok(companyPanel.hidden && !document.getElementById("cp-list").hidden, "預設顯示階段能力，分開公司訓練");
    const riskJump = document.querySelector("#company-today [data-target=training-h]");
    if (gptCoTrainList(today()).some(x => x.risk.length)){
      setView("world");
      riskJump.click();
      ok(!companyPanel.hidden && document.activeElement.id === "training-h" && companyPanel.querySelectorAll(".panel > .training-risks li").length <= 3, "首頁提醒定位公司訓練，先看最多三項");
      ok(companyPanel.querySelectorAll(".training-risks li").length === gptCoTrainList(today()).filter(x => x.risk.length).length, "收合後仍保留全部風險項目");
      const editRisk = companyPanel.querySelector("[data-act=training-edit]");
      editRisk.click();
      ok(document.activeElement.id === editRisk.dataset.target && companyPanel.querySelectorAll(".ct-edit[open]").length === 1, "只展開選取的訓練項目並聚焦");
    }
    for (const [key, id] of [["rules","rules-h"],["table","course-table-h"]]){
      setView("badges");
      document.querySelector('[data-act="me-ref"][data-k="'+key+'"]').click();
      ok(document.activeElement.id === id && document.activeElement.parentElement.open, "我的捷徑展開並聚焦 " + id);
    }

    /* ---------- 設定 ---------- */
    setView("world");
    document.querySelector('[data-act="budget-jump"]').click(); await wait(10);
    ok(view === "menu" && document.activeElement && document.activeElement.closest("#budget-set"), "點首頁的「分鐘」會到設定的每日學習時間，焦點移到目前的選項");
    const m30 = document.querySelector('#budget-set [data-act="daily-min"][data-v="30"]');
    m30.click(); await wait(10);
    ok(st.daily.min === 30 && document.querySelector('#budget-set [data-act="daily-min"][data-v="30"]').getAttribute("aria-pressed") === "true" && /30 分鐘/.test(document.getElementById("budget-pill").textContent), "在設定改每日時間，首頁跟著更新");
    const aOn = document.querySelector('#budget-set [data-act="v2-auto"][data-v="on"]');
    ok(!!aOn && aOn.getAttribute("aria-pressed") === "false", "設定有「自動排程」開關，預設關閉");
    aOn.click(); await wait(20);
    const fut = gptPlan() ? gptPlan().days.filter(d => d.date > t && d.items.length) : [];
    ok(st.learningV2.auto === true && !!planFind(gptPlan(), t) && fut.length >= 10 && !!st.learningV2.road && Object.keys(st.learningV2.road.keys).length === fut.length, "打開自動排程：今天和之後每一天都排好（全程規劃）");
    setView("plan"); await wait(10);
    ok(!!document.querySelector("#sched-body .road-card .road-ms li") && !/開啟自動排程/.test(document.querySelector("#sched-body .road-card").textContent), "時程頁顯示全程規劃：各個驗收來不來得及");
    const picker = document.querySelectorAll(".week-picker button");
    ok(picker.length === 7 && document.querySelector('.week-picker [aria-current="date"]').dataset.d === t, "週日期列標示今天");
    picker[2].click();
    ok(view === "calendar" && calUI.v === "day" && calUI.d === picker[2].dataset.d && document.activeElement.dataset.v === "day", "點選日期打開當天行事曆並移入焦點");
    setView("plan");
    const nd = fut[0], nid = nd.items.find(x => x.id && !st.done[x.id]);
    if (nid){ const bS = stats(); st.done[nid.id] = t; commit(bS); }
    ok(!nid || !gptPlan().days.some(d => d.date > t && d.items.some(x => x.id === nid.id && x.s === "todo")), "提早完成明天的任務：重排後不會留在之後的日子");
    setView("menu");
    const futN = gptPlan().days.filter(d => d.date > t && d.items.length).length;
    document.querySelector('#budget-set [data-act="v2-auto"][data-v="off"]').click(); await wait(20);
    ok(st.learningV2.auto === false && !st.learningV2.road && gptPlan().days.filter(d => d.date > t && d.items.length).length === futN, "關掉自動排程：不再自動更動，已排的項目保留");
    setView("plan"); await wait(10);
    ok(!!document.querySelector('#sched-body .road-card [data-act="v2-auto"][data-v="on"]'), "自動排程關著時，時程頁提供「開啟自動排程」");
    setView("menu");
    document.getElementById("budget-extra").open = true;
    const satB = (v) => document.querySelector('#budget-set [data-act="v2-weekend"][data-d="sat"][data-v="' + v + '"]');
    const sunB = (v) => document.querySelector('#budget-set [data-act="v2-weekend"][data-d="sun"][data-v="' + v + '"]');
    ok(!!satB("90") && !!sunB("90") && satB("free").getAttribute("aria-pressed") === "true" && sunB("free").getAttribute("aria-pressed") === "true", "設定有週六、週日分開的學習時間：預設都不學習");
    satB("90").click(); await wait(10);
    ok(document.getElementById("budget-extra").open, "調整週末時間後保留進階設定展開狀態");
    const nd7 = [1,2,3,4,5,6,7].map(k => memAdd(t, k)), sat = nd7.find(d => memParse(d).getDay() === 6), sun = nd7.find(d => memParse(d).getDay() === 0);
    ok(st.daily.weekend === "plan" && dailyBudget(st.daily, sat).min === 90 && dailyBudget(st.daily, sun).free && satB("90").getAttribute("aria-pressed") === "true" && sunB("free").getAttribute("aria-pressed") === "true", "週六選 90 分：週六 90 分、週日仍然不學習（行事曆也一樣）");
    sunB("same").click(); await wait(10);
    ok(dailyBudget(st.daily, sun).min === st.daily.min && dailyBudget(st.daily, sat).min === 90, "週日選和平日一樣：週日照平日時間，週六不變");
    satB("free").click(); await wait(10); sunB("free").click(); await wait(10);
    ok(st.daily.weekend === "free" && dailyBudget(st.daily, sat).free && dailyBudget(st.daily, sun).free, "兩天都改回不學習");
    setView("menu");
    ok(document.getElementById("sound-btn") && /關/.test(document.getElementById("sound-btn").textContent) && /關/.test(document.getElementById("music-btn").textContent), "8-bit 音效與背景音樂保留在設定，預設關閉");
    setView("world");
  } catch(e){ ok(false, "例外：" + e.message); }
  st = JSON.parse(saved); st = normalize(st); saveLocal(); pathLevel = null; render(); setView("world", true);
  return out;
};
