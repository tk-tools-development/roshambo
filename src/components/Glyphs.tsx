import type { Move } from './Match';

/** Hand-built move icons. They take their colour from the surrounding text colour. */
export function Glyph({ move }: { move: Move }) {
  const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
  const tint = { fill: 'currentColor', fillOpacity: 0.18 } as const;
  return (
    <svg viewBox="0 0 100 100" aria-hidden>
      {move === 'rock' && (
        <>
          <polygon points="14,60 24,32 48,14 76,22 90,48 82,78 52,90 26,82" {...line} {...tint} />
          <polyline points="24,32 46,44 76,22 M46,44 52,90 M46,44 14,60 M46,44 90,48" {...line} strokeWidth={3} />
          <polyline points="46,44 82,78" {...line} strokeWidth={3} />
        </>
      )}
      {move === 'paper' && (
        <>
          <path d="M22 10 H62 L82 30 V90 H22 Z" {...line} {...tint} />
          <path d="M62 10 V30 H82" {...line} />
          <path d="M34 48 H70 M34 62 H70 M34 76 H56" {...line} strokeWidth={4} />
        </>
      )}
      {move === 'scissors' && (
        <>
          <path d="M50 52 L24 6 L40 4 L58 44 Z M50 52 L76 6 L60 4 L42 44 Z" {...line} {...tint} />
          <path d="M50 52 L30 74 M50 52 L70 74" {...line} />
          <circle cx="26" cy="80" r="13" {...line} {...tint} />
          <circle cx="74" cy="80" r="13" {...line} {...tint} />
          <circle cx="50" cy="50" r="4" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
