import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Button } from '../../src/components/Button';
import { Match } from '../../src/components/Match';
import { Panel, Screen } from '../../src/components/ui';
import { useAuth } from '../../src/lib/auth';
import { supabase } from '../../src/lib/supabase';
import { color, font, space, type } from '../../src/theme';

export default function Play() {
  const { profile } = useAuth();
  const [matchId, setMatchId] = useState<string>();
  const [rounds, setRounds] = useState(3);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  // Rejoin an unfinished match after a reload.
  useEffect(() => setMatchId(undefined), [profile?.id]);
  useFocusEffect(useCallback(() => {
    if (!profile) return;
    supabase.from('matches').select('id').in('status', ['waiting', 'playing']).limit(1)
      .then(({ data }) => data?.[0] && setMatchId(data[0].id));
  }, [profile?.id]));

  async function start(open: boolean, join: string | null = null) {
    setBusy(true);
    const { data, error } = await supabase.rpc('start_match', { rounds, open_to_all: open, join_code: join });
    setBusy(false);
    setMessage(error?.message ?? '');
    if (data) setMatchId(data);
  }

  if (!profile) return <Screen><Panel title="Sign in to play" body="Use the Profile tab." /></Screen>;
  if (matchId) return <Screen><Match key={matchId} id={matchId} me={profile.id} onClose={() => setMatchId(undefined)} /></Screen>;
  return (
    <Screen>
      <Text style={type.hero}>Choose your fight</Text>
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        {[1, 3, 5].map((n) => (
          <Button key={n} label={n === 1 ? 'Sudden death' : `Best of ${n}`} tone={rounds === n ? color.gold : color.line} onPress={() => setRounds(n)} />
        ))}
      </View>
      <Button label="Quick match" disabled={busy} onPress={() => start(true)} />
      <Button label="Create private match" disabled={busy} onPress={() => start(false)} />
      <TextInput value={code} onChangeText={setCode} autoCapitalize="characters" placeholder="Friend’s code" placeholderTextColor={color.muted}
        style={{ color: color.text, backgroundColor: '#14122A', borderBottomWidth: 3, borderColor: color.you, padding: space.md, fontSize: 18, fontFamily: font.body }} />
      <Button label="Join with code" disabled={busy || !code.trim()} onPress={() => start(false, code)} />
      {!!message && <Text style={[type.body, { color: color.gold }]}>{message}</Text>}
      <Text style={type.body}>Every finished match changes your rating. Team battles aren’t built.</Text>
    </Screen>
  );
}
