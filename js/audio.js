/* 聲音：8-bit 音效，以及會隨畫面切換的原創背景音樂（全部用 Web Audio 即時合成）。 */
"use strict";

/* ---------- 8-bit sound (off by default) ---------- */
/* 音效：沒設定過的人（soundAsked 為 false）第一次答題時問一次要不要開。震動跟著音效開關。 */
var soundOn = false, soundAsked = false, actx = null;
try { var sv = localStorage.getItem("frontend-quest-sound"); soundOn = sv === "on"; soundAsked = sv === "on" || sv === "off"; } catch(e){}
function setSound(on){
  soundOn = !!on; soundAsked = true;
  try { localStorage.setItem("frontend-quest-sound", soundOn ? "on" : "off"); } catch(err){}
  renderSoundBtn();
}
function soundAskHTML(){
  if (soundAsked) return "";
  return '<span class="sound-ask">要開啟答題音效和震動嗎？<button class="btn ghost small" data-act="sound-set" data-v="on">開啟</button><button class="btn ghost small" data-act="sound-set" data-v="off">先不用</button></span>';
}
/* 答題回饋用柔和的三角波；任務、寶箱、通關保留 8-bit 方波 */
var SFX = {quest:[523,659,784], correct:[660,880], combo:[660,880,1175], wrong:[247,196], boss:[523,659,784,1047,784,1047], mini:[440,660], open:[392]};
var SFX_SOFT = {correct:1, combo:1, wrong:1};
function sfx(kind){
  if (!soundOn) return;
  var seq = SFX[kind];
  if (!seq) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    var t = actx.currentTime, soft = SFX_SOFT[kind], step = soft ? 0.09 : 0.085, len = soft ? 0.22 : 0.12, vol = soft ? 0.12 : 0.05;
    seq.forEach(function(f, i){
      var o = actx.createOscillator(), gn = actx.createGain();
      o.type = soft ? "triangle" : "square"; o.frequency.value = f;
      gn.gain.setValueAtTime(vol, t+i*step); gn.gain.exponentialRampToValueAtTime(0.0008, t+i*step+len);
      o.connect(gn); gn.connect(actx.destination); o.start(t+i*step); o.stop(t+i*step+len+0.01);
    });
  } catch(e){}
}
/* 震動：Android 的瀏覽器支援；iPhone 的網頁不支援，會直接略過 */
function buzz(pattern){
  if (!soundOn || !navigator.vibrate) return;
  try { navigator.vibrate(pattern); } catch(e){}
}
function renderSoundBtn(){
  var b = document.getElementById("sound-btn");
  b.textContent = soundOn ? "音效與震動：開" : "音效與震動：關";
  b.setAttribute("aria-pressed", String(soundOn));
}

/* ---------- Background music: original chiptune, synthesized live (off by default) ---------- */
function getCtx(){ actx = actx || new (window.AudioContext || window.webkitAudioContext)(); return actx; }
function nfreq(n){
  var m = /^([A-G])(#|b)?(\d)$/.exec(n); if (!m) return 0;
  var semi = {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]] + (m[2]==="#" ? 1 : m[2]==="b" ? -1 : 0);
  return 440 * Math.pow(2, (12*(+m[3]+1) + semi - 69) / 12);
}
var TRACKS = {
  world:{ name:"星光小徑", bpm:112, wave:"square", drums:"k h s h k h s h",
    chords:["C","A","F","G","C","A","F","C"],
    lead:[
      "E5 . G5 E5 D5 C5 D5 E5",
      "C5 - A4 . C5 E5 D5 .",
      "F5 . A5 F5 E5 D5 C5 D5",
      "D5 - - . G4 B4 D5 .",
      "E5 . G5 C6 B5 G5 E5 G5",
      "A5 - E5 . C5 E5 A5 G5",
      "F5 E5 D5 C5 B4 C5 D5 B4",
      "C5 - - . . . G4 ."
    ]},
  adventure:{ name:"前進吧，冒險者", bpm:128, wave:"square", drums:"k h s h k k s h",
    chords:["A","F","C","G","A","F","G","A"],
    lead:[
      "A4 C5 E5 A5 G5 E5 C5 E5",
      "F5 . E5 D5 C5 . A4 .",
      "G4 C5 E5 G5 F5 E5 D5 C5",
      "B4 - D5 . G5 - F5 E5",
      "A4 C5 E5 A5 B5 A5 G5 E5",
      "F5 - A5 . G5 F5 E5 D5",
      "D5 . B4 . D5 . G5 .",
      "A4 - - . E4 . A4 ."
    ]},
  focus:{ name:"安靜的書庫", bpm:84, wave:"triangle", drums:"",
    chords:["F","D","Bb","C","F","D","Bb","C"],
    arp:{F:["F4","A4","C5","E5"], D:["D4","F4","A4","C5"], Bb:["Bb3","D4","F4","A4"], C:["C4","E4","G4","C5"]},
    lead:[
      "A5 - - - G5 - - -",
      "F5 - - - - - . .",
      "D5 - - - F5 - E5 -",
      "E5 - - - - - . .",
      "C6 - - - A5 - - -",
      "F5 - - - A5 - G5 -",
      "F5 - - - D5 - - -",
      "E5 - - - - - . ."
    ]}
};
var BASS_ROOT = {C:"C2",D:"D2",E:"E2",F:"F2",G:"G2",A:"A2",B:"B2",Bb:"Bb2"};
var musicOn = false, musicVol = 0.5, musicGain = null, musicTimer = null, musicTrack = null, musicStep = 0, musicNext = 0, noiseBuf = null, musicStarted = false;
try { musicOn = localStorage.getItem("frontend-quest-music") === "on"; var mv = parseFloat(localStorage.getItem("frontend-quest-music-vol")); if (mv >= 0 && mv <= 1) musicVol = mv; } catch(e){}
function wantedTrack(){ return (lessonOpen || workOpen) ? "focus" : (view === "adventure" ? "adventure" : "world"); }
function tone(type, f, t, dur, vol, out){
  var g = getCtx(), o = g.createOscillator(), gn = g.createGain();
  o.type = type; o.frequency.value = f;
  gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t+0.01);
  gn.gain.setValueAtTime(vol, t + Math.max(0.02, dur - 0.05)); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(gn); gn.connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function drum(kind, t, out){
  var g = getCtx();
  if (kind === "k"){
    var o = g.createOscillator(), gn = g.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t+0.12);
    gn.gain.setValueAtTime(0.22, t); gn.gain.exponentialRampToValueAtTime(0.0001, t+0.14);
    o.connect(gn); gn.connect(out); o.start(t); o.stop(t+0.16); return;
  }
  if (!noiseBuf){ noiseBuf = g.createBuffer(1, g.sampleRate * 0.2, g.sampleRate); var d = noiseBuf.getChannelData(0); for (var i=0;i<d.length;i++) d[i] = Math.random()*2-1; }
  var src = g.createBufferSource(), hp = g.createBiquadFilter(), ng = g.createGain();
  src.buffer = noiseBuf; hp.type = "highpass"; hp.frequency.value = kind === "h" ? 7000 : 1800;
  var len = kind === "h" ? 0.04 : 0.11, v = kind === "h" ? 0.05 : 0.09;
  ng.gain.setValueAtTime(v, t); ng.gain.exponentialRampToValueAtTime(0.0001, t+len);
  src.connect(hp); hp.connect(ng); ng.connect(out); src.start(t); src.stop(t+len+0.01);
}
function scheduleStep(tr, step, t){
  var bar = Math.floor(step / 8) % tr.lead.length, i = step % 8, sd = 60 / tr.bpm / 2;
  var toks = tr.lead[bar].split(" "), tk = toks[i];
  if (tk !== "." && tk !== "-"){
    var n = 1; while (i+n < 8 && toks[i+n] === "-") n++;
    tone(tr.wave, nfreq(tk), t, n*sd*0.92, tr.wave === "triangle" ? 0.07 : 0.045, musicGain);
  }
  var ch = tr.chords[bar];
  if (tr.arp){
    var ns = tr.arp[ch]; tone("triangle", nfreq(ns[i % 4]), t, sd*0.9, 0.035, musicGain);
    if (i === 0) tone("triangle", nfreq(BASS_ROOT[ch]), t, sd*7.5, 0.07, musicGain);
  } else {
    var root = BASS_ROOT[ch], f = nfreq(root) * (i % 2 ? 2 : 1);
    tone("triangle", f, t, sd*0.85, 0.09, musicGain);
  }
  if (tr.drums){ var dk = tr.drums.split(" ")[i]; if (dk && dk !== ".") drum(dk, t, musicGain); }
}
function musicTick(){
  if (!musicGain) return;
  var g = getCtx(), want = wantedTrack();
  while (musicNext < g.currentTime + 0.12){
    if (musicStep % 8 === 0 && want !== musicTrack){ musicTrack = want; musicStep = 0; renderMusicUI(); }
    var tr = TRACKS[musicTrack];
    scheduleStep(tr, musicStep, musicNext);
    musicNext += 60 / tr.bpm / 2;
    musicStep = (musicStep + 1) % (tr.lead.length * 8);
  }
}
function startMusic(){
  try {
    var g = getCtx(); if (g.state === "suspended") g.resume();
    if (!musicGain){ musicGain = g.createGain(); musicGain.connect(g.destination); }
    musicGain.gain.cancelScheduledValues(g.currentTime);
    musicGain.gain.setValueAtTime(0.0001, g.currentTime);
    musicGain.gain.linearRampToValueAtTime(musicVol * 0.9, g.currentTime + 0.6);
    musicTrack = wantedTrack(); musicStep = 0; musicNext = g.currentTime + 0.08;
    clearInterval(musicTimer); musicTimer = setInterval(musicTick, 25);
    musicStarted = true;
  } catch(e){ musicStarted = false; }
  renderMusicUI();
}
function stopMusic(){
  clearInterval(musicTimer); musicTimer = null; musicStarted = false;
  if (musicGain && actx){ var t = actx.currentTime; musicGain.gain.cancelScheduledValues(t); musicGain.gain.setValueAtTime(musicGain.gain.value, t); musicGain.gain.linearRampToValueAtTime(0.0001, t + 0.3); }
  renderMusicUI();
}
function setMusicVol(v){
  musicVol = v;
  try { localStorage.setItem("frontend-quest-music-vol", String(v)); } catch(e){}
  if (musicGain && actx && musicStarted){ musicGain.gain.cancelScheduledValues(actx.currentTime); musicGain.gain.setTargetAtTime(v * 0.9, actx.currentTime, 0.05); }
}
function renderMusicUI(){
  var b = document.getElementById("music-btn");
  if (b){ b.textContent = musicOn ? "背景音樂：開" : "背景音樂：關"; b.setAttribute("aria-pressed", String(musicOn)); }
  var h = document.getElementById("hud-music");
  if (h){ h.setAttribute("aria-pressed", String(musicOn)); h.setAttribute("aria-label", musicOn ? "關閉背景音樂" : "開啟背景音樂"); h.title = musicOn ? "背景音樂：開（"+TRACKS[musicTrack || wantedTrack()].name+"）" : "背景音樂：關"; }
  var n = document.getElementById("music-now");
  if (n) n.textContent = musicOn ? (musicStarted ? "正在播放：" + TRACKS[musicTrack || wantedTrack()].name : "點一下畫面任何地方就會開始播放") : "學習、上課時會自動切換三首原創 8-bit 曲子（預設關閉）";
}
function toggleMusic(){
  musicOn = !musicOn;
  try { localStorage.setItem("frontend-quest-music", musicOn ? "on" : "off"); } catch(e){}
  if (musicOn) startMusic(); else stopMusic();
}
// Browsers only allow sound after the viewer interacts: if music was left on, start at the first tap or key.
function armMusic(){
  if (!musicOn) return;
  var go = function(e){
    if (e && e.target && e.target.closest && e.target.closest('[data-act="music"]')) return;
    document.removeEventListener("pointerdown", go, true); document.removeEventListener("keydown", go, true);
    if (musicOn && !musicStarted) startMusic();
  };
  document.addEventListener("pointerdown", go, true); document.addEventListener("keydown", go, true);
}
document.addEventListener("visibilitychange", function(){
  if (!musicOn || !musicGain) return;
  if (document.hidden){ clearInterval(musicTimer); musicTimer = null; }
  else if (musicStarted && !musicTimer){ musicNext = getCtx().currentTime + 0.08; musicTimer = setInterval(musicTick, 25); }
});
