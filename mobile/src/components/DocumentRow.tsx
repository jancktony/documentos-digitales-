import { Pressable, StyleSheet, Text, View } from 'react-native';
import { documentStatus, formatDate } from '../dates';
import type { VehicleDocument } from '../types';

const colors = { Vigente: ['#EAF3ED', '#2F7650'], 'Por vencer': ['#FFF2E4', '#A7642A'], Vencido: ['#FCEDEC', '#A64C47'], 'Sin fecha': ['#EEF0ED', '#6F766F'] } as const;

export function DocumentRow({ document, onPress }: { document: VehicleDocument; onPress: () => void }) {
  const status = documentStatus(document);
  const [badgeBackground, badgeColor] = colors[status];
  const symbol = document.type === 'SOAT' ? 'S' : document.type === 'Licencia de conducción' ? 'L' : document.type === 'Tarjeta de propiedad' ? 'T' : '✓';
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.icon}><Text style={styles.iconText}>{symbol}</Text></View>
      <View style={styles.info}>
        <Text numberOfLines={1} style={styles.title}>{document.type}</Text>
        <Text numberOfLines={1} style={styles.subtitle}>{document.issuer || document.fileName}</Text>
      </View>
      <View style={styles.trailing}>
        <Text style={[styles.badge, { color: badgeColor, backgroundColor: badgeBackground }]}>{status}</Text>
        <Text style={styles.date}>{formatDate(document.expiry).replace(' de ', ' ')}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E9ECE8', borderRadius: 12, padding: 11 },
  pressed: { backgroundColor: '#F4F7F3', transform: [{ scale: 0.99 }] },
  icon: { height: 42, width: 42, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EFF5F0' },
  iconText: { fontSize: 16, color: '#34744E', fontWeight: '800' },
  info: { flex: 1, gap: 4, minWidth: 0 },
  title: { color: '#202720', fontSize: 12, fontWeight: '700' },
  subtitle: { color: '#8B928A', fontSize: 10 },
  trailing: { alignItems: 'flex-end', gap: 5 },
  badge: { overflow: 'hidden', borderRadius: 5, fontSize: 9, fontWeight: '700', paddingHorizontal: 7, paddingVertical: 4 },
  date: { color: '#90968F', fontSize: 9 },
  chevron: { color: '#A8AEA7', fontSize: 22, marginLeft: 1 },
});
