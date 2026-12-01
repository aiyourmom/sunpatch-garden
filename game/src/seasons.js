// Seasons and the day-end advance. One job: growing crops overnight, rolling the
// calendar forward, and building the day-end summary card.
import { GOAL_BONUS, SEASON_DAYS, SEASONS, TOTAL_DAYS } from './config.js';
import { dailyGoal, seasonOf } from './state.js';
import { isMature } from './crops.js';
import { dryPlot, GROW_MOISTURE } from './soil.js';
import { pestOvernight, spawnPests } from './pests.js';

// Runs when the player sleeps. Returns a summary object for the summary screen,
// and sets s.pendingFinal when the last day of Winter has passed.
export function advanceDay(s, rng) {
  const seasonName = seasonOf(s).name;
  let grew = 0;
  let wilted = 0;
  let withered = 0;
  for (const p of s.plots) {
    if (!p.crop) {
      dryPlot(p);
      continue;
    }
    const outcome = pestOvernight(p);
    if (outcome === 'wilted') wilted++;
    if (outcome === 'withered') {
      withered++;
      dryPlot(p);
      continue;
    }
    if (!p.pest && p.moisture >= GROW_MOISTURE && !isMature(p.crop, p.age)) {
      p.age++;
      grew++;
    }
    dryPlot(p);
  }

  // Daily goal bonus, paid at once.
  let bonus = 0;
  let goalMet = false;
  if (s.goal.type === 'water' && s.today.watered >= s.goal.n) goalMet = true;
  if (s.goal.type === 'harvest' && s.today.harvested >= s.goal.n) goalMet = true;
  if (goalMet && !s.goalDone) {
    bonus = GOAL_BONUS;
    s.coins += bonus;
    s.stats.earned += bonus;
    s.goalDone = true;
  }

  const summary = {
    day: s.day,
    season: seasonName,
    harvested: s.today.harvested,
    earned: s.today.earned,
    watered: s.today.watered,
    squashed: s.today.squashed,
    grew,
    wilted,
    withered,
    goalMet,
    bonus,
  };

  s.day++;
  s.today = { harvested: 0, earned: 0, watered: 0, squashed: 0 };
  if (s.day > TOTAL_DAYS) {
    // The calendar stops at the last day: the final tally still reads DAY 20 / 20.
    s.day = TOTAL_DAYS;
    s.pendingFinal = true;
    return summary;
  }
  if ((s.day - 1) % SEASON_DAYS === 0) {
    s.seasonIdx = Math.min(SEASONS.length - 1, Math.floor((s.day - 1) / SEASON_DAYS));
  }
  s.goal = dailyGoal(s.day);
  s.goalDone = false;
  const pests = spawnPests(s, rng);
  summary.newPests = pests;
  return summary;
}
