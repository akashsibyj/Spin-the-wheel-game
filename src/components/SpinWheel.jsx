import { memo, useMemo } from 'react';
import { Plus } from 'lucide-react';
import WheelSegment from './WheelSegment.jsx';
import { polar, segmentAngle, slicePath } from '../lib/wheelMath.js';

const SIZE = 500;
const C = SIZE / 2;
const R = 234; // segment radius
const RIM_R = 248;

/**
 * Presentational wheel. The rotating <svg> receives `wheelRef`; the animation
 * hook writes its transform directly. Pointer and hub do NOT rotate.
 */
function SpinWheel({ codes, wheelRef, pointerRef, winnerIndex, busy, onSpin }) {
  const angle = segmentAngle(codes.length);

  const pegs = useMemo(
    () =>
      Array.from({ length: codes.length * 2 }, (_, i) => {
        const p = polar(C, C, 241.5, (i * angle) / 2);
        return { ...p, boundary: i % 2 === 0 };
      }),
    [codes.length, angle],
  );

  const hasWinner =
    Number.isInteger(winnerIndex) && winnerIndex >= 0 && winnerIndex < codes.length;

  return (
    <div className={`wheel ${hasWinner ? 'wheel--has-winner' : ''} ${busy ? 'wheel--busy' : ''}`}>
      <div className="wheel__halo" aria-hidden="true" />

      {/* Fixed pointer at 12 o'clock */}
      <div className="wheel__pointer" aria-hidden="true">
        <svg ref={pointerRef} viewBox="0 0 60 78" className="wheel__pointer-svg">
          <path
            d="M30 76 L9.5 34 A23 23 0 1 1 50.5 34 Z"
            fill="var(--pointer)"
            stroke="#fff"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="30" cy="24" r="8.5" fill="#fff" />
        </svg>
      </div>

      {/* Circular clip: the rotating square SVG's corners would otherwise
          widen the page (and the mobile layout viewport) mid-spin. */}
      <div className="wheel__clip">
      <svg
        ref={wheelRef}
        className="wheel__disc"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label={`Emergency code wheel with ${codes.length} segments`}
      >
        <defs>
          <radialGradient id="wheel-sheen" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.16" />
            <stop offset="60%" stopColor="#fff" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.12" />
          </radialGradient>
          <filter id="winner-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <circle cx={C} cy={C} r={RIM_R} fill="var(--rim)" />

        {codes.map((code, i) => (
          <WheelSegment
            key={code.id}
            code={code}
            index={i}
            angle={angle}
            cx={C}
            cy={C}
            r={R}
            state={!hasWinner ? 'idle' : i === winnerIndex ? 'winner' : 'dimmed'}
          />
        ))}

        {/* Dividers */}
        {codes.map((code, i) => {
          const p = polar(C, C, R, i * angle);
          return (
            <line
              key={`div-${code.id}`}
              x1={C}
              y1={C}
              x2={p.x}
              y2={p.y}
              stroke="rgba(255,255,255,0.95)"
              strokeWidth="2"
            />
          );
        })}

        <circle cx={C} cy={C} r={R} fill="url(#wheel-sheen)" pointerEvents="none" />
        <circle cx={C} cy={C} r={R} fill="none" stroke="rgba(11,37,69,0.18)" strokeWidth="2" />

        {pegs.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={p.boundary ? 3.6 : 2.4}
            fill="#fff"
            opacity={p.boundary ? 0.95 : 0.55}
          />
        ))}

        {hasWinner && (
          <g className="winner-outline" filter="url(#winner-glow)">
            <path
              d={slicePath(C, C, R - 2, winnerIndex * angle, (winnerIndex + 1) * angle)}
              fill="none"
              stroke="var(--highlight)"
              strokeWidth="7"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Inner hub ring (rotates — the button sits on top of it) */}
        <circle cx={C} cy={C} r="62" fill="var(--rim)" />
        <circle cx={C} cy={C} r="62" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
      </svg>
      </div>

      <button
        type="button"
        className="wheel__hub"
        onClick={onSpin}
        disabled={busy}
        aria-label={busy ? 'Wheel is spinning' : 'Spin the wheel'}
      >
        <span className="wheel__hub-cross" aria-hidden="true">
          <Plus strokeWidth={4} />
        </span>
        <span className="wheel__hub-text">{busy ? '···' : 'SPIN'}</span>
      </button>
    </div>
  );
}

export default memo(SpinWheel);
