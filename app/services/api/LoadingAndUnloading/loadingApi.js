import axiosInstance from '../axiosInstance';
import { CONTRACT_ENDPOINTS } from '../../../constants/apiEndpoints';

/**
 * Add new contract loading
 * @param {Object} loadingData - Loading data to add
 * @returns {Promise} API response
 */
export const addContractLoadingApi = async (loadingData) => {
  try {
    const response = await axiosInstance.post(CONTRACT_ENDPOINTS.POST_ADD_CONTRACT_LOADING, loadingData);
    return response.data;
  } catch (error) {
    console.error('Error adding contract loading:', error);
    throw error.response?.data || error.message;
  }
};

/**
 * Fetch all contracts with invoices and loading details
 * @returns {Promise} API response
 */
export const fetchContractsWithLoadingApi = async () => {
  try {
    const response = await axiosInstance.get(CONTRACT_ENDPOINTS.GET_ALL_CONTRACTS_WITH_INVOICES_LOADING);
    return response.data;
  } catch (error) {
    console.error('Error fetching contracts with loading:', error);
    throw error.response?.data || error.message;
  }
};

/**
 * Search contracts with query parameters
 * @param {Object} params - Search parameters
 * @returns {Promise} API response
 */
export const searchContractsApi = async (params) => {
  try {
    const response = await axiosInstance.get(CONTRACT_ENDPOINTS.SEARCH, { params });
    return response.data;
  } catch (error) {
    console.error('Error searching contracts:', error);
    throw error.response?.data || error.message;
  }
};
