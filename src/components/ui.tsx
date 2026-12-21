import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { color, radius, space, type } from '../theme';

export function Screen({ children }: { children: ReactNode }) {
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      {children}
    </ScrollView>
  );
}

/** A row with a coloured corner stripe, like a fighter's corner on a fight card. */
export function Panel({ title, body, accent = color.line }: { title: string; body: string; accent?: string }) {
  return (
    <View style={[s.panel, { borderLeftColor: accent }]}>
      <Text style={type.title}>{title}</Text>
      <Text style={type.body}>{body}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.md, gap: space.md, width: '100%', maxWidth: 560, alignSelf: 'center' },
  panel: { backgroundColor: color.surface, borderLeftWidth: 5, borderRadius: radius.sm, padding: space.md, gap: space.xs },
});
