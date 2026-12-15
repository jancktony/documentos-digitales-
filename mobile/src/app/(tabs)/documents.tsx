import { useRouter } from 'expo-router';
import { DocumentsScreen } from '../../screens/DocumentsScreen';
import { useAppData } from '../../context/AppContext';
import type { VehicleDocument } from '../../types';

export default function DocumentsRoute() {
  const router = useRouter();
  const { documents } = useAppData();
  const viewDocument = (document: VehicleDocument) => router.push({ pathname: '/document/[documentId]', params: { documentId: document.id } });
  return <DocumentsScreen documents={documents} onAdd={() => router.push('/add-document')} onView={viewDocument} />;
}
