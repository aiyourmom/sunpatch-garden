// Pests: aphids. One job: where they appear, what they do, and how they die.
// An infested crop cannot grow; left alone two days, it loses a growth stage,
// and a seedling left alone withers away entirely.
import { stageOf } from './crops.js';

export const PEST_CHANCE = 0.14;
export const PEST_MAX_PER_DAY = 3;

export function spawnPests(state, rng) {
  let spawned = 0;
  for (const p of state.plots) {
    if (spawned >= PEST_MAX_PER_DAY) break;
    if (p.crop && !p.pest && stageOf(p.crop, p.age) >= 1 && rng() < PEST_CHANCE) {
      p.pest = true;
      p.pestDays = 0;
      spawned++;
    }
  }
  return spawned;
}

// Called at day end for one plot. Returns 'wilted' | 'withered' | null.
export function pestOvernight(plot) {
  if (!plot.pest || !plot.crop) return null;
  plot.pestDays++;
  if (plot.pestDays >= 2) {
    plot.pestDays = 0;
    plot.age = Math.max(0, plot.age - 1);
    if (plot.age === 0) {
      plot.crop = null;
      plot.pest = false;
      return 'withered';
    }
    return 'wilted';
  }
  return null;
}
