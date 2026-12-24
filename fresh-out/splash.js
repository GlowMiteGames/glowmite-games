/* GlowMite Games startup screen (Clean Glow) - same intro as the other GlowMite games.
   GlowMiteSplash.done resolves when it is gone. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  var duration = reduce ? 1600 : 3200, volume = 0.8, resolveDone;
  window.GlowMiteSplash = { done: new Promise(function (r) { resolveDone = r; }), skip: function () { finish(); } };
  var E = 'cubic-bezier(.22,.61,.36,1)', style = document.createElement('style');
  style.textContent = [
    '#gm-splash{position:fixed;inset:0;z-index:2147483647;background:#000;display:flex;align-items:center;justify-content:center;padding:6vmin;box-sizing:border-box;text-align:center;font-family:"Space Grotesk",system-ui,sans-serif;cursor:pointer;opacity:1;transition:opacity .4s ease;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}',
    '#gm-splash.gm-gone{opacity:0}',
    '#gm-splash::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at 50% 44%,rgba(198,255,61,.11) 0,rgba(198,255,61,.045) 24vmin,rgba(198,255,61,0) 58vmin);animation:gm-haze 6s ease-in-out infinite}',
    '#gm-splash .gm-gate{display:flex;flex-direction:column;align-items:center;gap:3.2vmin;animation:gm-fade .6s ease-out backwards}',
    '#gm-splash .gm-gate i{width:3.4vmin;height:3.4vmin;min-width:14px;min-height:14px;border-radius:50%;background:#C6FF3D;animation:gm-breathe 1.8s ease-in-out infinite}',
    '#gm-splash .gm-gate b{font-weight:500;font-size:max(12px,2.6vmin);letter-spacing:.45em;padding-left:.45em;text-transform:uppercase;color:#A3A9B0}',
    '#gm-splash .gm-in{display:flex;flex-direction:column;align-items:center;gap:2.2vmin;animation:gm-fade .7s ease-out backwards,gm-dolly 4s linear both;transition:opacity .3s ease}',
    '#gm-splash.gm-out .gm-in{opacity:0}',
    '#gm-splash .gm-mark{width:22vmin;height:22vmin;overflow:visible}',
    '#gm-splash .gm-trace{stroke-dasharray:100;animation:gm-trace 1s ' + E + ' .15s both}',
    '#gm-splash .gm-dot{transform-box:fill-box;transform-origin:center;animation:gm-dot .8s ease-out 1s both}',
    '#gm-splash .gm-bloom{transform-box:fill-box;transform-origin:center;animation:gm-bloom 1.1s ease-out 1.1s both}',
    '#gm-splash .gm-word{font-size:11vmin;font-weight:600;letter-spacing:-.02em;line-height:1.05;white-space:nowrap;animation:gm-rise .8s ' + E + ' 1.3s both}',
    '#gm-splash .gm-word span{background-size:300% 100%;background-position:100% 0;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;animation:gm-shine 1.1s ease-in-out 2.05s both}',
    '#gm-splash .gm-g{background-image:linear-gradient(100deg,#E8EBEE 42%,#FFFFFF 50%,#E8EBEE 58%)}',
    '#gm-splash .gm-m{background-image:linear-gradient(100deg,#C6FF3D 42%,#F2FFD0 50%,#C6FF3D 58%)}',
    '#gm-splash .gm-sub{font-size:2.6vmin;font-weight:500;letter-spacing:.7em;padding-left:.7em;text-transform:uppercase;color:#8E959D;animation:gm-fade .7s ease-out 1.65s both}',
    '@keyframes gm-haze{0%,100%{opacity:.5}50%{opacity:1}}',
    '@keyframes gm-breathe{0%,100%{opacity:.55;box-shadow:0 0 1vmin rgba(198,255,61,.3)}50%{opacity:1;box-shadow:0 0 4vmin rgba(198,255,61,.8)}}',
    '@keyframes gm-dolly{from{transform:scale(.97)}to{transform:scale(1.03)}}',
    '@keyframes gm-trace{from{stroke-dashoffset:100}}',
    '@keyframes gm-dot{0%{opacity:0;transform:scale(.4)}30%{opacity:1}45%{opacity:.35}60%{opacity:1;transform:scale(1.15)}100%{opacity:1;transform:none}}',
    '@keyframes gm-bloom{0%{opacity:0;transform:scale(.6)}35%{opacity:.55}100%{opacity:.28;transform:scale(1)}}',
    '@keyframes gm-rise{from{opacity:0;transform:translateY(1.6vmin)}}',
    '@keyframes gm-fade{from{opacity:0}}',
    '@keyframes gm-shine{from{background-position:100% 0}to{background-position:0 0}}',
    '@media (prefers-reduced-motion:reduce){#gm-splash,#gm-splash *,#gm-splash::before{animation:none!important}#gm-splash .gm-bloom{opacity:.28}}'
  ].join('\n');
  document.head.appendChild(style);
  var root = document.createElement('div');
  root.id = 'gm-splash'; root.setAttribute('role', 'img'); root.setAttribute('aria-label', 'GlowMite Games');
  document.body.appendChild(root);
  var LOGO = '<div class="gm-in"><svg class="gm-mark" viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="gm-glow"><stop offset="0" stop-color="#C6FF3D" stop-opacity=".9"/><stop offset="1" stop-color="#C6FF3D" stop-opacity="0"/></radialGradient></defs>' +
    '<path class="gm-trace" pathLength="100" d="M92 36 A40 40 0 1 0 100 64 L82 64" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><circle class="gm-bloom" cx="60" cy="62" r="30" fill="url(#gm-glow)"/><circle class="gm-dot" cx="60" cy="62" r="11" fill="#C6FF3D"/></svg>' +
    '<div class="gm-word"><span class="gm-g">Glow</span><span class="gm-m">Mite</span></div><div class="gm-sub">Games</div></div>';
  var AC = null, master = null;
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; }
  function playSting() {
    if (!AC) return;
    var c = AC, t0 = c.currentTime + 0.03;
    master = c.createGain(); master.gain.value = volume;
    var comp = c.createDynamicsCompressor(); master.connect(comp); comp.connect(c.destination);
    var verb = c.createConvolver(), len = Math.floor(c.sampleRate * 1.8), ir = c.createBuffer(2, len, c.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb.buffer = ir; var wet = c.createGain(); wet.gain.value = 0.28; verb.connect(wet); wet.connect(master);
    var nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (var j = 0; j < nd.length; j++) nd[j] = Math.random() * 2 - 1;
    function out(n, r) { n.connect(master); if (r) n.connect(verb); }
    function noise(a, b, type, f0, f1, q, pk, at, rev) { var s = c.createBufferSource(); s.buffer = nb; var f = c.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, a); f.frequency.exponentialRampToValueAtTime(f1, b);
      var g = c.createGain(); g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(pk, at); g.gain.exponentialRampToValueAtTime(0.0001, b); s.connect(f); f.connect(g); out(g, rev); s.start(a); s.stop(b + 0.05); }
    function tone(type, fr, a, at, pk, dc, rev, fe) { var o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(fr, a); if (fe) o.frequency.exponentialRampToValueAtTime(fe, a + at + dc * 0.25);
      var g = c.createGain(); g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(pk, a + at); g.gain.exponentialRampToValueAtTime(0.0001, a + at + dc); o.connect(g); out(g, rev); o.start(a); o.stop(a + at + dc + 0.05); }
    noise(t0 + 0.12, t0 + 1.2, 'bandpass', 350, 4200, 1.3, 0.11, t0 + 1.0, true);
    var hit = t0 + 1.1; noise(hit, hit + 0.06, 'highpass', 2600, 2600, 0.7, 0.32, hit + 0.003, false); tone('sine', 1900, hit, 0.002, 0.22, 0.06, false, 950);
    [[1318.51, 0, 0.2], [1975.53, 0.11, 0.15], [2637.02, 0.22, 0.1]].forEach(function (n) { tone('sine', n[0], hit + n[1], 0.006, n[2], 1.5, true); tone('sine', n[0] * 2.003, hit + n[1], 0.004, n[2] * 0.18, 0.5, true); });
    var sw = t0 + 1.3, lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1300; var sg = c.createGain(); sg.gain.setValueAtTime(0.0001, sw);
    sg.gain.exponentialRampToValueAtTime(0.17, sw + 0.4); sg.gain.setValueAtTime(0.17, sw + 1.1); sg.gain.exponentialRampToValueAtTime(0.0001, sw + 2.2); lp.connect(sg); out(sg, true);
    [[82.41, 'sine', 1], [164.81, 'triangle', 0.6], [246.94, 'triangle', 0.45], [415.3, 'sine', 0.25]].forEach(function (n) { var o = c.createOscillator(), g = c.createGain(); o.type = n[1]; o.frequency.value = n[0]; g.gain.value = n[2]; o.connect(g); g.connect(lp); o.start(sw); o.stop(sw + 2.3); });
    noise(t0 + 2.05, t0 + 2.8, 'bandpass', 5000, 10000, 3, 0.035, t0 + 2.35, true);
  }
  function fadeSound(fast) { if (!AC) return; var c = AC;
    try { if (fast && master) { master.gain.setValueAtTime(master.gain.value, c.currentTime); master.gain.linearRampToValueAtTime(0, c.currentTime + 0.25); } } catch (e) {}
    setTimeout(function () { try { c.close(); } catch (e) {} }, fast ? 400 : 2200); }
  var mode = 'wait', startedAt = 0, timer, lastStart = 0;
  function startLogo() { if (mode === 'logo' || mode === 'out') return; mode = 'logo'; startedAt = Date.now(); root.innerHTML = LOGO; if (AC && AC.state === 'running') playSting(); timer = setTimeout(finish, duration); }
  function showGate() { if (mode !== 'wait') return; mode = 'gate'; root.innerHTML = '<div class="gm-gate"><i></i><b>' + (touch ? 'Tap to start' : 'Click to start') + '</b></div>'; }
  function unlockAndStart() { var p; try { p = AC.resume(); } catch (e) {} if (AC.state === 'running') startLogo(); else { if (p && p.then) p.then(startLogo, startLogo); setTimeout(startLogo, 250); } }
  function finish() { if (mode === 'out') return; var early = mode === 'logo' && Date.now() - startedAt < duration - 50; mode = 'out'; clearTimeout(timer); fadeSound(early || !startedAt); root.classList.add('gm-out');
    setTimeout(function () { root.classList.add('gm-gone'); setTimeout(function () { EV.forEach(function (t) { window.removeEventListener(t, guard, true); }); root.remove(); style.remove(); resolveDone(); }, reduce ? 0 : 420); }, reduce ? 0 : 320); }
  var EV = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'keydown', 'keyup', 'contextmenu'];
  var START = { pointerup: 1, touchend: 1, click: 1, keydown: 1, mouseup: 1 }, SKIP = { pointerdown: 1, touchstart: 1, mousedown: 1, keydown: 1 };
  function guard(e) { e.stopImmediatePropagation(); var k = e.type.indexOf('key') === 0; if (e.cancelable && (!k || !(e.ctrlKey || e.metaKey || e.altKey))) e.preventDefault(); if (k && e.repeat) return;
    if (mode === 'gate' && START[e.type]) { lastStart = Date.now(); unlockAndStart(); return; }
    if (mode === 'logo' && SKIP[e.type] && Date.now() - lastStart > 450 && Date.now() - startedAt > 250) finish(); }
  EV.forEach(function (t) { window.addEventListener(t, guard, { capture: true, passive: false }); });
  if (!AC || AC.state === 'running') startLogo(); else setTimeout(function () { if (AC.state === 'running') startLogo(); else showGate(); }, 120);
})();
