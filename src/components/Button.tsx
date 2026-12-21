import type { CSSProperties } from 'react';
import { color } from '../theme';
import { sfx } from '../lib/sfx';

/** Bright tones are solid slabs; the rest are dark with a coloured edge. */
export function Button({ label, onPress, tone = color.you, disabled = false }:
  { label: string; onPress: () => void; tone?: string; disabled?: boolean }) {
  const solid = tone === color.you || tone === color.gold;
  return (
    <span className={`btn-wrap${disabled ? ' off' : ''}`} style={{ '--c': tone === color.line ? '#8E88B5' : tone } as CSSProperties}>
      <button className={`btn${solid ? '' : ' ghost'}`} disabled={disabled} onClick={() => { sfx.click(); onPress(); }}>{label}</button>
    </span>
  );
}
