import axiosInstance from '../../axiosInstance';
import { PARTY_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Party API endpoints
 */

/**
 * Get all parties
 * @returns {Promise} Response with array of all parties
 */
export const getAllPartiesApi = () => {
  return axiosInstance.get(PARTY_ENDPOINTS.GET_ALL_PARTIES);
};

/**
 * Update party
 * @param {String} id - Party ID
 * @param {Object} partyData - Updated party data
 * @returns {Promise} Response with updated party
 */
export const updatePartyApi = (id, partyData) => {
  return axiosInstance.put(`/party/${id}`, partyData);
};

/**
 * Delete party
 * @param {String} id - Party ID
 * @returns {Promise} Response confirming deletion
 */
export const deletePartyApi = (id) => {
  return axiosInstance.delete(`/party/${id}`);
};
