'use strict';
/* Burner: every app and screen. */
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const U = { app: null, th: null, sheet: null, prod: 'all', reg: 'asia' };
const pct = n => Math.round(n * 100) + '%';
const ln = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/>${x}</svg>`;
const ICON = {
  sup: ln('M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8'), store: ln('M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-6 0M10 20v-5h4v5'), feed: ln('M3 17l6-6 4 4 8-9M15 6h6v6'),
  orders: ln('M2 6h12v10H2zM14 10h4l4 3v3h-8M6 19a2 2 0 100-4 2 2 0 000 4M18 19a2 2 0 100-4 2 2 0 000 4'), msg: ln('M4 4h16v12H10l-5 4v-4H4zM8 9h8M8 12h5'), bank: ln('M3 6h18v12H3zM3 10h18M6 15h4'),
  wash: ln('M5 3h14v18H5zM5 7h14M8 5h1', '<circle cx="12" cy="14" r="4"/><path d="M8.5 14.5q1.8-1.600 3.500 0t3.500 0"/>'), crew: ln('M2 20c0-4 3-6 7-6s7 2 7 6M17 14c3 0 5 2 5 5', '<circle cx="9" cy="8" r="3.500"/><circle cx="17" cy="9" r="2.500"/>'), world: ln('M3 12h18M12 3c3 3 4 6 4 9s-1 6-4 9c-3-3-4-6-4-9s1-6 4-9', '<circle cx="12" cy="12" r="9"/>'), set: ln('M4 7h10M18 7h2M4 17h2M10 17h10', '<circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>')
};
const PIC = {
  cig: ln('M2 11h20v4H2zM16 11v4M19 8c0-2-2-2-2-4'), vape: ln('M8 8h8v13H8zM10 8V4h4v4M11 17h2'), weed: ln('M12 21v-7M12 14C9 10 10 5 12 2c2 3 3 8 0 12M12 14c-4 0-7-2-9-5 4 0 7 1 9 5M12 14c4 0 7-2 9-5-4 0-7 1-9 5'),
  mush: ln('M3 12c0-5 4-8 9-8s9 3 9 8zM9 12c1 3 0 5-1 8h8c-1-3-2-5-1-8'), mdma: ln('M5 12h14', '<circle cx="12" cy="12" r="7.500"/>'), coke: ln('M4 8l8-4 8 4v8l-8 4-8-4zM4 12h16M12 4v16'), meth: ln('M8 3l5 5-2 12-6-3-1-8zM13 8l6 2 1 7-9 3')
};
const APPS = { sup: 'Suppliers', store: 'My Store', orders: 'Orders', feed: 'Trends', msg: 'Messages', bank: 'Bank', wash: 'Laundry', crew: 'Crew', world: 'World' };
const pack = (p, big) => ART[p] ? `<div class="art ${big ? 'big-art' : ''}">${ART[p]}</div>` : `<div class="pack">${PIC[P[p].k]}</div>`;
const KIND = { cig: 'ciggies', vape: 'vapes' };
const bar = (a, b) => `<div class="bar"><i data-bar="${a},${b}"></i></div>`, left = e => `<span data-left="${e}"></span>`;
const btn = (a, x, c = '') => `<button class="btn ${c}" data-a="${a}">${x}</button>`;
const trend = p => { const d = demand(p), t = S.tr[p]; const up = t.to > t.v + .1, dn = t.to < t.v - .1; return `<span class="${up ? 'up' : dn ? 'dn' : ''}">${d > 1.3 ? 'High' : d < .75 ? 'Low' : 'Normal'} demand${up ? ', rising' : dn ? ', falling' : ''}</span>`; };
const own = () => PRODUCTS.filter(p => p.lvl <= S.lvl);
const badge = k => k === 'msg' ? S.th.reduce((a, t) => a + (t.un ? 1 : 0), 0) : k === 'orders' ? S.orders.length : k === 'wash' ? (!S.wash && S.dirty > 150 && !has('acct') ? '!' : 0) : k === 'world' ? (canGrow() && S.clean >= LV[S.lvl + 1].fee ? '!' : 0) : k === 'sup' ? (S.deal ? '!' : 0) : 0;

/* ---------- screens ---------- */
const V = {
  home() {
    const st = stage(), g = GOALS[S.goal], pr = g && g.f && g.f();
    return `<div class="home"><div class="warnp ${st > 2 ? 'hot' : ''}" style="--h:${100 + st * 34}px;--f:${28 + st * 6}px"><h1>${['Heat is low', 'You’ve been noticed', 'Police are watching', 'You’re under investigation', 'Raid'][st]}</h1><p>${STAGES[st].x}</p><div class="meter" role="img" aria-label="Heat ${Math.round(S.heat)} out of 100"><i style="width:${Math.round(S.heat)}%"></i></div></div>
    ${g ? `<div class="goal"><p>Next goal${g.r ? ', pays ' + money(g.r) : ''}</p><b>${g.x}</b>${pr ? `<p>${pr[1] > 999 ? money(pr[0]) + ' of ' + money(pr[1]) : Math.floor(Math.min(...pr)) + ' of ' + pr[1]}</p>` : ''}</div>` : ''}
    ${S.deal ? btn('deal', `Hot deal: ${qn(S.deal.n, S.deal.p)} for ${money(S.deal.v)}, ${left(S.deal.end)} left`, 'y') : ''}
    <div class="apps">${Object.entries(APPS).map(([k, n]) => { const b = badge(k), off = k === 'crew' && S.lvl < 2; return `<button class="ic ${off ? 'off' : ''}" data-a="open:${k}"><b>${ICON[k]}</b>${n}${b ? `<em>${b}</em>` : ''}</button>`; }).join('')}</div>
    <div class="bts">${btn('toggleOpen', S.open ? 'Lay low (stop new orders)' : 'Open the store again', S.open ? 'y' : 'red')}${btn('open:set', 'Settings', 'y')}</div></div>`;
  },
  sup() {
    const ps = own(); if (U.prod !== 'all' && !ps.some(p => p.id === U.prod)) U.prod = 'all';
    const list = S.sup.filter(s => Object.keys(s.ps).some(p => P[p].lvl <= S.lvl && (U.prod === 'all' || p === U.prod)));
    if (U.prod !== 'all') list.sort((a, b) => price(a, U.prod) - price(b, U.prod));
    return `<h1>Suppliers</h1><p class="lead">Cheap can mean low quality, slow, or a trap. New accounts are worth checking.</p>
    ${S.deal ? btn('deal', `Hot deal: ${qn(S.deal.n, S.deal.p)} for ${money(S.deal.v)}, ${left(S.deal.end)} left`, 'y w') : ''}
    <div class="chips">${[['all', 'All'], ...ps.map(p => [p.id, p.n])].map(([k, n]) => `<button class="${U.prod === k ? 'on' : ''}" data-a="prod:${k}">${n}</button>`).join('')}</div>
    ${list.map(s => `<button class="row" data-a="s:${s.id}"><div class="g"><h3>${esc(s.n)} ${s.known && s.type !== 'ok' || has('hacker') && s.type !== 'ok' ? '<span class="tag b">Dodgy</span>' : s.age < 40 ? '<span class="tag">New account</span>' : ''}</h3><p>${s.z}, about ${ZT[s.z]} seconds. ${s.stars} stars from ${s.count}.</p></div><div class="r">${U.prod === 'all' ? Object.keys(s.ps).filter(p => P[p].lvl <= S.lvl).length + ' for sale' : `<b>${money(Math.ceil(price(s, U.prod)))}</b>`}</div></button>`).join('')}`;
  },
  store() {
    const up = PHONES[S.phone + 1];
    return `<h1>${esc(S.store)}</h1><p class="lead">Reputation ${Math.round(S.rep)} of 100. ${listed().length} of ${phone().slots} listings used.</p>
    ${S.slow ? `<p class="tag b">A rival is cutting your sales, ${left(S.slow.end)} left</p>` : ''}${S.open ? '' : '<p class="tag b">Closed. No new orders while you lay low.</p>'}
    ${own().map(p => { const k = S.stock[p.id], l = S.list[p.id]; return `<div class="row">${pack(p.id)}<div class="g"><h3>${p.n}</h3><p>${k.n ? k.n + ' in stock, quality ' + pct(k.q) : 'No stock'}</p><p>${trend(p.id)}</p>${S.drop && S.drop.p === p.id && !S.drop.out ? `<span class="tag">${S.drop.f}, ${left(S.drop.end)}</span>` : ''}${k.n && k.q < .5 ? `<button class="btn o" style="margin-top:6px" data-a="bin:${p.id}">Bin it, it’s bad stock</button>` : ''}</div>${btn('list:' + p.id, l ? 'Listed' : 'List it', l ? '' : 'o')}</div>
      ${l ? `<div class="row" style="padding-top:8px"><div class="g"><p>${l.x < .9 ? 'Cheap. Sells fast.' : l.x > 1.12 ? 'Pricey. Sells slowly.' : 'Street price.'}</p></div><div class="step"><button data-a="price:${p.id}:-0.05" aria-label="Lower price">−</button><b>${money(ask(p.id))}</b><button data-a="price:${p.id}:0.05" aria-label="Raise price">+</button></div></div>` : ''}`; }).join('')}
    <h2>Your phone</h2><p class="lead">${phone().n}, runs ${phone().slots} listings.</p>${up ? btn('upPhone', `Get the ${up.n.toLowerCase()} (${up.slots} listings) for ${money(up.cost)} clean`, 'w ' + (S.clean < up.cost ? 'dim' : '')) : ''}`;
  },
  orders() {
    return `<h1>Orders</h1><p class="lead">Check the note before you send. Cops write like cops.</p>${S.orders.length > 1 ? btn('shipAll', 'Send all the normal ones', 'y w') : ''}
    ${S.orders.map(o => { const odd = has('hacker') && o.cop; return `<div class="row ${odd ? 'odd' : ''}">${pack(o.p)}<div class="g"><h3>${qn(o.n, o.p)} for ${money(o.v)}</h3><p>${o.who} in ${o.to}</p>${o.note ? `<p style="color:var(--ink)">“${o.note}”</p>` : ''}${odd ? '<span class="tag b">Hacker says cop</span>' : ''}${bar(o.end, o.from)}</div><div style="display:grid;gap:6px">${btn('ship:' + o.id, 'Send', S.stock[o.p].n < o.n ? 'dim' : '')}${btn('block:' + o.id, 'Block', 'o')}</div></div>`; }).join('') || `<p class="lead" style="margin-top:16px">${!S.open ? 'The store is closed.' : listed().some(p => S.stock[p].n) ? 'Waiting for customers. They’ll show up here.' : 'No orders yet. Get stock from Suppliers, then list it in My Store.'}</p>`}
    ${S.inn.length ? `<h2>Coming to you</h2>${S.inn.map(o => `<div class="row">${pack(o.p)}<div class="g"><h3>${qn(o.n, o.p)}</h3><p>From ${esc(o.who)}, ${left(o.end)}</p>${bar(o.from, o.end)}</div></div>`).join('')}` : ''}
    ${S.out.length ? `<h2>On the way out</h2>${S.out.map(o => `<div class="row"><div class="g"><h3>${qn(o.n, o.p)} to ${o.to}</h3><p>${left(o.end)}</p>${bar(o.from, o.end)}</div><div class="r"><b>${money(o.v)}</b></div></div>`).join('')}` : ''}`;
  },
  feed() {
    const sp = p => { const h = [...S.hist.map(x => x[p]).filter(v => v !== undefined), demand(p)]; if (h.length < 2) return ''; return `<svg width="76" height="32" viewBox="0 0 76 32" aria-hidden="true"><path d="M${h.map((v, i) => (2 + i * 72 / (h.length - 1)).toFixed(1) + ' ' + (30 - clamp(v / 2.2, 0, 1) * 28).toFixed(1)).join('L')}" fill="none" stroke="#1d1a11" stroke-width="2"/></svg>`; };
    return `<h1>Trends</h1><p class="lead">It’s ${dow()}, day ${day()}.</p>${S.focus ? `<p class="tag b" style="margin-top:8px">Police are targeting ${low(S.focus)} today. Double Heat.</p>` : ''}${S.drop ? `<p class="tag" style="margin-top:8px">${S.drop.out ? P[S.drop.p].n + ' is out of fashion for now' : P[S.drop.p].n + ' in ' + S.drop.f + ', ' + left(S.drop.end) + ' left'}</p>` : ''}
    ${own().map(p => `<div class="row">${pack(p.id)}<div class="g"><h3>${p.n}</h3><p>${trend(p.id)}</p><p>${p.d}</p></div>${sp(p.id)}</div>`).join('')}
    <h2>What people are saying</h2>${S.feed.map(f => `<div class="row"><div class="g"><h3>${f.who}</h3><p style="color:var(--ink)">${f.x}</p></div></div>`).join('')}`;
  },
  msg() {
    const th = S.th.find(t => t.id === U.th);
    if (th) { th.un = 0; return `<button class="back" data-a="th:">Back to messages</button><h1>${esc(th.name)}</h1>${th.m.map(m => `<div class="bub ${m.me ? 'me' : ''}">${m.x}</div>`).join('')}${th.ask ? `<div style="margin-top:20px">${th.ask.c.map((c, i) => btn('reply:' + i, c.l, 'w' + (i ? ' o' : ''))).join('')}${bar(th.ask.exp, th.ask.from)}</div>` : ''}`; }
    return `<h1>Messages</h1>${[...S.th].sort((a, b) => b.t - a.t).map(t => `<button class="row" data-a="th:${t.id}"><div class="g"><h3>${esc(t.name)} ${t.ask ? '<span class="tag">Waiting on you</span>' : t.un ? '<span class="tag g">New</span>' : ''}</h3><p>${t.m[t.m.length - 1].x}</p></div></button>`).join('')}`;
  },
  bank() {
    const i = cardLv(), c = CARDS[i], n = CARDS[i + 1], col = [['#6b5f3e', '#fff'], ['#b9bcb8', '#111'], ['#d0a83a', '#111'], ['#dfe5e6', '#111'], ['#0c0b08', '#fff']][i], g = [50, 100, 250, 1000, 5000, 20000].filter(v => v <= L().gift).slice(-4);
    return `<h1>Bank</h1><div class="card" style="--c1:${col[0]};--c2:${col[1]}"><div><h2 style="margin:0">Hamza Express</h2><span>${c.n}</span></div><div><span>Clean money</span><span class="big">${money(S.clean)}</span></div></div>
    <p class="lead">${S.cardLock > S.t ? `<span class="tag b">Frozen for ${left(S.cardLock)}</span> ` : ''}Up to ${money(c.lim)} per payment. Using it is instant, and it’s the first place police look.${n ? ` ${n.n} card after washing ${money(n.need)} in total.` : ''}</p>
    <h2>Gift cards</h2><p class="lead">${money(S.gift)} loaded, up to ${money(L().gift)}. Costs 10% extra in dirty cash. Hardly any Heat.</p><div class="bts">${g.map(v => btn('gift:' + v, 'Buy ' + money(v), 'y' + (S.dirty < v * 1.1 ? ' dim' : ''))).join('')}</div>
    <h2>Fake accounts</h2><p class="lead">No fee and big limits, up to ${money(L().acct)} each. Every payment exposes them more. If one gets frozen, the money’s gone.</p>
    ${S.acc.map(a => `<div class="row"><div class="g"><h3>${a.n}, ${money(a.bal)}</h3><p>${pct(a.risk)} exposed</p><div class="bar"><i style="width:${pct(a.risk)};background:${a.risk > .4 ? 'var(--red)' : 'var(--ink)'}"></i></div><div class="bts">${btn('load:' + a.id + ':0.5', 'Load half your cash')}${btn('load:' + a.id + ':1', 'Load all')}${btn('drain:' + a.id, 'Empty and close', 'o')}</div></div></div>`).join('')}
    <div class="bts">${btn('openAcc', 'Open an account', S.ids.length ? '' : 'dim')}${btn('buyId', 'Buy a fake ID, ' + money(L().id), 'o')}</div><p class="lead" style="margin-top:8px">${S.ids.length ? S.ids.map(x => x.n + ' (used ' + x.uses + ' of 3)').join(', ') + '. Reusing an ID makes new accounts riskier.' : 'You need a fake ID to open one.'}</p>
    <h2>Clean money history</h2>${S.tx.slice(0, 10).map(t => `<div class="row"><div class="g">${esc(t.x)}</div><div class="r"><b class="${t.v > 0 ? 'up' : ''}">${t.v > 0 ? '+' : ''}${money(t.v)}</b></div></div>`).join('') || '<p class="lead">Nothing yet.</p>'}
    <h2>Disappear</h2><p class="lead">End the game and walk away with your clean money as your score.${S.best ? ' Your best is ' + money(S.best) + '.' : ''}</p>${btn('askVanish', 'Disappear with ' + money(S.clean), 'red w')}`;
  },
  wash() {
    const f = front(), n = FRONTS[S.front + 1], m = Math.min(S.dirty, f.cap);
    return `<h1>Laundry</h1><p class="lead">Sales pay you dirty cash. Upgrades, crew and new areas only take clean money.</p>
    <div class="dark"><p>Dirty cash</p><div class="big">${money(S.dirty)}</div></div><h2>${f.n}</h2><p class="lead">Takes up to ${money(f.cap)} a load, ${f.t} seconds, and keeps ${pct(cut())}.</p>
    ${S.wash ? `<div class="row"><div class="g"><h3>Washing ${money(S.wash.v)}</h3><p>${money(S.wash.v * (1 - cut()))} clean in ${left(S.wash.end)}</p>${bar(S.wash.from, S.wash.end)}</div></div>` : `<div class="bts">${btn('wash:0.5', 'Wash ' + money(Math.min(S.dirty / 2, f.cap)), 'o')}${btn('wash:1', 'Wash ' + money(m), 'y')}</div><p class="lead" style="margin-top:8px">Keep some dirty cash for gift cards and wages.</p>`}
    ${has('acct') ? `<h2>Accountant</h2><div class="row"><div class="g"><p>Washes everything above this amount.</p></div><div class="step"><button data-a="keep:-1" aria-label="Keep less">−</button><b>${money(S.keep)}</b><button data-a="keep:1" aria-label="Keep more">+</button></div></div>` : ''}
    ${n ? `<h2>Next front</h2><div class="row"><div class="g"><h3>${n.n}</h3><p>${money(n.cap)} a load, keeps ${pct(n.cut)}.</p></div>${btn('upFront', money(n.cost) + ' clean', S.clean < n.cost ? 'dim' : '')}</div>` : ''}`;
  },
  crew() {
    if (S.lvl < 2) return `<h1>Crew</h1><p class="lead">Nobody will work for you yet. Grow to City in the World app first.</p>${btn('open:world', 'Open World', 'w')}`;
    return `<h1>Crew</h1><p class="lead">Wages come out of your dirty cash every day. Unhappy crew steal, or talk.</p>${Object.entries(ROLES).map(([r, o]) => { const c = has(r); return `<div class="row"><div class="g"><h3>${c ? c.n + ', ' + o.n.toLowerCase() : o.n}</h3><p>${o.d}</p><p>${money(wage(r))} a day${c ? `. Loyalty ${Math.round(c.loy)}` : ''}</p>${c ? `<div class="bar"><i style="width:${c.loy}%;background:${c.loy < 35 ? 'var(--red)' : 'var(--good)'}"></i></div><div class="bts">${btn('bonus:' + r, 'Give a bonus')}${btn('fire:' + r, 'Fire', 'o')}</div>` : ''}</div>${c ? '' : btn('hire:' + r, 'Hire, ' + money(hireCost(r)), S.clean < hireCost(r) ? 'dim' : '')}</div>`; }).join('')}<p class="lead" style="margin-top:12px">Hiring takes clean money. You have ${money(S.clean)}.</p>`;
  },
  world() {
    const n = LV[S.lvl + 1], g = REGIONS.find(r => r.id === U.reg), hx = mx(151), hy = my(-33.8);
    const map = `<div class="map"><svg viewBox="0 0 388 190" role="img" aria-label="World map">${MAP.map((r, y) => [...r].map((c, x) => c === '#' ? `<circle cx="${x * 6 + 4}" cy="${y * 7 + 5}" r="1.900" fill="#8d8160"/>` : '').join('')).join('')}
      ${S.exp.map(e => { const t = REGIONS.find(r => r.id === e.r), x = mx(t.lon), y = my(t.lat), cx = (hx + x) / 2, cy = Math.min(hy, y) - 26; return `<path d="M${hx} ${hy}Q${cx} ${cy} ${x} ${y}" fill="none" stroke="#ffd000" stroke-width="1" stroke-dasharray="3 3"/><circle r="4" fill="#ffd000" data-fly="${e.from},${e.end},${hx},${hy},${cx},${cy},${x},${y}"/>`; }).join('')}
      ${REGIONS.map(r => { const c = S.reg[r.id], x = mx(r.lon), y = my(r.lat); return `<g data-a="reg:${r.id}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="18" fill="transparent"/><circle cx="${x}" cy="${y}" r="9" fill="${c >= 100 ? '#ffd000' : '#352e1d'}" stroke="${c === undefined ? '#d9d3bf' : '#ffd000'}" stroke-width="2"/>${c > 0 && c < 100 ? `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#ffd000" stroke-width="5" stroke-dasharray="${c * .377} 40" transform="rotate(-90 ${x} ${y})"/>` : ''}${U.reg === r.id && S.lvl > 3 ? `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#fff" stroke-width="2"/>` : ''}</g>`; }).join('')}
      <circle cx="${hx}" cy="${hy}" r="4" fill="#fff"/></svg></div>`;
    return `<h1>World</h1><p class="lead">You’re at ${L().n} level. ${L().d}</p>${map}
    ${n ? `<div class="dark"><h2 style="margin:0">Next: ${n.n}</h2><p>${n.d} Bigger limits everywhere.</p><p style="margin-top:8px">Sales: ${money(Math.min(S.earned, n.need))} of ${money(n.need)}</p><div class="bar" style="background:#6b6146"><i style="width:${Math.min(100, S.earned / n.need * 100)}%;background:var(--warn)"></i></div>${btn('grow', canGrow() ? `Grow for ${money(n.fee)} clean` : `Costs ${money(n.fee)} clean when you’re ready`, 'y w ' + (canGrow() && S.clean >= n.fee ? '' : 'dim'))}</div>` : `<p class="lead">Fill all six regions to control the whole trade.</p><div class="chips">${REGIONS.map(r => `<button class="${U.reg === r.id ? 'on' : ''}" data-a="reg:${r.id}">${r.n}${S.reg[r.id] === undefined ? '' : ' ' + Math.floor(S.reg[r.id]) + '%'}</button>`).join('')}</div>
      <h2>${g.n}</h2><p class="lead">Pays ${pct(g.mult)} of street price. Wants ${g.like.map(k => KIND[k] || low(k)).join(' and ')} most. Border security is ${g.border > .18 ? 'tight' : g.border > .1 ? 'average' : 'loose'}.</p>${S.reg[g.id] === undefined ? btn('openReg:' + g.id, `Open ${g.n} for ${money(regCost())} clean`, 'w ' + (S.clean < regCost() ? 'dim' : '')) : btn('exp:' + g.id, 'Send a shipment', 'y w')}`}
    ${S.exp.length ? `<h2>In transit</h2>${S.exp.map(e => `<div class="row"><div class="g"><h3>${qn(e.n, e.p)} to ${REGIONS.find(r => r.id === e.r).n}</h3><p>${left(e.end)}, ${pct(e.risk)} risk</p>${bar(e.from, e.end)}</div><div class="r"><b>${money(e.v)}</b></div></div>`).join('')}` : ''}`;
  },
  set() {
    return `<h1>Settings</h1><div class="row"><div class="g"><h3>Sound</h3></div>${btn('mute', S.mute ? 'Turn on' : 'Turn off', 'o')}</div>
    <h2>How to play</h2><p>1. Buy gift cards in Bank with your dirty cash.</p><p>2. Order stock from Suppliers.</p><p>3. List it in My Store and send the orders.</p><p>4. Wash your cash in the Laundry, then spend clean money on upgrades.</p><p>5. Watch the Heat panel. If it climbs, lay low until it cools.</p>
    <h2>This run</h2><p class="lead">${dow()}, day ${day()}. ${S.sold.toLocaleString('en-AU')} units sold for ${money(S.earned)}. Run ${S.runs}. Best escape ${money(S.best)}.</p>
    <h2>Start over</h2>${btn('askReset', 'Start a new game', 'red w')}<p class="lead" style="margin-top:20px">Burner is fiction. The money, people and methods are made up.</p>`;
  }
};

/* ---------- sheets ---------- */
function sheetHTML() {
  const s = U.sheet; if (!s) return ''; const close = btn('close', 'Close', 'o w');
  const pays = (amt, a) => payOptions(amt).map(o => `<button class="pay ${o.no ? 'no' : ''}" data-a="${a}:${o.id}"><div class="g"><b>${o.n}</b><p>${o.no || o.sub}</p></div><span class="tag ${o.heat > 4 ? 'b' : ''}">${o.heat < 1 ? 'Barely any' : '+' + Math.round(o.heat)} Heat</span></button>`).join('');
  if (s.k === 'deal') { const d = S.deal; if (!d) return `<h1>The deal is gone</h1><p class="lead">There’s always another one.</p>${close}`; return `<h1>${qn(d.n, d.p)} for ${money(d.v)}</h1><p class="lead">${d.from} needs it gone. ${left(d.end)} left. Quality ${pct(d.q)}.</p>${bar(d.end, d.st)}<h2>Pay with</h2>${pays(d.v, 'payDeal')}${close}`; }
  if (s.k === 'sup') {
    const x = sup(s.id); if (!x) return `<h1>Account deleted</h1><p class="lead">This supplier is gone.</p>${close}`; const ps = Object.keys(x.ps).filter(p => P[p].lvl <= S.lvl); if (!ps.includes(s.p)) s.p = ps[0]; s.n = clamp(s.n, Math.min(1, x.ps[s.p]), x.ps[s.p]);
    const u = price(x, s.p), amt = Math.ceil(u * s.n), busy = x.wait > S.t;
    return `<h1>${esc(x.n)}</h1><p class="lead">${x.z}, about ${ZT[x.z]} seconds. ${x.stars} stars from ${x.count} buyers. Account is ${x.age} days old.</p>${x.revs.map(r => `<p>“${r}”</p>`).join('')}
    ${x.known ? `<p style="margin-top:8px"><span class="tag ${x.type === 'ok' ? 'g' : 'b'}">${x.type === 'ok' ? 'Checked: quality ' + pct(x.q) : x.type === 'scam' ? 'Checked: nothing ever arrived' : x.type === 'fake' ? 'Checked: knock-offs' : 'Checked: something is off'}</span></p>` : ''}
    <div class="bts">${x.known ? '' : btn('sample:' + x.id, 'Test a sample', 'o')}${busy ? `<button class="btn o dim">Haggle again in ${left(x.wait)}</button>` : [.05, .1, .2].map(v => btn('hag:' + x.id + ':' + v, 'Ask ' + pct(v) + ' off', 'o')).join('')}</div>
    <div style="display:flex;gap:14px;align-items:center;margin-top:14px">${pack(s.p, 1)}<div><h3>${P[s.p].n}</h3><p class="lead">${P[s.p].d}</p></div></div><div class="chips">${ps.map(p => `<button class="${p === s.p ? 'on' : ''}" data-a="sp:${p}">${P[p].n}, ${money(Math.ceil(price(x, p)))}</button>`).join('')}</div>
    <div class="row"><div class="g"><h3>${money(amt)}</h3><p>${x.ps[s.p]} available${x.off ? ', ' + pct(x.off) + ' off' : ''}</p></div><div class="step"><button data-a="qty:-1" aria-label="Less">−</button><b>${s.n}</b><button data-a="qty:1" aria-label="More">+</button></div></div>
    <div class="chips">${[5, 10, 25, 50, 100].filter(v => v <= x.ps[s.p]).map(v => `<button class="${s.n === v ? 'on' : ''}" data-a="qset:${v}">${v}</button>`).join('')}<button data-a="qset:${x.ps[s.p]}">All ${x.ps[s.p]}</button></div>
    <h2>Pay with</h2>${pays(amt, 'payBuy')}${close}`;
  }
  if (s.k === 'exp') {
    const g = REGIONS.find(r => r.id === s.id), ps = own().filter(p => S.stock[p.id].n > 0); if (!ps.length) return `<h1>Nothing to send</h1><p class="lead">Buy some stock first.</p>${close}`; if (!ps.some(p => p.id === s.p)) { s.p = ps[0].id; s.f = 1; }
    const n = Math.max(1, Math.floor(S.stock[s.p].n * s.f));
    return `<h1>Ship to ${g.n}</h1><div class="chips">${ps.map(p => `<button class="${p.id === s.p ? 'on' : ''}" data-a="sp:${p.id}">${p.n}, ${S.stock[p.id].n}</button>`).join('')}</div><div class="chips">${[[.25, 'A quarter'], [.5, 'Half'], [1, 'All']].map(([f, x]) => `<button class="${s.f === f ? 'on' : ''}" data-a="frac:${f}">${x}</button>`).join('')}</div><p>${qn(n, s.p)}. Pick a route:</p>
    ${Object.entries(ROUTES).map(([k, r]) => { const q = expQuote(g.id, s.p, n, k); return `<button class="pay ${S.dirty < q.cost ? 'no' : ''}" data-a="send:${k}:${n}"><div class="g"><b>${r.n}, ${q.t} seconds</b><p>Costs ${money(q.cost)}, pays ${money(q.v)}</p></div><span class="tag ${q.risk > .25 ? 'b' : ''}">${pct(q.risk)} risk</span></button>`; }).join('')}${close}`;
  }
  if (s.k === 'vanish') return `<h1>Disappear for good?</h1><p>You’ll finish with ${money(S.clean)}. Dirty cash and stock stay behind.</p>${btn('vanish', 'Disappear', 'red w')}${btn('close', 'Keep going', 'o w')}`;
  if (s.k === 'reset') return `<h1>Start a new game?</h1><p>This wipes your current business. Your best score stays.</p>${btn('reset', 'Start a new game', 'red w')}${btn('close', 'Keep playing', 'o w')}`;
}
function overHTML() {
  if (!S || U.intro) return `<h1>Burner</h1><div class="box"><p><b>Warning:</b> tobacco, vapes and drugs are banned in every country. You’re about to sell them anyway.</p></div><p>You’ve got $200, a burner phone and an online store with no customers. Don’t get caught.</p><label for="nm">Name your store</label><input id="nm" maxlength="18" autocomplete="off" placeholder="Black Stock" value="${esc(U.nm || '')}">${btn('start', 'Open the store', 'y w')}`;
  if (S.over) {
    const [h, x] = { bust: ['Busted', 'They had everything: names, orders, payments. ' + (S.crew.length ? S.crew.map(c => c.n).join(' and ') + ' got arrested too.' : 'You were the only name on the list.')], vanish: ['You got out', 'New name, new city, no goodbyes. Most people never stop in time.'], king: ['Kingpin', 'All six regions run through you. Now the whole world knows your store.'] }[S.over];
    return `<h1>${h}</h1><p>${x}</p><div class="box"><p>Lasted ${day()} days</p><p>Sold ${S.sold.toLocaleString('en-AU')} units for ${money(S.earned)}</p><p>Clean money ${S.over === 'bust' ? 'seized' : money(S.clean)}</p><p>Best escape ${money(S.best)}</p></div>${S.over === 'king' ? btn('cont', 'Keep playing', 'y w') : ''}${btn('again', 'Start a new run' + (S.runs < 6 ? ' with a bit more cash' : ''), S.over === 'king' ? 'w' : 'y w')}`;
  }
  if (S.raid) return `<h1>Raid</h1><p>They’re outside. You have ${left(S.raid.end)}.</p>${bar(S.raid.end, S.raid.from)}${btn('raid:run', 'Ditch the stock and run', 'w')}<p>You lose all stock and 30% of your cash.</p>${has('lawyer') ? btn('raid:law', 'Call the lawyer, ' + money(lawCost()) + ' clean', 'w') + '<p>You keep everything else.</p>' : ''}${btn('raid:stay', 'Stay and hope', 'w')}<p>One in three chance. Otherwise it’s over.</p>`;
  return '';
}

/* ---------- drawing ---------- */
let down = 0, last = {}, dirty = true;
function put(el, h) { if (last[el.id] === h) return false; last[el.id] = h; el.innerHTML = h; return true; }
function draw() {
  if (down) return; dirty = false; const ov = $('#over'), sh = $('#sheet'), o = overHTML(), raid = !!(S && S.raid && !S.over);
  ov.hidden = !o; ov.className = raid ? 'raid' : ''; if (!U.intro || !last.over) put(ov, o ? `<div class="in">${o}</div>` : '');
  if (S) {
    put($('#status'), `<b>${money(S.dirty)}</b><span>dirty</span><b>${money(S.clean)}</b><span>clean</span><span class="t ${['', 'n', 'n', 'h', 'h'][stage()]}">Heat ${Math.round(S.heat)}</span>`);
    const sc = $('#screen'), key = (U.app || 'home') + (U.th || ''), h = U.app ? `<div class="app">${V[U.app]()}</div>` : V.home(), top = key === last.key ? sc.scrollTop : 0;
    if (put(sc, h) || key !== last.key) sc.scrollTop = U.th && key !== last.key ? 1e6 : top; last.key = key;
    const x = sheetHTML(), was = sh.firstChild ? sh.firstChild.scrollTop : 0; sh.hidden = !x; if (put(sh, x ? `<div class="in" role="dialog">${x}</div>` : '') && x) sh.firstChild.scrollTop = was;
  }
  live();
}
function live() {
  if (!S) return;
  for (const e of document.querySelectorAll('[data-bar]')) { const [a, b] = e.dataset.bar.split(',').map(Number); e.style.transform = `scaleX(${clamp((S.t - a) / (b - a), 0, 1)})`; }
  for (const e of document.querySelectorAll('[data-left]')) { const v = Math.max(0, Math.ceil(+e.dataset.left - S.t)) + 's'; if (e.textContent !== v) e.textContent = v; }
  for (const e of document.querySelectorAll('[data-fly]')) { const [a, b, x0, y0, cx, cy, x1, y1] = e.dataset.fly.split(',').map(Number), t = clamp((S.t - a) / (b - a), 0, 1), u = 1 - t; e.setAttribute('cx', u * u * x0 + 2 * u * t * cx + t * t * x1); e.setAttribute('cy', u * u * y0 + 2 * u * t * cy + t * t * y1); }
}
addEventListener('pointerdown', () => { down = 1; }, true);
for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => { down = 0; }, 40), true);

/* ---------- actions ---------- */
let tt; const toast = x => { const e = $('#toast'); e.textContent = x; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); };
const KEEPS = [0, 200, 500, 2000, 10000, 50000, 200000, 1000000];
const A = {
  home() { if (U.app === 'msg' && U.th) U.th = null; else U.app = null; U.sheet = null; }, open(k) { U.app = k; U.th = null; }, prod(p) { U.prod = p; }, close() { U.sheet = null; }, deal() { U.sheet = { k: 'deal' }; },
  s(id) { U.sheet = { k: 'sup', id: +id, p: U.prod, n: 5 }; }, sp(p) { U.sheet.p = p; }, qty(d) { U.sheet.n += +d; }, qset(v) { U.sheet.n = +v; }, frac(f) { U.sheet.f = +f; },
  payBuy(m) { const x = U.sheet; if (buy(x.id, x.p, x.n, m)) { U.sheet = null; toast('Ordered. It’s on the way.'); } }, payDeal(m) { const d = S.deal; if (d && buy(null, d.p, d.n, m, d)) { S.deal = null; U.sheet = null; toast('Got it. Ten seconds away.'); } },
  sample(i) { sample(+i); }, hag(i, v) { haggle(+i, +v); }, list: toggleList, price(p, d) { setPrice(p, +d); }, upPhone, ship(i) { if (ship(+i)) hooks.sfx('ok'); }, block(i) { block(+i); }, shipAll, bin: binStock,
  th(id) { U.th = id || null; }, reply(i) { reply(U.th, +i); }, gift(v) { buyGift(+v); }, buyId, openAcc, load(i, f) { loadAcc(i, S.dirty * +f); }, drain: drainAcc, askVanish() { U.sheet = { k: 'vanish' }; }, vanish() { U.sheet = null; vanish(); },
  wash(f) { wash(+f === 1 ? S.dirty : S.dirty / 2); }, keep(d) { S.keep = KEEPS[clamp(KEEPS.indexOf(S.keep) + +d, 0, KEEPS.length - 1)]; }, upFront, hire, fire, bonus, grow() { if (grow()) toast('You’re now at ' + L().n + ' level.'); else if (!canGrow()) toast('Sell more first.'); },
  reg(r) { if (S.lvl > 3) U.reg = r; else toast('Exports open at Worldwide level.'); }, openReg, exp(r) { U.sheet = { k: 'exp', id: r, f: 1 }; }, send(k, n) { if (sendExp(U.sheet.id, U.sheet.p, +n, k)) { U.sheet = null; toast('It’s moving.'); } },
  toggleOpen() { S.open = !S.open; toast(S.open ? 'You’re open again.' : 'Laying low. Heat drops much faster now.'); }, mute() { S.mute = !S.mute; }, askReset() { U.sheet = { k: 'reset' }; }, reset() { U.sheet = null; A.again(); },
  again() { S.best = Math.max(S.best, 0); newRun(S); Object.assign(U, { app: null, th: null, sheet: null, prod: 'all' }); save(); }, cont() { S.over = null; S.run = true; }, raid: raidAct,
  start() { const n = ($('#nm').value || '').trim(); U.intro = false; newRun(null, n || 'Black Stock'); save(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; audio(); down = 0; const [a, ...r] = b.dataset.a.split(':'); if (a !== 'start' && !S) return; A[a](...r); draw(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { U.sheet = null; draw(); } if (e.key === 'Enter' && e.target.id === 'nm') { A.start(); draw(); } });

/* ---------- banners and sound ---------- */
hooks.toast = toast; hooks.over = () => { U.sheet = null; save(); };
hooks.note = (t, x, to) => {
  if (!S || U.intro) return; if (U.app === 'msg' && U.th === to) return; const e = document.createElement('button'); e.className = 'ban'; e.innerHTML = `<b>${esc(t)}</b><span>${esc(x)}</span>`;
  e.onclick = () => { e.remove(); if (to === 'deal') U.sheet = { k: 'deal' }; else if (to === 'home') { U.app = null; U.sheet = null; } else { U.sheet = null; if (V[to]) { U.app = to; U.th = null; } else { U.app = 'msg'; U.th = to; } } draw(); };
  const w = $('#banners'); w.append(e); while (w.children.length > 1) w.firstChild.remove(); setTimeout(() => e.remove(), to === 'deal' ? 7000 : 4200);
};
let AC; function audio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { } }
const SND = { tap: [[420, .04]], ok: [[520, .06], [700, .08]], cash: [[880, .05], [1175, .1]], order: [[660, .05]], msg: [[600, .06], [600, .06]], bad: [[220, .14], [160, .2]], win: [[523, .09], [659, .09], [784, .18]], deal: [[740, .07], [740, .07], [988, .12]], raid: [[600, .2], [450, .2], [600, .2], [450, .3]] };
hooks.sfx = k => { if (!AC || !S || S.mute || !SND[k]) return; let t = AC.currentTime; for (const [f, d] of SND[k]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = k === 'bad' || k === 'raid' ? 'square' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); t += d; } };

/* ---------- save and run ---------- */
function save() { try { if (S) localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
function load() { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 1) { S = x; upgradeSave(); } } catch (e) { } }
load(); U.intro = !S; draw();
let prev = performance.now(), acc = 0, dr = 0, sv = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(1, (now - prev) / 1000); prev = now;
  if (S && !U.intro && !document.hidden) { acc += dt; while (acc >= .1) { tick(.1); acc -= .1; } dr += dt; sv += dt; if (dr > .3) { dr = 0; draw(); } else live(); if (sv > 5) { sv = 0; save(); } }
}
requestAnimationFrame(frame);
document.addEventListener('visibilitychange', () => { prev = performance.now(); if (document.hidden) save(); }); addEventListener('pagehide', save);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
