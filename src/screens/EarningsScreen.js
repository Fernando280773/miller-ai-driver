import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { getDriverEarnings } from '../services/api';

const PERIODS = ['today', 'week', 'month'];

export default function EarningsScreen() {
  const [period, setPeriod] = useState('week');
  const [data, setData] = useState(null);

  useEffect(() => { loadData(); }, [period]);

  const loadData = async () => {
    try {
      const res = await getDriverEarnings(period);
      setData(res.data);
    } catch {
      setData(PLACEHOLDER[period]);
    }
  };

  const d = data || PLACEHOLDER[period];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f8fffe' }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Earnings</Text>
      </View>

      <View style={styles.periodRow}>
        {PERIODS.map(p => (
          <TouchableOpacity key={p} style={[styles.periodBtn, period === p && styles.periodActive]} onPress={() => setPeriod(p)}>
            <Text style={[styles.periodText, period === p && styles.periodTextActive]}>{p.charAt(0).toUpperCase() + p.slice(1)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.earningsCard}>
        <Text style={styles.earningsLabel}>Total Earned</Text>
        <Text style={styles.earningsNum}>£{d.total?.toFixed(2)}</Text>
        <Text style={styles.earningsSub}>{d.deliveries} deliveries · £{d.avg?.toFixed(2)} avg</Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.miniStat}>
          <Text style={styles.miniStatNum}>{d.deliveries}</Text>
          <Text style={styles.miniStatLabel}>Deliveries</Text>
        </View>
        <View style={styles.miniStat}>
          <Text style={styles.miniStatNum}>{d.hours}h</Text>
          <Text style={styles.miniStatLabel}>Online</Text>
        </View>
        <View style={styles.miniStat}>
          <Text style={styles.miniStatNum}>£{d.perHour?.toFixed(2)}</Text>
          <Text style={styles.miniStatLabel}>Per Hour</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>How it adds up</Text>
        <View style={styles.row}><Text style={styles.rowLabel}>Base pay ({d.deliveries} × £4.99)</Text><Text style={styles.rowValue}>£{(d.deliveries * 4.99).toFixed(2)}</Text></View>
        <View style={styles.row}><Text style={styles.rowLabel}>Extra stops bonus</Text><Text style={styles.rowValue}>£{d.bonus?.toFixed(2)}</Text></View>
        <View style={[styles.row, { borderTopWidth: 2, borderTopColor: COLORS.border, marginTop: 8, paddingTop: 12 }]}>
          <Text style={[styles.rowLabel, { fontWeight: '900', color: COLORS.text }]}>Total</Text>
          <Text style={[styles.rowValue, { color: COLORS.primary, fontWeight: '900', fontSize: 18 }]}>£{d.total?.toFixed(2)}</Text>
        </View>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const PLACEHOLDER = {
  today: { total: 44.91, deliveries: 9, avg: 4.99, hours: 4, perHour: 11.23, bonus: 0 },
  week: { total: 298.23, deliveries: 58, avg: 5.14, hours: 28, perHour: 10.65, bonus: 8.32 },
  month: { total: 1187.45, deliveries: 232, avg: 5.12, hours: 112, perHour: 10.60, bonus: 32.50 },
};

const styles = StyleSheet.create({
  header: { backgroundColor: COLORS.primary, paddingTop: 52, paddingBottom: 20, paddingHorizontal: 20 },
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#fff' },
  periodRow: { flexDirection: 'row', margin: 16, gap: 10 },
  periodBtn: { flex: 1, borderRadius: 50, borderWidth: 2, borderColor: COLORS.border, padding: 10, alignItems: 'center' },
  periodActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  periodText: { fontSize: 14, fontWeight: '700', color: COLORS.textMuted },
  periodTextActive: { color: '#fff' },
  earningsCard: { backgroundColor: COLORS.primary, margin: 16, borderRadius: SIZES.radius, padding: 28, alignItems: 'center' },
  earningsLabel: { fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: '600', marginBottom: 8 },
  earningsNum: { fontSize: 48, fontWeight: '900', color: '#fff' },
  earningsSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 8 },
  statsGrid: { flexDirection: 'row', gap: 12, marginHorizontal: 16, marginBottom: 8 },
  miniStat: { flex: 1, backgroundColor: '#fff', borderRadius: SIZES.radius, padding: 14, alignItems: 'center', ...SHADOWS.small },
  miniStatNum: { fontSize: 22, fontWeight: '900', color: COLORS.text },
  miniStatLabel: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600', marginTop: 4 },
  card: { backgroundColor: '#fff', margin: 16, marginTop: 8, borderRadius: SIZES.radius, padding: 16, ...SHADOWS.small },
  cardTitle: { fontSize: 16, fontWeight: '800', marginBottom: 14, color: COLORS.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  rowLabel: { fontSize: 14, color: COLORS.textMuted },
  rowValue: { fontSize: 15, fontWeight: '700', color: COLORS.text },
});
