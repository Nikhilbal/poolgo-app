import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Switch
} from 'react-native';
import {
  calculateFare,
  calculateDriverRevenue,
  detectSurge,
  calculateCarpoolFare,
  estimateMonthlyEarnings,
} from '../utils/PoolGoFareCalculator';

const VEHICLES = ['bike', 'auto', 'car', 'suv'];

export default function FareCalculatorScreen() {
  const [vehicle, setVehicle] = useState('car');
  const [distance, setDistance] = useState(10);
  const [duration, setDuration] = useState(30);
  const [passengers, setPassengers] = useState(2);
  const [hasSubscription, setHasSubscription] = useState(false);
  const [fare, setFare] = useState(null);
  const [driverRevenue, setDriverRevenue] = useState(null);
  const [surge, setSurge] = useState({ multiplier: 1.0, reason: 'Normal pricing' });

  useEffect(() => {
    const detectedSurge = detectSurge();
    setSurge(detectedSurge);
  }, []);

  const calculate = () => {
    const result = calculateFare({
      vehicleType: vehicle,
      distanceKm: distance,
      durationMinutes: duration,
      surgeMultiplier: surge.multiplier,
      waitingMinutes: 3,
      discountAmount: 0,
      passengers,
    });
    setFare(result);

    const revenue = calculateDriverRevenue({
      totalFare: result.totalFare,
      vehicleType: vehicle,
      hasSubscription,
    });
    setDriverRevenue(revenue);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Fare Calculator</Text>
        <Text style={styles.subtitle}>PoolGo pricing engine</Text>
      </View>

      <View style={styles.card}>
        {/* Vehicle Selection */}
        <Text style={styles.label}>Vehicle Type</Text>
        <View style={styles.vehicleRow}>
          {VEHICLES.map(v => (
            <TouchableOpacity
              key={v}
              style={[styles.chip, vehicle === v && styles.chipActive]}
              onPress={() => setVehicle(v)}
            >
              <Text style={[styles.chipText, vehicle === v && styles.chipTextActive]}>
                {v.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Distance */}
        <Text style={styles.label}>Distance: {distance} km</Text>
        <View style={styles.sliderRow}>
          <TouchableOpacity style={styles.btn} onPress={() => setDistance(Math.max(1, distance - 1))}>
            <Text style={styles.btnText}>−</Text>
          </TouchableOpacity>
          <View style={styles.sliderTrack}>
            <Text style={styles.sliderValue}>{distance} km</Text>
          </View>
          <TouchableOpacity style={styles.btn} onPress={() => setDistance(distance + 1)}>
            <Text style={styles.btnText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Duration */}
        <Text style={styles.label}>Duration: {duration} mins</Text>
        <View style={styles.sliderRow}>
          <TouchableOpacity style={styles.btn} onPress={() => setDuration(Math.max(5, duration - 5))}>
            <Text style={styles.btnText}>−</Text>
          </TouchableOpacity>
          <View style={styles.sliderTrack}>
            <Text style={styles.sliderValue}>{duration} mins</Text>
          </View>
          <TouchableOpacity style={styles.btn} onPress={() => setDuration(duration + 5)}>
            <Text style={styles.btnText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Passengers */}
        <Text style={styles.label}>Passengers: {passengers}</Text>
        <View style={styles.sliderRow}>
          <TouchableOpacity style={styles.btn} onPress={() => setPassengers(Math.max(1, passengers - 1))}>
            <Text style={styles.btnText}>−</Text>
          </TouchableOpacity>
          <View style={styles.sliderTrack}>
            <Text style={styles.sliderValue}>{passengers} people</Text>
          </View>
          <TouchableOpacity style={styles.btn} onPress={() => setPassengers(Math.min(6, passengers + 1))}>
            <Text style={styles.btnText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Subscription Toggle */}
        <View style={styles.toggleRow}>
          <Text style={styles.label}>Driver has subscription</Text>
          <Switch
            value={hasSubscription}
            onValueChange={setHasSubscription}
            trackColor={{ true: '#6C47FF' }}
          />
        </View>

        {/* Surge indicator */}
        {surge.multiplier > 1 && (
          <View style={styles.surgeBox}>
            <Text style={styles.surgeText}>
              ⚡ {surge.reason} — {surge.multiplier}x surge
            </Text>
          </View>
        )}

        <TouchableOpacity style={styles.calculateBtn} onPress={calculate}>
          <Text style={styles.calculateBtnText}>Calculate Fare</Text>
        </TouchableOpacity>
      </View>

      {/* Results */}
      {fare && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Fare Breakdown</Text>

          {Object.entries(fare.breakdown).map(([key, value]) => (
            <View key={key} style={styles.breakdownRow}>
              <Text style={styles.breakdownKey}>
                {key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}
              </Text>
              <Text style={styles.breakdownValue}>{value}</Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Fare</Text>
            <Text style={styles.totalValue}>₹{fare.totalWithGST}</Text>
          </View>

          {passengers > 1 && (
            <View style={styles.perPersonRow}>
              <Text style={styles.perPersonLabel}>Per Person ({passengers} sharing)</Text>
              <Text style={styles.perPersonValue}>₹{fare.farePerPerson}</Text>
            </View>
          )}
        </View>
      )}

      {/* Driver Revenue */}
      {driverRevenue && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Driver Earnings</Text>
          <Text style={styles.revenueModel}>Model: {driverRevenue.model}</Text>
          <Text style={styles.revenueMessage}>{driverRevenue.message}</Text>

          <View style={styles.revenueRow}>
            <Text style={styles.revenueLabel}>Gross Fare</Text>
            <Text style={styles.revenueValue}>₹{driverRevenue.grossFare}</Text>
          </View>
          <View style={styles.revenueRow}>
            <Text style={styles.revenueLabel}>Platform Fee</Text>
            <Text style={[styles.revenueValue, { color: '#ff4444' }]}>
              −₹{driverRevenue.platformFee}
            </Text>
          </View>
          <View style={styles.revenueRow}>
            <Text style={styles.revenueLabel}>Driver Earns</Text>
            <Text style={[styles.revenueValue, { color: '#2e7d32' }]}>
              ₹{driverRevenue.driverEarning}
            </Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#6C47FF', padding: 20, paddingTop: 50 },
  title: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  subtitle: { color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  card: {
    backgroundColor: '#fff', margin: 16, borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  label: { fontSize: 14, color: '#888', marginBottom: 8, marginTop: 12 },
  vehicleRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: '#ddd', backgroundColor: '#fafafa',
  },
  chipActive: { backgroundColor: '#6C47FF', borderColor: '#6C47FF' },
  chipText: { color: '#666', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  sliderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  btn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#6C47FF', justifyContent: 'center', alignItems: 'center',
  },
  btnText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  sliderTrack: {
    flex: 1, backgroundColor: '#f0edff', borderRadius: 10,
    padding: 10, alignItems: 'center',
  },
  sliderValue: { color: '#6C47FF', fontWeight: '600' },
  toggleRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: 12,
  },
  surgeBox: {
    backgroundColor: '#fff3e0', borderRadius: 10, padding: 12, marginTop: 12,
  },
  surgeText: { color: '#e65100', fontWeight: '600' },
  calculateBtn: {
    backgroundColor: '#6C47FF', borderRadius: 12,
    padding: 16, alignItems: 'center', marginTop: 16,
  },
  calculateBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#333', marginBottom: 14 },
  breakdownRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: '#f0f0f0',
  },
  breakdownKey: { color: '#888', fontSize: 13, flex: 1 },
  breakdownValue: { color: '#333', fontSize: 13, fontWeight: '500', flex: 1, textAlign: 'right' },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 17, fontWeight: 'bold', color: '#333' },
  totalValue: { fontSize: 24, fontWeight: 'bold', color: '#6C47FF' },
  perPersonRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginTop: 8, backgroundColor: '#f0edff', borderRadius: 10, padding: 12,
  },
  perPersonLabel: { color: '#6C47FF', fontWeight: '600' },
  perPersonValue: { color: '#6C47FF', fontWeight: 'bold', fontSize: 18 },
  revenueModel: { color: '#6C47FF', fontWeight: '600', marginBottom: 4 },
  revenueMessage: { color: '#888', fontSize: 13, marginBottom: 12 },
  revenueRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: '#f0f0f0',
  },
  revenueLabel: { color: '#666' },
  revenueValue: { fontWeight: 'bold', fontSize: 16 },
});