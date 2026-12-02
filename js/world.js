/* 遊戲世界：區域與 Boss 資料（REGIONS）、像素角色與史萊姆、程式產生的世界地圖。 */
"use strict";

/* ---------- World: regions, bosses, pixel art ---------- */
var REGIONS = [
  {name:"新手村",     x:34,  y:110, title:"見習生",   boss:"空白頁史萊姆",     color:"#EDE8DA", flavor:"什麼都還沒寫的白色史萊姆。用你的第一個網頁打敗它。"},
  {name:"標籤森林",   x:86,  y:50,  title:"結構偵探", boss:"漏寫標籤史萊姆",   color:"#7BD88F", flavor:"老是忘記寫結束標籤，整個頁面都被它弄得亂七八糟。"},
  {name:"版面花園",   x:140, y:104, title:"版面師",   boss:"跑版史萊姆",       color:"#FF8FB1", flavor:"一切換到手機尺寸，它就讓版面東倒西歪。"},
  {name:"工具山脈",   x:188, y:40,  title:"工具達人", boss:"手刻 CSS 史萊姆",  color:"#FFC94A", flavor:"每個畫面都要從頭寫一份 CSS，顏色還都不一樣。"},
  {name:"元件工坊",   x:230, y:102, title:"元件工匠", boss:"複製貼上史萊姆",   color:"#78CBFF", flavor:"同一個按鈕被複製了二十份，改一個顏色要改二十次。"},
  {name:"協作王城",   x:268, y:46,  title:"協作騎士", boss:"合併衝突史萊姆",   color:"#A98BFF", flavor:"兩個人改到同一行，它就從縫隙裡冒出來。"},
  {name:"設計系統之塔", x:300, y:106, title:"DS 守護者", boss:"元件不足大魔王", color:"#FF6F61", flavor:"守在塔頂的最終頭目。打敗它，你就能用 DS 組出真正的產品畫面。", crown:true}
];

var SPR_PLAYER = [
  "...HHHH...",
  "..HHHHHH..",
  "..HSSSSH..",
  "..SESSES..",
  "..SSSSSS..",
  "...SSSS...",
  ".TTTTTTTT.",
  "STTTGGTTTS",
  "S.TTTTTT.S",
  "..PPPPPP..",
  "..PP..PP..",
  "..BB..BB.."
];
var PAL_PLAYER = {H:"#6B3E26",S:"#F1C7A0",E:"#14172A",T:"#4FA3FF",G:"#FFC94A",P:"#2E3A66",B:"#3A2A1E"};
var SPR_SLIME = [
  "....KKKKKK....",
  "..KKCCCCCCKK..",
  ".KCCWWCCCCCCK.",
  ".KCWWCCCCCCCK.",
  "KCCCCCCCCCCCCK",
  "KCCCEECCCEECCK",
  "KCCCEECCCEECCK",
  "KCCCCCCMMCCCCK",
  ".KCCCCCCCCCCK.",
  "..KKKKKKKKKK.."
];
var SPR_CROWN = [
  "....G..G..G...",
  "....GGGGGGG...",
  "....GRGGGRG..."
];
function sprite(ctx, rows, pal, x, y, s){
  s = s || 1;
  for (var j=0;j<rows.length;j++){ var r = rows[j];
    for (var i=0;i<r.length;i++){ var c = r[i]; if (c === "." || !pal[c]) continue;
      ctx.fillStyle = pal[c]; ctx.fillRect(x+i*s, y+j*s, s, s); } }
}
function drawBoss(canvas, idx, defeated){
  if (!canvas) return;
  var ctx = canvas.getContext("2d"), R = REGIONS[idx];
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = "#05070F"; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = "#121833"; ctx.fillRect(0,11,14,2);
  var body = defeated ? "#5B6280" : R.color;
  sprite(ctx, SPR_SLIME, {K:"#05070F",C:body,W:"rgba(255,255,255,.55)",E:"#05070F",M:defeated?"#05070F":"#B4473A"}, 0, 2);
  if (R.crown) sprite(ctx, SPR_CROWN, {G:defeated?"#8A8FA8":"#FFC94A",R:"#FF6F61"}, 0, -1);
  if (defeated){ ctx.fillStyle = body; ctx.fillRect(4,7,2,2); ctx.fillRect(9,7,2,2); ctx.fillStyle = "#05070F"; ctx.fillRect(4,8,2,1); ctx.fillRect(9,8,2,1); }
}
function drawAvatar(canvas){
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  ctx.fillStyle = "#121833"; ctx.fillRect(0,0,16,16);
  ctx.fillStyle = "#1E4A33"; ctx.fillRect(0,13,16,3);
  sprite(ctx, SPR_PLAYER, PAL_PLAYER, 3, 2);
}

/* ---------- Procedural pixel world map (320 x 144) ---------- */
var MW = 320, MH = 144, mapBase = null, mapStatic = null, mapStaticKey = "", bobOn = false, mapTimer = null;
function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function buildBase(){
  var c = document.createElement("canvas"); c.width = MW; c.height = MH;
  var g = c.getContext("2d"), R = rng(20261111);
  var occ = new Uint8Array(MW*MH);
  function p(x,y,w,h,col){ g.fillStyle = col; g.fillRect(x|0,y|0,w|0,h|0); }
  function mark(x,y,w,h){ for (var j=Math.max(0,y|0);j<Math.min(MH,(y+h)|0);j++) for (var i=Math.max(0,x|0);i<Math.min(MW,(x+w)|0);i++) occ[j*MW+i] = 1; }
  function free(x,y,w,h){ if (x<0||y<0||x+w>MW||y+h>MH) return false; for (var j=y|0;j<(y+h)|0;j++) for (var i=x|0;i<(x+w)|0;i++) if (occ[j*MW+i]) return false; return true; }
  // grass with speckle
  p(0,0,MW,MH,"#3B8A4C");
  for (var k=0;k<900;k++){ p(R()*MW, R()*MH, 1, 1, R()<.5 ? "#357D44" : "#46985A"); }
  for (k=0;k<60;k++){ var gx=R()*MW, gy=R()*MH; p(gx,gy,1,2,"#2F7240"); p(gx+2,gy+1,1,1,"#2F7240"); }
  // water: lake top-left, pond bottom-middle, sea strip bottom-right corner
  function ellipse(cx,cy,rx,ry,col,edge){
    for (var y=-ry;y<=ry;y++) for (var x=-rx;x<=rx;x++){ var d = (x*x)/(rx*rx)+(y*y)/(ry*ry);
      if (d<=1){ var px = cx+x, py = cy+y; if (px<0||py<0||px>=MW||py>=MH) continue;
        g.fillStyle = d>.78 ? edge : col; g.fillRect(px,py,1,1); occ[py*MW+px] = 1; } }
  }
  ellipse(20,14,30,16,"#2F6FD1","#5B93E6");
  ellipse(196,128,18,8,"#2F6FD1","#5B93E6");
  for (k=0;k<40;k++){ var wx = 4+R()*40, wy = 2+R()*22; if (occ[(wy|0)*MW+(wx|0)]) p(wx,wy,3,1,"#4E8BEA"); }
  // path between regions (sand), L-shaped steps
  function seg(x0,y0,x1,y1){
    var x = Math.min(x0,x1), y = Math.min(y0,y1), w = Math.abs(x1-x0)+5, h = Math.abs(y1-y0)+5;
    p(x-2,y-2,w,h,"#D9B76E"); mark(x-5,y-5,w+6,h+6);
  }
  for (var r=0;r<REGIONS.length-1;r++){
    var a = REGIONS[r], b = REGIONS[r+1];
    if (r % 2 === 0){ seg(a.x,a.y,a.x,b.y); seg(a.x,b.y,b.x,b.y); } else { seg(a.x,a.y,b.x,a.y); seg(b.x,a.y,b.x,b.y); }
  }
  // path pebbles
  for (k=0;k<220;k++){ var sx = R()*MW|0, sy = R()*MH|0; var id = g.getImageData(sx,sy,1,1).data; if (id[0]===217 && id[1]===183) p(sx,sy,1,1,"#C49E55"); }
  // landmarks
  function house(x,y,roof){
    p(x+5,y,4,1,roof); p(x+4,y+1,6,1,roof); p(x+3,y+2,8,1,roof); p(x+2,y+3,10,1,roof); p(x+1,y+4,12,1,roof); p(x,y+5,14,1,"#7E2E25");
    p(x+1,y+6,12,6,"#E8D9B5"); p(x+1,y+11,12,1,"#BFAE88"); p(x+6,y+8,3,4,"#6B4423"); p(x+2,y+7,2,2,"#78CBFF"); p(x+10,y+7,2,2,"#78CBFF"); mark(x-1,y-1,16,14);
  }
  function tree(x,y,s){
    s = s||1; var L="#1F6B3A", H="#2E8A4A";
    p(x+2*s,y,4*s,s,L); p(x+s,y+s,6*s,s,L); p(x,y+2*s,8*s,3*s,L); p(x+s,y+5*s,6*s,s,L); p(x+2*s,y+2*s,2*s,s,H); p(x+s,y+3*s,s,s,H);
    p(x+3*s,y+6*s,2*s,3*s,"#6B4423"); p(x+s,y+9*s,6*s,s,"#2C6A3A"); mark(x,y,8*s,10*s);
  }
  function mountain(x,y,s){
    s = s||1;
    for (var i=0;i<10*s;i++){ var w = Math.max(2, Math.round((i+1)*1.6)); var x0 = Math.round(x+8*s-w/2);
      if (i < 3*s){ p(x0,y+i,w,1,"#EEF2F8"); } else { p(x0,y+i,w/2,1,"#8C95A8"); p(x0+w/2,y+i,w/2,1,"#6C7489"); } }
    mark(x,y,16*s,10*s);
  }
  function fountain(x,y){
    p(x,y+6,14,5,"#9AA3B8"); p(x+1,y+6,12,2,"#78CBFF"); p(x+6,y+1,2,6,"#C9D0DE"); p(x+5,y,4,1,"#B9E6FF"); p(x+3,y+2,1,2,"#B9E6FF"); p(x+10,y+2,1,2,"#B9E6FF"); p(x,y+10,14,1,"#6C7489"); mark(x-1,y-1,16,13);
  }
  function library(x,y){
    p(x,y,18,3,"#4B3A8C"); p(x+1,y-1,16,1,"#5C49A6"); p(x+1,y+3,16,11,"#D8CFEA"); p(x+1,y+13,16,1,"#A89BC7");
    p(x+2,y+4,2,9,"#B7AAD3"); p(x+6,y+4,2,9,"#B7AAD3"); p(x+10,y+4,2,9,"#B7AAD3"); p(x+14,y+4,2,9,"#B7AAD3");
    p(x+7,y+8,4,6,"#6B4423"); p(x+6,y+4,6,3,"#FFC94A"); p(x+8,y+5,2,1,"#4B3A8C"); mark(x-1,y-2,20,17);
  }
  function castle(x,y){
    var W="#A7AFC2", D="#7D8597";
    p(x,y+6,24,12,W); p(x,y+17,24,1,D); p(x,y+2,6,16,"#B8BFD0"); p(x+18,y+2,6,16,"#B8BFD0");
    for (var i=0;i<3;i++){ p(x+i*2,y,1,2,"#B8BFD0"); p(x+18+i*2+1,y,1,2,"#B8BFD0"); }
    for (i=0;i<6;i++){ p(x+6+i*2,y+4,1,2,W); }
    p(x+10,y+11,4,7,"#3A2A1E"); p(x+2,y+6,2,3,"#3A2A1E"); p(x+20,y+6,2,3,"#3A2A1E");
    p(x+11,y-6,1,7,"#D7D7D7"); p(x+12,y-6,5,3,"#FF6F61"); mark(x-1,y-7,26,26);
  }
  function tower(x,y){
    p(x+2,y+6,8,22,"#C9C2B0"); p(x+2,y+6,2,22,"#ADA690"); p(x+1,y+4,10,2,"#8E8778");
    p(x+4,y-1,4,1,"#FF6F61"); p(x+3,y,6,1,"#FF6F61"); p(x+2,y+1,8,1,"#E0574A"); p(x+1,y+2,10,2,"#C8463A");
    p(x+5,y+10,2,3,"#FFC94A"); p(x+5,y+17,2,3,"#FFC94A"); p(x+4,y+23,4,5,"#3A2A1E"); p(x+5,y-4,2,2,"#FFF3B0"); mark(x-1,y-5,12,34);
  }
  var R0=REGIONS;
  house(R0[0].x-18, R0[0].y-15, "#B4473A"); house(R0[0].x+2, R0[0].y-17, "#4E7AC7");
  tree(R0[1].x-8, R0[1].y-22, 2);
  fountain(R0[2].x-7, R0[2].y-14);
  mountain(R0[3].x-16, R0[3].y-22, 2); p(R0[3].x-2, R0[3].y-6, 4, 4, "#1A1A28");
  library(R0[4].x-9, R0[4].y-16);
  castle(R0[5].x-12, R0[5].y-22);
  tower(R0[6].x-6, R0[6].y-30);
  // region scatter: forest trees, garden flowers, extra mountains
  function scatter(cx,cy,rad,count,w,h,fn){
    var tries = 0, n = 0;
    while (n < count && tries < count*40){ tries++;
      var ang = R()*Math.PI*2, d = rad*(.35+R()*.65), x = Math.round(cx+Math.cos(ang)*d-w/2), y = Math.round(cy+Math.sin(ang)*d-h/2);
      if (free(x,y,w,h)){ fn(x,y); n++; } }
  }
  scatter(R0[1].x, R0[1].y, 34, 16, 8, 10, function(x,y){ tree(x,y,1); });
  scatter(R0[3].x, R0[3].y, 34, 5, 16, 10, function(x,y){ mountain(x,y,1); });
  for (k=0;k<130;k++){ var ang = R()*Math.PI*2, d = R()*30, fx = Math.round(R0[2].x+Math.cos(ang)*d), fy = Math.round(R0[2].y+Math.sin(ang)*d*.8);
    if (fx>0 && fy>0 && fx<MW-1 && fy<MH-1 && !occ[fy*MW+fx]){ var col = ["#FF8FB1","#FFD34E","#FFFFFF","#C59BFF"][k%4]; p(fx,fy,1,1,col); p(fx,fy+1,1,1,"#2C6A3A"); } }
  scatter(160, 72, 160, 26, 8, 10, function(x,y){ tree(x,y,1); });
  return c;
}
function fog(g, cx, cy, rad){
  g.fillStyle = "rgba(9,12,26,.82)";
  for (var y=-rad;y<=rad;y++) for (var x=-rad;x<=rad;x++){
    if (x*x+y*y <= rad*rad && ((x+y)&1) === 0){ var px = cx+x, py = cy+y; if (px>=0&&py>=0&&px<MW&&py<MH) g.fillRect(px,py,1,1); } }
  g.fillStyle = "rgba(9,12,26,.45)";
  for (y=-rad;y<=rad;y++) for (x=-rad;x<=rad;x++){
    if (x*x+y*y <= rad*rad && ((x+y)&1) === 1){ px = cx+x; py = cy+y; if (px>=0&&py>=0&&px<MW&&py<MH) g.fillRect(px,py,1,1); } }
}
function flag(g, x, y){ g.fillStyle="#E8E3D3"; g.fillRect(x,y,1,9); g.fillStyle="#FFC94A"; g.fillRect(x+1,y,5,2); g.fillRect(x+1,y+2,4,1); g.fillStyle="#05070F"; g.fillRect(x-1,y+9,3,1); }
function buildStatic(){
  var key = STAGES.map(function(sg,i){ return stageState(i)[0]; }).join("");
  if (mapStatic && key === mapStaticKey) return mapStatic;
  if (!mapBase) mapBase = buildBase();
  var c = document.createElement("canvas"); c.width = MW; c.height = MH;
  var g = c.getContext("2d"); g.drawImage(mapBase, 0, 0);
  REGIONS.forEach(function(Rg, i){
    var s = stageState(i);
    if (s === "locked") fog(g, Rg.x, Rg.y-10, 26);
    if (s === "cleared") flag(g, Rg.x+10, Rg.y-20);
  });
  mapStatic = c; mapStaticKey = key; return c;
}
function drawMap(){
  var cv = document.getElementById("map"); if (!cv) return;
  var g = cv.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.drawImage(buildStatic(), 0, 0);
  var ci = currentStage(), Rg = REGIONS[ci];
  var allDone = STAGES.every(function(x,i){ return stageState(i) === "cleared"; });
  var px = Rg.x - 22, py = Rg.y - 12 - (bobOn ? 1 : 0);
  if (allDone){ px = Rg.x + 8; py = Rg.y - 12 - (bobOn ? 1 : 0); }
  g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(px+2, Rg.y, 7, 1);
  sprite(g, SPR_PLAYER, PAL_PLAYER, px, py, 1);
}
function renderMap(){
  drawMap();
  document.getElementById("pins").innerHTML = REGIONS.map(function(Rg, i){
    var s = stageState(i), label = s==="cleared" ? "已通關" : s==="open" ? "可以挑戰" : "未解鎖";
    return '<button class="pin" data-act="select" data-s="'+i+'" data-st="'+s+'" data-cur="'+(i===currentStage())+'" aria-label="Lv'+i+' '+esc(Rg.name)+'（'+label+'）" '+
      'style="left:'+(Rg.x/MW*100)+'%;top:'+((Rg.y+3)/MH*100)+'%"><span class="n">'+i+'</span>'+esc(Rg.name)+'</button>';
  }).join("");
}
function startMapAnim(){
  if (mapTimer || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  mapTimer = setInterval(function(){ if (document.hidden || view !== "world") return; bobOn = !bobOn; drawMap(); }, 550);
}
function scrollMapToCurrent(){
  var sc = document.getElementById("map-scroll"); if (!sc || sc.scrollWidth <= sc.clientWidth) return;
  var Rg = REGIONS[currentStage()];
  sc.scrollLeft = Math.max(0, Rg.x/MW*sc.scrollWidth - sc.clientWidth/2);
}
