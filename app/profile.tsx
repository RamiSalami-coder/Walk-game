import { Page, Body, Label, Icon, home } from "../src/ui";
import { useSession } from "../src/session";
export default function Profile() {
  const wins = useSession((s) => s.wins);
  return (
    <Page title="Scout profile" back={home}>
      <Icon n="award" size={58} />
      <Label>FIELD RECORD</Label>
      <Body>{wins} completed expeditions</Body>
      <Body>
        {wins
          ? "First Find · unlocked"
          : "First Find · open your first treasure chest"}
      </Body>
      <Body>
        {wins >= 3
          ? "Trail Regular · unlocked"
          : "Trail Regular · complete three expeditions"}
      </Body>
    </Page>
  );
}
