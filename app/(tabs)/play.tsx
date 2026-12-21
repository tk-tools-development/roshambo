import { Panel, Screen } from '../../src/components/ui';
import { color } from '../../src/theme';

export default function Play() {
  return (
    <Screen>
      <Panel accent={color.rival} title="Sudden death" body="One round decides it." />
      <Panel accent={color.rival} title="Best of 3" body="First to two round wins." />
      <Panel accent={color.rival} title="Best of 5" body="First to three round wins." />
      <Panel accent={color.rival} title="Team battles" body="Teams face off." />
      <Panel title="Not playable yet" body="Matchmaking comes in stage 4." />
    </Screen>
  );
}
