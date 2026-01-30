import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getContractDetailsRequest,
  getContractDetailsSuccess,
  getContractDetailsFailure,
} from './contractDetailsSlice';
import { getContractDetailsApi } from '../../../../services/api/contract/contractDetails/contractDetailsApi';

/**
 * Get Contract Details Saga
 * Handles fetching contract details by ID
 */
function* getContractDetailsSaga(action) {
  try {
    const contractId = action.payload;
    const response = yield call(getContractDetailsApi, contractId);
    
    console.log('Get Contract Details API Response:', JSON.stringify(response.data, null, 2));
    
    const contract = response.data.contract || response.data;

    yield put(getContractDetailsSuccess(contract));
  } catch (error) {
    console.error('Get Contract Details API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch contract details';
    yield put(getContractDetailsFailure(errorMessage));
  }
}

/**
 * Root Contract Details Saga
 */
export default function* contractDetailsRootSaga() {
  yield takeLatest(getContractDetailsRequest.type, getContractDetailsSaga);
}
