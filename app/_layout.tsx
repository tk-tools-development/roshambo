import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Recovery } from '../src/components/Recovery';
import { AuthProvider } from '../src/lib/auth';
import { isMuted, setMuted } from '../src/lib/sfx';

function SoundToggle() {
  const [off, setOff] = useState(false);
  useEffect(() => setOff(isMuted()), []);
  return (
    <button className="mute" aria-label={off ? 'Turn sound on' : 'Turn sound off'} onClick={() => { setMuted(!off); setOff(!off); }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M4 9v6h4l5 4V5L8 9z" />{off ? <path d="M17 9l5 6M22 9l-5 6" /> : <path d="M17 8c2 2 2 6 0 8M20 5c4 4 4 10 0 14" />}
      </svg>
    </button>
  );
}

export default function Root() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }} />
      <SoundToggle />
      <Recovery />
    </AuthProvider>
  );
}
