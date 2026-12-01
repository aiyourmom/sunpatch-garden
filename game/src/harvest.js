// Harvest, seeds and score. One job: turning ripe crops into coins and a final tally.
import { CROPS, CROP_ORDER } from './config.js';
import { isMature, sellPrice } from './crops.js';

export function harvestPlot(s, i, seasonName) {
  const p = s.plots[i];
  if (!p.crop || !isMature(p.crop, p.age)) return 0;
  const price = sellPrice(p.crop, seasonName);
  s.harvest[p.crop]++;
  s.stats.harvested++;
  s.stats.earned += price;
  s.today.harvested++;
  s.today.earned += price;
  s.coins += price;
  p.crop = null;
  p.age = 0;
  p.pest = false;
  p.pestDays = 0;
  return price;
}

export function buySeed(s, key) {
  const def = CROPS[key];
  if (s.coins < def.cost) return false;
  s.coins -= def.cost;
  s.seeds[key]++;
  return true;
}

export function scoreOf(s) {
  return s.stats.earned + s.stats.harvested * 10 + s.stats.squashed * 5;
}

export function rankTitle(score) {
  if (score >= 400) return 'Master Gardener';
  if (score >= 300) return 'Head Gardener';
  if (score >= 200) return 'Seasoned Grower';
  if (score >= 120) return 'Keen Sprout';
  return 'Brave Beginner';
}

export function harvestTotal(s) {
  let n = 0;
  for (const k of CROP_ORDER) n += s.harvest[k];
  return n;
}
