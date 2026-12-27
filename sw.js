// Offline play. Always asks the internet first, so players get the newest version whenever they are online.
// The saved copy is used only with no connection, or when the connection takes over 4 seconds.
// app.js saves the files listed in files.json (caches named glow-GAME). This file serves those copies and keeps them fresh.
// Player progress is never kept or touched here. /api is never handled.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

const OFFLINE = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>No internet | GlowMite Games</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#1d1838;color:#fff;font:18px/1.5 system-ui,sans-serif;text-align:center"><div style="padding:24px;max-width:24em"><h1 style="font-size:32px;line-height:1.1;margin:0 0 12px">This page needs internet</h1><p style="color:#d6d1ea;margin:0 0 24px">Your progress is safe. Connect and try again, or play a game you saved for offline.</p><p><a href="" style="display:block;background:#c6ff3d;color:#1d1838;font-weight:700;padding:15px;border-radius:12px;text-decoration:none">Try again</a></p><p><a href="/" style="color:#fff;display:block;padding:12px">Back to all games</a></p></div>`;

self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || q.headers.has('range')) return;
  e.respondWith(serve(e, q, u.origin + u.pathname));
});

// Pages known to have loaded from the internet this time. Their other files wait for the internet too,
// so a page never runs with some files from an old version and some from a new one.
const live = new Set(), checked = {};
const game = p => { const m = /^\/([a-z0-9-]+)\//.exec(p); return m ? m[1] : 'home'; };
const wait = (ms, v) => new Promise(ok => setTimeout(ok, ms, v));

async function serve(e, q, key) {
  const nav = q.mode === 'navigate', o = { ignoreVary: true };
  let from = new URL(q.url).pathname;
  if (!nav && q.referrer) try { from = new URL(q.referrer).pathname; } catch (x) {}
  // The copy saved with this page's own set first, then any other.
  const name = 'glow-' + game(from);
  const saved = await caches.match(key, { ignoreVary: true, cacheName: name }).then(r => r || caches.match(key, o)).catch(() => null);
  const net = fetch(q);
  if (!saved) return net.catch(() => nav ? new Response(OFFLINE, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } }) : Response.error());
  e.waitUntil(net.catch(() => {}));
  const r = await Promise.race([net.catch(() => null), wait(!nav && live.has(e.clientId) ? 20000 : 4000, null)]);
  const good = r && r.status < 500;
  if (nav) {
    if (good) { live.add(e.resultingClientId); if (r.status === 200) e.waitUntil(renew(name)); }
    if (live.size > 50) live.delete(live.values().next().value);
  }
  return good ? r : saved;
}

// Bring a saved game up to date as one set: nothing is replaced until every file has arrived.
// The browser only downloads files that changed. At most once every 5 minutes.
async function renew(name) {
  if (Date.now() - (checked[name] || 0) < 3e5) return;
  checked[name] = Date.now();
  try {
    if (!await caches.has(name)) return;
    const get = async f => { const r = await fetch(f, { cache: 'no-cache' }); if (r.status !== 200 || r.redirected) throw Error(f); return r; };
    const list = (await (await get('/files.json')).json())[name.slice(5)];
    if (!list) return;
    const got = await Promise.all(list.map(async f => { const r = await get(f); return [f, new Response(await r.blob(), { headers: r.headers })]; }));
    const c = await caches.open(name);
    await Promise.all(got.map(([f, r]) => c.put(f, r)));
    const keep = new Set(list.map(f => location.origin + f));
    for (const k of await c.keys()) if (!keep.has(k.url)) await c.delete(k);
  } catch (e) { checked[name] = 0; }
}
