// GlowMite video ads (Google H5 Games Ads). OFF until CLIENT holds the AdSense ID, for example 'ca-pub-1234567890123456'.
// When it is set, also add /ads.txt: google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0
(() => {
  const CLIENT = '';
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), id = CLIENT || (local && window.__adTest);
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
