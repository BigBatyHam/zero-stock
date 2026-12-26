/* Rules of Lowdown. Every phone works out the same game from the same locked answers. */
const Rules = (() => {
  const PTS = [10, 30, 60, 85, 100], TIER = ['Topsoil', 'Clay', 'Silver', 'Gold', 'Opal'], ROUNDS = 7, BACKED = 30;
  const norm = s => String(s || '').toLowerCase().replace(/ø/g, 'o').replace(/ı/g, 'i').replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/['’‘.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(the|a|an) (?=.)/, '');
  const rnd = (...a) => { let h = 2166136261; for (const c of a.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 16; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const cache = {};
  function book(i) {
    if (cache[i]) return cache[i];
    const p = DATA[i], map = new Map(), names = [], dec = new Set();
    p.t.forEach((t, k) => names.push(t ? t.split(',').map(e => { const a = e.split('='); a.forEach(x => { const n = norm(x); if (!map.has(n)) map.set(n, { name: a[0], tier: k }); }); return a[0]; }) : []));
    if (p.d) p.d.split(',').forEach(e => e.split('=').forEach(x => dec.add(norm(x))));
    return cache[i] = { p, map, names, dec };
  }
  function dist(a, b, max) { // edit distance, counting a swapped pair as one slip
    if (Math.abs(a.length - b.length) > max) return 99;
    let pp, p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const c = [i]; let lo = i;
      for (let j = 1; j <= b.length; j++) { let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, pp[j - 2] + 1); c[j] = v; lo = Math.min(lo, v); }
      if (lo > max + 1) return 99; pp = p; p = c;
    }
    return p[b.length] > max ? 99 : p[b.length];
  }
  const TAIL = /^(.+) (river|islands?|bay|sea|tree|cheese|bread|sauce|shark|fish|pasta|beetle|station|chips|flavour|dog|ice cream|gelato|dance|dancing|flower|bird|bone|chocolate|language|spider|snake|frog|app|games?|fc|cars?|beans?|nuts?|seeds?|leaf|leaves|powder)$/;
  function find(i, raw) {
    const b = book(i), n = norm(raw); if (!n) return {};
    const tries = [n];
    if (!b.p.x) {
      if (n.endsWith('s')) tries.push(n.slice(0, -1)); if (n.endsWith('es')) tries.push(n.slice(0, -2)); if (n.endsWith('ies')) tries.push(n.slice(0, -3) + 'y'); tries.push(n + 's');
      const m = n.match(TAIL), f = n.match(/^(river|mr|dr|professor) (.+)$/); if (m) tries.push(m[1]); if (f) tries.push(f[2]);
      if (n.startsWith('st ')) tries.push('saint ' + n.slice(3)); if (n.startsWith('saint ')) tries.push('st ' + n.slice(6));
    }
    if (b.map.has(n)) return b.map.get(n);
    if (b.dec.has(n)) return { wrong: true };
    for (const t of tries) if (b.map.has(t)) return b.map.get(t);
    if (b.p.x) return {};
    const c = n.replace(/ /g, ''); if (c.length > 3) for (const [k, v] of b.map) if (k.replace(/ /g, '') === c) return v;
    const max = n.length >= 9 ? 2 : n.length >= 5 ? 1 : 0; if (!max) return {};
    let best = 99, hit = null, tie = false;
    for (const [k, v] of b.map) { if (k.length < 4) continue; const d = dist(n, k, max); if (d < best) { best = d; hit = v; tie = false; } else if (d === best && d < 99 && v.name !== hit.name) { if (v.tier < hit.tier) { hit = v; tie = false; } else if (v.tier === hit.tier) tie = true; } }
    if (best > max || tie) return {};
    for (const k of b.dec) if (!b.map.has(k) && dist(n, k, max) <= best) return { wrong: true };
    return hit;
  }
  const FAV = ['rl', 'bh', 'fn', 'mc', 'bg', 'pk', 'an'];
  function pick(seed, avoid = []) { // half favourites (always one Rocket League), half everything else
    const age = new Map(avoid.map((q, i) => [q, i + 1])), out = [], n = {}, cat = i => DATA[i].c, fav = i => FAV.includes(cat(i)); // avoid: oldest first
    const pool = DATA.map((p, i) => [i, age.get(i) || 0, rnd(seed, i)]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]); // never played, then longest ago
    const take = (want, ok) => { for (const x of [1, 2, 9]) for (const i of pool) { if (want <= 0) return; if (out.includes(i) || !ok(i) || (n[cat(i)] || 0) >= x) continue; n[cat(i)] = (n[cat(i)] || 0) + 1; out.push(i); want--; } };
    take(1, i => cat(i) === 'rl'); take(rnd(seed, 'half') < .5 ? 2 : 3, i => fav(i) && cat(i) !== 'rl'); take(ROUNDS - out.length, i => !fav(i));
    return out.sort((a, b) => rnd(seed, 'o', a) - rnd(seed, 'o', b));
  }
  function score(start, r, d) { // one round: what everybody said and what it was worth
    const rows = start.order.map((_, p) => { const x = d && d[p] || {}, f = x.a ? find(start.q[r], x.a) : {}; return f.name ? { name: f.name, tier: f.tier, pts: PTS[f.tier], ms: Math.min(25000, Math.max(0, +x.ms || 0)) } : { raw: String(x.raw || '').slice(0, 40), tier: -1, pts: 0, ms: 25000 }; });
    if (start.clash) rows.forEach((a, i) => { if (a.name && rows.some((b, j) => j !== i && b.name === a.name)) a.clash = true; });
    rows.forEach(a => { if (a.clash) a.pts = 0; }); return rows;
  }
  const need = n => Math.max(1, Math.ceil((n - 1) / 2));
  const backers = (d, p) => (d || []).filter((x, i) => i !== p && x && x.v && x.v[p]).length;
  function replay(start, L) {
    const n = start.order.length, S = { k: 0, r: 0, depth: Array(n).fill(0), time: Array(n).fill(0), rounds: [], over: false };
    for (let r = 0; r < ROUNDS; r++) {
      S.r = r; const a = L[2 * r]; if (!a) { S.k = 2 * r; return S; }
      const rows = score(start, r, a.d); S.before = S.depth.slice(); rows.forEach((x, p) => { S.depth[p] += x.pts * 10; S.time[p] += x.ms; }); S.rounds.push(rows);
      const b = L[2 * r + 1]; if (!b) { S.k = 2 * r + 1; S.reveal = true; return S; }
      rows.forEach((x, p) => { if (x.raw && n > 1 && backers(b.d, p) >= need(n)) { x.backed = true; x.pts = BACKED; S.depth[p] += BACKED * 10; } });
    }
    S.k = 2 * ROUNDS; S.over = true; S.rank = start.order.map((_, p) => p).sort((a, b) => S.depth[b] - S.depth[a] || S.time[a] - S.time[b]); return S;
  }
  function missed(start, r, rows) { // a few great answers nobody gave
    const b = book(start.q[r]), said = rows.map(x => x.name), out = [];
    for (const t of [4, 3, 2]) { const l = b.names[t].filter(x => !said.includes(x)); if (l.length) out.push([l[Math.floor(rnd(start.id, r, t) * l.length)], t]); }
    return out;
  }
  return { PTS, TIER, ROUNDS, norm, rnd, book, find, pick, score, replay, missed, need, backers };
})();
if (typeof module !== 'undefined') module.exports = Rules;
