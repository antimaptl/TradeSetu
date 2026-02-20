import { call, put, takeEvery } from "redux-saga/effects"
import { SEARCH_LOADING_CONTRACTS, GET_ALL_CONTRACTS_FOR_LOADING, UPDATE_LOADING } from "./actionTypes"
import {
  searchLoadingContractsSuccessful,
  searchLoadingContractsFailed,
  getAllContractsForLoadingSuccessful,
  getAllContractsForLoadingFailed,
  updateLoadingSuccessful,
  updateLoadingFailed,
} from "./actions"
import { getJwtSearchContracts, getJwtAllContractsWithInvoicesLoading, postJwtAddContractLoading } from "helpers/fakebackend_helper"

// Search contracts saga for loading
function* searchLoadingContractsSaga({ payload: searchParams }) {
  try {
    // Get all contracts first
    const allContracts = yield call(getJwtAllContractsWithInvoicesLoading)
    
    // Client-side filtering
    let filteredContracts = allContracts
    
    if (searchParams.seller) {
      filteredContracts = filteredContracts.filter(contract => 
        contract.seller_name?.toLowerCase().includes(searchParams.seller.toLowerCase())
      )
    }
    if (searchParams.buyer) {
      filteredContracts = filteredContracts.filter(contract => 
        contract.buyer_name?.toLowerCase().includes(searchParams.buyer.toLowerCase())
      )
    }
    if (searchParams.commodity) {
      filteredContracts = filteredContracts.filter(contract => {
        const commodities = contract.commodityDetails || contract.commodity_details || []
        return commodities.some(c => c.commodity_name?.toLowerCase().includes(searchParams.commodity.toLowerCase()))
      })
    }
    if (searchParams.contractno) {
      filteredContracts = filteredContracts.filter(contract => 
        (contract.contract_number || contract.contract_no)?.toLowerCase().includes(searchParams.contractno.toLowerCase())
      )
    }
    if (searchParams.price) {
      filteredContracts = filteredContracts.filter(contract => {
        const commodities = contract.commodityDetails || contract.commodity_details || []
        return commodities.some(c => parseFloat(c.price) === parseFloat(searchParams.price))
      })
    }
    if (searchParams.contractDeliveryStartDate) {
      filteredContracts = filteredContracts.filter(contract => 
        new Date(contract.delivery_period_from) >= new Date(searchParams.contractDeliveryStartDate)
      )
    }
    if (searchParams.contractDeliveryendDate) {
      filteredContracts = filteredContracts.filter(contract => 
        new Date(contract.delivery_period_to) <= new Date(searchParams.contractDeliveryendDate)
      )
    }
    
    yield put(searchLoadingContractsSuccessful(filteredContracts))
  } catch (error) {
    yield put(searchLoadingContractsFailed(error.response?.data?.message || error.message))
  }
}

// Get all contracts for loading saga
function* getAllContractsForLoadingSaga() {
  try {
    const response = yield call(getJwtAllContractsWithInvoicesLoading)
    yield put(getAllContractsForLoadingSuccessful(response))
  } catch (error) {
    yield put(getAllContractsForLoadingFailed(error.response?.data?.message || error.message))
  }
}

// Update loading saga
function* updateLoadingSaga({ payload: loadingData }) {
  try {
    const response = yield call(postJwtAddContractLoading, loadingData)
    yield put(updateLoadingSuccessful(response))
  } catch (error) {
    yield put(updateLoadingFailed(error.response?.data?.message || error.message))
  }
}

function* updateNewLoadingSaga() {
  yield takeEvery(SEARCH_LOADING_CONTRACTS, searchLoadingContractsSaga)
  yield takeEvery(GET_ALL_CONTRACTS_FOR_LOADING, getAllContractsForLoadingSaga)
  yield takeEvery(UPDATE_LOADING, updateLoadingSaga)
}

export default updateNewLoadingSaga
