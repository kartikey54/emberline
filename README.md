# Emberline

The lamps in the city went out. Wick, a small candle with a red scarf, is the last lamplighter.

You swing from lantern to lantern on a line of fire. Every lantern you grab lights up, wakes the windows around it, and rings a note on the beat. A clean run across a street plays a little song.

First made for OpenGame Game Jam #1 (Platformer track). Wick, the street lanterns, the beacon at the end of every street, the soot wraiths of the Storm and the gears of the Clockworks are 3D models made with Meshy.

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
- Wick, the hero, the iron lanterns you swing from, the beacon you light at the end of each street, the soot wraiths and the Clockworks gears are 3D models made with Meshy (see below). Everything else is made in code: the city, particles and sound. The game makes no network calls.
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
6. Clean the scarf: front projection left a pink smear on the wax next to the scarf. `tools/meshy/scarf.mjs` decides scarf or wax for each face from its height, the scarf's tail and how far the face stands out from the body, then repaints it with the scarf red or the wax colour. Each vertex keeps its own brightness, so the knit and the drips stay.

## The lanterns, made with Meshy

Every street has a dozen or more lanterns, so the lantern is the object you look at most after Wick.

![The Meshy lantern from four sides, iron and glass split](media/meshy-lantern-views.png)

1. Concept: Meshy's image tool gave a hexagonal iron lantern with frosted glass and a candle inside (`media/meshy-lantern-concept.png`).
2. Model: Meshy image to 3D (Meshy 6 Lite, free plan) made an 83,000-triangle mesh.
3. Iron and glass: the free plan mesh has no texture, so `tools/meshy/lantern.mjs` finds the glass from the shape. For each upright face on the body it measures how far the face sits from the lantern's axis along its own normal. The panes sit about 5 cm inside the frame, so the faces fall into two clean groups. The glass and the iron become two separate parts.
4. Prepare: simplified to 5,000 triangles and meshopt-compressed to 23 KB.
5. In the game: every lantern shares the iron, and each one gets its own glass. When you grab a lantern, its glass lights up on the beat inside the dark frame. Hex edges keep a crease angle so the iron reads as forged metal. Glass lanterns in the Storm stay procedural on purpose: they crack, and a different shape tells you that.

![Meshy lanterns in the Clockworks](media/meshy-lanterns-in-play.png)

## A set piece for every district, made with Meshy

The Storm and the Clockworks now each have their own Meshy set piece, and every street ends at a Meshy beacon. All three came from the same steps as the lantern: a concept from Meshy's image tool (the beacon used the lantern concept as a style reference, so the iron matches), Meshy image to 3D (Meshy 6 Lite, free plan), then `tools/meshy/setpiece.mjs` simplifies each one to 5,000 triangles and splits it into parts by shape, because the free plan mesh has no texture.

Concepts from Meshy's image tool: [soot wraith](media/meshy-wraith-concept.png), [gear cluster](media/meshy-gears-concept.png), [beacon](media/meshy-beacon-concept.png).

- **The beacon (every street).** The panes sit just inside the hex frame of the head. The script measures the frame line for each side and height band, and a face sitting clearly inside it is glass. The glass is its own part, so it lights up when you reach the end of the street. 80,506 triangles to 5,000, 21 KB.
- **Soot wraiths (the Storm).** The hazards that were dark blobs are now hooded wraiths. The hood opening (front faces inside the hood rim) is split off as a black void, and the eyes glow out of it. A cold violet rim light keeps the dark cloak readable against the night, and the ring still shows the exact reach of the hazard. 122,974 triangles to 5,000, 21 KB.
- **Gear clusters (the Clockworks).** Meshy fused six gears and a bracket into one mesh. The script finds each hub from a height map of the front, and gives each face to the front-most gear whose circle holds it. Each gear becomes its own part with its pivot on the hub, so in the game the front gears turn on their own axles, smaller gears faster, neighbours the other way (the big back gear stays still, because the front gears hid part of it). 239,756 triangles to 4,998, 30 KB.

![The beacon: glass and iron split](media/meshy-beacon-views.png)

![The gear cluster: each gear its own part](media/meshy-gears-views.png)

![The soot wraith: cloak and the void inside the hood](media/meshy-wraith-views.png)

![Soot wraiths in the Storm](media/meshy-wraiths-in-play.png)

![Gear clusters in the Clockworks](media/meshy-gears-in-play.png)

All Meshy models are under the Meshy free plan's CC BY 4.0 licence: Wick, lantern, beacon, soot wraith and gear models generated with Meshy (meshy.ai).

## Run it

```bash
npm install
npm run build        # writes dist/
npx serve dist       # or any static server
npm run solve        # re-check every level and rebuild par times
```

## License

MIT
