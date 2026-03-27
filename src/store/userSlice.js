import { createSlice } from '@reduxjs/toolkit';

const userSlice = createSlice({
  name: 'user',
  initialState: {
    profile: null,
    kycStatus: 'pending', // pending | submitted | verified | rejected
    kycData: null,
  },
  reducers: {
    setProfile: (state, action) => {
      state.profile = action.payload;
    },
    setKycStatus: (state, action) => {
      state.kycStatus = action.payload;
    },
    setKycData: (state, action) => {
      state.kycData = action.payload;
      state.kycStatus = 'submitted';
    },
    clearUser: (state) => {
      state.profile = null;
      state.kycStatus = 'pending';
      state.kycData = null;
    },
  },
});

export const { setProfile, setKycStatus, setKycData, clearUser } = userSlice.actions;
export default userSlice.reducer;