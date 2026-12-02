/* Lv5 協作王城（diff、PR 說明）和 Lv6 設計系統之塔（DS 實戰模擬）的練功場題目。要在 exercises-lv4.js 之後載入。
   Lv6 的任務都是「先在這裡用 Mini DS 模擬一次，再到公司 repo 做一次並交 PR 連結」。 */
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

var P2_STORIES = "import DsButton from './DsButton.vue'\n\nexport default {\n  title: 'DS/Button',\n  component: DsButton\n}\n\nexport const Primary = {\n  args: { variant: 'primary', label: '送出' }\n}\n\nexport const Secondary = {\n  args: { variant: 'secondary', label: '取消' }\n}\n\n// 在下面補一個叫 Disabled 的 story：按鈕是停用狀態\n";
WORK.p2 = { mode:"story", tw:true, tokens:true, entry:"/ds/DsButton.stories.js", showFiles:["/ds/DsButton.vue"], howto:["這是 Mini DS 的 Button stories 檔，右邊是模擬的 Storybook。","照著 Primary 的格式，補一個 `Disabled` story。","左下的參考檔案可以看 DsButton 有哪些 props。"], start:P2_STORIES, checks:[
  {t:"有一個叫 `Disabled` 的 story", ok:function(a){ return (a.stories || []).indexOf("Disabled") >= 0; }, hint:"`export const Disabled = { args: { ... } }`，名稱開頭要大寫。", always:true},
  {t:"Disabled story 裡的按鈕是停用的", ok:function(a){ var b = a.q('[data-story="Disabled"] button'); return !!b && b.disabled; }, hint:"args 裡加上 `disabled: true`。"},
  {t:"Disabled story 有按鈕文字", ok:function(a){ var b = a.q('[data-story="Disabled"] button'); return !!b && b.textContent.trim().length > 0 && b.textContent.trim() !== "按鈕"; }, hint:"args 裡加上 `label: '送出'`。"},
  {t:"原本的 Primary、Secondary 還在", ok:function(a){ var s = a.stories || []; return s.indexOf("Primary") >= 0 && s.indexOf("Secondary") >= 0; }, hint:"不要刪掉原本的 story。"}
]};

WORK.p3 = { live:true, tw:true, start:"<style>\n  /* Mini DS 的 token（簡化版）：補上 --color-danger 和 --color-on-danger */\n  :root {\n    --ref-teal-600: #0c7c71;\n    --ref-red-600: #dc2626;\n    --ref-white: #ffffff;\n    --color-primary: var(--ref-teal-600);\n    --color-on-primary: var(--ref-white);\n\n  }\n</style>\n<div class=\"flex gap-2\">\n  <button class=\"px-4 py-2 rounded-md bg-primary text-on-primary\">儲存</button>\n  <!-- 用你新增的 token，讓這個按鈕變成危險色 -->\n  <button class=\"px-4 py-2 rounded-md\">刪除</button>\n</div>\n", checks:[
  {t:"定義了 `--color-danger` 和 `--color-on-danger`", ok:function(d){ var c = cssOf(d); return /--color-danger\s*:/.test(c) && /--color-on-danger\s*:/.test(c); }, hint:"在 :root 裡加兩行。"},
  {t:"語意 token 引用原始色票（用 `var(--ref-…)`）", ok:function(d){ return /--color-danger\s*:\s*var\(\s*--ref-/.test(cssOf(d)); }, hint:"`--color-danger: var(--ref-red-600);`，不要直接寫色碼。"},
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

WORK.p5 = { mode:"text", start:"Mini DS 目前有這些元件：DsButton、DsCard、DsInput、DsBadge\n假設 Figma 的設計稿裡還有：Divider（分隔線）、Avatar（頭像）、Tooltip（提示）\n\n用固定格式寫一份盤點：\n已經有的元件：\n缺少的小元件：\n缺少的元件用在哪些畫面：\n", checks:[
  {t:"列出已經有的元件（至少 3 個）", ok:function(d, src){ var a = ans(src, "已經有的元件"); return ["DsButton","DsCard","DsInput","DsBadge"].filter(function(n){ return new RegExp(n.replace("Ds", "(Ds)?"), "i").test(a); }).length >= 3; }, hint:"從第一行抄下來，用頓號分開。"},
  {t:"列出缺少的小元件（至少 1 個）", ok:function(d, src){ return /divider|avatar|tooltip|分隔|頭像|提示/i.test(ans(src, "缺少的小元件")); }, hint:"Figma 有、Mini DS 沒有的是哪些？"},
  {t:"寫出缺少的元件用在哪些畫面", ok:function(d, src){ return ans(src, "缺少的元件用在哪些畫面").length >= 6; }, hint:"例如：Avatar 用在留言列表和個人頁。"}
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
