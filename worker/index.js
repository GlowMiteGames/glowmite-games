// Cloud saves for GlowMite Games. One SaveBox per player save code.
const GAMES = ['fresh-out', 'bug-basher', 'bug-basher-fps', 'wordleaf', 'mochis-cozy-cafe'];
const CODE = /^GLOW(-[2-9A-HJKMNP-Z]{4}){3}$/;
const MAX = 512 * 1024, DAY = 864e5, BACKUPS = 5;

// ads.js asks before loading any ad code in these places: the EEA, the UK and Switzerland, and Quebec below. XX and T1 mean unknown.
const ASK_FIRST = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH XX T1'.split(' '));

// Café visits (Mochi's Cozy Café). A friend code is made from the save code but can't be turned back into it, and it only lets others look.
// A SaveBox named "cafe:FRIEND-CODE" holds who owns it and the café's name while visits are on. It uses SaveBox so no new storage class is needed.
// The owner's save code must never be sent to a visitor.
const MOCHI = 'mochis-cozy-cafe', FRIEND = /^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/, NAMES = 16, LOOKUPS = 20;
const friendCode = async code => {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('cafe:' + code)));
  const s = [...h.slice(0, 8)].map(x => '23456789ABCDEFGHJKMNPQRSTUVWXYZ'[x % 31]).join('');
  return s.slice(0, 4) + '-' + s.slice(4);
};
const boxOf = (env, name) => env.SAVES.get(env.SAVES.idFromName(name));
const count = (v, max) => Math.max(0, Math.min(max, Math.floor(+v) || 0));
// Only what a visitor can see. Money, goals and everything else in the save stays private.
function look(save) {
  const s = JSON.parse(save.data), on = o => Object.fromEntries(Object.keys(o || {}).filter(k => /^[a-z]{1,12}$/.test(k) && o[k]).slice(0, 60).map(k => [k, 1]));
  return { lvl: count(s.lvl, 9999), served: count(s.served, 1e12), tables: count(s.tables, 6), terr: count(s.terr, 6), staff: count(s.staff, 9), chair: count(s.up && s.up.chair, 20), items: on(s.items), decor: on(s.decor) };
}
async function visit(env, friend) {
  const { cafe } = await (await boxOf(env, 'cafe:' + friend).fetch('https://box/_cafe')).json();
  if (!cafe) return null;
  const { save } = await (await boxOf(env, cafe.owner).fetch('https://box/' + MOCHI)).json();
  return save ? { name: cafe.name, ...look(save) } : null;
}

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
      const v = /^\/api\/cafe\/([^/]+)$/.exec(url.pathname);
      if (v && req.method === 'GET') return FRIEND.test(v[1]) ? json({ cafe: await visit(env, v[1]) }) : json({ error: 'code' }, 400);
      if (url.pathname === '/api/cafes' && req.method === 'GET') {
        const list = [...new Set((url.searchParams.get('c') || '').split(','))].filter(c => FRIEND.test(c)).slice(0, LOOKUPS);
        const all = await Promise.all(list.map(async c => { const x = await visit(env, c); return [c, x && { name: x.name, lvl: x.lvl, served: x.served }]; }));
        return json({ cafes: Object.fromEntries(all) });
      }
      const code = req.headers.get('x-save-code') || '';
      if (!CODE.test(code)) return json({ error: 'code' }, 400);
      if (url.pathname === '/api/cafe') {
        const friend = await friendCode(code), mine = boxOf(env, 'cafe:' + friend);
        if (req.method === 'GET') {
          const { cafe } = await (await mine.fetch('https://box/_cafe')).json();
          return json({ friend, open: !!cafe && cafe.owner === code, name: cafe && cafe.owner === code ? cafe.name : null });
        }
        if (req.method === 'PUT') {
          if (+req.headers.get('content-length') > 200) return json({ error: 'too big' }, 413);
          let n; try { n = JSON.parse((await req.text()).slice(0, 200)).name; } catch (e) {}
          // Names are picked from two lists in the game, so there is no player text to check.
          if (!Array.isArray(n) || n.length !== 2 || !n.every(i => Number.isInteger(i) && i >= 0 && i < NAMES)) return json({ error: 'name' }, 400);
          const { save } = await (await boxOf(env, code).fetch('https://box/' + MOCHI)).json();
          if (!save) return json({ error: 'no save' }, 404);
          const r = await mine.fetch('https://box/_cafe', { method: 'PUT', body: JSON.stringify({ owner: code, name: n }) });
          return r.ok ? json({ friend, open: true, name: n }) : json({ error: 'taken' }, 409);
        }
        if (req.method === 'DELETE') {
          await mine.fetch('https://box/_cafe', { method: 'DELETE', body: JSON.stringify({ owner: code }) });
          return json({ friend, open: false, name: null });
        }
        return json({ error: 'method' }, 405);
      }
      const box = env.SAVES.get(env.SAVES.idFromName(code));
      if (url.pathname === '/api/saves' && req.method === 'GET') {
        const saves = await (await box.fetch('https://box/')).json();
        return json({ saves }, 200, Object.keys(saves).length ? cookie(code) : {});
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

export class SaveBox {
  constructor(ctx) { this.s = ctx.storage; }
  async fetch(req) {
    const game = new URL(req.url).pathname.slice(1);
    if (!game) {
      const all = await this.s.list({ prefix: 'save:' });
      return json(Object.fromEntries([...all].map(([k, v]) => [k.slice(5), v])));
    }
    if (game === '_cafe') {
      const cafe = (await this.s.get('cafe')) || null;
      if (req.method === 'GET') return json({ cafe });
      const b = await req.json();
      if (cafe && cafe.owner !== b.owner) return json({ error: 'taken' }, 409);
      if (req.method === 'DELETE') await this.s.delete('cafe'); else await this.s.put('cafe', { owner: b.owner, name: b.name });
      return json({ ok: 1 });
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
