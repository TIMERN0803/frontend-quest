/* 測試用：在獨立的 vm 裡載入「不碰畫面」的核心檔案（課程、計畫、記憶殿堂、雙軌排程、AI 教練規則、2.0 對照、存檔），
   用假的 localStorage，不開瀏覽器、不連網路。
   source：
     "work"      目前工作目錄的檔案
     "base"      改版前的基準版本（git 的 BASE_COMMIT），用來模擬「還沒更新的舊版網站」；找不到 git 或該 commit 時回傳 null
   用法：const core = loadCore({source:"work", ls:{"frontend-quest-log-v1": "..."}});  core.ctx 就是全域 */
const vm = require("vm"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const BASE_COMMIT = "4def261491672368e4101b4c922151b8e81c1172";   // Gate 0 盤點時的 main（改版前）
const LESSON_FILES = ["lessons.js", "lessons-lv2.js", "lessons-lv3.js", "lessons-lv4.js", "lessons-lv5.js", "lessons-v2.js"];
const ORDER = ["curriculum.js", "plan.js", "fq2-map.js"].concat(LESSON_FILES, ["memory-core.js", "daily-core.js", "coach-core.js", "fq2-state.js", "fq2-sched.js", "fq2-flow.js", "state.js"]);

function readWork(f){ const p = path.join(ROOT, "js", f); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null; }
let baseOk = null;
function readBase(f){
  if (baseOk === false) return null;
  try { const s = execFileSync("git", ["-C", ROOT, "show", BASE_COMMIT + ":js/" + f], {encoding:"utf8", stdio:["ignore", "pipe", "ignore"], maxBuffer:1 << 26}); baseOk = true; return s; }
  catch (e){
    if (baseOk === null){
      try { execFileSync("git", ["-C", ROOT, "cat-file", "-e", BASE_COMMIT + "^{commit}"], {stdio:"ignore"}); baseOk = true; } catch (e2){ baseOk = false; }
    }
    return null;   // 基準版本沒有這個檔案（例如 fq2-*.js）
  }
}
function fakeStorage(seed, opt){
  const m = new Map(Object.entries(seed || {}));
  const broken = opt && opt.broken;
  const api = {
    getItem(k){ if (broken) throw new Error("storage disabled"); return m.has(k) ? m.get(k) : null; },
    setItem(k, v){ if (broken) throw new Error("storage disabled"); m.set(k, String(v)); },
    removeItem(k){ if (broken) throw new Error("storage disabled"); m.delete(k); },
    _map: m
  };
  return api;
}
function loadCore(opt){
  opt = opt || {};
  const source = opt.source || "work";
  const read = source === "base" ? readBase : readWork;
  if (source === "base" && read("state.js") === null) return null;
  const ls = fakeStorage(opt.ls, opt);
  const ctx = {console, localStorage:ls, Blob:function(a){ this.size = Buffer.byteLength(String((a || [])[0] || "")); }, Date, JSON, Math, crypto:require("crypto").webcrypto};
  ctx.window = ctx; ctx.self = ctx;
  vm.createContext(ctx);
  ORDER.forEach(f => { const src = read(f); if (src !== null) vm.runInContext(src, ctx, {filename:(source === "base" ? "base:" : "") + f}); });
  /* stats() 用到的數值定義在畫面檔裡（ui.js、guide.js），從原始碼讀出來，不載入畫面 */
  const num = (f, re) => { const s = read(f) || readWork(f); const m = s && s.match(re); return m ? +m[1] : NaN; };
  ctx.CHEST_XP = num("ui.js", /var CHEST_XP = (\d+)/);
  ctx.GUIDE_XP = num("guide.js", /var GUIDE_XP = (\d+)/);
  vm.runInContext("this.__get = function(){ return st; }; this.__set = function(x){ st = x; };", ctx);
  return {ctx, ls, source, get st(){ return ctx.__get(); }, set st(x){ ctx.__set(x); }, run(code){ return vm.runInContext(code, ctx); }};
}
function clone(x){ return JSON.parse(JSON.stringify(x)); }
module.exports = {loadCore, clone, BASE_COMMIT, ROOT};
