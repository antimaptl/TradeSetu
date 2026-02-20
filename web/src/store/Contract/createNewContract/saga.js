import { call, put, takeEvery } from "redux-saga/effects"
import {
  CREATE_NEW_CONTRACT,
  GET_USERS_BY_ENTITY_IDS,
} from "./actionTypes"
import {
  createNewContractSuccessful,
  createNewContractFailed,
  getUsersByEntityIdsSuccessful,
  getUsersByEntityIdsFailed,
} from "./actions"
import {
  postJwtCreateContract,
  getJwtUsersByEntityIds,
} from "../../../helpers/fakebackend_helper"

// Create New Contract Saga
function* createNewContractSaga({ payload }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(postJwtCreateContract, payload)
      yield put(createNewContractSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(createNewContractFailed(errMsg))
  }
}

// Get Users By Entity IDs Saga
function* getUsersByEntityIdsSaga({ payload }) {
  try {
    const { entityIds, fieldType } = payload
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtUsersByEntityIds, entityIds)
      // Response is a direct array
      console.log('Raw API response for', fieldType, ':', response)
      const users = Array.isArray(response) ? response : (response.data || response)
      console.log('Users fetched for', fieldType, ':', users)
      yield put(getUsersByEntityIdsSuccessful(users, fieldType))
    }
  } catch (error) {
    console.error('Error fetching users:', error)
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(getUsersByEntityIdsFailed(errMsg))
  }
}

function* createNewContractWatcherSaga() {
  yield takeEvery(CREATE_NEW_CONTRACT, createNewContractSaga)
  yield takeEvery(GET_USERS_BY_ENTITY_IDS, getUsersByEntityIdsSaga)
}

export default createNewContractWatcherSaga
