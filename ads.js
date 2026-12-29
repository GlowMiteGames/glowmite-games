// GlowMite ads, for every game and the homepage banner. Games only use window.GlowAds, so the ad company can change here.
//
// FOR_PLAYERS: 'off', 'playgama' or 'google'. Change it only when the owner says so.
//   google: only after Google approves the site and H5 Games Ads. Never run both at once.
// Private test: open the site with ?adtest=1 to see Playgama ads on that one browser only. ?adtest=0 stops it.
(() => {
  const FOR_PLAYERS = 'playgama';
  const PLAYGAMA = 'p_23d4a29c-1bb0-4cd5-ba20-2ab6e4fe6c09', GOOGLE = 'ca-pub-5205783319391559';
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  let use = FOR_PLAYERS;
  try {
    const q = new URLSearchParams(location.search).get('adtest');
    if (q === '1') localStorage.setItem('glow_adtest', '1'); else if (q === '0') localStorage.removeItem('glow_adtest');
    if (localStorage.getItem('glow_adtest') === '1') use = 'playgama';
  } catch (e) {}
  if (local && window.__adTest) use = 'google';
  // Test copies of the site show no real ads: they aren't the address the ad company approved. A labelled pretend ad lets the owner try the buttons.
  if (/-glowmite-games\.glowmite\.workers\.dev$/.test(location.hostname)) use = 'pretend';

  // The ad choice. 'yes' and 'no' are kept on this device, and 'no' is asked again after six months.
  const KEY = 'glow_ads';
  const choice = () => { try { const c = JSON.parse(localStorage.getItem(KEY)); return c && (c.v === 'yes' || Date.now() - c.at < 15552e6) ? c.v : null; } catch (e) { return null; } };
  const choose = v => { try { localStorage.setItem(KEY, JSON.stringify({ v, at: Date.now() })); } catch (e) {} };
  function ask(done) {
    if (document.getElementById('adask')) return;
    const d = document.createElement('div'); d.id = 'adask'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'adaskh');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;overflow:auto;background:rgba(5,6,5,.86);padding:16px;font:400 17px/1.45 system-ui,sans-serif';
    const b = 'flex:1 1 130px;min-height:50px;border:0;border-radius:99px;font:700 17px system-ui,sans-serif;background:#c6ff3d;color:#10150a;cursor:pointer;padding:0 18px';
    d.innerHTML = '<div style="background:#141714;color:#eef1ea;border-radius:18px;padding:24px;max-width:440px;text-align:left"><h2 id="adaskh" style="font:700 24px/1.2 system-ui,sans-serif;margin:0 0 10px;color:#fff">Can we show you ads?</h2><p style="margin:0 0 12px">Ads help keep these games free. If you say yes, Playgama and its ad partners can use cookies, your IP address and details about your device to choose ads, count them and stop fake views.</p><p style="margin:0 0 18px">Say no and you can still play everything. You can change this any time on the <a href="/privacy" style="color:#c6ff3d;text-decoration:underline">privacy page</a>.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button data-v="no" style="' + b + '">No thanks</button><button data-v="yes" style="' + b + '">Allow ads</button></div></div>';
    for (const t of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'keydown', 'keyup']) d.addEventListener(t, e => e.stopPropagation());
    d.onclick = e => { e.stopPropagation(); const v = e.target.dataset && e.target.dataset.v; if (!v) return; choose(v); d.remove(); done(v); };
    const put = () => { document.body.append(d); d.querySelector('button').focus(); };
    document.body ? put() : addEventListener('DOMContentLoaded', put);
  }
  // For the privacy page. A changed choice starts from the next page.
  window.GlowAdChoice = { now: choice, ask };

  if (use === 'playgama') playgama(); else if (use === 'google') google(); else if (use === 'pretend') pretend();

  function pretend() {
    let last = 0;
    const show = (o, end) => {
      const d = document.createElement('div'); let n = 3;
      d.style.cssText = 'position:fixed;inset:0;z-index:2147480000;display:grid;place-items:center;background:#10150a;color:#c6ff3d;font:700 22px/1.5 system-ui,sans-serif;text-align:center;padding:24px';
      const say = () => { d.textContent = 'Pretend ad (test copy only). Done in ' + n; };
      say(); document.body.append(d); o.mute(true);
      const t = setInterval(() => { if (--n) return say(); clearInterval(t); d.remove(); o.mute(false); last = Date.now(); end(); }, 1000);
    };
    window.GlowAds = {
      reward(name, o) { setTimeout(() => o.offer(() => show(o, o.done))); },
      pause(name, o) { Date.now() - last < 120000 ? setTimeout(o.done) : show(o, o.done); },
      banner() {}
    };
    addEventListener('load', () => dispatchEvent(new Event('glowads')));
  }

  function playgama() {
    let up = false, busy = false, last = 0;
    const GAP = 120000;   // at least two minutes between break ads
    // In places where people must be asked first, no ad code loads until they say yes. A browser set to
    // "do not sell or share" gets no ads. If the check fails, nothing loads.
    fetch('/api/ads').then(r => r.json()).then(r => {
      const c = choice();
      if (c === 'no' || navigator.globalPrivacyControl || !('ask' in r)) return;
      if (r.ask && c !== 'yes') ask(v => { if (v === 'yes') load(); }); else load();
    }).catch(() => {});
    const load = () => {
      const s = document.createElement('script');
      s.async = true; s.src = 'https://playgama.com/ads/v0.3.js?clid=' + PLAYGAMA;
      (window.pgAdsCallbacks = window.pgAdsCallbacks || []).push(async () => {
        try { await window.pgAds.init({ gameId: location.pathname.split('/')[1] || 'home' }); up = true; dispatchEvent(new Event('glowads')); } catch (e) {}
      });
      document.head.append(s);
    };

    const note = (text, ms) => {
      const d = document.createElement('div'); d.setAttribute('role', 'status'); d.dataset.adnote = '';
      d.style.cssText = 'position:fixed;inset:0;z-index:2147480000;display:grid;place-items:center;background:rgba(10,11,10,.78);color:#fff;font:600 20px/1.4 system-ui,sans-serif;text-align:center;padding:24px';
      d.textContent = text; (document.fullscreenElement || document.body).append(d);
      if (ms) setTimeout(() => d.remove(), ms); return d;
    };
    // Calls end exactly once with true (watched to the reward) or false, whatever the ad does.
    async function run(type, mute, end) {
      busy = true; let over = false, shown = false, won = false, t = 0;
      const cover = note('Loading ad…');
      const fin = () => { if (over) return; over = true; clearTimeout(t); cover.remove(); if (shown) mute(false); busy = false; end(won, shown); };
      const limit = ms => { clearTimeout(t); t = setTimeout(fin, ms); };
      limit(7000);
      try {
        const ad = await window.pgAds.requestOutOfPageAd(type);
        if (over) return;
        const show = () => { if (over || shown) return; shown = true; mute(true); limit(8000); try { ad.show(); } catch (e) { fin(); } };
        ad.addEventListener('ready', show);
        ad.addEventListener('rendered', () => { if (!over) { cover.remove(); limit(180000); } });
        ad.addEventListener('rewarded', () => { won = true; });
        ad.addEventListener('closed', fin); ad.addEventListener('empty', fin);
        if (ad.state === 'ready') show(); else if (ad.state === 'empty') fin();
      } catch (e) { fin(); }
    }
    window.GlowAds = {
      // The player chooses to watch. The reward only comes after the ad says it was earned.
      reward(name, o) {
        if (!up) return;
        const ask = () => o.offer(() => { if (busy) return; run('rewarded', o.mute, (won, shown) => { if (won) { last = Date.now(); o.done(); } else if (!shown) { note('No ad is ready right now. Try again later.', 1800); } }); });
        setTimeout(ask);
      },
      // done always runs once, with or without an ad, so a blocked ad can never stop the game.
      pause(name, o) {
        if (!up || busy || Date.now() - last < GAP) return void setTimeout(o.done);
        run('interstitial', o.mute, (won, shown) => { if (shown) last = Date.now(); o.done(); });
      },
      // A homepage banner. The box is hidden when there's no ad for it. small: a short banner on phones.
      // Each one is only requested when the player scrolls near it, since ads nobody sees earn little.
      banner(box, slot, small) {
        const go = async () => { try {
          box.hidden = false; const w = slot.clientWidth, wide = w >= 728; slot.style.minHeight = wide ? '90px' : small ? (w >= 320 ? '100px' : '50px') : '250px';
          const ad = await window.pgAds.requestPageAd({ el: slot.id, type: 'banner_1', sizes: wide ? [[728, 90]] : small ? (w >= 320 ? [[320, 100], [320, 50]] : [[300, 50]]) : w >= 336 ? [[336, 280], [300, 250]] : [[300, 250]] });
          ad.addEventListener('empty', () => { box.hidden = true; }); if (ad.state === 'empty') box.hidden = true;
        } catch (e) { box.hidden = true; } };
        const near = () => {
          if (!window.IntersectionObserver) return go();
          const mark = document.createElement('div'); box.before(mark);   // a hidden box can't be watched, so watch the spot above it
          const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); mark.remove(); go(); } }, { rootMargin: '500px 0px' });
          io.observe(mark);
        };
        if (up) near(); else addEventListener('glowads', near, { once: true });
      }
    };
  }

  // Google H5 Games Ads. /ads.txt holds the same ID.
  function google() {
    window.adsbygoogle = window.adsbygoogle || [];
    const send = o => window.adsbygoogle.push(o);
    const s = document.createElement('script');
    s.async = true; s.crossOrigin = 'anonymous'; s.dataset.adFrequencyHint = '120s';
    if (local) s.dataset.adbreakTest = 'on';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + (local ? window.__adTest : GOOGLE);
    let up = false; s.onload = () => { up = true; };
    document.head.append(s);
    send({ preloadAdBreaks: 'on', sound: 'on' });
    window.GlowAds = {
      // The offer is only shown when an ad is really ready. The reward only comes after the whole ad.
      reward(name, o) {
        if (!up) return;
        send({ type: 'reward', name, beforeAd: () => o.mute(true), afterAd: () => o.mute(false), beforeReward: show => o.offer(show), adDismissed() {}, adViewed: () => o.done() });
      },
      pause(name, o) {
        let over = false, showing = false;
        const end = () => { if (!over) { over = true; o.done(); } };
        if (!up) return void setTimeout(end);
        setTimeout(() => { if (!showing) end(); }, 2500);
        send({ type: 'next', name, beforeAd() { showing = true; o.mute(true); }, afterAd: () => o.mute(false), adBreakDone: end });
      }
    };
  }
})();
