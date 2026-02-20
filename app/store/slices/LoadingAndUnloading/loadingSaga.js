import { call, put, takeLatest } from 'redux-saga/effects';
import {
  fetchContractsWithLoadingApi,
  searchContractsApi,
  createContractLoadingApi,
} from '../../../services/api/LoadingAndUnloading/loadingApi';
import {
  fetchContractsWithLoadingSuccess,
  fetchContractsWithLoadingFailure,
  searchContractsSuccess,
  searchContractsFailure,
  createContractLoadingSuccess,
  createContractLoadingFailure,
} from './loadingSlice';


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

// Worker saga: Create contract loading
function* createContractLoadingSaga(action) {
  try {
    const response = yield call(createContractLoadingApi, action.payload);
    yield put(createContractLoadingSuccess(response));
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to create contract loading';
    yield put(createContractLoadingFailure(errorMessage));
  }
}

// Watcher saga
export default function* loadingAndUnloadingWatcher() {
  yield takeLatest('loadingAndUnloading/fetchContractsWithLoadingRequest', fetchContractsWithLoadingSaga);
  yield takeLatest('loadingAndUnloading/searchContractsRequest', searchContractsSaga);
  // yield takeLatest('loadingAndUnloading/createContractLoadingRequest', createContractLoadingSaga); // Deprecated: Replaced by submitLoadingData thunk
}
