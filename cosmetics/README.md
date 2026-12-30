# How cosmetics are made for Bug Basher FPS
The owner's rule (Dec 30, 2026): every future outfit, skin and charm is made this way. He loved Zombie Maya, Mummy Major, Experiment 9 and Franken-Stocker. Match them.

## What made those good
1. **One idea, told as a story.** The outfit answers "what happened to this person?" (a bus driver whose night shift never ended; a scientist who tested the slime on herself). Every detail adds to that story.
2. **Eight to twelve small jokes** that fit the character: signs, badges, labels, things in pockets, a tiny bug friend, odd shoes. The back gets as many as the front.
3. **One painted 1024 px picture per outfit** (drawn in code) for face and cloth detail: stitches, print, patterns, skin shading. On top of it real modelled layers: straps, pockets, hems, hair strands, props.
4. **A silhouette you know at once**, even as a small picture, and two or three strong colours plus one accent that may glow.
5. Clothes look worn by shape (patches, frays, repairs), never dirty or stained.
6. All ages: no gore, no revealing clothes. Always an original design: no copy of an artist's picture, a known character, brand or logo, also not when the owner sends a reference picture. Take the mood, not the design.
7. Looks only, never stats. At most 24,000 triangles with arms. Other outfits must come out exactly the same (compare before and after).

## How to work
- One helper (agent) per outfit, each in its own git worktree and branch, all with this file. Give it: the story, the clothes piece by piece, the jokes, the pose. First a good version, then two or three rounds of looking at front, side, back and face, then a short report.
- Show the owner a picture before it goes into the game. Items for a season stay on their own branch until then.
- Best code to study: `maya` with i==3, `rae`, and the skin `scrap`.
- `python3 cosmetics/shot.py bug-basher-fps/index.html OUT.jpg front+side+back+face maya3` renders characters (needs Python with playwright and Pillow). `cosmetics/skins.py` renders weapon skins (set the path at its top).

Single-file three.js r128 game: `bug-basher-fps/index.html` in YOUR worktree only. All models are built in code (no image or model files, nothing from the internet).
Owner's goal: every outfit and cosmetic "detailed, polished and realistic". Today many parts still look like a smooth plastic doll. They judge it on a phone, turning the character round, so the BACK and SIDES matter as much as the front.

How characters work (search `function charKit`):
- `PPL.<name>(k,i,setP)` builds outfit i (0,1,2). Pieces are added with `put(buffer, geometry, matrix, colour, opts)` into k.tor, k.head, k.pel, k.th[0/1] (thighs), k.sn[0/1] (shins). Forward is -z, the character's right is +x. Metres. Angles on the body: 0 = front, PI = back, positive = right side.
- Helpers: loft, tube, panel (cloth on the body), stick, pocket, buttons, belt, collar, sbox, ball, cyl, ringG, waistc (waistcoat/vest with real armholes and piping: {y0,nk(v) half opening,off,col,O options,pc piping colour,top,w0,w1}), tails, legs (options: fem, bp:1 = back pockets, stitch: colour, plain, shoe{col,toe,sole,up,uw,g,lace,tall}, deco(B,S_,s,i)), strap, rb.
- Material kind is picked from options: pat = cloth, g>=.2 = leather/rubber/plastic, grey or gold with g>=.55 = metal, strand() colours = hair. Force with t: 0 skin,1.0-1.9 cloth (higher = more creased),2 leather/rubber/neoprene,3 hair,4 metal,5 glossy smooth. e = glow.
- Never paint stripes with a colour function on a coarse mesh: it goes jagged. Use separate thin panels or tubes. Layers need enough offset (`off`) or they poke through each other with ragged edges.
Realism comes from: correct layering, seams and piping, plackets, buttons, zips, buckles, pocket flaps, belt loops, straps that follow the body, hems, cuffs, patches, natural folds. Not from clutter.

Rules
- Edit ONLY your own block (named in your task). Do not change shared helpers, the shader, legs(), face(), arms(), poses for others or other characters: the lead is editing those and the work gets merged. You may add small local helpers inside your own block. If a shared helper is really broken, say so in your report.
- Keep the outfit order, ids, names (unless your task says otherwise), S.* save fields and prices. k.dtA decals (name badges) must stay readable and not be covered.
- At most 24,000 triangles per outfit.
- Never put trademarks, real logos or known characters in.
- Keep the code style: compact, short plain comments.

Look at your work, a lot. Render with:
`python3 cosmetics/shot.py <your worktree>/bug-basher-fps/index.html cosmetics/<yourname>_1.jpg front+back+side <key0>,<key1>,<key2>` (also `face+faceside`), then Read the jpg. Zoom by cropping with PIL if needed. Fix anything ragged, floating, poking through, lumpy, or that reads wrong at phone size. Go at least 4 rounds of look and fix. "ERR" or shader output from the tool means it is broken.
When finished: commit on your branch (`git commit -am "..."`), do NOT push, do not merge. Report in under 120 words: what changed, triangle counts, anything still weak, and the path of your final sheet.
