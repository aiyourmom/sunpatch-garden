// Sound: tiny WebAudio bleeps, no audio files. One job: one short sound per action.
// The context is created lazily on the first user gesture so headless runs stay silent.
let ctx = null;
let muted = false;

export function setMuted(m) {
  muted = m;
}

function ac() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch (e) {
    return null;
  }
}

export function tone(freq, dur, type, slideTo) {
  const c = ac();
  if (!c) return;
  try {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    gain.gain.setValueAtTime(0.1, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + dur);
  } catch (e) {
    /* no audio available: the game plays on silently */
  }
}

export const sfx = {
  plant() { tone(660, 0.1, 'sine'); },
  water() { tone(520, 0.18, 'sine', 300); },
  harvest() { tone(880, 0.12, 'sine'); tone(1174, 0.14, 'sine'); },
  squash() { tone(200, 0.12, 'sawtooth', 90); },
  coin() { tone(1320, 0.08, 'triangle'); },
  error() { tone(160, 0.15, 'sawtooth'); },
  sleep() { tone(523, 0.25, 'sine'); tone(784, 0.3, 'sine'); },
};
