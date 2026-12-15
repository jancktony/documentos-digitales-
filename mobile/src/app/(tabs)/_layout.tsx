import { Tabs } from 'expo-router';
import { Text } from 'react-native';

const icons: Record<string, string> = { index: '⌂', documents: '▤', reminders: '◷' };
const titles: Record<string, string> = { index: 'Inicio', documents: 'Documentos', reminders: 'Avisos' };

export default function TabLayout() {
  return <Tabs screenOptions={({ route }) => ({
    headerShown: false,
    tabBarActiveTintColor: '#236849',
    tabBarInactiveTintColor: '#969D95',
    tabBarStyle: { height: 67, paddingTop: 6, paddingBottom: 5, borderTopColor: '#E8EBE6', backgroundColor: '#FFFFFF' },
    tabBarLabelStyle: { fontSize: 9, fontWeight: '600' },
    tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20, lineHeight: 23 }}>{icons[route.name] ?? '•'}</Text>,
    tabBarAccessibilityLabel: titles[route.name] ?? route.name,
  })}>
    <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
    <Tabs.Screen name="documents" options={{ title: 'Documentos' }} />
    <Tabs.Screen name="reminders" options={{ title: 'Avisos' }} />
  </Tabs>;
}
