import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from './supabase';

export type Profile = {
  id: string; username: string; elo: number; peak_elo: number;
  wins: number; losses: number; win_streak: number;
};
type Auth = { loading: boolean; signedIn: boolean; profile: Profile | null; error: string; refresh: () => void; recovering: boolean; endRecovery: () => void };

const Context = createContext<Auth>({ loading: true, signedIn: false, profile: null, error: '', refresh: () => {}, recovering: false, endRecovery: () => {} });
export const useAuth = () => useContext(Context);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const [result, setResult] = useState<{ id: string; profile: Profile | null; error: string }>();

  const [recovering, setRecovering] = useState(false);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      setUserId(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    let live = true;
    supabase.from('profiles').select('*').eq('id', userId).single().then(({ data, error }) => {
      if (live) setResult({ id: userId, profile: data, error: error ? 'Could not load your profile. Reload to try again.' : '' });
    });
    return () => { live = false; };
  }, [userId, version]);

  // Friends see you as online while the site is open.
  useEffect(() => {
    if (!userId) return;
    const beat = () => { supabase.rpc('heartbeat').then(); };
    beat();
    const timer = setInterval(beat, 30_000);
    return () => clearInterval(timer);
  }, [userId]);

  const current = userId && result?.id === userId ? result : undefined;
  return (
    <Context.Provider value={{
      loading: userId === undefined || (!!userId && !current),
      signedIn: !!userId, profile: current?.profile ?? null, error: current?.error ?? '', refresh, recovering, endRecovery: () => setRecovering(false),
    }}>
      {children}
    </Context.Provider>
  );
}
