import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
  KeyboardAvoidingView, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../store/authSlice';
import { setProfile } from '../store/userSlice';
import { login, register } from '../services/api';
import { Ionicons } from '@expo/vector-icons';

const DEMO_OTP = '1234';

export default function OTPLoginScreen({ route, navigation }) {
  const { phone } = route.params;
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const inputs = useRef([]);
  const dispatch = useDispatch();

  useEffect(() => {
    inputs.current[0]?.focus();
    startTimer();
  }, []);

  const startTimer = () => {
    let t = 30;
    setTimer(t);
    setCanResend(false);
    const interval = setInterval(() => {
      t -= 1;
      setTimer(t);
      if (t <= 0) {
        clearInterval(interval);
        setCanResend(true);
      }
    }, 1000);
  };

  const handleChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text.replace(/\D/g, '').slice(-1);
    setOtp(newOtp);
    if (text && index < 3) inputs.current[index + 1]?.focus();
    if (!text && index > 0) inputs.current[index - 1]?.focus();
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const entered = otp.join('');
    if (entered.length < 4) {
      Alert.alert('Enter complete OTP');
      return;
    }

    if (entered !== DEMO_OTP) {
      Alert.alert('Invalid OTP', 'Incorrect OTP. Please try again.\n\nDemo OTP: 1234');
      setOtp(['', '', '', '']);
      inputs.current[0]?.focus();
      return;
    }

    setLoading(true);
    try {
      // Try login first, if fails try register
      let response;
      try {
        response = await login({
          email: `${phone}@poolgo.app`,
          password: `PG_${phone}_secure`,
        });
      } catch {
        // User doesn't exist — auto register
        response = await register({
          name: `User ${phone.slice(-4)}`,
          email: `${phone}@poolgo.app`,
          phone: phone,
          password: `PG_${phone}_secure`,
          user_type: 'rider',
        });
      }

      const { token, user } = response.data;
      await AsyncStorage.setItem('poolgo_token', token);
      await AsyncStorage.setItem('poolgo_phone', phone);

      dispatch(setCredentials({ user, token, phone }));
      if (user) dispatch(setProfile(user));

    } catch (error) {
      Alert.alert('Login Failed', error.message || 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    setOtp(['', '', '', '']);
    inputs.current[0]?.focus();
    startTimer();
    Alert.alert('OTP Resent', `New OTP sent to +91 ${phone}\n\nDemo OTP: 1234`);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Back button */}
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={24} color="#333" />
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.lockIcon}>🔐</Text>
        <Text style={styles.title}>Verify OTP</Text>
        <Text style={styles.subtitle}>
          Enter the 4-digit OTP sent to
        </Text>
        <Text style={styles.phone}>+91 {phone}</Text>
        <Text style={styles.demoNote}>Demo OTP: 1234</Text>

        {/* OTP boxes */}
        <View style={styles.otpRow}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={ref => inputs.current[index] = ref}
              style={[styles.otpBox, digit && styles.otpBoxFilled]}
              value={digit}
              onChangeText={text => handleChange(text, index)}
              onKeyPress={e => handleKeyPress(e, index)}
              keyboardType="number-pad"
              maxLength={1}
              textAlign="center"
              selectTextOnFocus
            />
          ))}
        </View>

        {/* Timer */}
        <View style={styles.timerRow}>
          {!canResend ? (
            <Text style={styles.timerText}>
              Resend OTP in <Text style={styles.timerNum}>{timer}s</Text>
            </Text>
          ) : (
            <TouchableOpacity onPress={handleResend}>
              <Text style={styles.resendText}>Resend OTP</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Verify button */}
        <TouchableOpacity
          style={[styles.verifyBtn, otp.join('').length < 4 && styles.verifyBtnDisabled]}
          onPress={handleVerify}
          disabled={loading || otp.join('').length < 4}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.verifyBtnText}>Verify & Login</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.changeNum}>Change number</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  backBtn: {
    position: 'absolute', top: 50, left: 20,
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#f5f5f5', justifyContent: 'center',
    alignItems: 'center', zIndex: 10,
  },
  content: {
    flex: 1, padding: 24, alignItems: 'center',
    justifyContent: 'center',
  },
  lockIcon: { fontSize: 56, marginBottom: 20 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  subtitle: { color: '#888', fontSize: 15 },
  phone: { fontWeight: '700', fontSize: 17, color: '#333', marginTop: 4 },
  demoNote: {
    color: '#6C47FF', fontSize: 13, fontWeight: '600',
    marginTop: 6, marginBottom: 30,
  },
  otpRow: { flexDirection: 'row', gap: 14, marginBottom: 24 },
  otpBox: {
    width: 62, height: 68, borderRadius: 14,
    borderWidth: 2, borderColor: '#eee',
    fontSize: 28, fontWeight: 'bold', color: '#333',
    backgroundColor: '#fafafa',
  },
  otpBoxFilled: {
    borderColor: '#6C47FF', backgroundColor: '#f0edff',
  },
  timerRow: { marginBottom: 24 },
  timerText: { color: '#888', fontSize: 14 },
  timerNum: { color: '#6C47FF', fontWeight: '700' },
  resendText: { color: '#6C47FF', fontWeight: '700', fontSize: 14 },
  verifyBtn: {
    backgroundColor: '#6C47FF', borderRadius: 14,
    padding: 16, width: '100%', alignItems: 'center', marginBottom: 16,
  },
  verifyBtnDisabled: { backgroundColor: '#c5b8f5' },
  verifyBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  changeNum: { color: '#888', fontSize: 14 },
});