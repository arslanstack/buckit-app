import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../hooks/useTheme';
import { useAuthStore } from '../store/useAuthStore';
import { syncWishesWithServer } from '../lib/wishes';
import { InterTight_400Regular, InterTight_500Medium } from '@expo-google-fonts/inter-tight';
import { InstrumentSerif_400Regular_Italic } from '@expo-google-fonts/instrument-serif';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';

SplashScreen.preventAutoHideAsync();

const SYNC_INTERVAL_MS = 60_000; // 60 seconds

export default function RootLayout() {
  const theme = useTheme();
  const appState = useRef<AppStateStatus>(AppState.currentState);

  const [fontsLoaded, fontError] = useFonts({
    InterTight_400Regular,
    InterTight_500Medium,
    InstrumentSerif_400Regular_Italic,
    JetBrainsMono_500Medium,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  // Periodic sync: every 60 s while foregrounded and authenticated.
  // Only fires when there are unsynced wishes (sendAll = false).
  useEffect(() => {
    const runPeriodicSync = () => {
      const { isGuest, token } = useAuthStore.getState();
      if (!isGuest && token) {
        syncWishesWithServer(false);
      }
    };

    const intervalId = setInterval(runPeriodicSync, SYNC_INTERVAL_MS);

    // Also sync when the app returns to the foreground after being backgrounded.
    const sub = AppState.addEventListener('change', (nextState) => {
      if (appState.current !== 'active' && nextState === 'active') {
        runPeriodicSync();
      }
      appState.current = nextState;
    });

    return () => {
      clearInterval(intervalId);
      sub.remove();
    };
  }, []);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="search" options={{ presentation: 'modal' }} />
        <Stack.Screen name="auth/login" options={{ presentation: 'modal' }} />
        <Stack.Screen name="auth/register" options={{ presentation: 'modal' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
