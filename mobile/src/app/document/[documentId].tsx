import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { DocumentDetail } from '../../components/DocumentDetail';
import { useAppData } from '../../context/AppContext';
import type { VehicleDocument } from '../../types';

export default function DocumentRoute() {
  const router = useRouter();
  const { documentId } = useLocalSearchParams<{ documentId: string }>();
  const { documents, deleteDocument } = useAppData();
  const document = documents.find((item) => item.id === documentId) ?? null;
  async function remove(target: VehicleDocument) {
    try { await deleteDocument(target); router.back(); }
    catch (error) { console.error('No se pudo eliminar el documento.', error); Alert.alert('No se pudo eliminar', 'El archivo permanece en este dispositivo. Inténtalo de nuevo.'); }
  }
  return <DocumentDetail document={document} onClose={() => router.back()} onDelete={remove} />;
}
