'use strict';
/* Burner: the rules. No screen code in here. Times are real seconds.
   Everything here is made-up game maths. None of it describes how anything works in real life. */
const DAY = 150, KEY = 'black-stock-v1'; // the game's first name: changing this would wipe saves
const R = (a, b) => a + Math.random() * (b - a), RI = (a, b) => Math.floor(R(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)], chance = p => Math.random() < p;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = n => Math.round(n * 100) / 100;
const money = n => (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('en-AU', { maximumFractionDigits: 0 });

/* cost: supplier price, hi: street price, heat: per order, lvl: business level that unlocks it */
const PRODUCTS = [
  // k is the kind of product, col the pack colour. Brands are invented.
  { id: 'cig', k: 'cig', n: 'Offline Reds', col: '#8a3a2a', cost: 9, hi: 22, heat: .26, lvl: 1, bulk: 1, d: 'Full strength ciggies. Steady sales, low profit.' },
  { id: 'cig2', k: 'cig', n: 'Slow Sunday', col: '#2f5d7c', cost: 7, hi: 17, heat: .2, lvl: 1, bulk: 1, d: 'Budget ciggies. Lowest Heat, tiny profit.' },
  { id: 'vape', k: 'vape', n: 'Nite Swim', col: '#2f7d5b', cost: 13, hi: 34, heat: .36, lvl: 1, bulk: 1, d: 'Blue Lychee vape. Demand swings hard.' },
  { id: 'vape2', k: 'vape', n: 'Afters', col: '#6b4a8f', cost: 17, hi: 43, heat: .44, lvl: 1, bulk: 1, d: 'Midnight Grape vape. Pricier, and trends die fast.' },
  { id: 'cig3', k: 'cig', n: 'Rooftop Gold', col: '#a07d2a', cost: 19, hi: 48, heat: .36, lvl: 2, bulk: 1, d: 'Premium ciggies. Smaller crowd, bigger spenders.' },
  { id: 'vape3', k: 'vape', n: 'Soft Launch', col: '#b0476a', cost: 27, hi: 70, heat: .5, lvl: 2, bulk: 1, d: 'Pink Guava vape. The one everyone wants.' },
  { id: 'weed', n: 'Weed', u: 'bag', cost: 52, hi: 118, heat: .55, lvl: 2, bulk: 1.7, d: 'Reliable demand, but bulky, so more gets seized.' },
  { id: 'mush', n: 'Mushrooms', u: 'bag', cost: 55, hi: 138, heat: .42, lvl: 2, bulk: 1, d: 'Low Heat, but stock goes off every day you hold it.' },
  { id: 'mdma', n: 'MDMA', u: 'bag', cost: 115, hi: 290, heat: .55, lvl: 3, bulk: .8, d: 'Booms on Friday and Saturday, slow all week.' },
  { id: 'coke', n: 'Cocaine', u: 'bag', cost: 270, hi: 640, heat: .95, lvl: 3, bulk: .9, d: 'Huge profit, huge Heat, and rivals want it.' },
  { id: 'meth', n: 'Meth', u: 'bag', cost: 430, hi: 1100, heat: 1.3, lvl: 4, bulk: .9, d: 'Biggest money. Every sale costs you reputation and crew loyalty.' }
];
for (const p of PRODUCTS) p.k = p.k || p.id;
const P = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
const soft = p => P[p].k === 'cig' || P[p].k === 'vape';           // tobacco and vapes
const many = p => P[p].n + (/s$/.test(P[p].n) ? '' : /(x|ch)$/.test(P[p].n) ? 'es' : 's');
const low = p => P[p].k === 'vape' ? many(p) : soft(p) || p === 'mdma' ? P[p].n : P[p].n.toLowerCase();
const qn = (n, p) => P[p].k === 'vape' ? n + ' ' + (n === 1 ? P[p].n : many(p)) : n + (P[p].k === 'cig' ? ' pack' : ' bag') + (n === 1 ? '' : 's') + ' of ' + low(p);
const LV = [null,
  { n: 'Local', d: 'Your suburb. Tobacco and vapes.', need: 0, fee: 0, units: [1, 3], gift: 300, acct: 600, id: 60, stock: [20, 45] },
  { n: 'City', d: 'Adds premium brands, weed, mushrooms and your first crew.', need: 1200, fee: 300, units: [1, 4], gift: 1500, acct: 4000, id: 200, stock: [25, 60] },
  { n: 'National', d: 'Adds MDMA, cocaine and rivals.', need: 14000, fee: 3000, units: [2, 7], gift: 8000, acct: 30000, id: 900, stock: [50, 110] },
  { n: 'Worldwide', d: 'Adds meth and exports to six regions.', need: 140000, fee: 25000, units: [3, 12], gift: 40000, acct: 250000, id: 5000, stock: [160, 380] }
];
const CARDS = [
  { n: 'Starter', need: 0, lim: 250 }, { n: 'Silver', need: 800, lim: 1500 }, { n: 'Gold', need: 8000, lim: 10000 },
  { n: 'Platinum', need: 80000, lim: 60000 }, { n: 'Black', need: 600000, lim: 400000 }
];
// q: how many orders can wait at once. reach: more customers find you
const PHONES = [{ n: 'Burner phone', q: 14, reach: 1, cost: 0 }, { n: 'Second-hand phone', q: 22, reach: 1.2, cost: 350 }, { n: 'Encrypted phone', q: 36, reach: 1.45, cost: 5000 }];
const FRONTS = [
  { n: 'Coin laundry', cap: 300, t: 18, cut: .25, cost: 0 }, { n: 'Kebab shop', cap: 3000, t: 20, cut: .2, cost: 350 },
  { n: 'Gaming lounge', cap: 25000, t: 24, cut: .15, cost: 4000 }, { n: 'Nightclub', cap: 300000, t: 28, cut: .12, cost: 45000 }
];
const STAGES = [
  { at: 0, n: 'Quiet', x: 'Nobody is looking for you.' }, { at: 25, n: 'Noticed', x: 'Undercover buyers are testing your store.' },
  { at: 45, n: 'Watched', x: 'Parcels are being opened and seized.' }, { at: 65, n: 'Investigated', x: 'Your accounts can be frozen at any moment.' },
  { at: 85, n: 'Raid', x: 'They are coming through the door.' }
];
const ROLES = {
  packer: { n: 'Packer', hire: 250, wage: 40, d: 'Ships every order for you. Can’t spot undercover cops alone.' },
  driver: { n: 'Driver', hire: 400, wage: 60, d: 'Faster deliveries, and fewer get seized.' },
  hacker: { n: 'Hacker', hire: 700, wage: 90, d: 'Flags undercover buyers and dodgy suppliers. Fake accounts last longer.' },
  acct: { n: 'Accountant', hire: 700, wage: 90, d: 'Keeps the laundry running by itself and takes a smaller cut.' },
  lawyer: { n: 'Lawyer', hire: 1200, wage: 140, d: 'Cools Heat faster and can stop a raid, for a price.' }
};
/* The Heat dials. up: how hard everything pushes Heat (1 = the original speed). cool: points lost per second.
   ease: extra cooling for every point of Heat, so it drops faster the higher it is. low: extra while laying low. */
const HEAT = { up: .35, cool: .03, ease: .0045, low: 1.1 };
const REGIONS = [
  { id: 'asia', n: 'Asia', lon: 108, lat: 28, mult: 1.0, border: .16, like: ['cig', 'vape', 'meth'] },
  { id: 'oce', n: 'Pacific', lon: 172, lat: -41, mult: 1.25, border: .2, like: ['cig', 'meth'] },
  { id: 'eur', n: 'Europe', lon: 14, lat: 49, mult: 1.15, border: .15, like: ['mdma', 'weed'] },
  { id: 'afr', n: 'Africa', lon: 20, lat: 2, mult: .85, border: .06, like: ['cig', 'vape'] },
  { id: 'nam', n: 'North America', lon: -100, lat: 41, mult: 1.3, border: .22, like: ['coke', 'mush'] },
  { id: 'sam', n: 'South America', lon: -58, lat: -13, mult: .9, border: .08, like: ['mdma', 'weed'] }
];
const ROUTES = {
  cheap: { n: 'Cheap', cost: .04, t: 45, risk: .13 }, fast: { n: 'Fast', cost: .12, t: 20, risk: .06 }, safe: { n: 'Safe', cost: .2, t: 60, risk: -.1 }
};
const ZT = { Local: 10, Interstate: 24, Overseas: 45 };
const BASE_SUP = [
  ['Dev', 'Local', .72, 1.12, ['cig', 'cig2', 'vape']], ['Plain Pack', 'Interstate', .8, 1, ['cig', 'cig2', 'cig3']], ['Cloudhouse', 'Interstate', .86, 1.06, ['vape', 'vape2', 'vape3']],
  ['Lane 9', 'Overseas', .58, .72, ['cig2', 'vape', 'vape2']], ['Greenline', 'Local', .84, 1.12, ['weed']], ['Paddock', 'Interstate', .68, .9, ['weed', 'mush']],
  ['Forest Floor', 'Interstate', .88, 1.05, ['mush']], ['Harbour Boys', 'Local', .7, 1.05, ['cig', 'cig3', 'vape3', 'weed', 'mdma']], ['Weekender', 'Overseas', .8, .88, ['mdma', 'mush']],
  ['Marble', 'Interstate', .9, 1.1, ['coke', 'mdma']], ['Longhaul', 'Overseas', .7, .8, ['coke', 'mdma', 'meth']], ['Northbound', 'Overseas', .85, .97, ['meth', 'coke']]
];
const BAD_SUP = ['Bulk King', 'No1 Trusted', 'EasyPlug', 'Fast Stock', 'Big Tony Real', 'DealzDealz', 'Quickdrop', 'Best Source'];
const REV = {
  good: ['Fourth order, no dramas.', 'Good gear, replies the same day.', 'Packed well. Bit slow.', 'Priced fair and it’s consistent.'],
  mid: ['You get what you pay for.', 'A few duds in the box.', 'Cheap, but customers complained.', 'Hit and miss. OK for the price.'],
  scam: ['BEST SELLER!!! BUY NOW!!!', 'very best seller buy now', 'Trusted 100% trusted!!', 'wow so good buy now!!'],
  cop: ['Reliable vendor. Would transact again.', 'The goods arrived as described.', 'A satisfactory purchase experience.']
};
const NAMES = ['Jaz', 'Kody', 'Mick', 'Tash', 'Reece', 'Bella', 'Omar', 'Shaz', 'Lachie', 'Nina', 'Dane', 'Priya', 'Toby', 'Mel', 'Ari', 'Zed', 'Coop', 'Lena', 'Robbo', 'Kit'];
const SUBURBS = ['Parramatta', 'Bondi', 'Penrith', 'Blacktown', 'Cronulla', 'Liverpool', 'Manly', 'Newtown', 'Campbelltown', 'Chatswood'];
const STATES = ['Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Darwin', 'Hobart', 'Canberra'];
const OKNOTE = ['', '', '', 'Same as last time.', 'Quick as you can.', 'Leave it at the side gate.', 'Mate said you’re solid.', 'Don’t ring the bell, dog goes mental.', 'First time. Hope this is legit.'];
const COPNOTE = ['Please confirm your full name for my records.', 'Can I get a receipt for this purchase?', 'What address do you send from?', 'Is this the illegal kind?', 'Would you be free to meet in person?', 'I am a normal customer.'];

const SLANG = { cig: ['reds', 'offs'], cig2: ['sundays', 'slows'], cig3: ['rooftops', 'golds'], vape: ['swims', 'nites'], vape2: ['afties', 'afties, the grape ones'], vape3: ['launches', 'softs'] };
REV.fake = ['Cheapest around!', 'Box looked a bit different but ok', 'print was smudged, tastes weird'];

let S = null;
const hooks = { note() {}, sfx() {}, over() {}, toast() {} };
const uid = () => ++S.uid;
const L = () => LV[S.lvl], day = () => Math.floor(S.t / DAY) + 1, dow = () => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][(day() - 1) % 7];
const has = r => S.crew.find(c => c.r === r), phone = () => PHONES[S.phone], front = () => FRONTS[S.front];
const cardLv = () => { let i = 0; CARDS.forEach((c, j) => { if (S.washed >= c.need) i = j; }); return i; };
const stage = () => { let i = 0; STAGES.forEach((c, j) => { if (S.heat >= c.at) i = j; }); return i; };
const sup = id => S.sup.find(s => s.id === id);

/* ---------- new game ---------- */
function newRun(old, store) {
  const runs = old ? old.runs + 1 : 1, extra = Math.min(400, 80 * (runs - 1));
  S = {
    v: 1, uid: 0, t: 0, run: true, runs, best: old ? old.best || 0 : 0, king: false, store: store || (old && old.store) || 'Black Stock', mute: old ? old.mute : false,
    clean: 100, dirty: 100 + extra, gift: 0, ids: [], acc: [], lvl: 1, phone: 0, front: 0, wash: null, washed: 0, earned: 0, sold: 0,
    heat: 0, rep: 30, open: true, cardLock: 0, stock: {}, list: {}, tr: {}, focus: null, sup: [], orders: [], out: [], inn: [], th: [], tx: [], feed: [],
    crew: [], reg: {}, exp: [], raid: null, raids: 0, deal: null, keep: 500, st: 0, goal: 0, seen: {}, slow: null, regular: null, next: { ev: 70, bad: 200, broke: 0, exc: 0 }, days: [], today: 0, over: null, hist: []
  };
  for (const p of PRODUCTS) { S.stock[p.id] = { n: 0, q: 0 }; S.tr[p.id] = { v: R(.8, 1.1), to: 1, end: 0 }; }
  for (const [n, z, q, m, ps] of BASE_SUP) addSup(n, z, q, m, ps, 'ok');
  S.tr.vape.v = 1.2; shiftTrend('vape'); addFeed(); addFeed(); addFeed();
  say('dev', 'Dev', 'You wanted in, so here’s how it goes. Buy off someone in Suppliers, put it in My Store, send the orders. Don’t pay with your own card unless you have to. That’s how they get you.');
  return S;
}
function addSup(n, z, q, m, ps, type) {
  const s = { id: uid(), n, z, q, m, type, trust: 0, off: 0, bad: 0, wait: 0, known: 0, ps: {}, revs: [], age: type === 'ok' ? RI(200, 1500) : RI(3, 25) };
  s.stars = type === 'ok' ? r2(3 + q * 2 - .1).toFixed(1) : type === 'scam' ? '5.0' : '4.7'; s.count = type === 'ok' ? RI(80, 2400) : RI(9, 40);
  const pool = REV[type === 'ok' ? (q > .75 ? 'good' : 'mid') : type]; s.revs = [...pool].sort(() => Math.random() - .5).slice(0, 2);
  for (const p of ps) s.ps[p] = RI(...L().stock);
  S.sup.push(s); return s;
}
// older saves: add any products that didn't exist yet
function upgradeSave() {
  for (const p of PRODUCTS) if (!S.stock[p.id]) { S.stock[p.id] = { n: 0, q: 0 }; S.tr[p.id] = { v: 1, to: 1, end: 0 }; }
  for (const [n, , , , ps] of BASE_SUP) { const s = S.sup.find(x => x.n === n && x.type === 'ok'); if (s) for (const p of ps) if (s.ps[p] === undefined) s.ps[p] = RI(...L().stock); }
}
const price = (s, p) => r2((mod('clear') ? .7 : 1) * P[p].cost * s.m * (1 - s.off) * (1 - Math.min(.1, s.trust * .01)) * (.92 + .08 * S.tr[p].v));

/* ---------- messages ---------- */
function say(id, name, x, o = {}) {
  let th = S.th.find(t => t.id === id); if (!th) S.th.push(th = { id, name, m: [], un: 0, ask: null });
  th.m.push({ x, t: S.t }); if (th.m.length > 30) th.m.shift(); th.un++; th.t = S.t;
  if (o.ask) th.ask = { c: o.ask, exp: S.t + (o.exp || 90), from: S.t, d: o.d || {}, def: o.def };
  if (S.th.length > 30) { const i = S.th.findIndex(t => !t.ask && t.id !== 'dev'); if (i >= 0) S.th.splice(i, 1); }
  hooks.note(name, x, id); hooks.sfx('msg'); return th;
}
function reply(id, i) {
  const th = S.th.find(t => t.id === id); if (!th || !th.ask) return; const { c, d } = th.ask, o = c[i];
  if (o.cost && S.dirty < o.cost) return hooks.toast('You need ' + money(o.cost) + ' dirty cash.');
  if (o.need && S.stock[o.need[0]].n < o.need[1]) return hooks.toast('You don’t have that much stock.');
  th.ask = null; th.m.push({ x: o.l, t: S.t, me: 1 }); if (o.cost) S.dirty -= o.cost;
  const back = act(o.a, d, o); if (back) { th.m.push({ x: back, t: S.t }); th.t = S.t; }
}
function act(a, d, o) {
  switch (a) {
    case 'warn': { const st = S.stock[d.p], c = Math.min(S.dirty, st.n * P[d.p].hi * .15); S.dirty -= c; st.n = 0; addRep(6); return 'Everyone’s been told. You binned the batch and refunded people. They won’t forget that you spoke up.'; }
    case 'quiet': if (chance(.55)) { addRep(-18); addHeat(16); return 'Someone else got sick and the whole thing came out. The family is talking to the police.'; } addRep(-3); return 'It didn’t get out. They were in there for four days.';
    case 'credit': S.stock[d.p].n -= 1; addRep(1); S.regular = { n: d.n, p: d.p, at: S.t + R(70, 120), s: d.s + 1 }; return 'Thank you. I’ll fix you up Friday, I swear.';
    case 'keep': S.regular = { n: d.n, p: d.p, at: S.t + R(70, 120), s: d.s + 1 }; earn(P[d.p].hi * 2); S.stock[d.p].n = Math.max(0, S.stock[d.p].n - 2); return 'Yep. Sold some stuff. Sending it now.';
    case 'stop': S.regular = null; addRep(2); return 'Are you serious? ... Yeah. My sister’s been saying the same thing.';
    case 'match': S.slow = { f: .72, end: S.t + 60 }; return 'Fine. Let’s see who runs dry first.';
    case 'payoff': return 'Pleasure. We’ll stay on our side.';
    case 'ignore': S.slow = { f: .55, end: S.t + 130 }; return 'Your customers are ours now.';
    case 'dob': if (chance(.6)) { addRep(1); return 'This account no longer exists.'; } addHeat(14); return 'We know it was you. So do the police.';
    case 'bulk': {
      S.stock[d.p].n -= d.n; if (d.cop) { addHeat(17); return 'Thank you for your cooperation.'; } earn(d.v); addRep(2); return 'All here. Good doing business.';
    }
    case 'brand': S.stock[o.p].n -= d.n; if (o.p === d.p) { earn(Math.round(P[o.p].hi * d.n * 1.3)); addRep(2); S.sold += d.n; return 'That’s the ones. Threw in extra for you.'; } addRep(-3); return 'What’s this? I asked for something else. Not paying for that.';
    case 'no': return 'All good.';
    case 'raise': { const c = has(d.r); if (c) c.loy = clamp(c.loy + 30, 0, 100); return 'Appreciate it. I’m with you.'; }
    case 'noraise': { const c = has(d.r); if (c) c.loy -= 15; return 'Right. Good to know.'; }
  }
}
const addHeat = n => { S.heat = clamp(S.heat + (n > 0 && mod('blackout') ? 0 : n * (mod('payday') ? 2 : 1)) * HEAT.up, 0, 100); }, addRep = n => { S.rep = clamp(S.rep + n * (n > 0 && mod('vip') ? 3 : 1), 0, 100); };
function earn(v) { S.dirty += v; S.earned += v; S.today += v; }
function tx(x, v) { S.tx.unshift({ x, v, t: S.t }); S.tx.length = Math.min(S.tx.length, 25); }

/* ---------- paying ---------- */
function payOptions(amt) {
  const c = CARDS[cardLv()], o = [];
  o.push({ id: 'card', n: 'My own card', sub: money(S.clean) + ' in the bank', heat: 5 + 11 * Math.min(1, amt / c.lim), no: S.cardLock > S.t ? 'Card is frozen' : amt > c.lim ? 'Over your ' + money(c.lim) + ' limit' : S.clean < amt ? 'Not enough clean money' : '' });
  o.push({ id: 'gift', n: 'Gift cards', sub: money(S.gift) + ' loaded', heat: .4, no: S.gift < amt ? 'Not enough loaded' : '' });
  for (const a of S.acc) o.push({ id: a.id, n: a.n, sub: money(a.bal) + ', ' + Math.round(a.risk * 100) + '% exposed', heat: 1.2, no: a.bal < amt ? 'Not enough in it' : '' });
  return o;
}
function pay(id, amt, what) {
  const o = payOptions(amt).find(x => x.id === id); if (!o || o.no) { hooks.toast(o ? o.no : 'That account is gone'); return false; }
  if (id === 'card') { S.clean -= amt; tx(what, -amt); } else if (id === 'gift') S.gift -= amt;
  else { const a = S.acc.find(x => x.id === id); a.bal -= amt; a.risk = clamp(a.risk + (has('hacker') ? .5 : 1) * (.025 + .07 * amt / L().acct), 0, .95); if (chance(a.risk * a.risk * (.25 + S.heat / 130))) freeze(a); }
  addHeat(o.heat); track('m', o.id === 'card' || o.id === 'gift' ? o.id : o.n); return true;
}
function freeze(a) { S.acc = S.acc.filter(x => x !== a); if (a.bal > 20) { addJob({ k: 'hack', d: 2, rec: a.bal, n1: 'Save the ' + a.n + ' account', x: money(a.bal) + ' is stuck inside. Get it out before they close it.', end: S.t + 80 }); hooks.note('Account frozen', a.n + ' has ' + money(a.bal) + ' stuck inside. Hack it back in Jobs.', 'jobs'); hooks.sfx('bad'); return; } hooks.note('Account frozen', a.n + ' was shut down with ' + money(a.bal) + ' inside.', 'bank'); hooks.sfx('bad'); }
function buyGift(v) { const c = Math.round(v * 1.1); if (S.gift + v > L().gift) return hooks.toast('You can only hold ' + money(L().gift) + ' at this level.'); if (S.dirty < c) return hooks.toast('You need ' + money(c) + ' dirty cash.'); S.dirty -= c; S.gift += v; hooks.sfx('ok'); mark('gift'); }
function buyId() { const c = L().id; if (S.dirty < c) return hooks.toast('You need ' + money(c) + ' dirty cash.'); S.dirty -= c; S.ids.push({ id: uid(), n: pick(NAMES) + ' ' + pick(['Walsh', 'Tran', 'Kelly', 'Haddad', 'Novak', 'Singh', 'Moss', 'Reid']), uses: 0 }); hooks.sfx('ok'); }
function openAcc() {
  if (S.acc.length >= 4) return hooks.toast('Four accounts is the most you can juggle.'); const i = [...S.ids].sort((a, b) => a.uses - b.uses)[0]; if (!i) return hooks.toast('You need a fake ID first.');
  S.acc.push({ id: 'a' + uid(), n: i.n, bal: 0, risk: .04 + i.uses * .16 }); i.uses++; if (i.uses >= 3) { S.ids = S.ids.filter(x => x !== i); hooks.toast('That ID is burnt out.'); } hooks.sfx('ok'); mark('acc');
}
function loadAcc(id, v) { const a = S.acc.find(x => x.id === id); if (!a) return; v = Math.floor(Math.min(v, S.dirty, L().acct - a.bal)); if (v <= 0) return hooks.toast(S.dirty < 1 ? 'No dirty cash to load.' : 'It’s full at ' + money(L().acct) + '.'); S.dirty -= v; a.bal += v; hooks.sfx('ok'); }
function drainAcc(id) { const a = S.acc.find(x => x.id === id); if (!a) return; S.dirty += a.bal; S.acc = S.acc.filter(x => x !== a); hooks.toast('Closed. ' + money(a.bal) + ' back in cash.'); }

/* ---------- buying ---------- */
function buy(sid, p, n, method, deal) {
  const s = sup(sid), amt = deal ? deal.v : Math.ceil(price(s, p) * n);
  if (deal ? S.t > deal.end : !(n > 0) || s.ps[p] < n) { hooks.toast(deal ? 'Too slow. The deal is gone.' : 'They don’t have that many.'); return false; }
  if (!pay(method, amt, (deal ? deal.from : s.n) + ', ' + qn(n, p))) return false;
  if (!deal) { s.ps[p] -= n; if (s.type === 'cop') { addHeat(method === 'card' ? 28 : 15); s.sting = 1; } else if (s.type === 'ok') { track('s', s.n); s.trust = Math.min(10, s.trust + 1); } s.off = 0; }
  const z = deal ? 'Local' : s.z, t = ZT[z] * R(.9, 1.1);
  S.inn.push({ id: uid(), p, n, q: (deal ? deal.q : s.q) - (mod('clear') && !deal ? .08 : 0), who: deal ? deal.from : s.n, from: S.t, end: S.t + t, type: deal ? 'ok' : s.type, z, amt, sid });
  hooks.sfx('ok'); mark('buy'); return true;
}
function sample(sid) {
  const s = sup(sid), c = Math.round(15 * [0, 1, 3, 10, 40][S.lvl]); if (s.known) return; if (S.dirty < c) return hooks.toast('A sample costs ' + money(c) + ' in dirty cash.');
  S.dirty -= c; s.known = 1; hooks.sfx('ok');
  hooks.toast(s.type === 'scam' ? 'Nothing ever turned up. That’s your answer.' : s.type === 'fake' ? 'The print is smudged and the box is the wrong size. These are knock-offs.' : s.type === 'cop' ? 'It came in a numbered bag. Shops don’t number bags.' : 'It checks out. Quality is ' + Math.round(s.q * 100) + '%.');
}
function haggle(sid, off) {
  const s = sup(sid); if (s.wait > S.t) return hooks.toast(s.n + ' won’t talk price right now.');
  const ok = s.type !== 'ok' || chance({ .05: .85, .1: .6, .2: .27 }[off] + s.trust * .035);
  if (ok) { s.off = Math.max(s.off, off); s.wait = S.t + 60; hooks.sfx('ok'); hooks.toast(pick(['Fine, just this once.', 'You’re killing me. Deal.', 'Alright. Don’t tell anyone.']) + ' ' + Math.round(off * 100) + '% off your next order.'); }
  else { s.bad++; s.wait = S.t + (s.bad > 2 ? 150 : 40); hooks.sfx('bad'); hooks.toast(pick(['Nah. Price is the price.', 'Do I look like a charity?', 'Come back when you’re serious.'])); }
}

/* ---------- store ---------- */
function binStock(p) { S.stock[p] = { n: 0, q: 0 }; hooks.toast('Binned. Better than selling it.'); }
const listed = () => Object.keys(S.list);
function toggleList(p) { if (S.list[p]) delete S.list[p]; else { S.list[p] = { x: 1 }; mark('list'); } hooks.sfx('tap'); }
function setPrice(p, d) { S.list[p].x = clamp(r2(S.list[p].x + d), .6, 1.7); hooks.sfx('tap'); }
const ask = p => Math.max(1, Math.round(P[p].hi * S.list[p].x));
const dropF = p => !S.drop || S.drop.p !== p ? 1 : S.t < S.drop.end ? 2.2 : .35;
const demand = p => S.tr[p].v * dropF(p) * (p === 'mdma' ? (['Fri', 'Sat'].includes(dow()) ? 1.8 : .75) : 1);
function rate(p) {
  const x = S.list[p].x, f = x <= 1 ? 1 + (1 - x) * 1.1 : Math.max(0, 1 - (x - 1) * 1.35);
  return .115 * [0, 1, 1.15, 1.25, 1.35][S.lvl] * (.45 + S.rep / 110) * demand(p) * f * (S.slow ? S.slow.f : 1) * (mod('viral') ? 2 : 1) * (mod('ghost') ? .5 : 1) * (1 + .03 * mine()) * phone().reach * adBoost(p) / Math.sqrt(Math.max(1, listed().length * .8));
}
function newOrder(p) {
  const n = RI(...L().units), cop = chance([0, .06, .12, .18, .2][stage()]) && S.earned > 300, far = S.lvl > 2 ? chance(.6) : false;
  S.orders.push({ id: uid(), p, n, v: ask(p) * n, who: pick(NAMES), to: far ? pick(STATES) : pick(SUBURBS), far, cop, note: cop ? pick(COPNOTE) : pick(OKNOTE), from: S.t, end: S.t + 110 });
  if (adOn()) S.m.ad.n++; hooks.sfx('order');
}
function ship(id) {
  const o = S.orders.find(x => x.id === id); if (!o) return false; const st = S.stock[o.p]; if (st.n < o.n) { hooks.toast('Not enough ' + low(o.p) + ' in stock.'); return false; }
  st.n -= o.n; S.orders = S.orders.filter(x => x !== o); const t = (o.far ? 34 : 14) * R(.85, 1.2) * (has('driver') ? .6 : 1) * (mod('blackout') ? 2 : 1) * (mod('fast') ? .5 : 1);
  S.out.push({ ...o, q: st.q, from: S.t, end: S.t + t }); mark('ship'); return true;
}
function block(id) { const o = S.orders.find(x => x.id === id); if (!o) return; S.orders = S.orders.filter(x => x !== o); if (o.cop) { hooks.toast('Good call. That was a cop.'); addRep(1); } else { hooks.toast(o.who + ' was a real customer.'); addRep(-.5); } }
function shipAll() { let k = 0; for (const o of [...S.orders]) if (S.stock[o.p].n >= o.n && !(o.note && COPNOTE.includes(o.note)) && ship(o.id)) k++; const odd = S.orders.filter(o => COPNOTE.includes(o.note)).length; hooks.toast(k ? 'Sent ' + k + '.' + (odd ? ' Left the odd ones for you.' : '') : odd ? 'Only odd ones left. Check them yourself.' : 'Nothing you have stock for.'); if (k) hooks.sfx('ok'); }
const seize = (bulk) => { const s = stage(); return s < 2 ? (s ? .015 : .003) * bulk : [0, 0, .09, .15, .2][s] * bulk * (has('driver') ? .6 : 1); };
function arrive(o) {
  if (mod('double') && chance(.25)) { hooks.note('Parcel went missing', 'Double or nothing. That one was nothing.', 'orders'); hooks.sfx('bad'); return; }
  if (chance(seize(P[o.p].bulk) + (mod('fast') ? .06 : 0))) { addHeat(1.5); addRep(-1); hooks.note('Parcel seized', qn(o.n, o.p) + ' to ' + o.to + ' never made it.', 'orders'); hooks.sfx('bad'); return; }
  if (o.cop) { addHeat(mod('leave') ? 22 : 11); hooks.note('That was a cop', o.who + ' was undercover. Heat is up.', 'orders'); hooks.sfx('bad'); return; }
  earn(Math.round(o.v * (mod('double') ? 2 : 1) * (mod('payday') ? 1.4 : 1) * (mod('vip') ? .85 : 1))); S.sold += o.n; hooks.sfx('cash'); mark('sell'); track('p', o.p);
  addHeat(P[o.p].heat * Math.sqrt(o.n / ((L().units[0] + L().units[1]) / 2)) * (S.focus === o.p ? 2 : 1));
  addRep(o.q > .62 ? .22 + (o.q - .62) : -1.1 * (.75 - o.q)); if (chance((.95 - o.q) * .1)) { S.dirty = Math.max(0, S.dirty - o.v * .5); addRep(-1.2); hooks.toast(o.who + ' complained about quality. You refunded half.'); }
  if (o.p === 'meth') { addRep(-.35); for (const c of S.crew) c.loy -= .5; }
  if (!soft(o.p) && S.t > 200 && !S.th.some(t => t.ask && t.id === 'batch') && chance((1 - o.q) * (1 - o.q) * .05))
    say('batch', pick(NAMES), 'My brother’s in hospital after that ' + low(o.p) + '. Something was wrong with it. What did you sell him?', { ask: [{ l: 'Warn everyone and bin the batch', a: 'warn' }, { l: 'Say nothing', a: 'quiet' }], exp: 60, def: 'quiet', d: { p: o.p } });
}

/* ---------- laundry, crew, growth ---------- */
const cut = () => mod('soak') ? 0 : Math.max(.06, front().cut - (has('acct') ? .05 : 0));
function wash(v) { if (S.wash) return hooks.toast('A load is already running.'); v = Math.floor(Math.min(v, S.dirty, front().cap)); if (v < 1) return hooks.toast('No dirty cash to wash.'); S.dirty -= v; S.wash = { v, from: S.t, end: S.t + front().t * (mod('soak') ? 2 : 1) }; hooks.sfx('ok'); }
function spend(c) { if (S.clean < c) { hooks.toast('You need ' + money(c) + ' clean money.'); return false; } S.clean -= c; hooks.sfx('ok'); return true; }
function upPhone() { const n = PHONES[S.phone + 1]; if (n && spend(n.cost)) { S.phone++; tx(n.n, -n.cost); } }
function upFront() { const n = FRONTS[S.front + 1]; if (n && spend(n.cost)) { S.front++; tx(n.n, -n.cost); } }
const hireCost = r => ROLES[r].hire * [0, 1, 1, 4, 14][S.lvl], wage = r => ROLES[r].wage * [0, 1, 1, 5, 22][S.lvl];
function hire(r) { if (has(r) || S.lvl < 2) return; const c = hireCost(r); if (spend(c)) { S.crew.push({ r, n: pick(NAMES.filter(n => !S.crew.some(c => c.n === n))), loy: 70 }); tx('Hired a ' + ROLES[r].n.toLowerCase(), -c); mark('crew'); } }
function fire(r) { const c = has(r); S.crew = S.crew.filter(x => x !== c); if (c && c.loy < 40 && chance(.5)) { addHeat(10); hooks.toast(c.n + ' went straight to the police.'); } }
function bonus(r) { const c = has(r), v = wage(r); if (!c) return; if (S.dirty < v) return hooks.toast('A bonus is ' + money(v) + ' dirty cash.'); S.dirty -= v; c.loy = clamp(c.loy + 14, 0, 100); hooks.sfx('ok'); }
const canGrow = () => S.lvl < 4 && S.earned >= LV[S.lvl + 1].need;
function grow() { const n = LV[S.lvl + 1]; if (!canGrow() || !spend(n.fee)) return false; S.lvl++; tx('Grew to ' + n.n, -n.fee); for (const s of S.sup) for (const p in s.ps) s.ps[p] = RI(...L().stock); hooks.sfx('win'); mark('grow'); return true; }
const regCost = () => 8000 * (1 + Object.keys(S.reg).length * 1.5);
function openReg(id) { if (S.reg[id] === undefined && S.lvl === 4 && spend(regCost())) S.reg[id] = 0; }
function expQuote(r, p, n, route) {
  const g = REGIONS.find(x => x.id === r), k = ROUTES[route], v = Math.round(n * P[p].hi * g.mult * (g.like.includes(P[p].k) ? 1.25 : .9));
  return { v, cost: Math.round(v * k.cost), risk: clamp(g.border + k.risk + S.heat / 350 + (P[p].bulk - 1) * .06 - (has('driver') ? .04 : 0), .02, .8), t: k.t };
}
function sendExp(r, p, n, route) { const q = expQuote(r, p, n, route); if (n < 1 || S.stock[p].n < n) { hooks.toast('Not enough stock.'); return false; } if (S.dirty < q.cost) { hooks.toast('Shipping costs ' + money(q.cost) + ' dirty cash.'); return false; } S.dirty -= q.cost; S.stock[p].n -= n; S.exp.push({ id: uid(), r, p, n, route, ...q, from: S.t, end: S.t + q.t }); hooks.sfx('ok'); mark('exp'); return true; }
function vanish() { finish('vanish'); }
function finish(k) { S.over = k; S.run = false; S.best = Math.max(S.best, k === 'bust' ? 0 : Math.round(S.clean)); hooks.sfx(k === 'bust' ? 'bad' : 'win'); hooks.over(k); }

/* ---------- goals (also the tutorial) ---------- */
const GOALS = [
  { x: 'Buy $50 of gift cards in Bank', k: 'gift', r: 20 }, { x: 'Order stock from a supplier', k: 'buy', r: 20 }, { x: 'List a product in My Store', k: 'list', r: 20 },
  { x: 'Send your first order', k: 'ship', r: 30 }, { x: 'Sell 15 units', f: () => [S.sold, 15], r: 60 }, { x: 'Wash $200 in the Laundry', f: () => [S.washed, 200], r: 60 },
  { x: 'Earn $1,200 in sales', f: () => [S.earned, 1200], r: 100 }, { x: 'Grow to City in World', f: () => [S.lvl - 1, 1], r: 150 }, { x: 'Hire your first crew member', k: 'crew', r: 200 },
  { x: 'Open a fake account in Bank', k: 'acc', r: 200 }, { x: 'Earn $14,000 in sales', f: () => [S.earned, 14000], r: 800 }, { x: 'Grow to National', f: () => [S.lvl - 1, 2], r: 1500 },
  { x: 'Reach 70 reputation', f: () => [S.rep, 70], r: 3000 }, { x: 'Earn $140,000 in sales', f: () => [S.earned, 140000], r: 8000 }, { x: 'Grow Worldwide', f: () => [S.lvl - 1, 3], r: 15000 },
  { x: 'Send your first export', k: 'exp', r: 20000 }, { x: 'Fully control one region', f: () => [Math.max(0, ...Object.values(S.reg)), 100], r: 60000 }, { x: 'Control all six regions', f: () => [Object.values(S.reg).filter(v => v >= 100).length, 6], r: 0 }
];
const mark = k => { S.seen[k] = 1; };
function goals() { const g = GOALS[S.goal]; if (!g) return; const ok = g.k ? S.seen[g.k] : g.f()[0] >= g.f()[1]; if (ok) { S.goal++; S.dirty += g.r; if (g.r) { hooks.note('Goal done', g.x + '. You got ' + money(g.r) + ' cash.', 'home'); hooks.sfx('win'); } } }

/* ---------- trends and feed ---------- */
function shiftTrend(p) { const t = S.tr[p], w = P[p].k === 'vape' ? [.45, 1.9] : P[p].k === 'cig' ? [.85, 1.2] : p === 'weed' ? [.8, 1.25] : [.6, 1.55]; t.to = R(...w); t.end = S.t + R(70, 170); }
function addFeed() {
  const ps = PRODUCTS.filter(p => p.lvl <= S.lvl), p = pick(ps), t = S.tr[p.id], up = t.to > t.v + .12, dn = t.to < t.v - .12, nm = low(p.id);
  const x = up ? pick(['Can’t find ' + nm + ' anywhere this week.', 'Everyone’s suddenly after ' + nm + '.', 'Paid double for ' + nm + ' last night.']) : dn ? pick(['Nobody’s buying ' + nm + ' any more.', 'Three different people tried to offload ' + nm + ' on me.', 'Reckon ' + nm + ' prices are about to drop.']) : pick(['Quiet week for ' + nm + '.', 'Anyone got a decent supplier for ' + nm + '?', 'Same old with ' + nm + '.']);
  S.feed.unshift({ who: pick(['ghost', 'nite', 'no_name', 'rat', 'static', 'low']) + RI(10, 99), x, t: S.t }); S.feed.length = Math.min(S.feed.length, 12);
}

/* ---------- random events ---------- */
function event() {
  const own = PRODUCTS.filter(p => p.lvl <= S.lvl), stk = own.filter(p => S.stock[p.id].n >= 8), bag = ['deal', 'deal', 'deal'];
  if (stk.length && S.earned > 200) bag.push('bulk', 'bulk'); if (S.lvl > 2 && alive().length) bag.push('rival', 'rival'); if (S.lvl > 1 && !S.regular) bag.push('reg'); if (S.crew.length) bag.push('raise'); if (S.t > 100) bag.push('slang', 'slang'); if (S.t > 200 && !S.drop) bag.push('drop');
  const e = pick(bag);
  if (e === 'deal') {
    const p = pick(own), wealth = S.dirty + S.gift + S.clean + S.acc.reduce((a, x) => a + x.bal, 0), n = clamp(Math.floor(wealth * R(.3, .55) / (p.cost * .55)), 3, L().stock[1]), v = Math.ceil(n * p.cost * .55);
    S.deal = { p: p.id, n, v, q: R(.72, .92), from: pick(NAMES), st: S.t, end: S.t + 28 };
    hooks.note('Hot deal, ' + qn(n, p.id), money(v) + ', about half price. Gone in 28 seconds.', 'deal'); hooks.sfx('deal');
  } else if (e === 'bulk') {
    const p = pick(stk), n = Math.max(5, Math.floor(S.stock[p.id].n * R(.4, .8))), cop = chance(.15 + S.heat / 200), v = Math.round(n * p.hi * (cop ? R(1.3, 1.6) : R(.95, 1.2)));
    say('b' + uid(), pick(NAMES), (cop ? pick(['Hello. I would like to purchase ', 'Money is no issue. I wish to buy ']) : pick(['Hey, got a party on. After ', 'Can you do me a big one? Need '])) + qn(n, p.id) + ' for ' + money(v) + '.' + (cop ? pick([' Please state what the item is.', ' I can collect from your home address.', ' Confirm that you are the owner.']) : pick([' Cash ready.', ' Need it tonight.', ''])), { ask: [{ l: 'Sell it', a: 'bulk', need: [p.id, n] }, { l: 'No thanks', a: 'no' }], exp: 45, def: 'no', d: { p: p.id, n, v, cop } });
  } else if (e === 'rival') {
    const c = Math.round(S.earned * .03 / 100) * 100 + 500; if (S.th.some(t => /^boss/.test(t.id) && t.ask)) return; const b = pick(alive());
    say('boss' + b, BOSSES[b].n, 'You’re selling to our people. Pay ' + money(c) + ' or we drop our prices until you’re gone.', { ask: [{ l: 'Pay ' + money(c), a: 'payoff', cost: c }, { l: 'Match their prices', a: 'match' }, { l: 'Ignore them', a: 'ignore' }, { l: 'Tip off the police', a: 'dob' }], exp: 60, def: 'ignore' });
  } else if (e === 'slang') {
    const br = own.filter(p => SLANG[p.id]), p = pick([...br.filter(x => S.stock[x.id].n >= 3), ...br]), n = RI(1, 3) * [0, 1, 2, 4, 8][S.lvl], who = pick(NAMES);
    const opts = [p, ...br.filter(x => x !== p).sort(() => Math.random() - .5).slice(0, 2)].sort(() => Math.random() - .5);
    say('l' + uid(), who, pick(['Got any ', 'You holding ', 'Mate, need ']) + pick(SLANG[p.id]) + '? After ' + n + '. ' + pick(['Won’t touch anything else.', 'Been on them for years.', 'Don’t send me some other rubbish.']), { ask: [...opts.map(x => ({ l: 'Send ' + qn(n, x.id), a: 'brand', p: x.id, need: [x.id, n] })), { l: 'Not today', a: 'no' }], exp: 60, def: 'no', d: { p: p.id, n } });
  } else if (e === 'drop') {
    const p = pick(own.filter(x => x.k === 'vape')); S.drop = { p: p.id, f: pick(['Frozen Lychee', 'Lamington', 'Sour Watermelon', 'Fairy Bread', 'Pavlova', 'Blue Slushie']), end: S.t + 130 };
    hooks.note('Limited flavour: ' + S.drop.f, low(p.id) + ' are double demand until it ends.', 'feed'); hooks.sfx('deal');
  } else if (e === 'reg') { const p = own.filter(x => !soft(x.id)); S.regular = { n: pick(NAMES), p: pick(p).id, at: S.t + 5, s: 0 }; }
  else { const c = [...S.crew].sort((a, b) => a.loy - b.loy)[0], v = wage(c.r); say('crew' + c.r, c.n + ' (' + ROLES[c.r].n.toLowerCase() + ')', pick(['I’m taking all the risk here. I want a bit extra.', 'Someone else offered me more. Just saying.', 'You’re doing well. I’m not. Fix that?']), { ask: [{ l: 'Give them ' + money(v), a: 'raise', cost: v }, { l: 'Not now', a: 'noraise' }], exp: 80, def: 'noraise', d: { r: c.r } }); }
}
function regular() {
  const g = S.regular, id = 'reg' + g.n, d = { n: g.n, p: g.p, s: g.s }, nm = low(g.p);
  if (g.s === 0) { say(id, g.n, 'Best ' + nm + ' in town haha. You’ve got a customer for life.'); S.regular = { ...g, s: 1, at: S.t + R(90, 140) }; return; }
  if (g.s === 1) { S.regular = null; say(id, g.n, 'Hey. Bit short this week. Can you spot me one bag of ' + nm + '? You know I’m good for it.', { ask: [{ l: 'Give them credit', a: 'credit', need: [g.p, 1] }, { l: 'Only if they pay', a: 'keep' }, { l: 'Stop selling to them', a: 'stop' }], exp: 80, def: 'stop', d }); return; }
  if (g.s === 2) { S.regular = null; say(id, g.n, 'Lost the job. Don’t worry about it. I just need something to get through tonight, please.', { ask: [{ l: 'Sell to them', a: 'keep' }, { l: 'Stop selling to them', a: 'stop' }], exp: 80, def: 'stop', d }); return; }
  S.regular = null; addRep(-14); addHeat(9); say(id, g.n + '’s sister', g.n + ' is in intensive care. I went through the phone. You were the only person still answering.');
}

/* ---------- raid ---------- */
function raidAct(a) {
  if (!S.raid) return; const lose = () => { for (const p in S.stock) S.stock[p].n = 0; S.out = []; S.inn = []; S.orders = []; };
  if (a === 'run') { lose(); S.dirty = Math.round(S.dirty * .7); S.heat = 12; S.raid = null; hooks.toast('You got out. The stock didn’t.'); }
  else if (a === 'won') { S.heat = 10; S.raid = null; }
  else if (a === 'law') { const c = lawCost(); if (!has('lawyer') || !spend(c)) return; tx('Lawyer', -c); S.heat = 20; S.raid = null; hooks.toast('The warrant had a mistake in it. Funny that.'); }
  else if (chance(.35)) { S.heat = 30; S.raid = null; hooks.toast('Wrong unit. They raided next door.'); } else { S.raid = null; finish('bust'); }
}
const lawCost = () => Math.max(500, Math.round(S.clean * .25));

/* ---------- the clock ---------- */
function tick(dt) {
  if (!S || !S.run) return; const d0 = day(); S.t += dt;
  if (S.raid) { if (S.t > S.raid.end) { S.raid = null; finish('bust'); } return; }
  if (paused()) { S.t -= dt; return; }
  // heat
  S.heat = clamp(S.heat - dt * (HEAT.cool + S.heat * HEAT.ease + (S.open ? 0 : HEAT.low)) * (has('lawyer') ? 1.35 : 1) * (mod('ghost') ? 3 : 1), 0, 100);
  if (S.heat >= 85) { S.raid = { from: S.t, end: S.t + 25 }; S.raids++; hooks.sfx('raid'); return; }
  const st = stage(); if (st !== S.st) { if (st > (S.st || 0)) { hooks.note('Heat: ' + STAGES[st].n, STAGES[st].x, 'home'); hooks.sfx('bad'); } S.st = st; }
  if (st >= 3) { if (S.acc.length && chance(dt * .012)) freeze(pick(S.acc)); if (S.cardLock < S.t && chance(dt * .005)) { S.cardLock = S.t + 60; hooks.note('Card frozen', 'Your bank wants to “ask a few questions”. One minute.', 'bank'); } }
  // demand
  for (const p of PRODUCTS) { const t = S.tr[p.id]; if (S.t > t.end) shiftTrend(p.id); t.v += (t.to - t.v) * Math.min(1, dt * .03); }
  if (S.slow && S.t > S.slow.end) S.slow = null;
  if (S.open) for (const p of listed()) if (S.orders.length < phone().q + (adOn() ? 30 : 0) && S.stock[p].n > 0 && chance(rate(p) * dt)) newOrder(p);
  for (const o of S.orders) if (S.t > o.end && !o.cop) addRep(-.8); S.orders = S.orders.filter(o => S.t <= o.end);
  // parcels
  for (const o of S.out.filter(o => S.t >= o.end)) arrive(o); S.out = S.out.filter(o => S.t < o.end);
  for (const b of S.inn.filter(o => S.t >= o.end)) {
    const nm = qn(b.n, b.p);
    if (b.type === 'fake') b.q = .32;
    if (b.type === 'scam') { const s = sup(b.sid); if (s) S.sup = S.sup.filter(x => x !== s); hooks.note('Scammed', b.who + ' took your ' + money(b.amt) + ' and disappeared.', 'sup'); hooks.sfx('bad'); }
    else if (b.type === 'cop') { S.sup = S.sup.filter(x => x.id !== b.sid); hooks.note('It was a sting', b.who + ' was a police account. No stock, more Heat.', 'sup'); hooks.sfx('bad'); }
    else if (b.z === 'Overseas' && chance(seize(1) * .8)) { addHeat(2); hooks.note('Seized at the border', nm + ' from ' + b.who + '.', 'orders'); hooks.sfx('bad'); }
    else { const k = S.stock[b.p]; k.q = (k.q * k.n + b.q * b.n) / (k.n + b.n); k.n += b.n; hooks.note('Stock arrived', nm + ' from ' + b.who + '.', 'store'); hooks.sfx('ok'); }
  }
  S.inn = S.inn.filter(o => S.t < o.end);
  for (const e of S.exp.filter(o => S.t >= o.end)) {
    const g = REGIONS.find(x => x.id === e.r), nm = qn(e.n, e.p);
    if (chance(e.risk)) { addHeat(6); hooks.note('Shipment lost', nm + ' seized on the way to ' + g.n + '.', 'world'); hooks.sfx('bad'); }
    else { earn(e.v); S.sold += e.n; addHeat(2.2); S.reg[e.r] = Math.min(100, S.reg[e.r] + clamp(e.v / 2500, 1, 25)); hooks.note(g.n + ' paid up', money(e.v) + ' for ' + nm + '.', 'world'); hooks.sfx('cash'); }
  }
  S.exp = S.exp.filter(o => S.t < o.end);
  if (!S.king && REGIONS.every(r => S.reg[r.id] >= 100)) { S.king = true; return finish('king'); }
  // laundry
  if (S.wash && S.t >= S.wash.end) { const v = Math.round(S.wash.v * (1 - cut())), b = cardLv(); S.clean += v; S.washed += S.wash.v; tx(front().n + ' takings', v); S.wash = null; hooks.sfx('cash'); if (cardLv() > b) hooks.note('Hamza Express', 'You’ve been upgraded to ' + CARDS[cardLv()].n + '.', 'bank'); }
  if (!S.wash && has('acct') && S.dirty > S.keep * 1.2 + 50) wash(S.dirty - S.keep);
  // crew
  if (has('packer')) { S.pk = (S.pk || 0) + dt; if (S.pk > (adOn() ? .5 : 1.5)) { S.pk = 0; const o = S.orders.find(x => S.stock[x.p].n >= x.n && !(sees() && x.cop) && S.t - x.from > 2); if (o) ship(o.id); } }
  // messages running out
  for (const th of S.th) if (th.ask && S.t > th.ask.exp) { const a = th.ask; th.ask = null; const b = a.def && act(a.def, a.d); if (b) th.m.push({ x: b, t: S.t }); }
  if (S.deal && S.t > S.deal.end) S.deal = null;
  if (S.drop) { if (!S.drop.out && S.t > S.drop.end) { S.drop.out = 1; hooks.note(S.drop.f + ' is over', 'Nobody wants ' + low(S.drop.p) + ' for a while.', 'feed'); } if (S.t > S.drop.end + 100) S.drop = null; }
  if (S.regular && S.t > S.regular.at) regular();
  if (S.t > S.next.ev) { S.next.ev = S.t + R(38, 75); event(); }
  if (S.t > S.next.bad) { S.next.bad = S.t + R(200, 340); const bad = S.sup.filter(s => s.type !== 'ok'); if (bad.length) S.sup = S.sup.filter(s => s.type === 'ok' || S.inn.some(i => i.sid === s.id)); else if (S.earned > 500) { const ty = pick(['scam', 'cop', 'fake', 'fake']), ps = PRODUCTS.filter(p => p.lvl <= S.lvl && (ty !== 'fake' || soft(p.id))).map(p => p.id).sort(() => Math.random() - .5).slice(0, 2); addSup(pick(BAD_SUP), pick(['Local', 'Interstate', 'Overseas']), .6, R(.5, .62), ps, ty); } }
  if ((S.rs = (S.rs || 0) + dt) > 20) { S.rs = 0; addFeed(); for (const s of S.sup) for (const p in s.ps) { const m = L().stock[1]; if (s.ps[p] < m) s.ps[p] = Math.min(m, s.ps[p] + Math.ceil(m * .14)); } S.hist.push(Object.fromEntries(PRODUCTS.map(p => [p.id, r2(demand(p.id))]))); if (S.hist.length > 16) S.hist.shift(); }
  // never stuck
  const wealth = S.dirty + S.clean + S.gift + S.acc.reduce((a, x) => a + x.bal, 0) + (S.wash ? S.wash.v : 0) + PRODUCTS.reduce((a, p) => a + S.stock[p.id].n * p.cost, 0) + [...S.inn, ...S.exp].length * 100 + S.out.length * 100;
  if (wealth < 25 && S.t > S.next.broke) { S.next.broke = S.t + 120; S.dirty += 90; addRep(-2); say('dev', 'Dev', 'Heard you’re broke. Here’s $90. Don’t waste it, and don’t make me ask twice.'); }
  moreTick(dt); goals(); if (day() !== d0) newDay();
}
function newDay() {
  S.days.push(Math.round(S.today)); if (S.days.length > 7) S.days.shift(); S.today = 0;
  const m = S.stock.mush; if (m.n > 3) { const k = Math.ceil(m.n * .12); m.n -= k; hooks.note('Mushrooms went off', 'You binned ' + k + '.', 'store'); }
  for (const c of [...S.crew]) {
    const w = wage(c.r) * (mod('lips') ? 2 : 1); if (S.dirty >= w) { S.dirty -= w; c.loy = clamp(c.loy + 1, 0, 100); } else { c.loy -= 22; hooks.note(c.n + ' didn’t get paid', 'Loyalty is dropping.', 'crew'); }
    if (c.loy < 25 && chance(.5)) { S.crew = S.crew.filter(x => x !== c); if (chance(.5)) { addHeat(15); hooks.note(c.n + ' snitched', 'Your ' + ROLES[c.r].n.toLowerCase() + ' is talking to the police.', 'crew'); } else { const v = Math.round(S.dirty * .3); S.dirty -= v; hooks.note(c.n + ' robbed you', money(v) + ' gone, and so is your ' + ROLES[c.r].n.toLowerCase() + '.', 'crew'); } hooks.sfx('bad'); }
  }
  S.focus = S.lvl > 1 && chance(.6) ? pick(PRODUCTS.filter(p => p.lvl <= S.lvl)).id : null;
  if (S.focus) S.feed.unshift({ who: 'scanner', x: 'Police are targeting ' + low(S.focus) + ' today. Double Heat.', t: S.t, hot: 1 });
  moreDay();
}
