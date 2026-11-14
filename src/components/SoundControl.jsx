import { Volume2, VolumeX } from 'lucide-react';

export default function SoundControl({ enabled, onToggle, className = '' }) {
  const Icon = enabled ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      className={`btn btn--tile ${enabled ? '' : 'btn--muted'} ${className}`}
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on'}
    >
      <Icon className="btn__icon" aria-hidden="true" />
      <span>{enabled ? 'Sound On' : 'Sound Off'}</span>
    </button>
  );
}
