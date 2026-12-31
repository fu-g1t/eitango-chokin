{
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// お金を増やす。今の所持金、今までの合計
const gain = n => { for (const k of ['money', 'run', 'total']) S[k] = Math.min(LIMIT, S[k] + n); };
const KEY = 'eitango-save-1', TKEY = 'eitango-test-1';
let W = [], S = newState(), T = null, tab = 'test', last = null, cloud = 'wait', timer = 0, pay = false;
const word = id => W[id - 1];
const F = RULE.formats;

// ---- 保存: 端末に即時、アカウントにも少し遅れて ----
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const put = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch {} };
const adopt = o => { S = upgrade(o); };
let ref = null, seen = -1, busy = false, wait = 0;
function save() { S.rev++; put(KEY, S); clearTimeout(wait); wait = setTimeout(push, 1500); }
async function push() {
  if (!ref || seen < 0 || busy || S.rev <= seen) return;
  busy = true; const rev = S.rev;
  try { await ref.set({ rev, json: JSON.stringify(S) }); seen = Math.max(seen, rev); setCloud('ok'); }
  catch { setCloud('err'); wait = setTimeout(push, 20000); }
  busy = false; if (S.rev > rev && cloud === 'ok') { clearTimeout(wait); wait = setTimeout(push, 1500); }
}
function setCloud(c) { cloud = c; const e = $('#cloud'); if (e) e.textContent = cloudText(); }
const cloudText = () => ({ wait: 'アカウントの記録を確認しています…', ok: '記録はアカウントに保存され、スマホとPCで続きから遊べます。', off: '記録はこの端末のブラウザにだけ保存されています。', err: 'アカウントに保存できていません。この端末には保存済みで、自動でやり直します。' }[cloud]);
async function connect(first) {
  try {
    const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]);
    const id = db && user && await user.id();
    if (!id) { setCloud('off'); return first(); }
    ref = db.doc('data/users/' + id + '/save');
    ref.onSnapshot(snap => {
      if (snap.metadata?.fromCache) return;
      const d = snap.exists ? snap.data() : null; seen = Math.max(seen, d ? d.rev : 0); setCloud('ok');
      if (d && d.rev > S.rev) { try { adopt(JSON.parse(d.json)); put(KEY, S); if (!T) draw(); } catch {} } else push();
      first();
    }, () => { setCloud('err'); first(); });
  } catch { setCloud('off'); first(); }
}
addEventListener('visibilitychange', () => { if (document.hidden) push(); });
addEventListener('online', push);

// ---- キャラクター ----
const chara = (mood, wear = S.wear, part = '') => CHARA.draw(mood, wear, pay, part);

// ---- 買いもの ----
const rangeName = k => { const r = rangeOf(k); return `${r.from}〜${Math.min(r.to, W.length)}`; };
const lastRange = () => Math.ceil(W.length / RULE.rangeSize);
function goods() {
  const g = [];
  for (const k in RULE.up) { const u = RULE.up[k], l = S.lv[k]; if (!upOpen(S, k)) continue;
    const val = n => k === 'lucky' ? (l < u.prob ? `${pct(luckyRate(n))}、` : '') + times(luckyMul(n)) + '倍' : pct((u.base || 0) + upVal(k, n));
    const say = k === 'lucky' ? (l < u.prob ? `${pct(luckyRate(l + 1))}の確率で報酬${times(luckyMul(l + 1))}倍` : `金の問題の報酬が${val(l + 1)}になる`) : k === 'bank' ? `正解した${RULE.bankWords}語ごとに全報酬 +${val(l + 1)}` : (u.eff || (p => `${u.sec ? 'この範囲' : 'このテスト'}の報酬 +${p}`))(val(l + 1));
    const now = k === 'bank' ? l ? '+' + pct(bankRate(S)) : '' : l || u.base ? val(l) : '';
    g.push({ k: 'up:' + k, grp: u.fmt ? '得意なテストを伸ばす' : u.sec ? '得意な範囲を伸ばす' : '報酬アップ', name: `${u.fmt ? F[u.fmt].name : u.sec ? `単語 ${u.sec.from}〜${u.sec.to}` : u.name} Lv.${l + 1}`, note: say + (now ? `（いま${now}）` : ''), cost: upCost(k, l) }); }
  const nf = FORMATS.find(f => !S.fmts.includes(f));
  if (nf) g.push({ k: 'fmt:' + nf, grp: '新しいテスト', name: 'テスト「' + F[nf].name + '」', note: `${F[nf].note}（報酬 ${F[nf].mul}倍）`, cost: F[nf].cost });
  if (S.ch < 5) g.push({ k: 'ch', grp: '新しいテスト', name: `${S.ch + 1}択`, note: `選択肢を増やして報酬 ${RULE.choices[S.ch + 1].mul}倍`, cost: RULE.choices[S.ch + 1].cost });
  if (S.rg < lastRange()) g.push({ k: 'rg', grp: '新しいテスト', name: `単語 ${rangeName(S.rg + 1)}`, note: `この範囲の報酬 ${RULE.rangeMul(S.rg + 1).toFixed(2)}倍`, cost: RULE.rangeCost(S.rg + 1) });
  for (const k in RULE.courses) if (!S.co.includes(k)) { const c = RULE.courses[k], ok = S.rg * RULE.rangeSize >= c.to;
    g.push({ k: 'co:' + k, grp: '新しいテスト', name: `コース ${rangeName(k)}`, note: ok ? `${c.to - c.from + 1}語全体から出題、報酬 ${c.mul}倍` : `${c.to}語目まで解放後買えます（報酬${c.mul}倍）`, cost: ok ? c.cost : null, lock: ok ? null : c.cost }); }
  return g;
}
function buy(k) {
  const g = goods().find(x => x.k === k); if (!g || g.cost == null || g.cost > S.money) return;
  S.money -= g.cost; const [a, b] = k.split(':');
  if (a === 'up') S.lv[b]++;
  if (a === 'fmt') { S.fmts.push(b); S.sel.fmt = b; S.sel.src = 'range'; }
  if (a === 'ch') S.sel.ch = ++S.ch;
  if (a === 'co') { S.co.push(b); S.sel.rg = b; S.sel.src = 'range'; }
  if (a === 'rg') { S.sel.rg = ++S.rg; S.sel.src = 'range'; }
  save(); draw(); toast(g.name + ' を買いました');
}
// 強化（報酬アップ、得意なテスト、得意な範囲）を、買えなくなるまで安い順に買ったときの内容
function bulk() {
  const lv = { ...S.lv }, ks = Object.keys(RULE.up).filter(k => upOpen(S, k)), cost = {};
  for (const k of ks) cost[k] = upCost(k, lv[k]);
  let money = S.money, n = 0;
  for (;;) { const k = ks.reduce((a, b) => cost[b] < cost[a] ? b : a); if (cost[k] > money) break; money -= cost[k]; cost[k] = upCost(k, ++lv[k]); n++; }
  return { lv, money, n, sum: S.money - money };
}
const fixed = (id, fmt) => !!S.fixed[id]?.[fmt]; // 間違えたあと、同じ形式で正解した
const missIds = fmt => Object.keys(S.miss).filter(id => !fmt || S.miss[id][fmt]).map(Number);

// ---- 画面 ----
// 背景色。色の中身は index.html の [data-bgc]
const BGC = { blue: '薄い青', cream: '生成り', green: 'くすみ緑' };
function paint() {
  const r = document.documentElement; r.dataset.bgc = BGC[S.bgc] ? S.bgc : 'blue';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(r).getPropertyValue('--bg').trim());
}
// 1行に収めるための文字数の見積もり（全角を1とする）。CSS の --u で文字の大きさを決める
const wide = s => [...s].reduce((a, c) => a + (/[,.]/.test(c) ? .35 : /[ -~]/.test(c) ? .66 : 1), 0).toFixed(2);
// 画面を作り直さず、変わった所だけを書きかえる。作り直すと iPhone でスクロール位置が少しずつずれる
const bare = e => e.outerHTML.replace(/(id="|url\(#)c[bs]\d+/g, '$1'); // 描くたびに変わる番号を除く
function patch(a, b) {
  if (a.nodeName !== b.nodeName) return a.replaceWith(b);
  if (a.nodeName === 'svg') { if (pay || bare(a) !== bare(b)) a.replaceWith(b); return; } // 絵は変わったときだけ丸ごと入れかえる
  if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
  if (a.isEqualNode(b)) return;
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  const x = [...a.childNodes], y = [...b.childNodes];
  y.forEach((n, i) => x[i] ? patch(x[i], n) : a.append(n)); x.slice(y.length).forEach(n => n.remove());
}
let drawn = null; // いま出ているタブ
function show(html) {
  if (drawn !== tab || !app.querySelector('nav')) { app.style.minHeight = ''; app.innerHTML = html; drawn = tab; return; }
  const y = scrollY, t = document.createElement('div'); t.innerHTML = html;
  if (tab === 'test') app.style.minHeight = Math.ceil(y + innerHeight) + 'px'; // 下の内容が短くなっても、見ている位置を動かさない
  const x = [...app.childNodes], n = [...t.childNodes];
  n.forEach((c, i) => x[i] ? patch(x[i], c) : app.append(c)); x.slice(n.length).forEach(c => c.remove());
  if (Math.abs(scrollY - y) >= 1) scrollTo(0, y);
}
function draw() {
  paint();
  if (T) { app.style.minHeight = ''; return drawTest(); }
  const next = goods().filter(g => g.cost != null).sort((a, b) => a.cost - b.cost)[0], p = next ? Math.min(1, S.money / next.cost) : 1;
  const m = missIds().length, tabs = { test: 'テスト', shop: '強化', wear: 'おしゃれ', miss: `間違い${m ? ' ' + m : ''}`, log: '記録' };
  const line = s => `<div class="fit" style="--u:${wide(s)}">${esc(s)}</div>`;
  show(`<header><div class="hero"><div class="cash"><h1>英単語++</h1><div class="yen" style="--u:${wide(yen(S.money) + '..') /* 円は半分の大きさ */}">${yen(S.money)}<small>円</small></div>
<div class="goal">${next ? line(`「${next.name}」`) + line(p >= 1 ? 'が買えます' : `まで あと${yen(Math.ceil(next.cost - S.money))}円`) : line('全部買いました') + line('　')}<div class="bar"><i style="width:${p * 100}%"></i></div></div></div>${chara('calm')}</div></header>
<nav><div>${Object.entries(tabs).map(([k, v]) => `<button data-a="tab" data-v="${k}" aria-current="${k === tab}">${v}</button>`).join('')}</div></nav>
<div class="wrap">${S.backUp ? `<section class="card back"><h2>強化を返金しました</h2><p>強化が少しずつ並ぶ形に変わりました。強化をLv.0に戻し、代金 <b>${yen(S.backUp)}円</b> を全額お返ししてあります。</p><button data-a="backup">わかりました</button></section>` : ''}${S.back ? `<section class="card back"><h2>おしゃれを入れ替えました</h2><p>主役がペン先ロボになりました。前に買ったおしゃれの代金 <b>${yen(S.back)}円</b> は、全額お返ししてあります。</p><button data-a="backok">わかりました</button></section>` : ''}${{ test: vTest, shop: vShop, wear: vWear, miss: vMiss, log: vLog }[tab]()}</div>`);
  pay = false;
}
function vTest() {
  const s = S.sel, f = F[s.fmt], fromMiss = s.src === 'miss', cnt = missIds(s.fmt).length;
  const per = unitYen(S, s.fmt, s.ch, s.rg), ids = W.filter(w => inRange(s.rg, w.id)).map(w => w.id), rec = S.rec[s.fmt] || {}, known = ids.filter(id => rec[id]?.[0]).length;
  const d = today(S), dk = s.fmt + ':' + s.rg, did = ids.filter(id => d.ok[s.fmt]?.[id]).length, rate = pct(setRate(S)), course = !!RULE.courses[s.rg];
  const n = Math.min(RULE.questions, fromMiss ? cnt : RULE.questions);
  return `<div class="cols"><section class="card"><h2>どのテストにする？</h2><div class="list">${FORMATS.map(k => { const o = S.fmts.includes(k);
    return `<button class="pick" data-a="fmt" data-v="${k}" aria-pressed="${s.fmt === k}" ${o ? '' : 'disabled'}><span>${F[k].name}<small>${F[k].note}</small></span><em>${o ? F[k].mul + '倍' : '未解放'}</em></button>`; }).join('')}</div></section>
<section class="card"><h2>どこから出す？</h2><div class="chips rgs">${Array.from({ length: S.rg }, (_, i) => `<button data-a="rg" data-v="${i + 1}" aria-pressed="${!fromMiss && s.rg === i + 1}">${rangeName(i + 1)}</button>`).join('')}</div>
${S.co.length ? `<div class="chips">${Object.keys(RULE.courses).filter(k => S.co.includes(k)).map(k => `<button data-a="rg" data-v="${k}" aria-pressed="${!fromMiss && s.rg === k}">コース ${rangeName(k)}（${RULE.courses[k].mul}倍）</button>`).join('')}</div>` : ''}
<div class="chips"><button data-a="src" aria-pressed="${fromMiss}" ${cnt ? '' : 'disabled'}>間違いリスト（この形式 ${cnt}語）</button></div>
${fromMiss ? `<p class="mut" style="margin-top:8px">✓ のない単語は報酬が${RULE.solveMul}倍です。</p>` : `<div class="today"><div class="row"><b>今日の正解 ${did} / ${ids.length}語</b><span class="mut">これまで ${known}語</span></div><div class="bar"><i style="width:${did / ids.length * 100}%"></i></div>
<p class="mut">「${f.name}」の ${rangeName(s.rg)} での数です。${course ? `この中の100語ごとに、今日全部正解するとデイリー制覇ボーナスがもらえます。` : d.done[dk] ? 'この100語は今日制覇しました！' : `今日のうちに100語全部に正解すると、この100語で今日かせいだ額の${rate}を「デイリー制覇ボーナス」としてもらえます。${d.sum[dk] ? `いまのところ${yen(d.sum[dk] * setRate(S))}円です。` : ''}`}</p></div>
${sw('fresh', S.fresh, '今日まだ正解していない単語を優先')}`}
${f.choice ? `<h3 style="margin-top:14px">選択肢の数</h3><div class="chips">${[3, 4, 5].map(c => `<button data-a="ch" data-v="${c}" aria-pressed="${s.ch === c}" ${c <= S.ch ? '' : 'disabled'}>${c}択</button>`).join('')}</div>` : ''}
<p style="margin:14px 0 10px">${fromMiss ? '' : `1問正解で <b>${yen(per)}円</b>から`}</p><button class="hot big go" data-a="start">テスト開始（${n}問）</button></section></div>`;
}
const sw = (a, on, t) => `<button class="sw" role="switch" aria-checked="${on}" data-a="${a}"><span>${t}</span><i></i></button>`;
// スマホの幅では1行に収まる言い方にする
const short = t => innerWidth <= 480 ? t.replace('すると稼いだ', 'で稼いだ').replace('をもらえる', '獲得') : t;
function vShop() {
  const g = goods(), b = bulk(), later = Object.keys(RULE.up).filter(k => !upOpen(S, k) && RULE.up[k].show).map(k => RULE.up[k].show);
  const li = grp => g.filter(x => x.grp === grp).map(x => { const can = x.cost != null && x.cost <= S.money;
    return `<button class="pick good ${can ? 'can' : ''}" data-a="buy" data-v="${x.k}" ${can ? '' : 'disabled'}><span>${esc(x.name)}</span><small>${esc(short(x.note))}</small><span class="price">${yenShort(x.lock || x.cost)}円</span></button>`; }).join('') || '<p class="mut">全部解放しました。</p>';
  return `<div class="cols"><section class="card"><h2>報酬アップ</h2><div class="list">${li('報酬アップ')}</div><button class="hot big" style="margin-top:14px" data-a="bulk" ${b.n ? '' : 'disabled'}>安い順にすべて購入${b.n ? `（${b.n}個）` : ''}</button><p class="mut" style="margin-top:8px">「得意なテスト」と「得意な範囲」も対象です。</p>${later.length ? `<p class="mut">合計${yenShort(Math.min(...later))}円かせぐと、次の強化が並びます。</p>` : ''}</section><div><section class="card"><h2>新しいテスト</h2><div class="list">${li('新しいテスト')}</div></section>
<section class="card"><h2>得意なテストを伸ばす</h2><div class="list">${li('得意なテストを伸ばす')}</div></section>
<section class="card"><h2>得意な範囲を伸ばす</h2><div class="list">${li('得意な範囲を伸ばす')}</div></section></div></div>`;
}
// おしゃれ: えらぶと試着、ボタンで買う・着る
let trying = null;
const man = n => n >= 1e5 && n < 1e8 ? n / 1e4 + '万' : yenShort(n); // 1000万
function vWear() {
  const all = wearList, mine = all.filter(k => S.own.includes(k)).length, slots = RULE.slots, w = RULE.wear[trying], own = w && S.own.includes(trying), on = w && S.wear[w.slot] === trying;
  const look = w && !on ? { ...S.wear, [w.slot]: trying } : S.wear, hidden = all.filter(k => !wearSeen(S, k)), next = hidden[0];
  const btn = !w ? '' : own ? `<button class="hot big" data-a="puton" data-v="${trying}">${on ? 'はずす' : 'これにする'}</button>`
    : `<button class="hot big" data-a="wbuy" data-v="${trying}" ${w.cost <= S.money ? '' : 'disabled'}>${w.cost <= S.money ? man(w.cost) + '円で買う' : 'あと' + yen(Math.ceil(w.cost - S.money)) + '円'}</button>`;
  return `<div class="closet"><section class="card try">${chara('calm', look)}<h2>${w ? w.name + (own ? '' : '（試着中）') : 'いまのすがた'}</h2><p class="mut">${w ? (own ? slots[w.slot] : `${man(w.cost)}円`) : 'えらぶと試着できます'}</p>${btn}</section>
<div><section class="card"><div class="row"><h2>集めたおしゃれ</h2><b class="count">${mine} / ${all.length}</b></div><div class="bar"><i style="width:${mine / all.length * 100}%"></i></div>
<p class="mut" style="margin-top:8px">身につけられるのは、部位ごとに1つです。${next ? `合計${man(RULE.wear[next].cost * RULE.wearShow)}円かせぐと、次の商品が並びます（いま${yen(S.total)}円）。` : ''}</p></section>
${Object.entries(slots).map(([sl, name]) => { const ks = all.filter(k => RULE.wear[k].slot === sl && wearSeen(S, k)); return ks.length ? `<section class="card"><h2>${name}</h2><div class="tiles">${ks.map(k => { const x = RULE.wear[k], o = S.own.includes(k), u = S.wear[sl] === k;
    return `<button class="tile ${o ? 'own' : ''}" data-a="try" data-v="${k}" aria-pressed="${trying === k}">${CHARA.draw('calm', { [sl]: k }, false, sl)}<b>${RULE.wear[k].name}</b><small>${u ? '着用中' : o ? '持っている' : man(x.cost) + '円'}</small></button>`; }).join('')}</div></section>` : ''; }).join('')}</div></div>`;
}
function vMiss() {
  const ids = missIds().sort((a, b) => a - b);
  if (!ids.length) return `<section class="card"><h2>間違いリストは空です</h2><p>テストで間違えた単語がここに入ります。</p></section>`;
  return `<section class="card"><h2>間違いリスト ${ids.length}語</h2><p class="mut">正解で ✓、「消す」で消えます。</p><div class="chips rv">${FORMATS.filter(f => missIds(f).length).map(f => `<button data-a="review" data-v="${f}" ${S.fmts.includes(f) ? '' : 'disabled'}>${F[f].name} ${missIds(f).length}語を解く</button>`).join('')}</div>
<div style="margin-top:10px">${ids.map(id => { const w = word(id); return `<div class="row miss"><div><b>${esc(w.en)}</b> ${esc(w.ja)}<div class="tags">${FORMATS.filter(f => S.miss[id][f]).map(f => `<span${fixed(id, f) ? ' class="ok"' : ''}>${F[f].name} ×${S.miss[id][f]}${fixed(id, f) ? ' ✓' : ''}</span>`).join('')}</div></div><button class="sm" data-a="del" data-v="${id}" aria-label="${esc(w.en)}をリストから消す">消す</button></div>`; }).join('')}</div></section>`;
}
function vLog() {
  const v = Object.values(S.rec).flatMap(r => Object.values(r)), okIn = f => Object.values(S.rec[f] || {}).filter(x => x[0]).length, ok = v.reduce((a, x) => a + x[0], 0), ng = v.reduce((a, x) => a + x[1], 0);
  const it = [['正答率', ok + ng ? Math.round(ok / (ok + ng) * 100) + '%' : 'まだなし'], ['受けたテスト', S.tests + '回'], ['全問正解', S.perfects + '回'], ['デイリー制覇', S.sets + '回'], ['かせいだ合計', yen(S.total) + '円']]; if (S.pp) it.push(['周回でもらった倍率', lapMul(S) + '倍']);
  return `<div class="cols"><section class="card"><h2>これまでの記録</h2><div class="stats">${it.map(([a, b]) => `<div${a === 'かせいだ合計' ? ' class="full"' : ''}><small>${a}</small><b>${b}</b></div>`).join('')}</div></section>
<div><section class="card"><h2>正解したことがある単語</h2><p class="mut">全部のテストを合わせて ${wordsOk(S).toLocaleString('ja-JP')}語</p>${FORMATS.map(f => `<div class="today"><div class="row"><b>${F[f].name}</b><span>${okIn(f)} / ${W.length}語</span></div><div class="bar"><i style="width:${okIn(f) / W.length * 100}%"></i></div></div>`).join('')}</section>
<section class="card"><h2>設定</h2>${sw('auto', S.auto, '正解したら自動で次へ')}<p id="cloud" class="mut" style="margin:12px 0">${cloudText()}</p><div class="row" style="margin-bottom:12px"><b>記録の引きつぎ</b><span style="display:flex;gap:8px"><button class="sm" style="white-space:nowrap" data-a="xout">書き出す</button><button class="sm" style="white-space:nowrap" data-a="xin">読み込む</button></span></div><button data-a="reset">最初からやり直す（全部消す）</button></section>
<section class="card"><h2>背景色</h2><div class="chips">${Object.entries(BGC).map(([k, n]) => `<button class="bgc" data-a="bgc" data-v="${k}" aria-pressed="${document.documentElement.dataset.bgc === k}"><i data-bgc="${k}"></i>${n}</button>`).join('')}</div></section></div></div>`;
}

// ---- テスト ----
// 間違いリストの優先順: 0 未解決、1 解決済み、2 今日もう正解した
const missTier = fmt => { const t = tierOf(S, fmt); return id => !fixed(id, fmt) ? 0 : t(id) === 2 ? 2 : 1; };
function start() {
  const s = S.sel, mine = s.src === 'miss';
  const pool = mine ? missIds(s.fmt).map(word) : W.filter(w => inRange(s.rg, w.id));
  if (!pool.length) return;
  const qs = makeTest(W, pool, s.fmt, s.ch, mine ? missTier(s.fmt) : S.fresh ? tierOf(S, s.fmt) : undefined), gold = {};
  for (const id of qs.flatMap(q => q.ids || [q.id])) if (Math.random() < luckyRate(S.lv.lucky)) gold[id] = 1;
  T = { total0: S.total, fmt: s.fmt, ch: s.ch, range: mine ? null : s.rg, qs, gold, sets: [], i: 0, marks: [], streak: 0, best: 0, earn: 0, solved: 0, fb: null, links: {}, sel: null };
  put(TKEY, T); draw(); scrollTo(0, 0);
}
const total = () => T.fmt === 'match' ? T.qs.reduce((a, b) => a + b.ids.length, 0) : T.qs.length;
// 1語の採点。お金・記録・間違いリストをまとめて更新する
function grade(id, ok, said) {
  const r = { id, ok, said }, rec = S.rec[T.fmt] || (S.rec[T.fmt] = {}), st = rec[id] || (rec[id] = [0, 0]); T.marks.push(ok ? 1 : 0);
  const d = today(S), seen = d.seen[T.fmt] || (d.seen[T.fmt] = {}), done = d.ok[T.fmt] || (d.ok[T.fmt] = {}); seen[id] = 1;
  if (ok) {
    st[0]++; T.streak++; T.best = Math.max(T.best, T.streak);
    const m = S.miss[id];
    if (RULE.solves(m, T.fmt) && !fixed(id, T.fmt)) { r.solved = true; T.solved++; (S.fixed[id] = S.fixed[id] || {})[T.fmt] = 1; } // リストには残す。報酬の倍率は1回の間違いにつき1度
    const first = !done[id]; done[id] = 1;
    r.yen = reward(S, T.fmt, T.ch, id, T.streak, { solved: r.solved, first, last: T.marks.length === RULE.questions, lucky: T.gold?.[id], range: T.range });
    gain(r.yen); T.earn += r.yen;
    const k = blockOf(id), dk = T.fmt + ':' + k; // 制覇: この形式でこの範囲を今日すべて正解したか
    if (first) d.sum[dk] = (d.sum[dk] || 0) + r.yen;
    if (first && !d.done[dk] && W.every(w => blockOf(w.id) !== k || done[w.id])) {
      const b = Math.round(d.sum[dk] * setRate(S)); d.done[dk] = 1; S.sets++;
      gain(b); r.set = { name: rangeName(k), yen: b }; (T.sets = T.sets || []).push(r.set);
    }
  } else { st[1]++; T.streak = 0; const m = S.miss[id] || (S.miss[id] = {}); m[T.fmt] = (m[T.fmt] || 0) + 1; if (fixed(id, T.fmt)) { r.was = true; delete S.fixed[id][T.fmt]; } }
  return r;
}
function answered(list) {
  T.fb = list; save(); put(TKEY, T); pay = list.some(r => r.ok); drawTest();
  if (S.auto && list.every(r => r.ok && !r.set)) timer = setTimeout(next, T.fmt === 'match' ? 1600 : 1000);
}
function answer(said) {
  if (T.fb) return; const w = word(T.qs[T.i].id);
  answered([grade(w.id, T.fmt === 'spell' ? said === w.en : Number(said) === w.id, said)]);
}
function next() {
  clearTimeout(timer); if (!T || !T.fb) return;
  T.fb = null; T.links = {}; T.sel = null; T.draft = ''; T.i++;
  if (T.i >= T.qs.length) return finish();
  put(TKEY, T); drawTest(); scrollTo(0, 0);
}
function finish() {
  const n = T.marks.length, ok = T.marks.filter(Boolean).length, perfect = n === RULE.questions && ok === n;
  const bonus = perfect ? Math.round(T.earn * upVal('perfect', S.lv.perfect)) : 0;
  gain(bonus); S.tests++; if (perfect) S.perfects++;
  last = { ...T, n, ok, perfect, bonus }; T = null; put(TKEY, null); save(); pay = true; drawResult();
}
function drawResult() {
  const r = last, fresh = r.total0 == null ? [] : wearList.filter(k => wearSeen(S, k) && !wearSeen(S, k, r.total0)), ups = r.total0 == null ? [] : Object.keys(RULE.up).filter(k => RULE.up[k].show && upOpen(S, k) && !upOpen(S, k, r.total0)), can = goods().some(g => g.cost != null && g.cost <= S.money);
  app.innerHTML = `<div class="wrap" style="max-width:640px"><section class="card res">${chara(r.perfect ? 'joy' : r.ok * 2 >= r.n ? 'glad' : 'sad')}<h2>${r.n}問中 ${r.ok}問正解</h2><div class="yen">+${yen(r.earn + r.bonus + (r.sets || []).reduce((a, x) => a + x.yen, 0))}<small>円</small></div>
${(r.sets || []).map(x => `<p class="win">${x.name} を制覇！ デイリー制覇ボーナス ${yen(x.yen)}円</p>`).join('')}<p>${[r.perfect ? '全問正解！' : '', r.bonus ? `全問正解ボーナス ${yen(r.bonus)}円` : '', `最高 ${r.best}問連続`, r.solved ? `間違いを${r.solved}語解決` : ''].filter(Boolean).join('　')}</p>
${ups.length ? `<p class="win">新しい強化：${ups.map(k => RULE.up[k].name).join('、')}</p>` : ''}${fresh.length ? `<p class="win">おしゃれに新商品：${fresh.map(k => RULE.wear[k].name).join('、')}</p>` : ''}<div class="list"><button class="hot big" data-a="again">同じテストをもう一度</button><button data-a="tab" data-v="shop">${can ? '強化を買う（買えるものがあります）' : '強化を見る'}</button><button data-a="tab" data-v="test">テストをえらぶ</button></div></section></div>`;
  pay = false; scrollTo(0, 0);
}
function drawTest() {
  const q = T.qs[T.i], w = q.id && word(q.id), fb = T.fb, N = total(), at = T.marks.length;
  let body;
  if (T.fmt === 'match') body = vMatch(q);
  else {
    const jp = T.fmt !== 'ej', write = F[T.fmt].write, st = F[T.fmt].sent && (w.s[q.s] || w.s[0]);
    body = `<section class="card q ${T.gold?.[w.id] ? 'gold' : ''}">${T.gold?.[w.id] ? `<b>金の問題　報酬${times(luckyMul(S.lv.lucky))}倍</b><br>` : ''}<small>${{ ej: '意味はどれ？', je: '英単語はどれ？', spell: '正しいつづりはどれ？', type: '英単語を入力', cloze: '空欄に入るのはどれ？', fill: '空欄に入る英単語を入力' }[T.fmt]}</small>${st ? `<p class="sen" lang="en">${sent(st, fb ? `<b>${esc(w.en)}</b>` : '<u aria-label="空欄"></u>')}</p><p class="sja">${esc(st[1])}</p>` : `<p>${esc(jp ? w.ja : w.en)}</p>`}${write ? `<div class="hint" aria-label="${w.en[0]}で始まる${w.en.length}文字">${esc(w.en[0])}${' _'.repeat(w.en.length - 1)}</div><small>${w.en.length}文字</small>` : ''}</section>`;
    if (write) body += `<form id="f"><input id="ans" aria-label="答え" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" lang="en" enterkeyhint="go" ${fb ? 'disabled' : ''} value="${esc(fb ? fb[0].said || '' : T.draft || '')}"><button class="hot big" ${fb ? 'disabled' : ''}>答える</button></form>`;
    else body += `<div class="opts">${q.opts.map((o, i) => { const right = T.fmt === 'spell' ? o === w.en : o === w.id, mine = fb && String(fb[0].said) === String(o);
      const txt = T.fmt === 'spell' ? o : T.fmt === 'ej' ? word(o).ja : word(o).en, c = fb ? right ? 'o' : mine ? 'x' : '' : '';
      return `<button class="${c}" data-a="ans" data-v="${esc(o)}" ${fb ? 'disabled' : ''}><i>${c === 'o' ? '○' : c === 'x' ? '×' : i + 1}</i><span>${esc(txt)}</span></button>`; }).join('')}</div>`;
    if (!fb) body += `<button class="skip" data-a="ans" data-v="">わからない</button>`;
  }
  app.innerHTML = `<div class="wrap ${fb ? 'pt' : ''}" style="max-width:760px"><div class="top">${chara(fb ? fb.every(r => r.ok) ? 'glad' : 'sad' : 'calm', S.wear, 'bust')}<div style="flex:1"><div class="row"><b>${yen(S.money)}円</b><button class="sm" data-a="quit">中断</button></div><small>${F[T.fmt].name}${T.streak > 1 ? `　${T.streak}問連続正解` : ''}</small>
<div class="dots" aria-label="${N}問中${at}問回答">${Array.from({ length: N }, (_, i) => `<i class="${i < at ? T.marks[i] ? 'o' : 'x' : i === at ? 'now' : ''}"></i>`).join('')}</div></div></div>${body}</div>${fb ? sheet(fb) : ''}`;
  pay = false;
  if (T.fmt === 'match') lines();
  if (F[T.fmt].write && !fb) $('#ans').focus({ preventScroll: true });
}
const sent = (st, x) => { const [a, b] = st[0].split('_'); return esc(a) + x + esc(b); };
function detail(w, st = w.s[0]) {
  return `<p class="exs"><span lang="en">${sent(st, `<b>${esc(w.en)}</b>`)}</span><br>${esc(st[1])}</p>${w.ex ? `<p>${esc(w.ex)}</p>` : ''}${w.og.length ? `<div class="og">${w.og.map(([a, b]) => `<span><b style="font-size:inherit">${esc(a)}</b>${b ? '　' + esc(b) : ''}</span>`).join('')}</div>` : ''}${w.rel ? `<p class="rel">参考：${esc(w.rel)}</p>` : ''}`;
}
function sheet(fb) {
  const bad = fb.filter(r => !r.ok), sum = fb.reduce((a, r) => a + (r.yen || 0), 0), sol = fb.filter(r => r.solved).length;
  const showOk = !bad.length && fb.length === 1 && !S.auto;
  const list = (showOk ? fb : bad).map(r => { const w = word(r.id);
    return `<div class="ans"><b>${esc(w.en)}</b>　${esc(w.ja)}${detail(w, w.s[T.qs[T.i].s])}${r.ok ? '' : `<button class="sm" style="margin-top:8px" data-a="undo" data-v="${r.id}" ${r.undone ? 'disabled' : ''}>${r.undone ? 'リストから外しました' : '入力ミスなので間違いリストに入れない'}</button>`}</div>`; }).join('');
  return `<section class="sheet ${bad.length ? 'ng' : ''}" role="status"><div><h2>${bad.length ? fb.length > 1 ? `${fb.length - bad.length}語正解、${bad.length}語まちがい` : 'まちがい' : fb.length > 1 ? '全部正解' : '正解'}${sum ? `　+${yen(sum)}円` : ''}${sol ? '　解決！' : ''}</h2>${fb.filter(r => r.set).map(r => `<p class="win">${r.set.name} を今日すべて正解しました！ デイリー制覇ボーナス +${yen(r.set.yen)}円</p>`).join('')}${list}<button class="hot big next" data-a="next">次へ</button></div></section>`;
}
// 線でつなぐ
function vMatch(b) {
  const fb = T.fb, usedR = Object.values(T.links).map(Number), full = b.ids.every(id => T.links[id]);
  const col = (id, side, txt, used) => `<button data-a="pin" data-v="${side}:${id}" class="${T.sel === side + ':' + id ? 'sel' : ''} ${side === 'L' && T.gold?.[id] ? 'gold' : ''}" aria-pressed="${T.sel === side + ':' + id}" ${fb ? 'disabled' : ''} aria-label="${esc(txt)}${used ? '（つないだ）' : ''}">${esc(txt)}</button>`;
  return `<section class="card"><h2>英語と意味をつなごう</h2><p class="mut">左と右を順にタップ。つなぎ直しもできます。${b.ids.some(id => T.gold?.[id]) ? `金色の単語は報酬${times(luckyMul(S.lv.lucky))}倍です。` : ''}</p></section><div class="board" id="bd"><svg aria-hidden="true"></svg>${b.ids.map((id, i) => col(id, 'L', word(id).en, T.links[id]) + col(b.right[i], 'R', word(b.right[i]).ja, usedR.includes(b.right[i]))).join('')}</div>
${fb ? '' : `<button class="hot big" style="margin-top:16px" data-a="check" ${full ? '' : 'disabled'}>答え合わせ</button><button class="skip" data-a="check">残りはわからない</button>`}`;
}
function lines() {
  const bd = $('#bd'); if (!bd) return; const o = bd.getBoundingClientRect();
  bd.querySelector('svg').innerHTML = Object.entries(T.links).map(([l, r]) => { const a = bd.querySelector(`[data-v="L:${l}"]`).getBoundingClientRect(), c = bd.querySelector(`[data-v="R:${r}"]`).getBoundingClientRect();
    return `<line class="${T.fb ? Number(l) === r ? 'o' : 'x' : ''}" x1="${a.right - o.left}" y1="${a.top + a.height / 2 - o.top}" x2="${c.left - o.left}" y2="${c.top + c.height / 2 - o.top}"/>`; }).join('');
}
function pin(v) {
  if (T.fb) return;
  if (!T.sel || T.sel[0] === v[0]) T.sel = T.sel === v ? null : v;
  else { const l = Number((v[0] === 'L' ? v : T.sel).slice(2)), r = Number((v[0] === 'R' ? v : T.sel).slice(2));
    for (const k in T.links) if (T.links[k] === r) delete T.links[k];
    T.links[l] = r; T.sel = null; }
  put(TKEY, T); drawTest(); $(`[data-v="${v}"]`)?.focus({ preventScroll: true });
}
addEventListener('resize', () => T && lines());
document.fonts?.ready.then(() => T && lines());

// ---- 共通 ----
let tt = 0; function toast(s) { const e = $('#toast'); e.textContent = s; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, 2200); }
function ask(title, text, yes, fn) { $('#dt').textContent = title; $('#dp').textContent = text; $('#dyes').textContent = yes; $('#dyes').onclick = () => { $('#dlg').close(); fn(); }; $('#dlg').showModal(); }
$('#dno').onclick = () => $('#dlg').close();
// 記録の引きつぎ: 記録をまるごと1つの文字列にする（圧縮して base64）
const pipe = (b, s) => new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer();
async function pack(o) { const a = new Uint8Array(await pipe(JSON.stringify(o), new CompressionStream('gzip'))); let s = ''; for (const x of a) s += String.fromCharCode(x); return 'EITANGO1.' + btoa(s); }
async function unpack(t) {
  t = t.replace(/\s/g, ''); if (!t.startsWith('EITANGO1.')) throw 0;
  const o = JSON.parse(new TextDecoder().decode(await pipe(Uint8Array.from(atob(t.slice(9)), c => c.charCodeAt(0)), new DecompressionStream('gzip'))));
  if (!(o.v >= 1) || !Number.isFinite(o.money) || !o.lv || !Array.isArray(o.fmts)) throw 0;
  return upgrade(o);
}
function box(title, text, value, yes, fn) { $('#bt').textContent = title; $('#bp').textContent = text; $('#bx').value = value; $('#bx').readOnly = !!value; $('#byes').textContent = yes; $('#byes').onclick = fn; $('#box').showModal(); if (value) $('#bx').select(); }
$('#bno').onclick = () => $('#box').close();
const act = {
  async xout() { let t; try { t = await pack(S); } catch { return toast('このブラウザでは書き出せません'); }
    box('記録を書き出す', '全部コピーして、メモなどで別の端末に送り、「読み込む」に貼り付けてください。', t, 'コピー', async () => {
      let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { $('#bx').select(); try { ok = document.execCommand('copy'); } catch {} }
      $('#byes').textContent = ok ? 'コピーしました' : '長押しでコピーしてください'; }); },
  xin() { box('記録を読み込む', '別の端末で書き出した文字を貼り付けてください。', '', '読み込む', async () => {
    let o; try { o = await unpack($('#bx').value); } catch { $('#bp').textContent = '読み込めませんでした。文字が全部コピーされているか確かめてください。'; return; }
    $('#box').close(); ask('この記録に入れかえますか？', `読み込む記録は ${yen(o.money)}円、テスト${o.tests}回です。いまの記録（${yen(S.money)}円、テスト${S.tests}回）は消えます。`, '入れかえる', () => { o.rev = Math.max(S.rev, o.rev); S = o; save(); tab = 'test'; draw(); toast('記録を読み込みました'); }); }); },
  tab(v) { tab = v; trying = null; draw(); if (v !== 'test') scrollTo(0, 0); },
  fmt(v) { S.sel.fmt = v; if (S.sel.src === 'miss' && !missIds(v).length) S.sel.src = 'range'; save(); draw(); },
  rg(v) { S.sel.rg = RULE.courses[v] ? v : +v; S.sel.src = 'range'; save(); draw(); }, ch(v) { S.sel.ch = +v; save(); draw(); }, src() { S.sel.src = 'miss'; save(); draw(); },
  start, again() { if (S.sel.src === 'miss' && !missIds(S.sel.fmt).length) { S.sel.src = 'range'; tab = 'test'; toast('この形式の間違いはもうありません'); return draw(); } start(); },
  review(v) { S.sel.fmt = v; S.sel.src = 'miss'; start(); },
  buy, bulk() { const b = bulk(); if (!b.n) return; S.lv = b.lv; S.money = b.money; save(); draw(); toast(`強化を${b.n}個買いました（${yenShort(b.sum)}円）`); }, ans: answer, next, pin,
  check() { if (!T.fb) answered(T.qs[T.i].ids.map(id => grade(id, T.links[id] === id))); },
  undo(v) { const r = T.fb.find(x => x.id === +v), m = S.miss[v]; if (r.undone) return; r.undone = true;
    if (m && m[T.fmt] && --m[T.fmt] <= 0) delete m[T.fmt]; if (m && !Object.keys(m).length) { delete S.miss[v]; delete S.fixed[v]; } else if (r.was) (S.fixed[v] = S.fixed[v] || {})[T.fmt] = 1;
    const st = S.rec[T.fmt]?.[v]; if (st) st[1] = Math.max(0, st[1] - 1); save(); put(TKEY, T); drawTest(); },
  del(v) { delete S.miss[v]; delete S.fixed[v]; if (!missIds(S.sel.fmt).length) S.sel.src = 'range'; save(); draw(); toast(word(+v).en + ' を消しました'); },
  fresh() { S.fresh = !S.fresh; save(); draw(); $('[data-a=fresh]')?.focus({ preventScroll: true }); },
try(v) { trying = trying === v ? null : v; draw(); $(`[data-a=try][data-v="${v}"]`)?.focus({ preventScroll: true }); },
  wbuy(v) { const w = RULE.wear[v]; if (!w || S.own.includes(v) || w.cost > S.money || !wearSeen(S, v)) return;
    S.money -= w.cost; S.own.push(v); S.wear[w.slot] = v; save(); pay = true; draw(); toast(w.name + ' を買いました'); },
  puton(v) { const k = RULE.wear[v].slot; S.wear[k] = S.wear[k] === v ? null : v; save(); draw(); },
  backup() { delete S.backUp; save(); draw(); },
  backok() { delete S.back; save(); draw(); },
  bgc(v) { S.bgc = v; save(); draw(); $(`[data-a=bgc][data-v=${v}]`)?.focus({ preventScroll: true }); },
  auto() { S.auto = !S.auto; save(); draw(); },
  quit() { clearTimeout(timer); ask('テストを中断しますか？', 'ここまでにかせいだお金と間違いリストは残ります。', '中断する', () => { T = null; put(TKEY, null); tab = 'test'; draw(); }); },
  reset() { ask('全部消しますか？', 'お金、強化、単語の記録、間違いリストがすべて消え、元に戻せません。', '全部消す', () => { const rev = S.rev; S = newState(); S.rev = rev; save(); tab = 'test'; draw(); }); },
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) act[b.dataset.a](b.dataset.v); });
app.addEventListener('input', e => { if (e.target.id === 'ans') { T.draft = e.target.value; put(TKEY, T); } });
app.addEventListener('submit', e => { e.preventDefault(); if (!T || T.fb) return; const v = $('#ans').value, w = word(T.qs[T.i].id); if (!v.trim()) return;
  const j = judge(W, w, v);
  if (j === 'other') { toast(`意味は合っています。今回は ${w.en[0]} で始まる${w.en.length}文字の語です`); $('#ans').select(); return; }
  T.draft = ''; answered([grade(w.id, j === 'ok', v)]); });
addEventListener('keydown', e => { if (!T || $('#dlg').open || e.isComposing || e.repeat) return;
  if (T.fb) { if (e.key === 'Enter' && !e.target.closest?.('button')) { e.preventDefault(); next(); } }
  else if (T.qs[T.i].opts && /^[1-5]$/.test(e.key)) { const o = T.qs[T.i].opts[e.key - 1]; if (o != null) answer(o); } });

const loadWords = window.getWords ? window.getWords() : fetch('words.json').then(r => { if (!r.ok) throw 0; return r.json(); });
loadWords.then(d => {
  W = prepare(d); const had = read(KEY); if (had) adopt(had);
  let shown = false; const first = () => { if (shown) return; shown = true; T = read(TKEY); if (T && F[T.fmt].choice) T.ch = Math.max(3, T.ch); if (T?.fb && S.auto && T.fb.every(r => r.ok && !r.set)) timer = setTimeout(next, 1000); draw(); };
  connect(first); if (had) first(); else setTimeout(first, 8000);
}).catch(() => { app.innerHTML = '<div class="wrap"><h1>英単語++</h1><p>単語リストを読み込めませんでした。通信できる場所でページを開き直してください。</p></div>'; });
}
