import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { documentStatus } from '../dates';
import { DocumentRow } from '../components/DocumentRow';
import type { VehicleDocument } from '../types';

type Filter = 'Todos' | 'Vigentes' | 'Por vencer' | 'Vencidos';
const filters: Filter[] = ['Todos', 'Vigentes', 'Por vencer', 'Vencidos'];

export function DocumentsScreen({ documents, onAdd, onView }: { documents: VehicleDocument[]; onAdd: () => void; onView: (document: VehicleDocument) => void }) {
  const [filter, setFilter] = useState<Filter>('Todos');
  const [query, setQuery] = useState('');
  const visible = useMemo(() => documents.filter((doc) => {
    const status = documentStatus(doc);
    const statusMatches = filter === 'Todos' || (filter === 'Vigentes' && status === 'Vigente') || status === filter;
    return statusMatches && `${doc.type} ${doc.issuer} ${doc.fileName}`.toLowerCase().includes(query.trim().toLowerCase());
  }).sort((a, b) => (a.expiry || '9999').localeCompare(b.expiry || '9999')), [documents, filter, query]);

  return <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <Text style={styles.eyebrow}>TU GUANTERA DIGITAL</Text><Text style={styles.title}>Documentos</Text><Text style={styles.description}>Archivos originales guardados localmente.</Text>
    <TextInput value={query} onChangeText={setQuery} placeholder="Buscar documento" placeholderTextColor="#9CA29B" style={styles.search} accessibilityLabel="Buscar documentos" />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>{filters.map((item) => <Pressable key={item} onPress={() => setFilter(item)} style={[styles.chip, filter === item && styles.chipSelected]}><Text style={[styles.chipText, filter === item && styles.chipTextSelected]}>{item}</Text></Pressable>)}</ScrollView>
    <View style={styles.summary}><Text style={styles.count}>{visible.length} {visible.length === 1 ? 'documento' : 'documentos'}</Text><Pressable onPress={onAdd}><Text style={styles.add}>＋ Agregar</Text></Pressable></View>
    {visible.length ? <View style={styles.list}>{visible.map((doc) => <DocumentRow key={doc.id} document={doc} onPress={() => onView(doc)} />)}</View> : <View style={styles.empty}><Text style={styles.emptySymbol}>▤</Text><Text style={styles.emptyTitle}>{documents.length ? 'No hay coincidencias' : 'Aún no agregas documentos'}</Text><Text style={styles.emptyBody}>{documents.length ? 'Prueba con otro texto o filtro.' : 'Carga una foto o PDF del documento original. No usamos datos de ejemplo.'}</Text>{!documents.length && <Pressable style={styles.cta} onPress={onAdd}><Text style={styles.ctaText}>Agregar documento</Text></Pressable>}</View>}
    <View style={styles.notice}><Text style={styles.noticeIcon}>i</Text><Text style={styles.noticeText}>Los documentos quedan dentro del almacenamiento de esta app y no se suben a un servidor.</Text></View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: 22, paddingBottom: 35, backgroundColor: '#F7F8F6' },
  eyebrow: { color: '#8A9189', fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginBottom: 5 },
  title: { color: '#222822', fontSize: 25, fontWeight: '800', letterSpacing: -0.8 },
  description: { marginTop: 5, color: '#858C84', fontSize: 11 },
  search: { height: 43, borderWidth: 1, borderColor: '#E8EBE6', borderRadius: 9, backgroundColor: '#FFFFFF', paddingHorizontal: 12, marginTop: 19, color: '#272D27', fontSize: 12 },
  filters: { paddingVertical: 14, gap: 7 },
  chip: { borderWidth: 1, borderColor: '#E4E8E2', backgroundColor: '#FFFFFF', borderRadius: 20, height: 29, paddingHorizontal: 12, justifyContent: 'center' },
  chipSelected: { backgroundColor: '#236849', borderColor: '#236849' },
  chipText: { color: '#737B72', fontSize: 9, fontWeight: '600' },
  chipTextSelected: { color: '#FFFFFF' },
  summary: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  count: { color: '#747C73', fontSize: 10 },
  add: { color: '#286B49', fontSize: 10, fontWeight: '700' },
  list: { gap: 8 },
  empty: { minHeight: 220, alignItems: 'center', justifyContent: 'center', padding: 18, backgroundColor: '#FFFFFF', borderColor: '#E9ECE8', borderWidth: 1, borderRadius: 12 },
  emptySymbol: { color: '#45815B', fontSize: 25, marginBottom: 8 },
  emptyTitle: { color: '#333A33', fontWeight: '800', fontSize: 13 },
  emptyBody: { color: '#8E958D', fontSize: 10, lineHeight: 15, textAlign: 'center', marginTop: 5, maxWidth: 260 },
  cta: { backgroundColor: '#236849', borderRadius: 20, paddingVertical: 11, paddingHorizontal: 16, marginTop: 15 },
  ctaText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, borderTopColor: '#E7EAE5', paddingTop: 13, marginTop: 19 },
  noticeIcon: { width: 16, height: 16, borderColor: '#9AA198', borderWidth: 1, borderRadius: 8, color: '#858C84', textAlign: 'center', fontSize: 10, overflow: 'hidden' },
  noticeText: { flex: 1, color: '#899087', fontSize: 9, lineHeight: 13 },
});
