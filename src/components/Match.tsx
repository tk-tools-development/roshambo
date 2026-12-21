import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Text } from 'react-native';
import { useAuth } from '../lib/auth';
import { sfx } from '../lib/sfx';
import { supabase } from '../lib/supabase';
import { color, type } from '../theme';
import { Button } from './Button';
import { Challenge } from './Challenge';
import { Count } from './Count';
import { Glyph } from './Glyphs';

export { Button } from './Button';
export type Move = 'rock' | 'paper' | 'scissors';
type Row = {
  id: string; code: string; best_of: number; p1: string; p2: string | null; p1_score: number; p2_score: number;
  round: number; last_p1: Move | null; last_p2: Move | null; winner: string | null; elo_delta: number | null;
  status: 'waiting' | 'playing' | 'done' | 'cancelled';
};
const MOVES: Move[] = ['rock', 'paper', 'scissors'];
const beats: Record<Move, Move> = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
const verdictText = { win: 'Win', lose: 'Lose', draw: 'Draw' } as const;

function Pips({ need, have, tone }: { need: number; have: number; tone: string }) {
  return <div className="pips" style={{ '--c': tone } as CSSProperties}>{Array.from({ length: need }, (_, i) => <span key={i} className={`pip${i < have ? ' on' : ''}`} />)}</div>;
}

function Confetti() {
  const bits = useMemo(() => Array.from({ length: 48 }, () => ({
    '--l': `${Math.random() * 100}%`, '--x': `${Math.random() * 160 - 80}px`, '--r': `${Math.random() * 900 - 450}deg`,
    '--h': Math.floor(Math.random() * 360), '--d': `${Math.random() * 0.8}s`,
  }) as CSSProperties), []);
  return <div className="confetti">{bits.map((b, i) => <i key={i} style={b} />)}</div>;
}

export function Match({ id, me, onClose }: { id: string; me: string; onClose: () => void }) {
  const myName = useAuth().profile?.username ?? 'You';
  const [m, setM] = useState<Row>();
  const [rival, setRival] = useState('Opponent');
  const [picked, setPicked] = useState<{ round: number; move: Move }>();
  const [message, setMessage] = useState('');
  const [reveal, setReveal] = useState(false);
  const [shake, setShake] = useState(false);
  const seenRound = useRef<number | undefined>(undefined);
  const sounded = useRef(false);
  const rivalId = useRef<string | undefined>(undefined);

  useEffect(() => {
    let live = true;
    const load = async () => {
      const { data } = await supabase.from('matches').select('*').eq('id', id).single();
      if (!live || !data) return;
      setM(data);
      const other = data.p1 === me ? data.p2 : data.p1;
      if (other && other !== rivalId.current) {
        rivalId.current = other;
        const p = await supabase.from('profiles').select('username').eq('id', other).single();
        if (live && p.data) setRival(p.data.username);
      }
      const mine = await supabase.from('moves').select('round,move').eq('match_id', id).eq('round', data.round).maybeSingle();
      if (live && mine.data) setPicked(mine.data);
    };
    const channel = supabase.channel(`match-${id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'matches', filter: `id=eq.${id}` }, load)
      .subscribe(load);
    const backup = setInterval(load, 4000);
    return () => { live = false; clearInterval(backup); supabase.removeChannel(channel); };
  }, [id, me]);

  const first = m?.p1 === me;
  const last = m ? (first ? [m.last_p1, m.last_p2] : [m.last_p2, m.last_p1]) : [null, null];
  const outcome = last[0] && last[1] ? (last[0] === last[1] ? 'draw' : beats[last[0]] === last[1] ? 'win' : 'lose') : undefined;

  // A new round result plays the clash. The first load just shows the board.
  useEffect(() => {
    if (!m) return;
    const previous = seenRound.current;
    seenRound.current = m.round;
    if (previous === undefined || m.round <= previous || !outcome) return;
    setReveal(true); sfx.clash();
    const timers = [
      setTimeout(() => setShake(true), 520), setTimeout(() => setShake(false), 900),
      setTimeout(() => (outcome === 'win' ? sfx.point() : outcome === 'lose' ? sfx.lose() : sfx.draw()), 700),
      setTimeout(() => setReveal(false), 2300),
    ];
    return () => timers.forEach(clearTimeout);
  }, [m?.round]);

  const finished = m?.status === 'done' && !reveal;
  useEffect(() => {
    if (!finished || sounded.current) return;
    sounded.current = true;
    (m!.winner === me ? sfx.win : sfx.lose)();
  }, [finished]);

  if (!m) return <Text style={type.body}>Loading match…</Text>;
  const score = first ? [m.p1_score, m.p2_score] : [m.p2_score, m.p1_score];
  const need = Math.floor(m.best_of / 2) + 1;
  const waitingOnThem = picked?.round === m.round;

  async function call(name: 'play_move' | 'end_match', args: object) {
    const { error } = await supabase.rpc(name, { target: id, ...args });
    setMessage(error?.message ?? '');
    return !error;
  }
  async function play(move: Move) {
    sfx.lock();
    setPicked({ round: m!.round, move });
    if (!(await call('play_move', { choice: move }))) setPicked(undefined);
  }

  if (m.status === 'waiting') return (
    <div className="result">
      <Text style={type.title}>Waiting for an opponent</Text>
      <div className="radar"><i /><i /><i /></div>
      <div className="code">{m.code}</div>
      <Text style={type.body}>Share this code. Quick match only finds you for 2 minutes, so cancel and retry after that.</Text>
      <Button label="Cancel" tone={color.rival} onPress={async () => { if (await call('end_match', {})) onClose(); }} />
    </div>
  );

  if (finished) {
    const won = m.winner === me;
    return (
      <div className={`result ${won ? 'won' : 'lost'}`}>
        {won && <Confetti />}
        <h1>{won ? 'Victory' : m.winner ? 'Defeat' : 'Cancelled'}</h1>
        {m.elo_delta !== null && <p className="delta" style={{ color: won ? color.you : color.rival }}><Count to={m.elo_delta} prefix={won ? '+' : '−'} /> rating</p>}
        {m.elo_delta !== null && !won && <Challenge matchId={id} />}
        <Button label="Done" onPress={onClose} />
      </div>
    );
  }

  return (
    <div className={shake ? 'shake' : ''}>
      <div className="vs">
        <div className="side" style={{ '--c': color.you } as CSSProperties}><b>{myName}</b><span className="score">{score[0]}</span><Pips need={need} have={score[0]} tone={color.you} /></div>
        <div className="mid"><small>Round</small><strong>{m.round}</strong></div>
        <div className="side them" style={{ '--c': color.rival } as CSSProperties}><b>{rival}</b><span className="score">{score[1]}</span><Pips need={need} have={score[1]} tone={color.rival} /></div>
      </div>
      {reveal && last[0] && last[1] && outcome ? (
        <div className="arena">
          <div className="fighter l"><Glyph move={last[0]} /></div>
          <div className="fighter r"><Glyph move={last[1]} /></div>
          <div className="flash" />
          <div className={`verdict ${outcome}`}>{verdictText[outcome]}</div>
        </div>
      ) : (
        <>
          <Text style={type.title}>{waitingOnThem ? 'Locked in. Waiting for them…' : 'Choose your move'}</Text>
          <div className="moves">
            {MOVES.map((mv) => (
              <button key={mv} disabled={waitingOnThem} onClick={() => play(mv)}
                className={`move${waitingOnThem ? (picked?.move === mv ? ' locked' : ' dim') : ''}`}>
                <Glyph move={mv} />{mv}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {waitingOnThem && <Button label="Claim win (after 60s)" tone={color.gold} onPress={() => call('end_match', { claim: true })} />}
            <Button label="Forfeit" tone={color.rival} onPress={() => call('end_match', {})} />
          </div>
        </>
      )}
      {!!message && <Text style={[type.body, { color: color.gold }]}>{message}</Text>}
    </div>
  );
}
