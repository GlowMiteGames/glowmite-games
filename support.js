// The Supporter Pack screen. A PREVIEW ONLY: there is no checkout behind it and no money can be taken.
// It loads on test copies and localhost, never on glowmitegames.com (each page checks the address, and so does this file).
// Before it can go live it needs: a payment company whose signed message calls grant() in worker/index.js (a refund must remove the pack), refund and terms text,
// a line in files.json for every page that loads it, and ads.js skipping break and banner ads for supporters.
(() => {
  if (!/(^localhost|-glowmite-games\.glowmite\.workers\.dev)$/.test(location.hostname) || window.GlowSupport || !window.GlowCloud) return;
  const KEY = 'glow_support_preview', PRICE = '$4.99', here = location.pathname.split('/')[1] || 'home';
  /* The server keeps the purchase with the save code. This device only remembers the last answer, { c: code, s: owned }, so it also works offline. */
  const C = window.GlowCloud;
  let mem = null; try { mem = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} if (!mem || typeof mem !== 'object') mem = {};
  const has = () => !!mem.s;
  const set = (c, s) => { const was = has(); mem = { c, s }; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} if (was !== s) dispatchEvent(new Event('glowsupport')); };
  const api = async (path, c, body) => {
    const r = await fetch('/api/' + path, { method: body ? 'POST' : 'GET', headers: { 'x-save-code': c }, body: body && JSON.stringify(body) });
    if (!r.ok) throw Error(r.status); return (await r.json()).packs.includes('supporter');
  };
  const buy = async on => { const c = await C.need(), got = await api('packs/preview', c, { pack: 'supporter', on }); set(c, got); if (got !== on) throw Error('not saved'); };
  /* ask the server on every visit. After a change of save code, bring the purchase along first */
  const check = async () => { try {
    if (C.arrive) await C.arrive; const c = await C.recall(); if (!c) return;
    set(c, mem.s && mem.c && mem.c !== c ? await api('packs/carry', c, { from: mem.c }) : await api('packs', c));
  } catch (e) {} };
  check();

  /* the gold open sign, the same picture here and on the shop door */
  function sign(g, w, h, open, font) {
    const u = h / 150, box = (m, c, t) => { g.strokeStyle = c; g.lineWidth = t * u; g.strokeRect(m * u, m * u, w - 2 * m * u, h - 2 * m * u); };
    const text = (s, y, z, max) => { g.font = z * u + 'px ' + font; while (g.measureText(s).width > max && z > 6) g.font = (z -= 2) * u + 'px ' + font; g.fillText(s, w / 2, y * u); };
    g.save(); g.fillStyle = '#1d1838'; g.fillRect(0, 0, w, h);
    const gold = g.createLinearGradient(0, 30 * u, 0, 100 * u); [[0, '#fff6cf'], [.45, '#ffd24a'], [1, '#e8950f']].forEach(q => gold.addColorStop(...q));
    g.shadowColor = open ? '#ffb52e' : '#0000'; g.shadowBlur = open ? 14 * u : 0; box(10, open ? '#ffcb45' : '#6d6390', 5); g.shadowBlur = 0; box(18, open ? '#ffcb4566' : '#6d639066', 1.5);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = open ? gold : '#a79dc9'; g.shadowColor = open ? '#ff9d1e' : '#0000'; g.shadowBlur = open ? 20 * u : 0;
    text(open ? 'OPEN' : 'CLOSED', 66, 82, w * .76); if (open) { g.shadowBlur = 0; text('OPEN', 66, 82, w * .76); }
    g.shadowBlur = 0; g.fillStyle = open ? '#fff3cf' : '#a79dc9'; text('GLOWMITE SUPPORTER', 118, 17, w * .62);
    g.fillStyle = '#c6ff3d'; g.shadowColor = '#c6ff3d'; g.shadowBlur = open ? 9 * u : 0; if (!open) g.globalAlpha = .55;
    for (const x of [.13, .87]) { g.beginPath(); g.arc(w * x, 118 * u, 5 * u, 0, 7); g.fill(); }
    g.restore();
  }

  const CSS = `
:host{all:initial}*{box-sizing:border-box;margin:0}
dialog{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:#0d0a1fd9;display:none;place-items:center;z-index:2147483000;color:#fff;font:400 17px/1.45 GMfig,system-ui,sans-serif;-webkit-text-size-adjust:100%}
dialog[open]{display:grid}dialog::backdrop{background:none}
.c{position:relative;width:min(440px,100%);max-height:100%;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;background:#2b2450;border-radius:24px;animation:in .28s cubic-bezier(.2,.9,.3,1)}
@keyframes in{from{transform:translateY(26px);opacity:0}}
.s{display:grid;place-items:center;background:#130f28;padding:0 20px 22px;perspective:800px}
.rope{width:46%;height:34px;border:solid #8d83b8;border-width:0 2px}
.flip{display:block;width:min(270px,78%);aspect-ratio:2;border:0;padding:0;background:none;cursor:pointer;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,1.4,.5,1);transform-origin:50% 50%;-webkit-tap-highlight-color:transparent}
.flip canvas{position:absolute;inset:0;width:100%;height:100%;border-radius:10px;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.flip canvas+canvas{transform:rotateY(180deg)}.flip.shut{transform:rotateY(180deg)}
.t{padding:24px 24px 0}
h2{font:800 34px/1.02 GMgab,system-ui,sans-serif;letter-spacing:-.02em;margin-bottom:8px;text-wrap:balance}
.t>p{color:#d6d1ea}
ul{list-style:none;padding:0;margin:18px 0 0;display:grid;gap:14px}li{display:grid;grid-template-columns:26px 1fr;gap:12px}li svg{width:26px;height:26px;margin-top:1px}
li b{display:block;font:700 18px/1.25 GMgab,system-ui,sans-serif}li span{color:#d6d1ea;font-size:16px;line-height:1.35;display:block;margin-top:2px}
.b{position:sticky;bottom:0;background:#2b2450;padding:18px 24px 20px}
.go{display:flex;width:100%;min-height:56px;align-items:center;justify-content:center;border:0;border-radius:14px;background:#c6ff3d;color:#1d1838;font:700 20px GMgab,system-ui,sans-serif;cursor:pointer;text-decoration:none}.go:hover{background:#d8ff7a}.go:disabled{opacity:.6;cursor:default}
.b p{font-size:14px;line-height:1.4;color:#d6d1ea;text-align:center;margin-top:10px}
.b .er{background:#ffe3e0;color:#5c1510;border-radius:10px;padding:9px 12px}.b .er:empty{display:none}
.lk{display:block;margin:4px auto 0;border:0;background:none;color:#fff;font:600 16px GMfig,system-ui,sans-serif;text-decoration:underline;text-underline-offset:4px;min-height:44px;padding:0 14px;cursor:pointer}
.x{position:sticky;top:10px;float:right;margin:10px 10px -56px 0;width:46px;height:46px;border:0;border-radius:50%;background:#2b2450;color:#fff;cursor:pointer;z-index:2;display:grid;place-items:center}.x svg{width:20px;height:20px}
.test{background:#ffe9a8;color:#3b2a00;font-size:14px;font-weight:600;line-height:1.35;text-align:center;padding:9px 62px;border-radius:0}
:focus-visible{outline:3px solid #c6ff3d;outline-offset:3px}.go:focus-visible{outline-color:#fff}.c:focus{outline:0}
@media(max-width:380px),(max-height:700px){h2{font-size:29px}.t{padding:18px 20px 0}.b{padding:14px 20px 16px}.rope{height:22px}.flip{width:min(220px,70%)}.s{padding-bottom:16px}ul{margin-top:14px;gap:11px}}
@media(min-width:760px),(min-width:560px) and (max-height:520px){.c{width:min(820px,100%);display:grid;grid-template-columns:5fr 6fr;grid-template-rows:auto 1fr auto}.x{position:absolute;float:none;top:44px;right:10px;margin:0}.test{grid-column:1/-1}.s{grid-row:2/4;align-content:start;padding-bottom:30px}.rope{height:90px}.flip{width:min(290px,84%)}.t{padding:34px 34px 0}.t h2{padding-right:40px}.b{padding:22px 34px 28px}}
@media(min-width:560px) and (max-height:520px){.rope{height:34px}.t{padding:18px 22px 0}.b{padding:12px 22px 14px}.c{grid-template-columns:4fr 7fr}}
@media(prefers-reduced-motion:reduce){.c{animation:none}.flip{transition:none}}`;
  const I = d => `<svg viewBox="0 0 26 26" fill="none" stroke="#c6ff3d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const GAINS = [
    [I('<rect x="2.5" y="5" width="21" height="14" rx="3"/><path d="M4 23L22 2"/>'), 'No forced ads', 'In all five games. You can still pick a bonus ad when you want one.'],
    [I('<rect x="2.5" y="9" width="21" height="13" rx="2"/><path d="M6 9l7-6 7 6"/>'), 'A gold open sign', 'Only for supporters. Hang it on your shop door in Fresh Out.'],
    [I('<path d="M4 14l6 6L22 6"/>'), 'Yours to keep', 'Pay once. It’s stored online with your save code, so it’s safe if you change phones.']
  ];
  const list = `<ul>${GAINS.map(q => `<li>${q[0]}<div><b>${q[1]}</b><span>${q[2]}</span></div></li>`).join('')}</ul>`;

  let host, root, dlg, after, fonts;
  const loadFonts = () => fonts = fonts || Promise.all([['GMgab', 'gabarito', '400 900'], ['GMfig', 'figtree', '300 900']].map(([n, f, weight]) => { try { const x = new FontFace(n, `url(/fonts/${f}.woff)`, { weight }); return x.load().then(() => document.fonts.add(x)).catch(() => {}); } catch (e) {} }));
  function build() {
    host = document.createElement('div'); root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style><dialog aria-labelledby="h"><div class="c" tabindex="-1"></div></dialog>`; dlg = root.querySelector('dialog');
    // nothing pressed in here reaches the game underneath
    for (const t of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click', 'wheel', 'keyup']) host.addEventListener(t, e => e.stopPropagation());
    host.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); close(); } });
    dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  }
  function close() { if (!host || !host.isConnected) return; try { dlg.close(); } catch (e) { dlg.removeAttribute('open'); } host.remove(); const f = after; after = null; if (f) f(); }
  function draw(thanks) {
    const c = root.querySelector('.c'), shop = here === 'fresh-out';
    c.innerHTML = `<p class="test">Test preview. No real payment, nothing is charged.</p><button class="x" aria-label="Close"><svg viewBox="0 0 20 20" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M3 3l14 14M17 3L3 17"/></svg></button>
<div class="s"><div class="rope"></div><button class="flip" aria-label="Flip the sign"><canvas width="600" height="300"></canvas><canvas width="600" height="300"></canvas></button></div>
<div class="t">${thanks ? `<h2 id="h">Thank you! You’re a supporter</h2><p>You’re helping GlowMite Games make more games. Here’s what you have now.</p>` : `<h2 id="h">Supporter Pack</h2><p>Our games are free, and they stay free. If you love them, this helps us make more.</p>`}${list}</div>
<div class="b">${thanks ? `${shop ? '<button class="go" data-close>Back to my shop</button><p>Your gold sign is in the tablet, under Style, then Open sign.</p>' : '<a class="go" href="/fresh-out/">Play Fresh Out</a><p>Your gold sign is in the tablet there, under Style, then Open sign.</p>'}<button class="lk" data-copy>Copy my save code</button><button class="lk" data-undo>Start this preview over</button>` : `<button class="go" data-buy>Get it for ${PRICE}</button><p>One payment, not a subscription. Under 18? Ask a parent or guardian first.</p>`}<p class="er" role="alert"></p></div>`;
    const flip = c.querySelector('.flip'), paint = () => c.querySelectorAll('.flip canvas').forEach((v, i) => { const g = v.getContext('2d'); g.clearRect(0, 0, 600, 300); sign(g, 600, 300, !i, 'GMgab,system-ui,sans-serif'); });
    paint(); loadFonts().then(paint);
    flip.onclick = () => flip.classList.toggle('shut');
    c.querySelector('.x').onclick = close;
    const on = (k, f) => { const b = c.querySelector(`[data-${k}]`); if (b) b.onclick = f; };
    on('close', close); const send = v => async e => {
      const b = e.currentTarget, was = b.textContent; b.disabled = true; b.textContent = 'Saving online…'; c.querySelector('.er').textContent = '';
      try { await buy(v); if (host.isConnected) draw(v); } catch (x) { b.disabled = false; b.textContent = was; c.querySelector('.er').textContent = 'That couldn’t be saved online, so nothing changed. Check your connection and try again.'; }
    };
    on('undo', send(false)); on('buy', send(true));
    on('copy', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(C.code()); b.textContent = 'Copied. Keep it private'; } catch (x) { b.textContent = C.code(); } });
    if (thanks) { flip.style.transition = 'none'; flip.classList.add('shut'); void flip.offsetWidth; flip.style.transition = ''; setTimeout(() => flip.classList.remove('shut'), 250); }
    c.scrollTop = 0; c.focus();
  }
  function open(done) {
    if (host && host.isConnected) return; if (!host) build(); after = done;
    // the fallback is for browsers without dialogs
    document.body.append(host); try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); }
    draw(has());
  }
  window.GlowSupport = { has, open, sign };

  /* the homepage gets a section of its own */
  if (here !== 'home') return;
  const put = () => {
    const at = document.getElementById('studio'); if (!at) return;
    const s = document.createElement('section'); s.className = 'w'; s.id = 'support';
    s.innerHTML = `<style>#support{padding-top:34px;padding-bottom:20px}#support>div{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:20px 36px;background:var(--dusk2);color:#fff;border-radius:22px;padding:34px 48px}#support canvas{width:210px;height:105px;border-radius:8px;display:block}#support h2{font-size:clamp(30px,3.4vw,40px)}#support p{color:#d6d1ea;margin-top:8px;max-width:30em}#support :focus-visible{outline-color:var(--lime)}@media(max-width:820px){#support{padding-top:20px}#support>div{grid-template-columns:1fr;padding:30px 22px 28px}#support canvas{width:100%;max-width:280px;height:auto}}</style>
<div><canvas width="600" height="300" aria-hidden="true"></canvas><div><h2></h2><p></p></div><button class="btn lime"></button></div>`;
    at.before(s);
    const text = () => { const y = has(); s.querySelector('h2').textContent = y ? 'You’re a supporter' : 'Love our games?'; s.querySelector('p').textContent = y ? 'Thank you! Your gold sign is waiting in Fresh Out.' : 'The Supporter Pack takes away forced ads in all five games, and comes with a gold open sign for your shop.'; s.querySelector('button').textContent = y ? 'See what you have' : 'See the Supporter Pack'; };
    text(); s.querySelector('button').onclick = () => open(text); addEventListener('glowsupport', text);
    const paint = () => sign(s.querySelector('canvas').getContext('2d'), 600, 300, true, 'GMgab,system-ui,sans-serif'); paint(); loadFonts().then(paint);
  };
  document.getElementById('studio') ? put() : addEventListener('DOMContentLoaded', put);
})();
