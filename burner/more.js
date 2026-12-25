'use strict';
/* Detective Vale, daily cards, jobs and rival bosses. Rules only; the mini-games are in play.js. All of it is invented. */
const PAYW = [0, 70, 450, 4200, 36000];                    // what a job is worth at each level
const DECK = {
  blackout: { n: 'Blackout', x: 'Nothing adds Heat, but deliveries take twice as long.', c: ['#4a5d8f', '#0f1730'] },
  double: { n: 'Double or nothing', x: 'Every order pays double. One in four goes missing.', c: ['#ff8f6b', '#a81d3c'] },
  lips: { n: 'Loose lips', x: 'You can spot every cop, but your crew wants double pay.', c: ['#7fe0d2', '#0f6a72'] },
  payday: { n: 'Payday', x: 'Orders pay 40% more. Heat climbs twice as fast.', c: ['#ffd884', '#c9701a'] },
  clear: { n: 'Clearance', x: 'Suppliers charge 30% less for slightly worse stock.', c: ['#a9dc8c', '#2f7a45'] },
  ghost: { n: 'Ghost mode', x: 'Heat drops three times faster. Half as many customers.', c: ['#d5dee8', '#5f7288'] },
  viral: { n: 'Gone viral', x: 'Twice the customers. Vale works twice as fast.', c: ['#ff9fd0', '#a8267a'] },
  fast: { n: 'Fast lane', x: 'Deliveries take half the time. A few more get seized.', c: ['#ffb45e', '#c23a22'] },
  soak: { n: 'Deep clean', x: 'The laundry takes no cut, but each load takes twice as long.', c: ['#8fd0ff', '#1f5fb8'] },
  vip: { n: 'Good name', x: 'Reputation grows three times faster. Orders pay 15% less.', c: ['#ffe9a8', '#a3792a'] },
  leave: { n: 'Day off', x: 'Vale stops watching. Selling to a cop costs you double.', c: ['#b6a6ff', '#4c36a8'] },
  bag: { n: 'Found a bag', x: 'Free cash right now. Someone will come looking, so Heat jumps.', c: ['#f2b26b', '#6f4320'], now: 1 },
  crate: { n: 'Fell off a truck', x: 'A free crate of stock right now. Vale hears about it.', c: ['#c7b299', '#5e4a35'], now: 1 }
};
const BOSSES = [
  { n: 'Ricky Volt', x: 'Runs the west. Loud, flashy, sore loser.', c: '#6be3ea' }, { n: 'Madame Orchid', x: 'Runs the east. Never raises her voice.', c: '#ff8fae' }, { n: 'Knuckles Novak', x: 'Runs the south. Not a planner.', c: '#ffb45e' }
];
// nine districts on a honeycomb, three per boss
const DIST = [['Penrith', 0, 0, 0], ['Blacktown', 1, 0, 0], ['Parramatta', 1, 1, 0], ['Chatswood', 2, 0, 1], ['Manly', 3, 0, 1], ['Bondi', 3, 1, 1], ['Liverpool', 0, 1, 2], ['Newtown', 2, 1, 2], ['Cronulla', 2, 2, 2]].map(([n, x, y, b], i) => ({ i, n, x, y, b }));
const X = () => S.m || (S.m = { trail: 0, hist: { s: [], p: [], m: [] }, met: false, warned: 0, cards: [], pick: null, jobs: [], turf: DIST.map(d => d.b), out: {}, nextJob: S.t + 20, nextHit: S.t + 260, cd: 0, duty: false, won: 0 });
const mod = id => !!(S.m && S.m.cards.some(c => c.id === id && S.t < c.end));
const sees = () => has('hacker') || mod('lips');
const mine = () => X().turf.filter(t => t === 'me').length, alive = () => BOSSES.map((b, i) => i).filter(i => !X().out[i]);
const paused = () => !!(S.m && (S.m.pick || S.m.duty));

/* ---------- Vale: she notices whatever you repeat ---------- */
function track(k, v) {
  const m = X(); if (!m.met || mod('leave')) return; const h = m.hist[k]; h.push(v); if (h.length > 10) h.shift(); if (h.length < 5) return;
  const share = h.filter(x => x === v).length / h.length; const d = share - .45; m.trail = clamp(m.trail + d * (d > 0 ? { s: 13, p: 1.6, m: 11 } : { s: 13, p: .15, m: 11 })[k] * (d > 0 && mod('viral') ? 2 : 1), 0, 100);
}
function habit() {
  let best = null; for (const k in X().hist) { const h = X().hist[k]; if (h.length < 5) continue; const c = {}; h.forEach(v => c[v] = (c[v] || 0) + 1); const [v, n] = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; if (!best || n / h.length > best.f) best = { k, v, f: n / h.length }; }
  return best && best.f > .45 ? best : null;
}
const habitText = h => !h ? 'Nothing. You’re too hard to predict.' : h.k === 's' ? `You keep buying from ${h.v}.` : h.k === 'p' ? `You mostly sell ${low(h.v)}.` : h.v === 'card' ? 'You keep paying with your own card.' : h.v === 'gift' ? 'You nearly always pay with gift cards.' : `You keep using the ${h.v} account.`;
function strike() {
  const m = X(), h = habit(); addHeat(24); m.trail = 30; if (!h) return 'She had nothing solid, but you’re on her list.';
  m.hist[h.k] = [];
  if (h.k === 's') { const s = S.sup.find(s => s.n === h.v); if (s) for (const p in s.ps) s.ps[p] = 0; return `She raided ${h.v}. They’ve got nothing left to sell you for a while.`; }
  if (h.k === 'p') { const k = S.stock[h.v], n = Math.ceil(k.n / 2); k.n -= n; S.focus = h.v; return n ? `She seized ${qn(n, h.v)} and is watching that product today.` : `She’s watching ${low(h.v)} today. Double Heat on it.`; }
  if (h.v === 'card') { S.cardLock = S.t + 100; return 'She had your card frozen for a while.'; }
  if (h.v === 'gift') { const v = Math.round(S.gift / 2); S.gift -= v; return `She cancelled ${money(v)} of your gift cards.`; }
  const a = S.acc.find(a => a.n === h.v); if (a) freeze(a); return 'She shut that account down.';
}
function talked(win) { const m = X(); m.duty = false; m.warned = 0; if (win) { m.trail = 12; addRep(3); m.won++; say('vale', 'Detective Vale', pick(['Your story checks out. For now.', 'You’re good at this. That worries me.', 'Go home. I’ll be seeing you.'])); return 'Your story held up. She’s back to square one.'; } const x = strike(); say('vale', 'Detective Vale', 'You couldn’t keep your own story straight. I’ll be busy tonight.'); return x; }

/* ---------- daily cards: two days each, so they overlap ---------- */
function dealCards() { const m = X(); m.pick = Object.keys(DECK).filter(k => !mod(k) && (k !== 'lips' || S.crew.length || S.lvl < 2)).sort(() => Math.random() - .5).slice(0, 3); hooks.sfx('deal'); }
function chooseCard(id) {
  const m = X(); if (!m.pick || !m.pick.includes(id)) return ''; m.pick = null; hooks.sfx('win');
  if (id === 'bag') { const v = Math.round(PAYW[S.lvl] * 2.2); S.dirty += v; addHeat(28); return `${money(v)} in cash. Don’t ask whose.`; }
  if (id === 'crate') { const p = pick(PRODUCTS.filter(p => p.lvl <= S.lvl && p.id !== 'meth')), n = Math.max(4, Math.round(PAYW[S.lvl] * 2 / p.cost)), k = S.stock[p.id]; k.q = (k.q * k.n + .8 * n) / (k.n + n); k.n += n; if (m.met) m.trail = clamp(m.trail + 18, 0, 95); return `${qn(n, p.id)}, straight into your stock.`; }
  m.cards = m.cards.filter(c => S.t < c.end); m.cards.push({ id, from: S.t, end: S.t + DAY * 2 }); return DECK[id].n + ' is on for two days.';
}

/* ---------- jobs ---------- */
const JOBX = {
  drive: ['Night run', ['Take a parcel across town. Someone’s already following you.', 'The driver bailed. The car’s out the back with the keys in it.', 'Get a package to the docks before they close the road.']],
  hack: ['Crack a wallet', ['A rival left a crypto wallet half open.', 'Someone’s old account still has money in it.', 'A locked phone turned up. It’s worth something.']],
  heist: ['Lift a stash', ['A storage unit with one bored guard.', 'A warehouse on the edge of town. Night shift only.', 'They count the money on Thursdays. Tonight they’re late.']]
};
function addJob(j) { const m = X(); m.jobs.push({ id: uid(), from: S.t, ...j }); }
function newJob() {
  const own = PRODUCTS.filter(p => p.lvl <= S.lvl), types = S.lvl < 2 ? ['drive', 'contract', 'contract', 'heist'] : ['drive', 'contract', 'hack', 'heist'], have = X().jobs.map(j => j.k), t = pick(types.filter(k => !have.includes(k)).length ? types.filter(k => !have.includes(k)) : types), end = S.t + R(150, 210);
  if (t === 'contract') { const p = pick(own.filter(p => p.id !== 'meth')), n = Math.round(L().units[1] * R(2.5, 4.5)); return addJob({ k: t, p: p.id, n, pay: Math.round(n * p.hi * 1.4), n1: pick(['A festival', 'A house party', 'A night market', 'A boat party', 'A footy trip', 'A wedding', 'A warehouse rave']), end }); }
  const d = pick([1, 1, 2, 2, 3]); addJob({ k: t, d, pay: Math.round(PAYW[S.lvl] * [0, .8, 1.3, 2][d] * R(.9, 1.15)), n1: JOBX[t][0], x: pick(JOBX[t][1]), end });
}
function fillContract(id) { const m = X(), j = m.jobs.find(j => j.id === id); if (!j) return false; const k = S.stock[j.p]; if (k.n < j.n) { hooks.toast(`You need ${j.n}. You’ve got ${k.n}.`); return false; } k.n -= j.n; m.jobs = m.jobs.filter(x => x !== j); earn(j.pay); S.sold += j.n; addRep(3); addHeat(3); hooks.sfx('cash'); return true; }
// called when a mini-game ends; bonus is 0 to 1 for how well it went
function endJob(id, win, bonus) {
  const m = X(), j = m.jobs.find(j => j.id === id); if (!j) return 'That job is gone.'; m.jobs = m.jobs.filter(x => x !== j); if (win) m.won++;
  if (j.rec) { if (!win) return 'The money’s gone for good.'; S.dirty += j.rec; return `You pulled ${money(j.rec)} back out in cash.`; }
  if (j.def !== undefined) { if (win) { addRep(3); return `${DIST[j.def].n} is still yours.`; } m.turf[j.def] = j.b; return `${BOSSES[j.b].n} took ${DIST[j.def].n} back.`; }
  const pay = Math.round(j.pay * (1 + bonus * .5));
  if (j.turf !== undefined) {
    m.cd = S.t + 40; const b = m.turf[j.turf]; if (!win) { addHeat(18); for (const c of S.crew) c.loy -= 3; return `${BOSSES[j.b].n}’s people chased you out.`; }
    earn(pay); m.turf[j.turf] = 'me'; addRep(3);
    if (b !== 'me' && !m.turf.includes(b)) { const v = PAYW[S.lvl] * 5; m.out[b] = 1; earn(v); say('boss' + b, BOSSES[b].n, pick(['Fine. It’s yours. All of it.', 'I’m too old for this. Enjoy it while it lasts.', 'You’ll end up like me. Everyone does.'])); return `${BOSSES[b].n} is finished! You took ${DIST[j.turf].n} and ${money(pay + v)}.`; }
    return `${DIST[j.turf].n} is yours, plus ${money(pay)}.`;
  }
  if (!win) { addHeat(j.k === 'hack' ? 8 : 18); return j.k === 'hack' ? 'It locked you out.' : 'You got away, but empty-handed. Heat is up.'; }
  earn(pay); return `You made ${money(pay)}.`;
}
function startTurf(d) { const m = X(); if (S.lvl < 2 || m.turf[d] === 'me') return null; if (m.cd > S.t) { hooks.toast('Your crew needs a minute first.'); return null; } m.jobs = m.jobs.filter(j => j.turf === undefined); const n = mine(); addJob({ k: 'heist', d: n < 3 ? 1 : n < 6 ? 2 : 3, turf: d, b: m.turf[d], pay: Math.round(PAYW[S.lvl] * .8), n1: 'Take ' + DIST[d].n, end: S.t + 600 }); return m.jobs[m.jobs.length - 1]; }
const turfPay = () => Math.round(mine() * PAYW[S.lvl] * .3);

/* ---------- ads: pay dirty cash, get a rush of orders ---------- */
const ADS = {
  sticker: { n: 'Sticker run', x: 'Kids on bikes, stickers on every pole.', c: 30, m: 2, t: 60, heat: 0, col: ['#8ce89a', '#1f8a52'] },
  shout: { n: 'Story shoutout', x: 'A local account with a big following posts your store.', c: 80, m: 3.5, t: 60, heat: 8, col: ['#ff9fd0', '#a8267a'] },
  party: { n: 'Launch party', x: 'Free samples, loud music, everyone’s phone out.', c: 170, m: 6, t: 75, heat: 18, col: ['#ffc069', '#c9501a'] },
  blast: { n: 'City takeover', x: 'Hacked billboards across the whole city. Nobody can miss it.', c: 300, m: 10, t: 90, heat: 36, lvl: 2, col: ['#b0a3ff', '#4c36a8'] }
};
const adOn = () => S.m && S.m.ad && S.t < S.m.ad.end ? S.m.ad : null, adCost = k => Math.round(ADS[k].c * [0, 1.6, 8, 55, 240][S.lvl]);
const adBoost = p => { const a = adOn(); return !a ? 1 : a.p === 'all' ? ADS[a.k].m : a.p === p ? ADS[a.k].m * 1.7 : 1; };
function runAd(k, p) {
  const m = X(), a = ADS[k], c = adCost(k); if (adOn()) return hooks.toast('An ad’s already running.'); if ((a.lvl || 1) > S.lvl) return hooks.toast('Grow to City first.'); if (m.adCd && m.adCd[k] > S.t) return hooks.toast('People are sick of that one. Give it a minute.');
  if (!S.open) return hooks.toast('Reopen the store first.'); if (!listed().some(q => (p === 'all' || q === p) && S.stock[q].n > 0)) return hooks.toast(p === 'all' ? 'List something you have in stock first.' : `List ${low(p)} and get some stock first.`); if (S.dirty < c) return hooks.toast('You need ' + money(c) + ' dirty cash.');
  S.dirty -= c; m.ad = { k, p, from: S.t, end: S.t + a.t, n: 0, c }; (m.adCd = m.adCd || {})[k] = S.t + a.t + 90; addHeat(a.heat); if (m.met) m.trail = clamp(m.trail + a.heat / 3, 0, 99); hooks.sfx('win'); return true;
}
function listAll() { const all = PRODUCTS.filter(p => p.lvl <= S.lvl), full = all.every(p => S.list[p.id]); if (full) S.list = {}; else for (const p of all) if (!S.list[p.id]) S.list[p.id] = { x: 1 }; if (!full) mark('list'); hooks.sfx('ok'); return full; }

/* ---------- hooks from the main clock ---------- */
function moreTick(dt) {
  const m = X(); if (m.met && !mod('leave')) m.trail = Math.min(100, m.trail + dt * .07);   // she never fully stops
  if (!m.met && S.earned > 600 && S.t > 200) { m.met = true; say('vale', 'Detective Vale', 'We haven’t met. I’m Detective Vale. I don’t chase people, I wait for them to repeat themselves. Everybody does.'); }
  if (m.trail > 55 && !m.warned) { m.warned = 1; const h = habit(); if (h) say('vale', 'Detective Vale', habitText(h) + ' I notice these things.'); }
  if (m.trail < 30) m.warned = 0;
  if (m.trail >= 100 && !m.duty) { m.trail = 99; m.duty = true; hooks.sfx('raid'); }
  if (m.ad && S.t >= m.ad.end) { hooks.note(ADS[m.ad.k].n + ' is over', `It brought in ${m.ad.n} orders.`, 'ads'); m.ad = null; }
  if (S.t > m.nextJob) { m.nextJob = S.t + R(45, 80); if (m.jobs.filter(j => j.turf === undefined && j.def === undefined && !j.rec).length < 3) newJob(); }
  if (S.t > m.nextHit) { m.nextHit = S.t + R(190, 300); const al = alive(), own = DIST.filter(d => m.turf[d.i] === 'me'); if (al.length && own.length && S.lvl > 1) { const d = pick(own), b = al.includes(d.b) ? d.b : pick(al); addJob({ k: 'drive', d: mine() > 5 ? 2 : 1, def: d.i, b, n1: 'Defend ' + d.n, x: BOSSES[b].n + '’s crew is rolling in. Run them off or lose it.', end: S.t + 60 }); hooks.note(d.n + ' is under attack', BOSSES[b].n + ' wants it back. You’ve got a minute.', 'jobs'); hooks.sfx('bad'); } }
  for (const j of m.jobs) if (S.t > j.end && j.def !== undefined) { m.turf[j.def] = j.b; hooks.note('You lost ' + DIST[j.def].n, BOSSES[j.b].n + ' moved back in.', 'jobs'); hooks.sfx('bad'); }
  m.jobs = m.jobs.filter(j => S.t <= j.end);
}
function moreDay() { const v = turfPay(); if (v) { S.dirty += v; S.earned += v; S.today += v; hooks.note('Turf paid out', `${money(v)} from ${mine()} ${mine() === 1 ? 'district' : 'districts'}.`, 'jobs'); } if (S.earned > 40) dealCards(); }
