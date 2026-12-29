// 女の子と、おしゃれの絵。GIRL.draw(mood, wear, coin, part) が SVG を返す。part: 'bust' 顔まわりだけ、部位名ならその部分だけ
const GIRL = (() => {
  const SK = '#ffdfc8', SK2 = '#f7bfa3', INK = '#4a2a3a';
  let uid = 0;
  const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
  const E = (x, y, a, b, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
  const star = (x, y, r, f) => P('M' + Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? r * .45 : r, t = Math.PI * (i / 5 - .5); return (x + q * Math.cos(t)).toFixed(1) + ' ' + (y + q * Math.sin(t)).toFixed(1); }).join('L') + 'z', f);
  const flower = (x, y, r, c, m = '#ffd23d') => [0, 1, 2, 3, 4].map(i => C((x + r * Math.cos(i * 1.257 - 1.57)).toFixed(1), (y + r * Math.sin(i * 1.257 - 1.57)).toFixed(1), r * .72, c)).join('') + C(x, y, r * .5, m);
  const HAIR = { brown: ['#8a5238', '#6b3b28', '#b57a55'], black: ['#3b3148', '#282033', '#6a5c80'], blond: ['#f0bd55', '#cf9430', '#ffe09a'], pink: ['#f08bb0', '#cf6590', '#ffbfd6'], silver: ['#c3c4e2', '#9a9bc4', '#eceafd'] };
  const back = {
    long: ([a, b]) => P('M58 100C44 150 50 196 44 226 62 236 82 230 92 214L148 214C158 230 178 236 196 226 190 196 196 150 182 100z', b),
    bob: ([a, b]) => P('M56 100C48 136 54 160 62 176 78 184 162 184 178 176 186 160 192 136 184 100z', b),
    twin: ([a, b]) => P('M62 92C22 92 12 150 26 208 34 220 44 214 48 204 60 170 62 130 70 108z', a) + P('M178 92C218 92 228 150 214 208 206 220 196 214 192 204 180 170 178 130 170 108z', a) + L('M44 116Q30 150 36 196M196 116Q210 150 204 196', b, 3) + P('M60 100Q58 144 88 156L152 156Q182 144 180 100z', b) ,
    curl: ([a, b, h]) => P('M58 96Q48 150 72 172L168 172Q192 150 182 96z', b) + [[50, 1], [190, -1]].map(([x, d]) => [[0, 136, 17], [-3, 156, 19], [-4, 177, 19], [-2, 197, 17], [1, 215, 13.5], [4, 229, 9]].map(([dx, y, r]) => `<g transform="rotate(${d * -16} ${x + dx * d} ${y})">${E(x + dx * d, y, r, 12.5, b)}${E(x + dx * d, y - 2, r, 10.5, a)}${L(`M${x + dx * d - r * .55} ${y - 5}q${r * .5}-4 ${r}-1`, h, 3, 'opacity=".7"')}</g>`).join('')).join(''),
    up: ([a, b]) => C(120, 28, 24, b) + C(120, 26, 21, a) + P('M60 96Q58 138 86 152L154 152Q182 138 180 96z', b),
  };
  function face(mood) {
    const cheek = E(83, 138, 9, 5.5, '#ff9d9d', 'opacity=".55"') + E(157, 138, 9, 5.5, '#ff9d9d', 'opacity=".55"');
    const id = 'e' + ++uid;
    const eye = x => `<g>${E(x, 121, 10, 13, '#fff')}${E(x, 122, 8.6, 11.8, `url(#${id})`)}${E(x, 123, 4, 6, '#3a1d2a')}${C(x - 3.2, 116.5, 3.4, '#fff')}${C(x + 3.4, 127.5, 1.8, '#fff')}</g>`;
    const lash = L('M82 115Q93 104 105 113M82 115l-4 2', INK, 3.6) + L('M158 115Q147 104 135 113M158 115l4 2', INK, 3.6);
    const df = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b2f3f"/><stop offset="1" stop-color="#c77a5c"/></linearGradient></defs>`;
    if (mood === 'glad') return cheek + L('M83 124Q94 110 105 124M135 124Q146 110 157 124', INK, 4)+ P('M108 137Q120 141 132 137 131 153 120 153 109 153 108 137z', '#b8324f') + P('M113 148Q120 144 127 148 124 153 120 153 116 153 113 148z', '#ff8f9c');
    if (mood === 'sad') return df + cheek + eye(94) + eye(146) + lash + L('M112 149Q120 142 128 149', INK, 3) + P('M161 131q6 9 0 12-6-3 0-12z', '#7fc8ff');
    return df + cheek + eye(94) + eye(146) + lash + L('M111 143Q120 151 129 143', INK, 3);
  }
  const brow = m => m === 'sad' ? L('M84 103q7-6 14-7M156 103q-7-6-14-7', INK, 2.4) : L('M86 99q7-4 14-2M154 99q-7-4-14-2', INK, 2.4);
  const front = ([a, b, h]) => P('M59 84C50 126 54 154 66 172 75 156 75 134 79 100zM181 84C190 126 186 154 174 172 165 156 165 134 161 100z', a)
    + P('M58 116C48 50 84 28 120 28 156 28 192 50 182 116 178 102 173 94 167 87 165 94 160 100 153 104 152 95 147 87 140 80 135 91 125 99 111 103 111 96 113 90 116 84 106 95 95 101 82 104 80 99 79 95 80 90 70 98 62 106 58 116z', a)
    + L('M76 66Q92 48 114 46', h, 6, 'opacity=".75"') + L('M126 47l8 2', h, 6, 'opacity=".75"') + L('M116 84Q122 72 122 58M80 90Q84 78 92 70M140 80Q138 70 132 62', b, 2, 'opacity=".55"');
  const legs = (sock, shoe) => ['M107 250V284', 'M133 250V284'].map(d => L(d, SK, 14)).join('') + L('M107 272V286M133 272V286', sock, 15) + P('M96 292q0-10 11-10t11 10v5H94q0-3 2-5zM122 292q0-10 11-10t11 10q2 2 2 5h-24z', shoe);
  const arms = (c, hand = true, w = 16) => L('M90 184Q74 202 76 226M150 184Q166 202 164 226', c, w) + (hand ? C(76, 233, 7.5, SK) + C(164, 233, 7.5, SK) : '');
  const neck = P('M111 154h18v18q-9 8-18 0z', SK2);
  // ドレス: 色ちがいで使い回す。b 上、s スカート、p 前の布、t 飾り、l しわ、x 模様
  const gown = (b, s, p, t, l, x = '') => () => P('M92 214Q42 250 36 294 120 310 204 294 198 250 148 214z', s) + P('M108 214Q96 260 98 300 120 303 142 300 144 260 132 214z', p) + L('M36 292q10 10 21 3 10 9 21 3 10 9 21 2 10 8 21 1 11 7 21-1 11 7 21-2 11 6 21-3 11 7 21-3', t, 6) + L('M80 226Q62 256 58 290M160 226Q178 256 182 290', l, 3) + arms(SK, true, 13) + L('M78 214Q75 222 76 230M162 214Q165 222 164 230', t, 14) + neck + P('M94 178Q108 186 120 180 132 186 146 178L150 220Q120 230 90 220z', b) + C(88, 184, 13, p) + C(152, 184, 13, p) + x;
  const sparkle = (list, f) => list.map(a => star(...a, f)).join('');
  const SP = [[70, 270, 5], [170, 268, 5], [120, 262, 5], [120, 284, 5], [120, 196, 6]];
  const outfit = {
    princess: gown('#ff7aa6', '#ff9dc0', '#ffd3e3', '#fff', '#f078a4', sparkle(SP, '#fff')),
    white: gown('#fff', '#f6f1fb', '#fff', '#d8cbea', '#d8cbea', flower(120, 218, 8, '#ffc3d9') + flower(102, 216, 5, '#ffd9e6') + flower(138, 216, 5, '#ffd9e6')),
    spots: gown('#2b3a86', '#243072', '#3f52b0', '#8ea2f0', '#4a5dc0', sparkle([[70, 270, 7], [170, 262, 6], [120, 250, 6], [112, 282, 5], [60, 288, 4], [88, 244, 5], [150, 284, 7], [186, 284, 4], [128, 268, 4], [120, 198, 7]], '#ffe9a0')),
    silver: gown('#aeb9ca', 'url(#pgS)', '#eef2f8', '#fff', '#8e99ab', sparkle(SP, '#fff')),
    gold: gown('#e09b00', 'url(#pgG)', '#fff0a0', '#fff6d0', '#c98500', sparkle(SP, '#fff')),
    rainbow: gown('#ff8fb8', 'url(#pgR)', '#ffffffaa', '#fff', '#ffffff99', sparkle(SP, '#fff')),
    casual: () => legs('#fff', '#e0364c') + P('M88 222h64l12 36q-44 12-88 0z', '#4d74c9') + L('M104 228l-5 30M120 228v33M136 228l5 30', '#3b5ca8', 2.5) + arms(SK, true, 13) + L('M91 184Q84 192 81 202M149 184Q156 192 159 202', '#fff', 21) + neck + P('M88 178Q104 168 111 168 120 178 129 168 136 168 152 178L154 226H86z', '#fff') + L('M87 206H153M87 216H153', '#ff9dc0', 4),
    dress: () => legs('#fff', '#fff') + arms(SK, true, 13) + neck + P('M96 174Q104 170 110 170 120 180 130 170 136 170 144 174L148 210Q168 240 172 262 120 276 68 262 72 240 92 210z', '#7ccdf0') + P('M68 262Q120 276 172 262l1 7Q120 284 67 269z', '#fff') + P('M92 207h56l2 9H90z', '#fff') + P('M120 211l-14-7v15zM120 211l14-7v15z', '#4fa9d6') + L('M100 222Q92 244 90 264M140 222Q148 244 150 264M120 222V269', '#5bb5dd', 2.5) + C(90, 180, 11, '#a5e0f7') + C(150, 180, 11, '#a5e0f7'),
    yukata: () => L('M107 276V288M133 276V288', SK, 13) + P('M94 290h27v6H94zM119 290h27v6h-27z', '#8a4b32') + L('M102 291l5-6 5 6M128 291l5-6 5 6', '#d81e62', 2.5) + P('M92 176Q70 188 60 230 76 242 92 234L96 200zM148 176Q170 188 180 230 164 242 148 234L144 200z', '#3a4fb0') + C(75, 238, 7, SK) + C(165, 238, 7, SK) + neck + P('M90 176Q104 169 111 168L120 184 129 168Q136 169 150 176L154 280Q120 288 86 280z', '#3a4fb0') + P('M108 168L120 186 132 168 137 169 122 194 114 206 105 206 116 188 103 170z', '#fff') + P('M103 170l5-2 13 20-4 6zM137 169l6 3-23 34h-9z', '#ff9dc0') + P('M88 204h64v26H88z', '#ff7aa6') + L('M88 217h64', '#ffd23d', 4) + flower(104, 252, 7, '#ff9dc0') + flower(138, 266, 7, '#ffe08a', '#ff7aa6') + flower(72, 216, 6, '#ffe08a', '#ff7aa6') + flower(167, 212, 6, '#ff9dc0') + flower(134, 243, 5, '#bcd3ff'),
    coat: () => L('M107 262V276M133 262V276', '#5a4570', 15) + P('M95 294q-2-22 4-24h17v26H95zM145 294q2-22-4-24h-17v26h21z', '#8a5238') + E(107, 271, 12, 5, '#fff') + E(133, 271, 12, 5, '#fff') + arms('#d8434e', false, 21) + C(76, 233, 9, '#fff') + C(164, 233, 9, '#fff') + P('M88 176Q120 164 152 176L166 262Q120 274 74 262z', '#e0525c') + neck + L('M100 175Q120 190 140 175', '#fff', 11) + L('M74 262Q120 274 166 262', '#fff', 10) + L('M120 192V262', '#b8353f', 3) + [206, 224, 242].map(y => C(112, y, 3.5, '#ffe08a') + C(128, y, 3.5, '#ffe08a')).join(''),
    witch: () => legs('#7a4fc4', '#34283f') + P('M92 178Q56 200 48 270 62 262 74 270 84 262 96 268L104 200zM148 178Q184 200 192 270 178 262 166 270 156 262 144 268L136 200z', '#5a35a8') + arms('#6d45bf', true, 17) + neck + P('M94 176Q104 170 111 169 120 180 129 169 136 170 146 176L150 214Q164 240 166 260 120 272 74 260 76 240 90 214z', '#7a4fc4') + P('M74 254Q120 266 166 254l1 7Q120 274 73 261z', '#ffd23d') + P('M89 208h62v9H89z', '#34283f') + `<rect x="112" y="205" width="16" height="15" rx="3" fill="none" stroke="#ffd23d" stroke-width="3.5"/>` + star(98, 238, 6, '#ffd23d') + star(142, 240, 5, '#ffd23d') + star(120, 246, 4, '#fff'),
  };
  const hat = {
    straw: () => P('M74 56Q76 10 120 10T166 56z', '#f6d77c') + P('M72 57Q73 44 76 38 120 50 164 38 167 44 168 57z', '#4fa9d6') + P('M36 62Q60 46 74 52 120 66 166 52 180 46 204 62 176 80 120 78 64 80 36 62z', '#eec25a') + flower(158, 48, 8, '#fff'),
    crown: () => P('M86 40L80 8l18 14 22-20 22 20 18-14-6 32q-34 10-68 0z', '#ffc21a') + P('M86 40q34 10 68 0l-1 8q-33 9-66 0z', '#e09b00') + C(120, 27, 5.5, '#e0364c') + C(98, 31, 4, '#2f8fe0') + C(142, 31, 4, '#2f8fe0') + C(80, 8, 4, '#fff3bf') + C(120, 2, 4.5, '#fff3bf') + C(160, 8, 4, '#fff3bf'),
    knit: () => P('M56 78Q54 10 120 10T184 78z', '#fff4e6') + L('M78 26l4 46M99 15l3 50M120 12v52M141 15l-3 50M162 26l-4 46', '#ecd7bd', 3.5) + P('M52 70Q120 50 188 70l0 18Q120 68 52 88z', '#e0525c') + C(120, 8, 14, '#e0525c'),
    witch: () => P('M78 54Q100 30 108 2 124-22 150-14 138-8 140 4 146 32 166 54z', '#5a35a8') + P('M76 56Q82 48 86 42 120 54 158 42 164 48 168 56 120 70 76 56z', '#ffd23d') + P('M30 66Q58 48 76 54 120 68 168 54 184 48 212 66 178 84 120 80 62 84 30 66z', '#47288c') + star(122, 52, 9, '#fff3bf'),
    ribbonR: () => hat.ribbon(),
    ribbonB: () => P('M150 48L128 28q-10 22 4 34zM150 48l24-18q9 24-6 34z', '#2f8fe0') + C(150, 48, 7, '#1b5fa8'),
    ribbonG: () => P('M150 46L122 22q-12 26 5 40zM150 46l30-22q11 28-7 40z', '#ffc21a') + P('M146 54l-12 26 9-2 4 8 8-28zM154 54l14 24-9-1-3 8-7-28z', '#e8a800') + C(150, 48, 8, '#c98500') + star(178, 20, 6, '#fff6c9'),
    topper: () => P('M84 52L78-8q42-12 84 0l-6 60z', '#34304a') + P('M82 32l2 20h72l2-20q-38 10-76 0z', '#d81e62') + P('M48 58Q60 44 80 46 120 58 160 46 180 44 192 58 160 72 120 70 80 72 48 58z', '#221f33') + L('M90 0l4 26', '#ffffff55', 6),
    crownF: () => L('M62 72Q84 44 120 44T178 72', '#3f9a4b', 7) + flower(66, 70, 8, '#ff7aa6') + flower(84, 55, 9, '#fff') + flower(107, 47, 9, '#b48cf2') + flower(133, 47, 9, '#ff7aa6') + flower(156, 55, 9, '#fff') + flower(174, 70, 8, '#b48cf2'),
    jewel: () => P('M84 42L74 2l22 16L120-10l24 28 22-16-10 40q-36 10-72 0z', '#f4f0ff', 'stroke="#8d7bd0" stroke-width="3" stroke-linejoin="round"') + P('M84 40q36 10 72 0l-1 11q-35 9-70 0z', '#8a2bd0') + P('M120 8l9 11-9 13-9-13z', '#e0364c') + P('M97 22l6 7-6 9-6-9zM143 22l6 7-6 9-6-9z', '#17b3a3') + C(74, 2, 5, '#ffc21a') + C(120, -11, 6, '#4fc3ff') + C(166, 2, 5, '#ffc21a'),
    kanzashi: () => flower(170, 72, 11, '#ff7aa6') + flower(180, 90, 7, '#ffe08a', '#ff7aa6') + L('M172 88v22M164 86v16', '#ffd23d', 2.5) + C(172, 112, 4, '#ff7aa6') + C(164, 104, 4, '#fff'),
    ribbon: () => P('M150 48L128 28q-10 22 4 34zM150 48l24-18q9 24-6 34z', '#e0364c') + C(150, 48, 7, '#b01f36'),
    twinband: () => P('M64 98l-18-10v18zM64 98l12-12v20zM176 98l18-10v18zM176 98l-12-12v20z', '#ffd23d') + C(64, 98, 5, '#e09b00') + C(176, 98, 5, '#e09b00'),
  };
  const extra = {
    muffler: (a = '#39bfa4', b = '#2a9d86') => P('M134 178l22 4-4 48-20-3z', b) + L('M134 222l18 3', '#fff', 3) + P('M84 162Q120 186 156 162l5 15Q120 202 79 177z', a) + L('M98 172l-3 13M120 178v14M142 172l3 13', '#fff', 3),
    glasses: c => C(94, 122, 16, '#ffffff33', `stroke="${c}" stroke-width="4"`) + C(146, 122, 16, '#ffffff33', `stroke="${c}" stroke-width="4"`) + L('M110 120q10-5 20 0', c, 4),
    sun: () => P('M76 110h38q3 28-18 28T76 110zM126 110h38q1 28-20 28T126 110z', '#1c1630') + L('M72 111h96', '#1c1630', 5) + L('M88 117l-5 10M138 117l-5 10', '#ffffff88', 4),
    mono: () => C(146, 122, 16, '#ffffff44', 'stroke="#d99a00" stroke-width="4"') + L('M160 131q10 18 2 42', '#d99a00', 2.5, 'stroke-dasharray="4 3"'),
    star: () => [94, 146].map(x => star(x, 122, 23, '#ffffff44').replace('/>', ' stroke="#ff9d00" stroke-width="4.5" stroke-linejoin="round"/>')).join('') + L('M112 118h16', '#ff9d00', 4),
    bow: () => P('M120 178l-22-12v24zM120 178l22-12v24z', '#3a56d4') + C(120, 178, 6, '#24389a'),
    pearl: () => [[97, 168], [102, 175], [110, 180], [120, 182], [130, 180], [138, 175], [143, 168]].map(a => C(...a, 4.8, '#c9bfd8') + C(a[0] - .7, a[1] - .8, 3.8, '#fffdf7')).join(''),
    medal: () => L('M102 168L120 196 138 168', '#2f6fe0', 7) + C(120, 206, 13, '#ffc21a', 'stroke="#b87400" stroke-width="3"') + star(120, 206, 7, '#fff3bf'),
    balloon: () => L('M164 232Q186 180 204 126', '#ffffffcc', 2.5) + E(208, 92, 27, 32, '#ff5f7e') + P('M203 123h9l3 7h-15z', '#d8405f') + E(199, 80, 6, 10, '#ffffff88') + C(164, 233, 7.5, SK),
    bouquet: () => P('M96 214L120 268 144 214z', '#fff') + P('M110 214l10 54 8-54z', '#ffd9e6') + flower(100, 206, 9, '#ff7aa6') + flower(140, 206, 9, '#ff7aa6') + flower(120, 200, 10, '#fff') + flower(110, 217, 8, '#ffd23d', '#e09b00') + flower(131, 217, 8, '#b48cf2') + L('M112 240h16', '#e0364c', 5) + C(106, 240, 8, SK) + C(134, 240, 8, SK),
    wand: () => L('M164 236L186 184', '#8a5238', 6) + star(189, 174, 17, '#ffd23d') + star(208, 200, 5, '#fff') + star(204, 150, 6, '#fff'),
  };
  const box = (c, y = -14, h = 210) => `<rect x="-20" y="${y}" width="260" height="${h}" fill="${c}"/>`;
  // 女の子だけの背景。ほかは pig.js と共通
  const bg = {
    snow: box('#a9cdf0') + '<path d="M196 150h-34l20-44h-10l24-52 24 52h-10l20 44zM12 152h-26l14-32h-7l17-38 17 38h-7l14 32z" fill="#4d8f86"/><path d="M196 54l10 22h-20zM10 82l7 16H3z" fill="#fff"/><path d="M-20 142q70-26 130-6t130-8v68H-20z" fill="#fff"/>' + [[-6, 14], [34, 34], [140, 8], [156, 60], [226, 30], [20, 70], [150, 104], [232, 96]].map(a => C(...a, 4, '#fff')).join(''),
    fire: box('#1f2456') + [[14, 34, 34, '#ff7aa6'], [196, 28, 38, '#ffd23d'], [224, 100, 22, '#7ff0d0'], [158, 82, 16, '#ff9d5c']].map(([x, y, q, c]) => Array.from({ length: 14 }, (_, i) => { const t = i * Math.PI / 7; return L(`M${(x + q * .3 * Math.cos(t)).toFixed(1)} ${(y + q * .3 * Math.sin(t)).toFixed(1)}L${(x + q * Math.cos(t)).toFixed(1)} ${(y + q * Math.sin(t)).toFixed(1)}`, c, 3); }).join('')).join('') + '<path d="M-20 160q130-20 260 0v36H-20z" fill="#2f3a7a"/>',
  };
  // 足もとのブタの貯金箱
  const bank = coin => `<g transform="translate(168 236) scale(.42)"><path d="M62 150h28v28H66zM142 150h30l-4 28h-24z" fill="#d94673"/><path d="M196 100q20-4 12-20t-14 0" fill="none" stroke="#e0557f" stroke-width="8"/><ellipse cx="118" cy="112" rx="82" ry="58" fill="#ff9db8"/><path d="M36 62L38 26q22 4 32 24zM104 58l12-30q-22-2-34 16z" fill="#e0557f"/><ellipse cx="70" cy="90" rx="46" ry="42" fill="#ffb3c8"/><ellipse cx="70" cy="102" rx="21" ry="15" fill="#f0688f"/><path d="M63 98v8M77 98v8" stroke="#7d1f43" stroke-width="7" stroke-linecap="round"/><path d="M44 84q7-10 14 0M82 84q7-10 14 0" fill="none" stroke="#2f1640" stroke-width="6" stroke-linecap="round"/><path d="M124 57h30" stroke="#7d1f43" stroke-width="8" stroke-linecap="round"/><g class="coin"><circle cx="138" cy="24" r="24" fill="#ffc21a" stroke="#b87400" stroke-width="5"/><path d="M138 13v22" stroke="#b87400" stroke-width="7"/></g></g>`;
  // 商品の id と絵の対応。ここにないものは同じ名前の絵を使う
  const HAT = { ribbon: 'ribbonB', flower: 'crownF', witchhat: 'witch' }, HCOL = { black: 'black', blond: 'blond', pinkhair: 'pink', silverhair: 'silver' };
  const FACE = { glasses: () => extra.glasses('#2f1640'), glassesR: () => extra.glasses('#d8232f'), sun: extra.sun, mono: extra.mono, star: extra.star };
  const NECK = { scarf: () => extra.muffler(), scarfR: () => extra.muffler('#e0364c', '#b01f36'), bow: extra.bow, pearl: extra.pearl, medal: extra.medal };
  const HOLD = { balloon: extra.balloon, bouquet: extra.bouquet, wand: extra.wand };
  const crops = { bust: '34 6 172 172', hat: '28 -30 184 208', hair: '4 -4 232 244', hcol: '28 14 184 176', face: '52 72 136 108', neck: '58 112 124 124', body: '24 150 192 160', hold: '40 40 200 246' };
  function draw(mood = 'calm', w = {}, coin = false, part = '') {
    const h = HAIR[HCOL[w.hcol] || 'brown'], hatK = HAT[w.hat] || w.hat, H = Object.hasOwn(hat, hatK || '') ? hat[hatK] : null;
    const cover = ['straw', 'knit', 'topper', 'witch'].includes(hatK), hs = Object.hasOwn(back, w.hair || '') ? w.hair : 'long';
    const scene = !part || part === 'bg' ? bg[w.bg] || PIG.bg[w.bg] : '', fit = Object.hasOwn(outfit, w.body || '') ? outfit[w.body] : outfit.casual;
    const me = (part ? '' : E(120, 298, 58, 7, '#00000022')) + (hs === 'up' && cover ? P('M60 96Q58 138 86 152L154 152Q182 138 180 96z', h[1]) : back[hs](h)) + fit()
      + P('M64 104C64 62 176 62 176 104 176 140 150 165 120 166 90 165 64 140 64 104z', SK) + face(mood) + front(h) + brow(mood) + (H ? H() : '')
      + (FACE[w.face]?.() || '') + (NECK[w.neck]?.() || '') + (HOLD[w.hold]?.() || '') + (part && part !== 'bg' ? '' : bank());
    return `<svg class="pig girl${coin ? ' pay' : ''}${scene ? ' scene' : ''}" viewBox="${scene ? '-20 -14 260 210' : crops[part] || '14 -26 250 346'}" role="img" aria-label="女の子とブタの貯金箱"><defs>${PIG.defs}</defs>${scene ? `${scene}<g transform="translate(20 8) scale(.57)">${me}</g>` : me}</svg>`;
  }
  return { draw, has: (slot, k) => !!({ hat: hat[HAT[k] || k], hair: back[k], hcol: HCOL[k], face: FACE[k], neck: NECK[k], body: outfit[k], hold: HOLD[k], bg: bg[k] || PIG.bg[k] }[slot]) };
})();
if (typeof module !== 'undefined') module.exports = GIRL;
