import { Panel, Screen } from '../../src/components/ui';
import { ranks } from '../../src/domain/ranks';
import { color } from '../../src/theme';

export default function Leaderboard() {
  return (
    <Screen>
      {[...ranks].reverse().map((r) => (
        <Panel key={r.name} accent={color.gold} title={r.name} body={r.min ? `${r.min} rating and up` : 'Under 1100 rating'} />
      ))}
    </Screen>
  );
}
