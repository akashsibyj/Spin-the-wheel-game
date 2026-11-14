import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mod,
  segmentAtRotation,
  targetRotation,
  randomInt,
  randomUnit,
  spinEasing,
  nearestHome,
} from './wheelMath.js';

const N = 14;
const A = 360 / N;

test('mod is always positive', () => {
  assert.equal(mod(-30, 360), 330);
  assert.equal(mod(725, 360), 5);
  assert.equal(mod(0, 360), 0);
});

test('rotation 0 puts segment 0 under the pointer', () => {
  assert.equal(segmentAtRotation(0, N), 0);
  assert.equal(segmentAtRotation(-A / 2, N), 0); // turned anticlockwise half a slice
});

test('rotating clockwise by one slice brings the LAST segment under the pointer', () => {
  assert.equal(segmentAtRotation(A * 0.5, N), N - 1);
  assert.equal(segmentAtRotation(A * 1.5, N), N - 2);
});

test('targetRotation always lands on the requested winner (200k random trials)', () => {
  let current = 0;
  for (let i = 0; i < 200_000; i++) {
    const winner = randomInt(N);
    const turns = 3 + randomInt(5);
    const next = targetRotation(current, winner, N, { turns, landing: randomUnit() });
    assert.ok(next - current >= turns * 360, 'spins forwards at least `turns` revolutions');
    assert.ok(next - current < (turns + 1) * 360);
    assert.equal(segmentAtRotation(next, N), winner, `trial ${i}`);
    // emulate the app normalising rotation after some spins
    current = i % 2 ? mod(next, 360) : next;
  }
});

test('landing never sits on a divider (edge values)', () => {
  for (let w = 0; w < N; w++) {
    for (const landing of [0, 1, -5, 5]) {
      const r = targetRotation(123.456, w, N, { landing });
      const inside = mod(-r, 360) - w * A;
      assert.ok(inside >= A * 0.149 && inside <= A * 0.851);
      assert.equal(segmentAtRotation(r, N), w);
    }
  }
});

test('randomInt is roughly uniform', () => {
  const counts = new Array(N).fill(0);
  const trials = 140_000;
  for (let i = 0; i < trials; i++) counts[randomInt(N)]++;
  const expected = trials / N;
  for (const c of counts) assert.ok(Math.abs(c - expected) / expected < 0.05, `count ${c}`);
});

test('easing is monotonic and hits the endpoints', () => {
  assert.equal(spinEasing(0), 0);
  assert.equal(spinEasing(1), 1);
  let prev = 0;
  for (let t = 0.001; t <= 1; t += 0.001) {
    const v = spinEasing(t);
    assert.ok(v >= prev - 1e-9);
    prev = v;
  }
});

test('nearestHome', () => {
  assert.equal(nearestHome(170), 0);
  assert.equal(nearestHome(190), 360);
  assert.equal(nearestHome(-200), -360);
});
