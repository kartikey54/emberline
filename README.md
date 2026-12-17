# Emberline

The lamps in the city went out. Wick, a small candle with a red scarf, is the last lamplighter.

You swing from lantern to lantern on a line of fire. Every lantern you grab lights up, wakes the windows around it, and rings a note on the beat. A clean run across a street plays a little song.

Made for OpenGame Game Jam #1. Platformer track.

![Swinging through the Rooftops](media/shot-rooftops.png)

![The Storm](media/shot-storm.png)

## How to play

- Aim at a lantern and hold the left mouse button to swing. Let go to fly.
- `A` `D` run, and pump the swing while you hang.
- `W` climbs your line, `S` lets it out.
- `Space` jumps. In the air it bursts toward your aim. Grabbing a new lantern gives the spark back.
- `R` restarts, `Esc` pauses. Every key can be changed in Options. The game also plays with the keyboard only (`Shift` or `K` grapples toward the direction you hold) or a gamepad (right stick aims, RB grapples, A jumps).
- Light a lantern in time with the music and it answers with a harmony.

Each street has three stars: light the beacon, light every lantern, and beat the par time. Your fastest run comes back as a ghost to race.

## What is in it

- 12 streets in 3 districts. The Rooftops teach swinging, climbing and the spark burst. The Storm adds wind, glass lanterns that crack under you, and soot wraiths. In the Clockworks the lanterns move and the dark rises behind you.
- Night Run: a new procedural street every day. The dark chases you from the left and speeds up. How far can you get?
- A generative score. Pads and plucks follow a chord loop for each district, and each lantern's bell is placed on the next sixteenth note.
- Everything is made in code: geometry, textures, particles and sound. There are no downloaded assets and no network calls.
- Options for reduced motion, screen shake, a high contrast palette, slower game speed, endless sparks, opening every level, graphics quality and key remapping.

## How it is built

```mermaid
flowchart LR
  input[Mouse and keys] --> main[main.js: game flow, menus, HUD]
  main -->|fixed 120 Hz steps| sim[sim.js: rope, collisions, hazards]
  levels[levels.js: 12 streets as data] --> sim
  sim -->|events: ignite, snap, death| main
  main --> render[render.js: Three.js scene, bloom, particles]
  main --> audio[audio.js: WebAudio synth and music]
  solver[tools/solve.mjs: beam search] --> sim
  solver --> pars[pars.json and title replays]
```

The simulation is a small deterministic module. The same code runs in the game and in a headless solver. The solver uses beam search over real inputs to prove every street can be finished, then sets the par times and records the routes the title screen plays in the background. Because the simulation is deterministic, your best run is stored as a list of inputs and replayed as a ghost.

## Run it

```bash
npm install
npm run build        # writes dist/
npx serve dist       # or any static server
npm run solve        # re-check every level and rebuild par times
```

## License

MIT
