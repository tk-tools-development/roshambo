// Sound effects are synthesized in the browser, so there are no audio files to load.
let ctx: AudioContext | undefined;
let muted = false;
try { muted = localStorage.getItem('muted') === '1'; } catch {}

export const isMuted = () => muted;
export function setMuted(v: boolean) {
  muted = v;
  try { localStorage.setItem('muted', v ? '1' : '0'); } catch {}
}
function audio() {
  if (typeof window === 'undefined' || muted) return undefined;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq: number, dur: number, o: { type?: OscillatorType; gain?: number; to?: number; at?: number } = {}) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + (o.at ?? 0), osc = a.createOscillator(), g = a.createGain();
  osc.type = o.type ?? 'square';
  osc.frequency.setValueAtTime(freq, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(o.gain ?? 0.06, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination); osc.start(t); osc.stop(t + dur);
}
function noise(dur: number, gain: number, at = 0) {
  const a = audio(); if (!a) return;
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource(), g = a.createGain();
  src.buffer = buf; g.gain.value = gain; src.connect(g).connect(a.destination); src.start(a.currentTime + at);
}
export const sfx = {
  click: () => tone(660, 0.06, { type: 'triangle', to: 990 }),
  lock: () => { tone(180, 0.18, { type: 'sawtooth', to: 70, gain: 0.09 }); tone(900, 0.05, { at: 0.02 }); },
  clash: () => { noise(0.35, 0.25); tone(110, 0.4, { type: 'sawtooth', to: 40, gain: 0.14 }); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, { type: 'square', at: i * 0.09 })),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, { type: 'sawtooth', at: i * 0.12, gain: 0.05 })),
  point: () => tone(880, 0.12, { type: 'triangle', to: 1320 }),
  draw: () => tone(300, 0.2, { type: 'triangle' }),
};
