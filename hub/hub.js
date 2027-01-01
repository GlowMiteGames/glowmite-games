/* GlowMite World: a small open world where every GlowMite game is a portal.
   Its own save is 'glowmite_hub1' (name, glow, where you stand). It never reads or writes any game's save. */
(function () {
  'use strict';
  var T = window.THREE;
  var LIVE = /^(www\.)?glowmitegames\.com$/.test(location.hostname);
  var touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };

  // ---------- games ----------
  // url: on this site. test: a build that is not on the site yet (opens only on test copies; the live site shows "Coming soon").
  var GAMES = [
    { id: 'bug-basher-fps', name: 'Bug Basher FPS', genre: 'First-person shooter', url: '/bug-basher-fps/', info: '/games/bug-basher-fps', img: '/img/bug-basher-fps.jpg', col: '#c6ff3d', dark: '#17244d', theme: 'swamp', zone: 'Bug Swamp' },
    { id: 'bridge-of-embers', name: 'Bridge of Embers', genre: 'Action adventure', test: 'https://claude.ai/artifact/J7qjTaT5RjXtrFPSy3ZbQw', col: '#ff7a2e', dark: '#3a1208', theme: 'bridge', zone: 'Ember Crossing' },
    { id: 'run-or-die', name: 'Run or Die', genre: 'Survival horror', test: 'https://claude.ai/artifact/ESVZbT2AyiKMGHnAn1Hs79', col: '#9b6bff', dark: '#15101f', theme: 'castle', zone: 'Haunted Hill' },
    { id: 'motel-17', name: 'Motel 17', genre: 'Survival horror', test: 'https://claude.ai/artifact/FJposAVZ3dzD48yDqRv1XF', col: '#ff3355', dark: '#1a0b10', theme: 'motel', zone: 'Route 17' },
    { id: 'lakeport-heat', name: 'Lakeport Heat', genre: 'Open world', test: 'https://claude.ai/artifact/XByW3fy9iiF5XzTsrbBq5B', col: '#ff4fd8', dark: '#140c2e', theme: 'city', zone: 'Lakeport' },
    { id: 'next-stop', name: 'Next Stop', genre: 'Bus driver simulator', test: 'https://claude.ai/artifact/NayLCQPMzRXZv1412uF5Rj', col: '#ffd23d', dark: '#2a2108', theme: 'bus', zone: 'Central Station' },
    { id: 'rally-blaze', name: 'Rally Blaze', genre: 'Tennis', test: 'https://claude.ai/artifact/88wXNvaNsM57QovHAcGMBh', col: '#35d0ff', dark: '#0b2440', theme: 'tennis', zone: 'Blaze Courts' },
    { id: 'fresh-out', name: 'Fresh Out', genre: 'Grocery store simulator', url: '/fresh-out/', info: '/games/fresh-out', img: '/img/fresh-out.jpg', col: '#3ee07a', dark: '#0f2b1c', theme: 'grocery', zone: 'Market Street' },
    { id: 'mochis-cozy-cafe', name: 'Mochi\u2019s Cozy Caf\u00e9', genre: 'Caf\u00e9 tycoon', url: '/mochis-cozy-cafe/', info: '/games/mochis-cozy-cafe', img: '/img/mochi.jpg', col: '#ff8fb1', dark: '#3a1424', theme: 'cafe', zone: 'Caf\u00e9 Corner' },
    { id: 'wordleaf', name: 'Wordwillow', genre: 'Word puzzle', url: '/wordleaf/', info: '/games/wordleaf', img: '/img/wordleaf.jpg', col: '#b79cff', dark: '#2b2560', theme: 'willow', zone: 'Willow Glade' }
  ];
  GAMES.forEach(function (g) { g.href = g.url || (!LIVE && g.test) || ''; g.soon = !g.href; });
  var COLS = ['#c6ff3d', '#ff8fb1', '#35d0ff', '#ffd23d', '#b79cff', '#ff7a2e', '#3ee07a', '#ff4fd8'];

  // ---------- save ----------
  var KEY = 'glowmite_hub1';
  function fresh() { return { v: 1, name: '', col: 0, x: 0, z: 13.5, f: Math.PI, cy: 0, been: {}, mute: 0, met: 0 }; }
  var S = fresh();
  try { var got = JSON.parse(localStorage.getItem(KEY) || 'null'); if (got && typeof got === 'object') for (var k in got) S[k] = got[k]; } catch (e) {}
  if (!isFinite(S.x) || !isFinite(S.z) || Math.hypot(S.x, S.z) > 90) { S.x = 0; S.z = 13.5; }
  if (!S.been || typeof S.been !== 'object') S.been = {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  // ---------- sound ----------
  var AC = null;
  function ac() { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } if (AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, d, type, vol, to, delay) {
    if (S.mute) return; var a = ac(); if (!a) return; var t0 = a.currentTime + (delay || 0);
    var o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + d);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.1, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + 0.05);
  }
  var sfx = {
    click: function () { tone(660, 0.09, 'triangle', 0.07); },
    jump: function () { tone(380, 0.2, 'sine', 0.1, 760); },
    near: function () { tone(784, 0.5, 'triangle', 0.05); tone(1175, 0.6, 'triangle', 0.04, 0, 0.09); },
    enter: function () { tone(180, 0.9, 'sawtooth', 0.045, 1400); tone(523, 0.9, 'sine', 0.08, 2093, 0.05); tone(784, 0.7, 'triangle', 0.05, 0, 0.35); },
    blip: function () { tone(988, 0.25, 'sine', 0.06, 1480); }
  };

  // ---------- renderer ----------
  var canvas = $('c'), R;
  try { R = new T.WebGLRenderer({ canvas: canvas, antialias: !touch, powerPreference: 'high-performance' }); } catch (e) { R = null; }
  if (!R) { noGL(); return; }
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, touch ? 1.6 : 2));
  var scene = new T.Scene();
  scene.background = new T.Color(0x120f26);
  scene.fog = new T.FogExp2(0x1a1436, 0.0115);
  var cam = new T.PerspectiveCamera(60, 1, 0.1, 900);
  var tU = { value: 0 };
  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 72 : 60; cam.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  // ---------- shared bits ----------
  var G = {
    box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(1, 1, 1, 18), cone: new T.ConeGeometry(1, 1, 18),
    sph: new T.SphereGeometry(1, 20, 14), pyr: new T.ConeGeometry(1, 1, 4), oct: new T.OctahedronGeometry(1, 0)
  };
  var mats = {};
  function M(c, e, opts) { var k = c + '|' + (e || '') + '|' + (opts ? JSON.stringify(opts) : ''); if (mats[k]) return mats[k]; var p = { color: c }; if (e) p.emissive = e; if (opts) for (var o in opts) p[o] = opts[o]; return (mats[k] = new T.MeshLambertMaterial(p)); }
  function GL(c, o) { var k = 'glow|' + c + '|' + (o || 1); return mats[k] || (mats[k] = new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o || 1, fog: false })); }
  function mesh(par, geo, mat, x, y, z, sx, sy, sz, ry, rx, rz) {
    var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.scale.set(sx || 1, sy || sx || 1, sz || sx || 1);
    if (ry) m.rotation.y = ry; if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz; par.add(m); return m;
  }
  // a box whose base sits at y
  function B(par, w, h, d, mat, x, y, z, ry) { return mesh(par, G.box, mat, x, y + h / 2, z, w, h, d, ry); }
  function C(par, r, h, mat, x, y, z, geo) { return mesh(par, geo || G.cyl, mat, x, y + h / 2, z, r, h, r); }
  var glowTex = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d');
    var g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c);
  })();
  function glow(par, col, size, x, y, z, op) {
    var s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: col, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: op || 0.9, fog: false }));
    s.position.set(x, y, z); s.scale.set(size, size, 1); par.add(s); return s;
  }
  function flat(par, geo, mat, x, y, z, ry) { var m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; if (ry) m.rotation.z = ry; m.position.set(x, y, z); par.add(m); return m; }
  var REDRAW = [];
  function canvasTex(w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.anisotropy = 4; if ((w & (w - 1)) || (h & (h - 1))) { t.generateMipmaps = false; t.minFilter = T.LinearFilter; } REDRAW.push(function () { var x = c.getContext('2d'); x.clearRect(0, 0, w, h); draw(x, w, h); t.needsUpdate = true; }); return t; }
  var FONT = 'Gabarito, "Lilita One", system-ui, sans-serif';

  // colliders (circles on the ground)
  var COLL = [];
  function col(par, x, z, r) { var v = new T.Vector3(x, 0, z); par.localToWorld(v); COLL.push({ x: v.x, z: v.z, r: r }); }

  // flickers and other little motions, run every frame
  var anims = [];

  // ---------- sky, water, ground ----------
  var ISL = 96, EDGE = 92, PR = 46;
  (function sky() {
    var m = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 p;void main(){float h=normalize(p).y;vec3 top=vec3(.035,.03,.11),mid=vec3(.13,.09,.30),low=vec3(.32,.17,.42);' +
        'vec3 c=mix(low,mid,smoothstep(-.05,.18,h));c=mix(c,top,smoothstep(.15,.7,h));c+=vec3(.2,.32,.05)*pow(max(0.,1.-abs(h-.02)*7.),3.)*.35;gl_FragColor=vec4(c,1.);}'
    });
    var s = new T.Mesh(new T.SphereGeometry(600, 32, 16), m); s.renderOrder = -2; scene.add(s);
    var n = 1400, p = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) { var u = Math.random() * Math.PI * 2, v = Math.acos(Math.random() * 0.92); p[i * 3] = Math.sin(v) * Math.cos(u) * 560; p[i * 3 + 1] = Math.cos(v) * 560 + 20; p[i * 3 + 2] = Math.sin(v) * Math.sin(u) * 560; }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
    scene.add(new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: touch ? 1.6 : 1.3, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })));
    // moon
    var moon = mesh(scene, G.sph, GL(0xf4f0ff), -180, 190, -320, 16);
    glow(scene, 0xb9a8ff, 140, -180, 190, -318, 0.5);
  })();
  var water = new T.Mesh(new T.PlaneGeometry(1600, 1600), new T.MeshLambertMaterial({ color: 0x0d0b2c, emissive: 0x070617 }));
  water.rotation.x = -Math.PI / 2; water.position.y = -1.1; scene.add(water);
  (function ground() {
    var g = new T.PlaneGeometry(ISL * 2 + 30, ISL * 2 + 30, 130, 130); g.rotateX(-Math.PI / 2);
    var p = g.attributes.position, cl = new Float32Array(p.count * 3), a = new T.Color(0x1b3834), b = new T.Color(0x2a5040), sand = new T.Color(0x4a3f6a), tmp = new T.Color();
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), y = 0;
      if (r > ISL - 4) y = -Math.min(3, (r - (ISL - 4)) * 0.28);
      else if (r > 18) y = (Math.sin(x * 0.09) * Math.cos(z * 0.08)) * 0.012;
      p.setY(i, y);
      var n = 0.5 + 0.25 * Math.sin(x * 0.11 + Math.cos(z * 0.07) * 2) + 0.25 * Math.sin(z * 0.13 - x * 0.05);
      tmp.copy(a).lerp(b, n); if (r > ISL - 7) tmp.lerp(sand, Math.min(1, (r - (ISL - 7)) / 4));
      cl[i * 3] = tmp.r; cl[i * 3 + 1] = tmp.g; cl[i * 3 + 2] = tmp.b;
    }
    g.setAttribute('color', new T.BufferAttribute(cl, 3)); g.computeVertexNormals();
    scene.add(new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })));
  })();

  // ---------- lights ----------
  scene.add(new T.HemisphereLight(0x8d80ff, 0x1a3428, 0.7));
  var moonL = new T.DirectionalLight(0xc8ccff, 0.55); moonL.position.set(-40, 80, -60); scene.add(moonL);
  var plazaL = new T.PointLight(0xc6ff3d, 0.9, 26, 1.8); plazaL.position.set(0, 6, 0); scene.add(plazaL);

  // ---------- plaza and the G ----------
  var G_MON;
  (function plaza() {
    flat(scene, new T.RingGeometry(0.01, 15, 72, 14), M(0x2c2752, 0x0a081c), 0, 0.03, 0);
    flat(scene, new T.RingGeometry(14.5, 15, 72), GL(0xc6ff3d, 0.8), 0, 0.05, 0);
    flat(scene, new T.RingGeometry(9.3, 9.6, 72), GL(0x8d7bff, 0.55), 0, 0.05, 0);
    flat(scene, new T.RingGeometry(5.2, 5.5, 64), GL(0xc6ff3d, 0.5), 0, 0.05, 0);
    // fountain basin
    C(scene, 4.2, 0.7, M(0x2a2552, 0x0a0820), 0, 0, 0);
    flat(scene, new T.CircleGeometry(3.8, 48), new T.MeshLambertMaterial({ color: 0x1a4a7a, emissive: 0x103a6a }), 0, 0.72, 0);
    C(scene, 1.2, 1.6, M(0x3a3470, 0x0e0b2a), 0, 0.6, 0);
    col(scene, 0, 0, 4.4);
    // the G (from the Clean Glow logo): arc from the upper right all the way round to the middle right, then a bar inward
    var g = new T.Group(); g.position.set(0, 5.2, 0); g.scale.set(0.82, 0.82, 0.82); scene.add(g); G_MON = g;
    var lime = GL(0xc6ff3d);
    var arc = new T.Mesh(new T.TorusGeometry(2.3, 0.36, 18, 80, Math.PI * 2 * (320 / 360)), lime); arc.rotation.z = 40 * Math.PI / 180; g.add(arc);
    mesh(g, G.box, lime, 1.78, 0, 0, 1.05, 0.72, 0.72);
    mesh(g, G.sph, lime, 2.3 * Math.cos(40 * Math.PI / 180), 2.3 * Math.sin(40 * Math.PI / 180), 0, 0.36);
    mesh(g, G.sph, lime, 2.3, 0, 0, 0.36);
    var dot = mesh(g, G.sph, lime, 0, -0.1, 0, 0.62); g.userData.dot = dot;
    var dg = glow(g, 0xc6ff3d, 5.5, 0, -0.1, 0, 0.9), big = glow(g, 0xc6ff3d, 16, 0, 0, -0.5, 0.35);
    anims.push(function (t) { g.rotation.y = Math.sin(t * 0.25) * 0.45; g.position.y = 5.2 + Math.sin(t * 1.1) * 0.15; var s = 0.62 * (1 + Math.sin(t * 2.2) * 0.08); dot.scale.set(s, s, s); dg.material.opacity = 0.7 + Math.sin(t * 2.2) * 0.2; });
    // words on the ground in front
    var word = canvasTex(1024, 192, function (x, w, h) { x.font = '800 104px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#c6ff3d'; x.shadowBlur = 24; x.fillStyle = '#efffd0'; x.fillText('GLOWMITE WORLD', w / 2, h / 2); });
    var wm = flat(scene, new T.PlaneGeometry(9, 1.7), new T.MeshBasicMaterial({ map: word, transparent: true, depthWrite: false }), 0, 0.06, 7.2);
    // benches between the paths
    for (var i = 0; i < 10; i++) {
      var a = (i + 0.5) / 10 * Math.PI * 2, bx = Math.sin(a) * 12, bz = Math.cos(a) * 12, grp = new T.Group();
      grp.position.set(bx, 0, bz); grp.rotation.y = a; scene.add(grp);
      B(grp, 2.6, 0.18, 0.7, M(0x6b4a8a, 0x140c22), 0, 0.5, 0); B(grp, 2.6, 0.6, 0.14, M(0x6b4a8a, 0x140c22), 0, 0.7, 0.32);
      B(grp, 0.16, 0.5, 0.6, M(0x221c40), -1.1, 0, 0); B(grp, 0.16, 0.5, 0.6, M(0x221c40), 1.1, 0, 0);
      col(grp, 0, 0, 1.2);
    }
  })();

  // ---------- posters (portal pictures and menu pictures) ----------
  function drawIcon(x, g, w, h) {
    var cx = w / 2, cy = h * 0.44; x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
    switch (g.theme) {
      case 'bridge':
        x.fillStyle = '#2a0c06'; x.beginPath(); x.moveTo(40, cy + 70); x.quadraticCurveTo(cx, cy - 90, w - 40, cy + 70); x.lineTo(w - 40, cy + 100); x.quadraticCurveTo(cx, cy - 50, 40, cy + 100); x.fill();
        for (var i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,' + (120 + Math.random() * 100 | 0) + ',40,' + (0.4 + Math.random() * 0.6) + ')'; x.beginPath(); x.arc(Math.random() * w, cy - 120 + Math.random() * 260, 2 + Math.random() * 5, 0, 7); x.fill(); }
        x.fillStyle = '#ffb13d'; x.beginPath(); x.moveTo(cx, cy - 150); x.quadraticCurveTo(cx + 60, cy - 60, cx + 20, cy - 10); x.quadraticCurveTo(cx, cy - 60, cx - 22, cy - 10); x.quadraticCurveTo(cx - 60, cy - 70, cx, cy - 150); x.fill(); break;
      case 'castle':
        x.fillStyle = '#e9e2ff'; x.beginPath(); x.arc(w * 0.72, cy - 100, 44, 0, 7); x.fill();
        x.fillStyle = '#0c0814';
        [[cx - 150, 90, 180], [cx - 50, 120, 260], [cx + 70, 90, 200], [cx + 150, 70, 150]].forEach(function (t) { x.fillRect(t[0] - t[1] / 2, cy + 110 - t[2], t[1], t[2]); x.beginPath(); x.moveTo(t[0] - t[1] / 2 - 10, cy + 110 - t[2]); x.lineTo(t[0], cy + 40 - t[2]); x.lineTo(t[0] + t[1] / 2 + 10, cy + 110 - t[2]); x.fill(); });
        x.fillStyle = '#7dff8a'; [[cx - 60, cy - 60], [cx - 30, cy - 20], [cx + 80, cy - 20], [cx - 150, cy]].forEach(function (p) { x.fillRect(p[0], p[1], 14, 22); }); break;
      case 'motel':
        x.font = '900 190px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#ff3355'; x.shadowBlur = 40; x.fillStyle = '#ffd6de'; x.fillText('17', cx, cy);
        x.font = '800 54px ' + FONT; x.shadowBlur = 20; x.fillStyle = '#ff6b84'; x.fillText('MOTEL', cx, cy - 120); break;
      case 'city':
        var hs = [120, 190, 150, 240, 170, 130, 210, 160]; x.fillStyle = '#1a0f3a';
        for (var j = 0; j < hs.length; j++) { var bx = 40 + j * 56; x.fillRect(bx, cy + 110 - hs[j], 50, hs[j]); x.fillStyle = 'rgba(255,220,120,.8)'; for (var k = 0; k < 14; k++) if (Math.random() < 0.5) x.fillRect(bx + 6 + (k % 3) * 14, cy + 120 - hs[j] + (k / 3 | 0) * 22, 8, 10); x.fillStyle = '#1a0f3a'; }
        x.fillRect(cx - 8, cy - 190, 16, 300); x.beginPath(); x.ellipse(cx, cy - 110, 30, 14, 0, 0, 7); x.fill(); x.fillStyle = '#ff4fd8'; x.fillRect(cx - 3, cy - 230, 6, 40); break;
      case 'bus':
        x.fillStyle = '#ffd23d'; x.beginPath(); x.roundRect ? x.roundRect(cx - 170, cy - 70, 340, 150, 26) : x.rect(cx - 170, cy - 70, 340, 150); x.fill();
        x.fillStyle = '#1a2a44'; for (var q = 0; q < 4; q++) x.fillRect(cx - 150 + q * 74, cy - 50, 60, 50); x.fillStyle = '#ffffff'; x.fillRect(cx - 170, cy + 20, 340, 10);
        x.fillStyle = '#111'; [cx - 100, cx + 100].forEach(function (wx) { x.beginPath(); x.arc(wx, cy + 82, 30, 0, 7); x.fill(); }); x.fillStyle = '#fff6b0'; x.beginPath(); x.arc(cx + 160, cy + 45, 12, 0, 7); x.fill(); break;
      case 'tennis':
        x.fillStyle = '#d8ff3d'; x.beginPath(); x.arc(cx, cy, 110, 0, 7); x.fill();
        x.strokeStyle = '#ffffff'; x.lineWidth = 12; x.beginPath(); x.arc(cx - 150, cy, 120, -0.75, 0.75); x.stroke(); x.beginPath(); x.arc(cx + 150, cy, 120, Math.PI - 0.75, Math.PI + 0.75); x.stroke(); break;
    }
    x.restore();
  }
  function poster(g, done) {
    var c = document.createElement('canvas'); c.width = c.height = 512; var x = c.getContext('2d');
    function paint(img) {
      var gr = x.createRadialGradient(256, 220, 20, 256, 256, 380); gr.addColorStop(0, g.col); gr.addColorStop(0.55, g.dark); gr.addColorStop(1, '#07060f');
      x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
      if (img) { var s = Math.max(512 / img.width, 512 / img.height), iw = img.width * s, ih = img.height * s; x.drawImage(img, (512 - iw) / 2, (512 - ih) / 2, iw, ih); }
      else drawIcon(x, g, 512, 512);
      var fade = x.createLinearGradient(0, 330, 0, 512); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,.75)'); x.fillStyle = fade; x.fillRect(0, 330, 512, 182);
      x.font = '800 ' + (g.name.length > 14 ? 46 : 56) + 'px ' + FONT; x.textAlign = 'center'; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 10; x.fillText(g.name, 256, 445);
      done(c);
    }
    if (g.img) { var im = new Image(); im.onload = function () { paint(im); }; im.onerror = function () { paint(null); }; im.src = g.img; paint(null); }
    else paint(null);
  }

  // ---------- portals and their areas ----------
  var ZONES = [];
  var discVS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  var discFS = 'uniform sampler2D map;uniform vec3 col;uniform float t;varying vec2 vUv;void main(){vec2 p=vUv*2.-1.;float r=length(p);' +
    'float a=atan(p.y,p.x);vec2 uv=vUv+p*.035*sin(t*1.6+r*9.)+vec2(cos(a*3.+t),sin(a*3.+t))*.012*r;' +
    'vec3 img=texture2D(map,uv).rgb;float sw=sin(a*5.-t*2.2+r*12.)*.5+.5;' +
    'vec3 c=mix(img,col,(.12+.5*sw)*smoothstep(.55,1.,r));c+=col*smoothstep(.82,1.,r)*.9;c*=.9+.1*sin(t*3.);gl_FragColor=vec4(c,1.);}';

  function makeZone(g, i) {
    var a = i / GAMES.length * Math.PI * 2, rot = a + Math.PI;
    var z = new T.Group(); z.position.set(Math.sin(a) * PR, 0, Math.cos(a) * PR); z.rotation.y = rot; scene.add(z); z.updateMatrixWorld(true);
    var c = new T.Color(g.col);
    // path from the plaza
    var len = PR - 17, mid = 15 + len / 2;
    var path = flat(scene, new T.PlaneGeometry(3.8, len, 2, Math.ceil(len / 2)), M(0x2e2858, 0x0a0820), Math.sin(a) * mid, 0.035, Math.cos(a) * mid); path.rotation.z = a;
    [-2.05, 2.05].forEach(function (o) { var e = flat(scene, new T.PlaneGeometry(0.12, len), GL(c.getHex(), 0.55), Math.sin(a) * mid + Math.cos(a) * o, 0.045, Math.cos(a) * mid - Math.sin(a) * o); e.rotation.z = a; });
    flat(scene, new T.PlaneGeometry(0.4, 3.4), GL(c.getHex(), 0.4), Math.sin(a) * 12.6, 0.06, Math.cos(a) * 12.6).rotation.z = a;
    // lamps along the path
    for (var l = 0; l < 3; l++) {
      var d = 20 + l * 8.5, side = l % 2 ? 1 : -1, lx = Math.sin(a) * d + Math.cos(a) * 3.6 * side, lz = Math.cos(a) * d - Math.sin(a) * 3.6 * side;
      C(scene, 0.09, 3.2, M(0x2a2548), lx, 0, lz); mesh(scene, G.sph, GL(0xfff2c8), lx, 3.3, lz, 0.15); glow(scene, c.getHex(), 2, lx, 3.3, lz, 0.7);
      COLL.push({ x: lx, z: lz, r: 0.35 });
    }
    // the portal
    flat(z, new T.RingGeometry(0.01, 4.2, 48, 4), M(0x2b2556, 0x0b0920), 0, 0.05, 0);
    flat(z, new T.RingGeometry(3.3, 3.7, 48), GL(c.getHex(), 0.85), 0, 0.07, 0);
    var tex = new T.CanvasTexture(document.createElement('canvas'));
    var disc = new T.Mesh(new T.CircleGeometry(2.42, 48), new T.ShaderMaterial({ uniforms: { map: { value: tex }, col: { value: c }, t: tU }, vertexShader: discVS, fragmentShader: discFS, side: T.DoubleSide, fog: false }));
    disc.position.set(0, 3.05, 0); z.add(disc);
    var ring = new T.Mesh(new T.TorusGeometry(2.62, 0.3, 14, 64), GL(c.getHex())); ring.position.set(0, 3.05, 0); z.add(ring);
    var rg = glow(z, c.getHex(), 9, 0, 3.05, -0.3, 0.45);
    C(z, 0.55, 0.5, M(0x3a3370, 0x0c0a24), -2.75, 0, 0); C(z, 0.55, 0.5, M(0x3a3370, 0x0c0a24), 2.75, 0, 0);
    var c1 = mesh(z, G.oct, GL(c.getHex()), -3.9, 2.2, 0.6, 0.32, 0.5, 0.32), c2 = mesh(z, G.oct, GL(c.getHex()), 3.9, 2.2, 0.6, 0.32, 0.5, 0.32);
    glow(z, c.getHex(), 2.2, -3.9, 2.2, 0.6, 0.8); glow(z, c.getHex(), 2.2, 3.9, 2.2, 0.6, 0.8);
    col(z, -2.75, 0, 0.75); col(z, 2.75, 0, 0.75);
    var L = new T.PointLight(c.getHex(), 1.5, 16, 1.5); L.position.set(0, 3, 2.2); z.add(L);
    // sign
    var sign = canvasTex(1024, 256, function (x, w, h) {
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + (g.name.length > 14 ? 96 : 112) + 'px ' + FONT;
      x.shadowColor = g.col; x.shadowBlur = 30; x.fillStyle = '#ffffff'; x.fillText(g.name, w / 2, h * 0.42);
      x.shadowBlur = 0; x.font = '700 40px ' + FONT; x.fillStyle = g.col; x.fillText((g.soon ? 'COMING SOON  \u00b7  ' : '') + g.genre.toUpperCase(), w / 2, h * 0.84);
    });
    var sg = new T.Mesh(new T.PlaneGeometry(7.2, 1.8), new T.MeshBasicMaterial({ map: sign, transparent: true, depthWrite: false, fog: false })); sg.position.set(0, 6.7, 0.1); z.add(sg);
    anims.push(function (t) { ring.rotation.z = t * 0.3; c1.rotation.y = t; c2.rotation.y = -t; c1.position.y = 2.2 + Math.sin(t * 1.5 + i) * 0.2; c2.position.y = 2.2 + Math.cos(t * 1.5 + i) * 0.2; rg.material.opacity = 0.35 + Math.sin(t * 2 + i) * 0.1; });
    var setPic = function (cv) { tex.image = cv; tex.needsUpdate = true; g.pic = cv; }; poster(g, setPic); REDRAW.push(function () { poster(g, setPic); });
    var zone = { g: g, grp: z, a: a, rot: rot, x: z.position.x, z: z.position.z };
    THEMES[g.theme](z, c, g, zone);
    ZONES.push(zone);
    return zone;
  }

  // world-space positions in a zone's own layout (portal at 0,0; the plaza is toward +z)
  function zw(zone, lx, lz) { var v = new T.Vector3(lx, 0, lz); zone.grp.localToWorld(v); return v; }

  var winTex = canvasTex(64, 128, function (x, w, h) { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); for (var yy = 0; yy < 16; yy++) for (var xx = 0; xx < 4; xx++) { var on = Math.random(); x.fillStyle = on < 0.45 ? '#ffd58a' : on < 0.6 ? '#8fe8ff' : '#111'; x.fillRect(4 + xx * 15, 4 + yy * 8, 9, 5); } });
  winTex.wrapS = winTex.wrapT = T.RepeatWrapping;
  function flicker(m, base, amt, speed, seed) { anims.push(function (t) { var f = Math.sin(t * speed + seed) * Math.sin(t * speed * 2.7 + seed * 3); m.opacity = base + (f > 0.55 ? -amt : f * amt * 0.2); }); }
  function textPlane(par, txt, col, w, h, x, y, z, ry, font, bg) {
    var t = canvasTex(1024, Math.round(1024 * h / w), function (c, W, H) { if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); } c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font || ('900 ' + Math.round(H * 0.62) + 'px ' + FONT); c.shadowColor = col; c.shadowBlur = 34; c.fillStyle = '#fff'; c.fillText(txt, W / 2, H / 2); c.shadowBlur = 14; c.fillStyle = col; c.globalAlpha = 0.55; c.fillText(txt, W / 2, H / 2); });
    var m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide });
    var p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, z); if (ry) p.rotation.y = ry; par.add(p); return m;
  }
  function particles(par, n, area, col, size, rise, yMax) {
    var p = new Float32Array(n * 3), ph = new Float32Array(n);
    for (var i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * area[0] + area[3]; p[i * 3 + 1] = Math.random() * (yMax || 3); p[i * 3 + 2] = (Math.random() - 0.5) * area[1] + area[2]; ph[i] = Math.random() * 100; }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('ph', new T.BufferAttribute(ph, 1));
    var m = new T.ShaderMaterial({
      uniforms: { t: tU, col: { value: new T.Color(col) }, sz: { value: size * (touch ? 1.2 : 1) * R.getPixelRatio() }, rise: { value: rise || 0 }, ym: { value: yMax || 3 } },
      vertexShader: 'uniform float t,sz,rise,ym;attribute float ph;varying float al;void main(){vec3 q=position;' +
        'if(rise>0.){q.y=mod(q.y+t*rise+ph,ym);q.x+=sin(t+ph)*.3;al=1.-q.y/ym;}else{q+=vec3(sin(t*.5+ph)*1.6,sin(t*.9+ph*2.)*.5,cos(t*.4+ph)*1.6);al=.55+.45*sin(t*2.+ph*5.);}' +
        'vec4 mv=modelViewMatrix*vec4(q,1.);gl_PointSize=sz*(34./-mv.z);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform vec3 col;varying float al;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(col,al*smoothstep(.5,0.,d));}',
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false
    });
    var pts = new T.Points(g, m); pts.frustumCulled = false; par.add(pts); return pts;
  }

  var THEMES = {
    swamp: function (z, c) {
      flat(z, new T.CircleGeometry(11, 40), M(0x1a2a16, 0x060c04), 0, 0.04, -7);
      [[-5, -5, 1.6], [4, -9, 2.2], [6, -3, 1.2], [-3, -11, 1.4]].forEach(function (p) { flat(z, new T.CircleGeometry(p[2], 24), GL(0x7dff3d, 0.35), p[0], 0.06, p[1]); });
      // giant bug statue
      var b = new T.Group(); b.position.set(0, 0, -10); z.add(b);
      var shell = M(0x24301a, 0x0b1406), dk = M(0x131a0e);
      mesh(b, G.sph, shell, 0, 2.2, -0.8, 2.3, 1.5, 3.2); mesh(b, G.sph, shell, 0, 2.4, 2.4, 1.3, 1.1, 1.2);
      mesh(b, G.sph, GL(0xc6ff3d), -0.55, 2.7, 3.35, 0.28); mesh(b, G.sph, GL(0xc6ff3d), 0.55, 2.7, 3.35, 0.28);
      glow(b, 0xc6ff3d, 2, -0.55, 2.7, 3.5, 0.9); glow(b, 0xc6ff3d, 2, 0.55, 2.7, 3.5, 0.9);
      for (var s = -1; s <= 1; s += 2) for (var k = 0; k < 3; k++) { var leg = mesh(b, G.box, dk, s * 2.6, 1.1, -1.6 + k * 1.6, 2.6, 0.22, 0.22); leg.rotation.z = s * -0.7; leg.rotation.y = s * (k - 1) * 0.4; }
      var an1 = mesh(b, G.box, dk, -0.5, 3.6, 3.2, 0.08, 1.6, 0.08); an1.rotation.x = 0.6; an1.rotation.z = 0.3; var an2 = mesh(b, G.box, dk, 0.5, 3.6, 3.2, 0.08, 1.6, 0.08); an2.rotation.x = 0.6; an2.rotation.z = -0.3;
      col(z, 0, -10.5, 3.4); col(z, 0, -7.6, 1.6);
      // glowing mushrooms
      [[-7, -4], [-8.5, -8], [7.5, -6], [8, -11], [-6, -12], [5, -1.5], [-9, -1]].forEach(function (p, i) {
        var h = 0.8 + (i % 3) * 0.5; C(z, 0.12, h, M(0xdcd6c0), p[0], 0, p[1]); var cap = mesh(z, G.sph, GL(i % 2 ? 0x5dfff0 : 0xc6ff3d), p[0], h, p[1], 0.55 + h * 0.2, 0.3, 0.55 + h * 0.2); glow(z, i % 2 ? 0x5dfff0 : 0xc6ff3d, 2.4, p[0], h + 0.1, p[1], 0.6);
      });
      particles(z, 40, [20, 14, -7, 0], 0xc6ff3d, 6, 0, 3);
    },
    bridge: function (z) {
      var lava = new T.MeshBasicMaterial({ color: 0xff5a14, fog: false });
      var lv = flat(z, new T.PlaneGeometry(26, 4.2), lava, 0, 0.04, -7.5);
      anims.push(function (t) { lava.color.setRGB(1, 0.3 + Math.sin(t * 2) * 0.06, 0.07); });
      flat(z, new T.PlaneGeometry(26, 0.5), GL(0xffc13d, 0.8), 0, 0.05, -5.3); flat(z, new T.PlaneGeometry(26, 0.5), GL(0xffc13d, 0.8), 0, 0.05, -9.7);
      var st = M(0x4a3a48, 0x120a10);
      B(z, 3.4, 0.5, 9, st, 0, 0.35, -7.5); B(z, 0.3, 0.8, 9, st, -1.7, 0.85, -7.5); B(z, 0.3, 0.8, 9, st, 1.7, 0.85, -7.5);
      for (var s = -1; s <= 1; s += 2) { B(z, 1, 1.2, 1, st, s * 2.1, 0, -3.4); B(z, 1, 1.2, 1, st, s * 2.1, 0, -11.6); glow(z, 0xffa13d, 3, s * 2.1, 1.7, -3.4, 0.9); glow(z, 0xffa13d, 3, s * 2.1, 1.7, -11.6, 0.9); col(z, s * 2.1, -3.4, 0.8); col(z, s * 2.1, -11.6, 0.8); }
      // gate beyond the bridge
      var dk = M(0x2a1e2a, 0x0a0608);
      C(z, 1.4, 7, dk, -4, 0, -14); C(z, 1.4, 7, dk, 4, 0, -14); mesh(z, G.cone, M(0x5a1a10, 0x200604), -4, 7.8, -14, 1.7, 1.8, 1.7); mesh(z, G.cone, M(0x5a1a10, 0x200604), 4, 7.8, -14, 1.7, 1.8, 1.7);
      B(z, 7, 1.6, 1.2, dk, 0, 5, -14); textPlane(z, '\u2666', '#ff7a2e', 1.6, 1.6, 0, 5.8, -13.3);
      col(z, -4, -14, 1.6); col(z, 4, -14, 1.6);
      // a dragon's wing shapes over the gate
      var wing = new T.MeshBasicMaterial({ color: 0x2a0a08, side: T.DoubleSide, fog: true });
      for (var w = -1; w <= 1; w += 2) { var sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(w * 5, 3); sh.lineTo(w * 4, 1.2); sh.lineTo(w * 6, 1.6); sh.lineTo(w * 3.6, -0.4); sh.lineTo(w * 4.6, -0.8); sh.lineTo(w * 1.2, -1); var wm = new T.Mesh(new T.ShapeGeometry(sh), wing); wm.position.set(0, 9.2, -15); z.add(wm); }
      particles(z, 70, [24, 5, -7.5, 0], 0xffa03d, 7, 0.8, 5);
      if (!touch) { var fl = new T.PointLight(0xff6a1a, 1.6, 16, 1.5); fl.position.set(0, 1.5, -7.5); z.add(fl); }
    },
    castle: function (z) {
      flat(z, new T.CircleGeometry(12, 40), M(0x141018, 0x050308), 0, 0.04, -7);
      var st = M(0x2a2433, 0x07050c), roof = M(0x2b1840, 0x0a0414), win = GL(0x7dff8a, 0.9);
      B(z, 9, 7, 6, st, 0, 0, -12); C(z, 1.6, 11, st, -5, 0, -11); C(z, 1.6, 11, st, 5, 0, -11); C(z, 1.2, 14, st, 0, 0, -14.5);
      mesh(z, G.cone, roof, -5, 12.2, -11, 2.1, 2.6, 2.1); mesh(z, G.cone, roof, 5, 12.2, -11, 2.1, 2.6, 2.1); mesh(z, G.cone, roof, 0, 15.5, -14.5, 1.6, 3, 1.6);
      for (var i = -3; i <= 3; i += 2) { var w = mesh(z, G.box, win, i, 4.2, -8.95, 0.55, 0.9, 0.05); }
      var wf = mesh(z, G.box, win, -5, 8, -9.35, 0.5, 0.9, 0.05), wf2 = mesh(z, G.box, win, 5, 8, -9.35, 0.5, 0.9, 0.05);
      flicker(win, 0.85, 0.7, 1.7, 1);
      B(z, 2.2, 3, 0.2, M(0x120c10), 0, 0, -8.95);
      col(z, -3, -12, 3.4); col(z, 3, -12, 3.4); col(z, -5, -11, 1.9); col(z, 5, -11, 1.9);
      // dead trees and graves
      var bk = M(0x0d0a10);
      [[-9, -4], [8.5, -5], [-8, -10], [9, -12]].forEach(function (p, k) { C(z, 0.25, 4.5, bk, p[0], 0, p[1]); for (var j = 0; j < 3; j++) { var br = mesh(z, G.box, bk, p[0] + (j - 1) * 0.5, 2.8 + j * 0.6, p[1], 1.8, 0.14, 0.14); br.rotation.z = (j - 1) * 0.8 + 0.3; br.rotation.y = k; } col(z, p[0], p[1], 0.5); });
      [[-5, -2], [-3, -4.5], [4, -2.5], [6, -4], [-6.5, -6]].forEach(function (p, k) { B(z, 0.9, 1.2, 0.25, M(0x4a4456), p[0], 0, p[1], (k - 2) * 0.15); mesh(z, G.cyl, M(0x4a4456), p[0], 1.2, p[1], 0.45, 0.25, 0.45, (k - 2) * 0.15, Math.PI / 2); });
      particles(z, 30, [22, 14, -7, 0], 0x7dff8a, 5, 0, 2);
      if (!touch) { var gl = new T.PointLight(0x7dff8a, 1, 14, 1.6); gl.position.set(0, 3, -7); z.add(gl); }
    },
    motel: function (z) {
      flat(z, new T.PlaneGeometry(24, 12), M(0x1c1a22, 0x060508), 0, 0.04, -7);
      for (var p = -2; p <= 2; p++) flat(z, new T.PlaneGeometry(0.15, 4), GL(0xeeeeee, 0.5), p * 3.4, 0.05, -5);
      var wall = M(0x5a4640, 0x140c0a), trim = M(0x2a1a18);
      B(z, 18, 3.6, 4.6, wall, 0, 0, -11); B(z, 19, 0.35, 6.2, trim, 0, 3.6, -10.4);
      var lit = new T.MeshBasicMaterial({ color: 0xffd58a, transparent: true, opacity: 1, fog: true });
      for (var d = 0; d < 6; d++) { var dx = -7.5 + d * 3; B(z, 1.1, 2.3, 0.1, M(d === 2 ? 0x6a1020 : 0x3a2a28), dx, 0, -8.65); mesh(z, G.box, d % 2 ? lit : GL(0x2a2030), dx + 1.2, 1.7, -8.65, 0.9, 0.8, 0.05); textPlane(z, String(14 + d), '#ffd58a', 0.6, 0.3, dx, 2.55, -8.58); }
      flicker(lit, 1, 0.8, 2.3, 4);
      col(z, -6, -11, 3); col(z, 0, -11, 3); col(z, 6, -11, 3);
      // neon sign on a pole
      C(z, 0.18, 7.5, M(0x222222), 7.5, 0, -6.5); col(z, 7.5, -6.5, 0.4);
      B(z, 4.4, 2, 0.35, M(0x140a0e), 7.5, 7, -6.5);
      var neon = textPlane(z, 'MOTEL 17', '#ff3355', 4.2, 1.2, 7.5, 8.2, -6.3);
      var vac = textPlane(z, 'VACANCY', '#ff9b3d', 3.2, 0.6, 7.5, 7.3, -6.3);
      flicker(neon, 1, 0.85, 3.1, 2); flicker(vac, 1, 0.9, 1.3, 7);
      if (!touch) { var nl = new T.PointLight(0xff3355, 1.4, 14, 1.6); nl.position.set(7.5, 7, -4.5); z.add(nl); }
      // old car and a vending machine
      var car = M(0x3a5a6a, 0x0a1418); B(z, 4.2, 1, 1.9, car, -5, 0.35, -4.5); B(z, 2.3, 0.8, 1.7, car, -5.3, 1.35, -4.5);
      [[-6.4, -3.6], [-3.6, -3.6], [-6.4, -5.4], [-3.6, -5.4]].forEach(function (w) { mesh(z, G.cyl, M(0x111111), w[0], 0.4, w[1], 0.4, 0.3, 0.4, 0, Math.PI / 2); });
      col(z, -6.2, -4.5, 1.3); col(z, -3.8, -4.5, 1.3);
      B(z, 1, 2, 0.8, M(0x2a3a8a, 0x0a1a6a), 9.6, 0, -8.6); mesh(z, G.box, GL(0x9fd8ff), 9.6, 1.3, -8.19, 0.7, 1, 0.02); col(z, 9.6, -8.6, 0.8);
    },
    city: function (z) {
      flat(z, new T.PlaneGeometry(26, 14), M(0x191830, 0x07061a), 0, 0.04, -7);
      flat(z, new T.PlaneGeometry(26, 0.2), GL(0xff4fd8, 0.7), 0, 0.05, -3.2);
      var bm = new T.MeshLambertMaterial({ color: 0x141230, emissive: 0xffffff, emissiveMap: winTex });
      [[-9, -10, 3.2, 12], [-5.2, -13, 3.6, 18], [-1.2, -14.5, 3, 14], [5, -13, 3.8, 20], [9, -10, 3, 11], [1.6, -11, 2.2, 8], [-8.5, -15, 3, 9]].forEach(function (b) {
        var m = B(z, b[2], b[3], b[2], bm, b[0], 0, b[1]); col(z, b[0], b[1], b[2] * 0.75);
        mesh(z, G.box, GL(0xff4fd8, 0.9), b[0], b[3] + 0.05, b[1], b[2] + 0.1, 0.12, b[2] + 0.1);
      });
      // tall tower
      var tw = M(0xcfd2e8, 0x2a2a44); C(z, 0.6, 30, tw, 9.5, 0, -16); mesh(z, G.sph, M(0xcfd2e8, 0x3a3a5a), 9.5, 21, -16, 1.8, 1, 1.8);
      mesh(z, G.box, GL(0xff4fd8), 9.5, 21, -16, 3.7, 0.2, 3.7); mesh(z, G.cyl, GL(0xffffff), 9.5, 31, -16, 0.12, 3, 0.12); glow(z, 0xff3355, 2.6, 9.5, 32.6, -16, 1);
      col(z, 9.5, -16, 1);
      textPlane(z, 'LAKEPORT', '#ff4fd8', 6, 1.4, -5.2, 12, -10.75);
      // a sports car
      var car = M(0xff2a5a, 0x3a0614); B(z, 4.2, 0.8, 1.9, car, 5.5, 0.35, -4.8); B(z, 2, 0.6, 1.7, car, 5.2, 1.15, -4.8);
      mesh(z, G.box, GL(0xfff6c8), 7.62, 0.8, -4.2, 0.05, 0.2, 0.4); mesh(z, G.box, GL(0xfff6c8), 7.62, 0.8, -5.4, 0.05, 0.2, 0.4);
      [[4.2, -3.9], [6.8, -3.9], [4.2, -5.7], [6.8, -5.7]].forEach(function (w) { mesh(z, G.cyl, M(0x111111), w[0], 0.4, w[1], 0.4, 0.3, 0.4, 0, Math.PI / 2); });
      col(z, 4.4, -4.8, 1.3); col(z, 6.6, -4.8, 1.3);
    },
    bus: function (z) {
      flat(z, new T.PlaneGeometry(28, 7), M(0x232230, 0x07070c), 0, 0.045, -7);
      for (var i = -6; i <= 6; i++) flat(z, new T.PlaneGeometry(1.2, 0.18), GL(0xffd23d, 0.9), i * 2.2, 0.055, -7);
      flat(z, new T.PlaneGeometry(28, 0.15), GL(0xffffff, 0.6), 0, 0.055, -3.6); flat(z, new T.PlaneGeometry(28, 0.15), GL(0xffffff, 0.6), 0, 0.055, -10.4);
      // the bus
      var bus = new T.Group(); bus.position.set(-3, 0, -8.5); z.add(bus);
      var yel = M(0xffc21d, 0x3a2800);
      B(bus, 10, 2.6, 2.6, yel, 0, 0.5, 0); B(bus, 10.05, 0.9, 2.65, new T.MeshLambertMaterial({ color: 0x0c1830, emissive: 0x16345a }), 0, 1.7, 0);
      B(bus, 10.1, 0.18, 2.7, M(0xffffff, 0x222222), 0, 1.3, 0);
      textPlane(bus, 'NEXT STOP', '#ffd23d', 2.4, 0.5, 5.06, 2.85, 0, Math.PI / 2, null, '#111');
      mesh(bus, G.box, GL(0xfff6c8), 5.02, 0.9, 0.9, 0.05, 0.35, 0.45); mesh(bus, G.box, GL(0xfff6c8), 5.02, 0.9, -0.9, 0.05, 0.35, 0.45);
      glow(bus, 0xfff0b0, 2, 5.3, 0.9, 0.9, 0.7); glow(bus, 0xfff0b0, 2, 5.3, 0.9, -0.9, 0.7);
      [[-3.2, 1.3], [3.2, 1.3], [-3.2, -1.3], [3.2, -1.3]].forEach(function (w) { mesh(bus, G.cyl, M(0x111111), w[0], 0.55, w[1], 0.55, 0.4, 0.55, 0, Math.PI / 2); });
      [-4, -2, 0, 2, 4].forEach(function (bx) { col(z, -3 + bx, -8.5, 1.6); });
      // stop shelter
      var sh = new T.Group(); sh.position.set(6.5, 0, -2); z.add(sh);
      B(sh, 4, 0.2, 1.8, M(0x3a3a4a), 0, 2.6, 0); C(sh, 0.08, 2.6, M(0x8a8aa0), -1.9, 0, -0.8); C(sh, 0.08, 2.6, M(0x8a8aa0), 1.9, 0, -0.8);
      B(sh, 4, 2.2, 0.05, new T.MeshLambertMaterial({ color: 0x9fd8ff, emissive: 0x1a3a5a, transparent: true, opacity: 0.35 }), 0, 0.4, -0.85);
      B(sh, 3, 0.15, 0.6, M(0x6a5a40), 0, 0.5, -0.4);
      mesh(sh, G.box, GL(0xffffff, 0.9), 0, 2.2, -0.8, 1.8, 0.02, 0.02);
      col(z, 5.2, -2.6, 0.9); col(z, 7.8, -2.6, 0.9);
      C(z, 0.07, 3, M(0x9a9ab0), 3.8, 0, -1.4); mesh(z, G.cyl, GL(0xffd23d), 3.8, 3.2, -1.4, 0.45, 0.06, 0.45, 0, Math.PI / 2); col(z, 3.8, -1.4, 0.3);
    },
    tennis: function (z) {
      var court = new T.Group(); court.position.set(0, 0, -9); court.rotation.y = Math.PI / 2; z.add(court);
      flat(court, new T.PlaneGeometry(20, 11), M(0x1e7a4a, 0x062414), 0, 0.045, 0);
      flat(court, new T.PlaneGeometry(16, 8), M(0x1f5fb8, 0x061a40), 0, 0.05, 0);
      var ln = GL(0xffffff, 0.95);
      [[0, 3.95, 16, 0.1], [0, -3.95, 16, 0.1], [0, 3, 16, 0.08], [0, -3, 16, 0.08], [7.95, 0, 0.1, 8], [-7.95, 0, 0.1, 8], [4.5, 0, 0.08, 6], [-4.5, 0, 0.08, 6], [2.25, 0, 9, 0.08]].forEach(function (l, k) {
        var pl = flat(court, new T.PlaneGeometry(l[2], l[3]), ln, k === 8 ? 0 : l[0], 0.06, k === 8 ? 0 : l[1]); if (k === 8) pl.scale.set(1, 1, 1);
      });
      B(court, 0.06, 1, 8.6, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }), 0, 0, 0); B(court, 0.1, 0.1, 8.6, GL(0xffffff), 0, 1, 0);
      C(court, 0.08, 1.1, M(0x888888), 0, 0, 4.3); C(court, 0.08, 1.1, M(0x888888), 0, 0, -4.3);
      col(z, -4.3, -9, 0.3); col(z, 4.3, -9, 0.3);
      // giant glowing ball
      var ball = new T.Group(); ball.position.set(0, 6, -9); z.add(ball);
      mesh(ball, G.sph, GL(0xd8ff3d), 0, 0, 0, 1.3); var seam = new T.Mesh(new T.TorusGeometry(1.31, 0.06, 8, 48), GL(0xffffff)); seam.rotation.x = 0.9; ball.add(seam);
      glow(ball, 0xd8ff3d, 6, 0, 0, 0, 0.5);
      anims.push(function (t) { ball.rotation.y = t * 0.8; ball.rotation.x = t * 0.5; ball.position.y = 6 + Math.abs(Math.sin(t * 1.4)) * 1.5; });
      for (var k = 0; k < 7; k++) mesh(z, G.sph, GL(0xd8ff3d), -8 + Math.random() * 16, 0.13, -3 - Math.random() * 12, 0.13);
      // light towers
      [-10, 10].forEach(function (x) { C(z, 0.15, 8, M(0x777790), x, 0, -9); B(z, 1.6, 0.8, 0.4, M(0x333344), x, 8, -9); glow(z, 0xdff6ff, 5, x, 8.4, -8.6, 0.8); col(z, x, -9, 0.4); });
      if (!touch) { var cl = new T.PointLight(0x9fe8ff, 1.2, 18, 1.5); cl.position.set(0, 6, -9); z.add(cl); }
    },
    grocery: function (z) {
      var store = new T.Group(); store.position.set(0, 0, -11); z.add(store);
      B(store, 13, 5, 6, M(0xeef4ea, 0x1a221a), 0, 0, 0); B(store, 13.4, 1.1, 6.4, M(0x1e8a4a, 0x0a3a1c), 0, 5, 0);
      textPlane(store, 'FRESH OUT', '#3ee07a', 7, 1, 0, 5.55, 3.25, 0, null, '#0f4a26');
      B(store, 9, 3, 0.05, new T.MeshBasicMaterial({ color: 0xfff2c8 }), 0, 0.7, 3.02);
      for (var s = 0; s < 5; s++) B(store, 0.12, 3, 0.08, M(0x1e8a4a), -4.5 + s * 2.25, 0.7, 3.05);
      // awning stripes
      for (var a = 0; a < 10; a++) { var aw = mesh(store, G.box, M(a % 2 ? 0xffffff : 0x2cc064, a % 2 ? 0x222222 : 0x0a3a1c), -5.85 + a * 1.3, 4.1, 3.8, 1.3, 0.1, 1.6); aw.rotation.x = 0.35; }
      col(z, -4, -11, 3.6); col(z, 0, -11, 3.6); col(z, 4, -11, 3.6);
      // produce stands
      var fruit = [0xff3b3b, 0xff9b2e, 0xffe03d, 0x6ad64a];
      [[-7, -4.5], [-4.2, -5], [4.2, -5], [7, -4.5]].forEach(function (p, k) {
        B(z, 2.2, 0.9, 1.3, M(0x8a5a30, 0x1a0c04), p[0], 0, p[1]);
        for (var f = 0; f < 8; f++) mesh(z, G.sph, M(fruit[k], new T.Color(fruit[k]).multiplyScalar(0.25).getHex()), p[0] - 0.75 + (f % 4) * 0.5, 1.05, p[1] - 0.25 + (f / 4 | 0) * 0.5, 0.24);
        col(z, p[0], p[1], 1.3);
      });
      // a cart
      var cart = new T.Group(); cart.position.set(2.5, 0, -3); cart.rotation.y = 0.5; z.add(cart);
      B(cart, 1.4, 0.8, 0.9, new T.MeshLambertMaterial({ color: 0xbfc8d8, emissive: 0x20242c, transparent: true, opacity: 0.7 }), 0, 0.5, 0);
      [[-0.55, 0.35], [0.55, 0.35], [-0.55, -0.35], [0.55, -0.35]].forEach(function (w) { mesh(cart, G.sph, M(0x222222), w[0], 0.15, w[1], 0.12); });
      col(z, 2.5, -3, 0.8);
    },
    cafe: function (z) {
      var cafe = new T.Group(); cafe.position.set(0, 0, -11); z.add(cafe);
      B(cafe, 10, 4.4, 6, M(0xffe3d3, 0x2a1a16), 0, 0, 0);
      mesh(cafe, G.pyr, M(0xff8fb1, 0x3a1020), 0, 5.6, 0, 7.6, 2.6, 4.8, Math.PI / 4);
      B(cafe, 2, 1.4, 1.4, M(0xffffff, 0x222222), 3, 5.2, -1); // chimney-ish
      var warm = new T.MeshBasicMaterial({ color: 0xffd9a0 });
      B(cafe, 2.6, 1.8, 0.05, warm, -3, 1.2, 3.02); B(cafe, 2.6, 1.8, 0.05, warm, 3, 1.2, 3.02); B(cafe, 1.6, 2.6, 0.06, M(0xa0506a, 0x2a0a14), 0, 0, 3.03);
      for (var a = 0; a < 8; a++) { var aw = mesh(cafe, G.box, M(a % 2 ? 0xffffff : 0xff8fb1, a % 2 ? 0x2a2a2a : 0x3a1020), -4.55 + a * 1.3, 3.5, 3.7, 1.3, 0.1, 1.4); aw.rotation.x = 0.4; }
      textPlane(cafe, 'Mochi\u2019s', '#ff8fb1', 4.4, 1, 0, 4.7, 3.1, 0, '700 120px Pacifico, ' + FONT);
      col(z, -3, -11, 3.5); col(z, 3, -11, 3.5);
      // tables out front
      [[-5.2, -4], [5.2, -4], [-7, -7.5], [7, -7.5]].forEach(function (p, k) {
        C(z, 0.9, 0.08, M(0xffffff, 0x2a2a2a), p[0], 0.9, p[1]); C(z, 0.1, 0.9, M(0x5a3a4a), p[0], 0, p[1]);
        mesh(z, G.cyl, GL(k % 2 ? 0xff8fb1 : 0xfff2c8), p[0], 1.1, p[1], 0.12, 0.2, 0.12); glow(z, 0xffc8a0, 1.6, p[0], 1.3, p[1], 0.7);
        C(z, 0.35, 0.5, M(0xff8fb1, 0x2a0a14), p[0] + 1.2, 0, p[1]); C(z, 0.35, 0.5, M(0xff8fb1, 0x2a0a14), p[0] - 1.2, 0, p[1]);
        col(z, p[0], p[1], 1.6);
      });
      // string lights
      for (var b = 0; b < 12; b++) { var bx = -6 + b * 1.1, by = 3.4 - Math.sin(b / 11 * Math.PI) * 0.6; mesh(z, G.sph, GL(b % 3 ? 0xfff2c8 : 0xff8fb1), bx, by, -6.6, 0.1); }
      if (!touch) { var wl = new T.PointLight(0xffb48a, 1.2, 14, 1.5); wl.position.set(0, 2.5, -6); z.add(wl); }
    },
    willow: function (z) {
      flat(z, new T.CircleGeometry(11, 40), M(0x1e2a40, 0x060a14), 0, 0.04, -8);
      flat(z, new T.CircleGeometry(3.4, 32), new T.MeshLambertMaterial({ color: 0x2a5aa0, emissive: 0x1a3a7a }), 6, 0.06, -5);
      var tr = new T.Group(); tr.position.set(-1.5, 0, -10); z.add(tr);
      C(tr, 0.9, 6, M(0x4a3428, 0x0a0604), 0, 0, 0); col(z, -1.5, -10, 1.3);
      var leaf = M(0x5a8a6a, 0x1a2a3a), leaf2 = M(0x7aa07a, 0x2a2a4a);
      mesh(tr, G.sph, leaf, 0, 6.8, 0, 4.2, 2.2, 4.2);
      for (var s = 0; s < 22; s++) { var ang = s / 22 * Math.PI * 2, rr = 3 + (s % 3) * 0.6, h = 3 + (s % 4) * 0.5; var st = mesh(tr, G.cone, s % 2 ? leaf : leaf2, Math.cos(ang) * rr, 6.4 - h / 2, Math.sin(ang) * rr, 0.55, h, 0.55); st.rotation.x = Math.PI; }
      // floating letter tiles
      var letters = 'WORDS';
      for (var i = 0; i < letters.length; i++) {
        (function (i) {
          var tex = canvasTex(128, 128, function (x, w, h) { x.fillStyle = '#fff3d6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b79cff'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = '#2b2560'; x.font = '800 84px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(letters[i], w / 2, h / 2 + 4); });
          var t = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide })); var bx = -4 + i * 2, bz = -4 - (i % 2) * 1.2;
          t.position.set(bx, 2, bz); z.add(t); glow(z, 0xb79cff, 2.2, bx, 2, bz - 0.2, 0.4);
          anims.push(function (tt) { t.position.y = 2.2 + Math.sin(tt * 1.3 + i) * 0.35; t.rotation.y = Math.sin(tt * 0.7 + i) * 0.6; });
        })(i);
      }
      // the wren, a little round bird on a branch
      var bird = new T.Group(); bird.position.set(2.2, 4.4, -8.4); z.add(bird);
      mesh(bird, G.sph, M(0xa07050, 0x2a140a), 0, 0, 0, 0.4, 0.34, 0.45); mesh(bird, G.sph, M(0xa07050, 0x2a140a), 0, 0.28, 0.3, 0.24); mesh(bird, G.cone, M(0xffc04a), 0, 0.28, 0.58, 0.06, 0.16, 0.06, 0, Math.PI / 2);
      var tail = mesh(bird, G.box, M(0x7a5038), 0, 0.25, -0.45, 0.14, 0.35, 0.06); tail.rotation.x = -0.6;
      var br = mesh(z, G.box, M(0x4a3428), 1.2, 4.05, -8.6, 2.8, 0.15, 0.15); br.rotation.z = -0.25;
      anims.push(function (t) { bird.rotation.y = Math.sin(t * 0.8) * 0.5; bird.position.y = 4.4 + Math.max(0, Math.sin(t * 2.3)) * 0.08; });
      particles(z, 50, [20, 14, -8, 0], 0xb79cff, 6, 0, 4);
    }
  };

  // ---------- trees and fireflies ----------
  function trees() {
    var n = 0, spots = [], tries = 0;
    while (spots.length < 150 && tries++ < 4000) {
      var r = 18 + Math.random() * 72, ang = Math.random() * Math.PI * 2, x = Math.sin(ang) * r, z = Math.cos(ang) * r, ok = true;
      for (var i = 0; i < ZONES.length && ok; i++) {
        var Z = ZONES[i], d = Math.hypot(x - zw(Z, 0, -6).x, z - zw(Z, 0, -6).z); if (d < 17) ok = false;
        var da = Math.abs(((ang - Z.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (r < PR + 4 && da * r < 5.5) ok = false;
      }
      for (var j = 0; j < spots.length && ok; j++) if (Math.hypot(spots[j][0] - x, spots[j][1] - z) < 3.2) ok = false;
      if (ok) spots.push([x, z, 0.8 + Math.random() * 0.9]);
    }
    var trunk = new T.InstancedMesh(G.cyl, M(0x3a2a30, 0x0a0608), spots.length), top1 = new T.InstancedMesh(G.cone, M(0x1c4a44, 0x06201c), spots.length), top2 = new T.InstancedMesh(G.cone, M(0x2a6250, 0x0a2a22), spots.length);
    var m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3();
    spots.forEach(function (sp, i) {
      var k = sp[2]; q.setFromAxisAngle(new T.Vector3(0, 1, 0), Math.random() * 6);
      m4.compose(p.set(sp[0], 0.8 * k, sp[1]), q, s.set(0.22 * k, 1.6 * k, 0.22 * k)); trunk.setMatrixAt(i, m4);
      m4.compose(p.set(sp[0], 2.9 * k, sp[1]), q, s.set(1.7 * k, 3 * k, 1.7 * k)); top1.setMatrixAt(i, m4);
      m4.compose(p.set(sp[0], 4.5 * k, sp[1]), q, s.set(1.2 * k, 2.3 * k, 1.2 * k)); top2.setMatrixAt(i, m4);
      COLL.push({ x: sp[0], z: sp[1], r: 0.45 * k + 0.2 });
    });
    scene.add(trunk, top1, top2);
    particles(scene, touch ? 160 : 260, [180, 180, 0, 0], 0xe6ff7a, 5, 0, 4);
  }

  // ---------- the player's Mite ----------
  var me = new T.Group(); scene.add(me);
  var myCol = new T.Color(COLS[S.col] || COLS[0]);
  var body = new T.MeshLambertMaterial({ color: myCol.clone().multiplyScalar(0.75), emissive: myCol.clone().multiplyScalar(0.28) });
  var glowM = new T.MeshBasicMaterial({ color: myCol.clone() });
  var rig = new T.Group(); me.add(rig);
  var torso = mesh(rig, G.sph, body, 0, 0.62, 0, 0.56, 0.5, 0.56);
  mesh(rig, G.sph, M(0xffffff), -0.2, 0.78, 0.42, 0.17); mesh(rig, G.sph, M(0xffffff), 0.2, 0.78, 0.42, 0.17);
  mesh(rig, G.sph, GL(0x120f26), -0.2, 0.8, 0.56, 0.085); mesh(rig, G.sph, GL(0x120f26), 0.2, 0.8, 0.56, 0.085);
  mesh(rig, G.sph, GL(0xffffff), -0.17, 0.84, 0.62, 0.03); mesh(rig, G.sph, GL(0xffffff), 0.23, 0.84, 0.62, 0.03);
  var cheekM = new T.MeshBasicMaterial({ color: 0xff8fb1, transparent: true, opacity: 0.55 });
  mesh(rig, G.sph, cheekM, -0.36, 0.6, 0.38, 0.08, 0.05, 0.03); mesh(rig, G.sph, cheekM, 0.36, 0.6, 0.38, 0.08, 0.05, 0.03);
  var antL = new T.Group(), antR = new T.Group(); antL.position.set(-0.18, 1.02, 0.1); antR.position.set(0.18, 1.02, 0.1); rig.add(antL, antR);
  mesh(antL, G.cyl, M(0x221c40), 0, 0.22, 0, 0.025, 0.45, 0.025); mesh(antR, G.cyl, M(0x221c40), 0, 0.22, 0, 0.025, 0.45, 0.025);
  antL.rotation.z = 0.35; antR.rotation.z = -0.35; antL.rotation.x = antR.rotation.x = -0.2;
  mesh(antL, G.sph, glowM, 0, 0.47, 0, 0.08); mesh(antR, G.sph, glowM, 0, 0.47, 0, 0.08);
  var tailG = mesh(rig, G.sph, glowM, 0, 0.46, -0.5, 0.17);
  var myGlow = glow(rig, myCol.getHex(), 1.3, 0, 0.46, -0.6, 0.6);
  var footL = mesh(rig, G.sph, M(0x221c40), -0.22, 0.1, 0.05, 0.16, 0.1, 0.22), footR = mesh(rig, G.sph, M(0x221c40), 0.22, 0.1, 0.05, 0.16, 0.1, 0.22);
  var myLight = new T.PointLight(myCol.getHex(), 0.6, 6, 2); myLight.position.set(0, 1, -0.4); me.add(myLight);
  var shadow = flat(scene, new T.CircleGeometry(0.6, 24), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }), 0, 0.07, 0);
  var tagMat = new T.SpriteMaterial({ transparent: true, depthWrite: false, fog: false }), tag = new T.Sprite(tagMat); tag.position.set(0, 1.75, 0); me.add(tag);
  function setTag() {
    var nm = S.name || 'Player';
    var t = canvasTex(512, 128, function (x, w, h) { x.font = '800 60px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; var tw = Math.min(w - 8, x.measureText(nm).width + 50); x.fillStyle = 'rgba(18,15,38,.72)'; x.beginPath(); if (x.roundRect) x.roundRect((w - tw) / 2, 18, tw, 92, 46); else x.rect((w - tw) / 2, 18, tw, 92); x.fill(); x.fillStyle = '#fff'; x.fillText(nm, w / 2, h / 2 + 2); });
    if (tagMat.map) tagMat.map.dispose(); tagMat.map = t; tagMat.needsUpdate = true; tag.scale.set(1.7, 0.425, 1);
    $('meName').textContent = nm; document.documentElement.style.setProperty('--me', COLS[S.col] || COLS[0]);
  }
  function setCol(i) {
    S.col = i; var c = new T.Color(COLS[i]);
    body.color.copy(c).multiplyScalar(0.75); body.emissive.copy(c).multiplyScalar(0.28); glowM.color.copy(c); myGlow.material.color.copy(c); myLight.color.copy(c);
    document.documentElement.style.setProperty('--me', COLS[i]);
  }

  // ---------- build the world ----------
  GAMES.forEach(makeZone);
  trees(); // after the portals, so no tree stands on a path or in a game's area
  setCol(S.col | 0);
  var P = { x: S.x, y: 0, z: S.z, vy: 0, f: S.f || Math.PI, ground: true, spd: 0 };
  var camYaw = isFinite(S.cy) ? S.cy : 0, camPitch = 0.3, camDist = touch ? 8.6 : 8.2, lookT = 0;
  me.position.set(P.x, 0, P.z);

  // ---------- input ----------
  var keys = {}, mv = { x: 0, y: 0 }, stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 }, look = { id: null, x: 0, y: 0 }, wantJump = false, busy = false;
  addEventListener('keydown', function (e) {
    if (busy || e.target.tagName === 'INPUT') { if (e.key === 'Escape') closeAll(); return; }
    var k = e.key.toLowerCase(); keys[k] = true;
    if (k === ' ') { wantJump = true; e.preventDefault(); }
    if (k === 'e' || k === 'enter') { if (near) enter(near.g); }
    if (k === 'm' || k === 'tab') { e.preventDefault(); openMenu(); }
    if (k.indexOf('arrow') === 0) e.preventDefault();
  });
  addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });
  addEventListener('blur', function () { keys = {}; });
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  canvas.addEventListener('pointerdown', function (e) {
    if (busy) return; canvas.focus({ preventScroll: true }); ac();
    if (e.pointerType === 'touch') {
      if (e.clientX < window.innerWidth * 0.45 && stick.id === null) { stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.x = stick.y = 0; var s = $('stick'); s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.classList.add('on'); }
      else if (look.id === null) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; }
    } else { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; }
    try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
  });
  canvas.addEventListener('pointermove', function (e) {
    if (e.pointerId === stick.id) {
      var dx = e.clientX - stick.ox, dy = e.clientY - stick.oy, l = Math.hypot(dx, dy), m = 56; if (l > m) { dx *= m / l; dy *= m / l; }
      stick.x = dx / m; stick.y = -dy / m; $('stick').firstElementChild.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    } else if (e.pointerId === look.id) {
      var s = e.pointerType === 'touch' ? 0.0075 : 0.005;
      camYaw -= (e.clientX - look.x) * s; camPitch = Math.max(0.05, Math.min(1.15, camPitch + (e.clientY - look.y) * s * 0.7)); look.x = e.clientX; look.y = e.clientY; lookT = 1.5;
    }
  });
  function up(e) {
    if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; $('stick').classList.remove('on'); $('stick').firstElementChild.style.transform = ''; }
    if (e.pointerId === look.id) look.id = null;
  }
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', function (e) { camDist = Math.max(4, Math.min(13, camDist + e.deltaY * 0.01)); e.preventDefault(); }, { passive: false });
  if (touch) { document.body.classList.add('touch'); $('jump').hidden = false; }
  $('jump').addEventListener('pointerdown', function (e) { e.preventDefault(); wantJump = true; });

  // ---------- menus ----------
  function closeAll() { ['menu', 'prof'].forEach(function (id) { $(id).hidden = true; }); busy = false; if (!S.met) { S.met = 1; save(); } canvas.focus({ preventScroll: true }); }
  document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { sfx.click(); closeAll(); }); });
  ['menu', 'prof'].forEach(function (id) { $(id).addEventListener('pointerdown', function (e) { if (e.target === $(id)) closeAll(); }); });
  function gameNote(g) { return g.url ? 'Your progress is saved as you play.' : g.soon ? 'Coming soon to GlowMite Games.' : 'Test build. Only you can open it for now.'; }
  function openMenu() {
    sfx.click(); busy = true; keys = {};
    var ul = $('list'); ul.textContent = '';
    GAMES.forEach(function (g) {
      var li = document.createElement('li'); li.className = 'gc'; li.style.setProperty('--gc', g.col);
      var pic = document.createElement('div'); pic.className = 'pic';
      pic.style.backgroundImage = 'url(' + (g.img || (g.pic ? g.pic.toDataURL('image/jpeg', 0.8) : '')) + ')';
      if (!g.url) { var tg = document.createElement('span'); tg.className = 'tag'; tg.textContent = g.soon ? 'Coming soon' : 'Test build'; pic.append(tg); }
      var inn = document.createElement('div'); inn.className = 'in';
      var sm = document.createElement('small'); sm.textContent = g.genre; var h = document.createElement('h3'); h.textContent = g.name;
      var acts = document.createElement('div'); acts.className = 'acts';
      var pl = document.createElement('a'); pl.className = 'btn play b' + (g.soon ? ' dis' : ''); pl.textContent = g.soon ? 'Soon' : 'Play'; pl.href = g.href || '#';
      pl.setAttribute('aria-label', 'Play ' + g.name); pl.addEventListener('click', function (e) { e.preventDefault(); if (!g.soon) enter(g); });
      var go = document.createElement('button'); go.className = 'btn ghost'; go.textContent = 'Go there'; go.setAttribute('aria-label', 'Walk to the ' + g.name + ' portal');
      go.addEventListener('click', function () { teleport(g); closeAll(); sfx.blip(); });
      acts.append(pl, go); inn.append(sm, h, acts); li.append(pic, inn); ul.append(li);
    });
    $('menu').hidden = false; $('menu').querySelector('.x').focus();
  }
  $('openMenu').addEventListener('click', openMenu);
  $('map').addEventListener('click', openMenu); $('map').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMenu(); } });
  $('snd').addEventListener('click', function () { S.mute = S.mute ? 0 : 1; save(); setSnd(); if (!S.mute) sfx.click(); });
  function setSnd() { $('snd').setAttribute('aria-pressed', S.mute ? 'false' : 'true'); $('snd').setAttribute('aria-label', S.mute ? 'Sound off' : 'Sound on'); $('sndI').setAttribute('d', S.mute ? 'M4 9h4l5-4v14l-5-4H4zm11.6.2l1.4-1.4 2.3 2.3 2.3-2.3 1.4 1.4-2.3 2.3 2.3 2.3-1.4 1.4-2.3-2.3-2.3 2.3-1.4-1.4 2.3-2.3z' : 'M4 9h4l5-4v14l-5-4H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z'); }
  setSnd();
  function openProf(first) {
    busy = true; keys = {};
    $('pTitle').textContent = first ? 'Welcome to the GlowMite World' : 'Your Mite';
    $('pLead').textContent = first ? 'Every GlowMite game has a portal here. Walk into one to play. First, pick a name and a glow for your Mite.' : 'Change your name and glow any time.';
    $('pGo').textContent = first ? 'Start exploring' : 'Done';
    $('nm').value = S.name || '';
    var sw = $('sw'); sw.textContent = '';
    COLS.forEach(function (c, i) { var b = document.createElement('button'); b.style.setProperty('--c', c); b.setAttribute('aria-label', 'Glow colour ' + (i + 1)); b.setAttribute('aria-pressed', String(i === S.col)); b.addEventListener('click', function () { setCol(i); sfx.click(); sw.querySelectorAll('button').forEach(function (x, j) { x.setAttribute('aria-pressed', String(j === i)); }); }); sw.append(b); });
    var ctr = $('ctr'); ctr.textContent = '';
    (touch ? [['Left thumb', 'drag to walk'], ['Right thumb', 'drag to look around'], ['Portal', 'walk in, or tap Play']] : [['WASD or arrows', 'walk, Shift to run'], ['Drag the mouse', 'look around'], ['Space', 'jump'], ['E', 'enter the portal in front of you'], ['M', 'all games']])
      .forEach(function (r) { var li = document.createElement('li'); var b = document.createElement('b'); b.textContent = r[0]; li.append(b, ': ' + r[1]); ctr.append(li); });
    $('prof').hidden = false; if (!touch) $('nm').focus();
  }
  $('me').addEventListener('click', function () { sfx.click(); openProf(false); });
  $('pGo').addEventListener('click', function () {
    S.name = ($('nm').value || '').replace(/[^\p{L}\p{N} ._'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);
    setTag(); save(); sfx.blip(); closeAll();
  });
  $('nm').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('pGo').click(); });

  // ---------- portals: near, enter, teleport ----------
  var near = null, lastNear = null;
  var card = $('card');
  function showCard(z) {
    var g = z.g; card.style.setProperty('--gc', g.col);
    $('cGenre').textContent = g.genre; $('cName').textContent = g.name; $('cNote').textContent = gameNote(g);
    var p = $('cPlay'); p.hidden = g.soon; p.href = g.href || '#';
    var inf = $('cInfo'); inf.hidden = !g.info; if (g.info) inf.href = g.info;
    $('cKey').hidden = touch || g.soon;
    card.classList.add('on');
  }
  $('cPlay').addEventListener('click', function (e) { e.preventDefault(); if (near) enter(near.g); });
  // a spot just outside a portal, facing the portal or facing back toward the plaza
  function spotFor(g, facePortal) {
    var z = ZONES.filter(function (x) { return x.g === g; })[0], v = zw(z, 0, facePortal ? 9.5 : 6.5), f = facePortal ? z.a : z.a + Math.PI;
    return { x: +v.x.toFixed(2), z: +v.z.toFixed(2), f: +f.toFixed(3), cy: +(f + Math.PI).toFixed(3) };
  }
  function teleport(g) { var s = spotFor(g, true); P.x = s.x; P.z = s.z; P.y = 0; P.vy = 0; P.f = s.f; camYaw = s.cy; keepSpot(); }
  function keepSpot() { S.x = +P.x.toFixed(2); S.z = +P.z.toFixed(2); S.f = +P.f.toFixed(3); S.cy = +camYaw.toFixed(3); save(); }
  var leaving = false;
  function enter(g) {
    if (leaving || !g.href) return; leaving = true; busy = true;
    sfx.enter();
    S.been[g.id] = (S.been[g.id] || 0) + 1;
    var back = spotFor(g, false); S.x = back.x; S.z = back.z; S.f = back.f; S.cy = back.cy; save(); // come back facing the plaza, just outside this portal
    var f = $('fade'); f.style.setProperty('--gc', g.col); $('fName').textContent = g.name; f.classList.add('on');
    setTimeout(function () { location.href = g.href; }, reduce ? 150 : 900);
  }
  addEventListener('pageshow', function (e) { if (e.persisted) { leaving = false; busy = false; $('fade').classList.remove('on'); P.x = S.x; P.z = S.z; P.f = S.f; camYaw = S.cy; } });

  // ---------- minimap ----------
  var mc = $('map'), mx = mc.getContext('2d');
  function drawMap() {
    var w = mc.width, h = mc.height, s = (w / 2 - 8) / EDGE, cx = w / 2, cy = h / 2;
    mx.clearRect(0, 0, w, h); mx.save(); mx.beginPath(); mx.arc(cx, cy, w / 2 - 4, 0, 7); mx.clip();
    mx.fillStyle = '#1e3a36'; mx.fillRect(0, 0, w, h);
    mx.fillStyle = '#3a3468'; mx.beginPath(); mx.arc(cx, cy, 15 * s, 0, 7); mx.fill();
    mx.fillStyle = '#c6ff3d'; mx.beginPath(); mx.arc(cx, cy, 4, 0, 7); mx.fill();
    ZONES.forEach(function (z) {
      mx.strokeStyle = 'rgba(255,255,255,.18)'; mx.lineWidth = 6; mx.beginPath(); mx.moveTo(cx + Math.sin(z.a) * 15 * s, cy + Math.cos(z.a) * 15 * s); mx.lineTo(cx + z.x * s, cy + z.z * s); mx.stroke();
      mx.fillStyle = z.g.col; mx.beginPath(); mx.arc(cx + z.x * s, cy + z.z * s, near === z ? 11 : 8, 0, 7); mx.fill();
    });
    // me
    mx.translate(cx + P.x * s, cy + P.z * s); mx.rotate(-P.f + Math.PI);
    mx.fillStyle = '#fff'; mx.beginPath(); mx.moveTo(0, -11); mx.lineTo(8, 8); mx.lineTo(0, 4); mx.lineTo(-8, 8); mx.closePath(); mx.fill();
    mx.restore();
    mx.strokeStyle = 'rgba(255,255,255,.25)'; mx.lineWidth = 3; mx.beginPath(); mx.arc(cx, cy, w / 2 - 4, 0, 7); mx.stroke();
  }

  // ---------- main loop ----------
  var clock = new T.Clock(), tmp = new T.Vector3(), saveT = 0, wasNear = null, pads = [], whereTxt = '', frame = 0;
  function step() {
    var dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime; tU.value = t;
    // input to a move vector (forward = +y)
    mv.x = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
    mv.y = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
    var run = keys.shift;
    if (stick.id !== null) { mv.x = stick.x; mv.y = stick.y; run = Math.hypot(stick.x, stick.y) > 0.92; }
    var gp = navigator.getGamepads ? navigator.getGamepads() : [];
    for (var i = 0; i < gp.length; i++) {
      var g = gp[i]; if (!g) continue;
      var ax = g.axes[0] || 0, ay = g.axes[1] || 0; if (Math.hypot(ax, ay) > 0.18) { mv.x = ax; mv.y = -ay; run = Math.hypot(ax, ay) > 0.9; }
      var lx = g.axes[2] || 0, ly = g.axes[3] || 0; if (Math.abs(lx) > 0.15) { camYaw -= lx * dt * 2.6; lookT = 1.5; } if (Math.abs(ly) > 0.15) camPitch = Math.max(0.05, Math.min(1.15, camPitch + ly * dt * 1.6));
      var b0 = g.buttons[0] && g.buttons[0].pressed, b9 = g.buttons[9] && g.buttons[9].pressed, b2 = g.buttons[2] && g.buttons[2].pressed;
      if (b0 && !pads[i + 'a']) { if (near && !near.g.soon) enter(near.g); else wantJump = true; }
      if (b2 && !pads[i + 'x']) wantJump = true;
      if (b9 && !pads[i + 's']) { if (busy) closeAll(); else openMenu(); }
      pads[i + 'a'] = b0; pads[i + 's'] = b9; pads[i + 'x'] = b2;
    }
    if (busy) { mv.x = mv.y = 0; wantJump = false; }
    var ml = Math.hypot(mv.x, mv.y); if (ml > 1) { mv.x /= ml; mv.y /= ml; ml = 1; }
    var fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    var dx = fx * mv.y + rx * mv.x, dz = fz * mv.y + rz * mv.x;
    var top = run ? 10.5 : 6.2, target = ml * top;
    P.spd += (target - P.spd) * Math.min(1, dt * 10);
    if (ml > 0.05) {
      var want = Math.atan2(dx, dz), diff = ((want - P.f + Math.PI * 3) % (Math.PI * 2)) - Math.PI; P.f += diff * Math.min(1, dt * 12);
      var dl = Math.hypot(dx, dz) || 1; P.x += dx / dl * P.spd * dt; P.z += dz / dl * P.spd * dt;
      // the camera slowly swings behind you while you walk (not while you look around)
      lookT -= dt; if (lookT <= 0 && (touch || stick.id !== null)) { var behind = P.f + Math.PI, cd = ((behind - camYaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; camYaw += cd * Math.min(1, dt * 0.9 * ml); }
    }
    if (wantJump && P.ground) { P.vy = 7.2; P.ground = false; sfx.jump(); }
    wantJump = false;
    P.vy -= 22 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.vy = 0; P.ground = true; }
    // bump into things
    for (var c = 0; c < COLL.length; c++) {
      var o = COLL[c], ox = P.x - o.x, oz = P.z - o.z, rr = o.r + 0.5, d2 = ox * ox + oz * oz;
      if (d2 < rr * rr) { var d = Math.sqrt(d2) || 0.001; P.x = o.x + ox / d * rr; P.z = o.z + oz / d * rr; }
    }
    var pr = Math.hypot(P.x, P.z); if (pr > EDGE) { P.x *= EDGE / pr; P.z *= EDGE / pr; }
    // portals
    near = null; var best = 1e9;
    for (var zI = 0; zI < ZONES.length; zI++) {
      var Z = ZONES[zI], zx = P.x - Z.x, zz = P.z - Z.z, cs = Math.cos(Z.rot), sn = Math.sin(Z.rot);
      var lx2 = zx * cs - zz * sn, lz2 = zx * sn + zz * cs;
      if (lz2 > -1 && lz2 < 9 && Math.abs(lx2) < 5.5) { var dd = Math.hypot(lx2, lz2 - 2); if (dd < best) { best = dd; near = Z; } }
      if (Math.abs(lz2) < 0.55 && Math.abs(lx2) < 2.2 && P.y < 2.5 && !busy) {
        if (Z.g.soon) { var push = zw(Z, lx2, 0.8); P.x = push.x; P.z = push.z; }
        else enter(Z.g);
      }
    }
    if (near !== wasNear) { if (near) { showCard(near); sfx.near(); } else card.classList.remove('on'); wasNear = near; }
    var here = near ? near.g.zone : pr < 16 ? 'GlowMite Plaza' : 'GlowMite World'; if (here !== whereTxt) { whereTxt = here; $('where').textContent = here; }
    // place the Mite
    me.position.set(P.x, P.y, P.z); me.rotation.y = P.f;
    var walk = P.spd / 6.2, ph = t * (run ? 15 : 11);
    rig.position.y = P.ground ? Math.abs(Math.sin(ph)) * 0.08 * Math.min(1, walk) : 0.05;
    rig.rotation.x = Math.min(0.25, P.spd * 0.02);
    footL.position.z = 0.05 + Math.sin(ph) * 0.18 * Math.min(1, walk); footR.position.z = 0.05 - Math.sin(ph) * 0.18 * Math.min(1, walk);
    antL.rotation.x = antR.rotation.x = -0.2 - Math.sin(ph * 0.5) * 0.15 * walk - (P.ground ? 0 : 0.4);
    var sq = P.ground ? 1 : 1.08; torso.scale.set(0.56 / Math.sqrt(sq), 0.5 * sq, 0.56 / Math.sqrt(sq));
    myGlow.material.opacity = 0.5 + Math.sin(t * 3) * 0.12;
    shadow.position.set(P.x, 0.07, P.z); var ss = 1 / (1 + P.y * 0.35); shadow.scale.set(ss, ss, ss);
    // camera
    var cp = Math.cos(camPitch), spp = Math.sin(camPitch);
    cam.position.set(P.x + Math.sin(camYaw) * camDist * cp, P.y + 1.3 + spp * camDist, P.z + Math.cos(camYaw) * camDist * cp);
    if (cam.position.y < 0.5) cam.position.y = 0.5;
    tmp.set(P.x, P.y + 1.6, P.z); cam.lookAt(tmp);
    for (var a = 0; a < anims.length; a++) anims[a](t);
    R.render(scene, cam);
    if (frame++ % 4 === 0) drawMap();
    saveT += dt; if (saveT > 3 && !leaving) { saveT = 0; keepSpot(); }
    requestAnimationFrame(step);
  }
  addEventListener('pagehide', function () { if (!leaving) keepSpot(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && !leaving) keepSpot(); });

  // ---------- start ----------
  var fontsReady = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('800 60px Gabarito'), document.fonts.load('700 60px Pacifico')]), new Promise(function (r) { setTimeout(r, 1500); })]) : Promise.resolve();
  // signs and posters may be drawn before the fonts arrive: draw them again once they are here
  fontsReady.then(function () { REDRAW.forEach(function (f) { f(); }); });
  setTag(); clock.start(); requestAnimationFrame(step);
  var splash = window.GlowMiteSplash ? window.GlowMiteSplash.done : Promise.resolve();
  splash.then(function () { if (!S.met) openProf(true); });

  function noGL() {
    var d = document.createElement('div'); d.id = 'nogl';
    d.innerHTML = '<div><h2 style="font:800 30px Gabarito,system-ui,sans-serif;margin-bottom:10px">This device can\u2019t show the GlowMite World</h2><p style="color:#d6d1ea;margin-bottom:20px">You can still pick a game from the list.</p></div>';
    document.body.append(d); document.querySelectorAll('.hud,#hint,#card').forEach(function (e) { e.hidden = true; });
    var list = document.createElement('p'); GAMES.forEach(function (g) { if (!g.href) return; var a = document.createElement('a'); a.href = g.href; a.textContent = g.name; a.className = 'btn play b'; a.style.cssText = 'margin:6px;--gc:' + g.col; list.append(a); });
    d.firstChild.append(list);
  }
})();
