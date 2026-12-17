# Emberline

The lamps in the city went out. Wick, a small candle with a red scarf, is the last lamplighter.

You swing from lantern to lantern on a line of fire. Every lantern you grab lights up, wakes the windows around it, and rings a note on the beat. A clean run across a street plays a little song.

Made for OpenGame Game Jam #1 (Platformer track). This branch adds Wick as a 3D model made with Meshy.

Play it in your browser: https://kartikey54.github.io/emberline/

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
- Wick, the hero, is a 3D model made with Meshy (see below). Everything else is made in code: the city, lanterns, particles and sound. The game makes no network calls.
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

## Wick, made with Meshy

![Wick on the title screen](media/meshy-title.png)

1. Concept: a text prompt in Meshy's image tool gave a clean front view of Wick (`media/meshy-wick-concept.png`).
2. Model: Meshy image to 3D (Meshy 6 Lite, free plan) turned that image into a 90,000-triangle mesh.
3. Paint: `tools/meshy/paint.mjs` projects the concept image back onto the mesh as vertex colours, so the model wears the exact colours of its own concept. Faces that point away keep the scarf and flame but never copy the eyes. I found the two eye bumps from a height profile of the mesh (`tools/meshy/ana.mjs`) and placed bead eyes there.
4. Prepare: `tools/meshy/prep.mjs` simplifies it to 16,000 triangles, and meshopt compression brings the file to 440 KB.
5. In the game: `src/models.js` loads it before the first frame, welds it for smooth wax shading, and falls back to the old procedural candle if the file ever fails to load. Wick swings, squashes and stretches as one rigid model, and a lit portrait of him turns slowly on the title screen (`src/hero.js`).

The model is under the Meshy free plan's CC BY 4.0 licence: Wick model generated with Meshy (meshy.ai).

## Run it

```bash
npm install
npm run build        # writes dist/
npx serve dist       # or any static server
npm run solve        # re-check every level and rebuild par times
```

## License

MIT
