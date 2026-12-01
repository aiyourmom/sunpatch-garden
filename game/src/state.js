// Game state: one fresh object per run, plus calendar helpers.
// One job: what the garden IS right now; rules live in the other modules.
import { CROP_ORDER, PLOT_COUNT, SEASONS, SEASON_DAYS, START_COINS } from './config.js';

export function dailyGoal(day) {
  if (day % 2 === 1) return { type: 'water', n: 3, text: 'Water 3 crops before the aphids spread' };
  return { type: 'harvest', n: 2, text: 'Harvest 2 ripe crops for the market' };
}

export function newState(seed) {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) {
    plots.push({ crop: null, age: 0, moisture: 55, pest: false, pestDays: 0 });
  }
  const seeds = {};
  const harvest = {};
  for (const k of CROP_ORDER) {
    seeds[k] = 0;
    harvest[k] = 0;
  }
  seeds.sunpea = 3;
  seeds.cloudberry = 2;
  seeds.moonpumpkin = 1;
  seeds.frostmint = 1;
  return {
    seed,
    day: 1,
    seasonIdx: 0,
    coins: START_COINS,
    seeds,
    harvest,
    plots,
    selected: 'sunpea',
    screen: 'menu', // menu | playing | summary | final
    paused: false,
    muted: false,
    stats: { harvested: 0, earned: 0, squashed: 0, watered: 0, planted: 0 },
    today: { harvested: 0, earned: 0, watered: 0, squashed: 0 },
    goal: dailyGoal(1),
    goalDone: false,
    summary: null,
    final: null,
    message: 'Welcome to Sunpatch Garden — plant a seed to begin.',
    messageT: 0,
    mouse: { x: -1, y: -1, inside: false },
    particles: [],
    time: 0,
  };
}

export function seasonOf(s) {
  return SEASONS[s.seasonIdx];
}

export function dayInSeason(s) {
  return ((s.day - 1) % SEASON_DAYS) + 1;
}

export function daysLeftInSeason(s) {
  return SEASON_DAYS - dayInSeason(s);
}

export function setMessage(s, text) {
  s.message = text;
  s.messageT = 4;
}
