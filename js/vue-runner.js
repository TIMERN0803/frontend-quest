/* Vue 執行器：讓程式實作可以直接跑 Vue 單檔元件（.vue），而且用的是跟公司一樣的
   Composition API + <script setup> 寫法。Vue 和 .vue 的編譯器只有在打開 Vue 題目時才下載。
   另外內建：
   - 迷你 cva（跟 class-variance-authority 的用法一樣）
   - 練習用的 Mini DS：幾個元件（Button、Card、Input、Badge、TextInput、FilterBar）和 token，模擬公司的設計系統 */
"use strict";

var VUE_SRC = "https://cdn.jsdelivr.net/npm/vue@3.5.45/dist/vue.global.prod.js";
var SFC_SRC = "https://cdn.jsdelivr.net/npm/vue3-sfc-loader@0.9.5/dist/vue3-sfc-loader.js";
var vueReady = null;
function loadScript(src){
  return new Promise(function(ok, fail){
    var s = document.createElement("script"); s.src = src; s.async = true;
    s.onload = function(){ ok(); }; s.onerror = function(){ fail(new Error("載入失敗：" + src)); };
    document.head.appendChild(s);
  });
}
function loadVue(){
  if (!vueReady){
    vueReady = (window.Vue ? Promise.resolve() : loadScript(VUE_SRC))
      .then(function(){ return window["vue3-sfc-loader"] ? null : loadScript(SFC_SRC); })
      .catch(function(e){ vueReady = null; throw e; });
  }
  return vueReady;
}

/* 跟 class-variance-authority 一樣的用法：cva(基本 class, { variants, defaultVariants, compoundVariants }) */
function miniCva(base, config){
  config = config || {};
  return function(props){
    props = props || {};
    var out = [base], v = config.variants || {}, dv = config.defaultVariants || {}, pick = {};
    Object.keys(v).forEach(function(k){
      var val = props[k] !== undefined && props[k] !== null ? props[k] : dv[k];
      pick[k] = val;
      if (val !== undefined && v[k][String(val)]) out.push(v[k][String(val)]);
    });
    (config.compoundVariants || []).forEach(function(cv){
      var hit = Object.keys(cv).every(function(k){ return k === "class" || k === "className" || pick[k] === cv[k]; });
      if (hit) out.push(cv["class"] || cv.className);
    });
    if (props["class"]) out.push(props["class"]);
    return out.filter(Boolean).join(" ");
  };
}

/* ---------- 練習用 Mini DS：token 和元件 ---------- */
var DS_TOKENS = ":host{--color-primary:#0c7c71;--color-on-primary:#ffffff;--color-surface:#ffffff;--color-surface-muted:#f1f5f9;--color-text:#1f2937;--color-text-muted:#64748b;--color-border:#d1d5db;--color-danger:#dc2626;--color-on-danger:#ffffff}";
var DS_FILES = {
  "/ds/DsButton.vue":
    "<template>\n  <button :class=\"button({ variant, size })\" :disabled=\"disabled\" @click=\"emit('click')\">\n    <slot>按鈕</slot>\n  </button>\n</template>\n\n<script setup>\nimport { cva } from 'class-variance-authority'\nconst props = defineProps({\n  variant: { type: String, default: 'primary' },\n  size: { type: String, default: 'md' },\n  disabled: Boolean\n})\nconst emit = defineEmits(['click'])\nconst button = cva('inline-flex items-center justify-center rounded-md font-medium disabled:opacity-50', {\n  variants: {\n    variant: {\n      primary: 'bg-primary text-on-primary',\n      secondary: 'bg-surface-muted text-text border border-border'\n    },\n    size: { sm: 'px-3 py-1 text-sm', md: 'px-4 py-2' }\n  }\n})\n</script>\n",
  "/ds/DsCard.vue":
    "<template>\n  <section class=\"rounded-lg border border-border bg-surface p-4 flex flex-col gap-2\">\n    <h3 v-if=\"title\" class=\"text-lg font-bold text-text\">{{ title }}</h3>\n    <slot />\n  </section>\n</template>\n\n<script setup>\ndefineProps({ title: String })\n</script>\n",
  "/ds/DsInput.vue":
    "<template>\n  <label class=\"flex flex-col gap-1 text-sm text-text\">\n    {{ label }}\n    <input class=\"rounded-md border border-border px-3 py-2\" :placeholder=\"placeholder\" />\n  </label>\n</template>\n\n<script setup>\ndefineProps({ label: String, placeholder: String })\n</script>\n",
  "/ds/DsBadge.vue":
    "<template>\n  <span class=\"inline-block rounded-full px-2 text-xs font-medium bg-surface-muted text-text-muted\"><slot /></span>\n</template>\n\n<script setup>\n</script>\n",
  "/ds/DsTextInput.vue":
    "<template>\n  <label class=\"flex flex-col gap-1 text-sm text-text\">\n    <span class=\"font-medium\">{{ label }}</span>\n    <input\n      :id=\"id\"\n      class=\"rounded-md border border-border bg-surface aria-[invalid=true]:border-danger disabled:opacity-50\"\n      :class=\"size === 'sm' ? 'px-2 py-1 text-xs' : 'px-3 py-2'\"\n      :value=\"modelValue\"\n      :placeholder=\"placeholder\"\n      :disabled=\"disabled\"\n      :aria-invalid=\"invalid ? 'true' : undefined\"\n      :aria-describedby=\"helperText ? id + '-help' : undefined\"\n      @input=\"emit('update:modelValue', $event.target.value)\"\n    />\n    <span v-if=\"helperText\" :id=\"id + '-help'\" class=\"text-xs\" :class=\"invalid ? 'text-danger' : 'text-text-muted'\">{{ helperText }}</span>\n  </label>\n</template>\n\n<script setup>\nimport { useId } from 'vue'\ndefineProps({\n  modelValue: { type: String, default: '' },\n  label: { type: String, required: true },\n  placeholder: String,\n  size: { type: String, default: 'md' },   // 只能是 'sm' 或 'md'\n  invalid: Boolean,                         // 錯誤狀態：紅框，說明文字變紅\n  disabled: Boolean,\n  helperText: String                        // 輸入框下面的說明文字\n})\nconst emit = defineEmits(['update:modelValue'])\nconst id = useId()\n</script>\n",
  "/ds/DsFilterBar.vue":
    "<template>\n  <div role=\"search\" class=\"flex items-end gap-2 rounded-lg border border-border bg-surface p-3\">\n    <DsTextInput v-model=\"query\" label=\"搜尋任務\" size=\"sm\" placeholder=\"輸入關鍵字\" />\n    <button type=\"button\" aria-label=\"清除搜尋\" class=\"px-2 py-1 text-text-muted\" @click=\"query = ''\">✕</button>\n    <div role=\"group\" aria-label=\"狀態篩選\" class=\"flex gap-1\">\n      <button\n        v-for=\"f in filters\" :key=\"f\" type=\"button\"\n        :data-state=\"f === active ? 'on' : 'off'\"\n        :aria-pressed=\"f === active\"\n        class=\"rounded-full border border-border px-3 py-1 text-sm data-[state=on]:bg-primary data-[state=on]:text-on-primary\"\n        @click=\"active = f\"\n      >{{ f }}</button>\n    </div>\n  </div>\n</template>\n\n<script setup>\nimport { ref } from 'vue'\nimport DsTextInput from './DsTextInput.vue'\nconst props = defineProps({ filters: { type: Array, default: () => ['全部', '進行中', '已完成'] } })\nconst query = ref('')\nconst active = ref(props.filters[0])\n</script>\n"
};

/* ---------- 編譯 ---------- */
var vueCompileCache = {};
function compileVue(files, entry){
  var key = entry + "\n" + JSON.stringify(files);
  if (vueCompileCache[key]) return vueCompileCache[key];
  var styles = [], logs = [];
  var p = loadVue().then(function(){
    var opts = {
      moduleCache: { vue: window.Vue, "class-variance-authority": { cva: miniCva } },
      getFile: function(path){
        var f = files[path] !== undefined ? files[path] : DS_FILES[path];
        if (f === undefined) return Promise.reject(new Error("找不到檔案：" + path));
        /* .js 檔（例如 stories）用 import / export，要用 ES module 的方式解析 */
        if (/\.(js|mjs)$/.test(path)) return { getContentData: function(){ return f; }, type: ".mjs" };
        return f;
      },
      addStyle: function(text){ styles.push(text); },
      log: function(type){ if (type === "error") logs.push(Array.prototype.slice.call(arguments, 1).join(" ")); }
    };
    return window["vue3-sfc-loader"].loadModule(entry, opts).then(function(mod){
      if (logs.length) throw new Error(logs[0]);
      return {mod: mod, styles: styles};
    });
  });
  p.catch(function(){ delete vueCompileCache[key]; });
  vueCompileCache[key] = p;
  return p;
}
function friendlyVueError(e){
  var m = String(e && e.message || e);
  if (/Element is missing end tag|Invalid end tag/i.test(m)) return "template 裡有標籤沒有關好：" + m;
  if (/is not defined/.test(m)) return "用到了沒有定義的名字（是不是忘了在 <script setup> 裡宣告，或拼錯字？）：" + m;
  if (/Unexpected token|SyntaxError/.test(m)) return "語法有錯，可能少了括號、逗號或引號：" + m;
  return m;
}

/* ---------- 掛載到一個 shadow root ---------- */
var VUE_BASE_CSS = ':host{display:block}.pv{all:initial;display:block;font-family:system-ui,-apple-system,"PingFang TC","Microsoft JhengHei",sans-serif;color:#1a1a1a;background:#fff;padding:14px 16px;line-height:1.5;font-size:16px;min-height:20px}.vue-err{color:#b91c1c;background:#fef2f2;border:2px solid #fecaca;padding:10px 12px;font-size:14px;white-space:pre-wrap}';
function vueMount(host, src, opts){
  opts = opts || {};
  var files = {}; files["/Comp.vue"] = src;
  Object.keys(opts.files || {}).forEach(function(k){ files[k] = opts.files[k]; });
  var root = host.shadowRoot || host.attachShadow({mode:"open"});
  if (host._vapp){ try { host._vapp.unmount(); } catch(e){} host._vapp = null; }
  if (host._vobs){ host._vobs.disconnect(); host._vobs = null; }
  var events = [];
  root.innerHTML = '<style>' + VUE_BASE_CSS + (opts.tokens ? DS_TOKENS : "") + '</style><div class="pv"><span style="color:#64748b">Vue 載入中…</span></div>';
  return compileVue(files, opts.entry || "/Comp.vue").then(function(res){
    var V = window.Vue, pv = root.querySelector(".pv");
    res.styles.forEach(function(t){ var s = document.createElement("style"); s.textContent = t; root.appendChild(s); });
    pv.innerHTML = "";
    var comp = res.mod && res.mod["default"] ? res.mod["default"] : res.mod;
    if (opts.story) return mountStories(V, pv, res.mod, root, opts, host);
    var props = {}, err = null;
    Object.keys(opts.props || {}).forEach(function(k){ props[k] = opts.props[k]; });
    var emits = comp.emits ? (Array.isArray(comp.emits) ? comp.emits : Object.keys(comp.emits)) : [];
    emits.forEach(function(name){
      var on = "on" + name.charAt(0).toUpperCase() + name.slice(1).replace(/[-:](\w)/g, function(a, c){ return c.toUpperCase(); });
      props[on] = function(){ events.push({name: name, args: Array.prototype.slice.call(arguments)}); };
    });
    var slots = {};
    Object.keys(opts.slots || {}).forEach(function(k){ var txt = opts.slots[k]; slots[k] = function(){ return txt; }; });
    var app = V.createApp({ render: function(){ return V.h(comp, props, opts.slots ? slots : undefined); } });
    app.config.errorHandler = function(e){ err = e; };
    app.config.warnHandler = function(){};
    app.mount(pv);
    host._vapp = app;
    return V.nextTick().then(function(){
      if (opts.tw){
        twInject(root, opts.width);
        host._vobs = new MutationObserver(function(){ twInject(root, opts.width); });
        host._vobs.observe(pv, {subtree:true, childList:true, attributes:true, attributeFilter:["class"]});
      }
      if (err) throw err;
      return {root: root, pv: pv, events: events, comp: comp, mod: res.mod};
    });
  }).catch(function(e){
    var pv = root.querySelector(".pv");
    if (pv) pv.innerHTML = '<div class="vue-err">' + esc(friendlyVueError(e)) + '</div>';
    return {root: root, pv: pv, events: events, error: e};
  });
}
/* Storybook 模擬：把 stories 檔案裡每個 story 用它的 args 畫出來 */
function mountStories(V, pv, mod, root, opts, host){
  var meta = mod["default"] || {}, names = Object.keys(mod).filter(function(k){ return k !== "default"; });
  var comp = meta.component;
  if (!comp) throw new Error("export default 裡要寫 component，告訴 Storybook 這些 story 是哪個元件的");
  var app = V.createApp({ render: function(){
    return V.h("div", {"class":"sb"}, names.map(function(n){
      var story = mod[n] || {}, args = Object.assign({}, meta.args || {}, story.args || {});
      var label = Object.assign({}, args).label;
      return V.h("div", {"class":"sb-story", "data-story": n}, [
        V.h("div", {"class":"sb-name"}, (meta.title || "Story") + " / " + n),
        V.h(comp, args, label !== undefined ? { "default": function(){ return label; } } : undefined)
      ]);
    }));
  }});
  app.config.warnHandler = function(){};
  app.mount(pv);
  host._vapp = app;
  var css = document.createElement("style");
  css.textContent = ".sb{display:flex;flex-direction:column;gap:14px}.sb-story{display:flex;flex-direction:column;gap:6px;align-items:flex-start;padding:10px;border:1px dashed #cbd5e1}.sb-name{font:12px ui-monospace,monospace;color:#64748b}";
  root.appendChild(css);
  return V.nextTick().then(function(){
    if (opts.tw) twInject(root, opts.width);
    return {root: root, pv: pv, events: [], mod: mod, stories: names};
  });
}

/* ---------- 給檢查用：在畫面外掛載一次，回傳方便測試的小工具 ---------- */
function vueTest(src, opts){
  var host = document.createElement("div");
  host.style.cssText = "position:absolute;left:-99999px;top:0;width:" + ((opts && opts.width) || 600) + "px;visibility:hidden";
  document.body.appendChild(host);
  return vueMount(host, src, opts).then(function(r){
    var api = {
      error: r.error, root: r.root, events: r.events, mod: r.mod, stories: r.stories,
      q: function(sel){ return r.root.querySelector(".pv " + sel) || r.root.querySelector(sel); },
      qa: function(sel){ return r.root.querySelectorAll(".pv " + sel); },
      text: function(){ return r.pv ? r.pv.textContent.trim() : ""; },
      style: function(sel, prop){ var el = api.q(sel); return el ? getComputedStyle(el)[prop] : ""; },
      click: function(sel){ var el = api.q(sel); if (el) el.click(); return window.Vue ? window.Vue.nextTick() : Promise.resolve(); },
      done: function(){ if (host._vapp){ try { host._vapp.unmount(); } catch(e){} } if (host._vobs) host._vobs.disconnect(); host.remove(); }
    };
    return api;
  });
}
