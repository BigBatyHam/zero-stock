const $ = s => document.querySelector(s), R = Rules, esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = { get(k) { try { return JSON.parse(localStorage.getItem('lowdown3-' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('lowdown3-' + k, JSON.stringify(v)); } catch (e) {} } };
const old1 = (k, v) => { try { return JSON.parse(localStorage.getItem(v + k)); } catch (e) { return null; } };
const uid = () => Math.random().toString(36).slice(2, 12), now = () => Date.now(), AZ = 'ABCDEFGHJKLMNPQRSTUVWXYZ', FAST = window.LOWDOWN_SPEED || 1;
const MAX = 6, READY = 3000 * FAST, ANSWER = 25000 * FAST, m = n => Number(n).toLocaleString('en-AU') + ' m';
const wide = () => innerWidth >= 900, touch = matchMedia('(pointer:coarse)').matches;
const tc = t => t < 0 ? 'var(--no)' : `var(--t${t})`;
let prefs = store.get('prefs') || old1('prefs', 'lowdown2-') || old1('prefs', 'lowdown-') || { name: '', sound: true }, room = null, me = null, solo = false, start = null, S = null, U = { at: {} }, sheet = null, key = '';

/* ---------- shared state ---------- */
const KEEPSEEN = DATA.length * 2; // history, oldest first, so the least recent questions come back first
const newMe = host => ({ id: uid(), v: 0, name: prefs.name, host, made: now(), clash: false, old: (store.get('seen') || []).slice(-KEEPSEEN), g: null, start: null });
const freshG = id => ({ id, in: {}, lock: {} });
const blobs = () => me ? [me, ...(room ? Object.values(room.blobs) : [])] : [];
const alive = b => b === me || (!b.gone && (b.first ? now() - b.seen < 70000 : now() - b.heard < 50000));
const lobby = () => blobs().filter(alive).sort((a, b) => (b.host ? 1 : 0) - (a.host ? 1 : 0) || a.made - b.made || (a.id < b.id ? -1 : 1)).slice(0, MAX);
const mine = () => start ? start.order.indexOf(me.id) : -1;
const playing = () => blobs().filter(b => b.g && start && b.g.id === start.id && start.order.includes(b.id));
const input = (p, k) => { const b = playing().find(x => x.id === start.order[p]); return b && b.g.in ? b.g.in[k] : null; };
const online = p => { if (start.order[p] === me.id) return true; const b = room && room.blobs[start.order[p]]; return !!b && alive(b); };
function locks() { const L = {}; playing().forEach(b => { for (const k in b.g.lock) { const l = b.g.lock[k]; if (l && Array.isArray(l.d) && (!L[k] || l.t < L[k].t || (l.t === L[k].t && b.id < L[k].by))) L[k] = { ...l, by: b.id }; } }); return L; }
const okStart = s => s && s.id && Array.isArray(s.order) && Array.isArray(s.names) && s.order.length <= MAX && Array.isArray(s.q) && s.q.length === R.ROUNDS && s.q.every(i => DATA[i]) && now() - s.t < 432e5;
const save = () => { if (solo) store.set('solo', { me, start }); else if (me && room && !room.stash && !me.gone) store.set('game', { me, code: room.code, t: now() }); };
const push = () => { save(); if (room) room.push(); };

function sync() {
  if (!me) { S = null; return; }
  if (!solo) {
    const s = blobs().map(b => b.start).filter(okStart).sort((a, b) => b.n - a.n || a.t - b.t || (a.id < b.id ? -1 : 1))[0];
    if (s && s.order.includes(me.id)) { if (!start || start.id !== s.id) { start = s; U = { at: {}, late: !!(me.g && me.g.id === s.id) }; if (!me.g || me.g.id !== s.id) { me.g = freshG(s.id); push(); } } }
    else start = null;
    U.busy = !!s && !start && blobs().some(b => b !== me && alive(b) && s.order.includes(b.id) && b.g && b.g.id === s.id && !b.g.lock[2 * R.ROUNDS - 1]);
  }
  if (!start) { S = null; return; }
  const L = locks(); S = R.replay(start, L);
  if (!(S.k in U.at)) { const l = L[S.k - 1], t = l ? l.t : start.t; U.at[S.k] = U.late ? Math.min(now(), Math.max(now() - 20000, t)) : now(); U.late = false; U.draft = ''; U.msg = ''; U.raw = ''; }
}
const since = () => now() - U.at[S.k];
const limit = () => S.reveal ? (S.rounds[S.r].some(x => x.raw) && start.order.length > 1 ? 20000 : 14000) * FAST : READY + ANSWER;
const left = () => solo && S.reveal ? Infinity : limit() - since();
const ready = p => { const i = input(p, S.k); return !!i && (!S.reveal || i.next); };

function refresh() { sync(); render(); }
function tryLock() { // one phone closes each step; another takes over if that phone goes quiet
  if (!S || S.over) return; const k = S.k, ppl = start.order.map((_, p) => p).filter(online);
  if (!(ppl.every(ready) || left() < -1500)) { U.due = 0; return; }
  if (!U.due) U.due = now(); if (now() - U.due < ppl.indexOf(mine()) * 1500) return;
  me.g.lock[k] = { t: now(), d: start.order.map((_, p) => input(p, k) || null) }; push(); refresh();
}
function give(v) { if (!S || S.over || me.g.in[S.k] && !S.reveal) return; me.g.in[S.k] = v; push(); tryLock(); refresh(); }
function tryAnswer(auto) {
  if (!S || S.reveal || S.over || me.g.in[S.k]) return; const el = $('#ans'), raw = (el ? el.value : U.draft || '').trim().slice(0, 40), t = since() - READY;
  if (t < 0) return; if (!raw && !auto) return;
  const f = raw ? R.find(start.q[S.r], raw) : {};
  if (f.name) { snd('lock'); give({ a: f.name, ms: Math.round(Math.min(ANSWER, t) / FAST) }); return; }
  if (auto) { give(raw || U.raw ? { raw: raw || U.raw } : { none: true }); return; }
  U.raw = f.wrong ? '' : raw; U.msg = f.wrong ? `“${raw}” doesn’t fit this one. Try another.` : `“${raw}” isn’t on the list. Try another.`; snd('no'); if (el) { el.value = U.draft = ''; el.focus(); } live();
}

/* ---------- drawing ---------- */
const btn = (a, t, c = '', x = '') => `<button class="btn ${c}" data-a="${a}" ${x}>${t}</button>`;
const dot = p => `<i class="dot" style="--c:${Earth.COL[p % 6]}"></i>`;
const said = x => x.name ? esc(x.name) : x.raw ? `“${esc(x.raw)}”` : 'No answer';
const what = x => x.clash ? ['Clash', -1] : x.backed ? ['Backed', 1] : x.tier >= 0 ? [R.TIER[x.tier], x.tier] : [x.raw ? 'Not listed' : 'Missed', -1];
function render() {
  const k = !me ? 'home' : S && S.over ? 'end' + start.id : S ? start.id + S.k + (S.reveal ? 'r' : since() < READY ? 'p' : me.g.in[S.k] ? 'd' : 'a') : 'lobby';
  if (k !== key) { const el = $('#ans'); if (el) U.draft = el.value; const was = el && document.activeElement === el; key = k; (me ? S ? S.over ? end : S.reveal ? reveal : round : lob : home)(); const e2 = $('#ans'); if (e2) { e2.value = U.draft || ''; if (was || !matchMedia('(pointer:coarse)').matches) e2.focus(); } }
  live();
}
const screen = (c, h) => { const el = $('#screen'); el.className = 'grow ' + c; el.style.cssText = 'display:flex;flex-direction:column'; el.innerHTML = h; };
const surface = t => { Earth.dig([], null, true); Earth.look(-1130, 1900, t); };
function home() {
  surface(0); const g = store.get('game'), d = store.get('daily'), today = new Date().toLocaleDateString('en-CA');
  screen('home', `<div class="top"><button class="ico" data-a="how">How to play</button><button class="ico" data-a="sound">${prefs.sound ? 'Sound on' : 'Sound off'}</button></div><h1>Lowdown</h1><p class="tag">Everyone gets the same question. The rarer your answer, the deeper you dig.</p><div class="grow"></div>
  ${g && now() - g.t < 72e5 ? btn('rejoin', 'Rejoin ' + esc(g.code)) : ''}<div class="pair">${btn('who:create', 'Create game')}${btn('who:join', 'Join game', 'q')}</div><div class="pair">${btn('daily', d && d.day === today ? 'Today’s dig: ' + m(d.depth) : 'Today’s dig', 'q')}${btn('solo', 'Practise', 'q')}</div>`);
}
function lob() {
  surface(500); const h = me.host;
  screen('lob', `<div class="top"><button class="ico" data-a="quit">Leave</button><span id="net" class="sm dim"></span></div><div class="card" style="margin-top:12px"><span class="dim">Game code</span><div class="num code">${esc(room.code)}</div><ul class="ppl" id="ppl"></ul>
  <button class="sw" role="switch" data-a="clash" id="clash"><span class="grow"><b>Clash</b><br><span class="dim sm">If two people give the same answer, neither scores.</span></span><i></i></button></div><div class="grow"></div>${btn('share', touch ? 'Send invite' : 'Copy invite link', 'q')}<div id="go" style="margin-top:10px"></div>`);
}
function round() {
  const pre = since() < READY, done = me.g.in[S.k], p = DATA[start.q[S.r]]; Earth.dig([]);
  const d = S.depth[mine()]; Earth.look(Math.max(-250, d - 500), 1900, 700);
  screen('ask', `<div class="top"><span class="dim">Question ${S.r + 1} of ${R.ROUNDS}</span><span class="num">${m(d)}</span></div><div class="bar"><b id="bar"></b></div><div class="card"><div class="top" style="min-height:0"><span class="dim" id="lbl">${pre ? 'Get ready' : 'Go rare'}</span><span class="num" id="secs"></span></div><h2>${esc(p.q)}</h2>
  ${done && !pre ? `<span class="dim">${done.a ? 'You locked in' : done.raw ? 'Going to a vote' : 'Out of time'}</span><div class="big locked">${esc(done.a || done.raw || 'No answer')}</div>` : `<form class="row" id="f"><input class="fld" id="ans" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-label="Your answer" placeholder="${pre ? 'Think of something…' : 'Type your answer'}"><button class="btn" ${pre ? 'disabled' : ''}>Dig</button></form><div class="msg" id="msg" role="status"></div><div id="vote"></div>`}</div><div class="who" id="who"></div>`);
}
function reveal() {
  const rows = S.rounds[S.r], n = rows.length, ord = rows.map((_, p) => p).sort((a, b) => rows[a].pts - rows[b].pts), gap = 650 * FAST, fresh = since() < 4000, base = performance.now() + 350;
  U.show = rows.map((_, p) => fresh ? 350 + ord.indexOf(p) * gap : 0); const all = fresh ? 350 + n * gap + 300 : 0;
  screen('rev', `<div class="top"><span class="dim">Question ${S.r + 1} of ${R.ROUNDS}</span><span class="dim num" id="secs" style="font-size:22px"></span></div><div class="card" id="rc" style="padding:12px 15px"><p style="font-weight:700;margin-bottom:6px">${esc(DATA[start.q[S.r]].q)}</p><ul class="res">${rows.map((x, p) => { const [t, c] = what(x); return `<li>${dot(p)}<span class="an">${said(x)}</span><span class="tier ${fresh ? 'hid' : ''}" id="t${p}" style="--tc:${tc(c)}">${t}<small>+${m(x.pts * 10)}</small></span><span class="nm">${esc(start.names[p])}</span><span id="b${p}" class="back" hidden></span></li>`; }).join('')}</ul></div>
  <div class="card miss ${fresh ? 'hid' : ''}" id="ms">${n > 1 ? 'Nobody said' : 'You could’ve said'} ${R.missed(start, S.r, rows).map(([a, t]) => `${esc(a)} <b style="--tc:${tc(t)}">${R.TIER[t]}</b>`).join(', ')}</div><div class="grow" id="gap"></div><div id="nx"></div>`);
  rows.forEach((x, p) => { if (fresh) setTimeout(() => { const e = $('#t' + p); if (e && S && S.reveal) { e.classList.remove('hid'); e.classList.add('pop'); snd(x.pts >= 85 ? 'gem' : x.pts ? 'dig' : 'no'); } }, U.show[p]); });
  if (fresh) setTimeout(() => { const e = $('#ms'); if (e) e.classList.remove('hid'); }, all);
  const w = wide(); if (!w && $('#gap').offsetHeight < 190) $('#ms').hidden = true; // small phones: keep the shafts, drop the extras
  if (!w && $('#gap').offsetHeight < 190) { rows.forEach((x, p) => { document.querySelectorAll('.res .nm')[p].textContent = `${start.names[p]}, ${m(S.depth[p])} down`; }); surface(0); Earth.dig([]); return; }
  const a = $('#gap').getBoundingClientRect(), app = $('#app').getBoundingClientRect(), y0 = w ? 150 : a.top + 46, y1 = w ? innerHeight - 130 : Math.max(y0 + 30, innerHeight - 146), sx = w ? app.left + 540 : app.left;
  Earth.dig(S.depth.map((d, p) => ({ d0: fresh ? S.before[p] : d, d1: d, at: base + ord.indexOf(p) * gap, name: start.names[p] })), { x: sx, w: app.right - sx });
  Earth.fit([...S.depth, ...(n === 1 ? S.before : [])], y0, y1, 700);
}
function end() {
  const n = start.order.length, w = S.rank[0], my = mine(), tie = n > 1 && S.depth[S.rank[1]] === S.depth[w];
  if (solo && start.daily) { const d = store.get('daily'); if (!d || d.day !== start.daily) store.set('daily', { day: start.daily, depth: S.depth[0], me, start }); }
  if (solo) store.set('solo', null);
  const best = Math.max(S.depth[my], store.get('best') || 0); store.set('best', best); Earth.dig([]); Earth.look(Math.max(-250, S.depth[w] - 900), 2300, 1200); snd('gem');
  screen('end', `<div class="top"><button class="ico" data-a="quit">${solo ? 'Home' : 'Leave'}</button><span class="dim sm">Your best: ${m(best)}</span></div><div class="scroll"><h1>${n === 1 ? m(S.depth[0]) : w === my ? 'You win' : esc(start.names[w]) + ' wins'}</h1>${tie ? '<p style="margin:-6px 0 12px">Level on depth, so the faster answers win.</p>' : ''}
  ${n > 1 ? `<div class="card"><ul class="res rank">${S.rank.map(p => `<li>${dot(p)}<span class="an">${esc(start.names[p])}</span><span class="num">${m(S.depth[p])}</span></li>`).join('')}</ul></div>` : ''}
  <div class="card log">${S.rounds.map((rows, r) => `<h3>${esc(DATA[start.q[r]].q)}</h3>${rows.map((x, p) => { const [t, c] = what(x); return `<p>${dot(p)}<span>${said(x)}</span><em style="--tc:${tc(c)}">${t}</em></p>`; }).join('')}`).join('')}</div></div><div class="pair" style="flex:none">${btn('result', touch ? 'Share result' : 'Copy result', 'q')}${solo ? btn('solo', start.daily ? 'Practise' : 'Go again') : '<div id="again" style="width:100%"></div>'}</div>`);
}
const put = (s, h) => { const e = $(s); if (e && e.innerHTML !== h && e._h !== h) { e._h = h; e.innerHTML = h; } };
function live() { // small updates that must not disturb what you're typing
  if (!me) return;
  if (!S) {
    const l = lobby(), h = l[0], bad = room.broken || (!room.up && now() - room.born > 12000), lost = room.synced && !me.host && l.length < 2 && now() - room.syncedAt > 6000;
    put('#net', bad ? 'Can’t connect' : room.up ? 'Connected' : 'Connecting…');
    put('#ppl', l.map((b, i) => `<li>${dot(i)}${esc(String(b.name).slice(0, 12))}${b === me ? '<span class="dim sm">you</span>' : ''}</li>`).join('') + (bad ? `<li class="sm">${self !== top || room.broken ? 'Games with mates don’t work in this preview.' : 'Still trying. If this doesn’t clear, this Wi-Fi may block the game, so try a phone hotspot.'}</li>` : lost ? '<li class="sm">Nobody else is here. Check the code, then get everyone to refresh the page.</li>' : ''));
    const c = $('#clash'); if (c) { c.setAttribute('aria-checked', !!(h && h.clash)); c.disabled = h !== me; }
    put('#go', U.busy ? '<button class="btn" disabled>Game in progress. You’re in the next one.</button>' : h === me ? btn('begin', l.length < 2 ? 'Waiting for someone to join' : `Start with ${l.length} players`, '', l.length < 2 || !room.synced ? 'disabled' : '') : `<button class="btn" disabled>Waiting for ${esc(String(h.name).slice(0, 12))} to start</button>`); return;
  }
  if (S.over) { put('#again', solo ? '' : lobby().length > 1 ? btn('begin', 'Play again') : '<button class="btn" disabled>Everyone’s left</button>'); return; }
  const l = left(), secs = $('#secs');
  if (S.reveal) {
    if (secs) secs.textContent = solo ? '' : Math.max(0, Math.ceil(l / 1000)); const n = start.order.length, my = mine(), inp = me.g.in[S.k] || {};
    if (n > 1) S.rounds[S.r].forEach((x, p) => { if (!x.raw) return; const e = $('#b' + p); if (!e) return; e.hidden = false; const v = R.backers(start.order.map((_, i) => input(i, S.k)), p), nd = R.need(n), on = inp.v && inp.v[p]; put('#b' + p, v >= nd ? '<b>Backed. Counts for 300 m.</b>' : p === my ? '<span class="dim">Your mates can back this if it’s right.</span>' : on ? `<span class="dim">You backed it. ${v} of ${nd} votes.</span>` : `<button data-a="back:${p}">That’s right, count it</button>`); });
    const wait = start.order.map((_, p) => p).filter(p => online(p) && !ready(p)); put('#nx', inp.next ? `<button class="btn" disabled>Waiting for ${esc(wait.map(p => start.names[p]).join(', ') || 'the others')}</button>` : btn('next', S.r === R.ROUNDS - 1 ? 'See results' : 'Next question')); return;
  }
  const pre = since() < READY, t = pre ? READY - since() : Math.max(0, l), low = !pre && t < 6000 * FAST; if (secs) secs.textContent = Math.ceil(t / 1000 / FAST); $('#screen').classList.toggle('low', low);
  const b = $('#bar'); if (b) b.style.transform = `scaleX(${pre ? 1 : t / ANSWER})`;
  if (low && !me.g.in[S.k] && U.tick !== Math.ceil(t / 1000)) { U.tick = Math.ceil(t / 1000); snd('tick'); }
  const ms = $('#msg'); if (ms) { ms.textContent = U.msg || ''; ms.classList.toggle('no', !!U.msg); }
  put('#vote', U.raw && start.order.length > 1 ? btn('claim', `Lock in “${esc(U.raw)}” and let the others vote`, 'q', 'style="margin-top:8px;font-size:16px"') : '');
  put('#who', start.order.length > 1 ? start.order.map((_, p) => `<span class="${ready(p) ? 'in' : ''}">${dot(p)}${esc(start.names[p])}: ${ready(p) ? 'locked in' : online(p) ? 'thinking' : 'dropped out'}</span>`).join('') : '');
}
function paintSheet() {
  const s = sheet; let h = '';
  if (s && s.k === 'who') h = `<div class="sh up" role="dialog" aria-modal="true"><h2>${s.m === 'create' ? 'Create a game' : 'Join a game'}</h2><form id="wf"><label for="name">Your name</label><input class="fld" id="name" maxlength="12" autocomplete="off" value="${esc(prefs.name)}">${s.m === 'join' ? `<label for="code">Game code</label><input class="fld" id="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(s.code || '')}">` : ''}<p class="msg no" id="err" role="status"></p><button class="btn">${s.m === 'create' ? 'Create game' : 'Join game'}</button>${btn('close', 'Cancel', 'q')}</form></div>`;
  if (s && s.k === 'how') h = `<div class="sh" role="dialog" aria-modal="true"><h2>How to play</h2><p>You all get the same 7 questions, with 25 seconds each. Any correct answer digs you down, but the obvious ones barely move. For “Name a fruit”, apple gets you 100 m and ackee gets you 1,000 m.</p><div class="key">${R.TIER.map((t, i) => `<b style="--tc:${tc(i)}">${t}</b><span class="dim">${['Everyone thinks of it', 'Fairly common', 'Good pull', 'Hardly anyone knows it', 'As rare as it gets'][i]}</span><span class="num">${m(R.PTS[i] * 10)}</span>`).join('')}</div><p>Small spelling mistakes are fine. If your answer isn’t on the list, keep trying, or lock it in and let your mates vote on it. A backed answer is worth 300 m.</p><p>Deepest after 7 questions wins. The floor is 7,000 m.</p>${btn('close', 'Got it')}</div>`;
  if (s && s.k === 'leave') h = `<div class="sh" role="dialog" aria-modal="true"><h2>Leave this game?</h2><p>The others can keep playing without you.</p>${btn('really', 'Leave game')}${btn('close', 'Stay', 'q')}</div>`;
  $('#sheet').innerHTML = h; const f = $('#sheet input'); if (f) (prefs.name && $('#code') && !s.code ? $('#code') : f).focus();
}
let tt; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); };
async function share(text, url) { try { if (touch && navigator.share) { await navigator.share(url ? { text, url } : { text }); return; } } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(url ? text + ' ' + url : text); toast('Copied. Paste it to your mates.'); } catch (e) { toast(url ? 'Your code is ' + room.code : 'Couldn’t copy that.'); } }

/* ---------- sound ---------- */
let ac; function snd(k) {
  if (!prefs.sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return; }
  const note = (f, at, d, v, ty = 'triangle', f2) => { const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + at; o.type = ty; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d); };
  if (k === 'tick') note(880, 0, .05, .06, 'square'); if (k === 'lock') { note(220, 0, .09, .16); note(330, .07, .13, .16); } if (k === 'no') note(150, 0, .2, .13, 'sawtooth', 90); if (k === 'dig') note(120, 0, .35, .22, 'triangle', 55); if (k === 'gem') [523, 659, 784, 1047].forEach((f, i) => note(f, i * .07, .35, .11));
}

/* ---------- actions ---------- */
let wl; async function awake() { try { wl = await navigator.wakeLock.request('screen'); } catch (e) {} }
function connect(code, who, stash) { me = who; solo = false; start = S = null; U = { at: {} }; sheet = null; paintSheet(); room = new Room(code, me, { change: () => { if (room) refresh(); }, save, playing: () => !!start }); if (stash) room.stash = stash; try { history.replaceState(null, '', location.pathname + '#' + code); } catch (e) {} awake(); refresh(); }
function alone(seed, daily) { const old = store.get('seen') || [], q = R.pick(seed, daily ? [] : old); if (!daily) store.set('seen', [...old, ...q].slice(-KEEPSEEN)); me = newMe(true); me.name = prefs.name || 'You'; solo = true; room = null; start = { id: uid(), n: 1, t: now(), order: [me.id], names: [me.name], q, daily }; me.g = freshG(start.id); S = null; U = { at: {} }; awake(); refresh(); }
// questions anyone in the lobby has had recently, leaving enough to fill a game
const freshest = l => { const n = {}; [store.get('seen') || [], ...l.map(b => Array.isArray(b.old) ? b.old : [])].forEach(s => s.forEach((q, i) => { n[q] = Math.max(n[q] || 0, i - s.length + 10000); })); return Object.keys(n).map(Number).sort((a, b) => n[a] - n[b]); };
const A = {
  how() { sheet = { k: 'how' }; paintSheet(); }, close() { sheet = null; paintSheet(); },
  who(k) { sheet = { k: 'who', m: k }; paintSheet(); },
  sound() { prefs.sound = !prefs.sound; store.set('prefs', prefs); key = ''; render(); snd('lock'); },
  solo() { snd('lock'); alone(uid() + uid()); },
  daily() { const day = new Date().toLocaleDateString('en-CA'), d = store.get('daily'); if (d && d.day === day) { me = d.me; start = d.start; solo = true; U = { at: {} }; refresh(); } else { snd('lock'); alone('day' + day, day); } },
  rejoin() { const g = store.get('game'); if (!g) return; const L = g.me.g && g.me.g.lock; if (L) g.me.g.lock = {}; connect(g.code, g.me, L); },
  share() { share(`Play Lowdown with me. Code: ${room.code}`, location.origin + location.pathname + '?v=' + VERSION + '#' + room.code); }, // the version makes an already open tab load the new page
  clash() { if (lobby()[0] !== me) return; me.clash = !me.clash; push(); live(); },
  begin() { const l = lobby(); if (l.length < 2 || !room.synced) return; const names = l.map(b => String(b.name).slice(0, 12)); names.forEach((x, i) => { if (names.indexOf(x) !== i) names[i] = x.slice(0, 10) + ' ' + (i + 1); });
    const top = Math.max(0, ...blobs().map(b => b.start).filter(okStart).map(s => s.n)), old = freshest(l), q = R.pick(uid() + uid(), old); me.start = { id: uid(), n: top + 1, t: now(), order: l.map(b => b.id), names, q, clash: !!l[0].clash }; push(); refresh(); },
  next() { give({ ...(me.g.in[S.k] || {}), next: true }); }, back(p) { const i = me.g.in[S.k] || {}; give({ ...i, v: { ...(i.v || {}), [p]: 1 } }); snd('lock'); },
  claim() { if (U.raw && since() >= READY) { snd('lock'); give({ raw: U.raw }); } },
  quit() { if (S && !S.over) { sheet = { k: 'leave' }; paintSheet(); } else A.really(); },
  really() { if (room) { room.leave(!!start); store.set('game', null); } if (solo) store.set('solo', null); room = me = start = S = null; solo = false; sheet = null; U = { at: {} }; key = ''; try { history.replaceState(null, '', location.pathname); } catch (e) {} paintSheet(); render(); },
  result() { const w = ['🟫', '🟧', '⬜', '🟨', '💎'], my = mine(), sq = S.rounds.map(r => r[my].backed ? '🟧' : r[my].pts ? w[r[my].tier] : '⬛').join(''); share(`Lowdown${start.daily ? ' ' + start.daily : ''}: ${m(S.depth[my])}\n${sq}${start.order.length > 1 ? '\n' + S.rank.map((p, i) => `${i + 1}. ${start.names[p]} ${m(S.depth[p])}`).join('\n') : ''}\n${location.origin + location.pathname}`); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [a, x] = b.dataset.a.split(':'); A[a](x); });
document.addEventListener('submit', e => {
  e.preventDefault(); if (e.target.id === 'f') { tryAnswer(); return; }
  prefs.name = $('#name').value.trim(); if (!prefs.name) { $('#err').textContent = 'Type your name first.'; $('#name').focus(); return; } store.set('prefs', prefs); snd('lock');
  if (sheet.m === 'create') { connect([...crypto.getRandomValues(new Uint8Array(5))].map(x => AZ[x % 24]).join(''), newMe(true)); return; }
  const c = $('#code').value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== 5) { $('#err').textContent = 'The code has 5 letters.'; return; } const g = store.get('game'); if (g && g.code === c) A.rejoin(); else connect(c, newMe(false));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && sheet) { A.close(); return; }
  if (e.key === 'Enter' && !e.repeat && !sheet && S && S.reveal && since() > 1200 && !(me.g.in[S.k] || {}).next && !(document.activeElement && document.activeElement.closest('button'))) { e.preventDefault(); A.next(); }
});
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!touch) { key = ''; render(); } }, 150); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (room) room.wake(); if (me) awake(); refresh(); fresh(); } });
setInterval(() => {
  if (!me) return; if (room && (!room.beat || now() - room.beat > 20000)) { room.beat = now(); if (room.synced) room.push(); }
  if (S && !S.over) { if (!S.reveal && left() <= 0) tryAnswer(true); if (solo || room.synced) tryLock(); if (S && S.r === 0 && start && !solo && !U.noted) { U.noted = true; const s = [...(store.get('seen') || []), ...start.q].slice(-KEEPSEEN); store.set('seen', s); me.old = s; } }
  render();
}, 200);
// everyone in a lobby must be on the same version, so an old page swaps itself for the new one
async function fresh() { if (S && !S.over) return; try { const v = (await (await fetch('version.txt?' + Date.now(), { cache: 'no-store' })).text()).trim(); if (/^[a-z0-9]{6}$/.test(v) && v !== VERSION && !location.search.includes(v)) { const c = room ? room.code : location.hash.slice(1); if (room) A.really(); location.replace(location.pathname + '?v=' + v + (c ? '#' + c : '')); } } catch (e) {} }
function invited() { const c = location.hash.slice(1).toUpperCase(); if (!/^[A-Z]{5}$/.test(c) || (room && room.code === c) || (S && !S.over)) return; if (room) { const h = c; A.really(); try { history.replaceState(null, '', location.pathname + '#' + h); } catch (e) {} } sheet = { k: 'who', m: 'join', code: c }; paintSheet(); }
addEventListener('hashchange', () => { invited(); fresh(); }); fresh();
render(); { const c = location.hash.slice(1).toUpperCase(); if (/^[A-Z]{5}$/.test(c)) { const g = store.get('game'); if (!(g && g.code === c)) { sheet = { k: 'who', m: 'join', code: c }; paintSheet(); } } }
