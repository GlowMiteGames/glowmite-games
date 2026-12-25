// Cloud saves for GlowMite Games. One SaveBox per player save code.
const GAMES = ['fresh-out', 'bug-basher', 'bug-basher-fps', 'wordleaf', 'mochis-cozy-cafe'];
const CODE = /^GLOW(-[2-9A-HJKMNP-Z]{4}){3}$/;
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
