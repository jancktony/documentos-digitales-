import * as SecureStore from 'expo-secure-store';
import { Directory, File, Paths } from 'expo-file-system';
import type { VehicleDocument, VehicleProfile } from './types';

const DOCUMENT_IDS_KEY = 'vehicle.document-ids.v1';
const VEHICLE_KEY = 'vehicle.profile.v1';
const REMINDERS_KEY = 'vehicle.reminders-enabled.v1';
const DOCUMENT_PREFIX = 'vehicle.document.v1.';
const FILE_DIRECTORY = new Directory(Paths.document, 'vehicle-documents');

export async function loadVehicle(): Promise<VehicleProfile | null> {
  const raw = await SecureStore.getItemAsync(VEHICLE_KEY);
  return raw ? JSON.parse(raw) as VehicleProfile : null;
}

export async function saveVehicle(vehicle: VehicleProfile): Promise<void> {
  await SecureStore.setItemAsync(VEHICLE_KEY, JSON.stringify(vehicle));
}

export async function loadReminderPreference(): Promise<boolean> {
  return (await SecureStore.getItemAsync(REMINDERS_KEY)) === 'true';
}

export async function saveReminderPreference(enabled: boolean): Promise<void> {
  await SecureStore.setItemAsync(REMINDERS_KEY, String(enabled));
}

export async function loadDocuments(): Promise<VehicleDocument[]> {
  const rawIds = await SecureStore.getItemAsync(DOCUMENT_IDS_KEY);
  const ids = rawIds ? JSON.parse(rawIds) as string[] : [];
  const documents = await Promise.all(ids.map(async (id) => {
    const raw = await SecureStore.getItemAsync(`${DOCUMENT_PREFIX}${id}`);
    return raw ? JSON.parse(raw) as VehicleDocument : null;
  }));
  return documents.filter((doc): doc is VehicleDocument => doc !== null);
}

export async function saveDocuments(documents: VehicleDocument[]): Promise<void> {
  const previousIdsRaw = await SecureStore.getItemAsync(DOCUMENT_IDS_KEY);
  const previousIds = previousIdsRaw ? JSON.parse(previousIdsRaw) as string[] : [];
  const nextIds = documents.map(({ id }) => id);
  for (const id of previousIds) {
    if (!nextIds.includes(id)) await SecureStore.deleteItemAsync(`${DOCUMENT_PREFIX}${id}`);
  }
  for (const document of documents) {
    await SecureStore.setItemAsync(`${DOCUMENT_PREFIX}${document.id}`, JSON.stringify(document));
  }
  await SecureStore.setItemAsync(DOCUMENT_IDS_KEY, JSON.stringify(nextIds));
}

export async function copyDocumentIntoPrivateStorage(sourceUri: string, documentId: string, fileName: string): Promise<string> {
  if (!FILE_DIRECTORY.exists) FILE_DIRECTORY.create({ intermediates: true, idempotent: true });
  const safeName = fileName.replace(/[^\w.-]+/g, '_').slice(-100) || 'documento';
  const source = new File(sourceUri);
  const destination = new File(FILE_DIRECTORY, `${documentId}-${safeName}`);
  await source.copy(destination);
  return destination.uri;
}

export async function deletePrivateFile(uri: string): Promise<void> {
  const file = new File(uri);
  if (file.exists) await file.delete();
}
