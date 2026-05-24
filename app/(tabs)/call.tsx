import { useRouter } from 'expo-router';
import { useEffect } from 'react';

/**
 * Virtual hero slot — never rendered. The custom TabBar intercepts the
 * Call press and routes to /voice. If a user lands here via deep link,
 * we redirect.
 */
export default function CallStub(): null {
  const router = useRouter();
  useEffect(() => {
    router.replace('/voice');
  }, [router]);
  return null;
}
