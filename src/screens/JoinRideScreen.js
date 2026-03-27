import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import OTPVerification from '../components/OTPVerification';
import SafetyGuidelines from '../components/SafetyGuidelines';
import { bookRide } from '../services/api';
import { useSelector } from 'react-redux';

export default function JoinRideScreen({ route, navigation }) {
  const { ride } = route.params;
  const user = useSelector(state => state.auth.user);
  const [showSafety, setShowSafety] = useState(false);
  const [showOTP, setShowOTP] = useState(false);
  const [loading, setLoading] = useState(false);
  const [safetyAccepted, setSafetyAccepted] = useState(false);

  const handleJoinPress = () => {
    if (!safetyAccepted) {
      setShowSafety(true);
    } else {
      setShowOTP(true);
    }
  };

  const handleSafetyAccepted = () => {
    setSafetyAccepted(true);
    setShowSafety(false);
    setShowOTP(true);
  };

  const handleOTPVerified = async () => {
    setShowOTP(false);
    setLoading(true);
    try {
      await bookRide({
        ride_id: ride.id,
        seats: 1,
        pickup_lat: ride.origin_lat,
        pickup_lng: ride.origin_lng,
        pickup_name: ride.origin_name,
        amount_paid: ride.price_per_seat,
        payment_id: `CASH_${Date.now()}`,
      });

      Alert.alert(
        '🎉 Ride Booked!',
        `You have successfully joined the ride from ${ride.origin_name} to ${ride.destination_name}.\n\nDriver: ${ride.driver_name}\nDeparture: ${new Date(ride.departure_time).toLocaleString()}\nFare: ₹${ride.price_per_seat}`,
        [{ text: 'OK', onPress: () => navigation.navigate('MainTabs') }]
      );
    } catch (error) {
      Alert.alert('Booking Failed', error.response?.data?.error || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ride Details</Text>
      </View>

      <ScrollView>
        {/* Driver Card */}
        <View style={styles.driverCard}>
          <View style={styles.driverAvatar}>
            <Text style={styles.driverAvatarText}>
              {ride.driver_name?.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.driverInfo}>
            <Text style={styles.driverName}>{ride.driver_name}</Text>
            <Text style={styles.driverRating}>★ {ride.driver_rating} rating</Text>
            {ride.aadhaar_verified && (
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>✓ Aadhaar Verified</Text>
              </View>
            )}
          </View>
          <Text style={styles.price}>₹{ride.price_per_seat}</Text>
        </View>

        {/* Route */}
        <View style={styles.routeCard}>
          <Text style={styles.cardTitle}>Route</Text>
          <View style={styles.routePoint}>
            <View style={styles.dotGreen} />
            <View>
              <Text style={styles.routeLabel}>Pickup</Text>
              <Text style={styles.routeText}>{ride.origin_name}</Text>
            </View>
          </View>
          <View style={styles.routeConnector} />
          <View style={styles.routePoint}>
            <View style={styles.dotRed} />
            <View>
              <Text style={styles.routeLabel}>Drop</Text>
              <Text style={styles.routeText}>{ride.destination_name}</Text>
            </View>
          </View>
          <View style={styles.routeMeta}>
            <View style={styles.metaItem}>
              <Text style={styles.metaIcon}>⏰</Text>
              <Text style={styles.metaText}>
                {new Date(ride.departure_time).toLocaleTimeString([], {
                  hour: '2-digit', minute: '2-digit'
                })}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaIcon}>💺</Text>
              <Text style={styles.metaText}>{ride.available_seats} seats left</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaIcon}>🚗</Text>
              <Text style={styles.metaText}>{ride.vehicle_type || 'Car'}</Text>
            </View>
          </View>
        </View>

        {/* Safety notice */}
        <View style={styles.safetyNotice}>
          <Text style={styles.safetyNoticeTitle}>🛡️ Safety First</Text>
          <Text style={styles.safetyNoticeText}>
            • You will be required to verify with a 4-digit OTP when boarding{'\n'}
            • Share your live location with family before starting{'\n'}
            • Rate your driver after the ride completes
            {ride.vehicle_type === 'bike' && '\n• ⛑️ Bring and wear a helmet — mandatory for bike rides'}
          </Text>
        </View>

        {/* Fare breakdown */}
        <View style={styles.fareCard}>
          <Text style={styles.cardTitle}>Fare Details</Text>
          <View style={styles.fareRow}>
            <Text style={styles.fareKey}>Ride fare</Text>
            <Text style={styles.fareVal}>₹{ride.price_per_seat}</Text>
          </View>
          <View style={styles.fareRow}>
            <Text style={styles.fareKey}>Platform fee</Text>
            <Text style={styles.fareVal}>₹5</Text>
          </View>
          <View style={[styles.fareRow, styles.fareTotalRow]}>
            <Text style={styles.fareTotalKey}>Total</Text>
            <Text style={styles.fareTotalVal}>₹{ride.price_per_seat + 5}</Text>
          </View>

          <Text style={styles.paymentLabel}>Payment Options</Text>
          <View style={styles.paymentRow}>
            {['💵 Cash', '📱 UPI', '📷 QR'].map((method) => (
              <View key={method} style={styles.paymentChip}>
                <Text style={styles.paymentChipText}>{method}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Join button */}
        <TouchableOpacity
          style={styles.joinBtn}
          onPress={handleJoinPress}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.joinBtnText}>
                {safetyAccepted ? 'Verify OTP & Join' : 'Read Safety & Join'}
              </Text>
              <Ionicons name="shield-checkmark" size={20} color="#fff" />
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Safety Guidelines Modal */}
      <SafetyGuidelines
        visible={showSafety}
        vehicleType={ride.vehicle_type || 'car'}
        isDriver={false}
        onAccept={handleSafetyAccepted}
        onClose={() => setShowSafety(false)}
      />

      {/* OTP Modal */}
      <OTPVerification
        visible={showOTP}
        phone={user?.phone}
        title="Verify to Join Ride"
        purpose="ride"
        onVerified={handleOTPVerified}
        onClose={() => setShowOTP(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    backgroundColor: '#6C47FF', paddingTop: 50,
    paddingBottom: 16, paddingHorizontal: 16,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  driverCard: {
    backgroundColor: '#fff', margin: 12,
    borderRadius: 16, padding: 16,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  driverAvatar: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#6C47FF',
    justifyContent: 'center', alignItems: 'center',
  },
  driverAvatarText: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  driverInfo: { flex: 1 },
  driverName: { fontSize: 17, fontWeight: 'bold', color: '#333' },
  driverRating: { color: '#f5a623', marginTop: 2 },
  verifiedBadge: {
    backgroundColor: '#e8f5e9', paddingHorizontal: 8,
    paddingVertical: 3, borderRadius: 6, marginTop: 4, alignSelf: 'flex-start',
  },
  verifiedText: { color: '#2e7d32', fontSize: 12 },
  price: { fontSize: 24, fontWeight: 'bold', color: '#6C47FF' },
  routeCard: {
    backgroundColor: '#fff', marginHorizontal: 12,
    marginBottom: 12, borderRadius: 16, padding: 16,
  },
  cardTitle: { fontWeight: 'bold', color: '#333', fontSize: 16, marginBottom: 14 },
  routePoint: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dotGreen: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#4CAF50' },
  dotRed: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#FF4444' },
  routeLabel: { fontSize: 11, color: '#888' },
  routeText: { fontSize: 15, fontWeight: '600', color: '#333' },
  routeConnector: {
    width: 2, height: 24, backgroundColor: '#ddd',
    marginLeft: 5, marginVertical: 4,
  },
  routeMeta: { flexDirection: 'row', gap: 16, marginTop: 14 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaIcon: { fontSize: 16 },
  metaText: { color: '#555', fontSize: 13 },
  safetyNotice: {
    backgroundColor: '#f0f7ff', marginHorizontal: 12,
    marginBottom: 12, borderRadius: 16, padding: 16,
    borderLeftWidth: 4, borderLeftColor: '#6C47FF',
  },
  safetyNoticeTitle: { fontWeight: 'bold', color: '#333', marginBottom: 8 },
  safetyNoticeText: { color: '#555', fontSize: 13, lineHeight: 22 },
  fareCard: {
    backgroundColor: '#fff', marginHorizontal: 12,
    marginBottom: 12, borderRadius: 16, padding: 16,
  },
  fareRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  fareKey: { color: '#888' },
  fareVal: { color: '#333' },
  fareTotalRow: { borderTopWidth: 1, borderTopColor: '#eee', marginTop: 4, paddingTop: 10 },
  fareTotalKey: { fontWeight: 'bold', color: '#333' },
  fareTotalVal: { fontWeight: 'bold', color: '#6C47FF', fontSize: 18 },
  paymentLabel: { color: '#888', fontSize: 13, marginTop: 12, marginBottom: 8 },
  paymentRow: { flexDirection: 'row', gap: 8 },
  paymentChip: {
    backgroundColor: '#f0edff', paddingHorizontal: 12,
    paddingVertical: 8, borderRadius: 20,
  },
  paymentChipText: { color: '#6C47FF', fontWeight: '500' },
  joinBtn: {
    backgroundColor: '#6C47FF', margin: 12,
    borderRadius: 14, padding: 18,
    flexDirection: 'row', justifyContent: 'center',
    alignItems: 'center', gap: 8, marginBottom: 30,
  },
  joinBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});