import type { DocumentStatus, VehicleDocument } from './types';

export function daysUntil(isoDate: string): number | null {
  if (!isoDate) return null;
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return null;
  const target = Date.UTC(year, month - 1, day);
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86_400_000);
}

export function documentStatus(document: VehicleDocument): DocumentStatus {
  const remaining = daysUntil(document.expiry);
  if (remaining === null) return 'Sin fecha';
  if (remaining < 0) return 'Vencido';
  return remaining <= 30 ? 'Por vencer' : 'Vigente';
}

export function formatDate(isoDate: string): string {
  if (!isoDate) return 'Sin fecha de vencimiento';
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(year, month - 1, day));
}

export function relativeDate(isoDate: string): string {
  const remaining = daysUntil(isoDate);
  if (remaining === null) return 'Sin vencimiento registrado';
  if (remaining < 0) return `Venció hace ${Math.abs(remaining)} días`;
  if (remaining === 0) return 'Vence hoy';
  if (remaining === 1) return 'Vence mañana';
  return `Vence en ${remaining} días`;
}

export function nextFirst(document: VehicleDocument): Date | null {
  if (!document.expiry) return null;
  const [year, month, day] = document.expiry.split('-').map(Number);
  return new Date(year, month - 1, day, 9, 0, 0, 0);
}
