import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { start, step } from '../domain/pushups';
import { supabase } from '../lib/supabase';
import { color, space, type } from '../theme';
import { Button } from './Match';

const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
// Loaded in the browser only when needed, outside the app bundle.
const load = (url: string) => new Function('u', 'return import(u)')(url) as Promise<any>;

export function Challenge({ matchId }: { matchId: string }) {
  const [target, setTarget] = useState(10);
  const [running, setRunning] = useState(false);
  const [state, setState] = useState(start);
  const [status, setStatus] = useState('');
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!running) return;
    let live = true, frame = 0, stream: MediaStream | undefined, pose: any;
    const close = () => { live = false; cancelAnimationFrame(frame); stream?.getTracks().forEach((t) => t.stop()); pose?.close(); pose = undefined; };
    (async () => {
      setStatus('Starting camera…');
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      const el = video.current;
      if (!live || !el) return close();
      el.srcObject = stream;
      await el.play();
      const vision = await load(`${CDN}/vision_bundle.mjs`);
      const files = await vision.FilesetResolver.forVisionTasks(`${CDN}/wasm`);
      pose = await vision.PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL }, runningMode: 'VIDEO' });
      if (!live) return close();
      setStatus('Camera is on.');
      let current = start;
      const tick = () => {
        if (!live) return;
        current = step(current, pose.detectForVideo(el, performance.now()).landmarks[0], el.videoWidth / el.videoHeight);
        setState(current);
        if (current.reps >= target) return finish(current.reps);
        frame = requestAnimationFrame(tick);
      };
      tick();
    })().catch(() => fail());

    function fail() {
      close();
      if (!video.current) return;
      setRunning(false);
      setStatus('The camera or pose detector didn’t work. No penalty. You can try again.');
    }
    async function finish(reps: number) {
      close();
      setRunning(false);
      setStatus('Saving…');
      const { error } = await supabase.rpc('pass_challenge', { target: matchId, count: target });
      setStatus(error ? 'You did it, but it couldn’t be saved.' : `Challenge passed: ${reps} push-ups.`);
    }
    return close;
  }, [running, target, matchId]);

  return (
    <View style={{ gap: space.sm }}>
      <Text style={type.title}>Push-up challenge (optional)</Text>
      {!running && (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
            {([['Easy', 5], ['Normal', 10], ['Hard', 15], ['Extreme', 20]] as const).map(([label, n]) => (
              <Button key={n} label={`${label} ${n}`} tone={target === n ? color.gold : color.line} onPress={() => setTarget(n)} />
            ))}
          </View>
          <Text style={type.body}>Your video stays on this device and isn’t recorded. Stop any time if something hurts.</Text>
          <Button label="Turn on camera" onPress={() => { setState(start); setRunning(true); }} />
        </>
      )}
      {running && (
        <>
          <video ref={video} muted playsInline style={{ width: '100%', borderRadius: 12, transform: 'scaleX(-1)' }} />
          <Text style={type.hero}>{state.reps} / {target}</Text>
          <Text style={type.body}>{state.hint}</Text>
          <Button label="Stop" tone={color.rival} onPress={() => { setRunning(false); setStatus('Stopped. No penalty.'); }} />
        </>
      )}
      {!!status && <Text style={[type.body, { color: color.gold }]}>{status}</Text>}
    </View>
  );
}
