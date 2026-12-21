import { useFocusEffect } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { AuthForm } from '../../src/components/AuthForm';
import { History } from '../../src/components/History';
import { Panel, Screen } from '../../src/components/ui';
import { rankFor } from '../../src/domain/ranks';
import { useAuth } from '../../src/lib/auth';
import { supabase } from '../../src/lib/supabase';
import { color, type } from '../../src/theme';

export default function Profile() {
  const { loading, signedIn, profile: p, error, refresh } = useAuth();
  useFocusEffect(refresh);
  if (loading) return <Screen><Text style={type.body}>Loading…</Text></Screen>;
  if (!signedIn) return <Screen><AuthForm /></Screen>;
  const played = p ? p.wins + p.losses : 0;
  return (
    <Screen>
      {p ? (
        <>
          <Text style={type.title}>{p.username}</Text>
          <Text style={type.hero}>{p.elo}</Text>
          <Panel accent={color.gold} title={rankFor(p.elo).name} body={`Peak rating ${p.peak_elo}`} />
          <Panel title={`${p.wins} wins, ${p.losses} losses`} body={`Win rate ${played ? Math.round((p.wins / played) * 100) : 0}%. Streak ${p.win_streak}.`} />
          <History me={p.id} />
        </>
      ) : <Text style={type.body}>{error}</Text>}
      <Pressable accessibilityRole="button" onPress={() => supabase.auth.signOut()}>
        <Text style={[type.body, { color: color.rival }]}>Sign out</Text>
      </Pressable>
    </Screen>
  );
}
