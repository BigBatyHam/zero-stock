'use strict';
/* Burner: every app and screen. The rules live in sim.js, the pictures in art.js. */
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const U = { app: null, th: null, sheet: null, prod: 'all', reg: 'asia', tab: 'card', f: 1, d: 0, c: 0 };
const pct = n => Math.round(n * 100) + '%', KIND = { cig: 'ciggies', vape: 'vapes' };
const short = n => n >= 1e6 ? '$' + (n / 1e6).toFixed(2) + 'M' : n >= 1e5 ? '$' + (n / 1e3).toFixed(0) + 'k' : money(n);
const APPS = { sup: 'Suppliers', store: 'My Store', feed: 'Trends', crew: 'Crew', world: 'World', set: 'Settings' }, DOCK = { orders: 'Orders', msg: 'Messages', bank: 'Bank', wash: 'Laundry' };
const GOTO = ['bank', 'sup', 'store', 'orders', 'orders', 'wash', 'store', 'world', 'crew', 'bank', 'store', 'world', 'feed', 'store', 'world', 'world', 'world', 'world'];
const TINT = { cig: '#ff5a4a', cig2: '#6ea6f5', cig3: '#e07a56', vape: '#27b8b4', vape2: '#9a58e6', vape3: '#ff86a6', weed: '#5aa367', mush: '#c08a54', mdma: '#d978a8', coke: '#a9b7b7', meth: '#74b8d2' };
const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const bar = (a, b) => `<div class="bar"><i data-bar="${a},${b}"></i></div>`, left = e => `<span data-left="${e}"></span>`;
const fill = (v, c = '') => `<div class="track"><i style="width:${clamp(v, 0, 100).toFixed(1)}%${c ? ';background:' + c : ''}"></i></div>`;
const btn = (a, x, c = '') => `<button class="btn ${c}" data-a="${a}">${x}</button>`;
const hd = (t, p, x = '', a = 'home') => `<header class="hd"><button class="bk" data-a="${a}" aria-label="Back">${CHEV}</button><div class="g"><h1>${t}</h1>${p ? `<p>${p}</p>` : ''}</div>${x}</header>`;
const demTx = p => { const d = demand(p), t = S.tr[p], up = t.to > t.v + .1, dn = t.to < t.v - .1; return `<span class="dem ${up ? 'up' : dn ? 'dn' : ''}">${d > 1.3 ? 'High' : d < .75 ? 'Low' : 'Normal'} demand${up ? ', rising' : dn ? ', falling' : ''}</span>`; };
const own = () => PRODUCTS.filter(p => p.lvl <= S.lvl), listDot = '<span class="dot"></span>';
const badge = k => ({ msg: () => S.th.reduce((a, t) => a + (t.un ? 1 : 0), 0), orders: () => S.orders.length, wash: () => !S.wash && S.dirty > 150 && !has('acct') ? '!' : 0, world: () => canGrow() && S.clean >= LV[S.lvl + 1].fee ? '!' : 0, sup: () => S.deal ? '!' : 0 }[k] || (() => 0))();
const ring = (v, r, c, w = 5) => { const k = 2 * Math.PI * r; return `<circle cx="50" cy="50" r="${r}" fill="none" stroke="#ffffff22" stroke-width="${w}"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${(k * clamp(v, 0, 1)).toFixed(1)} ${k.toFixed(1)}"/>`; };
const heatCol = h => h < 25 ? '#82ebc2' : h < 45 ? '#ffc069' : h < 65 ? '#ff9552' : '#ff5546';
const dealBox = () => { const d = S.deal; return d ? `<button class="deal" data-k="deal" data-a="deal">${pack(d.p)}<div class="g"><h3>Hot deal: ${qn(d.n, d.p)}</h3><p>${money(d.v)}, about half price</p>${bar(d.end, d.st)}</div><span class="num">${left(d.end)}</span></button>` : ''; };
const reads = p => { const h = [...S.hist.map(x => x[p]).filter(v => v !== undefined), demand(p)]; return h.length < 2 ? [h[0], h[0]] : h; };
const area = (p, c) => { const h = reads(p), W = 96, H = 46, pt = h.map((v, i) => `${(i * W / (h.length - 1)).toFixed(1)} ${(H - 4 - clamp(v / 2.6, 0, 1) * (H - 10)).toFixed(1)}`); return `<svg width="96" height="46" viewBox="0 0 96 46" style="flex:none" aria-hidden="true"><path d="M0 46L${pt.join('L')}L96 46z" fill="${c}" opacity=".22"/><path d="M${pt.join('L')}" fill="none" stroke="${c}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/></svg>`; };

/* ---------- little pictures that move ---------- */
const HOME = [180, 96], spot = o => { const h = hash('o' + o.id); return [24 + h % 312, 20 + (h >>> 9) % 142]; };
const leg = (a, b) => `M${a[0]} ${a[1]}H${b[0]}V${b[1]}`;
const CITY = (() => { const r = rng(12); let s = ''; for (let x = -10; x < 370; x += 34) for (let y = -8; y < 190; y += 27) if (r() > .12) s += `<rect x="${x + 3}" y="${y + 3}" width="${28 - (r() * 3 | 0)}" height="21" rx="3" fill="${r() < .12 ? '#1c4a3c' : r() < .5 ? '#16343a' : '#1a3d43'}"/>`; return s + '<path d="M-10 168C70 150 90 196 170 176S290 130 370 150v40H-10z" fill="#0f4c5c"/><path d="M0 78h360M247 0v160" stroke="#2c5a60" stroke-width="5"/>'; })();
function deliveryMap() {
  const pins = S.orders.map(o => { const [x, y] = spot(o); return `<g data-k="p${o.id}"><circle cx="${x}" cy="${y}" r="9" fill="${TINT[o.p]}" opacity=".3"/><circle cx="${x}" cy="${y}" r="4.500" fill="${TINT[o.p]}" stroke="#fff" stroke-width="1.500"/></g>`; }).join('');
  const go = [...S.out.map(o => [HOME, spot(o), o, '#ffc069']), ...S.inn.map(o => [[(hash(o.id) % 2) * 360, 20 + hash('i' + o.id) % 60], HOME, o, '#6be3ea'])];
  return `<svg class="dmap" viewBox="0 0 360 184" role="img" aria-label="Live map of your deliveries">${CITY}${go.map(([a, b, o, c]) => `<g data-k="r${o.id}"><path d="${leg(a, b)}" fill="none" stroke="${c}" stroke-opacity=".5" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/><g data-run="${o.from},${o.end},${a},${b}"><circle r="10" fill="${c}" opacity=".25"/><circle r="5.500" fill="${c}" stroke="#0a1719" stroke-width="2"/></g></g>`).join('')}${pins}<circle cx="180" cy="96" r="15" fill="#fff" opacity=".16"/><circle cx="180" cy="96" r="8.500" fill="#fff"/><path d="M176 96.500l4-4 4 4v4h-8z" fill="#0a1719"/></svg>`;
}
const MAPD = MAP.map((r, y) => [...r].map((c, x) => c === '#' ? `M${x * 6 + 4} ${y * 7 + 5}h0` : '').join('')).join('');
function worldMap() {
  const hx = mx(151), hy = my(-33.8);
  return `<svg class="wmap" viewBox="0 0 388 194" role="img" aria-label="World map"><defs><radialGradient id="wg"><stop stop-color="#73e2bf" stop-opacity=".75"/><stop offset="1" stop-color="#73e2bf" stop-opacity="0"/></radialGradient></defs>${REGIONS.map(r => S.reg[r.id] === undefined ? '' : `<circle cx="${mx(r.lon)}" cy="${my(r.lat)}" r="${34 + S.reg[r.id] * .26}" fill="url(#wg)" opacity="${.35 + S.reg[r.id] / 170}"/>`).join('')}<path d="${MAPD}" stroke="#47777a" stroke-width="4" stroke-linecap="round"/>
  ${S.exp.map(e => { const t = REGIONS.find(r => r.id === e.r), x = mx(t.lon), y = my(t.lat), cx = (hx + x) / 2, cy = Math.min(hy, y) - 30; return `<g data-k="e${e.id}"><path d="M${hx} ${hy}Q${cx} ${cy} ${x} ${y}" fill="none" stroke="#ffc069" stroke-opacity=".6" stroke-width="1.500" stroke-dasharray="1 5" stroke-linecap="round"/><g data-fly="${e.from},${e.end},${hx},${hy},${cx},${cy},${x},${y}"><circle r="8" fill="#ffc069" opacity=".3"/><circle r="4" fill="#ffc069"/></g></g>`; }).join('')}
  ${REGIONS.map(r => { const c = S.reg[r.id], x = mx(r.lon), y = my(r.lat), on = c !== undefined, k = 2 * Math.PI * 9; return `<g data-a="reg:${r.id}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="20" fill="transparent"/>${U.reg === r.id && S.lvl > 3 ? `<circle cx="${x}" cy="${y}" r="14.500" fill="none" stroke="#fff" stroke-width="2"/>` : ''}<circle cx="${x}" cy="${y}" r="9" fill="${c >= 100 ? '#ffc069' : '#0a1719'}" stroke="${on ? '#2f5a5c' : '#8fa9a8'}" stroke-width="3"/>${on ? `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#ffc069" stroke-width="3" stroke-dasharray="${(k * c / 100).toFixed(1)} 99" transform="rotate(-90 ${x} ${y})"/>` : `<path d="M${x - 2.500} ${y - .5}v-1.500a2.500 2.500 0 015 0v1.500M${x - 3.500} ${y - .5}h7v5h-7z" fill="#8fa9a8" stroke="none"/>`}</g>`; }).join('')}<circle cx="${hx}" cy="${hy}" r="7" fill="#fff" opacity=".25"/><circle cx="${hx}" cy="${hy}" r="3.500" fill="#fff"/></svg>`;
}
function machine() {
  const w = S.wash, k = 2 * Math.PI * 62;
  return `<svg class="mach" viewBox="0 0 240 258" aria-hidden="true"><defs><linearGradient id="mb" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fdfdfb"/><stop offset="1" stop-color="#aebfc4"/></linearGradient><radialGradient id="dr"><stop stop-color="#123a63"/><stop offset="1" stop-color="#061a30"/></radialGradient><clipPath id="dc"><circle cx="120" cy="152" r="54"/></clipPath></defs>
  <rect x="14" y="8" width="212" height="238" rx="22" fill="url(#mb)"/><path d="M28 246h22v8H28zM190 246h22v8h-22z" fill="#5f7478"/><path d="M14 58h212" stroke="#8fa3a8" stroke-width="1.500"/><circle cx="46" cy="34" r="13" fill="#dfe7e8" stroke="#8fa3a8"/><path d="M46 34l${w ? '6-7' : '0-9'}" stroke="#1f6fd0" stroke-width="3" stroke-linecap="round"/><rect x="142" y="21" width="68" height="27" rx="6" fill="#06141c"/><text x="176" y="40.500" text-anchor="middle" font-size="17" font-weight="700" fill="#90ccff" ${w ? `data-left="${w.end}"` : ''}>${w ? '' : 'Ready'}</text><circle cx="78" cy="34" r="5" fill="${w ? '#82ebc2' : '#b7c5c8'}"/><circle cx="96" cy="34" r="5" fill="#b7c5c8"/>
  <circle cx="120" cy="152" r="78" fill="#d3dcde"/><circle cx="120" cy="152" r="70" fill="#8fa3a8"/><circle cx="120" cy="152" r="62" fill="none" stroke="#5f7478" stroke-width="10"/>${w ? `<circle cx="120" cy="152" r="62" fill="none" stroke="#90ccff" stroke-width="10" stroke-linecap="round" transform="rotate(-90 120 152)" data-ring="${w.from},${w.end},${k.toFixed(1)}"/>` : ''}<circle cx="120" cy="152" r="54" fill="url(#dr)"/>
  <g clip-path="url(#dc)">${w ? `<g data-spin="1">${[0, 60, 120, 180, 240, 300].map((a, i) => `<g transform="rotate(${a} 120 152) translate(${104 - i % 2 * 6} ${112 + i % 3 * 5}) rotate(${i * 31})"><rect width="33" height="17" rx="2" fill="${i % 2 ? '#ffc069' : '#f7a94a'}"/><circle cx="16.500" cy="8.500" r="4.500" fill="#fff" opacity=".6"/></g>`).join('')}</g><path d="M60 170q15-10 30 0t30 0 30 0 30 0v50H60z" fill="#69b6ff" opacity=".5"/>` : '<path d="M60 196q30-9 60 0t60 0v30H60z" fill="#69b6ff" opacity=".22"/>'}</g><path d="M82 122q14-22 40-24" stroke="#fff" stroke-opacity=".5" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;
}

/* ---------- screens ---------- */
const V = {
  home() {
    const st = stage(), g = GOALS[S.goal], pr = g && g.f && g.f(), ds = [...S.days.slice(-5), S.today], mxd = Math.max(1, ...ds);
    const ic = (k, n) => { const b = badge(k); return `<button class="ic ${k === 'crew' && S.lvl < 2 ? 'off' : ''}" data-a="open:${k}">${appIcon(k)}${n}${b ? `<em>${b}</em>` : ''}</button>`; };
    return `<div class="home"><div class="sky"><h1>${S.open ? ['All quiet tonight', 'You’ve been noticed', 'They’re watching you', 'You’re under investigation', 'Raid'][st] : 'Laying low'}</h1><p>${S.open ? STAGES[st].x : 'The store is closed and Heat is dropping fast.'}</p></div>
    ${dealBox()}<div class="wids">${g ? `<button class="wid" data-a="open:${GOTO[S.goal] || 'world'}"><div class="t"><span>Next goal</span>${g.r ? `<em>+${short(g.r)}</em>` : ''}</div><h2>${g.x}</h2>${pr ? `<div>${fill(pr[0] / pr[1] * 100)}<p class="t" style="margin-top:6px">${pr[1] > 999 ? short(pr[0]) + ' of ' + short(pr[1]) : Math.floor(Math.min(...pr)) + ' of ' + pr[1]}</p></div>` : '<p class="t">Tap to start</p>'}</button>` : `<div class="wid"><div class="t">Goals</div><h2>You’ve done everything. Get out while you can.</h2></div>`}
    <button class="wid" data-a="open:store"><div class="t"><span>Sales, ${dow()}</span></div><div class="num">${short(S.today)}</div><div class="days">${ds.map(v => `<i style="height:${Math.max(8, v / mxd * 100).toFixed(0)}%"></i>`).join('')}</div></button></div>
    <div class="grid">${Object.entries(APPS).map(x => ic(...x)).join('')}<button class="ic ${S.open ? '' : 'on'}" data-a="toggleOpen">${appIcon('low')}${S.open ? 'Lay low' : 'Reopen'}</button><button class="ic" data-a="askVanish">${appIcon('go')}Disappear</button></div>
    <div class="dock">${Object.entries(DOCK).map(x => ic(...x)).join('')}</div></div>`;
  },
  sup() {
    const ps = own(); if (U.prod !== 'all' && !ps.some(p => p.id === U.prod)) U.prod = 'all'; const all = U.prod === 'all';
    const list = S.sup.filter(s => Object.keys(s.ps).some(p => P[p].lvl <= S.lvl && (all || p === U.prod))); if (!all) list.sort((a, b) => price(a, U.prod) - price(b, U.prod));
    return hd('Suppliers', 'Cheap can mean slow, weak or a trap.') + dealBox() + `<div class="chips" ${S.deal ? 'style="margin-top:10px"' : ''}>${[['all', 'Everything'], ...ps.map(p => [p.id, p.n])].map(([k, n]) => `<button class="${U.prod === k ? 'on' : ''}" data-a="prod:${k}">${n}</button>`).join('')}</div>
    ${list.map(s => { const bad = s.type !== 'ok' && (s.known || has('hacker')), it = Object.keys(s.ps).filter(p => P[p].lvl <= S.lvl); return `<button class="row" data-k="s${s.id}" data-a="s:${s.id}">${emblem(s.n)}<div class="g"><h3>${esc(s.n)} ${bad ? '<span class="tag b">Dodgy</span>' : s.age < 40 ? '<span class="tag y">New</span>' : ''}</h3><p>${s.stars} ★ (${s.count.toLocaleString('en-AU')}), ${s.z.toLowerCase()}, ${ZT[s.z]}s</p></div>${all ? `<div style="display:flex;margin-right:6px">${it.slice(0, 4).map(p => pack(p, 'xs')).join('')}</div>` : `<div class="r"><span class="num">${money(Math.ceil(price(s, U.prod)))}</span></div>`}</button>`; }).join('')}`;
  },
  store() {
    const up = PHONES[S.phone + 1];
    return hd(esc(S.store), S.open ? `Open. ${listed().length} of ${phone().slots} listings live.` : 'Closed while you lay low.') + `
    ${S.slow ? `<p class="note">A rival is cutting your sales. ${left(S.slow.end)} left.</p>` : ''}
    <div class="rep"><div><span class="num">${Math.round(S.rep)}</span><p>Reputation</p></div>${fill(S.rep)}<div style="text-align:right"><span class="num">${S.sold.toLocaleString('en-AU')}</span><p>Sold</p></div></div>
    <div class="shelf">${own().map(p => { const k = S.stock[p.id], l = S.list[p.id], dr = S.drop && S.drop.p === p.id && !S.drop.out; return `<div class="pr ${l ? 'live' : ''} ${k.n ? '' : 'out'}" style="--c:${TINT[p.id]}" data-k="${p.id}"><div class="lit">${dr ? `<span class="tag y">${S.drop.f}, ${left(S.drop.end)}</span>` : k.n && k.q < .5 ? '<span class="tag b">Bad stock</span>' : ''}${pack(p.id)}</div><div class="bd"><h3>${p.n}</h3><p>${k.n ? `${k.n} left, ${pct(k.q)} quality` : 'No stock'}</p>${demTx(p.id)}
      ${l ? `<div class="step"><button data-a="price:${p.id}:-0.05" aria-label="Lower price">−</button><span class="num">${money(ask(p.id))}</span><button data-a="price:${p.id}:0.05" aria-label="Raise price">+</button></div><p style="text-align:center;margin:4px 0 8px">${l.x < .9 ? 'Cheap, sells fast' : l.x > 1.12 ? 'Pricey, sells slow' : 'Street price'}</p>` : '<div style="height:8px"></div>'}
      ${k.n && k.q < .5 ? btn('bin:' + p.id, 'Bin it', 's red') : btn('list:' + p.id, l ? 'Take down' : 'List it', 's ' + (l ? '' : 'p'))}</div></div>`; }).join('')}</div>
    ${up ? `<div class="pan"><h2>${up.n}</h2><p class="lead">Runs ${up.slots} listings instead of ${phone().slots}.</p>${btn('upPhone', `Upgrade for ${money(up.cost)} clean`, 'w p ' + (S.clean < up.cost ? 'dim' : ''))}</div>` : ''}`;
  },
  orders() {
    return hd('Orders', 'Read the note first. Cops write like cops.') + deliveryMap() + (S.orders.length > 1 ? btn('shipAll', 'Send all the normal ones', 'w p') + '<div style="height:14px"></div>' : '') + (S.orders.map(o => { const odd = has('hacker') && o.cop; return `<div class="od new ${odd ? 'odd' : ''}" data-k="o${o.id}"><div class="top">${face(o.who)}<div class="g"><h3>${o.who} wants ${qn(o.n, o.p)}</h3><p>${o.to}${odd ? ' <span class="tag b">Hacker says cop</span>' : ''}</p></div>${pack(o.p)}</div>${o.note ? `<p class="q">${o.note}</p>` : ''}${bar(o.end, o.from)}<div class="bts">${btn('block:' + o.id, 'Block')}${btn('ship:' + o.id, S.stock[o.p].n < o.n ? 'Not enough stock' : 'Send for ' + money(o.v), 'p ' + (S.stock[o.p].n < o.n ? 'dim' : ''))}</div></div>`; }).join('') || `<div class="empty" data-k="none"><h3>${!S.open ? 'You’re closed' : listed().some(p => S.stock[p].n) ? 'Waiting for buyers' : 'Nothing to sell yet'}</h3>${!S.open ? 'Reopen from the home screen when it’s safe.' : listed().some(p => S.stock[p].n) ? 'Orders pop up here and on the map.' : 'Get stock from Suppliers, then list it in My Store.'}</div>`) +
    (S.inn.length ? `<h2>Coming to you</h2>${S.inn.map(o => `<div class="row" data-k="i${o.id}">${pack(o.p)}<div class="g"><h3>${qn(o.n, o.p)}</h3><p>From ${esc(o.who)}, ${left(o.end)}</p>${bar(o.from, o.end)}</div></div>`).join('')}` : '') +
    (S.out.length ? `<h2>Out for delivery</h2>${S.out.map(o => `<div class="row" data-k="u${o.id}">${face(o.who)}<div class="g"><h3>${qn(o.n, o.p)}</h3><p>${o.to}, ${left(o.end)}</p>${bar(o.from, o.end)}</div><div class="r"><span class="num">${money(o.v)}</span></div></div>`).join('')}` : '');
  },
  feed() {
    return hd('Trends', `${dow()}, day ${day()}`) + (S.focus ? `<p class="note">Police are targeting ${low(S.focus)} today. Double Heat.</p>` : '') + (S.drop ? `<p class="note y">${S.drop.out ? P[S.drop.p].n + ' is out of fashion for now.' : `${P[S.drop.p].n} in ${S.drop.f}. Double demand for ${left(S.drop.end)}.`}</p>` : '') +
    own().map(p => { const t = S.tr[p.id], c = t.to > t.v + .1 ? '#82ebc2' : t.to < t.v - .1 ? '#ff9086' : '#c3d3d2'; return `<div class="row">${pack(p.id)}<div class="g"><h3>${p.n}</h3>${demTx(p.id)}<p>${p.d}</p></div>${area(p.id, c)}</div>`; }).join('') +
    `<h2>What people are saying</h2>${S.feed.map(f => `<div class="row" style="align-items:flex-start" data-k="f${f.who}${Math.round(f.t)}">${emblem(f.who)}<div class="g"><h3>@${f.who} ${f.hot ? '<span class="tag b">Police</span>' : ''}</h3><p style="color:var(--tx);font-size:15.500px">${f.x}</p><p>${Math.max(1, Math.round((S.t - f.t) / 6))}m ago, ${3 + hash(f.x + f.who) % 180} likes</p></div></div>`).join('')}`;
  },
  msg() {
    const th = S.th.find(t => t.id === U.th), pic = t => /^crew|^l|^b\d|^reg|^batch|^dev/.test(t.id) ? face(t.name.split(/[ ’(]/)[0]) : emblem(t.name);
    if (th) { th.un = 0; return hd(esc(th.name), '', `<span class="lg">${pic(th)}</span>`, 'th:') + `${th.m.map(m => `<div class="bub ${m.me ? 'me' : ''}">${esc(m.x)}</div>`).join('')}${th.ask ? `<div style="margin-top:24px" data-k="ask">${bar(th.ask.exp, th.ask.from)}${th.ask.c.map((c, i) => btn('reply:' + i, c.l, 'w' + (i ? '' : ' p'))).join('')}</div>` : ''}`; }
    return hd('Messages', '') + [...S.th].sort((a, b) => b.t - a.t).map(t => `<button class="row" data-k="${t.id}" data-a="th:${t.id}">${pic(t)}<div class="g"><h3>${esc(t.name)} ${t.ask ? '<span class="tag y">Reply needed</span>' : ''}</h3><p class="l1" ${t.un ? 'style="color:var(--tx)"' : ''}>${esc(t.m[t.m.length - 1].x)}</p></div>${t.un ? listDot : ''}</button>`).join('');
  },
  bank() {
    const i = cardLv(), c = CARDS[i], n = CARDS[i + 1], [c1, c2] = [['linear-gradient(135deg,#3f7078,#17343a)', '#fff'], ['linear-gradient(135deg,#f2f5f5,#8f9ea1)', '#14272b'], ['linear-gradient(135deg,#ffe3a3,#b87a22)', '#2a1a02'], ['linear-gradient(135deg,#ffffff,#b9c9d6 60%,#e6eef2)', '#14272b'], ['linear-gradient(135deg,#34383a,#050606)', '#ffd999']][i];
    const seg = `<div class="seg">${[['card', 'Card'], ['gift', 'Gift cards'], ['acc', 'Accounts']].map(([k, x]) => `<button class="${U.tab === k ? 'on' : ''}" data-a="tab:${k}">${x}</button>`).join('')}</div>`;
    if (U.tab === 'gift') { const g = [50, 100, 250, 1000, 5000, 20000].filter(v => v <= L().gift).slice(-4), cs = [['#ff8f6b', '#c22f3d'], ['#6fd3e0', '#1a5f9c'], ['#b59cff', '#5a34b8'], ['#ffcf6b', '#d06a1c']]; return hd('Hamza Express', '') + seg + `<p class="lead">Loaded and ready to spend</p><div class="num" style="font-size:42px">${money(S.gift)}</div>${fill(S.gift / L().gift * 100)}<p class="lead" style="margin-top:8px">Holds up to ${money(L().gift)}. Costs 10% extra in dirty cash and barely adds Heat.</p><div class="gc">${g.map((v, j) => `<button data-a="gift:${v}" style="background:linear-gradient(135deg,${cs[j][0]},${cs[j][1]});${S.dirty < v * 1.1 || S.gift + v > L().gift ? 'opacity:.4' : ''}"><span class="num">${money(v)}</span><span>Buy for ${money(v * 1.1)}</span></button>`).join('')}</div>`; }
    if (U.tab === 'acc') return hd('Hamza Express', '') + seg + `<p class="lead">No fee and up to ${money(L().acct)} each. Every payment exposes the account more. If it’s frozen, the money’s gone.</p>${S.acc.map(a => `<div class="acc" data-k="${a.id}"><div class="ln"><h3>${a.n}</h3><span class="num">${money(a.bal)}</span></div><p>${pct(a.risk)} exposed</p><div style="margin-top:6px">${fill(a.risk * 100, a.risk > .4 ? '#ff5546' : '#82ebc2')}</div><div class="bts">${btn('load:' + a.id + ':0.5', 'Add half', 's p')}${btn('load:' + a.id + ':1', 'Add all', 's p')}${btn('drain:' + a.id, 'Close', 's')}</div></div>`).join('')}
      ${btn('openAcc', 'Open an account', 'w p ' + (S.ids.length ? '' : 'dim'))}<h2>Fake IDs</h2>${S.ids.map(x => `<div class="row" data-k="d${x.id}">${face(x.n)}<div class="g"><h3>${x.n}</h3><p>Used ${x.uses} of 3 times. Reusing one adds risk.</p></div></div>`).join('') || '<p class="lead">You need one to open an account.</p>'}${btn('buyId', 'Buy a fake ID for ' + money(L().id), 'w ' + (S.dirty < L().id ? 'dim' : ''))}`;
    return hd('Hamza Express', '') + seg + `<div class="card" style="--c1:${c1};--c2:${c2}"><div class="ln"><span class="nm">Hamza Express</span><small>${c.n}</small></div><div class="ln"><span class="chip"></span>${S.cardLock > S.t ? `<span class="tag b">Frozen, ${left(S.cardLock)}</span>` : ''}</div><div><small>Clean money</small><div class="num" data-n="c"></div></div></div>
      <p class="lead" style="margin-top:18px">Pays up to ${money(c.lim)} at once, but it’s the first place police look.</p>${n ? `<h2>${n.n} card</h2>${fill(S.washed / n.need * 100)}<p class="lead" style="margin-top:7px">${money(S.washed)} of ${money(n.need)} washed</p>` : ''}
      <h2>Activity</h2>${S.tx.slice(0, 10).map(t => `<div class="row"><div class="g"><h3 style="font-weight:550;font-stretch:100%">${esc(t.x)}</h3></div><div class="r"><span class="num ${t.v > 0 ? 'up' : ''}">${t.v > 0 ? '+' : ''}${money(t.v)}</span></div></div>`).join('') || '<p class="lead">Wash some cash and it’ll show up here.</p>'}`;
  },
  wash() {
    const f = front(), n = FRONTS[S.front + 1], v = Math.floor(Math.min(S.dirty * U.f, f.cap));
    return hd('Laundry', f.n) + machine() + (S.wash ? `<div style="text-align:center;margin-top:12px"><div class="num" style="font-size:34px">${money(S.wash.v * (1 - cut()))}</div><p class="lead">clean in ${left(S.wash.end)}</p></div>` : `<div class="seg" style="margin:16px 0 0">${[[.25, 'A quarter'], [.5, 'Half'], [1, 'All of it']].map(([k, x]) => `<button class="${U.f === k ? 'on' : ''}" data-a="wf:${k}">${x}</button>`).join('')}</div>${btn('wash', v ? `Wash ${money(v)}` : 'No dirty cash', 'w p ' + (v ? '' : 'dim'))}<p class="lead" style="text-align:center;margin-top:10px">You’ll get ${money(v * (1 - cut()))} clean. Keep some for stock and wages.</p>`) +
    (has('acct') ? `<div class="pan"><h2>${has('acct').n} has this covered</h2><p class="lead">Your accountant washes everything above this amount.</p><div class="step" style="margin-top:12px"><button data-a="keep:-1" aria-label="Keep less">−</button><span class="num">${money(S.keep)}</span><button data-a="keep:1" aria-label="Keep more">+</button></div></div>` : '') +
    `<div class="st3"><div><b>${short(f.cap)}</b>per load</div><div><b>${f.t}s</b>each</div><div><b>${pct(cut())}</b>their cut</div></div>` +
    (n ? `<div class="pan"><h2>${n.n}</h2><p class="lead">Washes ${money(n.cap)} a load and takes ${pct(n.cut)}.</p>${btn('upFront', `Buy it for ${money(n.cost)} clean`, 'w p ' + (S.clean < n.cost ? 'dim' : ''))}</div>` : '');
  },
  crew() {
    if (S.lvl < 2) return hd('Crew', '') + `<div class="line-up" style="margin:34px 0 10px">${['Jaz', 'Omar', 'Tash', 'Mick'].map(face).join('')}</div><div class="empty"><h3>Nobody knows you yet</h3>Grow to City and people will want in.</div>${btn('open:world', 'See what City needs', 'w p')}`;
    return hd('Crew', 'Paid daily from dirty cash. Look after them.') + Object.entries(ROLES).map(([r, o]) => { const c = has(r); return `<div class="mem ${c ? '' : 'no'}" data-k="${r}"><div class="top"><div class="loy">${c ? `<svg class="rg" viewBox="0 0 100 100">${ring(c.loy / 100, 46, c.loy < 35 ? '#ff5546' : '#82ebc2', 6)}</svg>` : ''}${face(c ? c.n : r)}</div><div class="g"><h3>${c ? c.n : o.n}</h3><p>${c ? `${o.n}, loyalty ${Math.round(c.loy)}` : o.d}</p><p>${money(wage(r))} a day</p></div></div>${c ? `<div class="bts">${btn('bonus:' + r, 'Bonus, ' + money(wage(r)), 's p')}${btn('fire:' + r, 'Fire', 's')}</div>` : btn('hire:' + r, `Hire for ${money(hireCost(r))} clean`, 'w p ' + (S.clean < hireCost(r) ? 'dim' : ''))}</div>`; }).join('');
  },
  world() {
    const n = LV[S.lvl + 1], g = REGIONS.find(r => r.id === U.reg), c = S.reg[g.id];
    return hd('World', L().d) + worldMap() + `<div class="lad">${LV.slice(1).map((l, i) => `<div class="${i < S.lvl ? 'on' : ''}">${l.n}</div>`).join('')}</div>` +
    (n ? `<div class="pan"><h2>Next up: ${n.n}</h2><p class="lead">${n.d}</p>${fill(S.earned / n.need * 100)}<p class="lead">${money(Math.min(S.earned, n.need))} of ${money(n.need)} in sales</p>${btn('grow', canGrow() ? `Grow for ${money(n.fee)} clean` : `Then ${money(n.fee)} clean to grow`, 'w p ' + (canGrow() && S.clean >= n.fee ? '' : 'dim'))}</div>` :
      `<div class="chips" style="margin-top:12px">${REGIONS.map(r => `<button class="${U.reg === r.id ? 'on' : ''}" data-a="reg:${r.id}">${r.n}</button>`).join('')}</div><div class="pan"><h2>${g.n}</h2><p class="lead">Pays ${pct(g.mult)} of street price and wants ${new Intl.ListFormat('en-AU').format(g.like.map(k => KIND[k] || low(k)))}. Border security is ${g.border > .18 ? 'tight' : g.border > .1 ? 'average' : 'loose'}.</p>${c === undefined ? btn('openReg:' + g.id, `Open for ${money(regCost())} clean`, 'w p ' + (S.clean < regCost() ? 'dim' : '')) : `${fill(c)}<p class="lead">${Math.floor(c)}% controlled</p>${btn('exp:' + g.id, 'Send a shipment', 'w p')}`}</div>`) +
    (S.exp.length ? `<h2>In transit</h2>${S.exp.map(e => `<div class="row" data-k="x${e.id}">${pack(e.p)}<div class="g"><h3>${e.n} to ${REGIONS.find(r => r.id === e.r).n}</h3><p>${left(e.end)}, ${pct(e.risk)} risk</p>${bar(e.from, e.end)}</div><div class="r"><span class="num">${short(e.v)}</span></div></div>`).join('')}` : '');
  },
  set() {
    return hd('Settings', '') + `<div class="row"><div class="g"><h3>Sound</h3><p>${S.mute ? 'Off' : 'On'}</p></div>${btn('mute', S.mute ? 'Turn on' : 'Turn off', 's')}</div>
    <h2>How to play</h2>${[['bank', 'Buy gift cards with your dirty cash.'], ['sup', 'Order stock from a supplier.'], ['store', 'List it, then send orders as they come in.'], ['wash', 'Wash cash. Upgrades only take clean money.'], ['low', 'Lay low when Heat climbs.']].map(([k, x]) => `<div class="row">${appIcon(k, 'sm')}<p style="color:var(--tx);font-size:15.500px;margin:0">${x}</p></div>`).join('')}
    <h2>This run</h2><div class="sum"><div><b class="num">${day()}</b>days in</div><div><b class="num">${S.sold.toLocaleString('en-AU')}</b>units sold</div><div><b class="num">${short(S.earned)}</b>in sales</div><div><b class="num">${short(S.best)}</b>best escape</div></div>
    ${btn('askReset', 'Start a new game', 'w red')}<p class="lead" style="margin-top:20px">Burner is fiction. The money, brands, people and methods are made up.</p>`;
  }
};

/* ---------- sheets ---------- */
const MINI = { card: 'linear-gradient(135deg,#3f7078,#17343a)', gift: 'linear-gradient(135deg,#ff8f6b,#c22f3d)' };
const pays = (amt, a) => payOptions(amt).map(o => `<button class="pay ${o.no ? 'no' : ''}" data-a="${a}:${o.id}"><span class="mini" style="background:${MINI[o.id] || 'linear-gradient(135deg,#b59cff,#5a34b8)'}"></span><div class="g"><h3>${o.n}</h3><p>${o.no || o.sub}</p></div><span class="tag ${o.id === 'card' ? 'b' : ''}">${o.heat * HEAT.up < 1 ? 'Barely any' : '+' + Math.round(o.heat * HEAT.up)} Heat</span></button>`).join('');
function sheetHTML() {
  const s = U.sheet; if (!s) return ''; const shut = (x = 'Close') => btn('close', x, 'w'), G = '<div class="grab"></div>';
  if (s.k === 'deal') { const d = S.deal; if (!d) return `${G}<h1>The deal is gone</h1><p class="lead">There’s always another one.</p>${shut()}`; return `${G}<div class="hero">${pack(d.p)}<div class="g"><h1>${qn(d.n, d.p)}</h1><p class="lead">${d.from} needs it gone. ${pct(d.q)} quality.</p><span class="num">${money(d.v)}</span></div></div>${bar(d.end, d.st)}<p class="lead" style="margin-top:7px">${left(d.end)} left</p><h2>Pay with</h2>${pays(d.v, 'payDeal')}${shut('Pass')}`; }
  if (s.k === 'sup') {
    const x = sup(s.id); if (!x) return `${G}<h1>Account deleted</h1><p class="lead">This supplier is gone.</p>${shut()}`; const ps = Object.keys(x.ps).filter(p => P[p].lvl <= S.lvl); if (!ps.includes(s.p)) s.p = ps[0]; s.n = clamp(s.n, Math.min(1, x.ps[s.p]), x.ps[s.p]);
    const u = price(x, s.p), amt = Math.ceil(u * s.n), busy = x.wait > S.t, mx = x.ps[s.p];
    return `${G}<div class="top lg" style="display:flex;gap:14px;align-items:center">${emblem(x.n)}<div class="g"><h1>${esc(x.n)}</h1><p class="lead">${x.age} days on the market</p></div>${x.known ? `<span class="tag ${x.type === 'ok' ? 'g' : 'b'}">${x.type === 'ok' ? 'Checked' : 'Dodgy'}</span>` : ''}</div>
    <div class="st3"><div><b>${x.stars} ★</b>${x.count.toLocaleString('en-AU')} reviews</div><div><b>${ZT[x.z]}s</b>${x.z}</div><div><b>${x.known && x.type === 'ok' ? pct(x.q) : x.known ? 'Bad' : '?'}</b>quality</div></div>
    ${x.revs.map(r => `<p class="rv">“${r}”</p>`).join('')}${x.known && x.type !== 'ok' ? `<p class="note" style="margin-top:12px">${{ scam: 'Your sample never arrived.', fake: 'Your sample was a knock-off.', cop: 'Your sample came in a numbered bag.' }[x.type]}</p>` : ''}
    <div class="chips" style="margin-top:12px">${ps.map(p => `<button class="${p === s.p ? 'on' : ''}" data-a="sp:${p}">${P[p].n}</button>`).join('')}</div>
    <div class="hero">${pack(s.p)}<div class="g"><p class="lead">${P[s.p].d}</p><span class="num">${money(u)}<span style="font-size:15px;color:var(--mu);font-weight:500"> each${x.off ? ', ' + pct(x.off) + ' off' : ''}</span></span></div></div>
    <div class="bts hag">${x.known ? '' : btn('sample:' + x.id, 'Sample', 's')}${busy ? `<button class="btn s dim">Haggle in ${left(x.wait)}</button>` : [.05, .1, .2].map(v => btn('hag:' + x.id + ':' + v, pct(v) + ' off', 's')).join('')}</div>
    <div class="line"><div><h2 style="margin:0">How many</h2><p class="lead">${mx} available</p></div><div class="step"><button data-a="qty:-1" aria-label="Less">−</button><span class="num" style="font-size:24px">${s.n}</span><button data-a="qty:1" aria-label="More">+</button></div></div>
    <div class="chips" style="margin-top:6px">${[5, 10, 25, 50, 100].filter(v => v < mx).map(v => `<button class="${s.n === v ? 'on' : ''}" data-a="qset:${v}">${v}</button>`).join('')}<button class="${s.n === mx ? 'on' : ''}" data-a="qset:${mx}">All ${mx}</button></div>
    <div class="line"><h2 style="margin:0">Pay with</h2><span class="num" style="font-size:26px">${money(amt)}</span></div>${pays(amt, 'payBuy')}${shut()}`;
  }
  if (s.k === 'exp') {
    const g = REGIONS.find(r => r.id === s.id), ps = own().filter(p => S.stock[p.id].n > 0); if (!ps.length) return `${G}<h1>Nothing to send</h1><p class="lead">Buy some stock first.</p>${shut()}`; if (!ps.some(p => p.id === s.p)) { s.p = ps[0].id; s.f = 1; } const n = Math.max(1, Math.floor(S.stock[s.p].n * s.f));
    return `${G}<h1>Ship to ${g.n}</h1><div class="chips" style="margin-top:12px">${ps.map(p => `<button class="${p.id === s.p ? 'on' : ''}" data-a="sp:${p.id}">${p.n}, ${S.stock[p.id].n}</button>`).join('')}</div><div class="hero">${pack(s.p)}<div class="g"><h2 style="margin:0">${qn(n, s.p)}</h2>${g.like.includes(P[s.p].k) ? '<span class="tag g">In demand there</span>' : ''}</div></div><div class="seg" style="margin:10px 0 4px">${[[.25, 'A quarter'], [.5, 'Half'], [1, 'All']].map(([f, x]) => `<button class="${s.f === f ? 'on' : ''}" data-a="frac:${f}">${x}</button>`).join('')}</div>
    ${Object.entries(ROUTES).map(([k, r]) => { const q = expQuote(g.id, s.p, n, k); return `<button class="pay ${S.dirty < q.cost ? 'no' : ''}" data-a="send:${k}:${n}"><div class="g"><h3>${r.n}, ${q.t} seconds</h3><p>Costs ${money(q.cost)}, pays ${money(q.v)}</p></div><span class="tag ${q.risk > .25 ? 'b' : q.risk < .12 ? 'g' : 'y'}">${pct(q.risk)} risk</span></button>`; }).join('')}${shut()}`;
  }
  if (s.k === 'level') return `${G}<div class="lvl"><p class="lead">You’ve gone</p><h1>${L().n}</h1><div class="line-up">${PRODUCTS.filter(p => p.lvl === S.lvl).map((p, i) => pack(p.id).replace('<svg', `<svg style="animation-delay:${.15 + i * .12}s"`)).join('')}</div><p>${L().d}</p></div>${btn('close', 'Let’s go', 'w p')}`;
  if (s.k === 'vanish') return `${G}<h1>Disappear for good?</h1><p class="lead" style="margin-top:6px">You finish with your clean money. Dirty cash and stock stay behind.</p><div class="num" style="font-size:44px;margin:14px 0 4px">${money(S.clean)}</div>${S.best > S.clean ? `<p class="lead">Your best is ${money(S.best)}.</p>` : ''}${btn('vanish', 'Disappear', 'w red')}${shut('Keep going')}`;
  if (s.k === 'reset') return `${G}<h1>Start a new game?</h1><p class="lead" style="margin-top:6px">This wipes your current business. Your best score stays.</p>${btn('reset', 'Start a new game', 'w red')}${shut('Keep playing')}`;
}
function overHTML() {
  if (!S || U.intro) return ['intro', `<h1>Burner</h1><p>Tobacco, vapes and drugs are banned in every country. You’ve got $200, a burner phone and a store with no customers.</p><p class="lead">Don’t get caught.</p><label for="nm" class="lead" style="margin-top:6px">Name your store</label><input id="nm" maxlength="18" autocomplete="off" placeholder="Black Stock">${btn('start', 'Open the store', 'w p')}`];
  if (S.over) {
    const [h, x] = { bust: ['Busted', 'They had everything: names, orders, payments. ' + (S.crew.length ? S.crew.map(c => c.n).join(' and ') + ' got arrested too.' : 'You were the only name on the list.')], vanish: ['You got out', 'New name, new city, no goodbyes. Most people never stop in time.'], king: ['Kingpin', 'All six regions run through you. Now the whole world knows your store.'] }[S.over];
    return ['end', `<h1>${h}</h1><p class="lead">${x}</p><div class="sum"><div><b class="num">${day()}</b>days lasted</div><div><b class="num">${S.sold.toLocaleString('en-AU')}</b>units sold</div><div><b class="num">${S.over === 'bust' ? 'Seized' : short(S.clean)}</b>clean money</div><div><b class="num">${short(S.best)}</b>best escape</div></div>${S.over === 'king' ? btn('cont', 'Keep playing', 'w p') : ''}${btn('again', S.runs < 6 ? 'New run, a bit more cash' : 'New run', 'w ' + (S.over === 'king' ? '' : 'p'))}`];
  }
  if (S.raid) return ['raid', `<p>They’re outside. Decide.</p><div class="cnt">${left(S.raid.end)}</div>${bar(S.raid.end, S.raid.from)}<button class="opt p" data-a="raid:run"><h3>Ditch the stock and run</h3><p>Lose all stock and 30% of your cash.</p></button>${has('lawyer') ? `<button class="opt" data-a="raid:law"><h3>Call ${has('lawyer').n}, your lawyer</h3><p>${money(lawCost())} clean. You keep the rest.</p></button>` : ''}<button class="opt" data-a="raid:stay"><h3>Stay and hope</h3><p>About a one in three chance. Otherwise it’s over.</p></button>`];
  return null;
}

/* ---------- drawing: patch what changed so taps and animations never get cut off ---------- */
function morph(a, b) {
  if (a.isEqualNode(b)) return;
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && !(a.dataset.bar && name === 'style') && !(name === 'transform' && (a.dataset.run || a.dataset.fly || a.dataset.spin)) && !(a.dataset.ring && name === 'stroke-dasharray')) a.removeAttribute(name);
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  if (b.dataset.left || b.dataset.n) return; kids(a, b);
}
function kids(a, b) {
  const want = [...b.childNodes];
  for (let i = 0; i < want.length; i++) {
    const n = want[i]; let o = a.childNodes[i]; const k = n.dataset && n.dataset.k;
    if (!o) { a.append(n); continue; }
    if ((o.dataset && o.dataset.k) !== k) { let m = null; if (k) for (let j = i + 1; j < a.childNodes.length; j++) if (a.childNodes[j].dataset && a.childNodes[j].dataset.k === k) { m = a.childNodes[j]; break; } a.insertBefore(m || n, o); if (!m) continue; o = m; }
    if (o.nodeName !== n.nodeName) o.replaceWith(n); else if (o.nodeType === 3) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; } else if (o.nodeType === 1) morph(o, n);
  }
  while (a.childNodes.length > want.length) a.lastChild.remove();
}
const last = {};
function put(el, h, fresh) { if (last[el.id] === h && !fresh) return; last[el.id] = h; if (fresh || !el.firstChild) { el.innerHTML = h; return; } const t = document.createElement('template'); t.innerHTML = h; kids(el, t.content); }
function anim(el, c) { el.classList.remove('open', 'back', 'push'); void el.offsetWidth; el.classList.add(c); }
function draw() {
  const ov = $('#over'), sh = $('#sheet'), o = overHTML(), wall = $('#wall');
  ov.hidden = !o; if (o) { const fresh = ov.className !== o[0]; ov.className = o[0]; if (fresh || o[0] !== 'intro') put(ov, `<div class="in">${o[1]}</div>`, fresh); } else ov.className = '';
  const ph = $('#phone'), on = S && !o && U.app; if (on) ph.dataset.app = U.app; else delete ph.dataset.app; if (o) ph.dataset.over = 1; else delete ph.dataset.over;
  const st = S ? String(S.raid ? 4 : S.over === 'bust' ? 3 : stage()) : '0'; if (wall.dataset.st !== st) wall.dataset.st = st; wall.classList.toggle('away', !!(S && U.app && !S.raid && !S.over));
  if (S) {
    const h = Math.round(S.heat);
    put($('#status'), `<button class="hud" data-a="open:wash" aria-label="Dirty cash"><i></i><b class="num" data-n="d"></b></button><button class="hud c" data-a="open:bank" aria-label="Clean money"><i></i><b class="num" data-n="c"></b></button><button class="hud h" data-a="heat" aria-label="Heat ${h} out of 100"><svg viewBox="0 0 100 100"><g transform="rotate(-90 50 50)">${ring(S.heat / 100, 40, heatCol(S.heat), 13)}</g></svg><b class="num">${h}</b></button>`);
    const sc = $('#screen'), key = (U.app || 'home') + (U.app === 'msg' ? U.th || '' : '') + (U.app === 'bank' ? U.tab : ''), fresh = key !== last.key, prev = last.key || '';
    put(sc, U.app ? `<div class="app ${U.app}">${V[U.app]()}</div>` : V.home(), fresh);
    if (fresh) { sc.scrollTop = U.app === 'msg' && U.th ? 1e6 : 0; if (last.key) { sc.style.transformOrigin = U.o || '50% 50%'; anim(sc, key === 'home' ? 'back' : prev === 'home' ? 'open' : prev.slice(0, 4) === 'bank' && U.app === 'bank' ? '' || 'push' : 'push'); } last.key = key; }
    const x = sheetHTML(), sk = x ? U.sheet.k + (U.sheet.id || '') : '', nf = sk !== last.sk; sh.hidden = !x; if (x) { sh.className = 'k-' + U.sheet.k; put(sh, `<div class="in" role="dialog" aria-modal="true">${x}</div>`, nf); } last.sk = sk;
  }
  live();
}
function live() {
  if (!S) return; const q = s => document.querySelectorAll('#phone ' + s), tm = (a, b) => clamp((S.t - a) / (b - a), 0, 1);
  for (const e of q('[data-bar]')) { const [a, b] = e.dataset.bar.split(',').map(Number); e.style.transform = `scaleX(${tm(a, b).toFixed(4)})`; }
  for (const e of q('[data-left]')) { const v = Math.max(0, Math.ceil(+e.dataset.left - S.t)) + 's'; if (e.textContent !== v) e.textContent = v; }
  for (const e of q('[data-fly]')) { const [a, b, x0, y0, cx, cy, x1, y1] = e.dataset.fly.split(',').map(Number), t = tm(a, b), u = 1 - t; e.setAttribute('transform', `translate(${(u * u * x0 + 2 * u * t * cx + t * t * x1).toFixed(1)} ${(u * u * y0 + 2 * u * t * cy + t * t * y1).toFixed(1)})`); }
  for (const e of q('[data-run]')) { const [a, b, x0, y0, x1, y1] = e.dataset.run.split(',').map(Number), dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), d = tm(a, b) * (dx + dy); e.setAttribute('transform', d < dx ? `translate(${(x0 + Math.sign(x1 - x0) * d).toFixed(1)} ${y0})` : `translate(${x1} ${(y0 + Math.sign(y1 - y0) * (d - dx)).toFixed(1)})`); }
  for (const e of q('[data-ring]')) { const [a, b, k] = e.dataset.ring.split(',').map(Number); e.setAttribute('stroke-dasharray', `${(k * tm(a, b)).toFixed(1)} ${k}`); }
  for (const e of q('[data-spin]')) e.setAttribute('transform', `rotate(${(S.t * 210 % 360).toFixed(0)} 120 152)`);
  for (const [k, v] of [['d', S.dirty], ['c', S.clean]]) { U[k] = Math.abs(v - U[k]) < 1 ? v : U[k] + (v - U[k]) * .14; }
  for (const e of q('[data-n]')) { const v = U[e.dataset.n], x = e.closest('.hud') ? short(v) : money(v); if (e.textContent !== x) e.textContent = x; }
}

/* ---------- actions ---------- */
let tt; const toast = x => { const e = $('#toast'); e.textContent = x; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); };
const KEEPS = [0, 200, 500, 2000, 10000, 50000, 200000, 1000000];
const A = {
  home() { if (U.app === 'msg' && U.th) U.th = null; else U.app = null; U.sheet = null; }, open(k) { U.app = k; U.th = null; U.sheet = null; if (k === 'bank' && S.goal === 0) U.tab = 'gift'; if (k === 'bank' && S.goal === 9) U.tab = 'acc'; }, prod(p) { U.prod = p; }, close() { U.sheet = null; }, deal() { U.sheet = { k: 'deal' }; }, tab(k) { U.tab = k; }, wf(f) { U.f = +f; },
  heat() { toast(STAGES[stage()].n + '. ' + STAGES[stage()].x); }, s(id) { U.sheet = { k: 'sup', id: +id, p: U.prod, n: 5 }; }, sp(p) { U.sheet.p = p; }, qty(d) { U.sheet.n += +d; }, qset(v) { U.sheet.n = +v; }, frac(f) { U.sheet.f = +f; },
  payBuy(m) { const x = U.sheet; if (buy(x.id, x.p, x.n, m)) { U.sheet = null; toast('Ordered. Watch it on the map in Orders.'); } }, payDeal(m) { const d = S.deal; if (d && buy(null, d.p, d.n, m, d)) { S.deal = null; U.sheet = null; toast('Got it. About ten seconds away.'); } },
  sample(i) { sample(+i); }, hag(i, v) { haggle(+i, +v); }, list: toggleList, price(p, d) { setPrice(p, +d); }, upPhone, ship(i) { if (ship(+i)) hooks.sfx('ok'); }, block(i) { block(+i); }, shipAll, bin: binStock,
  th(id) { U.th = id || null; }, reply(i) { reply(U.th, +i); }, gift(v) { buyGift(+v); }, buyId, openAcc, load(i, f) { loadAcc(i, S.dirty * +f); }, drain: drainAcc, askVanish() { U.sheet = { k: 'vanish' }; }, vanish() { U.sheet = null; vanish(); },
  wash() { wash(S.dirty * U.f); }, keep(d) { S.keep = KEEPS[clamp(KEEPS.indexOf(S.keep) + +d, 0, KEEPS.length - 1)]; }, upFront, hire, fire, bonus, grow() { if (grow()) U.sheet = { k: 'level' }; else if (!canGrow()) toast('Sell more first.'); },
  reg(r) { if (S.lvl > 3) U.reg = r; else toast('Exports open once you’re Worldwide.'); }, openReg, exp(r) { U.sheet = { k: 'exp', id: r, f: 1 }; }, send(k, n) { if (sendExp(U.sheet.id, U.sheet.p, +n, k)) { U.sheet = null; toast('It’s moving.'); } },
  toggleOpen() { S.open = !S.open; toast(S.open ? 'You’re open again.' : 'Laying low. No new orders, but Heat drops fast.'); }, mute() { S.mute = !S.mute; }, askReset() { U.sheet = { k: 'reset' }; }, reset() { U.sheet = null; A.again(); },
  again() { newRun(S); Object.assign(U, { app: null, th: null, sheet: null, prod: 'all', tab: 'card' }); save(); }, cont() { S.over = null; S.run = true; }, raid: raidAct,
  start() { const n = ($('#nm').value || '').trim(); U.intro = false; newRun(null, n || 'Black Stock'); save(); }
};
document.addEventListener('click', e => {
  if (e.target.id === 'sheet') { U.sheet = null; draw(); return; }
  const b = e.target.closest('[data-a]'); if (!b) return; audio(); const [a, ...r] = b.dataset.a.split(':'); if (a !== 'start' && !S) return;
  if (b.classList.contains('ic') || b.classList.contains('wid')) { const x = b.getBoundingClientRect(), y = $('#screen').getBoundingClientRect(); U.o = `${x.left + x.width / 2 - y.left}px ${x.top + 31 - y.top}px`; } else U.o = '';
  A[a](...r); draw();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { U.sheet = null; draw(); } if (e.key === 'Enter' && e.target.id === 'nm') { A.start(); draw(); } });

/* ---------- banners and sound ---------- */
hooks.toast = toast; hooks.over = () => { U.sheet = null; save(); };
hooks.note = (t, x, to) => {
  if (!S || U.intro) return; if (U.app === 'msg' && U.th === to) return; const th = S.th.find(m => m.id === to), e = document.createElement('button'); e.className = 'ban';
  e.innerHTML = (to === 'deal' && S.deal ? pack(S.deal.p) : to === 'home' ? appIcon(/^Heat/.test(t) ? 'low' : 'go', 'sm') : ICONS[to] ? appIcon(to, 'sm') : appIcon('msg', 'sm')) + `<div class="g"><b>${esc(t)}</b><span class="x">${esc(x)}</span></div>`;
  e.onclick = () => { e.remove(); U.sheet = null; if (to === 'deal') U.sheet = { k: 'deal' }; else if (to === 'home') U.app = null; else if (V[to]) { U.app = to; U.th = null; } else if (th || S.th.some(m => m.id === to)) { U.app = 'msg'; U.th = to; } draw(); };
  $('#banners').replaceChildren(e); setTimeout(() => e.remove(), to === 'deal' ? 7000 : 4200);
};
let AC; function audio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { } }
const SND = { tap: [[420, .04]], ok: [[520, .06], [700, .08]], cash: [[880, .05], [1175, .1]], order: [[660, .05]], msg: [[600, .06], [600, .06]], bad: [[220, .14], [160, .2]], win: [[523, .09], [659, .09], [784, .18]], deal: [[740, .07], [740, .07], [988, .12]], raid: [[600, .2], [450, .2], [600, .2], [450, .3]] };
hooks.sfx = k => { if (!AC || !S || S.mute || !SND[k]) return; let t = AC.currentTime; for (const [f, d] of SND[k]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = k === 'bad' || k === 'raid' ? 'square' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); t += d; } };
let seen = 0; function popCash() { if (seen && S.earned > seen + .5 && !U.sheet) { const e = document.createElement('div'); e.className = 'pop'; e.textContent = '+' + short(S.earned - seen); e.style.cssText = 'right:96px;top:calc(16px + var(--st))'; $('#phone').append(e); setTimeout(() => e.remove(), 1200); } seen = S.earned; }

/* ---------- save and run ---------- */
function save() { try { if (S) localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
function load() { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 1) { S = x; upgradeSave(); U.d = S.dirty; U.c = S.clean; } } catch (e) { } }
$('#wall').innerHTML = sceneSVG(); load(); U.intro = !S; draw();
let prev = performance.now(), acc = 0, dr = 0, sv = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(1, (now - prev) / 1000); prev = now;
  if (S && !U.intro && !document.hidden) { acc += dt; while (acc >= .1) { tick(.1); acc -= .1; } dr += dt; sv += dt; if (dr > .25) { dr = 0; draw(); popCash(); } else live(); if (sv > 5) { sv = 0; save(); } }
}
requestAnimationFrame(frame);
document.addEventListener('visibilitychange', () => { prev = performance.now(); if (document.hidden) save(); }); addEventListener('pagehide', save);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
