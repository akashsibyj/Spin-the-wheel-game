import { useEffect, useRef } from 'react';
import { Check, Eye, RotateCw, X } from 'lucide-react';
import { useDialog } from '../hooks/useDialog.js';
import { promptFor } from '../data/codes.js';

/**
 * Round modal for the booth game.
 *
 * 1. Hidden:   shows only the clue (colour or pictogram) + the question.
 *              The player answers out loud; the host taps VIEW ANSWER.
 * 2. Revealed: shows the correct answer and CORRECT / INCORRECT buttons for
 *              the host to judge the spoken answer (can be changed).
 *              SPIN AGAIN / CLOSE are always there.
 */
export default function ResultModal({ open, code, entry, onReveal, onMark, onSpinAgain, onClose }) {
  const ref = useDialog(open, onClose);
  const correctRef = useRef(null);
  const revealed = Boolean(entry?.revealed);
  const prevRevealed = useRef(revealed);

  // The VIEW ANSWER button disappears on reveal — move focus to the judging
  // buttons so keyboard users (and the host's Enter key) aren't stranded.
  useEffect(() => {
    if (open && revealed && !prevRevealed.current) correctRef.current?.focus({ preventScroll: true });
    prevRevealed.current = revealed;
  }, [open, revealed]);

  if (!open || !code || !entry) return null;

  const isIcon = code.kind === 'icon';
  const Icon = isIcon ? code.icon : null;
  const outcome = entry.outcome;

  return (
    <div className="overlay overlay--center" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={ref}
        className={`result ${isIcon ? 'result--icon' : 'result--color'} ${revealed ? 'result--revealed' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-title"
        aria-describedby="result-clue"
        tabIndex={-1}
        style={{ '--code-color': code.color, '--code-text': code.text }}
      >
        <div className="result__hero">
          <span className="result__eyebrow">Spin #{entry.spin}</span>
          {isIcon ? (
            <span className="result__icon" aria-hidden="true">
              {Icon ? <Icon strokeWidth={1.6} /> : null}
            </span>
          ) : (
            <span className="result__swatch-word" aria-hidden="true">
              {revealed ? code.label : '?'}
            </span>
          )}
          <span id="result-clue" className="sr-only">
            {isIcon ? code.clue : `Colour shown: ${code.label.toLowerCase()}.`}
          </span>
        </div>

        <div className="result__body">
          {!revealed ? (
            <div className="result__question" key="question">
              <h2 id="result-title" className="result__prompt">
                {promptFor(code)}
              </h2>
              <p className="result__hint">Let the player answer out loud, then reveal the answer.</p>
              <div className="result__actions">
                <button type="button" className="btn btn--primary btn--lg" onClick={onReveal} data-autofocus>
                  <Eye className="btn__icon" aria-hidden="true" />
                  <span>View Answer</span>
                </button>
                <button type="button" className="btn btn--secondary btn--lg" onClick={onClose}>
                  <X className="btn__icon" aria-hidden="true" />
                  <span>Close</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="result__answer" key="answer">
              <span className="result__answer-label">Correct answer</span>
              <h2 id="result-title" className="result__title">
                {code.name}
              </h2>
              <p className="result__meaning">{code.meaning}</p>
              {isIcon && code.detail && <p className="result__detail">{code.detail}</p>}

              <fieldset className="judge">
                <legend className="judge__legend">Did the player get it right?</legend>
                <div className="judge__buttons">
                  <button
                    ref={correctRef}
                    type="button"
                    className={`judge__btn judge__btn--correct ${outcome === 'correct' ? 'is-selected' : ''}`}
                    aria-pressed={outcome === 'correct'}
                    onClick={() => onMark('correct')}
                    data-autofocus={outcome ? undefined : true}
                  >
                    <Check aria-hidden="true" />
                    <span>Correct</span>
                  </button>
                  <button
                    type="button"
                    className={`judge__btn judge__btn--incorrect ${outcome === 'incorrect' ? 'is-selected' : ''}`}
                    aria-pressed={outcome === 'incorrect'}
                    onClick={() => onMark('incorrect')}
                  >
                    <X aria-hidden="true" />
                    <span>Incorrect</span>
                  </button>
                </div>
              </fieldset>

              <div className="result__actions">
                <button
                  type="button"
                  className="btn btn--primary btn--lg"
                  onClick={onSpinAgain}
                  data-autofocus={outcome ? true : undefined}
                >
                  <RotateCw className="btn__icon" aria-hidden="true" />
                  <span>Spin Again</span>
                </button>
                <button type="button" className="btn btn--secondary btn--lg" onClick={onClose}>
                  <X className="btn__icon" aria-hidden="true" />
                  <span>Close</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
