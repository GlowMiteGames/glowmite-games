// Cloud saves for GlowMite Games. One SaveBox per player save code.
const GAMES = ['fresh-out', 'bug-basher', 'bug-basher-fps', 'wordleaf', 'mochis-cozy-cafe'];
const CODE = /^GLOW(-[2-9A-HJKMNP-Z]{4}){3}$/;
const MAX = 512 * 1024, DAY = 864e5, BACKUPS = 5;

// ads.js asks before loading any ad code in these places: the EEA, the UK and Switzerland, and Quebec below. XX and T1 mean unknown.
const ASK_FIRST = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH XX T1'.split(' '));

// Store prices are in Canadian dollars. /api/money tells the game which money the player uses (from their country, nothing is stored)
// and how much of it one Canadian dollar buys, from the Bank of Canada's free daily rates. Only a guide: checkout sets the exact amount.
const MONEY = { USD: 'US PR GU VI AS MP EC SV PA', EUR: 'AT BE BG HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES MC SM VA AD ME XK', GBP: 'GB IM JE GG', AUD: 'AU', NZD: 'NZ', BRL: 'BR', CNY: 'CN', HKD: 'HK', INR: 'IN', IDR: 'ID', JPY: 'JP', MYR: 'MY', MXN: 'MX', NOK: 'NO', PEN: 'PE', PLN: 'PL', SGD: 'SG', ZAR: 'ZA', KRW: 'KR', SEK: 'SE', CHF: 'CH LI', TWD: 'TW', THB: 'TH', TRY: 'TR' };
const moneyOf = c => Object.keys(MONEY).find(k => MONEY[k].split(' ').includes(c)) || 'CAD';
const newestRate = (data, cur, now) => {
  const k = 'FX' + cur + 'CAD'; let d = '', v = 0;
  for (const o of data?.observations || []) if (o[k] && +o[k].v > 0 && o.d > d) { d = o.d; v = +o[k].v; }
  return v && now - Date.parse(d) < 14 * 864e5 ? v : 0; // the list also holds old, discontinued currencies
};
async function money(req, url) {
  const test = !/(^|\.)glowmitegames\.com$/.test(url.hostname) && url.searchParams.get('country'); // test copies can pretend to be elsewhere
  const c = moneyOf(String(test || req.cf?.country || '').toUpperCase());
  if (c === 'CAD') return json({ c, r: 1 });
  try {
    const f = await fetch('https://www.bankofcanada.ca/valet/observations/group/FX_RATES_DAILY/json?recent=5', { cf: { cacheTtl: 21600, cacheEverything: true }, signal: AbortSignal.timeout(4000) });
    const v = f.ok ? newestRate(await f.json(), c, Date.now()) : 0;
    if (v) return json({ c, r: +(1 / v).toPrecision(6) });
  } catch (e) {}
  return json({ c: 'CAD', r: 1 });
}

// The store in Bug Basher FPS. Players pay on Stripe's own page (Checkout with Managed Payments: Stripe is the seller and handles tax and disputes).
// Card details, names and emails never come here, and Stripe never gets a save code: it only sees a random order number.
// Orders live in the player's own SaveBox. Nothing is unlocked until Stripe itself says the order is paid, so the page address players return to proves nothing.
// The key is a Cloudflare secret named STRIPE_KEY, never in this repository. Test copies take only test keys and the live site only live ones.
// SHOP_LIVE opens the store on the real site. The owner decides that; STORE in the game must be opened with it.
const SHOP_LIVE = true, SHOP_VERSION = '2026-12-16.endive', SHOP_TAX = 'txcd_10201000', SHOP_DAY = 2000;
// Prices in Canadian cents. They must match PACKS in the game: this list is what is charged.
const PACK = {
  starter: ['Starter Pack', 299, 'GlowMite weapon skin, a charm and 1,500 coins for Bug Basher FPS'],
  gus: ['Gus Pack', 449, 'Gus with 3 outfits, a weapon skin, a charm and 2,000 coins for Bug Basher FPS'],
  ivy: ['Ivy Pack', 449, 'Ivy with 3 outfits, a weapon skin, a charm and 2,000 coins for Bug Basher FPS'],
  sarge: ['Sarge Extras', 299, '2 outfits for Sarge, a weapon skin, a charm and 1,000 coins for Bug Basher FPS'],
  maya: ['Maya Extras', 299, '2 outfits for Maya, a weapon skin, a charm and 1,000 coins for Bug Basher FPS'],
  rae: ['Rae Pack', 449, 'Rae with 3 outfits, a weapon skin, a charm and 2,000 coins for Bug Basher FPS'],
  all: ['Everything Pack', 999, 'Every pack in Bug Basher FPS: Gus, Ivy, Rae, all outfits, weapon skins and charms, and 7,500 coins']
};
const realSite = url => /(^|\.)glowmitegames\.com$/.test(url.hostname) || url.hostname === 'glowmite-games.glowmite.workers.dev';
// The owner's test key is stored as STRIP_KEY, so test copies read both names.
const testKey = env => String(env.STRIPE_KEY || env.STRIP_KEY || '').trim();
const shopKey = (env, url) => { const k = realSite(url) ? String(env.STRIPE_KEY || '').trim() : testKey(env); return realSite(url) ? (SHOP_LIVE && /^[rs]k_live_/.test(k) ? k : '') : /^[rs]k_test_/.test(k) ? k : ''; };
// Test copies only: says why the store is closed. Names and the kind of key, never any part of the key.
const keyState = env => { const k = testKey(env), names = Object.keys(env).filter(n => typeof env[n] === 'string').slice(0, 20); return { key: !k ? 'missing' : /^[rs]k_test_/.test(k) ? 'test' : /^[rs]k_live_/.test(k) ? 'live, not allowed here' : /^pk_/.test(k) ? 'publishable, needs the secret one' : 'not a Stripe key', limited: /^rk_/.test(k), names }; };
// Shops in Canada and the US show prices before tax. Everywhere else the shown price must already include it.
const taxAdded = (req, url) => ['CA', 'US'].includes(String((!realSite(url) && url.searchParams.get('country')) || req.cf?.country || '').toUpperCase());
async function stripe(env, key, path, form) {
  const base = /_test_/.test(key) && env.STRIPE_API || 'https://api.stripe.com/v1/'; // STRIPE_API: a stand-in for Stripe in automatic tests
  const r = await fetch(base + path, { method: form ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + key, 'stripe-version': SHOP_VERSION }, body: form ? new URLSearchParams(form) : undefined, signal: AbortSignal.timeout(12000) });
  const b = await r.json();
  if (!r.ok) { console.log('stripe', r.status, b.error?.type, b.error?.code, b.error?.param, b.error?.message); throw Error('stripe ' + r.status + ' ' + (b.error?.code || '') + ' ' + (b.error?.param || '') + ' ' + String(b.error?.message || '').replace(/[rs]k_\w+/g, 'KEY')); } // shows in Cloudflare's logs, never to players
  return b;
}
const orders = (env, code, o) => ask(boxOf(env, code), '_orders', o);
// Asks Stripe how one order is doing: open, wait (bank still working), paid, back (refunded or charged back) or gone (never paid).
async function orderNow(env, key, id, o) {
  const s = await stripe(env, key, 'checkout/sessions/' + encodeURIComponent(o.s) + '?expand[]=payment_intent.latest_charge');
  if (s.metadata?.order !== id) return o.st;
  if (s.payment_status !== 'paid') return s.status === 'expired' ? 'gone' : s.status === 'complete' ? (s.payment_intent?.status === 'requires_payment_method' || s.payment_intent?.status === 'canceled' ? 'gone' : 'wait') : 'open';
  const c = s.payment_intent?.latest_charge;
  if (c?.refunded) return 'back';
  if (c?.disputed) { const d = await stripe(env, key, 'disputes?payment_intent=' + encodeURIComponent(s.payment_intent.id)); if (d.data.some(x => x.status === 'lost')) return 'back'; }
  return 'paid';
}
// Unfinished orders are checked every time. Paid ones once a day for half a year, to notice refunds (every time on test copies).
async function shopOrders(env, key, code, every = DAY) {
  let { list } = await orders(env, code, {});
  if (!key) return list;
  const now = Date.now(), due = Object.entries(list).filter(([, o]) => o.s && (o.st === 'open' || o.st === 'wait' ? 1 : o.st === 'paid' && now - o.t < 183 * DAY && now - (o.c || 0) > every));
  for (const [id, o] of due.slice(0, 8)) {
    try { ({ list } = await orders(env, code, { op: 'set', id, st: await orderNow(env, key, id, o), c: now })); } catch (e) {} // no answer: try again next time
  }
  return list;
}
async function shop(req, env, url, code) {
  const key = shopKey(env, url), add = taxAdded(req, url), mine = l => Object.entries(l).filter(([, o]) => o.st === 'paid' || o.st === 'back' || o.st === 'wait').map(([id, o]) => ({ id, p: o.p, st: o.st }));
  if (req.method === 'GET') return json({ open: !!key, tax: add ? 'add' : 'in', ...(realSite(url) ? {} : { setup: keyState(env) }), orders: CODE.test(code) ? mine(await shopOrders(env, key, code, realSite(url) ? DAY : 6e3)) : [] });
  if (!CODE.test(code)) return json({ error: 'code' }, 400);
  if (req.method === 'DELETE' && !realSite(url)) return json(await orders(env, code, { op: 'clear' })); // "Reset test purchases"
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  if (!key) return json({ error: 'closed' }, 403);
  if (+req.headers.get('content-length') > 200) return json({ error: 'too big' }, 413);
  let p; try { p = JSON.parse((await req.text()).slice(0, 200)).p; } catch (e) {}
  if (typeof p !== 'string' || !Object.hasOwn(PACK, p)) return json({ error: 'pack' }, 400);
  // Only one unpaid order at a time. The same pack gets the same payment page again, anything else is cancelled first, so nobody can pay twice.
  for (const [id, o] of Object.entries(await shopOrders(env, key, code))) {
    if (o.st !== 'open' || !o.s) continue;
    if (o.p === p && o.tax === add && o.url && Date.now() - o.t < 40 * 6e4) return json({ id, url: o.url });
    try { await stripe(env, key, 'checkout/sessions/' + encodeURIComponent(o.s) + '/expire', {}); await orders(env, code, { op: 'set', id, st: 'gone' }); }
    catch (e) { await orders(env, code, { op: 'set', id, st: await orderNow(env, key, id, o) }); }
  }
  if ((await ask(boxOf(env, 'shop:meter'), '_meter', { add: 1, max: SHOP_DAY })).full) return json({ error: 'busy' }, 429);
  const id = [...crypto.getRandomValues(new Uint8Array(20))].map(x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
  const { state } = await orders(env, code, { op: 'new', id, p, tax: add });
  if (state !== 'ok') return json({ error: state }, 409);
  const back = url.origin + '/bug-basher-fps/', [name, cents, about] = PACK[p], li = 'line_items[0]', t = !realSite(url) && url.searchParams.get('country') ? '&country=' + encodeURIComponent(url.searchParams.get('country').slice(0, 2)) : '';
  try {
    const s = await stripe(env, key, 'checkout/sessions', {
      mode: 'payment', 'managed_payments[enabled]': 'true', client_reference_id: id, 'metadata[order]': id, 'metadata[pack]': p,
      'payment_intent_data[metadata][order]': id, 'payment_intent_data[metadata][pack]': p,
      [li + '[quantity]']: '1', [li + '[price_data][currency]']: 'cad', [li + '[price_data][unit_amount]']: String(cents), [li + '[price_data][tax_behavior]']: add ? 'exclusive' : 'inclusive',
      [li + '[price_data][product_data][name]']: name, [li + '[price_data][product_data][description]']: about, [li + '[price_data][product_data][tax_code]']: SHOP_TAX,
      expires_at: String(Math.floor(Date.now() / 1000) + 3600), success_url: back + '?shop=paid' + t, cancel_url: back + '?shop=' + p + t
    });
    if (!/^https:\/\//.test(s.url || '') && !env.STRIPE_API) throw Error('url');
    await orders(env, code, { op: 'set', id, st: 'open', s: s.id, url: s.url });
    return json({ id, url: s.url });
  } catch (e) {
    await orders(env, code, { op: 'set', id, st: 'gone' });
    return json({ error: 'stripe', ...(realSite(url) ? {} : { why: String(e.message) }) }, 502);
  }
}

// Café visits (Mochi's Cozy Café). A friend code is made from the save code but can't be turned back into it, and it only lets others look.
// A SaveBox named "cafe:FRIEND-CODE" holds who owns it and the café's name while visits are on. It uses SaveBox so no new storage class is needed.
// The owner's save code must never be sent to a visitor.
const MOCHI = 'mochis-cozy-cafe', FRIEND = /^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/, NAMES = 16, LOOKUPS = 20;
const friendCode = async code => {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('cafe:' + code)));
  const s = [...h.slice(0, 8)].map(x => '23456789ABCDEFGHJKMNPQRSTUVWXYZ'[x % 31]).join('');
  return s.slice(0, 4) + '-' + s.slice(4);
};
// A friend's shift: serving 10 customers leaves a set gift for the owner and a tip for the helper, each worth about 2 minutes of their own café's earnings.
// Limits count over 20 hours, so they work the same in every time zone. Nothing here can take money away.
const REST = 20 * 36e5, SHIFTS = 5, HELPERS = 10, WAITING = 30;
// Same prices as ITEMS in the game. A treat missing here only makes the reward a little lower.
const PRICE = { coffee: 5, tea: 7, croissant: 10, capp: 14, cake: 18, smoothie: 24, matcha: 30, cocoa: 36, mochi: 46, pancake: 58, boba: 72, waffle: 88, macaron: 105, cheese: 125, frappe: 150, parfait: 180 };
const PRICE_SEA = { shaveice: 190, melon: 210, coconut: 235, tart: 260, sundae: 290 };
const best = (s, list) => Math.max(0, ...Object.keys(list).filter(k => s.items && s.items[k]).map(k => list[k]));
const reward = s => Math.round((Math.max(5, best(s, PRICE)) * (count(s.tables, 6) + count(s.terr, 6) + 3) + best(s, PRICE_SEA) * count(s.sea, 6)) * (1 + count(s.up && s.up.beans, 8) / 10) * .55) * 10;
const ask = async (box, path, body) => (await box.fetch('https://box/' + path, { method: 'POST', body: JSON.stringify(body) })).json();
// ok: a finished shift here pays. done: this helper was just here. full: enough help today. max: the helper's five are used up.
async function shift(env, friend, code, add) {
  const { cafe } = await (await boxOf(env, 'cafe:' + friend).fetch('https://box/_cafe')).json();
  if (!cafe || cafe.owner === code) return { state: 'no' };
  const by = await friendCode(code), there = boxOf(env, 'cafe:' + friend), here = boxOf(env, 'cafe:' + by), o = { owner: cafe.owner, by };
  let { state } = await ask(there, '_help', o);
  if (state === 'ok') ({ state } = await ask(here, '_shift', {}));
  if (state !== 'ok' || !add) return { state };
  const worth = async c => { const { save } = await (await boxOf(env, c).fetch('https://box/' + MOCHI)).json(); return save ? reward(JSON.parse(save.data)) : 0; };
  const [mine, theirs] = await Promise.all([worth(code), worth(cafe.owner)]);
  if (!mine || !theirs) return { state: 'no save' };
  const gift = theirs, done = await ask(there, '_help', { ...o, gift });
  if (done.state !== 'ok') return done;
  await ask(here, '_shift', { add: 1 });
  return { state: 'ok', tip: mine, gift };
}
const boxOf = (env, name) => env.SAVES.get(env.SAVES.idFromName(name));
const count = (v, max) => Math.max(0, Math.min(max, Math.floor(+v) || 0));
// Only what a visitor can see. Money, goals and everything else in the save stays private.
function look(save) {
  const s = JSON.parse(save.data), on = o => Object.fromEntries(Object.keys(o || {}).filter(k => /^[a-z]{1,12}$/.test(k) && o[k]).slice(0, 60).map(k => [k, 1]));
  return { lvl: count(s.lvl, 9999), served: count(s.served, 1e12), tables: count(s.tables, 6), big: count(s.big, 6), terr: count(s.terr, 6), staff: count(s.staff, 9), sea: count(s.sea, 6), finn: count(s.finn, 1), lounge: count(s.lounge, 1), cats: Object.fromEntries(Object.entries(s.cats || {}).filter(([k]) => /^[a-z]{1,12}$/.test(k)).slice(0, 20).map(([k, n]) => [k, count(n, 9999)])), sty: Object.fromEntries(['wall', 'floor', 'counter', 'table', 'mochi'].map(k => [k, String((s.sty || {})[k] || '')]).filter(x => /^[a-z]{1,12}$/.test(x[1]))), chair: count(s.up && s.up.chair, 20), items: on(s.items), decor: on(s.decor) };
}
const liveNow = async (env, friend) => (await ask(boxOf(env, 'live:' + friend), '_live', {})).on;
async function visit(env, friend) {
  const { cafe } = await (await boxOf(env, 'cafe:' + friend).fetch('https://box/_cafe')).json();
  if (!cafe) return null;
  const { save } = await (await boxOf(env, cafe.owner).fetch('https://box/' + MOCHI)).json();
  return save ? { name: cafe.name, ...look(save) } : null;
}

// Fresh Out stores down the street. A SaveBox named "shop:FRIEND-CODE" holds the owner, the store's name (typed by the owner, checked by shopName) and, while the owner has it open to friends, the room code to join. Friends see only what shopLook() lists.
const FRESH = 'fresh-out', FO_NAMES = 16, FO_LIVE = 3 * 60e3, FO_ID = /^[a-z0-9_]{1,24}$/;
// Store names are typed by their owner, so the server checks them with the same word list as the games (kept in ROT13).
const r13=s=>s.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97)).split(' ');
const BAD1=r13('cuhpx cuhx shpx spx fuvg phag avtt snttbg ovgpu juber fyhg cravf intvan chffl nffubyr onfgneq jnaxre ergneq cbea uvgyre qvyqb wvmm obbo oybjwbo unaqwbo phzfubg genaal jrgonpx crqbcuvy cnrqbcuvy zbyrfg fhvpvq xvyylbhefrys uragnv vaprfg encvfg obyybpx zbgures chgnva raphyr fnybcr pbaaneq craqrwb pnoeba zvreqn puvatn znevpba pnenyub fpurvf sbgmr nefpuybpu xhejn cvmqn oylng qvpxurnq pbpxfhpx wvunq ubybpnhfg nydnrqn pbpnva frkl'),BAD2=new Set(r13('shx shxre qvpx qvpxf pbpx pbpxf encr encre anmv anmvf urvy xxx xvxr fcvp puvax tbbx cnxv pbba qlxr snt sntf xlf frk nany nahf phz gvg gvgf gvggl nff nefr gjng jnax arteb avtn avtnf avt fynir crqb cnrqb zreqr chgn chgr iretn pbab phyb uher fhxn vfvf zrgu urebva cbeen ubr gubg zvys cvff penc cevpx pyvg frzra betl oqfz nqzva nqzvavfgengbe zbqrengbe zbq zbqf tybjzvgr tybjzvgrtnzrf bssvpvny fgnss flfgrz ubfg lbh'));
function rudeNm(s){s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');const leet=(x,one)=>x.toLowerCase().replace(/1/g,one).replace(/[0345789]/g,c=>({0:'o',3:'e',4:'a',5:'s',7:'t',8:'b',9:'g'})[c]).replace(/[^a-z]/g,''),W0=s.split(/[ _-]+/).filter(Boolean),W1=W0.slice();
 for(const w of W0)W1.push(...w.replace(/([a-z])([A-Z])/g,'$1 $2').split(/[ \d]+/).filter(Boolean),w.replace(/\d+/g,''));const all=W0.join('');if(W0.length>1&&all.length/W0.length<=2.5)W1.push(all);if(/1488/.test(all))return true;
 for(const w of W1)for(const one of['i','l']){const x=leet(w,one);for(const y of[x,x.replace(/(.)\1{2,}/g,'$1$1'),x.replace(/(.)\1{2,}/g,'$1'),x.replace(/(.)\1+/g,'$1')]){if(BAD2.has(y)&&(y==x||y.length>2))return true;for(const b of BAD1)if(y.includes(b))return true}}
 return BAD2.has(leet(all,'i'))}
const shopName = v => { v = String(v || '').normalize('NFC').replace(/\s+/g, ' ').trim(); const n = [...v].length; return n >= 2 && n <= 16 && /^[\p{L}\p{N} '&.!-]+$/u.test(v) && (v.match(/\d/g) || []).length <= 4 && !rudeNm(v) ? v : null; };
const num = (v, lo, hi) => Math.max(lo, Math.min(hi, +v || 0));
function shopLook(save) {
  const s = JSON.parse(save.data), o = {}, ints = (x, max) => Object.fromEntries(Object.entries(x || {}).filter(([k, v]) => FO_ID.test(k) && Number.isFinite(+v)).slice(0, 80).map(([k, v]) => [k, num(v, 0, max) | 0]));
  o.lv = num(s.lv, 1, 999) | 0; o.day = num(s.day, 1, 1e6) | 0; o.rating = Math.round(num(s.rating, 0, 5) * 100) / 100; o.paint = num(s.paint, 0, 99) | 0; o.bk = num(s.bk, 0, 20) | 0;
  o.fx = ints(s.fx, 60); o.style = ints(s.style, 999); o.up = Object.fromEntries(Object.keys(s.up || {}).filter(k => FO_ID.test(k) && s.up[k]).slice(0, 80).map(k => [k, 1]));
  o.pos = Object.fromEntries(Object.entries(s.pos || {}).filter(([k, v]) => FO_ID.test(k) && Array.isArray(v)).slice(0, 120).map(([k, v]) => [k, v.slice(0, 4).map(n => Math.round(num(n, -999, 999) * 1000) / 1000)]));
  o.sl = Object.fromEntries(Object.entries(s.sl || {}).filter(([k, v]) => FO_ID.test(k) && v && (v.p == null || FO_ID.test(v.p))).slice(0, 400).map(([k, v]) => [k, { p: v.p || null, e: (Array.isArray(v.e) ? v.e : []).slice(0, 80).map(n => num(n, 0, 1e7)) }]));
  o.deal = ints(s.deal, 9);
  return o;
}
const shopCard = async (env, friend) => (await (await boxOf(env, 'shop:' + friend).fetch('https://box/_shop')).json()).shop;
// Each street store also gets a short 5-letter code, the one players share. "fosc:CODE" remembers which store it belongs to, and the store keeps it when it closes.
const SHORT = /^[2-9A-HJKMNP-Z]{5}$/, ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const shortOf = async (env, friend) => (await (await boxOf(env, 'shop:' + friend).fetch('https://box/_shop')).json()).sc || null;
async function shortFor(env, friend) {
  const had = await shortOf(env, friend); if (had) return had;
  for (let i = 0; i < 8; i++) {
    const r = crypto.getRandomValues(new Uint8Array(5)), c = [...r].map(x => ABC[x % 31]).join('');
    const ok = await boxOf(env, 'fosc:' + c).fetch('https://box/_fosc', { method: 'PUT', body: JSON.stringify({ f: friend }) });
    if (ok.ok) { await boxOf(env, 'shop:' + friend).fetch('https://box/_shop', { method: 'PATCH', body: JSON.stringify({ sc: c }) }); return c; }
  }
  return null;
}
const storeOf = async (env, c) => FRIEND.test(c) ? c : SHORT.test(c) ? (await (await boxOf(env, 'fosc:' + c).fetch('https://box/_fosc')).json()).f || null : null;
const liveRoom = c => c && c.room && Date.now() - (c.rt || 0) < FO_LIVE ? c.room : null;
async function shopVisit(env, friend) {
  const c = await shopCard(env, friend); if (!c) return null;
  const { save } = await (await boxOf(env, c.owner).fetch('https://box/' + FRESH)).json();
  return save ? { name: c.name, live: liveRoom(c), ...shopLook(save) } : null;
}

// Live co-op. A SaveBox named "live:FRIEND-CODE" passes messages between the owner and up to three friends they let in. It stores nothing.
// All of it shares the free daily allowance with the cloud saves, so "live:meter" stops new live play at LIVE_MIN minutes a day (UTC).
const MATES = 3, LIVE_MIN = 900;
// Co-op in Bug Basher FPS. A SaveBox named "bb:CODE" introduces one host and the friends who know the code. It stores nothing.
// Players then connect straight to each other. Only when that fails do their messages pass through here, counted in "bb:meter" (ROOM_MIN minutes a day, UTC).
const ROOM = /^[2-9A-HJKMNP-Z]{5}$/, ROOM_MIN = 300, ROOM_MATES = 1; // friends per room: 1 for now, the code allows 3 (CO_MAX in the game)
// Fresh Out uses the same rooms, named "fo:CODE", with up to three friends helping in the host's shop (FO_MATES, and CO_MAX in fresh-out/coop.js).
// Both games share the ROOM_MIN minutes through the server. Only friends who know the code get in, so nobody meets strangers.
const FO_MATES = 3;
const tell = (ws, m) => { try { ws.send(typeof m === 'string' ? m : JSON.stringify(m)); } catch (e) {} };

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });
// Set by the server so it outlives Safari's clean-up of browser saves.
const cookie = code => ({ 'set-cookie': `glow_code=${code}; Path=/api; Max-Age=34560000; HttpOnly; Secure; SameSite=Lax` });

// iPhones and Safari only play a video when the server can send it in parts (Range requests).
async function video(req, env) {
  const want = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  const h = new Headers(req.headers); h.delete('range'); h.delete('if-range');
  const r = await env.ASSETS.fetch(new Request(req.url, { method: req.method, headers: h })), out = new Headers(r.headers);
  if (r.status !== 200) return r;
  out.set('accept-ranges', 'bytes');
  if (!want || (!want[1] && !want[2]) || req.method !== 'GET') return new Response(r.body, { status: 200, headers: out });
  const all = await r.arrayBuffer(), n = all.byteLength;
  const from = want[1] ? +want[1] : Math.max(0, n - +want[2]), to = want[1] && want[2] ? Math.min(+want[2], n - 1) : n - 1;
  if (from >= n || from > to) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${n}` } });
  out.set('content-range', `bytes ${from}-${to}/${n}`); out.set('content-length', String(to - from + 1));
  return new Response(all.slice(from, to + 1), { status: 206, headers: out });
}

// Mochi's Cozy Café on itch.io uses the friends service here. All itch.io games run on these hosts, so only what that game needs is open,
// and never with cookies. Its save codes are made on itch.io (itch/friends.js) and hold nothing but that game.
const ITCH = /^https:\/\/(html-classic|html)\.itch\.zone$/, ITCH_OK = /^\/api\/(cafes?|cafe\/.+|live\/[^/]+|save\/mochis-cozy-cafe)$/;
const site = {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/video/')) return video(req, env);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    const origin = req.headers.get('origin');
    if (origin && origin !== url.origin && !(ITCH.test(origin) && ITCH_OK.test(url.pathname))) return json({ error: 'origin' }, 403);
    try {
      if (url.pathname === '/api/me' && req.method === 'GET') {
        const m = /(?:^|;\s*)glow_code=([^;]+)/.exec(req.headers.get('cookie') || '');
        return json({ code: m && CODE.test(m[1]) ? m[1] : null });
      }
      if (url.pathname === '/api/mine-check' && !realSite(url)) { const r = await fetch('https://glowmitegames.com/api/save/fresh-out', { headers: { 'x-save-code': 'GLOW-2222-2222-2222' } }); return json({ status: r.status, body: (await r.text()).slice(0, 200) }); }
      if (url.pathname === '/api/ads' && req.method === 'GET') return json({ ask: !req.cf?.country || ASK_FIRST.has(req.cf.country) || (req.cf.country === 'CA' && req.cf.regionCode === 'QC') });
      if (url.pathname === '/api/money' && req.method === 'GET') return money(req, url);
      if (url.pathname === '/api/shop') return await shop(req, env, url, req.headers.get('x-save-code') || '');
      const v = /^\/api\/cafe\/([^/]+)$/.exec(url.pathname);
      if (v && req.method === 'GET') return FRIEND.test(v[1]) ? (async () => {
        const mine = req.headers.get('x-save-code') || '', cafe = await visit(env, v[1]);
        return json({ cafe, live: !!cafe && await liveNow(env, v[1]), shift: !cafe ? 'no' : CODE.test(mine) ? (await shift(env, v[1], mine)).state : 'ok' });
      })() : json({ error: 'code' }, 400);
      if (url.pathname === '/api/cafes' && req.method === 'GET') {
        const list = [...new Set((url.searchParams.get('c') || '').split(','))].filter(c => FRIEND.test(c)).slice(0, LOOKUPS);
        const all = await Promise.all(list.map(async c => { const x = await visit(env, c); return [c, x && { name: x.name, lvl: x.lvl, served: x.served, live: await liveNow(env, c) }]; }));
        return json({ cafes: Object.fromEntries(all) });
      }
      if (url.pathname === '/api/fo/stores' && req.method === 'GET') {
        const list = [...new Set((url.searchParams.get('c') || '').split(','))].filter(c => FRIEND.test(c) || SHORT.test(c)).slice(0, 8);
        const all = await Promise.all(list.map(async c => { const f = await storeOf(env, c), x = f && await shopVisit(env, f); return [c, x && { name: x.name, lv: x.lv, day: x.day, live: x.live }]; }));
        return json({ stores: Object.fromEntries(all) });
      }
      const fv = /^\/api\/fo\/store\/([^/]+)$/.exec(url.pathname);
      if (fv && req.method === 'GET') { if (!FRIEND.test(fv[1]) && !SHORT.test(fv[1])) return json({ error: 'code' }, 400); const f = await storeOf(env, fv[1]); return json({ store: f ? await shopVisit(env, f) : null }); }
      const rm = /^\/api\/room\/([^/]+)$/.exec(url.pathname);
      if (rm) { const fo = url.searchParams.get('g') === 'fo'; return ROOM.test(rm[1]) && req.headers.get('upgrade') === 'websocket' ? boxOf(env, (fo ? 'fo:' : 'bb:') + rm[1]).fetch(new Request('https://box/_room' + (fo ? '?m=' + FO_MATES : ''), req)) : json({ error: 'code' }, 400); }
      const lv = /^\/api\/live\/([^/]+)$/.exec(url.pathname);
      if (lv) {
        if (!FRIEND.test(lv[1]) || !origin || req.headers.get('upgrade') !== 'websocket') return json({ error: 'code' }, 400);
        return boxOf(env, 'live:' + lv[1]).fetch(new Request('https://box/_live?c=' + lv[1], req));
      }
      const code = req.headers.get('x-save-code') || '';
      if (!CODE.test(code)) return json({ error: 'code' }, 400);
      const hp = /^\/api\/cafe\/([^/]+)\/help$/.exec(url.pathname);
      if (hp && req.method === 'POST') return FRIEND.test(hp[1]) ? json(await shift(env, hp[1], code, true)) : json({ error: 'code' }, 400);
      if (url.pathname === '/api/cafe/gifts' && req.method === 'DELETE') {
        const upto = count(url.searchParams.get('upto'), 1e9);
        return json(await ask(boxOf(env, 'cafe:' + await friendCode(code)), '_gifts', { owner: code, upto }));
      }
      if (url.pathname === '/api/fo/store' || url.pathname === '/api/fo/room') {
        const friend = await friendCode(code), mine = boxOf(env, 'shop:' + friend), card = await shopCard(env, friend), own = !!card && card.owner === code;
        if (url.pathname === '/api/fo/room') {
          if (req.method !== 'POST') return json({ error: 'method' }, 405);
          if (!own) return json({ error: 'closed' }, 404);
          let r; try { r = JSON.parse((await req.text()).slice(0, 100)).room; } catch (e) {}
          if (r != null && !ROOM.test(r)) return json({ error: 'room' }, 400);
          await mine.fetch('https://box/_shop', { method: 'POST', body: JSON.stringify({ owner: code, room: r || null }) });
          return json({ ok: 1 });
        }
        if (req.method === 'GET') return json({ friend, short: own ? await shortFor(env, friend) : null, open: own, name: own ? card.name : null });
        if (req.method === 'PUT') {
          if (+req.headers.get('content-length') > 200) return json({ error: 'too big' }, 413);
          let n; try { n = JSON.parse((await req.text()).slice(0, 200)).name; } catch (e) {}
          n = shopName(n); if (!n) return json({ error: 'name' }, 400);
          const { save } = await (await boxOf(env, code).fetch('https://box/' + FRESH)).json();
          if (!save) return json({ error: 'no save' }, 404);
          const r = await mine.fetch('https://box/_shop', { method: 'PUT', body: JSON.stringify({ owner: code, name: n }) });
          return r.ok ? json({ friend, short: await shortFor(env, friend), open: true, name: n }) : json({ error: 'taken' }, 409);
        }
        if (req.method === 'DELETE') { await mine.fetch('https://box/_shop', { method: 'DELETE', body: JSON.stringify({ owner: code }) }); return json({ friend, open: false, name: null }); }
        return json({ error: 'method' }, 405);
      }
      if (url.pathname === '/api/cafe') {
        const friend = await friendCode(code), mine = boxOf(env, 'cafe:' + friend);
        if (req.method === 'GET') {
          const { cafe } = await (await mine.fetch('https://box/_cafe')).json();
          const { gifts } = await ask(mine, '_gifts', { owner: code, upto: 0 });
          return json({ friend, open: !!cafe && cafe.owner === code, name: cafe && cafe.owner === code ? cafe.name : null, gifts });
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
      // Test copy only: read (never change) this player's Fresh Out save on the live site, to try an update with it
      if (url.pathname === '/api/mine' && req.method === 'GET' && !realSite(url)) {
        const r = await fetch('https://glowmitegames.com/api/save/fresh-out', { headers: { 'x-save-code': code } });
        return r.ok ? json(await r.json()) : json({ error: 'live', status: r.status }, 502);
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
export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get('origin') || '';
    if (!ITCH.test(origin) || !ITCH_OK.test(url.pathname)) return site.fetch(req, env);
    const open = { 'access-control-allow-origin': origin, vary: 'origin' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...open, 'access-control-allow-methods': 'GET, PUT, POST, DELETE', 'access-control-allow-headers': 'x-save-code, content-type', 'access-control-max-age': '86400' } });
    const r = await site.fetch(req, env);
    if (r.status === 101) return r;
    const out = new Response(r.body, r); out.headers.delete('set-cookie');
    for (const k in open) out.headers.set(k, open[k]);
    return out;
  }
};

export class SaveBox {
  constructor(ctx, env) { this.s = ctx.storage; this.ctx = ctx; this.env = env; this.rate = new Map(); }
  // ---- live rooms ----
  who(role) { return this.ctx.getWebSockets().filter(w => { const a = w.deserializeAttachment(); return a && a.role === role && w.readyState === 1; }); }
  mates() { return this.who('mate').filter(w => w.deserializeAttachment().ok); }
  live(req) {
    if (req.headers.get('upgrade') !== 'websocket') return json({ on: this.who('host').length > 0 && this.mates().length < MATES });
    if (this.ctx.getWebSockets().length > 12) return json({ error: 'busy' }, 429);
    const [a, b] = Object.values(new WebSocketPair());
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'q'));
    this.ctx.acceptWebSocket(b);
    b.serializeAttachment({ c: new URL(req.url).searchParams.get('c') });
    return new Response(null, { status: 101, webSocket: a });
  }
  // ---- co-op rooms (Bug Basher FPS) ----
  room(req) {
    if (this.ctx.getWebSockets().length > 12) return json({ error: 'busy' }, 429);
    const [a, b] = Object.values(new WebSocketPair());
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'q'));
    this.ctx.acceptWebSocket(b);
    // mx: how many friends this room takes (kept with every socket, since the room has no name of its own)
    b.serializeAttachment({ bb: 1, mx: Math.min(3, Math.max(1, +new URL(req.url).searchParams.get('m') || ROOM_MATES)) });
    return new Response(null, { status: 101, webSocket: a });
  }
  async roomMessage(ws, raw, a, now) {
    if (typeof raw !== 'string' || raw.length > 24000) return ws.close(1009, 'size');
    const r = this.rate.get(ws) || { t: now, n: 0 };
    if (now - r.t > 1000) { r.t = now; r.n = 0; }
    this.rate.set(ws, r);
    if (++r.n > 90) return;
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    const mx = a.mx || ROOM_MATES, end = (w, why) => { tell(w, { t: why }); w.close(1000); }, old = w => { w.serializeAttachment({ bb: 1, mx, role: 'old' }); w.close(1000); };
    if (!a.role) {
      if (m.t !== 'hi' || !/^[a-z0-9]{12}$/.test(m.id || '')) return ws.close(1008, 'hi');
      const h = this.who('host')[0];
      if (m.role === 'host') {
        if (h && h.deserializeAttachment().id !== m.id) return end(ws, 'taken');
        if (h) old(h);
        ws.serializeAttachment({ bb: 1, mx, role: 'host', id: m.id });
        tell(ws, { t: 'hi', s: 0 });
        for (const w of this.who('mate')) { const b = w.deserializeAttachment(); tell(ws, { t: 'join', s: b.s, id: b.id }); }
        return;
      }
      if (!h) return end(ws, 'nohost');
      for (const w of this.who('mate')) if (w.deserializeAttachment().id === m.id) old(w);
      const used = this.who('mate').map(w => w.deserializeAttachment().s), free = [1, 2, 3].slice(0, mx).filter(s => !used.includes(s));
      if (!free.length) return end(ws, 'full');
      const s = free.includes(m.s) ? m.s : free[0];
      ws.serializeAttachment({ bb: 1, mx, role: 'mate', id: m.id, s });
      tell(ws, { t: 'hi', s });
      return tell(h, { t: 'join', s, id: m.id });
    }
    const host = a.role === 'host';
    if (host && m.t === 'kick') { for (const w of this.who('mate')) if (w.deserializeAttachment().s === m.s) { w.serializeAttachment({ bb: 1, mx, role: 'old' }); end(w, m.why === 'full' ? 'full' : 'kick'); } return; }
    if (m.t !== 'm') return;
    if (host) { for (const w of this.who('mate')) if (w.deserializeAttachment().s === m.s) tell(w, { t: 'm', d: m.d }); }
    else if (a.role === 'mate') { const h = this.who('host')[0]; if (h) tell(h, { t: 'm', s: a.s, d: m.d }); }
    // A few messages are only the hello. Hundreds a minute mean this room is playing through the server.
    const q = this.flow || (this.flow = { t: now, n: 0 }); q.n++;
    if (now - q.t > 60000) {
      const busy = q.n > 200; this.flow = { t: now, n: 0 };
      if (busy && (await ask(boxOf(this.env, 'bb:meter'), '_meter', { add: 1, max: ROOM_MIN })).full) for (const w of this.ctx.getWebSockets()) end(w, 'busy');
    }
  }
  async webSocketMessage(ws, raw) {
    const a = ws.deserializeAttachment() || {}, host = a.role === 'host', now = Date.now();
    if (a.bb) return this.roomMessage(ws, raw, a, now);
    if (typeof raw !== 'string' || raw.length > (host ? 24000 : 1000)) return ws.close(1009, 'size');
    const r = this.rate.get(ws) || { t: now, n: 0 };
    if (now - r.t > 1000) { r.t = now; r.n = 0; }
    this.rate.set(ws, r);
    if (++r.n > 25) return;
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    if (!a.role) {
      if (m.t !== 'hi') return ws.close(1008, 'hi');
      if (m.role === 'host') {
        const ok = CODE.test(m.code || '') && await friendCode(m.code) === a.c && ((await (await boxOf(this.env, 'cafe:' + a.c).fetch('https://box/_cafe')).json()).cafe || {}).owner === m.code;
        if (!ok) { tell(ws, { t: 'bad' }); return ws.close(1008, 'code'); }
        if ((await ask(boxOf(this.env, 'live:meter'), '_meter', {})).full) { tell(ws, { t: 'busy' }); return ws.close(1000); }
        for (const w of this.who('host')) { tell(w, { t: 'moved' }); w.close(1000); }
        ws.serializeAttachment({ ...a, role: 'host' });
        tell(ws, { t: 'hi' });
        // Friends who stayed connected while the owner was away knock again.
        for (const w of this.who('mate')) { const b = w.deserializeAttachment(); w.serializeAttachment({ ...b, ok: 0 }); tell(ws, { t: 'knock', id: b.id, l: b.l }); }
        return;
      }
      if (!/^[a-z2-7]{12}$/.test(m.id || '')) return ws.close(1008, 'id');
      for (const w of this.who('mate')) if (w.deserializeAttachment().id === m.id) { w.serializeAttachment({ c: a.c, role: 'old' }); w.close(1000); }
      const h = this.who('host')[0];
      if (!h) { tell(ws, { t: 'nohost' }); return ws.close(1000); }
      if (this.mates().length >= MATES) { tell(ws, { t: 'full' }); return ws.close(1000); }
      const l = /^[a-z]{1,12}$/.test(m.l || '') ? m.l : '';
      ws.serializeAttachment({ ...a, role: 'mate', id: m.id, l, ok: 0 });
      return tell(h, { t: 'knock', id: m.id, l });
    }
    if (host) {
      if (m.t === 'ok' || m.t === 'no' || m.t === 'kick') {
        for (const w of this.who('mate')) {
          const b = w.deserializeAttachment();
          if (b.id !== m.id) continue;
          if (m.t === 'ok') { if (!b.ok && this.mates().length >= MATES) { tell(w, { t: 'full' }); w.close(1000); continue; } w.serializeAttachment({ ...b, ok: 1 }); tell(w, m); } else { tell(w, { t: m.t }); w.close(1000); }
        }
        return;
      }
      if (m.t !== 's' && m.t !== 'look' && m.t !== 'gm') return;
      for (const w of this.mates()) tell(w, raw);
      // Count minutes of real play. Waiting rooms cost nothing.
      if (!this.tick) this.tick = now;
      if (now - this.tick > 60000) {
        const add = Math.min(5, Math.round((now - this.tick) / 60000)); this.tick = now;
        if ((await ask(boxOf(this.env, 'live:meter'), '_meter', { add })).full) for (const w of this.ctx.getWebSockets()) { tell(w, { t: 'busy' }); w.close(1000); }
      }
      return;
    }
    if (a.role === 'mate' && a.ok) { const h = this.who('host')[0]; if (h) tell(h, { t: 'g', id: a.id, m }); }
  }
  async webSocketClose(ws) {
    const a = ws.deserializeAttachment() || {};
    this.rate.delete(ws);
    try { ws.close(1000); } catch (e) {} // finishes the goodbye, or the player's browser keeps waiting
    if (a.bb) {
      if (a.role === 'host') { for (const w of this.who('mate')) tell(w, { t: 'gone' }); }
      else if (a.role === 'mate') for (const w of this.who('host')) tell(w, { t: 'left', s: a.s, id: a.id });
      return;
    }
    if (a.role === 'host') { if (!this.who('host').some(w => w !== ws)) for (const w of this.who('mate')) tell(w, { t: 'gone' }); }
    else if (a.role === 'mate' && !this.who('mate').some(w => w !== ws && w.deserializeAttachment().id === a.id)) for (const w of this.who('host')) tell(w, { t: 'left', id: a.id });
  }
  webSocketError(ws) { return this.webSocketClose(ws); }
  async fetch(req) {
    const game = new URL(req.url).pathname.slice(1);
    if (!game) {
      const all = await this.s.list({ prefix: 'save:' });
      return json(Object.fromEntries([...all].map(([k, v]) => [k.slice(5), v])));
    }
    if (game === '_live') return this.live(req);
    if (game === '_room') return this.room(req);
    if (game === '_meter') {
      const { add, max } = await req.json(), day = new Date().toISOString().slice(0, 10), m = (await this.s.get('meter')) || {}, n = (m.day === day ? m.n : 0) + (add || 0);
      if (add) await this.s.put('meter', { day, n });
      return json({ full: n >= (max || LIVE_MIN) });
    }
    // Store orders of this player: { order number: { p: pack, st: state, t: made, s: Stripe's session, url: payment page, c: last checked } }
    if (game === '_orders') {
      const b = await req.json(), now = Date.now(), list = (await this.s.get('orders')) || {}, o = Object.hasOwn(list, b.id || '') && list[b.id];
      const all = Object.values(list);
      if (b.op === 'clear') { await this.s.delete('orders'); return json({ list: {} }); }
      if (b.op === 'new') {
        const own = all.filter(x => x.st === 'paid' || x.st === 'wait').map(x => x.p);
        if (own.includes(b.p) || own.includes('all') || (b.p === 'all' && own.length)) return json({ state: 'owned' });
        if (all.some(x => x.st === 'open' && (x.s || now - x.t < 3e4)) || all.filter(x => now - x.t < 36e5).length >= 15) return json({ state: 'busy' });
        for (const k in list) if (list[k].st === 'gone' && now - list[k].t > 36e5 || list[k].st === 'open' && !list[k].s) delete list[k];
        list[b.id] = { p: b.p, st: 'open', t: now, tax: b.tax };
        await this.s.put('orders', list);
        return json({ state: 'ok' });
      }
      // A refund is final, and a paid order can only become a refunded one, whatever order the answers arrive in.
      if (b.op === 'set' && o) {
        if (o.st !== 'back' && !(o.st === 'paid' && b.st !== 'back')) o.st = b.st;
        for (const k of ['s', 'url', 'c']) if (b[k]) o[k] = b[k];
        if (o.st !== 'open') delete o.url;
        await this.s.put('orders', list);
      }
      return json({ list });
    }
    if (game === '_shop') {
      const shop = (await this.s.get('shop')) || null;
      if (req.method === 'GET') return json({ shop, sc: (await this.s.get('sc')) || null });
      const b = await req.json();
      if (req.method === 'PATCH') { if (SHORT.test(b.sc || '') && !(await this.s.get('sc'))) await this.s.put('sc', b.sc); return json({ ok: 1 }); }
      if (shop && shop.owner !== b.owner) return json({ error: 'taken' }, 409);
      if (req.method === 'DELETE') await this.s.delete('shop');
      else if (req.method === 'POST') { if (shop) await this.s.put('shop', { ...shop, room: b.room || null, rt: Date.now() }); }
      else await this.s.put('shop', { owner: b.owner, name: b.name, room: shop && shop.room || null, rt: shop && shop.rt || 0 });
      return json({ ok: 1 });
    }
    if (game === '_fosc') {
      const f = (await this.s.get('f')) || null;
      if (req.method === 'GET') return json({ f });
      const b = await req.json();
      if (!FRIEND.test(b.f || '')) return json({ error: 'code' }, 400);
      if (f && f !== b.f) return json({ error: 'taken' }, 409);
      if (!f) await this.s.put('f', b.f);
      return json({ ok: 1 });
    }
    if (game === '_cafe') {
      const cafe = (await this.s.get('cafe')) || null;
      if (req.method === 'GET') return json({ cafe });
      const b = await req.json();
      if (cafe && cafe.owner !== b.owner) return json({ error: 'taken' }, 409);
      if (req.method === 'DELETE') await this.s.delete('cafe'); else await this.s.put('cafe', { owner: b.owner, name: b.name });
      return json({ ok: 1 });
    }
    // Gifts friends left, and who helped lately (their friend code, forgotten after 20 hours).
    if (game === '_help' || game === '_gifts') {
      const b = await req.json(), now = Date.now(), h = (await this.s.get('help')) || { owner: b.owner, n: 0, gifts: [], by: {} };
      if (h.owner !== b.owner) return json({ state: 'no', gifts: [] });
      if (game === '_gifts') {
        if (b.upto && h.gifts.some(g => g.id <= b.upto)) { h.gifts = h.gifts.filter(g => g.id > b.upto); await this.s.put('help', h); }
        return json({ gifts: h.gifts });
      }
      h.by = Object.fromEntries(Object.entries(h.by).filter(([, t]) => now - t < REST));
      const state = h.by[b.by] ? 'done' : Object.keys(h.by).length >= HELPERS || h.gifts.length >= WAITING ? 'full' : 'ok';
      if (state === 'ok' && b.gift) { h.by[b.by] = now; h.gifts.push({ id: ++h.n, amt: b.gift }); await this.s.put('help', h); }
      return json({ state });
    }
    if (game === '_shift') {
      const b = await req.json(), now = Date.now(), list = ((await this.s.get('shifts')) || []).filter(t => now - t < REST);
      if (list.length >= SHIFTS) return json({ state: 'max' });
      if (b.add) await this.s.put('shifts', [...list, now]);
      return json({ state: 'ok' });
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
