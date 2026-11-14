import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  mod,
  nearestHome,
  randomInt,
  randomUnit,
  resetEasing,
  segmentAngle,
  segmentAtRotation,
  spinEasing,
  targetRotation,
} from '../lib/wheelMath.js';

/**
 * Wheel animation engine.
 *
 * - The rotation lives in a ref and is painted straight onto the wheel element
 *   from requestAnimationFrame, so React never re-renders per frame.
 * - `busyRef` is a synchronous lock: rapid double-clicks can't start two spins
 *   (React state alone would let a second click through before re-render).
 * - The result is read back from the FINAL ROTATION with the same function the
 *   pointer geometry uses, so what the pointer shows and what is reported can
 *   never disagree.
 *
 * phase: 'idle' | 'spinning' | 'resetting'
 */
export function useWheelSpin({ count, onTick, onComplete }) {
  // Resting angle: rotate back half a slice so the pointer sits in the middle
  // of segment 0 instead of on a divider.
  const home = -segmentAngle(count) / 2;
  const wheelRef = useRef(null);
  const pointerRef = useRef(null);
  const rotationRef = useRef(home);
  const rafRef = useRef(0);
  const watchdogRef = useRef(0);
  const activeRef = useRef(null); // token of the animation allowed to finish
  const finishRef = useRef(null); // finish() of the in-flight animation
  const busyRef = useRef(false);
  const lastFlickRef = useRef(0);
  const callbacks = useRef({ onTick, onComplete });
  const [phase, setPhase] = useState('idle');

  useLayoutEffect(() => {
    callbacks.current = { onTick, onComplete };
  });

  const paint = useCallback((deg) => {
    const el = wheelRef.current;
    if (!el) return;
    el.style.transform = `rotate(${deg}deg)`;
    el.style.setProperty('--rot', String(deg)); // lets icons counter-rotate
  }, []);

  // Paint the resting position on mount.
  useLayoutEffect(() => {
    paint(rotationRef.current);
  }, [paint]);

  /** Stops the frame loop + watchdog. The in-flight finish() stays callable. */
  const stopTimers = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    clearTimeout(watchdogRef.current);
    watchdogRef.current = 0;
  }, []);

  /** Abandons the in-flight animation entirely (its onDone will never run). */
  const cancel = useCallback(() => {
    stopTimers();
    activeRef.current = null;
    finishRef.current = null;
  }, [stopTimers]);

  const flickPointer = useCallback(() => {
    const el = pointerRef.current;
    const now = performance.now();
    if (!el || typeof el.animate !== 'function' || now - lastFlickRef.current < 70) return;
    lastFlickRef.current = now;
    el.animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(0deg)' }],
      { duration: 140, easing: 'ease-out' },
    );
  }, []);

  const animate = useCallback(
    (from, to, duration, easing, { onFrame, onDone }) => {
      cancel();
      const token = {};
      activeRef.current = token;

      // Idempotent: whichever comes first — the last frame, the watchdog, or
      // recovery after an interrupted mount — lands the wheel exactly on `to`.
      const finish = () => {
        if (activeRef.current !== token) return;
        stopTimers();
        activeRef.current = null;
        finishRef.current = null;
        rotationRef.current = to;
        paint(to);
        onDone?.();
      };
      finishRef.current = finish;

      let t0 = null;
      const step = (now) => {
        if (activeRef.current !== token) return;
        if (t0 === null) t0 = now;
        const p = duration <= 0 ? 1 : Math.min(1, (now - t0) / duration);
        if (p >= 1) {
          rafRef.current = 0;
          finish();
          return;
        }
        const r = from + (to - from) * easing(p);
        rotationRef.current = r;
        paint(r);
        onFrame?.(r);
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);

      // Watchdog: if frames stop (device asleep, tab throttled, frame loop
      // torn down) the spin still completes instead of locking the game.
      watchdogRef.current = setTimeout(finish, duration + 1500);
    },
    [cancel, paint, stopTimers],
  );

  /** Starts a spin. Returns false if the wheel is busy. */
  const spin = useCallback(
    ({ reducedMotion = false } = {}) => {
      if (busyRef.current) return false;
      busyRef.current = true;
      setPhase('spinning');

      const from = rotationRef.current;
      const winner = randomInt(count);
      const turns = reducedMotion ? 1 : 6 + randomInt(3);
      const duration = reducedMotion ? 1400 : 5200 + randomInt(1300);
      const to = targetRotation(from, winner, count, { turns, landing: randomUnit() });

      let lastSeg = segmentAtRotation(from, count);
      animate(from, to, duration, spinEasing, {
        onFrame: (r) => {
          const seg = segmentAtRotation(r, count);
          if (seg !== lastSeg) {
            lastSeg = seg;
            flickPointer();
            callbacks.current.onTick?.(seg);
          }
        },
        onDone: () => {
          const landed = segmentAtRotation(to, count);
          if (landed !== winner && import.meta.env?.DEV) {
            console.warn('[wheel] landed segment differs from planned winner', { landed, winner, to });
          }
          // Normalise so the number never grows unbounded; visually identical.
          rotationRef.current = mod(to, 360);
          paint(rotationRef.current);
          busyRef.current = false;
          setPhase('idle');
          callbacks.current.onComplete?.(landed);
        },
      });
      return true;
    },
    [animate, count, flickPointer, paint],
  );

  /** Stops any spin in progress (no result is reported) and returns home. */
  const reset = useCallback(
    ({ reducedMotion = false } = {}) => {
      cancel();
      const from = rotationRef.current;
      const target = nearestHome(from - home) + home;
      busyRef.current = true;
      setPhase('resetting');
      const distance = Math.abs(target - from);
      const duration = reducedMotion || distance < 0.01 ? 0 : 450 + distance * 1.5;
      animate(from, target, duration, resetEasing, {
        onDone: () => {
          rotationRef.current = home;
          paint(home);
          busyRef.current = false;
          setPhase('idle');
        },
      });
    },
    [animate, cancel, paint, home],
  );

  // On (re)mount: if an animation was interrupted (e.g. dev hot-reload), finish
  // it now so the spin lock can never get stuck. On unmount: stop timers.
  useEffect(() => {
    if (busyRef.current) {
      if (finishRef.current) {
        finishRef.current();
      } else {
        busyRef.current = false;
        setPhase('idle');
      }
    }
    return stopTimers;
  }, [stopTimers]);

  return { wheelRef, pointerRef, spin, reset, phase, isBusy: phase !== 'idle' };
}
