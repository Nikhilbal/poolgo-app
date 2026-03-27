import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, ScrollView, Alert
} from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';

const HYDERABAD_PLACES = [
  { name: 'HITEC City', lat: 17.4435, lng: 78.3772 },
  { name: 'Gachibowli', lat: 17.4401, lng: 78.3489 },
  { name: 'Kondapur', lat: 17.4600, lng: 78.3615 },
  { name: 'Madhapur', lat: 17.4483, lng: 78.3915 },
  { name: 'Kukatpally', lat: 17.4849, lng: 78.3988 },
  { name: 'Ameerpet', lat: 17.4374, lng: 78.4487 },
  { name: 'Begumpet', lat: 17.4432, lng: 78.4636 },
  { name: 'Secunderabad', lat: 17.4399, lng: 78.4983 },
  { name: 'LB Nagar', lat: 17.3490, lng: 78.5524 },
  { name: 'Uppal', lat: 17.4059, lng: 78.5592 },
  { name: 'Dilsukhnagar', lat: 17.3686, lng: 78.5247 },
  { name: 'Koti', lat: 17.3850, lng: 78.4867 },
  { name: 'Nampally', lat: 17.3833, lng: 78.4691 },
  { name: 'Jubilee Hills', lat: 17.4323, lng: 78.4043 },
  { name: 'Banjara Hills', lat: 17.4156, lng: 78.4347 },
  { name: 'Somajiguda', lat: 17.4261, lng: 78.4542 },
  { name: 'Himayatnagar', lat: 17.4041, lng: 78.4773 },
  { name: 'Abids', lat: 17.3921, lng: 78.4749 },
  { name: 'Charminar', lat: 17.3616, lng: 78.4747 },
  { name: 'MG Bus Station', lat: 17.3793, lng: 78.4804 },
  { name: 'Hyderabad Railway Station', lat: 17.3854, lng: 78.4867 },
  { name: 'Rajiv Gandhi Airport', lat: 17.2403, lng: 78.4294 },
  { name: 'JNTU Hyderabad', lat: 17.4940, lng: 78.3920 },
  { name: 'Osmania University', lat: 17.4118, lng: 78.5340 },
  { name: 'IIT Hyderabad', lat: 17.5934, lng: 78.1237 },
  { name: 'Inorbit Mall', lat: 17.4340, lng: 78.3830 },
  { name: 'GVK One Mall', lat: 17.4228, lng: 78.4494 },
  { name: 'Prasads IMAX', lat: 17.4126, lng: 78.4773 },
  { name: 'Golconda Fort', lat: 17.3833, lng: 78.4011 },
  { name: 'Birla Mandir', lat: 17.4062, lng: 78.4691 },
  { name: 'Hussain Sagar', lat: 17.4239, lng: 78.4738 },
  { name: 'TCS Deccan Park', lat: 17.4453, lng: 78.3785 },
  { name: 'Wipro Gachibowli', lat: 17.4421, lng: 78.3480 },
  { name: 'Infosys Pocharam', lat: 17.4653, lng: 78.5889 },
  { name: 'Amazon Hyderabad', lat: 17.4468, lng: 78.3801 },
  { name: 'Microsoft Hyderabad', lat: 17.4425, lng: 78.3801 },
  { name: 'Google Hyderabad', lat: 17.4468, lng: 78.3890 },
  { name: 'Financial District', lat: 17.4165, lng: 78.3504 },
  { name: 'Nanakramguda', lat: 17.4219, lng: 78.3549 },
  { name: 'Kokapet', lat: 17.4053, lng: 78.3341 },
  { name: 'Miyapur', lat: 17.4960, lng: 78.3573 },
  { name: 'Forum Mall', lat: 17.4445, lng: 78.3497 },
  { name: 'Tolichowki', lat: 17.4007, lng: 78.4219 },
  { name: 'Mehdipatnam', lat: 17.3921, lng: 78.4375 },
  { name: 'Attapur', lat: 17.3681, lng: 78.4219 },
  { name: 'Bachupally', lat: 17.5406, lng: 78.3849 },
  { name: 'Kompally', lat: 17.5427, lng: 78.4877 },
];

export const searchPlaces = (query) => {
  if (!query || query.length < 1) return [];
  return HYDERABAD_PLACES.filter(p =>
    p.name.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 6);
};

const calcDistance = (p1, p2) => {
  if (!p1 || !p2) return null;
  const R = 6371;
  const dLat = (p2.lat - p1.lat) * Math.PI / 180;
  const dLon = (p2.lng - p1.lng) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(p1.lat * Math.PI / 180) *
    Math.cos(p2.lat * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
};

export default function MapPicker({
  pickup, dropoff,
  onPickupChange, onDropoffChange,
}) {
  const [pickupQuery, setPickupQuery] = useState(pickup?.name || '');
  const [dropQuery, setDropQuery] = useState(dropoff?.name || '');
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [dropSuggestions, setDropSuggestions] = useState([]);
  const [activeInput, setActiveInput] = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(false);

  const distance = calcDistance(pickup, dropoff);
  const estimatedMins = distance ? Math.round(distance * 3) : null;
  const estimatedFare = distance ? Math.round(distance * 8 + 30) : null;

  const getCurrentLocation = async () => {
    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Allow location access to use this feature');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      // Find nearest known place
      const { latitude, longitude } = loc.coords;
      let nearest = HYDERABAD_PLACES[0];
      let minDist = Infinity;
      HYDERABAD_PLACES.forEach(place => {
        const d = Math.sqrt(
          (latitude - place.lat) ** 2 + (longitude - place.lng) ** 2
        );
        if (d < minDist) { minDist = d; nearest = place; }
      });

      const currentPlace = {
        name: `Near ${nearest.name}`,
        lat: latitude,
        lng: longitude,
      };
      setPickupQuery(currentPlace.name);
      onPickupChange(currentPlace);
    } catch (e) {
      Alert.alert('Location Error', 'Could not get your location. Please select manually.');
    } finally {
      setLoadingLocation(false);
    }
  };

  const handlePickupChange = (text) => {
    setPickupQuery(text);
    setActiveInput('pickup');
    setPickupSuggestions(searchPlaces(text));
    if (!text) onPickupChange(null);
  };

  const handleDropChange = (text) => {
    setDropQuery(text);
    setActiveInput('drop');
    setDropSuggestions(searchPlaces(text));
    if (!text) onDropoffChange(null);
  };

  const selectPickup = (place) => {
    setPickupQuery(place.name);
    setPickupSuggestions([]);
    setActiveInput(null);
    onPickupChange({ name: place.name, lat: place.lat, lng: place.lng });
  };

  const selectDrop = (place) => {
    setDropQuery(place.name);
    setDropSuggestions([]);
    setActiveInput(null);
    onDropoffChange({ name: place.name, lat: place.lat, lng: place.lng });
  };

  const swapLocations = () => {
    if (pickup && dropoff) {
      const tempPickup = pickup;
      const tempDrop = dropoff;
      const tempPQ = pickupQuery;
      const tempDQ = dropQuery;
      onPickupChange(tempDrop);
      onDropoffChange(tempPickup);
      setPickupQuery(tempDQ);
      setDropQuery(tempPQ);
    }
  };

  const clearPickup = () => {
    setPickupQuery('');
    setPickupSuggestions([]);
    onPickupChange(null);
  };

  const clearDrop = () => {
    setDropQuery('');
    setDropSuggestions([]);
    onDropoffChange(null);
  };

  return (
    <View style={styles.container}>

      {/* Location Search Card */}
      <View style={styles.searchCard}>

        {/* Pickup Input */}
        <View style={styles.inputGroup}>
          <View style={styles.dotGreen} />
          <View style={styles.inputBox}>
            <Ionicons name="location" size={16} color="#4CAF50" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Pickup location"
              value={pickupQuery}
              onChangeText={handlePickupChange}
              onFocus={() => setActiveInput('pickup')}
              placeholderTextColor="#bbb"
              returnKeyType="next"
            />
            {pickupQuery.length > 0 && (
              <TouchableOpacity onPress={clearPickup} style={styles.clearBtn}>
                <Ionicons name="close-circle" size={18} color="#ccc" />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.locateBtn}
              onPress={getCurrentLocation}
              disabled={loadingLocation}
            >
              <Ionicons
                name={loadingLocation ? 'sync' : 'locate'}
                size={18}
                color="#6C47FF"
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Swap + Connector */}
        <View style={styles.connectorRow}>
          <View style={styles.connectorLine} />
          <TouchableOpacity style={styles.swapBtn} onPress={swapLocations}>
            <Ionicons name="swap-vertical" size={16} color="#6C47FF" />
          </TouchableOpacity>
        </View>

        {/* Drop Input */}
        <View style={styles.inputGroup}>
          <View style={styles.dotRed} />
          <View style={styles.inputBox}>
            <Ionicons name="location" size={16} color="#FF4444" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Drop location"
              value={dropQuery}
              onChangeText={handleDropChange}
              onFocus={() => setActiveInput('drop')}
              placeholderTextColor="#bbb"
              returnKeyType="done"
            />
            {dropQuery.length > 0 && (
              <TouchableOpacity onPress={clearDrop} style={styles.clearBtn}>
                <Ionicons name="close-circle" size={18} color="#ccc" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Pickup Suggestions */}
        {activeInput === 'pickup' && pickupSuggestions.length > 0 && (
          <View style={styles.suggestionBox}>
            <Text style={styles.suggestionHeader}>Suggestions</Text>
            {pickupSuggestions.map((place, i) => (
              <TouchableOpacity
                key={i}
                style={styles.suggItem}
                onPress={() => selectPickup(place)}
              >
                <View style={styles.suggIconWrap}>
                  <Ionicons name="location" size={16} color="#6C47FF" />
                </View>
                <View style={styles.suggInfo}>
                  <Text style={styles.suggName}>{place.name}</Text>
                  <Text style={styles.suggCity}>Hyderabad, Telangana</Text>
                </View>
                <Ionicons name="arrow-up-back" size={14} color="#ccc" />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Drop Suggestions */}
        {activeInput === 'drop' && dropSuggestions.length > 0 && (
          <View style={styles.suggestionBox}>
            <Text style={styles.suggestionHeader}>Suggestions</Text>
            {dropSuggestions.map((place, i) => (
              <TouchableOpacity
                key={i}
                style={styles.suggItem}
                onPress={() => selectDrop(place)}
              >
                <View style={[styles.suggIconWrap, { backgroundColor: '#fef3f3' }]}>
                  <Ionicons name="location" size={16} color="#FF4444" />
                </View>
                <View style={styles.suggInfo}>
                  <Text style={styles.suggName}>{place.name}</Text>
                  <Text style={styles.suggCity}>Hyderabad, Telangana</Text>
                </View>
                <Ionicons name="arrow-up-back" size={14} color="#ccc" />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Route Info Card */}
      {pickup && dropoff && (
        <View style={styles.routeCard}>
          <View style={styles.routePoint}>
            <View style={styles.routeDotGreen} />
            <Text style={styles.routePointText} numberOfLines={1}>
              {pickup.name}
            </Text>
          </View>
          <View style={styles.routeMiddle}>
            <View style={styles.routeDashedLine} />
            {distance && (
              <View style={styles.routeDistanceBadge}>
                <Text style={styles.routeDistanceText}>{distance} km</Text>
              </View>
            )}
            <View style={styles.routeDashedLine} />
          </View>
          <View style={styles.routePoint}>
            <View style={styles.routeDotRed} />
            <Text style={styles.routePointText} numberOfLines={1}>
              {dropoff.name}
            </Text>
          </View>

          {/* Stats */}
          {distance && (
            <View style={styles.routeStats}>
              <View style={styles.routeStat}>
                <Ionicons name="speedometer-outline" size={16} color="#6C47FF" />
                <Text style={styles.routeStatText}>{distance} km</Text>
              </View>
              <View style={styles.routeStatDivider} />
              <View style={styles.routeStat}>
                <Ionicons name="time-outline" size={16} color="#6C47FF" />
                <Text style={styles.routeStatText}>~{estimatedMins} mins</Text>
              </View>
              <View style={styles.routeStatDivider} />
              <View style={styles.routeStat}>
                <Ionicons name="cash-outline" size={16} color="#6C47FF" />
                <Text style={styles.routeStatText}>~₹{estimatedFare}</Text>
              </View>
            </View>
          )}
        </View>
      )}

      {/* Popular Places */}
      {!pickup && !dropoff && (
        <View style={styles.popularSection}>
          <Text style={styles.popularTitle}>📍 Popular in Hyderabad</Text>
          <View style={styles.popularGrid}>
            {[
              { name: 'HITEC City', icon: '💼' },
              { name: 'Gachibowli', icon: '🏢' },
              { name: 'Ameerpet', icon: '🚇' },
              { name: 'Secunderabad', icon: '🚂' },
              { name: 'Charminar', icon: '🕌' },
              { name: 'Rajiv Gandhi Airport', icon: '✈️' },
            ].map((place, i) => (
              <TouchableOpacity
                key={i}
                style={styles.popularChip}
                onPress={() => {
                  const found = HYDERABAD_PLACES.find(p => p.name === place.name);
                  if (found) {
                    if (!pickup) selectPickup(found);
                    else selectDrop(found);
                  }
                }}
              >
                <Text style={styles.popularChipIcon}>{place.icon}</Text>
                <Text style={styles.popularChipText}>{place.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  searchCard: {
    backgroundColor: '#fff',
    borderRadius: 16, padding: 14,
    shadowColor: '#000', shadowOpacity: 0.08,
    shadowRadius: 10, elevation: 4,
    marginBottom: 12,
  },

  inputGroup: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  dotGreen: {
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: '#4CAF50', flexShrink: 0,
  },
  dotRed: {
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: '#FF4444', flexShrink: 0,
  },
  inputBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f8f8f8', borderRadius: 10,
    borderWidth: 1, borderColor: '#eee',
    paddingHorizontal: 10,
  },
  inputIcon: { marginRight: 6 },
  input: {
    flex: 1, fontSize: 14, color: '#333',
    paddingVertical: 11,
  },
  clearBtn: { padding: 4 },
  locateBtn: {
    padding: 6, marginLeft: 2,
    borderLeftWidth: 1, borderLeftColor: '#eee',
  },

  connectorRow: {
    flexDirection: 'row', alignItems: 'center',
    marginLeft: 22, marginVertical: 4, gap: 8,
  },
  connectorLine: {
    width: 2, height: 18, backgroundColor: '#e0e0e0',
  },
  swapBtn: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#f0edff', justifyContent: 'center',
    alignItems: 'center', borderWidth: 1, borderColor: '#d0c8f0',
  },

  suggestionBox: {
    marginTop: 8, borderTopWidth: 1,
    borderTopColor: '#f0f0f0', paddingTop: 8,
  },
  suggestionHeader: {
    fontSize: 11, color: '#aaa', fontWeight: '600',
    marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  suggItem: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, paddingVertical: 10,
    borderBottomWidth: 0.5, borderBottomColor: '#f5f5f5',
  },
  suggIconWrap: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: '#f0edff', justifyContent: 'center', alignItems: 'center',
  },
  suggInfo: { flex: 1 },
  suggName: { fontSize: 14, color: '#333', fontWeight: '500' },
  suggCity: { fontSize: 11, color: '#aaa', marginTop: 1 },

  // Route card
  routeCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.06,
    shadowRadius: 8, elevation: 3,
    marginBottom: 12,
  },
  routePoint: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  routeDotGreen: {
    width: 12, height: 12, borderRadius: 6, backgroundColor: '#4CAF50',
  },
  routeDotRed: {
    width: 12, height: 12, borderRadius: 6, backgroundColor: '#FF4444',
  },
  routePointText: { flex: 1, fontSize: 14, fontWeight: '600', color: '#333' },
  routeMiddle: {
    flexDirection: 'row', alignItems: 'center',
    marginLeft: 5, marginVertical: 4, gap: 6,
  },
  routeDashedLine: {
    flex: 1, height: 1,
    borderStyle: 'dashed', borderWidth: 1, borderColor: '#ddd',
  },
  routeDistanceBadge: {
    backgroundColor: '#f0edff', paddingHorizontal: 8,
    paddingVertical: 2, borderRadius: 8,
  },
  routeDistanceText: { color: '#6C47FF', fontSize: 11, fontWeight: '700' },
  routeStats: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: 12, paddingTop: 12,
    borderTopWidth: 1, borderTopColor: '#f0f0f0',
  },
  routeStat: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5, justifyContent: 'center' },
  routeStatText: { color: '#6C47FF', fontSize: 13, fontWeight: '600' },
  routeStatDivider: { width: 1, height: 20, backgroundColor: '#eee' },

  // Popular places
  popularSection: { marginTop: 4 },
  popularTitle: { fontSize: 14, fontWeight: '700', color: '#333', marginBottom: 10 },
  popularGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  popularChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1, borderColor: '#eee',
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  popularChipIcon: { fontSize: 14 },
  popularChipText: { fontSize: 12, color: '#555', fontWeight: '500' },
});