import axiosInstance from '../../axiosInstance';
import { ENTITY_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Add Entity API endpoints
 */

/**
 * Add new entity
 * @param {Object} entityData - { register_type, gst_number, pan_number, entity_name, entity_type, address, email_id }
 * @returns {Promise} Response with created entity
 */
export const addEntityApi = (entityData) => {
  return axiosInstance.post(ENTITY_ENDPOINTS.ADD_ENTITY, entityData);
};
