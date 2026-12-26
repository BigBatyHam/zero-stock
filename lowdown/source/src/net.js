/* Lobby connection. Each phone keeps one small file about itself and shares it through public relay servers.
   Two relays run at once, so one can go down mid-game. Everything is scrambled with a key made from the lobby code. */
const RELAYS = (window.LOWDOWN_RELAYS || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt']);
const te = new TextEncoder(), td = new TextDecoder();
class Relay {
  constructor(url, topic, on) { Object.assign(this, { url, topic, on, up: false, beat: 0, wait: 800, dead: false }); this.open(); }
  open() {
    if (this.dead) return; clearTimeout(this.rt); this.buf = new Uint8Array(0); this.heard = Date.now();
    let ws; try { ws = this.ws = new WebSocket(this.url, 'mqtt'); } catch (e) { this.fail = true; return; }
    ws.binaryType = 'arraybuffer';
    const s = b => { const l = te.encode(b); return [l.length >> 8, l.length & 255, ...l]; }; this.str = s;
    ws.onopen = () => this.send(0x10, [...s('MQTT'), 4, 2, 0, 45, ...s('ld' + Math.random().toString(36).slice(2, 14))]);
    ws.onmessage = e => { if (ws !== this.ws) return; this.heard = Date.now(); const a = new Uint8Array(e.data), n = new Uint8Array(this.buf.length + a.length); n.set(this.buf); n.set(a, this.buf.length); this.buf = n; this.parse(); };
    ws.onclose = () => { if (ws === this.ws) this.lost(); };
    clearInterval(this.ping); this.ping = setInterval(() => { if (Date.now() - this.heard > 40000 || (!this.up && Date.now() - this.heard > 8000)) this.retry(); else if (this.up && ++this.beat % 10 === 0) this.send(0xC0, []); }, 1500);
  }
  lost() { const was = this.up; this.up = false; clearInterval(this.ping); if (this.dead) return; clearTimeout(this.rt); this.rt = setTimeout(() => this.open(), this.wait); this.wait = Math.min(8000, this.wait * 1.7); if (was) this.on.state(); }
  retry() { const w = this.ws; this.ws = null; try { w && w.close(); } catch (e) {} this.lost(); }
  send(t, body) { if (!this.ws || this.ws.readyState !== 1) return; let n = body.length; const h = [t]; do { let b = n % 128; n = n >> 7; if (n) b |= 128; h.push(b); } while (n); const o = new Uint8Array(h.length + body.length); o.set(h); o.set(body, h.length); this.ws.send(o); }
  parse() {
    for (;;) {
      const b = this.buf; let n = 0, m = 1, i = 1, c; if (b.length < 2) return;
      do { if (i >= b.length) return; c = b[i++]; n += (c & 127) * m; m *= 128; } while (c & 128);
      if (b.length < i + n) return; const p = b.slice(i, i + n), t = b[0] >> 4; this.buf = b.slice(i + n);
      if (t === 2) { if (p[1] === 0) this.send(0x82, [0, 1, ...this.str(this.topic + '/+'), 0]); else this.retry(); }
      if (t === 9) { this.up = true; this.wait = 800; this.on.state(); }
      if (t === 3) { const l = p[0] << 8 | p[1]; this.on.msg(td.decode(p.slice(2, 2 + l)).split('/').pop(), p.slice(2 + l)); }
    }
  }
  put(id, bytes) { const h = this.str(this.topic + '/' + id), b = new Uint8Array(h.length + bytes.length); b.set(h); b.set(bytes, h.length); this.send(0x31, b); }
  close() { this.dead = true; clearInterval(this.ping); clearTimeout(this.rt); try { this.ws.close(); } catch (e) {} }
}
class Room {
  constructor(code, me, on) { Object.assign(this, { code, me, on, blobs: {}, relays: [], syncedAt: 0, born: Date.now() }); this.init(); }
  async init() {
    if (self !== top) { this.broken = true; setTimeout(() => this.on.change()); return; }
    try {
      const k = await crypto.subtle.importKey('raw', te.encode(this.code), 'PBKDF2', false, ['deriveBits']);
      const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('lowdown-' + VERSION), iterations: 120000 }, k, 384));
      this.key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
      const topic = 'lwdwn3/' + [...bits.slice(32)].map(x => x.toString(16).padStart(2, '0')).join('');
      if (this.closed) return;
      this.relays = RELAYS.map(u => new Relay(u, topic, { state: () => this.state(), msg: (id, b) => this.got(id, b) }));
    } catch (e) { this.broken = true; this.on.change(); }
  }
  get up() { return this.relays.some(r => r.up); }
  get synced() { return this.up && Date.now() - this.syncedAt > 2500; }
  state() { const u = this.up; if (u && !this.was) this.syncedAt = Date.now(); this.was = u; clearTimeout(this.st); this.st = setTimeout(() => this.push(true), 900); this.on.change(); }
  async got(id, b) {
    if (!b.length) { if (id !== this.me.id && !this.on.playing()) { delete this.blobs[id]; this.on.change(); } return; }
    if (b.length > 200000) return;
    try {
      const o = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, this.key, b.slice(12))));
      if (o.id !== id || !(o.v >= 0)) return;
      if (id === this.me.id) { if (this.stash) { if (o.g && this.me.g && o.g.n === this.me.g.n) this.me.g.lock = o.g.lock; else this.me.g.lock = this.stash; this.stash = null; this.on.change(); } if (o.v > this.me.v) { Object.assign(this.me, o); this.on.change(); } return; }
      const old = this.blobs[id]; if (old && old.v >= o.v) return;
      o.heard = Date.now(); o.first = old ? old.first : !this.synced; this.blobs[id] = o; this.on.change();
    } catch (e) {}
  }
  push(now) { clearTimeout(this.pt); this.pt = setTimeout(async () => { if (!this.key || this.closed || !this.up) return; if (this.stash) { this.me.g.lock = { ...this.stash, ...this.me.g.lock }; this.stash = null; } this.me.v++; this.me.seen = Date.now(); this.on.save(); const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, te.encode(JSON.stringify(this.me)))), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); if (!this.closed) this.relays.forEach(r => r.up && r.put(this.me.id, o)); }, now ? 0 : 60); }
  wake() { this.syncedAt = Date.now(); this.relays.forEach(r => { if (!r.up || Date.now() - r.heard > 20000 || !r.ws || r.ws.readyState !== 1) { r.wait = 300; r.retry(); } else r.send(0x82, [0, 2, ...r.str(r.topic + '/+'), 0]); }); }
  // leaving a lobby clears your seat. Leaving a game keeps your past moves, because the others still need them.
  leave(playing) { if (playing) { this.me.gone = true; this.push(true); } else { this.relays.forEach(r => r.up && r.put(this.me.id, new Uint8Array(0))); this.closed = true; } setTimeout(() => { this.closed = true; this.relays.forEach(r => r.close()); }, 700); }
}
