import { Redirect } from "expo-router";
import { useProfileStore } from "../store/useProfileStore";

export default function Index() {
  const profile = useProfileStore((s) => s.profile);
  const complete = Boolean(profile && profile.name.trim().length > 0);

  // First launch (no business name yet) → onboard via profile screen.
  if (!complete) {
    return <Redirect href="/settings/profile?onboarding=1" />;
  }
  return <Redirect href="/(tabs)/dashboard" />;
}
