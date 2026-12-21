export const color = {
  bg: '#12101F', surface: '#1D1A30', line: '#322D4E',
  text: '#F4F1FF', muted: '#A39EC0',
  you: '#22F5D2', rival: '#FF3B5C', gold: '#FFC83D',
} as const;
export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 40 } as const;
export const radius = { sm: 6, lg: 18 } as const;
export const font = {
  display: 'Anton, Impact, sans-serif',
  label: "'Barlow Condensed', 'Arial Narrow', sans-serif",
  body: 'Barlow, system-ui, sans-serif',
} as const;
export const type = {
  hero: { fontFamily: font.display, fontSize: 64, color: color.text, letterSpacing: 1 },
  title: { fontFamily: font.label, fontSize: 24, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.5, color: color.text },
  body: { fontFamily: font.body, fontSize: 16, lineHeight: 23, color: color.muted },
} as const;
