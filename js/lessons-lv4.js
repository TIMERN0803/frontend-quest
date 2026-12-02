/* Lv4 元件工坊（Vue 單檔元件）的課程內容。預覽會直接執行 Vue。要在 lessons-lv3.js 之後載入。 */
"use strict";

LESSONS.v1 = {
  intro:"Vue 的元件寫在 `.vue` 檔裡，一個檔案就是一個元件，分成三個區塊：畫面、邏輯、樣式。",
  blocks:[
    {p:"公司 DS 的每個元件，例如 Button、Card，都是一個 `.vue` 檔。這種「一個檔案包一個元件」的寫法叫 **SFC**（Single-File Component，單檔元件）。"},
    {code:"<template>\n  <h2 class=\"title\">哈囉，{{ name }}！</h2>\n  <p>今天要學 {{ topic }}</p>\n</template>\n\n<script setup>\nconst name = '小明'\nconst topic = 'Vue 元件'\n</script>\n\n<style scoped>\n.title { color: #0c7c71; }\n</style>", pv:true, vue:true},
    {head:["區塊","放什麼","像 Figma 的"], rows:[
      ["`<template>`","畫面的 HTML","畫布上的圖層"],
      ["`<script setup>`","資料和邏輯（JavaScript）","元件的 Properties 面板"],
      ["`<style scoped>`","只屬於這個元件的 CSS","元件本身的樣式"]
    ]},
    {p:"`{{ name }}` 叫 **插值**：把 script 裡的值放進畫面。改了 `name` 的值，畫面就跟著變。"},
    {p:"`scoped` 的意思是：這裡寫的 CSS 只會影響這個元件，不會不小心改到別的元件。用 Tailwind 的元件常常沒有 `<style>`，class 直接寫在 template 裡。"},
    {tip:"mentor 指定的 Vue 官方互動教學，記得在左上角選 **Composition API** 和 **SFC**，這跟公司 repo 的寫法一樣。"}
  ],
  tr:{vue:true, code:"<template>\n  <h2 class=\"title\">哈囉，{{ name }}！</h2>\n  <p>我的職位是 {{ role }}</p>\n</template>\n\n<script setup>\nconst name = '小明'\nconst role = 'UI/UX 設計師'\n</script>\n\n<style scoped>\n.title { color: #0c7c71; }\n</style>", note:"把 name 和 role 改成你自己的，或在 style 裡改標題顏色。預覽是真的在跑 Vue。"},
  quiz:[
    {q:"`.vue` 檔裡，畫面的 HTML 寫在哪個區塊？", o:["`<script setup>`","`<template>`","`<style>`","`<head>`"], a:1, why:"template 是元件的畫面。"},
    {q:"`{{ name }}` 的作用是？", o:["寫註解","把 script 裡 name 的值顯示在畫面上","定義 CSS","建立新元件"], a:1, why:"雙大括號是插值，把值放進畫面。"},
    {q:"`<style scoped>` 的 scoped 代表？", o:["CSS 只影響這個元件","CSS 影響整個網站","CSS 不會生效","只在手機生效"], a:0, why:"scoped 把樣式限制在元件裡。"}
  ],
  cards:[
    {k:"SFC 單檔元件", m:"一個 .vue 檔就是一個元件"},
    {k:"<template>", m:"元件的畫面"},
    {k:"<script setup>", m:"元件的資料和邏輯"},
    {k:"{{ }} 插值", m:"把 script 裡的值放進畫面"}
  ]
};

LESSONS.v2 = {
  intro:"template 裡可以用幾個特別的屬性（指令），讓畫面跟著資料變：重複畫、條件顯示、綁定屬性、監聽點擊。",
  blocks:[
    {head:["寫法","意思"], rows:[
      ["`v-for=\"item in list\"`","把陣列裡的每一項畫出來"],
      ["`:key=\"item\"`","給每一項一個獨一無二的名牌，搭配 v-for 一定要寫"],
      ["`v-if=\"條件\"` / `v-else`","條件成立才顯示 / 否則顯示這個"],
      ["`:屬性=\"值\"`","綁定屬性，例如 `:disabled=\"isLoading\"`（`:` 是 `v-bind:` 的縮寫）"],
      ["`@click=\"函式\"`","監聽點擊（`@` 是 `v-on:` 的縮寫）"]
    ]},
    {code:"<template>\n  <ul v-if=\"skills.length\">\n    <li v-for=\"s in skills\" :key=\"s\">{{ s }}</li>\n  </ul>\n  <p v-else>還沒有技能</p>\n</template>\n\n<script setup>\nconst skills = ['HTML', 'CSS', 'Tailwind']\n</script>", pv:true, vue:true},
    {h:"會變的資料：ref"},
    {p:"如果資料會改變，而且畫面要跟著更新，就用 `ref` 包起來。在 script 裡讀寫要加 `.value`，在 template 裡不用。"},
    {code:"<template>\n  <button @click=\"count++\">按了 {{ count }} 次</button>\n</template>\n\n<script setup>\nimport { ref } from 'vue'\nconst count = ref(0)\n</script>", pv:true, vue:true},
    {tip:"DS 元件裡最常看到的是 `:class`（依照 props 換 class）、`:disabled` 和 `v-if`。看到冒號開頭的屬性，就知道它的值是 JavaScript，不是普通文字。"}
  ],
  tr:{vue:true, code:"<template>\n  <ul>\n    <li v-for=\"s in skills\" :key=\"s\">{{ s }}</li>\n  </ul>\n  <button @click=\"skills.push('Vue')\">加一個技能</button>\n</template>\n\n<script setup>\nimport { ref } from 'vue'\nconst skills = ref(['HTML', 'CSS'])\n</script>", note:"按按看預覽裡的按鈕。再試試把 `skills` 改成空陣列 `[]`，並加上 `v-if` / `v-else` 顯示「還沒有技能」。"},
  quiz:[
    {q:"想把陣列裡的每一項都畫成 `<li>`，要用？", o:["`v-if`","`v-for`","`@click`","`{{ }}`"], a:1, why:"v-for 會對每一項重複畫一次。"},
    {q:"`:disabled=\"isLoading\"` 前面的冒號代表？", o:["註解","值是 JavaScript，不是普通文字","CSS 選擇器","這是錯字"], a:1, why:"`:` 是 v-bind 的縮寫，綁定一個 JavaScript 的值。"},
    {q:"`@click` 是什麼的縮寫？", o:["`v-on:click`","`v-bind:click`","`v-if:click`","`onclick()`"], a:0, why:"@ 是 v-on，用來監聽事件。"},
    {q:"`ref(0)` 的值，在 script 裡要怎麼讀？", o:["`count`","`count.value`","`{{ count }}`","`ref.count`"], a:1, why:"script 裡要加 .value；template 會自動幫你拆開。"}
  ],
  cards:[
    {k:"v-for + :key", m:"把陣列畫成清單，每一項要有名牌"},
    {k:"v-if / v-else", m:"條件顯示"},
    {k:": 和 @", m:":屬性 綁定值；@事件 監聽事件"},
    {k:"ref", m:"會變的資料，script 裡用 .value 讀寫"}
  ]
};

LESSONS.v3 = {
  intro:"props 是元件的「輸入」：外面傳什麼進來，元件就顯示什麼。它就是 Figma 元件右邊的 Properties。",
  blocks:[
    {p:"在 Figma 裡，一個 Button 元件可以設定「文字」「圖示要不要顯示」「是否停用」。在 Vue 裡，這些設定就是 **props**。"},
    {code:"<template>\n  <span class=\"tag\" :class=\"color\">{{ label }}</span>\n</template>\n\n<script setup>\ndefineProps({\n  label: String,\n  color: { type: String, default: 'teal' }\n})\n</script>\n\n<style scoped>\n.tag { display: inline-block; padding: 2px 10px; border-radius: 999px; color: white; }\n.teal { background: #0c7c71; }\n.red { background: #dc2626; }\n</style>", pv:true, vue:true, props:{label:"新品"}},
    {p:"用的時候，就像寫 HTML 屬性一樣把值傳進去："},
    {code:"<Tag label=\"新品\" />\n<Tag label=\"特價\" color=\"red\" />"},
    {head:["Figma Component Properties","Vue props"], rows:[
      ["Text property「Label」","`label: String`"],
      ["Boolean property「Disabled」","`disabled: Boolean`"],
      ["Variant property「Color = teal / red」","`color: { type: String, default: 'teal' }`"],
      ["預設值","`default: ...`"]
    ]},
    {tip:"props 是 **單向** 的：外面傳進來，元件只能讀，不能自己改。想通知外面「有事發生了」，要用下一課的 emit。"}
  ],
  tr:{vue:true, code:"<template>\n  <span class=\"tag\" :class=\"color\">{{ label }}</span>\n</template>\n\n<script setup>\ndefineProps({\n  label: { type: String, default: '標籤' },\n  color: { type: String, default: 'teal' }\n})\n</script>\n\n<style scoped>\n.tag { display: inline-block; padding: 2px 10px; border-radius: 999px; color: white; }\n.teal { background: #0c7c71; }\n.red { background: #dc2626; }\n</style>", note:"這裡沒有從外面傳 props，所以顯示的是預設值。把 label 的 default 改成別的字，或把 color 的 default 改成 `'red'` 看看。"},
  quiz:[
    {q:"props 最接近 Figma 的什麼？", o:["圖層名稱","Component Properties","Auto Layout","匯出設定"], a:1, why:"都是元件對外開放、可以調整的設定。"},
    {q:"`color: { type: String, default: 'teal' }` 裡的 default 是？", o:["必填","沒有傳值時用的預設值","最大值","顏色的名字"], a:1, why:"外面沒傳 color 時，就用 teal。"},
    {q:"元件可以自己修改 props 的值嗎？", o:["可以，隨便改","不行，props 只能讀；要通知外面請用 emit","只有數字可以","只能改一次"], a:1, why:"props 是單向的，從外面流進來。"}
  ],
  cards:[
    {k:"props", m:"元件的輸入，對應 Figma 的 Component Properties"},
    {k:"defineProps", m:"在 <script setup> 宣告元件有哪些 props"},
    {k:"default", m:"外面沒傳值時的預設值"}
  ]
};

LESSONS.v4 = {
  intro:"emit 是元件的「輸出」：元件發生了什麼事，用 emit 通知外面，由外面決定要做什麼。",
  blocks:[
    {p:"按鈕元件本身不知道被點了要做什麼，是送出表單？還是關掉視窗？所以它只負責 **發出通知**：「我被點了！」外面收到通知，再決定接下來的事。"},
    {code:"<template>\n  <button class=\"btn\" @click=\"emit('press', label)\">{{ label }}</button>\n</template>\n\n<script setup>\nconst props = defineProps({ label: { type: String, default: '送出' } })\nconst emit = defineEmits(['press'])\n</script>\n\n<style scoped>\n.btn { background: #0c7c71; color: white; border: 0; padding: 8px 16px; border-radius: 6px; }\n</style>", pv:true, vue:true},
    {p:"外面用 `@事件名稱` 接收："},
    {code:"<MyButton label=\"送出\" @press=\"handleSubmit\" />"},
    {head:["寫法","意思"], rows:[
      ["`defineEmits(['press'])`","宣告這個元件會發出 press 事件"],
      ["`emit('press', label)`","發出 press 事件，並附上資料"],
      ["`@press=\"handleSubmit\"`","外面收到 press 時，執行 handleSubmit"]
    ]},
    {tip:"記法：**props 往下傳、emit 往上報**。資料從外面流進元件（props），事件從元件流回外面（emit）。"}
  ],
  tr:{vue:true, code:"<template>\n  <button class=\"btn\" @click=\"emit('press', label)\">{{ label }}</button>\n</template>\n\n<script setup>\nconst props = defineProps({ label: { type: String, default: '送出' } })\nconst emit = defineEmits(['press'])\n</script>\n\n<style scoped>\n.btn { background: #0c7c71; color: white; border: 0; padding: 8px 16px; border-radius: 6px; }\n</style>", note:"這裡看不到外面收到通知的樣子，到練功場就會顯示：每按一次按鈕，檢查器都會記下收到的事件。"},
  quiz:[
    {q:"emit 的用途是？", o:["從外面傳資料進元件","元件通知外面發生了什麼事","寫 CSS","重複畫清單"], a:1, why:"emit 往上報，props 往下傳。"},
    {q:"元件寫了 `emit('press')`，外面要怎麼接收？", o:["`:press`","`@press`","`v-press`","`{{ press }}`"], a:1, why:"用 @事件名稱 監聽。"},
    {q:"「props 往下傳、emit 往上報」，下面哪個正確？", o:["按鈕文字用 emit 傳進來","按鈕被點擊時用 emit 通知外面","props 可以通知外面","emit 只能用在表單"], a:1, why:"文字是 props，點擊通知是 emit。"}
  ],
  cards:[
    {k:"emit", m:"元件的輸出，通知外面發生了什麼事"},
    {k:"defineEmits", m:"宣告元件會發出哪些事件"},
    {k:"props ↓ emit ↑", m:"資料往下傳，事件往上報"}
  ]
};

LESSONS.v5 = {
  intro:"slot 是元件裡預留的「空位」，讓外面決定要放什麼內容。它就是 Figma 的 Instance swap。",
  blocks:[
    {p:"卡片的外框、圓角、陰影都一樣，但裡面放的東西每次都不同：有時是文字，有時是圖片加按鈕。與其為每種內容做一個新元件，不如在卡片裡 **留一個空位**，讓外面自己塞內容。這個空位就是 `<slot>`。"},
    {code:"<template>\n  <section class=\"card\">\n    <h3>{{ title }}</h3>\n    <slot>這裡還沒有內容</slot>\n  </section>\n</template>\n\n<script setup>\ndefineProps({ title: String })\n</script>\n\n<style scoped>\n.card { border: 1px solid #d1d5db; border-radius: 8px; padding: 16px; }\n</style>", pv:true, vue:true, props:{title:"沒有傳內容的卡片"}},
    {p:"用的時候，開始標籤和結束標籤中間的內容，就會被放進 slot："},
    {code:"<Card title=\"本週任務\">\n  <p>完成 3 個練功場</p>\n  <button>開始</button>\n</Card>"},
    {head:["寫法","意思"], rows:[
      ["`<slot />`","預留一個空位"],
      ["`<slot>預設內容</slot>`","外面沒傳內容時，顯示預設內容"],
      ["`<slot name=\"footer\" />`","有名字的空位，一個元件可以有好幾個"]
    ]},
    {head:["Figma","Vue"], rows:[
      ["Instance swap property（換掉元件裡的某個子元件）","slot"],
      ["Button 裡的文字","常常也是 slot：`<DsButton>儲存</DsButton>`"]
    ]},
    {tip:"公司 DS 的 Button 文字通常是用 slot 傳的，不是用 label prop。打開元件找 `<slot`，就知道哪些地方可以塞內容。"}
  ],
  tr:{vue:true, code:"<template>\n  <section class=\"card\">\n    <h3>{{ title }}</h3>\n    <slot>這裡還沒有內容</slot>\n  </section>\n</template>\n\n<script setup>\ndefineProps({ title: { type: String, default: '我的卡片' } })\n</script>\n\n<style scoped>\n.card { border: 1px solid #d1d5db; border-radius: 8px; padding: 16px; }\n</style>", note:"這裡沒有從外面傳內容，所以顯示 slot 的預設內容。試試把預設內容改成別的字，或再加一個 `<slot name=\"footer\">頁尾</slot>`。"},
  quiz:[
    {q:"slot 的用途是？", o:["傳數字給元件","在元件裡預留空位，讓外面放內容","發出事件","定義顏色"], a:1, why:"slot 是空位，內容由外面決定。"},
    {q:"`<slot>這裡還沒有內容</slot>` 裡的文字什麼時候會出現？", o:["永遠","外面沒有傳內容時","外面有傳內容時","滑鼠移上去時"], a:1, why:"那是預設內容，外面傳了就會被取代。"},
    {q:"slot 最接近 Figma 的什麼？", o:["Instance swap","Auto Layout","Variables","Prototype"], a:0, why:"都是讓使用的人換掉元件裡的某一塊內容。"}
  ],
  cards:[
    {k:"slot", m:"元件裡的空位，對應 Figma 的 Instance swap"},
    {k:"slot 預設內容", m:"外面沒傳內容時顯示"},
    {k:"具名 slot", m:"<slot name=\"footer\" />，一個元件可以有好幾個空位"}
  ]
};

LESSONS.v6 = {
  intro:"Figma 元件的 Variants（例如 Primary / Secondary、Small / Medium），在程式碼裡常用 CVA 這個小工具管理。",
  blocks:[
    {p:"一個按鈕可能有好幾種樣式：主要、次要、危險；大、中、小。如果用一堆 `v-if` 或 `:class` 判斷，很快就會亂掉。**CVA**（class-variance-authority）讓你把「哪一種 variant 用哪些 class」整理成一張表。"},
    {code:"<template>\n  <button :class=\"button({ variant, size })\"><slot>按鈕</slot></button>\n</template>\n\n<script setup>\nimport { cva } from 'class-variance-authority'\ndefineProps({\n  variant: { type: String, default: 'primary' },\n  size: { type: String, default: 'md' }\n})\nconst button = cva('rounded-md font-medium', {\n  variants: {\n    variant: {\n      primary: 'bg-primary text-on-primary',\n      secondary: 'bg-surface-muted text-text border border-border'\n    },\n    size: {\n      sm: 'px-3 py-1 text-sm',\n      md: 'px-4 py-2'\n    }\n  }\n})\n</script>", pv:true, vue:true, tw:true, tokens:true},
    {p:"讀法：`cva(基本 class, { variants })`。基本 class 每一種都會有；`variants` 裡面，每個 key 是一個 variant 屬性，每個值對應一組 class。呼叫 `button({ variant: 'secondary', size: 'sm' })`，就會得到合併好的 class 字串。"},
    {head:["Figma","程式碼"], rows:[
      ["Variant property「Type」","`variants.variant`"],
      ["Type = Primary","`primary: 'bg-primary text-on-primary'`"],
      ["Variant property「Size」","`variants.size`"],
      ["Variant 的預設值","props 的 `default`（或 cva 的 `defaultVariants`）"]
    ]},
    {tip:"在公司 DS 加一個新 variant（例如 danger），通常就是在 cva 的表裡加一行，再補一個 story。這正是 DS 實戰的第 4 個任務。"}
  ],
  tr:{vue:true, tw:true, tokens:true, code:"<template>\n  <div class=\"flex gap-2\">\n    <button :class=\"button({ variant: 'primary' })\">主要</button>\n    <button :class=\"button({ variant: 'secondary' })\">次要</button>\n  </div>\n</template>\n\n<script setup>\nimport { cva } from 'class-variance-authority'\nconst button = cva('px-4 py-2 rounded-md font-medium', {\n  variants: {\n    variant: {\n      primary: 'bg-primary text-on-primary',\n      secondary: 'bg-surface-muted text-text border border-border'\n    }\n  }\n})\n</script>", note:"試著在 variants 裡加一行 `danger: 'bg-danger text-on-danger'`，再加一顆 `button({ variant: 'danger' })` 的按鈕。"},
  quiz:[
    {q:"CVA 主要用來管理什麼？", o:["API 請求","元件不同 variant 對應的 class","路由","測試"], a:1, why:"把每種 variant 該用哪些 class 整理成表。"},
    {q:"`cva('rounded-md', { variants: {...} })` 的 `'rounded-md'` 是？", o:["只有 primary 才有","每一種 variant 都會有的基本 class","預設 variant 的名字","錯誤寫法"], a:1, why:"第一個參數是基本 class。"},
    {q:"Figma 的 Variant property「Size = Small」，對應到？", o:["`variants.size.sm`","`<slot>`","`emit('size')`","`@theme`"], a:0, why:"Variant property 對應 cva 的一個 variant key。"}
  ],
  cards:[
    {k:"CVA", m:"把 variant 對應的 class 整理成表的小工具"},
    {k:"cva(基本, { variants })", m:"基本 class + 每種 variant 的 class"},
    {k:"Variants ↔ cva", m:"Figma 的 Variant property 就是 cva 的一個 variant"}
  ]
};
