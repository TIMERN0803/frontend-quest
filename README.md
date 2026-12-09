# 前端冒險地圖

一個遊戲化的前端學習網站。地圖依照「前端入門課表」排序，目標是能讀懂、修改設計系統（DS）的元件，用 DS 組 prototype，並在公司 repo 發 PR：

| 區域 | 學什麼 |
|---|---|
| Lv0 新手村 | HTML 和 CSS 的第一步 |
| Lv1 標籤森林 | HTML 結構、表格、表單、開發者工具 |
| Lv2 版面花園 | 盒模型、Flexbox、Grid、響應式、CSS 變數、Figma Auto Layout ↔ CSS、Cascade 與 Specificity、Design Token 分層（primitive → semantic） |
| Lv3 工具山脈 | Tailwind：utility class、響應式前綴、v4 的 `@theme` 怎麼接 token、禁止 `bg-[#hex]` 這類硬寫值 |
| Lv4 元件工坊 | JS 橋接（const／let、物件、陣列、解構、展開、ref、computed、v-model），再讀 Vue 單檔元件（讀懂就好）：props、emit、slot、讀 TypeScript 型別、CVA（含 size、defaultVariants、compoundVariants）、reka-ui／shadcn-vue 的 data-state 與 aria 狀態 |
| Lv5 協作王城 | 工作流程：Storybook 閱讀與操作、Git 分支、讀 diff、品質檢查（vue-tsc／console／a11y）、寫 PR 說明、Claude Code 與 skills；公司實務支線：本機環境建置、package.json、啟動 Storybook、品質檢查、真實 Git（clone、pull、fetch、diff、衝突、Review 後重新提交） |
| Lv6 設計系統之塔 | DS 實戰：對準 12/29 的正式 PR（元件需新增／調整清單＋一個最小改動，12/24 前送 review）。前面的任務都在網站裡用 Mini DS 模擬，只有最後的「正式 PR」要貼回公司 repo 的 PR 連結；B2B 情境題：查詢表單、Data Table、Dialog、Theme 切換、用 DS 組管理頁面 |

- **五個入口（以「今天」為中心）**：照「多常需要看」分頁。
  - **今天**（首頁，每天看）：14 天內的公司驗收倒數和有時程風險的階段驗收（沒有就不出現）、唯一的「開始」按鈕（照今日清單的順序：做到一半的先繼續，再來是清單第一個沒做完的項目；清單做完就推薦明天的第一項；有到期複習時先複習再學這一課，清單是空的才用網站自己的建議）、今日清單、連續學習、每日寶箱。
  - **地圖**：七個能力階段、節點路徑、階段挑戰、跳關小測驗。
  - **時程**（每週看）：分成「本週」（時間預算、每天的項目、規劃明天、今日回報）、「行事曆」（日／週／月）、「驗收」（階段能力驗收、公司驗收時程、A 軌、正式 PR、課程總表）。
  - **知識庫**：知識卡、複習、錯題練習與筆記。
  - **我的**：成長、學習統計、徽章；設定也在這裡（分成學習時間、帳號與資料、偏好、參考資料）。
  - 舊網址都還能用：`#world` `#adventure` `#company` `#codex` `#memory` `#badges` `#menu`；新的有 `#today` `#map` `#plan`（`#schedule`）`#calendar`（`#cal`）`#me`。
- **先學再做**：每個任務先讀課程、在練習區試寫、通過小測驗，再動手做。
- **練功場**：直接在網站裡寫程式碼（HTML、Tailwind、Vue 元件、Storybook stories、模擬 Git 終端機），網站會逐項檢查有沒有達成完成條件。
- **實戰任務**：DS 實戰區的「正式 PR」任務，要模擬練習合格、再貼上公司 repo 的真實 PR 連結，才算完成。
- **遊戲機制**：XP、連續天數、每日任務寶箱、Boss 戰、知識圖鑑、成就徽章、8-bit 音效和背景音樂。
- **公司實務支線**：Git、PR 說明、Storybook 閱讀、Mentor 結對、本機環境建置這些任務標成「支線」，不用先打敗主線 Boss 就能做。
- **實務頁**：公司驗收時程（12/03、12/14、12/29、1/06、1/27、3/04）、課程總表（優先級、分鐘數、對應驗收、前置知識、必修／選修）、正式 PR 進度、第二三個月規劃。
- **遊戲通關 ≠ 正式驗收**：學習狀態分 6 級，「正式實務驗收」只能由 Mentor 確認後記錄；正式 PR 分 8 個階段手動記錄，PR 網址或已合併都不會自動算驗收。
- **三層時間管理**：公司正式驗收（日期與標準不動）→ 階段能力驗收（CSS、Vue、DS 三個目標日，可以在「驗收 → 查看缺口與綜合挑戰」確認或調整，也可以讓 AI 教練在計畫 JSON 的 `checkpoints` 建議；改日期要寫原因、舊日期留在修改紀錄；超過只代表要重新評估，不代表公司驗收失敗）→ 每日排程。課程總表的「學習目標」欄顯示每個任務屬於哪個階段驗收。
- **錯題本**：小測驗答錯自動收藏，隔天和一週後各複習一次。
- **記憶殿堂**（第三階段）：通過小測驗的知識點依第 1、3、7、14、30、60、90 天間隔複習；五種題型（觀念回憶、程式碼填空、結果預測、錯誤排查、工作情境）每次換數值和情境；錯題深淵、每週記憶試煉、知識圖鑑挑戰、費曼筆記（可匯出 Markdown）、30／60／90 分鐘與忙碌模式、每日上限、趨勢圖。熟練度 Lv.0–5 是根據複習表現估算的，跟任務進度、XP 分開計算。
- **雙軌學習與滾動式排程**：A 軌是公司新人訓練（上班時間、依驗收日和 Mentor 指示），B 軌是個人前端學習（平日上班前為主，每天 0／30／60／75／90 分鐘，預設 75；假日預設自由安排）。每週請 GPT 定方向、每天晚上滾動規劃隔天；重新匯入只更新指定日期和之後，過去的紀錄和已開始的項目都保留。詳見下面「雙軌學習與滾動式排程」。
- **行事曆與學習紀錄**：B 軌有日／週／月行事曆，每天可以個別調整可用時間、時段、開始時間和彈性緩衝，並顯示每週時間預算；每個學習項目可以記預計／實際時間、開始結束、完成狀態、難度、測驗與實作成果、卡關原因（有選用的計時器，也能手動補登）。學習統計分日／週／月，A 軌公司訓練和 B 軌個人學習分開算。A 軌公司訓練改成彈性管理：執行狀態、Mentor 安排的預計日期、實際執行日期和正式驗收分開記錄。詳見下面「行事曆、學習紀錄與公司訓練彈性管理」。
- **存檔備份**：選單可以下載／還原整份進度；存檔格式升級、重設進度、匯入或刪除 GPT 計畫前會自動備份（最多留 5 份）。存檔讀不出來（JSON 壞掉）時，原始內容另外保留（`frontend-quest-corrupt`，不佔備份位置），並暫停存檔和上傳，避免空白進度蓋掉本機或雲端；還原備份、重設進度，或雲端進度載入後才恢復。
- 完整說明、資料結構、課程總表和驗證結果見 [learning-roadmap.md](learning-roadmap.md)。

## 怎麼在自己的電腦上打開

這個網站不需要安裝任何東西，也不需要建置（build）。

1. 下載或 clone 這個 repo。
2. 用瀏覽器直接打開 `index.html`。

想用 VS Code 編輯的話，可以安裝 **Live Server** 擴充套件，存檔後瀏覽器會自動重新整理。

## 檔案結構

```
frontend-quest/
├── index.html        網頁骨架：HUD、選單、各個畫面（含記憶殿堂）、彈出視窗
├── manifest.webmanifest、sw.js、icon-*.png、apple-touch-icon.png、favicon.png
│                     PWA：加到主畫面、離線也能打開（sw.js 是離線快取）
├── .nojekyll         讓 GitHub Pages 原樣提供檔案
├── css/
│   └── style.css     全站樣式（像素 RPG 風格）
└── js/               依照下面的順序載入
    ├── curriculum.js 課程地圖：7 個關卡、任務、Boss 挑戰（`track:"company"` = 支線；`gate:false` = 不影響 Boss）
    ├── plan.js       公司驗收時程、每個任務的學習資訊、學習狀態、正式 PR 階段、第二三個月規劃
    ├── fq2-map.js    2.0：七個能力階段的路徑對照（舊任務 id → Level／Unit、呈現分類、依前置解鎖、alt 循環檢查、舊 Boss 掛到哪個階段）。只是展示分組，舊 id 和資料都不改
    ├── lessons.js    課程內容（Lv0–Lv1）：觀念說明、範例、小測驗、知識卡
    ├── lessons-lv2.js  Lv2 版面花園的課程
    ├── lessons-lv3.js  Auto Layout ↔ CSS、Lv3 Tailwind 的課程
    ├── lessons-lv4.js  Lv4 Vue 元件的課程
    ├── lessons-lv5.js  Lv5 Git 與 PR、Lv6 DS 實戰的課程
    ├── lessons-v2.js   第二階段新增的課程：CSS 除錯、JS 橋接、本機環境、真實 Git
    ├── memory-bank.js  記憶殿堂的複習題庫：五種題型的題目產生器、知識卡和小測驗自動出題
    ├── memory-core.js  記憶殿堂的規則：間隔排程、每日上限、熟練度、錯題深淵、每週試煉選題（不碰畫面，state.js 之前載入）
    ├── try-goals.js  課程練習區的小目標與即時提示
    ├── world.js      遊戲世界：區域、Boss、像素角色、程式產生的地圖
    ├── state.js      規則與進度：XP 數值、徽章、存檔格式、統計
    ├── ui.js         畫面：HUD、地圖、冒險路線、任務對話框、圖鑑
    ├── tailwind-lite.js  迷你 Tailwind：把 class 轉成 CSS，讓預覽能用 Tailwind（官方版無法套進預覽用的 shadow DOM）；支援 `md:`、`hover:`、`data-[state=on]:`、`aria-disabled:` 這類前綴
    ├── vue-runner.js 在瀏覽器裡執行 .vue 元件（需要時才從 CDN 下載 Vue），內建迷你 cva 和練習用的 Mini DS（Button、Card、Input、Badge、TextInput、FilterBar）
    ├── lesson.js     課程面板：練習區預覽、小測驗
    ├── guide.js      一步步學的引擎，以及第一套「選擇器 = 點名」
    ├── guides-lv0.js  Lv0 各單元的一步步學
    ├── guides-lv1.js  Lv1 各單元的一步步學
    ├── guides-lv2.js  Lv2 各單元的一步步學
    ├── guides-lv3.js  Auto Layout、Tailwind、Vue、讀 diff 的一步步學
    ├── guides-lv4.js  CSS 權重、token 分層、CSS 除錯、Tailwind 排版與讀 class
    ├── guides-lv5.js  JS 橋接、模板語法、TypeScript、CVA 加深、data-state
    ├── guides-lv6.js  Storybook、品質檢查、PR 說明、Claude Code、本機環境、真實 Git
    ├── guides-lv7.js  DS 實戰（p1–p8）與 B2B 情境（b1–b5）
    ├── workbench.js  練功場：自動檢查規則、模擬 Git 終端機
    ├── exercises-lv2.js  Lv2 的練功場題目（用真的排版結果檢查 CSS）
    ├── exercises-lv3.js  Auto Layout 和 Tailwind 的練功場題目
    ├── exercises-lv4.js  Vue 的練功場題目（真的掛載元件，傳 props、塞 slot、點按鈕來檢查）
    ├── exercises-lv5.js  diff、PR 說明和 DS 實戰的模擬練習
    ├── exercises-v2.js   第二階段新增的練功場題目（CSS 除錯、JS 橋接、真實環境、B2B 情境）
    ├── company.js    實務頁、任務視窗的學習資訊與學習狀態、正式 PR 進度、錯題本
    ├── memory.js     記憶殿堂畫面：今日複習、每日流程、熟練度總覽、錯題深淵、每週試煉、筆記、趨勢圖、存檔備份
    ├── daily-core.js 雙軌學習與滾動式排程的規則：B 軌每日時間、計畫格式與遷移、匯入前檢查、按日期合併、隱私檢查（不碰畫面，state.js 之前載入）
    ├── coach-core.js AI 教練唯讀同步的規則：唯讀金鑰、設定正規化、外流檢查（state.js 之前載入）
    ├── fq2-state.js  2.0 新增的存檔欄位 learningV2（單一時間入口、接續點、階段驗收）：放在頂層，舊版網站會原樣保留（state.js 之前載入）
    ├── fq2-sched.js  2.0 排程（純函式）：時間預算與緩衝、每日建議（接續 → 公司實作驗證 → 階段驗收缺的任務）、寫進計畫（只動當天還沒開始的項目）、三個階段能力驗收與時程風險、AI 教練建議的目標日（fq2CpImport：只能改三個階段驗收的目標日，改日期要寫原因、留紀錄，公司驗收日不動）、公司訓練打卡。自動排程預設關閉（learningV2.auto）；開啟後（設定 → 每日學習時間 → 自動排程，或時程頁的「全程規劃」）另外用 fq2Roadmap 排好明天到最後一個驗收日的每一天：照新路徑與前置順序、一天最多一個 ≥ 50 分鐘的重單元、最多 3 項、放不下就拆成幾天；每次有進度變化就從頭重排（沒做完的優先接續，隔天已經有重單元就往後延），只換自己上次排、還沒開始的項目（記在 learningV2.road）
    ├── fq2-flow.js   2.0 專注學習的規則（純函式）：任務步驟、診斷略過、獨立挑戰的輔助紀錄（看提示或切去看課程＝這次不算獨立，隔天再挑戰）、Boss 當階段綜合挑戰
    ├── flow.js       2.0 專注學習畫面：串起原本的課程、一步步學、小測驗、練功場、獨立挑戰；完成頁、首頁「開始今日學習」、階段能力驗收
    ├── gpt-plan.js   請 GPT 排學習計畫：產生提示詞、檢查並合併 GPT 的 JSON、首頁的「今日學習計畫」卡片、每日回報、本週／歷史／設定
    ├── calendar.js   學習行事曆（日／週／月）、每個項目的學習紀錄與計時器、學習統計、A 軌公司訓練的執行狀態（規則在 daily-core.js）
    ├── coach.js      AI 教練：產生教練快照、複製給 ChatGPT 專案；進階的唯讀網址（Google 登入、發布到 Firestore coach/{金鑰}）、HTML 快照頁網址與 ChatGPT 指示
    ├── cloud-firebase.js  一般網站上的跨裝置同步（Firebase：Google 帳號或同步代碼）、Google 登入
    ├── audio.js      音效與背景音樂（Web Audio 即時合成）
    └── main.js       按鈕事件、雲端存檔、啟動遊戲（最後載入）
worker/               不是網站的一部分：另外部署到 Cloudflare Workers
    ├── coach-html.js 給 ChatGPT 讀的唯讀 HTML 快照頁（伺服器端讀 Firestore coach/{金鑰}，直接回傳整頁 HTML）
    └── wrangler.toml 部署設定
```

**為什麼要照順序載入？** 這些檔案都是一般的 `<script>`，會共用同一個全域範圍。後面的檔案會用到前面檔案定義的資料，例如 `ui.js` 會讀 `curriculum.js` 的 `STAGES`。`main.js` 會呼叫所有東西，所以要放在最後。

## 常見的修改

| 想做的事 | 改哪裡 |
|---|---|
| 新增或修改任務 | `js/curriculum.js` 的 `STAGES`；優先級、分鐘數、對應驗收、前置知識寫在 `js/plan.js` 的 `QUEST_META_RAW` |
| 幫任務加課程和小測驗 | `js/lessons.js` 的 `LESSONS`，key 用任務的 `id`；新的關卡可以像 `lessons-lv2.js` 一樣另開檔案 |
| 幫任務加練功場檢查 | `js/workbench.js` 的 `WORK`，key 用任務的 `id`；Lv2 之後的題目在 `exercises-lv*.js`。`mode` 可以是 `html`（預設）、`text`、`terminal`、`vue`、`story`；加上 `tw:true` 就能用 Tailwind class，`tokens:true` 會帶入 Mini DS 的 token |
| 做成「要交真實 PR」的實戰任務 | 在 `curriculum.js` 的任務加上 `realPR:true` 和 `real:"在公司 repo 要做的事"` |
| 幫任務加「一步步學」 | `js/guide.js` 的 `GUIDES`，key 用任務的 `id`；步驟有六種：`read`（說明）、`lab`（輸入選擇器、方框即時亮起）、`predict`（先猜再看）、`play`（按按看不同寫法）、`code`（寫寫看，達成目標自動過關；加 `write:true` 是只寫文字、沒有預覽，加 `story:"/ds/X.stories.js"` 是寫 stories 檔）、`term`（模擬終端機）。每個關卡都要有一套，`ONLY=guides node tests/verify.cjs` 會把每一套從頭走到尾 |
| 新增成就徽章 | `js/state.js` 的 `BADGES` |
| 幫知識點加複習題 | `js/memory-bank.js` 的 `MEM_BANK`，key 用課程 `id`；每一題是 `[題型, function(r){ return MC({...}) 或 TX({...}) }]`，用 `r.pick`／`r.int` 讓數值每次不同。加完執行 `node tests/memory-unit.cjs` |
| 調整複習間隔、每日上限、熟練度條件 | `js/memory-core.js` 最上面的常數和 `memEvidence()` |
| 改顏色或字體 | `css/style.css` 最上面的 `:root` 變數 |
| 幫 Mini DS 加練習用元件 | `js/vue-runner.js` 的 `DS_FILES`，路徑用 `/ds/元件名.vue` |

**新增練功場題目時**：用「正確答案」和「起始程式碼」各跑一次檢查。正確答案要全部通過，起始程式碼至少要有一項不通過，否則學習者什麼都不改就能過關。檢查可以加 `kind`：`format`（格式）、`behavior`（行為）、`explain`（理解）、`real`（實務），沒寫時文字題算格式、其他算行為。

**自動驗證**：把正確和錯誤答案寫進 `tests/solutions.cjs`，再執行（需要 Playwright）：

```bash
node tests/verify.cjs
node tests/memory-unit.cjs              # 記憶殿堂的單元測試（不需要瀏覽器）
node tests/daily-unit.cjs               # 雙軌學習、滾動式排程、行事曆、學習紀錄與統計、公司訓練、AI 教練的單元測試（不需要瀏覽器）
node tests/coach-html.cjs               # 給 ChatGPT 讀的 HTML 快照頁（不需要瀏覽器、不連網路）
node tests/migrate-unit.cjs             # 2.0：v1–v5 舊存檔、learningV2、舊版網站來回讀寫、壞存檔（不需要瀏覽器；用 git 裡改版前的版本當「舊版網站」）
node tests/fq2-map.cjs                  # 2.0：68 個任務對到七個能力階段、依賴與 alt 循環、解鎖規則（不需要瀏覽器）
node tests/sched-unit.cjs               # 2.0：時間預算、每日建議、寫進計畫、階段能力驗收與時程風險、公司訓練打卡（不需要瀏覽器）
node tests/flow-unit.cjs                # 2.0：專注學習的步驟、診斷略過、獨立挑戰的輔助紀錄、階段挑戰（不需要瀏覽器）
ONLY=flow node tests/verify.cjs         # 2.0：專注學習在瀏覽器裡走完各題型（HTML、CSS、Tailwind、Vue、Storybook、Git、文字）
ONLY=memory node tests/verify.cjs       # 只跑舊存檔、介面、記憶殿堂
ONLY=ui node tests/verify.cjs           # 2.0：V2.1 介面、五種寬度不橫向捲動、減少動態效果
(cd tests && npm install)               # 第一次先裝測試用的 axe-core（只在測試用，不會放進網站）
node tests/regress.cjs                  # 2.0 上線前回歸：模擬雲端同步、新舊版本同時在線＋rollback 演練、axe 無障礙、鍵盤焦點、連點不重複計分
ROLLBACK_REF=claude/fq2-gate4-revert node tests/regress.cjs   # 用指定的版本當「舊版」做 rollback 演練
```

它會檢查：所有起始程式碼都不能直接通關、正確答案會通過、錯誤答案不會被誤判、`tests/old-save.json`（v1 舊存檔）載入後進度不會遺失、主要介面操作、記憶殿堂的流程、一步步學、PWA 檔案與 GPT 學習規劃、每日回報（`tests/gpt.cjs`）、AI 教練快照不外流（`tests/coach.cjs`）、HTML 快照頁用網站真的產生的快照也不外流（`tests/coach-html.cjs`）、行事曆／學習紀錄／統計／公司訓練彈性管理和 v4 存檔升級（`tests/calendar.cjs`），以及沒有 JavaScript 錯誤。

## 答題的回想提示

小測驗、記憶複習、錯題本的每一題都有「想不起來？給我提示」，一次給一段：

1. **線索**：題目自己寫的提示；沒有的話，選擇題刪掉一個錯的選項，填答題和要先在心裡回想的題目給答案的開頭。
2. **回到課本**：找出課程裡講過的那一段，附上把答案挖空的原句。小測驗可以直接捲到那一段，看完再回到題目。原句幾乎等於答案時只給段落位置。

提示是從課程內容自動產生的（`js/memory-bank.js` 的 `hintLadder`），新增課程不用另外寫。

- 小測驗：用提示不影響通過；答錯一次會自動多給一段。
- 記憶複習：用了提示記成「輔助完成」，不會提升熟練度。
- 錯題本：靠提示答對的題目，明天會再複習一次。

## 雙軌學習與滾動式排程

| | A 軌：公司新人訓練 | B 軌：個人前端學習 |
|---|---|---|
| 時間 | 上班時間 | 平日上班前為主，下班後彈性；晚上留給健身與休息 |
| 依據 | 公司驗收日、Mentor 指示 | GPT 計畫（每週方向＋每天滾動） |
| 記錄在 | 「今日回報」的公司訓練紀錄、實務頁的「每日工作紀錄」 | 首頁「今日學習計畫」、計畫的狀態與實際分鐘 |
| 算進個人學習時間 | 不算 | 算（到期複習也算在內） |

- **每天的時間**：我的 → 設定 →「學習時間」，或時程 › 本週 →「時間設定」。可以設 0、30、60、75、90 分鐘，預設 75；假日預設自由安排。單一天要多學或休息，在規劃時的「這天可以學」調整。記憶殿堂的複習模式在記憶殿堂另外設定，兩者互不影響。
- **規劃**：計畫視窗的「規劃」可以選「單日（每天滾動）」或「一週方向（7 天）」，並指定從哪一天開始；中午以後打開預設排明天。提示詞會帶入公司驗收期限、最近的工作成果和 Mentor 回饋、能力缺口、前置條件、到期複習、錯題、各驗收剩餘的任務時間、下一次可用時間，以及還沒完成的項目（請 GPT 重新評估，不整批搬過來）。
- **任務清單**：最近兩個有對應任務的驗收，連同還沒完成的前置知識「全部列出」，前置排在前面；其他任務依優先順序補到總共 40 個（以前固定只列 18 個，可能漏掉驗收任務或前置）。
- **匯入**：貼回 GPT 的回覆後先「檢查計畫」：日期、任務 id、前置條件、每日時間、重複任務都會檢查並列出提醒，確認後才匯入。匯入前自動備份。合併規則：今天以前的日子完全不動；匯入的日子裡，已經有進度（不是「未開始」）的項目保留，新項目接在後面；沒有匯入到的未來日子保留。舊的 JSON 格式（只有 `note`、`days`、`items` 的 `id`／`t`／`min`）照樣能讀。
- **狀態**：每個項目可以是未開始、進行中、完成、卡關、延後、休息；整天也可以標成休息日。
- **公司實作當學習證據**：在每日回報填上相關的任務 id，規劃時就不會再排重複的練習，只排知識驗收（小測驗＋在任務視窗用自己的話解釋）。任務的完成條件和公司正式驗收的標準都不變，也不會自動完成任務。
- **舊存檔**：存檔升級到 v4 前會自動備份；舊的 `gpt`（整份取代的版本）會轉成新格式，日期和完成狀態都保留。

## 行事曆、學習紀錄與公司訓練彈性管理

延伸原本的每日計畫和可用時間設定，不是另一套計畫系統：資料都還在 `st.gpt`、`st.daily`、`st.coLog`，只多了 `st.coTrain`（公司訓練執行狀態）和 `st.tmr`（計時器）。存檔升級到 v5 前會自動備份，舊資料一筆都不刪。

**A 軌公司訓練：彈性管理**（實務頁 → 公司驗收時程，每個驗收項目下面）

- 執行狀態：尚未安排、等待 Mentor、已安排、進行中、待驗收、已驗收。另外記 Mentor 安排的預計執行日期、實際執行日期和安排備註（備註一樣會擋網址、Email、長數字這類內容）。
- **三件事分開記**：公司原定驗收日期（`plan.js` 的 `MILESTONES`，不會改）、實際執行日期（`coTrain`）、正式驗收結果（原本的「記錄公司正式驗收結果」，一樣要寫 Mentor）。執行狀態的「已驗收」不會自動變成正式驗收。
- 等待 Mentor 的項目，它對應的公司實務支線任務（例如 Git、PR、正式環境）不會自動排進 B 軌：不會出現在提示詞的任務清單，提示詞會另外告訴 GPT 不要排，匯入時排到也會提醒。
- 原定驗收日已過但還沒安排：保留原定日期，顯示「請跟 Mentor 確認時程與驗收風險」。預計執行日晚於原定驗收日、一週內要驗收但還沒安排，也會提醒。今天頁頂端的提醒和「時程 › 驗收」有總覽。
- 公司驗收日期和標準都不變。

**B 軌學習行事曆**（「時程 › 行事曆」，或學習計畫視窗的「行事曆」分頁；統計在「我的」頁）

- 日／週／月檢視。平日預設照原本的 75 分鐘設定；假日預設自由安排，不強制學習。
- 點某一天可以個別調整那天的可用時間、時段、開始時間和彈性緩衝（預設每天 10 分鐘，可以在「設定」改成 0–30 分鐘）。排課時會從可用時間扣掉緩衝，提示詞和匯入檢查都會照這個算。
- 週檢視和「時程 › 本週」顯示每週時間預算：可用、緩衝、可排、已安排、剩餘、實際（假日的選做另外算）。
- 滾動式調整：項目可以移到別天（原本那筆留著，標成延後並註明移到哪天）、新增、刪除（只限還沒開始、沒有紀錄的）、改預計時間。每天第一次排進來的原計畫存在 `orig`，所有修改記在 `rev`；重新匯入 GPT 計畫時，被換掉的未開始項目也會記下來。過去的日子、已經有進度或有實際時間的項目都不會被覆蓋。

**實際學習時間紀錄**

- 每個項目可以記：預計學習時間、實際學習時間、開始和結束時間、完成狀態、學習難度、測驗和實作成果、卡關原因和備註。只填開始和結束時間，實際分鐘會自動算。
- 計時器是選用的：今天的項目旁邊按「▶ 計時」，做完按停止，分鐘數會加到實際時間；一次只計時一個項目，超過 4 小時視為忘了停止，不自動記錄。也可以在行事曆手動補登。
- 每日回報可以填公司訓練的分鐘數（A 軌），跟個人學習分開。

**學習統計**（學習計畫視窗的「統計」分頁，日／週／月）

- B 軌：預計 vs 實際時間、計畫完成率、各知識領域（關卡）的時間、新知識／複習／實作的時間、未完成原因、卡關原因、平均難度、記憶殿堂熟練度的變化。
- A 軌：公司訓練時間（每日回報填的分鐘數）、工作紀錄筆數、公司訓練項目的執行狀態分布。A 軌時間不會算進個人學習時間。
- 實際時間：每日回報有填總分鐘就用它，沒填就用各項目的實際分鐘加總；完成但沒記實際時間的項目，時間分布會先用預計時間補，畫面上會註明有幾項。

**AI 教練與 Dot 協作**

- 教練快照（複製、唯讀網址、HTML 快照頁都一樣）多了：`calendar`（每週時間預算）、`preferences.next14` 的緩衝和時段、`plan.days` 每個項目的實際學習紀錄和原計畫、`plan.revisions`（修改紀錄）、`plan.timer`、`learningStats`（今天、這週、上週、這個月、上個月；A／B 分開）、`companyTraining`（執行狀態、Mentor 安排日期、原定驗收日、風險、等待 Mentor 的任務），以及 `roles`（分工）。Mentor 安排備註的文字跟公司工作紀錄一樣，要打開「包含公司工作紀錄的文字」才放。
- 分工：**前端學習教練**負責規劃、教學和計畫調整（回覆 JSON 由你貼回網站）；**Dot** 負責追蹤、提醒和跨專案的時間協調，讀同一份快照但不排學習計畫。選單 →「AI 教練」→「Dot 指示」可以複製給 Dot 的指示。
- 計畫匯入的 JSON 格式向下相容：舊格式照樣能讀；新增的選填欄位只有項目的 `k`（`new`／`review`／`practice`，用來統計時間分布）。

## 隱私與資料安全

這個 repo 是公開的，網站本身不放任何公司內部資料：

- **不要寫進 repo**：公司內部教材、原始碼、真實 PR 連結、會員資料、Jira 單號內容、帳號密碼與金鑰。`js/plan.js` 只放公開的驗收日期與標題；公司沒提供的內部規範只留「向 Mentor 確認」。
- **每日紀錄只放必要的短句**：公司訓練紀錄（做了什麼、遇到的問題、Mentor 回饋、下一步）每欄最多 200 字。儲存前會檢查，看起來像網址（PR 連結）、Email、一長串數字（會員編號、電話、單號）、程式碼或密碼金鑰的內容不能存，請改寫成自己的話。
- **資料存在哪裡**：進度只存在你的瀏覽器（localStorage）；開了同步代碼才會存到你自己的 Firebase。工作紀錄會被放進給 ChatGPT 的提示詞，所以同樣只寫去識別化的摘要。
- **備份檔不要 commit**：下載的備份（`frontend-quest-backup-*.json`）和筆記匯出（`frontend-quest-notes-*.md`）含有個人紀錄，`.gitignore` 已經排除，請存在 repo 以外的地方。

## 哪些功能只在 Claude 上能用

這個網站也發布在 claude.ai 上。有兩個功能用到 Claude 平台提供的能力（程式裡的 `window.claude`）：

| 功能 | 在 claude.ai | 在自己電腦或 GitHub Pages |
|---|---|---|
| 進度存到帳號、換裝置同步 | 可以 | 在選單輸入「同步代碼」就能用 Firebase 同步；沒輸入時只存在目前的瀏覽器 |
| Vue 題目 | 可以 | 可以（需要連網，第一次會從 jsDelivr 下載 Vue） |
| 請 Claude 導師給回饋 | 可以 | 按鈕會自動隱藏 |
| 其他所有功能 | 可以 | 可以 |

程式在沒有這些能力時會自動退回備用方案，所以在任何地方打開都能正常玩。

## 上線成網站（GitHub Pages + PWA）

1. GitHub repo → **Settings → General → Danger Zone → Change visibility** 改成 Public（免費帳號的 Pages 需要公開 repo；公開後所有人都看得到程式和課程內容）。
2. **Settings → Pages → Build and deployment**：Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾 `/ (root)`，按 Save。
3. 等 1–2 分鐘，網址是 `https://<帳號>.github.io/frontend-quest/`。
4. 手機加到主畫面：iPhone 用 Safari 打開 → 分享 → 加入主畫面；Android 用 Chrome 打開 → 選單 → 安裝應用程式。

**更新網站**：合併到 `main` 就會自動更新。手機上的 App 是「網路優先」，有網路時打開就是新版；如果要強制換掉舊快取，把 `sw.js` 的 `VERSION` 加 1。新增 js 檔時記得加進 `sw.js` 的 `CORE`（`node tests/verify.cjs` 會檢查）。

### 跨裝置同步（Firebase）

進度存在 Firestore 的 `quest/{同步代碼}`。第一次使用前，到 [Firebase 主控台](https://console.firebase.google.com/) → 專案 → Firestore Database → **規則**，在 `match /databases/{database}/documents {` 裡面加上：

```
match /quest/{code} {
  allow read, write: if code == "你的同步代碼";
}
```

按「發布」後，在每台裝置的「選單 → 跨裝置同步」輸入同一組代碼。代碼就像密碼：只有知道代碼的人能讀寫。選單顯示「同步代碼沒有權限」時，代表規則還沒加或代碼打錯。

### 用 Google 帳號同步（建議）

不用記同步代碼：每台裝置登入同一個 Google 帳號，進度存在 Firestore 的 `users/{你的 UID}`，只有你自己的帳號能讀寫。登入後，這台裝置的同步代碼會自動暫停（不會刪掉，卡片上可以「改回同步代碼」）。切換前會先自動備份。每台裝置**第一次**接上時，比較「這台的進度」「同步代碼那份」「Google 帳號那份」，**進度多的那份贏**（避免沒什麼進度、但比較新的裝置蓋掉別台），沒選上的存成備份；之後兩台的進度不一樣時會**合併**：學習紀錄（任務完成、小測驗、實作、階段挑戰、記憶複習、錯題與筆記、公司訓練紀錄、2.0 輔助紀錄）兩邊都保留，每日時間、音效、計畫這類設定用最後更新的那份。在一台取消完成或重設進度，另一台合併時也會照做。合併前會自動備份這台的進度，並提示「已合併另一台裝置的進度」，可以到「設定 → 存檔備份」還原。舊版網站（Gate 4 以前）不會合併，仍是最後更新的那份贏。

- **電腦（Chrome）**：跳出 Google 登入視窗。
- **iPhone 主畫面 App**：主畫面 App 打不開登入視窗，而且跟 Safari 的資料是分開的，**要在主畫面 App 裡面登入**（在 Safari 登入不會帶過去）。按下去會整頁跳到 Google 登入，選好帳號會自動回到網站。

設定（只要做一次；AI 教練已經做過 1、2 的話跳過）：

1. Firebase 主控台 → **Authentication** → 登入方式 → 啟用 **Google**。
2. Authentication → 設定 → **授權網域** → 新增 `timern0803.github.io`。
3. iPhone 用的跳轉登入：到 [Google Cloud 主控台](https://console.cloud.google.com/apis/credentials)（選同一個專案）→ **API 和服務 → 憑證** → OAuth 2.0 用戶端 ID 裡的 **Web client (auto created by Google Service)** → **已授權的重新導向 URI** → 新增 `https://timern0803.github.io/frontend-quest/`（最後的 `/` 要有）→ 儲存。幾分鐘後生效。
4. 電腦的網站 → 選單 →「跨裝置同步」→ **用 Google 帳號同步**。登入後卡片會顯示你的 UID 和一段規則。
5. Firebase 主控台 → Firestore → **規則**，加在 `match /databases/{database}/documents {` 裡面（`quest`、`coach` 規則保留），按「發布」：

   ```
   match /users/{uid} {
     allow read, write: if request.auth != null && request.auth.uid == uid
       && uid == "你的 UID";
   }
   ```

6. iPhone 主畫面 App → 選單 →「跨裝置同步」→ **用 Google 帳號同步**，登入同一個帳號。

選單顯示「Google 帳號沒有寫入權限」代表第 5 步的規則還沒加。iPhone 跳到 Google 後出現 `redirect_uri_mismatch`，代表第 3 步的網址還沒加或打錯。

### AI 教練（把進度交給 ChatGPT）

網站把學習進度整理成一份「教練快照」（JSON，約 15–20 KB）：任務進度、公司驗收倒數、每日計畫與狀態、匯入紀錄、記憶殿堂摘要、錯題、學習偏好。真實 PR 連結、Mentor 名字、練功場程式碼、筆記和解釋全文、同步代碼都不放；公司工作紀錄預設只放日期和相關任務 id（卡片可以打開文字）。產生時會再檢查一次，出現網址、Email 或密鑰就不提供。

**平常的用法：複製給 ChatGPT 專案**（不用登入，免費方案就能做）

1. 選單 →「AI 教練（ChatGPT）」→ 按 **專案指示** → 複製。
2. ChatGPT 左側 → **新專案** → 取名（例如「前端學習教練」）→ 專案的 **指示** 貼上剛剛複製的內容。
3. 之後想問進度或排計畫：網站按 **複製教練快照** → 貼進這個專案的新對話，再問問題（例如「幫我排明天」）。
4. ChatGPT 的回覆最後會有一段 ```json，整段貼回網站的「規劃 → 把 GPT 的回覆整段貼回來」匯入。

**讓 Codex 自己讀**：實測 Codex 可以直接讀下面的唯讀網址。設定好唯讀網址後按「Codex 指示」，複製到 Codex 的自訂指示（或對話第一則），之後在 Codex 問進度它會自己讀最新快照。

**為什麼 ChatGPT 讀不到 API 網址？** 實測 ChatGPT Plus 的網頁瀏覽打不開 Firestore 的 API 網址；自訂 GPT 的「動作」可以讀，但 GPT 在 2026/12/11 停用，移轉成外掛程式時動作不會跟著移轉；外掛程式要連外部資料需要自訂 MCP 伺服器，Plus 目前不能用。所以另外提供一個一般的 HTML 網頁給 ChatGPT 讀（見下面的「給 ChatGPT 讀的 HTML 快照頁」）。

**進階：唯讀網址**（給能用 HTTPS 讀取的工具）

快照也可以發布到 Firestore 的 `coach/{唯讀金鑰}`：任何人知道完整網址只能讀那一份，不能列出其他快照，只有你登入的 Google 帳號能寫入或刪除；跟同步代碼完全分開。開著網站、有登入時，進度變動後最多 1 分鐘發布一次。「重新產生網址」會刪掉舊快照、換新金鑰；「停用並刪除快照」整個關掉。Firestore 免費方案就夠用。

設定（只要做一次）：

1. Firebase 主控台 → **安全性 → Authentication** → 開始使用 → 登入方式 → 新增提供者 → 啟用 **Google** → 儲存。
2. Authentication → 設定 → **授權網域** → 新增 `timern0803.github.io`。
3. GitHub Pages 版網站 → 選單 →「AI 教練（ChatGPT）」→ 展開「進階：唯讀網址」→ **用 Google 登入**（跟「用 Google 帳號同步」是同一個登入，iPhone 主畫面 App 要先做上面的第 3 步）。卡片會顯示你的 UID 和一段 Firestore 規則。
4. Firebase 主控台 → Firestore → **規則**，把那段規則加在 `match /databases/{database}/documents {` 裡面（原本的 `quest` 規則保留），按「發布」。規則長這樣：

   ```
   match /coach/{token} {
     allow get: if token.size() >= 32;
     allow list: if false;
     allow create, update: if request.auth != null && request.auth.uid == "你的 UID"
       && request.resource.data.json is string && request.resource.data.json.size() < 200000;
     allow delete: if request.auth != null && request.auth.uid == "你的 UID";
   }
   ```

5. 回到網站按「開啟並產生唯讀網址」，貼到瀏覽器確認讀得到。給 Codex 用時按「Codex 指示」；給支援 OpenAPI 動作的工具用時，按「OpenAPI 設定」複製指示和 Schema（驗證選「無」，只能設定成自己用，因為 Schema 裡有唯讀金鑰）。

### AI 自動寫回（Claude 每日排程）

讓 AI 直接更新計畫，不用再把 ChatGPT 的回覆貼回網站。Claude 的每日排程讀唯讀快照、排好計畫，寫進 Firestore 的 `coachInbox/{收件匣金鑰}`；網站打開時（之後每 10 分鐘最多一次）讀回來，照原本的匯入規則自動匯入：先檢查（有錯就不匯入，只記下原因）、自動備份、今天以前的紀錄和已經開始的項目都不動。首頁「今日學習計畫」卡片會顯示 AI 最後一次寫回的摘要。

- **收件匣金鑰跟唯讀金鑰分開**：知道收件匣金鑰只能寫「建議的計畫」，網站還是會檢查、備份；關閉收件匣會換掉金鑰，舊的設定立刻失效。
- **不代填的東西**：Mentor 確認、公司正式驗收、正式 PR 進度還是要自己記錄。
- **設定**（前提是「進階：唯讀網址」已經開好）：
  1. 選單 →「AI 教練」→「進階：唯讀網址」→ **開啟 AI 收件匣**。
  2. 展開「Firestore 規則（收件匣）」→ 複製 → 加到 Firebase 主控台 → Firestore → 規則（原本的規則保留）→ 發布。
  3. 按「給 Claude 的設定」→ 複製，交給 Claude 建立每日排程（裡面有兩把金鑰，像密碼一樣保管）。
  4. 之後想馬上看結果，按「立即檢查」。

**計畫項目自動更新**：任務完成、小測驗通過、今天的到期複習做完時，計畫裡對應的項目會自動變成「完成」（今天的實作項目小測驗通過但任務還沒完成 → 「進行中」）。只看今天和之前 7 天；手動標成卡關、延後、休息的，以及自己手動新增的項目不動；自動改過又被你手動改回去的，之後也不會再自動改（紀錄在存檔的 `planSync`）。

### 給 ChatGPT 讀的 HTML 快照頁（Cloudflare Worker）

ChatGPT 的網頁瀏覽可以讀一般網頁。`worker/coach-html.js` 是一個很小的 Cloudflare Worker：ChatGPT 打開 `https://<服務網址>/s/{唯讀金鑰}` 時，伺服器當下去讀 Firestore 的 `coach/{唯讀金鑰}`，把快照排成一整頁 HTML 回傳（沒有 JavaScript，內容全在 HTML 裡）。頁面有：最後同步時間（超過 24 小時會提醒）、學習進度（全部任務）、公司驗收日期、到期複習、知識弱點、每日計畫、計畫匯入的 JSON 範例與 JSON Schema，最後是完整的快照 JSON。

- **金鑰和撤銷都跟唯讀網址共用**：Worker 不存任何資料，「重新產生網址」「停用並刪除快照」之後舊網址立刻變 404。Worker 只會讀 `coach/{金鑰}` 這一種文件，金鑰格式不對直接 404。
- **不公開**：回應帶 `X-Robots-Tag: noindex`、不快取、不送 Referer；`robots.txt` 只讓 ChatGPT 的瀏覽（`ChatGPT-User`）讀 `/s/`。網址本身就是密碼，只放在自己的 ChatGPT 專案指示裡，不要分享那個專案。
- **原本的方式都保留**：Codex 照樣讀 Firestore API 網址；「複製教練快照」手動貼給 ChatGPT 也照樣能用（網頁讀不到時的備案）。
- **費用**：Workers 免費方案（每天 10 萬次請求、不用綁信用卡）。Firebase 維持免費的 Spark 方案，不需要 Cloud Functions。

設定（只要做一次，前提是上面的「進階：唯讀網址」已經開好）：

1. 註冊 [Cloudflare](https://dash.cloudflare.com/sign-up)（免費）。
2. 部署 Worker，二選一：
   - **用網頁**：Cloudflare 主控台 → **Workers & Pages** → 建立 → 建立 Worker（Hello World）→ 名稱填 `fq-coach` → 部署 → **編輯程式碼**，把 `worker/coach-html.js` 整份貼上取代原本的內容 → 部署。
   - **用指令**：在 `worker/` 資料夾執行 `npx wrangler login`，再執行 `npx wrangler deploy`。
3. 記下網址，長得像 `https://fq-coach.<你的帳號>.workers.dev`。打開它應該看到「這裡沒有公開內容」。
4. 網站 → 選單 →「AI 教練（ChatGPT）」→「進階：唯讀網址」→ **給 ChatGPT 讀的 HTML 快照頁** → 貼上第 3 步的網址 → 儲存服務網址。
5. 按「複製網址」貼到瀏覽器，確認看得到快照和最後同步時間。
6. 按「ChatGPT 專案指示（自動讀網頁）」→ 複製 → 貼進 ChatGPT 專案的「指示」。之後在專案裡問進度，ChatGPT 會自己打開網頁。

**實測提醒**：ChatGPT 讀不讀得到，最後要在 ChatGPT 裡實際問一次確認（例如「打開指示裡的網址，告訴我最後同步時間」）。讀不到時：先確認網址在一般瀏覽器打得開；Cloudflare 主控台 → 安全性設定如果有開「封鎖 AI 機器人」或 Bot Fight Mode，`workers.dev` 網址要排除；還是不行就繼續用「複製教練快照」。

Firebase 專案換了的話，改 `worker/wrangler.toml` 的 `PROJECT_ID`（或在 Cloudflare 主控台的 Worker 設定 → 變數加上 `PROJECT_ID`）。

### 請 GPT 排學習計畫

首頁的「本週學習計畫」→「請 GPT 排計畫」：複製提示詞（裡面是你的進度、到期複習、比較弱的知識點和公司驗收日）→ 貼到 ChatGPT → 把 GPT 的回覆整段貼回來 → 「存成本週計畫」。不需要 API 金鑰。計畫會跟著存檔和同步走，首頁每天顯示當天的項目，可以勾選完成；任務名稱可以直接點開任務。

## 用這個專案練習 Git

- **每完成一個小改動就 commit 一次**，說明寫「做了什麼」，例如 `新增 Lv3 Tailwind 課程`。
- **做大一點的功能時開分支**，例如 `git switch -c feature/add-lesson`，做完發 PR 再合併回 `main`。這跟 Lv5 協作王城練的流程一樣。
- **發 PR 前**，先自己讀一次 diff，確認每一行都說得出在做什麼。
