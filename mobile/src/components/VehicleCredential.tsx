import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDate } from '../dates';
import type { VehicleDocument, VehicleProfile } from '../types';

type Props = {
  vehicle: VehicleProfile;
  document?: VehicleDocument;
  onConfigure: () => void;
  onViewOriginal: () => void;
};

export function VehicleCredential({ vehicle, document, onConfigure, onViewOriginal }: Props) {
  const [back, setBack] = useState(false);
  const plate = vehicle.plate.trim().toUpperCase();
  const ready = Boolean(plate || vehicle.ownerName || vehicle.make || document?.fileUri);
  const originalImage = document?.mimeType.startsWith('image/') ? document.fileUri : null;

  return (
    <View>
      <Pressable accessibilityRole="button" accessibilityLabel={back ? 'Mostrar frente de tarjeta' : 'Mostrar reverso de tarjeta'} onPress={() => setBack((value) => !value)} style={({ pressed }) => [styles.card, back && styles.cardBack, pressed && styles.pressed]}>
        <View style={styles.topline}>
          <Text style={styles.country}>COLOMBIA <Text style={styles.countryDivider}>·</Text> GUANTERA DIGITAL</Text>
          <View style={styles.cardSeal}><Text style={styles.sealMark}>✳</Text></View>
        </View>
        {!back ? <>
          <Text style={styles.cardTitle}>TARJETA DE PROPIEDAD</Text>
          <Text style={styles.cardSubtitle}>Copia digital personal</Text>
          <View style={styles.frontBody}>
            {originalImage ? <Image source={{ uri: originalImage }} style={styles.docImage} resizeMode="cover" /> : <View style={styles.vehicleGlyph}><Text style={styles.glyphText}>▰</Text></View>}
            <View style={styles.vehicleSummary}>
              <Text style={styles.fieldCaption}>PLACA</Text>
              <Text style={styles.plate}>{plate || 'AGREGA PLACA'}</Text>
              <Text numberOfLines={1} style={styles.vehicleName}>{[vehicle.make, vehicle.line].filter(Boolean).join(' ') || 'Marca y línea'}</Text>
              <Text style={styles.vehicleModel}>{vehicle.modelYear || 'Modelo'}{vehicle.color ? ` · ${vehicle.color}` : ''}</Text>
            </View>
          </View>
          <View style={styles.bottomline}><Text style={styles.cardHint}>{ready ? 'Toca para ver el reverso' : 'Añade tus datos y el archivo original'}</Text><Text style={styles.flipMark}>↻</Text></View>
        </> : <>
          <Text style={styles.cardTitle}>DATOS DEL VEHÍCULO</Text>
          <Text style={styles.cardSubtitle}>Información ingresada desde el documento</Text>
          <View style={styles.backFields}>
            <Field label="PROPIETARIO" value={vehicle.ownerName} />
            <Field label="IDENTIFICACIÓN" value={vehicle.ownerId} />
            <Field label="SERVICIO" value={vehicle.service} />
            <Field label="MOTOR" value={vehicle.engineNumber} />
            <Field label="CHASIS" value={vehicle.chassisNumber} />
            <Field label="ARCHIVO ORIGINAL" value={document ? `${document.fileName} · ${formatDate(document.expiry)}` : 'No adjuntado'} />
          </View>
          <View style={styles.bottomline}><Text style={styles.cardHint}>Copia personal; consulta el documento oficial</Text><Text style={styles.flipMark}>↻</Text></View>
        </>}
      </Pressable>
      <View style={styles.cardActions}>
        <Pressable onPress={onConfigure} style={styles.secondaryAction}><Text style={styles.secondaryText}>{ready ? 'Editar datos' : 'Completar tarjeta'}</Text></Pressable>
        {document ? <Pressable onPress={onViewOriginal} style={styles.primaryAction}><Text style={styles.primaryText}>Ver documento original <Text>↗</Text></Text></Pressable> : <Pressable onPress={onViewOriginal} style={styles.primaryAction}><Text style={styles.primaryText}>Adjuntar documento <Text>+</Text></Text></Pressable>}
      </View>
      <Text style={styles.disclaimer}>Esta ficha es una copia personal y no reemplaza la licencia de tránsito oficial.</Text>
    </View>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return <View style={styles.field}><Text style={styles.fieldCaption}>{label}</Text><Text numberOfLines={1} style={styles.fieldValue}>{value || '—'}</Text></View>;
}

const styles = StyleSheet.create({
  card: { minHeight: 226, borderRadius: 18, padding: 18, backgroundColor: '#205E42', overflow: 'hidden', borderWidth: 1, borderColor: '#37775A' },
  cardBack: { backgroundColor: '#234E3D' },
  pressed: { opacity: 0.94 },
  topline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  country: { color: '#D8E9DE', fontSize: 9, fontWeight: '800', letterSpacing: 1.1 },
  countryDivider: { color: '#9BBBA7' },
  cardSeal: { width: 25, height: 25, borderRadius: 9, backgroundColor: '#FFFFFF1B', alignItems: 'center', justifyContent: 'center' },
  sealMark: { color: '#DDEBE0', fontSize: 15 },
  cardTitle: { marginTop: 14, color: '#FFFFFF', fontSize: 11, fontWeight: '800', letterSpacing: 1.05 },
  cardSubtitle: { marginTop: 4, color: '#C8DCCF', fontSize: 9 },
  frontBody: { flex: 1, minHeight: 102, flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 5 },
  docImage: { width: 63, height: 78, borderRadius: 8, borderWidth: 1, borderColor: '#FFFFFF55', backgroundColor: '#FFFFFF20' },
  vehicleGlyph: { width: 63, height: 78, borderRadius: 8, backgroundColor: '#FFFFFF14', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#FFFFFF2A' },
  glyphText: { fontSize: 32, color: '#FFFFFFA0' },
  vehicleSummary: { flex: 1, minWidth: 0 },
  fieldCaption: { color: '#C2D9CA', fontSize: 8, fontWeight: '700', letterSpacing: 1 },
  plate: { alignSelf: 'flex-start', marginTop: 5, marginBottom: 5, paddingHorizontal: 11, paddingVertical: 5, borderRadius: 5, overflow: 'hidden', backgroundColor: '#F8F8F2', color: '#28342B', fontSize: 14, letterSpacing: 1.3, fontWeight: '800' },
  vehicleName: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  vehicleModel: { color: '#C4D9CB', fontSize: 9, marginTop: 4 },
  bottomline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopColor: '#FFFFFF2C', borderTopWidth: 1, paddingTop: 9 },
  cardHint: { color: '#C9DCCF', fontSize: 8 },
  flipMark: { color: '#FFFFFFD9', fontSize: 14 },
  backFields: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 10, alignContent: 'center', paddingVertical: 12 },
  field: { width: '47%' },
  fieldValue: { color: '#FFFFFF', fontSize: 10, fontWeight: '600', marginTop: 3 },
  cardActions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  secondaryAction: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 39, borderWidth: 1, borderColor: '#DDE6DE', borderRadius: 8, backgroundColor: '#FFFFFF' },
  secondaryText: { color: '#45614E', fontWeight: '700', fontSize: 10 },
  primaryAction: { flex: 1.45, alignItems: 'center', justifyContent: 'center', minHeight: 39, borderRadius: 8, backgroundColor: '#236849' },
  primaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 10 },
  disclaimer: { marginTop: 9, color: '#858C84', fontSize: 9, lineHeight: 14 },
});
