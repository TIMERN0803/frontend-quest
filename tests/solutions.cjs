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
    [st.v === SAVE_VER && SAVE_VER >= 4, "存檔升級成 v" + SAVE_VER + "（記憶殿堂、雙軌學習）"],
    [s.xp === 4555, "升級前後 XP 一樣（4555，目前 " + s.xp + "）"],
    [Object.keys(st.done).length === 51, "51 個已完成任務都還在（目前 " + Object.keys(st.done).length + "）"],
    [["lv0","lv1","lv2","lv3","lv4","lv5"].every(id => st.bosses[id]), "Lv0–Lv5 的 Boss 紀錄都還在"],
    [s.questCount === 51 && s.xp > 0, "XP 和任務數照舊計算（XP " + s.xp + "）"],
    [stageState(6) === "open" && stageReady(6), "Lv6 Boss 沒有因為新增任務被擋住"],
    [!!st.futureField && st.futureField.keep === true, "不認得的欄位被保留"],
    [st.prFlow && st.prFlow.s === 3 && st.prFlow.url === "https://git.example.com/ds/pull/12", "舊的 PR 連結帶進正式 PR 進度，停在「已送出 PR」"],
    [levelOf("p8") < 5 && Object.keys(st.accept).length === 0, "有 PR 連結不會自動變成正式驗收"],
    [raw.v >= 1 && raw.v <= SAVE_VER, "localStorage 的 key 沒變"],
    [st.daily.min === 75 && st.daily.weekend === "free" && isObj(st.coLog) && st.gpt === null, "舊存檔補上雙軌預設：每天 75 分鐘、假日自由、沒有計畫"],
    [(() => { const load = {}; Object.values(st.mem.items).forEach(it => load[it.nextReviewAt] = (load[it.nextReviewAt] || 0) + 1); return Object.keys(st.mem.items).length === 51 && Math.max.apply(null, Object.values(load)) <= Math.ceil(memCap(st.mem) / 2); })(), "記憶殿堂：51 個已學過的知識點分散排程，每天最多上限的一半，不會一次全部到期"]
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
  ok(!questOpen("v1") && !questOpen("p8") && !questOpen("b5"), "前置還沒完成的主線任務照舊鎖住（v1 要 j1、p8、b5 要前面的任務）");
  ok(questOpen("j1") && questOpen("d1"), "2.0 依前置解鎖：沒有前置的 j1 不用先打 Boss 也能做（Gate 1 確認）");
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
  const qh = () => document.querySelectorAll("#qh-0 .hintbox");
  ok(qh().length === 1, "小測驗答錯：自動多給一段提示");
  click('#lesson-panel [data-act="quiz-hint"][data-qi="0"]'); await wait(20);
  ok(qh().length === 2 && /回到課本/.test(document.getElementById("qh-0").textContent) && document.getElementById("qhr-0").hidden, "再按提示：第二段指回課程，給完就收起提示按鈕");
  const elimB = document.querySelector('#lesson-panel .qopt.elim[data-qi="0"]');
  ok(!elimB || (elimB.disabled && +elimB.getAttribute("data-oi") !== q0.a && +elimB.getAttribute("data-oi") !== wrongIdx), "提示刪掉的選項是錯的，而且不是剛剛選過的那個");
  const go = document.querySelector('#lesson-panel [data-act="quiz-goto"][data-qi="0"]');
  if (go){ click('#lesson-panel [data-act="quiz-goto"][data-qi="0"]'); await wait(20);
    ok(document.querySelectorAll("#lesson-panel .hint-flash").length === 1 && document.querySelector("#lesson-panel .quiz-back button"), "捲到課程那一段：標出段落，旁邊有「回到第 1 題」");
    click('#lesson-panel [data-act="quiz-back"]'); await wait(20);
    ok(!document.querySelector("#lesson-panel .quiz-back") && !document.querySelector("#lesson-panel .hint-flash"), "回到題目後，標記和按鈕都收掉"); }
  click('#lesson-panel [data-act="answer"][data-qi="0"][data-oi="' + q0.a + '"]'); await wait(50);
  ok(!document.querySelector("#qh-0 .hintbox") && document.getElementById("qhr-0").hidden, "答對後提示收起來");
  closeLesson();
  ok(dueReviews().indexOf("d1:0") < 0, "今天還不用複習剛答錯的題目");
  st.wrong["d1:0"].due = today(); render();
  openReview(); await wait(20);
  click('#dlg-box [data-act="review-hint"]'); await wait(20);
  ok(document.querySelectorAll("#dlg-box .hintbox").length === 1, "錯題本複習也可以要提示");
  click('#dlg-box [data-act="review-pick"][data-oi="' + q0.a + '"]'); await wait(50);
  ok(st.wrong["d1:0"].step === 0 && st.wrong["d1:0"].due === shift(today(), 1) && /用了提示/.test(document.getElementById("dlg-box").textContent), "靠提示答對：還不算記住，明天再複習");
  closeDlg();
  st.wrong["d1:0"].due = today(); render();
  openReview(); await wait(20);
  click('#dlg-box [data-act="review-pick"][data-oi="' + q0.a + '"]'); await wait(50);
  ok(st.wrong["d1:0"].step === 1 && st.wrong["d1:0"].due === shift(today(), 7), "隔日複習不靠提示答對，排到一週後");
  closeDlg();

  /* 6. 原本的 Boss 還能打 */
  openBoss(6);
  ok(!!document.querySelector('#dlg-box [data-k="boss-lv6"]'), "Lv6 Boss 對話框可以開始挑戰");
  closeDlg();
  openBoss(0);
  ok(/已通過/.test(document.getElementById("dlg-box").textContent), "已通過的階段挑戰（舊 Boss）紀錄還在");
  closeDlg();
  setView("world");
  return out;
};

/* 記憶殿堂：介面與流程（在 [3] 舊存檔載入之後執行） */
module.exports.memory = async function(){
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const click = (sel) => { const el = document.querySelector(sel); if (!el) throw new Error("找不到 " + sel); el.click(); };
  const realToday = today;
  const T0 = today(), T1 = shift(T0, 1);
  const box = () => document.getElementById("dlg-box");
  /* 回答目前的題目：right=true 答對、false 答錯 */
  const answer = async (right) => {
    const Q = dlgState.q || memCurQ();
    if (Q.kind === "mc"){
      if (document.querySelector('[data-act="mem-reveal"]')) { click('[data-act="mem-reveal"]'); await wait(10); }
      const oi = right ? Q.a : (Q.a === 0 ? 1 : 0);
      click('#dlg-box [data-act="mem-pick"][data-oi="' + oi + '"]');
    } else {
      document.getElementById("mem-text").value = right ? Q.accept[0] : "zzz-wrong";
      click('[data-act="mem-submit"]');
    }
    await wait(10);
    return Q;
  };

  /* 1. 舊存檔遷移 */
  ok(Object.keys(st.mem.items).length === 51 && Object.keys(st.done).length >= 51, "舊存檔的 51 個知識點加入排程，任務進度不變");
  const bk = listBackups();
  ok(bk.length >= 1 && JSON.parse(bk[bk.length - 1].raw).v === 1, "升級前自動備份了原本的 v1 存檔");

  /* 2. 畫面 */
  setView("memory"); render(); await wait(20);
  const v = document.getElementById("view-memory");
  ok(!!document.querySelector('.nav [data-v="codex"]') && !!document.querySelector('#view-memory .subnav [data-v="memory"][aria-current="page"]') && document.querySelector('.nav [data-v="codex"]').getAttribute("aria-current") === "page", "記憶複習放在「知識庫」入口裡（Gate 4：四個入口），導覽標示目前位置");
  ok(["今日記憶複習","未來七天的複習排程","知識熟練度總覽","錯題練習","每週記憶試煉","知識卡挑戰","學習筆記","學習歷史與熟練度趨勢"].every(t => v.textContent.indexOf(t) >= 0), "記憶殿堂的 8 個區塊都有");
  ok(/估算/.test(v.textContent) && /不是真實的大腦記憶保留率/.test(v.textContent), "標示熟練度是估算指標，不是真實記憶保留率");
  ok(v.querySelectorAll(".mem-week li").length === 7, "未來七天排程");

  /* 3. 每日複習：答案先隱藏；答錯 → 隔天、進深淵；看答案 → 輔助完成；答對 → 延長 */
  const qBefore = Object.keys(st.done).length, lvBefore = levelOf("c1");
  click('[data-act="mem-start"]'); await wait(20);
  ok(dlgState && dlgState.t === "mem" && !box().querySelector(".qfb") && !/出自：/.test(box().textContent), "作答前不顯示答案、解析和出處");
  let Q = await answer(false), kid1 = Q.kid;
  ok(/答錯了/.test(box().textContent) && !!box().querySelector('[data-act="mem-reason"]'), "答錯後才顯示解析，並可以選錯誤原因");
  click('[data-act="mem-reason"][data-r="語法記錯"]'); await wait(10);
  const lv1 = st.mem.items[kid1].masteryLevel;
  click('[data-act="mem-rate"][data-s="good"]'); await wait(20);
  const it1 = st.mem.items[kid1], h1 = it1.reviewHistory[it1.reviewHistory.length - 1];
  ok(it1.nextReviewAt === T1 && it1.step === 0 && it1.relearn, "答錯（就算自評完全理解）：明天重新複習");
  ok(h1.r === "wrong" && h1.s === "good" && h1.g === 0 && it1.masteryLevel <= lv1, "歷史記下答錯與自評，熟練度沒有上升");
  const ab = st.mem.abyss[kid1 + "|" + Q.id];
  ok(ab && ab.reason === "語法記錯" && ab.ans && ab.right && ab.due === T1, "錯題深淵記錄題目、你的答案、正確答案、錯誤原因、下次複習時間");

  Q = dlgState.q || memCurQ(); const kid2 = Q.kid;
  click('[data-act="mem-peek"]'); await wait(10);
  ok(/輔助完成/.test(box().textContent), "直接看答案：標示為輔助完成");
  click('[data-act="mem-rate"][data-s="good"]'); await wait(20);
  const h2 = st.mem.items[kid2].reviewHistory.slice(-1)[0];
  ok(h2.r === "assisted" && h2.k === 0 && st.mem.items[kid2].assistedCount === 1, "輔助完成不算有效複習");

  Q = dlgState.q || memCurQ(); const kid3 = Q.kid;
  if (Q.kind === "mc" && document.querySelector('[data-act="mem-reveal"]')) { click('[data-act="mem-reveal"]'); await wait(10); }
  click('[data-act="mem-hint"]'); await wait(10);
  ok(/提示 1．/.test(box().textContent) && box().querySelectorAll(".hintbox").length === 1, "可以要提示：一次給一段");
  const more = box().querySelector('[data-act="mem-hint"]');
  if (more){ click('[data-act="mem-hint"]'); await wait(10); }
  ok(!more || (box().querySelectorAll(".hintbox").length === 2 && /回到課本/.test(box().textContent) && !box().querySelector('[data-act="mem-hint"]')), "再要一次：第二段「回到課本」，給完就沒有提示按鈕");
  ok(Array.prototype.every.call(box().querySelectorAll(".qopt.elim"), b => b.disabled && +b.getAttribute("data-oi") !== Q.a), "被提示刪掉的選項是錯的，而且不能按");
  await answer(true);
  ok(/用了提示/.test(box().textContent), "用了提示才答對：記成輔助完成");
  click('[data-act="mem-rate"][data-s="good"]'); await wait(20);
  ok(st.mem.items[kid3].reviewHistory.slice(-1)[0].r === "assisted", "提示後答對記為 assisted");

  Q = dlgState.q || memCurQ(); const kid4 = Q.kid;
  await answer(true);
  click('[data-act="mem-rate"][data-s="good"]'); await wait(20);
  const it4 = st.mem.items[kid4];
  ok(it4.step === 1 && daysBetween(T0, it4.nextReviewAt) >= 3 && it4.reviewHistory.slice(-1)[0].k === 1, "獨立答對且完全理解：下次間隔 3 天，算有效複習");
  closeDlg();
  ok(Object.keys(st.done).length === qBefore && levelOf("c1") === lvBefore, "複習不改變任務完成和學習狀態");
  ok(st.mem.days[T0].n === 4 && stats().reviewCount >= 4, "今天的複習次數有記錄");

  /* 4. 跨日：明天答錯的知識點回來了，而且換成變化題 */
  today = () => T1;
  try {
    render();
    ok(memQueue(st.mem, T1).indexOf(kid1) >= 0, "跨日：昨天答錯的知識點今天到期");
    ok(memQueue(st.mem, T1)[0] === kid1 || st.mem.items[memQueue(st.mem, T1)[0]].relearn, "要重新學習的排在最前面");
    const abl = memOpenAbyss(st.mem, kid1).map(e => st.mem.abyss[e]);
    let same = 0; for (let s = 1; s <= 10; s++){ const q = memQuestionFor(kid1, st.mem.items[kid1], abl, s * 101); if (q.q + "\n" + q.code === ab.q + "\n" + ab.code) same++; }
    ok(same === 0, "錯題再出現時是變化題，不是一模一樣的題目");
  } finally { today = realToday; render(); }

  /* 5. 每日上限、忙碌模式 */
  document.getElementById("mem-cap").value = "5"; document.getElementById("mem-cap").dispatchEvent(new Event("change", {bubbles:true})); await wait(20);
  ok(memCap(st.mem) === 5 && memQueue(st.mem, T0).length <= Math.max(0, 5 - memReviewedToday(st.mem, T0)), "每日上限可以調整，今天的清單跟著變少");
  click('[data-act="mem-mode"][data-m="busy"]'); await wait(20);
  ok(st.mem.settings.mode === "busy" && !/新知識學習/.test(document.querySelector(".mem-flow").textContent), "忙碌模式只留複習");
  click('[data-act="mem-mode"][data-m="60"]'); await wait(20);
  ok(/新知識學習 · 30 分鐘/.test(document.querySelector(".mem-flow").textContent) && /獨立實作 · 15 分鐘/.test(document.querySelector(".mem-flow").textContent), "60 分鐘模式：10 / 30 / 15 / 5 分鐘");
  document.getElementById("mem-cap").value = "15"; document.getElementById("mem-cap").dispatchEvent(new Event("change", {bubbles:true})); await wait(20);

  /* 6. 費曼筆記：寫、搜尋、匯出 */
  openQuest("c1"); await wait(10);
  click('#dlg-box [data-act="mem-note-open"][data-k="c1"]'); await wait(20);
  ok(!dlgState && view === "memory" && !!document.getElementById("note-what"), "從任務視窗打開費曼筆記");
  document.getElementById("note-what").value = "盒模型有 content、padding、border、margin 四層";
  document.getElementById("note-figma").value = "Figma frame 的寬度等於 border-box";
  click('[data-act="mem-note-save"][data-k="c1"]'); await wait(20);
  ok(st.mem.notes.c1 && st.mem.notes.c1.figma && st.mem.notes.c1.updatedAt === T0, "筆記可以儲存（四個欄位、更新日期）");
  const qi = document.getElementById("mem-note-q"); qi.value = "border-box"; qi.dispatchEvent(new Event("input", {bubbles:true})); await wait(20);
  ok(document.querySelectorAll("#mem-notes .notes > li").length === 1, "搜尋筆記內容");
  qi.value = ""; document.getElementById("mem-note-q").dispatchEvent(new Event("input", {bubbles:true})); await wait(20);
  ok(/## 盒模型/.test(memNotesMarkdown(st.mem, memTitle, T0)), "匯出 Markdown");
  openQuest("c1"); await wait(10);
  ok(/記憶殿堂/.test(box().textContent) && /看我的筆記/.test(box().textContent), "任務視窗顯示熟練度（跟任務進度分開）和筆記連結");
  closeDlg();

  /* 7. 小測驗答錯 → 錯題深淵 */
  openLesson("d2"); await wait(30);
  const q0 = LESSONS.d2.quiz[0], wi = q0.a === 0 ? 1 : 0;
  click('#lesson-panel [data-act="answer"][data-qi="0"][data-oi="' + wi + '"]'); await wait(20);
  ok(st.mem.abyss["d2|d2:quiz:0"] && st.mem.abyss["d2|d2:quiz:0"].ans === q0.o[wi] && st.wrong["d2:0"], "小測驗答錯：原本的錯題本照舊，也進入錯題深淵");
  closeLesson();

  /* 8. 每週記憶試煉 */
  setView("memory"); render();
  click('[data-act="mem-trial-start"]'); await wait(20);
  const TR = st.mem.trials[memWeekKey(T0)];
  ok(TR && TR.plan.length === 12 && TR.plan.every(p => st.mem.items[p.kid]), "每週試煉 12 題，只出已學過的知識點");
  ok(["recall","debug","apply"].every(t => TR.plan.some(p => p.t === t)), "試煉包含觀念、除錯、工作情境");
  for (let i = 0; i < 12; i++){ await answer(i % 3 !== 0); click('[data-act="mem-rate"][data-s="fuzzy"]'); await wait(10); }
  ok(!!TR.end && TR.qs.length === 12 && TR.right === 8 && stats().trialCount === 1, "答完 12 題，記錄成績");
  ok(/本週試煉完成/.test(box().textContent), "顯示試煉結果");
  closeDlg();

  /* 9. 知識圖鑑挑戰（額外練習） */
  setView("codex"); render();
  click('#codex [data-act="mem-codex-start"]'); await wait(20);
  ok(dlgState && dlgState.kind === "codex" && dlgState.list.length === 6 && dlgState.list.every(e => e.t === "recall"), "圖鑑挑戰：6 題觀念回憶");
  ok(new Set(dlgState.list.map(e => memStageOf(e.kid))).size >= 3, "圖鑑挑戰跨區域交錯出題");
  closeDlg();

  /* 10. 備份與還原 */
  const snap = JSON.stringify({app:"frontend-quest", state:st});
  const notesBefore = Object.keys(st.mem.notes).length;
  ok(memRestore("not json", "壞檔") !== "" && memRestore('{"hello":1}', "別的檔") !== "", "壞掉的檔案不會被還原");
  delete st.mem.notes.c1; commit(stats());
  ok(memRestore(snap, "測試備份") === "" && Object.keys(st.mem.notes).length === notesBefore && Object.keys(st.done).length === qBefore, "從備份檔還原：記憶殿堂和任務進度都回來");
  ok(/還原「測試備份」之前/.test(listBackups()[0].note), "還原前自動備份目前的進度");
  setView("menu"); render();
  ok(!!document.querySelector('#backup [data-act="backup-dl"]') && !!document.getElementById("backup-file"), "選單有下載備份和從備份還原");
  setView("world");
  return out;
};
