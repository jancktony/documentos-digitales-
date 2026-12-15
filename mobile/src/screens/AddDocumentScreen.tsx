import { useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type AlertButton } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { DOCUMENT_TYPES, type DocumentType, type VehicleDocument } from '../types';
import { copyDocumentIntoPrivateStorage } from '../storage';
import { scheduleReminders } from '../notifications';

type Attachment = { uri: string; name: string; mimeType: string; size?: number | null };
type Props = { remindersEnabled: boolean; onClose: () => void; onSave: (document: VehicleDocument) => Promise<void> };

export function AddDocumentScreen({ remindersEnabled, onClose, onSave }: Props) {
  const [type, setType] = useState<DocumentType | ''>('');
  const [issuer, setIssuer] = useState('');
  const [expiry, setExpiry] = useState('');
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [iosDateVisible, setIosDateVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  async function chooseFile() {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: true, multiple: false });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (asset.size && asset.size > 20 * 1024 * 1024) { Alert.alert('Archivo muy grande', 'El tamaño máximo permitido es 20 MB.'); return; }
      setAttachment({ uri: asset.uri, name: asset.name, mimeType: asset.mimeType || 'application/octet-stream', size: asset.size });
    } catch (error) {
      console.error('No se pudo abrir el selector de archivos.', error);
      Alert.alert('No se pudo abrir', 'Intenta seleccionar una foto o PDF desde tu dispositivo.');
    }
  }

  async function choosePhoto() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 0.9 });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > 20 * 1024 * 1024) { Alert.alert('Foto muy pesada', 'El tamaño máximo permitido es 20 MB.'); return; }
      setAttachment({ uri: asset.uri, name: asset.fileName || `documento-${Date.now()}.jpg`, mimeType: asset.mimeType || 'image/jpeg', size: asset.fileSize });
    } catch (error) {
      console.error('No se pudo abrir la galería.', error);
      Alert.alert('No se pudo abrir', 'Intenta de nuevo o usa la opción de archivo.');
    }
  }

  async function takePhoto() {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) { Alert.alert('Permiso de cámara', 'Permite el acceso a la cámara para fotografiar tu documento.'); return; }
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 0.9 });
      if (result.canceled) return;
      const asset = result.assets[0];
      setAttachment({ uri: asset.uri, name: asset.fileName || `documento-${Date.now()}.jpg`, mimeType: asset.mimeType || 'image/jpeg', size: asset.fileSize });
    } catch (error) {
      console.error('No se pudo abrir la cámara.', error);
      Alert.alert('No se pudo abrir', 'Revisa el permiso de cámara e inténtalo nuevamente.');
    }
  }

  async function submit() {
    if (!type) { Alert.alert('Selecciona el tipo', 'Indica qué documento vas a guardar.'); return; }
    if (!attachment) { Alert.alert('Adjunta el documento real', 'Puedes fotografiarlo o elegir una foto o PDF de tu dispositivo.'); return; }
    if (expiry && !/^\d{4}-\d{2}-\d{2}$/.test(expiry)) { Alert.alert('Fecha no válida', 'Escribe la fecha con formato AAAA-MM-DD.'); return; }
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    setSaving(true);
    try {
      const fileUri = await copyDocumentIntoPrivateStorage(attachment.uri, id, attachment.name);
      const draft: VehicleDocument = { id, type, issuer: issuer.trim(), expiry, fileUri, fileName: attachment.name, mimeType: attachment.mimeType, reminderIds: [], createdAt: Date.now() };
      const reminderIds = remindersEnabled ? await scheduleReminders(draft) : [];
      await onSave({ ...draft, reminderIds });
      onClose();
    } catch (error) {
      console.error('No se pudo guardar el documento localmente.', error);
      Alert.alert('No se pudo guardar', 'Revisa el espacio disponible e inténtalo de nuevo.');
      setSaving(false);
    }
  }

  function chooseType() {
    const options: AlertButton[] = DOCUMENT_TYPES.map((item) => ({ text: item, onPress: () => setType(item) }));
    Alert.alert('Tipo de documento', undefined, [...options, { text: 'Cancelar', style: 'cancel' }]);
  }

  function openDatePicker() {
    const value = expiry ? new Date(`${expiry}T12:00:00`) : new Date();
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value,
        mode: 'date',
        display: 'default',
        onValueChange: (_event, selectedDate) => { if (selectedDate) setExpiry(toIsoDate(selectedDate)); },
      });
      return;
    }
    setIosDateVisible((visible) => !visible);
  }

  return <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.top}><View style={styles.handle} /><View style={styles.heading}><View><Text style={styles.eyebrow}>GUANTERA DIGITAL</Text><Text style={styles.title}>Agregar documento</Text></View><Pressable accessibilityLabel="Cerrar" onPress={onClose} style={styles.close}><Text style={styles.closeText}>×</Text></Pressable></View></View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
        <Text style={styles.label}>Tipo de documento</Text>
        <Pressable accessibilityRole="button" onPress={chooseType} style={styles.select}><Text style={[styles.inputText, !type && styles.placeholder]}>{type || 'Selecciona uno'}</Text><Text style={styles.caret}>⌄</Text></Pressable>
        <Text style={styles.label}>Entidad o nota <Text style={styles.optional}>(opcional)</Text></Text>
        <TextInput value={issuer} onChangeText={setIssuer} placeholder="Ej. aseguradora o centro de diagnóstico" placeholderTextColor="#A1A79F" maxLength={70} style={styles.input} returnKeyType="done" />
        <Text style={styles.label}>Fecha de vencimiento <Text style={styles.optional}>(si aplica)</Text></Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Elegir fecha de vencimiento" onPress={openDatePicker} style={styles.select}><Text style={[styles.inputText, !expiry && styles.placeholder]}>{expiry ? new Date(`${expiry}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Seleccionar fecha'}</Text><Text style={styles.caret}>⌄</Text></Pressable>
        {Platform.OS === 'ios' && iosDateVisible ? <View style={styles.datePicker}><DateTimePicker value={expiry ? new Date(`${expiry}T12:00:00`) : new Date()} mode="date" display="inline" onValueChange={(_event, date) => { if (date) setExpiry(toIsoDate(date)); }} /><Pressable style={styles.dateDone} onPress={() => setIosDateVisible(false)}><Text style={styles.dateDoneText}>Listo</Text></Pressable></View> : null}
        <Text style={[styles.label, styles.attachmentLabel]}>Documento original</Text>
        <Text style={styles.hint}>Adjunta una foto clara del documento o su archivo PDF. Queda guardado en este dispositivo.</Text>
        <View style={styles.pickRow}>
          <Pressable accessibilityRole="button" onPress={takePhoto} style={styles.pickButton}><Text style={styles.pickIcon}>◎</Text><Text style={styles.pickText}>Tomar foto</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={choosePhoto} style={styles.pickButton}><Text style={styles.pickIcon}>▧</Text><Text style={styles.pickText}>Galería</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={chooseFile} style={styles.pickButton}><Text style={styles.pickIcon}>↑</Text><Text style={styles.pickText}>Archivo/PDF</Text></Pressable>
        </View>
        {attachment ? <View style={styles.attachment}>
          {attachment.mimeType.startsWith('image/') ? <Image source={{ uri: attachment.uri }} style={styles.preview} /> : <View style={styles.pdf}><Text style={styles.pdfText}>PDF</Text></View>}
          <View style={styles.attachmentInfo}><Text numberOfLines={1} style={styles.fileName}>{attachment.name}</Text><Text style={styles.fileNote}>{attachment.size ? `${(attachment.size / 1024 / 1024).toFixed(1)} MB` : 'Archivo seleccionado'}</Text></View>
          <Pressable accessibilityLabel="Quitar archivo" onPress={() => setAttachment(null)}><Text style={styles.remove}>×</Text></Pressable>
        </View> : <View style={styles.uploadHint}><Text style={styles.uploadIcon}>＋</Text><Text style={styles.uploadText}>Todavía no adjuntas el archivo original.</Text></View>}
        <View style={styles.privacy}><Text style={styles.lock}>▣</Text><Text style={styles.privacyText}>No se suben copias a internet. Al desinstalar la app, los archivos locales pueden eliminarse.</Text></View>
        <Pressable accessibilityRole="button" disabled={saving} onPress={submit} style={[styles.submit, saving && styles.submitDisabled]}>{saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.submitText}>Guardar documento <Text>→</Text></Text>}</Pressable>
      </ScrollView>
    </KeyboardAvoidingView>;
}

function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8F9F7' },
  top: { paddingTop: 10, paddingHorizontal: 22, backgroundColor: '#F8F9F7' },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: '#D9DED7', alignSelf: 'center', marginBottom: 17 },
  heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12 },
  eyebrow: { color: '#8A9189', fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginBottom: 4 },
  title: { color: '#222822', fontSize: 21, fontWeight: '800' },
  close: { width: 31, height: 31, borderRadius: 16, backgroundColor: '#ECEFEB', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#667066', fontSize: 22, lineHeight: 24 },
  form: { paddingHorizontal: 22, paddingTop: 6, paddingBottom: 35 },
  label: { color: '#4D564D', fontSize: 10, fontWeight: '700', marginBottom: 7, marginTop: 8 },
  optional: { color: '#8B928A', fontWeight: '400' },
  select: { height: 45, borderWidth: 1, borderColor: '#E4E8E2', borderRadius: 8, paddingHorizontal: 12, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  inputText: { color: '#333A33', fontSize: 12 },
  placeholder: { color: '#A1A79F' },
  caret: { color: '#737B72', fontSize: 16 },
  input: { height: 45, borderWidth: 1, borderColor: '#E4E8E2', borderRadius: 8, paddingHorizontal: 12, backgroundColor: '#FFFFFF', color: '#333A33', fontSize: 12 },
  datePicker: { marginTop: 7, overflow: 'hidden', borderRadius: 9, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E4E8E2' },
  dateDone: { height: 38, justifyContent: 'center', alignItems: 'flex-end', paddingHorizontal: 14, borderTopWidth: 1, borderTopColor: '#E8EBE6' },
  dateDoneText: { color: '#236849', fontSize: 11, fontWeight: '700' },
  attachmentLabel: { marginTop: 18 },
  hint: { color: '#858D84', fontSize: 9, lineHeight: 14, marginBottom: 10 },
  pickRow: { flexDirection: 'row', gap: 8 },
  pickButton: { flex: 1, height: 66, alignItems: 'center', justifyContent: 'center', gap: 5, borderRadius: 9, borderWidth: 1, borderColor: '#DCE6DC', backgroundColor: '#F0F5F0' },
  pickIcon: { color: '#397550', fontSize: 18, fontWeight: '700' },
  pickText: { color: '#42644D', fontSize: 9, fontWeight: '700' },
  attachment: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 9, marginTop: 10, borderRadius: 9, borderColor: '#E7EBE5', borderWidth: 1, backgroundColor: '#FFFFFF' },
  preview: { width: 42, height: 42, borderRadius: 6, backgroundColor: '#EFF2EE' },
  pdf: { width: 42, height: 42, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F9EDEA' },
  pdfText: { color: '#A34F47', fontSize: 10, fontWeight: '800' },
  attachmentInfo: { flex: 1 },
  fileName: { color: '#323A32', fontSize: 10, fontWeight: '700' },
  fileNote: { color: '#919790', fontSize: 9, marginTop: 4 },
  remove: { color: '#A54F47', fontSize: 20, paddingHorizontal: 6 },
  uploadHint: { flexDirection: 'row', alignItems: 'center', gap: 7, padding: 11, marginTop: 10, borderStyle: 'dashed', borderWidth: 1, borderColor: '#D6DED5', borderRadius: 8 },
  uploadIcon: { color: '#43805A', fontSize: 14 },
  uploadText: { color: '#858D84', fontSize: 9 },
  privacy: { flexDirection: 'row', alignItems: 'flex-start', gap: 7, marginTop: 17 },
  lock: { color: '#5C8669', fontSize: 11 },
  privacyText: { color: '#858D84', flex: 1, fontSize: 9, lineHeight: 13 },
  submit: { height: 47, alignItems: 'center', justifyContent: 'center', borderRadius: 8, marginTop: 17, backgroundColor: '#236849' },
  submitDisabled: { opacity: 0.65 },
  submitText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
});
