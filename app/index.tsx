import { Redirect } from 'expo-router';
import { useAuthStore } from '../store/useAuthStore';

export default function Index() {
  const onboarded = useAuthStore((state) => state.onboarded);

  if (!onboarded) {
    return <Redirect href="/onboarding" />;
  }
  
  return <Redirect href="/(tabs)/main" />;
}
