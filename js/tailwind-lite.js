/* 迷你 Tailwind：程式實作的預覽在隔離的 shadow root 裡，官方 Tailwind 套不進去，
   所以這裡自己把「常用的 Tailwind class」翻譯成 CSS。數值和顏色跟 Tailwind v3 預設一致，
   只支援常用的部分；沒支援的 class 會直接被忽略。
   另外支援「token 顏色」：bg-surface、text-primary 這類不在預設色盤裡的名字，
   會變成 var(--color-surface)、var(--color-primary)，就像把 DS 的 token 接進 Tailwind 的設定檔。 */
"use strict";

var TW_PALETTE = {
  slate:["#f8fafc","#f1f5f9","#e2e8f0","#cbd5e1","#94a3b8","#64748b","#475569","#334155","#1e293b","#0f172a"],
  gray:["#f9fafb","#f3f4f6","#e5e7eb","#d1d5db","#9ca3af","#6b7280","#4b5563","#374151","#1f2937","#111827"],
  red:["#fef2f2","#fee2e2","#fecaca","#fca5a5","#f87171","#ef4444","#dc2626","#b91c1c","#991b1b","#7f1d1d"],
  orange:["#fff7ed","#ffedd5","#fed7aa","#fdba74","#fb923c","#f97316","#ea580c","#c2410c","#9a3412","#7c2d12"],
  amber:["#fffbeb","#fef3c7","#fde68a","#fcd34d","#fbbf24","#f59e0b","#d97706","#b45309","#92400e","#78350f"],
  emerald:["#ecfdf5","#d1fae5","#a7f3d0","#6ee7b7","#34d399","#10b981","#059669","#047857","#065f46","#064e3b"],
  sky:["#f0f9ff","#e0f2fe","#bae6fd","#7dd3fc","#38bdf8","#0ea5e9","#0284c7","#0369a1","#075985","#0c4a6e"],
  rose:["#fff1f2","#ffe4e6","#fecdd3","#fda4af","#fb7185","#f43f5e","#e11d48","#be123c","#9f1239","#881337"],
  yellow:["#fefce8","#fef9c3","#fef08a","#fde047","#facc15","#eab308","#ca8a04","#a16207","#854d0e","#713f12"],
  green:["#f0fdf4","#dcfce7","#bbf7d0","#86efac","#4ade80","#22c55e","#16a34a","#15803d","#166534","#14532d"],
  teal:["#f0fdfa","#ccfbf1","#99f6e4","#5eead4","#2dd4bf","#14b8a6","#0d9488","#0f766e","#115e59","#134e4a"],
  blue:["#eff6ff","#dbeafe","#bfdbfe","#93c5fd","#60a5fa","#3b82f6","#2563eb","#1d4ed8","#1e40af","#1e3a8a"],
  indigo:["#eef2ff","#e0e7ff","#c7d2fe","#a5b4fc","#818cf8","#6366f1","#4f46e5","#4338ca","#3730a3","#312e81"],
  purple:["#faf5ff","#f3e8ff","#e9d5ff","#d8b4fe","#c084fc","#a855f7","#9333ea","#7e22ce","#6b21a8","#581c87"],
  pink:["#fdf2f8","#fce7f3","#fbcfe8","#f9a8d4","#f472b6","#ec4899","#db2777","#be185d","#9d174d","#831843"]
};
var TW_SHADES = ["50","100","200","300","400","500","600","700","800","900"];
var TW_BP = {sm:640, md:768, lg:1024, xl:1280};
var TW_FONT = {xs:["0.75rem","1rem"], sm:["0.875rem","1.25rem"], base:["1rem","1.5rem"], lg:["1.125rem","1.75rem"], xl:["1.25rem","1.75rem"], "2xl":["1.5rem","2rem"], "3xl":["1.875rem","2.25rem"], "4xl":["2.25rem","2.5rem"]};
var TW_RADIUS = {"":"0.25rem", none:"0", sm:"0.125rem", md:"0.375rem", lg:"0.5rem", xl:"0.75rem", "2xl":"1rem", full:"9999px"};
var TW_SHADOW = {"":"0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)", sm:"0 1px 2px 0 rgb(0 0 0 / 0.05)", md:"0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)", lg:"0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)", none:"none"};
var TW_MAXW = {xs:"20rem", sm:"24rem", md:"28rem", lg:"32rem", xl:"36rem", "2xl":"42rem", full:"100%"};

function twLen(v){
  if (/^\[.+\]$/.test(v)) return v.slice(1, -1).replace(/_/g, " ");
  if (v === "px") return "1px";
  if (/^\d+(\.5)?$/.test(v)) return (parseFloat(v) * 0.25) + "rem";
  if (/^\d+\/\d+$/.test(v)){ var p = v.split("/"); return (+p[0] / +p[1] * 100) + "%"; }
  if (v === "full") return "100%";
  if (v === "auto") return "auto";
  return null;
}
function twColor(v){
  if (/^\[.+\]$/.test(v)) return v.slice(1, -1);
  if (v === "white") return "#ffffff";
  if (v === "black") return "#000000";
  if (v === "transparent") return "transparent";
  if (v === "current") return "currentColor";
  var m = /^([a-z]+)-(\d{2,3})$/.exec(v);
  if (m && TW_PALETTE[m[1]]){ var i = TW_SHADES.indexOf(m[2]); return i >= 0 ? TW_PALETTE[m[1]][i] : null; }
  if (/^[a-z][a-z0-9-]*$/.test(v)) return "var(--color-" + v + ")";   // token 顏色
  return null;
}
/* 把「去掉前綴之後」的一個 utility 翻成宣告；不認得就回傳 null */
function twDecl(u){
  var m, d, sides = {p:["padding"], px:["padding-left","padding-right"], py:["padding-top","padding-bottom"], pt:["padding-top"], pr:["padding-right"], pb:["padding-bottom"], pl:["padding-left"],
    m:["margin"], mx:["margin-left","margin-right"], my:["margin-top","margin-bottom"], mt:["margin-top"], mr:["margin-right"], mb:["margin-bottom"], ml:["margin-left"]};
  var fixed = {
    block:"display:block", "inline-block":"display:inline-block", inline:"display:inline", flex:"display:flex", "inline-flex":"display:inline-flex", grid:"display:grid", hidden:"display:none",
    "flex-row":"flex-direction:row", "flex-col":"flex-direction:column", "flex-wrap":"flex-wrap:wrap", "flex-1":"flex:1 1 0%", "flex-none":"flex:none", "shrink-0":"flex-shrink:0", grow:"flex-grow:1",
    "items-start":"align-items:flex-start", "items-center":"align-items:center", "items-end":"align-items:flex-end", "items-stretch":"align-items:stretch", "items-baseline":"align-items:baseline",
    "justify-start":"justify-content:flex-start", "justify-center":"justify-content:center", "justify-end":"justify-content:flex-end", "justify-between":"justify-content:space-between", "justify-around":"justify-content:space-around", "justify-evenly":"justify-content:space-evenly",
    "self-start":"align-self:flex-start", "self-center":"align-self:center", "self-end":"align-self:flex-end", "self-stretch":"align-self:stretch",
    "tracking-tight":"letter-spacing:-0.025em", "tracking-wide":"letter-spacing:0.025em", "tracking-wider":"letter-spacing:0.05em",
    "text-left":"text-align:left", "text-center":"text-align:center", "text-right":"text-align:right",
    "font-normal":"font-weight:400", "font-medium":"font-weight:500", "font-semibold":"font-weight:600", "font-bold":"font-weight:700",
    underline:"text-decoration-line:underline", "no-underline":"text-decoration-line:none", italic:"font-style:italic", uppercase:"text-transform:uppercase", truncate:"overflow:hidden;text-overflow:ellipsis;white-space:nowrap",
    "mx-auto":"margin-left:auto;margin-right:auto", "w-full":"width:100%", "h-full":"height:100%", "w-screen":"width:100vw", "min-w-0":"min-width:0",
    border:"border-width:1px;border-style:solid", "border-0":"border-width:0", "border-2":"border-width:2px;border-style:solid", "border-4":"border-width:4px;border-style:solid", "border-b":"border-bottom-width:1px;border-bottom-style:solid", "border-t":"border-top-width:1px;border-top-style:solid",
    "cursor-pointer":"cursor:pointer", "cursor-not-allowed":"cursor:not-allowed", "opacity-0":"opacity:0", "opacity-50":"opacity:0.5", "opacity-75":"opacity:0.75", "opacity-90":"opacity:0.9", "opacity-100":"opacity:1", "list-none":"list-style-type:none", "list-disc":"list-style-type:disc;padding-left:1.5rem",
    relative:"position:relative", absolute:"position:absolute", "overflow-hidden":"overflow:hidden", "object-cover":"object-fit:cover", "aspect-square":"aspect-ratio:1 / 1", "aspect-video":"aspect-ratio:16 / 9", transition:"transition:all .15s"
  };
  if (fixed[u]) return fixed[u];
  if ((m = /^-?(p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml)-(.+)$/.exec(u)) && (d = twLen(m[2]))){
    var neg = u[0] === "-" ? "-" : "";
    return sides[m[1]].map(function(p){ return p + ":" + neg + d; }).join(";");
  }
  if ((m = /^gap-(x-|y-)?(.+)$/.exec(u)) && (d = twLen(m[2]))) return (m[1] === "x-" ? "column-gap:" : m[1] === "y-" ? "row-gap:" : "gap:") + d;
  if ((m = /^(w|h|min-h|max-h)-(.+)$/.exec(u)) && (d = twLen(m[2]))) return {w:"width", h:"height", "min-h":"min-height", "max-h":"max-height"}[m[1]] + ":" + d;
  if ((m = /^max-w-(.+)$/.exec(u)) && TW_MAXW[m[1]]) return "max-width:" + TW_MAXW[m[1]];
  if ((m = /^grid-cols-(\d+)$/.exec(u))) return "grid-template-columns:repeat(" + m[1] + ",minmax(0,1fr))";
  if ((m = /^col-span-(\d+|full)$/.exec(u))) return m[1] === "full" ? "grid-column:1 / -1" : "grid-column:span " + m[1] + " / span " + m[1];
  if ((m = /^text-(xs|sm|base|lg|xl|2xl|3xl|4xl)$/.exec(u))) return "font-size:" + TW_FONT[m[1]][0] + ";line-height:" + TW_FONT[m[1]][1];
  if ((m = /^text-\[(\d+(px|rem))\]$/.exec(u))) return "font-size:" + m[1];
  if ((m = /^rounded(?:-(none|sm|md|lg|xl|2xl|full))?$/.exec(u))) return "border-radius:" + TW_RADIUS[m[1] || ""];
  if ((m = /^rounded-\[(.+)\]$/.exec(u))) return "border-radius:" + m[1];
  if ((m = /^shadow(?:-(sm|md|lg|none))?$/.exec(u))) return "box-shadow:" + TW_SHADOW[m[1] || ""];
  if ((m = /^leading-(none|tight|normal|relaxed|loose)$/.exec(u))) return "line-height:" + {none:1, tight:1.25, normal:1.5, relaxed:1.625, loose:2}[m[1]];
  if ((m = /^(bg|text|border)-(.+)$/.exec(u)) && (d = twColor(m[2]))) return {bg:"background-color", text:"color", border:"border-color"}[m[1]] + ":" + d;
  return null;
}
/* 狀態前綴：data-[state=on]:、aria-[invalid=true]:、aria-pressed: 這類，翻成屬性選擇器。
   reka-ui、shadcn-vue 這類元件庫會自己在元素上掛 data-state、aria-* 屬性，樣式只要跟著屬性走 */
var TW_ARIA = ["busy","checked","disabled","expanded","hidden","pressed","readonly","required","selected","invalid"];
function twStateSel(p){
  var m;
  if ((m = /^(data|aria)-\[([a-z-]+)=([^\]]+)\]$/.exec(p))) return "[" + m[1] + "-" + m[2] + '="' + m[3].replace(/^['"]|['"]$/g, "") + '"]';
  if ((m = /^aria-([a-z]+)$/.exec(p)) && TW_ARIA.indexOf(m[1]) >= 0) return '[aria-' + m[1] + '="true"]';
  if ((m = /^data-([a-z][a-z-]*)$/.exec(p))) return "[data-" + m[1] + "]";
  return null;
}
/* 把一個完整的 class（可能有 md:、hover: 前綴）變成一條 CSS 規則；回傳 {css, bp} */
function twRule(cls, simW){
  var parts = cls.split(":"), u = parts.pop(), bp = 0, state = "", i, sel;
  for (i = 0; i < parts.length; i++){
    if (TW_BP[parts[i]]) bp = TW_BP[parts[i]];
    else if (parts[i] === "hover" || parts[i] === "focus" || parts[i] === "disabled") state += ":" + parts[i];
    else if ((sel = twStateSel(parts[i]))) state += sel;
    else return null;
  }
  var decl = twDecl(u); if (!decl) return null;
  var rule = "." + CSS.escape(cls) + state + "{" + decl + "}";
  if (!bp) return {css:rule, bp:0};
  if (simW) return simW >= bp ? {css:rule, bp:bp} : null;
  return {css:"@media (min-width:" + bp + "px){" + rule + "}", bp:bp};
}
/* 跟官方一樣，預設樣式的權重要比 utility class 低，所以用 :where() 包住，utility class 才蓋得過去 */
var TW_PREFLIGHT = ":where(.pv) *,:where(.pv) *::before,:where(.pv) *::after{box-sizing:border-box;border-width:0;border-style:solid;border-color:#e5e7eb}" +
  ":where(.pv) :where(h1,h2,h3,h4,p,ul,ol,figure){margin:0}:where(.pv) :where(ul,ol){padding:0;list-style:none}:where(.pv) :where(h1,h2,h3,h4){font-size:inherit;font-weight:inherit}" +
  ":where(.pv) button{font:inherit;color:inherit;background:transparent;padding:0;cursor:pointer}:where(.pv) img{display:block;max-width:100%}:where(.pv) input{font:inherit;color:inherit}";
/* 掃描 root 裡所有用到的 class，產生對應的 CSS，放進 root 裡的 <style data-tw>
   順序跟 Tailwind 一樣：沒有斷點的先放，再依 sm → md → lg 由小到大，大螢幕的規則蓋過小螢幕的 */
function twInject(root, simW){
  if (!root) return;
  var seen = {}, rules = [];
  Array.prototype.forEach.call(root.querySelectorAll("[class]"), function(el){
    (el.getAttribute("class") || "").split(/\s+/).forEach(function(c){ if (c && !seen[c]){ seen[c] = 1; var r = twRule(c, simW); if (r) rules.push(r); } });
  });
  rules.sort(function(a, b){ return a.bp - b.bp; });
  var tag = root.querySelector("style[data-tw]");
  if (!tag){ tag = document.createElement("style"); tag.setAttribute("data-tw", ""); root.insertBefore(tag, root.firstChild); }
  tag.textContent = TW_PREFLIGHT + rules.map(function(r){ return r.css; }).join("\n");
}
