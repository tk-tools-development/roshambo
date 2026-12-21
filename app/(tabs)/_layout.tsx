import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { color, font } from '../../src/theme';

const tabs = [
  ['index', 'Home', 'home'], ['play', 'Play', 'flash'], ['friends', 'Friends', 'people'],
  ['leaderboard', 'Ranks', 'trophy'], ['profile', 'Profile', 'person'],
] as const;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      sceneStyle: { backgroundColor: 'transparent' },
      headerTitle: () => <span className="logo">ROSHAMBO</span>, headerTitleAlign: 'left',
      headerStyle: { backgroundColor: 'rgba(10,9,18,.55)' }, headerShadowVisible: false,
      tabBarStyle: { backgroundColor: 'rgba(14,12,28,.9)', borderTopWidth: 0, height: 64, paddingBottom: 8 },
      tabBarLabelStyle: { fontFamily: font.label, fontWeight: '700', fontSize: 14, letterSpacing: 1.5, textTransform: 'uppercase' },
      tabBarActiveTintColor: color.you, tabBarInactiveTintColor: '#6F6A93',
    }}>
      {tabs.map(([name, title, icon]) => (
        <Tabs.Screen key={name} name={name} options={{ title,
          tabBarIcon: ({ color: c, size }) => <Ionicons name={icon} color={c as string} size={size + 2} /> }} />
      ))}
    </Tabs>
  );
}
