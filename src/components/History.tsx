import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text } from 'react-native';
import { supabase } from '../lib/supabase';
import { color, type } from '../theme';
import { Panel } from './ui';

type Game = { id: string; p1: string; p2: string; winner: string; elo_delta: number; p1_after: number; p2_after: number; p1_score: number; p2_score: number };

export function History({ me }: { me: string }) {
  const [games, setGames] = useState<Game[]>([]);
  const [passed, setPassed] = useState<number | null>(null);
  useFocusEffect(useCallback(() => {
    supabase.from('matches').select('*').not('elo_delta', 'is', null).or(`p1.eq.${me},p2.eq.${me}`)
      .order('updated_at', { ascending: false }).limit(10).then(({ data }) => setGames(data ?? []));
    supabase.from('challenges').select('match_id', { count: 'exact', head: true }).eq('player', me).then(({ count }) => setPassed(count));
  }, [me]));
  return (
    <>
      {passed !== null && <Text style={type.body}>Push-up challenges passed: {passed}</Text>}
      <Text style={type.title}>Recent matches</Text>
      {!games.length && <Text style={type.body}>No rated matches yet.</Text>}
      {games.map((g) => {
        const won = g.winner === me;
        const first = g.p1 === me;
        return <Panel key={g.id} accent={won ? color.you : color.rival}
          title={`${won ? 'Win' : 'Loss'} ${won ? '+' : '-'}${g.elo_delta}`}
          body={`Score ${first ? g.p1_score : g.p2_score} to ${first ? g.p2_score : g.p1_score}. Rating after: ${first ? g.p1_after : g.p2_after}.`} />;
      })}
    </>
  );
}
