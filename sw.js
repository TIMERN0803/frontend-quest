/* 離線快取（PWA）：自己的檔案網路優先，訊號差超過 1.5 秒就先用快取；沒網路時用快取。
   字型、Vue（jsDelivr）與 Firebase 程式庫放獨立快取，先用快取、背景更新。
   改了檔案要上線時，把 VERSION 加 1，手機上的 App 才會換新版。
   加了新的 js 檔或 img/ 裡的圖，也要加進 CORE（tests/verify.cjs 會檢查）。 */
const VERSION = "fq-v60";
const LIB = "fq-lib";
const isLib = (u) => /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname) || u.hostname === "cdn.jsdelivr.net" || (u.hostname === "www.gstatic.com" && u.pathname.startsWith("/firebasejs/"));
const CORE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./css/bit.css",
  "./js/theme.js",
  "./img/codeding.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./favicon.ico",
  "./favicon-96.png",
  "./apple-touch-icon.png",
  "./favicon.png",
  "./img/badge_check.png",
  "./img/badge_code.png",
  "./img/badge_star.png",
  "./img/medal_first.png",
  "./img/medal_s3.png",
  "./img/medal_s7.png",
  "./img/medal_boss1.png",
  "./img/medal_push.png",
  "./img/medal_pr1.png",
  "./img/medal_mini.png",
  "./img/medal_xp500.png",
  "./img/medal_tw.png",
  "./img/medal_xp2000.png",
  "./img/medal_vue.png",
  "./img/medal_quiz1.png",
  "./img/medal_cards20.png",
  "./img/medal_chest1.png",
  "./img/medal_grad.png",
  "./img/medal_mem1.png",
  "./img/medal_mem7.png",
  "./img/medal_trial1.png",
  "./img/medal_abyss3.png",
  "./img/medal_note5.png",
  "./img/medal_lv4.png",
  "./img/celebrate.png",
  "./img/chest.png",
  "./img/chest_open.png",
  "./img/yes.png",
  "./img/flame.png",
  "./img/xp.png",
  "./img/hero.png",
  "./img/coding.png",
  "./img/explorer.png",
  "./img/nav_knowledge.svg",
  "./img/nav_learn.svg",
  "./img/nav_map.svg",
  "./img/nav_progress.svg",
  "./img/nav_schedule.svg",
  "./img/rest.png",
  "./img/retry.png",
  "./img/streak.png",
  "./img/welcome.png",
  "./img/world1.png",
  "./img/world2.png",
  "./img/world3.png",
  "./img/world4.png",
  "./img/world5.png",
  "./img/world6.png",
  "./img/world7.png",
  "./js/curriculum.js",
  "./js/plan.js",
  "./js/fq2-map.js",
  "./js/lessons.js",
  "./js/lessons-lv2.js",
  "./js/lessons-lv3.js",
  "./js/lessons-lv4.js",
  "./js/lessons-lv5.js",
  "./js/lessons-v2.js",
  "./js/memory-bank.js",
  "./js/memory-core.js",
  "./js/daily-core.js",
  "./js/coach-core.js",
  "./js/fq2-state.js",
  "./js/fq2-sched.js",
  "./js/fq2-flow.js",
  "./js/flow.js",
  "./js/try-goals.js",
  "./js/world.js",
  "./js/state.js",
  "./js/bit.js",
  "./js/ui.js",
  "./js/tailwind-lite.js",
  "./js/vue-runner.js",
  "./js/lesson.js",
  "./js/guide.js",
  "./js/guides-lv0.js",
  "./js/guides-lv1.js",
  "./js/guides-lv2.js",
  "./js/guides-lv3.js",
  "./js/guides-lv4.js",
  "./js/guides-lv5.js",
  "./js/guides-lv6.js",
  "./js/guides-lv7.js",
  "./js/workbench.js",
  "./js/exercises-lv2.js",
  "./js/exercises-lv3.js",
  "./js/exercises-lv4.js",
  "./js/exercises-lv5.js",
  "./js/exercises-v2.js",
  "./js/company.js",
  "./js/memory.js",
  "./js/gpt-plan.js",
  "./js/calendar.js",
  "./js/coach.js",
  "./js/audio.js",
  "./js/cloud-firebase.js",
  "./js/main.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("fq-") && k !== VERSION && k !== LIB).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    const net = fetch(req, { cache: "no-cache" }).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    });
    e.waitUntil(net.then(() => {}, () => {}));
    e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (!hit) return net.catch(() => caches.match("./index.html"));
      const slow = new Promise((r) => setTimeout(() => r(hit), 1500));
      return Promise.race([net.then((res) => (res.ok ? res : hit), () => hit), slow]);
    }));
    return;
  }
  if (isLib(url)) {
    e.respondWith(
      caches.open(LIB).then((c) => c.match(req).then((hit) => {
        const net = fetch(req).then((res) => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || net;
      }))
    );
  }
  /* 其他（Firestore 連線）交給頁面自己處理 */
});
