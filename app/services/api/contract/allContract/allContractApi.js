import axiosInstance from '../../axiosInstance';
import { CONTRACT_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Contract API endpoints
 */

/**
 * Get all contracts
 * @returns {Promise} Response with array of all contracts
 */
export const getAllContractsApi = () => {
  return axiosInstance.get(CONTRACT_ENDPOINTS.GET_ALL_CONTRACTS);
};

/**
 * Update contract
 * @param {String} id - Contract ID
 * @param {Object} contractData - Updated contract data
 * @returns {Promise} Response with updated contract
 */
export const updateContractApi = (id, contractData) => {
  return axiosInstance.put(CONTRACT_ENDPOINTS.UPDATE(id), contractData);
};

/**
 * Delete contract
 * @param {String} id - Contract ID
 * @returns {Promise} Response confirming deletion
 */
export const deleteContractApi = (id) => {
  return axiosInstance.delete(CONTRACT_ENDPOINTS.DELETE(id));
};

/**
 * Cancel contract
 * @param {String} id - Contract ID
 * @param {Object} data - Cancellation data
 * @returns {Promise} Response confirming cancellation
 */
export const cancelContractApi = (id, data) => {
  return axiosInstance.put(CONTRACT_ENDPOINTS.CANCEL(id), data);
};
