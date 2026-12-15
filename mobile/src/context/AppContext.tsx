import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { cancelReminders, requestReminderPermission, scheduleReminders } from '../notifications';
import { deletePrivateFile, loadDocuments, loadReminderPreference, loadVehicle, saveDocuments, saveReminderPreference, saveVehicle } from '../storage';
import { EMPTY_VEHICLE, type VehicleDocument, type VehicleProfile } from '../types';

type AppContextValue = {
  loading: boolean;
  loadError: boolean;
  documents: VehicleDocument[];
  vehicle: VehicleProfile;
  remindersEnabled: boolean;
  saveDocument: (document: VehicleDocument) => Promise<void>;
  saveVehicleProfile: (vehicle: VehicleProfile) => Promise<void>;
  deleteDocument: (document: VehicleDocument) => Promise<void>;
  toggleReminders: (enabled: boolean) => Promise<boolean>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [documents, setDocuments] = useState<VehicleDocument[]>([]);
  const [vehicle, setVehicle] = useState<VehicleProfile>(EMPTY_VEHICLE);
  const [remindersEnabled, setRemindersEnabled] = useState(false);

  useEffect(() => {
    void Promise.all([loadVehicle(), loadDocuments(), loadReminderPreference()])
      .then(([storedVehicle, storedDocuments, reminders]) => {
        setVehicle(storedVehicle ?? EMPTY_VEHICLE);
        setDocuments(storedDocuments);
        setRemindersEnabled(reminders);
      })
      .catch((error: unknown) => {
        console.error('No se pudieron cargar los datos seguros.', error);
        setLoadError(true);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveDocument = useCallback(async (document: VehicleDocument) => {
    const next = [...documents, document];
    try {
      await saveDocuments(next);
      setDocuments(next);
    } catch (error) {
      await cancelReminders(document.reminderIds);
      await deletePrivateFile(document.fileUri);
      throw error;
    }
  }, [documents]);

  const saveVehicleProfile = useCallback(async (nextVehicle: VehicleProfile) => {
    await saveVehicle(nextVehicle);
    setVehicle(nextVehicle);
  }, []);

  const deleteDocument = useCallback(async (document: VehicleDocument) => {
    await cancelReminders(document.reminderIds);
    await deletePrivateFile(document.fileUri);
    const next = documents.filter(({ id }) => id !== document.id);
    await saveDocuments(next);
    setDocuments(next);
  }, [documents]);

  const toggleReminders = useCallback(async (enabled: boolean): Promise<boolean> => {
    if (enabled) {
      const permissionGranted = await requestReminderPermission();
      if (!permissionGranted) return false;
      const next = await Promise.all(documents.map(async (doc) => {
        await cancelReminders(doc.reminderIds);
        const reminderIds = await scheduleReminders({ ...doc, reminderIds: [] });
        return { ...doc, reminderIds };
      }));
      await saveDocuments(next);
      await saveReminderPreference(true);
      setDocuments(next);
      setRemindersEnabled(true);
      return true;
    }
    await Promise.all(documents.map((doc) => cancelReminders(doc.reminderIds)));
    const next = documents.map((doc) => ({ ...doc, reminderIds: [] }));
    await saveDocuments(next);
    await saveReminderPreference(false);
    setDocuments(next);
    setRemindersEnabled(false);
    return true;
  }, [documents]);

  const value = useMemo(() => ({ loading, loadError, documents, vehicle, remindersEnabled, saveDocument, saveVehicleProfile, deleteDocument, toggleReminders }), [loading, loadError, documents, vehicle, remindersEnabled, saveDocument, saveVehicleProfile, deleteDocument, toggleReminders]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppData(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useAppData debe usarse dentro de AppProvider.');
  return value;
}
