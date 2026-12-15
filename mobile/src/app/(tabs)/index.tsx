import { useRouter } from 'expo-router';
import { HomeScreen } from '../../screens/HomeScreen';
import { useAppData } from '../../context/AppContext';
import type { VehicleDocument } from '../../types';

export default function HomeRoute() {
  const router = useRouter();
  const { vehicle, documents } = useAppData();
  const viewDocument = (document: VehicleDocument) => router.push({ pathname: '/document/[documentId]', params: { documentId: document.id } });
  return <HomeScreen
    vehicle={vehicle}
    documents={documents}
    onConfigureVehicle={() => router.push('/vehicle-profile')}
    onAddDocument={() => router.push('/add-document')}
    onViewDocument={viewDocument}
    onNavigate={(tab) => router.push(tab === 'Documentos' ? '/documents' : tab === 'Avisos' ? '/reminders' : '/')}
  />;
}
