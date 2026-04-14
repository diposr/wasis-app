import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useUserStore } from '../stores/userStore';
import { useDiaryStore } from '../stores/diaryStore';
import { colors } from '../lib/constants';

export default function Index() {
  const { isOnboarded, hasSession, isLoading, loadFromStorage, initAuth } = useUserStore();
  const loadDiary = useDiaryStore((s) => s.loadFromStorage);

  useEffect(() => {
    initAuth();
    loadFromStorage();
    loadDiary();
  }, []);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  // 1. Not logged in -> Show Auth
  if (!hasSession) {
    return <Redirect href="/(auth)/login" />;
  }

  // 2. Logged in, no profile -> Show Onboarding
  if (hasSession && !isOnboarded) {
    return <Redirect href="/(onboarding)/welcome" />;
  }

  // 3. Logged in WITH profile -> Show Home
  return <Redirect href="/(tabs)" />;
}
