import { useState } from 'react';
import { Text, TextInput } from 'react-native';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { color, font, type } from '../theme';
import { Button } from './Button';

export function Recovery() {
  const { recovering, endRecovery } = useAuth();
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  if (!recovering) return null;
  async function save() {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setMessage(error.message); else endRecovery();
  }
  return (
    <div className="overlay"><div className="panel" style={{ '--c': color.gold } as React.CSSProperties}>
      <Text style={type.title}>Choose a new password</Text>
      <TextInput secureTextEntry value={password} onChangeText={setPassword} placeholder="New password" placeholderTextColor={color.muted}
        style={{ color: color.text, fontFamily: font.body, fontSize: 18, padding: 14, backgroundColor: '#14122A', borderBottomWidth: 3, borderColor: color.you }} />
      {!!message && <Text style={[type.body, { color: color.gold }]}>{message}</Text>}
      <Button label="Save password" disabled={password.length < 6} onPress={save} />
    </div></div>
  );
}
