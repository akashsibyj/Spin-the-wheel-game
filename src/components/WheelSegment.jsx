import { memo } from 'react';
import { slicePath } from '../lib/wheelMath.js';

/** Radius at which icons are centred, and icon size (viewBox units). */
const ICON_R = 164;
const ICON_SIZE = 50;

/**
 * One slice of the wheel.
 * - Colour codes: the colour only — no caption (the player must name it).
 * - Icon codes: the pictogram only, counter-rotated in CSS by
 *   (slice angle + wheel rotation) so it stays upright on screen while spinning.
 *
 * Deliberately no <title>: a hover tooltip would give the answer away.
 *
 * state: 'idle' | 'winner' | 'dimmed'
 */
function WheelSegment({ code, index, angle, cx, cy, r, state }) {
  const start = index * angle;
  const mid = start + angle / 2;
  const d = slicePath(cx, cy, r, start, start + angle);
  const Icon = code.kind === 'icon' ? code.icon : null;

  return (
    <g className={`segment segment--${state}`} data-code={code.id}>
      <path d={d} fill={code.color} className="segment__slice" />

      {Icon && (
        <g transform={`rotate(${mid} ${cx} ${cy})`}>
          <g className="segment__icon" style={{ '--mid': mid }}>
            <circle cx={cx} cy={cy - ICON_R} r={ICON_SIZE / 2 + 6} fill="#fff" />
            <circle
              cx={cx}
              cy={cy - ICON_R}
              r={ICON_SIZE / 2 + 6}
              fill="none"
              stroke={code.text}
              strokeOpacity="0.18"
              strokeWidth="1.5"
            />
            <Icon
              x={cx - ICON_SIZE / 2 + 5}
              y={cy - ICON_R - ICON_SIZE / 2 + 5}
              width={ICON_SIZE - 10}
              height={ICON_SIZE - 10}
              color={code.text}
              strokeWidth={2}
            />
          </g>
        </g>
      )}

      {/* Dimming overlay, faded in for non-winning slices after a spin. */}
      <path d={d} className="segment__dim" />
    </g>
  );
}

export default memo(WheelSegment);
