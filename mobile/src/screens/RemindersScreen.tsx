import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { documentStatus, formatDate, relativeDate } from '../dates';
import type { VehicleDocument } from '../types';

export function RemindersScreen({ documents, enabled, onToggle, onView }: { documents: VehicleDocument[]; enabled: boolean; onToggle: (value: boolean) => void; onView: (doc: VehicleDocument) => void }) {
  const upcoming = [...documents].filter((doc) => doc.expiry && documentStatus(doc) !== 'Vencido').sort((a, b) => a.expiry.localeCompare(b.expiry));
  return <ScrollView contentContainerStyle={styles.content}>
    <Text style={styles.eyebrow}>SIEMPRE A TIEMPO</Text><Text style={styles.title}>Avisos</Text><Text style={styles.description}>Fechas de renovación para tus documentos.</Text>
    <View style={styles.banner}><View style={styles.clock}><Text style={styles.clockText}>◷</Text></View><View style={styles.bannerCopy}><Text style={styles.bannerTitle}>Recordatorios locales</Text><Text style={styles.bannerBody}>Programa avisos en este teléfono, 30, 7 y 1 día antes.</Text></View><Switch value={enabled} onValueChange={onToggle} trackColor={{ false: '#D6DCD5', true: '#8DB69A' }} thumbColor={enabled ? '#236849' : '#FFFFFF'} accessibilityLabel="Activar recordatorios" /></View>
    <View style={styles.section}><Text style={styles.eyebrow}>PRÓXIMOS VENCIMIENTOS</Text><Text style={styles.sectionTitle}>Tu calendario</Text></View>
    {upcoming.length ? <View style={styles.timeline}>{upcoming.map((doc) => {
      const date = new Date(`${doc.expiry}T12:00:00`);
      return <Pressable key={doc.id} onPress={() => onView(doc)} style={styles.event}><View style={styles.date}><Text style={styles.day}>{new Intl.DateTimeFormat('es-CO', { day: '2-digit' }).format(date)}</Text><Text style={styles.month}>{new Intl.DateTimeFormat('es-CO', { month: 'short' }).format(date).replace('.', '')}</Text></View><View style={[styles.dot, documentStatus(doc) === 'Por vencer' && styles.dotSoon]} /><View style={styles.eventCard}><Text style={styles.eventTitle}>{doc.type}</Text><Text style={styles.eventSubtitle}>{relativeDate(doc.expiry)} · {formatDate(doc.expiry)}</Text></View></Pressable>;
    })}</View> : <View style={styles.empty}><Text style={styles.emptyIcon}>◷</Text><Text style={styles.emptyTitle}>Sin fechas próximas</Text><Text style={styles.emptyBody}>Agrega documentos con fecha de vencimiento para verlos aquí.</Text></View>}
    <View style={styles.disclaimer}><Text style={styles.info}>i</Text><Text style={styles.disclaimerText}>Los recordatorios son notificaciones locales del sistema. Requieren permiso y se guardan en este teléfono.</Text></View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: 22, paddingBottom: 35, backgroundColor: '#F7F8F6' },
  eyebrow: { color: '#8A9189', fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginBottom: 5 },
  title: { color: '#222822', fontSize: 25, fontWeight: '800', letterSpacing: -0.8 },
  description: { marginTop: 5, color: '#858C84', fontSize: 11 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: '#EDF4EE', borderColor: '#E3ECE3', borderWidth: 1, borderRadius: 11, marginTop: 19 },
  clock: { width: 35, height: 35, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  clockText: { color: '#397650', fontSize: 19 },
  bannerCopy: { flex: 1 },
  bannerTitle: { color: '#35433A', fontSize: 10, fontWeight: '800' },
  bannerBody: { color: '#808A80', fontSize: 9, lineHeight: 13, marginTop: 4 },
  section: { marginTop: 27, marginBottom: 13 },
  sectionTitle: { color: '#272D27', fontWeight: '800', fontSize: 15 },
  timeline: { gap: 10 },
  event: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  date: { width: 45, alignItems: 'center' },
  day: { color: '#303830', fontWeight: '800', fontSize: 14 },
  month: { color: '#899087', fontSize: 9 },
  dot: { height: 9, width: 9, borderRadius: 5, backgroundColor: '#76A584', borderWidth: 2, borderColor: '#FFFFFF' },
  dotSoon: { backgroundColor: '#D39354' },
  eventCard: { flex: 1, minHeight: 56, justifyContent: 'center', paddingHorizontal: 11, borderWidth: 1, borderColor: '#E9ECE8', borderRadius: 9, backgroundColor: '#FFFFFF' },
  eventTitle: { color: '#333A33', fontSize: 11, fontWeight: '700' },
  eventSubtitle: { color: '#90968F', fontSize: 9, marginTop: 4 },
  empty: { minHeight: 190, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 25 },
  emptyIcon: { fontSize: 26, color: '#508260', marginBottom: 9 },
  emptyTitle: { color: '#323932', fontSize: 13, fontWeight: '800' },
  emptyBody: { color: '#8B928A', textAlign: 'center', fontSize: 10, lineHeight: 15, marginTop: 5 },
  disclaimer: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 11, marginTop: 20, backgroundColor: '#F0F3F0', borderRadius: 8 },
  info: { borderWidth: 1, borderColor: '#9CA39B', width: 15, height: 15, lineHeight: 13, textAlign: 'center', borderRadius: 8, color: '#7E877D', fontSize: 9 },
  disclaimerText: { color: '#858C84', fontSize: 9, lineHeight: 13, flex: 1 },
});
