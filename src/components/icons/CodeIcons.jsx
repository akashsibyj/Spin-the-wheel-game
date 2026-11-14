import { Droplet, FileText, Globe, Zap } from 'lucide-react';

/**
 * Pictograms for the four uncoloured codes, modelled on the hospital poster:
 *   Code White  — 2×2 grid: network/globe, power, medical records, water supply
 *   Code Stroke — head in profile with a brain and an alert spark
 *   Code RRT    — team of three inside a circular "rapid" arrow
 *   Code Trauma — injured person with arm sling and crutch, medical cross
 *
 * Every icon has the same API as a Lucide icon (size / width / height / color /
 * strokeWidth / className / x / y), so it works both in HTML and nested inside
 * the wheel's SVG.
 */
function IconBase({
  size = 24,
  width,
  height,
  color = 'currentColor',
  strokeWidth = 2,
  className,
  children,
  ...rest
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={width ?? size}
      height={height ?? size}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function EssentialServicesIcon({ color = 'currentColor', strokeWidth = 2, ...props }) {
  // Mini icons are drawn at 10/24 scale, so their stroke is boosted to keep
  // the same visual weight as the other pictograms.
  const mini = { color, strokeWidth: strokeWidth * 1.4, width: 10, height: 10 };
  return (
    <IconBase color={color} strokeWidth={strokeWidth} {...props}>
      <Globe x={1} y={1} {...mini} />
      <Zap x={13} y={1} {...mini} />
      <FileText x={1} y={13} {...mini} />
      <Droplet x={13} y={13} {...mini} />
      <path d="M12 2.5v19M2.5 12h19" strokeWidth={strokeWidth * 0.5} opacity="0.35" />
    </IconBase>
  );
}

export function StrokeIcon(props) {
  return (
    <IconBase {...props}>
      {/* Head in profile, facing right */}
      <path d="M6.5 22v-3.8C4.4 16.7 3 14.3 3 11.5 3 6.8 6.8 3 11.5 3c4.1 0 7.4 2.9 8.1 6.9l1.7 3.4c.2.5-.1 1-.6 1h-1.2v2.2c0 1.1-.9 2-2 2h-2V22" />
      {/* Brain */}
      <path
        d="M9 13.6c-1.6 0-2.8-1.1-2.8-2.5 0-.8.4-1.5 1-1.9-.1-.2-.1-.5-.1-.7 0-1.3 1.1-2.3 2.5-2.3.5-.8 1.3-1.2 2.2-1.2s1.8.5 2.2 1.2c1.5.1 2.6 1.2 2.6 2.6 0 .4-.1.7-.3 1.1.5.4.8 1 .8 1.6 0 1.2-1 2.2-2.4 2.2H9Z"
        strokeWidth="1.6"
      />
      {/* Folds */}
      <path
        d="M11.6 6.3c-.5.9-.4 1.9.3 2.6M8.6 10.1c.8-.6 1.8-.6 2.6.1M12.6 11.3c.8.4 1.7.3 2.4-.3M10.3 13.5c0-.8.4-1.4 1-1.8"
        strokeWidth="1.3"
      />
      {/* Alert spark */}
      <path d="M21.5 2.2 20 4.6h2l-1.5 2.4" strokeWidth="1.6" />
    </IconBase>
  );
}

export function RapidResponseIcon(props) {
  return (
    <IconBase {...props}>
      {/* Circular "rapid" arrow, open at the top-right */}
      <path d="M18.9 6.3A9 9 0 1 1 12 3" />
      <path d="M9.6 1.1 12 3 9.8 5.2" />
      {/* Team of three */}
      <circle cx="12" cy="10" r="1.9" />
      <path d="M8.4 17.2a3.6 3.6 0 0 1 7.2 0" />
      <circle cx="7.4" cy="11.6" r="1.4" strokeWidth="1.6" />
      <path d="M4.9 16.6a2.6 2.6 0 0 1 3.4-2.4" strokeWidth="1.6" />
      <circle cx="16.6" cy="11.6" r="1.4" strokeWidth="1.6" />
      <path d="M19.1 16.6a2.6 2.6 0 0 0-3.4-2.4" strokeWidth="1.6" />
    </IconBase>
  );
}

export function TraumaIcon(props) {
  return (
    <IconBase {...props}>
      {/* Head with bandage strip */}
      <circle cx="9" cy="4.2" r="2.2" />
      <path d="M6.9 3.6 11 4.9" strokeWidth="1.5" />
      {/* Body + legs */}
      <path d="M9 7.6v6.6l-2 7.3M9 14.2l2.2 7.3" />
      {/* Arm in sling */}
      <path d="M9 8.8 6 11.6l3.4 1.1" />
      {/* Arm to crutch + crutch */}
      <path d="M9 8.8l5.1 2.4" />
      <path d="M15 7.4v14.1M13.4 7.4h3.2M14.2 11.4h1.6" />
      {/* Medical cross */}
      <path d="M20 3v4.4M17.8 5.2h4.4" />
    </IconBase>
  );
}
