import axiosInstance from '../../axiosInstance';
import { ENTITY_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * All Entity API endpoints
 */

/**
 * Get all entities
 * @returns {Promise} Response with array of entities
 */
export const getAllEntitiesApi = () => {
  return axiosInstance.get(ENTITY_ENDPOINTS.GET_ALL_ENTITIES);
};

/**
 * Update entity
 * @param {Object} entityData - Updated entity data
 * @returns {Promise} Response with updated entity
 */
export const updateEntityApi = (entityData) => {
  return axiosInstance.put(ENTITY_ENDPOINTS.UPDATE_ENTITY, entityData);
};

/**
 * Delete entity
 * @param {String} id - Entity ID
 * @returns {Promise} Response confirming deletion
 */
export const deleteEntityApi = (id) => {
  return axiosInstance.delete(`${ENTITY_ENDPOINTS.DELETE_ENTITY}/${id}`);
};
