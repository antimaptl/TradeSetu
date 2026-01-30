import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getAllPartiesRequest,
  getAllPartiesSuccess,
  getAllPartiesFailure,
  updatePartyRequest,
  updatePartySuccess,
  updatePartyFailure,
  deletePartyRequest,
  deletePartySuccess,
  deletePartyFailure,
} from './allPartySlice';
import { getAllPartiesApi, updatePartyApi, deletePartyApi } from '../../../../services/api/party/allParty';

/**
 * Get All Parties Saga
 * Handles fetching all parties
 */
function* getAllPartiesSaga() {
  try {
    const response = yield call(getAllPartiesApi);
    
    console.log('Get All Parties API Response:', JSON.stringify(response.data, null, 2));
    
    const parties = response.data.parties || response.data || [];

    yield put(getAllPartiesSuccess(parties));
  } catch (error) {
    console.error('Get All Parties API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch parties';
    yield put(getAllPartiesFailure(errorMessage));
  }
}

/**
 * Update Party Saga
 * Handles updating a party
 */
function* updatePartySaga(action) {
  try {
    const { id, data } = action.payload;
    const response = yield call(updatePartyApi, id, data);
    
    console.log('Update Party API Response:', JSON.stringify(response.data, null, 2));
    
    const updatedParty = response.data.party || response.data;

    yield put(updatePartySuccess(updatedParty));
  } catch (error) {
    console.error('Update Party API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update party';
    yield put(updatePartyFailure(errorMessage));
  }
}

/**
 * Delete Party Saga
 * Handles deleting a party
 */
function* deletePartySaga(action) {
  try {
    const partyId = action.payload;
    yield call(deletePartyApi, partyId);
    
    console.log('Delete Party Success:', partyId);

    yield put(deletePartySuccess(partyId));
  } catch (error) {
    console.error('Delete Party API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to delete party';
    yield put(deletePartyFailure(errorMessage));
  }
}

/**
 * Root All Party Saga
 */
export default function* allPartyRootSaga() {
  yield takeLatest(getAllPartiesRequest.type, getAllPartiesSaga);
  yield takeLatest(updatePartyRequest.type, updatePartySaga);
  yield takeLatest(deletePartyRequest.type, deletePartySaga);
}
