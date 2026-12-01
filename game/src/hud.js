// HUD: top bar, seed pouch, harvest basket, buttons. One job: every panel that is
// NOT the garden beds, plus hit-testing for clicks on those panels.
import { CROPS, CROP_ORDER, PALETTE } from './config.js';
import { daysLeftInSeason, seasonOf } from './state.js';
import { scoreOf } from './harvest.js';

export const SEED_CARD_X = 12;
export const SEED_CARD_W = 176;
export const SEED_CARD_H = 84;
export const SEED_CARD_Y0 = 104;
export const SEED_CARD_GAP = 92;

export const SLEEP_BTN = { x: 776, y: 392, w: 168, h: 48 };
export const PAUSE_BTN = { x: 776, y: 452, w: 80, h: 32 };
export const SOUND_BTN = { x: 864, y: 452, w: 80, h: 32 };
export const START_BTN = { x: 380, y: 380, w: 200, h: 52 };
export const NEXT_BTN = { x: 380, y: 428, w: 200, h: 52 };
export const AGAIN_BTN = { x: 380, y: 438, w: 200, h: 52 };

export function seedCardRect(i) {
  return { x: SEED_CARD_X, y: SEED_CARD_Y0 + i * SEED_CARD_GAP, w: SEED_CARD_W, h: SEED_CARD_H };
}

export function buyBtnPos(i) {
  const r = seedCardRect(i);
  return { x: r.x + r.w - 24, y: r.y + 24, r: 14 };
}

// Returns { kind, key? } for a click on a HUD control, or null.
export function hitHud(x, y, s) {
  if (s.screen === 'menu') {
    if (x >= START_BTN.x && x < START_BTN.x + START_BTN.w && y >= START_BTN.y && y < START_BTN.y + START_BTN.h) {
      return { kind: 'start' };
    }
    return null;
  }
  if (s.screen === 'summary') {
    if (x >= NEXT_BTN.x && x < NEXT_BTN.x + NEXT_BTN.w && y >= NEXT_BTN.y && y < NEXT_BTN.y + NEXT_BTN.h) {
      return { kind: 'next' };
    }
    return null;
  }
  if (s.screen === 'final') {
    if (x >= AGAIN_BTN.x && x < AGAIN_BTN.x + AGAIN_BTN.w && y >= AGAIN_BTN.y && y < AGAIN_BTN.y + AGAIN_BTN.h) {
      return { kind: 'again' };
    }
    return null;
  }
  if (s.screen !== 'playing') return null;
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const r = seedCardRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
      const b = buyBtnPos(i);
      const dx = x - b.x;
      const dy = y - b.y;
      if (dx * dx + dy * dy <= b.r * b.r) return { kind: 'buy', key: CROP_ORDER[i] };
      return { kind: 'seed', key: CROP_ORDER[i] };
    }
  }
  if (x >= SLEEP_BTN.x && x < SLEEP_BTN.x + SLEEP_BTN.w && y >= SLEEP_BTN.y && y < SLEEP_BTN.y + SLEEP_BTN.h) {
    return { kind: 'sleep' };
  }
  if (x >= PAUSE_BTN.x && x < PAUSE_BTN.x + PAUSE_BTN.w && y >= PAUSE_BTN.y && y < PAUSE_BTN.y + PAUSE_BTN.h) {
    return { kind: 'pause' };
  }
  if (x >= SOUND_BTN.x && x < SOUND_BTN.x + SOUND_BTN.w && y >= SOUND_BTN.y && y < SOUND_BTN.y + SOUND_BTN.h) {
    return { kind: 'sound' };
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawButton(ctx, b, label, fill, ink) {
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.fillStyle = ink || '#fffaf0';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

export function drawHud(ctx, s) {
  // ---- top bar ----
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, 960, 64);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 64, 960, 2);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Sunpatch Garden', 16, 40);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('plant · water · harvest', 16, 56);

  // Season calendar box.
  const season = seasonOf(s);
  roundRect(ctx, 330, 8, 380, 48, 10);
  ctx.fillStyle = season.tint;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DAY ' + s.day + ' / 20', 344, 30);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(season.name.toUpperCase() + '  ·  ' + daysLeftInSeason(s) + ' days left in season', 448, 29);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Season star: ' + CROPS[season.featured].name + ' sells double', 344, 48);

  // Coins + score.
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(742, 26, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#7a5c00';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', 742, 30);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(String(s.coins), 760, 33);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Score ' + scoreOf(s), 760, 50);

  if (s.screen === 'menu') return;

  // ---- left: seed pouch ----
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEED POUCH', 14, 96);
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const key = CROP_ORDER[i];
    const def = CROPS[key];
    const r = seedCardRect(i);
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fillStyle = s.selected === key ? '#ffedd5' : PALETTE.panel;
    ctx.fill();
    ctx.strokeStyle = s.selected === key ? PALETTE.accent : PALETTE.panelEdge;
    ctx.lineWidth = s.selected === key ? 3 : 1;
    ctx.stroke();
    // Sprout dot in the crop colour.
    ctx.fillStyle = def.sprout;
    ctx.beginPath();
    ctx.arc(r.x + 18, r.y + 22, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 18, r.y + 22, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(def.name, r.x + 34, r.y + 26);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(def.days + (def.days === 1 ? ' day' : ' days') + '  ·  ' + def.cost + 'c a seed', r.x + 34, r.y + 44);
    ctx.fillText('Sells ' + def.sell + 'c' + (def.season === season.name ? '  (x2 now!)' : ''), r.x + 34, r.y + 60);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('x' + s.seeds[key], r.x + 14, r.y + 76);
    // Buy button.
    const b = buyBtnPos(i);
    ctx.fillStyle = s.coins >= def.cost ? PALETTE.accent : '#c9bda6';
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+', b.x, b.y + 6);
    ctx.textAlign = 'left';
  }

  // Tool box under the seed pouch.
  roundRect(ctx, 12, 472, 176, 68, 10);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('In hand: watering can', 22, 496);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Click a bed to plant,', 22, 514);
  ctx.fillText('water, harvest, squash.', 22, 530);

  // ---- right: harvest basket ----
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('HARVEST BASKET', 778, 96);
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const key = CROP_ORDER[i];
    const def = CROPS[key];
    const y = 112 + i * 28;
    ctx.fillStyle = def.fruit;
    ctx.beginPath();
    ctx.arc(790, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.inkSoft;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(def.name, 802, y + 5);
    ctx.textAlign = 'right';
    ctx.fillText('x' + s.harvest[key], 944, y + 5);
    ctx.textAlign = 'left';
  }
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Earned so far: ' + s.stats.earned + 'c', 778, 232);
  ctx.fillText('Harvested: ' + s.stats.harvested + ' crops', 778, 250);

  // Season star box.
  roundRect(ctx, 776, 264, 168, 92, 10);
  ctx.fillStyle = season.tint;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('Season star', 788, 286);
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(CROPS[season.featured].name, 788, 308);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('sells for ' + (CROPS[season.featured].sell * 2) + 'c this season', 788, 326);
  ctx.fillText('instead of ' + CROPS[season.featured].sell + 'c.', 788, 342);

  // Buttons.
  drawButton(ctx, SLEEP_BTN, 'Sleep — End Day', PALETTE.accent);
  drawButton(ctx, PAUSE_BTN, s.paused ? 'Resume' : 'Pause', '#8a7a63');
  drawButton(ctx, SOUND_BTN, s.muted ? 'Sound off' : 'Sound on', '#8a7a63');
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('Space ends the day too.', 778, 500);
  ctx.fillText('Tip: damp soil grows crops.', 778, 516);
  ctx.fillText('Dry soil grows nothing.', 778, 532);
}
