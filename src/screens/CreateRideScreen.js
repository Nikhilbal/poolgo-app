import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
//import MapPicker from '../components/MapPicker';
import SafetyGuidelines from '../components/SafetyGuidelines';
import { createRide } from '../services/api';
import { calculateFare } from '../utils/PoolGoFareCalculator';

const VEHICLE_TYPES = [
  { type: 'bike', icon: '🏍️', label: 'Bike' },
  { type: 'auto', icon: '🛺', label: 'Auto' },
  { type: 'car', icon: '🚗', label: 'Car' },
  { type: 'suv', icon: '🚙', label: 'SUV' },
];

export default function CreateRideScreen({ navigation }) {
  const [pickup, setPickup] = useState(null);
  const [dropoff, setDropoff] = useState(null);
  const [vehicleType, setVehicleType] = useState('car');
  const [seats, setSeats] = useState(2);
  const [departureTime, setDepartureTime] = useState('08:00');
  const [isRecurring, setIsRecurring] = useState(false);
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [showSafety, setShowSafety] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1=map, 2=details

  const estimatedFare = pickup && dropoff ? calculateFare({
    vehicleType,
    distanceKm: 10,
    durationMinutes: 30,
    surgeMultiplier: 1.0,
    passengers: seats,
  }) : null;

  const handleNext = () => {
    if (!pickup || !dropoff) {
      Alert.alert('Please select both pickup and drop locations');
      return;
    }
    setShowSafety(true);
  };

  const handleSafetyAccepted = () => {
    setShowSafety(false);
    setStep(2);
  };

  const handleCreateRide = async () => {
    if (!vehicleNumber) {
      Alert.alert('Please enter vehicle number');
      return;
    }
    setLoading(true);
    try {
      const today = new Date();
      const [hours, minutes] = departureTime.split(':');
      today.setHours(parseInt(hours), parseInt(minutes), 0);

      await createRide({
        origin_lat: pickup.lat,
        origin_lng: pickup.lng,
        origin_name: pickup.name,
        destination_lat: dropoff.lat,
        destination_lng: dropoff.lng,
        destination_name: dropoff.name,
        departure_time: today.toISOString(),
        total_seats: seats,
        price_per_seat: estimatedFare?.farePerPerson || 50,
        is_recurring: isRecurring,
        vehicle_type: vehicleType,
        vehicle_number: vehicleNumber,
      });

      Alert.alert(
        '🎉 Ride Created!',
        `Your ride from ${pickup.name} to ${dropoff.name} is now live. Passengers can now find and join your ride.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      // Check for cancellation limit error
      if (error.response?.data?.error?.includes('cancellation')) {
        Alert.alert(
          '⚠️ Ride Creation Blocked',
          'You have cancelled more than 2 rides in the last 24 hours. Please wait 24 hours before creating a new ride.'
        );
      } else {
        Alert.alert('Failed to create ride', error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (step === 1) {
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
          <Text style={styles.headerTitle}>Create a Ride</Text>
        </View>

        {/* Map */}
        <View style={styles.mapContainer}>
          <MapPicker
            pickup={pickup}
            dropoff={dropoff}
            onPickupChange={setPickup}
            onDropoffChange={setDropoff}
          />
        </View>

        {/* Vehicle Type */}
        <View style={styles.vehicleCard}>
          <Text style={styles.cardLabel}>Vehicle Type</Text>
          <View style={styles.vehicleRow}>
            {VEHICLE_TYPES.map(v => (
              <TouchableOpacity
                key={v.type}
                style={[styles.vehicleBtn, vehicleType === v.type && styles.vehicleBtnActive]}
                onPress={() => setVehicleType(v.type)}
              >
                <Text style={styles.vehicleIcon}>{v.icon}</Text>
                <Text style={[
                  styles.vehicleLabel,
                  vehicleType === v.type && styles.vehicleLabelActive
                ]}>
                  {v.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {estimatedFare && (
            <View style={styles.farePreview}>
              <Text style={styles.fareLabel}>Estimated fare per person</Text>
              <Text style={styles.fareValue}>₹{estimatedFare.farePerPerson}</Text>
            </View>
          )}

          <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
            <Text style={styles.nextBtnText}>Next — Add Details</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <SafetyGuidelines
          visible={showSafety}
          vehicleType={vehicleType}
          isDriver
          onAccept={handleSafetyAccepted}
          onClose={() => setShowSafety(false)}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => setStep(1)}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ride Details</Text>
      </View>

      <ScrollView style={styles.detailsScroll}>
        {/* Route Summary */}
        <View style={styles.routeSummary}>
          <View style={styles.routePoint}>
            <View style={styles.dotGreen} />
            <Text style={styles.routeText}>{pickup?.name}</Text>
          </View>
          <View style={styles.routeLine} />
          <View style={styles.routePoint}>
            <View style={styles.dotRed} />
            <Text style={styles.routeText}>{dropoff?.name}</Text>
          </View>
        </View>

        <View style={styles.formCard}>
          {/* Vehicle Number */}
          <Text style={styles.fieldLabel}>Vehicle Number</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. TS 09 AB 1234"
            value={vehicleNumber}
            onChangeText={setVehicleNumber}
            autoCapitalize="characters"
          />

          {/* Departure Time */}
          <Text style={styles.fieldLabel}>Departure Time</Text>
          <TextInput
            style={styles.input}
            placeholder="HH:MM (e.g. 08:30)"
            value={departureTime}
            onChangeText={setDepartureTime}
            keyboardType="numbers-and-punctuation"
          />

          {/* Seats */}
          <Text style={styles.fieldLabel}>Available Seats</Text>
          <View style={styles.seatsRow}>
            <TouchableOpacity
              style={styles.seatsBtn}
              onPress={() => setSeats(Math.max(1, seats - 1))}
            >
              <Text style={styles.seatsBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.seatsNum}>{seats}</Text>
            <TouchableOpacity
              style={styles.seatsBtn}
              onPress={() => setSeats(Math.min(6, seats + 1))}
            >
              <Text style={styles.seatsBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Recurring */}
          <View style={styles.recurringRow}>
            <Text style={styles.fieldLabel}>Daily Recurring Ride</Text>
            <TouchableOpacity
              style={[styles.toggle, isRecurring && styles.toggleOn]}
              onPress={() => setIsRecurring(!isRecurring)}
            >
              <View style={[styles.toggleKnob, isRecurring && styles.toggleKnobOn]} />
            </TouchableOpacity>
          </View>
          {isRecurring && (
            <Text style={styles.recurringNote}>
              This ride will repeat every weekday automatically
            </Text>
          )}

          {/* Fare Preview */}
          {estimatedFare && (
            <View style={styles.fareCard}>
              <Text style={styles.fareCardTitle}>Fare Breakdown</Text>
              <View style={styles.fareRow}>
                <Text style={styles.fareKey}>Base fare</Text>
                <Text style={styles.fareVal}>{estimatedFare.breakdown.baseFare}</Text>
              </View>
              <View style={styles.fareRow}>
                <Text style={styles.fareKey}>Distance (10 km)</Text>
                <Text style={styles.fareVal}>{estimatedFare.breakdown.distanceCharge}</Text>
              </View>
              <View style={[styles.fareRow, styles.fareTotalRow]}>
                <Text style={styles.fareTotalKey}>Per person</Text>
                <Text style={styles.fareTotalVal}>₹{estimatedFare.farePerPerson}</Text>
              </View>
            </View>
          )}

          {/* Bike helmet reminder */}
          {vehicleType === 'bike' && (
            <View style={styles.helmetReminder}>
              <Text style={styles.helmetReminderText}>
                ⛑️ Reminder: Both you and your passenger MUST wear helmets. Rides without helmets will be cancelled.
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.createBtn}
            onPress={handleCreateRide}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : (
                <>
                  <Text style={styles.createBtnText}>Create Ride</Text>
                  <Ionicons name="checkmark-circle" size={20} color="#fff" />
                </>
              )
            }
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  mapContainer: { height: 300 },
  vehicleCard: {
    backgroundColor: '#fff', margin: 12,
    borderRadius: 16, padding: 16,
  },
  cardLabel: { fontWeight: '600', color: '#333', marginBottom: 12 },
  vehicleRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  vehicleBtn: {
    flex: 1, alignItems: 'center', padding: 10,
    borderRadius: 12, borderWidth: 1, borderColor: '#eee',
  },
  vehicleBtnActive: { backgroundColor: '#f0edff', borderColor: '#6C47FF' },
  vehicleIcon: { fontSize: 24, marginBottom: 4 },
  vehicleLabel: { fontSize: 12, color: '#666' },
  vehicleLabelActive: { color: '#6C47FF', fontWeight: '600' },
  farePreview: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: '#f0edff', borderRadius: 10,
    padding: 12, marginBottom: 14,
  },
  fareLabel: { color: '#6C47FF' },
  fareValue: { color: '#6C47FF', fontWeight: 'bold', fontSize: 18 },
  nextBtn: {
    backgroundColor: '#6C47FF', borderRadius: 12,
    padding: 16, flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center', gap: 8,
  },
  nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  detailsScroll: { flex: 1 },
  routeSummary: {
    backgroundColor: '#fff', margin: 12,
    borderRadius: 16, padding: 16,
  },
  routePoint: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dotGreen: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#4CAF50' },
  dotRed: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#FF4444' },
  routeText: { fontSize: 15, color: '#333', fontWeight: '500' },
  routeLine: { width: 2, height: 20, backgroundColor: '#ddd', marginLeft: 5, marginVertical: 4 },
  formCard: { backgroundColor: '#fff', margin: 12, marginTop: 0, borderRadius: 16, padding: 16 },
  fieldLabel: { fontSize: 13, color: '#888', marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1, borderColor: '#eee', borderRadius: 10,
    padding: 14, fontSize: 15, backgroundColor: '#fafafa',
  },
  seatsRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 4 },
  seatsBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#6C47FF', justifyContent: 'center', alignItems: 'center',
  },
  seatsBtnText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  seatsNum: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  recurringRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  toggle: {
    width: 48, height: 28, borderRadius: 14,
    backgroundColor: '#ddd', justifyContent: 'center', padding: 2,
  },
  toggleOn: { backgroundColor: '#6C47FF' },
  toggleKnob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
  toggleKnobOn: { alignSelf: 'flex-end' },
  recurringNote: { color: '#6C47FF', fontSize: 12, marginTop: 4 },
  fareCard: {
    backgroundColor: '#f9f9f9', borderRadius: 10, padding: 14, marginTop: 16,
  },
  fareCardTitle: { fontWeight: '600', color: '#333', marginBottom: 10 },
  fareRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  fareKey: { color: '#888', fontSize: 13 },
  fareVal: { color: '#333', fontSize: 13 },
  fareTotalRow: { borderTopWidth: 1, borderTopColor: '#eee', marginTop: 6, paddingTop: 8 },
  fareTotalKey: { fontWeight: '600', color: '#333' },
  fareTotalVal: { fontWeight: 'bold', color: '#6C47FF', fontSize: 16 },
  helmetReminder: {
    backgroundColor: '#fff3e0', borderRadius: 10, padding: 12, marginTop: 12,
    borderLeftWidth: 4, borderLeftColor: '#FF9800',
  },
  helmetReminderText: { color: '#e65100', fontSize: 13, lineHeight: 18 },
  createBtn: {
    backgroundColor: '#6C47FF', borderRadius: 12,
    padding: 16, flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center',
    gap: 8, marginTop: 20, marginBottom: 10,
  },
  createBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});