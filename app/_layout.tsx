import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { color } from '../src/theme';

export default function Root() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }} />
    </>
  );
}
