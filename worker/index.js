import { DurableObject } from 'cloudflare:workers';

// Cloud saves for GlowMite Games. One SaveBox per player save code.
const GAMES = ['fresh-out', 'bug-basher', 'bug-basher-fps', 'wordleaf', 'mochis-cozy-cafe'];
const CODE = /^GLOW(-[2-9A-HJKMNP-Z]{4}){3}$/;
// What a player can own. Kept apart from game saves, so nothing that happens to a save can touch a purchase.
const PACKS = ['supporter'], CARRY = 10;
const TEST = /(^localhost|-glowmite-games\.glowmite\.workers\.dev)$/;
const MAX = 512 * 1024, DAY = 864e5, BACKUPS = 5;

// ads.js asks before loading any ad code in these places: the EEA, the UK and Switzerland, and Quebec below. XX and T1 mean unknown.
const ASK_FIRST = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH XX T1'.split(' '));

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });
// Set by the server so it outlives Safari's clean-up of browser saves.
const cookie = code => ({ 'set-cookie': `glow_code=${code}; Path=/api; Max-Age=34560000; HttpOnly; Secure; SameSite=Lax` });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    const origin = req.headers.get('origin');
    if (origin && origin !== url.origin) return json({ error: 'origin' }, 403);
    try {
      if (url.pathname === '/api/me' && req.method === 'GET') {
        const m = /(?:^|;\s*)glow_code=([^;]+)/.exec(req.headers.get('cookie') || '');
        return json({ code: m && CODE.test(m[1]) ? m[1] : null });
      }
      if (url.pathname === '/api/ads' && req.method === 'GET') return json({ ask: !req.cf?.country || ASK_FIRST.has(req.cf.country) || (req.cf.country === 'CA' && req.cf.regionCode === 'QC') });
      const code = req.headers.get('x-save-code') || '';
      if (!CODE.test(code)) return json({ error: 'code' }, 400);
      const box = env.SAVES.get(env.SAVES.idFromName(code));
      if (url.pathname === '/api/saves' && req.method === 'GET') {
        const saves = await (await box.fetch('https://box/')).json(), packs = await box.packs();
        return json({ saves, packs: Object.keys(packs) }, 200, Object.keys(saves).length || Object.keys(packs).length ? cookie(code) : {});
      }
      if (url.pathname === '/api/packs' && req.method === 'GET') return json({ packs: Object.keys(await box.packs()) });
      // A player who changes to another save code keeps what they bought. The old code is never emptied.
      if (url.pathname === '/api/packs/carry' && req.method === 'POST') {
        const { from } = await req.json(), at = c => env.SAVES.get(env.SAVES.idFromName(c));
        if (!CODE.test(from || '')) return json({ error: 'code' }, 400);
        for (const [k, p] of Object.entries(await at(from).packs())) if (await at(p.root).carried(k, code)) await box.grant(k, p);
        return json({ packs: Object.keys(await box.packs()) });
      }
      // Stands in for a payment on test copies only. On the real site only the payment company's signed message may call grant().
      if (url.pathname === '/api/packs/preview' && req.method === 'POST') {
        if (!TEST.test(url.hostname)) return json({ error: 'not found' }, 404);
        const { pack, on } = await req.json(); if (!PACKS.includes(pack)) return json({ error: 'pack' }, 400);
        if (on) await box.grant(pack, { root: code, at: Date.now(), test: true }); else await box.revokeTest(pack);
        return json({ packs: Object.keys(await box.packs()) }, 200, cookie(code));
      }
      const m = /^\/api\/save\/([a-z-]+)$/.exec(url.pathname);
      if (!m || !GAMES.includes(m[1])) return json({ error: 'not found' }, 404);
      if (req.method === 'GET') return box.fetch('https://box/' + m[1]);
      if (req.method !== 'PUT') return json({ error: 'method' }, 405);
      if (+req.headers.get('content-length') > MAX) return json({ error: 'too big' }, 413);
      const text = await req.text();
      if (text.length > MAX) return json({ error: 'too big' }, 413);
      let b, ok = false;
      try { b = JSON.parse(text); const d = JSON.parse(b.data); ok = !!d && typeof d === 'object' && typeof b.sid === 'string' && b.sid.length < 40; } catch (e) {}
      if (!ok) return json({ error: 'bad save' }, 400);
      const r = await box.fetch('https://box/' + m[1], { method: 'PUT', body: text });
      return json(await r.json(), r.status, r.ok ? cookie(code) : {});
    } catch (e) {
      return json({ error: 'busy' }, 503);
    }
  }
};

export class SaveBox extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.s = ctx.storage; }
  // Purchases: pack:NAME is { root: the save code it was bought with, at }. moved:NAME, kept with the root, lists the codes it was carried to.
  async packs() { return Object.fromEntries([...await this.s.list({ prefix: 'pack:' })].map(([k, v]) => [k.slice(5), v])); }
  async grant(name, pack) { if (!await this.s.get('pack:' + name)) await this.s.put('pack:' + name, pack); }
  async carried(name, code) {
    const own = await this.s.get('pack:' + name), to = (await this.s.get('moved:' + name)) || [];
    if (!own) return false;
    if (own.root === code || to.includes(code)) return true;
    if (to.length >= CARRY) return false;
    await this.s.put('moved:' + name, [...to, code]); return true;
  }
  async revokeTest(name) { const p = await this.s.get('pack:' + name); if (p && p.test) { await this.s.delete('pack:' + name); await this.s.delete('moved:' + name); } }
  async fetch(req) {
    const game = new URL(req.url).pathname.slice(1);
    if (!game) {
      const all = await this.s.list({ prefix: 'save:' });
      return json(Object.fromEntries([...all].map(([k, v]) => [k.slice(5), v])));
    }
    const cur = await this.s.get('save:' + game);
    if (req.method === 'GET') return json({ save: cur || null });
    const b = await req.json();
    // Refuse to overwrite progress from another device unless the player chose to.
    const mine = !cur || b.base === cur.rev || (Array.isArray(b.own) && b.own.includes(cur.sid));
    if (!mine && !b.force) return json({ error: 'conflict', save: cur }, 409);
    const now = Date.now();
    if (cur) {
      const list = (await this.s.get('backup:' + game)) || [];
      if (b.force || !list.length || now - list[0].kept > DAY || b.data.length < cur.data.length / 2) {
        await this.s.put('backup:' + game, [{ ...cur, kept: now }, ...list].slice(0, BACKUPS));
      }
    }
    const save = { rev: (cur ? cur.rev : 0) + 1, sid: b.sid, at: now, data: b.data, past: cur ? [cur.sid, ...(cur.past || [])].slice(0, 30) : [] };
    await this.s.put('save:' + game, save);
    return json({ rev: save.rev, at: now });
  }
}
