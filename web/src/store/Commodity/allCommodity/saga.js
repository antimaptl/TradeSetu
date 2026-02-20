import { call, put, takeEvery, all, fork } from "redux-saga/effects"
import {
  GET_ALL_USER_COMMODITIES,
  UPDATE_USER_COMMODITY,
  DELETE_USER_COMMODITY,
} from "./actionTypes"
import {
  getAllUserCommoditiesSuccessful,
  getAllUserCommoditiesFailed,
  updateUserCommoditySuccessful,
  updateUserCommodityFailed,
  deleteUserCommoditySuccessful,
  deleteUserCommodityFailed,
} from "./actions"
import {
  getJwtAllUserCommodities,
  putJwtUpdateUserCommodity,
  deleteJwtUserCommodity,
} from "../../../helpers/fakebackend_helper"

// Get All User Commodities
function* getAllUserCommodities() {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtAllUserCommodities)
      yield put(getAllUserCommoditiesSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(getAllUserCommoditiesFailed(errMsg))
  }
}

// Update User Commodity
function* updateUserCommodity({ payload: { commodity } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(putJwtUpdateUserCommodity, commodity)
      yield put(updateUserCommoditySuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(updateUserCommodityFailed(errMsg))
  }
}

// Delete User Commodity
function* deleteUserCommodity({ payload: { commodityId } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      yield call(deleteJwtUserCommodity, commodityId)
      yield put(deleteUserCommoditySuccessful(commodityId))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(deleteUserCommodityFailed(errMsg))
  }
}

export function* watchGetAllUserCommodities() {
  yield takeEvery(GET_ALL_USER_COMMODITIES, getAllUserCommodities)
}

export function* watchUpdateUserCommodity() {
  yield takeEvery(UPDATE_USER_COMMODITY, updateUserCommodity)
}

export function* watchDeleteUserCommodity() {
  yield takeEvery(DELETE_USER_COMMODITY, deleteUserCommodity)
}

function* AllCommoditiesSaga() {
  yield all([
    fork(watchGetAllUserCommodities),
    fork(watchUpdateUserCommodity),
    fork(watchDeleteUserCommodity),
  ])
}

export default AllCommoditiesSaga
