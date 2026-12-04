/* 一步步學：在瀏覽器裡把每一套 guide 從第一步走到最後一步。
   - 每個關卡（STAGES 裡的任務）都要有一套 guide
   - 選擇題：選正確答案後才能下一步
   - 試試看（play）：每個選項都按過才能下一步
   - 寫寫看（code）：起始內容不能直接過關，填入 answer 後要過關
   - 終端機（term）：照 answer 一行一行輸入後要過關
   由 tests/verify.cjs 呼叫：page.evaluate(module.exports) */
module.exports = async function(){
  var out = [], wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
  var nextOn = function(){ var b = document.getElementById("g-next"); return !!b && !b.disabled; };
  var until = async function(fn, ms){ var t = 0; while (t < ms){ if (fn()) return true; await wait(100); t += 100; } return fn(); };
  var quests = [];
  STAGES.forEach(function(S){ S.quests.forEach(function(q){ quests.push(q.id); }); });
  var missing = quests.filter(function(id){ return !GUIDES[id]; });
  out.push([missing.length === 0, "每個關卡都有一步步學（" + quests.length + " 個關卡）" + (missing.length ? "，缺：" + missing.join(" ") : "")]);
  var ids = Object.keys(GUIDES);
  for (var gi = 0; gi < ids.length; gi++){
    var id = ids[gi], G = GUIDES[id], problems = [];
    openGuide(id);
    for (var i = 0; i < G.steps.length; i++){
      var s = G.steps[i], where = "第 " + (i + 1) + " 步「" + s.t + "」";
      if (guideStep !== i){ problems.push(where + "：沒有走到這一步"); break; }
      if (s.kind === "read"){
        if (!nextOn()) problems.push(where + "：閱讀步驟不能下一步");
      } else if (s.kind === "predict"){
        if (nextOn()) problems.push(where + "：還沒作答就能下一步");
        var wrong = (s.a + 1) % s.o.length;
        document.querySelector('[data-act="guide-pick"][data-i="' + wrong + '"]').click();
        if (nextOn()) problems.push(where + "：選錯也能下一步");
        document.querySelector('[data-act="guide-pick"][data-i="' + s.a + '"]').click();
        if (!(await until(nextOn, 3000))) problems.push(where + "：選對了還不能下一步");
      } else if (s.kind === "play"){
        for (var oi = 0; oi < s.options.length; oi++){
          document.querySelector('[data-act="guide-play"][data-i="' + oi + '"]').click();
          if (oi < s.options.length - 1 && nextOn()) problems.push(where + "：還沒試完就能下一步");
        }
        if (!nextOn()) problems.push(where + "：全部試過還不能下一步");
      } else if (s.kind === "code"){
        var ta = document.getElementById("g-code");
        updateCode(); await wait(s.vue ? 2500 : 300);
        if (nextOn()) problems.push(where + "：起始內容直接過關");
        ta.value = s.answer; updateCode();
        if (!(await until(nextOn, s.vue ? 15000 : 3000))) problems.push(where + "：answer 沒有過關");
      } else if (s.kind === "term"){
        s.answer.split("\n").forEach(function(l){ termRun(guideTerm, l); });
        renderGuideTerm();
        if (!nextOn()) problems.push(where + "：照 answer 輸入後沒有過關");
      } else if (s.kind === "lab"){
        var inp = document.getElementById("guide-sel"); inp.value = s.answer; updateLab();
        if (!nextOn()) problems.push(where + "：答案沒有過關");
      }
      if (problems.length) break;
      if (i < G.steps.length - 1){ document.getElementById("g-next").click(); await wait(30); }
    }
    closeGuide();
    out.push([problems.length === 0, id + "「" + G.title + "」" + G.steps.length + " 步" + (problems.length ? "：" + problems.join("；") : " 全部走得完")]);
  }
  return out;
};
