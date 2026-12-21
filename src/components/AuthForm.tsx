import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { supabase } from '../lib/supabase';
import { color, radius, space, type } from '../theme';

export function AuthForm() {
  const [creating, setCreating] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(): Promise<string> {
    if (!creating) {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      return error?.message ?? '';
    }
    const name = username.trim();
    if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) return 'Usernames are 3 to 20 letters, numbers or underscores.';
    const check = await supabase.rpc('username_available', { name });
    if (check.error) return 'Could not check that username. Try again.';
    if (!check.data) return 'That username is taken.';
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(), password,
      options: { data: { username: name }, emailRedirectTo: window.location?.href },
    });
    if (error) return error.message;
    return data.session ? '' : 'Check your email for a confirmation link.';
  }

  async function press() {
    setBusy(true);
    setMessage('');
    try { setMessage(await submit()); }
    catch { setMessage('Could not reach the server. Check your connection.'); }
    finally { setBusy(false); }
  }

  const field = { style: s.input, placeholderTextColor: color.muted, autoCapitalize: 'none', autoCorrect: false } as const;
  return (
    <View style={s.form}>
      <Text style={type.title}>{creating ? 'Create your account' : 'Sign in'}</Text>
      {creating && <TextInput {...field} placeholder="Username" value={username} onChangeText={setUsername} />}
      <TextInput {...field} placeholder="Email" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput {...field} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} onSubmitEditing={press} />
      {!!message && <Text style={[type.body, { color: color.gold }]}>{message}</Text>}
      <Pressable accessibilityRole="button" disabled={busy} onPress={press} style={[s.button, busy && { opacity: 0.5 }]}>
        <Text style={s.buttonText}>{busy ? 'Working…' : creating ? 'Create account' : 'Sign in'}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => { setCreating(!creating); setMessage(''); }}>
        <Text style={[type.body, { color: color.you }]}>{creating ? 'I already have an account' : 'Create an account'}</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  form: { gap: space.md },
  input: { backgroundColor: color.surface, borderColor: color.line, borderWidth: 1, borderRadius: radius.sm, padding: space.md, color: color.text, fontSize: 16 },
  button: { backgroundColor: color.you, borderRadius: radius.sm, padding: space.md, alignItems: 'center' },
  buttonText: { color: color.bg, fontWeight: '800', fontSize: 16 },
});
