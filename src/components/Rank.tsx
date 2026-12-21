import type { CSSProperties } from 'react';
import { ranks } from '../domain/ranks';

export const tint: Record<string, string> = {
  Bronze: '#D08A52', Silver: '#CFD8E6', Gold: '#FFC83D', Platinum: '#5FE3D6',
  Diamond: '#6FB5FF', Master: '#B067FF', Grandmaster: '#FF3B5C',
};

export function RankBadge({ name, size = 96 }: { name: string; size?: number }) {
  const tier = Math.max(0, ranks.findIndex((r) => r.name === name));
  return (
    <svg className="badge" width={size} height={size} viewBox="0 0 100 100" style={{ '--c': tint[name] } as CSSProperties} aria-label={name}>
      <path d="M50 4 L90 18 V50 C90 76 72 90 50 98 C28 90 10 76 10 50 V18 Z" fill="#14122A" stroke={tint[name]} strokeWidth="5" strokeLinejoin="round" />
      <path d="M50 12 L82 23 V50 C82 70 67 82 50 89 C33 82 18 70 18 50 V23 Z" fill={tint[name]} fillOpacity=".14" />
      {Array.from({ length: tier + 1 }, (_, i) => (
        <polyline key={i} points={`32,${58 - i * 8} 50,${44 - i * 8} 68,${58 - i * 8}`} fill="none" stroke={tint[name]} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}
