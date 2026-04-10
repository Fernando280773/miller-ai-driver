import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Linking } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { updateJobStatus, updateLocation, notifyOrderStatus } from '../services/api';

const STEPS = ['accepted', 'picked_up', 'delivered'];
const STEP_LABELS = { accepted: 'Head to Restaurant', picked_up: 'Out for Delivery', delivered: 'Delivered!' };
const STEP_BTN = { accepted: '✅ Picked Up', picked_up: '✅ Delivered', delivered: 'Done' };

export default function ActiveDeliveryScreen({ route, navigation }) {
  const { job } = route.params;
  const [step, setStep] = useState('accepted');
  const [driverLocation, setDriverLocation] = useState(null);
  const locationInterval = useRef(null);

  useEffect(() => {
    startTracking();
    return () => { if (locationInterval.current) clearInterval(locationInterval.current); };
  }, []);

  const startTracking = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;

    locationInterval.current = setInterval(async () => {
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      setDriverLocation(coords);
      await updateLocation({ driverId: 'DRIVER_ID', orderId: job.orderId, ...coords, timestamp: new Date().toISOString() });
    }, 10000);
  };

  const handleNextStep = async () => {
    if (step === 'delivered') { navigation.goBack(); return; }

    const nextStep = step === 'accepted' ? 'picked_up' : 'delivered';
    try {
      await updateJobStatus(job.id, nextStep);
      await notifyOrderStatus({
        orderId: job.orderId,
        status: nextStep,
        customerPhone: job.customerPhone,
        customerName: job.customerName,
        phoneNumberId: 'WHATSAPP_PHONE_ID',
        estimatedTime: job.eta,
      });
      setStep(nextStep);
      if (nextStep === 'delivered') {
        Alert.alert('🎉 Delivery Complete!', `You earned £${job.earning?.toFixed(2)}`, [
          { text: 'Great!', onPress: () => navigation.goBack() }
        ]);
      }
    } catch { Alert.alert('Error', 'Could not update status.'); }
  };

  const openNavigation = () => {
    const address = step === 'accepted' ? job.pickupAddress : job.dropAddress;
    const url = `https://maps.google.com/?q=${encodeURIComponent(address)}`;
    Linking.openURL(url);
  };

  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={StyleSheet.absoluteFillObject}
        provider={PROVIDER_GOOGLE}
        showsUserLocation
        followsUserLocation
        initialRegion={driverLocation ? {
          ...driverLocation, latitudeDelta: 0.02, longitudeDelta: 0.02
        } : { latitude: 54.9783, longitude: -1.6178, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
      />

      {/* Top info strip */}
      <View style={styles.topStrip}>
        <View style={styles.topStatus}>
          <Text style={styles.topStatusText}>{STEP_LABELS[step]}</Text>
        </View>
      </View>

      {/* Bottom Panel */}
      <View style={styles.panel}>
        <View style={styles.panelHandle} />

        <View style={styles.earningRow}>
          <Text style={styles.earningLabel}>This delivery</Text>
          <Text style={styles.earningValue}>£{job.earning?.toFixed(2)}</Text>
        </View>

        <View style={styles.addressCard}>
          <Text style={styles.addressType}>{step === 'accepted' ? '📍 PICK UP FROM' : '🏠 DELIVER TO'}</Text>
          <Text style={styles.addressText}>{step === 'accepted' ? job.restaurantName : job.dropAddress}</Text>
          <Text style={styles.addressSub}>{step === 'accepted' ? job.pickupAddress : job.customerName}</Text>
        </View>

        <TouchableOpacity style={styles.navBtn} onPress={openNavigation}>
          <Text style={styles.navBtnText}>🗺 Open in Maps</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.nextBtn, step === 'delivered' && styles.nextBtnDone]} onPress={handleNextStep}>
          <Text style={styles.nextBtnText}>{STEP_BTN[step]}</Text>
        </TouchableOpacity>

        {/* Progress */}
        <View style={styles.progressRow}>
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <View style={[styles.dot, STEPS.indexOf(step) >= i && styles.dotActive]} />
              {i < STEPS.length - 1 && <View style={[styles.line, STEPS.indexOf(step) > i && styles.lineActive]} />}
            </React.Fragment>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topStrip: { position: 'absolute', top: 52, left: 16, right: 16 },
  topStatus: { backgroundColor: COLORS.primary, borderRadius: 50, padding: 10, alignItems: 'center', ...SHADOWS.medium },
  topStatusText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  panel: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 40, ...SHADOWS.medium },
  panelHandle: { width: 40, height: 4, backgroundColor: COLORS.border, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  earningRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  earningLabel: { fontSize: 14, color: COLORS.textMuted, fontWeight: '600' },
  earningValue: { fontSize: 28, fontWeight: '900', color: COLORS.primary },
  addressCard: { backgroundColor: COLORS.primaryLight, borderRadius: SIZES.radius, padding: 14, marginBottom: 12 },
  addressType: { fontSize: 11, fontWeight: '900', color: COLORS.primaryDark, letterSpacing: 0.5, marginBottom: 6 },
  addressText: { fontSize: 17, fontWeight: '800', color: COLORS.text, marginBottom: 3 },
  addressSub: { fontSize: 13, color: COLORS.textMuted },
  navBtn: { borderWidth: 2, borderColor: COLORS.primary, borderRadius: 50, padding: 12, alignItems: 'center', marginBottom: 10 },
  navBtnText: { color: COLORS.primary, fontWeight: '800', fontSize: 15 },
  nextBtn: { backgroundColor: COLORS.primary, borderRadius: 50, padding: 16, alignItems: 'center', marginBottom: 16 },
  nextBtnDone: { backgroundColor: COLORS.primaryDark },
  nextBtnText: { color: '#fff', fontSize: 17, fontWeight: '900' },
  progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.border },
  dotActive: { backgroundColor: COLORS.primary },
  line: { flex: 1, height: 3, backgroundColor: COLORS.border, maxWidth: 60 },
  lineActive: { backgroundColor: COLORS.primary },
});
