/* Lv5 協作王城（diff、PR 說明）和 Lv6 設計系統之塔（DS 實戰模擬）的練功場題目。要在 exercises-lv4.js 之後載入。
   Lv6 的任務先在這裡用 Mini DS 模擬；只有最後的「正式 PR」要到公司 repo 交 PR 連結。 */
"use strict";

/* 文字題：取出「標籤：」後面的答案（只看同一行） */
function ans(src, label){
  var lines = String(src).split("\n");
  for (var i = 0; i < lines.length; i++){
    var k = lines[i].indexOf(label);
    if (k >= 0){ var rest = lines[i].slice(k + label.length).replace(/^\s*[：:]\s*/, ""); return rest.trim(); }
  }
  return "";
}
/* 取出 markdown「## 標題」底下到下一個標題之前的內容 */
function section(src, title){
  var re = new RegExp("##\\s*" + title + "\\s*\\n([\\s\\S]*?)(?=\\n##\\s|$)");
  var m = re.exec(String(src)); return m ? m[1].replace(/<!--[\s\S]*?-->/g, "").trim() : "";
}

var G3_DIFF = "--- a/src/DsBadge.vue\n+++ b/src/DsBadge.vue\n\n-  <span class=\"rounded-full px-2 text-xs bg-surface-muted text-text-muted\">\n+  <span :class=\"badge({ tone })\">\n說明 1：\n\n+const props = defineProps({ tone: { type: String, default: 'neutral' } })\n說明 2：\n\n+const badge = cva('inline-block rounded-full px-2 text-xs', {\n+  variants: { tone: {\n+    neutral: 'bg-surface-muted text-text-muted',\n+    danger: 'bg-danger text-on-danger'\n+  } }\n+})\n說明 3：\n";
WORK.g3 = { mode:"text", start:"下面是一段 diff：- 是刪掉的行，+ 是新增的行。\n在每個「說明：」後面，用自己的話寫出這一處改動在做什麼。\n\n" + G3_DIFF, checks:[
  {t:"說明 1：span 的 class 改成什麼", ok:function(d, src){ var a = ans(src, "說明 1"); return a.length >= 6 && /class|badge|tone|cva|動態|綁定|算出|依照|根據|variant/i.test(a); }, hint:"原本的 class 是寫死的，現在用 `badge({ tone })` 依照 tone 算出 class。"},
  {t:"說明 2：新增的 prop", ok:function(d, src){ var a = ans(src, "說明 2"); return a.length >= 6 && /prop|tone|預設|neutral|輸入/i.test(a); }, hint:"新增了一個叫 tone 的 prop，沒傳時預設是 neutral。"},
  {t:"說明 3：cva 的 variants", ok:function(d, src){ var a = ans(src, "說明 3"); return a.length >= 6 && /cva|variant|danger|neutral|紅|樣式|class/i.test(a); }, hint:"用 cva 定義 tone 的兩種樣式：neutral 是灰色、danger 是紅色。"}
]};

WORK.g4 = { mode:"text", start:"情境：你在 DsBadge 加了一個 tone prop，有 neutral 和 danger 兩種（就是上一題的 diff）。\n幫這個 PR 寫說明。每一段至少寫一句完整的話。\n\n## 做了什麼\n\n\n## 為什麼\n\n\n## 怎麼驗證\n\n", checks:[
  {t:"「做了什麼」寫出改了哪個元件、加了什麼", ok:function(d, src){ var s = section(src, "做了什麼"); return s.length >= 8 && /badge|tone|danger|neutral/i.test(s); }, hint:"例如：DsBadge 新增 tone prop，有 neutral 和 danger 兩種。"},
  {t:"「為什麼」寫出需求的原因", ok:function(d, src){ return section(src, "為什麼").length >= 8; }, hint:"例如：表單錯誤訊息需要紅色的 Badge，設計稿已經有，DS 還沒有。"},
  {t:"「怎麼驗證」寫出審查的人要看什麼", ok:function(d, src){ var s = section(src, "怎麼驗證"); return s.length >= 8 && /storybook|story|截圖|畫面|確認|檢查|看/i.test(s); }, hint:"例如：打開 Storybook 的 Badge，看 Danger story 是紅色，原本的 Default 沒變。"}
]};

WORK.p1 = { mode:"text", start:"跟 mentor 結對時，記下每一步你看到的重點（每一步至少寫一句）：\n\n1. 改元件：\n2. 在 Storybook 驗證：\n3. commit：\n4. 發 PR：\n我還想問 mentor 的問題：\n", checks:[
  {t:"記下「改元件」的重點", ok:function(d, src){ return ans(src, "1. 改元件").length >= 4; }, hint:"例如：元件放在哪個資料夾、怎麼找到要改的地方。"},
  {t:"記下「在 Storybook 驗證」的重點", ok:function(d, src){ return ans(src, "2. 在 Storybook 驗證").length >= 4; }, hint:"例如：用什麼指令啟動、看了哪個 story。"},
  {t:"記下「commit」的重點", ok:function(d, src){ return ans(src, "3. commit").length >= 4; }, hint:"例如：分支名稱怎麼取、commit 說明怎麼寫。"},
  {t:"記下「發 PR」的重點", ok:function(d, src){ return ans(src, "4. 發 PR").length >= 4; }, hint:"例如：在哪裡開 PR、找誰審查。"}
]};

var P2_STORIES = "import DsTextInput from './DsTextInput.vue'\n\nexport default {\n  title: 'DS/TextInput',\n  component: DsTextInput,\n  args: { label: 'Email', placeholder: 'you@example.com', modelValue: '' }\n}\n\nexport const Default = {}\n\nexport const Invalid = {\n  args: { invalid: true, modelValue: 'abc@', helperText: 'Email 格式不對' }\n}\n\n// 在下面補一個叫 Disabled 的 story：輸入框是停用狀態，再加一句說明文字（helperText）\n";
WORK.p2 = { mode:"story", tw:true, tokens:true, draftVer:2, entry:"/ds/DsTextInput.stories.js", showFiles:["/ds/DsTextInput.vue"], howto:["這是 Mini DS 的 TextInput stories 檔，右邊是模擬的 Storybook。","照著 Invalid 的格式，補一個 `Disabled` story。","左下的參考檔案可以看 DsTextInput 有哪些 props。"], start:P2_STORIES, checks:[
  {t:"有一個叫 `Disabled` 的 story", ok:function(a){ return (a.stories || []).indexOf("Disabled") >= 0; }, hint:"`export const Disabled = { args: { ... } }`，名稱開頭要大寫。", always:true},
  {t:"Disabled story 裡的輸入框是停用的", ok:function(a){ var i = a.q('[data-story="Disabled"] input'); return !!i && i.disabled; }, hint:"args 裡加上 `disabled: true`。"},
  {t:"Disabled story 有說明文字", ok:function(a){ var s = a.q('[data-story="Disabled"] label > span:last-child'); return !!s && s !== a.q('[data-story="Disabled"] label > span') && s.textContent.trim().length > 0; }, hint:"args 裡加上 `helperText: '目前無法修改'`。"},
  {t:"原本的 Default、Invalid 還在", ok:function(a){ var s = a.stories || []; return s.indexOf("Default") >= 0 && s.indexOf("Invalid") >= 0; }, hint:"不要刪掉原本的 story。"}
]};

WORK.p3 = { live:true, tw:true, draftVer:2, start:"<style>\n  /* Mini DS 的 token（簡化版）：第一層 primitive、第二層 semantic。\n     在 semantic 層補上 --color-danger 和 --color-on-danger，指到 primitive */\n  :root {\n    --primitive-teal-600: #0c7c71;\n    --primitive-red-600: #dc2626;\n    --primitive-white: #ffffff;\n    --color-primary: var(--primitive-teal-600);\n    --color-on-primary: var(--primitive-white);\n\n  }\n</style>\n<div class=\"flex gap-2\">\n  <button class=\"px-4 py-2 rounded-md bg-primary text-on-primary\">儲存</button>\n  <!-- 用你新增的 token，讓這個按鈕變成危險色 -->\n  <button class=\"px-4 py-2 rounded-md\">刪除</button>\n</div>\n", checks:[
  {t:"定義了 `--color-danger` 和 `--color-on-danger`", ok:function(d){ var c = cssOf(d); return /--color-danger\s*:/.test(c) && /--color-on-danger\s*:/.test(c); }, hint:"在 :root 裡加兩行。"},
  {t:"semantic token 指到 primitive（用 `var(--primitive-…)`）", ok:function(d){ var c = cssOf(d); return /--color-danger\s*:\s*var\(\s*--primitive-/.test(c) && /--color-on-danger\s*:\s*var\(\s*--primitive-/.test(c); }, hint:"`--color-danger: var(--primitive-red-600);`、`--color-on-danger: var(--primitive-white);`，不要直接寫色碼。"},
  {t:"「刪除」按鈕用了 `bg-danger` 和 `text-on-danger`", ok:function(d){ var b = d.querySelectorAll("button")[1]; return !!b && b.classList.contains("bg-danger") && b.classList.contains("text-on-danger"); }, hint:"在第二個按鈕的 class 加上這兩個。"},
  {t:"「刪除」按鈕真的是紅色", ok:function(d, src, live){ var b = live.querySelectorAll("button")[1]; return !!b && isReddish(cs(b).backgroundColor); }, hint:"如果沒變紅，檢查 token 名稱有沒有拼錯。"},
  {t:"「儲存」按鈕沒有被影響", ok:function(d, src, live){ var b = live.querySelectorAll("button")[0]; return !!b && b.classList.contains("bg-primary") && !isReddish(cs(b).backgroundColor); }, hint:"第一個按鈕保持原樣。"}
]};

WORK.p4 = { mode:"vue", tw:true, tokens:true, previewProps:{variant:"danger"}, previewSlots:{"default":"刪除"}, howto:["這是 Mini DS 的 DsButton.vue 原始碼，預覽傳入的是 `variant=\"danger\"`。","在 cva 的 variant 裡加一個 danger，用 `bg-danger text-on-danger`。"], start:DS_FILES["/ds/DsButton.vue"], checks:[
  {t:"cva 裡有 danger variant", ok:function(a, T, src){ return /danger\s*:\s*['"`][^'"`]*bg-danger/.test(scriptOf(src)); }, hint:"在 `secondary: ...` 下面加一行 `danger: 'bg-danger text-on-danger'`（上一行結尾要有逗號）。", always:true},
  {t:"傳入 variant=\"danger\" 時，按鈕是紅色", ok:function(a){ return isReddish(bgOf(a, "button")); }, hint:"確認 class 名稱是 `bg-danger`。"},
  {t:"primary 和 secondary 還是正常", ok:function(a, T){ return T.render({props:{variant:"primary"}}).then(function(b){ var p = b.q("button"), ok = !b.error && !!p && p.classList.contains("bg-primary"); b.done(); if (!ok) return false; return T.render({props:{variant:"secondary"}}).then(function(c){ var s = c.q("button"), ok2 = !c.error && !!s && s.classList.contains("border"); c.done(); return ok2; }); }); }, hint:"不要改到原本的兩行。"},
  {t:"按鈕的其他功能沒有壞（slot、click）", ok:function(a){ return a.text() === "刪除" && a.click("button").then(function(){ return a.events.some(function(e){ return e.name === "click"; }); }); }, hint:"template 和 defineEmits 保持原樣。"}
]};

var P5_START = "情境：你對照 Figma 和 Storybook，盤點了 Button、TextInput、FilterBar，發現：\n- Button：Figma 有 Danger variant 和 Loading 狀態，程式碼只有 primary、secondary\n- TextInput：程式碼已經有 invalid，但 Storybook 沒有 Invalid 和 Disabled 的 story\n- FilterBar：Figma 有「清除全部」按鈕，程式碼沒有；篩選按鈕沒有 aria-pressed\n\n把它整理成「元件需新增／調整清單」。每個元件至少一列，五欄都要填：\n類型寫「新增」或「調整」，優先寫「高」「中」或「低」。\n\n| 元件 | 類型 | 內容 | 原因 | 優先 |\n|---|---|---|---|---|\n| Button | | | | |\n| TextInput | | | | |\n| FilterBar | | | | |\n";
/* 取出 markdown 表格的資料列（跳過表頭和分隔線），每列是去掉前後空白的欄位陣列 */
function tableRows(src){
  return String(src).split("\n").filter(function(l){ return /^\s*\|/.test(l) && !/^\s*\|\s*-/.test(l) && !/\|\s*元件\s*\|/.test(l); })
    .map(function(l){ return l.trim().replace(/^\||\|$/g, "").split("|").map(function(c){ return c.trim(); }); });
}
function rowsOf(src, name){ return tableRows(src).filter(function(r){ return new RegExp("^(Ds)?" + name + "$", "i").test(r[0]); }); }
function rowFull(r){ return r.length >= 5 && r.slice(0, 5).every(function(c){ return c.length > 0; }); }
WORK.p5 = { mode:"text", draftVer:2, start:P5_START, checks:[
  {t:"Button、TextInput、FilterBar 各至少有一列填好", ok:function(d, src){ return ["Button","TextInput","FilterBar"].every(function(n){ return rowsOf(src, n).some(rowFull); }); }, hint:"每一列的五欄都要有內容，欄位之間用 `|` 隔開。"},
  {t:"「類型」都寫新增或調整", ok:function(d, src){ var r = tableRows(src).filter(rowFull); return r.length >= 3 && r.every(function(x){ return /^(新增|調整)$/.test(x[1]); }); }, hint:"例如 Button 的 Danger variant 是「新增」；FilterBar 補 aria-pressed 是「調整」。"},
  {t:"「優先」都寫高、中或低，而且至少一項是高", ok:function(d, src){ var r = tableRows(src).filter(rowFull); return r.length >= 3 && r.every(function(x){ return /^(高|中|低)$/.test(x[4]); }) && r.some(function(x){ return x[4] === "高"; }); }, hint:"影響使用者（例如 a11y）或很多畫面都會用到的，通常排高。"},
  {t:"「原因」寫得出為什麼", ok:function(d, src){ var r = tableRows(src).filter(rowFull); return r.length >= 3 && r.every(function(x){ return x[3].length >= 4; }); }, hint:"例如：Figma 已經在用，程式碼沒有，工程師只好手刻。"}
]};

var P6_START = "<template>\n  <!-- 用 Mini DS 組一個「訂閱電子報」頁面：\n       DsCard 當外框、DsInput 填 Email、DsButton 送出、DsBadge 標示「免費」\n       只用 DS 元件和 Tailwind 排版 class，不寫 <style>，也不要用 style= -->\n  <div class=\"p-4\">\n\n  </div>\n  <!-- 元件不足：（組不出來的地方寫在這裡，沒有就寫「無」） -->\n</template>\n\n<script setup>\nimport DsCard from './ds/DsCard.vue'\nimport DsInput from './ds/DsInput.vue'\nimport DsButton from './ds/DsButton.vue'\nimport DsBadge from './ds/DsBadge.vue'\n</script>\n";
WORK.p6 = { mode:"vue", tw:true, tokens:true, showFiles:["/ds/DsCard.vue","/ds/DsInput.vue","/ds/DsButton.vue","/ds/DsBadge.vue"], start:P6_START, checks:[
  {t:"沒有手寫 CSS（沒有 `<style>`、沒有 `style=`）", ok:function(a, T, src){ return !/<style[\s>]/i.test(src) && !/\sstyle\s*=/.test(templateOf(src)); }, hint:"樣式交給 DS 元件，排版用 class。", always:true},
  {t:"至少用了 3 種 DS 元件", ok:function(a, T, src){ var t = templateOf(src); return ["DsCard","DsInput","DsButton","DsBadge"].filter(function(n){ return new RegExp("<" + n + "[\\s>/]").test(t); }).length >= 3; }, hint:"例如 `<DsCard title=\"訂閱電子報\">`、`<DsInput label=\"Email\" />`、`<DsButton>訂閱</DsButton>`。"},
  {t:"畫面上有 Email 輸入框和按鈕", ok:function(a){ return !!a.q("input") && !!a.q("button"); }, hint:"DsInput 會畫出 input，DsButton 會畫出 button。"},
  {t:"用 flex 或 grid 排版", ok:function(a){ return Array.prototype.some.call(a.qa("*"), function(e){ var d = getComputedStyle(e).display; return d === "flex" || d === "grid"; }); }, hint:"例如把按鈕包在 `<div class=\"flex gap-2\">` 裡。DsCard 本身也是 flex。"},
  {t:"寫了「元件不足」的紀錄", ok:function(a, T, src){ return /元件不足[：:]\s*[^（(\s-][^\n]*/.test(src.replace(/（組不出來的地方寫在這裡，沒有就寫「無」）/, "")); }, hint:"把最下面註解的括號內容換成你的紀錄，例如「元件不足：沒有 Checkbox，同意條款只好先省略」。"}
]};

WORK["boss-lv6"] = { mode:"text", start:"Figma ↔ 程式碼對照表：在每個箭頭後面，寫出它在程式碼裡的對應物。\n\nVariables →\nComponent Properties →\nVariants →\nAuto Layout →\nInstance swap →\n元件頁面 →\n", checks:[
  {t:"Variables", ok:function(d, src){ return /token|css\s*變數|變數|--|var\(|tailwind/i.test(ans(src, "Variables →")); }, hint:"Figma Variables 會變成 CSS 變數，再接進 Tailwind 成為 token class。"},
  {t:"Component Properties", ok:function(d, src){ return /props?|defineProps/i.test(ans(src, "Component Properties →")); }, hint:"元件的輸入。"},
  {t:"Variants", ok:function(d, src){ return /cva|variant/i.test(ans(src, "Variants →")); }, hint:"用哪個小工具管理 variant 的 class？"},
  {t:"Auto Layout", ok:function(d, src){ return /flex|gap|padding|grid/i.test(ans(src, "Auto Layout →")); }, hint:"Lv2 的 c7 和 Lv3 的 t2。"},
  {t:"Instance swap", ok:function(d, src){ return /slot/i.test(ans(src, "Instance swap →")); }, hint:"元件裡的空位。"},
  {t:"元件頁面", ok:function(d, src){ return /story|storybook/i.test(ans(src, "元件頁面 →")); }, hint:"元件的展示間。"}
]};

/* ---------- 新的學習計畫：Lv5 的 Storybook、品質檢查、Claude Code；Lv6 的最小改動、正式 PR ---------- */
var S1_STORIES = "import DsTextInput from './DsTextInput.vue'\n\nexport default {\n  title: 'DS/TextInput',\n  component: DsTextInput,\n  // 寫在這裡的 args，每個 story 都會有\n  args: { label: 'Email', placeholder: 'you@example.com', modelValue: '' }\n}\n\nexport const Default = {}\n\nexport const WithHelper = {\n  args: { helperText: '我們不會公開你的 Email' }\n}\n\nexport const Invalid = {\n  args: { modelValue: 'abc@', helperText: 'Email 格式不對' }\n}\n\n// 讀上面的檔案和右邊的模擬 Storybook，在最後一個冒號後面回答：\n// 1. 這個檔案有幾個 story？：\n// 2. 每個 story 都會有的 args 寫在哪裡？（A 是 export default 的 args，B 是每個 story 自己的 args）：\n// 3. WithHelper 這個 story，傳給元件的 label 是什麼？：\n//\n// 操作：Invalid 現在看起來跟一般狀態一樣。打開下面的參考檔案 DsTextInput.vue，\n// 找到控制錯誤狀態的 prop，加進 Invalid 的 args，讓它出現紅框和紅字。\n";
WORK.s1 = { mode:"story", tw:true, tokens:true, entry:"/ds/DsTextInput.stories.js", showFiles:["/ds/DsTextInput.vue"], howto:["左邊是 TextInput 的 stories 檔，右邊是模擬的 Storybook，每個虛線框是一個 story。","先讀，回答檔案最下面的三題。","再照「操作」改 Invalid 的 args。"], start:S1_STORIES, checks:[
  {t:"第 1 題：story 的數量", ok:function(a, T, src){ return /^(3|三|３)\s*個?$/.test(lastAns(src, "// 1. ")); }, hint:"每個 `export const` 是一個 story，`export default` 不算。", always:true},
  {t:"第 2 題：共用的 args 寫在哪", ok:function(a, T, src){ return /^(A|Ａ)\b|^(A|Ａ)$|export default/i.test(lastAns(src, "// 2. ")); }, hint:"看 `export default` 裡那行註解。", always:true},
  {t:"第 3 題：WithHelper 的 label", ok:function(a, T, src){ return /^['"]?Email['"]?$/i.test(lastAns(src, "// 3. ")); }, hint:"WithHelper 自己沒寫 label，所以用的是共用 args 裡的。", always:true},
  {t:"Invalid story 出現錯誤狀態（紅框）", ok:function(a){ var i = a.q('[data-story="Invalid"] input'); return !!i && i.getAttribute("aria-invalid") === "true" && isReddish(getComputedStyle(i).borderTopColor); }, hint:"DsTextInput 有一個 `invalid` prop。在 Invalid 的 args 加上 `invalid: true`。"},
  {t:"Invalid 的說明文字變紅", ok:function(a){ var s = a.q('[data-story="Invalid"] label > span:last-child'); return !!s && isReddish(getComputedStyle(s).color); }, hint:"加了 `invalid: true` 之後，helperText 會自動變成危險色。"},
  {t:"其他 story 沒被改壞", ok:function(a){ var s = a.stories || [], i = a.q('[data-story="Default"] input'); return s.indexOf("Default") >= 0 && s.indexOf("WithHelper") >= 0 && !!i && i.getAttribute("aria-invalid") !== "true"; }, hint:"`invalid: true` 只加在 Invalid 自己的 args，不要加在 export default 的共用 args。"}
]};

var Q1_LOG = "情境：你改完 FilterBar，在終端機跑了 vue-tsc，也打開瀏覽器看了 Console。\n\n$ npx vue-tsc --noEmit\nsrc/components/FilterBar.vue:14:5 - error TS2322: Type '\"lg\"' is not assignable to type '\"sm\" | \"md\" | undefined'.\n\n14     size=\"lg\"\n       ~~~~\n\nsrc/components/FilterBar.vue:21:7 - error TS2741: Property 'label' is missing in type '{ modelValue: string; }' but required in type 'Props'.\n\n21       <DsTextInput v-model=\"query\" />\n         ~~~~~~~~~~~~\n\nFound 2 errors in the same file, starting at: src/components/FilterBar.vue:14\n\n--- 瀏覽器 Console ---\n⚠ [Vue warn]: Extraneous non-props attributes (tone) were passed to component but could not be automatically inherited because component renders fragment or text root nodes.\n✖ Uncaught TypeError: Cannot read properties of undefined (reading 'length')\n    at FilterBar.vue:38:22\n";
WORK.q1 = { mode:"text", start:Q1_LOG + "\n在每一題的問號後面寫答案：\n1. vue-tsc 找到幾個錯誤？：\n2. 第一個錯誤在哪個檔案的第幾行？（格式：檔名:行號）：\n3. 第一個錯誤要怎麼修？：\n4. 第二個錯誤少傳了哪個 prop？：\n5. Console 裡哪一則會讓畫面壞掉、要先修？（A：Vue warn　B：Uncaught TypeError）：\n6. 發 PR 前，vue-tsc 應該顯示幾個錯誤？：\n", checks:[
  {t:"第 1 題：錯誤的數量", ok:function(d, src){ return /^(2|二|２)\s*個?$/.test(ans(src, "1. vue-tsc 找到幾個錯誤？")); }, hint:"看最後那行 `Found … errors`。"},
  {t:"第 2 題：檔案和行號", ok:function(d, src){ return /FilterBar\.vue\s*[:：第]\s*14/i.test(ans(src, "2. 第一個錯誤在哪個檔案的第幾行？（格式：檔名:行號）")); }, hint:"`src/components/FilterBar.vue:14:5`：檔名後面第一個數字是行號，第二個是第幾個字。"},
  {t:"第 3 題：怎麼修", ok:function(d, src){ var a = ans(src, "3. 第一個錯誤要怎麼修？"); return /sm|md/.test(a); }, hint:"錯誤訊息說 size 只能是哪幾個值？把 `lg` 改成其中一個。"},
  {t:"第 4 題：少了哪個 prop", ok:function(d, src){ return /label/i.test(ans(src, "4. 第二個錯誤少傳了哪個 prop？")); }, hint:"`Property '…' is missing`：引號裡的就是少了的 prop。"},
  {t:"第 5 題：要先修哪一則", ok:function(d, src){ return /^(B|Ｂ)\b|^(B|Ｂ)$|TypeError|Uncaught/i.test(ans(src, "5. Console 裡哪一則會讓畫面壞掉、要先修？（A：Vue warn　B：Uncaught TypeError）")); }, hint:"warn（警告）通常畫面還能動；Uncaught 開頭的是沒被接住的錯誤，程式會停在那裡。"},
  {t:"第 6 題：發 PR 前的標準", ok:function(d, src){ return /^(0|０|零)\s*個?$/.test(ans(src, "6. 發 PR 前，vue-tsc 應該顯示幾個錯誤？")); }, hint:"型別檢查要全部通過，審查的人才不用幫你抓這些錯。"}
]};

var Q2_START = "<!-- FilterBar 有三個無障礙（a11y）問題，請修好，但不要改外觀：\n     1. 搜尋框沒有名字：placeholder 不算名字，螢幕閱讀器只會念「編輯文字」\n     2. 清除按鈕只有一個 ✕，螢幕閱讀器不知道它要做什麼\n     3. 篩選按鈕看得出「全部」被選中，但螢幕閱讀器不知道\n     提示：aria-label 可以幫元素取名字；aria-pressed=\"true\" 或 \"false\" 可以說明按鈕有沒有被按下 -->\n<div role=\"search\" class=\"flex items-center gap-2 p-3 rounded-lg border border-border bg-surface\">\n  <input type=\"search\" placeholder=\"搜尋任務\" class=\"flex-1 rounded-md border border-border px-3 py-2 text-sm\">\n  <button type=\"button\" class=\"px-2 py-1 text-text-muted\">✕</button>\n  <div class=\"flex gap-1\">\n    <button type=\"button\" class=\"rounded-full px-3 py-1 text-sm bg-primary text-on-primary\">全部</button>\n    <button type=\"button\" class=\"rounded-full px-3 py-1 text-sm border border-border\">進行中</button>\n    <button type=\"button\" class=\"rounded-full px-3 py-1 text-sm border border-border\">已完成</button>\n  </div>\n</div>\n";
function a11yName(d, el){
  if (!el) return "";
  var n = (el.getAttribute("aria-label") || "").trim(); if (n) return n;
  var by = el.getAttribute("aria-labelledby"); if (by){ var t = by.split(/\s+/).map(function(id){ var x = d.getElementById(id); return x ? x.textContent.trim() : ""; }).join(" ").trim(); if (t) return t; }
  var lab = el.closest("label"); if (lab) return lab.textContent.trim();
  var id = el.getAttribute("id"); if (id){ var l = Array.prototype.filter.call(d.querySelectorAll("label[for]"), function(x){ return x.getAttribute("for") === id; })[0]; if (l) return l.textContent.trim(); }
  return "";
}
function q2Chips(d){ var g = d.querySelectorAll("button"); return Array.prototype.filter.call(g, function(b){ return /全部|進行中|已完成/.test(b.textContent); }); }
WORK.q2 = { live:true, tw:true, tokens:true, showFiles:["/ds/DsFilterBar.vue"], start:Q2_START, checks:[
  {t:"搜尋框有名字", ok:function(d){ return a11yName(d, d.querySelector("input")).length >= 2; }, hint:"在 input 加上 `aria-label=\"搜尋任務\"`（或用 `<label>` 包起來）。"},
  {t:"清除按鈕有名字，說得出它在做什麼", ok:function(d){ var b = Array.prototype.filter.call(d.querySelectorAll("button"), function(x){ return /✕/.test(x.textContent); })[0]; var n = a11yName(d, b); return n.length >= 2 && !/✕/.test(n); }, hint:"在 ✕ 按鈕加上 `aria-label=\"清除搜尋\"`。"},
  {t:"篩選按鈕有 `aria-pressed`，只有「全部」是 true", ok:function(d){ var c = q2Chips(d); return c.length === 3 && c[0].getAttribute("aria-pressed") === "true" && c[1].getAttribute("aria-pressed") === "false" && c[2].getAttribute("aria-pressed") === "false"; }, hint:"三個篩選按鈕都要加：全部 `aria-pressed=\"true\"`，其他兩個 `aria-pressed=\"false\"`。"},
  {t:"外觀沒有改變", ok:function(d, src, live){ var c = q2Chips(d), b = live.querySelectorAll(".pv button"); return c.length === 3 && c[0].classList.contains("bg-primary") && b.length === 4 && cs(b[1]).backgroundColor === "rgb(12, 124, 113)" && !!d.querySelector("input[placeholder]") && !d.querySelector("[style]") && !d.querySelector("style"); }, hint:"這題只加屬性，class 和 placeholder 都保持原樣。"}
]};

var A1_START = "情境：你想請 Claude Code 幫你在公司 DS 做一個最小改動：讓 TextInput 的 invalid 狀態補上 Storybook 的 Invalid story。\n用下面的格式，寫一份交給 Claude Code 的指令。每一段至少寫一句完整的話。\n\n## 目標\n\n\n## 範圍\n<!-- 只能改哪些檔案 -->\n\n\n## 不要做的事\n\n\n## 怎麼驗證\n\n\n## 交回什麼\n\n\n## 問答\n1. 每次對話都要 Claude Code 記得的專案規則（例如「顏色只能用 token」），寫在哪裡？（A：CLAUDE.md　B：每次重新打字）：\n2. 一套可以重複使用的做事步驟（例如「新增 variant：改 cva、補 story、跑 vue-tsc」），可以包成什麼？（A：skill　B：commit）：\n3. Claude Code 改完、發 PR 之前，你自己一定要做什麼？：\n";
WORK.a1 = { mode:"text", start:A1_START, checks:[
  {t:"「目標」寫清楚要改什麼", ok:function(d, src){ var t = section(src, "目標"); return t.length >= 8 && /TextInput|invalid|story/i.test(t); }, hint:"一句話說出要做的事，提到 TextInput 和 Invalid story。"},
  {t:"「範圍」寫出檔案", ok:function(d, src){ return /\.(vue|stories\.(js|ts))\b/i.test(section(src, "範圍")); }, hint:"寫出檔名，例如 `DsTextInput.stories.ts`。範圍越小，Claude Code 越不會亂改。"},
  {t:"「不要做的事」有寫", ok:function(d, src){ return section(src, "不要做的事").length >= 6; }, hint:"例如：不要改元件的樣式、不要動其他元件、不要寫硬寫值。"},
  {t:"「怎麼驗證」提到檢查方式", ok:function(d, src){ return /vue-tsc|storybook|console|a11y/i.test(section(src, "怎麼驗證")); }, hint:"例如：跑 vue-tsc 沒有錯誤、在 Storybook 看 Invalid story。"},
  {t:"「交回什麼」要它給 diff", ok:function(d, src){ return /diff|改了哪些|差異/i.test(section(src, "交回什麼")); }, hint:"請它交回 diff 和每處改動的說明，你才能逐行確認。"},
  {t:"問答 1：專案規則寫在哪", ok:function(d, src){ return /^(A|Ａ)\b|^(A|Ａ)$|CLAUDE\.md/i.test(ans(src, "1. 每次對話都要 Claude Code 記得的專案規則（例如「顏色只能用 token」），寫在哪裡？（A：CLAUDE.md　B：每次重新打字）")); }, hint:"Claude Code 每次開始工作都會讀 repo 裡的這個檔案。"},
  {t:"問答 2：重複的步驟包成什麼", ok:function(d, src){ return /^(A|Ａ)\b|^(A|Ａ)$|skill/i.test(ans(src, "2. 一套可以重複使用的做事步驟（例如「新增 variant：改 cva、補 story、跑 vue-tsc」），可以包成什麼？（A：skill　B：commit）")); }, hint:"把一套步驟寫成說明書，需要時讓 Claude Code 照著做。"},
  {t:"問答 3：發 PR 前自己要做的事", ok:function(d, src){ return /diff|逐行|讀|看|檢查|確認|測/.test(ans(src, "3. Claude Code 改完、發 PR 之前，你自己一定要做什麼？")); }, hint:"Lv5 的老規則：發 PR 前，你要能逐行說明每一處改動。"}
]};

var P7_START = "從「元件需新增／調整清單」和三個候選（補 story、補 token、加 variant）裡，選一個放進 12/29 正式 PR 的最小改動。\n最小改動的條件：只動 1 個元件、30 行以內、不改到其他元件的外觀、在 Storybook 看得到差別。\n\n選擇的元件（Button、TextInput 或 FilterBar）：\n要做的改動：\n會改到的檔案：\n預計改幾行（數字）：\n怎麼驗證（至少兩種）：\n為什麼它夠小：\n";
WORK.p7 = { mode:"text", start:P7_START, checks:[
  {t:"選了一個元件", ok:function(d, src){ return /^(Ds)?(Button|TextInput|FilterBar)$/i.test(ans(src, "選擇的元件（Button、TextInput 或 FilterBar）")); }, hint:"只寫一個元件名稱。"},
  {t:"寫出要做的改動", ok:function(d, src){ return ans(src, "要做的改動").length >= 6; }, hint:"例如：幫 TextInput 補 Invalid 和 Disabled 兩個 story。"},
  {t:"寫出會改到的檔案", ok:function(d, src){ return /\.(vue|ts|js|css)\b/i.test(ans(src, "會改到的檔案")); }, hint:"寫出完整檔名，例如 `TextInput.stories.ts`。"},
  {t:"改動在 30 行以內", ok:function(d, src){ var m = /(\d+)/.exec(ans(src, "預計改幾行（數字）")); return !!m && +m[1] > 0 && +m[1] <= 30; }, hint:"超過 30 行，就拆成兩個 PR，這次只放最小的那一個。"},
  {t:"驗證方式至少兩種", ok:function(d, src){ var a = ans(src, "怎麼驗證（至少兩種）"); return [/vue-tsc/i, /storybook/i, /console/i, /a11y|無障礙|鍵盤|螢幕閱讀器/i].filter(function(r){ return r.test(a); }).length >= 2; }, hint:"從 vue-tsc、Storybook、console、a11y 裡挑兩種以上。"},
  {t:"說明為什麼它夠小", ok:function(d, src){ return ans(src, "為什麼它夠小").length >= 6; }, hint:"例如：只動一個 stories 檔，不改元件本身，不會影響其他畫面。"}
]};

var P8_START = "正式 PR 的說明草稿。寫好之後，貼到公司 Git 平台的 PR 說明裡。\n\n## 做了什麼\n\n\n## 為什麼\n\n\n## 元件需新增／調整清單\n<!-- 把 p5 的表格貼過來 -->\n\n\n## 怎麼驗證\n- [ ] vue-tsc 沒有錯誤\n- [ ] 瀏覽器 console 沒有錯誤或警告\n- [ ] a11y：鍵盤操作得到、元素有名字、狀態有 aria\n- [ ] 附上 Storybook 截圖（改之前／改之後）\n\n## 送 review\n審查的人：\n送出日期（12/24 前）：\n";
function p8Date(src){ var a = ans(src, "送出日期（12/24 前）"), m = /(?:\d{4}\s*[-/.年]\s*)?(\d{1,2})\s*[-/.月]\s*(\d{1,2})/.exec(a); return m ? {m:+m[1], d:+m[2]} : null; }
WORK.p8 = { mode:"text", start:P8_START, checks:[
  {t:"「做了什麼」和「為什麼」都有寫", ok:function(d, src){ return section(src, "做了什麼").length >= 8 && section(src, "為什麼").length >= 8; }, hint:"每一段至少一句完整的話。"},
  {t:"附上元件需新增／調整清單", ok:function(d, src){ var t = section(src, "元件需新增／調整清單"); return ["Button","TextInput","FilterBar"].filter(function(n){ return new RegExp(n, "i").test(t); }).length >= 3; }, hint:"把 p5 寫好的表格貼進來，三個元件都要有。"},
  {t:"四項檢查都打勾", ok:function(d, src){ var t = section(src, "怎麼驗證"); return (t.match(/- \[[xX]\]/g) || []).length >= 4 && !/- \[ \]/.test(t); }, hint:"真的做完一項，就把 `[ ]` 改成 `[x]`。"},
  {t:"寫了審查的人", ok:function(d, src){ return ans(src, "審查的人").length >= 1; }, hint:"例如：mentor。"},
  {t:"送出日期在 12/24 前", ok:function(d, src){ var x = p8Date(src); return !!x && x.m === 12 && x.d >= 1 && x.d <= 24; }, hint:"寫成 `12/22` 這種格式。12/24 前送 review，才趕得上 12/29。"}
]};
