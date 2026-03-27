import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, Alert, Modal, ActivityIndicator
} from 'react-native';

export default function OTPVerification({
  visible, onVerified, onClose,
  phone, title = 'Verify OTP', purpose = 'ride'
}) {
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  // For demo, OTP is always 1234
  const DEMO_OTP = '1234';
  const inputs = useRef([]);

  useEffect(() => {
    if (visible) {
      setOtp(['', '', '', '']);
      setTimer(30);
      setCanResend(false);
      startTimer();
    }
  }, [visible]);

  const startTimer = () => {
    let t = 30;
    const interval = setInterval(() => {
      t -= 1;
      setTimer(t);
      if (t === 0) {
        setCanResend(true);
        clearInterval(interval);
      }
    }, 1000);
  };

  const handleChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    if (text && index < 3) {
      inputs.current[index + 1]?.focus();
    }
    if (!text && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const enteredOtp = otp.join('');
    if (enteredOtp.length < 4) {
      Alert.alert('Enter complete 4-digit OTP');
      return;
    }
    setLoading(true);
    // Simulate API call
    await new Promise(r => setTimeout(r, 1000));
    setLoading(false);

    if (enteredOtp === DEMO_OTP) {
      onVerified();
    } else {
      Alert.alert('Invalid OTP', 'Please enter the correct OTP.\n\n(Demo OTP: 1234)');
      setOtp(['', '', '', '']);
      inputs.current[0]?.focus();
    }
  };

  const handleResend = () => {
    setOtp(['', '', '', '']);
    setCanResend(false);
    setTimer(30);
    startTimer();
    Alert.alert('OTP Sent', `New OTP sent to ${phone}\n\n(Demo OTP: 1234)`);
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>

          <Text style={styles.lockIcon}>🔐</Text>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>
            OTP sent to {phone || 'your phone'}
          </Text>
          <Text style={styles.demoNote}>(Demo OTP: 1234)</Text>

          {/* OTP Input */}
          <View style={styles.otpRow}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={ref => inputs.current[index] = ref}
                style={[styles.otpBox, digit && styles.otpBoxFilled]}
                value={digit}
                onChangeText={text => handleChange(text.slice(-1), index)}
                keyboardType="number-pad"
                maxLength={1}
                textAlign="center"
              />
            ))}
          </View>

          {/* Timer / Resend */}
          <View style={styles.timerRow}>
            {!canResend ? (
              <Text style={styles.timerText}>
                Resend OTP in {timer}s
              </Text>
            ) : (
              <TouchableOpacity onPress={handleResend}>
                <Text style={styles.resendText}>Resend OTP</Text>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={styles.verifyBtn}
            onPress={handleVerify}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.verifyBtnText}>Verify & Continue</Text>
            }
          </TouchableOpacity>

          {purpose === 'ride' && (
            <Text style={styles.noteText}>
              🛡️ OTP verification ensures only confirmed passengers board the ride
            </Text>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 28, alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute', top: 16, right: 20,
    padding: 8,
  },
  closeBtnText: { fontSize: 18, color: '#999' },
  lockIcon: { fontSize: 48, marginBottom: 12 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#333', marginBottom: 6 },
  subtitle: { color: '#666', fontSize: 15, marginBottom: 4 },
  demoNote: { color: '#6C47FF', fontSize: 13, marginBottom: 24, fontWeight: '600' },
  otpRow: { flexDirection: 'row', gap: 14, marginBottom: 20 },
  otpBox: {
    width: 56, height: 60, borderRadius: 12,
    borderWidth: 2, borderColor: '#ddd',
    fontSize: 24, fontWeight: 'bold', color: '#333',
    backgroundColor: '#fafafa',
  },
  otpBoxFilled: { borderColor: '#6C47FF', backgroundColor: '#f0edff' },
  timerRow: { marginBottom: 20 },
  timerText: { color: '#888', fontSize: 14 },
  resendText: { color: '#6C47FF', fontSize: 14, fontWeight: '600' },
  verifyBtn: {
    backgroundColor: '#6C47FF', borderRadius: 12,
    padding: 16, width: '100%', alignItems: 'center',
    marginBottom: 16,
  },
  verifyBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  noteText: {
    color: '#888', fontSize: 12, textAlign: 'center', lineHeight: 18,
  },
});