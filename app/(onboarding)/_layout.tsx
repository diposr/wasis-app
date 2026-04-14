import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="welcome" />
      <Stack.Screen name="about-you" />
      <Stack.Screen name="goal" />
      <Stack.Screen name="preferences" />
      <Stack.Screen name="result" />
    </Stack>
  );
}
