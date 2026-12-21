import { useFocusEffect } from 'expo-router';
import { Panel, Screen } from '../../src/components/ui';
import { rankFor } from '../../src/domain/ranks';
import { useAuth } from '../../src/lib/auth';
import { color } from '../../src/theme';

export default function Home() {
  const { profile: p, refresh } = useAuth();
  useFocusEffect(refresh);
  return (
    <Screen>
      {p
        ? <Panel accent={color.you} title={`${p.username}, ${p.elo}`} body={`${rankFor(p.elo).name}. ${p.wins} wins, ${p.losses} losses.`} />
        : <Panel accent={color.you} title="Your record starts here" body="Sign in or create an account on the Profile tab." />}
    </Screen>
  );
}
