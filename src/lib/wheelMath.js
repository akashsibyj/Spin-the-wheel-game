/**
 * Pure wheel geometry + rotation maths. No React, no DOM — unit tested in
 * wheelMath.test.js (run with `npm test`).
 *
 * Conventions
 * -----------
 * - Angles are in degrees, measured CLOCKWISE from 12 o'clock (the pointer).
 * - Segment i occupies wheel-angles [i * A, (i + 1) * A), where A = 360 / N.
 * - The wheel element is rotated with CSS `rotate(R deg)` (positive = clockwise).
 *   A point drawn at wheel-angle θ therefore appears on screen at θ + R.
 * - The pointer is fixed at screen-angle 0, so the wheel-angle sitting under it
 *   is (−R) mod 360, and the winning segment is floor(((−R) mod 360) / A).
 */

/** Always-positive modulo (JS `%` keeps the sign of the dividend). */
export const mod = (n, m) => ((n % m) + m) % m;

export const segmentAngle = (count) => 360 / count;

/** Wheel-angle currently under the fixed top pointer for a rotation R. */
export const angleUnderPointer = (rotation) => mod(-rotation, 360);

/** Index of the segment under the pointer for a rotation R. */
export function segmentAtRotation(rotation, count) {
  const a = segmentAngle(count);
  // `% count` guards the (theoretical) floating-point case of exactly 360°.
  return Math.floor(angleUnderPointer(rotation) / a) % count;
}

/**
 * Unbiased random integer in [0, max) using the Web Crypto API when present
 * (rejection sampling removes modulo bias). Falls back to Math.random.
 */
export function randomInt(max) {
  const c = globalThis.crypto;
  if (c && typeof c.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / max) * max;
    let x;
    do {
      c.getRandomValues(buf);
      x = buf[0];
    } while (x >= limit);
    return x % max;
  }
  return Math.floor(Math.random() * max);
}

/** Random float in [0, 1). */
export function randomUnit() {
  return randomInt(1_000_000) / 1_000_000;
}

/**
 * Computes the absolute rotation the wheel must end on so that `winner`
 * lands under the pointer.
 *
 * @param {number} current     current absolute rotation (deg)
 * @param {number} winner      index of the segment that must win
 * @param {number} count       number of segments
 * @param {object} [opts]
 * @param {number} [opts.turns=6]       full extra revolutions for drama
 * @param {number} [opts.landing=0.5]   where inside the segment to stop, 0..1
 *                                      (mapped to a safe 15%..85% band so the
 *                                      pointer never sits on a divider)
 */
export function targetRotation(current, winner, count, { turns = 6, landing = 0.5 } = {}) {
  const a = segmentAngle(count);
  const safe = 0.15 + Math.min(1, Math.max(0, landing)) * 0.7;
  const wheelAngle = winner * a + safe * a; // wheel-angle that must end under the pointer
  const desired = mod(-wheelAngle, 360); // required (R mod 360)
  const delta = mod(desired - mod(current, 360), 360); // always spin forwards
  return current + turns * 360 + delta;
}

/** Nearest equivalent "home" rotation (a multiple of 360) for resets. */
export function nearestHome(current) {
  return Math.round(current / 360) * 360;
}

/**
 * Cubic-bezier easing factory (same maths as CSS cubic-bezier()).
 * Used for a short wind-up followed by a long, natural deceleration.
 */
export function cubicBezier(p1x, p1y, p2x, p2y) {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t) => ((ay * t + by) * t + cy) * t;
  const sampleDX = (t) => (3 * ax * t + 2 * bx) * t + cx;

  const solveX = (x) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-7) return t;
      const d = sampleDX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    // Bisection fallback for flat regions
    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 60; i++) {
      const v = sampleX(t);
      if (Math.abs(v - x) < 1e-7) break;
      if (x > v) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return t;
  };

  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return sampleY(solveX(x));
  };
}

/** Spin easing: gentle acceleration, then a long realistic slowdown. */
export const spinEasing = cubicBezier(0.3, 0.05, 0.1, 1);
/** Reset easing. */
export const resetEasing = cubicBezier(0.45, 0, 0.2, 1);

/** SVG helper — point on a circle for a clockwise-from-top angle. */
export function polar(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) };
}

/** SVG path for a pie slice between two clockwise-from-top angles. */
export function slicePath(cx, cy, r, startDeg, endDeg) {
  const s = polar(cx, cy, r, startDeg);
  const e = polar(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  const f = (n) => n.toFixed(3);
  return `M ${cx} ${cy} L ${f(s.x)} ${f(s.y)} A ${r} ${r} 0 ${large} 1 ${f(e.x)} ${f(e.y)} Z`;
}
