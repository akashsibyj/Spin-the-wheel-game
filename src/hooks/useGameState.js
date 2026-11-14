import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { gameReducer, initialGame, sanitizeGame, scoreOf } from '../lib/gameReducer.js';
import { CODES } from '../data/codes.js';

export const STORAGE_KEY = 'ecsw:game:v1';
const VALID_IDS = new Set(CODES.map((c) => c.id));

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeGame(JSON.parse(raw), VALID_IDS) : initialGame;
  } catch {
    return initialGame; // blocked storage or corrupt JSON
  }
}

/** Spin counter, rounds (latest first) and score — persisted per browser. */
export function useGameState() {
  const [state, dispatch] = useReducer(gameReducer, undefined, load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full / unavailable — game keeps working in memory */
    }
  }, [state]);

  const record = useCallback((codeId) => dispatch({ type: 'record', codeId, at: Date.now() }), []);
  const reveal = useCallback((spin) => dispatch({ type: 'reveal', spin }), []);
  const mark = useCallback((spin, outcome) => dispatch({ type: 'mark', spin, outcome }), []);
  const clear = useCallback(() => dispatch({ type: 'clear' }), []);
  const score = useMemo(() => scoreOf(state.history), [state.history]);

  return { ...state, score, record, reveal, mark, clear };
}
