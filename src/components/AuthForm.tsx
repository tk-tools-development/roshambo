import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { supabase } from '../lib/supabase';
import { color, font, space, type } from '../theme';
import { Button } from './Button';

export function AuthForm() {
  const [creating, setCreating] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const here = () => window.location.origin + window.location.pathname;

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
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { username: name }, emailRedirectTo: here() } });
    if (error) return error.message;
    return data.session ? '' : 'Check your email for a confirmation link.';
  }
  async function run(job: () => Promise<string>) {
    setBusy(true); setMessage('');
    try { setMessage(await job()); } catch { setMessage('Could not reach the server. Check your connection.'); } finally { setBusy(false); }
  }
  async function forgot() {
    if (!email.trim()) return 'Type your email above first.';
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: here() });
    return error?.message ?? 'If that email has an account, a reset link is on its way.';
  }

  const field = { style: s.input, placeholderTextColor: color.muted, autoCapitalize: 'none', autoCorrect: false } as const;
  return (
    <View style={s.form}>
      <Text style={type.hero}>{creating ? 'Join' : 'Sign in'}</Text>
      {creating && <TextInput {...field} placeholder="Username" value={username} onChangeText={setUsername} />}
      <TextInput {...field} placeholder="Email" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput {...field} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} onSubmitEditing={() => run(submit)} />
      {!!message && <Text style={[type.body, { color: color.gold }]}>{message}</Text>}
      <Button label={busy ? 'Working…' : creating ? 'Create account' : 'Sign in'} disabled={busy} onPress={() => run(submit)} />
      <Pressable accessibilityRole="button" onPress={() => { setCreating(!creating); setMessage(''); }}>
        <Text style={[type.body, { color: color.you }]}>{creating ? 'I already have an account' : 'Create an account'}</Text>
      </Pressable>
      {!creating && <Pressable accessibilityRole="button" onPress={() => run(forgot)}><Text style={type.body}>Forgot password?</Text></Pressable>}
    </View>
  );
}

const s = StyleSheet.create({
  form: { gap: space.md },
  input: { backgroundColor: '#14122A', borderBottomWidth: 3, borderColor: color.you, padding: space.md, color: color.text, fontSize: 18, fontFamily: font.body },
});
