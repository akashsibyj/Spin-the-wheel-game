/**
 * Pure game-state logic (no React) — unit tested in gameReducer.test.js.
 *
 * A round (history entry) moves through:
 *   spun (revealed: false) → revealed → judged (outcome: 'correct' | 'incorrect')
 * The host can change a judgement after the fact; judging before the answer is
 * revealed is ignored.
 */
export const HISTORY_LIMIT = 1000;
export const OUTCOMES = ['correct', 'incorrect'];
export const initialGame = Object.freeze({ spinCount: 0, history: [] });

/**
 * Validates anything read from storage. Unknown codes, duplicate or invalid
 * spin numbers and malformed entries are dropped instead of crashing the app.
 * Entries saved by the first version (no `revealed` field) count as revealed.
 */
export function sanitizeGame(raw, validIds) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.history)) return initialGame;
  const seen = new Set();
  const history = [];
  for (const e of raw.history) {
    if (!e || typeof e !== 'object') continue;
    const spin = Number(e.spin);
    if (!Number.isInteger(spin) || spin < 1 || seen.has(spin)) continue;
    if (!validIds.has(e.codeId)) continue;
    seen.add(spin);
    history.push({
      spin,
      codeId: e.codeId,
      at: Number.isFinite(e.at) ? e.at : Date.now(),
      revealed: e.revealed === undefined ? true : Boolean(e.revealed),
      outcome: OUTCOMES.includes(e.outcome) ? e.outcome : null,
    });
  }
  history.sort((a, b) => b.spin - a.spin);
  const trimmed = history.slice(0, HISTORY_LIMIT);
  const maxSpin = trimmed.length ? trimmed[0].spin : 0;
  const stored = Number.isInteger(raw.spinCount) && raw.spinCount > 0 ? raw.spinCount : 0;
  return { spinCount: Math.max(stored, maxSpin), history: trimmed };
}

function updateEntry(state, spin, fn) {
  let changed = false;
  const history = state.history.map((e) => {
    if (e.spin !== spin) return e;
    const next = fn(e);
    if (next !== e) changed = true;
    return next;
  });
  return changed ? { ...state, history } : state;
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'record': {
      const spin = state.spinCount + 1;
      const entry = { spin, codeId: action.codeId, at: action.at, revealed: false, outcome: null };
      return { spinCount: spin, history: [entry, ...state.history].slice(0, HISTORY_LIMIT) };
    }
    case 'reveal':
      return updateEntry(state, action.spin, (e) => (e.revealed ? e : { ...e, revealed: true }));
    case 'mark':
      if (!OUTCOMES.includes(action.outcome)) return state;
      return updateEntry(state, action.spin, (e) =>
        !e.revealed || e.outcome === action.outcome ? e : { ...e, outcome: action.outcome },
      );
    case 'clear':
      return initialGame;
    default:
      return state;
  }
}

/** Score summary derived from history. */
export function scoreOf(history) {
  let correct = 0;
  let incorrect = 0;
  for (const e of history) {
    if (e.outcome === 'correct') correct += 1;
    else if (e.outcome === 'incorrect') incorrect += 1;
  }
  return { correct, incorrect, judged: correct + incorrect };
}
