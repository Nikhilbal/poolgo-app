import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: null,
    isLoggedIn: false,
    isLoading: true,
    phone: null,
  },
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.phone = action.payload.phone || action.payload.user?.phone;
      state.isLoggedIn = true;
      state.isLoading = false;
    },
    setPhone: (state, action) => {
      state.phone = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.phone = null;
      state.isLoggedIn = false;
      state.isLoading = false;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
});

export const { setCredentials, setPhone, logout, setLoading } = authSlice.actions;
export default authSlice.reducer;