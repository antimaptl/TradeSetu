import {
  SEARCH_CONTRACTS,
  SEARCH_CONTRACTS_SUCCESSFUL,
  SEARCH_CONTRACTS_FAILED,
  CLEAR_SEARCH_CONTRACTS_STATE,
} from "./actionTypes"

const initialState = {
  searchResults: [],
  loading: false,
  error: null,
  success: false,
}

const cancelContractReducer = (state = initialState, action) => {
  switch (action.type) {
    case SEARCH_CONTRACTS:
      return {
        ...state,
        loading: true,
        error: null,
        success: false,
      }

    case SEARCH_CONTRACTS_SUCCESSFUL:
      return {
        ...state,
        searchResults: action.payload,
        loading: false,
        success: true,
        error: null,
      }

    case SEARCH_CONTRACTS_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
        success: false,
      }

    case CLEAR_SEARCH_CONTRACTS_STATE:
      return {
        ...initialState,
      }

    default:
      return state
  }
}

export default cancelContractReducer
