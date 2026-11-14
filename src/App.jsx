import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import SpinWheel from './components/SpinWheel.jsx';
import GameControls from './components/GameControls.jsx';
import ResultModal from './components/ResultModal.jsx';
import HistoryPanel from './components/HistoryPanel.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import Confetti from './components/Confetti.jsx';
import { CODES, CODES_BY_ID, SEGMENT_COUNT } from './data/codes.js';
import { useWheelSpin } from './hooks/useWheelSpin.js';
import { useGameState } from './hooks/useGameState.js';
import { usePersistentBoolean, useReducedMotion } from './hooks/usePreferences.js';
import {
  playCorrect,
  playIncorrect,
  playLand,
  playReset,
  playReveal,
  playTick,
  unlockAudio,
} from './lib/sound.js';

// Neutral confetti palette — no hint of any particular code.
const CONFETTI_COLORS = ['#D7263D', '#1E6FC8', '#F6C21C', '#1C8A4C', '#0E7C86', '#6B3FA0', '#E25A1C'];

export default function App() {
  const game = useGameState();
  const [soundOn, setSoundOn] = usePersistentBoolean('ecsw:sound', true);
  const reducedMotion = useReducedMotion();

  const [winnerIndex, setWinnerIndex] = useState(null); // highlighted slice
  const [activeSpin, setActiveSpin] = useState(null); // round shown in the modal
  const [resultOpen, setResultOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [announcement, setAnnouncement] = useState('');

  // Latest values for callbacks fired from the animation loop / stable handlers.
  const live = useRef({ soundOn, game });
  useLayoutEffect(() => {
    live.current = { soundOn, game };
  });

  const sound = useCallback((fn) => {
    if (live.current.soundOn) fn();
  }, []);

  const onTick = useCallback(() => sound(playTick), [sound]);

  const onComplete = useCallback(
    (index) => {
      const code = CODES[index];
      if (!code) return; // defensive: should be impossible
      const { game: g } = live.current;
      const spin = g.spinCount + 1; // the reducer assigns the same number
      g.record(code.id);
      setWinnerIndex(index);
      setActiveSpin(spin);
      setResultOpen(true);
      setAnnouncement(`Wheel stopped. Spin ${spin}. Answer hidden — choose View Answer to reveal it.`);
      sound(playLand);
    },
    [sound],
  );

  const { wheelRef, pointerRef, spin, reset, phase, isBusy } = useWheelSpin({
    count: SEGMENT_COUNT,
    onTick,
    onComplete,
  });

  const handleSpin = useCallback(() => {
    if (live.current.soundOn) unlockAudio();
    const started = spin({ reducedMotion });
    if (started) {
      setWinnerIndex(null);
      setResultOpen(false);
      setHistoryOpen(false);
      setConfettiKey(0);
      setAnnouncement('Spinning…');
    }
  }, [spin, reducedMotion]);

  const handleSpinAgain = useCallback(() => {
    setResultOpen(false);
    handleSpin();
  }, [handleSpin]);

  const openRound = useCallback((spinNo) => {
    setActiveSpin(spinNo);
    setHistoryOpen(false);
    setConfettiKey(0);
    setResultOpen(true);
  }, []);

  // Closing a round also clears the wheel highlight, so the next player sees a
  // neutral wheel with no trace of the previous result.
  const closeResult = useCallback(() => {
    setResultOpen(false);
    setWinnerIndex(null);
    setConfettiKey(0);
  }, []);

  // Active round + its code (null-safe: the round may have been cleared).
  const activeEntry = game.history.find((e) => e.spin === activeSpin) ?? null;
  const activeCode = activeEntry ? CODES_BY_ID[activeEntry.codeId] : null;

  const handleReveal = useCallback(() => {
    if (activeSpin == null) return;
    const entry = live.current.game.history.find((e) => e.spin === activeSpin);
    if (!entry || entry.revealed) return;
    live.current.game.reveal(activeSpin);
    const code = CODES_BY_ID[entry.codeId];
    if (code) setAnnouncement(`Answer: ${code.name}, ${code.meaning}.`);
    sound(playReveal);
  }, [activeSpin, sound]);

  const handleMark = useCallback(
    (outcome) => {
      if (activeSpin == null) return;
      const entry = live.current.game.history.find((e) => e.spin === activeSpin);
      if (!entry || !entry.revealed || entry.outcome === outcome) return;
      live.current.game.mark(activeSpin, outcome);
      if (outcome === 'correct') {
        setConfettiKey((k) => k + 1);
        setAnnouncement('Marked correct.');
        sound(playCorrect);
      } else {
        setConfettiKey(0);
        setAnnouncement('Marked incorrect.');
        sound(playIncorrect);
      }
    },
    [activeSpin, sound],
  );

  const doReset = useCallback(() => {
    reset({ reducedMotion }); // also cancels a spin in progress (no round recorded)
    live.current.game.clear();
    setWinnerIndex(null);
    setActiveSpin(null);
    setResultOpen(false);
    setHistoryOpen(false);
    setConfirmReset(false);
    setConfettiKey(0);
    setAnnouncement('Game reset.');
    if (live.current.soundOn) {
      unlockAudio();
      playReset();
    }
  }, [reset, reducedMotion]);

  // Nothing to lose → reset immediately; otherwise ask first.
  const requestReset = useCallback(() => {
    if (live.current.game.history.length === 0) doReset();
    else setConfirmReset(true);
  }, [doReset]);

  const handleClearHistory = useCallback(() => {
    live.current.game.clear();
    setActiveSpin(null);
    setResultOpen(false);
    setAnnouncement('History cleared.');
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((on) => {
      if (!on) unlockAudio();
      return !on;
    });
  }, [setSoundOn]);

  const closeHistory = useCallback(() => setHistoryOpen(false), []);
  const openHistory = useCallback(() => setHistoryOpen(true), []);
  const cancelReset = useCallback(() => setConfirmReset(false), []);

  const latest = game.history[0] ?? null;

  // Only one dialog at a time: a spin finishing while "Reset?" is open waits
  // behind it, and appears if the reset is cancelled.
  const showResult = resultOpen && !confirmReset && Boolean(activeEntry && activeCode);

  return (
    <div className="app">
      <Header />

      <main className="layout">
        <div className="stage">
          <SpinWheel
            codes={CODES}
            wheelRef={wheelRef}
            pointerRef={pointerRef}
            winnerIndex={winnerIndex}
            busy={isBusy}
            onSpin={handleSpin}
          />
        </div>

        <GameControls
          phase={phase}
          latest={latest}
          score={game.score}
          spinCount={game.spinCount}
          historyCount={game.history.length}
          soundOn={soundOn}
          onSpin={handleSpin}
          onReset={requestReset}
          onToggleSound={toggleSound}
          onOpenHistory={openHistory}
          onOpenRound={openRound}
        />
      </main>

      <footer className="footer">
        For training purposes. Always follow your facility&apos;s emergency procedures.
      </footer>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      <Confetti fireKey={showResult ? confettiKey : 0} colors={CONFETTI_COLORS} disabled={reducedMotion} />

      <ResultModal
        open={showResult}
        code={activeCode}
        entry={activeEntry}
        onReveal={handleReveal}
        onMark={handleMark}
        onSpinAgain={handleSpinAgain}
        onClose={closeResult}
      />

      <HistoryPanel
        open={historyOpen && !confirmReset}
        history={game.history}
        codesById={CODES_BY_ID}
        score={game.score}
        onOpenRound={openRound}
        onClear={handleClearHistory}
        onClose={closeHistory}
      />

      <ConfirmDialog
        open={confirmReset}
        title="Reset the game?"
        message={`This clears ${game.history.length} ${
          game.history.length === 1 ? 'round' : 'rounds'
        } and the score, and returns the wheel to the start.`}
        confirmLabel="Reset"
        onConfirm={doReset}
        onCancel={cancelReset}
      />
    </div>
  );
}
