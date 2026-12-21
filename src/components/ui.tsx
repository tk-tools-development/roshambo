import type { CSSProperties, ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { color, space } from '../theme';

export function Screen({ children }: { children: ReactNode }) {
  return <ScrollView style={s.screen} contentContainerStyle={s.content}>{children}</ScrollView>;
}

export function Panel({ title, body, accent = '#8E88B5' }: { title: ReactNode; body: string; accent?: string }) {
  return (
    <div className="panel" style={{ '--c': accent === color.line ? '#8E88B5' : accent } as CSSProperties}>
      <h3>{title}</h3>
      <p>{body}</p>
    </div>
  );
}

export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return <div className="stat"><b>{value}</b><span>{label}</span></div>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: space.md, gap: space.md, width: '100%', maxWidth: 560, alignSelf: 'center', paddingBottom: 48 },
});
