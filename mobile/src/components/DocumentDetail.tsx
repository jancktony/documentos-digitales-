import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { File } from 'expo-file-system';
import { documentStatus, formatDate, relativeDate } from '../dates';
import type { VehicleDocument } from '../types';

export function DocumentDetail({ document, onClose, onDelete }: { document: VehicleDocument | null; onClose: () => void; onDelete: (document: VehicleDocument) => Promise<void> }) {
  const [opening, setOpening] = useState(false);
  if (!document) return null;
  const current = document;
  const status = documentStatus(current);
  const badgeColor = status === 'Vigente' ? '#347550' : status === 'Por vencer' ? '#A7652B' : status === 'Vencido' ? '#A64D4C' : '#687068';
  const badgeBackground = status === 'Vigente' ? '#EFF6F0' : status === 'Por vencer' ? '#FFF4E6' : status === 'Vencido' ? '#FCEEEE' : '#EEF0ED';
  const imageFile = current.mimeType.startsWith('image/');

  async function openOriginal() {
    setOpening(true);
    try {
      const file = new File(current.fileUri);
      if (!file.exists) { Alert.alert('Archivo no disponible', 'Vuelve a cargar la foto o PDF de este documento.'); return; }
      await file.preview({ title: current.fileName });
    } catch (error) {
      console.error('No se pudo abrir el documento original.', error);
      Alert.alert('No se pudo abrir', 'Este archivo no se puede previsualizar en el dispositivo.');
    } finally { setOpening(false); }
  }

  function confirmDelete() {
    Alert.alert('Eliminar documento', `Se borrará ${current.type} y su archivo de este dispositivo.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => { void onDelete(current); } },
    ]);
  }

  return <View style={styles.root}><ScrollView contentContainerStyle={styles.content}>
      <View style={styles.top}><View style={styles.handle} /><Pressable accessibilityLabel="Cerrar" onPress={onClose} style={styles.close}><Text style={styles.closeText}>×</Text></Pressable></View>
      <Text style={styles.eyebrow}>ARCHIVO ORIGINAL</Text><Text style={styles.title}>{current.type}</Text><Text style={styles.subtitle}>{current.fileName}</Text>
      <View style={styles.badgeRow}><Text style={[styles.badge, { color: badgeColor, backgroundColor: badgeBackground }]}>{status}</Text><Text style={styles.issuer}>{current.issuer || 'Sin entidad registrada'}</Text></View>
      {imageFile ? <Image source={{ uri: current.fileUri }} resizeMode="contain" style={styles.image} /> : <View style={styles.pdf}><Text style={styles.pdfLabel}>PDF</Text><Text style={styles.pdfTitle}>{current.fileName}</Text><Text style={styles.pdfNote}>Abre el original con el visor del dispositivo.</Text></View>}
      <View style={styles.infoRow}><Text style={styles.infoLabel}>Vencimiento</Text><Text style={styles.infoValue}>{formatDate(current.expiry)}</Text></View>
      <View style={styles.infoRow}><Text style={styles.infoLabel}>Tiempo restante</Text><Text style={styles.infoValue}>{relativeDate(current.expiry)}</Text></View>
      <View style={styles.infoRow}><Text style={styles.infoLabel}>Guardado en este teléfono</Text><Text style={styles.infoValue}>Sí</Text></View>
      <Pressable accessibilityRole="button" disabled={opening} onPress={openOriginal} style={styles.openButton}><Text style={styles.openText}>{opening ? 'Abriendo…' : 'Abrir documento original ↗'}</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={confirmDelete} style={styles.deleteButton}><Text style={styles.deleteText}>Eliminar documento</Text></Pressable>
      <Text style={styles.disclaimer}>Una copia guardada en la app no es una credencial digital emitida por una autoridad.</Text>
    </ScrollView></View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8F9F7' },
  content: { padding: 22, paddingBottom: 34, backgroundColor: '#F8F9F7', flexGrow: 1 },
  top: { alignItems: 'center', height: 21, marginBottom: 12 },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: '#D9DED7', marginTop: 1 },
  close: { position: 'absolute', right: 0, top: -4, width: 30, height: 30, borderRadius: 15, backgroundColor: '#ECEFEB', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#667066', fontSize: 21, lineHeight: 23 },
  eyebrow: { color: '#899087', fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: '#232923', fontSize: 23, fontWeight: '800', marginTop: 4 },
  subtitle: { color: '#899087', fontSize: 10, marginTop: 4 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 13 },
  badge: { overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 5, fontSize: 9, fontWeight: '700' },
  issuer: { color: '#717970', fontSize: 10 },
  image: { width: '100%', height: 270, backgroundColor: '#ECEFEB', marginTop: 18, borderRadius: 10 },
  pdf: { minHeight: 200, marginTop: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', borderColor: '#E8EBE6', borderWidth: 1, borderRadius: 10, padding: 18 },
  pdfLabel: { color: '#A45149', backgroundColor: '#F9EDEA', overflow: 'hidden', paddingVertical: 8, paddingHorizontal: 13, borderRadius: 7, fontWeight: '800', fontSize: 13 },
  pdfTitle: { color: '#394139', fontSize: 11, fontWeight: '700', marginTop: 11, textAlign: 'center' },
  pdfNote: { color: '#92988F', fontSize: 9, marginTop: 5 },
  infoRow: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#E7EAE5' },
  infoLabel: { color: '#858D84', fontSize: 10 },
  infoValue: { color: '#323932', fontSize: 10, fontWeight: '700' },
  openButton: { height: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: '#236849', borderRadius: 8, marginTop: 16 },
  openText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  deleteButton: { height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 8, marginTop: 8, backgroundColor: '#F9EEEC' },
  deleteText: { color: '#A75148', fontSize: 10, fontWeight: '700' },
  disclaimer: { color: '#868D84', textAlign: 'center', fontSize: 9, lineHeight: 14, marginTop: 15 },
});
