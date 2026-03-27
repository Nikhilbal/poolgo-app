import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Alert, Modal
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useSelector } from 'react-redux';

const PLANS = [
  {
    id: 'basic',
    name: 'Basic Pass',
    price: 999,
    period: 'month',
    color: '#4CAF50',
    features: [
      '20 rides per month',
      'Car & Auto only',
      'Priority booking',
      '10% discount on all rides',
    ],
  },
  {
    id: 'premium',
    name: 'Premium Pass',
    price: 1499,
    period: 'month',
    color: '#6C47FF',
    features: [
      '40 rides per month',
      'All vehicle types',
      'Priority booking',
      '20% discount on all rides',
      'Free cancellation',
    ],
    popular: true,
  },
  {
    id: 'elite',
    name: 'Elite Pass',
    price: 1999,
    period: 'month',
    color: '#FF6B35',
    features: [
      'Unlimited rides',
      'All vehicle types',
      'Instant booking',
      '30% discount on all rides',
      'Free cancellation',
      'Dedicated support',
      'Outstation discounts',
    ],
  },
];

export default function SubscriptionScreen() {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showQR, setShowQR] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const user = useSelector((state) => state.auth.user);

  const qrData = selectedPlan ? JSON.stringify({
    app: 'PoolGo',
    type: 'subscription',
    plan: selectedPlan.name,
    amount: selectedPlan.price,
    userId: user?.id,
    upiId: 'poolgo@upi',
    timestamp: new Date().toISOString(),
  }) : '';

  const handleSubscribe = (plan) => {
    setSelectedPlan(plan);
    setShowPaymentModal(true);
  };

  const handlePayment = () => {
    setShowPaymentModal(false);
    if (paymentMethod === 'qr') {
      setShowQR(true);
    } else {
      Alert.alert(
        'Payment Initiated',
        `₹${selectedPlan.price} payment via ${paymentMethod.toUpperCase()} initiated.\n\nYour ${selectedPlan.name} will be activated instantly after payment confirmation.`,
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🎟️ Power Pass</Text>
        <Text style={styles.subtitle}>Save more, ride more every day</Text>
      </View>

      {/* Benefits Banner */}
      <View style={styles.banner}>
        <Text style={styles.bannerText}>
          💡 Subscribers save an average of ₹2,000/month on daily commutes
        </Text>
      </View>

      {/* Plans */}
      {PLANS.map((plan) => (
        <View
          key={plan.id}
          style={[styles.planCard, plan.popular && styles.planCardPopular]}
        >
          {plan.popular && (
            <View style={styles.popularBadge}>
              <Text style={styles.popularBadgeText}>MOST POPULAR</Text>
            </View>
          )}

          <View style={styles.planHeader}>
            <View>
              <Text style={[styles.planName, { color: plan.color }]}>
                {plan.name}
              </Text>
              <Text style={styles.planPrice}>
                ₹{plan.price}
                <Text style={styles.planPeriod}>/{plan.period}</Text>
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.subscribeBtn, { backgroundColor: plan.color }]}
              onPress={() => handleSubscribe(plan)}
            >
              <Text style={styles.subscribeBtnText}>Subscribe</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.featuresList}>
            {plan.features.map((feature, index) => (
              <View key={index} style={styles.featureRow}>
                <Text style={[styles.featureTick, { color: plan.color }]}>✓</Text>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>
        </View>
      ))}

      {/* Payment Modal */}
      <Modal visible={showPaymentModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Choose Payment Method
            </Text>
            <Text style={styles.modalSubtitle}>
              {selectedPlan?.name} — ₹{selectedPlan?.price}/month
            </Text>

            {[
              { id: 'upi', label: 'UPI', icon: '📱', desc: 'Pay via any UPI app' },
              { id: 'qr', label: 'QR Code', icon: '📷', desc: 'Scan QR to pay' },
              { id: 'cash', label: 'Cash', icon: '💵', desc: 'Pay at pickup point' },
            ].map((method) => (
              <TouchableOpacity
                key={method.id}
                style={[
                  styles.paymentOption,
                  paymentMethod === method.id && styles.paymentOptionActive
                ]}
                onPress={() => setPaymentMethod(method.id)}
              >
                <Text style={styles.paymentIcon}>{method.icon}</Text>
                <View style={styles.paymentInfo}>
                  <Text style={styles.paymentLabel}>{method.label}</Text>
                  <Text style={styles.paymentDesc}>{method.desc}</Text>
                </View>
                <View style={[
                  styles.radio,
                  paymentMethod === method.id && styles.radioActive
                ]} />
              </TouchableOpacity>
            ))}

            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowPaymentModal(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.payBtn}
                onPress={handlePayment}
              >
                <Text style={styles.payBtnText}>
                  {paymentMethod === 'qr' ? 'Show QR' : 'Pay Now'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* QR Code Modal */}
      <Modal visible={showQR} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.qrCard}>
            <Text style={styles.qrTitle}>Scan to Pay</Text>
            <Text style={styles.qrSubtitle}>
              {selectedPlan?.name} — ₹{selectedPlan?.price}
            </Text>

            <View style={styles.qrBox}>
              <QRCode
                value={qrData || 'poolgo-payment'}
                size={200}
                color="#333"
                backgroundColor="white"
              />
            </View>

            <Text style={styles.qrUpi}>UPI ID: poolgo@upi</Text>
            <Text style={styles.qrNote}>
              Scan with any UPI app — GPay, PhonePe, Paytm, BHIM
            </Text>

            <TouchableOpacity
              style={styles.qrDoneBtn}
              onPress={() => {
                setShowQR(false);
                Alert.alert(
                  'Payment Pending',
                  'Once payment is confirmed, your pass will be activated within 5 minutes.',
                  [{ text: 'OK' }]
                );
              }}
            >
              <Text style={styles.qrDoneBtnText}>Done — Payment Sent</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowQR(false)}>
              <Text style={styles.qrClose}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#6C47FF', padding: 20, paddingTop: 50 },
  title: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  subtitle: { color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  banner: {
    backgroundColor: '#fff3e0', margin: 16, borderRadius: 12,
    padding: 14, borderLeftWidth: 4, borderLeftColor: '#FF6B35',
  },
  bannerText: { color: '#e65100', fontSize: 14, fontWeight: '500' },
  planCard: {
    backgroundColor: '#fff', margin: 16, marginTop: 0,
    borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  planCardPopular: {
    borderWidth: 2, borderColor: '#6C47FF',
  },
  popularBadge: {
    backgroundColor: '#6C47FF', alignSelf: 'flex-start',
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 8, marginBottom: 10,
  },
  popularBadgeText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  planHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 14,
  },
  planName: { fontSize: 18, fontWeight: 'bold' },
  planPrice: { fontSize: 26, fontWeight: 'bold', color: '#333', marginTop: 2 },
  planPeriod: { fontSize: 14, color: '#888', fontWeight: 'normal' },
  subscribeBtn: {
    paddingHorizontal: 20, paddingVertical: 10,
    borderRadius: 10,
  },
  subscribeBtnText: { color: '#fff', fontWeight: '600' },
  featuresList: { gap: 8 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  featureTick: { fontWeight: 'bold', fontSize: 16 },
  featureText: { color: '#555', fontSize: 14 },
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#fff', borderTopLeftRadius: 24,
    borderTopRightRadius: 24, padding: 24,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  modalSubtitle: { color: '#6C47FF', fontWeight: '600', marginBottom: 20 },
  paymentOption: {
    flexDirection: 'row', alignItems: 'center',
    padding: 14, borderRadius: 12, borderWidth: 1,
    borderColor: '#eee', marginBottom: 10, gap: 12,
  },
  paymentOptionActive: { borderColor: '#6C47FF', backgroundColor: '#f0edff' },
  paymentIcon: { fontSize: 24 },
  paymentInfo: { flex: 1 },
  paymentLabel: { fontWeight: '600', color: '#333' },
  paymentDesc: { color: '#888', fontSize: 13 },
  radio: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: '#ddd',
  },
  radioActive: { borderColor: '#6C47FF', backgroundColor: '#6C47FF' },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: {
    flex: 1, padding: 16, borderRadius: 12,
    borderWidth: 1, borderColor: '#ddd', alignItems: 'center',
  },
  cancelBtnText: { color: '#666', fontWeight: '600' },
  payBtn: {
    flex: 1, backgroundColor: '#6C47FF',
    padding: 16, borderRadius: 12, alignItems: 'center',
  },
  payBtnText: { color: '#fff', fontWeight: '600' },
  qrCard: {
    backgroundColor: '#fff', margin: 20, borderRadius: 24,
    padding: 24, alignItems: 'center',
  },
  qrTitle: { fontSize: 22, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  qrSubtitle: { color: '#6C47FF', fontWeight: '600', marginBottom: 20 },
  qrBox: {
    padding: 16, backgroundColor: '#fff',
    borderRadius: 16, borderWidth: 1, borderColor: '#eee',
    marginBottom: 16,
  },
  qrUpi: { fontWeight: 'bold', color: '#333', fontSize: 16, marginBottom: 8 },
  qrNote: { color: '#888', fontSize: 13, textAlign: 'center', marginBottom: 20 },
  qrDoneBtn: {
    backgroundColor: '#6C47FF', borderRadius: 12,
    padding: 16, width: '100%', alignItems: 'center', marginBottom: 12,
  },
  qrDoneBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  qrClose: { color: '#888', fontSize: 14 },
});