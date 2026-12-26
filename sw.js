// Offline play. Always asks the internet first, so players get the newest version whenever they are online.
// The saved copy is used only with no connection, or when the connection takes over 4 seconds.
// app.js decides what is saved (caches named glow-*). This file only serves those copies and keeps them fresh.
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

async function serve(e, q, key) {
  const saved = await caches.match(key, { ignoreVary: true }).catch(() => null);
  const net = fetch(q).then(r => {
    if (saved && r.status === 200 && !r.redirected && r.type === 'basic') e.waitUntil(refresh(key, r.clone()));
    return r;
  });
  if (!saved) return net.catch(() => q.mode === 'navigate' ? new Response(OFFLINE, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } }) : Response.error());
  e.waitUntil(net.catch(() => {}));
  const r = await Promise.race([net.catch(() => null), new Promise(ok => setTimeout(ok, 4000))]);
  return r && r.status < 500 ? r : saved;
}

async function refresh(key, r) {
  try {
    for (const n of await caches.keys()) {
      if (!n.startsWith('glow-')) continue;
      const c = await caches.open(n);
      if (await c.match(key, { ignoreVary: true })) await c.put(key, r.clone());
    }
  } catch (e) {}
}
