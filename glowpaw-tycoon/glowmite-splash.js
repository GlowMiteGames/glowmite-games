/*
  GlowMite Games startup screen (Clean Glow, studio style)
  --------------------------------------------------------
  How to add it to a game:
    1. Put this file next to the game's index.html.
    2. Add a script tag that loads this file right after the opening body tag.
  It fades up from black, shows the GlowMite Games logo for about 3 seconds with
  the GlowMite sound (a whoosh as the G draws, a click and chime as it completes,
  a warm swell under the name), then fades back to black and reveals the game.
  Browsers only allow sound after the player's first tap or key, so when sound is
  blocked it first shows "Tap to start". A tap, click or key during the logo skips it.
  While it is on screen the game underneath gets no taps, clicks or keys.

  Optional settings (set before the line above):
      window.GLOWMITE_SPLASH = {
        tagline: '',          // e.g. 'Games that glow' to show a line under the logo (off by default)
        duration: 3200,       // milliseconds before it fades out
        oncePerSession: false, // true = only on the first load until the tab is closed
        sound: true,          // false = silent intro, no tap-to-start screen
        volume: 0.8           // 0 to 1
      };

  If your game should wait until the screen is gone (for example, to start music),
  use:  window.GlowMiteSplash.done.then(function () { startGame(); });
*/
(function () {
  'use strict';
  var cfg = window.GLOWMITE_SPLASH || {};
  var tagline = cfg.tagline || '';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var duration = typeof cfg.duration === 'number' ? cfg.duration : (reduce ? 1600 : 3200);
  var volume = typeof cfg.volume === 'number' ? Math.max(0, Math.min(1, cfg.volume)) : 0.8;
  var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  var resolveDone;
  var api = { done: new Promise(function (r) { resolveDone = r; }), skip: function () {} };
  window.GlowMiteSplash = api;

  var KEY = 'glowmite-splash-seen';
  try {
    if (cfg.oncePerSession && sessionStorage.getItem(KEY)) { resolveDone(); return; }
    if (cfg.oncePerSession) sessionStorage.setItem(KEY, '1');
  } catch (e) { /* storage blocked: just show it */ }

  // Font: Space Grotesk comes from this site (/fonts/games.css, loaded by the page). Never load it from Google.

  var E = 'cubic-bezier(.22,.61,.36,1)';
  var css = [
    '#gm-splash{position:fixed;inset:0;z-index:2147483647;background:#000;display:flex;align-items:center;justify-content:center;padding:6vmin;box-sizing:border-box;text-align:center;font-family:"Space Grotesk",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer;opacity:1;transition:opacity .4s ease;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}',
    '#gm-splash.gm-gone{opacity:0}',
    '#gm-splash::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(circle at 50% 44%,rgba(198,255,61,.11) 0,rgba(198,255,61,.045) 24vmin,rgba(198,255,61,0) 58vmin);animation:gm-s-haze 6s ease-in-out infinite;will-change:opacity}',
    '#gm-splash .gm-gate{display:flex;flex-direction:column;align-items:center;gap:3.2vmin;animation:gm-s-up .6s ease-out backwards}',
    '#gm-splash .gm-gate i{display:block;width:3.4vmin;height:3.4vmin;min-width:14px;min-height:14px;border-radius:50%;background:#C6FF3D;animation:gm-s-breathe 1.8s ease-in-out infinite}',
    '#gm-splash .gm-gate b{font-weight:500;font-size:max(12px,2.6vmin);letter-spacing:.45em;padding-left:.45em;text-transform:uppercase;color:#A3A9B0}',
    '#gm-splash .gm-in{display:flex;flex-direction:column;align-items:center;gap:2.2vmin;animation:gm-s-up .7s ease-out backwards,gm-s-dolly 4s linear both;transition:opacity .3s ease}',
    '#gm-splash.gm-out .gm-in{opacity:0}',
    '#gm-splash .gm-mark{width:22vmin;height:22vmin;overflow:visible}',
    '#gm-splash .gm-trace{stroke-dasharray:100;animation:gm-s-trace 1s ' + E + ' .15s both}',
    '#gm-splash .gm-dot{transform-box:fill-box;transform-origin:center;animation:gm-s-dot .8s ease-out 1s both}',
    '#gm-splash .gm-bloom{transform-box:fill-box;transform-origin:center;animation:gm-s-bloom 1.1s ease-out 1.1s both}',
    '#gm-splash .gm-word{font-size:11vmin;font-weight:600;letter-spacing:-.02em;line-height:1.05;white-space:nowrap;animation:gm-s-rise .8s ' + E + ' 1.3s both}',
    '#gm-splash .gm-word span{background-size:300% 100%;background-position:100% 0;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;animation:gm-s-shine 1.1s ease-in-out 2.05s both}',
    '#gm-splash .gm-g{background-image:linear-gradient(100deg,#E8EBEE 42%,#FFFFFF 50%,#E8EBEE 58%)}',
    '#gm-splash .gm-m{background-image:linear-gradient(100deg,#C6FF3D 42%,#F2FFD0 50%,#C6FF3D 58%)}',
    '#gm-splash .gm-sub{font-size:2.6vmin;font-weight:500;letter-spacing:.7em;padding-left:.7em;text-transform:uppercase;color:#8E959D;animation:gm-s-fade .7s ease-out 1.65s both}',
    '#gm-splash .gm-tag{margin-top:1vmin;font-size:2.8vmin;font-weight:500;color:#B9BEC4;animation:gm-s-fade .7s ease-out 1.9s both}',
    '@keyframes gm-s-up{from{opacity:0}}',
    '@keyframes gm-s-haze{0%,100%{opacity:.5}50%{opacity:1}}',
    '@keyframes gm-s-breathe{0%,100%{opacity:.55;box-shadow:0 0 1vmin rgba(198,255,61,.3)}50%{opacity:1;box-shadow:0 0 4vmin rgba(198,255,61,.8)}}',
    '@keyframes gm-s-dolly{from{transform:scale(.97)}to{transform:scale(1.03)}}',
    '@keyframes gm-s-trace{from{stroke-dashoffset:100}}',
    '@keyframes gm-s-dot{0%{opacity:0;transform:scale(.4)}30%{opacity:1}45%{opacity:.35}60%{opacity:1;transform:scale(1.15)}100%{opacity:1;transform:none}}',
    '@keyframes gm-s-bloom{0%{opacity:0;transform:scale(.6)}35%{opacity:.55}100%{opacity:.28;transform:scale(1)}}',
    '@keyframes gm-s-rise{from{opacity:0;transform:translateY(1.6vmin)}}',
    '@keyframes gm-s-fade{from{opacity:0}}',
    '@keyframes gm-s-shine{from{background-position:100% 0}to{background-position:0 0}}',
    '@media (prefers-reduced-motion:reduce){#gm-splash *{animation:none!important}#gm-splash .gm-bloom{opacity:.28}#gm-splash .gm-gate i{opacity:1}#gm-splash::before{animation:none!important;opacity:.8}}'
  ].join('\n');

  var style = document.createElement('style');
  style.id = 'gm-splash-style';
  style.textContent = css;
  document.head.appendChild(style);

  var root = document.createElement('div');
  root.id = 'gm-splash';
  root.setAttribute('role', 'img');
  root.setAttribute('aria-label', 'GlowMite Games' + (tagline ? '. ' + tagline + '.' : ''));
  (document.body || document.documentElement).appendChild(root);

  var LOGO =
    '<div class="gm-in">' +
      '<svg class="gm-mark" viewBox="0 0 120 120" aria-hidden="true">' +
        '<defs><radialGradient id="gm-s-glow"><stop offset="0" stop-color="#C6FF3D" stop-opacity=".9"/><stop offset="1" stop-color="#C6FF3D" stop-opacity="0"/></radialGradient></defs>' +
        '<path class="gm-trace" pathLength="100" d="M92 36 A40 40 0 1 0 100 64 L82 64" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"></path>' +
        '<circle class="gm-bloom" cx="60" cy="62" r="30" fill="url(#gm-s-glow)"></circle>' +
        '<circle class="gm-dot" cx="60" cy="62" r="11" fill="#C6FF3D"></circle>' +
      '</svg>' +
      '<div class="gm-word" aria-hidden="true"><span class="gm-g">Glow</span><span class="gm-m">Mite</span></div>' +
      '<div class="gm-sub" aria-hidden="true">Games</div>' +
      (tagline ? '<div class="gm-tag" aria-hidden="true"></div>' : '') +
    '</div>';

  // ---------- sound (made in code, no audio files) ----------
  var AC = null, master = null;
  if (cfg.sound !== false) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; }
  }

  function playSting() {
    if (!AC || !volume) return;
    var c = AC, t0 = c.currentTime + 0.03;
    master = c.createGain(); master.gain.value = volume;
    var comp = c.createDynamicsCompressor();
    master.connect(comp); comp.connect(c.destination);
    // short room reverb for polish
    var verb = c.createConvolver(), len = Math.floor(c.sampleRate * 1.8), ir = c.createBuffer(2, len, c.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb.buffer = ir;
    var wet = c.createGain(); wet.gain.value = 0.28; verb.connect(wet); wet.connect(master);
    var nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0);
    for (var j = 0; j < nd.length; j++) nd[j] = Math.random() * 2 - 1;

    function out(node, rev) { node.connect(master); if (rev) node.connect(verb); }
    function noise(start, stop, type, f0, f1, q, peak, peakAt, rev) {
      var s = c.createBufferSource(); s.buffer = nb;
      var f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
      f.frequency.setValueAtTime(f0, start); f.frequency.exponentialRampToValueAtTime(f1, stop);
      var g = c.createGain(); g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(peak, peakAt); g.gain.exponentialRampToValueAtTime(0.0001, stop);
      s.connect(f); f.connect(g); out(g, rev); s.start(start); s.stop(stop + 0.05);
    }
    function tone(type, freq, start, attack, peak, decay, rev, freqEnd) {
      var o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, start);
      if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, start + attack + decay * 0.25);
      var g = c.createGain(); g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(peak, start + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
      o.connect(g); out(g, rev); o.start(start); o.stop(start + attack + decay + 0.05);
    }
    // 1. whoosh while the light draws the G
    noise(t0 + 0.12, t0 + 1.2, 'bandpass', 350, 4200, 1.3, 0.11, t0 + 1.0, true);
    // 2. the G completes: crisp click + bright three-note chime
    var hit = t0 + 1.1;
    noise(hit, hit + 0.06, 'highpass', 2600, 2600, 0.7, 0.32, hit + 0.003, false);
    tone('sine', 1900, hit, 0.002, 0.22, 0.06, false, 950);
    [[1318.51, 0, 0.2], [1975.53, 0.11, 0.15], [2637.02, 0.22, 0.1]].forEach(function (n) {
      tone('sine', n[0], hit + n[1], 0.006, n[2], 1.5, true);
      tone('sine', n[0] * 2.003, hit + n[1], 0.004, n[2] * 0.18, 0.5, true);
    });
    // 3. warm swell under the name
    var sw = t0 + 1.3, lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1300;
    var sg = c.createGain(); sg.gain.setValueAtTime(0.0001, sw);
    sg.gain.exponentialRampToValueAtTime(0.17, sw + 0.4); sg.gain.setValueAtTime(0.17, sw + 1.1);
    sg.gain.exponentialRampToValueAtTime(0.0001, sw + 2.2);
    lp.connect(sg); out(sg, true);
    [[82.41, 'sine', 1], [164.81, 'triangle', 0.6], [246.94, 'triangle', 0.45], [415.3, 'sine', 0.25]].forEach(function (n) {
      var o = c.createOscillator(), g = c.createGain(); o.type = n[1]; o.frequency.value = n[0]; g.gain.value = n[2];
      o.connect(g); g.connect(lp); o.start(sw); o.stop(sw + 2.3);
    });
    // 4. airy sparkle with the light sweep over the name
    noise(t0 + 2.05, t0 + 2.8, 'bandpass', 5000, 10000, 3, 0.035, t0 + 2.35, true);
  }
  function fadeSound(fast) {
    if (!AC) return;
    var c = AC;
    try {
      if (fast && master) {
        master.gain.cancelScheduledValues(c.currentTime);
        master.gain.setValueAtTime(master.gain.value, c.currentTime);
        master.gain.linearRampToValueAtTime(0, c.currentTime + 0.25);
      }
    } catch (e) { /* ignore */ }
    setTimeout(function () { try { c.close(); } catch (e) { /* ignore */ } }, fast ? 400 : 2200);
  }

  // ---------- flow ----------
  var mode = 'wait';  // wait -> gate -> logo -> out
  var startedAt = 0, timer;

  function startLogo() {
    if (mode === 'logo' || mode === 'out') return;
    mode = 'logo';
    startedAt = Date.now();
    root.innerHTML = LOGO;
    if (tagline) root.querySelector('.gm-tag').textContent = tagline;
    if (AC && AC.state === 'running') playSting();
    timer = setTimeout(finish, duration);
  }
  function showGate() {
    if (mode !== 'wait') return;
    mode = 'gate';
    root.innerHTML = '<div class="gm-gate"><i></i><b>' + (touch ? 'Tap to start' : 'Click to start') + '</b></div>';
  }
  function unlockAndStart() {
    try {
      AC.resume();
      var b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(0);
    } catch (e) { /* ignore */ }
    var go = function () { startLogo(); };
    if (AC.state === 'running') go();
    else { var p = AC.resume(); if (p && p.then) p.then(go, go); setTimeout(go, 250); }
  }

  function finish() {
    if (mode === 'out') return;
    var early = mode === 'logo' && Date.now() - startedAt < duration - 50;
    mode = 'out';
    clearTimeout(timer);
    fadeSound(early || !startedAt);
    root.classList.add('gm-out');           // logo fades to black
    setTimeout(function () {
      root.classList.add('gm-gone');        // black fades to the game
      setTimeout(function () {
        EV.forEach(function (t) { window.removeEventListener(t, guard, true); });
        if (root.parentNode) root.parentNode.removeChild(root);
        if (style.parentNode) style.parentNode.removeChild(style);
        resolveDone();
        try { window.dispatchEvent(new Event('glowmite:splashdone')); } catch (e) { /* old browser */ }
      }, reduce ? 0 : 420);
    }, reduce ? 0 : 320);
  }
  api.skip = finish;

  // While the splash is up, the game gets no input. Registered first, so it runs first.
  var EV = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'keydown', 'keyup', 'contextmenu'];
  var START = { pointerup: 1, touchend: 1, click: 1, keydown: 1, mouseup: 1 };   // can unlock sound
  var SKIP = { pointerdown: 1, touchstart: 1, mousedown: 1, keydown: 1 };
  var lastStart = 0;
  function guard(e) {
    if (mode === 'out' && !root.parentNode) return;
    e.stopImmediatePropagation();
    var k = e.type === 'keydown' || e.type === 'keyup';
    if (e.cancelable && (!k || !(e.ctrlKey || e.metaKey || e.altKey))) e.preventDefault();
    if (k && e.repeat) return;
    if (mode === 'gate' && START[e.type]) { lastStart = Date.now(); unlockAndStart(); return; }
    if (mode === 'logo' && SKIP[e.type] && Date.now() - lastStart > 450 && Date.now() - startedAt > 250) finish();
  }
  EV.forEach(function (t) { window.addEventListener(t, guard, { capture: true, passive: false }); });

  // Decide: if the browser already allows sound, go straight to the logo; otherwise ask for a tap.
  if (!AC) { startLogo(); return; }
  if (AC.state === 'running') { startLogo(); return; }
  try { var pr = AC.resume(); if (pr && pr.then) pr.then(function () { if (mode === 'wait' && AC.state === 'running') startLogo(); }, function () {}); } catch (e) { /* ignore */ }
  setTimeout(function () { if (mode === 'wait') { if (AC.state === 'running') startLogo(); else showGate(); } }, 150);
})();
