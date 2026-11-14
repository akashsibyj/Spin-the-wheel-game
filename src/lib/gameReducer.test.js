import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gameReducer, initialGame, sanitizeGame, scoreOf, HISTORY_LIMIT } from './gameReducer.js';

const ids = new Set(['red', 'blue', 'stroke']);

test('record numbers spins and starts hidden + unjudged', () => {
  let s = gameReducer(initialGame, { type: 'record', codeId: 'red', at: 1 });
  s = gameReducer(s, { type: 'record', codeId: 'blue', at: 2 });
  assert.equal(s.spinCount, 2);
  assert.deepEqual(s.history.map((e) => e.spin), [2, 1]); // latest first
  assert.equal(s.history[0].revealed, false);
  assert.equal(s.history[0].outcome, null);
});

test('cannot judge before the answer is revealed', () => {
  let s = gameReducer(initialGame, { type: 'record', codeId: 'red', at: 1 });
  const before = s;
  s = gameReducer(s, { type: 'mark', spin: 1, outcome: 'correct' });
  assert.equal(s, before);
  s = gameReducer(s, { type: 'reveal', spin: 1 });
  s = gameReducer(s, { type: 'mark', spin: 1, outcome: 'correct' });
  assert.equal(s.history[0].outcome, 'correct');
  s = gameReducer(s, { type: 'mark', spin: 1, outcome: 'incorrect' }); // host changes mind
  assert.equal(s.history[0].outcome, 'incorrect');
});

test('reveal / mark are idempotent and ignore bad input', () => {
  let s = gameReducer(initialGame, { type: 'record', codeId: 'red', at: 1 });
  s = gameReducer(s, { type: 'reveal', spin: 1 });
  const revealed = s;
  assert.equal(gameReducer(s, { type: 'reveal', spin: 1 }), revealed);
  assert.equal(gameReducer(s, { type: 'reveal', spin: 99 }), revealed);
  assert.equal(gameReducer(s, { type: 'mark', spin: 1, outcome: 'maybe' }), revealed);
  assert.equal(gameReducer(s, { type: 'nonsense' }), revealed);
});

test('clear resets everything', () => {
  let s = gameReducer(initialGame, { type: 'record', codeId: 'red', at: 1 });
  s = gameReducer(s, { type: 'clear' });
  assert.deepEqual(s, initialGame);
});

test('history is capped', () => {
  let s = initialGame;
  for (let i = 0; i < HISTORY_LIMIT + 5; i++) s = gameReducer(s, { type: 'record', codeId: 'red', at: i });
  assert.equal(s.history.length, HISTORY_LIMIT);
  assert.equal(s.spinCount, HISTORY_LIMIT + 5);
});

test('scoreOf counts outcomes', () => {
  const h = [{ outcome: 'correct' }, { outcome: 'incorrect' }, { outcome: 'correct' }, { outcome: null }];
  assert.deepEqual(scoreOf(h), { correct: 2, incorrect: 1, judged: 3 });
});

test('sanitizeGame survives corrupt storage', () => {
  for (const bad of [null, 42, 'x', {}, { history: 'nope' }, []]) {
    assert.deepEqual(sanitizeGame(bad, ids), initialGame);
  }
  const s = sanitizeGame(
    {
      spinCount: 'abc',
      history: [
        { spin: 3, codeId: 'blue', at: 3, revealed: false, outcome: 'correct' },
        { spin: 3, codeId: 'red', at: 3 }, // duplicate spin
        { spin: 2, codeId: 'deleted-code', at: 2 }, // unknown code
        { spin: -1, codeId: 'red' }, // invalid spin
        null,
        { spin: 1, codeId: 'stroke', outcome: 'weird' }, // v1 entry, bad outcome, no time
      ],
    },
    ids,
  );
  assert.equal(s.spinCount, 3);
  assert.deepEqual(s.history.map((e) => e.spin), [3, 1]);
  assert.equal(s.history[0].revealed, false);
  assert.equal(s.history[1].revealed, true); // legacy entries count as revealed
  assert.equal(s.history[1].outcome, null);
  assert.ok(Number.isFinite(s.history[1].at));
});
