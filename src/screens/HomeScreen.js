import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert, RefreshControl, ScrollView } from 'react-native';
import * as Location from 'expo-location';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { getAvailableJobs, acceptJob, rejectJob, updateLocation } from '../services/api';

export default function HomeScreen({ navigation }) {
  const [online, setOnline] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [todayEarnings, setTodayEarnings] = useState(0);
  const [todayJobs, setTodayJobs] = useState(0);
  const locationInterval = useRef(null);

  const startTracking = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Location Required', 'We need your location to assign deliveries.');
      return false;
    }
    locationInterval.current = setInterval(async () => {
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      updateLocation({
        driverId: 'DRIVER_ID',
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        orderId: null,
        timestamp: new Date().toISOString(),
      });
    }, 15000);
    return true;
  };

  const stopTracking = () => {
    if (locationInterval.current) clearInterval(locationInterval.current);
  };

  const toggleOnline = async () => {
    if (!online) {
      const ok = await startTracking();
      if (ok) { setOnline(true); loadJobs(); }
    } else {
      stopTracking();
      setOnline(false);
      setJobs([]);
    }
  };

  const loadJobs = async () => {
    try {
      const res = await getAvailableJobs();
      setJobs(res.data);
    } catch {
      setJobs(online ? PLACEHOLDER_JOBS : []);
    }
  };

  useEffect(() => {
    if (online) {
      const poll = setInterval(loadJobs, 20000);
      return () => clearInterval(poll);
    }
  }, [online]);

  useEffect(() => () => stopTracking(), []);

  const handleAccept = async (job) => {
    try {
      await acceptJob(job.id);
      navigation.navigate('ActiveDelivery', { job });
    } catch { Alert.alert('Error', 'Could not accept job.'); }
  };

  const handleReject = async (job) => {
    try {
      await rejectJob(job.id);
      setJobs(prev => prev.filter(j => j.id !== job.id));
    } catch {}
  };

  const onRefresh = async () => { setRefreshing(true); await loadJobs(); setRefreshing(false); };

  return (
    <ScrollView style={styles.container} refreshControl={online ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} /> : undefined}>
      {/* Header */}
      <View style={[styles.header, online && styles.headerOnline]}>
        <View>
          <Text style={styles.headerTitle}>{online ? '🟢 You\'re Online' : '🔴 You\'re Offline'}</Text>
          <Text style={styles.headerSub}>{online ? 'Looking for deliveries...' : 'Go online to start earning'}</Text>
        </View>
        <TouchableOpacity style={[styles.toggleBtn, online && styles.toggleBtnOnline]} onPress={toggleOnline}>
          <Text style={[styles.toggleText, online && styles.toggleTextOnline]}>{online ? 'Go Offline' : 'Go Online'}</Text>
        </TouchableOpacity>
      </View>

      {/* Today's Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>£{todayEarnings.toFixed(2)}</Text>
          <Text style={styles.statLabel}>Today's Earnings</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{todayJobs}</Text>
          <Text style={styles.statLabel}>Deliveries Done</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: COLORS.primaryLight }]}>
          <Text style={[styles.statNum, { color: COLORS.primaryDark }]}>£4.99</Text>
          <Text style={[styles.statLabel, { color: COLORS.primaryDark }]}>Per Delivery</Text>
        </View>
      </View>

      {/* Jobs List */}
      {online ? (
        <>
          <Text style={styles.sectionTitle}>
            {jobs.length > 0 ? `${jobs.length} Job${jobs.length > 1 ? 's' : ''} Available` : 'Waiting for jobs...'}
          </Text>
          {jobs.map(job => (
            <View key={job.id} style={styles.jobCard}>
              <View style={styles.jobHeader}>
                <Text style={styles.jobRestaurant}>🍽️ {job.restaurantName}</Text>
                <Text style={styles.jobEarning}>£{job.earning?.toFixed(2)}</Text>
              </View>
              <View style={styles.jobRoute}>
                <Text style={styles.jobPickup}>📍 Pickup: {job.pickupAddress}</Text>
                <Text style={styles.jobDrop}>🏠 Deliver to: {job.dropAddress}</Text>
              </View>
              <View style={styles.jobMeta}>
                <Text style={styles.jobMetaText}>📦 {job.stops} stop{job.stops > 1 ? 's' : ''}</Text>
                <Text style={styles.jobMetaText}>📏 {job.distance} miles</Text>
                <Text style={styles.jobMetaText}>⏱ ~{job.eta} mins</Text>
              </View>
              <View style={styles.jobActions}>
                <TouchableOpacity style={styles.rejectBtn} onPress={() => handleReject(job)}>
                  <Text style={styles.rejectText}>Skip</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.acceptBtn} onPress={() => handleAccept(job)}>
                  <Text style={styles.acceptText}>Accept — £{job.earning?.toFixed(2)}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
          {jobs.length === 0 && (
            <View style={styles.waiting}>
              <Text style={styles.waitingIcon}>⏳</Text>
              <Text style={styles.waitingText}>Waiting for nearby jobs...</Text>
              <Text style={styles.waitingSubText}>Pull down to refresh</Text>
            </View>
          )}
        </>
      ) : (
        <View style={styles.offlineMsg}>
          <Text style={styles.offlineMsgIcon}>🚗</Text>
          <Text style={styles.offlineMsgTitle}>Ready to earn?</Text>
          <Text style={styles.offlineMsgBody}>Go online to start receiving delivery jobs. You'll earn £4.99 per delivery — you'll always know what you earn before you accept.</Text>
          <TouchableOpacity style={styles.goOnlineBtn} onPress={toggleOnline}>
            <Text style={styles.goOnlineBtnText}>Go Online</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const PLACEHOLDER_JOBS = [
  { id: 'JOB-001', restaurantName: 'The Crown Kitchen', pickupAddress: '5 High St, Manchester', dropAddress: '12 Park Lane, M1 2AB', earning: 4.99, stops: 1, distance: '1.2', eta: '15' },
  { id: 'JOB-002', restaurantName: 'Spice Garden', pickupAddress: '23 Curry Mile, M14', dropAddress: '45 Oxford Rd + 1 more', earning: 5.99, stops: 2, distance: '2.4', eta: '22' },
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fffe' },
  header: { backgroundColor: '#444', paddingTop: 52, paddingBottom: 20, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerOnline: { backgroundColor: COLORS.primary },
  headerTitle: { fontSize: 18, fontWeight: '900', color: '#fff' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  toggleBtn: { backgroundColor: '#fff', borderRadius: 50, paddingHorizontal: 18, paddingVertical: 10 },
  toggleBtnOnline: { backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 2, borderColor: '#fff' },
  toggleText: { fontWeight: '800', fontSize: 14, color: COLORS.primary },
  toggleTextOnline: { color: '#fff' },
  statsRow: { flexDirection: 'row', gap: 12, margin: 16 },
  statCard: { flex: 1, backgroundColor: '#fff', borderRadius: SIZES.radius, padding: 14, alignItems: 'center', ...SHADOWS.small },
  statNum: { fontSize: 20, fontWeight: '900', color: COLORS.text },
  statLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600', marginTop: 4, textAlign: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '800', paddingHorizontal: 16, marginBottom: 8, color: COLORS.text },
  jobCard: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 12, borderRadius: SIZES.radius, padding: 16, ...SHADOWS.small, borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  jobHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  jobRestaurant: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  jobEarning: { fontSize: 22, fontWeight: '900', color: COLORS.primary },
  jobRoute: { gap: 6, marginBottom: 12 },
  jobPickup: { fontSize: 14, color: COLORS.text },
  jobDrop: { fontSize: 14, color: COLORS.text },
  jobMeta: { flexDirection: 'row', gap: 16, marginBottom: 14 },
  jobMetaText: { fontSize: 13, color: COLORS.textMuted, fontWeight: '600' },
  jobActions: { flexDirection: 'row', gap: 10 },
  rejectBtn: { flex: 1, borderWidth: 2, borderColor: COLORS.border, borderRadius: 50, padding: 12, alignItems: 'center' },
  rejectText: { fontWeight: '700', color: COLORS.textMuted },
  acceptBtn: { flex: 2, backgroundColor: COLORS.primary, borderRadius: 50, padding: 12, alignItems: 'center' },
  acceptText: { color: '#fff', fontWeight: '900', fontSize: 15 },
  waiting: { alignItems: 'center', padding: 40 },
  waitingIcon: { fontSize: 48, marginBottom: 12 },
  waitingText: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  waitingSubText: { fontSize: 14, color: COLORS.textMuted, marginTop: 6 },
  offlineMsg: { margin: 24, alignItems: 'center' },
  offlineMsgIcon: { fontSize: 64, marginBottom: 16 },
  offlineMsgTitle: { fontSize: 22, fontWeight: '900', color: COLORS.text, marginBottom: 10 },
  offlineMsgBody: { fontSize: 15, color: COLORS.textMuted, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  goOnlineBtn: { backgroundColor: COLORS.primary, borderRadius: 50, paddingHorizontal: 32, paddingVertical: 16 },
  goOnlineBtnText: { color: '#fff', fontWeight: '900', fontSize: 17 },
});
