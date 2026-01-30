import { call, put, takeLatest } from 'redux-saga/effects';
import { 
  addContractLoadingApi,
  fetchContractsWithLoadingApi,
  searchContractsApi
} from '../../../services/api/LoadingAndUnloading/loadingApi';
import {
  addContractLoadingSuccess,
  addContractLoadingFailure,
  fetchContractsWithLoadingSuccess,
  fetchContractsWithLoadingFailure,
  searchContractsSuccess,
  searchContractsFailure,
} from './loadingSlice';

// Worker saga: Add contract loading
function* addContractLoadingSaga(action) {
  try {
    const response = yield call(addContractLoadingApi, action.payload);
    yield put(addContractLoadingSuccess(response));
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to add contract loading';
    yield put(addContractLoadingFailure(errorMessage));
  }
}

// Worker saga: Fetch contracts with loading
function* fetchContractsWithLoadingSaga() {
  try {
    const response = yield call(fetchContractsWithLoadingApi);
    yield put(fetchContractsWithLoadingSuccess(response));
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch contracts';
    yield put(fetchContractsWithLoadingFailure(errorMessage));
  }
}

// Worker saga: Search contracts
function* searchContractsSaga(action) {
  try {
    const response = yield call(searchContractsApi, action.payload);
    yield put(searchContractsSuccess(response));
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to search contracts';
    yield put(searchContractsFailure(errorMessage));
  }
}

// Watcher saga
export default function* loadingAndUnloadingWatcher() {
  yield takeLatest('loadingAndUnloading/addContractLoadingRequest', addContractLoadingSaga);
  yield takeLatest('loadingAndUnloading/fetchContractsWithLoadingRequest', fetchContractsWithLoadingSaga);
  yield takeLatest('loadingAndUnloading/searchContractsRequest', searchContractsSaga);
}
