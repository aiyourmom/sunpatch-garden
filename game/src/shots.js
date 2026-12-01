// Screenshot scenes behind ?shot=cover|water|dayend|final.
// Each one sets up a real game state through the same fields the rules use and
// lets the normal renderer paint it, so every shot is a render of the game's own code.
import { setMessage } from './state.js';
import { rankTitle, scoreOf } from './harvest.js';

function setPlot(s, i, crop, age, moisture, pest) {
  s.plots[i] = { crop, age, moisture, pest: !!pest, pestDays: pest ? 1 : 0 };
}

export function stageShot(s, name) {
  s.screen = 'playing';
  s.paused = false;
  if (name === 'cover') {
    // Poster frame: every K1 element readable at once.
    s.day = 6;
    s.seasonIdx = 1; // Summer
    s.coins = 47;
    s.seeds = { sunpea: 2, cloudberry: 1, moonpumpkin: 1, frostmint: 0 };
    s.harvest = { sunpea: 4, cloudberry: 2, moonpumpkin: 1, frostmint: 0 };
    s.stats = { harvested: 7, earned: 63, squashed: 2, watered: 9, planted: 11 };
    s.today = { harvested: 1, earned: 10, watered: 1, squashed: 0 };
    s.selected = 'cloudberry';
    setPlot(s, 0, 'sunpea', 1, 85, false);
    setPlot(s, 1, 'sunpea', 1, 70, false);
    setPlot(s, 2, 'cloudberry', 2, 45, false);
    setPlot(s, 3, 'cloudberry', 1, 30, false);
    setPlot(s, 4, 'moonpumpkin', 3, 60, false);
    setPlot(s, 5, 'moonpumpkin', 1, 90, false);
    setPlot(s, 6, 'frostmint', 2, 40, false);
    setPlot(s, 7, null, 0, 20, false);
    setPlot(s, 8, 'sunpea', 0, 75, false);
    setPlot(s, 9, 'cloudberry', 3, 55, true);
    setPlot(s, 10, 'moonpumpkin', 5, 65, false);
    setPlot(s, 11, null, 0, 25, false);
    s.mouse = { x: 396, y: 250, inside: true };
    setMessage(s, 'An aphid is on the Cloudberry — click it to squash it!');
  } else if (name === 'water') {
    // Mid-action: watering a thirsty bush, one Sunpea ready to pick.
    s.day = 3;
    s.seasonIdx = 0; // Spring
    s.coins = 31;
    s.seeds = { sunpea: 1, cloudberry: 2, moonpumpkin: 1, frostmint: 1 };
    s.harvest = { sunpea: 2, cloudberry: 0, moonpumpkin: 0, frostmint: 0 };
    s.stats = { harvested: 2, earned: 10, squashed: 0, watered: 4, planted: 6 };
    s.today = { harvested: 0, earned: 0, watered: 2, squashed: 0 };
    s.selected = 'sunpea';
    setPlot(s, 0, 'sunpea', 1, 95, false);
    setPlot(s, 1, 'sunpea', 0, 60, false);
    setPlot(s, 2, 'cloudberry', 2, 35, false);
    setPlot(s, 3, 'cloudberry', 1, 80, false);
    setPlot(s, 4, 'moonpumpkin', 2, 50, false);
    setPlot(s, 5, null, 0, 55, false);
    setPlot(s, 6, 'frostmint', 1, 45, false);
    setPlot(s, 7, 'sunpea', 1, 70, false);
    setPlot(s, 8, null, 0, 30, false);
    setPlot(s, 9, 'cloudberry', 2, 65, false);
    setPlot(s, 10, null, 0, 55, false);
    setPlot(s, 11, 'moonpumpkin', 1, 40, false);
    s.mouse = { x: 400, y: 240, inside: true };
    // Water droplets mid-fall over the thirsty bush.
    s.particles = [];
    for (let k = 0; k < 8; k++) {
      s.particles.push({ x: 380 + k * 6, y: 210 + k * 4, r: 2.5, life: 0.9, vy: 40 });
    }
    setMessage(s, 'Watered the Cloudberry — damp soil grows crops overnight.');
  } else if (name === 'dayend') {
    // The clean day-end summary card.
    s.day = 5;
    s.seasonIdx = 0; // Spring
    s.coins = 58;
    s.seeds = { sunpea: 1, cloudberry: 1, moonpumpkin: 0, frostmint: 1 };
    s.harvest = { sunpea: 5, cloudberry: 1, moonpumpkin: 0, frostmint: 0 };
    s.stats = { harvested: 6, earned: 48, squashed: 1, watered: 11, planted: 9 };
    s.today = { harvested: 0, earned: 0, watered: 0, squashed: 0 };
    setPlot(s, 0, 'sunpea', 1, 60, false);
    setPlot(s, 1, 'cloudberry', 2, 45, false);
    setPlot(s, 2, 'moonpumpkin', 2, 55, false);
    setPlot(s, 3, null, 0, 40, false);
    setPlot(s, 4, 'frostmint', 2, 65, false);
    setPlot(s, 5, 'sunpea', 1, 50, false);
    setPlot(s, 6, null, 0, 35, false);
    setPlot(s, 7, 'cloudberry', 1, 70, false);
    setPlot(s, 8, 'moonpumpkin', 1, 45, false);
    setPlot(s, 9, null, 0, 55, false);
    setPlot(s, 10, 'sunpea', 0, 60, false);
    setPlot(s, 11, 'frostmint', 1, 50, false);
    s.summary = {
      day: 4, season: 'Spring', harvested: 2, earned: 19, watered: 4,
      squashed: 1, grew: 3, wilted: 0, withered: 0, goalMet: true, bonus: 8, newPests: 1,
    };
    s.screen = 'summary';
    s.pendingFinal = false;
    setMessage(s, 'Day 4 done — the garden grew while you slept.');
  } else if (name === 'final') {
    // Final tally after the last day of Winter.
    s.day = 20;
    s.seasonIdx = 3; // Winter
    s.coins = 132;
    s.seeds = { sunpea: 0, cloudberry: 1, moonpumpkin: 0, frostmint: 0 };
    s.harvest = { sunpea: 9, cloudberry: 6, moonpumpkin: 4, frostmint: 2 };
    s.stats = { harvested: 21, earned: 148, squashed: 6, watered: 34, planted: 26 };
    setPlot(s, 0, 'sunpea', 1, 60, false);
    setPlot(s, 1, 'cloudberry', 3, 45, false);
    setPlot(s, 2, 'moonpumpkin', 5, 55, false);
    setPlot(s, 3, 'frostmint', 2, 65, false);
    setPlot(s, 4, null, 0, 40, false);
    setPlot(s, 5, 'sunpea', 1, 50, false);
    setPlot(s, 6, 'cloudberry', 2, 55, false);
    setPlot(s, 7, null, 0, 45, false);
    setPlot(s, 8, 'frostmint', 2, 60, false);
    setPlot(s, 9, 'moonpumpkin', 3, 50, false);
    setPlot(s, 10, null, 0, 35, false);
    setPlot(s, 11, 'sunpea', 0, 55, false);
    const score = scoreOf(s);
    s.final = {
      earned: s.stats.earned, coins: s.coins, harvested: s.stats.harvested,
      squashed: s.stats.squashed, planted: s.stats.planted, watered: s.stats.watered,
      score, rank: rankTitle(score),
    };
    s.screen = 'final';
    setMessage(s, 'Winter ends — the final tally is in.');
  }
}
