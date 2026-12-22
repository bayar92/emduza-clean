import { useId } from 'react';

// The logo's knot, redrawn as strokes from public/images/full_logo.png so it
// can be shown at any size, tinted, and drawn in. Eight strokes: four looped
// corners plus the four straight bars that tie them together.
const STROKES = [
  'M255 204V152A85.5 85.5 0 0 1 426 152V437H140A85.5 85.5 0 0 1 140 266H358',
  'M426 266H597',
  'M767 204V152A85.5 85.5 0 0 0 597 152V437H882A85.5 85.5 0 0 0 882 266H664',
  'M767 332V717',
  'M767 845V895A85.5 85.5 0 0 1 597 895V609H882A85.5 85.5 0 0 1 882 780H664',
  'M597 780H426',
  'M255 845V895A85.5 85.5 0 0 0 426 895V609H140A85.5 85.5 0 0 0 140 780H358',
  'M255 717V332',
];

/**
 * Decorative brand mark. `tone="brand"` uses the logo's blue-to-green
 * gradient, `tone="current"` follows the text colour.
 */
export default function KnotMark({
  className,
  tone = 'brand',
  draw = false,
  strokeWidth = 86,
}: {
  className?: string;
  tone?: 'brand' | 'current';
  /** Draw the strokes in once when the page loads. */
  draw?: boolean;
  strokeWidth?: number;
}) {
  const id = useId();
  return (
    <svg
      viewBox="0 12 1022 1022"
      fill="none"
      aria-hidden="true"
      className={`${draw ? 'knot-draw' : ''} ${className ?? ''}`}
    >
      {tone === 'brand' && (
        <defs>
          <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="288" y1="288" x2="895" y2="895">
            <stop stopColor="#0085C6" />
            <stop offset="1" stopColor="#62CB42" />
          </linearGradient>
        </defs>
      )}
      <g stroke={tone === 'brand' ? `url(#${id})` : 'currentColor'} strokeWidth={strokeWidth}>
        {STROKES.map((d, i) => (
          <path key={i} d={d} pathLength={1} style={{ '--i': i } as React.CSSProperties} />
        ))}
      </g>
    </svg>
  );
}
