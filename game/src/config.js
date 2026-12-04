export const FIELD = { width: 3200, height: 2400 };
export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;

export const SHIP = {
  radius: 14,
  thrust: 260,
  drag: 0.55,
  turnRate: 3.4,
  maxSpeed: 340,
  hull: 100
};

export const FUEL = {
  max: 100,
  thrustDrain: 7,
  scanDrain: 2,
  refillRate: 25
};

export const SCAN = {
  radius: 110,
  seconds: 2.5
};

export const PLANETS = [
  {
    id: 'cinder',
    name: 'Cinder',
    x: 840,
    y: 720,
    radius: 56,
    color: '#e65c00',
    color2: '#ff9933',
    ring: false,
    ore: 6,
    blurb: 'Volcanic world with restless magma flows and rich heavy mineral deposits.'
  },
  {
    id: 'tidepool',
    name: 'Tidepool',
    x: 2360,
    y: 720,
    radius: 60,
    color: '#0080ff',
    color2: '#33ccff',
    ring: true,
    ore: 5,
    blurb: 'Vast shallow saline oceans harboring complex bioluminescent life.'
  },
  {
    id: 'ember',
    name: 'Ember',
    x: 840,
    y: 1680,
    radius: 50,
    color: '#cc9900',
    color2: '#ffcc00',
    ring: false,
    ore: 5,
    blurb: 'Arid desert dunes swept by iron-oxide storms and thermal vents.'
  },
  {
    id: 'hollow',
    name: 'Hollow',
    x: 2360,
    y: 1680,
    radius: 52,
    color: '#66ffff',
    color2: '#ccffff',
    ring: true,
    ore: 5,
    blurb: 'Frozen crust encasing a dark sub-glacial liquid brine ocean.'
  },
  {
    id: 'verdant',
    name: 'Verdant',
    x: 1600,
    y: 520,
    radius: 58,
    color: '#00cc44',
    color2: '#66ff66',
    ring: false,
    ore: 5,
    blurb: 'Lush carbon-dense canopies thriving under a quiet G-type star.'
  }
];

export const STATION = {
  name: 'Harbor Station',
  x: 1600,
  y: 1200,
  radius: 46
};

export const ORE = {
  count: 26,
  value: 5,
  radius: 7,
  minDistFromPlanets: 160
};

export const ASTEROIDS = {
  count: 34,
  minRadius: 10,
  maxRadius: 26,
  speed: 40
};

export const ASTEROID_FIELDS = [
  { x: 1000, y: 1200, radius: 480 },
  { x: 2200, y: 1100, radius: 480 },
  { x: 1600, y: 1850, radius: 480 }
];

export const SCORE = {
  scanBonus: 150,
  oreValue: 5,
  surveyAllBonus: 500
};

export const PALETTE = {
  backdrop: '#05070f',
  star: '#8fa2db',
  ship: '#e2e8f0',
  shipGlow: '#38bdf8',
  thrust: '#fb923c',
  panel: '#0f172a',
  panelBorder: '#334155',
  text: '#f8fafc',
  muted: '#94a3b8',
  logText: '#38bdf8',
  fuel: '#22c55e',
  fuelLow: '#ef4444',
  hull: '#3b82f6',
  ore: '#fbbf24',
  danger: '#ef4444',
  scanRing: '#38bdf8',
  planetLabel: '#e2e8f0'
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'veyl-drift.best';
export const SEED = 20261204;
