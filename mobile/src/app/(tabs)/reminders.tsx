import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { RemindersScreen } from '../../screens/RemindersScreen';
import { useAppData } from '../../context/AppContext';
import type { VehicleDocument } from '../../types';

export default function RemindersRoute() {
  const router = useRouter();
  const { documents, remindersEnabled, toggleReminders } = useAppData();
  const viewDocument = (document: VehicleDocument) => router.push({ pathname: '/document/[documentId]', params: { documentId: document.id } });
  async function onToggle(enabled: boolean) {
    try {
      const success = await toggleReminders(enabled);
      if (!success) Alert.alert('Notificaciones desactivadas', 'Permite las notificaciones en los ajustes del teléfono para programar avisos.');
    } catch (error) {
      console.error('No se pudieron actualizar los recordatorios.', error);
      Alert.alert('No se pudieron actualizar', 'Revisa los permisos de notificación e inténtalo otra vez.');
    }
  }
  return <RemindersScreen documents={documents} enabled={remindersEnabled} onToggle={(enabled) => { void onToggle(enabled); }} onView={viewDocument} />;
}
