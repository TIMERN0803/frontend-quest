"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const zlib = require("node:zlib");
const root = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const source = read("js/bit.js"), sw = read("sw.js"), ui = read("js/ui.js"), html = read("index.html");
const moods = ["welcome","coding","explore","yes","think","cheer","rest","streak"];
const classes = ["bit-jump","bit-body","bit-arm-l","bit-arm-r","bit-foot-l","bit-foot-r","bit-hat","bit-face","bit-look","bit-grin","bit-mouth","bit-shadow","bit-stars"];
const forbidden = /<(?:linearGradient|radialGradient|filter|mask)\b/i;
const make = reduced => {const ctx=vm.createContext({matchMedia:()=>({matches:reduced})});vm.runInContext(source,ctx);return ctx;};
const live = make(false), quiet = make(true);
for(const m of moods){
  const svg=live.bitArt(m,"probe"), still=quiet.bitArt(m,"probe");
  assert.match(svg, /viewBox="0 0 180 150"/);
  assert.ok(!forbidden.test(svg),m+" effects");
  for(const c of classes)assert.ok(svg.includes('class="'+c+'"'),m+" "+c);
  assert.equal((svg.match(/<g(?:\s|>)/g)||[]).length,(svg.match(/<\/g>/g)||[]).length,m+" balanced groups");
  assert.ok(still.startsWith("<img ") && still.includes("img/"+quiet.BIT_PNG[m]),m+" reduced motion");
  assert.ok(still.includes("alt=\"\"") && still.includes("aria-hidden=\"true\""));
}
const medals=JSON.parse(ui.match(/var MEDAL_ART = (\{[\s\S]*?\});/)[1]);
const state=read("js/state.js");
const badgeSource=state.match(/var BADGES = (\[[\s\S]*?\]);/)[1];
const badgeIds=Array.from(badgeSource.matchAll(/\{id:"([^"]+)"/g),m=>m[1]);
assert.deepEqual(Object.keys(medals).sort(),badgeIds.sort(),"one unique medal for each existing achievement");
assert.equal(new Set(Object.values(medals)).size,21);
const dims={
  "hero.png":[360,300],"welcome.png":[360,300],"coding.png":[360,300],"explorer.png":[360,300],"yes.png":[360,300],"retry.png":[360,300],"celebrate.png":[360,300],"rest.png":[360,300],"streak.png":[360,300],
  "flame.png":[192,192],"xp.png":[192,192],"chest.png":[192,176],"chest_open.png":[192,176],
  "badge_star.png":[128,128],"badge_code.png":[128,128],"badge_check.png":[128,128]
};
for(let i=1;i<=7;i++)dims["world"+i+".png"]=[480,280];
for(const f of Object.values(medals))dims[f]=[128,128];
for(const id of Object.keys(medals))assert.ok(!forbidden.test(read("design/bit-assets/badges/"+id+".svg")),id);
for(const f of ["learn","map","schedule","knowledge","progress"]){const name="nav_"+f+".svg";const source=read("img/"+name);assert.match(source,/viewBox="0 0 64 64"/);assert.ok(!forbidden.test(source),name);assert.ok(sw.includes('"./img/'+name+'"'));}
for(const [f,[w,h]] of Object.entries(dims)){
  const png=fs.readFileSync(path.join(root,"img",f));
  assert.equal(png.subarray(0,8).toString("hex"),"89504e470d0a1a0a",f+" signature");
  assert.equal(png.readUInt32BE(16),w,f+" width");assert.equal(png.readUInt32BE(20),h,f+" height");
  assert.equal(png[24],8,f+" bit depth");assert.equal(png[25],6,f+" RGBA");
  let data=[];for(let p=8;p<png.length;){const n=png.readUInt32BE(p),t=png.toString("ascii",p+4,p+8);if(t==="IDAT")data.push(png.subarray(p+8,p+8+n));p+=12+n;}
  const decoded=zlib.inflateSync(Buffer.concat(data));assert.equal(decoded.length,(w*4+1)*h,f+" decoded length");
  assert.ok(sw.includes('"./img/'+f+'"'),f+" cache");
}
assert.ok(!/coding\.webp|explorer\.webp/.test(ui+sw));
assert.ok(html.includes('href="css/bit.css"') && sw.includes('"./css/bit.css"'));
assert.ok(ui.includes("dailyChestArt(ti.opened)") && ui.includes('bitArt("streak", "streak-bit")'));
const svgs=fs.readdirSync(path.join(root,"design/bit-assets")).filter(n=>n.endsWith(".svg"));
assert.equal(svgs.length,22);
for(const f of svgs)assert.ok(!forbidden.test(read("design/bit-assets/"+f)),f);
console.log("Bit: 8 SVG poses + 44 runtime PNG paths + 43 editable illustration sources + 5 nav SVG; static contract passed.");

/* V7: verify common geometry and shared prop consistency. */
for(const id of Object.keys(medals)){
 const s=read("design/bit-assets/badges/"+id+".svg");
 assert.ok(s.includes('<ellipse cx="32" cy="34" rx="26" ry="26"'),id+" shared rim");
 assert.ok(s.includes('<ellipse cx="32" cy="30" rx="21" ry="21"'),id+" common inset");
}
const flame=read("design/bit-assets/flame.svg").match(/<svg\b[^>]*>([\s\S]*?)<\/svg>/)[1];
assert.equal(live.bitArt("streak","probe").match(/<g class="bit-flame"[^>]*>([\s\S]*?)<\/g>/)[1],flame,"shared flame geometry");
assert.match(read("css/bit.css"),/transform-origin:48px 40px/);
assert.match(read("css/bit.css"),/translateY\(-11px\) rotate\(-5deg\)/);
for(let i=1;i<=7;i++)assert.ok(read("design/bit-assets/world"+i+".svg").includes('translate(19 57) scale(0.38)'),"world "+i+" Bit scale");
console.log("V7 optical geometry contracts passed.");

/* V8 shared shape/lighting contracts. */
const xpBody=read("design/bit-assets/xp.svg").match(/<svg\b[^>]*>([\s\S]*?)<\/svg>/)[1];
for(const id of ["xp500","mini"])assert.ok(read("design/bit-assets/badges/"+id+".svg").includes(xpBody),id+" shared XP");
for(const id of Object.keys(medals))assert.ok(read("design/bit-assets/badges/"+id+".svg").includes("M11.65 18.25 C16.59 9.69 26.35 5.13 36.08 6.85"),id+" rounded rim");
