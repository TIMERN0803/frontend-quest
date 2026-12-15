# 扣叮｜開發交接

先核對當前分支與工作區。以下是交接時的狀態，後續以 Git 和實際部署為準。

## 已上線

- `4582ce5` 完成今日清單、驗收與設定分流、操作辨識、每日回報及 ChatGPT／Claude 共用快照與來源紀錄。
- `c537266` 上線右下探頭圖示，離線快取 `fq-v46`。

- 改名為「扣叮 CodeDing」，桌面與手機共用雲帽字標 `img/codeding.svg`，App 短名稱「扣叮」，離線快取 `fq-v47`。沿用舊網址、存檔鍵、備份格式和快照識別碼。

## 候選工作

- 優先處理兩個 AI 同時排課的衝突預覽、版本檢查與已開始任務保護。查 `js/gpt-plan.js`、`js/daily-core.js` 和 `js/coach.js`。
- 再評估跨教練交接摘要，讓使用者能預覽、修改及刪除分享內容。

## 驗收與交接

在專案根目錄以 `python -m http.server 3000` 預覽。資料規則可跑 `node tests/daily-unit.cjs`。瀏覽器測試依 README 準備 Playwright，再跑 `node tests/verify.cjs`。變更離線資源時同步檢查 `sw.js`。每輪結束只更新目前版本、未完成事項與下一步。
