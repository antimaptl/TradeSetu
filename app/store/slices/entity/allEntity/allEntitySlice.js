import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  entities: [],
  isLoading: false,
  error: null,
  success: false,
};

const allEntitySlice = createSlice({
  name: 'allEntity',
  initialState,
  reducers: {
    // Get all entities
    getAllEntitiesRequest: (state) => {
      state.isLoading = true;
      state.error = null;
      state.success = false;
    },
    getAllEntitiesSuccess: (state, action) => {
      state.isLoading = false;
      state.entities = action.payload;
      state.success = true;
      state.error = null;
    },
    getAllEntitiesFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
      state.success = false;
    },
    // Update entity
    updateEntityRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    updateEntitySuccess: (state, action) => {
      state.isLoading = false;
      state.entities = state.entities.map(entity =>
        entity.id === action.payload.id ? action.payload : entity
      );
      state.error = null;
    },
    updateEntityFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Delete entity
    deleteEntityRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    deleteEntitySuccess: (state, action) => {
      state.isLoading = false;
      state.entities = state.entities.filter(entity => entity.id !== action.payload);
      state.error = null;
    },
    deleteEntityFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Clear error
    clearAllEntityError: (state) => {
      state.error = null;
    },
    // Reset state
    resetAllEntity: (state) => {
      state.isLoading = false;
      state.error = null;
      state.success = false;
    },
  },
});

export const {
  getAllEntitiesRequest,
  getAllEntitiesSuccess,
  getAllEntitiesFailure,
  updateEntityRequest,
  updateEntitySuccess,
  updateEntityFailure,
  deleteEntityRequest,
  deleteEntitySuccess,
  deleteEntityFailure,
  clearAllEntityError,
  resetAllEntity,
} = allEntitySlice.actions;

export default allEntitySlice.reducer;
