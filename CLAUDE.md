# GlowMite Games site
Static games plus cloud saves on Cloudflare Workers. A push to `main` deploys to https://glowmitegames.com

When replacing a game with a new version:
- Keep `<script src="../cloud.js" data-game="FOLDER"></script>` right after `<meta charset="utf-8">` in its index.html. Cloud saves stop without it.
- Never change a game's localStorage key, or old saves are lost. Keys are listed in cloud.js.
- New versions must still load saves made by older versions.
- wordleaf is shown to players as **Wordwillow** (renamed Dec 29, 2026: other games already use Wordleaf). Only the shown name changed: the folder, web address, `wordleaf1` key and the id in cloud.js stay `wordleaf`, or saves are lost. In Fresh Out the shop is "Wordwillow Books" and the magazine "Wordwillow Magazine".
- wordleaf: Hazel the wren is one SVG, in the header, start screen and `#hazel` above the grid (`hzHop`, `hzFly`). The `device-fit` styles must stay after every other style block, or the grid disappears on phones held sideways.
- wordleaf looks: `html.night` (default) and `html.day`, saved as `S.theme`, styles in the block just before `device-fit`. The letter board stays cream at night.
- wordleaf chapters: 0-59 journey, 60-69 winter, 70-79 willow (`BN`). Saves remember rounds by number, so new chapters only go at the end of `CH`. `MAIN` stays 60: the daily puzzle picks from it. `ORDER` puts winter first only December 1 to 26, and its music plays only then.
- wordleaf: the journey is Hazel's trip from her willow and back. Each chapter has her line (`say` in `CH`), and `art()` draws a night and a day version of each scene (`N`).
- wordleaf board looks: a new one needs `LOOKS` (with its own 4 or 5 letter word), a picture in `LART`, a `.lk-ID` board with frame colours (`--f1` to `--f3`, `--hl`) and a `.t-ID` card.
- wordleaf: `GAME_URL` must be `location.origin+location.pathname`, not a claude.ai link.
- bug-basher-fps: the Brood Queen is built once in `queenParts` (a light copy of the cover's queen), slime sacs come from `slimeM`/`sacG`, and stars and moon are real objects in `nightSky`, not part of the sky picture. The menu logo uses Black Ops One, as on the cover.
- bug-basher-fps bosses: one per map (`BOSSES`). A new one needs a `BT` row with `boss:1` and `rg`, a model in `RIGS` (bones named with `bone`/`at`, under 15k triangles), its moves in `AI` (host only) and its poses and warnings in `POSE` (from `b.st`, `b.tA`, position and yaw only).
- bug-basher-fps ordinary bugs: detailed models `RIGS.b_NAME` (roach and swarmer up to 1,400 triangles, crawler and spider 2,800, the rest 4,000, 2 or 3 draw calls, about 11 bones), drawn by `bugModel`, which reuses them. `BPOSE` is their small life (looks only). The crawler with a goo sac is `b_bugV` and needs a bone named `sac`. Goo and shell colours are `goo` and `sh` in `BT`.
- bug-basher-fps deaths (the owner's choice): no bug rolls onto its back. Ordinary bugs burst into shell bits and goo (`splash`), bosses shake, burst and melt. The bloater and goo crawler (`big`) soak the area, splash the visor (`gooEye`) and hurt bugs nearby. Drops, shell bits and splats are three instanced batches; never go back to one mesh each.
- bug-basher-fps characters: `pose` at the end of each block in `charKit` is the pose on the character screen only. Owner's choices: Maya rests the bat on her shoulder, Gus holds the axe across his body with the blade up, clothes look clean (no stains), charms on guns only. Rae (`rae`, an original design, all ages) holds the spiked bat: `sk` in `pose` puts the `scrap` skin on it, and `dress` adds the spikes.
- bug-basher-fps arms and hands: every character uses `hand2` (jointed fingers; bare forearm and hand are one skin, `fa`). `wideP` keeps bats, axes, swords and the knife clear of the belly on Gus, Sarge and the tomato suit. After a change, check the character screen and every weapon in match poses.
- bug-basher-fps ranks: `S.xp` only goes up, `S.lv` is the level reached, `S.lcl` the last level whose coins were given (claimed on the XP card after a match, `xpCard`; leaving the screen or reopening the game gives them too). `RKS` rank names, `LVR` rewards (15 Zombie Hand, 26 Slayer's Medal, 30 Zombie Maya; the owner's choice). Rewards are looks and coins only, never damage or health, and never a pack item. The level goes to friends as the 7th part of `myLook`.
- bug-basher-fps big preview (`BG`, `#big`): opens from the shop, store packs, character screen, ranks and locker (`G.big(type, id, outfit, list)`). A new skin, charm or outfit shows up in it, and in the locker (`ownList`), by itself. One zoom step (`ZM`) for guns, skins and outfits, no zoom for charms (the owner's choice).
- bug-basher-fps pack labels (`tag` in `PACKS`): only true claims. "Popular" or "Best seller" needs real sales first. Take "New" off Rae's pack about a month after the store opens.
- bug-basher-fps: Rae's summer outfit "Beach Patrol" is on branch `look-beach`, kept for a summer update (the owner's choice).
- bug-basher-fps cosmetics: every new outfit, skin or charm follows `cosmetics/README.md` (the owner's rule: like Zombie Maya and the spooky outfits). Ready but not in the game, waiting for the owner's word: `spook-ivy`, `spook-sarge`, `spook-gus`, and for summer `look-beach` (Rae's Beach Patrol with the Water Blaster).
- bug-basher-fps boss damage goes through events (`mark`, `bomb`, `bshot`, `pool`, `body`, `breath`, `crack`): each device hurts only its own player. `mark` circles, lanes and cones must stay on the ground long enough to walk out of; "MOVE!" shows by itself while the player stands in one.
- bug-basher-fps boss strength: `bossHp`, `bdS` (damage) and `bwK` (pauses) grow with the players' perks (`pwr`, `teamP`). Aim for about 10 to 35 seconds a boss with maxed perks. A new damage perk must be added to `pwr`. Below half health bosses get angry (`EV.rage`).
- bug-basher-fps graphics memory: still pictures (`wPic`, `charPic`) free their models and paint right after drawing (`gpuFree`, `rtFree`), or phones shut the 3D graphics down in the Store. When that happens anyway the game pauses and recovers by itself (`glOff`, `ENVS`); a new reflection picture (PMREM) must be added to `ENVS`.
- bug-basher-fps Store texts (the owner's choice): nothing under the pack list, one short line on an open pack.
- bug-basher-fps next mode: Infestation, planned in `plans/infestation.md` (approved by the owner, for after the store is live).
- bug-basher-fps co-op balance: `CO` (more bugs, more at once, boss health and pauses) and `teamHp` (tougher bugs for teams with strong perks, sent as the third number of `EV.wave`). `coFit` shrinks the wave and boss when a friend leaves. Solo never changes. Measure with `balance/bal.py` (see balance/README.md) after any change to perks, weapons, bugs or bosses.
- bug-basher-fps co-op revive: 60% less damage while picking a friend up (`updGuard`), then a 3 second shield for both (`REV_SH`).
- bug-basher: the two picture saves use a normal download when `window.claude` is missing.
- fresh-out: every update adds new goals (owner's rule). In data.js give each new goal `v:` the next number and raise `GV` in game.js by one; `goalUp` moves old saves over. The mascot's name is `MASCOT` in data.js.

New game: add its folder to `KEYS` in cloud.js, `GAMES` in worker/index.js, and the homepage list and names.
- fresh-out racks: saves remember stock room racks by their number in `RACKS` (back.js). New racks only go at the end.
- fresh-out rooms: visit.js holds the bookshop, the arcade and the demo. Their pictures are painted over rows 2290 to 3512 of the picture sheet while inside, and the windows draw the real street again (`R.win`, `street` in engine.js).

Never rename or remove the `SaveBox` class or its migration in wrangler.jsonc: that deletes every player's saves.

Web address: the site lives at https://glowmitegames.com. cloud.js (`OLD`, `NEW`) uploads the saves of players who open the old workers.dev address and sends them on with their save code. Keep `workers_dev` on and never make a new Cloudflare project, or those players lose their way back to their progress.

Ad hooks: every game loads `../ads.js` right after cloud.js. Search a game for `GlowAds` to find its hooks (fresh-out keeps them in offers.js). Carry them over when replacing a game.
- bug-basher, bug-basher-fps: one ad revive per run (bug-basher also keeps its coin revive, one of the two), double coins at game over (max +500), a break ad before every third run. Menu and game over also offer a power start for the next run (`adPS`, not saved): double damage for 60 seconds and a shield in bug-basher, three perks and a shield in bug-basher-fps.
- fresh-out: all offers sit in the tablet's red bar (`txBar`, one at a time with an arrow; none in the pause menu): rush delivery, local ad and double daily challenge (each once a shop day, three ads a day at most), extra stocker (3 minutes, then a 4 minute break), `more` (he stays 2 minutes longer once, and his break is 3 minutes), happy hour once a shop day, and cash of $(10 + 5 × level) every 4 minutes. The Tablet button shows a small AD tag for a new stocker or happy hour offer. `helpStep` also shows a side button in rushes and in the stocker's last minute. On the receipt: double tips or free delivery (`adOffer`) and save food that goes off (`adSave`, each item once). An empty snack machine: one free fill a day each (`vendCard`). After the arcade demo: 15 more seconds once a round (`xadAsk` in visit.js). Doubling a level-up bonus from level 3 (`adLevel`). No break ad within 2.5 minutes of these.
- wordleaf: one hint back per ad every time hints run out, no limit (the Hints button changes to "Watch ad" via `hintBtn`), double leaves after a round that earned some, a break ad after every fourth round from round 6.
- mochis-cozy-cafe: double the away money or the daily bonus, or a tip jar box after 3 minutes of play if neither showed; once per visit.
- mochis-cozy-cafe break ad (`breakAd`): after 5 minutes of play since the last ad of any kind, at the next calm moment (shop closed, goal collected, room switched), or after 30 more seconds with a 3 second notice. Never in rush hour. The game has no day cycle.
- mochis-cozy-cafe pause menu (`pauseAd`): a "Watch ad" button for $(10 + 10 × level), then an offer to double it with one more ad; at most once every 4 minutes. Separate from the once-per-visit offer.
- mochis-cozy-cafe `bonusAd`: double a goal or level-up reward ($25 or more) with one ad; one such offer every 3 minutes.
- mochis-cozy-cafe Rush hour (`rushB`): after 4 minutes of play, a button gives 2 minutes of 2× money, more customers and faster helpers for one ad. Its timer only runs during play.

Ads: ads.js runs all ads. `FOR_PLAYERS` is 'playgama' (the owner turned it on for everyone on Dec 25, 2026); 'off' stops all ads. Use 'google' only after Google approves the site and H5 Games Ads, and never two ad companies at once. `?adtest=1` shows Playgama ads on one browser only, for testing. /api/ads says where ads.js must ask first (EEA, UK, Switzerland, Quebec); no ad code loads there before a yes. It is our own prompt, not a certified TCF consent tool, so don't use it for Google ads in Europe. Keep /ads.txt (one line per ad company) and /privacy.

Homepage banners: three (`#ad2` under the hero, `#ad` after the games, `#ad3` above the saves), each requested when scrolled near. All use Playgama type `banner_1`; other types have to come from Playgama support.

Installable app and offline play (app.js, sw.js, manifest.webmanifest; section `#app` and bar `#nudge` on the homepage):
- iPhone, iPad and Mac Safari give the installed app empty storage. app.js backs up every save (`GlowCloud.backup`) before showing the install steps, and must not show them if that fails. Safari (iOS 17.2+) copies the server-set `glow_code` cookie into the app, so `welcome()` loads the saves by itself; pasting the save code is the fallback. Never turn that cookie into one set by a script, and keep its Path so /api/me can read it.
- sw.js asks the internet first and uses the saved copy only offline or after 4 seconds. Never make it cache-first: players would get stuck on old versions. It never handles /api or saves.
- sw.js is only registered in the installed app or after "Save for offline".
- Every game works offline. files.json lists every file each one needs, and a game that loads a file missing from that list breaks offline. When a game gains, renames or drops a file, change files.json in the same commit.
- Every file must be on this site, never a CDN. When replacing a game keep `<link href="/fonts/games.css" rel="stylesheet">` in place of Google Fonts (Wordleaf has its own @font-face lines), and for both Bug Bashers `/lib/three-r128.min.js` (FPS also `/lib/three-r128-bloom.js`) in place of cdnjs and jsdelivr.
- sw.js updates a saved game as one set, and pages that loaded online never mix in old saved files. Keep both, or a new release can break a game made of many files.
- To remove the service worker, replace sw.js with one that unregisters itself. Don't just delete the file.
- cloud.js adds the "All games" button on each game's start screen, in the app and in browsers.
- The bar shows after 5 minutes of play, or 1 minute plus a second day, hides for 30 days when closed, and never shows while the ad is on screen.
- Install messages show in the `#sheet` pop-up. If a browser can't show it, `onPage` moves them into `#appin` on the page. `#testinfo` says what happened, on test copies only.
- Two saves that both changed: cloud.js `COVERS` picks the one that holds everything in the other, and only asks when neither does. If a game's save gains a new field that isn't progress (a setting, a timestamp), add it to that game's skip list. A field where lower is better needs its own check. For bug-basher and fresh-out the list is `IDLE`: only add a field there if losing it costs the player nothing. Those two also keep a mark of the last matching progress (`base`), so a side that was only opened never wins over one that was played. `TELL` writes the line shown for each save.

Co-op (Bug Basher FPS; "co-op base" and "co-op" blocks in its index.html, `/api/room/CODE` in worker/index.js):
- One device (the host) runs bugs, waves and bosses (`moveBug`, `AI`). Every device draws them (`animBug`, `POSE`) and checks damage only to its own player. Anything a friend must see or be hurt by goes through `ev(name, numbers)` and an `EV.name` handler.
- `P`, `RP` and perks are always the local player. While `hitBy` is set, a hit came from a friend, so no local perk may apply.
- Two players for now (`CO_MAX` in the game, `ROOM_MATES` in the worker). The code and tests cover four; raise both together.
- Players connect straight to each other (WebRTC). Through the server only when that fails, at most `ROOM_MIN` minutes a day, so saves never run out of the free allowance.
- Players may type a name (`S.nm`, 12 characters), or keep a random one from `NICKS`. `cleanNm` filters it when typed and again when received: never show a friend's name any other way. Characters, outfits, weapon skins and charms from `CHARS`, `WSKIN` and `CHARM`: friends get their position in the list, so only add at the end. No other free text.
- Scoreboard (`board`, `boardHtml`): the host remembers who hit a bug (`b.hb`) and gives assists for hits in the last 8 seconds, or any hit on a boss. Each player counts their own deaths and revives. The host's numbers are sent with `EV.end`.
- Old and new versions can't play together. After a change to the messages, both players need to reload.

Looks and packs (Bug Basher FPS; "cosmetics" and "store" blocks):
- `S.cos` lists what is unlocked, `S.ch`, `S.sty`, `S.ws`, `S.wc` what is worn. Never any stats. Skins cover every weapon, charms hang from guns only (`hangCharm`; the owner's choice).
- Pack prices are Canadian dollars (the owner's choice). `/api/money` gives the player's currency and the Bank of Canada's daily rate, shown as "About …". Checkout must charge from the CAD price. On test copies add `?country=US` (or any country) to see another currency.
- Names players see: **Armory** is where coins buy weapons, items and looks (`G.shop` in the code), **Store** is only the paid packs. Never call either one "Shop".
- The money store (`PACKS`, `STORE`) shows on glowmitegames.com and test copies, never on itch.io or game portals. The pretend purchase (`payTest`) must stay limited to test copies (`TESTST`), or a lost connection would give packs away. To close the store in a hurry, set `SHOP_LIVE` to false in the worker and take glowmitegames.com out of `STORE`.
- Payments (`/api/shop` in worker/index.js): Stripe Checkout with Managed Payments (Stripe is the seller). The game sends a pack's name, the server makes an order and returns Stripe's page. `shopSync` asks which orders are paid, and only Stripe's own answer unlocks. Prices are charged from `PACK` in the worker, so change them there and in `PACKS` together.
- The secret key is a Cloudflare secret, `STRIPE_KEY`: a live one on the live site, a test one in Settings > Runtime variables and secrets > Previews Base, not the one under Builds (a new test copy only gets it if it was added before the branch was first pushed). Never put a key in the repository or ask for one in chat. Test copies refuse live keys and the live site refuses test keys. With no key, a test copy keeps the pretend purchase. The owner's test key was saved as `STRIP_KEY`; test copies read both names, the live site only `STRIPE_KEY`. On a test copy /api/shop says what is wrong with the key.
- Never send Stripe a save code, only the order number. Orders are kept in the player's `SaveBox` under `orders`.
- Refunds: `takeBack` removes the pack's items and coins, but nothing the player had before (`S.had`). `S.paid` remembers handled orders so coins are never given twice.
- Prices, packs and rules must match in four places: `PACKS` in the game, `PACK` in the worker, store-rules.html and the payments part of privacy.html.
- Tax is added at checkout in Canada and the US, and included in the price everywhere else (`taxAdded`).
- Local tests of `/api/shop` need `wrangler dev --local-upstream 127.0.0.1:8787`, or the worker thinks it is the live site. `.dev.vars` is ignored by git.

Café visits (Mochi's Cozy Café; "friends" section in its index.html, `/api/cafe` and `/api/cafes` in worker/index.js):
- A friend code is made from the save code one way. Never show or send the save code to visitors.
- Visits are off until the player opens their café. Visitors read the owner's latest online save through `look()`, which lists everything they can see. Add nothing private to it.
- It uses `SaveBox` objects named `cafe:CODE`, on purpose, so no new storage class or migration is needed.
- Café names come from the two lists `NAME1` and `NAME2` (16 each, same as `NAMES` in the worker). Codes save the position in the list, so never reorder them. No free text, so there is nothing to moderate.
- During a visit `S` is the friend's café and `HOME` is the player's own save. `save()` always writes `HOME`. Anything new that gives money must check `mode==='play'`.
- `S.fr` counts up each time a friend is added or removed (odd means added), so cloud.js can compare saves.
- Helping: serving 10 customers on a visit calls `/api/cafe/CODE/help`. The server works out both amounts (`reward`, about 2 minutes of that café's earnings; its `PRICE` list must match `ITEMS`, so add new treats there too) and the limits (one paid shift per friend and 5 in all per helper, 10 helpers per café, over 20 hours). Gifts wait in the owner's box until collected; `S.gid` is the last one collected and only goes up.
- The button hides without cloud.js, so copies on other sites work as before.
- Live co-op ("live co-op" section, `/api/live/CODE`): the owner's device runs the café, up to three friends join over a WebSocket in the SaveBox named `live:CODE`, and the owner lets each one in. The owner sends who is doing what (seat, station, order), never positions, because screens differ. New customer or helper states must be added to the packing in `hostTick` and `netApply`. Phrases come from `SAYS`, no free text.
- Live play shares Cloudflare's free daily allowance with the cloud saves. `LIVE_MIN` in the worker stops it at 900 minutes a day so saves never run out. Raise it only on a paid plan.
- `look()` in the worker and `cafeLook()` in the game both list what a visitor sees. Keep them the same.

Mochi's seasons: `EVENTS` in mochis-cozy-cafe/index.html switches by date every year (month*100+day): Christmas to Dec 26, New Year Dec 27 to Jan 7, snow festival to Jan 31, and so on. The treat is free and is not in saves. Its drawing is in `drawItem`, its decorations in `eventDecor`.

Mochi's rooms and extras: rooms are 0 café, 1 terrace, 2 Seaside Café (`S.sea` tables, from level 18). Seaside treats (`SEA`) and decor (`SEA_DECOR`) share `S.items` and `S.decor`. Styles are in `STY` (`S.looks` owned, `S.sty` in use), the recipe book in `S.made`, regulars in `REGS` (`S.hearts`, `S.read`, `S.regD`). Goals after the first list go in `G2`, at the end only.
- Cat Lounge is room 3 (`S.lounge`, no customers). `CATS` and `S.cats` (hearts), `S.gw` wins, `S.gb` records. The owner's device moves the cats and gives the hearts; friends send `{a:'cat'}`.
- Activities (`GAMES`): messages go through the owner's device with `gmSend`, and everything random comes from the shared seed. Pong sends only hits and misses, the stack only drops, latte art the finished drawing. In hide and seek the owner's device decides who found a cat first, even when the owner isn't playing. Ads and café messages wait until a game ends (`gaming()`).
- Styles tab: the café behind the small panel is the preview. `tryS` is the style being tried on and is never saved. Its pictures are canvases, and the page asks for light colours only, because forced dark modes recolour images.
- A new treat also needs `drawItem`, `BLURB` and `PRICE` in the worker.
- Café sign: `closed` (tap the door, or the Café tab) stops new customers in every room. It is not in saves on purpose, so each visit starts open and nobody loses money by forgetting it. The owner's device sends it to friends in live play (`q`).
- Group tables: `S.big` of the café's six tables (`BIG_COST`, from level 12) are square and seat four, one per side. Far and near seats are numbered from `GROUP`. The first friend (`party`) orders and pays for all, the others (`lead`) follow. `groupT` paces groups: all six should add about 30% idle and 50% tapping, so measure income again after changing it.
- Door sound: `sfx('door')`, a soft two-note chime in the key of the music. The owner turned down a creak and a brass bell.

Testing before going live: push to a branch other than `main`. With Preview Builds on in Cloudflare (Settings > Build), it gets a test copy at https://BRANCH-glowmite-games.glowmite.workers.dev with its own empty saves and no ads. Merge to `main` only when the owner says to go live.

Info pages (for players and the AdSense review): about.html, contact.html, news.html and games/GAME.html, styled by pages.css. They load no ads and no save code.
- When a game changes, check that its games/ page is still true (controls, levels, numbers).
- Add a post at the top of news.html for each bigger update. Only write about things that are live.
- Trailers sit in video/ (a small 720p copy and a .jpg still, under 10 MB) on the game's own page only, tap to play. The worker sends /video/ in parts, because iPhones won't play them otherwise. Keep `/video/*` in `run_worker_first`.
- New game: add its games/ page, its link on the homepage, the "More games" list on the other pages, about.html and sitemap.xml.

Mochi on itch.io: `python3 itch/build.py OUT.zip` makes the zip from the live game (itch/friends.js stands in for cloud.js; no ads). It uses this site's friends service, so players there and here can visit and play live together.
- The worker lets itch.io's game hosts (`ITCH`) reach only Mochi's save, café and live addresses (`ITCH_OK`), never cookies or other games. All itch.io games share those hosts, so never open more, and never ask for a site save code there.
- Nothing is sent from itch.io until a player uses Friends. After changing the live messages or the worker, upload a new zip there too, or old and new copies stop understanding each other.
- Closing the live café on purpose sends friends home at once; a lost connection makes them wait 45 seconds for the owner.

Site layout: every page shares the same header (4 links; on phones they sit in a second row) and the 4-part footer. Change both on every page together. The homepage has its own copy of that CSS, the rest use pages.css.
- Homepage game cards: app.js finds the Play button as `.g .go2` and changes it to "Needs internet" when offline.
- "Latest news" on the homepage shows the three newest worth showing. Update it with each news.html post.
- Bug Basher (top-down) is hidden, not removed (the owner's choice, Dec 29, 2026; it was the first test game): no links to it on the site, but /bug-basher/, its info page (noindex), its saves, files.json entry and ads all still work. Never delete them.
- bug-basher-fps perks: add one to `PK` (name, icon, text for level l, levels, rarity) and put what it does in the "perk effects" block. Perks only change the local player and that player's own hits (`wHit`; extra damage through `pkHit`). When `hitBy` is set the hit came from a friend, so no perk may act. On-kill effects go in `pkKill`. Slow bugs only through `slowBug`.
- fresh-out cars: shapes and outlines are in `CARS` (cars.js); `carPrims` turns them into a body, a roof and glass. Up close they have see-through windows, seats and a driver, far away plain dark glass. Parked cars have no driver. Cars queue with a gap of more than a metre (`gap` in `stepTown`).
- fresh-out parking: `BAYS` (town.js) paints the spaces; `PARKED` and the vans' `home` must use the same x values, so every car stands in the middle of its own space.

Friends in Fresh Out (fresh-out/coop.js, `/api/room/CODE?g=fo` in worker/index.js, rooms named `fo:CODE`):
- Everyone keeps their own shop (the owner's choice). The host opens theirs to friends from the pause menu (Friends) and up to 3 friends join with the 5-letter code (`CO_MAX` 4 in the game, `FO_MATES` 3 in the worker; raise both together). No public rooms yet; the same messages can serve a room list later.
- The host's device runs everything. Friends send where they stand, where they look and what they press (`u`, `a`); the host does it as them (`asMate` swaps `P` and the press state), so sounds and toasts made then go to that friend (`NET.quiet`). Friends may only use the kinds in `CO_OK` (boxes, shelves, spills, fixing, thieves, the bin, gift baskets, stock room racks) and the lift (`CO_HERE`, done on their own device). The tablet, moving things, the sign and the till stay with the owner.
- A friend's own save is never written while they help (`save()` returns), and `HOME` is their shop. Going back adds what they earned (`CO_SHARE` of the shelf price of each item they stock, `CO_PAY` for odd jobs), at most `coCap` a day (`S.help`). The host's save keeps boxes friends carry (`coHolds`), and a friend who leaves puts theirs down.
- While friends are in, the host's shop keeps running when the host pauses or opens the tablet.
- Chat: typed lines (`chatClean`: bad words, links and long numbers starred out, when typed, by the host and when received) and quick lines (`QUICK`, sent as numbers: only add at the end). Players can mute each other. Friends are shown by names from `FNICK` (numbers: only add at the end), never typed names. The host's shop name is shown to friends only if it passes `rudeNm`.
- Old and new versions can't play together (`CO_V`). Raise it after a change to the messages.
- Stores down the street: a player puts their store on the street under a name they type, which starts as their shop name (the owner's choice; `stClean` in the game and `shopName` in the worker check it with the bad-word list; `SN1`/`SN2` only read old picks) and shares their store code (the same friend code as Mochi's café). Friends save up to 4 codes in `S.frs`; the stores show on the shop fronts at `FRX`. The server keeps `shop:FRIEND` boxes (`/api/fo/store`, `/api/fo/room`, `/api/fo/stores`, `/api/fo/store/CODE`). Visitors only get what `shopLook` lists: never money, stats or the save code. A door with a room open (`liveRoom`, refreshed every minute by the host, gone after 3) joins live; otherwise it opens a look-around copy (`visitIn`, `NET.vis`) where nothing runs and nothing can change.
- New Year: fireworks on every hour and half hour of New Year's Day and of the last three hours of New Year's Eve (the owner's choice); the bus sign takes turns with Happy New Year every 4 seconds on Dec 31 and Jan 1 (`busSign`).

- Fresh Out street stores also have a short 5-letter code (worker: SHORT, shortFor, storeOf; box "fosc:CODE" maps it to the store's 8-letter friend code, and the shop box keeps it in 'sc' even when the store closes). Players only ever see and share the 5-letter code; ?join=CODE links open the game and walk straight in. A 5-letter code with no store is treated as a live room code.
