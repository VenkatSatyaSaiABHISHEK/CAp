import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import 'react-native-reanimated';
import { AuthProvider } from '@/src/hooks/useAuth';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen 
            name="index" 
            options={{ animationEnabled: false }}
          />
          <Stack.Screen 
            name="auth" 
            options={{ animationEnabled: false }}
          />
          <Stack.Screen 
            name="dashboard" 
            options={{ animationEnabled: false }}
          />
          <Stack.Screen 
            name="onboarding" 
            options={{ animationEnabled: false }}
          />
          <Stack.Screen 
            name="notifications" 
            options={{ animationEnabled: true }}
          />
          <Stack.Screen 
            name="plant-detail" 
            options={{ animationEnabled: true }}
          />
          <Stack.Screen 
            name="insights" 
            options={{ animationEnabled: true }}
          />
          <Stack.Screen 
            name="settings" 
            options={{ animationEnabled: true }}
          />
          <Stack.Screen 
            name="thingspeak-setup" 
            options={{ animationEnabled: false }}
          />
          <Stack.Screen 
            name="entry" 
            options={{ animationEnabled: false }}
          />
          <Stack.Screen 
            name="guest-setup" 
            options={{ animationEnabled: false }}
          />
          <Stack.Screen 
            name="atmospheric" 
            options={{ animationEnabled: false }}
          />
        </Stack>
        <StatusBar style="light" />
        <Toast />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

