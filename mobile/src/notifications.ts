import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { daysUntil } from './dates';
import type { VehicleDocument } from './types';

const CHANNEL_ID = 'document-expiry';

export async function requestReminderPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Vencimientos de documentos',
      importance: AndroidImportance.DEFAULT,
      vibrationPattern: [0, 180, 100, 180],
      lightColor: '#286B4A',
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function scheduleReminders(document: VehicleDocument): Promise<string[]> {
  if (!document.expiry) return [];
  const allowed = await requestReminderPermission();
  if (!allowed) return [];
  const remaining = daysUntil(document.expiry);
  if (remaining === null || remaining < 0) return [];
  const ids: string[] = [];
  for (const daysBefore of [30, 7, 1]) {
    if (remaining <= daysBefore) continue;
    const [year, month, day] = document.expiry.split('-').map(Number);
    const triggerDate = new Date(year, month - 1, day - daysBefore, 9, 0, 0, 0);
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `${document.type} por vencer`,
        body: `Vence ${daysBefore === 1 ? 'mañana' : `en ${daysBefore} días`}. Revisa tu documento.`,
        sound: 'default',
        data: { documentId: document.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
      },
    });
    ids.push(id);
  }
  return ids;
}

export async function cancelReminders(ids: string[]): Promise<void> {
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
}
