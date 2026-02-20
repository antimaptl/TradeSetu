import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getAllContractsRequest,
  getAllContractsSuccess,
  getAllContractsFailure,
  updateContractRequest,
  updateContractSuccess,
  updateContractFailure,
  deleteContractRequest,
  deleteContractSuccess,
  deleteContractFailure,
  cancelContractRequest,
  cancelContractSuccess,
  cancelContractFailure,
} from './allContractSlice';
import { getAllContractsApi, updateContractApi, deleteContractApi, cancelContractApi } from '../../../../services/api/contract/allContract';

/**
 * Get All Contracts Saga
 * Handles fetching all contracts
 */
function* getAllContractsSaga() {
  try {
    const response = yield call(getAllContractsApi);

    console.log('Get All Contracts API Response:', JSON.stringify(response.data, null, 2));

    const contracts = response.data.contracts || response.data || [];

    yield put(getAllContractsSuccess(contracts));
  } catch (error) {
    console.error('Get All Contracts API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch contracts';
    yield put(getAllContractsFailure(errorMessage));
  }
}

/**
 * Update Contract Saga
 * Handles updating a contract
 */
function* updateContractSaga(action) {
  try {
    const { id, data } = action.payload;
    const response = yield call(updateContractApi, id, data);

    console.log('Update Contract API Response:', JSON.stringify(response.data, null, 2));

    const updatedContract = response.data.contract || response.data;

    yield put(updateContractSuccess(updatedContract));
  } catch (error) {
    console.error('Update Contract API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update contract';
    yield put(updateContractFailure(errorMessage));
  }
}

/**
 * Delete Contract Saga
 * Handles deleting a contract
 */
function* deleteContractSaga(action) {
  try {
    const contractId = action.payload;
    yield call(deleteContractApi, contractId);

    console.log('Delete Contract Success:', contractId);

    yield put(deleteContractSuccess(contractId));
  } catch (error) {
    console.error('Delete Contract API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to delete contract';
    yield put(deleteContractFailure(errorMessage));
  }
}

/**
 * Cancel Contract Saga
 * Handles cancelling a contract
 */
function* cancelContractSaga(action) {
  try {
    const payload = action.payload;
    // Support both direct ID (legacy) and object with { id, data }
    const id = (typeof payload === 'object' && payload.id) ? payload.id : payload;
    const data = (typeof payload === 'object' && payload.data) ? payload.data : {};

    const response = yield call(cancelContractApi, id, data);

    console.log('Cancel Contract API Response:', JSON.stringify(response.data, null, 2));

    const cancelledContract = response.data.contract || response.data;

    yield put(cancelContractSuccess(cancelledContract));
  } catch (error) {
    console.error('Cancel Contract API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to cancel contract';
    yield put(cancelContractFailure(errorMessage));
  }
}

/**
 * Root All Contract Saga
 */
export default function* allContractRootSaga() {
  yield takeLatest(getAllContractsRequest.type, getAllContractsSaga);
  yield takeLatest(updateContractRequest.type, updateContractSaga);
  yield takeLatest(deleteContractRequest.type, deleteContractSaga);
  yield takeLatest(cancelContractRequest.type, cancelContractSaga);
}
