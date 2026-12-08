/* 區域與舊 Boss 的資料（REGIONS）。2.0 起只保留資料：像素地圖、角色與史萊姆圖已移除（Gate 4 換成 V2.1 的七階段總覽與節點路徑）。
   名稱、稱號、Boss 名稱和介紹都保留，舊存檔與其他頁面仍會用到。 */
"use strict";

var REGIONS = [
  {name:"新手村",     x:34,  y:110, title:"見習生",   boss:"空白頁史萊姆",     color:"#EDE8DA", flavor:"什麼都還沒寫的白色史萊姆。用你的第一個網頁打敗它。"},
  {name:"標籤森林",   x:86,  y:50,  title:"結構偵探", boss:"漏寫標籤史萊姆",   color:"#7BD88F", flavor:"老是忘記寫結束標籤，整個頁面都被它弄得亂七八糟。"},
  {name:"版面花園",   x:140, y:104, title:"版面師",   boss:"跑版史萊姆",       color:"#FF8FB1", flavor:"一切換到手機尺寸，它就讓版面東倒西歪。"},
  {name:"工具山脈",   x:188, y:40,  title:"工具達人", boss:"手刻 CSS 史萊姆",  color:"#FFC94A", flavor:"每個畫面都要從頭寫一份 CSS，顏色還都不一樣。"},
  {name:"元件工坊",   x:230, y:102, title:"元件工匠", boss:"複製貼上史萊姆",   color:"#78CBFF", flavor:"同一個按鈕被複製了二十份，改一個顏色要改二十次。"},
  {name:"協作王城",   x:268, y:46,  title:"協作騎士", boss:"合併衝突史萊姆",   color:"#A98BFF", flavor:"兩個人改到同一行，它就從縫隙裡冒出來。"},
  {name:"設計系統之塔", x:300, y:106, title:"DS 守護者", boss:"元件不足大魔王", color:"#FF6F61", flavor:"守在塔頂的最終頭目。打敗它，你就能用 DS 組出真正的產品畫面。", crown:true}
];
