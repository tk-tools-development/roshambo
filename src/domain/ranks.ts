export const ranks = [
  { name: 'Bronze', min: 0 }, { name: 'Silver', min: 1100 }, { name: 'Gold', min: 1300 },
  { name: 'Platinum', min: 1500 }, { name: 'Diamond', min: 1700 },
  { name: 'Master', min: 1900 }, { name: 'Grandmaster', min: 2100 },
] as const;

export const rankFor = (elo: number) =>
  [...ranks].reverse().find((r) => elo >= r.min) ?? ranks[0];
