/* Rules of Blackmail. Every phone works out the same game from the same list of moves,
   so nothing here touches the screen, the clock or the network. Money is in thousands. */
const Rules = (() => {
  const WHAT = ['burned down the warehouse', 'sold the client list', 'buried the real accounts', 'paid off a detective', 'framed an innocent man', 'emptied the company safe'];
  const WHERE = ['on the last ferry', 'in the level 9 car park', 'at a motel in Dubbo', 'under the old bridge', 'in the locked basement', 'behind the all-night servo'];
  const WHO = ['the cleaner', 'the caretaker', 'a taxi driver', 'a man in a red coat', 'the night guard', 'a stranger with a camera'];
  const PARTS = [WHAT, WHERE, WHO], PART = ['What', 'Where', 'Who saw'];
  const PAY = { start: 10, work: 3, skim: 6, fine: 3, cover: 1, wrong: 4 }, ROUNDS = 8;
  const EVENTS = {
    bonus: ['Bonus week', 'Work pays double this round.'],
    audit: ['Auditors on site', 'Anyone who skims this round gets caught.'],
    shred: ['The shredder’s broken', 'Cover up won’t stop anyone digging this round.'],
    lips: ['Loose lips', 'Every dig finds two parts instead of one.'],
    books: ['Open books', 'Everyone sees everyone’s cash this round.']
  };
  const rnd = (...a) => { let h = 2166136261; for (const c of a.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 16; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const pick = (a, ...s) => a[Math.floor(rnd(...s) * a.length)];
  const shuffle = (a, ...s) => a.map((x, i) => [rnd(...s, i), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  const int = (x, lo, hi) => { x = Math.floor(+x); return x >= lo && x <= hi ? x : null; };
  const others = p => [0, 1, 2].filter(x => x !== p);
  const isDeal = k => k % 2 === 1, roundOf = k => (k >> 1) + 1;

  function create(start) {
    const sd = start.seed, cols = [0, 1, 2].map(j => shuffle([0, 1, 2, 3, 4, 5], sd, 'secret', j));
    const ev = shuffle(Object.keys(EVENTS), sd, 'ev');
    return { sd, k: 0, over: false, bots: start.bots || [], cash: [PAY.start, PAY.start, PAY.start], exposed: [false, false, false],
      secret: [0, 1, 2].map(p => cols.map(c => c[p])), files: [[], [], []], events: { 3: ev[0], 5: ev[1], 7: ev[2] },
      lead: null, report: null, reveals: [], log: [], msgs: [] };
  }
  const event = (S, r) => S.events[r || roundOf(S.k)] || null;

  function doMoves(S, d) {
    const r = roundOf(S.k), ev = event(S), m = [0, 1, 2].map(p => {
      const x = d[p] || {}, t = int(x.t, 0, 2), j = int(x.j, 0, 2);
      if (x.a === 'dig' && t !== null && t !== p && j !== null && !S.exposed[t]) return { a: 'dig', t, j };
      return { a: ['work', 'skim', 'cover'].includes(x.a) ? x.a : 'work', late: !d[p] };
    });
    const priv = [[], [], []], news = [], clues = [], sk = [0, 1, 2].filter(p => m[p].a === 'skim'), caught = sk.length > 1 || (sk.length && ev === 'audit');
    const give = (p, c) => { c.r = r; S.files[p].push(c); clues.push({ p, ...c }); };
    m.forEach((x, p) => {
      if (x.a === 'work') { const n = PAY.work * (ev === 'bonus' ? 2 : 1); S.cash[p] += n; priv[p].push({ i: 'cash', x: `${x.late ? 'You ran out of time, so you worked. ' : ''}You earned $${n}k.` }); }
      if (x.a === 'cover') { S.cash[p] += PAY.cover; }
    });
    if (caught) {
      sk.forEach(p => { const n = Math.min(PAY.fine, S.cash[p]); S.cash[p] -= n; priv[p].push({ i: 'bad', x: `You got caught skimming and lost $${n}k.` }); });
      news.push({ k: 'caught', who: sk });
    } else if (sk.length) { S.cash[sk[0]] += PAY.skim; news.push({ k: 'skim' }); priv[sk[0]].push({ i: 'cash', x: `You skimmed $${PAY.skim}k.` }); }
    sk.forEach(p => {
      if (S.exposed[p]) return;
      if (rnd(S.sd, r, p, 'leak') < .6) {
        const to = pick(others(p), S.sd, r, p, 'to'), j = Math.floor(rnd(S.sd, r, p, 'j') * 3);
        give(to, { about: p, part: j, v: S.secret[p][j], src: 'leak' });
        priv[p].push({ i: 'bad', x: 'You left evidence behind. One of them has it.' });
      } else priv[p].push({ i: 'ok', x: 'You left no evidence.' });
    });
    const blocked = p => m[p].a === 'cover' && ev !== 'shred';
    m.forEach((x, p) => {
      if (x.a !== 'dig') return;
      const parts = ev === 'lips' ? [x.j, (x.j + 1) % 3] : [x.j];
      parts.forEach(j => {
        const real = S.secret[x.t][j], fake = pick([0, 1, 2, 3, 4, 5].filter(v => v !== real && v !== S.secret[p][j]), S.sd, r, p, j, 'fake');
        give(p, { about: x.t, part: j, v: blocked(x.t) ? fake : real, src: 'dig' });
      });
    });
    const dug = m.filter(x => x.a === 'dig').length;
    if (dug) news.push({ k: 'dig', n: dug });
    m.forEach((x, p) => {
      if (x.a !== 'cover') return;
      const by = others(p).filter(q => m[q].a === 'dig' && m[q].t === p);
      priv[p].push({ i: 'cash', x: `You covered your tracks and made $${PAY.cover}k.` });
      if (blocked(p)) by.forEach(q => priv[p].push({ i: 'ok', caught: q })); 
      if (blocked(p) && !by.length) priv[p].push({ i: 'ok', x: 'Nobody came digging.' });
    });
    rank(S);
    if (r > 1) {
      const lo = Math.min(...S.cash), last = [0, 1, 2].filter(p => S.cash[p] === lo);
      if (last.length === 1) {
        const p = last[0], t = others(p).filter(q => !S.exposed[q]).sort((a, b) => S.cash[b] - S.cash[a])[0];
        if (t !== undefined) {
          const opts = []; [0, 1, 2].forEach(j => [0, 1, 2, 3, 4, 5].forEach(v => { if (v !== S.secret[t][j] && v !== S.secret[p][j] && !S.files[p].some(c => c.about === t && c.part === j && c.v === v)) opts.push([j, v]); }));
          if (opts.length) { const [j, v] = pick(opts, S.sd, r, 'tip'); give(p, { about: t, part: j, v, not: true, src: 'tip' }); }
        }
      }
    }
    S.report = { r, priv, news, clues, books: ev === 'books' ? S.cash.slice() : null };
    S.log.push({ r, ev, m, clues, caught: !!caught, sk, pays: [], reveals: [] });
  }
  function rank(S) { const hi = Math.max(...S.cash), l = [0, 1, 2].filter(p => S.cash[p] === hi); S.lead = l.length === 1 ? l[0] : null; }

  // payments and shared clues in the current deal. You can only spend what you had when it began.
  function talk(S, msgs) {
    const cash = S.cash.slice(), left = S.cash.slice(), files = S.files.map(f => f.slice()), pays = [], r = roundOf(S.k), list = [];
    for (const m of msgs) {
      const f = int(m.from, 0, 2), t = int(m.to, 0, 2); if (f === null || t === null || f === t) continue;
      const o = { ...m, from: f, to: t, n: int(m.n, 1, 999) };
      if (m.type === 'pay') { if (!o.n || o.n > left[f]) continue; left[f] -= o.n; cash[f] -= o.n; cash[t] += o.n; pays.push({ from: f, to: t, n: o.n, re: m.re }); }
      if (m.type === 'clue') { const c = m.c || {}, about = int(c.about, 0, 2), part = int(c.part, 0, 2), v = int(c.v, 0, 5); if (about === null || about === t || part === null || v === null) continue; o.c = { about, part, v, not: !!c.not }; files[t].push({ ...o.c, src: 'sent', from: f, r }); }
      list.push(o);
    }
    return { cash, left, files, pays, list };
  }
  function doDeal(S, d, msgs) {
    const r = roundOf(S.k), T = talk(S, msgs); S.cash = T.cash; S.files = T.files;
    S.msgs.push(...T.list.map(m => ({ ...m, r })));
    const acc = [0, 1, 2].map(p => { const a = d[p] && d[p].acc; if (!a) return null; const t = int(a.t, 0, 2), g = [0, 1, 2].map(j => int((a.g || [])[j], 0, 5)); return t === null || t === p || S.exposed[t] || g.includes(null) ? null : { by: p, t, g, ok: g.every((v, j) => v === S.secret[t][j]) }; }).filter(Boolean);
    const snap = S.cash.slice(), out = [];
    [0, 1, 2].forEach(t => {
      const win = acc.filter(a => a.t === t && a.ok); if (!win.length) return;
      const pot = Math.ceil(snap[t] / 2); S.cash[t] -= pot;
      win.forEach((a, i) => { a.n = i ? Math.floor(pot / win.length) : Math.ceil(pot / win.length); S.cash[a.by] += a.n; out.push(a); });
      S.exposed[t] = true;
    });
    acc.filter(a => !a.ok).forEach(a => { a.n = Math.max(0, Math.min(PAY.wrong, S.cash[a.by])); S.cash[a.by] -= a.n; S.cash[a.t] += a.n; out.push(a); });
    S.reveals = out; rank(S);
    Object.assign(S.log[S.log.length - 1], { pays: T.pays, reveals: out, cash: S.cash.slice() });
  }
  // steps: locked inputs in order. msgs: function giving the messages of step k
  function replay(start, locks, msgs) {
    const S = create(start);
    while (S.k < ROUNDS * 2 && locks[S.k]) {
      const d = locks[S.k].d || [];
      if (isDeal(S.k)) doDeal(S, d, msgs(S.k)); else { S.reveals = []; doMoves(S, d); }
      S.k++;
    }
    S.over = S.k >= ROUNDS * 2; S.round = Math.min(ROUNDS, roundOf(S.k)); S.deal = isDeal(S.k) && !S.over;
    S.now = S.deal ? talk(S, msgs(S.k)) : { cash: S.cash, left: S.cash, files: S.files, pays: [], list: [] };
    return S;
  }

  /* ---------- bots ---------- */
  function belief(S, p, t) {
    return [0, 1, 2].map(j => {
      const w = [0, 1, 2, 3, 4, 5].map(v => v === S.secret[p][j] ? 0 : 1);
      S.now.files[p].filter(c => c.about === t && c.part === j).forEach(c => { if (c.not) w[c.v] *= c.src === 'sent' ? .3 : 0; else w[c.v] *= c.src === 'sent' ? 5 : c.src === 'leak' ? 40 : 11; });
      const sum = w.reduce((a, b) => a + b, 0) || 1, best = w.indexOf(Math.max(...w)); return { v: best, c: w[best] / sum };
    });
  }
  function botMove(S, p) {
    const r = roundOf(S.k), ev = event(S), x = rnd(S.sd, r, p, 'bot'), live = others(p).filter(q => !S.exposed[q]);
    const heat = others(p).reduce((a, q) => a + S.files[q].filter(c => c.about === p && !c.not).length, 0);
    let w = { work: ev === 'bonus' ? 5 : 2, skim: ev === 'audit' ? 0 : S.exposed[p] ? 2.6 : 1.5, dig: live.length ? (ev === 'lips' ? 7 : r === 8 ? 2 : 3.4) : 0, cover: S.exposed[p] || ev === 'shred' ? 0 : .7 + Math.min(1.6, heat * .5) };
    let n = x * Object.values(w).reduce((a, b) => a + b, 0), a = 'work'; for (const k in w) { if ((n -= w[k]) < 0) { a = k; break; } }
    if (a !== 'dig') return { a };
    const o = live.map(t => { const b = belief(S, p, t); return { t, b, s: b.reduce((q, z) => q + z.c, 0) + rnd(S.sd, r, p, t) * .7 + (S.lead === t ? .3 : 0) }; }).sort((q, z) => z.s - q.s)[0];
    return { a, t: o.t, j: o.b.map((z, j) => [z.c, j]).sort((q, z) => q[0] - z[0])[0][1] };
  }
  function botDeal(S, p) {
    const r = roundOf(S.k), o = others(p).filter(q => !S.exposed[q]).map(t => { const b = belief(S, p, t); return { t, g: b.map(z => z.v), c: b.reduce((a, z) => a * z.c, 1) }; }).sort((a, b) => b.c - a.c)[0];
    if (!o || o.c < (r === 8 ? .3 : .5)) return { done: true };
    if (S.now.pays.some(x => x.from === o.t && x.to === p && x.n > 1) && rnd(S.sd, r, p, 'mercy') < .75) return { done: true };
    return { done: true, acc: { t: o.t, g: o.g } };
  }
  return { WHAT, WHERE, WHO, PARTS, PART, PAY, ROUNDS, EVENTS, rnd, pick, others, isDeal, roundOf, event, replay, belief, botMove, botDeal };
})();
if (typeof module !== 'undefined') module.exports = Rules;
