import {
  SEARCH_CONTRACTS,
  SEARCH_CONTRACTS_SUCCESSFUL,
  SEARCH_CONTRACTS_FAILED,
  CLEAR_SEARCH_CONTRACTS_STATE,
} from "./actionTypes"

// Search contracts
export const searchContracts = (searchParams) => ({
  type: SEARCH_CONTRACTS,
  payload: searchParams,
})

export const searchContractsSuccessful = (contracts) => ({
  type: SEARCH_CONTRACTS_SUCCESSFUL,
  payload: contracts,
})

export const searchContractsFailed = (error) => ({
  type: SEARCH_CONTRACTS_FAILED,
  payload: error,
})

export const clearSearchContractsState = () => ({
  type: CLEAR_SEARCH_CONTRACTS_STATE,
})
