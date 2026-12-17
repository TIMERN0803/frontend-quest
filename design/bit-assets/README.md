# Bit｜平面插畫完整套組 V8

## V8｜結構高光、陰影減法與圓角一致性（最新）

- XP 高光使用與左側斜邊平行的圓端色塊，長度、留白與角度沿物件本身；獨立 XP、xp500 與 mini 徽章共享同一閃電向量。
- 房屋牆面只留底部暗面；屋頂只留一層下緣暗面，門窗對齊、門底貼合牆面底緣。書本外框、頁緣、中縫、書籤均改為平滑曲線。
- 地圖折角與定位針、日曆選取格、盆栽葉片和底座、寶箱箱面及高光同步整理；所有 24 款徽章圓環高光使用同一段圓端曲線，不使用尖角多邊形。
- 七座島嶼平台改為主色＋單一暗面，保留必要的建築結構。Bit 角色母版不變，僅檢視道具與回饋符號。
- 有語意的幾何（程式碼、Vue、星星等）可保留方向性，但容器、物件外輪廓及高光收尾需圓滑；不強制每個內部符號完全圓形。

最新預覽（由目前 SVG 重新渲染，非實際網站截圖）：
- [導航](preview-navigation-v8.png)
- [獎勵道具](preview-rewards-v8.png)
- [21 個成就](preview-achievements-v8.png)
- [七座島嶼](preview-worlds-v8.png)
- [八款角色](preview-characters-v8.png)

PWA fq-v58。實際 Chromium/WebKit、動畫與離線操作仍未驗證，保持 Draft。


## V7｜光影、對齊與視覺重量精修

- 24 款徽章（3 款基礎＋21 個成就）：外框 52 × 56 units，視覺中心 (32,32)，內圈中心 (32,30)，主圖案限制於 33 × 32 units，等比縮放並置中；統一左上方環形高光，不跨越內圈。金色圖案暗面對比加深。
- 5 款導航：重畫房屋屋頂、山牆、門窗，校正地圖折線、書本中縫、日曆格線與盆栽底座；依實際填色面積微調圖示大小，保持視覺中心，非強迫各物件同輪廓。
- 火焰與 XP：圓潤外形、左上亮面、右下硬邊暗面、保留正方形安全邊界。Bit 手持火焰使用同一 SVG 路徑；寶箱統一兩態箱帶、鎖扣、蓋子、高光，動畫與靜態開蓋均以 (48,40) 為旋轉中心、上移 11、旋轉 -5°。
- 七座島嶼：平台基線 y=133；Bit 固定 translate(19 57) scale(.38)，保留不同情境姿勢。微調部分物件留白，不改世界主題。已確認角色母版保留，僅同步火焰。
- [徽章：淺色、深色、模擬未解鎖灰階](preview-achievements-v7.png)
- [獎勵道具：88 / 32 / 16px](preview-rewards-v7.png)
- [五個導航圖示：大圖與約 30px](preview-navigation-v7.png)
- [七座島嶼：淺／深色](preview-worlds-v7.png)
- [八款角色：淺／深色與約 48px](preview-characters-v7.png)

V7 預覽由更新後 SVG 重新渲染；PNG 同步重匯，PWA 快取版本 fq-v57。採用現有自包含 SVG rasterizer 做靜態檢查，並非真實瀏覽器截圖。實際裝置／動畫、離線及跨瀏覽器測試仍待驗收。保留 Draft PR，不合併 main。


## V6｜獎勵、徽章、導航及島嶼精修（最新）

參考使用者提供的收藏章、獎盃、遊戲代幣，以及 Duolingo 官方文章 Shape Language：以清楚剪影、誇張主體、留白與圓角構成物件，不複製 Duolingo 角色或圖案。以硬邊切面和同色系明暗建立份量感，仍禁用漸層、filter、mask、寫實反射與模糊。Bit 母版維持 V5，僅同步手中共用火焰。

### 最新預覽

- [21 枚成就徽章：淺深背景與小尺寸](preview-achievements-v6.png)
- [獎勵道具與三款基礎徽章](preview-rewards-v6.png)
- [五款 Tab Bar 圖示](preview-navigation-v6.png)
- [七座島嶼](preview-worlds-v6.png)

收藏章仍採三種底座：金色＝里程碑／經驗值／連續學習，紫色＝程式技能，綠色＝任務與知識掌握。21 個既有成就依穩定 ID 對應獨立圖案；不新增成就條件、不改存檔。未獲得的徽章沿用 CSS 灰階，透明度提升至 .58。金色個別成就章使用較深內圈改善橘、黃主圖對比。

| ID | 物件主題 |
|---|---|
| first | 起步旗幟 |
| s3 | 火焰與三個圓點 |
| s7 | 火焰日曆 |
| boss1 | 星星盾牌 |
| push | 推送箭頭 |
| pr1 | 分支文件與確認 |
| mini | 火焰與閃電 |
| xp500 | XP 閃電 |
| tw | 樣式流動波形 |
| xp2000 | 堆疊金幣 |
| vue | Vue 元件符號 |
| quiz1 | 測驗打勾 |
| cards20 | 知識卡組 |
| chest1 | 寶箱 |
| grad | 畢業帽 |
| mem1 | 知識燈泡 |
| mem7 | 複習日曆 |
| trial1 | 試煉獎盃 |
| abyss3 | 回升箭頭 |
| note5 | 筆記本與鉛筆 |
| lv4 | 堆疊知識層 |

每枚獨立成就 SVG 原稿在 `badges/`，正式網站使用 `img/medal_*.png`（128×128 RGBA）。導航原稿／使用檔是 `img/nav_*.svg`（64×64 viewBox），不另增冗餘 PNG。七座島嶼保持 480×280 PNG；保留原始課程概念，新增前景／背景、地形切面、場景專屬配色和小細節。火焰在連續學習及 Bit 手中的路徑一致。

### 整合狀態
PWA 版本 fq-v55 → fq-v56；所有新增 PNG 加入 CORE。未修改 css/style.css、UI 色彩變數、按鈕、Google 同步或 Firebase/Cloudflare 設定。新增素材以靜態程式及渲染預覽驗證，真實網站 Chromium/WebKit、離線更新與動態操作仍須於合併前測試。若其他 PR 先合併同版號，後合併者再遞增。

---


## V5 角色母版與歷史預覽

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

