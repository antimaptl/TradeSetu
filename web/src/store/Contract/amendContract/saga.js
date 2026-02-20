import { call, put, takeEvery } from "redux-saga/effects"
import { SEARCH_AMEND_CONTRACTS } from "./actionTypes"
import {
  searchAmendContractsSuccessful,
  searchAmendContractsFailed,
} from "./actions"
import { getJwtSearchContracts } from "helpers/fakebackend_helper"

function* searchAmendContracts({ payload: searchParams }) {
  try {
    // Convert object to query string
    const queryString = new URLSearchParams(searchParams).toString()
    const response = yield call(getJwtSearchContracts, queryString)
    yield put(searchAmendContractsSuccessful(response))
  } catch (error) {
    yield put(searchAmendContractsFailed(error))
  }
}

function* amendContractSaga() {
  yield takeEvery(SEARCH_AMEND_CONTRACTS, searchAmendContracts)
}

export default amendContractSaga
