import { call, put, takeEvery } from "redux-saga/effects"
import { SEARCH_CONTRACTS } from "./actionTypes"
import {
  searchContractsSuccessful,
  searchContractsFailed,
} from "./actions"
import { getJwtSearchContracts } from "helpers/fakebackend_helper"

// Search contracts saga
function* searchContractsSaga({ payload: searchParams }) {
  try {
    // Build query string from search params
    const queryParams = new URLSearchParams()
    
    if (searchParams.seller) queryParams.append("seller_name", searchParams.seller)
    if (searchParams.buyer) queryParams.append("buyer_name", searchParams.buyer)
    if (searchParams.commodity) queryParams.append("commodity", searchParams.commodity)
    if (searchParams.price) queryParams.append("price", searchParams.price)
    if (searchParams.contractno) queryParams.append("contract_number", searchParams.contractno)
    if (searchParams.contractDeliveryStartDate) queryParams.append("delivery_start_date", searchParams.contractDeliveryStartDate)
    if (searchParams.contractDeliveryendDate) queryParams.append("delivery_end_date", searchParams.contractDeliveryendDate)
    
    const queryString = queryParams.toString()
    
    const response = yield call(getJwtSearchContracts, queryString)
    yield put(searchContractsSuccessful(response))
  } catch (error) {
    yield put(searchContractsFailed(error.response?.data?.message || error.message))
  }
}

function* cancelContractSaga() {
  yield takeEvery(SEARCH_CONTRACTS, searchContractsSaga)
}

export default cancelContractSaga
