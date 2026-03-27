import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { getMyBookings } from '../services/api';

export default function BookingsScreen() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyBookings()
      .then(res => setBookings(res.data))
      .catch(err => console.log(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color="#6C47FF" />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Bookings</Text>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.route}>{item.origin_name} → {item.destination_name}</Text>
            <Text style={styles.detail}>Driver: {item.driver_name}</Text>
            <Text style={styles.detail}>Amount: ₹{item.amount_paid}</Text>
            <Text style={styles.status}>{item.booking_status}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No bookings yet</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f5f5f5' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 16, color: '#333' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12 },
  route: { fontSize: 16, fontWeight: '600', marginBottom: 6 },
  detail: { color: '#666', marginBottom: 4 },
  status: { color: '#6C47FF', fontWeight: '600', marginTop: 4 },
  empty: { textAlign: 'center', color: '#aaa', marginTop: 60, fontSize: 16 },
});