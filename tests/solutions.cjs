/* 練功場題目的正確答案（pass）和錯誤答案（fail），給 tests/verify.cjs 用 */
const C10_OK = `<style>
  /* 原因：.search 固定 320px 又設了 flex-shrink: 0 不准縮；.name 用 nowrap 不換行，flex 子項的 min-width 預設 auto 縮不下去；表格 min-width 640px，外層沒有處理 overflow */
  .filterbar { display: flex; gap: 8px; padding: 8px; border: 1px solid #d1d5db; }
  .filterbar .search { flex: 1; min-width: 0; }
  .row { display: flex; gap: 8px; align-items: center; padding: 8px 0; }
  .row .name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
  .table-wrap { margin-top: 8px; overflow-x: auto; }
  table { min-width: 640px; border-collapse: collapse; }
  th, td { border: 1px solid #d1d5db; padding: 4px 8px; text-align: left; }
</style>
<div class="filterbar">
  <input class="search" placeholder="搜尋訂單編號或客戶">
  <button>查詢</button>
  <button>重設</button>
</div>
<div class="row">
  <span class="badge">處理中</span>
  <span class="name">PATRON-WK-ENTERPRISE-ANNUAL-LICENSE-RENEWAL-2027-TAIPEI-HQ</span>
  <button>編輯</button>
</div>
<div class="table-wrap">
  <table>
    <tr><th>訂單</th><th>客戶</th><th>狀態</th><th>金額</th><th>建立日期</th></tr>
    <tr><td>A001</td><td>台北總公司</td><td>處理中</td><td>12,000</td><td>2026/12/01</td></tr>
  </table>
</div>
`;
const C11_OK = `<style>
  /* 原因：.toolbar .btn:hover 的權重是 0,3,0，比 .btn:disabled 的 0,2,0 高，所以停用的按鈕被 hover 蓋掉；.btn:focus 用 outline: none 把外框拿掉了 */
  .toolbar .btn:hover:not(:disabled) { background: #0a5f57; }
  .btn { background: #0c7c71; color: #fff; border: 0; padding: 8px 16px; border-radius: 6px; cursor: pointer; }
  .btn:disabled { background: #cbd5e1; color: #64748b; cursor: not-allowed; }
  .btn:focus-visible { outline: 2px solid #0c7c71; outline-offset: 2px; }
</style>
<div class="toolbar">
  <button class="btn">儲存</button>
  <button class="btn" disabled>匯出</button>
</div>
`;
const fill = (start, answers) => answers.reduce((s, [n, a]) => s.replace(new RegExp("^(\\s*" + n + "\\.\\s[^\\n]*[：:])[ \\t]*$", "m"), "$1" + a), start);
const J4_OK = `<template>
  <div class="p-3 flex flex-col gap-2">
    <input v-model="keyword" placeholder="搜尋訂單" class="border border-border rounded-md px-2 py-1" />
    <button type="button" class="clear" @click="keyword = ''">清除</button>
    <p class="count">共 {{ filtered.length }} 筆</p>
    <ul>
      <li v-for="o in filtered" :key="o">{{ o }}</li>
    </ul>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
const orders = ['A001 台北', 'A002 台中', 'B003 台北', 'B004 高雄']
const keyword = ref('')
const filtered = computed(() => orders.filter((o) => o.includes(keyword.value)))
</script>
`;
const B1_OK = `<style>
  .filterbar { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end; }
  .field { display: flex; flex-direction: column; gap: 4px; }
</style>
<form class="filterbar">
  <div class="field"><label for="kw">關鍵字</label><input id="kw" type="text"></div>
  <div class="field"><label for="st">狀態</label><select id="st"><option>全部</option><option>處理中</option><option>已完成</option></select></div>
  <div class="field"><label for="dt">建立日期</label><input id="dt" type="date"></div>
  <button type="submit">查詢</button>
  <button type="reset">重設</button>
</form>
`;
const B2_OK = `<style>
  table { min-width: 640px; border-collapse: collapse; }
  th, td { border-bottom: 1px solid #e5e7eb; padding: 6px 10px; text-align: left; }
  .badge { display: inline-block; padding: 0 8px; border-radius: 999px; background: #f1f5f9; font-size: 12px; }
  .table-wrap { overflow-x: auto; }
  td.num { text-align: right; }
</style>
<h3>訂單列表</h3>
<div class="table-wrap">
  <table>
    <thead><tr><th scope="col">訂單編號</th><th scope="col">客戶</th><th scope="col">狀態</th><th scope="col">金額</th></tr></thead>
    <tbody>
      <tr><td>A001</td><td>台北總公司</td><td><span class="badge">處理中</span></td><td class="num">12,000</td></tr>
      <tr><td>A002</td><td>台中分公司</td><td><span class="badge">已完成</span></td><td class="num">8,500</td></tr>
      <tr><td>A003</td><td>高雄分公司</td><td><span class="badge">已取消</span></td><td class="num">0</td></tr>
    </tbody>
  </table>
</div>
<h3>沒有資料時</h3>
<div class="table-wrap">
  <table>
    <thead><tr><th scope="col">訂單編號</th><th scope="col">客戶</th><th scope="col">狀態</th><th scope="col">金額</th></tr></thead>
    <tbody><tr><td colspan="4">目前沒有訂單</td></tr></tbody>
  </table>
</div>
`;
const B3_OK = `<style>
  .dialog { max-width: 360px; padding: 16px; border: 1px solid var(--color-border); border-radius: 8px; background: var(--color-surface); }
  .actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
  .btn { padding: 6px 14px; border-radius: 6px; border: 1px solid var(--color-border); background: var(--color-surface); }
  .btn-danger { background: var(--color-danger); color: var(--color-on-danger); border: 0; }
</style>
<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="del-title">
  <h3 id="del-title">刪除訂單</h3>
  <p>刪除後無法復原，確定要刪除訂單 A001 嗎？</p>
  <div class="actions">
    <button type="button" class="btn">取消</button>
    <button type="button" class="btn btn-danger">刪除</button>
  </div>
</div>
`;
const B4_HTML = `<div class="theme" data-theme="light">
  <button class="btn">新增訂單</button>
  <table><tr><th>訂單</th><th>狀態</th></tr></table>
</div>
<div class="theme" data-theme="dark">
  <button class="btn">新增訂單</button>
  <table><tr><th>訂單</th><th>狀態</th></tr></table>
</div>
`;
const B4_OK = `<style>
  [data-theme="light"] { --color-brand: #0c7c71; --color-on-brand: #ffffff; --color-header-bg: #f1f5f9; }
  [data-theme="dark"] { --color-brand: #5eead4; --color-on-brand: #0f172a; --color-header-bg: #1e293b; }
  .btn { background: var(--color-brand); color: var(--color-on-brand); border: 0; padding: 6px 14px; border-radius: 6px; }
  th { background: var(--color-header-bg); padding: 6px 10px; text-align: left; }
</style>
` + B4_HTML;
const B5_OK = `<template>
  <div class="p-4 flex flex-col gap-3">
    <div class="flex items-center justify-between gap-2">
      <h2 class="text-lg font-bold">訂單管理</h2>
      <DsButton>新增訂單</DsButton>
    </div>
    <DsFilterBar />
    <table class="w-full text-sm">
      <thead><tr><th>訂單</th><th>客戶</th><th>狀態</th></tr></thead>
      <tbody>
        <tr v-for="o in orders" :key="o.id"><td>{{ o.id }}</td><td>{{ o.c }}</td><td><DsBadge>{{ o.s }}</DsBadge></td></tr>
      </tbody>
    </table>
  </div>
  <!-- 元件不足或不一致（至少 2 項，每項一行，用 - 開頭）：
  - 沒有 Table 元件，表格只能先手寫，樣式跟 DS 不一致
  - DsBadge 沒有 tone，處理中和已完成都是灰色
  -->
</template>

<script setup>
import DsFilterBar from './ds/DsFilterBar.vue'
import DsButton from './ds/DsButton.vue'
import DsBadge from './ds/DsBadge.vue'
const orders = [{ id: 'A001', c: '台北', s: '處理中' }, { id: 'A002', c: '台中', s: '已完成' }, { id: 'A003', c: '高雄', s: '已取消' }]
</script>
`;
const G4_OK = `## 做了什麼
DsBadge 加上 tone 這個 prop，可以選 neutral 或 danger，預設是 neutral。

## 為什麼
訂單列表的錯誤狀態需要紅色標籤，Figma 已經有，但程式碼只有灰色。

## 怎麼驗證
打開 Storybook 的 Badge 頁面，切換 tone 看顏色，Default 維持原樣。
`;
const G4_COPY = `## 做了什麼
DsBadge 新增 tone prop，有 neutral 和 danger 兩種。

## 為什麼
表單錯誤訊息需要紅色的 Badge，設計稿已經有，DS 還沒有。

## 怎麼驗證
打開 Storybook 的 Badge，看 Danger story 是紅色，原本的 Default 沒變。
`;
const G4_JUNK = `## 做了什麼
badge badge badge

## 為什麼
aaaaaaaaaaaa

## 怎麼驗證
看看看看看看看看
`;

module.exports = {
  starts: {},
  pass: {
    c10: C10_OK, c11: C11_OK, j4: J4_OK, b1: B1_OK, b2: B2_OK, b3: B3_OK, b4: B4_OK, b5: B5_OK, g4: G4_OK
  },
  passText: {
    j1: [[1, "String"], [2, "Boolean"], [3, "4"], [4, "150"], [5, "'12030'"], [6, "B"]],
    j2: [[1, "admin"], [2, "'new'"], [3, "3"], [4, "6"], [5, "[8, 12]"], [6, "['草稿', '已送出']"]],
    j3: [[1, "sm"], [2, "bg-danger"], [3, "sm"], [4, "true"], [5, "['A', 'B', 'C']"], [6, "B"]],
    e1: [[1, "v22.11.0"], [2, "10.9.0"], [3, "git version 2.47.1"], [4, "22"], [5, "npm"]],
    e2: [[1, "pnpm"], [2, "pnpm install"], [3, "pnpm storybook"], [4, "6006"], [5, "pnpm run type-check"], [6, "B"]],
    e3: [[1, "pnpm storybook"], [2, "\n  Storybook 8.4.7 for vue3-vite started\n  ➜  Local:            http://localhost:6006/\n"], [3, "Components/Button"], [4, "把 variant 改成 secondary，按鈕變成灰底有框線"]],
    e4: [[1, "lint、type-check"], [2, "pnpm run type-check"], [3, "\n> demo@0.0.0 type-check\n> vue-tsc --noEmit\n\nsrc/App.vue:3:5 - error TS2322: Type 'number' is not assignable to type 'string'.\nFound 1 error.\n"], [4, "有錯，1 個型別錯誤"], [5, "它檢查元件拿到的 prop 型別對不對，例如文字傳成數字"]],
    g5: [[1, "\nCloning into 'frontend-quest'...\nremote: Enumerating objects: 120, done.\n"], [2, "\ndiff --git a/README.md b/README.md\n--- a/README.md\n+++ b/README.md\n-# 前端冒險地圖\n+# 前端冒險地圖（練習）\n"], [3, "\ndiff --git a/README.md b/README.md\n+# 前端冒險地圖（練習）\n"], [4, "\nOn branch practice/diff\nChanges to be committed:\n  modified:   README.md\n"], [5, "fetch 只把遠端的新 commit 抓回來不改我的檔案，pull 抓回來之後還會合併"], [6, "diff 看還沒 add 的改動，diff --staged 看已經 add 準備 commit 的"], [7, ".DS_Store、node_modules"]],
    g6: [[1, "\n<<<<<<< HEAD\n  background: var(--color-primary);\n=======\n  background: var(--color-brand);\n>>>>>>> feature/brand\n"], [2, "\n  background: var(--color-brand);\n"], [3, "\n[main 3f2a9c1] 解決 Button 背景色衝突\n"], [4, "\nTo https://github.com/me/frontend-quest.git\n   3f2a9c1..8b7d6e2  feature/hover -> feature/hover\n"], [5, "PR 是跟著分支走的，同一個分支 push 之後 PR 會自動更新"]]
  },
  fail: {
    c10: [["沒寫原因", C10_OK.replace(/原因：[^*]*/, "原因：")], ["整列 overflow hidden 硬藏起來", C10_OK.replace(".row .name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }", ".row { overflow: hidden; }")], ["用 !important", C10_OK.replace("flex: 1; min-width: 0;", "flex: 1 !important; min-width: 0;")]],
    c11: [["用 !important 硬蓋", C11_OK.replace(".toolbar .btn:hover:not(:disabled)", ".toolbar .btn:hover").replace("background: #cbd5e1;", "background: #cbd5e1 !important;")], ["沒有 focus-visible 外框", C11_OK.replace(/\.btn:focus-visible[^\n]*\n/, "")], ["hover 整個拿掉", C11_OK.replace(/\.toolbar[^\n]*\n/, "")]],
    j4: [["清單沒改成 filtered", J4_OK.replace('v-for="o in filtered"', 'v-for="o in orders"')], ["清除按鈕沒作用", J4_OK.replace(' @click="keyword = \'\'"', "")]],
    b1: [["重設沒寫 type=reset", B1_OK.replace('<button type="reset">', "<button>")], ["日期沒有 label", B1_OK.replace('<label for="dt">建立日期</label>', "<span>建立日期</span>")]],
    b2: [["colspan 不等於欄位數", B2_OK.replace('colspan="4"', 'colspan="3"')], ["表格容器沒有捲動", B2_OK.replace("  .table-wrap { overflow-x: auto; }\n", "")]],
    b3: [["刪除按鈕寫死色碼", B3_OK.replace("background: var(--color-danger);", "background: #dc2626;")], ["沒有 aria-labelledby", B3_OK.replace(' aria-labelledby="del-title"', "")]],
    b4: [["按鈕還寫死色碼", B4_OK.replace("background: var(--color-brand);", "background: #0c7c71;")], ["兩個主題顏色一樣", B4_OK.replace("--color-brand: #5eead4", "--color-brand: #0c7c71").replace("--color-header-bg: #1e293b", "--color-header-bg: #f1f5f9")]],
    b5: [["沒記錄元件不足", B5_OK.replace(/  - 沒有 Table[^\n]*\n  - DsBadge[^\n]*\n/, "")], ["手寫 style", B5_OK.replace('<table class="w-full text-sm">', '<table style="width:100%">')]],
    g4: [["照抄提示的範例", G4_COPY], ["亂打湊字數", G4_JUNK]]
  },
  failText: {
    j1: [["count 寫成 3、文字相加寫成 150", [[1, "String"], [2, "Boolean"], [3, "3"], [4, "150"], [5, "150"], [6, "B"]]]],
    j2: [["陣列從 1 開始數", [[1, "admin"], [2, "vip"], [3, "3"], [4, "6"], [5, "[8, 12]"], [6, "['草稿', '已送出']"]]]],
    j3: [["以為前面的會贏", [[1, "sm"], [2, "bg-danger"], [3, "md"], [4, "true"], [5, "['A', 'B', 'C']"], [6, "B"]]]],
    e1: [["本機 Node 版本和 Mentor 指定的不同", [[1, "v20.10.0"], [2, "10.9.0"], [3, "git version 2.47.1"], [4, "22"], [5, "npm"]]], ["只寫「有」不貼輸出", [[1, "有"], [2, "有"], [3, "有"], [4, "待確認"], [5, "待確認"]]]],
    e2: [["混用 npm", [[1, "pnpm"], [2, "npm install"], [3, "npm run storybook"], [4, "6006"], [5, "pnpm run type-check"], [6, "B"]]]],
    e3: [["沒貼真的輸出", [[1, "pnpm storybook"], [2, "跑起來了"], [3, "Components/Button"], [4, "把 variant 改成 secondary，按鈕變成灰底"]]]],
    g5: [["clone 沒貼輸出、diff 只寫完成", [[1, "完成"], [2, "完成"], [3, "完成"], [4, "完成"], [5, "fetch 只抓回來，pull 還會合併"], [6, "diff 看還沒 add 的，staged 看 add 的"], [7, "node_modules"]]]],
    g6: [["解完還留著標記", [[1, "\n<<<<<<< HEAD\na\n=======\nb\n>>>>>>> x\n"], [2, "\n<<<<<<< HEAD\na\n=======\nb\n"], [3, "\n[main 3f2a9c1] 解衝突\n"], [4, "\nTo https://x/y.git\n   a..b  f -> f\n"], [5, "PR 跟著分支走，同一個分支 push 就會更新"]]]]
  }
};

/* 舊版（v1）存檔載入後的檢查：tests/old-save.json 是 Lv0–Lv5 都通關、原本 51 個任務都完成、p8 已貼 PR 連結的存檔 */
module.exports.afterLoad = function(){
  const raw = JSON.parse(localStorage.getItem("frontend-quest-log-v1") || "{}");
  const s = stats();
  return [
    [st.v === 2, "存檔升級成 v2"],
    [Object.keys(st.done).length === 51, "51 個已完成任務都還在（目前 " + Object.keys(st.done).length + "）"],
    [["lv0","lv1","lv2","lv3","lv4","lv5"].every(id => st.bosses[id]), "Lv0–Lv5 的 Boss 紀錄都還在"],
    [s.questCount === 51 && s.xp > 0, "XP 和任務數照舊計算（XP " + s.xp + "）"],
    [stageState(6) === "open" && stageReady(6), "Lv6 Boss 沒有因為新增任務被擋住"],
    [!!st.futureField && st.futureField.keep === true, "不認得的欄位被保留"],
    [st.prFlow && st.prFlow.s === 3 && st.prFlow.url === "https://git.example.com/ds/pull/12", "舊的 PR 連結帶進正式 PR 進度，停在「已送出 PR」"],
    [levelOf("p8") < 5 && Object.keys(st.accept).length === 0, "有 PR 連結不會自動變成正式驗收"],
    [raw.v === 1 || raw.v === 2, "localStorage 的 key 沒變"]
  ];
};

module.exports.ui = async function(){
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const click = (sel) => { const el = document.querySelector(sel); if (!el) throw new Error("找不到 " + sel); el.click(); };

  /* 1. 新使用者：公司實務支線不受主線 Boss 限制 */
  const saved = st; st = blank();
  ok(stageState(5) === "locked" && stageState(6) === "locked", "新使用者的 Lv5、Lv6 還在迷霧中");
  ok(["h6","h7","g4","s1","p1","e1","e2","e3","e4","g5","g6"].every(questOpen), "支線任務 h6、h7、g4、s1、p1、e1–e4、g5、g6 都能做");
  ok(!questOpen("v1") && !questOpen("j1") && !questOpen("p8") && !questOpen("b5"), "其他主線任務照舊鎖住");
  render(); openQuest("h6");
  ok(!!document.querySelector('#dlg-box [data-act="work"][data-k="h6"]') && !/還在迷霧中/.test(document.getElementById("dlg-box").textContent), "鎖住區域裡的 h6 任務視窗可以打開練功場");
  ok(/公司實務支線/.test(document.getElementById("dlg-box").textContent) && /對應驗收 12\/3/.test(document.getElementById("dlg-box").textContent), "任務視窗顯示支線標記和對應驗收日期");
  closeDlg();
  st.quiz.h6 = today(); st.work.h6 = {date: today(), code: ""};
  ok(tryAutoQuest("h6") && !!st.done.h6, "沒打 Boss 也能完成 h6");
  ok(!st.bosses.lv0 && stageState(1) === "locked", "完成支線不會改變主線的解鎖");
  st = saved; render();

  /* 2. 實務頁：驗收時程、12/24 和公司驗收日分開 */
  setView("company");
  const co = document.getElementById("company");
  ok(co.querySelectorAll(".ms").length === 6, "實務頁列出 6 個公司驗收日");
  ok(/2026\/12\/24/.test(co.textContent) && /不是公司驗收日/.test(co.textContent), "12/24 標成網站建議的送審日");
  ok(co.querySelectorAll(".co-table tbody tr").length >= 11 + 68, "課程總表列出全部 68 個任務和 11 個支線任務");

  /* 3. 正式 PR：要一步一步記錄，Mentor 步驟要寫名字 */
  click('[data-act="pr-next"]'); await wait(50);
  ok(st.prFlow.s === 4, "記錄「Review 中」");
  click('[data-act="pr-next"]'); await wait(50);
  ok(st.prFlow.s === 5, "記錄「已依意見修正」");
  click('[data-act="pr-next"]'); await wait(50);
  ok(st.prFlow.s === 5, "沒寫 Mentor 名字，不能記「Mentor 審核通過」");
  document.getElementById("pr-mentor").value = "王 Mentor"; click('[data-act="pr-next"]'); await wait(50);
  document.getElementById("pr-mentor").value = "王 Mentor"; click('[data-act="pr-next"]'); await wait(50);
  ok(st.prFlow.s === 7, "寫了 Mentor 之後可以記到「已合併」");
  ok(Object.keys(st.accept).length === 0 && levelOf("p8") < 5, "PR 已合併也不會自動變成公司正式驗收");
  ok(/不等於/.test(co.textContent), "畫面上寫明 PR 合併不等於正式驗收");

  /* 4. 學習狀態：獨立挑戰 → 能獨立實作；自己的解釋 → 能解釋與除錯；Mentor 確認 → 正式實務驗收 */
  ok(levelOf("d1") === 2, "d1 任務完成時學習狀態是「能跟著範例完成」");
  openWork("d1", {indep:true}); await wait(50);
  ok(!document.querySelector("#work-panel details.cheat") && /獨立挑戰/.test(document.getElementById("work-panel").textContent), "獨立挑戰不顯示小抄");
  document.getElementById("work-code").value = "<h1>獨立寫的標題</h1>"; await liveCheckWork(); await wait(50);
  ok(levelOf("d1") === 3, "獨立挑戰通過後升到「能獨立實作」");
  closeWork();
  openQuest("d1");
  document.getElementById("explain-d1").value = "h1"; click('[data-act="explain-save"][data-q="d1"]'); await wait(50);
  ok(!st.explain.d1, "太短的解釋不會被存下來");
  document.getElementById("explain-d1").value = "h1 是整頁最重要的標題，螢幕閱讀器和搜尋引擎都靠它知道這頁在講什麼。如果忘了寫結束標籤，後面的段落都會被當成標題，字會變得很大，用 DevTools 看就會發現它們都被包在 h1 裡面。";
  click('[data-act="explain-save"][data-q="d1"]'); await wait(50);
  ok(levelOf("d1") === 4, "寫下自己的解釋後升到「能解釋與除錯」");
  click('[data-act="mentor-ok"][data-q="d1"]'); await wait(50);
  ok(levelOf("d1") === 4, "沒寫 Mentor 名字不能記正式實務驗收");
  document.getElementById("mentor-d1").value = "王 Mentor"; click('[data-act="mentor-ok"][data-q="d1"]'); await wait(50);
  ok(levelOf("d1") === 5, "Mentor 確認後才是「正式實務驗收」");
  click('[data-act="mentor-undo"][data-q="d1"]'); await wait(50);
  ok(levelOf("d1") === 4, "取消 Mentor 紀錄會回到原本的學習狀態");
  closeDlg();

  /* 5. 錯題本：答錯收藏、隔天複習、一週後再複習 */
  openLesson("d1"); await wait(50);
  const q0 = LESSONS.d1.quiz[0], wrongIdx = q0.a === 0 ? 1 : 0;
  click('#lesson-panel [data-act="answer"][data-qi="0"][data-oi="' + wrongIdx + '"]'); await wait(50);
  ok(st.wrong["d1:0"] && st.wrong["d1:0"].due === shift(today(), 1), "答錯的題目收進錯題本，隔天複習");
  closeLesson();
  ok(dueReviews().indexOf("d1:0") < 0, "今天還不用複習剛答錯的題目");
  st.wrong["d1:0"].due = today(); render();
  openReview(); await wait(20);
  click('#dlg-box [data-act="review-pick"][data-oi="' + q0.a + '"]'); await wait(50);
  ok(st.wrong["d1:0"].step === 1 && st.wrong["d1:0"].due === shift(today(), 7), "隔日複習答對，排到一週後");
  closeDlg();

  /* 6. 原本的 Boss 還能打 */
  openBoss(6);
  ok(!!document.querySelector('#dlg-box [data-k="boss-lv6"]'), "Lv6 Boss 對話框可以開始挑戰");
  closeDlg();
  openBoss(0);
  ok(/已打敗/.test(document.getElementById("dlg-box").textContent), "已打敗的 Boss 紀錄還在");
  closeDlg();
  setView("world");
  return out;
};
