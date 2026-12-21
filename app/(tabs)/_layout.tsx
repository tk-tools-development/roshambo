import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { color } from '../../src/theme';

const tabs = [
  ['index', 'Home', 'home'], ['play', 'Play', 'flash'], ['friends', 'Friends', 'people'],
  ['leaderboard', 'Leaderboard', 'trophy'], ['profile', 'Profile', 'person'],
] as const;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerStyle: { backgroundColor: color.bg }, headerTintColor: color.text, headerShadowVisible: false,
      tabBarStyle: { backgroundColor: color.surface, borderTopColor: color.line },
      tabBarActiveTintColor: color.you, tabBarInactiveTintColor: color.muted,
    }}>
      {tabs.map(([name, title, icon]) => (
        <Tabs.Screen key={name} name={name} options={{ title,
          tabBarIcon: ({ color: c, size }) => <Ionicons name={icon} color={c as string} size={size} /> }} />
      ))}
    </Tabs>
  );
}
