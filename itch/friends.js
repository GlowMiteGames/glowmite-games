// Online save for the itch.io copy of Mochi's Cozy Café, so friends can visit and play live. build.py puts it in the page.
// Nothing is sent until the player opens their café to friends or finishes a shift. The code made here is only for this copy.
(() => {
  const SITE = 'https://glowmitegames.com', KEY = 'mochis-cozy-cafe-v1', META = 'mochi_friends', ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', EVERY = 90000;
  let ls; try { ls = window.localStorage; ls.getItem(META); } catch (e) { return; }
  const get = k => { try { return ls.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { ls.setItem(k, v); } catch (e) {} };
  const rnd = n => { let o = ''; while (o.length < n) for (const x of crypto.getRandomValues(new Uint8Array(24))) if (x < 248 && o.length < n) o += ABC[x % 31]; return o; };
  let m; try { m = JSON.parse(get(META)); } catch (e) {} if (!m || typeof m !== 'object') m = {};
  let sent = null, last = Date.now(), line = Promise.resolve();
  const send = async (data, force, leaving) => {
    const sid = rnd(12), own = m.own || []; m.own = [sid, ...own].slice(0, 6); put(META, JSON.stringify(m));
    const r = await fetch(SITE + '/api/save/mochis-cozy-cafe', { method: 'PUT', keepalive: !!leaving && data.length < 50000, headers: { 'x-save-code': m.code }, body: JSON.stringify({ data, sid, own, base: m.rev || 0, force: !!force }) });
    if (r.status === 409 && !force) return send(data, true, leaving);   // only this browser uses this code, so its save is the right one
    if (!r.ok) throw Error('busy');
    m.rev = (await r.json()).rev; put(META, JSON.stringify(m)); sent = data;
  };
  const up = leaving => { const data = get(KEY); if (!data) return Promise.resolve(false); last = Date.now(); if (data === sent) return Promise.resolve(true);
    line = line.catch(() => {}).then(() => send(data, false, leaving)); return line.then(() => true, () => false); };
  window.GLOW_SITE = SITE;
  window.GlowCloud = {
    code: () => m.code || null, recall: async () => m.code || null,
    saveNow() { if (!m.code) { m.code = 'GLOW-' + rnd(12).match(/.{4}/g).join('-'); put(META, JSON.stringify(m)); } return up(); }
  };
  setInterval(() => { if (m.code && !document.hidden && Date.now() - last > EVERY) up(); }, 5000);
  addEventListener('visibilitychange', () => { if (document.hidden && m.code) up(true); });
})();
