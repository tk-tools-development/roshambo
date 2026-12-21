import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Button } from '../../src/components/Button';
import { Panel, Screen } from '../../src/components/ui';
import { rankFor } from '../../src/domain/ranks';
import { useAuth } from '../../src/lib/auth';
import { supabase } from '../../src/lib/supabase';
import { color, radius, space, type } from '../../src/theme';

type Player = { id: string; username: string; elo: number; wins: number; losses: number; last_seen: string | null };
type Link = { requester: string; addressee: string; accepted: boolean };
type Game = { id: string; code: string; best_of: number; p1: string; p2: string | null; invited: string | null; winner: string | null; status: string; created_at: string };

export default function Friends() {
  const me = useAuth().profile?.id;
  const [links, setLinks] = useState<Link[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    if (!me) return;
    const [f, g] = await Promise.all([
      supabase.from('friendships').select('*'),
      supabase.from('matches').select('*').in('status', ['waiting', 'done']).order('created_at', { ascending: false }),
    ]);
    if (f.error || g.error) return setMessage('Could not load friends.');
    const ids = f.data.map((l: Link) => (l.requester === me ? l.addressee : l.requester));
    const p = await supabase.from('profiles').select('*').in('id', ids);
    setLinks(f.data); setGames(g.data); setPlayers(p.data ?? []);
  }, [me]);

  useFocusEffect(useCallback(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [load]));

  async function call(fn: string, args: object) {
    const { error } = await supabase.rpc(fn, args);
    setMessage(error?.message ?? '');
    await load();
    return !error;
  }

  if (!me) return <Screen><Panel title="Sign in to add friends" body="Use the Profile tab." /></Screen>;
  return (
    <Screen>
      <TextInput value={name} onChangeText={setName} autoCapitalize="none" autoCorrect={false} placeholder="Exact username" placeholderTextColor={color.muted}
        style={{ color: color.text, backgroundColor: color.surface, borderRadius: radius.sm, padding: space.md, fontSize: 16 }} />
      <Button label="Send friend request" disabled={!name.trim()} onPress={async () => { if (await call('send_request', { name })) setName(''); }} />
      {!!message && <Text style={[type.body, { color: color.gold }]}>{message}</Text>}
      {!links.length && <Text style={type.body}>No friends yet. Add one by username.</Text>}
      {links.map((l) => {
        const id = l.requester === me ? l.addressee : l.requester;
        const p = players.find((x) => x.id === id);
        if (!p) return null;
        const online = !!p.last_seen && Date.now() - Date.parse(p.last_seen) < 90_000;
        const done = games.filter((g) => g.status === 'done' && (g.p1 === id || g.p2 === id));
        const won = done.filter((g) => g.winner === me).length;
        const invite = games.find((g) => g.status === 'waiting' && g.p1 === id && g.invited === me && Date.now() - Date.parse(g.created_at) < 600_000);
        return (
          <View key={id} style={{ gap: space.sm }}>
            {l.accepted ? (
              <>
                <Panel accent={online ? color.you : color.line} title={<><span className={`dot${online ? ' on' : ''}`} />{p.username}</>}
                  body={`${online ? 'Online. ' : 'Offline. '}${p.elo} ${rankFor(p.elo).name}. ${p.wins} wins, ${p.losses} losses. Against you: ${done.length - won} wins, ${won} losses.`} />
                {invite && (
                  <View style={{ flexDirection: 'row', gap: space.sm }}>
                    <Button label={`Accept best of ${invite.best_of}`} tone={color.gold}
                      onPress={async () => { if (await call('start_match', { rounds: invite.best_of, open_to_all: false, join_code: invite.code })) router.push('/play'); }} />
                    <Button label="Decline" tone={color.rival} onPress={() => call('decline_invite', { target: invite.id })} />
                  </View>
                )}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
                  {[1, 3, 5].map((n) => (
                    <Button key={n} label={`Invite: best of ${n}`} onPress={async () => { if (await call('invite_friend', { friend: id, rounds: n })) router.push('/play'); }} />
                  ))}
                  <Button label="Remove" tone={color.rival} onPress={() => call('answer_friend', { other: id, accept: false })} />
                </View>
              </>
            ) : (
              <>
                <Panel title={p.username} body={l.addressee === me ? 'Wants to be friends.' : 'Request sent.'} />
                <View style={{ flexDirection: 'row', gap: space.sm }}>
                  {l.addressee === me && <Button label="Accept" onPress={() => call('answer_friend', { other: id, accept: true })} />}
                  <Button label={l.addressee === me ? 'Decline' : 'Cancel request'} tone={color.rival} onPress={() => call('answer_friend', { other: id, accept: false })} />
                </View>
              </>
            )}
          </View>
        );
      })}
    </Screen>
  );
}
