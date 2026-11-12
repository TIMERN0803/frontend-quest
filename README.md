# 前端冒險地圖

一個遊戲化的前端學習網站。在像素風的世界地圖上，一個區域一個區域解鎖 HTML、CSS、JavaScript 和 React：

- **先學再做**：每個任務先讀課程、在練習區試寫、通過小測驗，再動手做。
- **練功場**：直接在網站裡寫程式碼，網站會逐項檢查有沒有達成完成條件。
- **遊戲機制**：XP、連續天數、每日任務寶箱、Boss 戰、知識圖鑑、成就徽章、8-bit 音效和背景音樂。

## 怎麼在自己的電腦上打開

這個網站不需要安裝任何東西，也不需要建置（build）。

1. 下載或 clone 這個 repo。
2. 用瀏覽器直接打開 `index.html`。

想用 VS Code 編輯的話，可以安裝 **Live Server** 擴充套件，存檔後瀏覽器會自動重新整理。

## 檔案結構

```
frontend-quest/
├── index.html        網頁骨架：HUD、選單、五個畫面、彈出視窗
├── css/
│   └── style.css     全站樣式（像素 RPG 風格）
└── js/               依照下面的順序載入
    ├── curriculum.js 課程地圖：7 個關卡、任務、Boss 挑戰
    ├── lessons.js    課程內容（Lv0–Lv1）：觀念說明、範例、小測驗、知識卡
    ├── lessons-lv2.js  Lv2 樣式花園的課程
    ├── try-goals.js  課程練習區的小目標與即時提示
    ├── world.js      遊戲世界：區域、Boss、像素角色、程式產生的地圖
    ├── state.js      規則與進度：XP 數值、徽章、存檔格式、統計
    ├── ui.js         畫面：HUD、地圖、冒險路線、任務對話框、圖鑑
    ├── lesson.js     課程面板：練習區預覽、小測驗
    ├── guide.js      一步步學的引擎，以及第一套「選擇器 = 點名」
    ├── guides-lv0.js  Lv0 各單元的一步步學
    ├── guides-lv1.js  Lv1 各單元的一步步學
    ├── guides-lv2.js  Lv2 各單元的一步步學
    ├── workbench.js  練功場：自動檢查規則、模擬 Git 終端機
    ├── exercises-lv2.js  Lv2 的練功場題目（用真的排版結果檢查 CSS）
    ├── audio.js      音效與背景音樂（Web Audio 即時合成）
    └── main.js       按鈕事件、雲端存檔、啟動遊戲（最後載入）
```

**為什麼要照順序載入？** 這些檔案都是一般的 `<script>`，會共用同一個全域範圍。後面的檔案會用到前面檔案定義的資料，例如 `ui.js` 會讀 `curriculum.js` 的 `STAGES`。`main.js` 會呼叫所有東西，所以要放在最後。

## 常見的修改

| 想做的事 | 改哪裡 |
|---|---|
| 新增或修改任務 | `js/curriculum.js` 的 `STAGES` |
| 幫任務加課程和小測驗 | `js/lessons.js` 的 `LESSONS`，key 用任務的 `id`；新的關卡可以像 `lessons-lv2.js` 一樣另開檔案 |
| 幫任務加練功場檢查 | `js/workbench.js` 的 `WORK`，key 用任務的 `id`；Lv2 的題目在 `exercises-lv2.js` |
| 幫任務加「一步步學」 | `js/guide.js` 的 `GUIDES`，key 用任務的 `id`；步驟有六種：`read`（說明）、`lab`（輸入選擇器、方框即時亮起）、`predict`（先猜再看）、`play`（按按看不同寫法）、`code`（寫寫看，達成目標自動過關）、`term`（模擬終端機） |
| 新增成就徽章 | `js/state.js` 的 `BADGES` |
| 改顏色或字體 | `css/style.css` 最上面的 `:root` 變數 |

## 哪些功能只在 Claude 上能用

這個網站也發布在 claude.ai 上。有兩個功能用到 Claude 平台提供的能力（程式裡的 `window.claude`）：

| 功能 | 在 claude.ai | 在自己電腦或 GitHub Pages |
|---|---|---|
| 進度存到帳號、換裝置同步 | 可以 | 只存在目前的瀏覽器（localStorage） |
| 請 Claude 導師給回饋 | 可以 | 按鈕會自動隱藏 |
| 其他所有功能 | 可以 | 可以 |

程式在沒有這些能力時會自動退回備用方案，所以在任何地方打開都能正常玩。

## 用這個專案練習 Git

- **每完成一個小改動就 commit 一次**，說明寫「做了什麼」，例如 `新增 Lv2 盒模型課程`。
- **做大一點的功能時開分支**，例如 `git switch -c add-lv2-lessons`，做完再合併回 `main`。
- **Lv2 的「網站上線」任務**：到 repo 的 Settings → Pages 開啟 GitHub Pages，就能拿到一個可以分享的網址。注意：免費帳號要把 repo 設成 public 才能用 Pages。
- **Lv6 的畢業專案**：開一個分支，用 React 或你學到的新技術重做這個網站。
