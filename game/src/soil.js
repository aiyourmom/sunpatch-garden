// Soil: moisture per plot. One job: watering, drying, and what the soil looks like.
// Moisture carries between days: water today, grow tomorrow.
export const WATER_AMOUNT = 45;
export const GROW_MOISTURE = 40;

export function waterPlot(plot) {
  plot.moisture = Math.min(100, plot.moisture + WATER_AMOUNT);
}

export function moistureLabel(m) {
  if (m >= 70) return 'Soaked';
  if (m >= 40) return 'Damp';
  if (m >= 15) return 'Thirsty';
  return 'Parched';
}

// At day end a damp plot dries by 30, a dry one by 15 (it was already dry).
export function dryPlot(plot) {
  plot.moisture = Math.max(0, plot.moisture - (plot.moisture >= GROW_MOISTURE ? 30 : 15));
}
