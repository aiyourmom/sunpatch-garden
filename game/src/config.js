// Sunpatch Garden — shared constants: canvas size, palette, layout, crops, seasons.
// One job: every number and name the other modules agree on lives here.
export const W = 960;
export const H = 600;

export const PALETTE = {
  sky: '#fdf6e3',
  grass: '#8fce6e',
  grassDark: '#6db356',
  soil: '#8a5a3b',
  soilWet: '#5d3a24',
  soilDry: '#b98a5e',
  bedEdge: '#5b3a24',
  leaf: '#4e9a51',
  leafDark: '#35773a',
  stem: '#3f7d3a',
  sun: '#ffd23f',
  ink: '#2e2a26',
  inkSoft: '#6b5d4f',
  panel: '#fffaf0',
  panelEdge: '#e0cfa8',
  accent: '#e07840',
  accentDark: '#b85a2c',
  water: '#4aa8dd',
  pest: '#3a2a2a',
  gold: '#f2b705',
  red: '#d64545',
};

export const SEASONS = [
  { name: 'Spring', days: 5, featured: 'sunpea', tint: '#bfe3a8' },
  { name: 'Summer', days: 5, featured: 'cloudberry', tint: '#ffe9a8' },
  { name: 'Autumn', days: 5, featured: 'moonpumpkin', tint: '#f2c184' },
  { name: 'Winter', days: 5, featured: 'frostmint', tint: '#cfe4f2' },
];
export const SEASON_DAYS = 5;
export const TOTAL_DAYS = 20;

export const CROPS = {
  sunpea: { key: 'sunpea', name: 'Sunpea', days: 1, cost: 2, sell: 5, season: 'Spring', sprout: '#7cc24f', fruit: '#ffd23f', shape: 'pea' },
  cloudberry: { key: 'cloudberry', name: 'Cloudberry', days: 3, cost: 5, sell: 14, season: 'Summer', sprout: '#6fb7d9', fruit: '#7fb7e8', shape: 'berry' },
  moonpumpkin: { key: 'moonpumpkin', name: 'Moonpumpkin', days: 5, cost: 9, sell: 30, season: 'Autumn', sprout: '#e08a3c', fruit: '#e07840', shape: 'pumpkin' },
  frostmint: { key: 'frostmint', name: 'Frostmint', days: 2, cost: 4, sell: 12, season: 'Winter', sprout: '#9fd8c9', fruit: '#bfe8dc', shape: 'mint' },
};
export const CROP_ORDER = ['sunpea', 'cloudberry', 'moonpumpkin', 'frostmint'];

export const COLS = 4;
export const ROWS = 3;
export const PLOT_COUNT = 12;
export const BED_X = 200;
export const BED_Y = 84;
export const PLOT_W = 132;
export const PLOT_H = 118;
export const GAP_X = 10;
export const GAP_Y = 10;
export const START_COINS = 20;
export const GOAL_BONUS = 8;

export function plotRect(i) {
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  return { x: BED_X + col * (PLOT_W + GAP_X), y: BED_Y + row * (PLOT_H + GAP_Y), w: PLOT_W, h: PLOT_H };
}

export function plotAt(x, y) {
  for (let i = 0; i < PLOT_COUNT; i++) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}
