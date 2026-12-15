import { Pressable, StyleSheet, Text, View } from 'react-native';

export type TabName = 'Inicio' | 'Documentos' | 'Avisos';

const tabs: { name: TabName; icon: string }[] = [
  { name: 'Inicio', icon: '⌂' }, { name: 'Documentos', icon: '▤' }, { name: 'Avisos', icon: '◷' },
];

export function TabBar({ active, onChange }: { active: TabName; onChange: (tab: TabName) => void }) {
  return <View accessibilityRole="tablist" style={styles.bar}>{tabs.map((tab) => {
    const selected = tab.name === active;
    return <Pressable key={tab.name} accessibilityRole="tab" accessibilityState={{ selected }} onPress={() => onChange(tab.name)} style={styles.tab}>
      <Text style={[styles.icon, selected && styles.iconActive]}>{tab.icon}</Text>
      <Text style={[styles.label, selected && styles.labelActive]}>{tab.name}</Text>
    </Pressable>;
  })}</View>;
}

const styles = StyleSheet.create({
  bar: { height: 66, paddingBottom: 5, paddingTop: 7, borderTopWidth: 1, borderTopColor: '#E8EBE6', backgroundColor: '#FFFFFF', flexDirection: 'row', justifyContent: 'space-around' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  icon: { color: '#969D95', fontSize: 20, lineHeight: 23 },
  iconActive: { color: '#236849' },
  label: { color: '#969D95', fontSize: 9 },
  labelActive: { color: '#236849', fontWeight: '800' },
});
