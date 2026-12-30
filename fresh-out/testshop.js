/* Test copy only: a button on the title that opens a level 12 shop with money and most things already bought */
(() => {
  const box = document.querySelector('#title nav'), b = document.createElement('button');
  b.className = 'btn'; b.textContent = 'Test shop: level 12'; b.style.marginTop = '10px'; box.after(b);
  b.addEventListener('click', e => { e.stopPropagation(); Snd.init(); begin(true);
    Object.assign(S, { name: 'Fresh Out', lv: 12, cash: 3000000, day: 8, tut: 9, rating: 4.4, bk: 4, bf: 2, boxes: [], fx: { shelf: 8, fridge: 3, produce: 3, freezer: 2, till: 2 }, up: { cashier: 1, clerk: 1, back: 1, plants: 1, expand: 1, neon: 1, wc: 1, guard: 1, cleaner: 1 }, deal: { mag: 1, pad: 0 }, tr: { ...S.tr } });
    const u = unlocked(), n = {}, first = ['flowers', 'cake', 'lime', 'icepop', 'nuggets', 'mag']; u.sort((x, y) => first.includes(y) - first.includes(x));
    fxList().forEach(f => f.F.s.forEach((_, j) => { const l = u.filter(p => PR[p].k === f.k); if (!l.length) return; n[f.k] = n[f.k] || 0; const p = l[n[f.k]++ % l.length]; S.sl[slotKey(f, j)] = { p, e: Array(cap(f, j, p)).fill(S.day + PR[p].life) }; }));
    S.fx.till = 1; buildColliders(); { const q = findSpot('till'); if (q) { S.pos.till_1 = q; S.fx.till = 2; } }
    S.spills = [{ x: -3.3, z: 1.6, r: 1, c: 0xd97a6a }]; buildColliders(); for (const k of CREW) if (S.up[k]) staff[k] = mkStaff(k); applyStyle(); townDirty = true; dirty = true;
    UI.naming = () => {}; save(); UI.banner('Test shop', 'Level 12 with $30,000 to spend'); });
})();

/* Test copy only: a five-second pretend ad, so the ad buttons can be tried */
{ const show = end => { const d = document.createElement('div'); let n = 5; d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#14261d;color:#fff6e3;display:grid;place-content:center;text-align:center;font:700 24px Figtree,sans-serif'; const t = () => { d.textContent = 'Pretend ad: ' + n; if (n-- <= 0) { clearInterval(i); d.remove(); end(); } }; const i = setInterval(t, 1000); document.body.append(d); t(); };
  window.GlowAds = { reward(k, o) { o.offer(() => show(() => o.done())); }, pause(k, o) { show(() => o.done()); }, banner() {} }; }

/* Test copy only: tap any event in the stamp book to see its title */
document.getElementById('ov').addEventListener('click', e => { const d = e.target.closest('[data-ev]'); if (d) eventTitle(d.dataset.ev, true); });

/* Test copy only: jump to New Year moments. The pretend clock keeps running from there */
{ const row = document.createElement('div'); row.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;width:min(100%,360px)';
  const jump = iso => { const off = new Date(iso) - Date.now(); Object.defineProperty(window, '__date', { configurable: true, get: () => Date.now() + off }); };
  for (const [t, iso] of [['Dec 31, 9 pm clock', '2026-12-31T21:00:05'], ['30 seconds to midnight', '2026-12-31T23:59:30'], ['Jan 1 fireworks', '2027-01-01T10:00:05'], ['30 seconds to January 2', '2027-01-01T23:59:30']]) {
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = t; b.style.cssText = 'font-size:14px;padding:8px 10px;min-height:44px'; row.append(b);
    b.addEventListener('click', e => { e.stopPropagation(); jump(iso); [...document.querySelectorAll('button')].find(q => q.textContent === 'Test shop: level 12').click(); S.pip = 1; S.evs = 'newyear-2027'; queue = []; UI.close(); refreshSeason(true); S.fwk = ''; if (iso.startsWith('2027-01-01T23')) ny.t = -1; P.x = 0; P.z = 9; P.yaw = 0; P.pitch = .2; townDirty = true; }); }
  [...document.querySelectorAll('button')].find(q => q.textContent === 'Test shop: level 12').after(row); }

/* Test copy only: the upstairs. One shop ready to buy the floor, one with everything open */
{ const row = document.createElement('div'); row.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;width:min(100%,360px)'; const base = [...document.querySelectorAll('button')].find(q => q.textContent === 'Test shop: level 12');
  for (const [t, lv] of [['Level 15 floor', 15], ['Level 20 rooms', 20]]) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = t; b.style.cssText = 'font-size:14px;padding:8px 10px;min-height:44px'; row.append(b);
    b.addEventListener('click', e => { e.stopPropagation(); base.click(); S.lv = lv; S.pip = 1; S.cash = 3000000; S.day = 20; S.fx.till = 1; delete S.pos.till_1; queue = []; UI.close(); S.boxes = ['mug', 'plush', 'candle'].map((p, i) => ({ p, n: PR[p].box, exp: 9999, x: 6.7 + i * .7, y: 0, z: -3.1, r: 0, warm: 0 }));
      if (lv === 20) { S.up.loft = S.up.suite = S.up.helper = 1; S.fx.gift = 6; staff.helper = mkStaff('helper'); const g = ['mug', 'plush', 'candle', 'pillow', 'frame', 'lamp', 'clock']; let n = 0; fxList().filter(f => f.k === 'gift').forEach(f => f.F.s.forEach((_, j) => { const p = g[n++ % 7]; S.sl[slotKey(f, j)] = { p, e: Array(cap(f, j, p)).fill(9999) }; })); }
      if (lv === 20) ['mug', 'plush', 'mug', 'candle', 'lamp', 'plush', 'cereal', 'frame', 'mug', 'pillow', 'candle', 'soup'].forEach((p, i) => S.store.push({ p, n: PR[p].box, exp: 9999, warm: 0, rt: 0, k: 9 + i % 5, i: (i * 4) % 9 }));
      buildColliders(); townDirty = dirty = true; P.x = 5.6; P.z = -2.5; P.yaw = Math.PI; P.pitch = -.05; save(); UI.banner(lv === 15 ? 'Level 15' : 'Level 20', lv === 15 ? 'Look at the elevator, then buy the floor' : 'The elevator is right in front of you'); }); }
  base.after(row); }

/* Test copy only: the For Lease sign, before and after level 6 */
{ const row = document.createElement('div'); row.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;width:min(100%,360px)'; const base = [...document.querySelectorAll('button')].find(q => q.textContent === 'Test shop: level 12');
  for (const [t, lv] of [['Level 5 sign', 5], ['Level 6 sign', 6]]) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = t; b.style.cssText = 'font-size:14px;padding:8px 10px;min-height:44px'; row.append(b);
    b.addEventListener('click', e => { e.stopPropagation(); Snd.init(); begin(true); Object.assign(S, { name: 'Fresh Out', lv, cash: 300000, day: 8, tut: 9 }); UI.naming = () => {}; UI.close(); queue = []; buildColliders(); townDirty = dirty = true; P.x = 7.5; P.z = 8.1; P.yaw = Math.PI; P.pitch = 0; save(); }); }
  base.after(row); }

/* Test copy only: the van update. Older tests fold away below it */
{ const nav = document.querySelector('#title nav'), base = [...document.querySelectorAll('button')].find(q => q.textContent === 'Test shop: level 12'), old = document.createElement('details'), sm = document.createElement('summary'); sm.textContent = 'Older tests'; sm.style.cssText = 'padding:12px;cursor:pointer;color:#fff6e3;text-shadow:0 1px 3px #000;font-weight:700'; old.append(sm);
  let e = nav.nextElementSibling; const mv = []; while (e && (e.tagName === 'BUTTON' || e.style.display === 'grid')) { mv.push(e); e = e.nextElementSibling; } mv.forEach(x => old.append(x));
  const box = document.createElement('div'); box.style.cssText = 'margin-top:10px;width:min(100%,360px)'; box.innerHTML = '<b style="display:block;margin-bottom:6px;color:#fff6e3;text-shadow:0 1px 3px #000">Try the van update</b>'; const row = document.createElement('div'); row.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px'; box.append(row); nav.after(box); box.after(old);
  const up20 = { loft: 1, suite: 1, helper: 1, clerk2: 1, back2: 1 };
  for (const [t, lv, up, iso] of [['1. Buy the bike', 13, {}], ['2. Buy the van', 25, { ...up20, bike: 1 }], ['3. Two vans, busy', 27, { ...up20, bike: 1, van: 1, van2: 1 }], ['4. New Year party', 27, { ...up20, bike: 1, van: 1, van2: 1 }, '2026-12-31T12:00:05']]) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = t; b.style.cssText = 'font-size:14px;padding:8px 10px;min-height:48px'; row.append(b);
    b.addEventListener('click', ev => { ev.stopPropagation(); if (iso) { const off = new Date(iso) - Date.now(); Object.defineProperty(window, '__date', { configurable: true, get: () => Date.now() + off }); } base.click(); S.lv = lv; S.pip = 1; S.cash = 3000000; S.day = 30; S.evs = seasonAt(today()).key; queue = []; UI.close(); Object.assign(S.up, up); if (up.loft) S.fx.gift = 6; for (const k of CREW) if (S.up[k] && !staff[k]) staff[k] = mkStaff(k);
      { const n = {}; fxList().forEach(f => f.F.s.forEach((_, j) => { const l = unlocked().filter(p => PR[p].k === f.k); if (!l.length) return; n[f.k] = n[f.k] || 0; const p = l[n[f.k]++ % l.length]; S.sl[slotKey(f, j)] = { p, e: Array(cap(f, j, p)).fill(S.day + Math.max(9, PR[p].life)) }; })); }
      refreshSeason(true); S.dv = { d: S.day, at: [[482, 0], [490, 1], [500, 0], [512, 1], [540, 1], [570, 0], [620, 1], [700, 0], [760, 1], [900, 1]].filter(q => q[1] ? up.van : true), pl: up.van ? { 0: 1, 1: 1 } : { 0: 1 }, o: [], t: {}, no: [] };
      dvReset(); buildColliders(); dvCols(); applyStyle(); townDirty = dirty = true; P.x = 3; P.z = 6.4; P.yaw = .9; P.pitch = -.05; save(); UI.anim = false; if (t[0] < '3') UI.tablet('shop'); else UI.banner(t.slice(3), 'Flip the sign to open. Orders come in right away'); }); } }

/* Test copy only: the park in each season */
{ const row = document.createElement('div'); row.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;width:min(100%,360px)'; const base = [...document.querySelectorAll('button')].find(q => q.textContent === 'Test shop: level 12');
  for (const [t, iso] of [['Park now (winter)', ''], ['Park in summer', '2026-07-05T12:00'], ['Park in fall', '2026-10-12T12:00'], ['Park in spring', '2026-05-10T12:00']]) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = t; b.style.cssText = 'font-size:14px;padding:8px 10px;min-height:44px'; row.append(b);
    b.addEventListener('click', e => { e.stopPropagation(); if (iso) Object.defineProperty(window, '__date', { configurable: true, value: iso }); base.click(); S.pip = 1; queue = []; UI.close(); refreshSeason(true); S.t = 700; P.x = -8.5; P.z = 20.9; P.yaw = .5; P.pitch = .03; townDirty = dirty = true; UI.banner('Maple Lane Park', 'Walk through the gate'); }); }
  [...document.querySelectorAll('button')].find(q => q.textContent === '4. New Year party').parentElement.append(...row.children); }
