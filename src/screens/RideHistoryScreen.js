import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { getMyBookings } from '../services/api';

export default function RideHistoryScreen() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyBookings()
      .then(res => setHistory(res.data))
      .catch(err => console.log(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color="#6C47FF" />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ride History</Text>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.date}>
                {new Date(item.departure_time).toLocaleDateString()}
              </Text>
              <Text style={[styles.status,
                item.booking_status === 'completed' && styles.completed,
                item.booking_status === 'cancelled' && styles.cancelled,
              ]}>
                {item.booking_status?.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.route}>
              {item.origin_name} → {item.destination_name}
            </Text>
            <View style={styles.row}>
              <Text style={styles.driver}>Driver: {item.driver_name}</Text>
              <Text style={styles.amount}>₹{item.amount_paid}</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No ride history yet</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 16, marginTop: 40, color: '#333' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  date: { color: '#888', fontSize: 13 },
  status: { fontSize: 12, fontWeight: 'bold', color: '#6C47FF' },
  completed: { color: '#2e7d32' },
  cancelled: { color: '#c62828' },
  route: { fontSize: 15, fontWeight: '600', marginBottom: 8, color: '#333' },
  driver: { color: '#666' },
  amount: { color: '#6C47FF', fontWeight: 'bold', fontSize: 16 },
  empty: { textAlign: 'center', color: '#aaa', marginTop: 60, fontSize: 16 },
});