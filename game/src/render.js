// Render: the garden itself — beds, plants at every stage, pests, moisture — plus the
// objective banner, message line, screen overlays and the watering-can cursor.
// One job: everything drawn on the canvas that is not a HUD panel.
import { CROPS, PALETTE, plotAt, plotRect } from './config.js';
import { stageOf, stageName } from './crops.js';
import { moistureLabel } from './soil.js';
import { AGAIN_BTN, NEXT_BTN, START_BTN } from './hud.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, rot, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

// One plant, drawn procedurally so every stage is recognisable at a glance.
export function drawPlant(ctx, cx, cy, crop, stage, t) {
  const def = CROPS[crop];
  const sway = Math.sin(t * 1.4 + cx * 0.05) * 2;
  if (stage === 0) {
    circle(ctx, cx - 12, cy + 8, 3, '#5b3a24');
    circle(ctx, cx + 2, cy + 12, 3, '#5b3a24');
    circle(ctx, cx + 14, cy + 6, 3, '#5b3a24');
    return;
  }
  // Stem.
  ctx.strokeStyle = PALETTE.stem;
  ctx.lineWidth = stage === 1 ? 3 : 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 16);
  ctx.quadraticCurveTo(cx + sway, cy, cx + sway, cy - (stage === 1 ? 12 : stage === 2 ? 22 : 30));
  ctx.stroke();
  if (stage === 1) {
    ellipse(ctx, cx - 10 + sway, cy - 4, 9, 5, -0.5, PALETTE.leaf);
    ellipse(ctx, cx + 10 + sway, cy - 4, 9, 5, 0.5, def.sprout);
    return;
  }
  // Bush leaves.
  circle(ctx, cx - 14 + sway, cy - 6, 11, PALETTE.leaf);
  circle(ctx, cx + 14 + sway, cy - 6, 11, PALETTE.leafDark);
  circle(ctx, cx + sway, cy - 16, 13, def.sprout);
  if (stage === 2) {
    circle(ctx, cx - 8 + sway, cy - 18, 3, def.fruit);
    circle(ctx, cx + 8 + sway, cy - 14, 3, def.fruit);
    return;
  }
  // Mature: fruit by crop shape.
  if (def.shape === 'pea') {
    ellipse(ctx, cx - 12 + sway, cy - 8, 5, 9, 0.3, def.fruit);
    ellipse(ctx, cx + 2 + sway, cy - 14, 5, 9, -0.2, def.fruit);
    ellipse(ctx, cx + 14 + sway, cy - 6, 5, 9, 0.4, def.fruit);
  } else if (def.shape === 'berry') {
    circle(ctx, cx - 10 + sway, cy - 10, 6, def.fruit);
    circle(ctx, cx + 4 + sway, cy - 18, 6, def.fruit);
    circle(ctx, cx + 12 + sway, cy - 8, 6, '#5b8fd9');
    circle(ctx, cx - 2 + sway, cy - 4, 5, def.fruit);
  } else if (def.shape === 'pumpkin') {
    circle(ctx, cx + sway, cy - 8, 15, def.fruit);
    ctx.strokeStyle = '#8a4a1d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + sway - 6, cy - 20);
    ctx.quadraticCurveTo(cx + sway, cy - 8, cx + sway - 6, cy + 4);
    ctx.moveTo(cx + sway + 6, cy - 20);
    ctx.quadraticCurveTo(cx + sway, cy - 8, cx + sway + 6, cy + 4);
    ctx.stroke();
  } else {
    ellipse(ctx, cx - 12 + sway, cy - 10, 8, 12, -0.3, def.fruit);
    ellipse(ctx, cx + 12 + sway, cy - 10, 8, 12, 0.3, '#8fd0bd');
    circle(ctx, cx + sway, cy - 18, 3, '#ffffff');
    circle(ctx, cx - 6 + sway, cy - 12, 2, '#ffffff');
  }
}

function drawPest(ctx, x, y, t) {
  const wig = Math.sin(t * 6 + x) * 1.5;
  for (const [dx, dy] of [[-8, 0], [2, -6], [10, 2]]) {
    circle(ctx, x + dx + wig, y + dy, 3.5, PALETTE.pest);
    ctx.strokeStyle = PALETTE.pest;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + dx + wig - 3, y + dy - 3);
    ctx.lineTo(x + dx + wig - 6, y + dy - 6);
    ctx.moveTo(x + dx + wig + 3, y + dy - 3);
    ctx.lineTo(x + dx + wig + 6, y + dy - 6);
    ctx.stroke();
  }
  // Red alarm bubble.
  circle(ctx, x + 22, y - 26, 9, PALETTE.red);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', x + 22, y - 22);
  ctx.textAlign = 'left';
}

function drawPlot(ctx, s, i) {
  const r = plotRect(i);
  const p = s.plots[i];
  // Soil colour follows moisture: wet is dark, dry is pale and cracked.
  const soil = p.moisture >= 70 ? PALETTE.soilWet : p.moisture >= 40 ? PALETTE.soil : PALETTE.soilDry;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = soil;
  ctx.fill();
  ctx.strokeStyle = PALETTE.bedEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Soil furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (let f = 1; f <= 3; f++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + f * (r.h / 4));
    ctx.lineTo(r.x + r.w - 8, r.y + f * (r.h / 4));
    ctx.stroke();
  }
  if (p.moisture < 15) {
    ctx.strokeStyle = 'rgba(60,30,10,0.5)';
    ctx.beginPath();
    ctx.moveTo(r.x + 20, r.y + 14);
    ctx.lineTo(r.x + 34, r.y + 30);
    ctx.lineTo(r.x + 26, r.y + 48);
    ctx.moveTo(r.x + 90, r.y + 20);
    ctx.lineTo(r.x + 80, r.y + 44);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + 6;
  if (p.crop) {
    const stage = stageOf(p.crop, p.age);
    if (stage === 3) {
      // Mature glow + READY tag.
      ctx.strokeStyle = 'rgba(242,183,5,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy - 6, 34, 0, Math.PI * 2);
      ctx.stroke();
      roundRect(ctx, r.x + r.w / 2 - 26, r.y + 4, 52, 16, 8);
      ctx.fillStyle = PALETTE.gold;
      ctx.fill();
      ctx.fillStyle = '#5c4300';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('READY', r.x + r.w / 2, r.y + 15);
      ctx.textAlign = 'left';
    }
    drawPlant(ctx, cx, cy, p.crop, stage, s.time);
    if (p.pest) drawPest(ctx, cx, cy - 6, s.time);
  } else {
    ctx.fillStyle = 'rgba(255,250,240,0.55)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', cx, cy + 4);
    ctx.textAlign = 'left';
  }
  // Moisture bar + label.
  const barX = r.x + 10;
  const barW = r.w - 20;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(barX, r.y + r.h - 14, barW, 6);
  ctx.fillStyle = PALETTE.water;
  ctx.fillRect(barX, r.y + r.h - 14, barW * (p.moisture / 100), 6);
  ctx.fillStyle = 'rgba(255,250,240,0.9)';
  ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(moistureLabel(p.moisture), r.x + r.w - 8, r.y + r.h - 18);
  ctx.textAlign = 'left';
}

function drawCan(ctx, x, y) {
  // The watering can in hand, drawn at the mouse.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#7d8a99';
  roundRect(ctx, -14, -8, 30, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#5d6b7a';
  ctx.beginPath();
  ctx.moveTo(16, -2);
  ctx.lineTo(30, -12);
  ctx.lineTo(32, -6);
  ctx.lineTo(18, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d6b7a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-16, 2, 8, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = PALETTE.water;
  circle(ctx, 34, -8, 2.5, PALETTE.water);
  circle(ctx, 38, -2, 2, PALETTE.water);
  ctx.restore();
}

function drawOverlay(ctx, title, lines, btn, btnLabel) {
  ctx.fillStyle = 'rgba(30,25,20,0.55)';
  ctx.fillRect(0, 0, 960, 600);
  roundRect(ctx, 230, 90, 500, 400, 16);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 480, 140);
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  let y = 180;
  for (const line of lines) {
    ctx.fillText(line, 270, y);
    y += 28;
  }
  if (btn) {
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
    ctx.fillStyle = PALETTE.accent;
    ctx.fill();
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(btnLabel, btn.x + btn.w / 2, btn.y + btn.h / 2 + 6);
    ctx.textAlign = 'left';
  }
}

export function draw(ctx, s) {
  // Sky + grass.
  ctx.fillStyle = PALETTE.sky;
  ctx.fillRect(0, 0, 960, 600);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(192, 76, 576, 472);
  ctx.fillStyle = PALETTE.grassDark;
  for (let gx = 200; gx < 760; gx += 46) {
    ctx.beginPath();
    ctx.moveTo(gx, 548);
    ctx.lineTo(gx + 6, 536);
    ctx.lineTo(gx + 12, 548);
    ctx.closePath();
    ctx.fill();
  }

  // Beds.
  for (let i = 0; i < s.plots.length; i++) drawPlot(ctx, s, i);

  // Hover highlight on the bed under the mouse.
  if (s.screen === 'playing' && !s.paused && s.mouse.inside) {
    const pi = plotAt(s.mouse.x, s.mouse.y);
    if (pi >= 0) {
      const r = plotRect(pi);
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 14);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // Objective banner.
  const done = (s.goal.type === 'water' && s.today.watered >= s.goal.n) ||
    (s.goal.type === 'harvest' && s.today.harvested >= s.goal.n);
  const prog = s.goal.type === 'water' ? s.today.watered : s.today.harvested;
  roundRect(ctx, 200, 468, 558, 40, 10);
  ctx.fillStyle = done ? '#dff0c8' : PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Day goal: ' + s.goal.text + '  —  ' + Math.min(prog, s.goal.n) + '/' + s.goal.n + (done ? '  ✓ done!' : ''), 214, 493);

  // Journal / message line.
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'italic 13px system-ui, sans-serif';
  ctx.fillText(s.message, 200, 534);

  // Bottom controls strip.
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, 556, 960, 44);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Click a bed: plant · water · harvest · squash aphids      Keys 1-4 pick a seed · Space ends the day · P pause · M sound · R restart', 16, 583);

  // Water particles.
  for (const pt of s.particles) {
    circle(ctx, pt.x, pt.y, pt.r, 'rgba(74,168,221,' + Math.max(0, pt.life) + ')');
  }

  // Watering can follows the mouse while playing.
  if (s.screen === 'playing' && !s.paused && s.mouse.inside) {
    drawCan(ctx, s.mouse.x, s.mouse.y - 14);
  }

  // ---- overlays per screen ----
  if (s.screen === 'menu') {
    drawOverlay(ctx, 'Sunpatch Garden', [
      'Grow a garden across 4 seasons in 20 days.',
      'Plant seeds, keep the soil damp, squash aphids,',
      'and harvest each crop in its own season —',
      'Sunpea loves Spring, Cloudberry loves Summer,',
      'Moonpumpkin loves Autumn, Frostmint loves Winter.',
      'A season-star crop sells for DOUBLE.',
      '',
      'Click a bed to plant, water or harvest.',
      'Click an aphid to squash it. Keys 1-4 pick seeds.',
    ], START_BTN, 'Start gardening');
  } else if (s.screen === 'summary' && s.summary) {
    const sm = s.summary;
    drawOverlay(ctx, 'Day ' + sm.day + ' ends — ' + sm.season, [
      'Harvested: ' + sm.harvested + ' crops  ·  earned ' + sm.earned + 'c',
      'Watered: ' + sm.watered + ' beds  ·  grew overnight: ' + sm.grew,
      'Aphids squashed: ' + sm.squashed + (sm.newPests ? '  ·  ' + sm.newPests + ' new aphid' + (sm.newPests === 1 ? '' : 's') + ' at dawn' : ''),
      sm.wilted ? 'Wilted by aphids: ' + sm.wilted + ' crop' + (sm.wilted === 1 ? '' : 's') : 'No crops wilted.',
      sm.withered ? 'Withered away: ' + sm.withered + ' crop' + (sm.withered === 1 ? '' : 's') + ' — squash aphids fast!' : 'Nothing withered away.',
      sm.goalMet ? 'Day goal met! Bonus +' + sm.bonus + 'c.' : 'Day goal missed — no bonus this time.',
      '',
      'Coins: ' + s.coins + 'c',
    ], NEXT_BTN, s.pendingFinal ? 'See final tally' : 'Start day ' + (sm.day + 1));
  } else if (s.screen === 'final' && s.final) {
    const f = s.final;
    drawOverlay(ctx, 'Final tally — ' + f.rank, [
      'Coins earned: ' + f.earned + 'c   ·   coins left: ' + f.coins + 'c',
      'Crops harvested: ' + f.harvested,
      'Aphids squashed: ' + f.squashed + '   ·   seeds planted: ' + f.planted,
      'Beds watered: ' + f.watered,
      '',
      'Final score: ' + f.score,
      '',
      'Thanks for gardening at Sunpatch!',
    ], AGAIN_BTN, 'Play again');
  } else if (s.screen === 'playing' && s.paused) {
    ctx.fillStyle = 'rgba(30,25,20,0.45)';
    ctx.fillRect(0, 0, 960, 600);
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 480, 300);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('Press P or the Pause button to keep gardening.', 480, 332);
    ctx.textAlign = 'left';
  }
}
