import { useRouter } from 'expo-router';
import { AddDocumentScreen } from '../screens/AddDocumentScreen';
import { useAppData } from '../context/AppContext';

export default function AddDocumentRoute() {
  const router = useRouter();
  const { remindersEnabled, saveDocument } = useAppData();
  return <AddDocumentScreen remindersEnabled={remindersEnabled} onClose={() => router.back()} onSave={saveDocument} />;
}
