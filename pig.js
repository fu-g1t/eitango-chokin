// ブタと、おしゃれの絵。PIG.draw(mood, wear, coin) が SVG を返す
const PIG = (() => {
  const ribbon = (a, b) => `<path d="M106 40L82 24q-7 17 4 28zM106 40l24-16q7 17-4 28z" fill="${a}"/><circle cx="106" cy="40" r="8" fill="${b}"/>`;
  const scarf = (a, b) => `<path d="M96 126l20 6-6 40-20-4z" fill="${b}"/><path d="M38 118q34 26 74-6l6 16q-42 34-84 6z" fill="${a}"/>`;
  const glasses = c => `<g fill="#ffffff66" stroke="${c}" stroke-width="5"><circle cx="51" cy="82" r="15"/><circle cx="90" cy="82" r="15"/><path d="M66 80q4-4 9 0" fill="none"/></g>`;
  const star = (x, y, r, a) => `<path d="M${Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? r * .5 : r, t = Math.PI * (i / 5 - .5); return (x + q * Math.cos(t)).toFixed(1) + ' ' + (y + q * Math.sin(t)).toFixed(1); }).join('L')}z" ${a}/>`;
  const flower = (x, y, c) => [0, 1, 2, 3, 4].map(i => `<circle cx="${(x + 6 * Math.cos(i * 1.257)).toFixed(1)}" cy="${(y + 6 * Math.sin(i * 1.257)).toFixed(1)}" r="5" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="4" fill="#ffc21a"/>`;
  const dots = (list, r, c) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
  const crown = (a, b) => `<path d="M46 52l-6-34 18 14 16-22 16 22 18-14-6 34z" fill="${a}" stroke="${b}" stroke-width="3" stroke-linejoin="round"/>`;
  const wearArt = {
    ribbon: ribbon('#2f8fe0', '#1b5fa8'), ribbonR: ribbon('#e0364c', '#9c1c30'), ribbonG: ribbon('#ffc21a', '#c98500') + star(122, 14, 7, 'fill="#fff6c9"') + star(86, 14, 5, 'fill="#fff6c9"'),
    straw: '<path d="M46 50q2-34 28-34t28 34z" fill="#f2cf6b"/><path d="M45 50q1-8 3-13 26 8 52 0 2 5 3 13z" fill="#c8452f"/><ellipse cx="74" cy="51" rx="50" ry="8" fill="#e0b445"/>',
    knit: '<path d="M30 60q0-46 43-46t43 46z" fill="#6b4fc4"/><path d="M34 42l10 10 10-10 10 10 10-10 10 10 10-10 10 10 8-9" fill="none" stroke="#fff" stroke-width="4"/><rect x="25" y="50" width="96" height="15" rx="7.5" fill="#4c349a"/><circle cx="73" cy="11" r="11" fill="#fff"/>',
    topper: '<path d="M48 48L44 2q30-8 60 0l-4 46z" fill="#34304a"/><path d="M47 38l1 12h52l1-12q-27 7-54 0z" fill="#d81e62"/><ellipse cx="74" cy="50" rx="46" ry="8" fill="#221f33"/><path d="M54 8l3 26" stroke="#ffffff55" stroke-width="5" stroke-linecap="round"/>',
    flower: '<path d="M32 66q8-24 42-24t42 26" fill="none" stroke="#3f9a4b" stroke-width="6"/>' + [[34, 62, '#ff7aa6'], [49, 49, '#fff'], [66, 43, '#b48cf2'], [84, 43, '#ff7aa6'], [101, 50, '#fff'], [114, 63, '#b48cf2']].map(a => flower(...a)).join(''),
    crown: crown('#ffc21a', '#b87400') + '<circle cx="74" cy="40" r="5" fill="#d81e62"/><circle cx="56" cy="43" r="3.5" fill="#2f8fe0"/><circle cx="92" cy="43" r="3.5" fill="#2f8fe0"/>',
    jewel: crown('#f4f0ff', '#8d7bd0') + '<path d="M44 52h60v8q-30 7-60 0z" fill="#8a2bd0"/><path d="M74 26l8 9-8 11-8-11z" fill="#e0364c"/><path d="M53 36l5 6-5 7-5-7zM95 36l5 6-5 7-5-7z" fill="#17b3a3"/><circle cx="74" cy="9" r="5" fill="#4fc3ff"/><circle cx="40" cy="17" r="4" fill="#ffc21a"/><circle cx="108" cy="17" r="4" fill="#ffc21a"/>',
    glasses: glasses('#2f1640'), glassesR: glasses('#d8232f'),
    sun: '<path d="M33 72h34q2 24-16 24T33 72zM73 72h34q0 24-16 24T73 72z" fill="#1c1630"/><path d="M30 74h80" stroke="#1c1630" stroke-width="6" stroke-linecap="round"/><path d="M42 77l-4 9M83 77l-4 9" stroke="#ffffff88" stroke-width="4" stroke-linecap="round"/>',
    mono: '<circle cx="90" cy="82" r="16" fill="#ffffff66" stroke="#d99a00" stroke-width="5"/><path d="M104 92q12 14 6 34" fill="none" stroke="#d99a00" stroke-width="3" stroke-dasharray="4 3"/>',
    star: star(51, 82, 21, 'fill="#ffffff55" stroke="#ff9d00" stroke-width="5" stroke-linejoin="round"') + star(92, 82, 21, 'fill="#ffffff55" stroke="#ff9d00" stroke-width="5" stroke-linejoin="round"'),
    scarf: scarf('#2bb59a', '#1f8f7a'), scarfR: scarf('#e0364c', '#b01f36'),
    bow: '<path d="M78 136l-26-14v28zM78 136l26-14v28z" fill="#3a56d4"/><circle cx="78" cy="136" r="7" fill="#24389a"/>',
    pearl: dots([[37, 121], [44, 129], [53, 135], [63, 139], [74, 141], [85, 139], [95, 135], [104, 128], [111, 119]], 6, '#c9bfd8') + dots([[36, 119], [43, 127], [52, 133], [62, 137], [73, 139], [84, 137], [94, 133], [103, 126], [110, 117]], 5, '#fffdf7'),
    medal: '<path d="M42 122l32 32 32-34" fill="none" stroke="#2f6fe0" stroke-width="10"/><circle cx="74" cy="156" r="17" fill="#ffc21a" stroke="#b87400" stroke-width="4"/>' + star(74, 156, 9, 'fill="#fff3bf"'),
  };
  // 体の色: b 体、h 頭、d 耳としっぽ、l 足、n 鼻、s 影
  const pink = { b: '#ff9db8', h: '#ffb3c8', d: '#e0557f', l: '#d94673', n: '#f0688f', s: '#b81f55' };
  const body = {
    white: { b: '#f3ece6', h: '#fffaf5', d: '#d9c3bd', l: '#cbb4ae', n: '#f3b3bf', s: '#8a6a70' },
    spots: { ...pink, x: '<g fill="#5b3a4a"><ellipse cx="150" cy="84" rx="24" ry="17"/><ellipse cx="182" cy="126" rx="16" ry="20"/><ellipse cx="126" cy="146" rx="20" ry="13"/></g>', f: '<path d="M88 52q26 8 27 34-22 2-27-10t0-24z" fill="#5b3a4a"/>' },
    silver: { b: 'url(#pgS)', h: '#dfe5ee', d: '#8e99ab', l: '#7d889b', n: '#b6c0d0', s: '#3b4660' },
    gold: { b: 'url(#pgG)', h: '#ffdc62', d: '#d08a00', l: '#b97600', n: '#f2ac14', s: '#7a4300' },
    rainbow: { b: 'url(#pgR)', h: '#ffe0ee', d: '#8d62e8', l: '#5f7bea', n: '#ff8fb8', s: '#4a2a8a' },
  };
  const defs = `<linearGradient id="pgS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f9fc"/><stop offset=".5" stop-color="#aeb9ca"/><stop offset="1" stop-color="#dfe6f0"/></linearGradient><linearGradient id="pgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset=".5" stop-color="#f5b20c"/><stop offset="1" stop-color="#ffd95a"/></linearGradient><linearGradient id="pgR" x1="0" y1="0" x2="1" y2="0"><stop offset=".15" stop-color="#ff7a8a"/><stop offset=".35" stop-color="#ffc04d"/><stop offset=".52" stop-color="#f6ee6a"/><stop offset=".68" stop-color="#6fdc8c"/><stop offset=".84" stop-color="#62b8ff"/><stop offset="1" stop-color="#b98aff"/></linearGradient>`;
  const box = (c, y = -14, h = 210) => `<rect x="-20" y="${y}" width="260" height="${h}" fill="${c}"/>`;
  const cloud = (x, y) => `<path d="M${x} ${y}q2-12 14-10 6-12 18-6 12-2 12 10 8 6-2 6h-40q-8 0-2 0z" fill="#fff" opacity=".9"/>`;
  const coins = (x, n) => Array.from({ length: n }, (_, i) => `<rect x="${x - 15}" y="${176 - i * 9}" width="30" height="8" rx="4" fill="${i % 2 ? '#ffc21a' : '#ffd95a'}" stroke="#b87400" stroke-width="1.5"/>`).join('');
  const bg = {
    farm: box('#9fdcf7') + '<circle cx="206" cy="16" r="15" fill="#ffe27a"/>' + cloud(-6, 22) + '<path d="M-20 128q70-44 140-12t120-10v90H-20z" fill="#7cc75a"/><path d="M166 106V74l22-18 22 18v32z" fill="#cf4334"/><path d="M160 76l28-24 28 24" fill="none" stroke="#fff" stroke-width="5"/><rect x="180" y="84" width="16" height="22" fill="#fff"/><path d="M-20 150q130-24 260 0v46H-20z" fill="#5aae45"/><g stroke="#fff" stroke-width="5"><path d="M-20 132H40M-20 146H40M-8 122v34M14 122v34M36 122v34"/></g>',
    sea: box('#8fdcf5') + '<circle cx="12" cy="16" r="16" fill="#fff0a0"/>' + cloud(150, 20) + box('#2f9fd6', 92, 60) + '<path d="M-20 108q16-8 32 0t32 0 32 0 32 0 32 0 32 0 32 0 36 0" fill="none" stroke="#bfeaff" stroke-width="4"/><path d="M-20 146q60-18 130-8t130-6v64H-20z" fill="#f4dca0"/><path d="M212 150q6-50-8-82" fill="none" stroke="#9a6a3a" stroke-width="8"/><g fill="#3f9a4b"><path d="M204 68q-30-20-46 6 26-10 46-6zM204 68q30-20 40 8-20-12-40-8zM204 68q-22 4-24 30 10-20 24-30zM204 68q20 6 20 32-6-20-20-32z"/></g>',
    night: box('#1f2a63') + '<path d="M212 4a20 20 0 1 0 10 34 24 24 0 0 1-10-34z" fill="#ffe9a0"/>' + [[-4, 10, 5], [20, 30, 3], [140, 6, 4], [168, 34, 3], [-6, 62, 3], [186, 66, 4], [228, 80, 3], [118, 24, 3], [8, 90, 3]].map(([x, y, r]) => star(x, y, r, 'fill="#fff6c9"')).join('') + '<path d="M-20 138q60-40 124-14t136-18v90H-20z" fill="#2f3f86"/><path d="M-20 156q130-22 260 0v40H-20z" fill="#18204d"/>',
    castle: box('#ffc9b0') + '<circle cx="8" cy="30" r="20" fill="#fff0c4"/>' + '<g fill="#a98bc9"><path d="M150 130V58h14v-12h10v12h12v-12h10v12h12v-12h10v12h12v72z"/><path d="M142 130V40h22v90zM220 130V40h22v90z"/></g><g fill="#7a4fa8"><path d="M138 42l15-36 15 36zM216 42l15-36 15 36zM172 46l17-34 17 34z"/></g><g fill="#ffe9a0"><rect x="149" y="60" width="8" height="14" rx="4"/><rect x="227" y="60" width="8" height="14" rx="4"/><path d="M178 130v-22q11-16 22 0v22z"/></g><path d="M-20 136q80-30 260-8v68H-20z" fill="#8cc97a"/><path d="M-20 156q130-20 260 0v40H-20z" fill="#66ab5c"/>',
    vault: box('#59657c') + '<g stroke="#495468" stroke-width="3"><path d="M-20 30h260M-20 78h260M-20 126h260M24-14v44M96 30v48M44 78v48M190 126v30M226 30v48"/></g><circle cx="186" cy="58" r="50" fill="#2f3849"/><circle cx="186" cy="58" r="42" fill="#a9b5c7"/><circle cx="186" cy="58" r="28" fill="#c9d2df"/><g stroke="#4c586d" stroke-width="7" stroke-linecap="round"><path d="M186 38v40M166 58h40M172 44l28 28M200 44l-28 28"/></g><circle cx="186" cy="58" r="8" fill="#ffc21a"/>' + box('#39435a', 160, 40) + coins(-2, 6) + coins(222, 8) + coins(196, 3) + coins(24, 2),
    space: box('#1c1140') + '<ellipse cx="60" cy="40" rx="120" ry="34" fill="#5a2a8a" opacity=".45"/><ellipse cx="190" cy="100" rx="80" ry="30" fill="#2a4a9a" opacity=".45"/>' + dots([[-6, 6], [20, 66], [130, 4], [150, 30], [232, 20], [-10, 100], [170, 70], [222, 110], [116, 34], [10, 24]], 2, '#fff') + '<circle cx="196" cy="34" r="22" fill="#ff9d5c"/><path d="M178 26q18 8 38 2M175 38q20 8 42 0" stroke="#e0703a" stroke-width="4" fill="none"/><ellipse cx="196" cy="34" rx="38" ry="9" fill="none" stroke="#ffe0a8" stroke-width="5" transform="rotate(-18 196 34)"/><circle cx="4" cy="44" r="13" fill="#4aa8f0"/><path d="M-6 40q8-8 14-2t6 8q-10 4-20-6z" fill="#6fdc8c"/><path d="M-20 150q130-22 260 0v46H-20z" fill="#b9b3cf"/><g fill="#938cb0"><ellipse cx="10" cy="168" rx="18" ry="6"/><ellipse cx="206" cy="172" rx="22" ry="7"/><ellipse cx="190" cy="154" rx="9" ry="3"/></g>',
  };
  function draw(mood = 'calm', w = {}, coin = false) {
    const c = body[w.body] || pink, scene = bg[w.bg];
    const eye = mood === 'glad' ? '<path d="M44 84q7-10 14 0M82 84q7-10 14 0"/>' : mood === 'sad' ? '<path d="M45 78l12 8M95 78l-12 8"/>' : '<path d="M51 80v5M89 80v5" stroke-width="9"/>';
    return `<svg class="pig${coin ? ' pay' : ''}${scene ? ' scene' : ''}" viewBox="${scene ? '-20 -14 260 210' : '0 -12 220 202'}" role="img" aria-label="ブタの貯金箱"><defs>${defs}<clipPath id="pb"><ellipse cx="118" cy="112" rx="82" ry="58"/></clipPath></defs>${scene || ''}
<ellipse cx="116" cy="180" rx="86" ry="8" fill="#2f1640" opacity=".22"/>
<path d="M196 100q20-4 12-20t-14 0" fill="none" stroke="${c.d}" stroke-width="7" stroke-linecap="round"/>
<path d="M62 150h28v28H66zM142 150h30l-4 28h-24z" fill="${c.l}"/><ellipse cx="118" cy="112" rx="82" ry="58" fill="${c.b}"/>
<g clip-path="url(#pb)">${c.x || ''}<path d="M30 130q90 60 172-18v70H30z" fill="${c.s}" opacity=".2"/><ellipse cx="140" cy="66" rx="42" ry="9" fill="#fff" opacity=".5"/></g>
<path d="M36 62L38 26q22 4 32 24zM104 58l12-30q-22-2-34 16z" fill="${c.d}"/><ellipse cx="70" cy="90" rx="46" ry="42" fill="${c.h}"/>${c.f || ''}
<ellipse cx="70" cy="102" rx="21" ry="15" fill="${c.n}"/><path d="M63 98v8M77 98v8" stroke="#7d1f43" stroke-width="6" stroke-linecap="round"/>
<g fill="none" stroke="#2f1640" stroke-width="5" stroke-linecap="round">${eye}</g><path d="M124 57h30" stroke="#7d1f43" stroke-width="7" stroke-linecap="round"/>
${['neck', 'face', 'hat'].map(k => wearArt[w[k]] || '').join('')}
<g class="coin"><circle cx="138" cy="34" r="17" fill="#ffc21a" stroke="#b87400" stroke-width="4"/><path d="M138 26v16" stroke="#b87400" stroke-width="5"/></g></svg>`;
  }
  return { draw, bg, defs, has: k => !!(wearArt[k] || body[k] || bg[k]) };
})();
if (typeof module !== 'undefined') module.exports = { PIG };
