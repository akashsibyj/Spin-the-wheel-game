import { ClipboardCheck, Eye, EyeOff, History, Loader2, RotateCcw, RotateCw } from 'lucide-react';
import SoundControl from './SoundControl.jsx';
import { roundStatus } from './OutcomePill.jsx';

function Scoreboard({ score, spins }) {
  return (
    <dl className="score" aria-label="Score">
      <div className="score__cell score__cell--correct">
        <dt>Correct</dt>
        <dd>{score.correct}</dd>
      </div>
      <div className="score__cell score__cell--incorrect">
        <dt>Incorrect</dt>
        <dd>{score.incorrect}</dd>
      </div>
      <div className="score__cell">
        <dt>Spins</dt>
        <dd>{spins}</dd>
      </div>
    </dl>
  );
}

const HowToPlay = () => (
  <ol className="howto" aria-label="How to play">
    <li>Spin the wheel</li>
    <li>Player answers out loud</li>
    <li>Tap View Answer &amp; mark it</li>
  </ol>
);

/**
 * The main screen is in full view of the next player, so it never shows a
 * past answer, colour or pictogram — answers live only in History.
 * The one exception is a neutral reminder (spin number only) when the latest
 * round was closed before being revealed or judged, so the host can finish it.
 */
function PendingRound({ entry, busy, onOpenRound }) {
  const status = roundStatus(entry);
  if (status !== 'hidden' && status !== 'unmarked') return <HowToPlay />;

  const hidden = status === 'hidden';
  return (
    <div className="round round--pending">
      <span className="round__dot" aria-hidden="true">
        {hidden ? <EyeOff /> : <ClipboardCheck />}
      </span>
      <div className="round__text">
        <span className="round__eyebrow">Spin #{entry.spin}</span>
        <span className="round__name">{hidden ? 'Answer not revealed yet' : 'Not marked yet'}</span>
      </div>
      <button
        type="button"
        className="btn btn--secondary btn--sm round__action"
        onClick={() => onOpenRound(entry.spin)}
        disabled={busy}
      >
        <Eye className="btn__icon" aria-hidden="true" />
        <span>{hidden ? 'View Answer' : 'Mark'}</span>
      </button>
    </div>
  );
}

export default function GameControls({
  phase,
  latest,
  score,
  spinCount,
  historyCount,
  soundOn,
  onSpin,
  onReset,
  onToggleSound,
  onOpenHistory,
  onOpenRound,
}) {
  const busy = phase !== 'idle';

  return (
    <section className="controls" aria-label="Game controls">
      <button type="button" className="btn btn--primary btn--xl" onClick={onSpin} disabled={busy}>
        {busy ? (
          <Loader2 className="btn__icon spin-anim" aria-hidden="true" />
        ) : (
          <RotateCw className="btn__icon" aria-hidden="true" />
        )}
        <span>{phase === 'spinning' ? 'Spinning…' : phase === 'resetting' ? 'Resetting…' : 'Spin Now'}</span>
      </button>

      <Scoreboard score={score} spins={spinCount} />

      {latest ? <PendingRound entry={latest} busy={busy} onOpenRound={onOpenRound} /> : <HowToPlay />}

      <div className="controls__row">
        <button type="button" className="btn btn--tile" onClick={onOpenHistory}>
          <History className="btn__icon" aria-hidden="true" />
          <span>View History</span>
          {historyCount > 0 && (
            <span className="btn__count" aria-label={`${historyCount} rounds`}>
              {historyCount > 99 ? '99+' : historyCount}
            </span>
          )}
        </button>
        <SoundControl enabled={soundOn} onToggle={onToggleSound} />
        <button type="button" className="btn btn--tile btn--danger-ghost" onClick={onReset}>
          <RotateCcw className="btn__icon" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>
    </section>
  );
}
