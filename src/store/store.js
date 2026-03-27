import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import userReducer from './userSlice';
import rideReducer from './rideSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
    rides: rideReducer,
  },
});