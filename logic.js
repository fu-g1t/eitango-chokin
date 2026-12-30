// ゲームのルールと出題。数字の調整はこのファイルの RULE だけで済みます。
const RULE = {
  questions: 10,            // テスト1回の問題数
  baseYen: 15,              // 1問の基本報酬
  formats: {                // mul: 形式ごとの倍率、cost: 解放の値段。並び順が解放の順番
    ej:    { name: '英→日 えらぶ',   note: '英単語の意味をえらぶ',         mul: 1,   cost: 0,     choice: true },
    je:    { name: '日→英 えらぶ',   note: '意味に合う英単語をえらぶ',     mul: 1.3, cost: 400,   choice: true },
    cloze: { name: '空欄えらぶ',     note: '例文の空欄に入る語をえらぶ',   mul: 1.8, cost: 600,   choice: true, sent: true },
    match: { name: '線でつなぐ',     note: '5語ずつ、英語と意味をつなぐ',  mul: 2,   cost: 1200,  choice: false },
    spell: { name: 'スペルえらび',   note: '正しいつづりを見分ける',       mul: 2.5, cost: 4000,  choice: true },
    type:  { name: '書いて答える',   note: '意味を見て英単語を入力する',   mul: 7,   cost: 20000, choice: false, write: true },
    fill:  { name: '空欄に書く',     note: '例文の空欄に入る語を入力する', mul: 9,   cost: 20000, choice: false, write: true, sent: true },
  },
  choices: { 3: { mul: 1, cost: 0 }, 4: { mul: 1.4, cost: 1000 }, 5: { mul: 2, cost: 7000 } },
  rangeSize: 100,
// 100語ごとの倍率。難易度に合わせて序盤（〜600）、中盤（〜1100）、終盤の3段階
  rangeMul: k => k <= 6 ? 1 + 0.03 * (k - 1) : k <= 11 ? 1.4 + 0.03 * (k - 7) : 1.85 + 0.03 * (k - 12),
  rangeCost: k => Math.round(300 * Math.pow(1.25, k - 2) / 50) * 50,
  courses: {                // レベル全体から出すコース。その範囲を全部解放すると買える
    c1: { from: 1,    to: 600,  mul: 2.5, cost: 12000 },
    c2: { from: 601,  to: 1100, mul: 3,   cost: 40000 },
    c3: { from: 1101, to: 1400, mul: 3.5, cost: 100000 },
  },
  // 1レベルごとに「今の効果の rate 割」か step（最低保証）の大きい方だけ増える。上限なし。cost: レベル l から次へ上げる値段
  // show: 稼いだ合計がこの額に届くと店に並ぶ（書かなければ最初から）。店ではこの並び順のまま出る
  // rate を書かない強化は upRate。rate: 0 は毎レベル step ずつの足し算（ボーナスへの偏りを防ぐ）
  // 小さくすると後半に失速し、大きくすると加速し続ける
  upRate: 0.125,
  bankWords: 100,           // 「単語の貯金」が数える単位（語）
  up: {
    base:    { name: '基本報酬',         step: 0.2, cost: l => 120 * Math.pow(1.5, l), eff: p => `1問の報酬 +${p}` },
    first:   { name: '今日の初正解', show: 3e3,     step: 0.1, cost: l => 300 * Math.pow(2, l), eff: p => `その日初正解の単語は+${p}` },
    streak:  { name: '連続正解ボーナス', show: 1e4, step: 0.01, rate: 0, cost: l => 250 * Math.pow(2, l), eff: p => `続けて正解するたび +${p}` },
    perfect: { name: '全問正解ボーナス', show: 3e4, step: 0.02, rate: 0, cost: l => 300 * Math.pow(1.9, l),  eff: p => `10問全部正解で +${p}` },
    last:    { name: 'ラスト1問', show: 1e5,        step: 0.1, rate: 0, cost: l => 250 * Math.pow(1.9, l),  eff: p => `10問目の報酬 +${p}` },
    bank:    { name: '単語の貯金', show: 3e5, step: 0.01, rate: 0, cost: l => 3000 * Math.pow(1.7, l) },
    lucky:   { name: '金の問題', show: 1e6,         step: 0.01, cost: l => 1000 * Math.pow(3, l),  prob: 10 },
    set:     { name: 'デイリー制覇ボーナス', show: 3e6, base: 0.1, step: 0.01, rate: 0, cost: l => 150 * Math.pow(1.9, l),  eff: p => `100語制覇すると稼いだ額の${p}をもらえる` },
    r_1:     { sec: { from: 1, to: 600 },     step: 0.25, cost: l => 2000 * Math.pow(2.1, l) },
    r_2:     { sec: { from: 601, to: 1100 },  step: 0.25, cost: l => 2000 * Math.pow(2.1, l) },
    r_3:     { sec: { from: 1101, to: 1400 }, step: 0.25, cost: l => 2000 * Math.pow(2.1, l) },
    f_ej:    { fmt: 'ej',    step: 0.25, cost: l => 200 * Math.pow(2.1, l) },
    f_je:    { fmt: 'je',    step: 0.25, cost: l => 400 * Math.pow(2.1, l) },
    f_cloze: { fmt: 'cloze', step: 0.25, cost: l => 600 * Math.pow(2.1, l) },
    f_match: { fmt: 'match', step: 0.25, cost: l => 1500 * Math.pow(2.1, l) },
    f_spell: { fmt: 'spell', step: 0.25, cost: l => 800 * Math.pow(2.1, l) },
    f_type:  { fmt: 'type',  step: 0.25, cost: l => 2500 * Math.pow(2.1, l) },
    f_fill:  { fmt: 'fill',  step: 0.25, cost: l => 3500 * Math.pow(2.1, l) },
  },
  luckyMul: 5,              // 金の問題の Lv.1 の倍率。1レベルごとに luckyUp ずつ増える。確率は step ずつ増え、prob レベルで止まる
  luckyUp: 0.085,
  // おしゃれの部位。身につけられるのは各1つ
  slots: { nib: 'ペン先', ink: '書いた線', face: '顔', body: '体', hat: '頭', neck: '首', hold: '持ちもの', back: '背中', bg: '背景' },
  wearShow: 0.1,            // 今までの合計が値段のこの割合に届いたら、商品を並べる
  // おしゃれ。報酬には影響しない。絵は chara.js。女の子が主役だった版は project-files/game-girl2/、ブタの版は game-pig/
  wear: {
    nibSilver: { name: '銀のペン先', slot: 'nib', cost: 5e3 },
    nibCopper: { name: '銅のペン先', slot: 'nib', cost: 6e5 },
    nibRose: { name: 'ピンクゴールド', slot: 'nib', cost: 4e7 },
    nibBlued: { name: '青焼きのペン先', slot: 'nib', cost: 3e9 },
    nibBlack: { name: '黒いペン先', slot: 'nib', cost: 5e10 },
    nibBicolor: { name: '金と銀のペン先', slot: 'nib', cost: 6e12 },
    nibFire: { name: 'ロケット', slot: 'nib', cost: 4e15 },
    nibDiamond: { name: 'ダイヤのペン先', slot: 'nib', cost: 3e17 },
    inkBlue: { name: '青いインク', slot: 'ink', cost: 2e3 },
    inkLoop: { name: 'くるくる線', slot: 'ink', cost: 1.2e5 },
    inkCursive: { name: '筆記体のabc', slot: 'ink', cost: 2e7 },
    inkHeart: { name: 'ひと筆ハート', slot: 'ink', cost: 4e10 },
    inkStar: { name: '星のインク', slot: 'ink', cost: 8e13 },
    inkRainbow: { name: '虹のインク', slot: 'ink', cost: 8e16 },
    eyeLine: { name: 'たて線の目', slot: 'face', cost: 4e3 },
    eyeSquare: { name: '四角い目', slot: 'face', cost: 1.5e4 },
    eyeSleepy: { name: 'ねむそうな目', slot: 'face', cost: 5e5 },
    eyeRing: { name: '輪っかの目', slot: 'face', cost: 3e6 },
    glassesR: { name: '赤いめがね', slot: 'face', cost: 8e6 },
    eyeSharp: { name: 'きりっとした目', slot: 'face', cost: 1.2e9 },
    sun: { name: 'サングラス', slot: 'face', cost: 3e10 },
    eyeCursor: { name: '入力待ち', slot: 'face', cost: 8e11 },
    eyeOne: { name: 'ひとつ目', slot: 'face', cost: 3e13 },
    eyeWave: { name: '音の波', slot: 'face', cost: 3e14 },
    eyeStar: { name: '星の目', slot: 'face', cost: 3e15 },
    mono: { name: '片めがね', slot: 'face', cost: 3e16 },
    black: { name: '黒', slot: 'body', cost: 8e3 },
    lemon: { name: 'レモン色', slot: 'body', cost: 3e4 },
    mint: { name: 'ミント色', slot: 'body', cost: 3e5 },
    navy: { name: '紺色', slot: 'body', cost: 2e6 },
    orange: { name: 'みかん色', slot: 'body', cost: 1.5e7 },
    pink: { name: 'ピンク', slot: 'body', cost: 2.5e8 },
    lilac: { name: 'ふじ色', slot: 'body', cost: 2e10 },
    band: { name: '金の帯', slot: 'body', cost: 3e11 },
    sakura: { name: 'さくら', slot: 'body', cost: 4e12 },
    marble: { name: 'マーブル', slot: 'body', cost: 4e13 },
    sunset: { name: '夕焼け', slot: 'body', cost: 6e14 },
    gold: { name: '黄金', slot: 'body', cost: 2e17 },
    rainbow: { name: '虹色', slot: 'body', cost: 1e18 },
    ribbon: { name: '青いリボン', slot: 'hat', cost: 1e3 },
    straw: { name: '麦わら帽子', slot: 'hat', cost: 2e4 },
    crown: { name: '王冠', slot: 'hat', cost: 2e5 },
    beret: { name: 'ベレー帽', slot: 'hat', cost: 8e5 },
    knit: { name: 'ニット帽', slot: 'hat', cost: 1e7 },
    drop: { name: 'インクのしずく', slot: 'hat', cost: 2e8 },
    witchhat: { name: '魔女の帽子', slot: 'hat', cost: 6e9 },
    topper: { name: 'シルクハット', slot: 'hat', cost: 1e10 },
    flower: { name: '花かんむり', slot: 'hat', cost: 1e12 },
    jewel: { name: '宝石の王冠', slot: 'hat', cost: 5e13 },
    cap: { name: 'ペンのキャップ', slot: 'hat', cost: 8e14 },
    ribbonG: { name: '金のリボン', slot: 'hat', cost: 1e16 },
    scarf: { name: '緑のマフラー', slot: 'neck', cost: 3e3 },
    scarfR: { name: '赤いマフラー', slot: 'neck', cost: 1e6 },
    bow: { name: 'ちょうネクタイ', slot: 'neck', cost: 5e8 },
    pearl: { name: '真珠のネックレス', slot: 'neck', cost: 3e12 },
    medal: { name: '金メダル', slot: 'neck', cost: 1e15 },
    balloon: { name: '風船', slot: 'hold', cost: 1e5 },
    candy: { name: 'ペロペロキャンディ', slot: 'hold', cost: 1.5e5 },
    bouquet: { name: '花束', slot: 'hold', cost: 8e8 },
    lens: { name: '虫めがね', slot: 'hold', cost: 1.5e9 },
    wand: { name: '魔法の杖', slot: 'hold', cost: 8e9 },
    book: { name: '辞書の盾', slot: 'hold', cost: 2e15 },
    pencil: { name: 'えんぴつの剣', slot: 'hold', cost: 7e15 },
    tank: { name: '予備のインク', slot: 'back', cost: 8e7 },
    jet: { name: 'ジェット', slot: 'back', cost: 6e13 },
    capeP: { name: '紫のマント', slot: 'back', cost: 8e15 },
    cape: { name: '赤いマント', slot: 'back', cost: 2e16 },
    fire: { name: '花火', slot: 'bg', cost: 3e7 },
    farm: { name: '牧場', slot: 'bg', cost: 1e8 },
    snow: { name: '雪の森', slot: 'bg', cost: 3e8 },
    sea: { name: '海辺', slot: 'bg', cost: 1e11 },
    night: { name: '夜空', slot: 'bg', cost: 2e13 },
    castle: { name: 'お城', slot: 'bg', cost: 1e14 },
    vault: { name: '金庫', slot: 'bg', cost: 1e17 },
    space: { name: '宇宙', slot: 'bg', cost: 5e17 },
  },
  // 女の子の版で売っていたおしゃれの値段。持っていた人に全額返すためだけに残す
  oldWear: { ribbon: 1e3, scarf: 3e3, glasses: 8e3, straw: 2e4, ribbonR: 5e4, crown: 2e5, scarfR: 1e6, glassesR: 3e6, knit: 1e7, farm: 1e8, bow: 5e8, white: 2e9, topper: 1e10, sun: 3e10, sea: 1e11, flower: 1e12, pearl: 3e12, spots: 1e13, night: 2e13, jewel: 5e13, castle: 1e14, mono: 3e14, medal: 1e15, silver: 5e15, ribbonG: 1e16, star: 3e16, vault: 1e17, gold: 2e17, space: 5e17, rainbow: 1e18, bob: 5e3, twin: 5e5, up: 5e7, curl: 3e15, black: 1.5e4, blond: 2e6, pinkhair: 2e8, silverhair: 5e12, dress: 3e4, coat: 3e5, yukata: 5e6, witch: 5e9, princess: 3e11, kanzashi: 6e6, witchhat: 6e9, balloon: 1e5, bouquet: 8e8, wand: 8e9, fire: 3e7, snow: 3e8, patch: 2e3, brown: 6e3, blush: 1.2e4, candy: 1.5e5, beret: 8e5, hood: 1.5e7, mikan: 2e7, bag: 8e7, up2: 1.2e8, minitwin: 4e4, bigtwin: 4e10, lens: 1.5e9, sailor: 2e10, mint: 8e10, fuji: 8e11, longhair: 2e12, book: 2e15, pencil: 7e15, cape: 2e16, armor: 6e16, wing: 3e17, king: 7e17 },
  streakCap: 10,
  solveMul: 2,              // 間違いリストの単語を解決したときの倍率
  lapStep: 0.5,             // 以前の版で周回した人の永続倍率（周回は廃止、もらった倍率は残す）
  // 「解決」の条件。missed は間違えた形式ごとの回数、fmt は今回正解した形式
  solves: (missed, fmt) => !!(missed && missed[fmt]),
};
const FORMATS = Object.keys(RULE.formats);
const LIMIT = 1e300; // これ以上は増やさない（数として扱える上限の手前）
// 値段は、1億以上なら上から3けたに丸める
const roundCost = c => { if (c < 1000) return Math.round(c / 10) * 10; if (c < 1e8) return Math.round(c / 100) * 100; return Math.min(LIMIT, Number(c.toPrecision(3))); };
// 強化の効果（0.2 = +20%）
const effTab = {};
function upVal(k, l) {
  const t = effTab[k] || (effTab[k] = [0]), { step, rate = RULE.upRate } = RULE.up[k];
  while (t.length <= l) { const v = t[t.length - 1]; t.push(v + Math.max(step, v * rate)); }
  return t[l];
}
const luckyRate = l => RULE.up.lucky.step * Math.min(l, RULE.up.lucky.prob);
const luckyMul = l => RULE.luckyMul * Math.pow(1 + RULE.luckyUp, Math.max(0, l - 1));

// 大きな数の表示。1億からは「4633億5020万」のように上の2つの位だけ見せる
const UNITS = ['', '万', '億', '兆', '京', '垓', '秭', '穣', '溝', '澗', '正', '載', '極', '恒河沙', '阿僧祇', '那由他', '不可思議', '無量大数'];
function yen(n) {
  n = Math.floor(n); if (!(n >= 1e8)) return n.toLocaleString('ja-JP');
  let i = Math.floor(Math.log10(n) / 4), m = n / Math.pow(10, 4 * i);
  if (m >= 10000) { i++; m /= 10000; } else if (m < 1) { i--; m *= 10000; }
  if (i >= UNITS.length) { const e = Math.floor(Math.log10(n)); return `${(n / Math.pow(10, e)).toFixed(2)}×10^${e}`; }
  m += 1e-9; const a = Math.floor(m), b = Math.floor((m - a) * 10000);
  return a + UNITS[i] + (b ? b + UNITS[i - 1] : '');
}
// 値段など短く見せたいところ: 12.3億
function yenShort(n) {
  if (!(n >= 1e8)) return yen(n);
  let i = Math.floor(Math.log10(n) / 4 + 1e-12), m = Number((n / Math.pow(10, 4 * i)).toPrecision(3));
  if (m >= 10000) { i++; m /= 10000; }
  return i < UNITS.length ? m + UNITS[i] : yen(n);
}
const times = v => v < 1000 ? String(Number(v.toPrecision(3))) : yenShort(Math.round(v)); // 5.43 のような倍率
// 効果の表示: 1000%からは倍で見せる
const pct = v => v < 10 ? Math.round(v * 100) + '%' : (v < 1000 ? v.toFixed(1) : yenShort(Math.round(v))) + '倍';
const upCost = (k, l) => roundCost(Math.min(LIMIT, RULE.up[k].cost(l)));

const newState = () => ({ v: 5, rev: 0, money: 0, run: 0, total: 0, lv: Object.fromEntries(Object.keys(RULE.up).map(k => [k, 0])),
  fmts: ['ej'], ch: 3, rg: 1, co: [], pp: 0, laps: 0, miss: {}, fixed: {}, tests: 0, perfects: 0, sets: 0,
  rec: {},                // 形式ごとの記録 rec[形式][番号] = [正解数, 間違い数]
  day: { d: '' },         // 今日の記録
  own: [], wear: {},
  sel: { fmt: 'ej', ch: 3, rg: 1, src: 'range' }, auto: true, fresh: true, bgc: 'blue' });
// 保存データを今の形にそろえる
function upgrade(o) {
  const n = newState(), s = { ...n, ...o, lv: { ...n.lv, ...o.lv }, sel: { ...n.sel, ...o.sel } };
  if (!(o.v >= 2)) { // 最初の版: 記録は形式の区別なし（英→日として引きつぐ）、2択あり
    s.rec = { ej: o.st || {} }; delete s.st;
    if (o.ch >= 3) s.money += 250; // 3択は最初から使えるようになったので返金
    s.v = 2;
  }
  if (s.v < 3) { // 単語範囲を値下げした分を返金
    for (let k = 2; k <= s.rg; k++) s.money += Math.max(0, Math.round(600 * Math.pow(2.1, k - 2) / 100) * 100 - RULE.rangeCost(k));
    s.v = 3;
  }
  if (s.v < 4) { // 主役の交代でおしゃれを総入れ替え。買った分は全額返金
    const back = [...new Set(s.own)].reduce((a, k) => a + (Object.hasOwn(RULE.oldWear, k) ? RULE.oldWear[k] : 0), 0);
    s.money = Math.min(LIMIT, s.money + back); s.own = []; s.wear = {}; if (back) s.back = back; // back は画面でお知らせする額
    s.v = 4;
  }
  if (s.v < 5) { // 強化が少しずつ並ぶ形に変えたので、強化を Lv.0 に戻して代金を全額返金
    let back = 0;
    for (const k in RULE.up) { for (let l = 0; l < s.lv[k]; l++) back += upCost(k, l); s.lv[k] = 0; }
    s.money = Math.min(LIMIT, s.money + back); if (back) s.backUp = back; // 画面でお知らせする額
    s.v = 5;
  }
  s.ch = Math.max(3, s.ch); s.sel.ch = Math.max(3, s.sel.ch);
  return s;
}

const pad = n => String(n).padStart(2, '0');
const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function today(S) { const d = dateKey(); if (S.day.d !== d) S.day = { d, ok: {}, seen: {}, sum: {}, done: {} }; return S.day; }
// 今日の優先順: 0 まだ出ていない、1 出たが正解していない、2 正解済み
const tierOf = (S, fmt) => { const d = today(S), ok = d.ok[fmt] || {}, seen = d.seen[fmt] || {}; return id => ok[id] ? 2 : seen[id] ? 1 : 0; };

const blockOf = id => Math.ceil(id / RULE.rangeSize);
const wearSeen = (S, k, total = S.total) => S.own.includes(k) || total >= RULE.wear[k].cost * RULE.wearShow;
const wearList = Object.keys(RULE.wear).sort((a, b) => RULE.wear[a].cost - RULE.wear[b].cost); // 安い順
const lapMul = S => 1 + RULE.lapStep * S.pp;
const rangeOf = k => RULE.courses[k] || { from: (k - 1) * RULE.rangeSize + 1, to: k * RULE.rangeSize, mul: RULE.rangeMul(k) };
const inRange = (k, id) => { const r = rangeOf(k); return id >= r.from && id <= r.to; };
const setRate = S => RULE.up.set.base + upVal('set', S.lv.set);
// 正解したことがある単語の数（全形式の合計）と、それによる「単語の貯金」の効果
const wordsOk = S => Object.values(S.rec).reduce((a, r) => { for (const id in r) if (r[id][0]) a++; return a; }, 0);
const bankRate = (S, l = S.lv.bank) => upVal('bank', l) * wordsOk(S) / RULE.bankWords;
const secOf = range => Object.keys(RULE.up).find(k => { const c = RULE.up[k].sec, f = rangeOf(range).from; return c && f >= c.from && f <= c.to; });
// 店に並ぶ強化か。形式や範囲を伸ばすものは、解放してから並ぶ。ほかは稼いだ合計で並び、買ってあれば並んだまま
const upOpen = (S, k, total = S.total) => { const u = RULE.up[k]; return u.fmt ? S.fmts.includes(u.fmt) : u.sec ? S.rg * RULE.rangeSize >= u.sec.from : S.lv[k] > 0 || total >= (u.show || 0); };
const unitYen = (S, fmt, ch, range) => RULE.baseYen * RULE.formats[fmt].mul * (RULE.formats[fmt].choice ? RULE.choices[ch].mul : 1)
  * rangeOf(range).mul * (1 + upVal('base', S.lv.base)) * (1 + upVal('f_' + fmt, S.lv['f_' + fmt]))
  * (1 + upVal(secOf(range), S.lv[secOf(range)])) * (1 + bankRate(S)) * lapMul(S);
// streak: この正解を含めた連続正解数
// at: solved 解決、first 今日の初正解、last 10問目、lucky 金の問題、range 出題した範囲（なければその単語の100語）
function reward(S, fmt, ch, id, streak, at = {}) {
  const u = unitYen(S, fmt, ch, at.range || Math.min(blockOf(id), S.rg));
  return Math.round(u * (1 + upVal('streak', S.lv.streak) * Math.min(streak - 1, RULE.streakCap)) * (at.solved ? RULE.solveMul : 1)
    * (at.first ? 1 + upVal('first', S.lv.first) : 1) * (at.last ? 1 + upVal('last', S.lv.last) : 1) * (at.lucky ? luckyMul(S.lv.lucky) : 1));
}

const rnd = n => Math.floor(Math.random() * n);
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// 意味の比較用: かっこを外し、読点で分け、頭の助詞を落とす
const bare = ja => ja.replace(/[（(［\[][^）)］\]]*[）)］\]]/g, '');
const meanings = ja => bare(ja).split(/[、，,；;・／/]/).map(t => t.replace(/[\s～…]/g, '').replace(/^[をにとのがで](?=..)/, '')).filter(Boolean);
function prepare(words) {
  for (const w of words) {
    w.m = meanings(w.ja);
    w.pos = w.p; // 品詞: v 動詞、n 名詞、a 形容詞、d 副詞など
  }
  return words;
}
// 訳が同じか、意味が重なる組（words.json の y）が同じなら、両方が正解になりうる
const clash = (a, b) => a.id === b.id || a.m.some(x => b.m.includes(x)) || !!(a.y && b.y && a.y.some(x => b.y.includes(x)));
function sim(a, b) { // つづりの近さ 0〜1
  const g = s => { const r = []; s = '^' + s + '$'; for (let i = 0; i < s.length - 1; i++) r.push(s.slice(i, i + 2)); return r; };
  const x = g(a), y = g(b), n = x.length + y.length; let h = 0;
  for (const p of x) { const i = y.indexOf(p); if (i >= 0) { h++; y.splice(i, 1); } }
  return 2 * h / n;
}
// 例文の日本語に意味が出てくる語（空欄に入りうるので選択肢から外す）
const inJa = (c, ja) => c.m.some(m => { const t = m.length > 2 ? m.slice(0, -1) : m; return t.length > 1 && ja.includes(t); });
// 選択肢: 数が増えるほど、つづりの似た語も混ぜる。ja: 空欄問題の日本語文
function distractors(w, n, words, ja = '') {
  const out = [], ok = c => !clash(w, c) && !(ja && inJa(c, ja)) && !out.some(o => clash(o, c));
  const near = words.filter(c => c.id !== w.id && c.pos === w.pos).map(c => [sim(w.en, c.en), c]).filter(x => x[0] > 0.3).sort((a, b) => b[0] - a[0]).slice(0, 8).map(x => x[1]);
  const wantNear = Math.max(0, n - 3);
  for (const c of shuffle(near)) if (out.length < wantNear && ok(c)) out.push(c);
  // 副詞・接続詞などは語数が少ないので、半分ほどは形容詞から混ぜる
  const same = w.pos === 'd' ? Math.ceil((n - 1) / 2) : n - 1;
  for (const c of shuffle(words)) if (out.length < same && c.pos === w.pos && ok(c)) out.push(c);
  if (out.length < n - 1) for (const c of shuffle(words)) if (out.length < n - 1 && c.pos === 'a' && ok(c)) out.push(c);
  return out;
}

// まちがったつづりを作る。英米どちらかで正しいつづりは除く
function altSpellings(w) {
  const s = new Set([w]);
  for (const [a, b] of [[/or(?=$|[a-z]{0,5}$)/, 'our'], [/our/, 'or'], [/iz/, 'is'], [/is/, 'iz'], [/yz/, 'ys'], [/ys/, 'yz'], [/er$/, 're'], [/re$/, 'er'], [/ens/, 'enc'], [/enc/, 'ens'], [/ic(?=e)/, 'is'], [/ll/, 'l'], [/l(?!l)/, 'll'], [/gem/, 'gm'], [/dgm/, 'dgem'], [/og$/, 'ogue'], [/ogue$/, 'og'], [/am$/, 'amme']]) s.add(w.replace(a, b));
  return s;
}
const SWAP = { a: 'eo', e: 'ai', i: 'ea', o: 'au', u: 'oa' };
function misspell(w, n, isWord) {
  const ban = altSpellings(w), strong = new Set(), weak = new Set();
  const add = (set, s) => { if (!ban.has(s) && !isWord(s) && !/(.)\1\1/.test(s) && !/^([^aeiou])\1/.test(s) && /[aeiouy]/.test(s) && s.length > 1) set.add(s); };
  const pairs = [['ie', 'ei'], ['ei', 'ie'], ['ance', 'ence'], ['ence', 'ance'], ['ant', 'ent'], ['ent', 'ant'], ['able', 'ible'], ['ible', 'able'], ['tion', 'sion'], ['sion', 'tion'],
    ['ph', 'f'], ['ea', 'ee'], ['ee', 'ea'], ['ai', 'ei'], ['ou', 'au'], ['au', 'ou'], ['er', 'ar'], ['ar', 'er'], ['ir', 'er'], ['ur', 'er'], ['or', 'er'], ['sc', 's'], ['ce', 'se'], ['ci', 'si'], ['c', 'k'], ['k', 'c'], ['qu', 'cu'], ['y', 'i'], ['l', 'r'], ['r', 'l'], ['ous', 'us'], ['al', 'el'], ['el', 'al'], ['v', 'b'], ['th', 's'], ['m', 'n']];
  for (const [a, b] of pairs) for (let i = w.indexOf(a); i >= 0; i = w.indexOf(a, i + 1)) add(strong, w.slice(0, i) + b + w.slice(i + a.length));
  for (let i = 0; i < w.length; i++) {
    const c = w[i];
    if (c === w[i + 1]) add(strong, w.slice(0, i) + w.slice(i + 1));
    else if (i > 0 && i < w.length - 1 && 'lmnprstcf'.includes(c) && 'aeiou'.includes(w[i - 1]) && 'aeiou'.includes(w[i + 1])) add(strong, w.slice(0, i) + c + w.slice(i));
    if ('aeiou'.includes(c)) for (const v of 'aeiou') if (v !== c) add(i && i < w.length - 1 && SWAP[c].includes(v) ? strong : weak, w.slice(0, i) + v + w.slice(i + 1));
    if (i > 0 && i < w.length - 2 && c !== w[i + 1]) add(weak, w.slice(0, i) + w[i + 1] + c + w.slice(i + 2));
  }
  const out = shuffle([...strong]).slice(0, n);
  for (const x of shuffle([...weak])) if (out.length < n && !out.includes(x)) out.push(x);
  if (out.length < n) { // とても短い語: 1文字足すか入れかえる
    const more = new Set();
    for (const x of 'eaiou') { add(more, w + x); add(more, w.slice(0, -1) + x + w.slice(-1)); add(more, w.slice(0, -1) + x); }
    for (const x of shuffle([...more])) if (out.length < n && !out.includes(x)) out.push(x);
  }
  return out;
}

// テストを作る。結果はそのまま保存できる素のデータ
// tier を渡すと、数の小さい単語から順に出す
function makeTest(words, pool, fmt, ch, tier = () => 0) {
  const order = () => shuffle(pool).sort((a, b) => tier(a.id) - tier(b.id));
  const byEn = new Set(words.map(w => w.en.toLowerCase()));
  const picked = order().slice(0, RULE.questions);
  if (fmt === 'match') {
    const boards = []; let rest = order(), left = picked.length;
    while (left > 0 && rest.length) {
      const b = [rest.shift()], size = Math.min(5, left), fits = c => !b.includes(c) && !b.some(o => clash(o, c));
      const peers = rest.filter(c => tier(c.id) === tier(b[0].id) && c.pos === b[0].pos); // 同じ品詞を先に
      const near = peers.map(c => [sim(b[0].en, c.en), c]).filter(x => x[0] > 0.35).sort((x, y) => y[0] - x[0]).map(x => x[1]);
      for (const c of [...near.slice(0, 2), ...peers, ...rest]) if (b.length < size && fits(c)) b.push(c);
      rest = rest.filter(c => !b.includes(c)); left -= b.length;
      const ids = b.map(w => w.id);
      boards.push({ ids: shuffle(ids), right: shuffle(ids) });
    }
    return boards;
  }
  return picked.map(w => {
    const s = RULE.formats[fmt].sent ? { s: rnd(w.s.length) } : {}; // 何番目の例文か
    if (RULE.formats[fmt].write) return { id: w.id, ...s };
    if (fmt === 'spell') return { id: w.id, opts: shuffle([w.en, ...misspell(w.en, ch - 1, s => byEn.has(s.toLowerCase()))]) };
    return { id: w.id, ...s, opts: shuffle([w, ...distractors(w, ch, words, s.s == null ? '' : w.s[s.s][1])]).map(o => o.id) };
  });
}
// 入力の判定: ok / other（意味は合うが別の語）/ ng
function judge(words, w, text) {
  const t = text.trim().toLowerCase();
  if (t === w.en.toLowerCase()) return 'ok';
  const o = words.find(x => x.en.toLowerCase() === t);
  return o && clash(o, w) ? 'other' : 'ng';
}
if (typeof module !== 'undefined') module.exports = { RULE, FORMATS, newState, upgrade, today, tierOf, reward, unitYen, upCost, prepare, clash, distractors, misspell, makeTest, judge, sim, blockOf, lapMul, rangeOf, inRange, setRate, upVal, wordsOk, bankRate, secOf, upOpen, wearSeen, wearList, luckyRate, luckyMul, yen, yenShort, pct, LIMIT };
