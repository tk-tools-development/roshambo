export type Point = { x: number; y: number; visibility?: number };
export type RepState = { reps: number; down: boolean; ready: boolean; hint: string };
export const start: RepState = { reps: 0, down: false, ready: false, hint: 'Get into a push-up position, side on to the camera.' };

function angle(a: Point, b: Point, c: Point) {
  const d = Math.abs(Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x)) * 180 / Math.PI;
  return d > 180 ? 360 - d : d;
}

/** A rep is: arms straight, then bent, then straight again, with the body close to level. */
export function step(s: RepState, body: Point[] | undefined, aspect: number): RepState {
  const lost = (hint: string) => ({ ...s, down: false, ready: false, hint });
  if (!body) return lost('I can’t see you. Check the lighting and step back.');
  // Shoulder, elbow, wrist, hip for each side; use the side seen best.
  const seen = (ids: number[]) => Math.min(...ids.map((i) => body[i]?.visibility ?? 0));
  const left = [11, 13, 15, 23], right = [12, 14, 16, 24];
  const side = seen(left) >= seen(right) ? left : right;
  if (seen(side) < 0.5) return lost('Keep your shoulder, elbow, hand and hip in view.');
  const [sh, el, wr, hip] = side.map((i) => ({ x: body[i].x * aspect, y: body[i].y }));
  if (Math.abs(sh.y - hip.y) > Math.abs(sh.x - hip.x) * 0.7) return lost('Get your body level, side on to the camera.');
  const bend = angle(sh, el, wr);
  if (bend > 150) return { reps: s.reps + (s.down ? 1 : 0), down: false, ready: true, hint: 'Lower down.' };
  if (bend < 100 && s.ready) return { ...s, down: true, hint: 'Good. Push up.' };
  return { ...s, hint: s.down ? 'Push all the way up.' : s.ready ? 'Go lower.' : 'Straighten your arms to begin.' };
}
