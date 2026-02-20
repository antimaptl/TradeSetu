import { call, put, takeEvery, all, fork } from "redux-saga/effects"
import {
  GET_ALL_PARTIES,
  UPDATE_PARTY,
  DELETE_PARTY,
  UPDATE_PARTY_STATUS,
  APPROVE_PARTY,
  DENY_PARTY,
} from "./actionTypes"
import {
  getAllPartiesSuccessful,
  getAllPartiesFailed,
  updatePartySuccessful,
  updatePartyFailed,
  deletePartySuccessful,
  deletePartyFailed,
  updatePartyStatusSuccessful,
  updatePartyStatusFailed,
  approvePartySuccessful,
  approvePartyFailed,
  denyPartySuccessful,
  denyPartyFailed,
} from "./actions"
import {
  getJwtAllParties,
  putJwtUpdateParty,
  deleteJwtParty,
  putJwtUpdatePartyStatus,
  putJwtApproveParty,
  putJwtDenyParty,
} from "../../../helpers/fakebackend_helper"

// Get All Parties
function* getAllParties() {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtAllParties)
      yield put(getAllPartiesSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(getAllPartiesFailed(errMsg))
  }
}

// Update Party
function* updateParty({ payload: { party } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(putJwtUpdateParty, party.id, party)
      yield put(updatePartySuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(updatePartyFailed(errMsg))
  }
}

// Delete Party
function* deleteParty({ payload: { partyId } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      yield call(deleteJwtParty, partyId)
      yield put(deletePartySuccessful(partyId))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(deletePartyFailed(errMsg))
  }
}

// Update Party Status
function* updatePartyStatus({ payload: { partyId, status } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(putJwtUpdatePartyStatus, partyId, status)
      yield put(updatePartyStatusSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(updatePartyStatusFailed(errMsg))
  }
}

// Approve Party
function* approveParty({ payload: { partyId } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(putJwtApproveParty, partyId)
      yield put(approvePartySuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(approvePartyFailed(errMsg))
  }
}

// Deny Party
function* denyParty({ payload: { partyId } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(putJwtDenyParty, partyId)
      yield put(denyPartySuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(denyPartyFailed(errMsg))
  }
}

export function* watchGetAllParties() {
  yield takeEvery(GET_ALL_PARTIES, getAllParties)
}

export function* watchUpdateParty() {
  yield takeEvery(UPDATE_PARTY, updateParty)
}

export function* watchDeleteParty() {
  yield takeEvery(DELETE_PARTY, deleteParty)
}

export function* watchUpdatePartyStatus() {
  yield takeEvery(UPDATE_PARTY_STATUS, updatePartyStatus)
}

export function* watchApproveParty() {
  yield takeEvery(APPROVE_PARTY, approveParty)
}

export function* watchDenyParty() {
  yield takeEvery(DENY_PARTY, denyParty)
}

function* allPartiesSaga() {
  yield all([
    fork(watchGetAllParties),
    fork(watchUpdateParty),
    fork(watchDeleteParty),
    fork(watchUpdatePartyStatus),
    fork(watchApproveParty),
    fork(watchDenyParty),
  ])
}

export default allPartiesSaga
