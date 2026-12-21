import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import type { CSSProperties } from 'react';
import { Button } from '../../src/components/Button';
import { RankBadge, tint } from '../../src/components/Rank';
import { Panel, Screen } from '../../src/components/ui';
import { rankFor } from '../../src/domain/ranks';
import { useAuth } from '../../src/lib/auth';
import { supabase } from '../../src/lib/supabase';
import { color, space, type } from '../../src/theme';

type Entry = { id: string; username: string; elo: number; wins: number; losses: number };

export default function Leaderboard() {
  const me = useAuth().profile?.id;
  const [friendsOnly, setFriendsOnly] = useState(false);
  const [rows, setRows] = useState<Entry[]>();
  const [position, setPosition] = useState<number>();
  const [error, setError] = useState('');

  useFocusEffect(useCallback(() => {
    if (!me) return;
    let live = true;
    (async () => {
      setRows(undefined);
      let query = supabase.from('profiles').select('id,username,elo,wins,losses').order('elo', { ascending: false }).limit(50);
      if (friendsOnly) {
        const f = await supabase.from('friendships').select('requester,addressee').eq('accepted', true);
        query = query.in('id', [me, ...(f.data ?? []).map((l) => (l.requester === me ? l.addressee : l.requester))]);
      } else query = query.or('wins.gt.0,losses.gt.0');
      const list = await query;
      const mine = await supabase.from('profiles').select('elo,wins,losses').eq('id', me).single();
      let place: number | undefined;
      if (mine.data && mine.data.wins + mine.data.losses > 0) {
        const above = await supabase.from('profiles').select('id', { count: 'exact', head: true }).gt('elo', mine.data.elo).or('wins.gt.0,losses.gt.0');
        if (above.count !== null) place = above.count + 1;
      }
      if (!live) return;
      setError(list.error ? 'Could not load the leaderboard.' : '');
      setRows(list.data ?? []); setPosition(place);
    })();
    return () => { live = false; };
  }, [me, friendsOnly]));

  if (!me) return <Screen><Panel title="Sign in to see rankings" body="Use the Profile tab." /></Screen>;
  return (
    <Screen>
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        <Button label="Global" tone={friendsOnly ? color.line : color.gold} onPress={() => setFriendsOnly(false)} />
        <Button label="Friends" tone={friendsOnly ? color.gold : color.line} onPress={() => setFriendsOnly(true)} />
      </View>
      <Text style={type.body}>{position ? `Your global position: ${position}` : 'Finish a match to get a global position.'}</Text>
      {!!error && <Text style={type.body}>{error}</Text>}
      {!rows ? <Text style={type.body}>Loading…</Text> : !rows.length && !error ? <Text style={type.body}>Nobody is ranked yet.</Text> : null}
      {rows?.map((p, i) => (
        <div key={p.id} className="lb" style={{ '--c': [color.gold, '#CFD8E6', '#D08A52'][i] ?? (p.id === me ? color.you : '#4a456a'), animationDelay: `${i * 50}ms` } as CSSProperties}>
          <span className="pos">{i + 1}</span>
          <div className="who"><b>{p.username}</b><small>{p.wins} wins, {p.losses} losses</small></div>
          <RankBadge name={rankFor(p.elo).name} size={34} /><span className="pts" style={{ color: tint[rankFor(p.elo).name] }}>{p.elo}</span>
        </div>
      ))}
    </Screen>
  );
}
