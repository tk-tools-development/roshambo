export const color = {
  bg: '#12101F', surface: '#1D1A30', line: '#322D4E',
  text: '#F4F1FF', muted: '#A39EC0',
  you: '#3DD6C6', rival: '#FF5D73', gold: '#FFC64A',
} as const;
export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 40 } as const;
export const radius = { sm: 6, lg: 18 } as const;
export const type = {
  hero: { fontSize: 64, fontWeight: '900', fontStyle: 'italic', color: color.text },
  title: { fontSize: 22, fontWeight: '800', color: color.text },
  body: { fontSize: 16, lineHeight: 23, color: color.muted },
} as const;
