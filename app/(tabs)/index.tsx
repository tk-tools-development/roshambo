import { Panel, Screen } from '../../src/components/ui';
import { color } from '../../src/theme';

export default function Home() {
  return (
    <Screen>
      <Panel accent={color.you} title="Your record starts here" body="Rating, rank and recent matches appear once accounts and ranked play are built." />
    </Screen>
  );
}
