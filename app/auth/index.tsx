import { useEffect } from 'react';
import { router } from 'expo-router';

export default function AuthIndexPage() {
  useEffect(() => {
    // Redirect to signin which is the Google Sign-In screen
    router.replace('/auth/signin');
  }, []);

  return null;
}
