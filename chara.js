// 主役のペン先ロボと、おしゃれの絵。CHARA.draw(mood, wear, coin, part) が SVG を返す
// mood: calm ふだん / glad 正解 / joy 全問正解 / sad 不正解
// part: 'bust' テスト中の丸い枠、部位名ならその部分だけ、なしなら全身
// wear の値（商品 id）は logic.js の RULE.wear と同じ
const CHARA = (() => {
const L='#2b2a3a',W='#fffdf6',R='#e8604f',G='#f5c04a',CY='#8be6f0',Y='#ffe07a';
const p=(d,f='none',w=6,s=L)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const f=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const g=(t,b,c='')=>`<g transform="${t}"${c?` class="${c}"`:''}>${b}</g>`;
const ci=(x,y,r,c,w=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${L}" stroke-width="${w}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const pt=(x,y,r,n,k=1)=>Array.from({length:n},(_,i)=>{const q=i%2?r*k:r,t=Math.PI*(2*i/n-.5);return [(x+q*Math.cos(t)).toFixed(1),(y+q*Math.sin(t)).toFixed(1)];});
const starD=(x,y,r)=>'M'+pt(x,y,r,10,.48).map(a=>a.join(' ')).join('L')+'Z';
const star=(x,y,r,c=G,w=0)=>w?p(starD(x,y,r),c,w):f(starD(x,y,r),c);
const flower=(x,y,r,c,m=G,w=4)=>{const q=pt(x,y,r*.62,5);return q.map(a=>ci(a[0],a[1],r*.46,c,w)).join('')+q.map(a=>dot(a[0],a[1],r*.46-w/2+.3,c)).join('')+dot(x,y,r*.5,c)+dot(x,y,r*.32,m);};
const bow=(x,y,k,r,c,d,tails='')=>g(`translate(${x} ${y}) rotate(${r}) scale(${k})`,tails+p('M0 0C-12 -26 -40 -32 -46 -20C-51 -4 -48 16 -40 23C-24 25 -8 12 0 0Z',c)+p('M0 0C12 -26 40 -32 46 -20C51 -4 48 16 40 23C24 25 8 12 0 0Z',c)+p('M-32 -8L-14 -1M32 -8L14 -1','none',4,d)+p('M-10 -11C-4 -14 4 -14 10 -11C13 -4 13 4 10 11C4 14 -4 14 -10 11C-13 4 -13 -4 -10 -11Z',c));
const rr=(x,y,w,h,r)=>`M${x+r} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h-r}Q${x+w} ${y+h} ${x+w-r} ${y+h}H${x+r}Q${x} ${y+h} ${x} ${y+h-r}V${y+r}Q${x} ${y} ${x+r} ${y}Z`;
const ln=(d,c,w,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
let n=0;

// ===== 体 =====
const BODY='M200 62C136 62 90 112 92 176C94 236 136 262 146 314H254C264 262 306 236 308 176C310 112 264 62 200 62Z';
const HAND='M0 -30C18 -30 25 -12 24 8C23 24 12 32 0 32C-12 32 -23 24 -24 8C-25 -12 -18 -30 0 -30Z';
const COL={black:'#56546a',lemon:'#f6d66a',mint:'#8fd3bd',navy:'#5a6cb0',orange:'#f2a05c',pink:'#f4a3b8',lilac:'#c9b6ea'};
const grid=(q,o=0)=>[84,118,146,180,214,242,270,298].flatMap((y,j)=>[0,1,2,3,4,5].map(i=>q(98+i*42+(j%2?21:0),y+o,i,j))).join('');
const CG=(id,a,b)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
// 柄。base があるものは体の色も、hand があるものは手の色も変わる
const PAT={
 band:{d:[[84,9],[250,9],[268,5]].map(([y,h])=>ln(`M60 ${y-6}Q200 ${y+(y<100?-14:20)} 340 ${y-6}`,'#b57d1c',h+4)+ln(`M60 ${y-6}Q200 ${y+(y<100?-14:20)} 340 ${y-6}`,G,h)).join('')},
 sakura:{d:grid((x,y,i,j)=>(i+j)%2?flower(x,y,15,'#f9b9c9',G,0):dot(x,y,3.5,'#f9b9c9'))},
 marble:{base:'#e6ecf8',d:['M60 110C110 70 140 120 190 84S290 60 340 110','M60 150C100 130 110 170 124 200S150 260 210 246S280 220 340 250','M60 250C110 230 130 290 190 280S260 300 340 290','M270 60C262 110 300 130 296 170S300 220 340 220'].map((d,i)=>ln(d,'#c3d0ec',16)+ln(d,'#9fb3dd',4)).join('')},
 sunset:{d:CG('gs','#8f86d8','#ffc9a0')+f('M60 40H340V340H60Z','url(#gs)')},
 gold:{base:'#f2bd42',hand:1,d:f('M96 40L150 40L80 300L40 300ZM176 40L192 40L112 330L96 330Z','#fbe08a')+[[262,100,12],[288,196,9],[134,250,10],[236,272,11]].map(a=>star(...a,'#fff6c9')).join('')},
 rainbow:{d:['#ef7f8e','#f4a45f','#f6d66a','#8fcf98','#7fb6e4','#b59ae0'].map((c,i)=>f(`M40 ${46+i*46}Q200 ${76+i*46} 360 ${46+i*46}V360H40Z`,c)).join('')}};

// ===== ペン先 =====
const TIP='M154 322H246C246 352 224 384 204 410Q200 415 196 410C176 384 154 352 154 322Z';
const metal=(c,d,sl=L)=>p(TIP,c)+f('M226 325H243C243 350 224 380 204 405Q222 366 226 325Z',d)+ln('M200 362V400',sl,4)+dot(200,356,8,sl);
const NIB={
 base:()=>metal(G,'#dd9a2c'),
 nibSilver:()=>metal('#dbe3ec','#aab8c8'),
 nibCopper:()=>metal('#dc9070','#b96c50'),
 nibRose:()=>metal('#f4b8b4','#d98f92'),
 nibBlued:()=>metal('#5f7fd0','#6a55b0'),
 nibBlack:()=>metal('#56546a','#3f3d52','#f5c04a'),
 nibBicolor:()=>metal(G,'#dd9a2c')+f('M200 336C214 344 222 356 222 366C216 384 208 396 200 408C192 396 184 384 178 366C178 356 186 344 200 336Z','#e6ecf3')+ln('M200 336C214 344 222 356 222 366M200 336C186 344 178 356 178 366',L,3)+ln('M200 362V400',L,4)+dot(200,356,8,L)+p(TIP),
 nibFire:()=>p('M162 322H238L246 340H154Z','#8d9bad',5)+p('M160 340C140 368 160 392 176 398C178 408 188 418 200 428C212 418 222 408 224 398C240 392 260 368 240 340Z',R)+f('M174 343C164 368 176 384 188 390C190 400 196 408 200 412C204 408 210 400 212 390C224 384 236 368 226 343Z','#f9a94a')+f('M188 343C182 362 192 376 200 386C208 376 218 362 212 343Z','#fff0a8'),
 nibDiamond:()=>p('M152 322H248L254 344L200 414L146 344Z','#bfe3f7')+f('M176 344H224L200 410Z','#e8f7ff')+f('M224 344H252L200 412Z','#93c4ea')+ln('M146 344H254M176 344L200 412L224 344M176 344L164 322M176 344L200 322L224 344L236 322',L,4)+star(262,322,10,'#fff')+star(138,374,8,'#fff')};

// ===== 書いた線。どれもペン先（200,412）で終わる =====
const wav='M12 416C24 388 40 388 44 410S62 430 72 408S92 388 98 410S116 430 128 410S152 398 158 412S184 420 200 412';
const pen=(d,c,w=9)=>ln(d,L,w+7)+ln(d,c,w);
const INKS={inkBlue:()=>pen(wav,'#4a86c5'),
 inkLoop:()=>pen('M10 410C34 418 52 402 50 386C48 370 28 372 30 390C32 414 76 420 90 396C98 380 84 368 76 380C66 398 96 422 124 408C142 398 138 376 124 380C108 388 122 418 152 416C172 416 184 414 200 412','#5fb58f',8),
 inkCursive:()=>pen('M50 390C40 378 16 384 16 402C16 420 42 418 50 392C48 408 52 416 62 412C78 404 88 378 86 362C84 350 74 354 73 368C72 390 72 414 84 414C98 412 100 394 90 390C98 398 108 398 118 392M142 390C132 380 114 388 115 402C117 420 140 418 154 410C170 402 184 414 200 412','#7f6cc4',7),
 inkHeart:()=>pen('M8 414C34 420 62 418 84 414C60 398 42 384 50 368C58 356 76 360 80 376C84 360 104 356 110 368C116 384 100 400 84 414C120 420 160 416 200 412','#ef7f98',8),
 inkStar:()=>pen(wav,'#ffe07a',6)+[[30,376,13],[84,370,10],[128,382,12]].map(a=>star(...a,'#ffe07a',5)).join(''),
 inkRainbow:()=>`<linearGradient id="rb" gradientUnits="userSpaceOnUse" x1="12" y1="0" x2="200" y2="0">${['#ef7f8e','#f4a45f','#f6d66a','#8fcf98','#7fb6e4','#b59ae0'].map((c,i)=>`<stop offset="${i/5}" stop-color="${c}"/>`).join('')}</linearGradient>`+pen(wav,'url(#rb)',12)};

// ===== 顔（画面の目と、めがね） =====
const two=q=>q(160,-1)+q(240,1);
const EYES={
 base:two(x=>`<ellipse cx="${x}" cy="180" rx="12" ry="18" fill="${CY}"/>`),
 eyeLine:two(x=>ln(`M${x} 164V196`,CY,9)),
 eyeSquare:two(x=>`<rect x="${x-15}" y="165" width="30" height="30" rx="5" fill="${CY}"/>`),
 eyeSleepy:two(x=>f(`M${x-18} 178H${x+18}C${x+18} 202 ${x-18} 202 ${x-18} 178Z`,CY)+ln(`M${x-20} 176H${x+20}`,CY,6)),
 eyeRing:two(x=>`<circle cx="${x}" cy="180" r="15" fill="none" stroke="${CY}" stroke-width="8"/>`),
 eyeSharp:two((x,m)=>f(`M${x+m*20} 162L${x-m*18} 176C${x-m*18} 198 ${x+m*18} 202 ${x+m*20} 162Z`,CY)),
 eyeCursor:ln('M146 164L166 180L146 196',CY,9)+ln('M186 197H214',CY,9),
 eyeOne:`<ellipse cx="200" cy="180" rx="30" ry="30" fill="none" stroke="${CY}" stroke-width="8"/>`+dot(200,180,13,CY),
 eyeWave:ln('M138 180h12l8 -20l12 40l12 -52l12 62l12 -46l10 26l8 -10h38',CY,7),
 eyeStar:two(x=>`<path d="${starD(x,180,22)}" fill="${Y}" stroke="${Y}" stroke-width="5" stroke-linejoin="round"/>`)};
const smile=ln('M190 197Q200 209 210 197',CY,6),arcs=two(x=>ln(`M${x-15} 186C${x-10} 165 ${x+10} 165 ${x+15} 186`,CY,9)),openM=(c=CY)=>f('M187 195H213C213 213 187 213 187 195Z',c);
const droop=two((x,m)=>g(`rotate(${m*14} ${x} 180)`,ln(`M${x-13} 180H${x+13}`,CY,9)))+ln('M191 207Q200 197 209 207',CY,6);
// 顔ごとの表情。ここにない顔は、正解=その目のまま+笑った口、全問正解=にっこり目+開いた口、不正解=共通の困り顔
const OWN={
 sun:{glad:g('translate(0 10)',smile),joy:g('translate(0 11)',openM()),sad:ln('M190 218Q200 207 210 218',CY,6)},
 eyeStar:{glad:EYES.eyeStar+ln('M190 197Q200 209 210 197',Y,6),joy:g('translate(200 176) scale(1.14) translate(-200 -180)',EYES.eyeStar)+openM(Y)},
 eyeCursor:{glad:ln('M146 164L166 180L146 196',CY,9)+ln('M184 188Q200 208 216 188',CY,9),joy:ln('M144 162L166 176L144 190M256 162L234 176L256 190',CY,9)+openM(),sad:ln('M142 166L164 194M164 166L142 194',CY,9)+ln('M186 197H214',CY,9)},
 eyeOne:{glad:g('translate(200 170) scale(.8) translate(-200 -180)',EYES.eyeOne)+ln('M186 204Q200 217 214 204',CY,6),joy:ln('M170 184C178 146 222 146 230 184',CY,10)+openM(),sad:f('M168 178H232C232 214 168 214 168 178Z',CY)+dot(200,190,9,'#34385c')+ln('M164 176H236',CY,7)},
 eyeWave:{glad:g('translate(0 -10) translate(200 180) scale(1 .7) translate(-200 -180)',EYES.eyeWave)+ln('M186 203Q200 216 214 203',CY,6),joy:ln('M138 170l10 14l7 -30l10 52l9 -42l12 46l13 -40l13 42l11 -48l10 40l9 -50l10 30l8 -14',CY,7),sad:ln('M138 184H262',CY,7)}};
const MOOD=Object.fromEntries([['glad',w=>(EYES[w.face]||EYES.base)+smile],['joy',()=>arcs+openM()],['sad',()=>droop]].map(([m,d])=>[m,w=>OWN[w.face]?.[m]||d(w)]));
const LENS={
 sun:[155,247].map(x=>p(`M${x-33} 214H${x+33}C${x+35} 244 ${x+20} 258 ${x} 258C${x-20} 258 ${x-35} 244 ${x-33} 214Z`,'#3a3850')+p(`M${x-14} 224L${x-20} 238M${x-2} 224L${x-11} 244`,'none',5,'#8f8cb0')).join('')+p('M118 214H284','none',7),
 mono:`<circle cx="247" cy="232" r="31" fill="#cfeaf2" fill-opacity=".12" stroke="${L}" stroke-width="11"/><circle cx="247" cy="232" r="31" fill="none" stroke="${G}" stroke-width="5"/>`+p('M274 250C290 266 288 290 274 306','none',8)+p('M274 250C290 266 288 290 274 306','none',3,G)};
const spec=c=>`<g fill="#fff" fill-opacity=".08"><circle cx="155" cy="232" r="29" stroke="${L}" stroke-width="${c?10:6}"/><circle cx="247" cy="232" r="29" stroke="${L}" stroke-width="${c?10:6}"/></g>`+p('M184 230C192 224 210 224 218 230','none',c?10:6)+(c?`<g fill="none" stroke="${c}" stroke-width="4.5"><circle cx="155" cy="232" r="29"/><circle cx="247" cy="232" r="29"/></g>`+p('M184 230C192 224 210 224 218 230','none',4.5,c):'');
LENS.glassesR=spec(R);
const halo=(d,w)=>`<g fill="none" stroke="${W}" stroke-width="${w}" stroke-linejoin="round">${d}</g>`;
const sunD=[155,247].map(x=>`<path d="M${x-33} 214H${x+33}C${x+35} 244 ${x+20} 258 ${x} 258C${x-20} 258 ${x-35} 244 ${x-33} 214Z"/>`).join('')+'<path d="M118 214H284"/>';
const lens=k=>LENS[k]?g('translate(200 180) scale(.9) translate(-201 -232)',(k=='sun'?halo(sunD,15):'')+LENS[k]):'';

// ===== 頭。under=体の後ろ、cut=つばの内側に頭を隠す高さ =====
const tails='M-4 6L-26 48L-12 44L-4 56L8 10ZM4 6L26 48L12 44L4 56L-8 10Z';
const HAT={
 ribbon:{d:bow(128,82,.92,-34,'#4a86c5','#2f639b')},
 straw:{cut:112,d:p('M116 98C108 30 150 0 205 0C260 0 302 30 294 98Z','#f2d487')+p('M134 34C150 20 170 14 188 13M150 52C180 42 230 42 262 52','none',4,'#c9a24a')+p('M114 98C112 88 112 78 114 68C170 56 240 56 296 68C298 78 298 88 296 98Z','#4a86c5')+p('M28 118C64 80 110 90 205 90C300 90 346 80 382 118C330 148 80 148 28 118Z','#eec565')+p('M62 118C110 130 300 130 348 118','none',4,'#c9a24a')+flower(270,84,24,'#fff')},
 beret:{d:p('M96 126C62 66 132 12 212 16C304 18 350 74 314 126C252 96 158 96 96 126Z','#a8403f')},
 knit:{d:p('M96 126C90 56 142 22 205 22C268 22 320 56 314 126Z','#4f9a6b')+p('M88 118C150 92 260 92 322 118L320 154C260 130 150 130 90 154Z','#f6efdf')+[126,164,204,244,282].map((x,i)=>p(`M${x} ${[112,105,103,105,111][i]}V${[134,127,125,127,133][i]}`,'none',4,'#c9b993')).join('')},
 witchhat:{cut:112,d:p('M118 104C152 74 166 20 236 -34C232 -12 250 -4 276 2C252 18 270 72 294 104Z','#5b4a86')+p('M124 100C170 82 240 82 290 100L284 74C240 62 172 62 142 76Z',G)+p('M46 124C104 74 304 74 364 124C304 142 108 142 46 124Z','#5b4a86')},
 topper:{cut:100,d:g('rotate(-6 205 100)',p('M140 98L126 -22C170 -36 240 -36 284 -22L270 98Z','#4a4760')+p('M137 72L140 100H270L273 72C230 60 180 60 137 72Z',R)+p('M70 108C96 82 130 90 205 90C280 90 314 82 340 108C300 132 110 132 70 108Z','#4a4760')+p('M150 0L156 44','none',7,'#77739a'))},
 flower:{d:p('M98 138C116 96 156 78 205 76C250 76 284 92 306 124','none',14)+p('M98 138C116 96 156 78 205 76C250 76 284 92 306 124','none',5,'#4f9a6b')+[[100,138,21,'#f29bb0'],[128,104,24,'#fff'],[167,84,24,'#b9a0e0'],[209,77,26,'#f29bb0'],[250,86,24,'#fff'],[286,106,22,'#b9a0e0']].map(a=>flower(...a)).join('')},
 jewel:{d:p('M132 72L108 -12L156 22L205 -42L254 22L302 -12L278 72C230 56 180 56 132 72Z','#f3eefc')+p('M132 72C180 56 230 56 278 72L275 96C228 80 182 80 135 96Z','#7a5fb0')+p('M205 -6L220 16L205 38L190 16Z',R,4)+p('M160 28L169 41L160 54L151 41ZM250 28L259 41L250 54L241 41Z','#57b7a8',4)+ci(108,-14,9,G,4)+ci(302,-14,9,G,4)+ci(205,-44,10,'#8fd0ea',4)+[166,205,244].map((x,i)=>dot(x,[79,74,79][i],5,G)).join('')},
 ribbonG:{d:bow(126,78,1.12,-30,G,'#c98f1e',p(tails,'#e0a62c'))+star(186,48,13,'#fff6c9',4)+star(76,132,12,'#fff6c9',4)},
 crown:{d:g('translate(206 107) scale(1.04)',p('M-56 2L-68 -54C-68 -60 -62 -62 -58 -58L-32 -34L-6 -76C-3 -81 3 -81 6 -76L32 -34L58 -58C62 -62 68 -60 68 -54L56 2C28 12 -28 12 -56 2Z',G)+f('M64 -52C67 -56 66 -58 64 -56L53 0C28 9 -28 9 -53 0L-54 -5C-28 3 24 3 46 -4Z','#dd9a2c')+[[0,-16,10,12,R],[-32,-14,6,8,'#4a6fc5'],[32,-14,6,8,'#4a6fc5']].map(([x,y,a,b,c])=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${L}" stroke-width="4.5"/>`).join(''))},
 drop:{d:'',under:ln('M200 66C198 50 200 40 204 30',L,8)+g('translate(206 6) rotate(10)',p('M0 -44C6 -26 26 -14 26 8C26 24 14 34 0 34C-14 34 -26 24 -26 8C-26 -14 -6 -26 0 -44Z','#4a6fc5')+ln('M-12 6C-12 12 -9 17 -4 19','#fff',5))},
 cap:{d:p('M98 124C94 58 122 6 205 4C288 6 316 58 312 124C260 100 150 100 98 124Z','#33406f')+f('M296 112C304 60 280 20 236 8C296 14 316 60 309 120Z','#27315a')+ln('M124 84C128 62 138 44 154 32','#66739f',7)+p('M89 114C150 90 260 90 321 114L320 138C260 114 150 114 90 138Z',G)+p('M186 6C186 -8 224 -8 224 6C212 9 198 9 186 6Z',G,5)+p('M256 30C274 24 292 40 298 62L312 150C314 170 292 172 290 154L276 70C273 56 252 50 256 30Z',G)}};

// ===== 首 =====
const scarf=(c,d)=>p('M176 304L160 352L186 357L202 312Z',c)+p('M165 337L190 343','none',4,d)+p('M148 282C170 304 234 304 256 282L253 308C228 326 176 326 151 308Z',c)+p('M176 303L174 316M228 303L230 316','none',4,d);
const NECK={
 scarf:scarf('#4f9a6b','#2f6b47'),scarfR:scarf(R,'#b8453c'),
 bow:bow(202,316,.66,0,'#4a6fc5','#2c4a92'),
 pearl:[[158,298],[167,309],[178,317],[190,322],[202,324],[214,322],[226,317],[237,309],[246,298]].map(a=>ci(a[0],a[1],7,'#fffdf6',4)).join(''),
 medal:p('M170 296L202 346L234 296','none',17)+p('M170 296L202 346L234 296','none',8,'#4a6fc5')+ci(202,352,19,G,6)+star(202,352,10,'#fff6c9')
};

// ===== 持ちもの。手の位置を原点に描く =====
const HOLD={
 pencil:g('rotate(16)',p('M-13 34V-104L0 -138L13 -104V34Z',G)+f('M-10 -103L0 -132L10 -103Z','#fbe3bd')+f('M-4 -121L0 -133L4 -121Z',L)+p('M-13 -103H13M0 -100V20','none',4)+p('M-13 20H13V38C13 46 -13 46 -13 38Z','#f08f8a')),
 book:g('translate(38 -4)',p('M-40 -44H40V10C40 38 14 54 0 62C-14 54 -40 38 -40 10Z','#3f6fa8')+p('M-24 -28H24V8C24 26 10 36 0 42C-10 36 -24 26 -24 8Z',W,4)+p('M-11 18L0 -16L11 18M-7 7H7','none',6,R)),
 lens:g('rotate(18)',p('M0 26V-34','none',20)+p('M0 26V-34','none',9,'#a8703f')+`<circle cy="-66" r="32" fill="#cfeaf2" stroke="${L}" stroke-width="16"/><circle cy="-66" r="32" fill="none" stroke="${G}" stroke-width="6"/>`+p('M-14 -72C-12 -80 -6 -84 2 -85','none',6,'#fff')),
 candy:g('rotate(14)',p('M0 30V-40','none',14)+p('M0 30V-40','none',5,W)+ci(0,-64,29,'#f29bb0',6)+p('M0 -64C8 -72 14 -58 2 -52C-16 -46 -22 -70 -6 -80','none',6,'#fff')),
 balloon:p('M0 24C-6 -40 34 -80 46 -152','none',4.5)+g('translate(-38 0)',p('M84 -168L74 -152H94Z','#c74538',5)+p('M84 -246C114 -246 126 -222 122 -204C118 -184 100 -168 84 -168C68 -168 50 -184 46 -204C42 -222 54 -246 84 -246Z',R)+p('M62 -212C62 -222 68 -230 76 -232','none',7,'#f7b3aa')),
 bouquet:g('rotate(14)',p('M-10 30L-38 -34H38L10 30Z',W)+p('M-10 28L-14 -30M10 28L14 -30','none',4,'#ddd0b8')+flower(-28,-44,23,'#f29bb0')+flower(28,-44,23,'#b9a0e0')+flower(0,-68,24,'#fbe3a0',R)+flower(0,-36,24,'#fff')+bow(0,16,.4,0,R,'#b8453c')),
 wand:g('rotate(16)',p('M0 34V-66','none',17)+p('M0 34V-66','none',7,'#a8703f')+star(0,-90,33,G,6)+star(-36,-126,12,'#fff6c9',4)+star(38,-126,13,'#fff6c9',4))
};
HOLD.lens=g('translate(8 -25)',HOLD.lens)+g('rotate(18)',p('M-6 0H6V30H-6Z','#a8703f',5));HOLD.candy=g('translate(6 -25)',HOLD.candy);

// ===== 背中 =====
const capeOf=(c,d)=>g('translate(-2 -94)',p('M156 284C116 320 92 380 80 424C110 416 124 424 140 432C160 420 180 420 202 432C224 420 244 420 264 432C280 424 296 416 326 424C312 380 288 320 248 284Z',c)+f('M150 330C130 360 120 390 116 412L140 424C142 390 146 360 156 336ZM252 330C272 360 282 390 286 412L264 424C262 390 258 360 248 336Z',d));
const BACK={
 tank:[116,284].map((x,i)=>g(`translate(0 -4) rotate(${i?-24:24} ${x} 270)`,p(rr(x-21,206,42,104,16),'#dfeef6')+f(`M${x-18} 270q9 -7 18 0t18 0V294q0 13 -13 13h-10q-13 0 -13 -13Z`,i?'#e8604f':'#4a6fc5')+p(rr(x-13,194,26,16,5),'#3d4d80',5)+ln(`M${x-10} 222V238`,'#fff',6))).join(''),
 jet:[118,282].map((x,i)=>g(`translate(0 16) rotate(${i?-12:12} ${x} 270)`,p(`M${x-15} 300C${x-24} 326 ${x-8} 336 ${x} 354C${x+8} 336 ${x+24} 326 ${x+15} 300Z`,'#f9a94a',5)+f(`M${x-7} 304C${x-10} 318 ${x-3} 324 ${x} 334C${x+3} 324 ${x+10} 318 ${x+7} 304Z`,'#fff0a8')+p(`M${x-22} 226Q${x} 172 ${x+22} 226V286H${x-22}Z`,'#dbe3ec')+f(`M${x-19} 236H${x+19}V250H${x-19}Z`,R)+p(`M${x-16} 286H${x+16}L${x+20} 302H${x-20}Z`,'#6d7a90',5))).join(''),
 cape:capeOf(R,'#b8453c'),capeP:capeOf('#7a65ad','#5b4a86')};

// ===== 背景 =====
const box = (c, y = -14, h = 210) => `<rect x="-20" y="${y}" width="260" height="${h}" fill="${c}"/>`;
const cloud = (x, y) => `<path d="M${x} ${y}q2-12 14-10 6-12 18-6 12-2 12 10 8 6-2 6h-40q-8 0-2 0z" fill="#fff" opacity=".9"/>`;
const coins = (x, n) => Array.from({ length: n }, (_, i) => `<rect x="${x - 15}" y="${176 - i * 9}" width="30" height="8" rx="4" fill="${i % 2 ? '#ffc21a' : '#ffd95a'}" stroke="#b87400" stroke-width="1.5"/>`).join('');
const dots = (list, r, c) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const BG = {
    farm: box('#9fdcf7') + '<circle cx="206" cy="16" r="15" fill="#ffe27a"/>' + cloud(-6, 22) + '<path d="M-20 128q70-44 140-12t120-10v90H-20z" fill="#7cc75a"/><path d="M166 106V74l22-18 22 18v32z" fill="#cf4334"/><path d="M160 76l28-24 28 24" fill="none" stroke="#fff" stroke-width="5"/><rect x="180" y="84" width="16" height="22" fill="#fff"/><path d="M-20 150q130-24 260 0v46H-20z" fill="#5aae45"/><g stroke="#fff" stroke-width="5"><path d="M-20 132H40M-20 146H40M-8 122v34M14 122v34M36 122v34"/></g>',
    sea: box('#8fdcf5') + '<circle cx="12" cy="16" r="16" fill="#fff0a0"/>' + cloud(150, 20) + box('#2f9fd6', 92, 60) + '<path d="M-20 108q16-8 32 0t32 0 32 0 32 0 32 0 32 0 32 0 36 0" fill="none" stroke="#bfeaff" stroke-width="4"/><path d="M-20 146q60-18 130-8t130-6v64H-20z" fill="#f4dca0"/><path d="M212 150q6-50-8-82" fill="none" stroke="#9a6a3a" stroke-width="8"/><g fill="#3f9a4b"><path d="M204 68q-30-20-46 6 26-10 46-6zM204 68q30-20 40 8-20-12-40-8zM204 68q-22 4-24 30 10-20 24-30zM204 68q20 6 20 32-6-20-20-32z"/></g>',
    night: box('#1f2a63') + '<path d="M212 4a20 20 0 1 0 10 34 24 24 0 0 1-10-34z" fill="#ffe9a0"/>' + [[-4, 10, 5], [20, 30, 3], [140, 6, 4], [168, 34, 3], [-6, 62, 3], [186, 66, 4], [228, 80, 3], [118, 24, 3], [8, 90, 3]].map(([x, y, r]) => star(x, y, r, 'fill="#fff6c9"')).join('') + '<path d="M-20 138q60-40 124-14t136-18v90H-20z" fill="#2f3f86"/><path d="M-20 156q130-22 260 0v40H-20z" fill="#18204d"/>',
    castle: box('#ffc9b0') + '<circle cx="8" cy="30" r="20" fill="#fff0c4"/>' + '<g fill="#a98bc9"><path d="M150 130V58h14v-12h10v12h12v-12h10v12h12v-12h10v12h12v72z"/><path d="M142 130V40h22v90zM220 130V40h22v90z"/></g><g fill="#7a4fa8"><path d="M138 42l15-36 15 36zM216 42l15-36 15 36zM172 46l17-34 17 34z"/></g><g fill="#ffe9a0"><rect x="149" y="60" width="8" height="14" rx="4"/><rect x="227" y="60" width="8" height="14" rx="4"/><path d="M178 130v-22q11-16 22 0v22z"/></g><path d="M-20 136q80-30 260-8v68H-20z" fill="#8cc97a"/><path d="M-20 156q130-20 260 0v40H-20z" fill="#66ab5c"/>',
    vault: box('#59657c') + '<g stroke="#495468" stroke-width="3"><path d="M-20 30h260M-20 78h260M-20 126h260M24-14v44M96 30v48M44 78v48M190 126v30M226 30v48"/></g><circle cx="186" cy="58" r="50" fill="#2f3849"/><circle cx="186" cy="58" r="42" fill="#a9b5c7"/><circle cx="186" cy="58" r="28" fill="#c9d2df"/><g stroke="#4c586d" stroke-width="7" stroke-linecap="round"><path d="M186 38v40M166 58h40M172 44l28 28M200 44l-28 28"/></g><circle cx="186" cy="58" r="8" fill="#ffc21a"/>' + box('#39435a', 160, 40) + coins(-2, 6) + coins(222, 8) + coins(196, 3) + coins(24, 2),
    space: box('#1c1140') + '<ellipse cx="60" cy="40" rx="120" ry="34" fill="#5a2a8a" opacity=".45"/><ellipse cx="190" cy="100" rx="80" ry="30" fill="#2a4a9a" opacity=".45"/>' + dots([[-6, 6], [20, 66], [130, 4], [150, 30], [232, 20], [-10, 100], [170, 70], [222, 110], [116, 34], [10, 24]], 2, '#fff') + '<circle cx="196" cy="34" r="22" fill="#ff9d5c"/><path d="M178 26q18 8 38 2M175 38q20 8 42 0" stroke="#e0703a" stroke-width="4" fill="none"/><ellipse cx="196" cy="34" rx="38" ry="9" fill="none" stroke="#ffe0a8" stroke-width="5" transform="rotate(-18 196 34)"/><circle cx="4" cy="44" r="13" fill="#4aa8f0"/><path d="M-6 40q8-8 14-2t6 8q-10 4-20-6z" fill="#6fdc8c"/><path d="M-20 150q130-22 260 0v46H-20z" fill="#b9b3cf"/><g fill="#938cb0"><ellipse cx="10" cy="168" rx="18" ry="6"/><ellipse cx="206" cy="172" rx="22" ry="7"/><ellipse cx="190" cy="154" rx="9" ry="3"/></g>',
    snow: box('#a9cdf0') + '<path d="M196 150h-34l20-44h-10l24-52 24 52h-10l20 44zM12 152h-26l14-32h-7l17-38 17 38h-7l14 32z" fill="#4d8f86"/><path d="M196 54l10 22h-20zM10 82l7 16H3z" fill="#fff"/><path d="M-20 142q70-26 130-6t130-8v68H-20z" fill="#fff"/>' + [[-6, 14], [34, 34], [140, 8], [156, 60], [226, 30], [20, 70], [150, 104], [232, 96]].map(a => dot(...a,4,'#fff')).join(''),
    fire: box('#1f2456') + [[14, 34, 34, '#ff7aa6'], [196, 28, 38, '#ffd23d'], [224, 100, 22, '#7ff0d0'], [158, 82, 16, '#ff9d5c']].map(([x, y, q, c]) => Array.from({ length: 14 }, (_, i) => { const t = i * Math.PI / 7; return ln(`M${(x + q * .3 * Math.cos(t)).toFixed(1)} ${(y + q * .3 * Math.sin(t)).toFixed(1)}L${(x + q * Math.cos(t)).toFixed(1)} ${(y + q * Math.sin(t)).toFixed(1)}`, c, 3); }).join('')).join('') + '<path d="M-20 160q130-20 260 0v36H-20z" fill="#2f3a7a"/>',
};

// ===== 合成 =====
const has=(o,k)=>Object.hasOwn(o,k||'')&&k!='base',pick=(o,k)=>has(o,k)?o[k]:'';
const CROP={bust:'14 0 372 372',hat:'62 -42 276 276',body:'70 44 260 292',face:'82 84 236 192',neck:'112 240 176 176',hold:'196 -4 270 330',back:'-6 110 412 250',nib:'112 292 176 146',ink:'-10 280 270 176'};
// 報酬をもらったときに落ちてくるコイン（動きは index.html の .pay .coin）
const COINS=`<g class="coin">${[[40,70],[372,46],[404,130]].map(a=>ci(a[0],a[1],17,G,5)+p(`M${a[0]} ${a[1]-7}V${a[1]+7}`,'none',5,'#b87400')).join('')}</g>`;
const SCREEN=rr(120,130,160,98,49);
// 右と下の影。形の中だけに、ずらした形の外側をぬる
const shade=(d,dx,dy)=>{const i='cs'+ ++n;return `<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})"><path d="M-400 -400H800V800H-400Z${d}" transform="translate(${dx} ${dy})" fill="#4a62a8" fill-rule="evenodd" opacity=".17"/></g>`;};
function draw(mood='calm',w={},coin=false,part=''){
 if(mood!='calm'&&!has(MOOD,mood))mood='calm';
 const P=pick(PAT,w.body),c=P&&P.base||pick(COL,w.body)||W,hc=P?(P.hand?P.base:W):c,H=pick(HAT,w.hat),it=pick(HOLD,w.hold),id='cb'+ ++n,up=mood=='joy';
 const hand=(x,y,r)=>g(`translate(${x} ${y}) rotate(${r})`,p(HAND,hc)+shade(HAND,-9,-7));
 let body=`<clipPath id="${id}"><path d="${BODY}"/></clipPath>`+f(BODY,c)+(P?`<g clip-path="url(#${id})">${P.d}</g>`:'')+shade(BODY,-20,-14)+(P?'':ln('M118 128C128 106 144 92 162 86','#fff',8,.85))+p(BODY);
 if(H.cut)body=`<clipPath id="${id}k"><path d="M-100 ${H.cut}H500V600H-100Z" transform="rotate(-4 200 180)"/></clipPath><g clip-path="url(#${id}k)">${body}</g>`;
 const me=`<ellipse cx="200" cy="422" rx="42" ry="7" fill="#000" opacity=".12"/>`+pick(BACK,w.back)+(has(INKS,w.ink)?INKS[w.ink]():'')+(has(NIB,w.nib)?NIB[w.nib]:NIB.base)()
 +(H.under||'')+body+p(rr(138,302,124,26,13),'#3d4d80')+p(SCREEN,'#34385c')+`<clipPath id="${id}s"><path d="${SCREEN}"/></clipPath><g clip-path="url(#${id}s)"><path d="M110 110H216L140 260H60Z" fill="#fff" opacity=".08"/></g>`
 +(mood=='calm'?(has(EYES,w.face)?EYES[w.face]:EYES.base):MOOD[mood](w))+lens(w.face)
 +(has(NECK,w.neck)?g('translate(200 313) scale(1.12) translate(-202 -304)',NECK[w.neck]):'')+(H?g('rotate(-4 200 180) translate(-5 -8)',H.d):'')
 +(up?hand(50,200,-28):hand(52,262,22))+(it?g('translate(348 252)',it)+hand(348,256,-14):up?hand(350,200,28):hand(348,262,-22))+(part?'':COINS);
 const scene=!part||part=='bg'?pick(BG,w.bg):'';
 return `<svg xmlns="http://www.w3.org/2000/svg" class="chr nib${coin?' pay':''}${scene?' scene':''}" viewBox="${scene?'-20 -14 260 210':CROP[part]||'-26 -66 460 508'}" role="img" aria-label="ペン先ロボ">${scene?`${scene}<g transform="translate(30 14) scale(.4)">${me}</g>`:me}</svg>`;
}
const T={hat:HAT,face:{...EYES,...LENS},body:{...COL,...PAT},nib:NIB,ink:INKS,neck:NECK,hold:HOLD,back:BACK,bg:BG};
return {draw,has:(slot,k)=>has(T,slot)&&has(T[slot],k)};
})();
if (typeof module !== 'undefined') module.exports = CHARA;
