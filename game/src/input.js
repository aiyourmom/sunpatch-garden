// Input: mouse and keyboard. One job: turn browser events into game actions.
// Clicks report canvas coordinates; keys report one-shot presses.
export function canvasPos(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  const cx = e.touches ? e.touches[0].clientX : e.clientX;
  const cy = e.touches ? e.touches[0].clientY : e.clientY;
  return { x: (cx - rect.left) * (canvas.width / rect.width), y: (cy - rect.top) * (canvas.height / rect.height) };
}

export function bindInput(canvas, handlers) {
  canvas.addEventListener('pointermove', (e) => {
    const p = canvasPos(canvas, e);
    handlers.onMove(p.x, p.y, true);
  });
  canvas.addEventListener('pointerleave', () => handlers.onMove(-1, -1, false));
  canvas.addEventListener('pointerdown', (e) => {
    const p = canvasPos(canvas, e);
    handlers.onClick(p.x, p.y);
  });
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'arrowup' || k === 'arrowdown') e.preventDefault();
    handlers.onKey(k);
  });
}
