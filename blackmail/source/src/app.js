const $ = s => document.querySelector(s), R = Rules, W = R.WHAT, esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = { get(k) { try { return JSON.parse(localStorage.getItem('blackmail-' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('blackmail-' + k, JSON.stringify(v)); } catch (e) {} } };
const uid = () => Math.random().toString(36).slice(2, 12), now = () => Date.now(), $k = n => `$${n}k`;
const cut = (t, tag = 'span') => `<${tag} class="rs">${esc(t)}</${tag}>`;
const face = (o, c = '') => `<span class="photo f${Math.abs(Math.floor(+o.face) || 0) % 6} ${c}" aria-hidden="true">${esc([...String(o.name || '?').trim()][0] || '?').toUpperCase()}</span>`;

/* ---------- state ---------- */
let room = null, me = null, solo = false, start = null, S = null, U = {}, lastKey = '', prefs = store.get('prefs') || { name: '', face: Math.floor(Math.random() * 6), sound: true };
const BOTS = [['Silas', 4], ['Vince', 3], ['Mara', 0]];
const freshG = n => ({ n, in: {}, lock: {}, msgs: [] });
const blobs = () => { const o = room ? Object.values(room.blobs) : []; return me ? [me, ...o] : o; };
const host = () => blobs().filter(b => b.host && now() - (b.made || 0) < 432e5).sort((a, b) => a.made - b.made)[0];
const mine = () => start ? start.order.indexOf(me.id) : -1;
const P = p => ({ name: start.names[p], face: start.faces[p] });
const nm = p => esc(start.names[p]);
const inGame = () => blobs().filter(b => b.g && start && b.g.n === start.n);
function locks() { const L = {}; inGame().forEach(b => { if (!start.order.includes(b.id)) return; for (const k in b.g.lock) { const l = b.g.lock[k]; if (l && (!L[k] || l.t < L[k].t)) L[k] = l; } }); return L; }
function msgs(k) { const o = [], h = start.order[0]; inGame().forEach(b => { const p = start.order.indexOf(b.id); if (p < 0 || !Array.isArray(b.g.msgs)) return; b.g.msgs.forEach(m => { if (m && m.k === k && (m.from === p || (b.id === h && start.bots[m.from]))) o.push(m); }); }); return o.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); }
const input = (p, k) => { const b = inGame().find(x => x.id === start.order[p]); return b && b.g.in ? b.g.in[k] : null; };
const ready = (p, k) => start.bots[p] || (R.isDeal(k) ? !!(input(p, k) || {}).done : !!input(p, k));
const online = p => { if (solo || start.bots[p] || start.order[p] === me.id) return true; const b = room.blobs[start.order[p]]; return !!b && !b.gone && (b.first ? now() - b.seen < 70000 : now() - b.heard < 50000); };
const save = () => { if (me && room && !solo && !room.stash && !me.gone) store.set('game', { me, code: room.code, t: now() }); };
const push = () => { if (solo) store.set('solo', { me, start }); else { save(); room.push(); } };
function phaseStart() { const L = S.k ? locks()[S.k - 1] : null; return Math.min(now(), L ? L.t : start.t); }
function dur() { if (solo) return Infinity; const d = S.deal ? (S.round === 1 ? 140 : 110) : (S.round === 1 ? 80 : 50) + (S.reveals.length ? 12 : 0); return d * 1000 * (window.BLACKMAIL_SPEED || 1); }

function sync() { // rebuild the game from everyone's moves
  if (!me) { S = null; return; }
  const h = solo ? null : host();
  if (!solo) {
    if (h && h.start && (!start || start.n !== h.start.n) && h.start.order.includes(me.id)) { start = h.start; if (!me.g || me.g.n !== start.n) { me.g = freshG(start.n); push(); } U = { tab: null, seen: {}, sheet: null, shown: {} }; const L = locks(); if (L[0]) U.shown = { back: true }; }
    if (h && h.start && !h.start.order.includes(me.id)) start = null;
  }
  S = start ? R.replay(start, locks(), msgs) : null;
}
function refresh() { sync(); if (S) { const key = start.n + ':' + S.k; if (key !== lastKey) { lastKey = key; stepped(); } } draw(); }

function stepped() {
  const p = mine(), k = S.k; U.allIn = 0; U.exp = null;
  if (U.shown.back) { U.shown = {}; U.sheet = S.deal ? { k: 'report' } : null; if (U.tab === null) U.tab = R.others(p)[0]; return; }
  if (U.tab === null || U.tab === undefined) U.tab = R.others(p)[0];
  if (S.deal) { U.sheet = { k: 'report' }; snd(S.report.priv[p].some(x => x.i === 'bad') ? 'bad' : 'paper'); botPlan(); }
  else if (S.reveals.length) { U.sheet = { k: 'reveal', i: 0 }; snd('sting'); }
  else if (k === 0) U.sheet = { k: 'secret', first: true };
  else U.sheet = null;
}

/* the clock: one phone locks each step, and another takes over if that phone goes quiet */
setInterval(() => {
  if (room && !solo) { if (!room.lastBeat || now() - room.lastBeat > 20000) { room.lastBeat = now(); if (room.synced) room.push(); } }
  if (!S || S.over) { if (room && !S) draw(); return; }
  const left = phaseStart() + dur() - now(), c = $('#clock');
  if (c) { const s = Math.max(0, Math.ceil(left / 1000)); c.textContent = solo ? '' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); c.classList.toggle('low', !solo && s <= 10); if (!solo && s <= 10 && s > 0 && s !== U.hb && !ready(mine(), S.k)) { U.hb = s; snd('heart'); } }
  if (solo || room.synced) tryLock(left); botTick(); if (!solo) draw();
}, 500);
function tryLock(left) {
  if (!S || S.over) return; const k = S.k, humans = [0, 1, 2].filter(p => !start.bots[p]);
  const due = humans.every(p => ready(p, k) || !online(p)) || left < -800; if (!due) { U.allIn = 0; return; }
  if (!U.allIn) U.allIn = now(); if (now() - U.allIn < humans.filter(online).indexOf(mine()) * 6000) return;
  const d = [0, 1, 2].map(p => start.bots[p] ? (S.deal ? R.botDeal(S, p) : R.botMove(S, p)) : input(p, k) || null);
  me.g.lock[k] = { t: now(), d }; push(); refresh();
}
function act(v) { if (!S || S.over) return; me.g.in[S.k] = v; push(); snd('snip'); U.sheet = null; tryLock(1); refresh(); }
function sendMsg(m, from = mine()) { if (!S || !S.deal) return; if (me.g.msgs.filter(x => x.k === S.k && x.from === from).length > 60) return; me.g.msgs.push({ k: S.k, id: uid(), t: now(), from, ...m }); push(); refresh(); }

/* ---------- bots talking ---------- */
let plans = [];
const clueText = c => { const t = R.PARTS[c.part][c.v]; return c.part === 0 ? `they ${t}` : c.part === 1 ? `it happened ${t}` : `${t} saw it`; };
const say = (c, who) => c.not ? (c.part === 0 ? `${who} never ${W[c.v]}` : c.part === 1 ? `It didn’t happen ${R.WHERE[c.v]}` : `${R.WHO[c.v]} saw nothing`.replace(/^./, x => x.toUpperCase())) : (c.part === 0 ? `${who} ${W[c.v]}` : c.part === 1 ? `It happened ${R.WHERE[c.v]}` : `${R.WHO[c.v]} saw it`.replace(/^./, x => x.toUpperCase()));
const youSay = c => c.part === 0 ? `you ${W[c.v]}` : c.part === 1 ? `it happened ${R.WHERE[c.v]}` : `${R.WHO[c.v]} saw you`;
const later = (s, f) => plans.push({ at: now() + s * 1000 * (window.BLACKMAIL_SPEED || 1), k: S.k, n: start.n, f });
const isTalker = () => S && start.order[0] === me.id;
const one = a => a[Math.floor(Math.random() * a.length)];
function botPlan() {
  plans = []; if (!isTalker()) return;
  [0, 1, 2].filter(b => start.bots[b]).forEach(b => [0, 1, 2].filter(h => !start.bots[h]).forEach(h => {
    const know = S.files[b].filter(c => c.about === h && !c.not), last = know[know.length - 1], other = R.others(b).find(x => x !== h);
    if (last && !S.exposed[h] && Math.random() < .3 + know.length * .2) later(4 + Math.random() * 6, () => { sendMsg({ to: h, type: 'txt', x: `I know ${youSay(last)}.` }, b); sendMsg({ to: h, type: 'ask', n: 2 + Math.floor(Math.random() * 3), x: one(['Pay up or I talk.', 'My silence isn’t free.', `${start.names[other]} would love to hear this.`]) }, b); });
    else if (Math.random() < .5) later(5 + Math.random() * 8, () => sendMsg({ to: h, type: 'txt', x: one([`Pretty sure ${start.names[other]} is robbing us.`, 'I’ve got nothing on you. Yet.', `Want to team up on ${start.names[other]}?`, 'I know where you were that night.', 'Someone was outside my house last night.', S.lead === h ? 'You’re doing well. Too well.' : 'Sleep well tonight.']) }, b));
  }));
}
function botHear(m) {
  const b = m.to, h = m.from, other = R.others(b).find(x => x !== h), kn = S.now.files[b].filter(c => c.about === other && !c.not && c.src !== 'sent');
  if (m.type === 'ask') { const pay = m.n <= S.now.left[b] && m.n <= 5 && !S.exposed[b] && Math.random() < .65 - m.n * .08; later(2.5, () => pay ? sendMsg({ to: h, type: 'pay', n: m.n, re: m.id }, b) : sendMsg({ to: h, type: 'no', re: m.id, x: one(['You’re bluffing.', 'Go on then. Tell them.', 'Not a chance.', 'Try that again and see what happens.']) }, b)); }
  if (m.type === 'pay') { const c = one(kn); later(2, () => c && !S.exposed[other] && m.n >= 2 && Math.random() < .65 ? sendMsg({ to: h, type: 'clue', c: { about: c.about, part: c.part, v: c.v } }, b) : sendMsg({ to: h, type: 'txt', x: one(['We never spoke.', 'Your secret’s safe. For now.', 'Smart. Keep it that way.']) }, b)); }
  if (m.type === 'clue') later(2, () => sendMsg({ to: h, type: 'txt', x: one(['Interesting. I owe you one.', 'I knew it.', 'Is this real?']) }, b));
  if (m.type === 'txt' && Math.random() < .8) later(2 + Math.random() * 2, () => sendMsg({ to: h, type: 'txt', x: /\?/.test(m.x) ? one(['Maybe. What’s it worth to you?', 'Ask me with cash.', `Ask ${start.names[other]}.`, 'No comment.']) : one(['I’ve seen the photos.', 'I don’t believe you.', 'Keep talking.', 'That’s what they all say.', `${start.names[other]} told me the opposite.`]) }, b));
}
let heard = new Set();
function botTick() {
  if (!isTalker() || !S.deal) return;
  S.now.list.forEach(m => { if (!start.bots[m.from] && start.bots[m.to] && !heard.has(m.id)) { heard.add(m.id); if (now() - m.t < 9000) botHear(m); } });
  const go = plans.filter(p => p.at <= now()); plans = plans.filter(p => p.at > now()); go.forEach(p => { if (p.k === S.k && p.n === start.n && S.deal) p.f(); });
}

/* ---------- sound ---------- */
let AC; function snd(k) {
  if (!prefs.sound) return; try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const t = AC.currentTime;
    const tone = (f, a, d, ty = 'triangle', v = .12, f2) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t + a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d); g.gain.setValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.001, t + a + d); o.connect(g).connect(AC.destination); o.start(t + a); o.stop(t + a + d); };
    const hiss = (a, d, fr, v = .2) => { const b = AC.createBuffer(1, AC.sampleRate * d, AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = fr; g.gain.value = v; s.connect(f).connect(g).connect(AC.destination); s.start(t + a); };
    ({ snip: () => { hiss(0, .04, 1900, .5); tone(70, 0, .16, 'sine', .3, 40); }, paper: () => hiss(0, .22, 2600, .25), cash: () => { hiss(0, .07, 3200, .3); hiss(.1, .07, 3000, .3); hiss(.2, .12, 2700, .3); }, bad: () => tone(190, 0, .4, 'sawtooth', .08, 70), msg: () => { tone(196, 0, .5, 'sine', .16); tone(207, 0, .5, 'sine', .1); }, heart: () => { tone(58, 0, .16, 'sine', .5, 38); tone(52, .22, .2, 'sine', .4, 34); }, sting: () => { tone(46, 0, 2.8, 'sawtooth', .16); tone(48.5, 0, 2.8, 'sawtooth', .14); tone(415, .5, 2.2, 'sine', .035, 392); tone(440, .5, 2.2, 'sine', .035, 466); hiss(0, .5, 300, .7); }, win: () => [73, 110, 147, 175].forEach((f, i) => tone(f, i * .22, 2, 'triangle', .13)) })[k]();
  } catch (e) {}
}

/* ---------- drawing ---------- */
const set = (sel, h) => { const e = $(sel); if (e && e._h !== h) { e._h = h; e.innerHTML = h; return true; } };
const btn = (a, t, c = '', x = '') => `<button class="btn ${c}" data-a="${a}" ${x}>${t}</button>`;
function shell(k, h) { const e = $('#screen'); if (e._k !== k) { e._k = k; e.innerHTML = h; } }
function draw() {
  if (!me) home(); else if (!start) lobby(); else if (S.over) end(); else game();
  sheet();
}
function home() {
  shell('home', `<div class="home"><div class="demo" aria-hidden="true"><div class="msg">I know what you did.</div><div class="msg me">No you don’t.</div><div class="msg ask2"><b>Pay me $5k</b>Or I tell everyone.</div></div>${cut('Blackmail', 'h1')}
  <p>Three partners. Three secrets. One of you talks.</p><div class="go" id="go"></div></div>`);
  const g = store.get('game'), so = store.get('solo'), back = g && now() - g.t < 6 * 36e5 ? btn('rejoin', `Rejoin lobby ${esc(g.code)}`, 'y') : '';
  set('#go', `${back}<div class="row">${btn('open:create', 'Create lobby', back ? 'p' : 'y')}${btn('open:join', 'Join lobby', 'p')}</div><div class="row">${btn(so ? 'resume' : 'open:solo', so ? 'Resume practice' : 'Practise')}${btn('open:how', 'How to play')}</div>`);
}
function lobby() {
  shell('lobby', `<div class="lob" id="lob"></div><div class="foot" id="foot"></div>`);
  const h = host(), all = blobs().filter(b => b.name && !b.gone && (b.id === me.id || now() - Math.max(b.heard && !b.first ? b.heard : 0, b.seen || 0) < 90000)).sort((a, b) => (b.host ? 1 : 0) - (a.host ? 1 : 0) || a.made - b.made), seats = all.slice(0, 3), am = me.host, conn = room.up;
  if (room.broken) { set('#lob', `<h2>Lobbies only work from the game’s web link</h2><p>You can still practise with bots here.</p>`); set('#foot', btn('quit', 'Back', 'p')); return; }
  if (!conn) { set('#lob', `<h2>${now() - room.born > 12000 ? 'Couldn’t reach the lobby' : 'Connecting'}</h2><p>${now() - room.born > 12000 ? 'Check your internet. The game keeps trying, or you can go back and practise with bots.' : 'This takes a few seconds.'}</p>`); set('#foot', btn('quit', 'Back', 'p')); return; }
  if (!h && now() - room.syncedAt > 6000) { set('#lob', `<h2>No lobby with the code ${esc(room.code)}</h2><p>Check the code with whoever made the lobby. They need the game open.</p>`); set('#foot', btn('quit', 'Try another code', 'y')); return; }
  if (!h) { set('#lob', '<h2>Finding the lobby</h2>'); set('#foot', btn('quit', 'Back', 'p')); return; }
  const full = !seats.some(b => b.id === me.id) || (h.start && !h.start.order.includes(me.id));
  if (full && !am) { set('#lob', `<h2>This lobby is full</h2><p>Blackmail takes three players. You’ll get in if someone leaves before the game starts.</p>`); set('#foot', btn('quit', 'Back', 'p')); return; }
  const need = 3 - seats.length, rdy = seats.every(b => b.host || b.ready);
  set('#lob', `<div class="code">${cut(room.code)}<b>Your lobby code</b>${btn('share', U.copied ? 'Invite copied' : 'Send invite', 'y')}</div><div class="seats">${[0, 1, 2].map(i => { const b = seats[i]; return b ? `<div class="seat">${face(b)}${esc(b.name)}<small>${b.host ? 'Made the lobby' : b.ready ? 'Ready' : 'Not ready'}</small></div>` : `<div class="seat"><div class="no">Empty seat</div></div>`; }).join('')}</div>${am ? `<p>${need ? `Waiting for ${need === 1 ? 'one more player' : 'two more players'}. Bots can fill empty seats.` : rdy ? 'Everyone’s ready.' : 'Waiting for everyone to tap Ready.'}</p>` : `<p>${esc(h.name)} starts the game once everyone’s ready.</p>`}`);
  set('#foot', `${am ? btn('begin', need ? `Start with ${need} bot${need > 1 ? 's' : ''}` : 'Start game', 'y', rdy ? '' : 'disabled') : btn('ready', me.ready ? 'Not ready after all' : 'Ready', me.ready ? 'n' : 'y')}<div class="row">${btn('open:how', 'How to play', 's')}${btn('open:quit', 'Leave', 's')}</div>`);
}
const ICO = { menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M3 6h18M3 12h18M3 18h18"/></svg>' };
function game() {
  shell('game', `<div class="top"><span class="r" id="rd"></span><span class="clock" id="clock"></span><span class="c" id="cash"></span><button class="ico" data-a="open:menu" aria-label="Menu">${ICO.menu}</button></div><div id="net"></div><div class="riv" id="riv"></div><div class="main" id="main"></div><div class="foot" id="foot"></div>`);
  const p = mine(), o = R.others(p), k = S.k, my = input(p, k), chatting = S.deal;
  set('#rd', S.round === R.ROUNDS ? 'Last round' : `Round ${S.round} of ${R.ROUNDS}`); set('#cash', $k(S.now.cash[p]));
  set('#net', !solo && !room.up ? '<div class="net">Connection lost. Getting you back in.</div>' : '');
  if (chatting && !U.sheet) U.seen[U.tab] = S.now.list.filter(m => m.from === U.tab && m.to === p).length + ':' + k;
  const unread = q => { const n = S.now.list.filter(m => m.from === q && m.to === p).length, [a, b] = (U.seen[q] || '0:-1').split(':'); return n - (+b === k ? +a : 0); };
  set('#riv', o.map(q => { const n = chatting ? unread(q) : 0, st = !online(q) ? 'Lost connection' : ready(q, k) && !start.bots[q] ? (chatting ? 'Done talking' : 'Locked in') : S.exposed[q] ? 'Secret’s out' : S.lead === q ? 'In the lead' : chatting ? 'Tap to talk' : 'Choosing a move'; return `<button class="snap ${chatting && U.tab === q ? 'on' : ''}" data-a="${chatting ? 'tab' : 'file'}:${q}">${face(P(q), S.exposed[q] ? 'out' : '')}<span><b>${nm(q)}</b><small>${st}</small></span>${n ? `<i>${n}</i>` : ''}</button>`; }).join(''));
  const total = S.now.list.filter(m => m.to === p).length; if (total > (U.tot || 0) && U.totk === k) snd(S.now.list.filter(m => m.to === p).pop().type === 'pay' ? 'cash' : 'msg'); U.tot = total; U.totk = k;
  chatting ? talkView(p, my) : moveView(p, o, my);
}
function moveView(p, o, my) {
  const ev = R.event(S), E = R.EVENTS[ev], live = o.some(q => !S.exposed[q]);
  const evh = E ? `<div class="ev"><b>${E[0]}.</b> ${E[1]}</div>` : '';
  if (my) {
    const names = { work: 'Work', skim: 'Skim', dig: 'Dig', cover: 'Cover up' }, w = o.filter(q => !ready(q, S.k)).map(nm);
    set('#main', `${evh}<div class="wait">${cut(names[my.a])}<p>${my.a === 'dig' ? `You’re digging into ${nm(my.t)}. ` : ''}${w.length ? `Waiting for ${w.join(' and ')}.` : 'Everyone’s locked in.'}</p></div>`);
  } else {
    const hint = S.round === 1 ? (solo ? '<div class="hint">You all pick in secret at the same time. Digging early is smart, because you need three parts to expose someone.</div>' : '') : solo && S.round === 2 ? '<div class="hint">Skimming pays best, but it backfires if a second person skims too.</div>' : '';
    set('#main', `${evh}${hint}<h2 class="ask">What’s your move?</h2><div class="moves">
    <button class="move" data-a="do:work">${cut('Work')}<span>Safe money. Nobody can touch it.</span><strong>+${$k(ev === 'bonus' ? 6 : 3)}</strong></button>
    <button class="move" data-a="do:skim">${cut('Skim')}<span>Steal from the company. Lose $3k if anyone else skims too.</span><strong>+$6k</strong></button>
    <button class="move" data-a="open:dig" ${live ? '' : 'disabled'}>${cut('Dig')}<span>${live ? 'Uncover part of someone’s secret.' : 'Nobody has a secret left.'}</span><strong>${ev === 'lips' ? '2 clues' : '1 clue'}</strong></button>
    <button class="move" data-a="do:cover">${cut('Cover up')}<span>Anyone digging into you gets a fake clue, and you learn who.</span><strong>+$1k</strong></button></div>`);
  }
  set('#foot', `<div class="row">${btn('open:secret', 'My secret', 's')}${btn('file:' + (U.tab ?? o[0]), 'Evidence', 's')}</div>`);
}
function bubble(m, p, list) {
  const mineIt = m.from === p, c = mineIt ? 'me' : '', r = list.find(x => x.re === m.id);
  if (m.type === 'pay') return `<div class="msg ${c} pay">${mineIt ? 'You paid' : `${nm(m.from)} paid you`} ${$k(m.n)}</div>`;
  if (m.type === 'clue') return `<div class="msg ${c} clue"><small>${mineIt ? 'You shared evidence' : 'Evidence from their file'} on ${m.c.about === p ? 'you' : nm(m.c.about)}</small><br><b>${esc(say(m.c, start.names[m.c.about]))}.</b></div>`;
  if (m.type === 'ask') return `<div class="msg ${c} ask2"><b>${mineIt ? 'You want' : 'Pay me'} ${$k(m.n)}</b>${esc(m.x || '')}${r ? `<small><br>${r.type === 'pay' ? 'Paid' : 'Refused'}</small>` : mineIt || input(p, S.k)?.done ? '<small><br>No answer yet</small>' : `<div class="row">${btn(`payask:${m.id}`, 'Pay', 'y s', S.now.left[p] < m.n ? 'disabled' : '')}${btn(`noask:${m.id}`, 'Refuse', 's')}</div>`}</div>`;
  return `<div class="msg ${c}">${m.type === 'no' && !m.x ? 'No deal.' : esc(String(m.x || '').slice(0, 200))}</div>`;
}
function talkView(p, my) {
  const q = U.tab, L = S.now.list.filter(m => (m.from === q && m.to === p) || (m.from === p && m.to === q)), old = S.msgs.filter(m => (m.from === q && m.to === p) || (m.from === p && m.to === q)), done = my && my.done, el = $('#main');
  let h = '', lr = 0; old.forEach(m => { if (m.r !== lr) h += `<p class="old">Round ${lr = m.r}</p>`; h += bubble(m, p, old).replace(/<div class="row">.*?<\/div>/, ''); });
  const hint = solo && S.round < 3 ? `<div class="hint">${S.round === 1 ? 'Now you talk. Lie, trade clues, ask for money. Nobody has to keep their word.' : 'Know a real clue about someone? Demand cash to keep quiet.'}</div>` : '';
  const ch = set('#main', `${hint}<div class="chat">${h}${h ? `<p class="old">This round</p>` : ''}${L.length ? L.map(m => bubble(m, p, L)).join('') : `<p class="empty">Only you and ${nm(q)} can see this chat.</p>`}</div>`);
  if (ch || el._q !== q) { el._q = q; el.scrollTop = 1e6; }
  const w = R.others(p).filter(x => !ready(x, S.k)).map(nm), acc = my && my.acc;
  set('#foot', done ? `<p style="text-align:center">${acc ? `You’re about to expose ${nm(acc.t)}. ` : ''}${w.length ? `Waiting for ${w.join(' and ')}.` : 'Moving on.'}</p>${solo ? '' : btn('undone', 'Keep talking', 'p s')}` :
    `<div class="tools">${btn('money:ask', 'Demand', 'p s')}${btn('money:pay', 'Pay', 'p s')}${btn('open:clue', 'Evidence', 'p s')}${btn('open:report', 'News', 'p s')}</div><form class="say" id="say"><input id="tx" maxlength="160" autocomplete="off" enterkeyhint="send" aria-label="Message" placeholder="Message"><button class="btn y">Send</button></form><div class="row">${btn(acc ? 'unacc' : 'open:expose', acc ? `Cancel exposing ${nm(acc.t)}` : 'Expose someone', 'r s')}${btn('done', 'I’m done talking', 's')}</div>`);
}
const secretText = (p, who) => { const s = S.secret[p]; return `${who} <mark>${W[s[0]]}</mark> <mark>${R.WHERE[s[1]]}</mark>, and <mark>${R.WHO[s[2]]}</mark> saw it.`; };
const srcText = c => c.src === 'dig' ? `You dug this up in round ${c.r}` : c.src === 'leak' ? `Evidence left behind in round ${c.r}` : c.src === 'tip' ? `Anonymous tip in round ${c.r}` : `${nm(c.from)} sent this in round ${c.r}`;
function report() {
  const p = mine(), r = S.report, me_ = r.priv[p], li = (c, t) => `<li class="li ${c}">${t}</li>`;
  const cl = r.clues.filter(c => c.p === p), out = [];
  me_.forEach(x => out.push(li({ cash: 'cash', bad: 'bad', ok: '' }[x.i], x.caught !== undefined ? `You caught <b>${nm(x.caught)}</b> digging into you. They got a fake clue.` : x.x)));
  cl.forEach(c => out.push(li('good', `<b>${esc(say(c, start.names[c.about]))}.</b><br>${c.src === 'dig' ? `Your dig on ${nm(c.about)}. It’s fake if they covered up.` : c.src === 'leak' ? `${nm(c.about)} skimmed and left this behind. It’s real.` : `An anonymous tip about ${nm(c.about)}, because you’re coming last. It’s real.`}`)));
  const nw = r.news.map(n => n.k === 'caught' ? li('', `Caught skimming: <b>${n.who.map(q => q === p ? 'you' : nm(q)).join(' and ')}</b>.`) : n.k === 'skim' ? li('', '<b>$6k went missing</b> from the company. Nobody was caught.') : li('', `<b>${['', 'One person', 'Two people', 'All three of you'][n.n]}</b> went digging.`));
  if (r.books) nw.push(li('', 'Open books: ' + [0, 1, 2].map(q => `<b>${q === p ? 'You' : nm(q)}</b> ${$k(r.books[q])}`).join(', ')));
  return `${cut('Round ' + r.r)}<ul class="find">${out.join('')}</ul>${nw.length ? `<h3 class="h3">Everyone knows</h3><ul class="find">${nw.join('')}</ul>` : ''}${S.lead !== null ? `<p>${S.lead === p ? 'You’re' : nm(S.lead) + ' is'} in the lead.</p>` : ''}${btn('close', 'Start talking', 'y')}`;
}
const HOW = `${cut('How to play')}<div class="how"><p>You three run a company together. Each of you has a secret with three parts: what you did, where, and who saw it. <b>The richest player after 8 rounds wins.</b></p></div>
<div class="how">${cut('Move')}<p>Everyone picks one in secret.</p><ul><li><b>Work:</b> $3k, always safe.</li><li><b>Skim:</b> steal $6k. If two people skim, both get caught and lose $3k. You might also leave a real clue behind.</li><li><b>Dig:</b> find one part of a rival’s secret.</li><li><b>Cover up:</b> $1k. Anyone digging into you gets a fake clue, and you find out who it was.</li></ul></div>
<div class="how">${cut('Talk')}<p>Message each rival in private. Demand money, pay them, or show evidence from your file. You can lie in messages, and nobody has to keep a deal.</p></div>
<div class="how">${cut('Expose')}<p>Guess all three parts of someone’s secret. Get it right and you take <b>half their cash</b>. Get any part wrong and you pay them $4k. A secret can only come out once.</p></div>
<div class="how">${cut('Good to know')}<ul><li>No two secrets share a part, so cross your own off everyone else’s.</li><li>Dig the same part twice. If the answers differ, one is fake.</li><li>Whoever’s last gets a free tip each round.</li><li>Rounds 3, 5 and 7 have a twist that changes the rules.</li><li>Money you’re paid can’t be spent until the next round.</li></ul></div>`;
function sheet() {
  const s = U.sheet, e = $('#sheet'); if (!s) { set('#sheet', ''); return; }
  const p = S ? mine() : 0; let h = '';
  if (s.k === 'who') h = `${cut({ create: 'New lobby', join: 'Join lobby', solo: 'Practice' }[s.m])}${s.m === 'join' ? `<label>Lobby code<input id="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(s.code || '')}"></label>` : ''}<label>Your name<input id="name" maxlength="12" autocomplete="off" value="${esc(prefs.name)}"></label>${btn('enter:' + s.m, { create: 'Create lobby', join: 'Join lobby', solo: 'Start practice' }[s.m], 'y')}${btn('close', 'Back', 'n')}`;
  if (s.k === 'how') h = HOW + btn('close', 'Got it', 'y');
  if (s.k === 'menu') h = `${solo ? '' : `<p><b>Lobby code: ${esc(room.code)}</b><br>If your phone locks or drops out, open the game link again and tap Rejoin.</p>`}${btn('open:how', 'How to play', 'n')}${btn('sound', prefs.sound ? 'Turn sound off' : 'Turn sound on', 'n')}${btn('open:quit', 'Leave game', 'r')}${btn('close', 'Back to the game', 'y')}`;
  if (s.k === 'quit') h = `<h2 class="title">Leave this ${start ? 'game' : 'lobby'}?</h2><p>${solo ? 'Your practice game ends.' : start ? 'The other two keep playing, and you’ll work every round.' : 'You can join again with the code.'}</p>${btn('quit', 'Leave', 'r')}${btn('close', 'Stay', 'y')}`;
  if (S) {
    if (s.k === 'secret') h = `${cut('Your secret')}<p class="sec">${secretText(p, 'You')}</p><p>${S.exposed[p] ? 'It’s out, so nobody can use it against you now.' : 'Keep this screen to yourself. If someone works out all three parts, they take half your cash.'}</p>${btn('close', s.first ? 'Hide it and start' : 'Hide it', 'y')}`;
    if (s.k === 'dig') h = `${cut('Dig')}<b>Whose secret?</b><div class="two">${R.others(p).map(q => `<button class="pickp ${s.t === q ? 'on' : ''}" data-a="dt:${q}" ${S.exposed[q] ? 'disabled' : ''}>${face(P(q), S.exposed[q] ? 'out' : '')}${nm(q)}</button>`).join('')}</div><b>Which part?</b><div class="opts h">${R.PART.map((n, j) => `<button class="opt ${s.j === j ? 'on' : ''}" data-a="dj:${j}">${n}${s.t !== undefined && S.files[p].filter(c => c.about === s.t && c.part === j && !c.not).length ? `<small>${S.files[p].filter(c => c.about === s.t && c.part === j && !c.not).length}</small>` : ''}</button>`).join('')}</div>${s.t !== undefined && S.files[p].some(c => c.about === s.t) ? '<p>The pale number is how many clues you already have.</p>' : ''}${btn('dig', s.t === undefined || s.j === undefined ? 'Pick a person and a part' : `Dig into ${nm(s.t)}`, 'y', s.t === undefined || s.j === undefined ? 'disabled' : '')}${btn('close', 'Back', 'n')}`;
    if (s.k === 'file') { const F = S.now.files[p].filter(c => c.about === s.q); h = `${cut('Evidence')}<div class="two">${R.others(p).map(q => `<button class="pickp ${s.q === q ? 'on' : ''}" data-a="file:${q}">${face(P(q), S.exposed[q] ? 'out' : '')}${nm(q)}</button>`).join('')}</div>${S.exposed[s.q] ? `<p class="sec">${secretText(s.q, nm(s.q))}</p>` : R.PART.map((n, j) => { const c = F.filter(x => x.part === j); return `<h3 class="h3">${n}</h3>${c.length ? `<ul class="find">${c.map(x => `<li class="${x.not ? '' : 'li good'}"><b>${esc(say(x, start.names[s.q]))}.</b><br>${srcText(x)}</li>`).join('')}</ul>` : '<p>Nothing yet.</p>'}`; }).join('')}${btn('close', 'Back', 'y')}`; }
    if (s.k === 'expose') {
      const F = S.now.files[p], q = s.t; h = `${cut('Expose')}<p>Get all three right to take half their cash. Get one wrong and you pay them $4k.</p><div class="two">${R.others(p).map(x => `<button class="pickp ${q === x ? 'on' : ''}" data-a="et:${x}" ${S.exposed[x] ? 'disabled' : ''}>${face(P(x), S.exposed[x] ? 'out' : '')}${nm(x)}</button>`).join('')}</div>`;
      if (q !== undefined) h += R.PARTS.map((a, j) => `<h3 class="h3">${R.PART[j]}</h3><div class="opts">${a.map((t, v) => { const c = F.filter(x => x.about === q && x.part === j && x.v === v), n = c.filter(x => !x.not).length, no = S.secret[p][j] === v || c.some(x => x.not && x.src === 'tip'); return `<button class="opt ${s.g[j] === v ? 'on' : ''} ${no ? 'no' : ''}" data-a="eg:${j}:${v}"><span>${t[0].toUpperCase() + t.slice(1)}</span>${n ? `<small>${n} clue${n > 1 ? 's' : ''}</small>` : ''}</button>`; }).join('')}</div>`).join('') + btn('expose', s.g.includes(null) ? 'Pick all three parts' : `Expose ${nm(q)} this round`, 'r', s.g.includes(null) ? 'disabled' : '');
      h += btn('close', 'Back', 'n');
    }
    if (s.k === 'money') { const q = U.tab, max = s.m === 'pay' ? S.now.left[p] : 20; s.n = Math.max(1, Math.min(s.n, Math.max(1, max))); h = `${cut(s.m === 'pay' ? 'Pay' : 'Demand')}<p>${s.m === 'pay' ? (max < 1 ? 'You have nothing left to spend this round.' : `${nm(q)} gets this straight away, and you can’t take it back.`) : `${nm(q)} can pay or refuse.`}</p><div class="step"><button data-a="n:-1" aria-label="Less">−</button><div class="big">${$k(s.n)}</div><button data-a="n:1" aria-label="More">+</button></div>${s.m === 'ask' ? `<div class="opts">${['Pay up or I talk.', `I’ll tell you what I know about ${start.names[R.others(p).find(x => x !== q)]}.`, 'Split it with me.'].map((t, i) => `<button class="opt ${s.x === i ? 'on' : ''}" data-a="mx:${i}">${esc(t)}</button>`).join('')}</div>` : ''}${btn('money', s.m === 'pay' ? `Pay ${nm(q)} ${$k(s.n)}` : `Demand ${$k(s.n)}`, 'y', max < 1 ? 'disabled' : '')}${btn('close', 'Back', 'n')}`; }
    if (s.k === 'clue') { const q = U.tab, F = S.now.files[p].map((c, i) => [c, i]).filter(([c]) => c.about !== q && !S.exposed[c.about]); h = `${cut('Show')}<p>Send ${nm(q)} evidence from your file. It arrives stamped as real evidence, even if you were given a fake.</p>${F.length ? `<div class="opts">${F.map(([c, i]) => `<button class="opt" data-a="clue:${i}"><span>${esc(say(c, start.names[c.about]))}</span></button>`).join('')}</div>` : `<p><b>You have nothing to show them yet.</b> You can still make something up in a message.</p>`}${btn('file:' + q, `See your evidence on ${nm(q)}`, 'n')}${btn('close', 'Back', 'n')}`; }
    if (s.k === 'report' && S.report) h = report();
    if (s.k === 'reveal') { const a = S.reveals[s.i]; if (a) h = `${cut(a.ok ? 'Exposed' : 'Wrong')}<div class="rev">${face(P(a.t), a.ok ? 'rip' : '')}<p>${a.by === p ? 'You' : `<b>${nm(a.by)}</b>`} tried to expose ${a.t === p ? '<b>you</b>' : `<b>${nm(a.t)}</b>`}${a.ok ? ` and got every part right. ${a.by === p ? 'You take' : 'They take'} <b>${$k(a.n)}</b>.` : ` and got it wrong. ${a.by === p ? 'You pay' : 'They pay'} <b>${$k(a.n)}</b>.`}</p></div>${a.ok ? `<p class="sec">${secretText(a.t, a.t === p ? 'You' : nm(a.t))}</p>` : a.by === p || a.t === p ? `<p>The guess was: ${W[a.g[0]]} ${R.WHERE[a.g[1]]}, seen by ${R.WHO[a.g[2]]}.</p>` : ''}${btn('nextrev', s.i + 1 < S.reveals.length ? 'Next' : S.over ? 'See who won' : 'Next round', 'y')}`; }
  }
  const sc = e.firstChild && e._s === s.k ? e.firstChild.scrollTop : 0;
  if (set('#sheet', h ? `<div class="sh" role="dialog" ${e._s === s.k ? 'style="animation:none"' : ''}>${h}</div>` : '') && sc) e.firstChild.scrollTop = sc; e._s = s.k;
}
function end() {
  shell('end', `<div class="end" id="end"></div><div class="foot" id="foot"></div>`);
  const p = mine(), hi = Math.max(...S.cash), w = [0, 1, 2].filter(q => S.cash[q] === hi), rk = [0, 1, 2].sort((a, b) => S.cash[b] - S.cash[a]);
  if (!U.won && !U.sheet) { U.won = 1; snd(w.includes(p) ? 'win' : 'bad'); }
  const nw = q => q === p ? 'You' : nm(q), low = q => q === p ? 'you' : nm(q), done = { work: 'worked', skim: 'skimmed', cover: 'covered up' };
  const truth = S.log.map(l => { const t = l.m.map((m, q) => { if (m.a !== 'dig') return `${nw(q)} ${done[m.a]}${m.a === 'skim' && l.caught ? ' and got caught' : ''}`; const c = l.clues.filter(x => x.p === q && x.src === 'dig'), fk = c.some(x => x.v !== S.secret[m.t][x.part]); return `${nw(q)} dug into ${low(m.t)}${fk ? ' and fell for a fake' : ''}`; }).join('. ');
    const py = l.pays.map(x => ` ${nw(x.from)} paid ${low(x.to)} ${$k(x.n)}.`).join(''), rv = l.reveals.map(a => ` ${a.ok ? `${nw(a.by)} exposed ${low(a.t)} for ${$k(a.n)}` : `${nw(a.by)} accused ${low(a.t)} and got it wrong`}.`).join(''); return `<div><b>Round ${l.r}</b><br>${t}.${py}${rv}</div>`; }).join('');
  set('#end', `<div class="win">${face(P(w[0]), S.exposed[w[0]] ? 'out' : '')}<div>${cut(w.length > 1 ? 'Tie' : w[0] === p ? 'You win' : 'Winner')}<p>${w.length > 1 ? `${w.map(nw).join(' and ')} finish on ${$k(hi)} each.` : `${w[0] === p ? 'You walk' : `<b>${nm(w[0])}</b> walks`} away with ${$k(hi)}.`}</p></div></div>
  ${rk.map(q => `<div class="pl">${face(P(q), S.exposed[q] ? 'out' : '')}<div><b>${nw(q)}</b><br>${S.exposed[q] ? 'Exposed. ' : 'Never exposed. '}${nw(q) === 'You' ? 'You' : 'They'} ${W[S.secret[q][0]]} ${R.WHERE[S.secret[q][1]]}, and ${R.WHO[S.secret[q][2]]} saw it.</div><strong>${$k(S.cash[q])}</strong></div>`).join('')}<h2 class="title">What really happened</h2><div class="truth">${truth}</div>`);
  set('#foot', `${solo || me.host ? btn('again', 'Play again', 'y') : `<p style="text-align:center">${esc((host() || {}).name || 'The lobby maker')} can start another game.</p>`}${btn('quit', 'Leave', 's')}`);
}
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); }

/* ---------- lobbies ---------- */
const AZ = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const newMe = h => ({ id: uid(), v: 0, name: prefs.name, face: prefs.face, host: !!h, made: now(), ready: false, seen: now(), g: null });
function connect(code, m) { me = m; solo = false; start = null; lastKey = ''; U = { sheet: null }; if (me.gone) delete me.gone; room = new Room(code, me, { change: () => { if (room) refresh(); }, save, playing: () => !!start }); save(); awake(); refresh(); }
function begin(order, names, faces, bots, n) {
  const st = { n, seed: uid() + uid(), t: now(), order, names, faces, bots }; plans = []; heard = new Set(); lastKey = '';
  me.g = freshG(n); U = { tab: null, seen: {}, sheet: null, shown: {} }; if (solo) start = st; else { me.start = st; start = st; } push(); refresh();
}
function beginLobby() {
  const seats = blobs().filter(b => b.name && !b.gone && (b.id === me.id || now() - Math.max(b.heard && !b.first ? b.heard : 0, b.seen || 0) < 90000)).sort((a, b) => (b.host ? 1 : 0) - (a.host ? 1 : 0) || a.made - b.made).slice(0, 3), names = seats.map(b => String(b.name).slice(0, 12)), faces = seats.map(b => b.face), ids = seats.map(b => b.id), bots = seats.map(() => false);
  names.forEach((x, i) => { if (names.indexOf(x) !== i) names[i] = x.slice(0, 10) + ' ' + (i + 1); });
  faces.forEach((f, i) => { f = Math.abs(Math.floor(+f) || 0) % 6; while (faces.slice(0, i).includes(f)) f = (f + 1) % 6; faces[i] = f; });
  addBots(ids, names, faces, bots); begin(ids, names, faces, bots, ((me.start || {}).n || 0) + 1);
}
function addBots(ids, names, faces, bots) { BOTS.forEach(([n, f]) => { if (ids.length < 3 && !names.includes(n)) { while (faces.includes(f)) f = (f + 1) % 6; ids.push('bot' + ids.length); names.push(n); faces.push(f); bots.push(true); } }); }
let lockS; async function awake() { try { lockS = await navigator.wakeLock.request('screen'); } catch (e) {} }
function quit() { if (room) { room.leave(!!start); store.set('game', null); } if (solo) store.set('solo', null); room = me = start = S = null; solo = false; U = { sheet: null }; lastKey = ''; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} draw(); }

const A = {
  open(k) { if (['create', 'join', 'solo'].includes(k)) U.sheet = { k: 'who', m: k }; else if (k === 'expose') U.sheet = { k, t: undefined, g: [null, null, null] }; else U.sheet = { k }; if (k === 'expose' && !S.exposed[U.tab]) A.et(U.tab); },
  close() { U.sheet = null; },
  sound() { prefs.sound = !prefs.sound; store.set('prefs', prefs); snd('msg'); },
  enter(m) {
    keepWho(); if (!prefs.name) { toast('Type your name first.'); $('#name').focus(); return; }
    if (m === 'solo') { me = newMe(true); solo = true; const ids = [me.id], names = [me.name], faces = [me.face], bots = [false]; addBots(ids, names, faces, bots); begin(ids, names, faces, bots, 1); return; }
    if (m === 'create') { connect([...crypto.getRandomValues(new Uint8Array(5))].map(x => AZ[x % 24]).join(''), newMe(true)); return; }
    const c = $('#code').value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== 5) { toast('The code has 5 letters.'); return; }
    const g = store.get('game'); if (g && g.code === c) A.rejoin(); else connect(c, newMe(false));
  },
  rejoin() { const g = store.get('game'); if (!g) return; const L = g.me.g && g.me.g.lock; if (L) g.me.g.lock = {}; connect(g.code, g.me); if (L) room.stash = L; },
  resume() { const g = store.get('solo'); if (!g) return; me = g.me; start = g.start; solo = true; lastKey = ''; U = { tab: null, seen: {}, sheet: null, shown: { back: true } }; },
  async share() { const url = location.origin + location.pathname + '#' + room.code, text = `Play Blackmail with me. Lobby code: ${room.code}`; try { if (navigator.share) { await navigator.share({ title: 'Blackmail', text, url }); return; } } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(text + ' ' + url); U.copied = true; toast('Invite copied. Paste it to your mates.'); } catch (e) { toast('Tell them the code: ' + room.code); } draw(); },
  ready() { me.ready = !me.ready; push(); }, begin: beginLobby, quit() { quit(); },
  again() { if (solo) begin(start.order, start.names, start.faces, start.bots, start.n + 1); else beginLobby(); },
  do(a) { act({ a }); }, dt(q) { U.sheet.t = +q; }, dj(j) { U.sheet.j = +j; }, dig() { act({ a: 'dig', t: U.sheet.t, j: U.sheet.j }); },
  file(q) { U.sheet = { k: 'file', q: +q }; }, tab(q) { U.tab = +q; },
  et(q) { const s = U.sheet, F = S.now.files[mine()]; s.t = +q; s.g = [0, 1, 2].map(j => { const n = {}; F.filter(c => c.about === s.t && c.part === j && !c.not).forEach(c => n[c.v] = (n[c.v] || 0) + 1); const e = Object.entries(n).sort((a, b) => b[1] - a[1]); return e.length && (e.length === 1 || e[0][1] > e[1][1]) ? +e[0][0] : null; }); },
  eg(j, v) { U.sheet.g[+j] = +v; },
  expose() { const s = U.sheet; me.g.in[S.k] = { done: false, acc: { t: s.t, g: s.g } }; push(); U.sheet = null; snd('snip'); toast(`Tap “I’m done talking” when you’re ready to expose ${start.names[s.t]}.`); },
  unacc() { me.g.in[S.k] = { done: false }; push(); }, done() { act({ ...(me.g.in[S.k] || {}), done: true }); }, undone() { me.g.in[S.k] = { ...me.g.in[S.k], done: false }; push(); },
  money(m) { if (m) { U.sheet = { k: 'money', m, n: 3, x: 0 }; return; } const s = U.sheet, p = mine(), t = R.others(p).find(x => x !== U.tab); if (s.m === 'pay') { sendMsg({ to: U.tab, type: 'pay', n: s.n }); snd('cash'); } else sendMsg({ to: U.tab, type: 'ask', n: s.n, x: ['Pay up or I talk.', `I’ll tell you what I know about ${start.names[t]}.`, 'Split it with me.'][s.x] }); U.sheet = null; },
  n(d) { U.sheet.n += +d; }, mx(i) { U.sheet.x = +i; },
  clue(i) { const c = S.now.files[mine()][+i]; sendMsg({ to: U.tab, type: 'clue', c: { about: c.about, part: c.part, v: c.v, not: c.not } }); U.sheet = null; },
  payask(id) { const m = S.now.list.find(x => x.id === id); if (m && !S.now.list.some(x => x.re === id)) { sendMsg({ to: m.from, type: 'pay', n: m.n, re: id }); snd('cash'); } }, noask(id) { const m = S.now.list.find(x => x.id === id); if (m) sendMsg({ to: m.from, type: 'no', re: id, x: 'No deal.' }); },
  nextrev() { if (U.sheet.i + 1 < S.reveals.length) { U.sheet = { k: 'reveal', i: U.sheet.i + 1 }; $('#sheet')._s = ''; snd('sting'); } else U.sheet = null; }
};
function keepWho() { const n = $('#name'), c = $('#code'); if (n) { prefs.name = n.value.trim().slice(0, 12); store.set('prefs', prefs); } if (c) U.sheet.code = c.value.toUpperCase(); }
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) { if (e.target.id === 'sheet' && U.sheet && !['reveal'].includes(U.sheet.k)) { U.sheet = null; draw(); } return; } const [f, ...a] = b.dataset.a.split(':'); A[f](...a); if (me) refresh(); else draw(); });
document.addEventListener('submit', e => { e.preventDefault(); const t = $('#tx'); if (t && t.value.trim()) { sendMsg({ to: U.tab, type: 'txt', x: t.value.trim() }); t.value = ''; } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (room) { room.wake(); awake(); } refresh(); } });
addEventListener('online', () => room && room.wake());
const fit = () => { const v = window.visualViewport, a = $('#app'); a.style.setProperty('--h', (v ? v.height : innerHeight) + 'px'); a.style.top = (v ? v.offsetTop : 0) + 'px'; const m = $('#main'); if (m && S && S.deal) m.scrollTop = 1e6; };
if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); } addEventListener('resize', fit); fit();
{ const c = location.hash.slice(1).toUpperCase(), g = store.get('game'); if (/^[A-Z]{5}$/.test(c)) { if (g && g.code === c && now() - g.t < 6 * 36e5) A.rejoin(); else U.sheet = { k: 'who', m: 'join', code: c }; } }
draw();
