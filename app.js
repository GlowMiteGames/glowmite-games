// The GlowMite Games app on the homepage: installing, bringing saves along, and offline games. Needs cloud.js first.
(() => {
  const $ = i => document.getElementById(i), C = window.GlowCloud, ua = navigator.userAgent;
  // Not on the old workers.dev address: cloud.js sends those players on to glowmitegames.com.
  // Test copies (BRANCH-glowmite-games.glowmite.workers.dev) are allowed.
  if (!C || !/^(glowmitegames\.com|localhost|[a-z0-9-]+-glowmite-games\.glowmite\.workers\.dev)$/.test(location.hostname)) return;
  const NAMES = { 'fresh-out': 'Fresh Out', 'bug-basher': 'Bug Basher', 'bug-basher-fps': 'Bug Basher FPS', 'wordleaf': 'Wordwillow', 'mochis-cozy-cafe': 'Mochi’s Cozy Café' };
  // files.json lists every file each page needs with no internet. To add a game: list its files there and give it a row in #offl.
  const lists = fetch('/files.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const inApp = matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const embedded = /FBAN|FBAV|Instagram|Bytedance|musical_ly|TikTok|Snapchat|; wv\)/i.test(ua) || (ios && !/Safari\//.test(ua));
  const macSafari = !ios && /Macintosh/.test(ua) && /Version\/(1[7-9]|[2-9]\d).*Safari\//.test(ua);
  const chromium = /Chrome\//.test(ua) && !ios;
  const canInstall = !inApp && (ios || android || macSafari || chromium);
  const st = load('glow_app', {}), save = o => keep('glow_app', Object.assign(st, o));

  /* ---------- the pop-up sheet ---------- */
  const sheet = $('sheet'), inline = $('appin');
  let holder = sheet;   // where messages go: the pop-up, or the page itself if this browser can't show the pop-up
  const shut = () => { if (sheet.open) sheet.close(); inline.hidden = true; };
  function show(title, html, locked) {
    holder.innerHTML = '<h2 id="sheeth"></h2>' + html; $('sheeth').textContent = title;
    for (const b of holder.querySelectorAll('[data-close]')) b.onclick = shut;
    if (holder === inline) { inline.hidden = false; return; }
    sheet.oncancel = e => { if (locked) e.preventDefault(); };
    try { if (!sheet.open) sheet.showModal(); } catch (e) { return onPage(e.message); }
    setTimeout(() => {
      // A question about two different saves may be on top. That one is meant to cover this.
      if (holder !== sheet || !sheet.open || document.querySelector('dialog[open]:not(#sheet)')) return;
      const b = sheet.getBoundingClientRect(), top = document.elementFromPoint(innerWidth / 2, Math.max(b.top, 0) + 40);
      if (b.width < 100 || b.height < 60 || !top || !(top === sheet || sheet.contains(top))) onPage('pop-up not visible ' + [b.left, b.top, b.width, b.height].map(Math.round));
      else note('pop-up shown');
    }, 400);
  }
  function onPage(why) {
    holder = inline; $('app').hidden = false; inline.hidden = false;
    while (sheet.firstChild) inline.append(sheet.firstChild);   // moved, so the buttons keep working
    try { if (sheet.open) sheet.close(); } catch (e) {}
    inline.scrollIntoView({ block: 'center' }); note(why);
  }
  // Only on test copies: a line that says what happened, for a photo or screenshot.
  function note(t) {
    if (!/workers\.dev$|^localhost$/.test(location.hostname)) return;
    $('testinfo').hidden = false; $('testinfo').textContent = 'Test info: ' + t + ' | ' + ((/OS (\d+[_\d]*)/.exec(ua) || [])[1] || '?') + ' | ' + (/Version\/[\d.]+/.exec(ua) || ['no version'])[0] + ' | in another app: ' + embedded + ' | app: ' + inApp;
  }
  const SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
  const steps = () => ios
    ? `<ol><li>Tap <b>Share</b> ${SHARE}. If you don’t see it, tap <b>•••</b> first.</li><li>Choose <b>Add to Home Screen</b>. You may need to scroll down or tap <b>More</b>.</li><li>Tap <b>Add</b>, then open GlowMite from your Home Screen.</li></ol>`
    : macSafari ? '<ol><li>In the menu at the top of your screen, open <b>File</b>.</li><li>Choose <b>Add to Dock</b>, then <b>Add</b>.</li></ol>'
    : android ? '<ol><li>Open your browser’s menu <b>⋮</b>.</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li></ol>'
    : '<ol><li>Click the install icon at the right end of the address bar, or open the browser menu.</li><li>Choose <b>Install GlowMite Games</b>. If it says <b>Open in app</b>, you already have it.</li></ol>';

  /* ---------- install ---------- */
  let prompt = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; if (st.inst) save({ inst: 0 }); draw(); });
  addEventListener('appinstalled', () => { save({ inst: 1 }); prompt = null; shut(); draw(); });

  async function install() {
    hideNudge();
    if (embedded) return show('Open this page in your browser', `<p>You’re inside another app, which can’t install games. Open its menu, choose <b>Open in ${ios ? 'Safari' : 'browser'}</b>, then tap Install again.</p><button class="btn dark" data-close>Got it</button>`);
    if (prompt) {
      // Android and PC: the app shares this browser's saves. The online backup is an extra copy.
      const p = prompt; prompt = null; C.backup().catch(() => {}); p.prompt();
      const r = await p.userChoice.catch(() => null); if (r && r.outcome === 'accepted') save({ inst: 1 });
      return draw();
    }
    if (!(ios || macSafari) || !C.count()) return show('Get the app', steps() + '<button class="btn dark" data-close>Done</button>');
    // iPhone, iPad and Mac Safari: the app starts with empty storage, so everything must be online before it is added.
    show('Get the app', '<p role="status">Backing up your progress…</p>');
    const work = C.backup().then(ok => { if (!ok) throw Error('conflict'); return C.code(); });
    // Safari only allows copying from inside the tap, so it is handed the code as a promise.
    let copied = Promise.resolve(false);
    try { copied = navigator.clipboard.write([new ClipboardItem({ 'text/plain': work.then(c => new Blob([c], { type: 'text/plain' })) })]).then(() => true, () => false); } catch (e) {}
    try {
      const code = await work, did = await Promise.race([copied, new Promise(r => setTimeout(r, 1500, false))]), n = C.count();
      show('Get the app', `<p class="ok"><b>✓ Your progress is backed up</b> (${n} game${n > 1 ? 's' : ''}). The app should load it by itself.</p>` + steps() +
        `<p>${did ? 'We also copied your save code' : 'Keep your save code handy'}, in case the app asks for it: <b class="cd">${code}</b></p>` + (did ? '' : '<button class="btn line" id="cp">Copy my code</button>') + '<button class="btn dark" data-close>Done</button>');
      if ($('cp')) $('cp').onclick = async e => { try { await navigator.clipboard.writeText(code); e.target.textContent = 'Copied'; } catch (x) { e.target.textContent = 'Press and hold the code to copy it'; } };
    } catch (e) {
      show('Your progress isn’t backed up yet', '<p class="bad">We couldn’t reach our save service, so please wait before installing. Your progress is still safe in this browser.</p><button class="btn dark" id="again">Try again</button><button class="btn line" data-close>Not now</button>');
      $('again').onclick = tap;
    }
  }

  // The button answers every tap at once, and an error still leads somewhere.
  async function tap() {
    const b = $('install'); b.textContent = 'One moment…'; note('tapped');
    setTimeout(() => { b.textContent = 'Install GlowMite Games'; }, 900);
    try { await install(); } catch (e) { show('Get the app', '<p>Something went wrong. Please refresh the page and try again.</p><button class="btn dark" data-close>OK</button>'); note('error ' + e.message); }
  }

  /* ---------- first time the app is opened ---------- */
  async function welcome() {
    if (!inApp || st.met) return;
    if (C.count() || C.code()) return save({ met: 1 });
    show('Welcome to GlowMite Games', '<p role="status">Looking for your saves…</p>', true);
    let found = 'none';
    try { const c = await C.recall(); if (c) found = await C.link(c); } catch (e) { found = 'fail'; }
    if (found === 'ok') return done();
    ask(found === 'fail' ? 'We couldn’t check for your saves. Make sure you’re online, then paste your code or try again.' : '');
  }
  function done() {
    save({ met: 1 }); dispatchEvent(new Event('pageshow'));
    const n = C.count();
    show('Your progress is here', `<p class="ok"><b>✓ ${n} game${n > 1 ? 's' : ''} loaded.</b> Carry on right where you left off. From now on, your progress saves online by itself.</p><button class="btn dark" data-close>Start playing</button>`);
  }
  function ask(problem) {
    show('Played with us before?', `<p>Bring your progress into the app with your save code. It may already be copied from when you tapped Install. You can also find it under Your saves on our website.</p>${problem ? '<p class="bad"></p>' : ''}
<button class="btn dark" id="paste">Paste my code</button><form id="wf"><label for="wi" style="margin-top:20px">Or type it</label><input id="wi" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="GLOW-XXXX-XXXX-XXXX"><button class="btn line">Load my progress</button></form><p id="wm" role="status" style="margin:12px 0 0"></p><button class="btn line" id="new">I’m new here</button>`, true);
    if (problem) holder.querySelector('.bad').textContent = problem;
    let busy = false;
    const go = async v => {
      if (busy) return; busy = true; $('wm').textContent = 'Loading your progress…';
      try {
        const r = await C.link(v); if (r === 'ok') return done();
        $('wm').textContent = r === 'none' ? 'No saves found for that code. Check each letter and number.' : 'That isn’t a save code. It has GLOW and then 12 letters and numbers.';
      } catch (e) { $('wm').textContent = 'Couldn’t load your progress. Check your connection and try again.'; }
      busy = false;
    };
    $('paste').onclick = async () => { try { const t = await navigator.clipboard.readText(); $('wi').value = t.trim().slice(0, 30); go(t); } catch (e) { $('wm').textContent = 'Press and hold the box above, then choose Paste.'; $('wi').focus(); } };
    $('wf').onsubmit = e => { e.preventDefault(); go($('wi').value); };
    $('new').onclick = () => { save({ met: 1 }); shut(); };
  }

  /* ---------- offline copies ---------- */
  const canSave = 'serviceWorker' in navigator && 'caches' in window;
  const has = async n => { const l = (await lists)[n]; if (!l || !await caches.has('glow-' + n)) return false; const c = await caches.open('glow-' + n); for (const f of l) if (!await c.match(f, { ignoreVary: true })) return false; return true; };
  async function store(n) {
    const l = (await lists)[n]; if (!l) throw Error('no list');
    await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }); await navigator.serviceWorker.ready;
    const c = await caches.open('glow-' + n);
    await c.addAll(l.map(f => new Request(f, { cache: 'no-cache' })));   // all or nothing
    if (!await has(n)) throw Error('missing');
    save({ ['at_' + n]: Date.now() });
  }
  const part = (k, n) => document.querySelector(`[data-${k}="${n}"]`), games = [...document.querySelectorAll('[data-save]')].map(b => b.dataset.save);
  const say = (n, t, bad) => { const e = part('state', n); e.textContent = t; e.classList.toggle('no', !!bad); };
  const mark = n => { part('save', n).hidden = true; part('play', n).hidden = false; part('save', n).closest('li').classList.add('in'); say(n, '✓ Works offline'); const d = document.querySelectorAll('.ofl.in').length; $('offn').textContent = d === games.length ? 'All saved' : `${d} of ${games.length} saved`; $('offbar').style.width = d / games.length * 100 + '%'; };
  let busy = false;
  async function saveGames(l) {
    if (busy) return; busy = true;
    const all = $('saveall'); for (const b of document.querySelectorAll('[data-save]')) b.disabled = true; all.disabled = true;
    let i = 0, bad = 0;
    for (const n of l) {
      i++; part('save', n).textContent = 'Saving…'; say(n, ''); if (l.length > 1) all.textContent = `Saving ${i} of ${l.length}…`;
      try { await store('home'); await store(n); mark(n); } catch (e) { bad++; say(n, 'That didn’t finish. Check your connection and free space, then try again.', true); part('save', n).textContent = 'Save'; }
    }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    for (const b of document.querySelectorAll('[data-save]')) b.disabled = false; all.disabled = false; busy = false;
    offline(bad > 0);
  }
  for (const n of games) part('save', n).onclick = () => saveGames([n]);
  $('saveall').onclick = async () => { const l = []; for (const n of games) if (!await has(n)) l.push(n); saveGames(l); };
  async function offline(keepNotes) {
    if (!canSave || busy) return;
    let left = 0;
    const count = games.length;
    for (const n of games) {
      const ok = await has(n).catch(() => false); if (!ok) left++;
      part('save', n).hidden = ok; part('play', n).hidden = !ok; part('save', n).textContent = 'Save';
      part('save', n).closest('li').classList.toggle('in', ok);
      if (ok) say(n, '✓ Works offline'); else if (keepNotes !== true) say(n, '');
    }
    $('offn').textContent = left ? `${count - left} of ${count} saved` : 'All saved'; $('offbar').style.width = (count - left) / count * 100 + '%';
    $('offsay').textContent = left ? 'Save your games here, then play them anywhere, even with no signal. All four take about 6 MB.' : 'All your games are on this device. Play them on a plane, in the car or anywhere with no signal.';
    const all = $('saveall'); all.hidden = left < 2; all.textContent = left === games.length ? 'Save all games' : `Save the other ${left} games`;
    for (const t of document.querySelectorAll('.g .go2')) {
      const n = t.getAttribute('href').replace(/\//g, ''), ok = navigator.onLine || await has(n).catch(() => false);
      t.textContent = ok ? 'Play' : 'Needs internet';
      t.setAttribute('aria-label', (ok ? 'Play ' : 'Needs internet: ') + t.closest('.g').querySelector('h3').textContent);
    }
  }
  // Once a day, bring saved copies fully up to date, including files a new version added.
  async function freshen() {
    if (!canSave || !navigator.onLine) return;
    for (const n in await lists) {
      const mine = n === 'home' ? inApp || await caches.has('glow-home') : await caches.has('glow-' + n);
      if (mine && (Date.now() - (st['at_' + n] || 0) > 864e5 || !await has(n))) await store(n).catch(() => {});
    }
    offline();
  }
  addEventListener('online', () => offline()); addEventListener('offline', () => offline());
  // An app left open in the background shows the newest homepage when the player comes back.
  let left = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) left = Date.now(); else if (left && Date.now() - left > 36e5 && navigator.onLine && !sheet.open && inline.hidden) location.reload(); });

  /* ---------- the bar shown after someone has played a while ---------- */
  const nudge = $('nudge'), seen = new Set();
  let want = false;
  const hideNudge = () => { want = false; nudge.hidden = true; };
  // Never over an ad, and not while the install section is already on screen.
  const place = () => { nudge.hidden = !want || seen.size > 0; };
  const watch = new IntersectionObserver(l => { for (const x of l) x.isIntersecting ? seen.add(x.target) : seen.delete(x.target); place(); });
  for (const i of ['ad', 'ad2', 'ad3']) if ($(i)) watch.observe($(i)); watch.observe($('app'));
  $('nudgego').onclick = tap; $('nudgex').onclick = () => { save({ no: Date.now() }); hideNudge(); };
  $('install').onclick = tap;

  const day = new Date().toDateString();
  if (st.day !== day) save({ day, days: (st.days || 0) + 1 });
  function draw() {
    const on = canInstall && !st.inst;
    $('app').hidden = !on && !canSave && !canInstall;
    $('install').hidden = !on;
    $('appsay').textContent = inApp ? 'You’re in the GlowMite Games app. Your progress saves online by itself, and you always get the newest version of every game.'
      : st.inst ? 'The app is installed. Look for the GlowMite icon with your other apps.'
      : ios && canInstall ? 'Get the GlowMite Games app. It’s free, and your progress comes with you. On iPhone and iPad you add it yourself in three quick taps. Press Install and we’ll show you how.'
      : canInstall ? 'Get the GlowMite Games app. It’s free, with no app store needed, and your progress comes with you.'
      : 'To install our free app on this computer, open this page in Chrome or Edge.';
    $('offl').hidden = !canSave;
    const t = load('glow_play', {});
    want = on && !embedded && (t.s >= 300 || (t.s >= 60 && st.days > 1)) && Date.now() - (st.no || 0) > 2592e6;
    if (NAMES[t.g]) $('nudgeh').textContent = 'Enjoying ' + NAMES[t.g] + '?';
    place();
  }
  draw(); offline(); welcome().catch(() => {}); freshen().catch(() => {});
  addEventListener('pageshow', e => { if (e.persisted) { draw(); offline(); } });
  if (navigator.getInstalledRelatedApps && !inApp) navigator.getInstalledRelatedApps().then(a => { if (a.length) { save({ inst: 1 }); draw(); } }).catch(() => {});
})();
