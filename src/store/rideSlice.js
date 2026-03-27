import { createSlice } from '@reduxjs/toolkit';

const rideSlice = createSlice({
  name: 'rides',
  initialState: {
    suggestedRides: [],
    searchResults: [],
    recentSearches: [],
    activeRide: null,
    loading: false,
  },
  reducers: {
    setSuggestedRides: (state, action) => {
      state.suggestedRides = action.payload;
    },
    setSearchResults: (state, action) => {
      state.searchResults = action.payload;
    },
    addRecentSearch: (state, action) => {
      const exists = state.recentSearches.find(
        s => s.origin === action.payload.origin && s.destination === action.payload.destination
      );
      if (!exists) {
        state.recentSearches = [action.payload, ...state.recentSearches].slice(0, 5);
      }
    },
    setActiveRide: (state, action) => {
      state.activeRide = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
});

export const {
  setSuggestedRides, setSearchResults,
  addRecentSearch, setActiveRide, setLoading
} = rideSlice.actions;
export default rideSlice.reducer;