import { useState } from 'react';
import { ChevronRight, ClipboardList, Trash2, X } from 'lucide-react';
import { useDialog } from '../hooks/useDialog.js';
import { promptFor } from '../data/codes.js';
import CodeBadge from './CodeBadge.jsx';
import OutcomePill, { roundStatus } from './OutcomePill.jsx';

let timeFmt;
try {
  timeFmt = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });
} catch {
  timeFmt = { format: (t) => new Date(t).toLocaleTimeString() };
}

/** Mounted only while open, so the inline "clear?" confirmation resets each time. */
function Drawer({ history, codesById, score, onOpenRound, onClear, onClose }) {
  const ref = useDialog(true, onClose);
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="overlay overlay--drawer" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside
        ref={ref}
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-title"
        tabIndex={-1}
      >
        <div className="drawer__head">
          <div>
            <h2 id="history-title" className="drawer__title">
              Spin History
            </h2>
            <p className="drawer__sub">
              {history.length === 0
                ? 'No spins yet'
                : `${score.correct} correct · ${score.incorrect} incorrect · latest first`}
            </p>
          </div>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onClose} data-autofocus>
            <X className="btn__icon" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        {history.length === 0 ? (
          <div className="drawer__empty">
            <ClipboardList aria-hidden="true" />
            <p>Rounds you play will appear here.</p>
          </div>
        ) : (
          <ol className="history">
            {history.map((entry) => {
              const code = codesById[entry.codeId];
              if (!code) return null;
              const status = roundStatus(entry);
              const title = entry.revealed ? code.name : 'Answer not viewed';
              const sub = entry.revealed ? code.meaning : promptFor(code);
              return (
                <li key={entry.spin}>
                  <button
                    type="button"
                    className="history__row"
                    onClick={() => onOpenRound(entry.spin)}
                    aria-label={`Spin ${entry.spin}: ${title}. Status: ${status}. Open this round`}
                  >
                    <span className="history__num">#{entry.spin}</span>
                    <CodeBadge code={code} />
                    <span className="history__text">
                      <span className={`history__name ${entry.revealed ? '' : 'is-hidden'}`}>{title}</span>
                      <span className="history__meaning">{sub}</span>
                    </span>
                    <span className="history__meta">
                      <OutcomePill status={status} />
                      <time className="history__time" dateTime={new Date(entry.at).toISOString()}>
                        {timeFmt.format(entry.at)}
                      </time>
                    </span>
                    <ChevronRight className="history__chev" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ol>
        )}

        <div className="drawer__foot">
          {confirming ? (
            <div className="inline-confirm" role="group" aria-label="Confirm clearing history">
              <p className="inline-confirm__msg">
                Clear all {history.length} {history.length === 1 ? 'round' : 'rounds'} and the score?
              </p>
              <div className="inline-confirm__actions">
                <button
                  type="button"
                  className="btn btn--secondary btn--md"
                  onClick={() => setConfirming(false)}
                  autoFocus
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn--primary btn--md"
                  onClick={() => {
                    onClear();
                    setConfirming(false);
                  }}
                >
                  <Trash2 className="btn__icon" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn--danger-ghost btn--md btn--block"
              onClick={() => setConfirming(true)}
              disabled={history.length === 0}
            >
              <Trash2 className="btn__icon" aria-hidden="true" />
              <span>Clear History</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}

export default function HistoryPanel({ open, ...props }) {
  return open ? <Drawer {...props} /> : null;
}
