import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  contract: null,
  isLoading: false,
  error: null,
};

const contractDetailsSlice = createSlice({
  name: 'contractDetails',
  initialState,
  reducers: {
    // Get contract details
    getContractDetailsRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    getContractDetailsSuccess: (state, action) => {
      state.isLoading = false;
      state.contract = action.payload;
      state.error = null;
    },
    getContractDetailsFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    // Reset contract details
    resetContractDetails: (state) => {
      state.contract = null;
      state.isLoading = false;
      state.error = null;
    },
  },
});

export const {
  getContractDetailsRequest,
  getContractDetailsSuccess,
  getContractDetailsFailure,
  resetContractDetails,
} = contractDetailsSlice.actions;

export default contractDetailsSlice.reducer;
