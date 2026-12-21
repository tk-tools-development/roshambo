import { Panel, Screen } from '../../src/components/ui';
import { rankFor } from '../../src/domain/ranks';
import { useAuth } from '../../src/lib/auth';
import { color } from '../../src/theme';

export default function Home() {
  const { profile: p } = useAuth();
  return (
    <Screen>
      {p
        ? <Panel accent={color.you} title={`${p.username}, ${p.elo}`} body={`${rankFor(p.elo).name}. Ranked matches are not built yet.`} />
        : <Panel accent={color.you} title="Your record starts here" body="Sign in or create an account on the Profile tab." />}
    </Screen>
  );
}
