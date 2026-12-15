import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppProvider, useAppData } from '../context/AppContext';

function RootStack() {
  const { loading, loadError } = useAppData();
  if (loading) return <SafeAreaView style={styles.state} edges={['top', 'left', 'right']}><ActivityIndicator color="#236849" /><Text style={styles.stateText}>Abriendo tu guantera segura…</Text></SafeAreaView>;
  if (loadError) return <SafeAreaView style={styles.state} edges={['top', 'left', 'right']}><Text style={styles.errorTitle}>No se pudieron abrir tus documentos</Text><Text style={styles.stateText}>Reinicia la app e inténtalo de nuevo. Los archivos locales no se han modificado.</Text></SafeAreaView>;
  return <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
    <StatusBar style="dark" />
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F7F8F6' } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="add-document" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="vehicle-profile" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="document/[documentId]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
    </Stack>
  </SafeAreaView>;
}

export default function RootLayout() {
  return <SafeAreaProvider><AppProvider><RootStack /></AppProvider></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F7F8F6' },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 26, backgroundColor: '#F7F8F6' },
  stateText: { color: '#7C857C', textAlign: 'center', fontSize: 11, lineHeight: 16 },
  errorTitle: { color: '#373F37', fontSize: 14, fontWeight: '800', textAlign: 'center' },
});
