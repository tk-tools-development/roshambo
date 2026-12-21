import { router, useFocusEffect } from 'expo-router';
import { Text } from 'react-native';
import { Button } from '../../src/components/Button';
import { Count } from '../../src/components/Count';
import { RankBadge } from '../../src/components/Rank';
import { Screen, Stat } from '../../src/components/ui';
import { rankFor } from '../../src/domain/ranks';
import { useAuth } from '../../src/lib/auth';
import { color, type } from '../../src/theme';

export default function Home() {
  const { profile: p, refresh } = useAuth();
  useFocusEffect(refresh);
  if (!p) return (
    <Screen>
      <div className="hero" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
        <h1 className="tagline">Rock. Paper.<br />Scissors.<br /><span style={{ color: color.rival }}>Ranked.</span></h1>
        <Text style={type.body}>Climb the ladder. Lose, and you owe push-ups.</Text>
      </div>
      <Button label="Sign in to fight" onPress={() => router.push('/profile')} />
    </Screen>
  );
  const rank = rankFor(p.elo).name;
  return (
    <Screen>
      <div className="hero">
        <RankBadge name={rank} size={132} />
        <div>
          <small>{p.username}</small>
          <div className="elo"><Count to={p.elo} /></div>
          <div className="rankname">{rank}</div>
        </div>
      </div>
      <div className="stats">
        <Stat value={p.wins} label="Wins" /><Stat value={p.losses} label="Losses" /><Stat value={p.win_streak} label="Streak" />
      </div>
      <Button label="Fight" onPress={() => router.push('/play')} />
    </Screen>
  );
}
