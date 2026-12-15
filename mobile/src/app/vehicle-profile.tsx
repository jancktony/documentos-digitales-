import { useRouter } from 'expo-router';
import { VehicleProfileScreen } from '../screens/VehicleProfileScreen';
import { useAppData } from '../context/AppContext';

export default function VehicleProfileRoute() {
  const router = useRouter();
  const { vehicle, saveVehicleProfile } = useAppData();
  return <VehicleProfileScreen initial={vehicle} onClose={() => router.back()} onSave={saveVehicleProfile} />;
}
