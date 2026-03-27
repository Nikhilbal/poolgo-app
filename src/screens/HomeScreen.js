import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, FlatList, ActivityIndicator, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useDispatch, useSelector } from 'react-redux';
import { setSuggestedRides, addRecentSearch } from '../store/rideSlice';
import { searchRides } from '../services/api';

const VEHICLE_TYPES = ['Any', 'Car', 'SUV', 'Auto', 'Bike'];

// Mock suggested rides for demo
const MOCK_RIDES = [
  {
    id: '1', driver_name: 'Rahul S', driver_rating: '4.8',
    origin_name: 'Kondapur', destination_name: 'HITEC City',
    departure_time: new Date(Date.now() + 3600000).toISOString(),
    available_seats: 2, price_per_seat: 45, vehicle_type: 'Car',
    aadhaar_verified: true,
  },
  {
    id: '2', driver_name: 'Priya M', driver_rating: '4.9',
    origin_name: 'Kukatpally', destination_name: 'Gachibowli',
    departure_time: new Date(Date.now() + 7200000).toISOString(),
    available_seats: 3, price_per_seat: 60, vehicle_type: 'SUV',
    aadhaar_verified: true,
  },
  {
    id: '3', driver_name: 'Arun K', driver_rating: '4.7',
    origin_name: 'Ameerpet', destination_name: 'Madhapur',
    departure_time: new Date(Date.now() + 1800000).toISOString(),
    available_seats: 1, price_per_seat: 35, vehicle_type: 'Bike',
    aadhaar_verified: false,
  },
  {
    id: '4', driver_name: 'Sneha R', driver_rating: '5.0',
    origin_name: 'Banjara Hills', destination_name: 'Financial District',
    departure_time: new Date(Date.now() + 5400000).toISOString(),
    available_seats: 2, price_per_seat: 55, vehicle_type: 'Car',
    aadhaar_verified: true,
  },
];

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { suggestedRides, recentSearches } = useSelector(state => state.rides);

  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [originSuggestions, setOriginSuggestions] = useState([]);
  const [destSuggestions, setDestSuggestions] = useState([]);
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState('Any');
  const [seats, setSeats] = useState(1);
  const [activeInput, setActiveInput] = useState(null);
  const [locationName, setLocationName] = useState('Hyderabad');
  const [hasSearched, setHasSearched] = useState(false);

  const POPULAR_PLACES = [
    'HITEC City', 'Gachibowli', 'Kondapur', 'Madhapur', 'Kukatpally',
    'Ameerpet', 'Begumpet', 'Secunderabad', 'LB Nagar', 'Uppal',
    'JNTU', 'Osmania University', 'IIT Hyderabad', 'Inorbit Mall',
    'Charminar', 'Banjara Hills', 'Jubilee Hills', 'Nampally',
    'MG Bus Station', 'Hyderabad Railway Station', 'Rajiv Gandhi Airport',
    'TCS Deccan Park', 'Infosys Pocharam', 'Wipro Gachibowli',
    'Amazon Hyderabad', 'Google Hyderabad', 'Microsoft Hyderabad',
    'Financial District', 'Nanakramguda', 'Kokapet',
  ];

  useEffect(() => {
    loadSuggestedRides();
    getCurrentArea();
  }, []);

  const getCurrentArea = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({});
      setLocationName('Near You');
    } catch (e) {}
  };

  const loadSuggestedRides = async () => {
    dispatch(setSuggestedRides(MOCK_RIDES));
    setRides(MOCK_RIDES);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSuggestedRides();
    setRefreshing(false);
  };

  const getSuggestions = (text, type) => {
    if (text.length < 1) {
      type === 'origin' ? setOriginSuggestions([]) : setDestSuggestions([]);
      return;
    }
    const filtered = POPULAR_PLACES.filter(p =>
      p.toLowerCase().includes(text.toLowerCase())
    );
    type === 'origin'
      ? setOriginSuggestions(filtered.slice(0, 5))
      : setDestSuggestions(filtered.slice(0, 5));
  };

  const handleSearch = async () => {
    if (!origin || !destination) return;
    setLoading(true);
    setHasSearched(true);
    dispatch(addRecentSearch({ origin, destination }));
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await searchRides({
        origin_lat: 17.4065, origin_lng: 78.4772,
        destination_lat: 17.4435, destination_lng: 78.3772,
        date: today,
      });
      const results = response.data.rides || [];
      setRides(results.length > 0 ? results : MOCK_RIDES);
    } catch {
      setRides(MOCK_RIDES);
    } finally {
      setLoading(false);
    }
  };

  const getTimeLabel = (isoTime) => {
    const diff = new Date(isoTime) - new Date();
    const mins = Math.round(diff / 60000);
    if (mins < 60) return `in ${mins} mins`;
    const hrs = Math.floor(mins / 60);
    return `in ${hrs}h ${mins % 60}m`;
  };

  const RideCard = ({ item }) => (
    <TouchableOpacity
      style={styles.rideCard}
      onPress={() => navigation.navigate('JoinRide', { ride: item })}
      activeOpacity={0.85}
    >
      <View style={styles.rideCardTop}>
        <View style={styles.driverRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {item.driver_name?.charAt(0)}
            </Text>
          </View>
          <View>
            <Text style={styles.driverName}>{item.driver_name}</Text>
            <Text style={styles.driverRating}>★ {item.driver_rating}</Text>
          </View>
        </View>
        <View>
          <Text style={styles.ridePrice}>₹{item.price_per_seat}</Text>
          <Text style={styles.ridePriceSub}>per seat</Text>
        </View>
      </View>

      <View style={styles.routeRow}>
        <View style={styles.routeDots}>
          <View style={styles.dotGreen} />
          <View style={styles.dotLine} />
          <View style={styles.dotRed} />
        </View>
        <View style={styles.routeNames}>
          <Text style={styles.routeFrom}>{item.origin_name}</Text>
          <Text style={styles.routeTo}>{item.destination_name}</Text>
        </View>
      </View>

      <View style={styles.rideCardBottom}>
        <View style={styles.rideTag}>
          <Ionicons name="time-outline" size={13} color="#6C47FF" />
          <Text style={styles.rideTagText}>{getTimeLabel(item.departure_time)}</Text>
        </View>
        <View style={styles.rideTag}>
          <Ionicons name="people-outline" size={13} color="#6C47FF" />
          <Text style={styles.rideTagText}>{item.available_seats} seats</Text>
        </View>
        <View style={styles.rideTag}>
          <Ionicons name="car-outline" size={13} color="#6C47FF" />
          <Text style={styles.rideTagText}>{item.vehicle_type}</Text>
        </View>
        {item.aadhaar_verified && (
          <View style={[styles.rideTag, styles.verifiedTag]}>
            <Ionicons name="shield-checkmark" size={13} color="#2e7d32" />
            <Text style={[styles.rideTagText, { color: '#2e7d32' }]}>Verified</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  const firstName = user?.name?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>{greeting}, {firstName} 👋</Text>
            <View style={styles.locationRow}>
              <Ionicons name="location" size={14} color="rgba(255,255,255,0.8)" />
              <Text style={styles.locationText}>{locationName}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.notifBtn}
            onPress={() => navigation.navigate('Profile')}
          >
            <View style={styles.avatarSmall}>
              <Text style={styles.avatarSmallText}>
                {user?.name?.charAt(0) || 'U'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchCard}>
          <View style={styles.searchRow}>
            <View style={styles.dotGreenSm} />
            <TextInput
              style={styles.searchInput}
              placeholder="From where?"
              value={origin}
              onChangeText={t => { setOrigin(t); getSuggestions(t, 'origin'); setActiveInput('origin'); }}
              onFocus={() => setActiveInput('origin')}
              placeholderTextColor="#aaa"
            />
          </View>
          <View style={styles.searchDivider} />
          <View style={styles.searchRow}>
            <View style={styles.dotRedSm} />
            <TextInput
              style={styles.searchInput}
              placeholder="Where to?"
              value={destination}
              onChangeText={t => { setDestination(t); getSuggestions(t, 'dest'); setActiveInput('dest'); }}
              onFocus={() => setActiveInput('dest')}
              placeholderTextColor="#aaa"
            />
            <TouchableOpacity
              style={styles.searchBtn}
              onPress={handleSearch}
              disabled={!origin || !destination}
            >
              <Ionicons name="search" size={18} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Suggestions */}
          {activeInput === 'origin' && originSuggestions.length > 0 && (
            <View style={styles.suggestions}>
              {originSuggestions.map((p, i) => (
                <TouchableOpacity
                  key={i} style={styles.suggItem}
                  onPress={() => { setOrigin(p); setOriginSuggestions([]); setActiveInput(null); }}
                >
                  <Ionicons name="location-outline" size={14} color="#6C47FF" />
                  <Text style={styles.suggText}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          {activeInput === 'dest' && destSuggestions.length > 0 && (
            <View style={styles.suggestions}>
              {destSuggestions.map((p, i) => (
                <TouchableOpacity
                  key={i} style={styles.suggItem}
                  onPress={() => { setDestination(p); setDestSuggestions([]); setActiveInput(null); }}
                >
                  <Ionicons name="location-outline" size={14} color="#FF4444" />
                  <Text style={styles.suggText}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#6C47FF']} />
        }
      >
        {/* Quick Actions */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickScroll}>
          <View style={styles.quickActions}>
            {[
              { icon: '🚗', label: 'Offer Ride', color: '#f0edff', onPress: () => navigation.navigate('CreateRide') },
              { icon: '🚀', label: 'Outstation', color: '#fff3e0', onPress: () => navigation.navigate('Outstation') },
              { icon: '📦', label: 'Parcel', color: '#e8f5e9', onPress: () => navigation.navigate('Parcel') },
              { icon: '🎟️', label: 'Pass', color: '#fce4ec', onPress: () => navigation.navigate('Subscription') },
              { icon: '🎁', label: 'Refer', color: '#e3f2fd', onPress: () => {} },
              { icon: '🎧', label: 'Support', color: '#f3e5f5', onPress: () => navigation.navigate('CustomerCare') },
            ].map((item, i) => (
              <TouchableOpacity
                key={i} style={[styles.quickBtn, { backgroundColor: item.color }]}
                onPress={item.onPress}
              >
                <Text style={styles.quickIcon}>{item.icon}</Text>
                <Text style={styles.quickLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Recent Searches */}
        {recentSearches.length > 0 && !hasSearched && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🕐 Recent Searches</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.recentRow}>
                {recentSearches.map((s, i) => (
                  <TouchableOpacity
                    key={i} style={styles.recentChip}
                    onPress={() => { setOrigin(s.origin); setDestination(s.destination); }}
                  >
                    <Text style={styles.recentChipText}>
                      {s.origin} → {s.destination}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Vehicle Filter */}
        <View style={styles.section}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.vehicleFilters}>
              {VEHICLE_TYPES.map(v => (
                <TouchableOpacity
                  key={v}
                  style={[styles.filterChip, selectedVehicle === v && styles.filterChipActive]}
                  onPress={() => setSelectedVehicle(v)}
                >
                  <Text style={[styles.filterChipText, selectedVehicle === v && styles.filterChipTextActive]}>
                    {v}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Rides List */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {hasSearched
                ? `🔍 Results: ${origin} → ${destination}`
                : `✨ Suggested rides near ${locationName}`
              }
            </Text>
            {hasSearched && (
              <TouchableOpacity onPress={() => { setHasSearched(false); setRides(MOCK_RIDES); setOrigin(''); setDestination(''); }}>
                <Text style={styles.clearSearch}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>

          {loading ? (
            <ActivityIndicator color="#6C47FF" style={{ marginTop: 30 }} />
          ) : (
            rides
              .filter(r => selectedVehicle === 'Any' || r.vehicle_type?.toLowerCase() === selectedVehicle.toLowerCase())
              .map(item => <RideCard key={item.id} item={item} />)
          )}

          {!loading && rides.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🚗</Text>
              <Text style={styles.emptyTitle}>No rides found</Text>
              <Text style={styles.emptyDesc}>
                Be the first to offer a ride on this route!
              </Text>
              <TouchableOpacity
                style={styles.offerBtn}
                onPress={() => navigation.navigate('CreateRide')}
              >
                <Text style={styles.offerBtnText}>+ Offer a Ride</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Offer Ride Banner */}
        <TouchableOpacity
          style={styles.offerBanner}
          onPress={() => navigation.navigate('CreateRide')}
        >
          <View>
            <Text style={styles.offerBannerTitle}>Going somewhere?</Text>
            <Text style={styles.offerBannerSub}>Offer a ride and split fuel costs</Text>
          </View>
          <View style={styles.offerBannerBtn}>
            <Text style={styles.offerBannerBtnText}>Offer Ride</Text>
            <Ionicons name="arrow-forward" size={16} color="#6C47FF" />
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#6C47FF', paddingTop: 50, paddingBottom: 0 },
  headerTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 16, marginBottom: 14,
  },
  greeting: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  locationText: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  notifBtn: { padding: 4 },
  avatarSmall: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarSmallText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  searchCard: {
    backgroundColor: '#fff', marginHorizontal: 16,
    borderRadius: 16, padding: 12,
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, elevation: 5,
    marginBottom: -20, zIndex: 10,
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dotGreenSm: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#4CAF50' },
  dotRedSm: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#FF4444' },
  searchInput: { flex: 1, fontSize: 14, color: '#333', paddingVertical: 8 },
  searchDivider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: 4, marginLeft: 20 },
  searchBtn: {
    backgroundColor: '#6C47FF', width: 36, height: 36,
    borderRadius: 10, justifyContent: 'center', alignItems: 'center',
  },
  suggestions: {
    borderTopWidth: 1, borderTopColor: '#f0f0f0', marginTop: 6,
  },
  suggItem: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 9, paddingHorizontal: 4,
    borderBottomWidth: 0.5, borderBottomColor: '#f5f5f5',
  },
  suggText: { fontSize: 13, color: '#333' },
  quickScroll: { marginTop: 28, paddingLeft: 16 },
  quickActions: { flexDirection: 'row', gap: 10, paddingRight: 16, paddingVertical: 8 },
  quickBtn: {
    width: 72, borderRadius: 14, padding: 12,
    alignItems: 'center', gap: 6,
  },
  quickIcon: { fontSize: 26 },
  quickLabel: { fontSize: 11, color: '#555', fontWeight: '500', textAlign: 'center' },
  section: { paddingHorizontal: 16, marginTop: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#333' },
  clearSearch: { color: '#6C47FF', fontSize: 13, fontWeight: '600' },
  recentRow: { flexDirection: 'row', gap: 8, paddingBottom: 4 },
  recentChip: {
    backgroundColor: '#fff', paddingHorizontal: 12,
    paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: '#eee',
  },
  recentChipText: { color: '#555', fontSize: 12 },
  vehicleFilters: { flexDirection: 'row', gap: 8, paddingBottom: 4 },
  filterChip: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1, borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  filterChipActive: { backgroundColor: '#6C47FF', borderColor: '#6C47FF' },
  filterChipText: { color: '#666', fontSize: 13, fontWeight: '500' },
  filterChipTextActive: { color: '#fff' },
  rideCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 14,
    marginBottom: 12, shadowColor: '#000',
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  rideCardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  driverRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#6C47FF', justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  driverName: { fontWeight: '600', color: '#333', fontSize: 15 },
  driverRating: { color: '#f5a623', fontSize: 13 },
  ridePrice: { fontSize: 22, fontWeight: 'bold', color: '#6C47FF', textAlign: 'right' },
  ridePriceSub: { color: '#aaa', fontSize: 11, textAlign: 'right' },
  routeRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  routeDots: { alignItems: 'center', paddingTop: 4, gap: 2 },
  dotGreen: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#4CAF50' },
  dotLine: { width: 2, height: 14, backgroundColor: '#ddd' },
  dotRed: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#FF4444' },
  routeNames: { gap: 10 },
  routeFrom: { fontSize: 14, fontWeight: '600', color: '#333' },
  routeTo: { fontSize: 14, fontWeight: '600', color: '#333' },
  rideCardBottom: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  rideTag: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#f0edff', paddingHorizontal: 8,
    paddingVertical: 4, borderRadius: 8,
  },
  rideTagText: { fontSize: 12, color: '#6C47FF', fontWeight: '500' },
  verifiedTag: { backgroundColor: '#e8f5e9' },
  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 6 },
  emptyDesc: { color: '#888', textAlign: 'center', marginBottom: 20 },
  offerBtn: {
    backgroundColor: '#6C47FF', borderRadius: 12,
    paddingHorizontal: 24, paddingVertical: 12,
  },
  offerBtnText: { color: '#fff', fontWeight: '600' },
  offerBanner: {
    backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 20,
    borderRadius: 16, padding: 16, flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#6C47FF',
    borderStyle: 'dashed',
  },
  offerBannerTitle: { fontWeight: 'bold', color: '#333', fontSize: 15 },
  offerBannerSub: { color: '#888', fontSize: 13, marginTop: 2 },
  offerBannerBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#f0edff', paddingHorizontal: 14,
    paddingVertical: 10, borderRadius: 10,
  },
  offerBannerBtnText: { color: '#6C47FF', fontWeight: '600' },
});