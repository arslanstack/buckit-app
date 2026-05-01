import { Tabs } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';

export default function TabLayout() {
  const theme = useTheme();

  return (
    <Tabs 
      screenOptions={{ 
        headerShown: false,
        tabBarStyle: { display: 'none' },
        sceneStyle: { backgroundColor: theme.bg }
      }}
    >
      <Tabs.Screen name="main" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
