import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';

import PhoneLoginScreen from '../screens/PhoneLoginScreen';
import OTPLoginScreen from '../screens/OTPLoginScreen';
import HomeScreen from '../screens/HomeScreen';
import BookingsScreen from '../screens/BookingsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import RideHistoryScreen from '../screens/RideHistoryScreen';
import OutstationScreen from '../screens/OutstationScreen';
import ParcelScreen from '../screens/ParcelScreen';
import FareCalculatorScreen from '../screens/FareCalculatorScreen';
import CustomerCareScreen from '../screens/CustomerCareScreen';
import SubscriptionScreen from '../screens/SubscriptionScreen';
import CreateRideScreen from '../screens/CreateRideScreen';
import JoinRideScreen from '../screens/JoinRideScreen';
import KYCScreen from '../screens/KYCScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_CONFIG = {
  Home:     { focused: 'home',       unfocused: 'home-outline' },
  Bookings: { focused: 'calendar',   unfocused: 'calendar-outline' },
  Fare:     { focused: 'calculator', unfocused: 'calculator-outline' },
  History:  { focused: 'time',       unfocused: 'time-outline' },
  Profile:  { focused: 'person',     unfocused: 'person-outline' },
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#6C47FF',
        tabBarInactiveTintColor: '#bbb',
        tabBarStyle: {
          height: 68,
          paddingBottom: 12,
          paddingTop: 8,
          backgroundColor: '#fff',
          borderTopWidth: 0.5,
          borderTopColor: '#eee',
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ focused, color }) => {
          const cfg = TAB_CONFIG[route.name];
          return (
            <Ionicons
              name={focused ? cfg.focused : cfg.unfocused}
              size={23}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Bookings" component={BookingsScreen} />
      <Tab.Screen name="Fare" component={FareCalculatorScreen} />
      <Tab.Screen name="History" component={RideHistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function MainStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="CreateRide" component={CreateRideScreen} />
      <Stack.Screen name="JoinRide" component={JoinRideScreen} />
      <Stack.Screen name="KYC" component={KYCScreen} />
      <Stack.Screen name="Outstation" component={OutstationScreen} />
      <Stack.Screen name="Parcel" component={ParcelScreen} />
      <Stack.Screen name="CustomerCare" component={CustomerCareScreen} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
    </Stack.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PhoneLogin" component={PhoneLoginScreen} />
      <Stack.Screen name="OTPLogin" component={OTPLoginScreen} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { isLoggedIn, isLoading } = useSelector(state => state.auth);

  if (isLoading) {
    return (
      <View style={{
        flex: 1, justifyContent: 'center',
        alignItems: 'center', backgroundColor: '#fff', gap: 20,
      }}>
        <View style={{
          width: 80, height: 80, borderRadius: 40,
          backgroundColor: '#6C47FF', justifyContent: 'center', alignItems: 'center',
        }}>
          <Text style={{ color: '#fff', fontSize: 28, fontWeight: 'bold' }}>PG</Text>
        </View>
        <ActivityIndicator size="large" color="#6C47FF" />
        <Text style={{ color: '#aaa', fontSize: 14 }}>Loading PoolGo...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isLoggedIn ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
}