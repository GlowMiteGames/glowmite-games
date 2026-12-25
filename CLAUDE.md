# GlowMite Games site
Static games plus cloud saves on Cloudflare Workers. A push to `main` deploys to https://glowmite-games.glowmite.workers.dev/

When replacing a game with a new version:
- Keep `<script src="../cloud.js" data-game="FOLDER"></script>` right after `<meta charset="utf-8">` in its index.html. Cloud saves stop without it.
- Never change a game's localStorage key, or old saves are lost. Keys are listed in cloud.js.
- New versions must still load saves made by older versions.
- wordleaf: `GAME_URL` must be `location.origin+location.pathname`, not a claude.ai link.
- bug-basher: the two picture saves use a normal download when `window.claude` is missing.

New game: add its folder to `KEYS` in cloud.js, `GAMES` in worker/index.js, and the homepage list and names.
Never rename or remove the `SaveBox` class or its migration in wrangler.jsonc: that deletes every player's saves.

Moving to a new web address (players keep their progress):
1. Add the new domain to this same Worker in Cloudflare. Never make a new project, and keep the workers.dev address on.
2. Check that the new address opens the site, then set `NEW` in cloud.js to it, with https:// and no slash at the end.
3. Push. The old address then uploads each player's saves and sends them on with their save code.
