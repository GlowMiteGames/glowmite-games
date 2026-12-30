# Balance tests for Bug Basher FPS
Two real copies of the game, linked in memory, with a bot on each side that moves, misses, uses heals, shield and drone, and picks friends up. A whole 30-wave game takes seconds.

    GUN=ar LOAD=0 python3 balance/bal.py bug-basher-fps/index.html duo 10 1 1.0 30 > duo.txt
    python3 balance/report.py solo.txt duo.txt

- `solo` or `duo`, then number of games, seed, skill (1 = average) and last wave.
- LOAD: 0 = a random perk each wave and no items, .6 = every perk at 3/5, 1 = all perks maxed (both with drone, shield and 3 heals every wave). LOAD2 and SK2 set the second player.
- Aim: damage taken and kills per player about the same in duo as in solo, and the median last wave the same or a few waves later.
- The bots step out of red circles but do not dodge breath or lanes, so compare runs with each other, not with people.
