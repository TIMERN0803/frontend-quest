/* 在載入樣式前套用裝置偏好，主題獨立於學習存檔。 */
(function(){
  "use strict";
  var key = "codeding-theme";
  var system = window.matchMedia("(prefers-color-scheme: dark)");
  var root = document.documentElement;
  var chrome = document.querySelector('meta[name="theme-color"]');
  function read(){
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function apply(value){
    var mode = value === "dark" || value === "light" ? value : "system";
    var dark = mode === "system" ? system.matches : mode === "dark";
    root.dataset.appearance = mode;
    root.dataset.theme = dark ? "dark" : "light";
    chrome.content = dark ? "#141315" : "#ffffff";
    document.querySelectorAll("[data-appearance-choice]").forEach(function(btn){
      btn.setAttribute("aria-pressed", String(btn.dataset.appearanceChoice === mode));
    });
  }
  function refresh(){ apply(root.dataset.appearance); }
  apply(read());
  document.addEventListener("DOMContentLoaded", refresh);
  if (system.addEventListener) system.addEventListener("change", refresh);
  else system.addListener(refresh);
  window.addEventListener("storage", function(event){
    if (event.key === key || event.key === null) apply(read());
  });
  document.addEventListener("click", function(event){
    var choice = event.target.closest("[data-appearance-choice]");
    if (!choice) return;
    apply(choice.dataset.appearanceChoice);
    try { localStorage.setItem(key, root.dataset.appearance); }
    catch (e) { toast("此瀏覽器無法儲存外觀設定，本次仍可使用"); }
  });
})();
