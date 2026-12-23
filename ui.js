'use strict';
{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const G = { // glyphs
  buzz: '<path d="M13 2 5 14h6l-1 8 8-12h-6z" fill="currentColor"/>',
  hub: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5M8 11h6M11 8v6"/>',
  store: '<path d="M4 10v10h16V10M2.5 10 5 4h14l2.5 6a3 3 0 0 1-6 0 3.5 3.5 0 0 1-7 0 3 3 0 0 1-6 0zM10 20v-5h4v5"/>',
  ads: '<path d="M3 10v4h4l8 5V5L7 10zM18.5 9a4 4 0 0 1 0 6"/>',
  track: '<path d="M12 21s7-6 7-11.500A7 7 0 0 0 5 9.500C5 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  msg: '<path d="M4 4h16v12H10l-5 4v-4H4z"/>', bank: '<rect x="2.500" y="5" width="19" height="14" rx="2.500"/><path d="M2.500 10h19M6 15h4"/>',
  home: '<path d="M4 11 12 4l8 7v9H4zM10 20v-6h4v6"/>',
  set: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', back: '<path d="m15 5-7 7 7 7"/>', go: '<path d="m9 5 7 7-7 7"/>'
};
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${G[k]}</svg>`;
const APPS = { buzz: ['Trends'], hub: ['Suppliers'], store: ['My Store'], ads: ['Ads'], track: ['Deliveries'], msg: ['Messages'], bank: ['Hamza Express'], set: ['Settings'] };
const pic = pid => `<div class="pic">${art(pid)}</div>`;
let U = { app: null, tab: null, arg: null, sheet: null, call: null, locked: true, down: false, lastSale: 0 };
const sup = id => S.sup.find(s => s.id === +id), lst = id => S.list.find(l => l.id === +id);
const clock = t => { const m = Math.floor((t % DAY) / DAY * 1440 + 480) % 1440; let h = Math.floor(m / 60); return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')}<small> ${h < 12 ? 'am' : 'pm'}</small>`; };
const left = s => s < 0 ? 'any second' : s < 60 ? Math.ceil(s) + 's' : Math.floor(s / 60) + 'm ' + String(Math.ceil(s % 60)).padStart(2, '0') + 's';
const ago = t => { const s = S.t - t; return s < 60 ? 'just now' : Math.floor(s / 60) + 'm ago'; };
const fmtNum = n => n.replace(/(.{4})(?=.)/g, '$1 '), mex = e => e.slice(0, 2) + (e.length > 2 ? '/' + e.slice(2) : '');
const starsT = l => l.revs ? `★ ${avg(l).toFixed(1)} (${l.revs})` : 'No reviews yet';

/* ---------- sound ---------- */
let ac; const tone = (f, d = 0, t = .12, ty = 'triangle', v = .12) => { try { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + d; o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + t); } catch (e) {} };
const SFX = { sale: () => { tone(988); tone(1319, .07, .22); }, msg: () => tone(660, 0, .1, 'sine'), good: () => [523, 659, 784].forEach((f, i) => tone(f, i * .08, .2)), bad: () => { tone(220, 0, .15, 'square', .05); tone(165, .12, .25, 'square', .05); }, tap: () => tone(420, 0, .03, 'sine', .05), ring: () => [0, .16, .32, .48].forEach((d, i) => tone(i % 2 ? 880 : 740, d, .14, 'sine')) };
const sfx = k => { if (!S || S.mute || !ac) return; if (k === 'sale') { if (performance.now() - U.lastSale < 900) return; U.lastSale = performance.now(); } SFX[k] && SFX[k](); };
hooks.sfx = sfx;

/* ---------- notices ---------- */
let toastT; const toast = x => { const t = $('toast'); t.textContent = x; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); };
const bn = n => `<button class="bn" data-a="note:${n.id}"><b class="i">${svg(n.app)}</b><span class="g"><span class="t" style="font-size:15px">${esc(n.a)}</span><span class="s" style="display:-webkit-box">${esc(n.b)}</span></span></button>`;
hooks.note = (a, b, app, arg) => {
  const n = { id: uid(), a, b, app, arg: arg || null, t: S.t }; S.notes.unshift(n); S.notes.length = Math.min(S.notes.length, 25);
  if (U.app === 'msg' && U.arg === arg && app === 'msg') return;
  const box = $('banners'), sale = a === 'My Store' && /^(New|\d)/.test(b);
  if (sale) { const old = box.querySelector('[data-sale]'); if (old) old.remove(); }
  box.insertAdjacentHTML('afterbegin', bn(n)); const e = box.firstElementChild; if (sale) e.dataset.sale = 1;
  while (box.children.length > 2) box.lastElementChild.remove(); setTimeout(() => e.remove(), 3800);
};
hooks.call = c => { if (U.call || U.locked) return; U.call = { ...c, ring: 14 }; drawCall(); };
hooks.over = () => { U.sheet = { k: 'over' }; drawSheet(); sfx('bad'); };
hooks.win = () => { U.sheet = { k: 'win' }; drawSheet(); sfx('good'); };

/* ---------- computer layout ---------- */
const wideQ = matchMedia('(min-width:900px) and (min-height:560px)'), wide = () => wideQ.matches;
const panels = () => {
  const pr = S.day.rev - S.day.cost, k = task(), nw = S.orders.filter(o => o.st === 'new'), ship = S.orders.filter(o => o.st === 'ship').sort((a, b) => a.ts + a.eta - b.ts - b.eta), ms = S.th.filter(t => t.un || t.ask && t.ask.exp).sort((a, b) => b.t - a.t);
  const box = (t, x) => `<section class="wid"><h2>${t}</h2>${x}</section>`, line = (a, t, s, v) => `<button class="kv" style="width:100%" ${a}><span>${t}<br><span class="s">${s}</span></span><b>${v}</b></button>`;
  return `<section class="wid"><div class="sub">${esc(S.store)} today</div><div class="big ${pr < 0 ? 'bad' : ''}">${money(pr)}</div><div class="sub">${money(S.day.rev)} in sales, ${money(S.day.cost)} spent<br>${money(S.pend.reduce((a, p) => a + p.amt, 0))} clearing. Reputation ${Math.round(S.rep)}/100</div>${S.neg > 0 ? `<div class="warn" style="margin-top:12px">You’re overdrawn. Get back above $0 within ${left(DAY * 2 - S.neg)} or the store closes.</div>` : ''}${k ? `<button class="task" data-a="open:${k[0]}"><span>${k[1]}<small>${k[2]}</small>${k[3] >= 0 ? `<span class="bar" style="display:block"><i style="width:${k[3] * 100}%"></i></span>` : ''}</span>${svg('go')}</button>` : ''}</section>`
    + box('Orders to ship', nw.length ? `${nw.slice(0, 4).map(o => line('data-a="go2:store:orders"', `${o.q > 1 ? o.q + ' × ' : ''}${P[o.p].name}`, `${esc(o.who)}, ${o.place}`, left(SHIPBY - S.t + o.t0))).join('')}<button class="btn" style="margin-top:10px" data-a="shipall">Ship ${nw.length > 1 ? 'all ' + nw.length : 'it'}</button>` : '<div class="s">Nothing waiting.</div>')
    + box('On the way', ship.length ? ship.slice(0, 4).map(o => `<button class="trk" data-a="open:track"><span class="row"><span class="g">${P[o.p].name} to ${o.place}</span><span class="s">${o.ghost ? 'Unknown' : left(o.eta - S.t + o.ts)}</span></span><span class="bar" style="display:block"><i style="width:${o.ghost ? 2 : clamp((S.t - o.ts) / o.eta, 0, 1) * 100}%"></i></span></button>`).join('') + (ship.length > 4 ? `<div class="s" style="margin-top:8px">and ${ship.length - 4} more</div>` : '') : '<div class="s">No parcels moving.</div>')
    + box('Messages', ms.length ? ms.slice(0, 4).map(t => line(`data-a="chat:${esc(t.id)}"`, esc(t.name), esc(t.m[t.m.length - 1].x.slice(0, 54)) + (t.m[t.m.length - 1].x.length > 54 ? '…' : ''), t.ask && t.ask.exp ? left(t.ask.exp - S.t) : '')).join('') : '<div class="s">You’re all caught up.</div>');
};
let lastSide = '', lastDash = '';
function drawWide() {
  const w = wide() && !!S.store, ph = $('phone'); ph.classList.toggle('wide', w); ph.classList.toggle('athome', !U.app); if (!w) return;
  const s = `<div class="logo">Zero Stock</div>${[['', 'Overview'], ...Object.entries(APPS).map(([k, [n]]) => [k, n])].map(([k, n]) => { const b = k && badge(k); return `<button class="${(U.app || '') === k ? 'on' : ''}" data-a="${k ? 'open:' + k : 'home'}">${svg(k || 'home')}<span>${n}</span>${b ? `<em>${b}</em>` : ''}</button>`; }).join('')}`;
  if (s !== lastSide) $('side').innerHTML = lastSide = s;
  const d = U.app ? panels() : ''; if (d !== lastDash) { const y = $('dash').scrollTop; $('dash').innerHTML = lastDash = d; $('dash').scrollTop = y; }
}

/* ---------- pages ---------- */
const hd = (title, tabs, bk) => `<div class="hd"><div class="r">${bk ? `<button class="bk" data-a="${bk}" aria-label="Back">${svg('back')}</button>` : ''}<h1>${esc(title)}</h1></div>${tabs ? `<div class="tabs">${tabs.map(([k, n, c]) => `<button class="${U.tab === k ? 'on' : ''}" data-a="tab:${k}">${n}${c ? `<em>${c}</em>` : ''}</button>`).join('')}</div>` : ''}</div>`;
const empty = (a, b) => `<div class="em"><b>${a}</b>${b}</div>`;
const nNew = () => S.orders.filter(o => o.st === 'new').length;
const badge = k => k === 'store' ? nNew() : k === 'msg' ? S.th.filter(t => t.un || t.ask && t.k !== 'r').length : k === 'bank' ? (S.arrived || []).length + (S.credit && S.credit.due > 0 ? 1 : 0) : 0;
function task() {
  const T = S.task;
  if (!S.debit) return S.app ? ['bank', 'Waiting for the bank', 'Hamza Express is checking your application'] : ['bank', 'Apply for a debit card', 'You can’t pay anyone without one'];
  if (!T.list) return T.seen ? ['hub', 'Find a supplier and list a product', 'Compare price, speed and quality'] : ['buzz', 'Spot something people want', 'Swipe through Trends'];
  if (!T.ship) return nNew() ? ['store', 'Ship your first order', 'Pay the supplier and they’ll post it'] : ['store', 'Wait for your first order', 'Any second now'];
  if (!T.ad) return ['ads', 'Run your first ad', 'Aunty Deb can’t be your only customer'];
  const nx = S.debit.lvl + 1; if (nx < 5 && S.earned >= LEVELS[nx].need && !S.app && !S.parcels.some(p => p.kind === 'debit') && !(S.arrived || []).length) return ['bank', `Apply for ${LEVELS[nx].n}`, 'You’ve earned enough to level up'];
  if (S.goal) return ['store', GOALS[S.goal.k].t(S.goal.n), `${S.goal.k === 'earn' ? money(goalLeft(), 1) : goalLeft()} to go for a ${money(S.goal.pay, 1)} bonus`, 1 - goalLeft() / S.goal.n];
  if (nx < 5) return ['bank', `${money(LEVELS[nx].need - S.earned, 1)} to ${LEVELS[nx].n}`, 'Higher limits and a bigger discount'];
  return null;
}
const tagOf = s => s.orders >= 5 ? '<div class="s good">Trusted by you</div>' : s.age < 60 ? '<div class="s" style="color:var(--gold)">New account. Check it first.</div>' : '<div class="s good">Established</div>';
const PG = {
  home() {
    if (wide()) return `<div class="over">${panels()}</div>`;
    const pr = S.day.rev - S.day.cost, k = task(), bad = S.neg > 0;
    return `<div class="home"><div class="wid"><div class="sub">${esc(S.store)} today</div><div class="big ${pr < 0 ? 'bad' : ''}">${money(pr)}</div><div class="sub">${money(S.day.rev)} in sales, ${money(S.day.cost)} spent${S.phone > 1 ? `<br>${money(S.pend.reduce((a, p) => a + p.amt, 0))} clearing. Reputation ${Math.round(S.rep)}/100` : ''}</div>
    ${bad ? `<div class="warn" style="margin-top:12px">You’re overdrawn. Get back above $0 within ${left(DAY * 2 - S.neg)} or the store closes.</div>` : ''}
    ${k ? `<button class="task" data-a="open:${k[0]}"><span>${k[1]}<small>${k[2]}</small>${k[3] >= 0 ? `<span class="bar" style="display:block"><i style="width:${k[3] * 100}%"></i></span>` : ''}</span>${svg('go')}</button>` : ''}</div>
    <div class="apps">${Object.entries(APPS).map(([k, [n]]) => { const b = badge(k); return `<button class="ic" data-a="open:${k}"><b>${svg(k)}</b>${k === 'bank' ? 'Hamza Exp.' : n}${b ? `<em>${b}</em>` : ''}</button>`; }).join('')}</div></div>`;
  },
  buzz() {
    return `<div class="feed">${U.feed.map(p => `<section class="post"><div class="art"><span>${art(p.p)}</span></div><div class="n">@${p.who}</div><q>${esc(p.x)}</q><div>${p.views.toLocaleString('en-AU')} views, posted ${ago(p.t)}</div><button class="btn" data-a="prod:${p.p}">Find ${P[p.p].name.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())} suppliers</button></section>`).join('')}<section class="post"><q>You’re all caught up</q><button class="btn" data-a="refeed">Load new posts</button></section></div>`;
  },
  hub() {
    if (U.arg && U.arg[0] === 'p') {
      const p = P[U.arg.slice(1)], so = U.sort || 'price', a = S.sup.filter(s => s.prod[p.id] && !s.gone && !s.blocked).sort((x, y) => so === 'price' ? unitCost(x, p.id) - unitCost(y, p.id) : so === 'speed' ? ZTIME[zone(x.city, 'sydney')] - ZTIME[zone(y.city, 'sydney')] : y.stars - x.stars);
      return hd(p.name, null, 'hubhome') + `<div class="bd"><div class="c row">${pic(p.id)}<div class="g"><div class="t">${p.full}</div><div class="s">${p.spec}</div></div></div><div class="s">Shoppers pay around ${money(p.hi, 1)}. ${a.length} suppliers, prices include shipping.</div>
      <div class="seg">${[['price', 'Cheapest'], ['speed', 'Fastest'], ['stars', 'Top rated']].map(([k, n]) => `<button class="opt ${so === k ? 'on' : ''}" data-a="sort:${k}">${n}</button>`).join('')}</div>
      ${a.map(s => `<button class="c" data-a="sup:${s.id}:${p.id}"><div class="row"><div class="g"><div class="t">${esc(s.name)}</div><div class="s">${CITY[s.city][0]}. ★ ${s.stars.toFixed(1)} from ${s.count.toLocaleString('en-AU')} reviews</div>${tagOf(s)}</div><div class="n" style="font-size:20px">${money(unitCost(s, p.id))}</div></div></button>`).join('')}</div>`;
    }
    if (U.arg && U.arg[0] === 's') {
      const [id, pid] = U.arg.slice(1).split('-'), s = sup(id), p = P[pid]; if (s.gone) return hd('Suppliers', null, 'hubhome') + empty('Account not found', 'This supplier no longer exists.');
      const has = s.prod[pid], z = zone(s.city, 'sydney');
      return hd(s.name, null, has ? 'prod:' + pid : 'hubhome') + `<div class="bd">
      ${s.blocked ? '<div class="warn">This supplier has stopped dealing with you.</div>' : ''}
      <div class="c"><div class="kv"><span>Ships from</span><b>${CITY[s.city][0]}</b></div><div class="kv"><span>Rating</span><b>★ ${s.stars.toFixed(1)} from ${s.count.toLocaleString('en-AU')}</b></div><div class="kv"><span>Account age</span><b>${s.age < 60 ? s.age + ' days' : s.age < 365 ? Math.round(s.age / 30) + ' months' : Math.floor(s.age / 365) + ' year' + (s.age >= 730 ? 's' : '')}</b></div><div class="kv"><span>To Sydney</span><b>about ${ZTIME[z]} seconds</b></div>
      ${s.known ? `<div class="kv"><span>Your sample</span><b>${grade(s.q)}</b></div>` : ''}${s.off ? `<div class="kv"><span>Your deal</span><b class="good">${Math.round(s.off * 100)}% off</b></div>` : ''}</div>
      ${has ? `<div class="c"><div class="row">${pic(pid)}<div class="g"><div class="t">${p.full}</div><div class="s">${p.spec}<br>${Math.floor(has)} in stock</div></div><div class="n" style="font-size:22px">${money(unitCost(s, pid))}</div></div><div class="btns"><button class="btn" data-a="sell:${s.id}:${pid}" ${s.blocked ? 'disabled' : ''}>${S.list.some(l => l.p === pid) ? 'Switch to this supplier' : 'Sell this'}</button></div><div class="btns"><button class="btn q" data-a="sample:${s.id}:${pid}">Buy a sample</button><button class="btn q" data-a="haggle:${s.id}">Haggle</button></div></div>` : ''}
      <div class="c"><div class="t">Latest reviews</div>${s.revs.map(r => `<div class="kv"><span>${esc(r)}</span></div>`).join('')}</div>
      <button class="btn q" data-a="report:${s.id}">Report as a scam</button></div>`;
    }
    return hd('Suppliers') + `<div class="bd"><div class="s">Pick a product to compare suppliers.</div><div class="grid">${PRODUCTS.map(p => `<button data-a="prod:${p.id}">${pic(p.id)}${p.name}</button>`).join('')}</div></div>`;
  },
  store() {
    U.tab = U.tab || (nNew() ? 'orders' : 'list'); const nw = S.orders.filter(o => o.st === 'new'), max = PHONES[S.phone - 1].list;
    let h = hd(S.store, [['list', 'Products'], ['orders', 'Orders', nw.length]]) + '<div class="bd">';
    if (U.tab === 'orders') {
      const cost = nw.reduce((a, o) => { const l = lst(o.l), s = l && sup(l.s); return a + (s ? unitCost(s, o.p) * o.q : 0); }, 0);
      if (S.phone > 1) h += `<button class="c row" data-a="auto"><div class="g"><div class="t">Auto-ship is ${S.auto ? 'on' : 'off'}</div><div class="s">Pays suppliers the moment an order lands</div></div><span class="lnk" style="line-height:44px">${S.auto ? 'Turn off' : 'Turn on'}</span></button>`;
      if (nw.length) h += `<button class="btn" data-a="shipall">Ship ${nw.length > 1 ? `all ${nw.length} orders` : 'this order'}, about ${money(cost)}</button>`;
      h += nw.map(o => `<div class="c row">${pic(o.p)}<div class="g"><div class="t">${o.q > 1 ? o.q + ' × ' : ''}${P[o.p].name}</div><div class="s">${esc(o.who)}, ${o.place}<br><span class="${S.t - o.t0 > 220 ? 'bad' : ''}">Ship within ${left(SHIPBY - S.t + o.t0)}</span></div></div><div class="n">${money(o.price * o.q)}</div></div>`).join('') || empty('No orders waiting', S.sold ? 'Run an ad to bring in more buyers.' : 'List a product and your first order won’t be far off.');
      const sh = S.orders.filter(o => o.st === 'ship').length; if (sh) h += `<button class="btn q" data-a="open:track">${sh} on the way in Deliveries</button>`;
    } else {
      h += S.list.map(l => { const s = sup(l.s), m = l.price - unitCost(s, l.p), c = S.chase.copy, dead = s.gone || s.blocked, vi = S.viral && S.viral.l === l.id;
        return `<button class="c" data-a="edit:${l.id}"><div class="row">${pic(l.p)}<div class="g"><div class="t">${P[l.p].name}</div><div class="s">${esc(s.name)}. ${starsT(l)}</div></div><div class="n" style="font-size:20px">${money(l.price, 1)}</div></div><div class="st4"><div><b>${l.sold}</b>sold</div><div><b class="${m < 0 ? 'bad' : ''}">${money(m)}</b>margin</div><div><b>${money(l.rev, 1)}</b>sales</div></div>
        ${dead ? '<div class="warn" style="margin-top:10px">Supplier gone. Tap to switch.</div>' : s.prod[l.p] < 5 ? '<div class="warn" style="margin-top:10px">Supplier is nearly out of stock.</div>' : ''}${c && c.l === l.id ? `<div class="warn" style="margin-top:10px">Chase is selling this for ${money(c.price, 1)}${l.price <= c.price ? '. You’re beating him.' : ''}</div>` : ''}${vi ? '<div class="warn" style="margin-top:10px">Going viral right now</div>' : ''}</button>`; }).join('') || empty('Your store is empty', 'Find something to sell in Suppliers.');
      h += S.list.length < max ? `<button class="btn" data-a="open:hub">Add a product</button>` : `<div class="s" style="text-align:center">This phone can only run ${max} products. Upgrade in Settings.</div>`;
    }
    return h + '</div>';
  },
  ads() {
    const max = PHONES[S.phone - 1].ads, on = S.ads.filter(a => a.on).length;
    return hd('Ads') + `<div class="bd">${S.ads.slice().reverse().map(a => { const l = lst(a.l), s = l && sup(l.s), m = l ? l.price - unitCost(s, l.p) : 0, cp = a.sales ? a.spend / a.sales : 0;
      return `<div class="c"><div class="row">${l ? pic(l.p) : ''}<div class="g"><div class="t">${l ? P[l.p].name : 'Deleted product'}</div><div class="s">${PLATFORMS[a.plat].n}, “${STYLES[a.style].toLowerCase()}”<br>${a.on ? money(a.b, 1) + ' a day' : 'Paused'}</div></div></div><div class="st4"><div><b>${money(a.spend)}</b>spent</div><div><b>${a.sales}</b>sales</div><div><b class="${a.sales ? cp < m ? 'good' : 'bad' : ''}">${a.sales ? money(cp) : 'None'}</b>cost per sale</div></div>
      ${l ? `<div class="s" style="margin-top:8px">${a.spend < 8 ? 'Still learning. Give it a few dollars.' : cp && cp < m ? `Making ${money(m - cp)} on each sale.` : `Losing money. You keep ${money(m)} per sale before ads.`}</div>` : ''}
      <div class="btns">${l ? `<button class="btn ${a.on ? 'q' : ''}" data-a="adtog:${a.id}">${a.on ? 'Pause' : 'Resume'}</button><button class="btn q" data-a="adb:${a.id}">Budget</button>` : ''}<button class="btn q" data-a="adx:${a.id}">Delete</button></div></div>`; }).join('') || empty('No ads yet', 'Ads are a gamble. Test cheap ones, kill the losers and scale the winners.')}
    ${on < max ? `<button class="btn" data-a="newad">Create an ad</button>` : `<div class="s" style="text-align:center">${max} ads is the most this phone can run at once.</div>`}</div>`;
  },
  track() {
    const oz = U.map !== 'world', pj = ([, lo, la]) => oz ? [(lo - 111) / 69 * 360, (-9 - la) / 38 * 230] : [(lo - 22) / 158 * 360, (47 - la) / 94 * 230];
    const poly = a => `<path d="M${a.map(([x, y]) => pj([0, x, y]).map(v => v.toFixed(1)).join(' ')).join('L')}z" fill="#35322c"/>`;
    const L = [[[114, -22], [122, -18], [129, -15], [131, -12], [136, -12], [136, -15], [140, -17.5], [142, -11], [145, -15], [149, -21], [153, -26], [153.5, -30], [151, -34], [150, -37.5], [146, -39], [143, -38.5], [140, -38], [138, -35], [136, -34.8], [134, -32.5], [130, -31.6], [124, -33], [118, -35], [115, -34], [115.5, -31]], [[145, -41], [148, -41], [147, -43.6]], [[173, -35], [178, -38], [175, -41.5], [174, -38]], [[172.5, -41], [174, -42], [169, -46.5], [167, -45.5]],
      [[22, 47], [26, 41], [36, 36], [35, 30], [43, 13], [52, 17], [60, 25], [67, 25], [73, 18], [77, 8], [80, 14], [88, 22], [94, 17], [98, 8], [103, 1.3], [101, 12], [105, 9], [109, 12], [106, 20], [114, 22], [121, 29], [120, 37], [127, 37], [130, 47]], [[95, 5], [105, -5], [100, 0]], [[106, -6], [114, -8], [110, -7]], [[109, 1], [117, 6], [117, -3], [111, -3]], [[131, -1], [141, -3], [150, -10], [142, -9], [136, -5]], [[131, 33], [140, 36], [142, 42], [138, 37]]];
    const act = S.orders.filter(o => o.st === 'ship').sort((a, b) => a.ts + a.eta - b.ts - b.eta), hist = S.orders.filter(o => ['done', 'lost'].includes(o.st)).sort((a, b) => b.end - a.end), pc = S.parcels;
    U.tab = U.tab || 'live';
    const dots = [...act.map(o => [o.from, o.city, o.ghost ? .02 : clamp((S.t - o.ts) / o.eta, 0, 1), '#d2bb8d', o.id]), ...pc.map(p => [p.from, 'sydney', p.ghost ? .02 : clamp((S.t - p.t0) / p.eta, 0, 1), '#f3eee3', p.id])].slice(0, 40).map(([f, c, k, col, id]) => { const a = pj(CITY[f]), b = pj(CITY[c]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.abs(a[0] - b[0]) * .22 - 14, q = i => (1 - k) ** 2 * a[i] + 2 * k * (1 - k) * [mx, my][i] + k * k * b[i];
      return `<path d="M${a}Q${mx} ${my} ${b}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.500" stroke-dasharray="3 4"/><rect x="${q(0) - 5}" y="${q(1) - 5}" width="10" height="10" rx="2.500" fill="${col}" stroke="#111112" stroke-width="1.500"/>`; }).join('');
    const rowO = o => { const k = clamp((S.t - o.ts) / o.eta, 0, .98), slow = o.late && k > .6; return `<div class="c"><div class="row">${pic(o.p)}<div class="g"><div class="t">${o.q > 1 ? o.q + ' × ' : ''}${P[o.p].name}</div><div class="s">#${o.id} to ${esc(o.who)}, ${o.place}</div></div><div class="n s">${o.ghost ? 'Unknown' : left(o.eta - S.t + o.ts)}</div></div><div class="bar"><i style="width:${o.ghost ? 2 : k * 100}%"></i></div><div class="s" style="margin-top:6px">${o.ghost ? 'Label created. Waiting for the supplier to hand it over.' : slow ? 'Delayed at the depot' : k < .12 ? `Packed in ${CITY[o.from][0]}` : k > .85 ? 'Out for delivery' : ZNAME[o.z] + ' transit'}</div></div>`; };
    return hd('Deliveries', [['live', 'On the way', act.length + pc.length], ['hist', 'History']]) + `<svg viewBox="0 0 360 230" style="display:block;width:100%;background:#151516" role="img" aria-label="Map of parcels in transit">${L.map(poly).join('')}${dots}</svg><div class="bd"><div class="seg"><button class="opt ${oz ? 'on' : ''}" data-a="map:oz">Australia</button><button class="opt ${oz ? '' : 'on'}" data-a="map:world">World</button></div>
    ${U.tab === 'live' ? pc.map(p => `<div class="c"><div class="t">${p.kind === 'sample' ? `Sample from ${esc(sup(p.s).name)}` : `${LEVELS[p.lvl].n} ${p.kind} card`}</div><div class="s">To you, ${p.ghost ? 'label created' : left(p.eta - S.t + p.t0)}</div><div class="bar"><i style="width:${p.ghost ? 2 : clamp((S.t - p.t0) / p.eta, 0, 1) * 100}%"></i></div></div>`).join('') + act.slice(0, 40).map(rowO).join('') || empty('Nothing on the way', 'Shipped orders show up here.')
      : hist.slice(0, 40).map(o => `<div class="c row">${pic(o.p)}<div class="g"><div class="t">#${o.id} ${esc(o.who)}</div><div class="s">${o.place}, ${ago(o.end)}</div></div><b class="${o.st === 'lost' ? 'bad' : 'good'}">${o.st === 'lost' ? 'Lost' : 'Delivered'}</b></div>`).join('') || empty('No history yet', 'Check here when a customer says a parcel never came.')}</div>`;
  },
  msg() {
    if (U.arg) { const th = S.th.find(t => t.id === U.arg); if (th) { th.un = 0; const a = th.ask;
      return hd(th.name, null, 'msghome') + `<div class="chat">${th.m.map(m => `<div class="b ${m.me ? 'me' : ''}">${esc(m.x)}</div>`).join('')}${a ? `<div class="rep">${a.exp ? `<div class="s">Reply within ${left(a.exp - S.t)}</div>` : ''}${a.c.map((c, i) => `<button data-a="reply:${i}">${esc(c.l)}</button>`).join('')}${th.k === 'c' ? '<div class="s">Not sure? The order number is in the Deliveries history.</div>' : ''}</div>` : ''}</div>`; } }
    return hd('Messages') + `<div class="bd" style="gap:8px">${S.th.slice().sort((a, b) => !!(b.ask && b.ask.exp) - !!(a.ask && a.ask.exp) || b.t - a.t).map(t => `<button class="th ${t.un ? 'un' : ''}" data-a="chat:${esc(t.id)}"><span class="av">${esc(t.name[0])}</span><span class="g"><span class="t" style="display:block">${esc(t.name)}</span><span class="s" style="display:block">${esc(t.m[t.m.length - 1].x)}</span></span>${t.ask && t.ask.exp ? `<span class="n bad s">${left(t.ask.exp - S.t)}</span>` : t.un ? '<span class="dot"></span>' : ''}</button>`).join('') || empty('No messages', 'Enjoy it while it lasts.')}</div>`;
  },
  bank() {
    U.tab = U.tab || 'cards'; let h = hd('Hamza Express', S.debit ? [['cards', 'Cards'], ['activity', 'Activity'], ['money', 'Money']] : null) + '<div class="bd">';
    if (!S.debit) return h + `${card({ lvl: 0, num: '0000000000000000', exp: '0000', cvv: '000' }, 'debit', 1)}<div class="c"><div class="t">Start with a debit card</div><div class="s">It spends the money in your account, up to $300 a day. Earn more to unlock Silver, Gold, Platinum and Black.</div></div>${S.app ? '<button class="btn" disabled>Checking your application…</button>' : '<button class="btn" data-a="apply:debit:0">Apply now</button>'}`;
    if (U.tab === 'cards') {
      (S.arrived || []).forEach((a, i) => h += `<div class="c"><div class="t">Your ${LEVELS[a.lvl].n} ${a.kind} card is here</div><div class="s">Activating it cancels your old ${a.kind} card, so you’ll need to enter the new number on each site.</div><div class="btns"><button class="btn" data-a="activate:${i}">Activate</button></div></div>`);
      for (const k of ['debit', 'credit']) { const c = cardOf(k); if (!c) continue; const L = LEVELS[c.lvl];
        h += card(c, k) + `<div class="c">${k === 'debit' ? `<div class="kv"><span>Spent today</span><b>${money(S.spent)}${c.lvl < 4 ? ' of ' + money(L.debit, 1) : ''}</b></div>` : `<div class="kv"><span>You owe</span><b>${money(c.bal)} of ${money(L.credit, 1)}</b></div>${c.due > 0 ? `<div class="kv"><span>Minimum due in ${left(c.dueAt - S.t)}</span><b class="bad">${money(c.due)}</b></div>` : ''}`}<div class="kv"><span>Discount</span><b>${Math.round(L.off * 100)}%</b></div>
        ${k === 'credit' && c.bal > 0 ? `<div class="btns">${c.due > 0 ? `<button class="btn q" data-a="pay:min">Pay minimum</button>` : ''}<button class="btn" data-a="pay:all">Pay it off</button></div>` : ''}<div class="btns"><button class="btn q" data-a="freeze:${k}">${c.frozen ? 'Unfreeze' : 'Freeze'}</button><button class="btn q" data-a="newcard:${k}">Replace, $10</button></div></div>`; }
      if (S.app) h += `<div class="warn">Your ${LEVELS[S.app.lvl].n} ${S.app.kind} application is being checked.</div>`;
      h += `<div class="c"><div class="t">Card levels</div><div class="s" style="margin-bottom:8px">You’ve earned ${money(S.earned, 1)} so far. Credit score ${Math.round(S.score)}.</div>${LEVELS.map((L, i) => { const ok = S.earned >= L.need, dn = S.debit.lvl >= i, cn = S.credit && S.credit.lvl >= i || !L.credit, busy = k => S.app || S.parcels.some(p => p.kind === k) || (S.arrived || []).some(a => a.kind === k);
        return `<div class="lad l${i}"><i></i><div><div class="t">${L.n}</div><div class="s">${i === 4 ? 'No debit limit' : money(L.debit, 1) + ' a day'}${L.credit ? `, ${money(L.credit, 1)} credit` : ''}, ${Math.round(L.off * 100)}% off</div></div><div class="s">${dn && cn ? 'Yours' : ok ? '' : `Earn ${money(L.need, 1)}`}</div>${ok && !(dn && cn) ? `<div style="grid-column:1/-1" class="btns">${!dn ? `<button class="btn" data-a="apply:debit:${i}" ${busy('debit') ? 'disabled' : ''}>Apply: debit</button>` : ''}${!cn ? `<button class="btn q" data-a="apply:credit:${i}" ${busy('credit') ? 'disabled' : ''}>Apply: credit</button>` : ''}</div>` : ''}</div>`; }).join('')}</div>`;
    } else if (U.tab === 'activity') h += `<div class="s">Tap a charge to dispute it.</div><div class="c">${S.tx.map(x => `<button class="kv" style="width:100%" data-a="tx:${x.id}"><span>${esc(x.label)}<br><span class="s">${ago(x.t)}${x.kind === 'credit' ? ', credit' : ''}${x.disp ? ', dispute ' + (x.disp === 'open' ? 'open' : x.disp) : ''}</span></span><b class="${x.amt < 0 ? 'good' : ''}">${x.amt < 0 ? '+' + money(-x.amt) : money(-x.amt)}</b></button>`).join('') || 'No activity yet.'}</div>`;
    else { const pd = S.pend.reduce((a, p) => a + p.amt, 0); h += `<div class="c"><div class="kv"><span>Available</span><b>${money(S.cash)}</b></div><div class="kv"><span>Sales still clearing</span><b>${money(pd)}</b></div><div class="kv"><span>Daily plan and store fee</span><b>${money(PHONES[S.phone - 1].bill)}</b></div><div class="kv"><span>Due in</span><b>${left(DAY - S.t % DAY)}</b></div></div><div class="c"><div class="t">Profit by day</div>${[...S.days, S.day].map((d, i, a) => { const v = d.rev - d.cost, m = Math.max(1, ...a.map(q => Math.abs(q.rev - q.cost))); return `<div style="padding-top:9px"><div class="row s"><span class="g">${i === a.length - 1 ? 'Today' : a.length - 1 - i + (a.length - 1 - i > 1 ? ' days ago' : ' day ago')}</span><b class="n ${v < 0 ? 'bad' : 'good'}">${money(v)}</b></div><div class="bar" style="margin-top:3px"><i style="width:${Math.abs(v) / m * 100}%;background:${v < 0 ? 'var(--bad)' : 'var(--good)'}"></i></div></div>`; }).reverse().join('')}</div>`; }
    return h + '</div>';
  },
  set() {
    return hd('Settings') + `<div class="bd"><div class="c"><div class="t">Your phone</div>${PHONES.map((p, i) => `<div class="kv" style="align-items:center"><span><b style="text-align:left">${p.n}</b><br><span class="s">${p.d} ${money(p.bill, 1)} a day.</span></span>${S.phone > i ? `<span class="s" style="flex:none">${S.phone === i + 1 ? 'In use' : ''}</span>` : `<button class="btn" style="width:auto;flex:none" data-a="buyphone:${i}" ${S.phone < i ? 'disabled' : ''}>${money(p.cost, 1)}</button>`}</div>`).join('')}</div>
    <button class="btn q" data-a="mute">Sound is ${S.mute ? 'off' : 'on'}</button><button class="btn q" data-a="move">Move my save to another device</button><button class="btn q" data-a="help">How to play</button><button class="btn q" data-a="reset">Close the store and start again</button>
    <div class="s" style="text-align:center">Run ${S.runs}. Reputation ${Math.round(S.rep)}/100. ${S.sold} items sold.<br>Everything here is made up. Never enter real card details.</div></div>`;
  }
};
const card = (c, k, blank) => `<div class="cc l${c.lvl} ${c.frozen ? 'fz' : ''}"><div class="row"><span class="hx">Hamza Express</span><span>${LEVELS[c.lvl].n} ${k}</span></div><div class="num">${blank ? '•••• •••• •••• ••••' : fmtNum(c.num)}</div><div class="row"><span>${esc(S.store)}</span><span>${blank ? '' : `Exp ${mex(c.exp)}`}</span><span>${blank ? '' : `CVV ${c.cvv}`}</span></div></div>`;

/* ---------- sheets ---------- */
const BUD = [10, 20, 40, 60, 100, 160, 250, 400, 700, 1200, 2000, 3500, 6000];
const opts = (key, o, cur) => Object.entries(o).map(([k, v]) => `<button class="opt ${cur === k ? 'on' : ''}" data-a="so:${key}:${k}"><div class="t">${v.n || v}</div>${v.d ? `<div class="s">${v.d}</div>` : ''}</button>`).join('');
const SH = {
  checkout(q) { const c = cardOf(q.kind), f = q.f; return `<h2>Pay ${esc(q.name)}</h2>${S.credit ? `<div class="seg"><button class="opt ${q.kind === 'debit' ? 'on' : ''}" data-a="ck:debit">Debit</button><button class="opt ${q.kind === 'credit' ? 'on' : ''}" data-a="ck:credit">Credit</button></div>` : ''}
    <div class="cc mini l${c.lvl}"><div class="num">${fmtNum(c.num)}</div><div class="row"><span>${LEVELS[c.lvl].n} ${q.kind}</span><span>Exp ${mex(c.exp)}</span><span>CVV ${c.cvv}</span></div></div>
    <div class="flds ${q.bad ? 'shake' : ''}"><div class="fld w ${f === 0 ? 'on' : ''}">Card number<b>${fmtNum(q.v[0])}</b></div><div class="fld ${f === 1 ? 'on' : ''}">Expiry<b>${mex(q.v[1])}</b></div><div class="fld ${f === 2 ? 'on' : ''}">CVV<b>${q.v[2]}</b></div></div><button class="btn" data-a="fill">Autofill my card</button>
    <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="k:${n}">${n}</button>`).join('')}<button data-a="close" style="font-size:16px">Cancel</button><button data-a="k:0">0</button><button data-a="k:x" aria-label="Delete">⌫</button></div><div class="s" style="text-align:center">Or type the pretend card above. It stays saved until your card changes.</div>`; },
  sell(q) { const s = sup(q.s), p = P[q.p], u = unitCost(s, q.p), m = q.price - u; return `<h2>${q.edit ? 'Edit' : 'Sell'} ${p.name.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())}</h2><div class="row">${pic(q.p)}<div class="g"><div class="t">${p.full}</div><div class="s">${p.spec}</div></div></div><div class="step"><button data-a="pr:-5">−5</button><button data-a="pr:-1">−1</button><b>${money(q.price, 1)}</b><button data-a="pr:1">+1</button><button data-a="pr:5">+5</button></div><div class="c"><div class="kv"><span>Shoppers usually pay</span><b>${money(p.hi, 1)}</b></div><div class="kv"><span>${esc(s.name)} charges</span><b>${money(u)}</b></div><div class="kv"><span>You keep, before ads</span><b class="${m > 0 ? 'good' : 'bad'}">${money(m)}</b></div></div><div class="t">How will you write the listing?</div>${opts('angle', ANGLES, q.angle)}<button class="btn" data-a="dosell">${q.edit ? 'Save changes' : 'Put it on sale'}</button>${q.edit ? `<div class="btns" style="margin:0"><button class="btn q" data-a="prod:${q.p}">Switch supplier</button><button class="btn q" data-a="unlist:${q.edit}">Remove</button></div>` : ''}<button class="btn q" data-a="close">Cancel</button>`; },
  ad(q) { return `<h2>Create an ad</h2><div class="t">Product</div>${S.list.map(l => `<button class="opt row ${q.l === l.id ? 'on' : ''}" data-a="so:l:${l.id}">${pic(l.p)}<span class="t">${P[l.p].name}</span></button>`).join('')}<div class="t">Where</div>${opts('plat', PLATFORMS, q.plat)}<div class="t">Style</div>${opts('style', STYLES, q.style)}<div class="t">Budget per day</div><div class="step two"><button data-a="bud:-1" aria-label="Lower budget">−</button><b>${money(BUD[q.b], 1)}</b><button data-a="bud:1" aria-label="Raise budget">+</button></div><div class="s">A day lasts 3 minutes. You can stop an ad at any time.</div><button class="btn" data-a="doad">Launch the ad</button><button class="btn q" data-a="close">Cancel</button>`; },
  budget(q) { return `<h2>Ad budget per day</h2><div class="step two"><button data-a="bud:-1" aria-label="Lower budget">−</button><b>${money(BUD[q.b], 1)}</b><button data-a="bud:1" aria-label="Raise budget">+</button></div><div class="s">Bigger budgets reach people who care less, so each sale gets dearer.</div><button class="btn" data-a="dobud">Save</button><button class="btn q" data-a="close">Cancel</button>`; },
  apply(q) { const L = LEVELS[q.lvl]; return `<h2>${L.n} ${q.kind} application</h2><div class="c"><div class="kv"><span>Business name</span><b>${esc(S.store)}</b></div><div class="kv"><span>Limit</span><b>${q.kind === 'credit' ? money(L.credit, 1) : q.lvl === 4 ? 'None' : money(L.debit, 1) + ' a day'}</b></div>${q.kind === 'credit' ? `<div class="kv"><span>Credit score needed</span><b class="${S.score < L.score ? 'bad' : 'good'}">${L.score}, yours is ${Math.round(S.score)}</b></div>` : ''}</div>${q.kind === 'credit' ? '<div class="s">Credit spends the bank’s money. You get a bill every two days, and interest if you don’t pay.</div>' : ''}<div class="t">How much has your business earned?</div>${opts('truth', { y: { n: money(S.earned, 1), d: 'The real figure' }, n: { n: money(Math.max(500, Math.round(S.earned * 2.5)), 1), d: 'Stretch the truth and hope they don’t check' } }, q.truth)}<button class="btn" data-a="doapply">Submit application</button><button class="btn q" data-a="close">Cancel</button>`; },
  tx(q) { const x = S.tx.find(t => t.id === q.id); if (!x) return '<button class="btn q" data-a="close">Close</button>'; const can = x.amt > 0 && !x.disp && x.kind !== 'in' && !['bill', 'refund', 'other'].includes(x.why); return `<h2>${esc(x.label)}</h2><div class="c"><div class="kv"><span>Amount</span><b>${money(Math.abs(x.amt))}</b></div><div class="kv"><span>Paid with</span><b>${x.kind === 'in' ? 'Money in' : x.kind}</b></div><div class="kv"><span>When</span><b>${ago(x.t)}</b></div></div>${can ? `<div class="t">Dispute this charge</div><div class="s">Pick the reason that’s true. A false claim hurts your credit score.</div>${[['unauth', 'I never approved this charge'], ['never', 'I paid but nothing was ever sent'], ['faulty', 'The goods were faulty']].map(([k, n]) => `<button class="opt t" data-a="disp:${x.id}:${k}">${n}</button>`).join('')}` : x.disp ? `<div class="s">Dispute ${x.disp === 'open' ? 'is being reviewed' : x.disp}.</div>` : ''}<button class="btn q" data-a="close">Close</button>`; },
  ask(q) { return `<h2>${q.h}</h2><p>${q.p}</p><button class="btn r" data-a="${q.a}">${q.y}</button><button class="btn q" data-a="close">Cancel</button>`; },
  help() { return `<h2>How to play</h2><div class="c">${['Watch Trends. Things people are just discovering are worth more than things everyone already has.', 'Pick a supplier in Suppliers. Cheap ones are slower. Now and then a fake one turns up, always marked as a new account.', 'Set a price in My Store, then run ads. Kill any ad that costs more per sale than you keep.', 'Ship orders quickly. You pay the supplier now, but sales take about 45 seconds to clear.', 'Check Hamza Express for charges you didn’t make. Freeze or replace the card to stop them.', 'Stay overdrawn for two full days and the store closes. The clock only runs while the game is open.'].map(x => `<div class="kv"><span>${x}</span></div>`).join('')}</div><button class="btn" data-a="close">Got it</button>`; },
  move() { return `<h2>Move your save</h2><p>Copy this code, send it to yourself, then paste it into Zero Stock on your other device.</p><textarea id="code" readonly rows="4" aria-label="Your save code">${U.sheet.code || 'Making your code…'}</textarea><button class="btn" data-a="copy" ${U.sheet.code ? '' : 'disabled'}>Copy save code</button><button class="btn q" data-a="paste">Paste a code from another device</button><div class="s">It’s a snapshot, so make a new code each time you switch.</div><button class="btn q" data-a="close">Close</button>`; },
  paste() { return `<h2>Paste your save code</h2><p>On your other device, open Settings, then “Move my save to another device”, and copy the code.</p><textarea id="incode" rows="5" placeholder="ZS1…" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Save code"></textarea><button class="btn" data-a="load">Load this save</button><button class="btn q" data-a="close">Cancel</button>`; },
  found(q) { return `<h2>Replace this save?</h2><div class="c"><div class="kv"><span>On this device</span><b>${esc(S.store)}, day ${Math.floor(S.t / DAY) + 1}<br>${money(S.earned, 1)} earned</b></div><div class="kv"><span>In the code</span><b>${esc(q.s.store)}, day ${Math.floor(q.s.t / DAY) + 1}<br>${money(q.s.earned, 1)} earned</b></div></div><p>The save on this device will be gone for good.</p><button class="btn" data-a="useit">Use the save in the code</button><button class="btn q" data-a="close">Keep this one</button>`; },
  over() { return `<h2>${esc(S.store)} has closed</h2><p>You were overdrawn for two full days and the bank shut the account.</p><div class="c"><div class="kv"><span>Total earned</span><b>${money(S.earned, 1)}</b></div><div class="kv"><span>Best run</span><b>${money(Math.max(S.best, S.earned), 1)}</b></div><div class="kv"><span>Items sold</span><b>${S.sold}</b></div></div><p>Next run you keep some reputation and start with a little more cash.</p><button class="btn" data-a="again">Start again</button>`; },
  win() { return `<h2>You bought out Chase Maddox</h2><p>From a cracked phone and $200 to owning your rival. ${esc(S.store)} has earned ${money(S.earned, 1)} and sold ${S.sold.toLocaleString('en-AU')} items.</p><p>He won’t copy you again. Keep going for the Black card.</p><button class="btn" data-a="close">Keep playing</button>`; }
};
function drawSheet(still) { const h = $('shade'); if (!U.sheet) { h.hidden = true; h.innerHTML = ''; return; } const top = still && h.firstElementChild ? h.firstElementChild.scrollTop : 0; h.hidden = false; h.innerHTML = `<div class="sheet ${still ? 'still' : ''}" role="dialog">${SH[U.sheet.k](U.sheet)}</div>`; h.firstElementChild.scrollTop = top; }
function pay(site, name, then) { U.sheet = { k: 'checkout', site, name, kind: 'debit', f: 0, v: ['', '', ''], then }; if (S.debit.frozen && S.credit) U.sheet.kind = 'credit'; drawSheet(); }
function cardDone() { const q = U.sheet; S.saved[q.site] = { k: q.kind, num: cardOf(q.kind).num }; U.sheet = null; drawSheet(); sfx('good'); if (q.then) q.then(); }
const siteName = s => s === 'ads' ? 'Ads' : esc((sup(s.slice(1)) || {}).name || '');
const fail = (r, again) => { if (r.site) pay(r.site, siteName(r.site), again); else { toast(r.why); sfx('bad'); } };

/* ---------- actions ---------- */
function go(app, tab, arg) { U.app = app; U.tab = tab || null; U.arg = arg || null; if (app === 'buzz') { U.feed = S.posts.slice(0, 14); S.task.seen = 1; } last = ''; if (S.phone === 1 && !wide() && app && !arg && U.lagged !== app) { U.lagged = app; U.load = performance.now() + 420; setTimeout(draw, 430); } draw(); $('screen').scrollTop = app === 'msg' && arg ? 1e6 : 0; }
const A = {
  home() { U.sheet = null; U.lagged = null; drawSheet(); go(null); },
  open(k) { U.lagged = null; go(k); }, go2(k, t) { go(k, t); }, tab(k) { go(U.app, k, U.arg); }, hubhome() { go('hub', null, null); }, msghome() { U.lagged = 'msg'; go('msg'); },
  note(id) { const n = S.notes.find(x => x.id === +id); $('banners').innerHTML = ''; if (U.locked) unlock(); if (!n) return; U.sheet = null; drawSheet(); if (n.app === 'store' || n.app === 'bank') go(n.app, n.arg); else if (n.app === 'hub' && n.arg) go('hub', null, 's' + n.arg + '-' + Object.keys(sup(n.arg).prod)[0]); else go(n.app, null, n.arg); },
  refeed() { go('buzz'); document.querySelector('.feed').scrollTop = 0; }, prod(p) { U.sheet = null; drawSheet(); U.lagged = 'hub'; go('hub', null, 'p' + p); }, sup(s, p) { go('hub', null, 's' + s + '-' + p); }, sort(k) { U.sort = k; draw(); }, map(k) { U.map = k; draw(); },
  close() { U.sheet = null; drawSheet(); },
  sell(s, p) { if (!S.debit) { toast('You need a debit card first. Apply in Hamza Express.'); return; } const l = S.list.find(x => x.p === p); if (l) { l.s = +s; toast('Switched supplier.'); go('store', 'list'); return; } if (S.list.length >= PHONES[S.phone - 1].list) { toast('Your phone can’t run any more products. Remove one or upgrade.'); return; } U.sheet = { k: 'sell', s: +s, p, price: P[p].hi, angle: 'honest' }; drawSheet(); },
  edit(id) { const l = lst(id); U.sheet = { k: 'sell', edit: l.id, s: l.s, p: l.p, price: l.price, angle: l.angle }; drawSheet(); },
  pr(d) { U.sheet.price = clamp(U.sheet.price + +d, 1, 999); drawSheet(1); }, so(k, v) { U.sheet[k] = k === 'l' ? +v : v; drawSheet(1); }, bud(d) { U.sheet.b = clamp(U.sheet.b + +d, 0, BUD.length - 1); drawSheet(1); },
  dosell() { const q = U.sheet; if (q.edit) { const l = lst(q.edit); l.price = q.price; l.angle = q.angle; } else { addListing(q.p, q.s, q.price, q.angle); sfx('good'); } U.sheet = null; drawSheet(); U.lagged = 'store'; go('store', 'list'); },
  unlist(id) { if (S.orders.some(o => o.l === +id && ['new', 'stuck'].includes(o.st))) { toast('Ship the waiting orders first.'); return; } S.list = S.list.filter(l => l.id !== +id); S.ads.forEach(a => { if (a.l === +id) a.on = false; }); A.close(); draw(); },
  shipall() { const r = shipAll(); if (r.n) { toast(`${r.n} order${r.n > 1 ? 's' : ''} shipped.`); sfx('good'); } if (r.bad) fail(r.bad, () => A.shipall()); draw(); }, auto() { S.auto = !S.auto; draw(); },
  sample(s, p) { if (!S.debit) return A.sell(s, p); const r = sample(+s, p); if (r.ok) { toast('Sample ordered. Track it in Deliveries.'); sfx('good'); } else fail(r, () => A.sample(s, p)); },
  haggle(id) { const s = sup(id), t = 'h' + id; if (s.blocked) return toast('They’ve blocked you.'); let th = S.th.find(x => x.id === t); if (!th) { th = { id: t, name: s.name, k: 'h', m: [{ x: 'Hi, how can we help?', t: S.t }], un: 0, ask: null, t: S.t }; S.th.push(th); } if (S.t < (s.hag || 0)) back(th, 'Give me a bit before you ask again.'); else th.ask = { c: [{ l: 'Can you do 8% off?', a: 'hag10' }, { l: 'I want 18% off', a: 'hag20' }], exp: 0, d: { s: s.id } }; go('msg', null, t); },
  report(id) { const ok = report(+id); toast(ok ? 'You were right. Scammer removed, $25 bounty paid.' : 'We checked. They’re legit, and they’re not happy with you.'); sfx(ok ? 'good' : 'bad'); draw(); },
  chat(id) { go('msg', null, id); }, reply(i) { reply(U.arg, +i); sfx('tap'); draw(); $('screen').scrollTop = 1e6; },
  newad() { if (!S.debit || !S.list.length) { toast(S.debit ? 'List a product first.' : 'You need a debit card first.'); return; } U.sheet = { k: 'ad', l: S.list[0].id, plat: 'buzz', style: 'demo', b: 1 }; drawSheet(); },
  doad() { const q = U.sheet, f = () => { addAd(q.l, q.plat, q.style, BUD[q.b]); toast('Your ad is live.'); sfx('good'); U.sheet = null; drawSheet(); draw(); }; if (siteCard('ads')) f(); else pay('ads', 'Ads', f); },
  adtog(id) { const a = S.ads.find(x => x.id === +id); if (!a.on && !siteCard('ads')) return pay('ads', 'Ads', () => A.adtog(id)); if (!a.on && S.ads.filter(x => x.on).length >= PHONES[S.phone - 1].ads) return toast('Pause another ad first.'); a.on = !a.on; draw(); },
  adb(id) { const a = S.ads.find(x => x.id === +id); U.sheet = { k: 'budget', id: +id, b: Math.max(0, BUD.indexOf(a.b)) }; drawSheet(); }, dobud() { S.ads.find(x => x.id === U.sheet.id).b = BUD[U.sheet.b]; A.close(); draw(); }, adx(id) { S.ads = S.ads.filter(a => a.id !== +id); draw(); },
  apply(k, l) { U.sheet = { k: 'apply', kind: k, lvl: +l, truth: 'y' }; drawSheet(); }, doapply() { const q = U.sheet; applyCard(q.kind, q.lvl, q.truth === 'y'); A.close(); draw(); },
  activate(i) { const a = S.arrived.splice(+i, 1)[0]; activate(a.kind, a.lvl); toast(`${LEVELS[a.lvl].n} ${a.kind} card is active.`); sfx('good'); draw(); },
  pay(k) { const n = payCredit(k === 'min' ? S.credit.due : S.credit.bal); toast(n ? `Paid ${money(n)}.` : 'Not enough in your account.'); draw(); }, freeze(k) { const c = cardOf(k); c.frozen = !c.frozen; toast(c.frozen ? 'Frozen. Suppliers and ads can’t charge it either.' : 'Card unfrozen.'); draw(); },
  newcard(k) { replaceCard(k); toast('New number issued. Enter it again on each site.'); draw(); }, tx(id) { U.sheet = { k: 'tx', id: +id }; drawSheet(); }, disp(id, ev) { dispute(+id, ev); toast('Dispute sent. You’ll hear back in under a minute.'); A.close(); draw(); },
  ck(k) { U.sheet.kind = k; U.sheet.v = ['', '', '']; U.sheet.f = 0; drawSheet(1); },
  fill() { cardDone(); },
  k(n) { const q = U.sheet, c = cardOf(q.kind), want = [c.num, c.exp, c.cvv]; q.bad = 0;
    if (n === 'x') { if (!q.v[q.f] && q.f) q.f--; q.v[q.f] = q.v[q.f].slice(0, -1); } else { sfx('tap'); q.v[q.f] += n; if (q.v[q.f].length >= want[q.f].length) { if (q.v[q.f] !== want[q.f]) { q.v[q.f] = ''; q.bad = 1; toast('That doesn’t match your card.'); sfx('bad'); } else if (q.f < 2) q.f++; else return cardDone(); } } drawSheet(1); },
  buyphone(i) { const p = PHONES[+i]; if (S.cash < p.cost) return toast(`You need ${money(p.cost - S.cash)} more.`); S.cash -= p.cost; S.day.cost += p.cost; tx(p.n, p.cost, 'debit', 'other'); S.phone = +i + 1; if (S.phone === 2) S.auto = false; sfx('good'); toast('New phone. Smells like plastic.'); draw(); },
  mute() { S.mute = !S.mute; draw(); }, help() { U.sheet = { k: 'help' }; drawSheet(); }, reset() { U.sheet = { k: 'ask', h: 'Start again?', p: 'This closes your store for good. You keep some reputation for the next run.', y: 'Close the store', a: 'again' }; drawSheet(); },
  move() { U.sheet = { k: 'move' }; drawSheet(); const q = U.sheet; saveCode().then(c => { q.code = c; if (U.sheet === q) drawSheet(1); }); },
  copy() { const t = $('code'), done = () => toast('Copied. Paste it on your other device.'), hand = () => { t.focus(); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ok ? done() : toast('Press and hold the code to copy it.'); }; if (navigator.clipboard) navigator.clipboard.writeText(U.sheet.code).then(done, hand); else hand(); },
  paste() { U.sheet = { k: 'paste' }; drawSheet(); $('incode').focus(); },
  load() { readCode($('incode').value).then(s => { if (!s) { toast('That code isn’t complete. Copy the whole thing and try again.'); sfx('bad'); return; } U.sheet = { k: 'found', s }; if (S.store) drawSheet(); else A.useit(); }); },
  useit() { S = U.sheet.s; U.sheet = null; U.call = null; $('call').hidden = true; $('banners').innerHTML = ''; drawSheet(); pushSave(); go(null); toast('Save loaded. Welcome back.'); sfx('good'); if (!S.run) hooks.over(); },
  again() { newRun(S); U.sheet = null; drawSheet(); go(null); pushSave(); },
  ans(y) { if (U.call.stage) { const m = answerCall(U.call, y === 'yes'); endCall(); toast(m); } else if (y === 'yes') { U.call.stage = 1; drawCall(); } else endCall(); },
  unlock() { unlock(); }, begin() { const v = $('nm').value.trim().slice(0, 18) || 'Zero Stock Co'; S.store = v; go(null); pushSave(); }
};
function endCall() { U.call = null; $('call').hidden = true; }
function drawCall() { const c = U.call, e = $('call'); e.hidden = false; e.innerHTML = c.stage ? `<h2>${esc(c.name)}</h2><p>“${esc(c.x)}”</p><div class="x">${c.c.map(([l, k], i) => `<button class="btn ${i ? 'r' : ''}" style="${i ? '' : 'background:#2f6b4c;color:#fff'}" data-a="ans:${k}">${l}</button>`).join('')}</div>` : `<p>Incoming call</p><h2>${esc(c.name)}</h2><div class="x"><button class="btn" style="background:#2f6b4c;color:#fff" data-a="ans:yes">Answer</button><button class="btn r" data-a="ans:no">Decline</button></div>`; if (!c.stage) sfx('ring'); }

/* ---------- drawing ---------- */
const WALL = `<svg class="w" viewBox="0 0 400 860" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="wg" cx=".78" cy=".3" r=".8"><stop offset="0" stop-color="#332d22"/><stop offset=".55" stop-color="#161514"/><stop offset="1" stop-color="#0b0b0c"/></radialGradient></defs><rect width="400" height="860" fill="url(#wg)"/><g fill="none" stroke="#d2bb8d">${Array.from({ length: 16 }, (_, i) => `<path d="M-20 ${300 + i * 17}C90 ${190 + i * 25} 210 ${560 - i * 9} 420 ${250 + i * 21}" stroke-opacity="${(.05 + i * .017).toFixed(3)}"/>`).join('')}</g></svg>`;
let last = '', lastK = '';
function draw() {
  if (!S) return;
  drawWide();
  const app = U.app;
  const st = `<span>${clock(S.t)}</span><span class="bal ${S.cash < 0 ? 'neg' : ''}">${money(S.cash)}</span><span>Day ${Math.floor(S.t / DAY) + 1}</span>`; if ($('status').innerHTML !== st) $('status').innerHTML = st;
  for (const i of ['status', 'screen', 'nav']) $(i).className = app ? 'app' : ''; $('crack').hidden = S.phone > 1; $('nav').hidden = !S.store;
  let h; if (!S.store) h = `<div class="intro"><h1>Zero<br>Stock</h1><p>You’ve got $200, a cracked phone and a bedroom. Build an online empire selling things you’ll never touch.</p><label for="nm" style="font-weight:700">Name your store</label><input id="nm" maxlength="18" placeholder="Zero Stock Co" autocomplete="off"><button class="btn" style="min-height:56px;font-size:19px" data-a="begin">Open for business</button><button class="btn q" data-a="paste">I’m already playing on another device</button></div>`;
  else if (U.load && performance.now() < U.load) h = `<div class="load">${svg(app)}</div>`;
  else h = PG[app || 'home']();
  const key = app + U.tab + U.arg; if (h !== last || key !== lastK) { if (!S.store && last) return; const y = $('screen').scrollTop; $('screen').innerHTML = h; if (key === lastK) $('screen').scrollTop = y; last = h; lastK = key; }
}
function lock() { if (!S.store) { U.locked = false; return; } U.locked = true; pushSave(); const e = $('lock'); e.hidden = false; e.innerHTML = `${WALL}<div class="clk">${clock(S.t).replace(/<small>.*/, '')}</div><div style="font-weight:650;font-size:18px">Day ${Math.floor(S.t / DAY) + 1} at ${esc(S.store)}<br>${money(S.cash)} in the bank</div><div class="nt">${S.notes.slice(0, 3).map(bn).join('')}</div><button class="go" data-a="unlock">Tap to unlock</button>`; }
function unlock() { if (S.gift) { S.gift = 0; setTimeout(() => hooks.note('Hamza Express', 'You’ve been given a $250 small business grant. Dodgy suppliers have been cleared out too.', 'bank', 'activity'), 400); } U.locked = false; $('lock').hidden = true; lastF = performance.now(); draw(); }
$('wall').innerHTML = WALL; document.body.insertAdjacentHTML('afterbegin', ART_DEFS);
$('crack').innerHTML = `<svg viewBox="0 0 400 860" preserveAspectRatio="xMaxYMin slice" fill="none" stroke="#fff" stroke-opacity=".24" stroke-width="1.200"><path d="M400 96 352 132 318 128 276 170M352 132 344 188 300 236M344 188 372 250 366 318M318 128 300 84 312 40M400 170 372 176 344 188M372 250 400 270"/><path d="M400 98 353 134 319 130" stroke="#000" stroke-opacity=".25"/></svg>`;
document.addEventListener('pointerdown', () => { U.down = true; if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (ac && ac.state === 'suspended') ac.resume(); }, true);
for (const e of ['pointerup', 'pointercancel']) document.addEventListener(e, () => setTimeout(() => { U.down = false; }, 60), true);
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) { if (e.target.id === 'shade' && !['over', 'win'].includes(U.sheet.k)) A.close(); else if (e.target.closest('#lock')) unlock(); return; } const [f, ...a] = b.dataset.a.split(':'); A[f](...a); });
wideQ.addEventListener('change', () => { last = lastSide = lastDash = ''; draw(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && U.sheet && !['over', 'win'].includes(U.sheet.k)) A.close(); const fd = document.querySelector('.feed'); if (fd && !U.sheet && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); fd.scrollBy({ top: fd.clientHeight * (e.key === 'ArrowDown' ? 1 : -1), behavior: 'smooth' }); } if (e.key === 'Enter' && e.target.id === 'nm') A.begin(); if (U.sheet && U.sheet.k === 'checkout') { if (/^\d$/.test(e.key)) A.k(e.key); else if (e.key === 'Backspace') A.k('x'); } });
document.addEventListener('contextmenu', e => e.preventDefault());

/* ---------- run ---------- */
let lastF = performance.now(), saveT = 0;
if (!loadSave()) newRun();
if (S.store) lock(); else U.locked = false;
draw(); if (!S.run) hooks.over();
setInterval(() => {
  const n = performance.now(), dt = Math.min(1, (n - lastF) / 1000); lastF = n;
  if (document.hidden || U.locked || !S.store || !S.run) return;
  tick(dt); if (U.call && !U.call.stage) { const r = Math.ceil(U.call.ring); U.call.ring -= dt; if (Math.ceil(U.call.ring) !== r && r % 3 === 0) sfx('ring'); if (U.call.ring <= 0) endCall(); }
  if (!U.down && U.app !== 'buzz') draw(); else if (U.app === 'buzz') { const st = $('status').children; if (st[1]) st[1].textContent = money(S.cash); if (!U.down) drawWide(); }
  if ((saveT += dt) > 4) { saveT = 0; pushSave(); }
}, 500);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (S.store && !U.locked && S.run) lock(); pushSave(); } else lastF = performance.now(); });
addEventListener('pagehide', pushSave);
if ('serviceWorker' in navigator && /^http/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
window.__zs = { A, U, go, draw };
}
