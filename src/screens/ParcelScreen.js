import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert
} from 'react-native';

export default function ParcelScreen() {
  const [senderName, setSenderName] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [dropAddress, setDropAddress] = useState('');
  const [parcelWeight, setParcelWeight] = useState('');
  const [instructions, setInstructions] = useState('');

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Send a Parcel</Text>
        <Text style={styles.subtitle}>Send parcels with co-travellers going your way</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Sender Details</Text>
        <TextInput style={styles.input} placeholder="Your Name" value={senderName} onChangeText={setSenderName} />
        <TextInput style={styles.input} placeholder="Pickup Address" value={pickupAddress} onChangeText={setPickupAddress} />

        <Text style={styles.sectionLabel}>Receiver Details</Text>
        <TextInput style={styles.input} placeholder="Receiver Name" value={receiverName} onChangeText={setReceiverName} />
        <TextInput style={styles.input} placeholder="Receiver Phone" value={receiverPhone} onChangeText={setReceiverPhone} keyboardType="phone-pad" />
        <TextInput style={styles.input} placeholder="Drop Address" value={dropAddress} onChangeText={setDropAddress} />

        <Text style={styles.sectionLabel}>Parcel Info</Text>
        <TextInput style={styles.input} placeholder="Weight (kg)" value={parcelWeight} onChangeText={setParcelWeight} keyboardType="numeric" />
        <TextInput
          style={[styles.input, { height: 80 }]}
          placeholder="Special instructions (fragile, keep dry, etc.)"
          value={instructions}
          onChangeText={setInstructions}
          multiline
        />

        {/* Price estimate */}
        <View style={styles.priceBox}>
          <Text style={styles.priceLabel}>Estimated Cost</Text>
          <Text style={styles.priceValue}>
            ₹{parcelWeight ? Math.max(50, parseInt(parcelWeight) * 20) : '50'}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.submitBtn}
          onPress={() => Alert.alert('Parcel request submitted! We will find a traveller going your way.')}
        >
          <Text style={styles.submitBtnText}>Send Parcel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#6C47FF', padding: 20, paddingTop: 50 },
  title: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  subtitle: { color: '#fff', opacity: 0.8, marginTop: 4 },
  card: { backgroundColor: '#fff', margin: 16, borderRadius: 16, padding: 16 },
  sectionLabel: { fontSize: 14, fontWeight: '600', color: '#6C47FF', marginBottom: 10, marginTop: 8 },
  input: {
    borderWidth: 1, borderColor: '#eee', borderRadius: 10,
    padding: 14, marginBottom: 12, fontSize: 15,
  },
  priceBox: {
    backgroundColor: '#f0edff', borderRadius: 10, padding: 16,
    flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16,
  },
  priceLabel: { color: '#6C47FF', fontWeight: '600' },
  priceValue: { color: '#6C47FF', fontWeight: 'bold', fontSize: 18 },
  submitBtn: { backgroundColor: '#6C47FF', borderRadius: 12, padding: 16, alignItems: 'center' },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});