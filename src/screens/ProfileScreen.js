import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';

export default function ProfileScreen({ navigation }) {
  const [driver, setDriver] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem('driverData').then(d => { if (d) setDriver(JSON.parse(d)); });
  }, []);

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: async () => {
        await AsyncStorage.multiRemove(['driverToken', 'driverData']);
        navigation.replace('Login');
      }},
    ]);
  };

  const name = driver?.name || 'Driver';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f8fffe' }}>
      <View style={styles.header}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{name[0]}</Text></View>
        <Text style={styles.name}>{name}</Text>
        <View style={styles.badge}><Text style={styles.badgeText}>✓ Verified Driver</Text></View>
      </View>

      <View style={styles.card}>
        {[
          { icon: '📋', label: 'Delivery History', onPress: () => {} },
          { icon: '📄', label: 'My Documents', onPress: () => {} },
          { icon: '🔔', label: 'Notifications', onPress: () => {} },
          { icon: '❓', label: 'Help & Support', onPress: () => {} },
        ].map((item, i, arr) => (
          <TouchableOpacity key={i} style={[styles.menuRow, i < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: COLORS.border }]} onPress={item.onPress}>
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.card}>
        <TouchableOpacity style={styles.menuRow} onPress={handleLogout}>
          <Text style={styles.menuIcon}>🚪</Text>
          <Text style={[styles.menuLabel, { color: '#e53e3e' }]}>Log Out</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>Miller AI Driver v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: COLORS.primary, paddingTop: 52, paddingBottom: 32, alignItems: 'center', gap: 8 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 30, fontWeight: '900', color: '#fff' },
  name: { fontSize: 20, fontWeight: '900', color: '#fff' },
  badge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 50, paddingHorizontal: 14, paddingVertical: 5 },
  badgeText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  card: { backgroundColor: '#fff', margin: 16, marginBottom: 0, borderRadius: SIZES.radius, ...SHADOWS.small },
  menuRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
  menuIcon: { fontSize: 22, width: 28 },
  menuLabel: { flex: 1, fontSize: 16, color: COLORS.text, fontWeight: '600' },
  menuArrow: { fontSize: 22, color: COLORS.textMuted },
  version: { textAlign: 'center', fontSize: 13, color: COLORS.textMuted, margin: 24 },
});
