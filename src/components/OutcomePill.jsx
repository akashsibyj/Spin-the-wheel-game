import { Check, EyeOff, Minus, X } from 'lucide-react';

const VARIANTS = {
  hidden: { Icon: EyeOff, text: 'Hidden' },
  unmarked: { Icon: Minus, text: 'Not marked' },
  correct: { Icon: Check, text: 'Correct' },
  incorrect: { Icon: X, text: 'Incorrect' },
};

/** Status of a round: hidden → not marked → correct / incorrect. */
export function roundStatus(entry) {
  if (!entry?.revealed) return 'hidden';
  return entry.outcome ?? 'unmarked';
}

export default function OutcomePill({ status, compact = false }) {
  const v = VARIANTS[status] ?? VARIANTS.unmarked;
  return (
    <span className={`pill pill--${status} ${compact ? 'pill--compact' : ''}`}>
      <v.Icon aria-hidden="true" />
      <span className={compact ? 'sr-only' : undefined}>{v.text}</span>
    </span>
  );
}
