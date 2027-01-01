/* Glowpaw Tycoon by GlowMite Games
   A pet tycoon: droppers make gold, pads build your plot, eggs hatch pets
   that follow you and mine gold crystals. Progress saves on this device. */
(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var SAVE_KEY = 'glowmite-glowpaw-tycoon-v1';
var TOUCH = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

// ------------------------------------------------------------------ data
var RAR = [
  { n: 'Common', c: '#9aa6b2' }, { n: 'Uncommon', c: '#3fbf4f' }, { n: 'Rare', c: '#2f8cff' },
  { n: 'Epic', c: '#a552ff' }, { n: 'Legendary', c: '#ffa200' }, { n: 'Mythic', c: '#ff3f93' }, { n: 'Secret', c: '#8fd400' }
];
// power = mining damage per second; crit %, spd adds to pet speed, luck %
var SP = {
  puffbun:   { name: 'Puffbun',    r: 0, power: 5,    crit: 0,  spd: 0,    luck: 0, body: '#ffd6e6', acc: '#ffffff', shape: 'bunny' },
  mosspup:   { name: 'Mosspup',    r: 0, power: 8,    crit: 0,  spd: 0,    luck: 0, body: '#8fcf6a', acc: '#5a9a3c', shape: 'pup' },
  bumblepaw: { name: 'Bumblepaw',  r: 1, power: 14,   crit: 2,  spd: .05,  luck: 0, body: '#ffd23f', acc: '#3b3f4a', shape: 'bee', fly: 1 },
  glowpup:   { name: 'Glowpup',    r: 2, power: 26,   crit: 3,  spd: .05,  luck: 1, body: '#eaffc0', acc: '#C6FF3D', shape: 'pup', glow: '#C6FF3D' },
  pebblefox: { name: 'Pebblefox',  r: 1, power: 45,   crit: 1,  spd: .1,   luck: 0, body: '#b9a58f', acc: '#f4efe8', shape: 'fox' },
  frostowl:  { name: 'Frostowl',   r: 2, power: 80,   crit: 4,  spd: .05,  luck: 0, body: '#cfeaff', acc: '#7fbef0', shape: 'owl', fly: 1 },
  jellyfin:  { name: 'Jellyfin',   r: 3, power: 140,  crit: 3,  spd: .2,   luck: 2, body: '#9fe8ff', acc: '#ff8ad8', shape: 'jelly', fly: 1, glow: '#7fe0ff' },
  emberdrake:{ name: 'Emberdrake', r: 4, power: 280,  crit: 8,  spd: .25,  luck: 1, body: '#ff7a3d', acc: '#ffd23f', shape: 'drake', fly: 1, glow: '#ff9a3d' },
  sunmane:   { name: 'Sunmane',    r: 3, power: 420,  crit: 5,  spd: .1,   luck: 1, body: '#ffcf5a', acc: '#e07a1f', shape: 'lion' },
  starhorn:  { name: 'Starhorn',   r: 4, power: 850,  crit: 8,  spd: .2,   luck: 2, body: '#f4f0ff', acc: '#ffd23f', shape: 'deer', glow: '#fff2a8' },
  nebulakit: { name: 'Nebula Kit', r: 5, power: 1700, crit: 12, spd: .4,   luck: 3, body: '#5b3fd6', acc: '#ff8ad8', shape: 'fox', glow: '#a78bff' },
  glowmite:  { name: 'Glowmite',   r: 6, power: 4200, crit: 15, spd: .8,   luck: 5, body: '#20242c', acc: '#C6FF3D', shape: 'mite', fly: 1, glow: '#C6FF3D' }
};
var EGGS = [
  { id: 'meadow', name: 'Meadow Egg', cost: 100, color: '#a8e67f', spot: '#d8ffb8', need: 'hatch', x: -10, z: 37,
    pool: [['puffbun', 58], ['mosspup', 28], ['bumblepaw', 11], ['glowpup', 3]] },
  { id: 'crystal', name: 'Crystal Egg', cost: 3000, color: '#8fd8ff', spot: '#e6f7ff', need: 'nest', x: 0, z: 35,
    pool: [['pebblefox', 55], ['frostowl', 30], ['jellyfin', 13], ['emberdrake', 2]] },
  { id: 'golden', name: 'Golden Egg', cost: 60000, color: '#ffc61a', spot: '#fff3b0', need: 'shrine', x: 10, z: 37,
    pool: [['sunmane', 60], ['starhorn', 32], ['nebulakit', 7.5], ['glowmite', .5]] }
];
var SHINY = 40, PET_MAX = 200; // pet bag size; a full bag merges copies by itself before hatching // one in 40 is shiny (double stats)

// builds, bought in order; the next three show as pads
var BUILDS = [
  { id: 'd2',      name: 'Dropper II',      cost: 50,     kind: 'dropper', x: 5,   z: -15.5, val: 4 },
  { id: 'belt',    name: 'Turbo Belt',      cost: 150,    kind: 'belt',    x: 13,  z: -8.5, desc: 'drops 25% faster' },
  { id: 'd3',      name: 'Dropper III',     cost: 300,    kind: 'dropper', x: 0,   z: -15.5, val: 8 },
  { id: 'hatch',   name: 'Pet Hatchery',    cost: 500,    kind: 'hatchery',x: 0,   z: 46, desc: 'unlocks the Meadow Egg in the Hatch Garden' },
  { id: 'walls',   name: 'Plot Walls',      cost: 800,    kind: 'walls',   x: 0,   z: 19, desc: '+5% gold' },
  { id: 'd4',      name: 'Dropper IV',      cost: 1200,   kind: 'dropper', x: -5,  z: -15.5, val: 20 },
  { id: 'lounge1', name: 'Pet Lounge',      cost: 2000,   kind: 'lounge',  x: 12,  z: 6,  desc: '+1 pet slot' },
  { id: 'arch1',   name: 'Gold Arch',       cost: 3000,   kind: 'arch',    x: -8,  z: -12, mult: 2, desc: 'doubles belt gold' },
  { id: 'nest',    name: 'Crystal Nest',    cost: 4500,   kind: 'nest',    x: 0,   z: 35, desc: 'unlocks the Crystal Egg' },
  { id: 'fountain',name: 'Lucky Fountain',  cost: 7000,   kind: 'fountain',x: 0,   z: 7,  desc: '+3% luck' },
  { id: 'd5',      name: 'Dropper V',       cost: 11000,  kind: 'dropper', x: 15,  z: -15.5, val: 45 },
  { id: 'lounge2', name: 'Pet Lounge II',   cost: 16000,  kind: 'lounge',  x: 16,  z: 14, desc: '+1 pet slot' },
  { id: 'canyon',  name: 'Canyon Bridge',   cost: 24000,  kind: 'bridge',  x: 41,  z: -15.5, desc: 'opens Crystal Canyon' },
  { id: 'mega',    name: 'Mega Dropper',    cost: 35000,  kind: 'dropper', x: 19.5,z: -16, val: 150, big: 1 },
  { id: 'tower',   name: 'Glow Tower',      cost: 55000,  kind: 'tower',   x: -17, z: -3, desc: '+10% gold' },
  { id: 'arch2',   name: 'Rainbow Arch',    cost: 80000,  kind: 'arch',    x: -10.5, z: -12, mult: 1.5, desc: 'x1.5 belt gold' },
  { id: 'shrine',  name: 'Golden Shrine',   cost: 120000, kind: 'shrine',  x: 10,  z: 37, desc: 'unlocks the Golden Egg' },
  { id: 'lounge3', name: 'Pet Lounge III',  cost: 170000, kind: 'lounge',  x: 6,   z: 16, desc: '+1 pet slot' },
  { id: 'sky',     name: 'Sky Dropper',     cost: 260000, kind: 'dropper', x: 3,   z: -12, val: 600, sky: 1 },
  { id: 'statue',  name: 'Rebirth Statue',  cost: 400000, kind: 'statue',  x: 0,   z: -5, desc: 'unlocks rebirths' }
];
var BYID = {}; BUILDS.forEach(function (b) { BYID[b.id] = b; });
var START_DROPPER = { id: 'd1', name: 'Dropper', kind: 'dropper', x: 10, z: -15.5, val: 2 };
var DROP_INT = 2; // seconds between drops
var BELT_Z = -12, BELT_X0 = 21, BELT_X1 = -12, VAULT = { x: -14.5, z: -12 }, COLLECT = { x: -14.5, z: -7 };

var ZONES = [
  { id: 'field', name: 'Meadow Field', x0: 30, x1: 54, z0: -12, z1: 14, max: 9,
    kinds: [{ n: 'Gold pile', hp: 24, gold: 25, w: 60, col: '#ffc21a', s: .9, pile: 1 }, { n: 'Gold crystal', hp: 260, gold: 190, w: 32, col: '#ffdb4d', s: 1.25 }, { n: 'Treasure chest', hp: 1600, gold: 1150, w: 8, col: '#c8843a', s: 1.5, chest: 1 }] },
  { id: 'canyon', name: 'Crystal Canyon', x0: 30, x1: 54, z0: -46, z1: -22, max: 9, need: 'canyon',
    kinds: [{ n: 'Rose crystal', hp: 4500, gold: 3200, w: 60, col: '#ff8ad8', s: 1.2 }, { n: 'Amethyst', hp: 22000, gold: 15500, w: 32, col: '#a778ff', s: 1.6 }, { n: 'Glow vault', hp: 110000, gold: 80000, w: 8, col: '#C6FF3D', s: 1.9, chest: 1 }] }
];

// ------------------------------------------------------------------ state
var S = {
  v: 1, gold: 0, total: 0, vault: 0, built: {}, pets: [], eq: [], uid: 1, reb: 0, hatched: 0,
  sound: true, last: Date.now(), tip: 0, tipCanyon: 0, tut: 0, seed: 0, portal: 0, gems: 0, boost: {}, auto: 0, xslot: 0, adT: {}, tutGems: 0, nk: null, daily: null, px: 0, pz: 14
};
function loadSave() {
  var raw = null;
  try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { raw = null; }
  var d = null;
  if (raw) { try { d = JSON.parse(raw); } catch (e) { d = null; } }
  if (!d && window.claude && window.claude.hot && window.claude.hot.data && window.claude.hot.data.save) d = window.claude.hot.data.save;
  if (d && typeof d === 'object') {
    for (var k in S) if (Object.prototype.hasOwnProperty.call(d, k)) S[k] = d[k];
  }
  // clean anything odd, never wipe
  S.gold = +S.gold || 0; S.vault = +S.vault || 0; S.total = +S.total || 0; S.reb = S.reb | 0;
  if (!Array.isArray(S.pets)) S.pets = [];
  S.pets = S.pets.filter(function (p) { return p && SP[p.sp]; });
  if (!Array.isArray(S.eq)) S.eq = [];
  if (!S.built || typeof S.built !== 'object') S.built = {};
  if (!S.pets.length) { S.pets.push({ id: S.uid++, sp: 'puffbun', sh: 0 }); S.eq = [S.pets[0].id]; }
  return !!d;
}
var dirty = false, lastSave = 0;
function save() {
  S.last = Date.now();
  if (player) { S.px = +player.position.x.toFixed(2); S.pz = +player.position.z.toFixed(2); }
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* storage blocked */ }
  dirty = false; lastSave = performance.now();
}
if (window.claude && window.claude.hot && window.claude.hot.snapshot) {
  try { window.claude.hot.snapshot(function () { return { save: JSON.parse(JSON.stringify(S)) }; }); } catch (e) { /* ignore */ }
}

// ------------------------------------------------------------------ helpers
function fmt(n) {
  n = Math.floor(n);
  if (n < 1000) return String(n);
  var u = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx'], i = -1;
  while (n >= 1000 && i < u.length - 1) { n /= 1000; i++; }
  return (n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2)).replace(/\.0+$|(\.\d*[1-9])0+$/, '$1') + u[i];
}
function rnd(a, b) { return a + Math.random() * (b - a); }
function has(id) { return !!S.built[id]; }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function petPower(p) { var s = SP[p.sp]; return s.power * petMult(p); }
function slots() { return 3 + (has('lounge1') ? 1 : 0) + (has('lounge2') ? 1 : 0) + (has('lounge3') ? 1 : 0) + (S.xslot || 0); }
function eqPets() { return S.eq.map(function (id) { return S.pets.find(function (p) { return p.id === id; }); }).filter(Boolean); }
function stats() {
  var st = { power: 0, crit: 0, spd: 1, luck: 0 };
  eqPets().forEach(function (p) {
    var s = SP[p.sp], m = petMult(p);
    st.power += s.power * m; st.crit += s.crit * m; st.spd += s.spd * m; st.luck += s.luck * m;
  });
  if (has('fountain')) st.luck += 3;
  st.luck += S.reb;
  if (boostLeft('luck') > 0) st.luck += 25;
  st.crit = Math.min(st.crit, 75);
  return st;
}
function rebMult() { return 1 + .5 * S.reb; }
function beltMult() {
  var m = rebMult() * (has('walls') ? 1.05 : 1) * (has('tower') ? 1.1 : 1) * (1 + stats().power / 400);
  if (has('arch1')) m *= 2;
  if (has('arch2')) m *= 1.5;
  return m * goldBoost();
}
function dropInt() { return DROP_INT * (has('belt') ? .75 : 1); }
function droppers() { var a = [START_DROPPER]; BUILDS.forEach(function (b) { if (b.kind === 'dropper' && has(b.id)) a.push(b); }); return a; }
function incomePerSec() { var v = 0; droppers().forEach(function (d) { v += d.val; }); return v / dropInt() * beltMult(); }
function rebCost() { return Math.round(600000 * Math.pow(2.2, S.reb)); }

// ------------------------------------------------------------------ audio
var AC = null, sfxGain = null, musicGain = null, musicOn = false;
function audio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return AC; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
  sfxGain = AC.createGain(); sfxGain.gain.value = S.sound ? .5 : 0; sfxGain.connect(AC.destination);
  musicGain = AC.createGain(); musicGain.gain.value = S.sound ? .09 : 0; musicGain.connect(AC.destination);
  return AC;
}
function beep(freq, dur, type, vol, slide, when) {
  if (!AC || !S.sound) return;
  var t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .3, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + dur + .05);
}
var SFX = {
  coin: function () { beep(1320, .08, 'square', .06); beep(1980, .12, 'square', .05, 0, .06); },
  collect: function () { [880, 1108, 1318, 1760].forEach(function (f, i) { beep(f, .16, 'triangle', .18, 0, i * .05); }); },
  buy: function () { [523, 659, 784, 1046].forEach(function (f, i) { beep(f, .22, 'triangle', .22, 0, i * .07); }); beep(2093, .4, 'sine', .08, 0, .3); },
  no: function () { beep(220, .18, 'square', .08, 160); },
  hit: function () { beep(rnd(300, 380), .06, 'triangle', .12, 180); },
  brk: function () { beep(660, .1, 'square', .08, 1320); beep(990, .2, 'triangle', .15, 0, .06); },
  pop: function () { beep(600, .09, 'sine', .2, 1200); },
  hatch: function () { [392, 523, 659, 784, 1046, 1318].forEach(function (f, i) { beep(f, .3, 'triangle', .2, 0, i * .08); }); },
  shake: function () { beep(180, .06, 'triangle', .15, 120); },
  jump: function () { beep(420, .12, 'sine', .12, 760); },
  crack: function () { beep(rnd(700, 900), .07, 'square', .07, 300); },
  clink: function () { beep(rnd(1500, 1800), .05, 'square', .09, 900); beep(240, .1, 'triangle', .14, 120); },
  warp: function () { beep(200, .7, 'sine', .22, 1400); beep(300, .7, 'triangle', .12, 2000, .1); }
};
var musicTimer = 0, musicStep = 0;
var CHORDS = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]];
function musicTick() {
  if (!AC || !S.sound || !musicOn) return;
  var t = AC.currentTime + .05, ch = CHORDS[Math.floor(musicStep / 8) % 4], n = musicStep % 8;
  var f = ch[[0, 1, 2, 1, 0, 2, 1, 2][n]] * (n === 5 ? 2 : 1);
  var o = AC.createOscillator(), g = AC.createGain();
  o.type = 'triangle'; o.frequency.value = f * 2;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .5);
  o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + .55);
  if (n === 0) {
    ch.forEach(function (cf) {
      var b = AC.createOscillator(), bg = AC.createGain();
      b.type = 'sine'; b.frequency.value = cf / 2;
      bg.gain.setValueAtTime(.0001, t); bg.gain.exponentialRampToValueAtTime(.35, t + .3); bg.gain.exponentialRampToValueAtTime(.0001, t + 2.6);
      b.connect(bg); bg.connect(musicGain); b.start(t); b.stop(t + 2.7);
    });
  }
  musicStep++;
}
function setSound(on) {
  S.sound = on; dirty = true;
  if (AC) { sfxGain.gain.value = on ? .5 : 0; musicGain.gain.value = on ? .09 : 0; }
  $('sndWaves').style.opacity = on ? 1 : .15;
}

// ------------------------------------------------------------------ three setup
var canvas = $('game');
var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, TOUCH ? 1.75 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
var scene = new THREE.Scene();
scene.background = new THREE.Color('#7cc6f2');
scene.fog = new THREE.Fog('#aed8f2', 70, 150);
var camera = new THREE.PerspectiveCamera(55, 1, .1, 400);
var hemi = new THREE.HemisphereLight('#f4f8ff', '#6aa84e', .62); scene.add(hemi);
var sun = new THREE.DirectionalLight('#fff3da', .8);
sun.castShadow = true; sun.shadow.mapSize.set(TOUCH ? 1024 : 2048, TOUCH ? 1024 : 2048);
var sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.near = 1; sc.far = 140;
sun.shadow.bias = -.0006;
scene.add(sun); scene.add(sun.target);

var MATS = {};
function mat(c, o) {
  o = o || {};
  var key = c + '|' + (o.e || '') + '|' + (o.op || '') + '|' + (o.r || '');
  if (MATS[key]) return MATS[key];
  var m = new THREE.MeshStandardMaterial({ color: c, roughness: o.r != null ? o.r : .62, metalness: o.m || 0 });
  if (o.e) { m.emissive = new THREE.Color(o.e); m.emissiveIntensity = o.ei || .7; }
  if (o.op) { m.transparent = true; m.opacity = o.op; m.depthWrite = false; }
  MATS[key] = m; return m;
}
var G = {
  sph: new THREE.SphereGeometry(1, 20, 14), sphLo: new THREE.SphereGeometry(1, 10, 8),
  box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 20), cone: new THREE.ConeGeometry(1, 1, 16),
  oct: new THREE.OctahedronGeometry(1, 0), ico: new THREE.IcosahedronGeometry(1, 0), tor: new THREE.TorusGeometry(1, .18, 10, 28)
};
function mesh(geo, m, x, y, z, sx, sy, sz, cast) {
  var me = new THREE.Mesh(geo, m);
  me.position.set(x || 0, y || 0, z || 0);
  me.scale.set(sx == null ? 1 : sx, sy == null ? (sx == null ? 1 : sx) : sy, sz == null ? (sx == null ? 1 : sx) : sz);
  if (cast !== false) { me.castShadow = true; me.receiveShadow = true; }
  return me;
}
function group() { var g = new THREE.Group(); for (var i = 0; i < arguments.length; i++) g.add(arguments[i]); return g; }
// rounded boxes and roofs for a softer, toy-like look
var RB = {};
function rbox(w, h, d, r) {
  var key = [w, h, d, r].map(function (v) { return v.toFixed(3); }).join(',');
  if (RB[key]) return RB[key];
  var b = Math.max(.005, Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01) * .6), W = w - 2 * b, H = h - 2 * b, c = Math.max(.001, Math.min(r * .8, W / 2 - .002, H / 2 - .002));
  var s = new THREE.Shape();
  s.moveTo(-W / 2 + c, -H / 2); s.lineTo(W / 2 - c, -H / 2); s.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + c);
  s.lineTo(W / 2, H / 2 - c); s.quadraticCurveTo(W / 2, H / 2, W / 2 - c, H / 2); s.lineTo(-W / 2 + c, H / 2);
  s.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - c); s.lineTo(-W / 2, -H / 2 + c); s.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + c, -H / 2);
  var g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * b), bevelEnabled: true, bevelSegments: 3, bevelSize: b, bevelThickness: b, curveSegments: 4 });
  g.center(); RB[key] = g; return g;
}
var RF = {};
function roofGeo(w, h, d) {
  var key = w.toFixed(2) + ',' + h.toFixed(2) + ',' + d.toFixed(2);
  if (RF[key]) return RF[key];
  var s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0);
  var g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSegments: 2, bevelSize: .08, bevelThickness: .08 });
  g.translate(0, 0, -d / 2); RF[key] = g; return g;
}

// canvas labels that float in the world
function label(w, h, scale) {
  var c = document.createElement('canvas'); c.width = w || 512; c.height = h || 200;
  var tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
  var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  var s = scale || 4.2; sp.scale.set(s, s * c.height / c.width, 1);
  sp.userData.c = c; sp.userData.tex = tex; sp.renderOrder = 5;
  return sp;
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function drawLabel(sp, title, sub, subCol, bg) {
  var c = sp.userData.c, x = c.getContext('2d'), key = title + '|' + sub + '|' + subCol;
  if (sp.userData.key === key) return; sp.userData.key = key;
  x.clearRect(0, 0, c.width, c.height);
  x.fillStyle = bg || 'rgba(20,32,56,.82)'; rr(x, 8, 8, c.width - 16, c.height - 16, 40); x.fill();
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '700 ' + Math.round(c.height * .3) + 'px Fredoka, system-ui, sans-serif'; x.fillStyle = '#fff';
  x.fillText(title, c.width / 2, sub ? c.height * .36 : c.height / 2, c.width - 40);
  if (sub) { x.font = '700 ' + Math.round(c.height * .27) + 'px Fredoka, system-ui, sans-serif'; x.fillStyle = subCol || '#ffd23f'; x.fillText(sub, c.width / 2, c.height * .7, c.width - 40); }
  sp.userData.tex.needsUpdate = true;
}

// ------------------------------------------------------------------ world
var colliders = []; // {x,z,r}
function addCol(x, z, r, tag) { colliders.push({ x: x, z: z, r: r, tag: tag }); }

(function world() {
  // ground
  var ground = mesh(new THREE.PlaneGeometry(400, 400), mat('#63b84a', { r: .95 }), 0, 0, 0, 1, 1, 1);
  ground.rotation.x = -Math.PI / 2; ground.castShadow = false; scene.add(ground);
  // plot floor
  var plot = mesh(G.box, mat('#dde4ec', { r: .85 }), 0, .06, 0, 44, .12, 44); plot.castShadow = false; scene.add(plot);
  // road ring like a city block
  var road = mat('#a9ccf2', { r: .85 }), line = mat('#ffffff');
  [[0, -24.5, 52, 5], [0, 24.5, 52, 5], [-24.5, 0, 5, 44], [24.5, 0, 5, 44], [28, 0, 2, 5]].forEach(function (r) {
    var m = mesh(G.box, road, r[0], .05, r[1], r[2], .1, r[3]); m.castShadow = false; scene.add(m);
  });
  for (var i = -24; i <= 24; i += 4) {
    scene.add(mesh(G.box, line, i, .11, -24.5, 2, .02, .3, false));
    scene.add(mesh(G.box, line, i, .11, 24.5, 2, .02, .3, false));
    scene.add(mesh(G.box, line, -24.5, .11, i, .3, .02, 2, false));
    if (Math.abs(i) > 3) scene.add(mesh(G.box, line, 24.5, .11, i, .3, .02, 2, false));
  }
  // plot border stripes
  [[0, -21.6, 43, .5], [0, 21.6, 43, .5], [-21.6, 0, .5, 43], [21.6, 0, .5, 43]].forEach(function (r) { scene.add(mesh(G.box, mat('#ffd23f'), r[0], .13, r[1], r[2], .02, r[3], false)); });

  // belt
  var beltLen = BELT_X0 - BELT_X1;
  var belt = mesh(G.box, mat('#3b4252', { r: .5 }), (BELT_X0 + BELT_X1) / 2, .45, BELT_Z, beltLen, .3, 2.2); scene.add(belt);
  [-1.2, 1.2].forEach(function (s) { scene.add(mesh(G.box, mat('#ffd23f'), (BELT_X0 + BELT_X1) / 2, .65, BELT_Z + s, beltLen, .2, .2)); });
  for (var lx = BELT_X1 + 1; lx < BELT_X0; lx += 3) scene.add(mesh(G.cyl, mat('#7b8498'), lx, .25, BELT_Z + 1.3, .18, .5, .18));
  // chevrons that slide along the belt
  beltMarks = [];
  for (var bx = 0; bx < 12; bx++) {
    var ch = mesh(G.box, mat('#5d6780'), 0, .61, BELT_Z, .35, .02, 1.6, false); scene.add(ch); beltMarks.push(ch);
  }
  addCol((BELT_X0 + BELT_X1) / 2, BELT_Z, 0, 'belt');

  // vault and collect pad
  var v = group(
    mesh(G.cyl, mat('#ffd23f'), 0, 1.4, 0, 2.6, 2.8, 2.6),
    mesh(G.cyl, mat('#f0b400'), 0, 2.95, 0, 2.9, .4, 2.9),
    mesh(G.sph, mat('#ffe27a', { e: '#ffb800', ei: .35 }), 0, 3.3, 0, 2.2, 1.2, 2.2),
    mesh(G.box, mat('#3b3f4a'), 2.55, 1.3, 0, .3, 1.2, 1.6)
  );
  v.position.set(VAULT.x, 0, VAULT.z); scene.add(v); addCol(VAULT.x, VAULT.z, 3);
  vaultLabel = label(512, 200, 5); vaultLabel.position.set(VAULT.x, 6.2, VAULT.z); scene.add(vaultLabel);
  var cp = group(mesh(G.cyl, mat('#2fc24a', { e: '#2fc24a', ei: .4 }), 0, .17, 0, 2.2, .12, 2.2), mesh(G.cyl, mat('#ffffff'), 0, .2, 0, 1.6, .12, 1.6));
  cp.position.set(COLLECT.x, 0, COLLECT.z); scene.add(cp);
  collectLabel = label(512, 160, 3.4); collectLabel.position.set(COLLECT.x, 2.6, COLLECT.z); scene.add(collectLabel);
  drawLabel(collectLabel, 'Collect', 'step here', '#8dff6a', 'rgba(31,138,51,.9)');

  // trees, rocks and flowers around
  var trunk = mat('#9b6b43'), leafs = [mat('#4fbf4a'), mat('#6bd35a'), mat('#3fae5a')];
  function tree(x, z, s) {
    var t = group(mesh(G.cyl, trunk, 0, 1.2 * s, 0, .35 * s, 2.4 * s, .35 * s), mesh(G.sph, leafs[(Math.random() * 3) | 0], 0, 3.1 * s, 0, 1.7 * s, 1.5 * s, 1.7 * s), mesh(G.sph, leafs[(Math.random() * 3) | 0], .6 * s, 3.9 * s, .2 * s, 1.1 * s));
    t.position.set(x, 0, z); t.rotation.y = Math.random() * 6; scene.add(t); addCol(x, z, .8 * s);
  }
  for (var k = 0; k < 70; k++) {
    var a = Math.random() * Math.PI * 2, d = rnd(62, 110), tx = Math.cos(a) * d, tz = Math.sin(a) * d;
    tree(tx, tz, rnd(1, 1.8));
  }
  [[-30, 30], [-34, 18], [-30, -30], [28, 30], [-38, -8], [60, 4], [60, -30], [24, -50], [58, 20], [27, 18], [27, -20]].forEach(function (p) { tree(p[0], p[1], rnd(1.1, 1.5)); });
  // flowers as instances
  var fl = new THREE.InstancedMesh(G.sphLo, mat('#ffffff'), 420), dummy = new THREE.Object3D(), fcol = ['#ff7eb6', '#ffd23f', '#ffffff', '#8fd3ff', '#ff9a3d'];
  for (var f = 0; f < 420; f++) {
    var fx, fz; do { fx = rnd(-100, 100); fz = rnd(-100, 100); } while (Math.abs(fx) < 27 && Math.abs(fz) < 27);
    dummy.position.set(fx, .18, fz); dummy.scale.set(.22, .16, .22); dummy.updateMatrix(); fl.setMatrixAt(f, dummy.matrix);
    fl.setColorAt(f, new THREE.Color(fcol[f % 5]));
  }
  scene.add(fl);
  // pastel town around the block
  var houseCols = ['#7fb8ff', '#ffd23f', '#ff9ec7', '#9be37a', '#b9a8ff', '#ffb36b'], roofCols = ['#ef5b6a', '#4f7fd6', '#7a5cd6', '#2fae7a', '#f08a3c', '#d64f8a'], doorCols = ['#8a5a3a', '#2f8cff', '#ef4d68', '#2fae4a'];
  function house(x, z, i) {
    var w = rnd(5.5, 7.5), d = rnd(5, 6.5), fl = i % 3 === 0 ? 2 : 1, fh = 3.4, H = fh * fl + .4, col = houseCols[i % houseCols.length];
    var g = new THREE.Group(), trim = mat('#ffffff'), glass = mat('#bfe6ff', { e: '#dff4ff', ei: .35, r: .15 }), front = d / 2;
    g.add(mesh(rbox(w + .5, .45, d + .5, .15), mat('#d8dee8'), 0, .22, 0));
    g.add(mesh(rbox(w, H, d, .3), mat(col), 0, .45 + H / 2, 0));
    [-1, 1].forEach(function (k) { g.add(mesh(rbox(.32, H, .32, .1), trim, k * w / 2, .45 + H / 2, front)); g.add(mesh(rbox(.32, H, .32, .1), trim, k * w / 2, .45 + H / 2, -front)); });
    g.add(mesh(rbox(w + .3, .28, d + .3, .1), trim, 0, .45 + H, 0));
    var roof = mesh(roofGeo(w + 1.2, 2.6, d + 1.1), mat(roofCols[i % roofCols.length], { r: .55 }), 0, .55 + H, 0); g.add(roof);
    g.add(mesh(rbox(.8, 1.8, .8, .12), mat('#c9826b'), w * .26, .55 + H + 1.5, -d * .12));
    g.add(mesh(rbox(1, .2, 1, .06), mat('#8a5a4a'), w * .26, .55 + H + 2.45, -d * .12));
    // door, awning and step
    g.add(mesh(rbox(1.5, 2.4, .2, .12), trim, 0, 1.62, front + .04));
    g.add(mesh(rbox(1.15, 2.1, .22, .1), mat(doorCols[i % doorCols.length]), 0, 1.5, front + .1));
    g.add(mesh(G.sph, mat('#ffd23f', { m: .5, r: .3 }), .36, 1.45, front + .24, .08, .08, .08, false));
    var aw = mesh(rbox(2.1, .14, 1, .06), mat(roofCols[(i + 2) % roofCols.length]), 0, 2.95, front + .45); aw.rotation.x = .28; g.add(aw);
    g.add(mesh(rbox(2, .22, .9, .08), mat('#d8dee8'), 0, .28, front + .7));
    // windows with frames, bars and flower boxes
    function win(wx, wy, wz, ry) {
      var wg = new THREE.Group(); wg.position.set(wx, wy, wz); wg.rotation.y = ry;
      wg.add(mesh(rbox(1.3, 1.3, .16, .08), trim, 0, 0, 0));
      wg.add(mesh(rbox(1.04, 1.04, .18, .05), glass, 0, 0, .02));
      wg.add(mesh(G.box, trim, 0, 0, .12, .08, 1.04, .04, false)); wg.add(mesh(G.box, trim, 0, 0, .12, 1.04, .08, .04, false));
      wg.add(mesh(rbox(1.4, .26, .36, .06), mat('#a8744f'), 0, -.78, .16));
      for (var f = -1; f <= 1; f++) wg.add(mesh(G.sphLo, mat(['#ff7eb6', '#ffd23f', '#ff5a5a'][(f + 1 + i) % 3]), f * .4, -.58, .2, .16, .14, .16, false));
      g.add(wg);
    }
    for (var fi = 0; fi < fl; fi++) {
      var wy = .45 + fh * fi + fh * .58;
      if (fi === 0) { win(-w * .3, wy, front + .06, 0); win(w * .3, wy, front + .06, 0); }
      else { win(-w * .3, wy, front + .06, 0); win(0, wy, front + .06, 0); win(w * .3, wy, front + .06, 0); }
      win(w / 2 + .06, wy, 0, Math.PI / 2); win(-w / 2 - .06, wy, 0, -Math.PI / 2);
    }
    // little garden: hedge and mailbox
    [-1, 1].forEach(function (k) { g.add(mesh(rbox(1.6, .8, .8, .35), mat('#4fbf4a'), k * (w / 2 - .6), .5, front + 1.4)); });
    g.add(mesh(G.cyl, trim, w / 2 + .9, .55, front + 1.6, .06, 1.1, .06)); g.add(mesh(rbox(.45, .35, .6, .12), mat('#2f8cff'), w / 2 + .9, 1.2, front + 1.6));
    g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z); scene.add(g); addCol(x, z, Math.max(w, d) * .62);
  }
  [[-36, -36], [-44, -30], [-36, -46], [-48, -44], [-40, 38], [-50, 32], [-36, 48], [-24, 52], [30, 40], [44, 32], [24, 56], [-40, 0], [-44, 12], [-44, -14]].forEach(function (p, i) { house(p[0], p[1], i); });
  // street lamps along the block
  [[-27, -14], [-27, 10], [10, 27.5], [-12, 27.5], [10, -27.5], [-12, -27.5]].forEach(function (p) {
    scene.add(mesh(G.cyl, mat('#3b4252'), p[0], 2, p[1], .12, 4, .12));
    scene.add(mesh(G.sph, mat('#fff3b0', { e: '#ffe27a', ei: .9 }), p[0], 4.2, p[1], .35));
    addCol(p[0], p[1], .3);
  });

  // meadow field fence and sign
  var post = mat('#ffffff');
  function fence(x0, z0, x1, z1) {
    var len = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(len / 3);
    for (var q = 0; q <= n; q++) { var t = q / n; scene.add(mesh(G.box, post, x0 + (x1 - x0) * t, .6, z0 + (z1 - z0) * t, .3, 1.2, .3)); }
    var rail = mesh(G.box, post, (x0 + x1) / 2, .9, (z0 + z1) / 2, len, .16, .12); rail.rotation.y = -Math.atan2(z1 - z0, x1 - x0); scene.add(rail);
  }
  fence(29, -14, 29, -3); fence(29, 3, 29, 15); fence(29, 15, 56, 15); fence(56, 15, 56, -14);
  zoneSign('Meadow Field', 29.5, 5.5, '#2fc24a');
  zoneSign('To Meadow Field', 20, -1.5, '#2f8cff');
  zoneSign('To Hatch Garden', 3.5, 20, '#ff5a8a');
  hatchGarden();
  // river and canyon
  var water = mesh(G.box, mat('#4fb3ff', { r: .2, e: '#2f8cff', ei: .15 }), 42, .05, -18, 34, .1, 4); water.castShadow = false; scene.add(water); waterMesh = water;
  var canyonFloor = mesh(G.box, mat('#d9c3f0', { r: .85 }), 42, .04, -34, 30, .08, 26); canyonFloor.castShadow = false; scene.add(canyonFloor);
  [[28, -26, 3], [28, -36, 3.5], [28, -46, 3], [56, -26, 3.3], [56, -38, 3.8], [42, -49, 4], [32, -49, 3], [52, -49, 3]].forEach(function (p) {
    var r = mesh(G.ico, mat('#b99ae0'), p[0], p[2] * .6, p[1], p[2], p[2] * 1.3, p[2]); r.rotation.y = Math.random() * 3; scene.add(r); addCol(p[0], p[1], p[2]);
  });
  canyonSign = zoneSign('Crystal Canyon', 45, -21.5, '#a552ff');
})();
var beltMarks, vaultLabel, collectLabel, waterMesh, canyonSign;
// the Hatch Garden: a roomy spot south of the plot where the eggs and the hatchery live
function hatchGarden() {
  var cx = 0, cz = 39;
  var path = mesh(G.cyl, mat('#f4e6ee', { r: .85 }), cx, .07, cz, 16, .12, 12); path.castShadow = false; scene.add(path);
  var rim = mesh(G.tor, mat('#ffffff'), cx, .14, cz, 16, 12, 1); rim.rotation.x = Math.PI / 2; rim.castShadow = false; scene.add(rim);
  var walk = mesh(G.box, mat('#f4e6ee', { r: .85 }), 0, .07, 28.5, 5, .12, 6); walk.castShadow = false; scene.add(walk);
  // flower beds and hedges around the edge, with a gap for the path
  for (var i = 0; i < 14; i++) {
    var a = Math.PI * .62 + i / 13 * Math.PI * 1.76, x = cx + Math.cos(a) * 17.5, z = cz + Math.sin(a) * 13.5;
    if (Math.abs(x) < 4 && z < cz) continue;
    scene.add(mesh(rbox(3, 1, 1.6, .45), mat('#4fbf4a'), x, .5, z)); addCol(x, z, 1.2);
    for (var f = 0; f < 3; f++) scene.add(mesh(G.sphLo, mat(['#ff7eb6', '#ffd23f', '#ffffff'][(i + f) % 3]), x + (f - 1) * .8, 1.05, z, .22, .18, .22, false));
  }
  [[-6, 30.5], [6, 30.5], [-14, 44], [14, 44]].forEach(function (p) {
    scene.add(mesh(G.cyl, mat('#3b4252'), p[0], 1.6, p[1], .1, 3.2, .1));
    scene.add(mesh(G.sph, mat('#ffe6f2', { e: '#ff9ec7', ei: .6 }), p[0], 3.4, p[1], .32)); addCol(p[0], p[1], .3);
  });
  zoneSign('Hatch Garden', -4.2, 29.5, '#ff5a8a');
}
// no pole signs: each place shows its name on screen when you walk in (see updateZoneTitle)
function zoneSign() { return { material: { opacity: 1 } }; }
var ZONE_TITLES = [
  { n: 'Meadow Field', c: '#2fc24a', in: function (x, z) { return x > 29 && x < 56 && z > -14 && z < 15; } },
  { n: 'Crystal Canyon', c: '#a552ff', in: function (x, z) { return x > 26 && x < 58 && z > -50 && z < -20; } },
  { n: 'Hatch Garden', c: '#ff5a8a', in: function (x, z) { return Math.pow(x / 17, 2) + Math.pow((z - 39) / 13, 2) < 1; } },
  { n: '', c: '#2f8cff', in: function (x, z) { return x > -28 && x < 28 && z > -22 && z < 24; } },
  { n: '', c: '#a552ff', w2: 1, in: function (x) { return x > 250; } }
];
var zoneNow = null, zoneT = 0;
function updateZoneTitle(dt) {
  var p = player.position, hit = null;
  for (var i = 0; i < ZONE_TITLES.length; i++) if (ZONE_TITLES[i].in(p.x, p.z)) { hit = ZONE_TITLES[i]; break; }
  if (hit !== zoneNow) {
    zoneNow = hit;
    var el = $('zoneTitle'), name = hit ? (hit.w2 ? (W ? W.name : '') : hit.n) : '';
    if (el && name && zoneT <= 0) { el.textContent = name; el.style.color = '#fff'; el.style.textShadow = '0 3px 0 ' + hit.c + ', 0 0 18px ' + hit.c; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); zoneT = 1.2; }
  }
  if (zoneT > 0) zoneT -= dt;
}

// ------------------------------------------------------------------ characters: outlines and eyes
var OUTLINE = new THREE.MeshBasicMaterial({ color: '#1d2433', side: THREE.BackSide });
function outline(root, t) {
  var list = [];
  root.traverse(function (o) {
    if (!o.isMesh || o.userData.noOut || o.material === OUTLINE || o.material.transparent) return;
    if (Math.min(o.scale.x, o.scale.y, o.scale.z) < .06 && o.geometry.type !== 'ExtrudeGeometry') return;
    list.push(o);
  });
  list.forEach(function (o) {
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    var R = o.geometry.boundingSphere.radius || 1, m = new THREE.Mesh(o.geometry, OUTLINE);
    m.scale.set(1 + t / (R * o.scale.x), 1 + t / (R * o.scale.y), 1 + t / (R * o.scale.z));
    m.userData.noOut = 1; m.raycast = function () {}; o.add(m);
  });
  return root;
}
var EYE_W = mat('#ffffff', { r: .35 }), EYE_P = mat('#1d2433', { r: .25 }), EYE_H = mat('#ffffff', { e: '#ffffff', ei: 1 }), BLUSH = mat('#ff8fa8', { op: .75 }), DARK = mat('#2a2f3a', { r: .4 });
var HEMI = new THREE.SphereGeometry(1, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2);
var SMILE = new THREE.TorusGeometry(1, .28, 6, 14, Math.PI);
function eye(parent, x, y, z, s) {
  var g = new THREE.Group(); g.position.set(x, y, z);
  var w = mesh(G.sph, EYE_W, 0, 0, 0, s * .8, s, s * .5, false); w.userData.noOut = 1;
  g.add(w, mesh(G.sph, EYE_P, 0, -s * .1, s * .3, s * .56, s * .7, s * .3, false), mesh(G.sph, EYE_H, s * .2, s * .22, s * .48, s * .2, s * .22, s * .1, false));
  parent.add(g); return g;
}
function smile(parent, x, y, z, s) { var m = mesh(SMILE, DARK, x, y, z, s, s, s, false); m.rotation.z = Math.PI; m.userData.noOut = 1; parent.add(m); return m; }

// ------------------------------------------------------------------ player
function makeAvatar(hc, hdc, me) {
  var player = new THREE.Group();
  var skin = mat('#ffd2ae'), hood = mat(hc), hoodD = mat(hdc), pants = mat('#34406a'), shoe = mat('#ffffff'), sole = mat('#3b4252'),
    hair = mat('#5a3a22'), capM = mat('#C6FF3D', { e: '#8fd400', ei: .18 }), steel = mat('#cfd6e2', { r: .3, m: .6 }), wood = mat('#9b6b43');
  var rig = new THREE.Group();
  function leg(x) {
    var l = new THREE.Group(); l.position.set(x, .8, 0);
    l.add(mesh(G.sph, pants, 0, -.26, 0, .2, .36, .21));
    l.add(mesh(rbox(.34, .2, .52, .09), shoe, 0, -.66, .07));
    l.add(mesh(rbox(.37, .07, .55, .03), sole, 0, -.77, .07));
    return l;
  }
  var legL = leg(-.22), legR = leg(.22);
  var torso = new THREE.Group();
  torso.add(mesh(G.sph, hood, 0, 1.3, 0, .6, .6, .46));
  torso.add(mesh(G.sph, hood, 0, .98, 0, .5, .34, .4));
  var pocket = mesh(rbox(.56, .2, .08, .06), hoodD, 0, 1.04, .41); pocket.rotation.x = -.35; torso.add(pocket);
  torso.add(mesh(G.sph, hoodD, 0, 1.76, -.26, .42, .28, .26));
  [-1, 1].forEach(function (k) { torso.add(mesh(G.cyl, mat('#ffffff'), k * .11, 1.56, .44, .028, .26, .028, false)); torso.add(mesh(G.sph, mat('#ffffff'), k * .11, 1.42, .45, .045, .045, .045, false)); });
  // backpack
  torso.add(mesh(rbox(.66, .7, .3, .12), mat('#ffd23f'), 0, 1.34, -.52));
  torso.add(mesh(rbox(.56, .26, .12, .06), mat('#f0b400'), 0, 1.5, -.7));
  torso.add(mesh(G.sph, mat('#C6FF3D', { e: '#C6FF3D', ei: .8 }), 0, 1.2, -.69, .08, .08, .04, false));
  // head
  var head = new THREE.Group(); head.position.set(0, 2.16, 0);
  head.add(mesh(G.sph, skin, 0, 0, 0, .52, .5, .5));
  [-1, 1].forEach(function (k) { head.add(mesh(G.sph, skin, k * .5, -.03, 0, .09, .13, .08)); head.add(mesh(G.sph, hair, k * .38, .06, .1, .17, .22, .24)); });
  head.add(mesh(G.sph, hair, 0, .02, -.3, .46, .34, .26));
  head.add(mesh(HEMI, capM, 0, .1, -.02, .56, .52, .55));
  var brim = mesh(rbox(.66, .07, .4, .03), capM, 0, .13, .44); brim.rotation.x = .12; head.add(brim);
  var badge = mesh(G.cyl, mat('#20242c'), 0, .36, .48, .12, .03, .12, false); badge.rotation.x = Math.PI / 2 - .5; head.add(badge);
  head.add(mesh(G.sph, mat('#C6FF3D', { e: '#C6FF3D', ei: 1 }), 0, .37, .51, .05, .05, .03, false));
  var eyes = [eye(head, -.17, -.02, .44, .14), eye(head, .17, -.02, .44, .14)];
  [-1, 1].forEach(function (k) { var br = mesh(rbox(.15, .04, .04, .015), hair, k * .17, .15, .47); br.rotation.z = k * -.12; br.userData.noOut = 1; head.add(br); var bl = mesh(G.sph, BLUSH, k * .3, -.13, .39, .07, .045, .03, false); head.add(bl); });
  smile(head, 0, -.2, .47, .06);
  // arms
  function arm(x) {
    var a = new THREE.Group(); a.position.set(x, 1.56, 0);
    a.add(mesh(G.sph, hood, 0, -.27, 0, .16, .34, .17));
    a.add(mesh(G.sph, hoodD, 0, -.56, 0, .15, .06, .15));
    a.add(mesh(G.sph, skin, 0, -.68, 0, .13));
    return a;
  }
  var armL = arm(-.6), armR = arm(.6);
  var pick = new THREE.Group(); pick.position.set(0, -.7, .05);
  var handle = mesh(G.cyl, wood, 0, 0, .38, .05, .95, .05); handle.rotation.x = Math.PI / 2; pick.add(handle);
  pick.add(mesh(rbox(.18, .2, .2, .05), mat('#ffd23f', { r: .4, m: .3 }), 0, 0, .82));
  var tip1 = mesh(G.cone, steel, 0, .28, .82, .08, .4, .08); pick.add(tip1);
  var tip2 = mesh(G.cone, steel, 0, -.28, .82, .08, .4, .08); tip2.rotation.x = Math.PI; pick.add(tip2);
  armR.add(pick);
  rig.add(legL, legR, torso, head, armL, armR);
  outline(rig, .035);
  player.add(rig);
  player.userData = { rig: rig, torso: torso, head: head, eyes: eyes, armL: armL, armR: armR, legL: legL, legR: legR, pick: pick, vy: 0, walk: 0, swing: 0, blink: 2 };
  if (me) { var ring = mesh(new THREE.RingGeometry(.7, .9, 32), mat('#C6FF3D', { e: '#C6FF3D', ei: .8, op: .6 }), 0, .14, 0, 1, 1, 1, false); ring.rotation.x = -Math.PI / 2; player.add(ring); }
  return player;
}
var player = makeAvatar('#2fb8a8', '#23978a', true);
scene.add(player);

// ------------------------------------------------------------------ pets
function petMesh(spId, shiny, golden) {
  var s = SP[spId], g = new THREE.Group(), gl = s.glow;
  var bm = mat(s.body, gl || shiny ? { e: gl || '#fff6a0', ei: shiny ? .35 : .16 } : {}), am = mat(s.acc, gl ? { e: gl, ei: .5 } : {});
  if (golden) { bm = mat('#ffcf33', { e: '#ff9f00', ei: .3, m: .55, r: .28 }); am = mat('#fff0a0', { e: '#ffc800', ei: .45, m: .4, r: .3 }); }
  var light = mat(new THREE.Color(s.body).lerp(new THREE.Color('#ffffff'), .45).getStyle());
  var eyes = [];
  function face(y, z, sp, sz, beak) {
    eyes.push(eye(g, -sp, y, z, sz), eye(g, sp, y, z, sz));
    [-1, 1].forEach(function (k) { g.add(mesh(G.sph, BLUSH, k * (sp + sz * .9), y - sz * 1.05, z - .06, sz * .55, sz * .35, sz * .25, false)); });
    if (!beak) smile(g, 0, y - sz * 1.25, z + .02, sz * .32);
  }
  var sh = s.shape;
  if (sh === 'mite') {
    g.add(mesh(G.sph, bm, 0, .55, 0, .5, .45, .55));
    g.add(mesh(G.sph, mat(s.acc, { e: s.acc, ei: 1.2 }), 0, .6, .4, .19, .19, .12));
    g.add(mesh(G.sph, mat(s.acc, { e: s.acc, ei: .6, op: .3 }), 0, .6, .4, .36, .36, .2, false));
    eyes.push(eye(g, -.19, .82, .4, .13), eye(g, .19, .82, .4, .13));
    [-1, 1].forEach(function (k) { var an = mesh(G.cyl, bm, k * .18, 1.05, .2, .03, .45, .03); an.rotation.z = -k * .4; g.add(an); g.add(mesh(G.sph, am, k * .32, 1.27, .22, .08)); });
    [-1, 1].forEach(function (k) { var w = mesh(G.sph, mat('#eaffc0', { op: .45, e: '#C6FF3D', ei: .4 }), k * .45, .85, -.1, .4, .08, .22, false); w.rotation.z = k * .3; w.userData.wing = k; g.add(w); });
    for (var lg = 0; lg < 3; lg++) [-1, 1].forEach(function (k) { var l = mesh(G.cyl, bm, k * .42, .22, .2 - lg * .22, .03, .3, .03); l.rotation.z = k * .9; g.add(l); });
  } else if (sh === 'jelly') {
    var dome = mesh(HEMI, mat(s.body, { op: .88, e: gl, ei: .35 }), 0, .42, 0, .56, .62, .56); g.add(dome);
    g.add(mesh(HEMI, mat('#ffffff', { e: '#c8f4ff', ei: .5 }), 0, .45, 0, .4, .45, .4));
    face(.66, .5, .17, .12);
    for (var t = 0; t < 6; t++) { var a = t / 6 * Math.PI * 2, te = mesh(G.cyl, am, Math.cos(a) * .32, .2, Math.sin(a) * .32, .05, .5, .05); te.userData.tent = t; g.add(te); }
    g.add(mesh(G.cyl, mat(s.acc), 0, .42, 0, .56, .06, .56));
  } else {
    var bird = sh === 'owl' || sh === 'bee';
    g.add(mesh(G.sph, bm, 0, .45, -.05, bird ? .45 : .42, bird ? .46 : .36, bird ? .42 : .5));
    var headY = bird ? .7 : .8, headZ = bird ? .12 : .3;
    if (!bird) {
      g.add(mesh(G.sph, bm, 0, headY, headZ, .4, .37, .36));
      g.add(mesh(G.sph, light, 0, headY - .1, headZ + .22, .2, .14, .14));
      g.add(mesh(G.sph, light, 0, .36, .22, .26, .22, .2));
    }
    var fz = bird ? .4 : headZ + .3, fy = bird ? .64 : headY + .04;
    face(fy, fz, bird ? .16 : .15, sh === 'owl' ? .15 : .12, sh === 'owl');
    if (!bird) [-1, 1].forEach(function (k) {
      g.add(mesh(G.sph, bm, k * .2, .14, .2, .12, .14, .13)); g.add(mesh(G.sph, light, k * .2, .07, .3, .08, .05, .05, false));
      g.add(mesh(G.sph, bm, k * .2, .14, -.3, .12, .14, .12));
    });
    if (sh === 'bunny') {
      [-1, 1].forEach(function (k) { var ear = mesh(G.sph, bm, k * .14, 1.22, .24, .1, .37, .08); ear.rotation.z = -k * .2; ear.userData.ear = k; g.add(ear); g.add(mesh(G.sph, mat('#ff9ec7'), k * .14, 1.22, .3, .055, .26, .04, false)); });
      g.add(mesh(G.sph, am, 0, .5, -.56, .17));
      g.add(mesh(G.sph, mat('#ff7eb0'), 0, headY - .04, headZ + .37, .05, .04, .04, false));
    } else if (sh === 'pup') {
      [-1, 1].forEach(function (k) { var ear = mesh(G.sph, am, k * .35, .88, .28, .1, .25, .15); ear.rotation.z = k * .5; ear.userData.ear = k; g.add(ear); });
      g.add(mesh(G.sph, DARK, 0, headY - .05, headZ + .37, .07, .055, .05, false));
      var tail = mesh(G.cyl, am, 0, .62, -.55, .06, .38, .06); tail.rotation.x = -.7; tail.userData.tail = 1; g.add(tail);
      g.add(mesh(G.tor, mat('#ff4f6d'), 0, .6, .14, .28, .28, .5));
    } else if (sh === 'fox') {
      [-1, 1].forEach(function (k) { g.add(mesh(G.cone, bm, k * .19, 1.12, .26, .12, .32, .09)); g.add(mesh(G.cone, am, k * .19, 1.1, .3, .07, .2, .04, false)); });
      g.add(mesh(G.sph, am, 0, .7, .55, .18, .12, .13, false));
      g.add(mesh(G.sph, DARK, 0, headY - .06, headZ + .4, .05, .04, .04, false));
      var ft = group(mesh(G.cone, bm, 0, 0, 0, .22, .75, .22), mesh(G.sph, am, 0, .4, 0, .14)); ft.position.set(0, .6, -.75); ft.rotation.x = -1.1; ft.userData.tail = 1; g.add(ft);
    } else if (sh === 'lion') {
      var mane = mesh(G.tor, am, 0, headY, headZ - .05, .4, .4, .55); g.add(mane);
      for (var mq = 0; mq < 10; mq++) { var ma = mq / 10 * Math.PI * 2; g.add(mesh(G.sph, am, Math.cos(ma) * .42, headY + Math.sin(ma) * .4, headZ - .1, .14, .14, .12)); }
      [-1, 1].forEach(function (k) { g.add(mesh(G.sph, bm, k * .26, 1.08, .28, .1)); });
      g.add(mesh(G.sph, DARK, 0, headY - .05, headZ + .37, .06, .045, .04, false));
      var lt = group(mesh(G.cyl, bm, 0, 0, 0, .04, .5, .04), mesh(G.sph, am, 0, .28, 0, .1)); lt.position.set(0, .55, -.6); lt.rotation.x = -.9; lt.userData.tail = 1; g.add(lt);
    } else if (sh === 'deer') {
      var horn = mesh(G.cone, mat(s.acc, { e: '#ffd23f', ei: .7 }), 0, 1.28, .38, .08, .52, .08); horn.rotation.x = .35; g.add(horn);
      [-1, 1].forEach(function (k) { var ear = mesh(G.sph, bm, k * .32, 1.0, .22, .06, .17, .1); ear.rotation.z = k * .8; g.add(ear); });
      g.add(mesh(G.sph, mat('#ff9ec7'), 0, headY - .05, headZ + .37, .05, .04, .04, false));
      var dtl = mesh(G.sph, light, 0, .55, -.55, .12); g.add(dtl);
    } else if (sh === 'drake') {
      [-1, 1].forEach(function (k) { var hn = mesh(G.cone, am, k * .17, 1.14, .2, .06, .28, .06); hn.rotation.z = -k * .3; g.add(hn); });
      [-1, 1].forEach(function (k) { var w = mesh(G.cone, mat(s.acc, { e: '#ffb000', ei: .3 }), k * .5, .75, -.1, .32, .05, .5); w.rotation.z = k * 1.3; w.userData.wing = k; g.add(w); });
      var dt = mesh(G.cone, bm, 0, .45, -.7, .15, .6, .15); dt.rotation.x = -1.6; dt.userData.tail = 1; g.add(dt);
      for (var sp = 0; sp < 3; sp++) g.add(mesh(G.cone, am, 0, .82 - sp * .06, .05 - sp * .22, .06, .16, .06));
    } else if (sh === 'owl') {
      [-1, 1].forEach(function (k) { var tf = mesh(G.cone, am, k * .24, 1.0, .05, .08, .24, .08); tf.rotation.z = -k * .3; g.add(tf); });
      g.add(mesh(G.sph, mat('#ffffff', { r: .8 }), 0, .4, .3, .3, .28, .14));
      g.add(mesh(G.cone, mat('#ffb300'), 0, .5, .5, .06, .13, .06)).children;
      g.children[g.children.length - 1].rotation.x = Math.PI;
      [-1, 1].forEach(function (k) { var w = mesh(G.sph, am, k * .46, .5, -.02, .12, .3, .28); w.userData.wing = k; g.add(w); });
      [-1, 1].forEach(function (k) { g.add(mesh(G.sph, mat('#ffb300'), k * .14, .02, .12, .08, .05, .12)); });
    } else if (sh === 'bee') {
      [.32, .5].forEach(function (yy) { g.add(mesh(G.cyl, am, 0, yy, -.05, .455, .06, .43, false)); });
      [-1, 1].forEach(function (k) { g.add(mesh(G.cone, bm, k * .2, .97, .05, .1, .24, .08)); });
      [-1, 1].forEach(function (k) { var w = mesh(G.sph, mat('#ffffff', { op: .55 }), k * .42, .85, -.15, .32, .06, .2, false); w.userData.wing = k; g.add(w); });
      g.add(mesh(G.cone, DARK, 0, .4, -.52, .06, .16, .06)); g.children[g.children.length - 1].rotation.x = -Math.PI / 2;
    }
  }
  if (shiny) for (var q = 0; q < 5; q++) { var st = mesh(G.oct, mat('#fff6a0', { e: '#ffe14d', ei: 1 }), 0, 0, 0, .07, .07, .07, false); st.userData.spark = q; g.add(st); }
  outline(g, .028);
  var rc = RAR[s.r].c, aura = mesh(new THREE.RingGeometry(.35, .5, 24), mat(rc, { e: rc, ei: .9, op: .55 }), 0, .03, 0, 1, 1, 1, false);
  aura.rotation.x = -Math.PI / 2; aura.userData.aura = 1; g.add(aura);
  g.userData.eyes = eyes; g.userData.blink = 1 + Math.random() * 3;
  return g;
}
function animatePet(g, t, moving, fly, dt) {
  var ud = g.userData;
  g.children.forEach(function (c) {
    var u = c.userData;
    if (u.wing) c.rotation.z = u.wing * (.3 + Math.sin(t * 22) * .5);
    if (u.tail) c.rotation.y = Math.sin(t * (moving ? 14 : 7)) * .5;
    if (u.ear) c.rotation.x = Math.sin(t * 6 + u.ear) * .12;
    if (u.tent != null) c.rotation.x = Math.sin(t * 4 + u.tent) * .3;
    if (u.spark != null) { var a = t * 2 + u.spark * 1.26; c.position.set(Math.cos(a) * .6, .6 + Math.sin(t * 3 + u.spark) * .3, Math.sin(a) * .6); c.rotation.y = t * 4; }
    if (u.aura) c.position.y = fly ? -g.position.y + .05 : .03;
  });
  if (ud.eyes) {
    ud.blink -= dt || .016;
    var sy = ud.blink < .12 ? .15 : 1;
    if (ud.blink < 0) ud.blink = 2 + Math.random() * 3;
    ud.eyes.forEach(function (e) { e.scale.y = sy; });
  }
}

// pet preview renderer (cards, hatch reveal)
var prev = null;
function preview() {
  if (prev) return prev;
  var c = document.createElement('canvas'); c.width = 256; c.height = 256;
  var r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(256, 256, false);
  var s = new THREE.Scene(); s.add(new THREE.HemisphereLight('#ffffff', '#c8d8ff', .9));
  var dl = new THREE.DirectionalLight('#ffffff', .7); dl.position.set(2, 4, 3); s.add(dl);
  var cam = new THREE.PerspectiveCamera(32, 1, .1, 50); cam.position.set(0, 1.5, 4.2); cam.lookAt(0, .6, 0);
  prev = { c: c, r: r, s: s, cam: cam, cur: null, cache: {} };
  return prev;
}
function petImg(spId) {
  var p = preview();
  if (p.cache[spId]) return p.cache[spId];
  var m = petMesh(spId, false); m.rotation.y = -.5; p.s.add(m);
  p.r.render(p.s, p.cam);
  var url = p.c.toDataURL('image/png'); p.s.remove(m);
  p.cache[spId] = url; return url;
}

var petObjs = []; // world pets
function rebuildPets() {
  petObjs.forEach(function (o) { scene.remove(o.g); });
  petObjs = eqPets().map(function (p, i) {
    var g = petMesh(p.sp, p.sh, p.gd), pos = player.position.clone(); pos.x += rnd(-1, 1); pos.y = 0;
    g.position.copy(pos); scene.add(g);
    return { p: p, g: g, i: i, hop: Math.random() * 6, pos: pos, cd: Math.random() * .5, atk: -1, hit: false };
  });
  updateHUD(true);
}

// ------------------------------------------------------------------ builds
var buildObjs = {}, pads = {}, eggPads = [], statueObj = null;
function dropperMesh(b) {
  var s = b.big ? 1.45 : 1, tint = b.val >= 600 ? '#C6FF3D' : b.val >= 150 ? '#ff7eb6' : b.val >= 45 ? '#a552ff' : b.val >= 20 ? '#2f8cff' : b.val >= 8 ? '#2fc24a' : b.val >= 4 ? '#ff9a3d' : '#ffd23f';
  if (b.sky) {
    var sk = group(
      mesh(G.cyl, mat('#ffffff'), 0, 0, 0, 2.2, .8, 2.2), mesh(G.sph, mat('#ffffff'), 1.6, .2, .4, 1.3, .9, 1.1), mesh(G.sph, mat('#ffffff'), -1.6, .1, -.3, 1.2, .8, 1),
      mesh(G.cone, mat(tint, { e: tint, ei: .6 }), 0, -.8, 0, .6, .8, .6), mesh(G.tor, mat(tint, { e: tint, ei: .8 }), 0, .5, 0, 1.3, 1.3, 1.3)
    );
    sk.children[4].rotation.x = Math.PI / 2; sk.position.set(b.x, 9, b.z); sk.userData.spin = sk.children[4];
    return sk;
  }
  var trimM = mat('#3b4252', { r: .45, m: .3 });
  var g = group(
    mesh(rbox(2.3 * s, .4 * s, 2.3 * s, .12 * s), mat('#cfd6e2'), 0, .2 * s, 0),
    mesh(rbox(2 * s, 2.9 * s, 2 * s, .25 * s), mat('#eef2f8'), 0, 1.8 * s, 0),
    mesh(rbox(2.3 * s, .55 * s, 2.3 * s, .2 * s), mat(tint), 0, 3.35 * s, 0),
    mesh(rbox(1.1 * s, .9 * s, .25 * s, .12 * s), trimM, 0, 2.15 * s, 1.02 * s),
    mesh(G.cyl, mat(tint, { e: tint, ei: .4 }), 0, 3.95 * s, 0, .5 * s, .7 * s, .5 * s)
  );
  var lamp = mesh(G.sph, mat(tint, { e: tint, ei: .9 }), 0, 4.55 * s, 0, .35 * s); g.add(lamp);
  g.add(mesh(rbox(.8 * s, .6 * s, .12 * s, .1 * s), mat('#ffe27a', { e: '#ffc800', ei: .6 }), 0, 1.4 * s, 1.02 * s)); // window full of gold
  [-1, 1].forEach(function (k) { g.add(mesh(G.cyl, trimM, k * 1.05 * s, 1.8 * s, 1.05 * s, .09 * s, 2.9 * s, .09 * s)); });
  for (var bo = 0; bo < 4; bo++) g.add(mesh(G.sph, trimM, (bo % 2 ? .8 : -.8) * s, (bo < 2 ? 3.1 : .55) * s, 1.02 * s, .07 * s, .07 * s, .04 * s, false));
  // spout reaches over the belt
  g.add(mesh(rbox(.8, .55, 2.2, .2), trimM, 0, 2.2 * s, 2.3 * s));
  g.add(mesh(G.cyl, mat(tint), 0, 2.05 * s, 3.3 * s, .32, .25, .32));
  g.position.set(b.x, 0, b.z); g.userData.light = lamp;
  return g;
}
function makeBuild(b) {
  var g;
  switch (b.kind) {
    case 'dropper': g = dropperMesh(b); if (!b.sky) addCol(b.x, b.z, b.big ? 1.8 : 1.4, b.id); break;
    case 'hatchery':
      g = new THREE.Group();
      var hw = mat('#fff3d9'), pink = mat('#ff9ec7'), wt = mat('#ffffff');
      g.add(mesh(rbox(7.6, .45, 5.6, .15), mat('#e6dccb'), 0, .22, 0));
      g.add(mesh(rbox(7, 4, 5, .35), hw, 0, 2.4, 0));
      g.add(mesh(roofGeo(8.2, 3, 6), pink, 0, 4.4, 0));
      g.add(mesh(rbox(7.4, .3, 5.4, .1), wt, 0, 4.35, 0));
      g.add(mesh(rbox(2.2, 2.9, .24, .15), wt, 0, 1.9, 2.53));
      g.add(mesh(rbox(1.8, 2.6, .26, .12), mat('#ff7eb6'), 0, 1.75, 2.58));
      var rw = mesh(G.cyl, mat('#bfe6ff', { e: '#dff4ff', ei: .35 }), -2.3, 2.6, 2.52, .8, .12, .8); rw.rotation.x = Math.PI / 2; g.add(rw);
      var rt = mesh(G.tor, wt, -2.3, 2.6, 2.56, .8, .8, .5); g.add(rt);
      var rw2 = mesh(G.cyl, mat('#bfe6ff', { e: '#dff4ff', ei: .35 }), 2.3, 2.6, 2.52, .8, .12, .8); rw2.rotation.x = Math.PI / 2; g.add(rw2);
      g.add(mesh(G.tor, wt, 2.3, 2.6, 2.56, .8, .8, .5));
      g.add(mesh(rbox(3.4, .9, .2, .3), mat('#ffffff'), 0, 3.75, 2.62));
      g.add(mesh(G.sph, mat('#a8e67f', { e: '#7bd65a', ei: .3 }), -1.2, 3.75, 2.75, .28, .36, .12));
      g.add(mesh(G.sph, mat('#8fd8ff', { e: '#5fb8ff', ei: .3 }), 0, 3.75, 2.75, .28, .36, .12));
      g.add(mesh(G.sph, mat('#ffc61a', { e: '#ffb800', ei: .3 }), 1.2, 3.75, 2.75, .28, .36, .12));
      g.add(mesh(G.sph, mat('#a8e67f', { e: '#7bd65a', ei: .3 }), 0, 7.6, 0, .7, .9, .7));
      g.add(mesh(rbox(.8, 1.6, .8, .12), mat('#c9826b'), 2.2, 6.1, -1));
      g.position.set(b.x, 0, b.z); g.rotation.y = Math.PI; addCol(b.x, b.z, 3.6, b.id); break;
    case 'nest':
      g = group(mesh(G.cyl, mat('#9fd8ff'), 0, .5, 0, 2.2, 1, 2.2), mesh(G.tor, mat('#5fb8ff', { e: '#5fb8ff', ei: .4 }), 0, 1.1, 0, 2, 2, 2));
      g.children[1].rotation.x = Math.PI / 2;
      for (var c = 0; c < 6; c++) { var a = c / 6 * Math.PI * 2, cr = mesh(G.oct, mat('#8fd8ff', { e: '#5fb8ff', ei: .5 }), Math.cos(a) * 2.6, 1.2, Math.sin(a) * 2.6, .45, 1, .45); g.add(cr); }
      g.position.set(b.x, 0, b.z); break;
    case 'shrine':
      g = group(mesh(G.cyl, mat('#fff3b0'), 0, .4, 0, 2.6, .8, 2.6));
      for (var p = 0; p < 4; p++) { var pa = p / 4 * Math.PI * 2 + .78; g.add(mesh(G.cyl, mat('#ffd23f', { e: '#ffb800', ei: .3 }), Math.cos(pa) * 2.2, 2.2, Math.sin(pa) * 2.2, .25, 3.6, .25)); }
      g.add(mesh(G.cyl, mat('#ffc61a', { e: '#ffb800', ei: .3 }), 0, 4.1, 0, 2.8, .4, 2.8));
      g.position.set(b.x, 0, b.z); break;
    case 'walls':
      g = new THREE.Group(); var wm = mat('#ffffff'), tm = mat('#7fb8ff');
      [[0, -22, 44, 1, 0], [-22, 0, 1, 44, 0], [-12.5, 22, 19, 1, 0], [12.5, 22, 19, 1, 0], [22, -12.5, 1, 19, 0], [22, 12.5, 1, 19, 0]].forEach(function (w) {
        g.add(mesh(G.box, wm, w[0], .9, w[1], w[2], 1.8, w[3])); g.add(mesh(G.box, tm, w[0], 1.9, w[1], w[2] + .2, .25, w[3] + .2));
      });
      [[-3, 22], [3, 22], [22, -3], [22, 3]].forEach(function (q) { g.add(mesh(G.box, tm, q[0], 1.6, q[1], 1.4, 3.2, 1.4)); g.add(mesh(G.sph, mat('#C6FF3D', { e: '#C6FF3D', ei: .8 }), q[0], 3.5, q[1], .4)); });
      break;
    case 'lounge':
      g = group(
        mesh(G.cyl, mat('#ffe9a8'), 0, .3, 0, 2.2, .6, 2.2), mesh(G.tor, mat('#ff9ec7'), 0, .65, 0, 2, 2, 2.6),
        mesh(G.box, mat('#ffffff'), -1.6, 1.4, -1.6, .25, 2.8, .25), mesh(G.box, mat('#ffffff'), 1.6, 1.4, -1.6, .25, 2.8, .25), mesh(G.box, mat('#7fb8ff'), 0, 2.9, -1.6, 3.6, .5, .5)
      );
      g.children[1].rotation.x = Math.PI / 2; g.position.set(b.x, 0, b.z); break;
    case 'arch':
      var ac = b.mult === 2 ? '#ffd23f' : '#ff7eb6';
      g = group(mesh(G.tor, mat(ac, { e: ac, ei: .5 }), 0, 1, 0, 2.2, 2.6, 2.2), mesh(G.box, mat('#ffffff'), 0, .3, -1.9, .4, .6, .4), mesh(G.box, mat('#ffffff'), 0, .3, 1.9, .4, .6, .4));
      g.children[0].rotation.y = Math.PI / 2; g.position.set(b.x, 0, b.z);
      if (b.mult !== 2) g.add(mesh(G.tor, mat('#8fd3ff', { e: '#8fd3ff', ei: .5 }), 0, 1, 0, 1.8, 2.2, 1.8));
      if (g.children[3]) g.children[3].rotation.y = Math.PI / 2;
      break;
    case 'fountain':
      g = group(mesh(G.cyl, mat('#dfe7f2'), 0, .45, 0, 3, .9, 3), mesh(G.cyl, mat('#5fc0ff', { e: '#2f8cff', ei: .2, r: .2 }), 0, .85, 0, 2.6, .1, 2.6), mesh(G.cyl, mat('#dfe7f2'), 0, 1.5, 0, .4, 2, .4), mesh(G.sph, mat('#6cff8a', { e: '#2fc24a', ei: .6 }), 0, 2.8, 0, .6));
      g.userData.spin = g.children[3]; g.position.set(b.x, 0, b.z); addCol(b.x, b.z, 3.1, b.id); break;
    case 'tower':
      g = group(mesh(G.cyl, mat('#e8edf5'), 0, 5, 0, 1.6, 10, 1.6), mesh(G.cyl, mat('#7fb8ff'), 0, 10.2, 0, 2.2, .6, 2.2), mesh(G.sph, mat('#C6FF3D', { e: '#C6FF3D', ei: 1 }), 0, 11.6, 0, 1.2));
      g.userData.bob = g.children[2];
      g.position.set(b.x, 0, b.z); addCol(b.x, b.z, 1.9, b.id); break;
    case 'bridge':
      g = group(mesh(G.box, mat('#c8843a'), 0, .35, 0, 5, .3, 6));
      [-2.4, 2.4].forEach(function (x) { g.add(mesh(G.box, mat('#9b6b43'), x, .9, 0, .25, .9, 6)); });
      g.position.set(b.x, 0, -18); break;
    case 'statue':
      g = group(mesh(G.cyl, mat('#e7dcff'), 0, .6, 0, 2, 1.2, 2), mesh(G.sph, mat('#b98cff', { e: '#a552ff', ei: .4 }), 0, 2.6, 0, 1.1, 1.3, 1.1), mesh(G.tor, mat('#C6FF3D', { e: '#C6FF3D', ei: .8 }), 0, 2.6, 0, 1.6, 1.6, 1.6));
      g.userData.spin = g.children[2]; g.position.set(b.x, 0, b.z); addCol(b.x, b.z, 2.1, b.id); statueObj = g;
      statueLabel = label(512, 200, 4.4); statueLabel.position.set(0, 5.2, 0); g.add(statueLabel); break;
    default: g = null;
  }
  return g;
}
var statueLabel = null;
function placeBuild(b, pop) {
  var g = makeBuild(b);
  if (!g) return;
  scene.add(g); buildObjs[b.id] = g;
  if (pop) { g.userData.pop = 0; g.scale.setScalar(.01); }
}
function nextBuilds() { return BUILDS.filter(function (b) { return !has(b.id); }).slice(0, 3); }
function refreshPads() {
  var want = {}; nextBuilds().forEach(function (b) { want[b.id] = b; });
  Object.keys(pads).forEach(function (id) { if (!want[id]) { scene.remove(pads[id].g); delete pads[id]; } });
  Object.keys(want).forEach(function (id) {
    if (pads[id]) return;
    var b = want[id];
    var g = group(
      mesh(G.cyl, mat('#2fc24a', { e: '#2fc24a', ei: .5 }), 0, .2, 0, 1.6, .16, 1.6, false),
      mesh(G.cyl, mat('#C6FF3D', { e: '#C6FF3D', ei: .4, op: .18 }), 0, 4, 0, 1.2, 8, 1.2, false)
    );
    var ring = mesh(new THREE.RingGeometry(1.5, 1.8, 32), mat('#ffffff', { e: '#ffffff', ei: .6, op: .8 }), 0, .3, 0, 1, 1, 1, false); ring.rotation.x = -Math.PI / 2; g.add(ring);
    var lb = label(512, 200, 3.6); lb.position.y = 3; g.add(lb);
    g.position.set(b.x, 0, b.z);
    if (b.z <= -11 && b.z > -20) g.position.z = -8.7; // stand on the near side of the belt
    if (b.kind === 'bridge') g.position.z = -14.5;
    scene.add(g);
    pads[id] = { b: b, g: g, ring: ring, lb: lb, inside: false };
  });
  drawPadLabels(true);
}
function drawPadLabels() {
  Object.keys(pads).forEach(function (id) {
    var p = pads[id], ok = S.gold >= p.b.cost;
    drawLabel(p.lb, p.b.name, fmt(p.b.cost) + ' gold', ok ? '#8dff6a' : '#ffb3b3');
  });
}
function buy(p) {
  var b = p.b;
  if (S.gold < b.cost) { SFX.no(); toast('Need ' + fmt(b.cost - S.gold) + ' more gold for ' + b.name, 'bad'); return; }
  S.gold -= b.cost; S.built[b.id] = 1; dirty = true; questAdd('build', 1);
  scene.remove(p.g); delete pads[b.id];
  placeBuild(b, true);
  SFX.buy(); burst(p.g.position, 18, '#C6FF3D');
  toast(b.name + ' built' + (b.desc ? ': ' + b.desc : ''), 'good');
  afterBuild(b);
  refreshPads();
  var nb = nextBuilds();
  if (nb.some(function (x) { return x.id === 'canyon'; }) && b.id !== 'canyon' && !S.tipCanyon) { S.tipCanyon = 1; toast('A new build is waiting at the river past Meadow Field'); }
  updateHUD(true); save();
}
function afterBuild(b) {
  if (b.kind === 'lounge') toast('You can bring ' + slots() + ' pets now. Open Pets to add one.', 'gold');
  if (b.kind === 'hatchery' || b.kind === 'nest' || b.kind === 'shrine') refreshEggs();
  if (b.kind === 'bridge') { canyonSign.material.opacity = 1; }
  if (b.kind === 'statue') toast('Walk onto the Rebirth Statue to rebirth', 'gold');
}

// egg pedestals
function refreshEggs() {
  EGGS.forEach(function (e) {
    if (!has(e.need) || eggPads.some(function (p) { return p.e === e; })) return;
    var egg = mesh(G.sph, mat(e.color, { e: e.color, ei: .25 }), 0, 1.9, 0, .8, 1, .8);
    var dots = [];
    for (var i = 0; i < 6; i++) { var a = i / 6 * Math.PI * 2; var d = mesh(G.sph, mat(e.spot), Math.cos(a) * .76, 1.9 + (i % 2 ? .3 : -.2), Math.sin(a) * .76, .16, .16, .08, false); d.lookAt(0, 1.9, 0); dots.push(d); }
    var g = group(mesh(G.cyl, mat('#ffffff'), 0, .4, 0, 1.2, .8, 1.2), mesh(G.cyl, mat(e.color, { e: e.color, ei: .5 }), 0, .85, 0, 1.3, .1, 1.3), egg);
    dots.forEach(function (d) { egg.add(d); d.position.sub(egg.position); d.position.divide(egg.scale); d.scale.divide(egg.scale); });
    var lb = label(512, 200, 3.2); lb.position.y = 5; g.add(lb); drawLabel(lb, e.name, fmt(e.cost) + ' gold', '#ffd23f');
    g.position.set(e.x, 0, e.z); scene.add(g); addCol(e.x, e.z, 1.2, 'egg');
    eggPads.push({ e: e, g: g, egg: egg, inside: false });
  });
}

// ------------------------------------------------------------------ gold nuggets on the belt
var NUG_MAX = 140, nugGeo = new THREE.IcosahedronGeometry(.32, 0), nugs = [], nugMat = [mat('#ffc21a', { e: '#ff9a00', ei: .25, r: .3, m: .3 }), mat('#fff08a', { e: '#ffd000', ei: .6, r: .2, m: .4 }), mat('#ff9ad8', { e: '#ff5ab8', ei: .6, r: .2, m: .4 })];
for (var ni = 0; ni < NUG_MAX; ni++) { var nm = new THREE.Mesh(nugGeo, nugMat[0]); nm.castShadow = true; nm.visible = false; scene.add(nm); nugs.push({ m: nm, on: false }); }
var dropTimers = {};
function spawnNug(d) {
  var n = nugs.find(function (q) { return !q.on; });
  var val = d.val;
  if (!n) { S.vault += val * beltMult(); return; }
  n.on = true; n.val = val; n.m.visible = true; n.m.material = nugMat[0];
  if (d.sky) { n.m.position.set(d.x, 8, BELT_Z); n.vy = 0; }
  else { n.m.position.set(d.x, 2.2 * (d.big ? 1.45 : 1), d.z + 3.3 * (d.big ? 1.2 : 1)); n.vy = 0; }
  n.stage = 0; n.m.scale.setScalar(d.val >= 150 ? 1.5 : d.val >= 20 ? 1.2 : 1);
}
function updateNugs(dt) {
  var speed = hasW('belt') ? 6 : 4;
  for (var i = 0; i < nugs.length; i++) {
    var n = nugs[i]; if (!n.on) continue;
    var p = n.m.position;
    if (p.y > .9 || Math.abs(p.z - BELT_Z) > .05) {
      n.vy -= 30 * dt; p.y = Math.max(.88, p.y + n.vy * dt);
      p.z += (BELT_Z - p.z) * Math.min(1, dt * 6);
      if (p.y <= .88) { n.vy = 0; p.z = BELT_Z; }
    } else {
      p.x -= speed * dt;
    }
    n.m.rotation.x += dt * 4; n.m.rotation.y += dt * 3;
    if (hasW('arch1') && p.x < -8 && n.m.material === nugMat[0]) n.m.material = nugMat[1];
    if (hasW('arch2') && p.x < -10.5 && n.m.material !== nugMat[2]) n.m.material = nugMat[2];
    if (p.x < VAULT.x + 2.2) {
      n.on = false; n.m.visible = false;
      if (!V.on) S.vault += n.val * beltMult();
    }
  }
}

// ------------------------------------------------------------------ crystals (dig spots)
var crystals = [], target = null, targetLocked = false;
var ROCK = mat('#a0a8b8', { r: .9 }), ROCK2 = mat('#8a93a6', { r: .9 });
var cidN = 0;
function spawnCrystal(z, opt) {
  var tot = z.kinds.reduce(function (a, k) { return a + k.w; }, 0), r = Math.random() * tot, kind = z.kinds[0];
  for (var i = 0; i < z.kinds.length; i++) { r -= z.kinds[i].w; if (r <= 0) { kind = z.kinds[i]; break; } }
  var x, zz, tries = 0;
  if (opt) { kind = opt.kind; x = opt.x; zz = opt.z; tries = 99; }
  else do { x = rnd(z.x0 + 2, z.x1 - 2); zz = rnd(z.z0 + 2, z.z1 - 2); tries++; }
  while (tries < 30 && (crystals.some(function (c) { return Math.hypot(c.x - x, c.z - zz) < 4; }) || colliders.some(function (c) { return c.r && Math.hypot(c.x - x, c.z - zz) < (c.keep || c.r + 2); })));
  var g = new THREE.Group(), s = kind.s, pieces = [], core = null, lid = null;
  var cm = new THREE.MeshStandardMaterial({ color: kind.col, roughness: .25, metalness: kind.chest ? .1 : .25, emissive: new THREE.Color(kind.col), emissiveIntensity: .3 });
  // rocky base
  var base = mesh(G.ico, ROCK, 0, .12 * s, 0, 1.05 * s, .32 * s, 1.05 * s); base.rotation.y = Math.random() * 3; g.add(base);
  for (var pb = 0; pb < 4; pb++) { var pa = pb / 4 * Math.PI * 2 + rnd(0, 1); g.add(mesh(G.ico, ROCK2, Math.cos(pa) * 1.05 * s, .08, Math.sin(pa) * 1.05 * s, .22 * s, .16 * s, .22 * s)); }
  if (kind.chest) {
    var wood = new THREE.MeshStandardMaterial({ color: kind.col, roughness: .6 }), trim = mat('#ffd23f', { e: '#ffb800', ei: .35, r: .35, m: .4 });
    core = group(mesh(rbox(1.6 * s, .9 * s, 1.1 * s, .12 * s), wood, 0, 0, 0));
    core.add(mesh(rbox(1.66 * s, .14 * s, 1.16 * s, .05 * s), trim, 0, .3 * s, 0));
    [-1, 1].forEach(function (k) { core.add(mesh(rbox(.14 * s, .92 * s, 1.14 * s, .04 * s), trim, k * .55 * s, 0, 0)); });
    core.add(mesh(G.sph, mat('#ffe27a', { e: '#ffd000', ei: .9 }), 0, .45 * s, 0, .62 * s, .2 * s, .4 * s));
    core.position.y = .62 * s; g.add(core);
    lid = new THREE.Group(); lid.position.set(0, 1.07 * s, -.55 * s);
    var lm = mesh(rbox(1.62 * s, .38 * s, 1.12 * s, .16 * s), wood, 0, .14 * s, .55 * s); lid.add(lm);
    lid.add(mesh(rbox(.3 * s, .34 * s, .1 * s, .04 * s), trim, 0, 0, 1.12 * s));
    g.add(lid);
    cm = wood;
  } else if (kind.pile) {
    core = new THREE.Group(); core.position.y = .2 * s; g.add(core);
    var nm = [cm, mat('#ffe27a', { e: '#ffc800', ei: .5, r: .2, m: .5 })];
    for (var n = 0; n < 11; n++) {
      var ang = n * 2.4, rr2 = n < 5 ? .5 : n < 9 ? .3 : 0, yy = n < 5 ? .1 : n < 9 ? .42 : .7;
      var nug = mesh(G.ico, nm[n % 2], Math.cos(ang) * rr2 * s, yy * s, Math.sin(ang) * rr2 * s, .3 * s, .26 * s, .3 * s);
      nug.rotation.set(rnd(0, 3), rnd(0, 3), 0); core.add(nug); pieces.push(nug);
    }
    pieces.reverse(); // top nuggets come off first
    core.add(mesh(G.cyl, nm[1], 0, .05, 0, .6 * s, .12, .6 * s));
  } else {
    core = mesh(G.oct, cm, 0, .95 * s, 0, .55 * s, 1.15 * s, .55 * s); core.rotation.y = .4; g.add(core);
    for (var k = 0; k < 6; k++) {
      var a2 = k / 6 * Math.PI * 2 + rnd(-.3, .3), dist = rnd(.45, .7) * s, hh = rnd(.45, .8) * s;
      var piece = mesh(G.oct, cm, Math.cos(a2) * dist, hh * .55, Math.sin(a2) * dist, .26 * s, hh, .26 * s);
      piece.rotation.set(Math.sin(a2) * .6, 0, -Math.cos(a2) * .6); g.add(piece); pieces.push(piece);
    }
  }
  g.position.set(x, 0, zz); g.rotation.y = opt ? opt.rot : Math.random() * 6; g.scale.setScalar(.01);
  scene.add(g);
  var c = { id: opt ? opt.id : ++cidN, g: g, core: core, lid: lid, pieces: pieces, np: pieces.length, mat: cm, x: x, z: zz, hp: kind.hp * scaleHP(), max: kind.hp * scaleHP(), gold: kind.gold, kind: kind, zone: z, r: s * 1.1, grow: 0, shake: 0, flash: 0, lidKick: 0, baseScale: core ? core.scale.clone() : null };
  crystals.push(c);
  return c;
}
function scaleHP() { return 1 + S.reb * .6; }
function zoneOpen(z) { return z.open ? z.open() : (!z.need || hasW(z.need)); }
var crystalTimer = 0;
function updateCrystals(dt) {
  crystalTimer -= dt;
  if (crystalTimer <= 0 && !V.on) {
    crystalTimer = .8;
    ZONES.forEach(function (z) {
      if (!zoneOpen(z)) return;
      var n = crystals.filter(function (c) { return c.zone === z; }).length;
      if (n < z.max) spawnCrystal(z);
    });
  }
  crystals.forEach(function (c) {
    if (c.grow < 1) {
      c.grow = Math.min(1, c.grow + dt * 2.5); var e = c.grow;
      c.g.scale.setScalar(e >= 1 ? 1 : Math.max(.01, 1 - Math.pow(1 - e, 3) + Math.sin(e * Math.PI) * .18));
    }
    if (c.shake > 0) { c.shake -= dt; c.g.position.x = c.x + Math.sin(c.shake * 90) * .08 * c.r; c.g.position.z = c.z + Math.cos(c.shake * 70) * .05 * c.r; }
    else { c.g.position.x = c.x; c.g.position.z = c.z; }
    if (c.flash > 0) { c.flash -= dt; if (c.mat.emissive) c.mat.emissiveIntensity = .3 + c.flash * 6; }
    else if (c.mat.emissive) c.mat.emissiveIntensity = .3;
    if (c.lid) { c.lidKick = Math.max(0, c.lidKick - dt * 5); c.lid.rotation.x = -c.lidKick * .5 - (1 - c.hp / c.max) * .25; }
    if (c.core && c.baseScale && !c.kind.pile) {
      var k = .72 + .28 * Math.max(0, c.hp / c.max), sq = c.flash > 0 ? 1 + c.flash * .8 : 1;
      c.core.scale.set(c.baseScale.x * k * sq, c.baseScale.y * k / sq, c.baseScale.z * k * sq);
    }
  });
}
// one dig or swing on a crystal
function hitCrystal(c, dmg, from, byPlayer, fromNet) {
  if (!c || c.hp <= 0 || !c.g.parent) return;
  if (!fromNet) { c.helpers = c.helpers || {}; c.helpers[NET.on ? NET.id : 0] = 1; if (V.on) toHost({ k: 'hit', i: c.id, d: Math.round(dmg * 10) / 10 }); }
  c.hp -= dmg; c.shake = .16; c.flash = .1; c.lidKick = 1;
  // chips fly off toward the digger
  var dx = from.x - c.x, dz = from.z - c.z, L = Math.hypot(dx, dz) || 1;
  var hx = c.x + dx / L * c.r * .7, hz = c.z + dz / L * c.r * .7, hy = .6 * c.kind.s + rnd(0, .6);
  chips(hx, hy, hz, dx / L, dz / L, byPlayer ? 6 : 4, c.kind.chest ? '#c8843a' : c.kind.col);
  dust(hx, .2, hz, byPlayer ? 3 : 2);
  // pieces break away as it loses health
  var want = Math.ceil(Math.max(0, c.hp) / c.max * c.np);
  while (c.pieces.length > want) {
    var p = c.pieces.pop(), wp = new THREE.Vector3(), wq = new THREE.Quaternion(), ws = new THREE.Vector3();
    p.updateMatrixWorld(); p.matrixWorld.decompose(wp, wq, ws);
    p.parent.remove(p); p.position.copy(wp); p.quaternion.copy(wq); p.scale.copy(ws); scene.add(p);
    var ox = wp.x - c.x, oz = wp.z - c.z, oL = Math.hypot(ox, oz) || 1;
    debris.push({ m: p, v: new THREE.Vector3(ox / oL * rnd(3, 5), rnd(5, 8), oz / oL * rnd(3, 5)), spin: new THREE.Vector3(rnd(-8, 8), rnd(-8, 8), rnd(-8, 8)), t: 0, life: 1.1, s0: ws.clone() });
    SFX.crack();
  }
  if (dmg >= 1 && !fromNet && (byPlayer || Math.random() < .6)) dmgText(hx, hy + .8, hz, dmg, byPlayer);
  if (c.hp <= 0) { if (V.on) { c.hp = .001; return; } breakCrystal(c); }
}
function breakCrystal(c, noReward) {
  if (!c.g.parent) return;
  if (NET.on && NET.host && c.helpers) { var hs = Object.keys(c.helpers).map(Number); toAll({ k: 'cb', i: c.id, h: hs }); if (!c.helpers[0]) noReward = true; }
  var st = stats(), crit = Math.random() * 100 < st.crit, g = Math.round(c.gold * rebMult() * (has('tower') ? 1.1 : 1) * goldBoost() * (crit ? 2 : 1));
  if (!noReward) { S.gold += g; S.total += g; dirty = true; tutBroke++; questAdd('dig', 1); questAdd('gold', g); }
  if (!noReward && c.kind.chest) { var gm = c.zone.id === 'w2' ? 5 : c.zone.id === 'canyon' ? 3 : 1 + (Math.random() < .5 ? 1 : 0); S.gems = (S.gems || 0) + gm; floater({ x: c.x, y: 1.2, z: c.z }, '+' + gm + ' gems', false); }
  if (!noReward) floater(c.g.position, '+' + fmt(g) + (crit ? ' crit!' : ''), crit);
  if (!noReward) coinsTo(c.g.position, Math.min(16, 5 + Math.round(Math.log10(g + 1) * 2)));
  SFX.brk();
  // shatter: everything left flies apart
  var col = c.kind.chest ? '#c8843a' : c.kind.col, mm = new THREE.MeshStandardMaterial({ color: col, roughness: .3, emissive: new THREE.Color(col), emissiveIntensity: .4 });
  for (var i = 0; i < 12; i++) {
    var sh = new THREE.Mesh(G.oct, mm), a = i / 12 * Math.PI * 2, sc = rnd(.15, .32) * c.kind.s;
    sh.position.set(c.x + Math.cos(a) * .3, .8 * c.kind.s, c.z + Math.sin(a) * .3); sh.scale.set(sc, sc * 1.6, sc); sh.castShadow = true; scene.add(sh);
    debris.push({ m: sh, v: new THREE.Vector3(Math.cos(a) * rnd(3, 7), rnd(6, 11), Math.sin(a) * rnd(3, 7)), spin: new THREE.Vector3(rnd(-10, 10), rnd(-10, 10), rnd(-10, 10)), t: 0, life: 1.2, s0: sh.scale.clone() });
  }
  if (c.lid) { // lid pops off the chest
    var wp = new THREE.Vector3(); c.lid.getWorldPosition(wp); c.g.remove(c.lid); c.lid.position.copy(wp); c.lid.rotation.y = c.g.rotation.y; scene.add(c.lid);
    debris.push({ m: c.lid, v: new THREE.Vector3(rnd(-1, 1), 9, rnd(-1, 1)), spin: new THREE.Vector3(rnd(-6, -3), 0, rnd(-2, 2)), t: 0, life: 1.4, s0: c.lid.scale.clone() });
  }
  ringWave(c.x, c.z, c.kind.s * 2.2, col);
  dust(c.x, .3, c.z, 8);
  scene.remove(c.g);
  crystals.splice(crystals.indexOf(c), 1);
  if (target === c) { target = null; targetLocked = false; }
}

// ------------------------------------------------------------------ effects
var parts = [], debris = [], waves = [], puffs = [];
var partGeo = new THREE.SphereGeometry(.12, 6, 5), chipGeo = new THREE.OctahedronGeometry(.11, 0), puffGeo = new THREE.SphereGeometry(.3, 8, 6);
var PUFF = new THREE.MeshBasicMaterial({ color: '#f2efe8', transparent: true, opacity: .8, depthWrite: false });
function chips(x, y, z, nx, nz, n, col) {
  var m = mat(col, { e: col, ei: .6 });
  for (var i = 0; i < n; i++) {
    var c = new THREE.Mesh(chipGeo, m); c.position.set(x, y, z); scene.add(c);
    debris.push({ m: c, v: new THREE.Vector3(nx * rnd(2, 5) + rnd(-2.5, 2.5), rnd(3, 7), nz * rnd(2, 5) + rnd(-2.5, 2.5)), spin: new THREE.Vector3(rnd(-15, 15), rnd(-15, 15), 0), t: 0, life: .6, s0: new THREE.Vector3(1, 1, 1) });
  }
}
function dust(x, y, z, n) {
  for (var i = 0; i < n; i++) {
    var p = new THREE.Mesh(puffGeo, PUFF.clone()); p.position.set(x + rnd(-.4, .4), y, z + rnd(-.4, .4)); scene.add(p);
    puffs.push({ m: p, v: new THREE.Vector3(rnd(-1.2, 1.2), rnd(.6, 1.6), rnd(-1.2, 1.2)), t: 0, life: rnd(.5, .8) });
  }
}
function ringWave(x, z, size, col) {
  var r = new THREE.Mesh(new THREE.RingGeometry(.6, 1, 32), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide }));
  r.rotation.x = -Math.PI / 2; r.position.set(x, .2, z); scene.add(r); waves.push({ m: r, t: 0, size: size });
}
function burst(pos, n, col) {
  for (var i = 0; i < n; i++) {
    var m = new THREE.Mesh(partGeo, mat(col, { e: col, ei: 1 }));
    m.position.set(pos.x, pos.y + .5, pos.z); scene.add(m);
    parts.push({ m: m, v: new THREE.Vector3(rnd(-5, 5), rnd(5, 10), rnd(-5, 5)), t: 1 });
  }
}
var coinGeo = new THREE.CylinderGeometry(.25, .25, .07, 14), coins = [];
function coinsTo(pos, n) {
  for (var i = 0; i < n; i++) {
    var m = new THREE.Mesh(coinGeo, mat('#ffc21a', { e: '#ffa000', ei: .5, r: .3, m: .4 }));
    m.rotation.x = Math.PI / 2; m.position.set(pos.x, pos.y + 1, pos.z); scene.add(m);
    coins.push({ m: m, v: new THREE.Vector3(rnd(-4, 4), rnd(6, 10), rnd(-4, 4)), t: 0, delay: i * .03 });
  }
}
function updateFx(dt) {
  for (var i = parts.length - 1; i >= 0; i--) {
    var p = parts[i]; p.t -= dt * 1.4; p.v.y -= 20 * dt; p.m.position.addScaledVector(p.v, dt); p.m.scale.setScalar(Math.max(.01, p.t));
    if (p.t <= 0) { scene.remove(p.m); parts.splice(i, 1); }
  }
  for (var d = debris.length - 1; d >= 0; d--) {
    var b = debris[d]; b.t += dt; b.v.y -= 24 * dt; b.m.position.addScaledVector(b.v, dt);
    if (b.m.position.y < .1) { b.m.position.y = .1; b.v.y = Math.abs(b.v.y) * .35; b.v.x *= .6; b.v.z *= .6; b.spin.multiplyScalar(.6); }
    b.m.rotation.x += b.spin.x * dt; b.m.rotation.y += b.spin.y * dt; b.m.rotation.z += b.spin.z * dt;
    var f = b.t > b.life * .65 ? Math.max(.01, 1 - (b.t - b.life * .65) / (b.life * .35)) : 1;
    b.m.scale.set(b.s0.x * f, b.s0.y * f, b.s0.z * f);
    if (b.t >= b.life) { scene.remove(b.m); debris.splice(d, 1); }
  }
  for (var q = puffs.length - 1; q >= 0; q--) {
    var u = puffs[q]; u.t += dt; u.m.position.addScaledVector(u.v, dt); u.v.multiplyScalar(.94);
    var k = u.t / u.life; u.m.scale.setScalar(.6 + k * 1.4); u.m.material.opacity = .8 * (1 - k);
    if (k >= 1) { scene.remove(u.m); u.m.material.dispose(); puffs.splice(q, 1); }
  }
  for (var w = waves.length - 1; w >= 0; w--) {
    var wv = waves[w]; wv.t += dt * 2.2; wv.m.scale.setScalar(.5 + wv.t * wv.size); wv.m.material.opacity = .8 * (1 - wv.t);
    if (wv.t >= 1) { scene.remove(wv.m); wv.m.geometry.dispose(); wv.m.material.dispose(); waves.splice(w, 1); }
  }
  var dest = player.position.clone(); dest.y += 1.4;
  for (var j = coins.length - 1; j >= 0; j--) {
    var c = coins[j]; c.t += dt; c.m.rotation.z += dt * 10;
    if (c.t < .35 + c.delay) { c.v.y -= 20 * dt; c.m.position.addScaledVector(c.v, dt); }
    else {
      var d = dest.clone().sub(c.m.position), L = d.length();
      if (L < .6) { scene.remove(c.m); coins.splice(j, 1); if (Math.random() < .5) SFX.coin(); continue; }
      c.m.position.addScaledVector(d.normalize(), Math.min(L, dt * (14 + c.t * 20)));
    }
  }
}
// DOM floaters
var floatEls = [];
function floater(pos, text, crit) {
  var el = document.createElement('div'); el.className = 'fl' + (crit ? ' crit' : ''); el.textContent = text;
  $('floaters').appendChild(el);
  floatEls.push({ el: el, p: new THREE.Vector3(pos.x, pos.y + 2.5, pos.z), t: 0 });
}
var tmpV = new THREE.Vector3();
function updateFloaters(dt) {
  var w = window.innerWidth, h = window.innerHeight;
  for (var i = floatEls.length - 1; i >= 0; i--) {
    var f = floatEls[i]; f.t += dt; f.p.y += dt * 1.6;
    tmpV.copy(f.p).project(camera);
    var x = (tmpV.x * .5 + .5) * w, y = (-tmpV.y * .5 + .5) * h;
    f.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%) scale(' + (f.t < .15 ? .6 + f.t * 2.7 : 1) + ')';
    f.el.style.opacity = f.t > 1 ? Math.max(0, 1.4 - f.t) / .4 : 1;
    if (f.t > 1.4 || tmpV.z > 1) { f.el.remove(); floatEls.splice(i, 1); }
  }
  var hb = $('hpbar');
  if (target && target.g.parent) {
    tmpV.set(target.x, target.r * 2.2 + 1.2, target.z).project(camera);
    if (tmpV.z < 1) {
      hb.classList.remove('hidden');
      hb.style.transform = 'translate(' + ((tmpV.x * .5 + .5) * w - 55).toFixed(1) + 'px,' + ((-tmpV.y * .5 + .5) * h).toFixed(1) + 'px)';
      hb.firstElementChild.style.width = Math.max(0, target.hp / target.max * 100).toFixed(1) + '%';
    } else hb.classList.add('hidden');
  } else hb.classList.add('hidden');
}
function toast(msg, kind) {
  var t = document.createElement('div'); t.className = 'toast' + (kind ? ' ' + kind : ''); t.textContent = msg;
  var box = $('toasts'); box.appendChild(t);
  while (box.children.length > 3) box.firstElementChild.remove();
  setTimeout(function () { t.style.transition = 'opacity .4s'; t.style.opacity = 0; setTimeout(function () { t.remove(); }, 420); }, 2600);
}

// ------------------------------------------------------------------ input
var keys = {}, joy = { x: 0, y: 0, id: null, ox: 0, oy: 0 }, look = { id: null, x: 0, y: 0, moved: 0 }, pinch = null;
var cam = { yaw: 0, pitch: .62, dist: 17 }, pointers = {};
var playing = false, uiOpen = false;
window.addEventListener('keydown', function (e) {
  if (!playing) return;
  var k = e.key.toLowerCase(); keys[k] = true;
  if (k === ' ' || k.indexOf('arrow') === 0) e.preventDefault();
  if (k === ' ' && !uiOpen) jump();
  if (k === 'p' && !uiOpen) openPets();
  if (k === 'escape') closeAll();
  audio();
});
window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });
window.addEventListener('blur', function () { keys = {}; });
var stickEl = $('stick'), knob = stickEl.firstElementChild;
canvas.addEventListener('pointerdown', function (e) {
  if (!playing) return;
  audio(); canvas.focus({ preventScroll: true });
  pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
  try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
  var ids = Object.keys(pointers);
  if (e.pointerType === 'touch' && e.clientX < window.innerWidth * .45 && joy.id === null) {
    joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0;
    stickEl.style.left = e.clientX + 'px'; stickEl.style.top = e.clientY + 'px'; stickEl.classList.remove('hidden'); knob.style.transform = '';
    return;
  }
  var nonJoy = ids.filter(function (id) { return +id !== joy.id; });
  if (nonJoy.length === 2) {
    var a = pointers[nonJoy[0]], b = pointers[nonJoy[1]];
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: cam.dist }; look.id = null; return;
  }
  look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; look.moved = 0;
});
canvas.addEventListener('pointermove', function (e) {
  if (!pointers[e.pointerId]) return;
  pointers[e.pointerId].x = e.clientX; pointers[e.pointerId].y = e.clientY;
  if (e.pointerId === joy.id) {
    var dx = e.clientX - joy.ox, dy = e.clientY - joy.oy, L = Math.hypot(dx, dy), m = 55;
    if (L > m) { dx *= m / L; dy *= m / L; }
    joy.x = dx / m; joy.y = dy / m; knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    return;
  }
  if (pinch) {
    var ids = Object.keys(pointers).filter(function (id) { return +id !== joy.id; });
    if (ids.length >= 2) { var a = pointers[ids[0]], b = pointers[ids[1]]; cam.dist = Math.max(8, Math.min(30, pinch.dist * pinch.d / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)))); }
    return;
  }
  if (e.pointerId === look.id) {
    var mx = e.clientX - look.x, my = e.clientY - look.y; look.x = e.clientX; look.y = e.clientY; look.moved += Math.abs(mx) + Math.abs(my);
    cam.yaw -= mx * .006; cam.pitch = Math.max(.2, Math.min(1.25, cam.pitch + my * .004));
  }
});
function endPointer(e) {
  if (!pointers[e.pointerId]) return;
  delete pointers[e.pointerId];
  if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; stickEl.classList.add('hidden'); }
  if (e.pointerId === look.id) { if (look.moved < 8 && e.type === 'pointerup') tapAt(e.clientX, e.clientY); look.id = null; }
  if (Object.keys(pointers).length < 2) pinch = null;
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('wheel', function (e) { e.preventDefault(); cam.dist = Math.max(8, Math.min(30, cam.dist * (1 + Math.sign(e.deltaY) * .08))); }, { passive: false });
canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
var ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function tapAt(x, y) {
  ndc.set(x / window.innerWidth * 2 - 1, -(y / window.innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  var best = null, bd = 1e9;
  crystals.forEach(function (c) {
    var hits = ray.intersectObject(c.g, true);
    if (hits.length && hits[0].distance < bd) { bd = hits[0].distance; best = c; }
  });
  if (best) { target = best; targetLocked = true; SFX.pop(); floater(best.g.position, 'Go!', false); }
}
$('jump').addEventListener('pointerdown', function (e) { e.preventDefault(); audio(); jump(); });
function jump() { var u = player.userData; if (player.position.y <= .01) { u.vy = 11; SFX.jump(); } }

// ------------------------------------------------------------------ movement and collisions
function blocked(x, z) {
  if (x > 250) return Math.hypot(x - W2.x, z - W2.z) > W2.r;
  if (Math.abs(x) > 120 || Math.abs(z) > 120) return true;
  if (hasW('walls')) {
    var onX = Math.abs(Math.abs(x) - 22) < .8 && Math.abs(z) < 22.8, onZ = Math.abs(Math.abs(z) - 22) < .8 && Math.abs(x) < 22.8;
    if (onZ && z > 0 && Math.abs(x) < 2.6) onZ = false; // south gate
    if (onX && x > 0 && Math.abs(z) < 2.6) onX = false; // east gate
    if (onX || onZ) return true;
  }
  // river: only the bridge crosses it, once built
  if (z < -15.8 && z > -20.2 && x > 24 && x < 60) { if (!(hasW('canyon') && x > 38.9 && x < 43.1)) return true; }
  if (z <= -20.2 && x > 24 && x < 60 && !hasW('canyon')) return true;
  if (z < -48 && x > 24 && x < 60) return true;
  return false;
}
function pushOut(p) {
  for (var i = 0; i < colliders.length; i++) {
    var c = colliders[i]; if (!c.r) continue;
    var dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r + .55;
    if (d < m && d > .0001) { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m; }
  }
  crystals.forEach(function (c) { var dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r * .7 + .5; if (d < m && d > .0001) { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m; } });
}
var facing = 0;
function updatePlayer(dt, t) {
  var ix = 0, iz = 0;
  if (!uiOpen) {
    if (keys.w || keys.arrowup) iz += 1; if (keys.s || keys.arrowdown) iz -= 1;
    if (keys.a || keys.arrowleft) ix -= 1; if (keys.d || keys.arrowright) ix += 1;
    if (keys.q) cam.yaw += dt * 2; if (keys.e) cam.yaw -= dt * 2;
    if (joy.id !== null) { ix += joy.x; iz -= joy.y; }
  }
  var L = Math.hypot(ix, iz); if (L > 1) { ix /= L; iz /= L; L = 1; }
  var fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
  var mx = fx * iz + rx * ix, mz = fz * iz + rz * ix, sp = 10;
  var p = player.position, u = player.userData;
  if (L > .05) {
    var nx = p.x + mx * sp * dt, nz = p.z + mz * sp * dt;
    if (!blocked(nx, p.z)) p.x = nx;
    if (!blocked(p.x, nz)) p.z = nz;
    var want = Math.atan2(mx, mz), diff = ((want - facing + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    facing += diff * Math.min(1, dt * 12);
    u.walk += dt * 12 * L;
  } else u.walk *= .85;
  if (L > .05) tutMoved += sp * dt * L;
  moveAmt = L;
  pushOut(p);
  u.vy -= 32 * dt; p.y = Math.max(0, p.y + u.vy * dt); if (p.y === 0) u.vy = Math.max(0, u.vy);
  u.rig.rotation.y = facing;
  var sw = Math.sin(u.walk) * Math.min(1, L * 2) * .8;
  u.legL.rotation.x = sw; u.legR.rotation.x = -sw; u.armL.rotation.x = -sw * .8; u.armR.rotation.x = sw * .8;
  u.rig.position.y = Math.abs(Math.sin(u.walk)) * .12 * Math.min(1, L * 2);
  if (u.swing > 0) {
    var sp2 = 1 - u.swing / .5, sa = swingAngle(sp2);
    u.armR.rotation.x = sa; u.armL.rotation.x = sa * .3;
    u.torso.rotation.x = sp2 > .42 && sp2 < .75 ? .18 : -.05;
  } else u.torso.rotation.x = 0;
  u.blink -= dt; var bs2 = u.blink < .12 ? .15 : 1; if (u.blink < 0) u.blink = 2.5 + Math.random() * 3; u.eyes.forEach(function (e) { e.scale.y = bs2; });
  return L;
}
function updateCamera(dt) {
  var p = player.position, cp = Math.cos(cam.pitch);
  var tx = p.x + Math.sin(cam.yaw) * cp * cam.dist, ty = p.y + Math.sin(cam.pitch) * cam.dist + 1.2, tz = p.z + Math.cos(cam.yaw) * cp * cam.dist;
  camera.position.x += (tx - camera.position.x) * Math.min(1, dt * 10);
  camera.position.y += (ty - camera.position.y) * Math.min(1, dt * 10);
  camera.position.z += (tz - camera.position.z) * Math.min(1, dt * 10);
  camera.lookAt(p.x, p.y + 1.4, p.z);
  sun.position.set(p.x + 20, 45, p.z + 14); sun.target.position.set(p.x, 0, p.z);
}

// ------------------------------------------------------------------ pets AI and digging
var moveAmt = 0, hitSfx = 0;
function lungeOffset(p) { // pull back, dash in, settle
  if (p < .4) return -.35 * Math.sin(p / .4 * Math.PI / 2);
  if (p < .55) return -.35 + .95 * ((p - .4) / .15);
  return .6 * (1 - (p - .55) / .45);
}
var followYaw = 0;
function updatePets(dt, t) {
  var st = stats(), spd = st.spd;
  if (target && !target.g.parent) target = null;
  if (!targetLocked || !target) {
    var best = null, bd = 1e9, cur = 1e9, dps = Math.max(1, st.power * spd + playerDmg() * 2);
    crystals.forEach(function (c) {
      var d = Math.hypot(c.x - player.position.x, c.z - player.position.z);
      if (d > 13 || c.grow < 1) return;
      var score = d + (c.hp / dps > 25 ? 100 : 0); // skip ones that would take ages
      if (c === target) cur = score;
      if (score < bd) { bd = score; best = c; }
    });
    // stick with the spot the pets are already on unless another is clearly closer, so they don't zig-zag
    if (target && cur < 1e9 && target.hp > 0 && bd > cur - 3) best = target;
    target = best; targetLocked = false;
  }
  if (target && Math.hypot(target.x - player.position.x, target.z - player.position.z) > 30) { target = null; targetLocked = false; }
  var n = petObjs.length;
  // the pets' formation turns smoothly with you instead of snapping round when you turn
  var fd = ((facing - followYaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; followYaw += fd * Math.min(1, dt * 3);
  var cf = Math.cos(followYaw), sf = Math.sin(followYaw);
  petObjs.forEach(function (o, i) {
    var s = SP[o.p.sp], g = o.g, fly = !!s.fly, tx, tz, pos = o.pos;
    if (o.vx == null) { o.vx = 0; o.vz = 0; o.mvF = 0; }
    if (target) {
      var a = i / Math.max(1, n) * Math.PI * 2 + .6, rad = target.r + .95;
      tx = target.x + Math.cos(a) * rad; tz = target.z + Math.sin(a) * rad;
    } else {
      var row = Math.floor(i / 3), col = i % 3 - 1, back = 2.2 + row * 1.6, side = col * 1.6;
      tx = player.position.x - sf * back + cf * side; tz = player.position.z - cf * back - sf * side;
    }
    var dx = tx - pos.x, dz = tz - pos.z, d = Math.hypot(dx, dz);
    if (d > 30) { pos.x = tx; pos.z = tz; o.vx = o.vz = 0; d = 0; dx = dz = 0; }
    // ease toward the spot: slow down on arrival, speed up when far, and smooth out changes of speed
    var want = Math.min(d * 3.2, (6.5 + d * 1.1) * spd), wx = d > .02 ? dx / d * want : 0, wz = d > .02 ? dz / d * want : 0;
    var k = Math.min(1, dt * 9); o.vx += (wx - o.vx) * k; o.vz += (wz - o.vz) * k;
    // keep a little space between pets so they don't stack inside each other
    for (var j = 0; j < n; j++) {
      if (j === i) continue; var q = petObjs[j].pos, sx = pos.x - q.x, sz = pos.z - q.z, sd = Math.hypot(sx, sz);
      if (sd > .001 && sd < 1.1) { var push = (1.1 - sd) * 4; o.vx += sx / sd * push * dt * 10; o.vz += sz / sd * push * dt * 10; }
    }
    pos.x += o.vx * dt; pos.z += o.vz * dt;
    var sp = Math.hypot(o.vx, o.vz);
    o.mvF += ((sp > .6 ? 1 : 0) - o.mvF) * Math.min(1, dt * 6);
    var mv = o.mvF > .5;
    var digging = target && d < 1.3 && target.hp > 0;
    var look = digging ? Math.atan2(target.x - pos.x, target.z - pos.z) : sp > .8 ? Math.atan2(o.vx, o.vz) : g.rotation.y;
    var diff = ((look - g.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI; g.rotation.y += diff * Math.min(1, dt * 8);
    // dig attack: wind up, dash in, hit, bounce back
    if (digging) { o.cd -= dt; if (o.cd <= 0 && o.atk < 0) { o.atk = 0; o.hit = false; o.cd = .75 / spd + rnd(0, .12); } }
    var off = 0, tilt = 0, squash = 1;
    if (o.atk >= 0) {
      o.atk += dt / Math.max(.22, .42 / Math.sqrt(spd));
      var p = Math.min(1, o.atk); off = lungeOffset(p); tilt = off * .7;
      if (!o.hit && p >= .55) {
        o.hit = true; squash = .7;
        if (target && target.hp > 0) hitCrystal(target, petPower(o.p) * .75, pos, false);
        if (hitSfx <= 0) { hitSfx = .09; SFX.hit(); }
      }
      if (p >= .5 && p < .62) squash = .78;
      if (o.atk >= 1) o.atk = -1;
    }
    hitSfx -= dt / Math.max(1, n);
    var fx2 = Math.sin(g.rotation.y), fz2 = Math.cos(g.rotation.y);
    o.hop += dt * (4 + 8 * o.mvF);
    var y;
    if (fly) y = 1 + Math.sin(o.hop * .5) * .2 - (o.atk >= 0 ? Math.max(0, off) * .9 : 0);
    else y = Math.abs(Math.sin(o.hop)) * (.04 + .36 * o.mvF) + (o.atk >= 0 && off < 0 ? -off * .6 : 0);
    g.position.set(pos.x + fx2 * off, y, pos.z + fz2 * off);
    g.rotation.x = tilt;
    if (!fly) squash = Math.min(squash, 1 - Math.max(0, Math.cos(o.hop * 2)) * .1 * o.mvF);
    g.scale.set(1 + (1 - squash) * .6, squash, 1 + (1 - squash) * .6);
    animatePet(g, t + i, mv, fly, dt);
  });
}
// the player swings a pickaxe at the target when standing next to it
function playerDmg() { return Math.max(3, Math.round(stats().power * .2)); }
function playerMine(dt) {
  var u = player.userData;
  if (u.swing > 0) {
    u.swing -= dt;
    var p = 1 - u.swing / .5;
    if (!u.hitDone && p >= .6) {
      u.hitDone = 1;
      if (u.swingT && u.swingT.hp > 0 && u.swingT.g.parent) { hitCrystal(u.swingT, playerDmg(), player.position, true); SFX.clink(); }
    }
    if (u.swing <= 0) u.swing = 0;
    return;
  }
  if (!target || uiOpen || moveAmt > .2 || player.position.y > .05) return;
  var dx = target.x - player.position.x, dz = target.z - player.position.z;
  if (Math.hypot(dx, dz) < target.r + 2.3) { u.swing = .5; u.hitDone = 0; u.swingT = target; facing = Math.atan2(dx, dz); }
}
function swingAngle(p) {
  if (p < .42) return -2.8 * Math.sin(p / .42 * Math.PI / 2);
  if (p < .62) return -2.8 + 2.1 * ((p - .42) / .2);
  return -.7 * (1 - (p - .62) / .38);
}
var dmgEls = 0;
function dmgText(x, y, z, dmg, big) {
  if (floatEls.length > 40) return;
  var el = document.createElement('div'); el.className = 'fl dmg' + (big ? ' me' : ''); el.textContent = fmt(dmg);
  $('floaters').appendChild(el);
  floatEls.push({ el: el, p: new THREE.Vector3(x + rnd(-.3, .3), y, z + rnd(-.3, .3)), t: .35 });
}

// ------------------------------------------------------------------ pads, vault, eggs, statue
var collectInside = false, vaultShown = -1;
function updateTriggers(dt, t) {
  var p = player.position;
  Object.keys(pads).forEach(function (id) {
    var pd = pads[id], inside = Math.hypot(p.x - pd.g.position.x, p.z - pd.g.position.z) < 1.8 && p.y < 1;
    if (inside && !pd.inside) buy(pd);
    if (pads[id]) { pd.inside = inside; pd.ring.scale.setScalar(1 + Math.sin(t * 4) * .06); pd.g.children[1].material.opacity = .12 + Math.sin(t * 3) * .06; }
  });
  var cin = !V.on && Math.hypot(p.x - COLLECT.x, p.z - COLLECT.z) < 2.2;
  if (cin && !collectInside && S.vault >= 1) {
    var st = stats(), crit = Math.random() * 100 < st.crit, g = Math.floor(S.vault) * (crit ? 2 : 1);
    S.gold += g; S.total += g; S.vault -= Math.floor(S.vault); dirty = true;
    SFX.collect(); tutCollected = true; questAdd('collect', 1); questAdd('gold', g); floater(player.position, '+' + fmt(g) + (crit ? ' crit!' : ''), crit); coinsTo(new THREE.Vector3(VAULT.x, 2, VAULT.z), 10);
    if (S.tip < 2) { S.tip = 2; }
  }
  collectInside = cin;
  var vv = Math.floor(S.vault);
  if (V.on) vv = -2;
  if (vv !== vaultShown) { vaultShown = vv; if (V.on) drawLabel(vaultLabel, 'Friend\'s vault', 'yours fills at home', '#8dff6a'); else drawLabel(vaultLabel, 'Vault', fmt(vv) + ' gold', '#ffd23f'); }
  eggPads.forEach(function (ep) {
    var inside = Math.hypot(p.x - ep.e.x, p.z - (ep.e.z + 2)) < 1.9 || Math.hypot(p.x - ep.e.x, p.z - ep.e.z) < 2.2;
    if (inside && !ep.inside && !uiOpen) openEgg(ep.e);
    ep.inside = inside; ep.egg.rotation.y = t; ep.egg.position.y = 1.9 + Math.sin(t * 2 + ep.e.x) * .12;
  });
  if (statueObj && !V.on) {
    var sin = Math.hypot(p.x - statueObj.position.x, p.z - statueObj.position.z) < 3.2;
    if (sin && !statueObj.userData.inside && !uiOpen) openRebirth();
    statueObj.userData.inside = sin;
    if (statueLabel) drawLabel(statueLabel, 'Rebirth', fmt(rebCost()) + ' gold', S.gold >= rebCost() ? '#8dff6a' : '#ffb3b3', 'rgba(110,60,190,.88)');
  }
}

// ------------------------------------------------------------------ tutorial
var tutMoved = 0, tutCollected = false, tutBroke = 0, tutPets = false, tutShown = -2;
function padPos(id) { return function () { if (pads[id]) return pads[id].g.position; var b = BYID[id]; return { x: b.x, z: b.z <= -11 && b.z > -20 ? -8.7 : b.z }; }; }
var TUT = [
  { t: 'Walk around', d: TOUCH ? 'Drag on the left side of the screen to walk. Drag on the right side to turn the camera.' : 'Walk with WASD or the arrow keys. Drag with the mouse to turn the camera, and use Space to jump.', ok: function () { return tutMoved > 6; } },
  { t: 'Collect your gold', d: 'Your dropper puts gold on the belt, and it rolls into the vault. Step on the green Collect pad to take it.', at: function () { return COLLECT; }, ok: function () { return tutCollected; } },
  { t: 'Dig in Meadow Field', d: 'Follow the arrow east. Stand next to any gold pile or crystal and you and your pets dig it. Tap one to pick it.', at: function () { return { x: 34, z: 0 }; }, ok: function () { return tutBroke >= 1; } },
  { t: 'Build Dropper II', d: 'Walk onto the glowing green pad once you have 50 gold. More droppers means more gold in your vault.', at: padPos('d2'), ok: function () { return has('d2'); } },
  { t: 'Build the Pet Hatchery', d: 'Save 500 gold. Its pad is in the Hatch Garden, out the south gate of your plot. Turbo Belt and Dropper III are good buys on the way.', at: padPos('hatch'), ok: function () { return has('hatch'); } },
  { t: 'Hatch a Meadow Egg', d: 'Walk up to the green egg in the Hatch Garden and tap Hatch. New pets follow you and help you dig.', at: function () { return { x: -10, z: 37 }; }, ok: function () { return S.hatched >= 1; } },
  { t: 'Meet your pets', d: 'Tap the Pets button to see everyone. Equip best brings your strongest pets along.', ok: function () { return tutPets; }, btn: 'bPets' }
];
var guide = new THREE.Group(), guideArrow, guideDots = [];
(function () {
  var gm = mat('#ff3fa4', { e: '#ff3fa4', ei: .55 });
  guideArrow = group(mesh(G.cone, gm, 0, 0, 0, .7, 1.2, .7, false), mesh(G.cyl, gm, 0, 1, 0, .28, 1, .28, false));
  guideArrow.children[0].rotation.x = Math.PI; outline(guideArrow, .06);
  var ring = mesh(new THREE.RingGeometry(1.4, 1.9, 32), mat('#ff3fa4', { e: '#ff3fa4', ei: .6 }), 0, .2, 0, 1, 1, 1, false); ring.rotation.x = -Math.PI / 2;
  var ring2 = mesh(new THREE.RingGeometry(1.9, 2.1, 32), mat('#1d2433'), 0, .19, 0, 1, 1, 1, false); ring2.rotation.x = -Math.PI / 2; guide.add(ring2);
  guide.add(guideArrow, ring); guide.userData.ring = ring;
  var dm = mat('#ff3fa4', { e: '#ff3fa4', ei: .5 });
  for (var i = 0; i < 16; i++) { var d = mesh(G.sphLo, dm, 0, .3, 0, .24, .24, .24, false); outline(d, .07); scene.add(d); guideDots.push(d); }
  guide.visible = false; scene.add(guide);
})();
function tutActive() { return S.tut >= 0 && S.tut < TUT.length; }
function updateTutorial(dt, t) {
  var q = $('quest');
  if (V.on) { q.classList.add('hidden'); guide.visible = false; guideDots.forEach(function (d) { d.visible = false; }); tutShown = -3; return; }
  if (!tutActive()) { if (tutShown !== -1) { q.classList.add('hidden'); guide.visible = false; guideDots.forEach(function (d) { d.visible = false; }); $('bPets').classList.remove('glow'); tutShown = -1; } return; }
  // skip steps that are already done
  while (tutActive() && TUT[S.tut].ok()) {
    S.tut++; dirty = true; save();
    if (tutActive()) { SFX.buy(); } else { SFX.hatch(); toast('Tutorial done! Keep building and hatching to grow your plot.', 'gold'); if (!S.tutGems) { S.tutGems = 1; gemsAdd(50, 'for finishing the tutorial'); } tutShown = -2; updateTutorial(0, t); return; }
  }
  var step = TUT[S.tut];
  if (tutShown !== S.tut) {
    tutShown = S.tut; q.classList.remove('hidden'); q.classList.remove('bump'); void q.offsetWidth; q.classList.add('bump');
    $('qStep').textContent = 'Tutorial · ' + (S.tut + 1) + ' of ' + TUT.length;
    $('qTitle').textContent = step.t; $('qText').textContent = step.d;
    $('bPets').classList.toggle('glow', step.btn === 'bPets');
  }
  var at = step.at && step.at();
  if (!at) { guide.visible = false; guideDots.forEach(function (d) { d.visible = false; }); return; }
  guide.visible = true; guide.position.set(at.x, 0, at.z);
  guideArrow.position.y = 4.2 + Math.sin(t * 4) * .4; guideArrow.rotation.y = t * 2;
  guide.userData.ring.scale.setScalar(1 + Math.sin(t * 5) * .08);
  var px = player.position.x, pz = player.position.z, dx = at.x - px, dz = at.z - pz, L = Math.hypot(dx, dz);
  guideDots.forEach(function (d, i) {
    var k = ((i + (t * 1.5) % 1) / guideDots.length), dist = k * Math.min(L - 1.5, 24);
    d.visible = L > 3 && dist > 1 && dist < L - 1.5;
    d.position.set(px + dx / L * dist, .35 + Math.abs(Math.sin(t * 6 - i * .5)) * .25, pz + dz / L * dist);
  });
}
function startTutorial() { S.tut = 0; tutMoved = 0; tutCollected = false; tutBroke = 0; tutPets = false; tutShown = -2; dirty = true; }

// ------------------------------------------------------------------ the World Portal and each player's own next world
var PORTAL_GOAL = 150000, W2 = { x: 400, z: 0, r: 44 }, HOME_PORTAL = { x: -17.5, z: 19 }, W2_PORTAL = { x: 400, z: 36 };
var THEMES = [
  { name: 'Candy Cove', ground: '#ffc2dc', sea: '#ff9ec7', sky: '#ffd9ec', fog: '#ffe6f2', props: 'candy', cols: ['#ff6fb5', '#8fe3ff', '#fff07a'] },
  { name: 'Frost Peaks', ground: '#eef7ff', sea: '#8fd3ff', sky: '#bfe3ff', fog: '#e6f4ff', props: 'frost', cols: ['#8fd8ff', '#c9b8ff', '#e8fbff'] },
  { name: 'Ember Isle', ground: '#6b4a45', sea: '#ff7a3d', sky: '#ffb38a', fog: '#ffc7a8', props: 'lava', cols: ['#ff7a3d', '#ffd23f', '#ff4f6d'] },
  { name: 'Neon Reef', ground: '#3f8fa8', sea: '#2f6f8f', sky: '#6fd6ea', fog: '#9fe6f2', props: 'reef', cols: ['#C6FF3D', '#ff8ad8', '#7fe0ff'] },
  { name: 'Mushrooms', ground: '#86b862', sea: '#5f9a4a', sky: '#d6ecb0', fog: '#e4f2c8', props: 'shroom', cols: ['#ff5a5a', '#b98cff', '#ffd23f'] },
  { name: 'Cloud Garden', ground: '#ffffff', sea: '#cfeaff', sky: '#9fd8ff', fog: '#d8efff', props: 'cloud', cols: ['#ffd23f', '#9be37a', '#ff9ec7'] }
];
var WORDS = ['Lucky', 'Hidden', 'Sunny', 'Moonlit', 'Sparkling', 'Whispering', 'Golden', 'Secret'];
function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// each player gets a seed on first unlock: it picks the theme, name, gold bonus and the layout
function myWorld() {
  if (!S.seed) { S.seed = (Math.random() * 4294967295) >>> 0 || 7; dirty = true; }
  var r = rng(S.seed), th = THEMES[Math.floor(r() * THEMES.length)], word = WORDS[Math.floor(r() * WORDS.length)];
  return { r: r, th: th, name: word + ' ' + th.name, bonus: Math.round((1.6 + r() * .9) * 10) / 10 };
}
var W = null, w2Built = false, portalHome = null, portalBack = null, inW2 = false;
function portalMesh(col) {
  var g = new THREE.Group(), stone = mat('#e7dcff');
  g.add(mesh(rbox(4.6, .5, 2, .2), stone, 0, .25, 0));
  var ring = mesh(G.tor, mat(col, { e: col, ei: .8 }), 0, 2.6, 0, 1.9, 2.2, 1.9); g.add(ring);
  var disc = mesh(new THREE.CircleGeometry(1.75, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false }), 0, 2.6, 0, 1, 1.16, 1, false);
  g.add(disc);
  var swirl = mesh(new THREE.RingGeometry(.3, 1.6, 40, 1, 0, Math.PI * 1.3), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false }), 0, 2.6, .02, 1, 1.16, 1, false);
  g.add(swirl);
  [-1, 1].forEach(function (k) { g.add(mesh(rbox(.6, 4.4, .6, .2), stone, k * 2.2, 2.2, 0)); g.add(mesh(G.sph, mat(col, { e: col, ei: 1 }), k * 2.2, 4.7, 0, .35)); });
  var orbs = [];
  for (var i = 0; i < 6; i++) { var o = mesh(G.sphLo, mat('#ffffff', { e: col, ei: 1 }), 0, 0, 0, .12, .12, .12, false); g.add(o); orbs.push(o); }
  var lb = label(512, 200, 4.6); lb.position.y = 6.2; g.add(lb);
  g.userData = { disc: disc, swirl: swirl, orbs: orbs, lb: lb, col: col };
  return g;
}
function animPortal(p, t, open) {
  if (!p) return;
  var u = p.userData;
  u.swirl.rotation.z = -t * 2; u.disc.material.opacity = open ? .55 + Math.sin(t * 3) * .12 : .15;
  u.swirl.visible = open;
  u.orbs.forEach(function (o, i) { var a = t * 1.5 + i * 1.05; o.position.set(Math.cos(a) * 2, 2.6 + Math.sin(a) * 2.3, Math.sin(a * 2) * .3); o.visible = open; });
}
function buildHomePortal() {
  portalHome = portalMesh('#a552ff');
  portalHome.position.set(HOME_PORTAL.x, 0, HOME_PORTAL.z); portalHome.rotation.y = Math.atan2(-HOME_PORTAL.x, -HOME_PORTAL.z);
  scene.add(portalHome);
}
// ---- smooth, detailed mushrooms for the mushroom world (no shadows, built from turned profiles)
var SHROOM = null;
function shroomGeos() {
  if (SHROOM) return SHROOM;
  function lathe(pts, seg) { var g = new THREE.LatheGeometry(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), seg || 40); g.computeVertexNormals(); return g; }
  // stem: flared foot, slim waist, a little wider under the cap (unit height 1)
  var stem = [[.001, 0], [.56, 0], [.6, .03], [.52, .09], [.42, .2], [.36, .38], [.34, .6], [.36, .82], [.42, .97], [.44, 1]];
  var stemGeo = lathe(stem, 32);
  // skirt ring around the stem
  var skirt = lathe([[.36, .02], [.5, -.02], [.62, -.1], [.6, -.13], [.5, -.07], [.36, -.03]], 32);
  // cap: a soft dome that curls in at the rim (unit radius 1, height about .62)
  var capPts = [];
  for (var k = 0; k <= 22; k++) { var th = k / 22 * Math.PI / 2; capPts.push([Math.sin(th) * 1, Math.cos(th) * .62 + .04]); }
  capPts.push([1.02, .02], [.98, -.03], [.9, -.04]);
  var capGeo = lathe(capPts, 48);
  // cap colour shading: lighter on top, deeper at the rim
  var pos = capGeo.attributes.position, cols = [];
  for (var v = 0; v < pos.count; v++) { var y = pos.getY(v), t = Math.max(0, Math.min(1, (y + .04) / .7)); cols.push(.72 + .28 * t, .72 + .28 * t, .72 + .28 * t); }
  capGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  var sp = stemGeo.attributes.position, sc = [];
  for (var w = 0; w < sp.count; w++) { var yy = sp.getY(w); var f = .82 + .18 * Math.min(1, yy * 1.6); sc.push(f, f * .98, f * .93); }
  stemGeo.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3));
  // gills under the cap: a shallow cone with fine radial lines
  var cv = document.createElement('canvas'); cv.width = cv.height = 256; var x = cv.getContext('2d');
  x.fillStyle = '#f1dfc2'; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(150,110,80,.55)'; x.lineWidth = 1.4;
  for (var gl = 0; gl < 120; gl++) { var ga = gl / 120 * Math.PI * 2; x.beginPath(); x.moveTo(128 + Math.cos(ga) * 30, 128 + Math.sin(ga) * 30); x.lineTo(128 + Math.cos(ga) * 127, 128 + Math.sin(ga) * 127); x.stroke(); }
  var grd = x.createRadialGradient(128, 128, 10, 128, 128, 128); grd.addColorStop(0, 'rgba(120,90,60,.35)'); grd.addColorStop(.35, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(90,60,40,.25)');
  x.fillStyle = grd; x.fillRect(0, 0, 256, 256);
  var gillTex = new THREE.CanvasTexture(cv);
  var gillGeo = new THREE.CircleGeometry(.95, 48);
  SHROOM = {
    stem: stemGeo, skirt: skirt, cap: capGeo, gill: gillGeo,
    stemMat: new THREE.MeshStandardMaterial({ color: '#f6ead2', roughness: .78, vertexColors: true }),
    skirtMat: new THREE.MeshStandardMaterial({ color: '#efe1c4', roughness: .8, side: THREE.DoubleSide }),
    gillMat: new THREE.MeshStandardMaterial({ map: gillTex, roughness: .9, side: THREE.DoubleSide }),
    spot: new THREE.SphereGeometry(1, 16, 10), caps: {}, spots: {}
  };
  return SHROOM;
}
function shroomMesh(s, col, glow, r) {
  var S2 = shroomGeos(), g = new THREE.Group(), h = 2.5 * s * (.85 + r() * .3), capR = 1.55 * s * (.85 + r() * .3);
  var key = col + (glow ? 'g' : '');
  if (!S2.caps[key]) {
    S2.caps[key] = new THREE.MeshStandardMaterial({ color: col, roughness: .42, vertexColors: true, emissive: new THREE.Color(col), emissiveIntensity: glow ? .28 : .05 });
    S2.spots[key] = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: .55, emissive: new THREE.Color(glow ? '#fff6c8' : '#000000'), emissiveIntensity: glow ? .6 : 0 });
  }
  var lean = (r() - .5) * .12;
  var stem = new THREE.Mesh(S2.stem, S2.stemMat); stem.scale.set(s * 1.1, h, s * 1.1); g.add(stem);
  if (s > .5) { var sk = new THREE.Mesh(S2.skirt, S2.skirtMat); sk.position.y = h * .74; sk.scale.set(s * 1.1, s * 1.1, s * 1.1); g.add(sk); }
  var top = new THREE.Group(); top.position.y = h; top.rotation.z = lean; top.rotation.x = (r() - .5) * .1; g.add(top);
  var cap = new THREE.Mesh(S2.cap, S2.caps[key]); cap.scale.set(capR, capR * (.9 + r() * .25), capR); top.add(cap);
  var gill = new THREE.Mesh(S2.gill, S2.gillMat); gill.rotation.x = Math.PI / 2; gill.position.y = -.02 * capR; gill.scale.set(capR, capR, 1); top.add(gill);
  // raised spots that sit on the curve of the cap
  var ns = 5 + Math.floor(r() * 5), capH = .62 * cap.scale.y / capR;
  for (var i = 0; i < ns; i++) {
    var th = .25 + r() * 1.05, ph = r() * Math.PI * 2, nx = Math.sin(th) * Math.cos(ph), nz = Math.sin(th) * Math.sin(ph), ny = Math.cos(th);
    var px = nx * capR, py = (ny * capH + .04) * capR, pz = nz * capR;
    var n = new THREE.Vector3(nx / 1, ny / (capH * capH), nz / 1).normalize(), sz = capR * (.1 + r() * .09);
    var dot = new THREE.Mesh(S2.spot, S2.spots[key]); dot.position.set(px, py, pz); dot.scale.set(sz, sz * .28, sz);
    dot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); top.add(dot);
  }
  g.traverse(function (o) { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  g.userData.capR = capR * 1.03;
  return g;
}
var GRASS_MAT = null, BLADE = null;
function grassTuft(s, r) {
  if (!BLADE) { BLADE = new THREE.ConeGeometry(.06, 1, 4); BLADE.translate(0, .5, 0); GRASS_MAT = [new THREE.MeshStandardMaterial({ color: '#5fa843', roughness: .85 }), new THREE.MeshStandardMaterial({ color: '#79c255', roughness: .85 })]; }
  var g = new THREE.Group(), nb = 5 + Math.floor(r() * 4);
  for (var i = 0; i < nb; i++) {
    var b = new THREE.Mesh(BLADE, GRASS_MAT[i % 2]), a = i / nb * 6.28 + r() * .5;
    b.position.set(Math.cos(a) * .12 * s, 0, Math.sin(a) * .12 * s); b.scale.set(s, s * (.45 + r() * .35), s);
    b.rotation.z = Math.cos(a) * .35; b.rotation.x = -Math.sin(a) * .35; g.add(b);
  }
  return g;
}
function buildW2() {
  if (w2Built) return; w2Built = true;
  W = myWorld(); var r = W.r, th = W.th, cx = W2.x, cz = W2.z;
  var sea = mesh(new THREE.PlaneGeometry(420, 420), mat(th.sea, { r: .4, e: th.sea, ei: .15 }), cx, -1.2, cz, 1, 1, 1, false); sea.rotation.x = -Math.PI / 2; scene.add(sea);
  var isl = mesh(G.cyl, mat(th.ground, { r: .85 }), cx, -.45, cz, W2.r + 2, 1, W2.r + 2); isl.castShadow = false; scene.add(isl);
  scene.add(mesh(G.cyl, mat(new THREE.Color(th.ground).multiplyScalar(.8).getStyle()), cx, -1.1, cz, W2.r + 3, .6, W2.r + 3, false));
  // hills and ponds in a spot chosen for this player
  for (var h = 0; h < 7; h++) {
    var a = r() * Math.PI * 2, d = 10 + r() * 28, hs = 3 + r() * 5;
    var hill = mesh(HEMI, mat(new THREE.Color(th.ground).multiplyScalar(.94 + r() * .05).getStyle(), { r: .9 }), cx + Math.cos(a) * d, -.02, cz + Math.sin(a) * d, hs, hs * .06, hs, false);
    hill.castShadow = false; scene.add(hill);
  }
  // props that fit the theme
  // every prop gets its own space: nothing is placed where it would poke into another one
  var placed = [];
  function spot(rad, stemOnly) {
    rad = rad || 0;
    for (var k = 0; k < 80; k++) {
      var a = r() * Math.PI * 2, d = 6 + r() * 36, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
      if (Math.hypot(x - W2_PORTAL.x, z - W2_PORTAL.z) < 7 + rad) continue;
      if (Math.hypot(x - cx, z - cz) + rad > W2.r + 1) continue;
      if (placed.some(function (q) { return Math.hypot(q.x - x, q.z - z) < (stemOnly ? q.stem + rad : q.R + rad); })) continue;
      return { x: x, z: z };
    }
    return null;
  }
  var c0 = th.cols;
  var nProps = th.props === 'shroom' ? 30 : 46;
  for (var i = 0; i < nProps; i++) {
    var s = .8 + r() * .9, foot = th.props === 'shroom' ? 2.05 * s + 2.1 : 1.3 * s, p = spot(foot);
    if (!p) continue;
    placed.push({ x: p.x, z: p.z, R: foot, stem: th.props === 'shroom' ? .8 * s : foot });
    var g = new THREE.Group(), col = c0[i % 3];
    switch (th.props) {
      case 'candy':
        if (i % 3 === 0) { g.add(mesh(G.cyl, mat('#ffffff'), 0, 1.6 * s, 0, .12 * s, 3.2 * s, .12 * s)); var lp = mesh(G.cyl, mat(col), 0, 3.6 * s, 0, 1 * s, .3 * s, 1 * s); lp.rotation.x = Math.PI / 2; g.add(lp); var sw = mesh(G.tor, mat('#ffffff'), 0, 3.6 * s, .16 * s, .6 * s, .6 * s, .6 * s); g.add(sw); }
        else if (i % 3 === 1) { g.add(mesh(HEMI, mat(col, { r: .3, e: col, ei: .2 }), 0, 0, 0, 1.2 * s, 1.3 * s, 1.2 * s)); }
        else { var dn = mesh(G.tor, mat('#e8b27a'), 0, .5 * s, 0, 1.1 * s, 1.1 * s, 1.6 * s); dn.rotation.x = Math.PI / 2; g.add(dn); var ic = mesh(G.tor, mat(col), 0, .62 * s, 0, 1.05 * s, 1.05 * s, 1 * s); ic.rotation.x = Math.PI / 2; g.add(ic); }
        break;
      case 'frost':
        if (i % 2) { for (var tq = 0; tq < 3; tq++) g.add(mesh(G.cone, mat(tq ? '#ffffff' : '#3f8f6a'), 0, (1.5 + tq * 1.1) * s, 0, (1.5 - tq * .35) * s, 1.8 * s, (1.5 - tq * .35) * s)); g.add(mesh(G.cyl, mat('#8a6a4a'), 0, .5 * s, 0, .25 * s, 1 * s, .25 * s)); }
        else { var sp = mesh(G.cone, mat(col, { r: .1, e: col, ei: .3 }), 0, 1.6 * s, 0, .8 * s, 3.2 * s, .8 * s); sp.rotation.z = r() * .4 - .2; g.add(sp); }
        break;
      case 'lava':
        if (i % 3 === 0) { g.add(mesh(G.cyl, mat('#ff7a3d', { e: '#ff5a00', ei: 1 }), 0, .06, 0, 1.6 * s, .1, 1.6 * s, false)); }
        else { g.add(mesh(G.ico, mat('#4a3535', { r: .9 }), 0, .9 * s, 0, 1.2 * s, 1 * s, 1.2 * s)); g.add(mesh(G.oct, mat('#ff7a3d', { e: '#ff5a00', ei: 1 }), .5 * s, 1.3 * s, .6 * s, .2 * s, .5 * s, .2 * s, false)); }
        break;
      case 'reef':
        if (i % 2) { for (var br = 0; br < 4; br++) { var cb = mesh(G.cyl, mat(col, { e: col, ei: .35 }), (br - 1.5) * .3 * s, (1 + br % 2 * .5) * s, 0, .16 * s, (2 + br % 2) * s, .16 * s); cb.rotation.z = (br - 1.5) * .25; g.add(cb); g.add(mesh(G.sph, mat(col, { e: col, ei: .5 }), (br - 1.5) * .45 * s, (2.1 + br % 2 * 1) * s, 0, .25 * s)); } }
        else { for (var kp = 0; kp < 6; kp++) g.add(mesh(G.sph, mat('#3fbf6a'), Math.sin(kp) * .2, (.5 + kp * .6) * s, 0, .3 * s, .4 * s, .3 * s)); }
        break;
      case 'shroom':
        var big = shroomMesh(s * 1.15, col, i % 4 === 0, r); g.add(big);
        // a few small ones beside the big one, each just outside its cap and spread evenly around it
        var smn = Math.floor(r() * 4), sa0 = r() * 6.28;
        for (var sm = 0; sm < smn; sm++) {
          var baby = shroomMesh(.28 + r() * .22, c0[(i + sm + 1) % 3], r() < .3, r);
          var sa = sa0 + sm / Math.max(1, smn) * Math.PI * 2 + (r() - .5) * .4, sd = big.userData.capR + baby.userData.capR + .2;
          baby.position.set(Math.cos(sa) * sd, 0, Math.sin(sa) * sd); g.add(baby);
        }
        break;
      default: // cloud garden
        if (i % 3 === 0) { var rb = mesh(new THREE.TorusGeometry(3 * s, .3 * s, 8, 24, Math.PI), mat(col, { e: col, ei: .4 }), 0, 0, 0); g.add(rb); }
        else { for (var cl = 0; cl < 4; cl++) g.add(mesh(G.sph, mat('#ffffff'), (cl - 1.5) * .8 * s, (.8 + (cl % 2) * .4) * s, 0, (1 - Math.abs(cl - 1.5) * .2) * s)); }
    }
    g.position.set(p.x, 0, p.z); g.rotation.y = r() * 6; scene.add(g); addCol(p.x, p.z, th.props === 'shroom' ? .6 * s : 1 * s, 'w2'); if (th.props === 'shroom') colliders[colliders.length - 1].keep = foot + 1.2;
  }
  // soft grass tufts you can walk through
  if (th.props === 'shroom') for (var gt = 0; gt < 90; gt++) {
    var gp = spot(.6, true); if (!gp) continue; var tuft = grassTuft(.5 + r() * .5, r); tuft.position.set(gp.x, 0, gp.z); tuft.rotation.y = r() * 6; scene.add(tuft);
  }
  portalBack = portalMesh(th.cols[0]);
  portalBack.position.set(W2_PORTAL.x, 0, W2_PORTAL.z); portalBack.rotation.y = Math.PI; scene.add(portalBack);
  drawLabel(portalBack.userData.lb, 'Portal home', 'back to your plot', '#8dff6a', 'rgba(110,60,190,.88)');
  zoneSign(W.name, W2.x, 30, '#a552ff');
  // its dig spots
  ZONES.push({ id: 'w2', name: W.name, x0: W2.x - 34, x1: W2.x + 34, z0: -34, z1: 26, max: 12, open: function () { return !!S.portal; },
    kinds: [
      { n: 'Bright crystal', hp: 30000, gold: Math.round(26000 * W.bonus), w: 60, col: th.cols[0], s: 1.3 },
      { n: 'Big crystal', hp: 140000, gold: Math.round(120000 * W.bonus), w: 32, col: th.cols[1], s: 1.7 },
      { n: 'World chest', hp: 650000, gold: Math.round(560000 * W.bonus), w: 8, col: '#c8843a', s: 2, chest: 1 }] });
}
var warpT = 0;
function warp(x, z, yaw) {
  var f = $('warp'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  SFX.warp();
  player.position.set(x, 0, z); player.userData.vy = 0; facing = yaw; cam.yaw = yaw + Math.PI;
  var cp = Math.cos(cam.pitch); camera.position.set(x + Math.sin(cam.yaw) * cp * cam.dist, Math.sin(cam.pitch) * cam.dist + 1.2, z + Math.cos(cam.yaw) * cp * cam.dist);
  petObjs.forEach(function (o) { o.pos.set(x + rnd(-1.5, 1.5), 0, z + rnd(-1.5, 1.5)); o.g.position.copy(o.pos); o.vx = o.vz = 0; }); followYaw = yaw;
  target = null; targetLocked = false; warpT = 1;
}
var portalInside = false, backInside = false;
function updatePortals(dt, t) {
  var p = player.position;
  if (!S.portal && S.total >= PORTAL_GOAL) {
    S.portal = 1; dirty = true; buildW2(); save();
    SFX.hatch(); toast('The World Portal in your plot is open! It leads to ' + W.name + ', a world made just for you.', 'gold');
  }
  if (portalHome) {
    var open = !!S.portal;
    if (open) { if (!W) W = myWorld(); drawLabel(portalHome.userData.lb, 'World Portal', 'to ' + W.name, '#8dff6a', 'rgba(110,60,190,.88)'); }
    else drawLabel(portalHome.userData.lb, 'World Portal', fmt(S.total) + ' / ' + fmt(PORTAL_GOAL) + ' gold earned', '#ffd23f', 'rgba(110,60,190,.88)');
    animPortal(portalHome, t, open);
    var ins = Math.hypot(p.x - HOME_PORTAL.x, p.z - HOME_PORTAL.z) < 2;
    if (ins && !portalInside && !uiOpen && V.on) toast('The portal leads to your own world, so it works at home');
    else if (ins && !portalInside && !uiOpen) {
      if (open) { buildW2(); warp(W2_PORTAL.x, W2_PORTAL.z - 4, Math.PI); toast('Welcome to ' + W.name + '! Gold here is worth x' + W.bonus + '.', 'good'); }
      else { SFX.no(); toast('Earn ' + fmt(PORTAL_GOAL - S.total) + ' more gold in total to open the portal', 'bad'); }
    }
    portalInside = ins;
  }
  if (portalBack) {
    animPortal(portalBack, t, true);
    var bi = Math.hypot(p.x - W2_PORTAL.x, p.z - W2_PORTAL.z) < 2;
    if (bi && !backInside && !uiOpen) { warp(HOME_PORTAL.x + 3, HOME_PORTAL.z - 3, Math.atan2(1, -1)); toast('Back home'); }
    backInside = bi;
  }
  // sky and fog follow the world you are in
  var now = p.x > 250;
  if (now !== inW2 || warpT > 0) {
    inW2 = now; var th = now && W ? W.th : null;
    scene.background.set(th ? th.sky : '#7cc6f2'); scene.fog.color.set(th ? th.fog : '#aed8f2'); hemi.groundColor.set(th ? th.ground : '#6aa84e');
  }
  if (warpT > 0) warpT -= dt;
}

// ------------------------------------------------------------------ Glow Gems, boosts and reward ads (all optional)
// This test page never charges money: packs and ads are pretend here. On glowmitegames.com packs would go through
// the site's own store and ads through GlowAds (ads.js), which only gives a reward after the whole ad.
var LIVE_SITE = /(^|\.)glowmitegames\.com$/.test(location.hostname), TEST_STORE = !LIVE_SITE;
var GEM_PACKS = [
  { id: 'gems150', n: 'Handful of gems', g: 150, p: '$0.99' },
  { id: 'gems500', n: 'Pouch of gems', g: 500, p: '$2.99', tag: '+10% bonus' },
  { id: 'gems1100', n: 'Chest of gems', g: 1100, p: '$5.99', tag: '+20% bonus' },
  { id: 'gems2500', n: 'Vault of gems', g: 2500, p: '$10.99', tag: 'Best value', sub: '+50% bonus' }
];
var GEM_SHOP = [
  { id: 'gold2', n: '2x gold', d: '15 minutes of double gold from droppers and digging', cost: 40, boost: 'gold', mins: 15 },
  { id: 'luck', n: 'Lucky hatch', d: '15 minutes of +25% luck on every egg', cost: 30, boost: 'luck', mins: 15 },
  { id: 'auto', n: 'Auto-collect', d: 'Your vault banks its gold by itself every 10 seconds, forever', cost: 300, once: 1 },
  { id: 'slot', n: 'Extra pet slot', d: 'Bring one more pet along, forever (up to 2)', cost: 250, max: 2 }
];
var AD_BOOSTS = [
  { id: 'ad-gold', n: '2x gold for 5 minutes', d: 'Double gold from droppers and digging. Watch again to stack up to 30 minutes.', boost: 'gold', mins: 5 },
  { id: 'ad-luck', n: '+25% luck for 5 minutes', d: 'Better odds on every egg', boost: 'luck', mins: 5 },
  { id: 'ad-egg', n: 'Free egg', d: 'Hatch your best unlocked egg for free, once every 10 minutes', egg: 1, wait: 10 },
  { id: 'ad-gems', n: '10 gems', d: 'Once every 15 minutes', gems: 10, wait: 15 }
];
function boostLeft(kind) { var e = (S.boost || {})[kind] || 0; return Math.max(0, e - Date.now()); }
function goldBoost() { return boostLeft('gold') > 0 ? 2 : 1; }
function addBoost(kind, mins) {
  S.boost = S.boost || {}; var now = Date.now(), cur = Math.max(now, S.boost[kind] || 0);
  S.boost[kind] = Math.min(now + 30 * 60000, cur + mins * 60000); dirty = true; save(); updateBoostChips();
}
var LV_MAX = 10, LV_STEP = .15; // each level adds 15% power, up to level 10
function petMult(p) { return (p.sh ? 2 : 1) * (1 + LV_STEP * ((p.lv || 1) - 1)) * (p.gd ? 1.5 : 1); }
function gemsAdd(n, why) { S.gems = (S.gems || 0) + n; dirty = true; if (why) toast('+' + n + ' gems ' + why, 'gold'); updateHUD(true); }
function gemsSpend(n) {
  if ((S.gems || 0) < n) { SFX.no(); toast('You need ' + (n - (S.gems || 0)) + ' more gems. Daily quests, chests and free boosts give gems too.', 'bad'); return false; }
  S.gems -= n; dirty = true; save(); updateHUD(true); return true;
}
function updateBoostChips() {
  var html = '';
  [['gold', '2x gold', '#ffb300'], ['luck', '+25% luck', '#2fae4a']].forEach(function (b) {
    var ms = boostLeft(b[0]); if (!ms) return;
    var m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60;
    html += '<div class="chip" style="background:' + b[2] + '">' + b[1] + ' · ' + m + ':' + (s < 10 ? '0' : '') + s + '</div>';
  });
  var el = $('boosts'); if (el.innerHTML !== html) el.innerHTML = html;
}
// shop panel
var shopTab = 'buy';
function openShop(tab) { shopTab = tab || shopTab; openVeil('vShop'); renderShop(); }
function renderShop() {
  $('gemCount').textContent = fmt(S.gems || 0) + ' gems';
  document.querySelectorAll('#vShop .tab').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === shopTab); });
  var body = $('shopBody');
  if (shopTab === 'buy') {
    body.innerHTML = (TEST_STORE ? '<p class="test">Test page: no real money. Tapping a pack adds the gems for free so you can try it.</p>' : '') +
      '<div class="packs">' + GEM_PACKS.map(function (p, i) {
        return '<button class="pack" data-id="' + p.id + '">' + (p.tag ? '<span class="ptag' + (p.tag === 'Best value' ? ' best' : '') + '">' + p.tag + '</span>' : '') +
          '<span class="gemart" style="--n:' + (i + 1) + '">' + gemSvg(34 + i * 8) + '</span><b>' + fmt(p.g) + '</b><span class="pn">' + p.n + (p.sub ? ' · ' + p.sub : '') + '</span><span class="price">' + p.p + '</span></button>';
      }).join('') + '</div><p class="muted">Gems are a bonus. Everything in Glowpaw Tycoon can be reached without paying, and chests you dig up drop gems too.</p>';
    body.querySelectorAll('.pack').forEach(function (b) { b.addEventListener('click', function () { buyPack(GEM_PACKS.find(function (p) { return p.id === b.dataset.id; })); }); });
  } else {
    body.innerHTML = '<div class="spend">' + GEM_SHOP.map(function (it) {
      var owned = it.once && S[it.id] || it.max && (S.xslot || 0) >= it.max, left = it.boost ? boostLeft(it.boost) : 0;
      return '<div class="sitem"><div><b>' + it.n + '</b><div class="muted">' + it.d + (left ? ' · ' + Math.ceil(left / 60000) + ' min left' : '') + '</div></div>' +
        '<button class="btn ' + (owned ? 'grey' : 'blue') + '" data-id="' + it.id + '"' + (owned ? ' disabled' : '') + '>' + (owned ? 'Owned' : gemSvg(18) + ' ' + it.cost) + '</button></div>';
    }).join('') + '</div><p class="muted">Pet upgrades and golden pets are in the Pets menu.</p>';
    body.querySelectorAll('.sitem .btn').forEach(function (b) { b.addEventListener('click', function () { spendOn(GEM_SHOP.find(function (it) { return it.id === b.dataset.id; })); }); });
  }
}
function gemSvg(px) { return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 32 32" aria-hidden="true"><path d="M8 4h16l6 8-14 17L2 12z" fill="#5fe8d0"/><path d="M8 4l4 8h8l4-8M2 12h28M12 12l4 17 4-17" fill="none" stroke="#1f9e8a" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 7l2 4" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>'; }
function buyPack(p) {
  if (!p) return;
  if (TEST_STORE) {
    ask('Test purchase: ' + p.n + ' (' + fmt(p.g) + ' gems). No real money is charged on this test page. Add the gems?', function () { gemsAdd(p.g, 'added (test)'); SFX.buy(); save(); openShop('buy'); }, function () { openShop('buy'); });
    $('askYes').textContent = 'Add test gems'; $('askYes').className = 'btn';
    return;
  }
  toast('Gem packs are coming soon', 'gold');
}
function spendOn(it) {
  if (!it || !gemsSpend(it.cost)) return;
  if (it.boost) { addBoost(it.boost, it.mins); toast(it.n + ' is on for ' + it.mins + ' minutes', 'good'); }
  else if (it.id === 'auto') { S.auto = 1; toast('Your vault now collects by itself', 'good'); }
  else if (it.id === 'slot') { S.xslot = (S.xslot || 0) + 1; toast('You can bring ' + slots() + ' pets now', 'good'); }
  SFX.buy(); save(); renderShop(); updateHUD(true);
}
// pet upgrades with gems
function lvCost(p) { return 15 * (p.lv || 1); }
var GOLD_COST = 150;
function upgradePet(p) {
  if ((p.lv || 1) >= LV_MAX) return;
  if (!gemsSpend(lvCost(p))) return;
  p.lv = (p.lv || 1) + 1; SFX.buy(); toast(SP[p.sp].name + ' is now level ' + p.lv, 'good'); dirty = true; save(); rebuildPets(); renderPets();
}
function goldenPet(p) {
  if (p.gd || !gemsSpend(GOLD_COST)) return;
  p.gd = 1; SFX.hatch(); toast(SP[p.sp].name + ' is golden now!', 'gold'); dirty = true; save(); rebuildPets(); renderPets();
}
// reward ads
function openBoosts() { openVeil('vBoost'); renderBoosts(); }
function adWait(b) { var last = (S.adT || {})[b.id] || 0; return b.wait ? Math.max(0, last + b.wait * 60000 - Date.now()) : 0; }
function renderBoosts() {
  $('boostBody').innerHTML = (TEST_STORE ? '<p class="test">Test page: a pretend ad plays for a few seconds. On glowmitegames.com a short video ad plays instead.</p>' : '') +
    '<div class="spend">' + AD_BOOSTS.map(function (b) {
      var w = adWait(b);
      return '<div class="sitem"><div><b>' + b.n + '</b><div class="muted">' + b.d + (w ? ' · ready in ' + Math.ceil(w / 60000) + ' min' : '') + '</div></div>' +
        '<button class="btn gold" data-id="' + b.id + '"' + (w ? ' disabled' : '') + '><span class="adtag">AD</span> Watch</button></div>';
    }).join('') + '</div>';
  $('boostBody').querySelectorAll('.btn').forEach(function (btn) { btn.addEventListener('click', function () { watchAd(AD_BOOSTS.find(function (b) { return b.id === btn.dataset.id; })); }); });
}
function adMute(on) { if (AC) { sfxGain.gain.value = on || !S.sound ? 0 : .5; musicGain.gain.value = on || !S.sound ? 0 : .09; } }
function watchAd(b) {
  if (!b || adWait(b)) return;
  var give = function () { closeAll(); adReward(b); };
  if (!TEST_STORE && window.GlowAds && window.GlowAds.reward) {
    var offered = false;
    window.GlowAds.reward(b.id, { mute: adMute, offer: function (show) { offered = true; show(); }, done: give });
    setTimeout(function () { if (!offered) toast('No ad is ready right now. Try again in a little while.', 'bad'); }, 3000);
    return;
  }
  // test page: a pretend ad
  closeAll(); uiOpen = true; adMute(true);
  var f = $('fakead'), n = 5; f.classList.remove('hidden'); $('fakeT').textContent = n;
  var it = setInterval(function () { n--; $('fakeT').textContent = n; if (n <= 0) { clearInterval(it); f.classList.add('hidden'); uiOpen = false; adMute(false); adReward(b); } }, 1000);
}
function adReward(b) {
  questAdd('ad', 1);
  S.adT = S.adT || {}; S.adT[b.id] = Date.now(); dirty = true;
  if (b.boost) { addBoost(b.boost, b.mins); toast(b.n + ', enjoy!', 'good'); }
  if (b.gems) gemsAdd(b.gems, 'for watching');
  if (b.egg) {
    var e = EGGS.slice().reverse().find(function (x) { return has(x.need); });
    if (!e) { toast('Build the Pet Hatchery first, then your free egg is waiting', 'bad'); S.adT[b.id] = 0; return; }
    if (!makeRoom(1)) { toast('Your pet bag is full. Merge matching pets to make room.', 'bad'); S.adT[b.id] = 0; return; }
    curEgg = e; S.gold += e.cost; hatch(1);
  }
  SFX.buy(); save();
}
var autoT = 0;
function updateGems(dt) {
  if (V.on) S.vault += incomePerSec() * dt;
  if (S.auto && S.vault >= 1) {
    autoT -= dt;
    if (autoT <= 0) {
      autoT = 10; var g = Math.floor(S.vault); S.gold += g; S.total += g; S.vault -= g; dirty = true;
      floater(new THREE.Vector3(VAULT.x, 3, VAULT.z), '+' + fmt(g), false); SFX.coin();
    }
  }
}

// ------------------------------------------------------------------ online play with friends
/* Everyone keeps their own plot and their own save. A player opens their world and up to three friends join with a five-letter code.
   The host runs the dig spots: it spawns them, takes every hit and says when one breaks. Each player who helped dig gets the gold
   with their own boosts, into their own save. Friends see the host's plot; their own droppers keep filling their vault at home.
   /api/room/CODE?g=gp on the GlowMite site only introduces players (same rooms as Fresh Out and Bug Basher FPS). Then they connect
   straight to each other (WebRTC), or through the server when a network blocks that. Only friends with the code get in.
   Names are picked from two lists and sent as numbers, so nobody can type anything rude. */
var ONLINE = /(^|\.)glowmitegames\.com$|\.workers\.dev$|^(localhost|127\.0\.0\.1)$/.test(location.hostname) && 'WebSocket' in window;
var CO_V = 1, FCOL = ['#2fb8a8', '#ff9a3d', '#a552ff', '#ff5a8a'], FCOLD = ['#23978a', '#d67a22', '#7a3ad0', '#d63a6a'];
var NICK_A = ['Sunny', 'Lucky', 'Zippy', 'Cosy', 'Brave', 'Glowy', 'Fluffy', 'Speedy', 'Jolly', 'Sparky', 'Misty', 'Happy', 'Bouncy', 'Sleepy', 'Mighty', 'Comet'];
var NICK_B = ['Otter', 'Fox', 'Bunny', 'Panda', 'Koala', 'Puffin', 'Tiger', 'Hedgehog', 'Owl', 'Gecko', 'Pup', 'Kitten', 'Penguin', 'Duckling', 'Lion', 'Frog'];
var RC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', SPK = Object.keys(SP);
var NET = { on: 0, host: 1, code: '', uid: '', id: 0, links: [], mates: {}, ws: null, tries: 0, q: 0, parts: {} };
var V = { on: 0, built: {} }; // V.on: visiting a friend's world
function nickOf(nk) { nk = Array.isArray(nk) ? nk : [0, 0]; return (NICK_A[nk[0] | 0] || 'Sunny') + ' ' + (NICK_B[nk[1] | 0] || 'Otter'); }
function myNick() { if (!Array.isArray(S.nk)) { S.nk = [Math.floor(Math.random() * NICK_A.length), Math.floor(Math.random() * NICK_B.length)]; dirty = true; } return S.nk; }
function hasW(id) { return !!(V.on ? V.built : S.built)[id]; }
function worldDroppers() { var a = [START_DROPPER]; BUILDS.forEach(function (b) { if (b.kind === 'dropper' && hasW(b.id)) a.push(b); }); return a; }
var rid = function () { var s = ''; for (var i = 0; i < 12; i++) s += 'abcdefghjkmnpqrstuvwxyz23456789'[Math.random() * 31 | 0]; return s; };
var newCode = function () { var s = ''; for (var i = 0; i < 5; i++) s += RC[Math.random() * RC.length | 0]; return s; };
var now2 = function () { return performance.now() / 1000; };

// connection: the same way as Fresh Out and Bug Basher FPS
var PEER = { iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }] };
function wsOpen() {
  var n = NET, w = n.ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/api/room/' + n.code + '?g=gp');
  w.onopen = function () { if (n.ws === w) w.send(JSON.stringify({ t: 'hi', role: n.host ? 'host' : 'mate', id: n.uid, s: n.id })); };
  w.onmessage = function (e) { if (n.ws !== w || e.data === 'q') return; var m; try { m = JSON.parse(e.data); } catch (_) { return; } wsMsg(m); };
  w.onclose = function () {
    if (n.ws !== w || !n.on) return; n.ws = null; n.tries = (n.tries || 0) + 1;
    var up = n.links.some(function (l) { return l.up; });
    if (n.tries > (up ? 40 : 6)) { if (!up) coLost('Lost the connection.'); return; }
    clearTimeout(n.rt); n.rt = setTimeout(function () { if (n.on && !n.ws) wsOpen(); }, Math.min(8000, 700 * n.tries));
  };
}
setInterval(function () { if (NET.on && NET.ws && NET.ws.readyState === 1) NET.ws.send('p'); }, 25000);
function wsMsg(m) {
  var n = NET, l;
  if (m.t === 'hi') { n.tries = 0; n.id = m.s; n.ok = 1; if (!n.host && !n.links.length) addLink(0, 'host'); if (!n.host) toHost({ k: 'nm', nk: myNick(), v: CO_V }); coPanelUp(); return; }
  if (m.t === 'taken') { n.code = newCode(); n.ws = null; wsOpen(); return; }
  if (m.t === 'nohost') { if (n.links.some(function (q) { return q.up; })) return; if (n.links.length && n.tries++ < 12) { n.ws = null; n.rt = setTimeout(function () { if (n.on && !n.ws) wsOpen(); }, 1500); return; } coLost(n.links.length ? 'Your friend closed their world.' : 'No world with that code. Check it with your friend.'); return; }
  if (m.t === 'full') { coLost('That world already has 4 players.'); return; }
  if (m.t === 'kick') { coLost('Your friend closed your spot.'); return; }
  if (m.t === 'busy') { if (!n.links.some(function (q) { return q.up; })) coLost('Playing online is very busy today. Please try again later.'); return; }
  if (m.t === 'join' && n.host) {
    l = n.links.find(function (q) { return q.s === m.s; });
    if (l && l.id !== m.id) { if (l.up) { wsSend({ t: 'kick', s: m.s, why: 'full' }); return; } dropLink(m.s); l = null; }
    if (l) { l.gone = 0; if (!l.up) offer(l); return; }
    offer(addLink(m.s, m.id)); return;
  }
  if (m.t === 'left' && n.host) { l = n.links.find(function (q) { return q.s === m.s; }); if (l) { l.gone = 1; if (!l.up) l.dropT = 8; } return; }
  if (m.t === 'gone' && !n.host) { l = n.links[0]; if (l && !l.up) l.dropT = 12; return; }
  if (m.t === 'm') { l = n.links.find(function (q) { return q.s === (n.host ? m.s : 0); }); if (l && m.d) { if (m.d.k === 'sig') onSig(l, m.d.d); else onPart(l, m.d); } }
}
function wsSend(o) { if (NET.ws && NET.ws.readyState === 1) NET.ws.send(JSON.stringify(o)); }
function addLink(s, id) { var l = { s: s, id: id, up: 0, pc: null, r: null, f: null, seen: now2() }; NET.links.push(l); return l; }
function mkPc(l) {
  if (l.pc) try { l.pc.close(); } catch (e) { /* ignore */ }
  l.up = 0; if (!window.RTCPeerConnection) return null;
  var pc; try { pc = new RTCPeerConnection(PEER); } catch (e) { return null; }
  l.pc = pc; l.ice = [];
  pc.onicecandidate = function (e) { if (e.candidate && l.pc === pc) sig(l, { c: e.candidate.toJSON() }); };
  pc.onconnectionstatechange = function () {
    if (l.pc !== pc) return; var st = pc.connectionState;
    if (st === 'failed' || st === 'closed') { l.up = 0; if (!NET.ws) l.dropT = 8; else if (NET.host && NET.on && !l.gone && (l.re = (l.re || 0) + 1) < 4) setTimeout(function () { if (l.pc === pc && NET.on) offer(l); }, 1500); else if (l.gone) l.dropT = 6; }
  };
  return pc;
}
function wire(l, c) {
  l[c.label] = c;
  c.onopen = function () { if (l.r && l.f && l.r.readyState === 'open' && l.f.readyState === 'open') { l.up = 1; l.dropT = 0; } };
  c.onclose = function () { if (l[c.label] === c) { l.up = 0; if (l.gone) l.dropT = 4; } };
  c.onmessage = function (e) { var m; try { m = JSON.parse(e.data); } catch (_) { return; } onPart(l, m); };
}
function sig(l, d) { wsSend(NET.host ? { t: 'm', s: l.s, d: { k: 'sig', d: d } } : { t: 'm', d: { k: 'sig', d: d } }); }
function offer(l) {
  var pc = mkPc(l); if (!pc) return;
  wire(l, pc.createDataChannel('r')); wire(l, pc.createDataChannel('f', { ordered: false, maxRetransmits: 0 }));
  pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).then(function () { sig(l, { o: pc.localDescription.sdp }); }).catch(function () {});
}
function onSig(l, d) {
  try {
    if (d.o && !NET.host) {
      var pc = mkPc(l); if (!pc) return;
      pc.ondatachannel = function (e) { wire(l, e.channel); };
      pc.setRemoteDescription({ type: 'offer', sdp: d.o }).then(function () { var q = l.ice; l.ice = null; return pc.setLocalDescription().catch(function () { return pc.createAnswer().then(function (a) { return pc.setLocalDescription(a); }); }).then(function () { sig(l, { a: pc.localDescription.sdp }); (q || []).forEach(function (c) { pc.addIceCandidate(c).catch(function () {}); }); }); }).catch(function () {});
    } else if (d.a && NET.host && l.pc) {
      var p2 = l.pc; p2.setRemoteDescription({ type: 'answer', sdp: d.a }).then(function () { var q = l.ice; l.ice = null; (q || []).forEach(function (c) { p2.addIceCandidate(c).catch(function () {}); }); }).catch(function () {});
    } else if (d.c && l.pc) { if (l.ice) l.ice.push(d.c); else l.pc.addIceCandidate(d.c).catch(function () {}); }
  } catch (e) { /* ignore */ }
}
var PART = 15000;
function send(l, o, fast) {
  var s = JSON.stringify(o);
  if (s.length > PART) { if (fast) return; var id = ++NET.q, n = Math.ceil(s.length / PART); for (var j = 0; j < n; j++) sendRaw(l, JSON.stringify({ k: 'pc', i: id, n: n, j: j, s: s.slice(j * PART, (j + 1) * PART) }), 0); return; }
  sendRaw(l, s, fast);
}
function sendRaw(l, s, fast) {
  var c = fast ? l.f : l.r;
  if (l.up && c && c.readyState === 'open') { if (fast && c.bufferedAmount > 60000) return; try { c.send(s); return; } catch (e) { /* fall back */ } }
  if (l.up && fast) return;
  if (NET.ws && NET.ws.readyState === 1) NET.ws.send('{"t":"m",' + (NET.host ? '"s":' + l.s + ',' : '') + '"d":' + s + '}');
}
function toAll(o, fast) { NET.links.forEach(function (l) { send(l, o, fast); }); }
function toHost(o, fast) { if (NET.links[0]) send(NET.links[0], o, fast); }
function onPart(l, m) {
  if (!m || typeof m !== 'object') return;
  if (m.k !== 'pc') return onNet(l, m);
  var P2 = NET.parts; if (!(m.n > 0 && m.n < 200 && m.j >= 0 && m.j < m.n && typeof m.s === 'string')) return;
  var key = l.s + ':' + m.i, q = P2[key] || (P2[key] = { n: m.n, got: 0, a: [], t: now2() });
  if (q.a[m.j] == null) { q.a[m.j] = m.s; q.got++; }
  for (var k in P2) if (now2() - P2[k].t > 20) delete P2[k];
  if (q.got < q.n) return; delete P2[key];
  var o; try { o = JSON.parse(q.a.join('')); } catch (e) { return; } onNet(l, o);
}

// starting and ending
function coStart(host, code) {
  coEnd(true);
  Object.assign(NET, { on: 1, host: host ? 1 : 0, code: code || newCode(), uid: rid(), id: host ? 0 : 9, ok: 0, links: [], mates: {}, ws: null, tries: 0, q: 0, parts: {}, lastBuilt: '' });
  wsOpen(); coPanelUp(); updateOnlineChip();
}
function coEnd(quiet) {
  var n = NET; if (!n.on) return;
  if (n.host) toAll({ k: 'bye' }); else toHost({ k: 'bye' });
  n.on = 0; clearTimeout(n.rt);
  var w = n.ws, L = n.links; n.ws = null;
  setTimeout(function () { try { if (w) w.close(); } catch (e) { /* ignore */ } L.forEach(function (l) { try { if (l.pc) l.pc.close(); } catch (e) { /* ignore */ } }); }, 150);
  n.links = []; n.mates = {}; n.host = 1; n.id = 0;
  clearRemotes();
  if (V.on) leaveVisit(quiet);
  updateOnlineChip(); coPanelUp();
}
function coLost(msg) { var was = V.on; coEnd(true); toast(msg, 'bad'); if (was) setTimeout(function () { toast('You are back at your own plot'); }, 600); }
function dropLink(s) {
  var i = NET.links.findIndex(function (l) { return l.s === s; }); if (i < 0) return;
  var l = NET.links[i]; NET.links.splice(i, 1); try { if (l.pc) l.pc.close(); } catch (e) { /* ignore */ }
  var q = NET.mates[s]; if (q) { toast(nickOf(q.nk) + ' left your world'); delete NET.mates[s]; }
  removeRemote(s); coPanelUp(); updateOnlineChip();
}
function coKick(s) { if (!NET.host) return; var l = NET.links.find(function (q) { return q.s === s; }); if (l) send(l, { k: 'bye', why: 'kick' }); wsSend({ t: 'kick', s: s }); dropLink(s); }

// what each player sends about themselves, ten times a second
function myState() {
  var u = player.userData, p = player.position, pets = petObjs.map(function (o) {
    var g = o.g; return [SPK.indexOf(o.p.sp), o.p.sh ? 1 : 0, o.p.gd ? 1 : 0, r2(g.position.x), r2(g.position.z), r2(g.position.y), r2(g.rotation.y), r2(g.rotation.x)];
  });
  return [r2(p.x), r2(p.z), r2(p.y), r2(facing), r2(u.swing), r2(moveAmt), pets];
}
function r2(v) { return Math.round(v * 100) / 100; }
function crystalList() {
  return crystals.filter(function (c) { return c.zone.id !== 'w2' && c.id; }).map(function (c) {
    return [c.id, ZONES.indexOf(c.zone), c.zone.kinds.indexOf(c.kind), r2(c.x), r2(c.z), Math.round(Math.max(0, c.hp)), Math.round(c.max), r2(c.g.rotation.y)];
  });
}
// the host's side
function onNet(l, m) {
  var n = NET;
  if (n.host) {
    var q = n.mates[l.s];
    if (m.k === 'nm') {
      if (m.v !== CO_V) { send(l, { k: 'old' }); return; }
      q = n.mates[l.s] = { id: l.s, nk: Array.isArray(m.nk) ? [m.nk[0] | 0, m.nk[1] | 0] : [0, 0], st: null, seen: now2() };
      send(l, { k: 'full', b: S.built, nk: myNick(), reb: S.reb });
      send(l, { k: 'cr', a: crystalList() });
      toast(nickOf(q.nk) + ' joined your world', 'good'); coPanelUp(); updateOnlineChip();
      return;
    }
    if (!q) return;
    q.seen = now2();
    if (m.k === 'p' && Array.isArray(m.s)) { q.st = m.s; showRemote(l.s, q.nk, m.s); return; }
    if (m.k === 'hit') { var c = crystals.find(function (x) { return x.id === m.i; }); if (c && c.hp > 0 && m.d > 0) { c.helpers = c.helpers || {}; c.helpers[l.s] = 1; hitCrystal(c, Math.min(+m.d, c.max), q.st ? { x: q.st[0], z: q.st[1] } : c, false, true); } return; }
    if (m.k === 'bye') { dropLink(l.s); return; }
    return;
  }
  // a friend's side
  if (m.k === 'full') { enterVisit(m.b || {}); return; }
  if (m.k === 'cr') { syncCrystals(m.a || []); return; }
  if (m.k === 'cb') { var cc = crystals.find(function (x) { return x.id === m.i; }); if (cc) { var mine = (m.h || []).indexOf(NET.id) >= 0; breakCrystal(cc, !mine); } return; }
  if (m.k === 'pl') { var seen = {}; (m.a || []).forEach(function (r) { if (r[0] === NET.id) return; seen[r[0]] = 1; showRemote(r[0], r[1], r[2]); }); Object.keys(remotes).forEach(function (id) { if (!seen[id]) removeRemote(+id); }); return; }
  if (m.k === 'old') { coLost('Your friend has a newer version. Reload the game and try again.'); return; }
  if (m.k === 'bye') { coLost(m.why === 'kick' ? 'Your friend closed your spot.' : 'Your friend closed their world.'); }
}
var netT = 0, crT = 0;
function netTick(dt) {
  var n = NET; if (!n.on) return;
  n.links.slice().forEach(function (l) { if (l.dropT > 0) { l.dropT -= dt; if (l.dropT <= 0) { if (n.host) dropLink(l.s); else coLost('Lost your friend\'s world.'); } } });
  netT -= dt; if (netT > 0) return; netT = .1;
  if (n.host) {
    var ids = Object.keys(n.mates); if (!ids.length) return;
    var rows = [[0, myNick(), myState()]];
    ids.forEach(function (id) { var q = n.mates[id]; if (q.st && now2() - q.seen < 6) rows.push([+id, q.nk, q.st]); });
    toAll({ k: 'pl', a: rows }, 1);
    crT -= .1; if (crT <= 0) { crT = .5; toAll({ k: 'cr', a: crystalList() }, 1); }
    var b = JSON.stringify(S.built); if (b !== n.lastBuilt) { n.lastBuilt = b; toAll({ k: 'full', b: S.built, nk: myNick(), reb: S.reb }); }
    ids.forEach(function (id) { if (now2() - n.mates[id].seen > 20) dropLink(+id); });
  } else if (V.on) toHost({ k: 'p', s: myState() }, 1);
}

// friends' avatars and pets
var remotes = {};
function showRemote(id, nk, st) {
  if (!Array.isArray(st) || st.length < 7) return;
  var r = remotes[id];
  if (!r) {
    var av = makeAvatar(FCOL[id % 4], FCOLD[id % 4], false); scene.add(av);
    var lb = label(512, 140, 3.2); drawLabel(lb, nickOf(nk), '', '', 'rgba(20,32,56,.85)'); lb.position.y = 3.3; av.add(lb);
    r = remotes[id] = { av: av, lb: lb, pets: [], key: '', st: st, walk: 0 };
    av.position.set(st[0], st[2], st[1]);
  }
  r.st = st;
  var key = st[6].map(function (p) { return p[0] + ':' + p[1] + ':' + p[2]; }).join(',');
  if (key !== r.key) {
    r.key = key; r.pets.forEach(function (g) { scene.remove(g); });
    r.pets = st[6].map(function (p) { var sp = SPK[p[0]] || 'puffbun', g = petMesh(sp, p[1], p[2]); g.position.set(p[3], p[5], p[4]); scene.add(g); return g; });
  }
}
function removeRemote(id) { var r = remotes[id]; if (!r) return; scene.remove(r.av); r.pets.forEach(function (g) { scene.remove(g); }); delete remotes[id]; }
function clearRemotes() { Object.keys(remotes).forEach(function (id) { removeRemote(+id); }); }
function updateRemotes(dt, t) {
  Object.keys(remotes).forEach(function (id) {
    var r = remotes[id], s = r.st, av = r.av, u = av.userData, k = Math.min(1, dt * 12);
    av.position.x += (s[0] - av.position.x) * k; av.position.z += (s[1] - av.position.z) * k; av.position.y += (s[2] - av.position.y) * k;
    u.rig.rotation.y = s[3]; u.walk += dt * 12 * s[5];
    var sw = Math.sin(u.walk) * Math.min(1, s[5] * 2) * .8;
    u.legL.rotation.x = sw; u.legR.rotation.x = -sw; u.armL.rotation.x = -sw * .8; u.armR.rotation.x = sw * .8;
    if (s[4] > 0) { var sa = swingAngle(1 - s[4] / .5); u.armR.rotation.x = sa; }
    r.pets.forEach(function (g, i) {
      var p = s[6][i]; if (!p) return;
      g.position.x += (p[3] - g.position.x) * k; g.position.z += (p[4] - g.position.z) * k; g.position.y += (p[5] - g.position.y) * k;
      g.rotation.y = p[6]; g.rotation.x = p[7]; animatePet(g, t + i, true, !!SP[SPK[p[0]]].fly, dt);
    });
  });
}

// visiting a friend's world
function enterVisit(built) {
  var first = !V.on; V.on = 1; V.built = built || {};
  rebuildWorld();
  if (first) {
    crystals.slice().forEach(function (c) { scene.remove(c.g); }); crystals = []; target = null;
    warp(rnd(-3, 3), 15, Math.PI); toast('Welcome to your friend\'s world! Your droppers keep filling your vault at home.', 'good');
  }
  updateOnlineChip(); coPanelUp();
}
function leaveVisit(quiet) {
  V.on = 0; V.built = {};
  crystals.slice().forEach(function (c) { scene.remove(c.g); }); crystals = []; target = null;
  rebuildWorld(); warp(0, 14, Math.PI);
  if (!quiet) toast('Back at your own plot', 'good');
}
function rebuildWorld() {
  Object.keys(buildObjs).forEach(function (id) { if (buildObjs[id]) scene.remove(buildObjs[id]); }); buildObjs = {};
  Object.keys(pads).forEach(function (id) { scene.remove(pads[id].g); }); pads = {};
  eggPads.forEach(function (ep) { scene.remove(ep.g); }); eggPads = [];
  statueObj = null; statueLabel = null;
  colliders = colliders.filter(function (c) { return !c.tag || !(BYID[c.tag] || c.tag === 'egg'); });
  BUILDS.forEach(function (b) { if (hasW(b.id)) placeBuild(b, false); });
  if (!V.on) { refreshEggs(); refreshPads(); }
  nugs.forEach(function (q) { q.on = false; q.m.visible = false; });
}
function syncCrystals(list) {
  var seen = {};
  list.forEach(function (a) {
    var id = a[0]; seen[id] = 1;
    var c = crystals.find(function (x) { return x.id === id; });
    if (!c) { var z = ZONES[a[1]]; if (!z || !z.kinds[a[2]]) return; c = spawnCrystal(z, { kind: z.kinds[a[2]], x: a[3], z: a[4], id: id, rot: a[7] }); }
    c.max = a[6]; if (a[5] < c.hp || Math.abs(a[5] - c.hp) > c.max * .2) c.hp = Math.max(.001, a[5]);
  });
  crystals.slice().forEach(function (c) { if (!seen[c.id] && c.grow >= 1) { scene.remove(c.g); crystals.splice(crystals.indexOf(c), 1); if (target === c) target = null; } });
}

// the Friends panel
function openFriends() { openVeil('vFriends'); coPanelUp(); }
function coPanelUp() {
  var el = $('friendsBody'); if (!el || $('vFriends').classList.contains('hidden')) return;
  if (!ONLINE) { el.innerHTML = '<p class="test">Online play works on glowmitegames.com. This test page can\'t connect to other players, so try it on the site\'s test copy.</p>'; return; }
  var me = '<p style="margin:0 0 10px">Your name: <b>' + esc(nickOf(myNick())) + '</b> <button class="btn grey" id="bNick" style="min-height:36px;padding:0 10px;font-size:14px">New name</button></p>';
  var h;
  if (!NET.on) {
    h = me + '<div class="sitem"><div><b>Open your world</b><div class="muted">Get a code to share. Up to 3 friends can dig with you.</div></div><button class="btn" id="bOpen">Open</button></div>' +
      '<div class="sitem" style="margin-top:8px"><div><b>Join a friend</b><div class="muted">Type the 5-letter code your friend sees.</div><input id="joinCode" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Friend\'s code" placeholder="ABCDE"></div><button class="btn blue" id="bJoin">Join</button></div>' +
      '<p class="muted">Everyone keeps their own plot and save. Gold from a dig spot goes to each player who helped dig it.</p>';
  } else if (NET.host) {
    var ids = Object.keys(NET.mates);
    h = me + '<div class="code">' + esc(NET.code) + '</div><p class="muted" style="text-align:center">Friends type this code in Friends, then Join.' + (NET.ok ? '' : ' Connecting…') + '</p>' +
      '<div class="spend">' + (ids.length ? ids.map(function (id) { return '<div class="sitem"><div><b style="color:' + FCOL[id % 4] + '">' + esc(nickOf(NET.mates[id].nk)) + '</b></div><button class="btn grey" data-kick="' + id + '">Remove</button></div>'; }).join('') : '<p class="muted">Nobody has joined yet.</p>') + '</div>' +
      '<div class="row" style="margin-top:12px"><button class="btn red" id="bClose">Close my world</button></div>';
  } else {
    h = me + '<p>' + (V.on ? 'You are in your friend\'s world (code ' + esc(NET.code) + ').' : 'Joining ' + esc(NET.code) + '…') + '</p><div class="row"><button class="btn red" id="bLeave">Go home</button></div>';
  }
  el.innerHTML = h;
  var b;
  if ((b = $('bNick'))) b.onclick = function () { S.nk = null; myNick(); save(); coPanelUp(); };
  if ((b = $('bOpen'))) b.onclick = function () { coStart(true); };
  if ((b = $('bJoin'))) b.onclick = function () { var c = String($('joinCode').value || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); if (!/^[2-9A-HJKMNP-Z]{5}$/.test(c)) { toast('Codes have 5 letters and numbers, like K7QRT', 'bad'); return; } save(); coStart(false, c); };
  if ((b = $('bClose'))) b.onclick = function () { coEnd(); toast('Your world is closed'); };
  if ((b = $('bLeave'))) b.onclick = function () { coEnd(); };
  el.querySelectorAll('[data-kick]').forEach(function (x) { x.onclick = function () { coKick(+x.dataset.kick); }; });
}
function updateOnlineChip() {
  var c = $('onlineChip'); if (!c) return;
  if (!NET.on) { c.classList.add('hidden'); return; }
  var n = NET.host ? 1 + Object.keys(NET.mates).length : 1 + Object.keys(remotes).length;
  c.textContent = (NET.host ? 'Your world · ' + NET.code : 'Friend\'s world') + ' · ' + n + (n === 1 ? ' player' : ' players');
  c.classList.remove('hidden');
}

// ------------------------------------------------------------------ merging pets
// 2 of the same pet at the same level become one pet a level higher (up to LV_MAX). 3 copies at max level make it golden for free.
function sameAs(p, lv) { return S.pets.filter(function (q) { return q.sp === p.sp && (q.lv || 1) === lv && !q.gd; }); }
function mergeNeed(p) { var lv = p.lv || 1; return p.gd ? 0 : lv < LV_MAX ? 2 : 3; }
function canMerge(p) { var n = mergeNeed(p); return n && sameAs(p, p.lv || 1).length >= n; }
function mergePet(p, quiet) {
  var need = mergeNeed(p); if (!need) return false;
  var lv = p.lv || 1, others = sameAs(p, lv).filter(function (q) { return q.id !== p.id; });
  if (others.length < need - 1) return false;
  // use copies that stay home first, and plain ones before shiny ones
  others.sort(function (a, b) { return (S.eq.indexOf(a.id) >= 0) - (S.eq.indexOf(b.id) >= 0) || (a.sh || 0) - (b.sh || 0); });
  var used = others.slice(0, need - 1), ids = used.map(function (q) { return q.id; });
  if (used.some(function (q) { return q.sh; })) p.sh = 1;
  S.pets = S.pets.filter(function (q) { return ids.indexOf(q.id) < 0; });
  S.eq = S.eq.filter(function (id) { return ids.indexOf(id) < 0; });
  if (lv < LV_MAX) p.lv = lv + 1; else p.gd = 1;
  dirty = true; questAdd('merge', 1);
  if (!quiet) { SFX.hatch(); toast(SP[p.sp].name + (p.gd ? ' is golden now!' : ' merged to level ' + p.lv + '!'), 'gold'); save(); rebuildPets(); renderPets(); }
  return true;
}
function mergeAll() {
  var n = 0, again = true;
  while (again) { again = false; for (var i = 0; i < S.pets.length; i++) { var p = S.pets[i]; if (canMerge(p)) { mergePet(p, true); n++; again = true; break; } } }
  if (!n) { toast('No pets to merge yet. You need 2 of the same pet at the same level.', 'bad'); return; }
  while (S.eq.length < slots() && S.pets.length > S.eq.length) { var best = S.pets.filter(function (q) { return S.eq.indexOf(q.id) < 0; }).sort(function (a, b) { return petPower(b) - petPower(a); })[0]; if (!best) break; S.eq.push(best.id); }
  SFX.hatch(); toast('Merged ' + n + (n === 1 ? ' time' : ' times'), 'gold'); save(); rebuildPets(); renderPets();
}

// ------------------------------------------------------------------ daily gift and daily quests
var LOGIN = [10, 15, 20, 25, 30, 35, 50]; // gems by day of the streak; 50 every day after a week
var QUESTS = [
  { id: 'dig', t: function (g) { return 'Dig up ' + g + ' gold spots'; }, goal: function () { return 15; }, gems: 20 },
  { id: 'hatch', t: function (g) { return 'Hatch ' + g + ' eggs'; }, goal: function () { return has('hatch') ? 3 : 1; }, gems: 20 },
  { id: 'collect', t: function (g) { return 'Collect your vault ' + g + ' times'; }, goal: function () { return 5; }, gems: 15 },
  { id: 'build', t: function (g) { return 'Build ' + g + ' things on your plot'; }, goal: function () { return 2; }, gems: 20 },
  { id: 'gold', t: function (g) { return 'Earn ' + fmt(g) + ' gold'; }, goal: function () { return Math.max(500, Math.round(incomePerSec() * 600 / 100) * 100); }, gems: 20 },
  { id: 'merge', t: function (g) { return 'Merge pets ' + g + ' time' + (g > 1 ? 's' : ''); }, goal: function () { return 1; }, gems: 25 },
  { id: 'ad', t: function () { return 'Use a free boost'; }, goal: function () { return 1; }, gems: 15 }
];
function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate(); }
function yesterday() { var d = new Date(); d.setDate(d.getDate() - 1); var t = d.getFullYear() + '-' + (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate(); return t; }
function newDay() {
  var D = S.daily || {}, t = today();
  if (D.day === t) return;
  var streak = D.day === yesterday() ? (D.streak || 0) + 1 : 1;
  // three quests for today, picked for this player; "hatch" needs eggs and "merge" needs a few pets first
  var pool = QUESTS.filter(function (q) { return (q.id !== 'merge' || S.pets.length >= 3) && (q.id !== 'build' || BUILDS.some(function (b) { return !has(b.id); })); });
  for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = pool[i]; pool[i] = pool[j]; pool[j] = x; }
  S.daily = { day: t, streak: streak, got: 0, q: pool.slice(0, 3).map(function (q) { return { id: q.id, n: 0, goal: q.goal(), got: 0 }; }) };
  dirty = true;
}
function questAdd(id, n) { var D = S.daily; if (!D || !D.q) return; D.q.forEach(function (q) { if (q.id === id && !q.got && q.n < q.goal) { q.n = Math.min(q.goal, q.n + n); dirty = true; if (q.n >= q.goal) { SFX.buy(); toast('Daily quest done! Claim it in Daily.', 'gold'); } } }); }
function loginGems() { var D = S.daily || {}; return LOGIN[Math.min(LOGIN.length, D.streak || 1) - 1]; }
function dailyWaiting() { var D = S.daily; if (!D) return false; return !D.got || (D.q || []).some(function (q) { return q.n >= q.goal && !q.got; }); }
function openDaily() { newDay(); openVeil('vDaily'); renderDaily(); }
function renderDaily() {
  var D = S.daily, qd = {}; QUESTS.forEach(function (q) { qd[q.id] = q; });
  var h = '<div class="sitem"><div><b>Daily gift · day ' + D.streak + '</b><div class="muted">' + (D.got ? 'Come back tomorrow for ' + LOGIN[Math.min(LOGIN.length, D.streak + 1) - 1] + ' gems.' : 'Log in every day for more: up to 50 gems a day after a week.') + '</div></div>' +
    '<button class="btn gold" id="bGift"' + (D.got ? ' disabled' : '') + '>' + (D.got ? 'Claimed' : 'Claim ' + gemSvg(18) + ' ' + loginGems()) + '</button></div>';
  h += '<h3 style="margin:14px 0 6px">Today\'s quests</h3><div class="spend">' + D.q.map(function (q, i) {
    var def = qd[q.id], done = q.n >= q.goal;
    return '<div class="sitem qi"><div><b>' + esc(def.t(q.goal)) + '</b><div class="bar"><i style="width:' + Math.round(q.n / q.goal * 100) + '%"></i></div><div class="muted">' + fmt(q.n) + ' / ' + fmt(q.goal) + '</div></div>' +
      '<button class="btn ' + (q.got ? 'grey' : 'blue') + '" data-q="' + i + '"' + (!done || q.got ? ' disabled' : '') + '>' + (q.got ? 'Claimed' : gemSvg(18) + ' ' + def.gems) + '</button></div>';
  }).join('') + '</div><p class="muted">New quests every day at midnight.</p>';
  $('dailyBody').innerHTML = h;
  var g = $('bGift'); if (g) g.onclick = function () { if (D.got) return; D.got = 1; gemsAdd(loginGems(), 'daily gift'); SFX.hatch(); save(); renderDaily(); };
  $('dailyBody').querySelectorAll('[data-q]').forEach(function (b) { b.onclick = function () { var q = D.q[+b.dataset.q]; if (!q || q.got || q.n < q.goal) return; q.got = 1; gemsAdd(qd[q.id].gems, 'for a daily quest'); save(); renderDaily(); }; });
}
var dailyT = 0, dailyToldDay = '';
function updateDaily(dt) {
  dailyT -= dt; if (dailyT > 0) return; dailyT = 2;
  newDay();
  $('dailyDot').classList.toggle('hidden', !dailyWaiting());
  if (S.daily && !S.daily.got && dailyToldDay !== S.daily.day && (S.tut < 0 || S.tut >= TUT.length || S.tut > 2)) { dailyToldDay = S.daily.day; toast('Your daily gift is ready. Tap Daily to claim ' + loginGems() + ' gems.', 'gold'); }
}

// ------------------------------------------------------------------ HUD
var hudT = 0, lastGoldShown = -1;
function updateHUD(force) {
  var st = stats();
  $('sPets').textContent = S.eq.length + '/' + slots();
  $('sPow').textContent = fmt(st.power);
  $('sCrit').textContent = '+' + st.crit + '%';
  $('sSpd').textContent = 'x' + st.spd.toFixed(2).replace(/0$/, '');
  $('sLuck').textContent = '+' + st.luck + '%';
  $('sGold').textContent = fmt(S.gold);
  $('sRate').textContent = '+' + fmt(incomePerSec()) + '/s';
  $('sGems').textContent = fmt(S.gems || 0);
  updateBoostChips();
  $('petDot').classList.toggle('hidden', !(S.eq.length < slots() && S.pets.length > S.eq.length));
  if (force || Math.floor(S.gold) !== lastGoldShown) { lastGoldShown = Math.floor(S.gold); drawPadLabels(); }
}
var hintEl = $('hint');
function setHint() { hintEl.classList.add('hidden'); }

// ------------------------------------------------------------------ panels
function openVeil(id) { closeAll(); $(id).classList.remove('hidden'); uiOpen = true; keys = {}; }
function closeAll() { ['vPets', 'vEgg', 'vReb', 'vAsk', 'vWelcome', 'vShop', 'vBoost', 'vFriends', 'vDaily'].forEach(function (v) { $(v).classList.add('hidden'); }); uiOpen = !$('hatch').classList.contains('hidden'); }
document.querySelectorAll('.veil').forEach(function (v) {
  v.addEventListener('pointerdown', function (e) { if (e.target === v) closeAll(); });
  v.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeAll); });
});
var selPet = null;
function openPets() { tutPets = true; selPet = null; popMore = false; openVeil('vPets'); renderPets(); }
function renderPets() {
  var list = S.pets.slice().sort(function (a, b) { var ea = S.eq.indexOf(a.id) >= 0, eb = S.eq.indexOf(b.id) >= 0; return (eb - ea) || petPower(b) - petPower(a); });
  $('petCount').textContent = S.pets.length + '/' + PET_MAX;
  $('slotInfo').textContent = S.eq.length + ' of ' + slots() + ' with you';
  $('bMergeAll').disabled = !S.pets.some(canMerge);
  $('petGrid').innerHTML = list.map(function (p) {
    var s = SP[p.sp], r = RAR[s.r], eq = S.eq.indexOf(p.id) >= 0, lv = p.lv || 1;
    return '<button class="card' + (eq ? ' eq' : '') + '" data-id="' + p.id + '" style="--rc:' + r.c + '" aria-label="' + esc(s.name) + ', level ' + lv + (eq ? ', with you' : '') + '">' +
      (eq ? '<span class="tag">With you</span>' : '') + (canMerge(p) ? '<span class="mg">Merge</span>' : '') +
      '<img alt="" src="' + petImg(p.sp) + '"' + (p.gd ? ' class="gold"' : '') + '><div class="nm">' + esc(s.name) + '</div>' +
      '<div class="pw"><span class="lv">Lv ' + lv + '</span>' + (p.sh ? ' ✦' : '') + ' ' + fmt(petPower(p)) + '</div></button>';
  }).join('');
  $('petGrid').querySelectorAll('.card').forEach(function (c) { c.addEventListener('click', function () { selPet = +c.dataset.id; showPetPop(); }); });
  showPetPop();
}
// tapping a pet opens a small card: equip and merge up front, the rest under More
var popMore = false;
function showPetPop() {
  var box = $('petDetail'), p = S.pets.find(function (q) { return q.id === selPet; });
  if (!p) { box.classList.add('hidden'); $('petBack').classList.add('hidden'); return; }
  var s = SP[p.sp], r = RAR[s.r], m = petMult(p), eq = S.eq.indexOf(p.id) >= 0, lv = p.lv || 1, same = mergeNeed(p) ? sameAs(p, lv).length : 0, need = mergeNeed(p);
  var extra = [Math.round(s.crit * m) ? 'Crit +' + Math.round(s.crit * m) + '%' : '', s.spd ? 'Speed +' + Math.round(s.spd * m * 100) + '%' : '', s.luck ? 'Luck +' + Math.round(s.luck * m) + '%' : ''].filter(Boolean).join(' · ');
  box.innerHTML = '<button class="x px" id="popX" aria-label="Close">✕</button>' +
    '<div class="ph"><img alt="" src="' + petImg(p.sp) + '"' + (p.gd ? ' class="gold"' : '') + '><div><b>' + esc(s.name) + '</b><div style="color:' + r.c + '">' + r.n + (p.sh ? ' · Shiny' : '') + (p.gd ? ' · Golden' : '') + '</div>' +
    '<div class="st">Level ' + lv + ' · Power ' + fmt(s.power * m) + '</div>' + (extra ? '<div class="st">' + extra + '</div>' : '') + '</div></div>' +
    '<div class="main"><button class="btn ' + (eq ? 'grey' : '') + '" id="bEq">' + (eq ? 'Unequip' : 'Equip') + '</button>' +
    (need && same >= need ? '<button class="btn blue" id="bMerge">' + (lv < LV_MAX ? 'Merge to Lv ' + (lv + 1) : 'Make golden') + '</button>' : '') + '</div>' +
    (need && same >= 1 && same < need ? '<p class="muted hint">' + same + ' of ' + need + ' at level ' + lv + ' to merge</p>' : '') +
    '<div class="sec">' +
      (lv < LV_MAX ? '<button class="sbtn" id="bLv">Level up · ' + gemSvg(14) + ' ' + lvCost(p) + '</button>' : '<span class="sbtn" aria-disabled="true">Max level</span>') +
      (!p.gd ? '<button class="sbtn gold" id="bGd">Make golden · ' + gemSvg(14) + ' ' + GOLD_COST + '</button>' : '') + '</div>';
  box.classList.remove('hidden'); $('petBack').classList.remove('hidden');
  $('popX').onclick = closePetPop; $('petBack').onclick = closePetPop;
  $('bEq').onclick = function () {
    if (eq) S.eq = S.eq.filter(function (id) { return id !== p.id; });
    else { if (S.eq.length >= slots()) { toast('All ' + slots() + ' pet slots are full. Unequip one first, or build a Pet Lounge.', 'bad'); return; } S.eq.push(p.id); }
    dirty = true; rebuildPets(); save(); selPet = null; renderPets();
  };
  if ($('bMerge')) $('bMerge').onclick = function () { mergePet(p); };
  if ($('bLv')) $('bLv').onclick = function () { upgradePet(p); };
  if ($('bGd')) $('bGd').onclick = function () { goldenPet(p); };
}
function makeRoom(n) {
  if (S.pets.length + n <= PET_MAX) return true;
  var again = true;
  while (S.pets.length + n > PET_MAX && again) {
    again = false;
    for (var i = 0; i < S.pets.length; i++) { var p = S.pets[i]; if (canMerge(p)) { mergePet(p, true); again = true; break; } }
  }
  if (S.pets.length + n <= PET_MAX) { toast('Your pet bag was full, so matching pets were merged to make room', 'gold'); rebuildPets(); return true; }
  return false;
}
function closePetPop() { selPet = null; popMore = false; showPetPop(); }
$('bBest').addEventListener('click', function () { equipBest(); renderPets(); });
$('bMergeAll').addEventListener('click', function () { mergeAll(); });
function equipBest() {
  S.eq = S.pets.slice().sort(function (a, b) { return petPower(b) - petPower(a); }).slice(0, slots()).map(function (p) { return p.id; });
  dirty = true; rebuildPets(); save();
}
$('bPets').addEventListener('click', function () { audio(); openPets(); });
$('bHome').addEventListener('click', function () { audio(); warp(0, 14, Math.PI); toast('Back at your plot'); });
$('bHelp').addEventListener('click', function () { audio(); startTutorial(); toast('Tutorial started'); });
$('qSkip').addEventListener('click', function () { S.tut = TUT.length; dirty = true; save(); toast('Tutorial skipped. Tap Help to see it again.'); });
$('bSound').addEventListener('click', function () { audio(); setSound(!S.sound); });
$('bShop').addEventListener('click', function () { audio(); openShop(); });
$('bFriends').addEventListener('click', function () { audio(); openFriends(); });
$('bDaily').addEventListener('click', function () { audio(); openDaily(); });
$('bBoost').addEventListener('click', function () { audio(); openBoosts(); });
$('gemPill').addEventListener('click', function () { audio(); openShop('buy'); });
document.querySelectorAll('#vShop .tab').forEach(function (b) { b.addEventListener('click', function () { shopTab = b.dataset.tab; renderShop(); }); });
function ask(text, yes, no) {
  openVeil('vAsk'); $('askText').textContent = text; $('askYes').textContent = 'Yes'; $('askYes').className = 'btn red';
  $('askYes').onclick = function () { closeAll(); yes(); };
  $('askNo').onclick = function () { closeAll(); if (no) no(); };
}

// eggs
var curEgg = null;
function eggOdds(e) {
  var luck = stats().luck, w = e.pool.map(function (q, i) { return q[1] * (i === 0 ? 1 : 1 + luck * .04 * i); }), tot = w.reduce(function (a, b) { return a + b; }, 0);
  return e.pool.map(function (q, i) { return { sp: q[0], p: w[i] / tot }; });
}
function openEgg(e) {
  curEgg = e; openVeil('vEgg');
  $('eggTitle').textContent = e.name;
  $('eggNote').textContent = fmt(e.cost) + ' gold each. You have ' + fmt(S.gold) + '. One in ' + SHINY + ' hatches shiny with double stats.';
  $('eggOdds').innerHTML = eggOdds(e).map(function (o) {
    var s = SP[o.sp], r = RAR[s.r];
    return '<div class="odds"><img alt="" src="' + petImg(o.sp) + '"><div>' + esc(s.name) + '</div><div style="color:' + r.c + '">' + r.n + '</div><b>' + (o.p * 100 < 1 ? (o.p * 100).toFixed(2) : (o.p * 100).toFixed(1)) + '%</b></div>';
  }).join('');
  $('bHatch1').disabled = S.gold < e.cost;
  $('bHatch3').disabled = S.gold < e.cost * 3 || false;
  $('bHatch3').textContent = 'Hatch 3 · ' + fmt(e.cost * 3);
  $('bHatch1').textContent = 'Hatch 1 · ' + fmt(e.cost);
}
function roll(e) {
  var odds = eggOdds(e), r = Math.random(), sp = odds[0].sp;
  for (var i = 0; i < odds.length; i++) { r -= odds[i].p; if (r <= 0) { sp = odds[i].sp; break; } }
  var p = { id: S.uid++, sp: sp, sh: Math.random() < 1 / SHINY ? 1 : 0 };
  S.pets.push(p); S.hatched++;
  return p;
}
$('bHatch1').addEventListener('click', function () { hatch(1); });
$('bHatch3').addEventListener('click', function () { hatch(3); });
function hatch(n) {
  var e = curEgg; if (!e || S.gold < e.cost * n) return;
  if (!makeRoom(n)) { toast('Your pet bag is full. Merge matching pets to make room.', 'bad'); return; }
  S.gold -= e.cost * n; dirty = true; questAdd('hatch', n);
  var got = []; for (var i = 0; i < n; i++) got.push(roll(e));
  // bring it along if there is room or it is stronger
  got.forEach(function (p) {
    if (S.eq.length < slots()) S.eq.push(p.id);
    else {
      var weakest = eqPets().sort(function (a, b) { return petPower(a) - petPower(b); })[0];
      if (weakest && petPower(p) > petPower(weakest)) S.eq[S.eq.indexOf(weakest.id)] = p.id;
    }
  });
  save();
  closeAll(); hatchShow(e, got);
}
function hatchShow(e, got) {
  var h = $('hatch'), st = $('hatchStage'); h.classList.remove('hidden'); uiOpen = true;
  st.innerHTML = '<div class="egg shake" style="background:radial-gradient(circle at 35% 30%,#fff 0,' + e.color + ' 45%,' + e.color + ' 100%)"></div><div style="font-size:20px">Hatching…</div>';
  var sh = 0, si = setInterval(function () { SFX.shake(); if (++sh > 6) clearInterval(si); }, 180);
  setTimeout(function () {
    clearInterval(si);
    var fl = h.querySelector('.flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');
    SFX.hatch();
    var best = got.slice().sort(function (a, b) { return SP[b.sp].r - SP[a.sp].r; })[0];
    if (got.length === 1) {
      var s = SP[best.sp], r = RAR[s.r], pv = preview();
      st.innerHTML = '<div class="res"><div class="rar" style="background:' + r.c + '">' + r.n + (best.sh ? ' · Shiny' : '') + '</div><div id="pvHost"></div><h3>' + esc(s.name) + '</h3><div>Power ' + fmt(petPower(best)) + '</div><button class="btn gold" id="bHatchOk" style="margin-top:10px">Awesome</button></div>';
      $('pvHost').appendChild(pv.c);
      if (pv.cur) pv.s.remove(pv.cur);
      pv.cur = petMesh(best.sp, best.sh); pv.s.add(pv.cur);
    } else {
      st.innerHTML = '<div class="res"><h3>You hatched ' + got.length + ' pets</h3><div class="multi">' + got.map(function (p) {
        var s = SP[p.sp], r = RAR[s.r];
        return '<div><img alt="" src="' + petImg(p.sp) + '"><b>' + esc(s.name) + '</b><div style="color:' + r.c + '">' + r.n + (p.sh ? ' · Shiny' : '') + '</div></div>';
      }).join('') + '</div><button class="btn gold" id="bHatchOk" style="margin-top:10px">Awesome</button></div>';
    }
    if (SP[best.sp].r >= 4) toast('Wow, a ' + RAR[SP[best.sp].r].n + ' ' + SP[best.sp].name + '!', 'gold');
    $('bHatchOk').addEventListener('click', function () {
      h.classList.add('hidden'); uiOpen = false; var pv = preview(); if (pv.cur) { pv.s.remove(pv.cur); pv.cur = null; }
      rebuildPets();
      if (curEgg && S.gold >= curEgg.cost) openEgg(curEgg);
    });
  }, 1400);
}

// rebirth
function openRebirth() {
  openVeil('vReb');
  var c = rebCost(), ok = S.gold >= c;
  $('rebBody').innerHTML = '<p style="font-size:18px;margin:0 0 8px">Rebirths: <b>' + S.reb + '</b> · Gold boost now x' + rebMult().toFixed(1) + '</p>' +
    '<p style="margin:0 0 6px">Rebirth for <b>' + fmt(c) + ' gold</b> to get:</p>' +
    '<p style="margin:0 0 6px;color:#2f9e44">x' + (rebMult() + .5).toFixed(1) + ' gold forever, +1% luck, tougher crystals that pay more</p>' +
    '<p style="margin:0 0 14px;color:#c23a52">Your gold and builds start over. You keep every pet.</p>' +
    '<div class="row"><button class="btn" id="bReb"' + (ok ? '' : ' disabled') + '>Rebirth</button><button class="btn grey" data-close2>Not yet</button></div>' +
    (ok ? '' : '<p class="muted">You need ' + fmt(c - S.gold) + ' more gold.</p>');
  $('rebBody').querySelector('[data-close2]').addEventListener('click', closeAll);
  var b = $('bReb'); if (b) b.addEventListener('click', function () { ask('Rebirth now? Gold and builds start over, your pets stay.', doRebirth); });
}
function doRebirth() {
  var c = rebCost(); if (S.gold < c) return;
  S.reb++; S.gold = 0; S.vault = 0; S.built = {}; dirty = true; S.gems = (S.gems || 0) + 25;
  Object.keys(buildObjs).forEach(function (id) { scene.remove(buildObjs[id]); }); buildObjs = {};
  eggPads.forEach(function (ep) { scene.remove(ep.g); }); eggPads = [];
  colliders = colliders.filter(function (c) { return !c.tag || c.tag === 'belt' || c.tag === 'w2'; });
  statueObj = null; statueLabel = null;
  crystals.forEach(function (c) { scene.remove(c.g); }); crystals = []; target = null;
  nugs.forEach(function (n) { n.on = false; n.m.visible = false; });
  // colliders for egg pads are added again when rebuilt
  colliders = colliders.filter(function (c) { return !EGGS.some(function (e) { return e.x === c.x && e.z === c.z; }); });
  if (S.eq.length > slots()) { S.eq = S.eq.slice(0, slots()); }
  equipBest();
  player.position.set(0, 0, 14);
  refreshPads(); updateHUD(true); save();
  SFX.hatch(); burst(player.position, 30, '#b98cff');
  toast('Rebirth ' + S.reb + '! Gold boost is now x' + rebMult().toFixed(1), 'gold');
}

// ------------------------------------------------------------------ loop
var clock = new THREE.Clock(), elapsed = 0;
function resize() {
  var w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w < h ? 68 : 55; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
function frame() {
  requestAnimationFrame(frame);
  var dt = Math.min(.05, clock.getDelta()); elapsed += dt; var t = elapsed;
  if (playing) {
    updatePlayer(dt, t);
    // droppers
    var di = dropInt();
    worldDroppers().forEach(function (d) {
      dropTimers[d.id] = (dropTimers[d.id] || Math.random() * di) - dt;
      if (dropTimers[d.id] <= 0) { dropTimers[d.id] += di; spawnNug(d); var o = buildObjs[d.id]; if (o && o.userData.light) o.userData.light.scale.setScalar(.5); }
    });
    updateNugs(dt); updateCrystals(dt); updatePets(dt, t); playerMine(dt); updateTriggers(dt, t); updatePortals(dt, t); updateZoneTitle(dt); updateTutorial(dt, t); updateGems(dt); netTick(dt); updateRemotes(dt, t); updateDaily(dt); updateFx(dt);
    hudT -= dt; if (hudT <= 0) { hudT = .2; updateHUD(); setHint(); }
    if (S.tip < 1 && Math.hypot(player.position.x, player.position.z - 14) > 3) S.tip = 1;
    if (dirty && performance.now() - lastSave > 4000) save();
  } else {
    cam.yaw += dt * .12;
  }
  // world animation
  var bs = hasW('belt') ? 6 : 4;
  for (var i = 0; i < beltMarks.length; i++) { var x = BELT_X0 - (((t * bs) + i * 2.9) % (BELT_X0 - BELT_X1)); beltMarks[i].position.x = x; }
  Object.keys(buildObjs).forEach(function (id) {
    var g = buildObjs[id], u = g.userData;
    if (u.pop != null) { u.pop = Math.min(1, u.pop + dt * 2.5); var e = u.pop; g.scale.setScalar(e >= 1 ? 1 : 1 - Math.pow(1 - e, 3) + Math.sin(e * Math.PI) * .25); if (e >= 1) delete u.pop; }
    if (u.light) u.light.scale.setScalar(Math.min(1, u.light.scale.x + dt * 2) * (.35 / .35));
    if (u.spin) u.spin.rotation.z += dt * 1.5, u.spin.rotation.y += dt;
    if (u.bob) u.bob.position.y = 11.6 + Math.sin(t * 2) * .3;
  });
  if (waterMesh) waterMesh.material.emissiveIntensity = .15 + Math.sin(t * 2) * .05;
  canyonSign.material.opacity = hasW('canyon') ? 1 : .55;
  updateCamera(dt);
  updateFloaters(dt);
  var pv = prev; if (pv && pv.cur) { pv.cur.rotation.y += dt * 1.2; animatePet(pv.cur, t, false, false); pv.r.render(pv.s, pv.cam); }
  renderer.render(scene, camera);
}

// ------------------------------------------------------------------ boot
function boot() {
  var had = loadSave();
  placeBuild(START_DROPPER, false); buildObjs.d1 = buildObjs.d1 || null;
  BUILDS.forEach(function (b) { if (has(b.id)) placeBuild(b, false); });
  refreshEggs(); refreshPads(); rebuildPets(); setSound(S.sound);
  buildHomePortal(); if (S.portal) buildW2();
  if (typeof S.tut !== 'number') S.tut = 0;
  player.position.set(+S.px || 0, 0, S.pz == null ? 14 : +S.pz);
  if (blocked(player.position.x, player.position.z)) player.position.set(0, 0, 14);
  camera.position.set(0, 14, 30);
  resize(); updateHUD(true);
  if (TOUCH) $('jump').classList.remove('hidden');
  // offline earnings, half speed, up to 2 hours
  if (had && S.last) {
    var away = Math.min(7200, (Date.now() - S.last) / 1000);
    if (away > 60) {
      var earned = Math.floor(incomePerSec() * away * .5);
      if (earned > 0) { S.vault += earned; welcome = 'While you were away your droppers made ' + fmt(earned) + ' gold. It is waiting in your vault.'; }
    }
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
    [vaultLabel, collectLabel].concat(Object.keys(pads).map(function (k) { return pads[k].lb; })).forEach(function (l) { l.userData.key = ''; });
    vaultShown = -1; drawLabel(collectLabel, 'Collect', 'step here', '#8dff6a', 'rgba(31,138,51,.9)'); drawPadLabels();
    eggPads.forEach(function (ep) { var lb = ep.g.children.find(function (c) { return c.isSprite; }); if (lb) { lb.userData.key = ''; drawLabel(lb, ep.e.name, fmt(ep.e.cost) + ' gold', '#ffd23f'); } });
  });
  frame();
}
var welcome = '';
$('bPlay').addEventListener('click', function () {
  audio(); musicOn = true; setInterval(musicTick, 230);
  $('title').classList.add('hidden'); playing = true; canvas.focus({ preventScroll: true });
  cam.yaw = 0;
  if (welcome) { $('welcomeText').textContent = welcome; openVeil('vWelcome'); welcome = ''; }
  toast('Welcome to Glowpaw Tycoon!', 'good');
  save();
});
function persist() { if (playing) save(); }
document.addEventListener('visibilitychange', function () { if (document.hidden) persist(); });
window.addEventListener('pagehide', persist);
window.addEventListener('beforeunload', persist);
boot();
})();
