import {
  SEARCH_AMEND_CONTRACTS,
  SEARCH_AMEND_CONTRACTS_SUCCESSFUL,
  SEARCH_AMEND_CONTRACTS_FAILED,
  CLEAR_SEARCH_AMEND_CONTRACTS_STATE,
} from "./actionTypes"

// Search contracts for amend
export const searchAmendContracts = (searchParams) => ({
  type: SEARCH_AMEND_CONTRACTS,
  payload: searchParams,
})

export const searchAmendContractsSuccessful = (contracts) => ({
  type: SEARCH_AMEND_CONTRACTS_SUCCESSFUL,
  payload: contracts,
})

export const searchAmendContractsFailed = (error) => ({
  type: SEARCH_AMEND_CONTRACTS_FAILED,
  payload: error,
})

export const clearSearchAmendContractsState = () => ({
  type: CLEAR_SEARCH_AMEND_CONTRACTS_STATE,
})
