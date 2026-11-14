/**
 * Tiny Web Audio sound engine — synthesised, so there are no audio files to
 * load or fail. The AudioContext is created lazily on a user gesture (browsers
 * block audio before that). Every call is wrapped so a broken or missing audio
 * stack can never break the game.
 */
let ctx = null;
let lastTick = 0;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    if (!ctx || ctx.state === 'closed') ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

function safe(fn) {
  return (...args) => {
    try {
      const ac = getCtx();
      if (ac) fn(ac, ...args);
    } catch {
      /* ignore audio errors */
    }
  };
}

/** Call from a click handler so later sounds are allowed to play. */
export const unlockAudio = safe(() => {});

function tone(ac, { freq, start, duration, type = 'sine', gain = 0.2, endFreq }) {
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(g).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

/** Short peg "click" as a segment passes the pointer. Throttled. */
export const playTick = safe((ac) => {
  const now = ac.currentTime;
  if (now - lastTick < 0.035) return;
  lastTick = now;
  tone(ac, { freq: 1500, endFreq: 700, start: now, duration: 0.035, type: 'triangle', gain: 0.07 });
});

/** Wheel has stopped — a two-note "ding-dong". */
export const playLand = safe((ac) => {
  const now = ac.currentTime + 0.02;
  tone(ac, { freq: 880, start: now, duration: 0.35, type: 'triangle', gain: 0.15 });
  tone(ac, { freq: 659.25, start: now + 0.16, duration: 0.5, type: 'triangle', gain: 0.13 });
});

/** Answer revealed — soft rising swoosh. */
export const playReveal = safe((ac) => {
  tone(ac, { freq: 420, endFreq: 980, start: ac.currentTime, duration: 0.22, type: 'sine', gain: 0.1 });
});

/** Host marked the answer correct — bright ascending chime. */
export const playCorrect = safe((ac) => {
  const now = ac.currentTime + 0.02;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    tone(ac, { freq: f, start: now + i * 0.09, duration: 0.42, type: 'triangle', gain: 0.16 });
  });
  tone(ac, { freq: 1567.98, start: now + 0.36, duration: 0.7, type: 'sine', gain: 0.08 });
});

/** Host marked the answer incorrect — gentle descending two-tone (not harsh). */
export const playIncorrect = safe((ac) => {
  const now = ac.currentTime + 0.02;
  tone(ac, { freq: 392, start: now, duration: 0.22, type: 'triangle', gain: 0.12 });
  tone(ac, { freq: 311.13, start: now + 0.18, duration: 0.4, type: 'triangle', gain: 0.12 });
});

/** Soft down-sweep used on reset. */
export const playReset = safe((ac) => {
  tone(ac, { freq: 600, endFreq: 180, start: ac.currentTime, duration: 0.25, type: 'sine', gain: 0.08 });
});
