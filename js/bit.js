"use strict";

/* Bit 的各部位共用同一個座標系，讓肩膀、腳跟與帽沿各有自己的旋轉中心。 */
var bitSerial = 0;
function bitArt(mood, cls){
  // 同頁可能有多個 Bit，陰影與漸層必須指向各自的 SVG。
  var prefix = "bit" + (++bitSerial) + "-";
  var explore = mood === "explore", coding = mood === "coding";
  // 拿道具時手掌會跨過胸前，縮小淡化範圍，保留手掌的輪廓。
  var shoulder = coding || explore ? 'cx="55" cy="92" r="12"' :
    'cx="64" cy="90" r="21" gradientTransform="translate(0 -90) scale(1 2)"';
  var prop = coding ? `<g class="bit-laptop" transform="translate(-5 8) scale(1 .94)">
    <path fill="#39e6db" d="M28 132h96v7H28Z"/>
    <path fill="#097e94" d="M28 137h96q0 6-6 6H32Z"/>
    <path fill="#0ec8c9" stroke="#0796a8" stroke-width="3" d="M18 102Q17 98 23 98H83Q89 98 90 104L99 138H29Z"/>
    <path stroke="#a2ffea" stroke-width="3" d="M23 101H85"/>
    <path fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M48 114l-7 5 9 5m11-13-5 16m12-13 9 5-7 5"/>
  </g>` : explore ? `<g transform="translate(3 10)"><g class="bit-map">
    <path fill="#b3f7ca" stroke="#39bb99" stroke-width="2" d="M20 92l26 9 26-9 18 7v36l-18-7-26 9-26-9Z"/>
    <path fill="#79dfb2" d="M46 102l26-9v34l-26 9Z"/>
    <path stroke="#178071" stroke-dasharray="4 4" stroke-width="2" fill="none" d="M26 116q18-14 27 0t15 0"/>
    <path fill="#f34f71" d="M69 115q-15-16 0-17 15 1 0 17"/><circle cx="69" cy="104" r="2.5" fill="white"/>
  </g></g>` : "";
  var pack = explore ? `<g><rect x="112" y="65" width="51" height="64" rx="17" fill="#126a80"/>
    <rect x="134" y="81" width="30" height="32" rx="10" fill="#10bdb4"/>
    <rect x="120" y="55" width="47" height="21" rx="10" fill="#efaf5a"/>
    <circle cx="157" cy="65" r="9" fill="#ffe39d"/><circle cx="157" cy="65" r="5" fill="none" stroke="#db9144" stroke-width="2"/></g>` : "";

  return `<svg class="bit bit-${mood} ${cls}" viewBox="0 0 180 150" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="bit-violet" x2=".35" y2="1">
        <stop stop-color="#c18aff"/><stop offset=".47" stop-color="#9850f3"/><stop offset="1" stop-color="#6726be"/>
      </linearGradient>
      <!-- 肩膀在身體內側逐漸融入底色，遮罩固定在軀幹上，不隨手臂轉動。 -->
      <radialGradient id="bit-shoulder" gradientUnits="userSpaceOnUse" ${shoulder}>
        <stop offset="${coding || explore ? .25 : .65}" stop-color="white" stop-opacity="0"/>
        <stop offset="1" stop-color="white"/>
      </radialGradient>
      <mask id="bit-blend" maskUnits="userSpaceOnUse" x="0" y="30" width="110" height="120">
        <rect y="30" width="110" height="120" fill="url(#bit-shoulder)"/>
      </mask>
      <!-- 光源固定在左上。用手臂轉動後的輪廓計算內陰影。 -->
      <filter id="bit-arm-light" color-interpolation-filters="sRGB" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="soft"/>
        <feOffset in="soft" dx="-2" dy="-5" result="raised"/>
        <feComposite in="SourceAlpha" in2="raised" operator="out" result="shade"/>
        <feFlood flood-color="#50119e" flood-opacity=".63"/>
        <feComposite in2="shade" operator="in" result="rim"/>
        <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="rim"/></feMerge>
      </filter>
      <linearGradient id="bit-gold" x2=".25" y2="1">
        <stop stop-color="#fff25c"/><stop offset=".5" stop-color="#ffce00"/><stop offset="1" stop-color="#ff9400"/>
      </linearGradient>
      <path id="bit-spark" d="M0-11 Q2-3 5-3 L11 0 Q3 2 3 5 L0 11 Q-2 3-5 3 L-11 0 Q-3-2-3-5Z" fill="url(#bit-gold)"/>
    </defs>
    <ellipse class="bit-shadow" cx="90" cy="140" rx="44" ry="6" fill="#8964df" opacity=".32"/>
    <g class="bit-jump">
      ${pack}
      <g class="bit-body">
      <g fill="#54209e">
        <g class="bit-foot-l"><rect x="56" y="108" width="27" height="32" rx="13"/><rect x="56" y="111" width="27" height="24" rx="12" fill="#7331c7"/></g>
        <g class="bit-foot-r"><rect x="97" y="108" width="27" height="32" rx="13"/><rect x="97" y="111" width="27" height="24" rx="12" fill="#7331c7"/></g>
      </g>
      <g filter="url(#bit-arm-light)"><rect class="bit-arm-r" x="121" y="76" width="43" height="28" rx="14" fill="#974aef"/></g>
      <rect x="43" y="50" width="94" height="78" rx="22" fill="#6421b8"/>
      <rect x="43" y="49" width="94" height="75" rx="21" fill="url(#bit-violet)"/>
      <rect x="57" y="49" width="80" height="75" rx="21" fill="url(#bit-violet)"/>
      <path d="M66 56Q78 50 110 52" fill="none" stroke="#deafff" stroke-width="4" stroke-linecap="round" opacity=".6"/>
      <g class="bit-hat">
        <path d="M54 50V43Q55 30 69 32C73 15 96 15 100 32Q117 29 117 47V50Z" fill="url(#bit-gold)"/>
        <path d="M74 31Q78 23 86 24" stroke="#fff47c" stroke-width="4" stroke-linecap="round" fill="none"/>
        <rect x="52" y="43" width="69" height="9" rx="5" fill="#ffad00"/>
        <rect x="54" y="42" width="65" height="5" rx="3" fill="#ffda00"/>
      </g>
      <g class="bit-face">
        <g fill="#fff"><circle cx="86" cy="82" r="17"/><circle cx="109" cy="82" r="17"/></g>
        <g class="bit-look" fill="#2c203f">
          <ellipse cx="87" cy="82" rx="5.5" ry="8"/><ellipse cx="110" cy="82" rx="5.5" ry="8"/>
          <g fill="#fff"><circle cx="89" cy="79" r="2"/><circle cx="112" cy="79" r="2"/></g>
        </g>
        <path class="bit-grin" d="M80 85Q85 72 92 83M103 83Q110 72 115 85" stroke="#2c203f" stroke-width="5" stroke-linecap="round" fill="none"/>
        <g class="bit-mouth">
          <path d="M86 98Q97 102 109 98C111 117 86 120 86 98" fill="#2c173e"/>
          <path d="M89 108Q97 102 106 109Q98 119 89 108" fill="#ff5980"/>
        </g>
        <path d="M71 99h6m41 0h6" stroke="#f18ad4" stroke-width="4" stroke-linecap="round"/>
      </g>
      <g mask="url(#bit-blend)">
        <g filter="url(#bit-arm-light)">
          <path class="bit-arm-l" d="M30 76C39 76 45 78 51 78A12 12 0 0 1 51 102C45 102 39 104 30 104A14 14 0 0 1 30 76Z" fill="#974aef"/>
        </g>
      </g>
      </g>
      ${prop}
    </g>
    <g class="bit-stars">
      <g transform="translate(17 45)"><use href="#bit-spark"/></g><g transform="translate(148 22)"><use href="#bit-spark"/></g>
      <g transform="translate(25 123)"><use href="#bit-spark"/></g><g transform="translate(158 112)"><use href="#bit-spark"/></g>
    </g>
  </svg>`.replace(/(id="|#)bit-/g, "$1" + prefix);
}
