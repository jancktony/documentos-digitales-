import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { documentStatus, relativeDate } from '../dates';
import type { TabName } from '../components/TabBar';
import { DocumentRow } from '../components/DocumentRow';
import { VehicleCredential } from '../components/VehicleCredential';
import type { VehicleDocument, VehicleProfile } from '../types';

type Props = { vehicle: VehicleProfile; documents: VehicleDocument[]; onConfigureVehicle: () => void; onAddDocument: () => void; onViewDocument: (document: VehicleDocument) => void; onNavigate: (tab: TabName) => void };

export function HomeScreen({ vehicle, documents, onConfigureVehicle, onAddDocument, onViewDocument, onNavigate }: Props) {
  const propertyDocument = documents.find((doc) => doc.type === 'Tarjeta de propiedad');
  const upcoming = [...documents].filter((doc) => doc.expiry && documentStatus(doc) !== 'Vencido').sort((a, b) => a.expiry.localeCompare(b.expiry))[0];
  const validCount = documents.filter((doc) => documentStatus(doc) === 'Vigente' || documentStatus(doc) === 'Por vencer').length;
  return <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
    <View style={styles.header}>
      <View><Text style={styles.eyebrow}>TU GUANTERA DIGITAL</Text><Text style={styles.title}>Tus documentos, a mano</Text></View>
      <View style={styles.avatar}><Text style={styles.avatarText}>✳</Text></View>
    </View>
    <VehicleCredential vehicle={vehicle} document={propertyDocument} onConfigure={onConfigureVehicle} onViewOriginal={propertyDocument ? () => onViewDocument(propertyDocument) : onAddDocument} />
    <View style={styles.sectionHead}><View><Text style={styles.eyebrow}>VIGENCIA</Text><Text style={styles.sectionTitle}>Estado de tus documentos</Text></View><Pressable accessibilityRole="button" onPress={() => onNavigate('Documentos')}><Text style={styles.link}>Ver todos →</Text></Pressable></View>
    <View style={styles.statusCard}><View style={styles.statusIcon}><Text style={styles.check}>✓</Text></View><View style={styles.statusCopy}><Text style={styles.statusTitle}>{validCount} {validCount === 1 ? 'documento vigente' : 'documentos vigentes'}</Text><Text style={styles.statusSubtitle}>{documents.length ? 'Archivos guardados en este dispositivo.' : 'Agrega tus documentos reales para empezar.'}</Text></View></View>
    {upcoming ? <Pressable accessibilityRole="button" onPress={() => onViewDocument(upcoming)} style={styles.warningCard}><View style={styles.warningIcon}><Text style={styles.warningMark}>!</Text></View><View style={styles.statusCopy}><Text style={styles.warningTitle}>{upcoming.type} por vencer</Text><Text style={styles.statusSubtitle}>{relativeDate(upcoming.expiry)}</Text></View><Text style={styles.chevron}>›</Text></Pressable> : null}
    <View style={styles.sectionHead}><View><Text style={styles.eyebrow}>ARCHIVOS PERSONALES</Text><Text style={styles.sectionTitle}>Documentos recientes</Text></View><Pressable accessibilityRole="button" onPress={() => onNavigate('Documentos')}><Text style={styles.link}>Ver todos →</Text></Pressable></View>
    {documents.length ? documents.slice().sort((a, b) => b.createdAt - a.createdAt).slice(0, 3).map((doc) => <DocumentRow key={doc.id} document={doc} onPress={() => onViewDocument(doc)} />) : <View style={styles.empty}><Text style={styles.emptySymbol}>▤</Text><Text style={styles.emptyTitle}>Tu guantera está vacía</Text><Text style={styles.emptyBody}>Carga el SOAT, la licencia o una foto de tu tarjeta de propiedad.</Text><Pressable accessibilityRole="button" style={styles.addButton} onPress={onAddDocument}><Text style={styles.addButtonText}>Agregar documento <Text>＋</Text></Text></Pressable></View>}
    <View style={styles.privacy}><Text style={styles.lock}>▣</Text><Text style={styles.privacyText}>Tu información se guarda en el almacenamiento privado de esta app.</Text></View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  content: { padding: 22, paddingBottom: 34, gap: 9, backgroundColor: '#F7F8F6' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 },
  eyebrow: { color: '#8A9189', fontSize: 9, fontWeight: '800', letterSpacing: 1.25, marginBottom: 5 },
  title: { color: '#222822', fontSize: 21, fontWeight: '800', letterSpacing: -0.7 },
  avatar: { width: 35, height: 35, borderRadius: 18, backgroundColor: '#E8EEE8', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#33704C', fontSize: 15 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 21, marginBottom: 5 },
  sectionTitle: { color: '#272D27', fontWeight: '800', fontSize: 15 },
  link: { color: '#286B49', fontSize: 10, fontWeight: '700', paddingBottom: 1 },
  statusCard: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#E9ECE8', borderWidth: 1, borderRadius: 11, padding: 12 },
  statusIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EDF5EF' },
  check: { color: '#347751', fontSize: 16, fontWeight: '800' },
  statusCopy: { flex: 1, gap: 3 },
  statusTitle: { color: '#333A33', fontSize: 11, fontWeight: '800' },
  statusSubtitle: { color: '#8E958D', fontSize: 9, lineHeight: 14 },
  warningCard: { minHeight: 59, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 11, borderWidth: 1, borderColor: '#F2E7DB', backgroundColor: '#FFFFFF', borderRadius: 11 },
  warningIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#FFF3E7', alignItems: 'center', justifyContent: 'center' },
  warningMark: { color: '#A8632A', fontSize: 14, fontWeight: '800' },
  warningTitle: { color: '#96602E', fontWeight: '800', fontSize: 11 },
  chevron: { color: '#AAB0A8', fontSize: 21 },
  empty: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 12, borderColor: '#E9ECE8', borderWidth: 1, padding: 22, marginTop: 2 },
  emptySymbol: { color: '#43805A', fontSize: 24, marginBottom: 4 },
  emptyTitle: { color: '#333A33', fontSize: 13, fontWeight: '800' },
  emptyBody: { color: '#8D948C', fontSize: 10, lineHeight: 15, textAlign: 'center', marginTop: 5, maxWidth: 245 },
  addButton: { marginTop: 14, paddingHorizontal: 16, height: 38, borderRadius: 20, justifyContent: 'center', backgroundColor: '#236849' },
  addButtonText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  privacy: { borderTopColor: '#E7EAE5', borderTopWidth: 1, marginTop: 15, paddingTop: 13, flexDirection: 'row', alignItems: 'center', gap: 7 },
  lock: { color: '#5A8668', fontSize: 12 },
  privacyText: { color: '#899087', fontSize: 9, flex: 1 },
});
