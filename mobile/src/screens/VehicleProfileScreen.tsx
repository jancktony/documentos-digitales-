import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { VehicleProfile } from '../types';

type Props = { initial: VehicleProfile; onClose: () => void; onSave: (vehicle: VehicleProfile) => Promise<void> };
const fields: { key: keyof VehicleProfile; label: string; placeholder: string; keyboard?: 'default' | 'numeric' }[] = [
  { key: 'plate', label: 'Placa', placeholder: 'Ingresa la placa del documento' },
  { key: 'make', label: 'Marca', placeholder: 'Como aparece en la licencia' },
  { key: 'line', label: 'Línea', placeholder: 'Línea del vehículo' },
  { key: 'modelYear', label: 'Modelo', placeholder: 'Año', keyboard: 'numeric' },
  { key: 'color', label: 'Color', placeholder: 'Color registrado' },
  { key: 'service', label: 'Servicio', placeholder: 'Particular, público u otro' },
  { key: 'ownerName', label: 'Propietario', placeholder: 'Nombre como aparece en el documento' },
  { key: 'ownerId', label: 'Identificación del propietario', placeholder: 'Número tal como aparece en la tarjeta', keyboard: 'numeric' },
  { key: 'engineNumber', label: 'Número de motor', placeholder: 'Opcional' },
  { key: 'chassisNumber', label: 'Número de chasis', placeholder: 'Opcional' },
];

export function VehicleProfileScreen({ initial, onClose, onSave }: Props) {
  const [vehicle, setVehicle] = useState<VehicleProfile>(initial);
  const [saving, setSaving] = useState(false);
  async function save() {
    setSaving(true);
    try { await onSave({ ...vehicle, plate: vehicle.plate.trim().toUpperCase() }); onClose(); }
    catch (error) { console.error('No se pudo guardar la ficha del vehículo.', error); Alert.alert('No se pudo guardar', 'Inténtalo nuevamente.'); }
    finally { setSaving(false); }
  }
  return <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.heading}><View><Text style={styles.eyebrow}>TARJETA DE PROPIEDAD</Text><Text style={styles.title}>Datos reales del vehículo</Text></View><Pressable accessibilityLabel="Cerrar" onPress={onClose} style={styles.close}><Text style={styles.closeText}>×</Text></Pressable></View>
      <Text style={styles.explainer}>Transcribe los campos de tu licencia de tránsito. Se guardan de forma cifrada en el dispositivo.</Text>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>{fields.map((field) => <View key={field.key} style={styles.field}>
        <Text style={styles.label}>{field.label}</Text>
        <TextInput value={vehicle[field.key]} onChangeText={(value) => setVehicle((current) => ({ ...current, [field.key]: value }))} placeholder={field.placeholder} placeholderTextColor="#A1A79F" keyboardType={field.keyboard || 'default'} autoCapitalize={field.key === 'plate' || field.key === 'engineNumber' || field.key === 'chassisNumber' ? 'characters' : 'words'} style={styles.input} />
      </View>)}
        <View style={styles.note}><Text style={styles.noteMark}>i</Text><Text style={styles.noteText}>Esta ficha es una referencia personal. No la expide ni certifica el RUNT o una autoridad de tránsito.</Text></View>
        <Pressable accessibilityRole="button" disabled={saving} onPress={save} style={[styles.save, saving && styles.disabled]}><Text style={styles.saveText}>{saving ? 'Guardando…' : 'Guardar datos'}</Text></Pressable>
      </ScrollView>
    </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8F9F7' },
  heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22, paddingTop: 20, paddingBottom: 10 },
  eyebrow: { color: '#8A9189', fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginBottom: 5 },
  title: { color: '#222822', fontSize: 19, fontWeight: '800' },
  close: { width: 31, height: 31, borderRadius: 16, backgroundColor: '#ECEFEB', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#667066', fontSize: 22, lineHeight: 24 },
  explainer: { paddingHorizontal: 22, color: '#858D84', fontSize: 10, lineHeight: 15, paddingBottom: 6 },
  form: { paddingHorizontal: 22, paddingBottom: 35 },
  field: { marginTop: 9 },
  label: { color: '#4D564D', fontSize: 10, fontWeight: '700', marginBottom: 6 },
  input: { minHeight: 43, borderWidth: 1, borderColor: '#E4E8E2', borderRadius: 8, paddingHorizontal: 11, backgroundColor: '#FFFFFF', color: '#333A33', fontSize: 12 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 7, padding: 10, marginTop: 17, backgroundColor: '#EFF3EF', borderRadius: 8 },
  noteMark: { borderWidth: 1, borderColor: '#9CA39B', borderRadius: 9, width: 16, height: 16, textAlign: 'center', color: '#7E877D', fontSize: 10, overflow: 'hidden' },
  noteText: { flex: 1, color: '#858D84', fontSize: 9, lineHeight: 13 },
  save: { height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 8, marginTop: 13, backgroundColor: '#236849' },
  disabled: { opacity: 0.6 },
  saveText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
});
