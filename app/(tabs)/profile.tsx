import { useFocusEffect } from 'expo-router';
import { Text } from 'react-native';
import { AuthForm } from '../../src/components/AuthForm';
import { Button } from '../../src/components/Button';
import { Count } from '../../src/components/Count';
import { History } from '../../src/components/History';
import { RankBadge } from '../../src/components/Rank';
import { Screen, Stat } from '../../src/components/ui';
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
          <div className="hero">
            <RankBadge name={rankFor(p.elo).name} size={110} />
            <div><small>{p.username}</small><div className="elo"><Count to={p.elo} /></div><div className="rankname">{rankFor(p.elo).name}</div></div>
          </div>
          <div className="stats">
            <Stat value={p.peak_elo} label="Peak" /><Stat value={p.wins} label="Wins" /><Stat value={p.losses} label="Losses" />
            <Stat value={`${played ? Math.round((p.wins / played) * 100) : 0}%`} label="Win rate" /><Stat value={p.win_streak} label="Streak" />
          </div>
          <History me={p.id} />
        </>
      ) : <Text style={type.body}>{error}</Text>}
      <Button label="Sign out" tone={color.rival} onPress={() => supabase.auth.signOut()} />
    </Screen>
  );
}
