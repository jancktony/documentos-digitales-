export type DocumentType =
  | 'SOAT'
  | 'Licencia de conducción'
  | 'Tarjeta de propiedad'
  | 'Revisión técnico-mecánica'
  | 'Otro';

export type VehicleProfile = {
  plate: string;
  ownerName: string;
  ownerId: string;
  make: string;
  line: string;
  modelYear: string;
  color: string;
  service: string;
  engineNumber: string;
  chassisNumber: string;
};

export type VehicleDocument = {
  id: string;
  type: DocumentType;
  issuer: string;
  expiry: string;
  fileUri: string;
  fileName: string;
  mimeType: string;
  reminderIds: string[];
  createdAt: number;
};

export type DocumentStatus = 'Vigente' | 'Por vencer' | 'Vencido' | 'Sin fecha';

export const EMPTY_VEHICLE: VehicleProfile = {
  plate: '', ownerName: '', ownerId: '', make: '', line: '', modelYear: '',
  color: '', service: '', engineNumber: '', chassisNumber: '',
};

export const DOCUMENT_TYPES: DocumentType[] = [
  'SOAT', 'Licencia de conducción', 'Tarjeta de propiedad',
  'Revisión técnico-mecánica', 'Otro',
];
