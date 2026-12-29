// 主役の女の子（ジト目のちびキャラ）と、おしゃれの絵。
// GIRL.draw(mood, wear, coin, part) が SVG を返す。mood: calm 普段 / glad 正解 / joy 全問正解 / sad 不正解
// part: 'bust' 顔まわりだけ、部位名ならその部分だけ。背景の一部は pig.js の PIG.bg を使う
const GIRL = (() => {
const L='#2b2a3a',SK='#fdeee2',W='#fffdf6',R='#e8604f',G='#f5c04a',N='#3d4d80';
const p=(d,f='none',w=6,s=L)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const f=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const g=(t,b,c='')=>`<g transform="${t}"${c?` class="${c}"`:''}>${b}</g>`;
const mix=(h,t,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.substr(i,2),16)*(1-k)+t*k).toString(16).padStart(2,'0')).join('');
const mirror=b=>g('translate(408 0) scale(-1 1)',b);
const bob='M90 180C82 95 145 52 205 52C275 52 325 100 318 185C318 232 332 254 360 266C340 280 320 278 306 270C304 288 292 298 272 302L130 302C112 298 102 288 100 274C84 282 64 280 46 270C74 256 90 230 90 180Z';
const long='M90 180C74 236 58 268 16 288C36 298 54 298 68 292C62 312 48 324 30 332C62 340 94 330 112 312L292 312C314 332 346 340 378 330C360 322 348 310 342 292C358 298 376 296 394 286C350 268 332 236 318 180Z';
const tail='M300 150C318 104 372 108 388 160C400 204 396 244 414 272C396 274 384 268 376 258C376 280 366 298 348 308C350 270 340 214 300 176Z';
const ring=g('translate(312 112)',`<rect x="-13" y="6" width="26" height="42" rx="4" fill="${W}" stroke="${L}" stroke-width="5" transform="rotate(28)"/><rect x="-13" y="6" width="26" height="42" rx="4" fill="${W}" stroke="${L}" stroke-width="5" transform="rotate(4)"/><circle r="10" fill="none" stroke="${L}" stroke-width="10"/><circle r="10" fill="none" stroke="${G}" stroke-width="4"/>`);
const fringe='M92 215C78 108 140 48 205 48C275 48 328 105 314 215C313 240 307 256 296 268C292 245 290 212 280 176C276 192 268 201 256 206C257 186 252 168 243 150C235 176 218 194 192 202C198 188 198 176 196 164C181 186 160 198 136 202C141 193 143 186 143 177C128 200 120 235 112 268C98 255 94 238 92 215Z';
const face=p('M106 190C104 252 150 290 202 290C256 290 300 252 298 190C296 120 108 120 106 190Z',SK)+f('M111 185C125 150 280 150 293 185L292 200C284 196 280 190 278 184C272 204 266 210 254 216C256 194 250 178 243 164C234 190 218 204 190 212C197 196 196 186 195 176C180 196 160 208 134 212C138 200 140 194 140 190C128 205 122 220 116 238C110 220 110 200 111 185Z','#f1cfc4');
const ci=(x,y,r,c,w=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${L}" stroke-width="${w}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const pt=(x,y,r,n,k=1)=>Array.from({length:n},(_,i)=>{const q=i%2?r*k:r,t=Math.PI*(2*i/n-.5);return [(x+q*Math.cos(t)).toFixed(1),(y+q*Math.sin(t)).toFixed(1)];});
const starD=(x,y,r)=>'M'+pt(x,y,r,10,.48).map(a=>a.join(' ')).join('L')+'Z';
const star=(x,y,r,c=G,w=0)=>w?p(starD(x,y,r),c,w):f(starD(x,y,r),c);
const flower=(x,y,r,c,m=G,w=4)=>{const q=pt(x,y,r*.62,5);return q.map(a=>ci(a[0],a[1],r*.46,c,w)).join('')+q.map(a=>dot(a[0],a[1],r*.46-w/2+.3,c)).join('')+dot(x,y,r*.5,c)+dot(x,y,r*.32,m);};
const bow=(x,y,k,r,c,d,tails='')=>g(`translate(${x} ${y}) rotate(${r}) scale(${k})`,tails+p('M0 0C-12 -26 -40 -32 -46 -20C-51 -4 -48 16 -40 23C-24 25 -8 12 0 0Z',c)+p('M0 0C12 -26 40 -32 46 -20C51 -4 48 16 40 23C24 25 8 12 0 0Z',c)+p('M-32 -8L-14 -1M32 -8L14 -1','none',4,d)+p('M-10 -11C-4 -14 4 -14 10 -11C13 -4 13 4 10 11C4 14 -4 14 -10 11C-13 4 -13 -4 -10 -11Z',c));

// ===== 髪 =====
const HCOL={base:'#56648f',brown:'#8a5238',black:'#4a4450',blond:'#e9c86b',pinkhair:'#e58fa3',silverhair:'#d9dbe6',mikan:'#e58a4f',fuji:'#c9b6e4',mint:'#6fb39a'};
const drill=c=>[[74,196,31],[66,226,31],[62,256,29],[61,284,25],[64,309,19],[69,329,12]].reverse().map(([x,y,r])=>g(`rotate(-14 ${x} ${y})`,`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="21" fill="${c.h}" stroke="${L}" stroke-width="6"/>`+p(`M${x-r*.55} ${y+7}Q${x} ${y+13} ${x+r*.6} ${y+4}`,'none',4,c.d))).join('');
const short=c=>p('M92 180C84 250 110 296 140 298L268 298C300 294 326 250 316 180Z',c.d);
const bun=c=>ci(114,66,37,c.h,6)+p('M96 74C92 54 112 42 126 52C138 62 128 80 116 74','none',4.5,c.d);
const tails2=(c,k)=>{const t=g(`translate(306 150) scale(${k}) translate(-306 -150)`,p(tail,c.h,+(6/k).toFixed(2)));return t+mirror(t)+short(c);};
const HAIR={ // back=顔の後ろ, side=結んだ髪
 side:{back:c=>p(bob,c.d),side:c=>p('M300 112C330 84 366 92 376 130C363 123 355 126 353 132C364 146 361 164 350 174C346 150 330 132 304 126Z',c.h),top:ring},
 bob:{back:c=>p(bob,c.d)},
 longhair:{back:c=>p(long,c.d)},
 twin:{back:c=>tails2(c,.65)},bigtwin:{back:c=>tails2(c,.8)},minitwin:{back:c=>tails2(c,.5)},
 up:{bald:1,back:(c,cover)=>(cover?'':g('translate(91 -24)',bun(c)))+short(c)}, // bald=アホ毛なし
 up2:{back:c=>bun(c)+mirror(bun(c))+short(c)},
 curl:{back:c=>drill(c)+mirror(drill(c))+short(c)}};

// ===== 表情。目のハイライトは喜んだときだけ =====
const YB=211;
const mouth={stand:p('M193 263C198 259 206 259 211 263','none',5)};
const eyeM=(x,m,mood)=>{const up=mood=='glad'?0:mood=='joy'?1:-1;
 const c=(a,b,r)=>`<circle cx="${a}" cy="${b}" r="${r}" fill="#fff"/>`;
 const B=mood=='calm'?f('M-15 -3H15C16 14 9 21 0 21C-9 21 -16 14 -15 -3Z',L)+f('M-10 9C-8 18 8 18 10 9Z','#d9925a')+p('M-20 -2C-10 -6 8 -6 21 -3L25 2','none',7)
 :mood=='sad'?f('M-14 2C-8 -2 8 -3 15 -1C16 14 9 21 0 21C-9 21 -15 15 -14 2Z',L)+f('M-9 12C-7 18 7 18 9 12Z','#d9925a')+p('M-20 4C-10 -2 8 -4 20 -2L25 4','none',7)
 :up==0?f('M-15 -5C-8 -8 8 -9 15 -5C17 14 9 21 0 21C-9 21 -17 14 -15 -5Z',L)+f('M-10 9C-8 18 8 18 10 9Z','#d9925a')+c(-5*m,2,5)+p('M-20 -3C-10 -9 8 -10 21 -5L25 0','none',7)
 :f('M-15 -8C-8 -13 8 -14 15 -8C18 14 10 22 0 22C-10 22 -18 14 -15 -8Z',L)+f('M-11 8C-9 19 9 19 11 8Z','#e8a765')+c(-5*m,-1,6)+c(6*m,10,3)+p('M-20 -5C-11 -14 8 -16 21 -8L25 -3','none',7);
 return g(`translate(${x} 229) scale(${m} 1)`,B);};
const mouthM={calm:mouth.stand,glad:p('M191 260C197 266 207 266 213 260','none',5),
 joy:p('M189 258C197 261 207 261 215 258C215 275 189 275 189 258Z','#b8434a',5),
 sad:p('M190 266C194 259 199 259 202 263C205 267 210 266 214 262','none',5)};
const browM={calm:0,glad:-3,joy:-6,sad:1};
const browT=(h,mood)=>{const y=YB+browM[mood],k=mix(h,15,.6);
 const l=mood=='sad'?`M138 ${y+5}C148 ${y+3} 160 ${y-1} 172 ${y-6}`:mood=='calm'?`M137 ${y+1}C147 ${y-4} 161 ${y-4} 174 ${y+1}`:`M137 ${y+2}C147 ${y-6} 161 ${y-7} 174 ${y-1}`;
 return p(l,'none',5,k)+g('translate(402 -1) scale(-1 1)',p(l,'none',5,k));};
const cheekM=m=>m=='glad'||m=='joy'?`<g fill="${R}" opacity="${m=='joy'?.45:.28}"><ellipse cx="133" cy="257" rx="12" ry="7"/><ellipse cx="269" cy="257" rx="12" ry="7"/></g>`:'';

// ===== 帽子（ay=アホ毛の高さ。nullなら隠れる）=====
const tails='M-4 6L-26 48L-12 44L-4 56L8 10ZM4 6L26 48L12 44L4 56L-8 10Z';
const HAT={
 knit:{ay:-24,d:p('M96 126C90 56 142 22 205 22C268 22 320 56 314 126Z','#4f9a6b')+p('M88 118C150 92 260 92 322 118L320 154C260 130 150 130 90 154Z','#f6efdf')+[126,164,204,244,282].map((x,i)=>p(`M${x} ${[112,105,103,105,111][i]}V${[134,127,125,127,133][i]}`,'none',4,'#c9b993')).join('')},
 beret:{ay:-30,d:p('M96 126C62 66 132 12 212 16C304 18 350 74 314 126C252 96 158 96 96 126Z','#a8403f')},
 witchhat:{ay:null,d:p('M118 104C152 74 166 20 236 -34C232 -12 250 -4 276 2C252 18 270 72 294 104Z','#5b4a86')+p('M124 100C170 82 240 82 290 100L284 74C240 62 172 62 142 76Z',G)+p('M46 124C104 74 304 74 364 124C304 142 108 142 46 124Z','#5b4a86')},
 crown:{ay:null,d:p('M146 66L134 2L176 34L205 -14L234 34L276 2L264 66C226 52 184 52 146 66Z',G)+ci(205,36,8,R,4)},
 ribbon:{ay:0,d:bow(128,82,.92,-34,'#4a86c5','#2f639b')},
 ribbonR:{ay:0,d:bow(128,82,.92,-34,R,'#b8453c')},
 ribbonG:{ay:0,d:bow(126,78,1.12,-30,G,'#c98f1e',p(tails,'#e0a62c'))+star(186,48,13,'#fff6c9',4)+star(76,132,12,'#fff6c9',4)},
 straw:{ay:null,d:p('M116 98C108 30 150 0 205 0C260 0 302 30 294 98Z','#f2d487')+p('M134 34C150 20 170 14 188 13M150 52C180 42 230 42 262 52','none',4,'#c9a24a')+p('M114 98C112 88 112 78 114 68C170 56 240 56 296 68C298 78 298 88 296 98Z','#4a86c5')+p('M28 118C64 80 110 90 205 90C300 90 346 80 382 118C330 148 80 148 28 118Z','#eec565')+p('M62 118C110 130 300 130 348 118','none',4,'#c9a24a')+flower(270,84,24,'#fff')},
 topper:{ay:null,d:g('rotate(-6 205 100)',p('M140 98L126 -22C170 -36 240 -36 284 -22L270 98Z','#4a4760')+p('M137 72L140 100H270L273 72C230 60 180 60 137 72Z',R)+p('M70 108C96 82 130 90 205 90C280 90 314 82 340 108C300 132 110 132 70 108Z','#4a4760')+p('M150 0L156 44','none',7,'#77739a'))},
 flower:{ay:0,d:p('M98 138C116 96 156 78 205 76C250 76 284 92 306 124','none',14)+p('M98 138C116 96 156 78 205 76C250 76 284 92 306 124','none',5,'#4f9a6b')+[[100,138,21,'#f29bb0'],[128,104,24,'#fff'],[167,84,24,'#b9a0e0'],[209,77,26,'#f29bb0'],[250,86,24,'#fff'],[286,106,22,'#b9a0e0']].map(a=>flower(...a)).join('')},
 jewel:{ay:null,d:p('M132 72L108 -12L156 22L205 -42L254 22L302 -12L278 72C230 56 180 56 132 72Z','#f3eefc')+p('M132 72C180 56 230 56 278 72L275 96C228 80 182 80 135 96Z','#7a5fb0')+p('M205 -6L220 16L205 38L190 16Z',R,4)+p('M160 28L169 41L160 54L151 41ZM250 28L259 41L250 54L241 41Z','#57b7a8',4)+ci(108,-14,9,G,4)+ci(302,-14,9,G,4)+ci(205,-44,10,'#8fd0ea',4)+[166,205,244].map((x,i)=>dot(x,[79,74,79][i],5,G)).join('')},
 kanzashi:{ay:0,d:p('M92 146V190M108 150V182','none',9)+p('M92 146V190M108 150V182','none',3.5,G)+ci(92,194,7,'#f29bb0',4)+ci(108,186,7,'#fff',4)+flower(128,96,20,'#fbe3a0',R)+flower(100,126,30,'#f29bb0')}
};

// ===== 顔 =====
const spec=c=>`<g fill="#fff" fill-opacity=".08"><circle cx="155" cy="232" r="29" stroke="${L}" stroke-width="${c?10:6}"/><circle cx="247" cy="232" r="29" stroke="${L}" stroke-width="${c?10:6}"/></g>`+p('M184 230C192 224 210 224 218 230','none',c?10:6)+(c?`<g fill="none" stroke="${c}" stroke-width="4.5"><circle cx="155" cy="232" r="29"/><circle cx="247" cy="232" r="29"/></g>`+p('M184 230C192 224 210 224 218 230','none',4.5,c):'');
const FACE={
 glasses:spec(''),glassesR:spec(R),
 sun:[155,247].map(x=>p(`M${x-33} 214H${x+33}C${x+35} 244 ${x+20} 258 ${x} 258C${x-20} 258 ${x-35} 244 ${x-33} 214Z`,'#3a3850')+p(`M${x-14} 224L${x-20} 238M${x-2} 224L${x-11} 244`,'none',5,'#8f8cb0')).join('')+p('M118 214H284','none',7),
 mono:`<circle cx="247" cy="232" r="31" fill="#cfeaf2" fill-opacity=".12" stroke="${L}" stroke-width="11"/><circle cx="247" cy="232" r="31" fill="none" stroke="${G}" stroke-width="5"/>`+p('M274 250C290 266 288 290 274 306','none',8)+p('M274 250C290 266 288 290 274 306','none',3,G),
 star:p('M178 226H224','none',11)+[155,247].map(x=>`<path d="${starD(x,232,45)}" fill="#fff6c9" fill-opacity=".12" stroke="${L}" stroke-width="13" stroke-linejoin="round"/><path d="${starD(x,232,45)}" fill="none" stroke="${G}" stroke-width="6" stroke-linejoin="round"/>`).join('')+p('M186 226H216','none',5,G),
 patch:g('translate(270 262) rotate(-24)',`<rect x="-19" y="-8" width="38" height="16" rx="7" fill="#f3c08c" stroke="${L}" stroke-width="4"/>`),
 blush:`<g fill="${R}" opacity=".45"><ellipse cx="133" cy="257" rx="14" ry="8"/><ellipse cx="269" cy="257" rx="14" ry="8"/></g>`+p('M127 260L131 253M135 260L139 253M263 260L267 253M271 260L275 253','none',3,'#b8453c')
};

// ===== 首 =====
const scarf=(c,d)=>p('M176 304L160 352L186 357L202 312Z',c)+p('M165 337L190 343','none',4,d)+p('M148 282C170 304 234 304 256 282L253 308C228 326 176 326 151 308Z',c)+p('M176 303L174 316M228 303L230 316','none',4,d);
const NECK={
 scarf:scarf('#4f9a6b','#2f6b47'),scarfR:scarf(R,'#b8453c'),
 bow:bow(202,316,.66,0,'#4a6fc5','#2c4a92'),
 pearl:[[158,298],[167,309],[178,317],[190,322],[202,324],[214,322],[226,317],[237,309],[246,298]].map(a=>ci(a[0],a[1],7,'#fffdf6',4)).join(''),
 medal:p('M170 296L202 346L234 296','none',17)+p('M170 296L202 346L234 296','none',8,'#4a6fc5')+ci(202,352,19,G,6)+star(202,352,10,'#fff6c9')
};

// ===== 服 =====
// c 布, s 影, leg 足, shoe 靴, sock くつ下, body 形, on 飾り, neck 首もと, cuff 袖口, slv 袖（long 長袖, wide 広い袖, none なし, puff ふくらみ）, glove 手
const BODY='M164 278C146 310 138 350 134 384C170 398 232 398 268 384C264 350 256 310 238 278Z',HEM='M140 366C175 378 228 378 262 366L265 382C232 394 170 394 137 382Z';
const TIGHT='#35344a';
const GOWN='M166 280C158 300 156 316 156 330C122 352 98 392 86 436C140 452 264 452 318 436C306 392 282 352 248 330C248 316 246 300 238 280Z';
const FRILL='M86 432C96 444 110 446 122 438C134 451 150 452 162 443C176 454 190 455 202 446C214 455 228 454 242 443C254 452 270 451 282 438C294 446 308 444 318 432';
const gown=(c,s,panel,frill,line,x='',o={})=>({c,s,slv:'puff',leg:TIGHT,shoe:frill,long:1,body:GOWN,
 on:f('M186 332H218C234 362 244 404 248 440C216 448 188 448 156 440C160 404 170 362 186 332Z',panel)+p('M186 334C170 364 160 404 156 440M218 334C234 364 244 404 248 440','none',4,line)+p('M132 360C116 384 106 408 102 434M272 360C288 384 298 408 302 434','none',4,line)+p(FRILL,'none',15)+p(FRILL,'none',7,frill)+p('M156 326C184 336 220 336 248 326L249 338C220 348 184 348 155 338Z',o.belt||frill,5)+p(GOWN)+x,
 neck:p('M164 284C180 304 224 304 240 284L244 296C226 316 178 316 160 296Z',frill,5),...o});
const spark=(a,c='#fff')=>a.map(q=>star(...q,c)).join('');
const fur=(d,w=19)=>p(d,'none',w+11)+p(d,'none',w,'#fff');
const WEAR={
 base:{c:'#f6efdf',s:'#ddd0b8',leg:TIGHT,shoe:R,on:p('M144 348C178 360 226 360 260 348','none',8,R),neck:p('M154 284C172 302 232 302 250 284L249 303C228 317 176 317 155 303Z','#f6efdf')+p('M178 303V309M202 306V312M226 303V309','none',4,'#c9b993')},
 hood:{c:'#5fb0a5',s:'#3f8a82',leg:TIGHT,shoe:W,on:p('M168 366L176 336H228L236 366Z','#4d9d93',5),neck:p('M140 280C160 316 244 316 264 280C262 300 250 318 226 322L202 310L178 322C154 318 142 300 140 280Z','#5fb0a5')+p('M184 318V340M220 318V340','none',5,W)},
 sailor:{c:W,s:N,cuff:N,leg:SK,sock:W,shoe:'#6b4636',on:f('M142 344C176 356 228 356 260 344L267 382C232 396 170 396 135 382Z',N)+p('M141 344C176 356 228 356 261 344','none',5)+p('M172 354L166 388M202 356V392M232 354L238 388','none',4)+p(BODY),neck:p('M148 282L202 336L256 282C240 298 164 298 148 282Z',N)+p('M202 332L180 322L182 346ZM202 332L224 322L222 346Z',R,5)},
 armor:{c:'#b9c4d0',s:'#8d9bad',cuff:'#e9eff5',glove:'#8d9bad',leg:'#6d7a90',shoe:'#8d9bad',on:p('M202 290V350M150 346C180 356 224 356 254 346','none',5)+p('M160 312C172 304 184 304 192 310','none',5,'#e9eff5'),neck:p('M152 284C172 302 232 302 252 284L250 302C228 316 176 316 154 302Z',G)},
 king:{c:'#c23f4a',s:'#92303d',cuff:'#fff',leg:W,shoe:G,on:p('M202 300V386','none',5)+ci(218,330,7,G,4)+ci(220,358,7,G,4),neck:p('M142 280C160 300 244 300 262 280C268 300 254 322 202 322C150 322 136 300 142 280Z','#fff')+f('M166 302l5 9 5-8zM200 306l5 9 5-9zM232 301l5 9 5-10z',L)},
 dress:{c:'#8fcdea',s:'#5fa6cc',slv:'none',leg:SK,shoe:'#fff',body:'M170 280C162 304 160 320 158 332C138 352 126 376 120 398C170 414 234 414 284 398C278 376 266 352 246 332C244 320 242 304 234 280Z',
  on:f('M123 386C172 402 232 402 281 386L285 397C234 413 170 413 119 397Z','#fff')+p('M123 386C172 402 232 402 281 386','none',4)+p('M172 346C162 362 156 376 153 392M202 348V398M232 346C242 362 248 376 251 392','none',4,'#5fa6cc')+p('M158 330C186 340 218 340 246 330L249 342C218 352 186 352 155 342Z','#fff',5)+bow(202,340,.42,0,R,'#b8453c'),
  neck:p('M160 282L202 304L244 282C250 298 240 310 226 314L202 306L178 314C164 310 154 298 160 282Z','#fff',5)},
 coat:{c:'#d8525a',s:'#a83a45',cuff:'#fff',leg:TIGHT,shoe:'#8a5a3c',body:'M162 278C142 314 130 360 124 400C170 416 234 416 280 400C274 360 262 314 242 278Z',
  on:p('M202 300V398','none',5)+[326,350,374].map(y=>ci(188,y,6,G,4)+ci(216,y,6,G,4)).join('')+p('M146 366L170 370M258 366L234 370','none',5)+fur('M126 396C172 412 232 412 278 396',13),neck:fur('M156 292C176 308 228 308 248 292',17)},
 yukata:{c:'#4a62a8',s:'#34487f',slv:'wide',leg:SK,shoe:'#8a5a3c',long:1,body:'M162 278C150 310 144 360 142 432C180 442 224 442 262 432C260 360 254 310 242 278Z',
  on:p('M212 366C222 390 226 412 227 437','none',5)+flower(168,384,17,'#f29bb0',G,3)+flower(202,418,16,'#fbe3a0',R,3)+flower(243,392,15,'#f29bb0',G,3)+flower(160,424,12,'#fff',G,3)+p('M149 326C184 336 220 336 255 326L258 362C220 372 184 372 146 362Z',R)+p('M147 345C184 355 220 355 257 345','none',5,G),
  neck:p('M168 282L206 328L216 316L186 280Z','#fff',5)+p('M236 282L194 328L184 322L218 280Z','#fff',5)},
 witch:{c:'#5b4a86',s:'#43366a',slv:'wide',cuff:G,leg:'#b9a0e0',shoe:TIGHT,body:'M162 278C146 310 132 356 122 402C140 396 150 412 166 404C180 398 190 416 202 408C214 416 224 398 238 404C254 412 264 396 282 402C272 356 258 310 242 278Z',
  on:star(160,378,9)+star(242,372,8)+star(214,390,6,'#fff')+star(178,316,6,'#fff')+p('M147 340C180 350 224 350 257 340L260 356C224 366 180 366 143 356Z',TIGHT,5)+`<rect x="189" y="340" width="26" height="23" rx="4" fill="none" stroke="${L}" stroke-width="11"/><rect x="189" y="340" width="26" height="23" rx="4" fill="none" stroke="${G}" stroke-width="5"/>`,
  neck:p('M150 280L202 326L254 280C238 298 166 298 150 280Z','#7a65ad')+ci(202,322,9,R,4)},
 white:gown('#fff','#e6def0','#fff','#f7f2fc','#cfc2de',flower(202,338,20,'#f7bccb',G,3.5)+flower(174,335,13,'#fbdde5',G,3)+flower(230,335,13,'#fbdde5',G,3)+flower(128,414,12,'#fbdde5',G,3)+flower(276,414,12,'#fbdde5',G,3)+flower(202,416,12,'#fbdde5',G,3)),
 princess:gown('#ef86a4','#d8688a','#fbd3de','#fff','#d8688a',bow(202,334,.62,0,R,'#b8453c')+f('M202 372c-6-12-22-8-18 6 2 8 12 13 18 19 6-6 16-11 18-19 4-14-12-18-18-6z','#ef86a4')+bow(126,404,.36,-20,R,'#b8453c')+bow(278,404,.36,20,R,'#b8453c')),
 spots:gown('#34438f','#26326e','#46579f','#8ea2f0','#26326e',spark([[202,362,9],[182,396,8],[222,410,7],[200,430,6],[128,384,8],[118,418,7],[276,386,7],[290,420,8],[146,414,5],[262,424,5]],'#ffe9a0')+f('M232 364a14 14 0 1 0 6 24a12 12 0 0 1-6-24z','#ffe9a0'),{slv:'glove',glove:'#8ea2f0'}),
 silver:gown('#aebbcb','#8794a8','#e4eaf1','#fff','#7d8aa0',p('M202 356L214 372L202 388L190 372Z','#8fd0ea',4)+spark([[180,412,8],[224,420,8],[128,392,8],[278,392,8],[112,422,6],[292,422,6]])+ci(202,336,8,'#8fd0ea',4),{slv:'glove',glove:'#e4eaf1'}),
 gold:gown('#eeb02f','#c98a17','#fbe08a','#fff6c9','#b97c10',p('M202 362L210 380L228 382L214 394L218 412L202 402L186 412L190 394L176 382L194 380Z','#fff6c9',4)+[[124,396],[280,396],[110,424],[294,424]].map(a=>ci(a[0],a[1],6,R,3.5)).join('')+ci(202,336,9,R,4)),
 rainbow:gown('#ef86a4','#d8688a','#fff6e0','#fff','#ffffff',spark([[202,366,9],[186,396,7],[220,404,8],[200,428,6]],G)+ci(202,336,8,G,4),{bands:['#ef7f8e','#f4a45f','#f6d66a','#8fcf98','#7fb6e4','#b59ae0']})
};

// ===== 手持ち：にぎった手を原点に描く =====
const HOLD={
 pencil:g('rotate(16)',p('M-13 34V-104L0 -138L13 -104V34Z',G)+f('M-10 -103L0 -132L10 -103Z','#fbe3bd')+f('M-4 -121L0 -133L4 -121Z',L)+p('M-13 -103H13M0 -100V20','none',4)+p('M-13 20H13V38C13 46 -13 46 -13 38Z','#f08f8a')),
 book:g('translate(38 -4)',p('M-40 -44H40V10C40 38 14 54 0 62C-14 54 -40 38 -40 10Z','#3f6fa8')+p('M-24 -28H24V8C24 26 10 36 0 42C-10 36 -24 26 -24 8Z',W,4)+p('M-11 18L0 -16L11 18M-7 7H7','none',6,R)),
 lens:g('rotate(18)',p('M0 26V-34','none',20)+p('M0 26V-34','none',9,'#a8703f')+`<circle cy="-66" r="32" fill="#cfeaf2" stroke="${L}" stroke-width="16"/><circle cy="-66" r="32" fill="none" stroke="${G}" stroke-width="6"/>`+p('M-14 -72C-12 -80 -6 -84 2 -85','none',6,'#fff')),
 candy:g('rotate(14)',p('M0 30V-40','none',14)+p('M0 30V-40','none',5,W)+ci(0,-64,29,'#f29bb0',6)+p('M0 -64C8 -72 14 -58 2 -52C-16 -46 -22 -70 -6 -80','none',6,'#fff')),
 balloon:p('M0 24C-6 -40 60 -80 84 -152','none',4.5)+p('M84 -168L74 -152H94Z','#c74538',5)+p('M84 -246C114 -246 126 -222 122 -204C118 -184 100 -168 84 -168C68 -168 50 -184 46 -204C42 -222 54 -246 84 -246Z',R)+p('M62 -212C62 -222 68 -230 76 -232','none',7,'#f7b3aa'),
 bouquet:g('rotate(14)',p('M-10 30L-38 -34H38L10 30Z',W)+p('M-10 28L-14 -30M10 28L14 -30','none',4,'#ddd0b8')+flower(-28,-44,23,'#f29bb0')+flower(28,-44,23,'#b9a0e0')+flower(0,-68,24,'#fbe3a0',R)+flower(0,-36,24,'#fff')+bow(0,16,.4,0,R,'#b8453c')),
 wand:g('rotate(16)',p('M0 34V-66','none',17)+p('M0 34V-66','none',7,'#a8703f')+star(0,-90,33,G,6)+star(-36,-126,12,'#fff6c9',4)+star(38,-126,13,'#fff6c9',4))
};
const TILT={pencil:18,book:0,lens:16,candy:16,balloon:0,bouquet:14,wand:16};
const wing=p('M250 306C286 262 340 252 384 264C374 278 366 284 356 288C366 292 370 298 372 304C356 314 344 316 334 314C336 322 334 328 330 334C300 340 270 334 246 322Z','#fff');
const BACK={
 wing:wing+g('translate(404 0) scale(-1 1)',wing),
 cape:p('M156 284C116 320 92 380 80 424C110 416 124 424 140 432C160 420 180 420 202 432C224 420 244 420 264 432C280 424 296 416 326 424C312 380 288 320 248 284Z',R)+f('M150 330C130 360 120 390 116 412L140 424C142 390 146 360 156 336ZM252 330C272 360 282 390 286 412L264 424C262 390 258 360 248 336Z','#b8453c'),
 bag:p('M112 306C112 272 292 272 292 306L302 384C302 402 102 402 102 384Z','#a8503f')
};

const STRAP=p('M170 288C166 312 164 336 164 356M234 288C238 312 240 336 240 356','none',19)+p('M170 288C166 312 164 336 164 356M234 288C238 312 240 336 240 356','none',9,'#a8503f');

// ===== 手足 =====
const tube=(a,c,b,w0,w1,t0=0,t1=1,cap=0)=>{
 const l=[],r=[],n=10;
 for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,u=1-t;
  const x=u*u*a[0]+2*u*t*c[0]+t*t*b[0],y=u*u*a[1]+2*u*t*c[1]+t*t*b[1];
  let dx=u*(c[0]-a[0])+t*(b[0]-c[0]),dy=u*(c[1]-a[1])+t*(b[1]-c[1]);const m=Math.hypot(dx,dy)||1;
  const w=(w0+(w1-w0)*t)/2;l.push([x-dy/m*w,y+dx/m*w]);r.push([x+dy/m*w,y-dx/m*w]);}
 const s=q=>q.map(v=>v.map(k=>k.toFixed(1)).join(' ')).join('L');
 return 'M'+s(l)+'L'+s(r.reverse())+'Z';};
const dir=(c,b)=>Math.atan2(b[1]-c[1],b[0]-c[0])*180/Math.PI-90; // 下向きを0度とする
const at=(q,r,b,s='')=>g(`translate(${q[0]} ${q[1]}) rotate(${r}) ${s}`,b);
const PALM=k=>p('M-9 -6C-17 4 -16 23 -2 24C12 25 15 8 9 -6Z',k)+p('M8 1C17 3 20 11 15 16C11 19 6 15 4 10',k,5);
const FIST=k=>p('M-15 -8C-15 -17 15 -17 16 -7C18 4 17 16 6 17C-10 19 -17 10 -15 -8Z',k)+p('M16 -5H4M17 4H5','none',3.5);
const SHOE=c=>p('M-13 -9C-15 1 -35 0 -36 16C-36 23 -32 24 -26 24H10C17 24 17 18 16 9L13 -9Z',c)+p('M-35 17H16','none',4);
const DOWN=[[160,304],[134,328],[126,360]];
const ARMS={ // 左腕と右腕（画面から見て）: 肩, ひじ, 手首
 stand:[DOWN,[[244,304],[270,328],[278,360]]],
 hold:[DOWN,[[244,304],[272,342],[300,350]]],
 joy:[[[162,304],[120,346],[92,306]],[[242,304],[284,346],[312,306]]]};
function limbs(w,hold,mood){
 const a=mood=='joy'?ARMS.joy:hold?ARMS.hold:ARMS.stand,skin=w.glove||SK,slv=w.slv||'long',wide=slv=='wide',bare=slv=='none'||slv=='puff'||slv=='glove';
 const palm=([s,c,b],m)=>at(b,dir(c,b),PALM(skin),`scale(${m} 1)`);
 const cuff=([s,c,b])=>bare?(slv=='glove'?p(tube(s,c,b,25,22,.42,.55),w.glove):''):wide?p(tube(s,c,b,30,54,.82,1),w.cuff||w.c):p(tube(s,c,b,35,34,.8,1),w.cuff||w.c);
 const sleeve=q=>{const [s,c,b]=q;
  if(!bare)return p(tube(s,c,b,32,wide?52:29),w.c);
  return p(tube(s,c,b,23,17),SK)+(slv=='glove'?p(tube(s,c,b,23,18,.45,1),w.glove):'')+(slv=='none'?'':ci(s[0]+(s[0]<202?-4:4),s[1]+6,19,w.c,6));};
 const arm=(q,m,h)=>bare?sleeve(q)+cuff(q)+(h?'':palm(q,m)):(h?'':palm(q,m))+sleeve(q)+cuff(q);
 const r=a[1],t=(dir(r[1],r[2])+90)*Math.PI/180,hp=[r[2][0]+Math.cos(t)*11,r[2][1]+Math.sin(t)*11];
 const item=hold?at(hp,0,HOLD[hold]+g(`rotate(${TILT[hold]})`,FIST(skin)))+(bare?'':cuff(r)):'';
 const leg=([h,c,b,m])=>(w.long?'':p(tube(h,c,b,29,21),w.leg)+(w.sock?p(tube(h,c,b,30,24,.45,1),w.sock,5):''))+at(b,0,SHOE(w.shoe),`scale(${m} 1)`);
 return {legs:leg([[185,374],[183,405],[181,428],1])+leg([[219,374],[221,405],[223,428],-1]),arms:arm(a[0],-1,false)+arm(a[1],1,hold),item};
}

// ===== 背景。ほかは pig.js と共通 =====
const ln=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const box = (c, y = -14, h = 210) => `<rect x="-20" y="${y}" width="260" height="${h}" fill="${c}"/>`;
  // 女の子だけの背景。ほかは pig.js と共通
  const bgOwn = {
    snow: box('#a9cdf0') + '<path d="M196 150h-34l20-44h-10l24-52 24 52h-10l20 44zM12 152h-26l14-32h-7l17-38 17 38h-7l14 32z" fill="#4d8f86"/><path d="M196 54l10 22h-20zM10 82l7 16H3z" fill="#fff"/><path d="M-20 142q70-26 130-6t130-8v68H-20z" fill="#fff"/>' + [[-6, 14], [34, 34], [140, 8], [156, 60], [226, 30], [20, 70], [150, 104], [232, 96]].map(a => dot(...a,4,'#fff')).join(''),
    fire: box('#1f2456') + [[14, 34, 34, '#ff7aa6'], [196, 28, 38, '#ffd23d'], [224, 100, 22, '#7ff0d0'], [158, 82, 16, '#ff9d5c']].map(([x, y, q, c]) => Array.from({ length: 14 }, (_, i) => { const t = i * Math.PI / 7; return ln(`M${(x + q * .3 * Math.cos(t)).toFixed(1)} ${(y + q * .3 * Math.sin(t)).toFixed(1)}L${(x + q * Math.cos(t)).toFixed(1)} ${(y + q * Math.sin(t)).toFixed(1)}`, c, 3); }).join('')).join('') + '<path d="M-20 160q130-20 260 0v36H-20z" fill="#2f3a7a"/>',
  };

// ===== 合成 =====
const has=(o,k)=>Object.hasOwn(o,k||'');
const crops={bust:'52 14 304 304',hat:'20 -66 370 300',hair:'-12 -46 432 404',hcol:'70 -4 270 300',face:'90 160 230 140',neck:'112 262 180 116',body:'82 270 240 176',hold:'176 100 250 300',back:'70 260 264 176'};
// 報酬をもらったときに落ちてくるコイン（動きは index.html の .pay .coin）
const COINS=`<g class="coin">${[[40,70],[372,46],[404,130]].map(a=>ci(a[0],a[1],17,G,5)+p(`M${a[0]} ${a[1]-7}V${a[1]+7}`,'none',5,'#b87400')).join('')}</g>`;
let uid=0;
function draw(mood='calm',w={},coin=false,part=''){
 if(!has(browM,mood))mood='calm';
 const h=HCOL[has(HCOL,w.hcol)?w.hcol:'base'],c={h,d:mix(h,20,.24)},H=HAIR[has(HAIR,w.hair)?w.hair:'side'],hat=has(HAT,w.hat)?HAT[w.hat]:{ay:0,d:''},cover=['knit','beret','straw','topper','witchhat'].includes(w.hat),ay=H.bald&&!cover?null:hat.ay,o=WEAR[has(WEAR,w.body)?w.body:'base'],body=o.body||BODY;
 const M=limbs(o,has(HOLD,w.hold)?w.hold:'',mood),part1=(t,k)=>has(t,k)?t[k]:'',id='gb'+ ++uid;
 const headT='translate(0 0) rotate(-4 202 285)',bodyT='translate(202 290) scale(.88) translate(-202 -290)';
 // 虹色のドレスのしま
 const bands=o.bands?`<clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})">${o.bands.map((q,i)=>`<path d="M70 ${352+i*16}Q202 ${374+i*16} 334 ${352+i*16}V470H70Z" fill="${q}"/>`).join('')}</g>`:'';
 const head=face+(w.face=='blush'?FACE.blush:cheekM(mood))+eyeM(155,-1,mood)+eyeM(247,1,mood)+mouthM[mood]+(H.side?H.side(c):'')+p(fringe,h)+(H.top||'')+browT(h,mood)+(w.face=='blush'?'':part1(FACE,w.face))+hat.d+(ay===null?'':g(`translate(0 ${ay})`,p('M196 52C186 28 200 10 228 14C214 20 212 34 222 50',h)));
 const me=`<ellipse cx="202" cy="432" rx="78" ry="8" fill="#000" opacity=".12"/>`+g(bodyT,part1(BACK,w.back))+g(headT,H.back(c,cover))+g(bodyT,M.legs+p(body,o.c)+(o.body?'':f(HEM,o.s))+bands+o.on+(w.back=='bag'?STRAP:'')+M.arms+o.neck+part1(NECK,w.neck))+g(headT,head)+g(bodyT,M.item)+(part?'':COINS);
 const scene=!part||part==='bg'?(has(bgOwn,w.bg)?bgOwn[w.bg]:has(PIG.bg,w.bg)?PIG.bg[w.bg]:''):'';
 return `<svg xmlns="http://www.w3.org/2000/svg" class="pig girl${coin?' pay':''}${scene?' scene':''}" viewBox="${scene?'-20 -14 260 210':crops[part]||'-20 -62 450 506'}" role="img" aria-label="女の子"><defs>${PIG.defs}</defs>${scene?`${scene}<g transform="translate(40 17) scale(.385)">${me}</g>`:me}</svg>`;
}
const T={hat:HAT,hair:HAIR,hcol:HCOL,face:FACE,neck:NECK,body:WEAR,hold:HOLD,back:BACK};
return {draw,has:(slot,k)=>slot==='bg'?has(bgOwn,k)||has(PIG.bg,k):has(T,slot)&&has(T[slot],k)};
})();
if (typeof module !== 'undefined') module.exports = GIRL;
