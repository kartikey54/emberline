// Emberline levels. Units are metres, y is up. Each level is plain data.
// roof(x0, x1, top) is a building that runs down into the dark.
const roof = (x0, x1, top) => [x0, top - 40, x1 - x0, 40];
const block = (x0, y0, x1, y1) => [x0, y0, x1 - x0, y1 - y0];
const B = { t: 'beacon' };
const CP = { cp: true };
const F = { t: 'fragile' };

export const DISTRICTS = [
  { name: 'The Rooftops', sub: 'Where the lamps went out', theme: 0 },
  { name: 'The Storm', sub: 'Wind, glass and soot', theme: 1 },
  { name: 'The Clockworks', sub: 'The dark is rising', theme: 2 },
];

export const LEVELS = [
  // ---------------- District 1: The Rooftops ----------------
  {
    id: '1-1', name: 'First Light', d: 0,
    start: [0, 0.4], killY: -7,
    solids: [roof(-10, 5, 0), roof(12.5, 22, -1.8), roof(24.5, 32, -0.6), roof(42, 50, 0.5), roof(67, 78, 1), block(73, 1, 77, 2.2)],
    lanterns: [[9.5, 7.5, CP], [37, 9], [55, 8.5], [63, 9.5], [69, 10], [75.5, 4, B]],
    signs: [[0, 3.2, 'grab', 'Aim at the lantern and hold {click} to swing on it. Let go to fly.'], [16, 1.5, 'move', 'Run with {left} {right}. Jump with {jump}.'], [45, 4, 'chain', 'Let go near the top of a swing. Keep the button held and you catch the next lantern.'], [70.5, 4.5, 'goal', 'Light the beacon to wake the street.']],
    route: [[0, 1], [9.5, 2], [16, 2], [28, 2.5], [37, 3], [46, 2], [55, 3], [63, 3], [69, 4], [75.5, 4]],
    par: 22,
  },
  {
    id: '1-2', name: "Lamplighter's Round", d: 0,
    start: [0, 0.4], killY: -7,
    solids: [roof(-6, 4, 0), roof(38, 46, 0), block(49, -40, 51, 1), block(55, -40, 57, 2), roof(74, 84, 2)],
    lanterns: [[9, 7], [17, 8], [25, 6], [29, 13], [33, 8, CP], [62, 9], [70, 10], [81, 5, B]],
    signs: [[0, 3.5, 'chain', 'Every lantern you light plays a note. Light them all for a star.']],
    route: [[0, 1], [9, 1], [17, 2], [25, 0], [33, 2], [42, 1], [50, 2], [56, 3], [62, 3], [70, 4], [81, 5]],
    par: 22,
  },
  {
    id: '1-3', name: 'The Spire', d: 0,
    start: [3, 0.4], killY: -7,
    solids: [block(-12, -40, 22, 0), block(-4, 0, -1, 30), block(12, 0, 16, 33), block(16, -40, 26, 33)],
    lanterns: [[5, 9.5, CP], [1.5, 17], [9, 23.5], [3, 30], [11, 36.5], [23, 38, B]],
    signs: [[5, 3, 'reel', 'While swinging, hold {up} to climb your line. {down} lets it out.']],
    route: [[3, 1], [5, 6], [2, 13], [9, 20], [3, 27], [8, 34], [16, 35], [23, 38]],
    par: 20,
  },
  {
    id: '1-4', name: 'Spark', d: 0,
    start: [0, 0.4], killY: -7,
    solids: [roof(-6, 4, 0), roof(36, 42, 1), roof(86, 96, 0)],
    lanterns: [[8, 8], [31, 10], [39, 9, CP], [61, 12], [81, 13], [92, 4, B]],
    signs: [[0, 3.5, 'burst', 'In the air, press {jump} to burst toward your aim. Grabbing a new lantern gives the spark back.'], [14, 3, 'burst2', 'Too far? Let go at the top, then burst.']],
    route: [[0, 1], [8, 2], [20, 6], [31, 4], [39, 3], [50, 6], [61, 6], [70, 8], [81, 7], [88, 3], [92, 4]],
    par: 20,
  },

  // ---------------- District 2: The Storm ----------------
  {
    id: '2-1', name: 'Gale', d: 1,
    start: [0, 0.4], killY: -7,
    solids: [roof(-6, 6, 0), block(15, 12, 23, 13), roof(46, 54, 6), roof(76, 86, 3)],
    lanterns: [[18, 19, CP], [29, 18], [38, 17], [58, 14], [66, 15], [72, 14], [83, 6, B]],
    winds: [[7.5, -12, 5, 30, 0, 52], [25, 4, 20, 22, -12, 0], [56, -10, 18, 34, 0, -10]],
    signs: [[0, 3.5, 'wind', 'Updrafts lift you. Ride the column to the ledge.']],
    route: [[0, 1], [10, 2], [10, 16], [19, 14], [29, 12], [38, 11], [48, 7], [58, 9], [66, 9], [74, 8], [83, 6]],
    par: 24,
  },
  {
    id: '2-2', name: 'Brittle Glass', d: 1,
    start: [0, 0.4], killY: -7,
    solids: [roof(-6, 4, 0), roof(33, 40, 1), block(52, -40, 60, 18), roof(72, 80, 18)],
    lanterns: [[8, 6, F], [14.5, 7, F], [21, 6, F], [27.5, 7, F], [37, 8, CP], [44, 9, F], [47, 16, F], [52, 23, F], [62, 24, F], [68, 25], [77, 21, B]],
    signs: [[0, 3.5, 'glass', 'Blue glass lanterns crack under you. Keep moving.']],
    route: [[0, 1], [8, 1], [14, 2], [21, 1], [27, 2], [36, 2], [44, 4], [47, 11], [52, 19], [62, 19], [68, 20], [77, 21]],
    par: 24,
  },
  {
    id: '2-3', name: 'Soot', d: 1,
    start: [0, 0.4], killY: -7,
    solids: [roof(-6, 4, 0), roof(34, 42, 1), roof(74, 84, 1)],
    lanterns: [[9, 8], [18, 9], [26, 8], [38, 9, CP], [47, 9], [55, 10], [63, 9], [80, 4, B]],
    shades: [[13.5, 1, 1.1, { my: 3.5, per: 3 }], [22, 4, 1.1, { my: -3.5, per: 3 }], [51, 3, 1.2, { mx: 3, per: 2.6 }], [59, 6, 1.0, { my: 4, per: 2.2, ph: 1.5 }], [69, 4, 1.2, { my: 3, per: 3 }]],
    signs: [[0, 3.5, 'soot', 'Soot wraiths snuff your flame. Time your swings.']],
    route: [[0, 1], [9, 2], [18, 3], [26, 2], [38, 3], [47, 3], [55, 4], [63, 3], [72, 3], [80, 4]],
    par: 22,
  },
  {
    id: '2-4', name: 'Thunderhead', d: 1,
    start: [0, 0.4], killY: -7,
    solids: [roof(-6, 4, 0), roof(30, 36, 2), block(48, 16, 56, 17), roof(80, 90, 6)],
    lanterns: [[9, 7, F], [16, 9], [24, 8, F], [33, 10, CP], [42, 9], [52, 24], [62, 22, F], [69, 21], [76, 18, F], [86, 9, B]],
    winds: [[38, -12, 6, 30, 0, 50], [58, 8, 20, 22, 10, 0]],
    shades: [[20, 3, 1.1, { my: 3, per: 2.4 }], [46, 5, 1.2, { mx: 2.5, per: 3 }], [66, 14, 1.1, { my: 3, per: 2.6 }]],
    signs: [[0, 3.5, 'storm', 'Everything at once. Breathe.']],
    route: [[0, 1], [9, 1], [16, 3], [24, 2], [33, 4], [41, 6], [42, 16], [52, 19], [62, 16], [69, 15], [76, 12], [86, 9]],
    par: 26,
  },

  // ---------------- District 3: The Clockworks ----------------
  {
    id: '3-1', name: 'Gearworks', d: 2,
    start: [0, 0.4], killY: -7,
    solids: [roof(-6, 4, 0), roof(36, 42, 2), roof(76, 86, 3)],
    lanterns: [[11, 8, { mx: 3, per: 3.2 }], [21, 9, { my: 3, per: 2.8 }], [30, 8, { mx: 3, per: 3, ph: 1 }], [39, 10, CP], [49, 10, { mx: 4, per: 3.4 }], [59, 11, { my: 3.5, per: 2.6 }], [68, 10, { mx: 3, per: 2.8, ph: 2 }], [82, 6, B]],
    signs: [[0, 3.5, 'gear', 'Some lanterns ride the clockwork. Read their rhythm.']],
    route: [[0, 1], [11, 2], [21, 3], [30, 2], [39, 4], [49, 4], [59, 5], [68, 4], [78, 4], [82, 6]],
    par: 24,
  },
  {
    id: '3-2', name: 'Rising Dark', d: 2,
    start: [6, 0.4], killY: -8, rise: 0.75, riseDelay: 3,
    solids: [block(-6, -40, 22, 0), block(-6, 0, -2, 74), block(18, 0, 22, 62), block(-2, 14, 4, 15), block(12, 30, 18, 31), block(-2, 47, 5, 48), block(18, 62, 32, 63)],
    lanterns: [[9, 9], [3, 18, CP], [12, 24], [6, 33], [14, 36, CP], [8, 43], [13, 52, CP], [5, 58], [12, 64], [28, 66, B]],
    signs: [[6, 3.5, 'rise', 'The dark is rising. Climb.']],
    route: [[6, 1], [9, 5], [3, 15], [12, 20], [6, 29], [14, 32], [8, 39], [13, 48], [5, 54], [12, 60], [20, 65], [28, 66]],
    par: 30,
  },
  {
    id: '3-3', name: 'Midnight Line', d: 2,
    start: [0, 0.4], killY: -7,
    solids: [roof(-6, 4, 0), roof(28, 34, 2), roof(60, 66, 3), roof(98, 108, 4)],
    lanterns: [[9, 8], [18, 10, { my: 3, per: 2.6 }], [25, 9, F], [31, 11, CP], [41, 12, { mx: 3.5, per: 3 }], [50, 11, F], [57, 13], [63, 12, CP], [73, 12, F], [80, 14, { my: 3, per: 2.4 }], [88, 13], [95, 12, F], [104, 8, B]],
    winds: [[66, -12, 6, 26, 0, 46], [84, 0, 12, 24, -8, 0]],
    shades: [[14, 3, 1.1, { my: 3, per: 2.4 }], [37, 5, 1.2, { mx: 2.5, per: 2.8 }], [54, 4, 1.1, { my: 3.5, per: 2.2 }], [77, 6, 1.1, { mx: 3, per: 2.6 }], [92, 5, 1.2, { my: 3, per: 2.4 }]],
    signs: [[0, 3.5, 'line', 'One long line across the city.']],
    route: [[0, 1], [9, 2], [18, 4], [25, 3], [31, 4], [41, 6], [50, 5], [57, 7], [63, 6], [73, 6], [80, 8], [88, 7], [95, 6], [104, 8]],
    par: 34,
  },
  {
    id: '3-4', name: 'The Great Beacon', d: 2,
    start: [8, 0.4], killY: -8, rise: 0.85, riseDelay: 4,
    solids: [block(-8, -40, 26, 0), block(-8, 0, -3, 100), block(23, 0, 28, 88), block(-3, 20, 5, 21), block(14, 44, 23, 45), block(-3, 70, 6, 71), block(23, 88, 40, 89)],
    lanterns: [[10, 9, F], [4, 15], [14, 22, { mx: 3, per: 2.8 }], [6, 29, CP], [16, 35, F], [9, 41], [16, 49, CP], [7, 55, { my: 2.5, per: 2.4 }], [15, 62, F], [7, 67], [3, 75, CP], [12, 80, { mx: 3.5, per: 3 }], [19, 87], [33, 92, B]],
    winds: [[-3, 22, 6, 10, 0, 40]],
    shades: [[12, 28, 1.1, { mx: 5, per: 3.2 }], [9, 60, 1.1, { mx: 4, per: 2.6 }], [11, 76, 1.1, { my: 2, per: 2.2 }]],
    signs: [[8, 3.5, 'final', 'The great beacon is at the top. Bring the city home.']],
    route: [[8, 1], [10, 5], [4, 11], [14, 18], [6, 25], [16, 31], [9, 37], [16, 46], [7, 51], [15, 58], [7, 63], [3, 71], [12, 77], [19, 83], [25, 91], [33, 92]],
    par: 40,
  },
];
