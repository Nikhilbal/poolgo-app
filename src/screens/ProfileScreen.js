import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, ActivityIndicator, Alert, Share
} from 'react-native';
import { useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';
import { getProfile } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileScreen({ navigation }) {
  const [profile, setProfile] = useState(null);
  const dispatch = useDispatch();

  useEffect(() => {
    getProfile()
      .then(res => setProfile(res.data))
      .catch(err => console.log(err));
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('poolgo_token');
    dispatch(logout());
  };

  const handleReferAndEarn = async () => {
    await Share.share({
      message: `Join PoolGo and save on daily commutes! Use my referral code POOL${profile?.id?.slice(0, 6).toUpperCase()} and get ₹50 off your first ride. Download now!`,
    });
  };

  if (!profile) return <ActivityIndicator style={{ flex: 1 }} color="#6C47FF" />;

  const menuItems = [
    { icon: '📦', label: 'Send a Parcel', screen: 'Parcel' },
    { icon: '🚗', label: 'Outstation Trips', screen: 'Outstation' },
    { icon: '📋', label: 'Ride History', screen: 'History' },
    { icon: '🎟️', label: 'Power Pass', action: () => Alert.alert('Power Pass', 'Get unlimited rides at a fixed monthly price!\n\n• Basic: ₹999/month\n• Premium: ₹1,499/month\n• Elite: ₹1,999/month') },
    { icon: '❤️', label: 'Favourite Routes', action: () => Alert.alert('Coming Soon', 'Save your frequent routes here') },
    { icon: '🎁', label: 'Refer & Earn', action: handleReferAndEarn },
    { icon: '💳', label: 'Payment Methods', action: () => Alert.alert('Payment Options', 'UPI\nCash\nQR Code\nWallet') },
    { icon: '🛡️', label: 'Safety Settings', action: () => Alert.alert('Safety Features', '• SOS Button\n• Share live location\n• Emergency contacts\n• Trip sharing\n• Verified users only') },
    { icon: '🎨', label: 'App Theme', action: () => Alert.alert('Themes', 'Light Theme\nDark Theme\nPurple Theme\n\nComing Soon!') },
    { icon: '🎧', label: 'Help & Support', action: () => Alert.alert('Customer Care', 'Email: support@poolgo.in\nPhone: 1800-XXX-XXXX\nChat support available 24/7') },
    
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {profile.name?.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.email}>{profile.email}</Text>
        <Text style={styles.phone}>{profile.phone}</Text>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{profile.total_rides}</Text>
            <Text style={styles.statLabel}>Rides</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNum}>★ {profile.rating}</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNum}>₹0</Text>
            <Text style={styles.statLabel}>Saved</Text>
          </View>
        </View>
      </View>

      {/* Referral Code */}
      <View style={styles.referralBox}>
        <Text style={styles.referralLabel}>Your Referral Code</Text>
        <Text style={styles.referralCode}>
          POOL{profile.id?.slice(0, 6).toUpperCase()}
        </Text>
        <Text style={styles.referralSub}>Share and earn ₹50 per referral</Text>
      </View>

      {/* Menu Items */}
      <View style={styles.menu}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={() => item.screen
              ? navigation.navigate(item.screen)
              : item.action()
            }
          >
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.version}>PoolGo v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    backgroundColor: '#6C47FF',
    padding: 24,
    paddingTop: 50,
    alignItems: 'center',
  },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  name: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  email: { color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  phone: { color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  statsRow: {
    flexDirection: 'row',
    marginTop: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 16,
    gap: 20,
  },
  stat: { alignItems: 'center', flex: 1 },
  statNum: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  statLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.3)' },
  referralBox: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#6C47FF',
    borderStyle: 'dashed',
  },
  referralLabel: { color: '#888', fontSize: 13 },
  referralCode: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#6C47FF',
    letterSpacing: 3,
    marginVertical: 6,
  },
  referralSub: { color: '#888', fontSize: 12 },
  menu: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f0f0f0',
    gap: 14,
  },
  menuIcon: { fontSize: 22, width: 30 },
  menuLabel: { flex: 1, fontSize: 15, color: '#333' },
  menuArrow: { color: '#ccc', fontSize: 20 },
  logoutBtn: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ff4444',
    marginBottom: 8,
  },
  logoutText: { color: '#ff4444', fontSize: 16, fontWeight: '600' },
  version: { textAlign: 'center', color: '#ccc', marginBottom: 30, fontSize: 12 },
});