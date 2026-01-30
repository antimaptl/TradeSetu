import { call, put, takeLatest } from 'redux-saga/effects';
import { sendInvoiceApi } from '../../../../services/api/invoice/addInvoice/sendInvoiceApi';
import { sendInvoiceSuccess, sendInvoiceFailure } from './sendInvoiceSlice';

function* sendInvoiceSaga(action) {
  try {
    const response = yield call(sendInvoiceApi, action.payload);
    yield put(sendInvoiceSuccess(response));
  } catch (error) {
    yield put(sendInvoiceFailure(error.message || 'Failed to send invoice'));
  }
}

export default function* sendInvoiceWatcher() {
  yield takeLatest('sendInvoice/sendInvoiceRequest', sendInvoiceSaga);
}
