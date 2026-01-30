import axiosInstance from '../../axiosInstance';
import { CONTRACT_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Contract Details API
 */

/**
 * Get contract details by ID
 * @param {String} id - Contract ID
 * @returns {Promise} Response with contract details
 */
export const getContractDetailsApi = (id) => {
  return axiosInstance.get(CONTRACT_ENDPOINTS.DETAILS(id));
};
