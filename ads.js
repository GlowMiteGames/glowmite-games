// GlowMite video ads (Google H5 Games Ads). The ID is set, but no Google ad code loads until LIVE is true.
// Set LIVE to true only after Google has approved both the site and H5 Games Ads. /ads.txt holds the same ID.
(() => {
  const CLIENT = 'ca-pub-1381660832615912', LIVE = false;
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), id = LIVE ? CLIENT : local && window.__adTest;
  if (!id) return;
  window.adsbygoogle = window.adsbygoogle || [];
  const send = o => window.adsbygoogle.push(o);
  const s = document.createElement('script');
  s.async = true; s.crossOrigin = 'anonymous'; s.dataset.adFrequencyHint = '120s';
  if (local) s.dataset.adbreakTest = 'on';
  s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + id;
  let up = false; s.onload = () => { up = true; };
  document.head.append(s);
  send({ preloadAdBreaks: 'on', sound: 'on' });
  window.GlowAds = {
    // The offer is only shown when an ad is really ready. The reward only comes after the whole ad.
    reward(name, o) {
      if (!up) return;
      send({ type: 'reward', name, beforeAd: () => o.mute(true), afterAd: () => o.mute(false), beforeReward: show => o.offer(show), adDismissed() {}, adViewed: () => o.done() });
    },
    // done always runs once, with or without an ad, so a blocked ad can never stop the game.
    pause(name, o) {
      let over = false, showing = false;
      const end = () => { if (!over) { over = true; o.done(); } };
      if (!up) return void setTimeout(end);
      setTimeout(() => { if (!showing) end(); }, 2500);
      send({ type: 'next', name, beforeAd() { showing = true; o.mute(true); }, afterAd: () => o.mute(false), adBreakDone: end });
    }
  };
})();
