import { useEffect } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/src/hooks/useAuth';
import { isGuestMode, clearGuestSessionOnRestart } from '@/src/services/guestModeService';
import { SplashScreen } from '@/src/screens/SplashScreen';

export default function RootScreen() {
  const { user, isLoading, isFirstLogin } = useAuth();

  useEffect(() => {
    // Wait for auth state to load
    if (!isLoading) {
      (async () => {
        // Check if in guest mode and clear session on restart
        const guestMode = await isGuestMode();
        if (guestMode) {
          await clearGuestSessionOnRestart();
        }

        if (user) {
          // User is logged in
          if (isFirstLogin) {
            // First time login - go to ThingSpeak setup
            router.replace('/thingspeak-setup');
          } else {
            // Returning user - go to dashboard
            router.replace('/dashboard');
          }
        } else {
          // User not logged in - show entry screen with dual paths
          router.replace('/entry');
        }
      })();
    }
  }, [user, isLoading, isFirstLogin]);

  // Show splash screen while loading
  return <SplashScreen />;
}
