import axiosInstance from '../../axiosInstance';
import { CONTRACT_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Cancel contract
 * @param {String} id - Contract ID
 * @param {Object} data - Cancellation data
 * @returns {Promise} Response confirming cancellation
 */
export const cancelContractApi = (id, data) => {
    return axiosInstance.put(CONTRACT_ENDPOINTS.CANCEL(id), data);
};
