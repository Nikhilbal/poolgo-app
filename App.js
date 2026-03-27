import React, { useEffect } from 'react';
import { Provider, useDispatch } from 'react-redux';
import { store } from './src/store/store';
import AppNavigator from './src/navigation/AppNavigator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setCredentials, setLoading } from './src/store/authSlice';
import { setProfile } from './src/store/userSlice';
import { getProfile } from './src/services/api';

function AppContent() {
  const dispatch = useDispatch();

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const token = await AsyncStorage.getItem('poolgo_token');
        const phone = await AsyncStorage.getItem('poolgo_phone');
        if (token) {
          const response = await getProfile();
          dispatch(setCredentials({
            user: response.data,
            token,
            phone: phone || response.data?.phone,
          }));
          dispatch(setProfile(response.data));
        } else {
          dispatch(setLoading(false));
        }
      } catch {
        await AsyncStorage.removeItem('poolgo_token');
        dispatch(setLoading(false));
      }
    };
    restoreSession();
  }, []);

  return <AppNavigator />;
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}