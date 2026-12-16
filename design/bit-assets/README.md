# Bit｜平面插畫完整套組 V5

V4 定稿後：Think 手掌移近下巴，保留同一粗細和圓角。Welcome、Cheer 保留已確認的造型。所有角色 180×150 viewBox；純色幾何，不使用漸層、filter 或 mask。島嶼依 FQ2_LEVELS 的七階段主題重畫。以下為向量原稿，透明背景。

## 完整預覽

角色依序：welcome、think、cheer、yes／coding、explore、rest、streak。白底與深色底，每個角色另有 48px 縮圖。

![角色淺深色預覽](preview-characters.png)

![黑白剪影檢查](preview-silhouettes.png)

島嶼由左至右順序為 1–7；下方為關閉／開啟寶箱、火焰、XP、星星／程式碼／完成徽章。

![島嶼及道具淺深色預覽](preview-worlds-rewards.png)

## 整合與驗收

- 22 款 SVG 原稿、23 個 runtime PNG 路徑（hero/welcome 共用一款）；角色 360×300，島嶼 480×280。
- `js/bit.js` 支援所有姿勢及 reduced-motion 靜態圖。新 `css/bit.css` 僅作用於角色、道具與必要位置，不變更全站 token 或按鈕；舊動畫依新的旋轉中心重編。
- 舊 WebP 兩張改為 PNG，名稱基底不變；保留原有 PNG 檔名。PWA `fq-v54` → `fq-v55`，所有新增路徑納入 CORE。
- 狀態：已檢視白底、深色、48px、剪影；完成 JS 語法、8 姿勢 class、靜態回退與快取路徑的程式檢查。Think 與 streak 的純剪影仍較依賴表情／火焰色塊，不能宣稱每張剪影都完全可辨。
- 尚未以實際網站執行 Chromium/WebKit、PWA 離線及 reduced-motion 真實操作測試；Draft 保留，合併前請執行 `node tests/bit-assets.cjs` 與 `ONLY=ui node tests/verify.cjs`，並檢查 320／390px 及桌面。若 Claude 先合併同版號的 PR，後合併的 PR 要再加一版。
- 若需重新匯出 PNG，`render-png.js` 可作為自包含的 limited-SVG exporter：`const {render} = new Function(fs.readFileSync('design/bit-assets/render-png.js','utf8'))();` 回傳 base64 PNG；輸出以原 SVG viewBox ×2，火焰與 XP 以 ×8 供 88px 圖示使用。

## 各張向量原稿

### 揮手
![welcome](welcome.svg)

### 好奇思考
![think](think.svg)

### 跳躍慶祝
![cheer](cheer.svg)

### 程式實作
![coding](coding.svg)

### 探索地圖
![explore](explore.svg)

### 答對
![yes](yes.svg)

### 休息
![rest](rest.svg)

### 連續學習
![streak](streak.svg)

### 共用火焰
![flame](flame.svg)

### XP
![xp](xp.svg)

### 關閉寶箱
![chest](chest.svg)

### 開啟寶箱
![chest_open](chest_open.svg)

### 星星徽章
![badge_star](badge_star.svg)

### 程式碼徽章
![badge_code](badge_code.svg)

### 完成徽章
![badge_check](badge_check.svg)

### world1
![world1](world1.svg)

### world2
![world2](world2.svg)

### world3
![world3](world3.svg)

### world4
![world4](world4.svg)

### world5
![world5](world5.svg)

### world6
![world6](world6.svg)

### world7
![world7](world7.svg)

