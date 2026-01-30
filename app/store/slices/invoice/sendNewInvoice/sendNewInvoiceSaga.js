import { call, put, takeLatest } from 'redux-saga/effects';
import {
  searchContractsRequest,
  searchContractsSuccess,
  searchContractsFailure,
} from './sendNewInvoiceSlice';
import { searchContractsApi } from '../../../../services/api/invoice/sendNewInvoice/sendNewInvoiceApi';

/**
 * Worker saga: Search contracts for invoice
 */
function* searchContractsSaga(action) {
  try {
    const response = yield call(searchContractsApi, action.payload);
    yield put(searchContractsSuccess(response.data || response));
  } catch (error) {
    yield put(searchContractsFailure(error.message || 'Failed to search contracts'));
  }
}

/**
 * Watcher saga: watches for search contracts actions
 */
export default function* sendNewInvoiceSaga() {
  yield takeLatest(searchContractsRequest.type, searchContractsSaga);
}
