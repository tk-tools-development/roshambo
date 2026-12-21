import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Challenge } from './Challenge';
import { supabase } from '../lib/supabase';
import { color, radius, space, type } from '../theme';

type Row = {
  id: string; code: string; best_of: number; p1: string; p2: string | null; p1_score: number; p2_score: number;
  round: number; last_p1: Move | null; last_p2: Move | null; winner: string | null; elo_delta: number | null;
  status: 'waiting' | 'playing' | 'done' | 'cancelled';
};
type Move = 'rock' | 'paper' | 'scissors';
const icon = { rock: '✊', paper: '✋', scissors: '✌️' } as const;

export function Button({ label, onPress, tone = color.you, disabled = false }:
  { label: string; onPress: () => void; tone?: string; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={[s.button, { borderColor: tone }, disabled && { opacity: 0.35 }]}>
      <Text style={[type.title, { fontSize: 18 }]}>{label}</Text>
    </Pressable>
  );
}

export function Match({ id, me, onClose }: { id: string; me: string; onClose: () => void }) {
  const [m, setM] = useState<Row>();
  const [picked, setPicked] = useState<{ round: number; move: Move }>();
  const [message, setMessage] = useState('');
  const pop = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let live = true;
    const load = async () => {
      const { data } = await supabase.from('matches').select('*').eq('id', id).single();
      if (!live || !data) return;
      setM(data);
      const mine = await supabase.from('moves').select('round,move').eq('match_id', id).eq('round', data.round).maybeSingle();
      if (live && mine.data) setPicked(mine.data);
    };
    const channel = supabase.channel(`match-${id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'matches', filter: `id=eq.${id}` }, load)
      .subscribe(load);
    const backup = setInterval(load, 4000);
    return () => { live = false; clearInterval(backup); supabase.removeChannel(channel); };
  }, [id]);

  useEffect(() => {
    pop.setValue(0.4);
    Animated.spring(pop, { toValue: 1, friction: 4, useNativeDriver: false }).start();
  }, [m?.round, pop]);

  if (!m) return <Text style={type.body}>Loading match…</Text>;
  const first = m.p1 === me;
  const score = first ? [m.p1_score, m.p2_score] : [m.p2_score, m.p1_score];
  const last = first ? [m.last_p1, m.last_p2] : [m.last_p2, m.last_p1];
  const waitingOnThem = picked?.round === m.round;

  async function call(name: 'play_move' | 'end_match', args: object) {
    const { error } = await supabase.rpc(name, { target: id, ...args });
    setMessage(error?.message ?? '');
    return !error;
  }
  async function play(move: Move) {
    setPicked({ round: m!.round, move });
    if (!(await call('play_move', { choice: move }))) setPicked(undefined);
  }

  if (m.status === 'waiting') return (
    <View style={s.gap}>
      <Text style={type.title}>Waiting for an opponent</Text>
      <Text style={type.hero}>{m.code}</Text>
      <Text style={type.body}>Share this code. Quick match only finds you for 2 minutes, so cancel and retry after that.</Text>
      <Button label="Cancel" tone={color.rival} onPress={async () => { if (await call('end_match', {})) onClose(); }} />
    </View>
  );

  return (
    <View style={s.gap}>
      <Text style={type.hero}>{score[0]} : {score[1]}</Text>
      {last[0] && last[1] && (
        <Animated.Text style={[s.reveal, { transform: [{ scale: pop }] }]}>{icon[last[0]]}  vs  {icon[last[1]]}</Animated.Text>
      )}
      {m.status === 'playing' ? (
        <>
          <Text style={type.title}>{waitingOnThem ? 'Locked in. Waiting for them.' : `Round ${m.round}: choose`}</Text>
          <View style={s.row}>
            {(Object.keys(icon) as Move[]).map((mv) => (
              <Button key={mv} label={`${icon[mv]} ${mv}`} disabled={waitingOnThem} onPress={() => play(mv)} />
            ))}
          </View>
          {waitingOnThem && <Button label="Claim win (after 60s)" tone={color.gold} onPress={() => call('end_match', { claim: true })} />}
          <Button label="Forfeit" tone={color.rival} onPress={() => call('end_match', {})} />
        </>
      ) : (
        <>
          <Text style={type.title}>{m.winner === me ? 'You won' : m.winner ? 'You lost' : 'Match cancelled'}</Text>
          {m.elo_delta !== null && <Text style={type.body}>Rating {m.winner === me ? '+' : '-'}{m.elo_delta}</Text>}
          {m.elo_delta !== null && m.winner !== me && <Challenge matchId={id} />}
          <Button label="Done" onPress={onClose} />
        </>
      )}
      {!!message && <Text style={[type.body, { color: color.gold }]}>{message}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  gap: { gap: space.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  button: { flexGrow: 1, borderWidth: 2, borderRadius: radius.sm, padding: space.md, alignItems: 'center', backgroundColor: color.surface },
  reveal: { fontSize: 48, textAlign: 'center', color: color.text },
});
