// GlowMite cloud saves. In a game: <script src="../cloud.js" data-game="wordleaf" data-key="wordleaf1"></script>
// placed first in <head>, before the game reads its save.
(() => {
  const KEYS = { 'fresh-out': 'freshout_save_v1', 'bug-basher': 'spsg1', 'bug-basher-fps': 'bbfps1', 'wordleaf': 'wordleaf1', 'mochis-cozy-cafe': 'mochis-cozy-cafe-v1', 'glowpaw-tycoon': 'glowmite-glowpaw-tycoon-v1' };
  // The site moved from OLD to NEW. An empty NEW turns the move off.
  // Players who open OLD then have their saves uploaded and are sent to NEW with their save code. Keep OLD working.
  const OLD = 'https://glowmite-games.glowmite.workers.dev', NEW = 'https://glowmitegames.com';
  const META = 'glowmite_cloud', ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', EVERY = 90000;
  const game = document.currentScript && document.currentScript.dataset.game, KEY = game && KEYS[game];
  let ls; try { ls = window.localStorage; ls.getItem(META); } catch (e) { return; }
  const P = Storage.prototype, rawSet = P.setItem, rawDel = P.removeItem;
  const get = k => { try { return ls.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { rawSet.call(ls, k, v); return true; } catch (e) { return false; } };
  const meta = () => { let m; try { m = JSON.parse(get(META)); } catch (e) {} m = m || {}; m.g = m.g || {}; return m; };
  const edit = f => { const m = meta(); f(m); put(META, JSON.stringify(m)); return m; };
  const info = g => meta().g[g] || {};
  const setInfo = (g, o) => edit(m => { m.g[g] = Object.assign({}, m.g[g], o); });
  const hash = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = a * 33 ^ c; b = b * 31 + c | 0; } return s.length + ':' + (a >>> 0) + ':' + (b >>> 0); };
  const rnd = n => { let o = ''; while (o.length < n) for (const x of crypto.getRandomValues(new Uint8Array(24))) if (x < 248 && o.length < n) o += ABC[x % 31]; return o; };
  const code = () => meta().code || null;
  const clean = s => { s = String(s).toUpperCase().replace(/[^0-9A-Z]/g, ''); if (s.length === 16 && s.startsWith('GLOW')) s = s.slice(4); return /^[2-9A-HJKMNP-Z]{12}$/.test(s) ? 'GLOW-' + s.match(/.{4}/g).join('-') : null; };
  const call = async (path, c, o = {}) => {
    const r = await fetch('/api/' + path, { ...o, headers: c ? { 'x-save-code': c } : {} });
    const b = await r.json(); if (!r.ok && r.status !== 409) throw Error(b.error); return { status: r.status, ...b };
  };
  let locked = false, saveNow = async () => false;
  const synced = (g, rev, data) => setInfo(g, { rev, hash: hash(data), base: progress(g, data), own: [], wiped: 0 });

  async function upload(g, data, force, keepalive) {
    if (!code()) edit(m => { m.code = 'GLOW-' + rnd(12).match(/.{4}/g).join('-'); });
    const i = info(g), c = code(), sid = rnd(12), own = i.own || [];
    setInfo(g, { own: [[sid, hash(data)], ...own].slice(0, 6) });
    const r = await call('save/' + g, c, { method: 'PUT', keepalive, body: JSON.stringify({ data, sid, own: own.map(o => o[0]), base: i.rev || 0, force: !!force }) });
    if (code() !== c) return 'ok';
    if (r.status === 409) return 'conflict';
    setInfo(g, { rev: r.rev, hash: hash(data), base: progress(g, data), wiped: 0 });
    return 'ok';
  }
  /* When both saves changed, the one that already holds everything in the other wins without a question.
     Just opening a game can change its save, so most differences are not real progress.
     Only for games whose saves are fully understood here. Any doubt at all means the player is asked. */
  // True when a has at least everything in b. Settings and things that change by themselves are in skip.
  const holds = (a, b, skip = []) => {
    if (b === undefined || b === null || b === '' || b === false || b === 0 || a === b) return true;
    if (typeof b === 'number') return typeof a === 'number' && a >= b;
    if (typeof b === 'string') {
      const d = /^(weekly-)?\d{4}-\d\d-\d\d$/, long = /^[A-Z][a-z]{2} [A-Z][a-z]{2} \d\d \d{4}$/;
      if (typeof a !== 'string') return false;
      return d.test(a) && d.test(b) ? a >= b : long.test(a) && long.test(b) && Date.parse(a) >= Date.parse(b);
    }
    if (typeof b === 'object' && !Object.keys(b).length) return true; // an empty list holds no progress
    if (typeof b !== 'object' || !a || typeof a !== 'object') return false;
    if (Array.isArray(b)) return Array.isArray(a) && b.every(x => a.some(y => JSON.stringify(y) === JSON.stringify(x)));
    return Object.keys(b).every(k => skip.includes(k) || holds(a[k], b[k]));
  };
  const COVERS = {
    wordleaf(a, b) {
      const ad = a.done || {}, bd = b.done || {}, p = b.prog, q = a.prog, all = (x, y) => (y || []).every(w => (x || []).includes(w));
      // Fewer seconds is better, so finished rounds are compared by hand. Found words in a half-done round count too.
      if (!Object.keys(bd).every(k => ad[k] && ad[k].l >= bd[k].l && ad[k].t <= bd[k].t)) return false;
      if (p && ((p.found || []).length || (p.bonus || []).length) && !ad[p.key] && !(q && q.key === p.key && all(q.found, p.found) && all(q.bonus, p.bonus))) return false;
      // Daily challenges start again each day.
      const day = o => (o.dc && o.dc.d) || '';
      if (day(a) <= day(b) && !holds(a.dc, b.dc)) return false;
      return holds(a, b, ['done', 'prog', 'dc', 'cur', 'sfx', 'timer', 'vib', 'auto', 'music', 'mPref', 'myst', 'track', 'big', 'hc', 'cb', 'look', 'lastShare', 'seenWinter', 'seenWillow', 'theme', 'tut']);
    },
    'bug-basher-fps': (a, b) => holds(a, b, ['set', 'cur', 'mel', 'tip', 'refund', 'upv', 'nick', 'nm', 'ch', 'sty', 'ws', 'wc', 'had']),
    'mochis-cozy-cafe': (a, b) => (a.lvl > b.lvl || (a.xp || 0) >= (b.xp || 0)) && holds(a, b, ['xp', 'last', 'music', 'sfx', 'mute', 'tut', 'sty', 'regD'])
  };
  // Things in these two saves that change without the player getting anywhere: settings, what is worn, the shop clock, daily lists.
  // Daily and weekly lists are safe here because every bit of progress on them also moves a total that is compared (kills, items sold, cash).
  const IDLE = {
    'bug-basher': ['set', 'mute', 'wp', 'skin', 'hat', 'hair', 'body', 'gsel', 'title', 'tsy', 'pnSeen', 'tips', 'khint', 'stt', 'sset', 'orbT', 'fh', 'anew', 'cfo', 'rch', 'ns', 'lkn', 'lo', 'mseen', 'cq', 'cw', 'mq', 'mwq', 'wq', 'pt', 'fxf', 'fxd', 'fxt', 'svw', 'rec', 'xsp'],
    'fresh-out': ['v', 'gv', 't', 'ev', 'evp', 'next', 'nextp', 'evs', 'ph', 'sp', 'mk', 'fwk', 'fly', 'spills', 'broken', 'regs', 'hp', 'dy', 'wk', 'card', 'd', 'cm', 'late', 'pip', 'coffee', 'fd', 'tut', 'boxes', 'pend', 'store', 'sl', 'vd', 'hx', 'hc', 'hist', 'star', 'usual', 'frn', 'frnm']
  };
  // Stock moves between the road, boxes and racks, so only the total of each item counts, and how much of it is on the shelves.
  function stock(s) {
    const n = {}, shelf = {}, add = (p, k) => { if (p) n[p] = (n[p] || 0) + (k || 0); };
    for (const b of [].concat(s.boxes || [], s.pend || [], s.store || [])) add(b.p, b.n);
    for (const x of Object.values(s.sl || {})) { add(x.p, (x.e || []).length); if (x.p) shelf[x.p] = (shelf[x.p] || 0) + (x.e || []).length; }
    return { all: n, shelf };
  }
  const plain = (g, s) => { const o = Object.assign({}, s); for (const k of IDLE[g]) delete o[k]; if (g === 'fresh-out') { o.stock = stock(s); if (o.tr) { o.tr = Object.assign({}, o.tr); delete o.tr.visits; } if (o.off) o.off = { own: o.off.own }; if (o.dv) { const t = o.dv.t || {}; o.dv = Object.fromEntries(Object.keys(t).map(k => [k, t[k] && t[k].o ? t[k].o.pay || 0 : 1])); } } return o; };
  COVERS['bug-basher'] = (a, b) => (!b.rs || JSON.stringify(a.rs) === JSON.stringify(b.rs)) && holds(plain('bug-basher', a), plain('bug-basher', b), ['rs']);
  COVERS['fresh-out'] = (a, b) => {
    const x = plain('fresh-out', a), y = plain('fresh-out', b), same = k => JSON.stringify(x[k]) === JSON.stringify(y[k]);
    return (x.lv > y.lv || (x.lv === y.lv && x.xp >= y.xp)) && (x.day > y.day || same('phase')) && same('name') && same('pos') && same('price') && holds(x, y, ['xp', 'phase', 'name', 'pos', 'price', 'style', 'paint']);
  };
  // A short mark of the real progress in a save, kept from the last time this device and the online save matched.
  // If one side still has that mark, it was only opened since, and the other side has the real play.
  const sorted = o => Array.isArray(o) ? o.map(sorted) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, sorted(o[k])])) : o;
  const progress = (g, t) => { const o = IDLE[g] && read(t); try { return o ? hash(JSON.stringify(sorted(plain(g, o)))) : ''; } catch (e) { return ''; } };
  const read = t => { try { const o = JSON.parse(t); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } };
  function ahead(g, local, online) {
    const a = read(local), b = read(online), f = COVERS[g];
    try { return !a || !b || !f ? '' : f(a, b) ? 'local' : f(b, a) ? 'cloud' : ''; } catch (e) { return ''; }
  }
  // One line that tells the player what is in a save.
  const num = n => (+n || 0).toLocaleString();
  const many = (n, w) => num(n) + ' ' + w + (+n === 1 ? '' : 's');
  const TELL = {
    wordleaf: s => many(Object.keys(s.done || {}).length, 'round') + ' finished, ' + num(s.wal) + (s.wal === 1 ? ' leaf' : ' leaves'),
    'fresh-out': s => 'Day ' + num(s.day) + ', level ' + num(s.lv) + ', $' + num(Math.floor((s.cash || 0) / 100)),
    'bug-basher': s => 'Best wave ' + num(s.best) + ', ' + many((s.w || []).length, 'weapon') + ', ' + many(s.coins, 'coin'),
    'bug-basher-fps': s => 'Best wave ' + num(s.best) + ', ' + many((s.own || []).length, 'weapon') + ', ' + many(s.coins, 'coin'),
    'mochis-cozy-cafe': s => 'Level ' + num(s.lvl) + ', ' + many(s.served, 'customer') + ' served'
  };
  const tell = (g, t) => { const s = read(t); try { return s && TELL[g] ? TELL[g](s) : ''; } catch (e) { return ''; } };

  // What to do with this device's save (local) and the online one (cloud).
  function compare(g, local, cloud) {
    const i = info(g);
    if (!cloud) return local ? 'push' : 'same';
    if (local === cloud.data) { synced(g, cloud.rev, local); return 'same'; }
    if (!local) return i.wiped ? 'same' : 'pull';
    const own = i.own || [], mark = hash(local);
    if (own.some(o => o[0] === cloud.sid)) { setInfo(g, { rev: cloud.rev }); return 'push'; }
    // An upload sent while leaving may have arrived without this page hearing back.
    const changed = mark !== i.hash && !own.some(o => o[1] === mark && (cloud.past || []).includes(o[0]));
    if (cloud.rev === i.rev) return changed ? 'push' : 'same';
    if (!changed) return 'pull';
    const base = i.base, best = base && base === progress(g, local) ? 'cloud' : base && base === progress(g, cloud.data) ? 'local' : ahead(g, local, cloud.data);
    if (best === 'local') { setInfo(g, { rev: cloud.rev }); return 'push'; }
    return best === 'cloud' ? 'pull' : 'ask';
  }
  const pull = (g, cloud) => { if (!put(KEYS[g], cloud.data)) return false; synced(g, cloud.rev, cloud.data); setInfo(g, { at: cloud.at }); return true; };

  const css = 'font:500 16px/1.45 "Space Grotesk",system-ui,sans-serif;color:#eef1ea;background:#141714;';
  // The studio intro swallows every tap and key, so the dialog has to hear them first.
  let box = null, choose = null;
  for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'keydown', 'keyup', 'keypress']) addEventListener(type, e => {
    if (!box) return;
    e.stopImmediatePropagation();
    const b = type === 'click' && e.target.closest && e.target.closest('button[data-v]');
    if (b && box.contains(b)) choose(b.dataset.v);
  }, true);
  function question(title, text, a, b) {
    return new Promise(done => {
      const d = document.createElement('dialog');
      d.setAttribute('style', css + 'margin:auto;border:0;border-radius:18px;padding:26px;max-width:min(400px,calc(100vw - 32px));box-shadow:0 20px 70px #000c;user-select:none');
      const btn = `display:block;width:100%;min-height:50px;margin-top:12px;border:0;border-radius:99px;font:700 16px 'Space Grotesk',system-ui,sans-serif;cursor:pointer;touch-action:manipulation;`;
      d.innerHTML = `<b style="font-size:21px;display:block;margin-bottom:8px"></b><p style="margin:0 0 8px;color:#b4bcae"></p>` + (a ? `<button data-v="${a[0]}" style="${btn}background:#c6ff3d;color:#10150a"></button><button data-v="${b[0]}" style="${btn}background:#2b3128;color:#eef1ea"></button>` : '');
      d.querySelector('b').textContent = title; d.querySelector('p').textContent = text;
      d.querySelectorAll('button').forEach((e, i) => {
        const [, label, detail] = [a, b][i]; e.textContent = label;
        if (detail) { for (const t of detail) { const m = document.createElement('span'); m.textContent = t; m.setAttribute('style', 'display:block;font-weight:500;font-size:15px;opacity:.85'); e.append(m); } e.style.cssText += ';padding:12px 16px;border-radius:18px;background:#2b3128;color:#eef1ea;box-shadow:inset 0 0 0 2px #c6ff3d'; }   // both look the same, so neither is suggested
      });
      d.addEventListener('cancel', e => e.preventDefault());
      choose = v => { choose = box = null; d.close(); d.remove(); done(v); };
      document.body.append(d); box = d; d.showModal();
    });
  }
  async function ask(g, cloud, local) {
    const mine = info(g).at || 0, when = t => new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    // Each button says what is in the save and when it is from. The newest is marked when both times are known.
    const line = (data, t, other) => [tell(g, data), t ? when(t) + (other && t > other ? ' (newest)' : '') : ''].filter(Boolean);
    const v = await question('Which ' + NAMES[g] + ' save?', 'You played in two places, and each save has something the other doesn’t. Pick the one to carry on with. It replaces the other one.', ['cloud', 'Use online save', line(cloud.data, cloud.at, mine)], ['local', 'Keep this device’s save', line(local, mine, cloud.at)]);
    if (v === 'cloud' && local) put('glow_old_' + g, local);   // a spare copy, in case a player picks the wrong one and writes to us
    return v;
  }
  function toast(text) {
    const t = document.createElement('div'); t.setAttribute('role', 'status'); t.textContent = text;
    t.setAttribute('style', css + 'position:fixed;inset:auto auto max(18px,env(safe-area-inset-bottom)) 50%;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 32px);margin:0;border:0;padding:12px 20px;border-radius:14px;text-align:center;pointer-events:none;z-index:2147483647');
    document.body.append(t); if (t.showPopover) { t.popover = 'manual'; t.showPopover(); }
    setTimeout(() => t.remove(), 9000);
  }
  const ready = new Promise(r => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', r, { once: true }) : r());
  const recall = async () => { if (!code()) { const { code: c } = await call('me'); if (c && !code()) edit(m => { m.code = c; }); } return code(); };

  const NAMES = { 'fresh-out': 'Fresh Out', 'bug-basher': 'Bug Basher', 'bug-basher-fps': 'Bug Basher FPS', 'wordleaf': 'Wordwillow', 'mochis-cozy-cafe': 'Mochi’s Cozy Café' };
  const adopt = c => { if (c !== code()) edit(m => { m.code = c; m.g = {}; m.told = 1; }); };

  // On the old address: upload anything that isn't online yet, then go to the new one. If that fails, stay and play here.
  async function move() {
    await ready;
    question('We’ve moved!', 'Taking your progress to our new address…');
    const close = choose;
    try {
      const late = new Promise((_, no) => setTimeout(() => no(Error('slow')), 12000));
      const sync = async () => {
        const c = await recall();
        const saves = c ? (await call('saves', c)).saves : {}, asks = [];
        for (const g in KEYS) {
          const local = get(KEYS[g]), what = compare(g, local, saves[g]);
          if (what === 'push' && await upload(g, local) !== 'ok') throw Error('conflict');
          if (what === 'ask') asks.push(g);
        }
        return [asks, saves];
      };
      const [asks, saves] = await Promise.race([sync(), late]);
      if (asks.length) {
        close();
        for (const g of asks) if (await ask(g, saves[g], get(KEYS[g])) === 'cloud') { if (!pull(g, saves[g])) throw Error('full'); } else await upload(g, get(KEYS[g]), true);
      }
      location.replace(NEW + location.pathname + location.search + (code() ? '#glow=' + code() : ''));
      return true;
    } catch (e) { if (choose === close) close(); return false; }
  }
  // On the new address: pick up the save code the old one sent. A code from anywhere else needs the player's yes.
  let arrive = null;
  if (NEW && location.origin === NEW) {
    const m = /^#glow=([\w-]+)$/.exec(location.hash), c = m && clean(m[1]);
    if (m) history.replaceState(null, '', location.pathname + location.search);
    if (c && c !== code()) {
      let from = ''; try { from = new URL(document.referrer).origin; } catch (e) {}
      if (from === OLD) adopt(c);
      else arrive = ready.then(() => question('Load your saves?', 'This link carries a GlowMite save code. Only say yes if you came from our old address.', ['yes', 'Load my saves'], ['no', 'No thanks'])).then(v => { if (v === 'yes') adopt(c); });
    }
  }
  const moving = NEW && location.origin === OLD ? move() : null;

  if (KEY) {
    const paying = /[?&]shop=/.test(location.search);   // back from the store's payment page: keep notices off the buttons
    const start = Date.now(), before = get(KEY);
    let dirty = false, stop = true, busy = false, last = Date.now() - EVERY + 30000;
    const flush = async leaving => {
      if (stop || locked || !dirty || (busy && !leaving)) return;
      const data = get(KEY); if (!data) return;
      if (hash(data) === info(game).hash) { dirty = false; return; }
      busy = true; dirty = false; last = Date.now();
      try { if (await upload(game, data, false, leaving && data.length < 50000) === 'conflict') stop = true; }
      catch (e) { dirty = true; }
      busy = false;
    };
    // Upload this game's save right away. True when the online copy matches this device.
    saveNow = async () => { dirty = true; await flush(true); const d = get(KEY); return !!d && hash(d) === info(game).hash; };
    P.setItem = function (k, v) {
      if (this === ls && k === KEY) {
        if (locked) return;
        rawSet.call(this, k, v); dirty = true;
        if (Date.now() - (info(game).at || 0) > 20000) setInfo(game, { at: Date.now() });   // when this device last played
        if (document.hidden) queueMicrotask(() => flush(true));
      } else rawSet.call(this, k, v);
    };
    P.removeItem = function (k) {
      if (this === ls && k === KEY) { if (locked) return; setInfo(game, { wiped: 1 }); }
      rawDel.call(this, k);
    };
    addEventListener('visibilitychange', () => { if (document.hidden) flush(true); });
    addEventListener('pagehide', () => flush(true));
    setInterval(() => {
      if (Date.now() - last > EVERY) flush();
      // Seconds played, kept on this device only. The homepage uses it to know when to suggest the app.
      if (!document.hidden) { let t; try { t = JSON.parse(get('glow_play')); } catch (e) {} put('glow_play', JSON.stringify({ g: game, s: ((t && t.s) || 0) + 5 })); }
    }, 5000);
    const take = cloud => { locked = true; if (pull(game, cloud)) location.reload(); else locked = false; };
    (async () => {
      try {
        if (moving && await moving) return;
        if (arrive) await arrive;
        const c = await recall();
        if (c) {
          const { save } = await call('save/' + game, c);
          let what = compare(game, before, save);
          // A slow connection may answer after play has begun; never swap a save mid-game without asking.
          if (what === 'pull' && Date.now() - start > 6000) what = 'ask';
          if (what === 'pull') return take(save);
          if (what === 'ask') {
            await ready;
            if (await ask(game, save, get(KEY) || before) === 'cloud') return take(save);
            const now = get(KEY) || before;
            if (now) await upload(game, now, true);
          }
          if (what === 'push') dirty = true;
          if (save && !meta().told && !paying) { edit(m => { m.told = 1; }); await ready; toast('Your progress is saved online. Find your save code on the GlowMite Games homepage.'); }
        } else if (before) dirty = true;
        stop = false;
      } catch (e) {
        // Offline or over the daily limit: the game still saves on this device.
        dirty = dirty || !!before;
        setTimeout(() => { stop = false; }, 60000);
      }
    })();
  }

  // Bring this device and the online saves level, asking only where both have new progress. False if an upload was refused.
  async function settle(saves) {
    let all = true;
    for (const g in KEYS) {
      const local = get(KEYS[g]), what = compare(g, local, saves[g]);
      if (what === 'pull' || (what === 'ask' && await ask(g, saves[g], local) === 'cloud')) { if (!pull(g, saves[g])) throw Error('full'); }
      else if ((what === 'ask' || what === 'push') && await upload(g, local, what === 'ask') !== 'ok') all = false;
    }
    return all;
  }

  // Each game's start screen gets a way back to the games. The installed app has no browser back button, and in a browser it links the game to the rest of the site.
  // The first tap anywhere else (Play) removes it, so it never sits over a game in progress.
  if (KEY) ready.then(() => {
    const wait = setInterval(() => {
      if (document.getElementById('gm-splash')) return;
      clearInterval(wait);
      const a = document.createElement('a'); a.href = '/'; a.id = 'glowback'; a.textContent = '‹ All games';
      a.setAttribute('style', css + 'position:fixed;top:max(12px,env(safe-area-inset-top));left:max(12px,env(safe-area-inset-left));z-index:2147480000;display:flex;align-items:center;min-height:44px;padding:0 16px;border-radius:99px;text-decoration:none;opacity:.92');
      document.body.append(a);
      addEventListener('click', e => { if (e.target !== a) a.remove(); }, { capture: true, once: true });
    }, 500);
  });

  window.GlowCloud = {
    // How many games have progress on this device.
    count: () => Object.values(KEYS).filter(k => get(k)).length,
    // Put everything on this device online now. True when it is all safely there.
    async backup() {
      const c = await recall();
      return settle(c ? (await call('saves', c)).saves : {});
    },
    arrive,
    saveNow: () => saveNow(),
    code, recall, clean,
    async link(input) {
      const c = clean(input); if (!c) return 'format';
      const { saves } = await call('saves', c);
      if (!Object.keys(saves).length) return 'none';
      if (c !== code()) edit(m => { m.code = c; m.g = {}; m.told = 1; });
      await settle(saves);
      return 'ok';
    }
  };
})();
