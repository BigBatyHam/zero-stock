'use strict';
/* Zero Stock: the simulation. No screen code in here. Times are real seconds. */
const DAY = 180;                       // one in-game day
const KEY = 'zero-stock-v1';
const R = (a, b) => a + Math.random() * (b - a);
const RI = (a, b) => Math.floor(R(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r2 = n => Math.round(n * 100) / 100;
const money = (n, whole) => (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('en-AU', whole || Math.abs(n) >= 10000 ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* id, short name, full listing name, specs, what goes wrong with bad ones, supplier base cost, price buyers expect (AUD) */
const PRODUCTS = [
  ['fan', 'Neck fan', 'Bladeless Neck Fan', '4,000 mAh, 3 speeds, USB-C', 'The battery dies in twenty minutes', 8, 29],
  ['lamp', 'LED desk lamp', 'Foldable LED Desk Lamp', '5 brightness levels, touch dimmer', 'It flickers and the arm won’t stay up', 9, 32],
  ['roller', 'Pet hair roller', 'Reusable Pet Hair Roller', 'No sticky sheets, self-cleaning', 'It just pushes the hair around', 5, 22],
  ['proj', 'Mini projector', 'Mini 1080p WiFi Projector', '180 degree stand, built-in speaker', 'It’s so dim I need pitch black to see it', 32, 98],
  ['tripod', 'Phone tripod', '1.6 m Phone Tripod', 'Bluetooth remote, folds to 30 cm', 'One leg won’t lock', 7, 27],
  ['gun', 'Massage gun', 'Deep Tissue Massage Gun', '6 heads, 30 speeds, carry case', 'It stalls the second you press down', 24, 78],
  ['bottle', 'Smart water bottle', 'Smart Temperature Bottle', '500 mL steel, LED temperature lid', 'The lid leaks all through my bag', 7, 30],
  ['slip', 'Cloud slides', 'Cloud Cushion Slides', '4.5 cm EVA sole, non-slip', 'They run two sizes too small', 8, 32],
  ['galaxy', 'Galaxy projector', 'Galaxy Star Projector', 'Nebula lights, timer, remote', 'The motor sounds like a hairdryer', 11, 39],
  ['blend', 'Portable blender', 'Portable Blender Cup', '380 mL, 6 blades, USB-C', 'It gets stuck on a single strawberry', 9, 35],
  ['bands', 'Resistance bands', 'Fabric Resistance Bands, 3 Pack', 'Light, medium and heavy', 'One snapped on the first workout', 5, 22],
  ['mount', 'Car phone mount', 'Gravity Car Phone Mount', 'Dash and vent, one-hand release', 'It drops my phone at every speed bump', 5, 21],
  ['mirror', 'LED makeup mirror', 'LED Vanity Mirror', '3 light tones, 10x spot mirror', 'Half the lights are dead', 11, 39],
  ['cat', 'Cat water fountain', '2.5 L Cat Water Fountain', 'Quiet pump, triple filter', 'The pump died and my cat hates it', 13, 45],
  ['blanket', 'Heated throw', 'Heated Sherpa Throw', '130 x 160 cm, 6 heat levels', 'Only one corner gets warm', 16, 59],
  ['buds', 'Wireless earbuds', 'Noise Cancelling Earbuds', 'Bluetooth 5.3, 30 hour case', 'The left one keeps dropping out', 14, 50],
  ['keys', 'Mechanical keyboard', '65% Mechanical Keyboard', 'Hot-swap switches, RGB', 'The E key types three Es', 28, 90],
  ['ice', 'Ice face roller', 'Ice Face Roller', 'Gel head, chills in 2 hours', 'It leaked blue stuff in my freezer', 4, 19],
  ['tablet', 'Kids drawing pad', '10 Inch LCD Drawing Pad', 'One-tap erase, lock switch', 'The erase button stopped working', 8, 31],
  ['lantern', 'Camping lantern', 'Rechargeable Camping Lantern', '1,000 lumens, doubles as power bank', 'It lasted one hour at the campsite', 9, 34],
  ['lunch', 'Heated lunch box', 'Electric Heated Lunch Box', '1.5 L, plugs in at work or the car', 'It never got past lukewarm', 13, 47],
  ['watch', 'Fitness tracker', 'Fitness Tracker Watch', 'Heart rate, sleep, 7 day battery', 'It says I walked 9,000 steps in bed', 15, 54],
  ['moon', 'Moon lamp', '3D Moon Lamp', '15 cm, 16 colours, wooden stand', 'You can see the seam right down the middle', 8, 32],
  ['strip', 'LED strip lights', '10 m LED Strip Lights', 'App control, music sync', 'They fell off the wall overnight', 5, 23],
  ['stand', 'Laptop stand', 'Aluminium Laptop Stand', 'Folds flat, fits 10 to 16 inch', 'It wobbles every time I type', 9, 34],
  ['power', 'Magnetic power bank', 'Magnetic Power Bank', '10,000 mAh, wireless, 20 W', 'It falls off my phone constantly', 12, 44],
  ['sleep', 'Bluetooth sleep mask', 'Bluetooth Sleep Mask', 'Flat speakers, full blackout', 'The speaker digs into my ear', 8, 30],
  ['harness', 'No-pull dog harness', 'No-Pull Dog Harness', 'Reflective, padded, 4 sizes', 'My dog slipped out of it in a day', 7, 29],
  ['diff', 'Aroma diffuser', 'Wood Grain Aroma Diffuser', '400 mL, 7 lights, auto shut-off', 'It leaked all over my bedside table', 11, 40],
  ['tag', 'Tracker tags', 'Bluetooth Tracker Tags, 2 Pack', 'Finds keys and bags, 1 year battery', 'It says my keys are in the ocean', 6, 25]
].map(([id, name, full, spec, bad, base, hi]) => ({ id, name, full, spec, bad, base, hi }));
const P = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));

/* place: name, longitude, latitude, area. Same area = local, both in Australia = interstate, else overseas. */
const CITY = {
  sydney: ['Sydney', 151, -33.8, 'NSW'], newcastle: ['Newcastle', 151.7, -32.9, 'NSW'], melbourne: ['Melbourne', 145, -37.8, 'VIC'],
  brisbane: ['Brisbane', 153, -27.5, 'QLD'], perth: ['Perth', 116, -32, 'WA'], adelaide: ['Adelaide', 138.6, -34.9, 'SA'],
  darwin: ['Darwin', 130.8, -12.5, 'NT'], hobart: ['Hobart', 147.3, -42.9, 'TAS'],
  shenzhen: ['Shenzhen', 114, 22.5, 'x1'], saigon: ['Ho Chi Minh City', 106.7, 10.8, 'x2'], istanbul: ['Istanbul', 29, 41, 'x3'],
  auckland: ['Auckland', 174.7, -36.8, 'x4'], singapore: ['Singapore', 103.8, 1.3, 'x5']
};
const SUBURBS = ['Parramatta', 'Bondi', 'Penrith', 'Blacktown', 'Cronulla', 'Liverpool', 'Manly', 'Bankstown', 'Newtown', 'Castle Hill', 'Campbelltown', 'Chatswood'];
const isOz = a => a[0] !== 'x';
const zone = (from, to) => { const a = CITY[from][3], b = CITY[to][3]; return a === b ? 'local' : isOz(a) && isOz(b) ? 'state' : 'intl'; };
const SHIPBY = 300;                    // seconds you have to ship an order
const MAXTRIP = 60;                    // no delivery ever takes longer than this
const ZTIME = { local: 15, state: 30, intl: 50 };
const ZNAME = { local: 'Local', state: 'Interstate', intl: 'Overseas' };

const LEVELS = [
  { n: 'Starter', need: 0, debit: 300, credit: 0, off: 0, score: 0 },
  { n: 'Silver', need: 1000, debit: 1500, credit: 500, off: .02, score: 560 },
  { n: 'Gold', need: 10000, debit: 8000, credit: 4000, off: .04, score: 620 },
  { n: 'Platinum', need: 75000, debit: 40000, credit: 25000, off: .07, score: 680 },
  { n: 'Black', need: 500000, debit: 1e12, credit: 200000, off: .10, score: 740 }
];
const PHONES = [
  { n: 'Cracked hand-me-down', cost: 0, list: 2, ads: 2, bill: 8, d: '2 products, 2 ads. Laggy.' },
  { n: 'Decent phone', cost: 900, list: 5, ads: 5, bill: 25, d: '5 products, 5 ads, auto-ship, no lag.' },
  { n: 'Flagship', cost: 9000, list: 10, ads: 12, bill: 120, d: '10 products, 12 ads, faster payouts.' }
];
const PLATFORMS = {
  buzz: { n: 'Social media', d: 'Young crowd. Best for things on the way up.', f: d => .55 + d * .42 },
  glimpse: { n: 'Video ads', d: 'Broad crowd. Decent for anything.', f: () => .95 },
  findly: { n: 'Search ads', d: 'People already searching. Steady, even when hype fades.', f: d => 1.2 - d * .12 }
};
const STYLES = { demo: 'Show it working', meme: 'Make it funny', deal: 'Push the discount' };
const ANGLES = {
  honest: { n: 'Straight up', d: 'Real photos, real shipping time. Customers forgive more.', c: 1 },
  hype: { n: 'Hype it up', d: 'Sells more, but it has to live up to it.', c: 1.28 },
  hide: { n: 'Hide shipping time', d: 'Sells more. Slow parcels will make people furious.', c: 1.18 }
};
const FIRST = ['Mia', 'Jack', 'Aisha', 'Noah', 'Lina', 'Omar', 'Chloe', 'Ethan', 'Zara', 'Lucas', 'Priya', 'Sam', 'Yusuf', 'Ella', 'Kai', 'Sofia', 'Ben', 'Layla', 'Tom', 'Grace', 'Ali', 'Ruby', 'Leo', 'Hana'];

let S = null;
const hooks = { note() {}, sfx() {}, call() {}, over() {}, win() {} };
let uid = () => ++S.uid;

/* ---------- new run ---------- */
const HONEST = [
  ['BrightSupply', 'sydney', .88], ['Harbour Wholesale', 'newcastle', .8], ['Yarra Direct', 'melbourne', .82], ['SunState Goods', 'brisbane', .74],
  ['NullaBox', 'perth', .9], ['ShenTop Trade', 'shenzhen', .64], ['Lotus Factory', 'saigon', .77], ['Bosphorus Bulk', 'istanbul', .8], ['NovaCrate', 'shenzhen', .84]
];
const GOOD_REV = ['Second order from these guys, no dramas.', 'Box was a bit dented but the product is fine.', 'Good quality. Replied to me the same day.', 'Took a day longer than they said, otherwise happy.', 'Solid. My customers haven’t complained once.', 'Cheaper elsewhere but these ones turn up.', 'Packaging is plain, product is great.'];
const MID_REV = ['Fine for the price. Two out of twenty were duds.', 'You get what you pay for.', 'Stitching was rough on a few.', 'Works, but feels cheap in the hand.', 'Slow to answer but it arrived.', 'One was missing a cable.'];
const BAD_REV = ['Best supplier ever! Very fast! Buy now!', 'Best supplier ever! Very fast! Recommend!', 'Very best supplier! Fast! Buy now!', 'Amazing supplier! Very fast! Buy buy!'];
const SCAMNAMES = ['MegaDealz Hub', 'QuikStock 24', 'Prime Cargo Co', 'ValueNest', 'SwiftSource', 'TopDrop Direct', 'BulkBarn', 'Crate & Co', 'EasyBulk', 'Metro Trade Link'];

function makeSupplier(name, city, q, type = 'honest') {
  const scam = type !== 'honest', hard = clamp(S.earned / 15000, 0, 1), oz = isOz(CITY[city][3]);
  const local = CITY[city][3] === 'NSW';
  const s = {
    id: uid(), name, city, q: clamp(q + R(-.06, .06), .3, .97), type, trust: 0, off: 0, orders: 0, sampled: 0,
    mult: (local ? 1.45 : oz ? 1.15 : .75) * R(.93, 1.07) * (.8 + q * .28), ship: oz ? 3.5 : 3,
    age: name === 'NovaCrate' ? 11 : RI(260, 2200), gone: false, blocked: false, prod: {}, revs: []
  };
  if (scam) { s.mult = (oz ? .72 : .5) + hard * .18; s.age = Math.round(R(2, 9) + hard * R(5, 70)); s.stars = r2(R(4.8, 5)); s.count = RI(12, 60); }
  else { s.stars = Math.round((3.1 + s.q * 1.85 + R(-.1, .1)) * 10) / 10; s.count = name === 'NovaCrate' ? 14 : RI(140, 5200); }
  if (scam) { s.revs = [...BAD_REV].sort(() => Math.random() - .5).slice(0, 3); if (hard > .4) s.revs[2] = pick(GOOD_REV); }
  else { const pool = [...(s.q > .75 ? GOOD_REV : MID_REV)].sort(() => Math.random() - .5); s.revs = pool.slice(0, 3); }
  for (const p of PRODUCTS) if (chance(scam ? .75 : .62)) s.prod[p.id] = RI(60, 110);
  return s;
}
function newRun(old) {
  const runs = old ? old.runs + 1 : 1;
  S = {
    v: 1, easy: 1, uid: 0, t: 0, run: true, runs, store: old ? old.store : '', mute: old ? old.mute : false,
    cash: old ? Math.min(400, 200 + 40 * (runs - 1)) : 200, rep: old ? clamp(Math.round(old.rep / 3), 10, 30) : 10, score: 560, earned: 0, best: old ? Math.max(old.best || 0, old.earned) : 0,
    phone: 1, debit: null, credit: null, spent: 0, app: null, parcels: [], saved: {}, sup: [], list: [], orders: [], pend: [], ads: [], tx: [], th: [], notes: [], posts: [], trends: [], disputes: [],
    day: { rev: 0, cost: 0 }, days: [], neg: 0, mum: false, auto: false, sold: 0,
    chase: { on: false, next: 0, beat: 0, copy: null, out: false }, next: { scam: 420, post: 0, viral: R(420, 700), call: R(260, 420) }, task: {}, viral: null
  };
  for (const [n, c, q] of HONEST) S.sup.push(makeSupplier(n, c, q));
  for (const p of PRODUCTS) { let n = 0; for (const s of S.sup) if (s.prod[p.id]) n++; while (n < 3) { const s = pick(S.sup); if (!s.prod[p.id]) { s.prod[p.id] = 50; n++; } } }
  // stagger the first trends: one rising, one at its peak, one already dying
  addTrend(-40); addTrend(-60); addTrend(-300); addTrend(60); addTrend(-650);
  for (let i = 0; i < 9; i++) addPost(-i * 14);
  return S;
}
function addScam() {
  const live = S.sup.filter(s => s.type !== 'honest' && !s.gone); if (live.length >= 1 || S.earned < 800) return;
  const type = pick(['ghost', 'skim', 'clone']);
  let name, city = pick(['sydney', 'melbourne', 'shenzhen', 'saigon', 'brisbane']);
  if (type === 'clone') {
    const src = pick(S.sup.filter(s => s.type === 'honest')); city = src.city;
    const swaps = [['l', 'I'], ['i', 'l'], ['o', '0'], ['a', 'aa'], ['r', 'rr'], ['e', 'ee']].filter(([a]) => src.name.slice(1).includes(a));
    const [a, b] = pick(swaps); name = src.name[0] + src.name.slice(1).replace(a, b);
  } else name = pick(SCAMNAMES);
  if (S.sup.some(s => s.name === name && !s.gone)) return;
  const s = makeSupplier(name, city, .55, type); s.act = type === 'clone' ? pick(['ghost', 'skim']) : type; S.sup.push(s);
}

/* ---------- trends ---------- */
function addTrend(offset = 0) {
  const busy = new Set(S.trends.map(x => x.p)), p = pick(PRODUCTS.filter(x => !busy.has(x.id)));
  S.trends.push({ p: p.id, s: S.t + offset, rise: R(150, 280), hold: R(200, 380), fall: R(200, 340), peak: R(1.35, 2.1) });
}
function trendOf(pid) {
  const x = S.trends.find(q => q.p === pid); if (!x) return { d: .55, ph: 'flat' };
  const a = S.t - x.s, b = .55;
  if (a < 0) return { d: b, ph: 'flat' };
  if (a < x.rise) return { d: b + (x.peak - b) * a / x.rise, ph: 'rise' };
  if (a < x.rise + x.hold) return { d: x.peak, ph: 'hold' };
  return { d: Math.max(b * .7, x.peak - (x.peak - b * .7) * (a - x.rise - x.hold) / x.fall), ph: 'fall' };
}
const POST = {
  rise: ['wait where did you get this??', 'why is nobody talking about this', 'ok I need one immediately', 'my cousin showed me this and I’m obsessed', 'found this at 2am and bought it at 2:01'],
  hold: ['everyone in my year has one now', 'yes it’s worth it, stop asking me', 'day 12 of using this every single day', 'my whole feed is this thing', 'sold out in three shops near me'],
  fall: ['is it just me or is this everywhere', 'mine’s in a drawer already', 'ok we get it, you all bought one', 'seeing these at the two dollar shop now'],
  flat: ['does anyone still use these?', 'unpopular opinion: these are good', 'found my old one', 'thinking of getting one, worth it?']
};
function addPost(off = 0) {
  const live = S.trends.filter(x => trendOf(x.p).ph !== 'flat');
  const pid = live.length && chance(.72) ? pick(live).p : pick(PRODUCTS).id, tr = trendOf(pid);
  S.posts.unshift({ id: uid(), p: pid, t: S.t + off, who: pick(FIRST).toLowerCase() + pick(['.xo', '_au', 'vlogs', '99', '.daily', 'irl']), x: pick(POST[tr.ph]), views: Math.round(tr.d ** 2.4 * R(25000, 90000)), c: RI(0, 5) });
  S.posts.length = Math.min(S.posts.length, 30);
}

/* ---------- messages ---------- */
function say(id, name, text, o = {}) {
  let th = S.th.find(x => x.id === id);
  if (!th) { th = { id, name, k: o.k || 'c', m: [], un: 0, ask: null }; S.th.push(th); }
  th.m.push({ x: text, t: S.t }); if (th.m.length > 40) th.m.shift();
  th.un++; th.t = S.t; if (o.ask) th.ask = { c: o.ask, exp: o.exp ? S.t + o.exp : 0, def: o.def || null, d: o.d || {} };
  if (S.th.length > 40) { const i = S.th.findIndex(x => !x.ask && x.k === 'c'); if (i >= 0) S.th.splice(i, 1); }
  hooks.note(name, text, 'msg', id); hooks.sfx('msg'); return th;
}
function reply(thId, i) {
  const th = S.th.find(x => x.id === thId); if (!th || !th.ask) return;
  const a = th.ask, c = a.c[i]; th.ask = null; th.m.push({ x: c.say || c.l, t: S.t, me: 1 });
  act(c.a, a.d, th);
}
const back = (th, x) => { th.m.push({ x, t: S.t }); th.t = S.t; };

function act(a, d, th) {
  const o = d.o && S.orders.find(x => x.id === d.o);
  switch (a) {
    case 'refund': refund(d.amt, 'Refund to ' + th.name, d.o); S.rep = clamp(S.rep + .6, 0, 100); back(th, pick(['Thanks for sorting it.', 'Appreciate it, no hard feelings.', 'That was quick. Thank you.'])); break;
    case 'half': if (chance(d.kind === 'lost' ? .15 : .65)) { refund(d.amt / 2, 'Part refund to ' + th.name); back(th, 'Yeah okay, that’s fair.'); }
      else { refund(d.amt, 'Chargeback: ' + th.name); S.rep = clamp(S.rep - 2, 0, 100); back(th, 'No. I’ve gone to my bank for the full amount.'); } break;
    case 'proof': if (d.kind === 'liar') { back(th, 'Oh. Uh, just found it behind the bin. Never mind.'); S.rep = clamp(S.rep + 1, 0, 100); }
      else { refund(d.amt, 'Chargeback: ' + th.name); S.rep = clamp(S.rep - 3, 0, 100); starHit(d.l, 1); back(th, 'That tracking doesn’t say what you think it says. One star, and my bank’s sorting the refund.'); } break;
    case 'ignore': refund(d.amt, 'Chargeback: ' + th.name); S.rep = clamp(S.rep - 1, 0, 100); back(th, 'No reply? I’ve reversed the payment.'); break;
    case 'ghostrefund': case 'ghostignore': {
      const os = S.orders.filter(x => d.os.includes(x.id)); let sum = 0; for (const x of os) { sum += x.price * x.q; x.st = 'refunded'; x.end = S.t; }
      if (sum) refund(sum * (a === 'ghostignore' ? 1.15 : 1), a === 'ghostignore' ? 'Chargebacks and fees' : 'Refunds: missing orders');
      S.rep = clamp(S.rep + (a === 'ghostignore' ? -8 : -1), 0, 100); back(th, a === 'ghostignore' ? 'You didn’t respond, so customers reversed their payments and we added a fee.' : 'All refunded. You can dispute what you paid the supplier in Hamza Express.'); break; }
    case 'ghostre': for (const x of S.orders) if (d.os.includes(x.id)) { x.st = 'new'; x.t0 = S.t; x.again = 1; }
      back(th, 'Those orders are back in My Store. Switch the product to a different supplier, then ship them again.'); break;
    case 'hag10': case 'hag20': { const s = S.sup.find(x => x.id === d.s), want = a === 'hag10' ? .08 : .18, p = (a === 'hag10' ? .65 : .28) + s.trust * .06;
      s.hag = S.t + 150;
      if (s.type !== 'honest') { s.off = want; back(th, 'Yes yes no problem my friend! Best price! Order now, 2 minutes left!'); }
      else if (chance(p)) { s.off = Math.max(s.off, want); s.mad = 0; back(th, `Alright, ${Math.round(want * 100)}% off from now on. Keep the orders coming.`); }
      else { s.mad = (s.mad || 0) + (a === 'hag20' ? 2 : 1); if (s.mad >= 4) { s.mad = 0; s.hag = S.t + 400; back(th, 'You’re pushing it. Let’s leave prices alone for a while.'); } else back(th, a === 'hag20' ? 'That’s below what it costs me. Don’t push it.' : 'Can’t do it yet. Send me more orders first.'); } break; }
    case 'chaseok': back(th, pick(['Cute. See you at the bottom.', 'Tick tock, bedroom boss.', 'I’ll be using that line in my course.'])); break;
    case 'chasebuy': if (S.cash >= 25000) { S.cash -= 25000; tx('Bought Maddox Media', 25000, 'debit', 'other'); S.chase.out = true; S.chase.copy = null; back(th, 'Fine. It’s yours. Don’t make me clap.'); hooks.win(); } else { back(th, 'Come back when you’ve got $25,000 in the bank.'); th.ask = { c: [{ l: 'Pay $25,000 and buy him out', a: 'chasebuy' }], exp: 0, d: {} }; } break;
    case 'mum': S.mums = (S.mums || 0) + 1; S.cash += 150; tx('From Mum', -150, 'in', 'other'); back(th, 'Sent. Empty the dishwasher and we’re even x'); break;
    case 'deal': { const s = S.sup.find(x => x.id === d.s); if (s) s.off = Math.max(s.off, .15); break; }
  }
}
const starHit = (lid, n) => { const l = S.list.find(x => x.id === lid); if (l) { l.stars += n; l.revs++; } };

/* ---------- money ---------- */
function tx(label, amt, kind, why, sup) { S.tx.unshift({ id: uid(), t: S.t, label, amt: r2(amt), kind, why, sup: sup || 0 }); S.tx.length = Math.min(S.tx.length, 70); return S.tx[0]; }
function refund(amt, label, oid) {
  if (oid) { const i = S.pend.findIndex(p => p.o === oid); if (i >= 0 && S.pend[i].amt >= amt) { S.pend[i].amt -= amt; S.day.rev -= amt; return; } }
  S.cash -= amt; S.day.rev -= amt; tx(label, amt, 'debit', 'refund');
}
const cardOf = k => k === 'credit' ? S.credit : S.debit;
const newNum = lvl => ({ lvl, num: String(RI(1000, 9999)) + RI(1000, 9999) + RI(1000, 9999) + RI(1000, 9999), exp: String(RI(1, 12)).padStart(2, '0') + RI(28, 32), cvv: String(RI(100, 999)), frozen: false });
function siteCard(site) { const s = S.saved[site]; if (!s) return null; const c = cardOf(s.k); return c && c.num === s.num ? { k: s.k, c } : null; }
function charge(site, amt, label, why, sup) {
  const sc = siteCard(site); if (!sc) return { ok: false, why: S.saved[site] ? 'The saved card has been replaced. Enter your new one.' : 'No card saved here yet.', need: true };
  const L = LEVELS[sc.c.lvl]; amt = r2(why === 'skim' ? amt : amt * (1 - L.off));
  if (sc.c.frozen) return { ok: false, why: 'Your ' + sc.k + ' card is frozen.' };
  if (sc.k === 'debit') {
    if (S.cash < amt) return { ok: false, why: 'Declined: only ' + money(S.cash) + ' in your account.' };
    if (S.spent + amt > L.debit) return { ok: false, why: `Declined: over your ${L.n} daily limit of ${money(L.debit, 1)}.` };
    S.cash -= amt; S.spent += amt;
  } else { if (sc.c.bal + amt > L.credit) return { ok: false, why: `Declined: over your ${money(L.credit, 1)} credit limit.` }; sc.c.bal = r2(sc.c.bal + amt); }
  S.day.cost += amt; tx(label, amt, sc.k, why, sup); return { ok: true, amt };
}
function applyCard(kind, lvl, truth) { S.app = { kind, lvl, truth, t: S.t + (S.debit ? 35 : 4) }; }
function decide() {
  const a = S.app, L = LEVELS[a.lvl]; S.app = null;
  const caught = !a.truth && a.lvl > 0 && chance(.6);
  if (caught) { S.score = clamp(S.score - 45, 300, 850); hooks.note('Hamza Express', 'Application declined. The income you gave didn’t match your account.', 'bank'); hooks.sfx('bad'); return; }
  if (a.kind === 'credit' && S.score < (a.truth ? L.score : L.score - 60)) { S.score -= 5; hooks.note('Hamza Express', `Declined. ${L.n} credit needs a score of ${L.score}. Yours is ${Math.round(S.score)}.`, 'bank'); hooks.sfx('bad'); return; }
  if (!S.debit) { S.debit = newNum(0); hooks.note('Hamza Express', 'Approved! Your Starter debit card is ready to use.', 'bank'); hooks.sfx('good'); return; }
  S.parcels.push({ id: uid(), kind: a.kind, lvl: a.lvl, t0: S.t, eta: 30, from: 'melbourne' });
  hooks.note('Hamza Express', `Approved! Your ${L.n} ${a.kind} card is in the post.`, 'track'); hooks.sfx('good');
}
function activate(kind, lvl) {
  const c = newNum(lvl), o = cardOf(kind);
  if (kind === 'credit') { c.bal = o ? o.bal : 0; c.due = o ? o.due : 0; c.dueAt = o ? o.dueAt : 0; c.stmt = o ? o.stmt : S.t + DAY * 2; S.credit = c; } else S.debit = c;
}
function replaceCard(kind) { const o = cardOf(kind); S.cash -= 10; tx('Replacement card', 10, 'debit', 'other'); activate(kind, o.lvl); }
function payCredit(amt) { amt = r2(Math.min(amt, S.credit.bal, Math.max(0, S.cash))); if (amt <= 0) return 0; S.cash -= amt; S.credit.bal = r2(S.credit.bal - amt); S.credit.due = r2(Math.max(0, S.credit.due - amt)); tx('Credit card payment', amt, 'debit', 'other'); if (S.credit.due <= 0 && S.credit.dueAt) { S.score = clamp(S.score + 18, 300, 850); S.credit.dueAt = 0; } return amt; }
function dispute(id, ev) { const x = S.tx.find(q => q.id === id); if (!x || x.disp) return; x.disp = 'open'; S.disputes.push({ id, ev, t: S.t + 50 }); }
function settle(d) {
  const x = S.tx.find(q => q.id === d.id); if (!x) return; const s = S.sup.find(q => q.id === x.sup), ghost = s && s.act === 'ghost' && x.why === 'order';
  const right = (x.why === 'skim' && d.ev === 'unauth') || (ghost && d.ev === 'never'), p = x.kind === 'credit' ? 1 : .9;
  if (right && chance(p)) { x.disp = 'won'; if (x.kind === 'credit' && S.credit) S.credit.bal = r2(Math.max(0, S.credit.bal - x.amt)); else S.cash += x.amt; hooks.note('Hamza Express', `Dispute won. ${money(x.amt)} is back in your account.`, 'bank'); hooks.sfx('good'); }
  else { x.disp = 'lost'; if (!right) S.score = clamp(S.score - 15, 300, 850); hooks.note('Hamza Express', right ? `Dispute lost. We couldn’t recover ${money(x.amt)} from the seller.` : 'Dispute rejected. Your reason didn’t match the charge.', 'bank'); hooks.sfx('bad'); }
}

/* ---------- selling ---------- */
const unitCost = (s, pid) => r2((P[pid].base * s.mult + s.ship) * (1 - s.off));
function addListing(pid, sid, price, angle) { S.list.push({ id: uid(), p: pid, s: sid, price, angle, live: true, sold: 0, stars: 0, revs: 0, rev: 0, t: S.t }); S.task.list = 1; if (!S.sold && S.list.length === 1) S.first = S.t + 9; }
const avg = l => l.revs ? l.stars / l.revs : 0;
function pull(l) { // how strongly this listing converts right now
  const p = P[l.p], tr = trendOf(l.p), c = S.chase.copy, hit = c && c.l === l.id && l.price > c.price;
  const v = S.viral && S.viral.l === l.id ? 1.6 : 1;
  return Math.min(1.75, (p.hi / l.price) ** 2.3) * (l.revs > 2 ? .25 + avg(l) * .19 : .92) * ANGLES[l.angle].c * (hit ? .75 : 1) * v * tr.d;
}
const cpa0 = p => 2.5 + p.hi * .14;
function newOrder(l, q, ad, who, price = l.price) {
  const p = P[l.p], r = Math.random(), city = r < .55 ? 'sydney' : r < .92 ? pick(['melbourne', 'brisbane', 'perth', 'adelaide', 'hobart', 'darwin', 'newcastle']) : pick(['auckland', 'singapore']);
  const o = { id: uid(), l: l.id, p: l.p, q, price, who: who || pick(FIRST) + ' ' + pick('ABCDEFGHJKLMNPRSTW'.split('')) + '.', city, place: city === 'sydney' ? pick(SUBURBS) : CITY[city][0], t0: S.t, st: 'new' };
  S.orders.push(o); l.sold += q; l.rev += price * q; S.sold += q; if (ad) ad.sales += q;
  S.pend.push({ o: o.id, amt: price * q, t: S.t + (S.phone > 2 ? 25 : 45) }); S.day.rev += price * q;
  hooks.note('My Store', q > 1 ? `${q} new orders: ${p.name}, ${money(price * q)}` : `New order from ${o.who === 'Aunty Deb' ? o.who : o.who.split(' ')[0]}: ${p.name}, ${money(price)}`, 'store', 'orders'); hooks.sfx('sale');
  if (S.auto && S.phone > 1) ship(o);
  return o;
}
function ship(o) {
  const l = S.list.find(x => x.id === o.l), s = l && S.sup.find(x => x.id === l.s);
  if (o.st !== 'new') return { ok: false, why: '' };
  if (!l) return { ok: false, why: 'That listing is gone.' };
  if (!s || s.gone || s.blocked) return { ok: false, why: 'This supplier is gone. Switch the product to a new one.', sup: l.id };
  if ((s.prod[o.p] || 0) < o.q) return { ok: false, why: `${s.name} only has ${Math.floor(s.prod[o.p] || 0)} left. Wait, or switch supplier.`, sup: l.id };
  const c = charge('s' + s.id, unitCost(s, o.p) * o.q, s.name, 'order', s.id); if (!c.ok) return { ...c, site: c.need ? 's' + s.id : null };
  s.prod[o.p] -= o.q; s.orders += o.q; s.trust = Math.min(6, s.trust + .12 * Math.min(o.q, 5));
  const z = zone(s.city, o.city); o.s = s.id; o.from = s.city; o.st = 'ship'; o.ts = S.t; o.z = z; o.eta = Math.min(MAXTRIP, ZTIME[z] * R(.88, 1.12)); o.cost = c.amt; o.qual = s.q;
  if (s.act === 'ghost') { o.ghost = 1; s.vanish = s.vanish || S.t + R(70, 100); }
  else { if (s.act === 'skim') s.skim = s.skim || S.t + R(80, 140); if (chance(.03)) { o.late = 1; o.eta = Math.min(MAXTRIP, o.eta * 1.6); } else if (chance(.008)) o.lost = 1; }
  S.task.ship = 1; return { ok: true };
}
function shipAll() { let n = 0, bad = null; for (const o of S.orders) if (o.st === 'new') { const r = ship(o); if (r.ok) n++; else if (r.why) { bad = r; if (r.site) break; } } return { n, bad }; }
function deliver(o) {
  o.st = 'done'; o.end = S.t; const l = S.list.find(x => x.id === o.l); const p = P[o.p], a = l ? l.angle : 'honest';
  let late = Math.max(0, (S.t - o.ts - 32) / 20) + Math.max(0, (o.ts - o.t0 - 60) / 90); if (a === 'honest') late *= .5; if (a === 'hide') late *= 1.9;
  const sc = clamp(2.6 + 3 * o.qual + R(-.7, .7) - late * 1.15 - Math.max(0, o.price / p.hi - 1) * 2 - (a === 'hype' ? (1 - o.qual) * 2 : 0), 1, 5);
  const st = Math.round(sc); o.stars = st; S.task.deliver = 1;
  if (st === 5 && chance(.12)) { const tip = RI(3, 6) + Math.round(o.price * .1); S.cash += tip; tx('Tip from ' + o.who, -tip, 'in', 'other'); hooks.note('My Store', `${o.who} loved it and left a ${money(tip, 1)} tip.`, 'store', 'list'); hooks.sfx('good'); }
  if (st === 5) S.five = (S.five || 0) + o.q;
  if (l) { const n = Math.min(o.q, 6); l.stars += st * n; l.revs += n; }
  S.rep = clamp(S.rep + [0, -1.2, -.5, .2, .6, 1][st] * Math.min(3, Math.sqrt(o.q)), 0, 100);
  const open = S.th.filter(t => t.ask && t.k === 'c').length, amt = r2(o.price * Math.max(1, Math.round(o.q * .15)));
  const base = { o: o.id, amt, l: o.l }, ref = `(order #${o.id})`;
  const ask = [{ l: 'Full refund', say: 'Sorry about that. Full refund is on its way.', a: 'refund' }, { l: 'Offer half back', say: 'Would half your money back make it right?', a: 'half' }, { l: 'Send tracking proof', say: 'Tracking shows it was delivered. Here’s the proof.', a: 'proof' }];
  if (open < 2) {
    if (st <= 2) say('c' + o.id, o.who, (late > 1 ? pick([`This took forever to get here ${ref}. Not good enough.`, `I’d forgotten I even ordered this ${ref}. I want my money back.`]) : pick([`${p.bad} ${ref}.`, `${p.bad} ${ref}. Refund please.`, `This looks nothing like the photos ${ref}.`, `Feels cheap ${ref}. Refund please.`])) + (o.q > 1 ? ' A few of us are unhappy.' : ''), { ask, exp: 150, def: 'ignore', d: { ...base, kind: 'bad' } });
    else if (S.sold > 15 && chance(.012)) say('c' + o.id, o.who, `Hey, my ${p.name.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())} never showed up ${ref}. Can I get a refund?`, { ask, exp: 150, def: 'ignore', d: { ...base, amt: r2(o.price), kind: 'liar' } });
  }
}
function lose(o) {
  o.st = 'lost'; o.end = S.t; hooks.note('Deliveries', `Parcel #${o.id} to ${o.place} is lost.`, 'track'); hooks.sfx('bad');
  say('c' + o.id, o.who, `My ${P[o.p].name.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())} never showed up (order #${o.id}). Can I get a refund?`, { ask: [{ l: 'Full refund', say: 'Sorry about that. Full refund is on its way.', a: 'refund' }, { l: 'Offer half back', say: 'Would half your money back make it right?', a: 'half' }, { l: 'Send tracking proof', say: 'Tracking shows it was delivered. Here’s the proof.', a: 'proof' }], exp: 150, def: 'ignore', d: { o: o.id, amt: r2(o.price * o.q), l: o.l, kind: 'lost' } });
}
function sample(sid, pid) { const s = S.sup.find(x => x.id === sid), c = charge('s' + sid, unitCost(s, pid), s.name + ' sample', 'order', sid); if (!c.ok) return { ...c, site: c.need ? 's' + sid : null }; s.sampled = 1; S.parcels.push({ id: uid(), kind: 'sample', s: sid, p: pid, t0: S.t, eta: ZTIME[zone(s.city, 'sydney')] * .6, from: s.city, ghost: s.act === 'ghost' }); if (s.act === 'ghost') s.vanish = s.vanish || S.t + R(70, 110); else if (s.act === 'skim') s.skim = s.skim || S.t + R(90, 150); return { ok: true }; }
function report(sid) { const s = S.sup.find(x => x.id === sid); if (s.type !== 'honest') { s.gone = true; if (s.act === 'ghost') vanish(s); S.rep = clamp(S.rep + 3, 0, 100); S.cash += 25; tx('Scam report bounty', -25, 'in', 'other'); return true; } s.trust = 0; s.off = 0; S.rep = clamp(S.rep - 2, 0, 100); return false; }
function vanish(s) {
  s.gone = true; const os = S.orders.filter(o => o.s === s.id && o.st === 'ship'); S.parcels = S.parcels.filter(p => !(p.s === s.id && p.ghost));
  if (os.length) { const n = os.reduce((a, o) => a + o.q, 0), sum = os.reduce((a, o) => a + o.price * o.q, 0); os.forEach(o => o.st = 'stuck');
    say('g' + s.id, 'Store Support', `${s.name} has deleted its account. ${n} order${n > 1 ? 's' : ''} you paid for never shipped, and customers are waiting. What do you want to do?`, { k: 's', ask: [{ l: `Refund everyone (${money(sum)})`, a: 'ghostrefund' }, { l: 'Keep the orders and re-ship them', a: 'ghostre' }], exp: 150, def: 'ghostignore', d: { os: os.map(o => o.id) } }); }
  else hooks.note('Suppliers', `${s.name} no longer exists.`, 'hub');
}

/* ---------- ads ---------- */
function addAd(lid, plat, style, budget) { S.ads.push({ id: uid(), l: lid, plat, style, b: budget, on: true, q: R(.75, 1.5), spend: 0, sales: 0, owed: 0, acc: 0, t: S.t }); S.task.ad = 1; }
function adEffect(ad) {
  const l = S.list.find(x => x.id === ad.l); if (!l || !l.live) return 0; const d = trendOf(l.p).d;
  const tot = S.ads.filter(a => a.on && a.l === l.id).reduce((a, b) => a + b.b, 0), aud = (100 + S.rep * 14) * (.4 + d);
  return pull(l) * PLATFORMS[ad.plat].f(d) * ad.q * Math.exp(-(S.t - ad.t) / 2000) / (1 + tot / aud);
}

/* ---------- rival ---------- */
const BEATS = [
  [250, 'Saw your little store. Adorable. I’m Chase Maddox, I did $2M last year. My course is half price if you’re struggling.', 'I’m doing fine, thanks.'],
  [1500, 'Okay so you’re still here. Just know I watch every new store. When something sells, I sell it cheaper.', 'Then I’ll move faster than you.'],
  [6000, 'People are asking me if I know you. I told them you got lucky with one product.', 'Lucky a lot lately, aren’t I?'],
  [15000, 'You’re costing me money now. This was meant to be MY niche. Back off or I’ll copy everything you touch.', 'Copy this.']
];
function chaseTick() {
  const c = S.chase; if (c.out) return;
  if (c.beat < BEATS.length && S.earned >= BEATS[c.beat][0]) { const b = BEATS[c.beat++]; say('chase', 'Chase Maddox', b[1], { k: 'r', ask: [{ l: b[2], a: 'chaseok' }] }); if (!c.on) { c.on = true; c.next = S.t + R(90, 160); } }
  if (!c.offer && S.earned >= 40000) { c.offer = 1; say('chase', 'Chase Maddox', 'I’ll say this once. My stores are bleeding and it’s your fault. $25,000 and Maddox Media is yours.', { k: 'r', ask: [{ l: 'Pay $25,000 and buy him out', a: 'chasebuy' }] }); }
  if (c.copy && S.t > c.copy.end) c.copy = null;
  if (c.on && S.t > c.next) {
    c.next = S.t + R(420, 640); const l = S.list.filter(x => x.live && x.sold > 3).sort((a, b) => b.rev - a.rev)[0];
    if (l) { c.copy = { l: l.id, price: Math.max(1, Math.round(l.price * R(.8, .92))), end: S.t + R(150, 230) };
      hooks.note('Chase Maddox', `Now selling the ${P[l.p].name.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())} for ${money(c.copy.price, 1)}. Yours is ${money(l.price, 1)}. Ouch.`, 'store'); }
  }
}

/* ---------- goals: always one on the go, each pays cash ---------- */
const GOALS = {
  sold: { t: n => `Sell ${n} items`, v: () => S.sold, n: () => 5 + Math.round(S.rep / 8) * S.phone },
  five: { t: n => `Get ${n} five-star reviews`, v: () => S.five || 0, n: () => 3 + Math.round(S.rep / 14) * S.phone },
  earn: { t: n => `Earn ${money(n, 1)} in sales`, v: () => S.earned, n: () => Math.max(150, Math.round(S.earned * .25 / 50) * 50) }
};
const goalLeft = () => Math.max(0, S.goal.to - GOALS[S.goal.k].v());
function newGoal() { const k = pick(Object.keys(GOALS).filter(x => !S.goal || x !== S.goal.k)), n = GOALS[k].n(); S.goal = { k, n, from: GOALS[k].v(), to: GOALS[k].v() + n, pay: Math.max(30, Math.round(S.earned * .03 / 5) * 5) }; }
function goalTick() {
  if (!S.sold) return; if (!S.goal) return newGoal(); if (goalLeft() > 0) return;
  const g = S.goal; S.cash += g.pay; S.goals = (S.goals || 0) + 1; S.rep = clamp(S.rep + 1, 0, 100); tx('Goal bonus', -g.pay, 'in', 'other');
  hooks.note('Goal complete', `${GOALS[g.k].t(g.n)}. You earned a ${money(g.pay, 1)} bonus.`, 'bank', 'activity'); hooks.sfx('good'); newGoal();
}

/* ---------- calls ---------- */
function makeCall() {
  const bl = S.list.filter(l => l.live && l.sold > 1);
  if (bl.length && chance(.55)) { const l = pick(bl), n = RI(6, 10) + Math.floor(S.phone * S.rep / 12), pr = Math.max(1, Math.round(l.price * .9)), who = pick(['Westside High', 'Coastal Gym', 'Little Paws Vet', 'Harbour Hotel', 'Bright Dental', 'Northside Markets']);
    return { k: 'bulk', name: who, l: l.id, n, pr, x: `Hi, we love your ${P[l.p].name.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())}. Could we get ${n} of them at ${money(pr, 1)} each? That’s ${money(n * pr, 1)}.`, c: [['Deal, I’ll take the order', 'yes'], ['No thanks', 'no']] }; }
  const honest = S.sup.filter(s => s.type === 'honest' && s.orders > 2 && s.off < .15 && !s.blocked), k = honest.length && chance(.75) ? 'deal' : 'bank';
  if (k === 'deal') { const s = pick(honest); return { k, name: s.name, s: s.id, x: `G’day, it’s ${s.name}. You’ve been sending us good orders. We can do 15% off everything from now on. Want it?`, c: [['Yes, lock it in', 'yes'], ['No thanks', 'no']] }; }
  return { k, name: 'Hamza Express Fraud Team', x: 'Hello, this is the bank. We’ve seen strange activity on your account. To stop it, please read me the 3-digit code on your card.', c: [['Read out the code', 'yes'], ['Hang up', 'no']] };
}
function answerCall(c, yes) {
  if (c.k === 'bulk') { const l = S.list.find(x => x.id === c.l); if (!yes || !l) return 'Maybe next time.'; const o = newOrder(l, c.n, null, c.name, c.pr); return `Bulk order locked in: ${money(o.price * o.q, 1)}.`; }
  if (c.k === 'deal') { if (yes) { act('deal', { s: c.s }); return '15% off is locked in with ' + c.name + '.'; } return 'You passed on the deal.'; }
  if (yes) { S.leak = { k: 'debit', num: S.debit.num, t: S.t + 25, n: 0 }; return 'The line went dead. That didn’t feel right…'; }
  S.score = clamp(S.score + 5, 300, 850); return 'Good call. A real bank never asks for your code.';
}

/* ---------- the clock ---------- */
function tick(dt) {
  if (!S.run) return; const day0 = Math.floor(S.t / DAY); S.t += dt; const t = S.t, N = S.next;
  if (S.app && t >= S.app.t) decide();
  // money clearing
  for (let i = S.pend.length - 1; i >= 0; i--) if (t >= S.pend[i].t) { const p = S.pend.splice(i, 1)[0]; if (p.amt > 0) { S.cash += p.amt; S.earned += p.amt; tx('Sale cleared', -p.amt, 'in', 'sale'); } }
  // market
  S.trends = S.trends.filter(x => t - x.s < x.rise + x.hold + x.fall + 60); if (S.trends.length < 5) addTrend(R(0, 60));
  if (t > N.post) { N.post = t + R(9, 16); addPost(); }
  if (t > N.scam) { N.scam = t + R(540, 900); addScam(); }
  for (const s of S.sup) if (s.type === 'honest') for (const k in s.prod) s.prod[k] = Math.min(110 + s.trust * 70, s.prod[k] + dt * (.3 + s.trust * .2));
  // orders
  if (S.first && t > S.first) { S.first = 0; const l = S.list.find(x => x.live); if (l) newOrder(l, 1, null, 'Aunty Deb'); }
  for (const l of S.list) if (l.live) {
    const f = pull(l) / cpa0(P[l.p]), v = S.viral && S.viral.l === l.id ? .9 : 0; l.acc = (l.acc || 0) + dt * f * ((S.rep + 12) / 190 + v);
    if (l.acc > R(.6, 1.4) && l.acc >= .6) { const q = Math.max(1, Math.round(l.acc)); l.acc = 0; if (S.sold) newOrder(l, q); }
  }
  for (const a of S.ads) if (a.on) {
    const l = S.list.find(x => x.id === a.l); if (!l || !l.live) { a.on = false; continue; }
    const sp = a.b / DAY * dt; a.owed += sp; a.spend += sp; a.acc += sp * adEffect(a) / cpa0(P[l.p]);
    a.gate = a.gate || R(.6, 1.4); if (a.acc >= a.gate && t > (a.wait || 0)) { const q = Math.max(1, Math.floor(a.acc + .4)); a.acc = 0; a.gate = R(.6, 1.4); a.wait = t + 8 + S.ads.filter(x => x.on).length * 2; newOrder(l, q, a); }
    if (a.owed >= Math.max(2, a.b / 6)) { const c = charge('ads', a.owed, 'Ads', 'ads'); a.owed = 0; if (!c.ok) { a.on = false; hooks.note('Ads', 'Ad paused. ' + c.why, 'ads'); hooks.sfx('bad'); } }
  }
  if (t > N.viral) { N.viral = t + R(500, 900); const l = S.list.filter(x => x.live && x.sold > 2 && trendOf(x.p).d > .9)[0]; if (l) { S.viral = { l: l.id, end: t + 50 }; hooks.note('Trends', `Your ${P[l.p].name.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())} just went viral. Check your supplier’s stock!`, 'store', 'orders'); hooks.sfx('good'); } }
  if (S.viral && t > S.viral.end) S.viral = null;
  // parcels
  for (const o of S.orders) {
    if (o.st === 'ship' && !o.ghost) { const a = t - o.ts; if (o.lost && a > o.eta * .8) lose(o); else if (a >= o.eta) deliver(o); }
    else if (o.st === 'new' && t - o.t0 > SHIPBY && S.sold > 1) { o.st = 'cancelled'; o.end = t; refund(o.price * o.q, 'Cancelled order #' + o.id, o.id); S.rep = clamp(S.rep - 2, 0, 100); hooks.note('My Store', `Order #${o.id} was cancelled. You took too long to ship.`, 'store', 'orders'); hooks.sfx('bad'); }
  }
  S.orders = S.orders.filter(o => !o.end || t - o.end < 400);
  for (let i = S.parcels.length - 1; i >= 0; i--) { const p = S.parcels[i]; if (!p.ghost && t - p.t0 >= p.eta) { S.parcels.splice(i, 1);
    if (p.kind === 'sample') { const s = S.sup.find(x => x.id === p.s); s.known = true; hooks.note('Sample arrived', `${s.name}: ${grade(s.q)}.`, 'hub', s.id); hooks.sfx('good'); }
    else { S.arrived = S.arrived || []; S.arrived.push({ kind: p.kind, lvl: p.lvl }); hooks.note('Hamza Express', `Your ${LEVELS[p.lvl].n} ${p.kind} card is here. Activate it.`, 'bank'); hooks.sfx('good'); } } }
  // scams
  for (const s of S.sup) if (!s.gone) {
    if (s.vanish && t > s.vanish) vanish(s);
    if (s.skim && t > s.skim) { s.n = (s.n || 0) + 1; if (s.n > 4) { s.skim = 0; s.gone = true; continue; } s.skim = t + R(60, 100); const sc = siteCard('s' + s.id); if (!sc) continue; steal('s' + s.id, s.n, s.id); }
  }
  if (S.leak && t > S.leak.t) { S.leak.n++; S.leak.t = t + R(30, 50); if (S.debit.num !== S.leak.num || S.leak.n > 3) S.leak = null; else { S.saved.leak = { k: 'debit', num: S.debit.num }; steal('leak', S.leak.n + 1, 0); } }
  for (let i = S.disputes.length - 1; i >= 0; i--) if (t >= S.disputes[i].t) settle(S.disputes.splice(i, 1)[0]);
  // unanswered messages
  for (const th of S.th) if (th.ask && th.ask.exp && t > th.ask.exp) { const a = th.ask; th.ask = null; act(a.def, a.d, th); }
  chaseTick();
  if (t > N.call && S.debit && S.sold > 3) { N.call = t + R(240, 400); hooks.call(makeCall()); }
  // credit statement
  const c = S.credit; if (c) {
    if (t > c.stmt) { c.stmt = t + DAY * 2; if (c.bal > 1) { c.due = r2(Math.max(Math.min(c.bal, 15), c.bal * .2)); c.dueAt = t + DAY; hooks.note('Hamza Express', `Credit bill: pay at least ${money(c.due)} within a day.`, 'bank'); } }
    if (c.dueAt && t > c.dueAt) { c.dueAt = 0; if (c.due > 0) { const i = r2(c.bal * .08 + 15); c.bal = r2(c.bal + i); c.due = 0; S.score = clamp(S.score - 50, 300, 850); hooks.note('Hamza Express', `Missed payment. ${money(i)} in interest and fees added, and your credit score dropped.`, 'bank'); hooks.sfx('bad'); } }
  }
  goalTick();
  // end of day
  if (Math.floor(t / DAY) > day0) {
    const b = PHONES[S.phone - 1].bill; S.days.push({ ...S.day }); if (S.days.length > 14) S.days.shift(); S.day = { rev: 0, cost: b }; S.spent = 0; S.cash -= b; tx('Phone plan and store fee', b, 'debit', 'bill');
    S.score = clamp(S.score + (S.cash >= 0 ? 7 : -20), 300, 850); if (c && c.bal > 1) { c.bal = r2(c.bal * 1.012); }
  }
  // trouble
  if ((S.mums || 0) < 3 && !S.th.some(x => x.id === 'mum' && x.ask) && S.cash < 25 && !S.pend.length && !S.credit && S.debit) { say('mum', 'Mum', 'You’ve gone quiet. Is the shop thing going okay? I can send you $150 to get going again.', { k: 'm', ask: [{ l: 'Yes please. Thank you.', a: 'mum' }] }); }
  if (S.cash < 0) { S.neg += dt; if (S.neg > DAY * 2) { S.run = false; hooks.over(); } } else S.neg = 0;
}
function steal(site, n, sid) {
  const sc = siteCard(site); if (!sc) return; const pool = sc.k === 'credit' ? LEVELS[sc.c.lvl].credit - sc.c.bal : S.cash, amt = n === 1 ? 4.99 : r2(clamp(pool * R(.02, .04), 5, 1500));
  const r = charge(site, amt, pick(['SRVCE FEE 0081', 'ONLINE*PMT', 'ACCT VERIFY', 'WEB SERVICES', 'MBRSHIP RENEW']), 'skim', sid);
  if (r.ok && sc.c.lvl >= 1 && (sc.c.lvl >= 2 || n > 1)) hooks.note('Hamza Express', `Unusual charge of ${money(amt)}. Was this you?`, 'bank', 'activity');
}
const grade = q => q > .82 ? 'excellent quality' : q > .68 ? 'good quality' : q > .55 ? 'average quality' : 'poor quality';
const pushSave = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
// older saves were made before some products existed: give existing suppliers stock of them
function fixSave(s) {
  for (const p of PRODUCTS) if (!s.sup.some(x => x.prod[p.id])) { const h = s.sup.filter(x => x.type === 'honest' && !x.gone).sort(() => Math.random() - .5); h.forEach((x, i) => { if (i < 4 || chance(.4)) x.prod[p.id] = RI(25, 70); }); }
  if (!s.easy) {
    s.easy = 1; const used = new Set([...s.list.map(l => l.s), ...s.orders.map(o => o.s), ...s.parcels.map(p => p.s)]);
    s.sup = s.sup.filter(x => x.type === 'honest' || used.has(x.id));
    for (const x of s.sup) { if (!x.gone) { x.type = 'honest'; x.act = x.vanish = x.skim = undefined; } x.blocked = false; x.mad = 0; if (!x.gone) x.q = Math.max(x.q, .64); for (const k in x.prod) x.prod[k] = Math.max(x.prod[k], 60); }
    for (const o of [...s.orders, ...s.parcels]) if (o.ghost) o.ghost = 0;
    s.leak = null; s.neg = 0; s.next.scam = s.t + 420;
    if (s.store && s.run) { s.cash = Math.max(0, s.cash) + 250; s.tx.unshift({ id: ++s.uid, t: s.t, label: 'Small business grant', amt: -250, kind: 'in', why: 'other', sup: 0 }); s.gift = 1; }
  }
  for (const o of [...s.orders, ...s.parcels]) if (o.eta > MAXTRIP) o.eta = MAXTRIP;
  return s;
}
function loadSave() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { S = fixSave(s); return true; } } catch (e) {} return false; }

/* ---------- moving a save between devices ---------- */
const b64 = u8 => { let x = ''; for (let i = 0; i < u8.length; i += 8192) x += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(x); };
const pipe = async (u8, st) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(st)).arrayBuffer());
async function saveCode() {
  const raw = new TextEncoder().encode(JSON.stringify(S));
  return typeof CompressionStream === 'undefined' ? 'ZS0.' + b64(raw) : 'ZS1.' + b64(await pipe(raw, new CompressionStream('gzip')));
}
async function readCode(code) {
  code = code.replace(/\s+/g, ''); const m = /^ZS([01])\.([A-Za-z0-9+/=]+)$/.exec(code); if (!m || code.length > 2e6) return null;
  try {
    let u8 = Uint8Array.from(atob(m[2]), c => c.charCodeAt(0)); if (m[1] === '1') u8 = await pipe(u8, new DecompressionStream('gzip'));
    // strip markup characters, so a tampered code can only ever be plain text on screen
    const o = JSON.parse(new TextDecoder().decode(u8), (k, v) => typeof v === 'string' ? v.replace(/[<>"`]/g, '') : v);
    const ok = o && o.v === 1 && o.store && ['t', 'cash', 'earned', 'rep', 'score', 'phone', 'uid'].every(k => Number.isFinite(o[k])) && ['sup', 'list', 'orders', 'ads', 'th', 'tx', 'posts', 'trends', 'notes', 'parcels', 'pend', 'days', 'disputes'].every(k => Array.isArray(o[k])) && o.chase && o.next && o.day && PHONES[o.phone - 1];
    return ok ? fixSave(o) : null;
  } catch (e) { return null; }
}
