// Main: loop, wiring, and the rules of a click. One job: connect state, input,
// rules and rendering, and nothing else.
import { CROP_ORDER } from './config.js';
import { mulberry32 } from './random.js';
import { newState, seasonOf, setMessage } from './state.js';
import { CROPS } from './config.js';
import { isMature } from './crops.js';
import { plotAt, plotRect } from './config.js';
import { waterPlot } from './soil.js';
import { advanceDay } from './seasons.js';
import { buySeed, harvestPlot, rankTitle, scoreOf } from './harvest.js';
import { setMuted, sfx } from './audio.js';
import { bindInput } from './input.js';
import { drawHud, hitHud } from './hud.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = parseInt(params.get('seed') || '20261201', 10) || 20261201;
const shot = params.get('shot');
const rng = mulberry32(seed);
let s = newState(seed);

function startGame() {
  s = newState(seed);
  s.screen = 'playing';
  setMessage(s, 'Plant a seed — click an empty bed.');
}

function sleep() {
  s.summary = advanceDay(s, rng);
  s.screen = 'summary';
  sfx.sleep();
}

function nextDay() {
  if (s.pendingFinal) {
    const score = scoreOf(s);
    s.final = {
      earned: s.stats.earned, coins: s.coins, harvested: s.stats.harvested,
      squashed: s.stats.squashed, planted: s.stats.planted, watered: s.stats.watered,
      score, rank: rankTitle(score),
    };
    s.screen = 'final';
    s.pendingFinal = false;
    return;
  }
  s.screen = 'playing';
  const season = seasonOf(s);
  setMessage(s, 'Day ' + s.day + ' — ' + season.name + '. ' + s.goal.text + '.');
}

// One click on a bed, by what is there: squash a pest, plant a seed,
// harvest a ripe crop, or water a growing one.
function actOnPlot(i) {
  const p = s.plots[i];
  if (p.pest) {
    p.pest = false;
    p.pestDays = 0;
    s.stats.squashed++;
    s.today.squashed++;
    sfx.squash();
    burst(s, i, '#3a2a2a');
    setMessage(s, 'Squashed an aphid! The crop can grow again.');
    return;
  }
  if (!p.crop) {
    const key = s.selected;
    if (s.seeds[key] <= 0) {
      setMessage(s, 'No ' + CROPS[key].name + ' seeds left — tap + on its card to buy one.');
      sfx.error();
      return;
    }
    s.seeds[key]--;
    p.crop = key;
    p.age = 0;
    p.moisture = Math.max(p.moisture, 45);
    s.stats.planted++;
    sfx.plant();
    setMessage(s, 'Planted ' + CROPS[key].name + ' — keep its soil damp to grow.');
    return;
  }
  if (isMature(p.crop, p.age)) {
    const name = CROPS[p.crop].name;
    const price = harvestPlot(s, i, seasonOf(s).name);
    sfx.harvest();
    burst(s, i, '#f2b705');
    setMessage(s, 'Harvested ' + name + ' for ' + price + 'c.');
    return;
  }
  waterPlot(p);
  s.stats.watered++;
  s.today.watered++;
  sfx.water();
  drip(s, i);
  setMessage(s, 'Watered the ' + CROPS[p.crop].name + ' — soil is damp now.');
}

function burst(s, i, color) {
  const r = plotRect(i);
  for (let k = 0; k < 10; k++) {
    s.particles.push({
      x: r.x + r.w / 2 + (Math.random() - 0.5) * 40,
      y: r.y + r.h / 2 + (Math.random() - 0.5) * 30,
      r: 3, life: 0.8, vy: -30, color,
    });
  }
}

function drip(s, i) {
  const r = plotRect(i);
  for (let k = 0; k < 8; k++) {
    s.particles.push({
      x: r.x + 20 + k * 12, y: r.y + 20, r: 2.5, life: 0.9, vy: 60,
    });
  }
}

function onClick(x, y) {
  if (s.screen === 'playing' && s.paused) {
    const hit = hitHud(x, y, s);
    if (hit && hit.kind === 'pause') {
      s.paused = false;
    }
    return;
  }
  const hit = hitHud(x, y, s);
  if (hit) {
    if (hit.kind === 'start') startGame();
    else if (hit.kind === 'next') nextDay();
    else if (hit.kind === 'again') startGame();
    else if (hit.kind === 'sleep') sleep();
    else if (hit.kind === 'pause') s.paused = !s.paused;
    else if (hit.kind === 'sound') {
      s.muted = !s.muted;
      setMuted(s.muted);
    } else if (hit.kind === 'seed') {
      s.selected = hit.key;
      setMessage(s, CROPS[hit.key].name + ' selected — click an empty bed to plant.');
    } else if (hit.kind === 'buy') {
      if (buySeed(s, hit.key)) {
        sfx.coin();
        setMessage(s, 'Bought a ' + CROPS[hit.key].name + ' seed for ' + CROPS[hit.key].cost + 'c.');
      } else {
        sfx.error();
        setMessage(s, 'Not enough coins for a ' + CROPS[hit.key].name + ' seed yet.');
      }
    }
    return;
  }
  if (s.screen !== 'playing' || s.paused) return;
  const pi = plotAt(x, y);
  if (pi >= 0) actOnPlot(pi);
}

function onKey(k) {
  if (k === 'm') {
    s.muted = !s.muted;
    setMuted(s.muted);
    return;
  }
  if (k === 'r' && s.screen !== 'menu') {
    startGame();
    return;
  }
  if (k === 'p' && (s.screen === 'playing')) {
    s.paused = !s.paused;
    return;
  }
  if (k === ' ') {
    if (s.screen === 'menu') startGame();
    else if (s.screen === 'playing' && !s.paused) sleep();
    else if (s.screen === 'summary') nextDay();
    else if (s.screen === 'final') startGame();
    return;
  }
  const n = parseInt(k, 10);
  if (n >= 1 && n <= 4 && s.screen === 'playing') {
    s.selected = CROP_ORDER[n - 1];
    setMessage(s, CROPS[s.selected].name + ' selected — click an empty bed to plant.');
  }
}

function onMove(x, y, inside) {
  s.mouse.x = x;
  s.mouse.y = y;
  s.mouse.inside = inside;
  canvas.style.cursor = inside && s.screen === 'playing' && !s.paused ? 'none' : 'default';
}

bindInput(canvas, { onClick, onKey, onMove });

let last = 0;
function loop(ts) {
  const dt = Math.min((ts - last) / 1000 || 0, 0.05);
  last = ts;
  s.time += dt;
  if (s.messageT > 0) s.messageT -= dt;
  for (let i = s.particles.length - 1; i >= 0; i--) {
    const pt = s.particles[i];
    pt.life -= dt * 1.5;
    pt.y += (pt.vy || 0) * dt;
    if (pt.life <= 0) s.particles.splice(i, 1);
  }
  draw(ctx, s);
  drawHud(ctx, s);
  requestAnimationFrame(loop);
}

if (shot) {
  // Staged screenshot: paint the scene twice, then signal readiness.
  stageShot(s, shot);
  draw(ctx, s);
  drawHud(ctx, s);
  requestAnimationFrame(() => {
    draw(ctx, s);
    drawHud(ctx, s);
    window.__shotReady = true;
  });
} else {
  requestAnimationFrame(loop);
}
