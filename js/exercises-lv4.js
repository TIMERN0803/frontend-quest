/* Lv4 元件工坊（Vue）的練功場題目。檢查時會真的把元件掛起來，傳 props、塞 slot、點按鈕，再看結果。要在 exercises-lv3.js 之後載入。 */
"use strict";

function scriptOf(src){ var m = /<script[^>]*>([\s\S]*?)<\/script>/i.exec(src); return m ? m[1].replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1") : ""; }
function templateOf(src){ var m = /<template>([\s\S]*)<\/template>/i.exec(src); return m ? m[1] : ""; }
function bgOf(a, sel){ return a.style(sel, "backgroundColor"); }
function isReddish(c){ var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ""); return !!m && +m[1] > 150 && +m[1] > +m[2] + 60 && +m[1] > +m[3] + 60; }

WORK.v1 = { mode:"vue", start:"<template>\n  <!-- 2. 用 {{ }} 把 name 顯示在 h2 裡 -->\n  <h2>哈囉！</h2>\n</template>\n\n<script setup>\n// 1. 在這裡宣告一個值，例如：const name = '小明'\n\n</script>\n", checks:[
  {t:"在 `<script setup>` 宣告了一個文字值", ok:function(a, T, src){ return /(const|let)\s+\w+\s*=\s*['"`][^'"`]+['"`]/.test(scriptOf(src)); }, hint:"`const name = '小明'`，文字要用引號包起來。", always:true},
  {t:"template 裡用 `{{ }}` 顯示它", ok:function(a, T, src){ var m = /(?:const|let)\s+(\w+)\s*=/.exec(scriptOf(src)); return !!m && new RegExp("\\{\\{\\s*" + m[1] + "\\s*\\}\\}").test(templateOf(src)); }, hint:"在 h2 裡寫 `{{ name }}`，名字要跟宣告的一樣。"},
  {t:"畫面上真的出現了那個值", ok:function(a, T, src){ var m = /(?:const|let)\s+\w+\s*=\s*['"`]([^'"`]+)['"`]/.exec(scriptOf(src)); return !!m && a.text().indexOf(m[1]) >= 0; }, hint:"看看右邊的預覽，有沒有出現你宣告的文字。"}
]};

var V2_START = "<template>\n  <ul>\n    <!-- 1. 用 v-for 把 skills 的每一項畫成 <li>，記得加 :key -->\n  </ul>\n  <!-- 2. 用 v-if：skills 是空的時候，顯示「還沒有技能」 -->\n</template>\n\n<script setup>\nconst skills = ['HTML', 'CSS', 'Tailwind']\n</script>\n";
WORK.v2 = { mode:"vue", start:V2_START, checks:[
  {t:"用 `v-for` 畫出 3 個 `<li>`", ok:function(a){ return a.qa("li").length === 3 && /HTML/.test(a.text()) && /Tailwind/.test(a.text()); }, hint:"`<li v-for=\"s in skills\" :key=\"s\">{{ s }}</li>`。"},
  {t:"`v-for` 有寫 `:key`", ok:function(a, T, src){ return /v-for=["'][^"']+["'][^>]*:key=|:key=[^>]*v-for=/.test(src); }, hint:"每一項都要有名牌：`:key=\"s\"`。"},
  {t:"skills 是空陣列時，顯示「還沒有技能」，而且沒有 `<li>`", ok:function(a, T, src){
    var empty = src.replace(/const\s+skills\s*=\s*\[[^\]]*\]/, "const skills = []");
    if (empty === src) return false;
    return vueTest(empty).then(function(b){ var ok = !b.error && b.qa("li").length === 0 && /還沒有技能/.test(b.text()); b.done(); return ok; }); }, hint:"`<p v-if=\"skills.length === 0\">還沒有技能</p>`，或在 ul 上用 v-if、p 上用 v-else。"}
]};

WORK.v3 = { mode:"vue", previewProps:{label:"新品"}, start:"<template>\n  <!-- 2. 用 {{ label }} 顯示文字，用 :class=\"color\" 套上顏色 -->\n  <span class=\"tag\">標籤</span>\n</template>\n\n<script setup>\n// 1. 用 defineProps 宣告兩個 props：\n//    label：文字（String）\n//    color：顏色（String，預設 'teal'）\n\n</script>\n\n<style scoped>\n.tag { display: inline-block; padding: 2px 10px; border-radius: 999px; color: white; background: #94a3b8; }\n.teal { background: #0c7c71; }\n.red { background: #dc2626; }\n</style>\n", checks:[
  {t:"用 `defineProps` 宣告了 label 和 color", ok:function(a, T, src){ var s = scriptOf(src); return /defineProps\s*\(/.test(s) && /\blabel\b/.test(s) && /\bcolor\b/.test(s); }, hint:"`defineProps({ label: String, color: { type: String, default: 'teal' } })`。", always:true},
  {t:"傳入 label=\"新品\"，畫面顯示「新品」", ok:function(a){ return a.text() === "新品"; }, hint:"span 裡面改成 `{{ label }}`。"},
  {t:"沒傳 color 時，預設是 teal", ok:function(a){ var el = a.q("span"); return !!el && el.classList.contains("teal"); }, hint:"color 的 default 寫 `'teal'`，再在 span 加上 `:class=\"color\"`。"},
  {t:"傳入 color=\"red\"，標籤變成紅色", ok:function(a, T){ return T.render({props:{label:"特價", color:"red"}}).then(function(b){ var ok = !b.error && b.text() === "特價" && isReddish(bgOf(b, "span")); b.done(); return ok; }); }, hint:"`:class=\"color\"` 會把 color 的值變成 class 名稱。"}
]};

WORK.v4 = { mode:"vue", previewProps:{label:"送出"}, start:"<template>\n  <button class=\"btn\">{{ label }}</button>\n</template>\n\n<script setup>\nconst props = defineProps({ label: { type: String, default: '按我' } })\n// 1. 用 defineEmits 宣告一個 press 事件\n// 2. 回到 template：按鈕被點擊時，emit('press', label)\n\n</script>\n\n<style scoped>\n.btn { background: #0c7c71; color: white; border: 0; padding: 8px 16px; border-radius: 6px; }\n</style>\n", checks:[
  {t:"用 `defineEmits` 宣告了 press 事件", ok:function(a, T, src){ return /defineEmits\s*\(\s*\[[^\]]*['"]press['"]/.test(scriptOf(src)); }, hint:"`const emit = defineEmits(['press'])`。", always:true},
  {t:"點擊按鈕後，外面收到 press 事件", ok:function(a){ return a.click("button").then(function(){ return a.events.some(function(e){ return e.name === "press"; }); }); }, hint:"在 button 加 `@click=\"emit('press', label)\"`。"},
  {t:"事件有附上按鈕的文字", ok:function(a, T){ return T.render({props:{label:"儲存"}}).then(function(b){ return b.click("button").then(function(){ var ok = b.events.some(function(e){ return e.name === "press" && e.args[0] === "儲存"; }); b.done(); return ok; }); }); }, hint:"`emit('press', label)`：第二個參數就是要附上的資料。"}
]};

WORK.v5 = { mode:"vue", previewProps:{title:"本週任務"}, previewSlots:{"default":"完成 3 個練功場"}, start:"<template>\n  <section class=\"card\">\n    <h3>{{ title }}</h3>\n    <!-- 在這裡放一個 slot，沒傳內容時顯示「這裡還沒有內容」 -->\n  </section>\n</template>\n\n<script setup>\ndefineProps({ title: String })\n</script>\n\n<style scoped>\n.card { border: 1px solid #d1d5db; border-radius: 8px; padding: 16px; }\n</style>\n", checks:[
  {t:"template 裡有 `<slot>`", ok:function(a, T, src){ return /<slot[\s>/]/.test(templateOf(src)); }, hint:"在 h3 下面加 `<slot>這裡還沒有內容</slot>`。", always:true},
  {t:"外面傳內容進來時，卡片顯示傳入的內容", ok:function(a){ return /完成 3 個練功場/.test(a.text()); }, hint:"slot 要放在 section 裡面。"},
  {t:"沒傳內容時，顯示「這裡還沒有內容」", ok:function(a, T){ return T.render({slots:null}).then(function(b){ var ok = !b.error && /這裡還沒有內容/.test(b.text()); b.done(); return ok; }); }, hint:"預設內容寫在 `<slot>` 和 `</slot>` 中間。"},
  {t:"標題還在", ok:function(a){ var h = a.q("h3"); return !!h && h.textContent.trim() === "本週任務"; }, hint:"不要刪掉 `<h3>{{ title }}</h3>`。"}
]};

WORK.v6 = { mode:"vue", tw:true, tokens:true, previewProps:{variant:"secondary"}, start:"<template>\n  <button :class=\"button({ variant })\"><slot>按鈕</slot></button>\n</template>\n\n<script setup>\nimport { cva } from 'class-variance-authority'\ndefineProps({ variant: { type: String, default: 'primary' } })\nconst button = cva('px-4 py-2 rounded-md font-medium', {\n  variants: {\n    variant: {\n      // 加上兩種 variant：\n      // primary 用 'bg-primary text-on-primary'\n      // secondary 用 'bg-surface-muted text-text border border-border'\n    }\n  }\n})\n</script>\n", checks:[
  {t:"有 primary variant：背景是主色", ok:function(a, T){ return T.render({props:{variant:"primary"}}).then(function(b){ var el = b.q("button"), ok = !b.error && !!el && el.classList.contains("bg-primary"); b.done(); return ok; }); }, hint:"在 variant 裡加 `primary: 'bg-primary text-on-primary',`。"},
  {t:"有 secondary variant：有邊框", ok:function(a){ var el = a.q("button"); return !!el && el.classList.contains("border") && a.style("button", "borderTopStyle") === "solid"; }, hint:"`secondary: 'bg-surface-muted text-text border border-border'`。"},
  {t:"兩種 variant 的背景色不一樣", ok:function(a, T){ return T.render({props:{variant:"primary"}}).then(function(b){ var ok = !b.error && bgOf(b, "button") !== bgOf(a, "button"); b.done(); return ok; }); }, hint:"兩種 variant 要用不同的 bg- class。"},
  {t:"基本 class 每一種都有", ok:function(a, T){ return T.render({props:{variant:"primary"}}).then(function(b){ var p = b.q("button"), s = a.q("button"), ok = !!p && !!s && p.classList.contains("rounded-md") && s.classList.contains("rounded-md"); b.done(); return ok; }); }, hint:"`cva('px-4 py-2 rounded-md font-medium', ...)` 的第一個參數不要刪。"}
]};

WORK["boss-lv4"] = { mode:"vue", tw:true, tokens:true, previewProps:{variant:"primary", size:"md"}, previewSlots:{"default":"儲存"}, start:"<template>\n  <!-- Boss 戰：做一個完整的 DS 按鈕元件\n       - variant：primary / secondary（用 cva）\n       - size：sm / md（用 cva）\n       - disabled：停用時不能按\n       - 文字用 slot 傳進來\n       - 點擊時 emit click 事件 -->\n  <button>按鈕</button>\n</template>\n\n<script setup>\nimport { cva } from 'class-variance-authority'\n\n</script>\n", checks:[
  {t:"用 `cva` 管理樣式", ok:function(a, T, src){ return /cva\s*\(/.test(scriptOf(src)); }, hint:"`const button = cva('基本 class', { variants: { variant: {...}, size: {...} } })`。", always:true},
  {t:"primary 和 secondary 長得不一樣", ok:function(a, T){ return T.render({props:{variant:"secondary", size:"md"}}).then(function(b){ var ok = !b.error && !!b.q("button") && bgOf(b, "button") !== bgOf(a, "button"); b.done(); return ok; }); }, hint:"variant 的 primary 和 secondary 用不同的 bg- class，template 用 `:class=\"button({ variant, size })\"`。"},
  {t:"sm 比 md 小", ok:function(a, T){ return T.render({props:{variant:"primary", size:"sm"}}).then(function(b){ var ok = !b.error && !!b.q("button") && b.q("button").offsetHeight < a.q("button").offsetHeight; b.done(); return ok; }); }, hint:"size 的 sm 用比較小的 padding，例如 `px-3 py-1 text-sm`；md 用 `px-4 py-2`。"},
  {t:"文字用 slot 傳進來", ok:function(a){ return a.text() === "儲存"; }, hint:"button 裡面寫 `<slot>按鈕</slot>`。"},
  {t:"點擊時 emit `click` 事件", ok:function(a){ return a.click("button").then(function(){ return a.events.some(function(e){ return e.name === "click"; }); }); }, hint:"`const emit = defineEmits(['click'])`，button 加 `@click=\"emit('click')\"`。"},
  {t:"disabled 時按鈕不能按，也不會發出事件", ok:function(a, T, src){ if (!/disabled/.test(scriptOf(src))) return false; return T.render({props:{variant:"primary", size:"md", disabled:true}}).then(function(b){ var el = b.q("button"); if (b.error || !el || !el.disabled) { b.done(); return false; } return b.click("button").then(function(){ var ok = !b.events.length; b.done(); return ok; }); }); }, hint:"props 加 `disabled: Boolean`，button 加 `:disabled=\"disabled\"`。"}
]};

/* ---------- 新的學習計畫：v7 讀型別、v8 CVA 加深、v9 data-state 與 aria ---------- */
/* 題目本身就有冒號或關鍵字時，只看那一行「最後一個冒號」後面的答案 */
function lastAns(src, label){ var l = String(src).split("\n").filter(function(x){ return x.indexOf(label) >= 0; })[0] || ""; var m = /[：:]([^：:]*)$/.exec(l); return m ? m[1].trim() : ""; }
var V7_CODE = "<script setup lang=\"ts\">\ntype Size = 'sm' | 'md'\n\ninterface Props {\n  modelValue: string\n  label: string\n  size?: Size\n  invalid?: boolean\n  helperText?: string\n}\n\nconst props = withDefaults(defineProps<Props>(), {\n  size: 'md',\n  invalid: false\n})\n\nconst emit = defineEmits<{\n  'update:modelValue': [value: string]\n}>()\n</script>";
WORK.v7 = { mode:"text", start:"這是 DsTextInput.vue 的 props 型別（TypeScript 寫法）。不用會寫，讀得懂就好：\n\n" + V7_CODE + "\n\n在每一題的冒號後面寫答案：\n1. 一定要傳的 props 有哪些？：\n2. size 可以填哪些值？：\n3. 沒傳 size 時，size 會是什麼？：\n4. `invalid?: boolean` 的問號是什麼意思？（A：一定要傳　B：可以不傳）：\n5. 有人寫了 <DsTextInput label=\"Email\" size=\"lg\" />，vue-tsc 會抓到哪兩個問題？：\n", checks:[
  {t:"第 1 題：必填的 props", ok:function(d, src){ var a = ans(src, "1. 一定要傳的 props 有哪些？"); return /modelValue/i.test(a) && /label/i.test(a) && !/size|invalid|helper/i.test(a); }, hint:"沒有問號的才是必填。找出 Props 裡名字後面直接接冒號的那幾個。"},
  {t:"第 2 題：size 的值", ok:function(d, src){ var a = ans(src, "2. size 可以填哪些值？"); return /sm/.test(a) && /md/.test(a) && !/lg/.test(a); }, hint:"看 `type Size = …` 那一行，`|` 是「或」。"},
  {t:"第 3 題：size 的預設值", ok:function(d, src){ return /^['\"`]?md['\"`]?$/.test(ans(src, "3. 沒傳 size 時，size 會是什麼？")); }, hint:"看 `withDefaults` 的第二個參數。"},
  {t:"第 4 題：問號的意思", ok:function(d, src){ return /^(B|Ｂ)|可以不傳|選填|optional/i.test(ans(src, "4. `invalid?: boolean` 的問號是什麼意思？")); }, hint:"名字後面加 `?`，代表這個 prop 是選填的。"},
  {t:"第 5 題：vue-tsc 會抓到的兩個問題", ok:function(d, src){ var a = lastAns(src, "5. 有人寫了"); return /lg|size/i.test(a) && /modelValue|v-model/i.test(a); }, hint:"一個是 size 填了不在清單裡的值；另一個是少傳了第 1 題裡的某個必填 prop（label 有傳了）。"}
]};

var V8_START = "<template>\n  <button :class=\"button({ variant, size })\"><slot>按鈕</slot></button>\n</template>\n\n<script setup>\nimport { cva } from 'class-variance-authority'\n// props 刻意不寫預設值：沒傳的時候，交給 cva 的 defaultVariants 決定\ndefineProps({ variant: String, size: String })\n\nconst button = cva('inline-flex items-center rounded-md font-medium', {\n  variants: {\n    variant: {\n      primary: 'bg-primary text-on-primary',\n      secondary: 'bg-surface-muted text-text border border-border'\n    },\n    // 1. 在這裡加上 size：sm 用 'px-3 py-1 text-sm'，md 用 'px-4 py-2'\n  },\n  // 2. defaultVariants：沒傳的時候用 variant 'primary'、size 'md'\n  // 3. compoundVariants：variant 是 'secondary'「而且」size 是 'sm' 時，多加 'text-text-muted'\n})\n</script>\n";
function v8Btn(T, props){ return T.render({props:props}).then(function(b){ var el = b.q("button"), r = {ok: !b.error && !!el, cls: el ? el.className : "", h: el ? el.offsetHeight : 0}; b.done(); return r; }); }
WORK.v8 = { mode:"vue", tw:true, tokens:true, previewProps:{variant:"secondary", size:"sm"}, previewSlots:{"default":"篩選"}, start:V8_START, checks:[
  {t:"有 size 這個 variant，sm 比 md 小", ok:function(a, T){ return Promise.all([v8Btn(T, {variant:"primary", size:"sm"}), v8Btn(T, {variant:"primary", size:"md"})]).then(function(r){ return r[0].ok && r[1].ok && /\bpy-1\b/.test(r[0].cls) && /\bpy-2\b/.test(r[1].cls) && r[0].h < r[1].h; }); }, hint:"在 variants 裡、variant 的下面加 `size: { sm: 'px-3 py-1 text-sm', md: 'px-4 py-2' }`（前一個 `}` 後面要有逗號）。"},
  {t:"什麼都不傳時，是 primary、md", ok:function(a, T){ return v8Btn(T, {}).then(function(r){ return r.ok && /\bbg-primary\b/.test(r.cls) && /\bpx-4\b/.test(r.cls) && /\bpy-2\b/.test(r.cls); }); }, hint:"在 variants 的 `}` 後面加 `defaultVariants: { variant: 'primary', size: 'md' }`。"},
  {t:"secondary + sm：多了 `text-text-muted`", ok:function(a){ var el = a.q("button"); return !!el && el.classList.contains("text-text-muted"); }, hint:"`compoundVariants: [{ variant: 'secondary', size: 'sm', class: 'text-text-muted' }]`。注意它是一個陣列。"},
  {t:"其他組合沒有被套到組合樣式", ok:function(a, T){ return Promise.all([v8Btn(T, {variant:"secondary", size:"md"}), v8Btn(T, {variant:"primary", size:"sm"})]).then(function(r){ return r[0].ok && r[1].ok && !/text-text-muted/.test(r[0].cls) && !/text-text-muted/.test(r[1].cls) && /\bborder\b/.test(r[0].cls) && /\bbg-primary\b/.test(r[1].cls); }); }, hint:"compoundVariants 要「兩個條件都成立」才套用，不要把 text-text-muted 直接寫進 secondary 或 sm。"},
  {t:"基本 class 和 slot 都還在", ok:function(a){ var el = a.q("button"); return !!el && el.classList.contains("rounded-md") && a.text() === "篩選"; }, hint:"cva 的第一個參數和 template 保持原樣。"}
]};

var V9_START = "<!-- 這是 FilterBar 的篩選按鈕。元件庫（reka-ui 的 Toggle）會自動在按鈕上掛：\n     data-state=\"on\" 或 \"off\"：有沒有被選中\n     aria-pressed=\"true\" 或 \"false\"：告訴螢幕閱讀器有沒有被選中\n     aria-disabled=\"true\"：停用\n     你不用寫 JS，只要在 class 裡決定「每種狀態長什麼樣子」：\n     1. 選中時：背景主色、文字 on-primary → data-[state=on]:bg-primary data-[state=on]:text-on-primary\n     2. 停用時：半透明 → aria-disabled:opacity-50\n     四顆按鈕是同一個元件，所以 class 要一模一樣。不要改 data-state 和 aria 屬性，它們歸元件庫管。 -->\n<div class=\"flex gap-2\">\n  <button class=\"rounded-full border border-border px-3 py-1 text-sm\" data-state=\"on\" aria-pressed=\"true\">全部</button>\n  <button class=\"rounded-full border border-border px-3 py-1 text-sm\" data-state=\"off\" aria-pressed=\"false\">進行中</button>\n  <button class=\"rounded-full border border-border px-3 py-1 text-sm\" data-state=\"off\" aria-pressed=\"false\">已完成</button>\n  <button class=\"rounded-full border border-border px-3 py-1 text-sm\" data-state=\"off\" aria-pressed=\"false\" aria-disabled=\"true\">已封存</button>\n</div>\n";
function v9Btns(root){ return root ? root.querySelectorAll(".pv button") : []; }
WORK.v9 = { live:true, tw:true, tokens:true, start:V9_START, checks:[
  {t:"選中的「全部」是主色、文字白色", ok:function(d, src, live){ var b = v9Btns(live)[0]; return !!b && cs(b).backgroundColor === "rgb(12, 124, 113)" && cs(b).color === "rgb(255, 255, 255)"; }, hint:"在 class 加上 `data-[state=on]:bg-primary data-[state=on]:text-on-primary`。"},
  {t:"沒選中的按鈕不是主色", ok:function(d, src, live){ var b = v9Btns(live); return b.length === 4 && [1,2,3].every(function(i){ return cs(b[i]).backgroundColor !== "rgb(12, 124, 113)"; }); }, hint:"不要直接寫 `bg-primary`，要加 `data-[state=on]:` 前綴，只有選中時才生效。"},
  {t:"「已封存」是半透明，其他不是", ok:function(d, src, live){ var b = v9Btns(live); return b.length === 4 && cs(b[3]).opacity === "0.5" && cs(b[0]).opacity === "1" && cs(b[1]).opacity === "1"; }, hint:"在 class 加上 `aria-disabled:opacity-50`。"},
  {t:"切換測試：把「進行中」改成選中，樣式跟著變", ok:function(d, src, live){ var b = v9Btns(live); if (b.length !== 4) return false; b[0].setAttribute("data-state", "off"); b[1].setAttribute("data-state", "on"); var ok = cs(b[1]).backgroundColor === "rgb(12, 124, 113)" && cs(b[0]).backgroundColor !== "rgb(12, 124, 113)"; b[0].setAttribute("data-state", "on"); b[1].setAttribute("data-state", "off"); return ok; }, hint:"網站會模擬使用者點「進行中」：元件庫把 data-state 換過去，樣式要自己跟著走。四顆按鈕的 class 要一樣。"},
  {t:"四顆按鈕的 class 一模一樣", ok:function(d){ var b = d.querySelectorAll("button"); return b.length === 4 && Array.prototype.every.call(b, function(x){ return x.className.trim().split(/\s+/).sort().join(" ") === b[0].className.trim().split(/\s+/).sort().join(" "); }); }, hint:"它們是同一個元件畫出來的，樣式差別只靠 data-state 和 aria 屬性。"},
  {t:"沒有改 data-state 和 aria 屬性", ok:function(d){ var b = d.querySelectorAll("button"); return b.length === 4 && b[0].getAttribute("data-state") === "on" && b[0].getAttribute("aria-pressed") === "true" && [1,2,3].every(function(i){ return b[i].getAttribute("data-state") === "off" && b[i].getAttribute("aria-pressed") === "false"; }) && b[3].getAttribute("aria-disabled") === "true" && !d.querySelector("[style]") && !d.querySelector("style"); }, hint:"屬性歸元件庫管，你只改 class。"}
]};
