import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SIZES } from '../utils/theme';
import { driverLogin } from '../services/api';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert('Please fill in all fields');
    setLoading(true);
    try {
      const res = await driverLogin({ email, password });
      await AsyncStorage.setItem('driverToken', res.data.token);
      await AsyncStorage.setItem('driverData', JSON.stringify(res.data.driver));
      navigation.replace('MainTabs');
    } catch {
      Alert.alert('Login Failed', 'Please check your credentials.');
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.emoji}>🚗</Text>
          <Text style={styles.title}>Driver App</Text>
          <Text style={styles.subtitle}>Miller AI Delivery</Text>
          <View style={styles.earningsBadge}>
            <Text style={styles.earningsText}>£4.99 per delivery</Text>
          </View>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} placeholder="driver@email.com" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
          <Text style={styles.label}>Password</Text>
          <TextInput style={styles.input} placeholder="••••••••" secureTextEntry value={password} onChangeText={setPassword} />
          <TouchableOpacity style={[styles.btn, loading && { opacity: 0.6 }]} onPress={handleLogin} disabled={loading}>
            <Text style={styles.btnText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>Not a driver yet? Sign up free at milleraidelivery.co.uk</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#fff', padding: 28, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 40 },
  emoji: { fontSize: 64, marginBottom: 12 },
  title: { fontSize: 26, fontWeight: '900', color: COLORS.text },
  subtitle: { fontSize: 15, color: COLORS.primary, fontWeight: '700', marginTop: 4, marginBottom: 14 },
  earningsBadge: { backgroundColor: COLORS.primaryLight, borderRadius: 50, paddingHorizontal: 18, paddingVertical: 8 },
  earningsText: { color: COLORS.primaryDark, fontWeight: '900', fontSize: 16 },
  form: { gap: 14 },
  label: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  input: { borderWidth: 2, borderColor: COLORS.border, borderRadius: SIZES.radiusSm, padding: 14, fontSize: 16 },
  btn: { backgroundColor: COLORS.primary, borderRadius: 50, padding: 16, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  footer: { textAlign: 'center', fontSize: 13, color: COLORS.textMuted, marginTop: 32 },
});
