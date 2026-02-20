import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    searchResults: [],
    selectedLoadingRecord: null,
    searchLoading: false,
    submitLoading: false,
    error: null,
    success: false,
    message: '',
    currentUnloading: null,
};

const unloadingSlice = createSlice({
    name: 'unloading',
    initialState,
    reducers: {
        // Search Loading Records
        searchLoadingRecordsRequest: (state) => {
            state.searchLoading = true;
            state.error = null;
        },
        searchLoadingRecordsSuccess: (state, action) => {
            state.searchLoading = false;
            state.searchResults = action.payload;
            state.error = null;
        },
        searchLoadingRecordsFailure: (state, action) => {
            state.searchLoading = false;
            state.error = action.payload;
        },

        // Create Contract Unloading
        createContractUnloadingRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        createContractUnloadingSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.currentUnloading = action.payload.contractUnloading;
            state.message = action.payload.message;
        },
        createContractUnloadingFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
            state.success = false;
        },

        // Submit Pre-Unloading Data (Combined flow: Create Unloading + Add Pre-Detail)
        submitPreUnloadingDataRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        submitPreUnloadingDataSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.currentUnloading = action.payload.unloading;
            state.message = action.payload.message || 'Submitted successfully';
            state.error = null;
        },
        submitPreUnloadingDataFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
            state.success = false;
        },

        // Single Pre-Unloading Detail Submission
        addPreUnloadingDetailRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
        },
        addPreUnloadingDetailSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.message = action.payload.message;
        },
        addPreUnloadingDetailFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
        },

        // Interim Report
        addInterimReportRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
        },
        addInterimReportSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.message = action.payload.message;
        },
        addInterimReportFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
        },

        // Post-Unloading Detail
        addPostUnloadingDetailRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
        },
        addPostUnloadingDetailSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.message = action.payload.message;
        },
        addPostUnloadingDetailFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
        },

        // Rejected Consignment
        addRejectedConsignmentRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
        },
        addRejectedConsignmentSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.message = action.payload.message;
        },
        addRejectedConsignmentFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
        },

        setSelectedLoadingRecord: (state, action) => {
            state.selectedLoadingRecord = action.payload;
        },
        setCurrentUnloading: (state, action) => {
            state.currentUnloading = action.payload;
        },
        resetUnloadingState: (state) => {
            state.error = null;
            state.success = false;
            state.message = '';
            state.submitLoading = false;
            state.searchResults = [];
            state.selectedLoadingRecord = null;
        },
        clearSearchResults: (state) => {
            state.searchResults = [];
        }
    },
});

export const {
    searchLoadingRecordsRequest,
    searchLoadingRecordsSuccess,
    searchLoadingRecordsFailure,
    createContractUnloadingRequest,
    createContractUnloadingSuccess,
    createContractUnloadingFailure,
    submitPreUnloadingDataRequest,
    submitPreUnloadingDataSuccess,
    submitPreUnloadingDataFailure,
    addPreUnloadingDetailRequest,
    addPreUnloadingDetailSuccess,
    addPreUnloadingDetailFailure,
    addInterimReportRequest,
    addInterimReportSuccess,
    addInterimReportFailure,
    addPostUnloadingDetailRequest,
    addPostUnloadingDetailSuccess,
    addPostUnloadingDetailFailure,
    addRejectedConsignmentRequest,
    addRejectedConsignmentSuccess,
    addRejectedConsignmentFailure,
    setSelectedLoadingRecord,
    setCurrentUnloading,
    resetUnloadingState,
    clearSearchResults
} = unloadingSlice.actions;

export default unloadingSlice.reducer;
