# Bit 平面風格試稿（待確認）
![welcome](welcome.svg) ![think](think.svg) ![cheer](cheer.svg)

此 PR 僅新增 3 張獨立 SVG 試稿，非正式替換。PNG 360×300 另於對話交付。保留指定 class、viewBox；無漸層、filter、mask、ID。試稿 transform 是靜態用，正式整合必須對齊 CSS 肩膀、帽沿、腳、眼睛旋轉中心，並保留 bit-stars use 的動畫契約。現有 CSS 的 grin/look 顯示邏輯與靜態試稿不同，不可直接複製替換 bitArt()。

## 盤點
- 原 bit.js 有 linearGradient、radialGradient、mask、filter；有多處額外色彩與陰影。
- 目前只有部分場景有 reduced-motion 圖片分支；答題、慶祝、階段完成仍使用 bitArt。rest 現為 PNG；streak 既有 PNG 是火焰日曆。
- hero.png / welcome.png 都需要統一；coding.webp / explorer.webp 需要保留既有 WebP 路徑或同步調整引用及快取，不能只改副檔名。
- 火焰、XP、每日寶箱是 js/ui.js inline SVG；chest.png 另用於階段挑戰，已開／未開狀態要區分。
- 7 張島嶼、3 張徽章皆需重新統一；導航 SVG 與字標不在本次範圍。
- 色彩上限建議角色約 10 色，道具／島嶼另採語意色，不變更全站 CSS token；Zz 為休息圖唯一文字例外。
- 批准後才進行其他圖、運動／減少動態分支與 runtime 驗證，並將當時 sw.js VERSION 增加 1。目前仍為 fq-v54，未改快取或任何 runtime。

## 第二版：Shape language
參考 Duolingo 官方文章 https://blog.duolingo.com/shape-language-duolingos-art-style/ 與角色指南。統一圓角身體、雲帽與四肢粗細，利用視線、姿勢不對稱、負空間與表情差異區分三種動作。Cheer 閉眼大笑；Think 以扶下巴、向上看和微笑表達好奇。保留 Bit 原創紫色方塊造型。靜態 PNG 另於對話交付；尚未整合現行 CSS 動畫（cheer 的空 look 與直接星形需轉換）。

## V3：四肢比例
維持 V2 身體、雲帽、五官與色彩；手臂 16→19 SVG units，腳 19→21，縮短手臂伸展與 Think 彎曲路徑，腳端向外微展，三張統一。已檢視靜態淺／深背景、48px 與剪影；未驗證 runtime CSS 動畫。仍為審查用試稿，不修改快取與正式資源。

## V4：微笑與思考手勢
Welcome / Cheer 嘴角及舌頭改平滑曲線。Think 左右手臂中心線約 29.02 / 29.84 SVG units（差約 2.8%），維持相同 19 units 寬度，簡化右臂為單段二次 Bézier。保留 V3 其餘設計。靜態淺深背景、48px 與剪影已預覽；未測試正式動畫。仍僅試稿，不更動 runtime 或快取。
