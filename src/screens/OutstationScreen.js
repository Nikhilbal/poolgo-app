import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert
} from 'react-native';

const TRIP_TYPES = ['One Way', 'Round Trip'];

export default function OutstationScreen() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [tripType, setTripType] = useState('One Way');
  const [passengers, setPassengers] = useState(1);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Outstation Rides</Text>
        <Text style={styles.subtitle}>Travel between cities with co-passengers</Text>
      </View>

      <View style={styles.card}>
        {/* Trip Type */}
        <View style={styles.tripTypeRow}>
          {TRIP_TYPES.map(type => (
            <TouchableOpacity
              key={type}
              style={[styles.tripTypeBtn, tripType === type && styles.tripTypeBtnActive]}
              onPress={() => setTripType(type)}
            >
              <Text style={[styles.tripTypeText, tripType === type && styles.tripTypeTextActive]}>
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="From City (e.g. Hyderabad)"
          value={from}
          onChangeText={setFrom}
        />
        <TextInput
          style={styles.input}
          placeholder="To City (e.g. Bengaluru)"
          value={to}
          onChangeText={setTo}
        />
        <TextInput
          style={styles.input}
          placeholder="Departure Date (DD/MM/YYYY)"
          value={date}
          onChangeText={setDate}
        />
        {tripType === 'Round Trip' && (
          <TextInput
            style={styles.input}
            placeholder="Return Date (DD/MM/YYYY)"
            value={returnDate}
            onChangeText={setReturnDate}
          />
        )}

        <View style={styles.passengersRow}>
          <Text style={styles.label}>Passengers</Text>
          <View style={styles.counter}>
            <TouchableOpacity
              style={styles.counterBtn}
              onPress={() => setPassengers(Math.max(1, passengers - 1))}
            >
              <Text style={styles.counterBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.counterNum}>{passengers}</Text>
            <TouchableOpacity
              style={styles.counterBtn}
              onPress={() => setPassengers(Math.min(6, passengers + 1))}
            >
              <Text style={styles.counterBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.searchBtn}
          onPress={() => Alert.alert('Searching outstation rides...')}
        >
          <Text style={styles.searchBtnText}>Search Outstation Rides</Text>
        </TouchableOpacity>
      </View>

      {/* Popular Routes */}
      <Text style={styles.sectionTitle}>Popular Routes</Text>
      {[
        { from: 'Hyderabad', to: 'Bengaluru', price: '₹800', time: '8 hrs' },
        { from: 'Hyderabad', to: 'Chennai', price: '₹700', time: '7 hrs' },
        { from: 'Hyderabad', to: 'Pune', price: '₹600', time: '9 hrs' },
        { from: 'Hyderabad', to: 'Mumbai', price: '₹1200', time: '14 hrs' },
        { from: 'Hyderabad', to: 'Vijayawada', price: '₹350', time: '4 hrs' },
      ].map((route, index) => (
        <TouchableOpacity key={index} style={styles.routeCard}>
          <View>
            <Text style={styles.routeName}>{route.from} → {route.to}</Text>
            <Text style={styles.routeTime}>{route.time}</Text>
          </View>
          <Text style={styles.routePrice}>{route.price}/seat</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    backgroundColor: '#6C47FF',
    padding: 20,
    paddingTop: 50,
  },
  title: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  subtitle: { color: '#fff', opacity: 0.8, marginTop: 4 },
  card: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 16,
    padding: 16,
  },
  tripTypeRow: { flexDirection: 'row', marginBottom: 16, gap: 10 },
  tripTypeBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  tripTypeBtnActive: { backgroundColor: '#6C47FF', borderColor: '#6C47FF' },
  tripTypeText: { color: '#666' },
  tripTypeTextActive: { color: '#fff', fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    fontSize: 15,
  },
  label: { fontSize: 15, color: '#333' },
  passengersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  counter: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  counterBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#6C47FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterBtnText: { color: '#fff', fontSize: 18 },
  counterNum: { fontSize: 18, fontWeight: 'bold' },
  searchBtn: {
    backgroundColor: '#6C47FF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  searchBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginBottom: 10,
    color: '#333',
  },
  routeCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  routeName: { fontSize: 15, fontWeight: '600', color: '#333' },
  routeTime: { color: '#888', marginTop: 4 },
  routePrice: { color: '#6C47FF', fontWeight: 'bold', fontSize: 16 },
});