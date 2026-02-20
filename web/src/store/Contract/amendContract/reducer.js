import {
  SEARCH_AMEND_CONTRACTS,
  SEARCH_AMEND_CONTRACTS_SUCCESSFUL,
  SEARCH_AMEND_CONTRACTS_FAILED,
  CLEAR_SEARCH_AMEND_CONTRACTS_STATE,
} from "./actionTypes"

const initialState = {
  contracts: [],
  error: null,
  loading: false,
  success: false,
}

const AmendContract = (state = initialState, action) => {
  switch (action.type) {
    case SEARCH_AMEND_CONTRACTS:
      return {
        ...state,
        loading: true,
        error: null,
        success: false,
      }

    case SEARCH_AMEND_CONTRACTS_SUCCESSFUL:
      return {
        ...state,
        contracts: action.payload,
        loading: false,
        success: true,
        error: null,
      }

    case SEARCH_AMEND_CONTRACTS_FAILED:
      return {
        ...state,
        error: action.payload,
        loading: false,
        success: false,
      }

    case CLEAR_SEARCH_AMEND_CONTRACTS_STATE:
      return initialState

    default:
      return state
  }
}

export default AmendContract
