/**
 * Small visual token for a code: a colour swatch, or the pictogram in a
 * neutral circle. Shows only the clue — never the answer.
 */
export default function CodeBadge({ code, size = 'md' }) {
  if (!code) return <span className={`badge badge--swatch badge--${size}`} aria-hidden="true" />;
  if (code.kind === 'icon' && code.icon) {
    const Icon = code.icon;
    return (
      <span className={`badge badge--icon badge--${size}`} aria-hidden="true">
        <Icon strokeWidth={1.9} />
      </span>
    );
  }
  return (
    <span
      className={`badge badge--swatch badge--${size}`}
      style={{ background: code.color }}
      aria-hidden="true"
    />
  );
}
