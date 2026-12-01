// Crops: growth stages and prices. One job: how a planted crop ages and what it is worth.
import { CROPS } from './config.js';

// Stage 0 seed, 1 sprout, 2 growing bush, 3 mature and ready to harvest.
export function stageOf(crop, age) {
  if (!crop || age <= 0) return 0;
  const def = CROPS[crop];
  if (age >= def.days) return 3;
  if (age >= Math.ceil(def.days / 2)) return 2;
  return 1;
}

export function isMature(crop, age) {
  return !!crop && age >= CROPS[crop].days;
}

// A crop sells double in its own season: the plant-now vs season-reward choice.
export function sellPrice(crop, seasonName) {
  const def = CROPS[crop];
  return def.season === seasonName ? def.sell * 2 : def.sell;
}

export function stageName(stage) {
  return ['Seed', 'Sprout', 'Growing', 'Ready'][stage];
}
