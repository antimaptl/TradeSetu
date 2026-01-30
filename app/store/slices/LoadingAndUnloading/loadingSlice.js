import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  loading: false,
  error: null,
  success: false,
  loadingData: null,
  contracts: [],
  searchLoading: false,
  searchError: null,
};

const loadingAndUnloadingSlice = createSlice({
  name: 'loadingAndUnloading',
  initialState,
  reducers: {
    // Add contract loading
    addContractLoadingRequest: (state) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    addContractLoadingSuccess: (state, action) => {
      state.loading = false;
      state.success = true;
      state.loadingData = action.payload;
      state.error = null;
    },
    addContractLoadingFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.success = false;
    },
    
    // Fetch all contracts with invoices and loading
    fetchContractsWithLoadingRequest: (state) => {
      state.searchLoading = true;
      state.searchError = null;
    },
    fetchContractsWithLoadingSuccess: (state, action) => {
      state.searchLoading = false;
      state.contracts = action.payload;
      state.searchError = null;
    },
    fetchContractsWithLoadingFailure: (state, action) => {
      state.searchLoading = false;
      state.searchError = action.payload;
    },
    
    // Search contracts
    searchContractsRequest: (state) => {
      state.searchLoading = true;
      state.searchError = null;
    },
    searchContractsSuccess: (state, action) => {
      state.searchLoading = false;
      state.contracts = action.payload;
      state.searchError = null;
    },
    searchContractsFailure: (state, action) => {
      state.searchLoading = false;
      state.searchError = action.payload;
    },
    
    // Clear search results
    clearSearchResults: (state) => {
      state.contracts = [];
      state.searchError = null;
    },
    
    // Reset loading state
    resetLoading: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.loadingData = null;
    },
  },
});

export const {
  addContractLoadingRequest,
  addContractLoadingSuccess,
  addContractLoadingFailure,
  fetchContractsWithLoadingRequest,
  fetchContractsWithLoadingSuccess,
  fetchContractsWithLoadingFailure,
  searchContractsRequest,
  searchContractsSuccess,
  searchContractsFailure,
  clearSearchResults,
  resetLoading,
} = loadingAndUnloadingSlice.actions;

export default loadingAndUnloadingSlice.reducer;
