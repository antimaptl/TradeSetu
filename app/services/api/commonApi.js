import axiosInstance from './axiosInstance';

/**
 * Common/Generic API endpoints for entities, commodities, contracts, etc.
 */

// Entity Endpoints
export const ENTITY_ENDPOINTS = {
  ALL: '/entity',
  CREATE: '/entity',
  UPDATE: (id) => `/entity/${id}`,
  DELETE: (id) => `/entity/${id}`,
  BY_ID: (id) => `/entity/${id}`,
};

// Commodity Endpoints
export const COMMODITY_ENDPOINTS = {
  ALL: '/commodity',
  CREATE: '/commodity',
  UPDATE: (id) => `/commodity/${id}`,
  DELETE: (id) => `/commodity/${id}`,
  BY_ID: (id) => `/commodity/${id}`,
};

// Contract Endpoints
export const CONTRACT_ENDPOINTS = {
  ALL: '/contract',
  CREATE: '/contract',
  UPDATE: (id) => `/contract/${id}`,
  DELETE: (id) => `/contract/${id}`,
  BY_ID: (id) => `/contract/${id}`,
  AMEND: (id) => `/contract/${id}/amend`,
  CANCEL: (id) => `/contract/${id}/cancel`,
};

// Invoice Endpoints
export const INVOICE_ENDPOINTS = {
  ALL: '/invoice',
  CREATE: '/invoice',
  UPDATE: (id) => `/invoice/${id}`,
  DELETE: (id) => `/invoice/${id}`,
  BY_ID: (id) => `/invoice/${id}`,
  AMEND: (id) => `/invoice/${id}/amend`,
  CANCEL: (id) => `/invoice/${id}/cancel`,
};

// Party Endpoints
export const PARTY_ENDPOINTS = {
  ALL: '/party',
  CREATE: '/party',
  UPDATE: (id) => `/party/${id}`,
  DELETE: (id) => `/party/${id}`,
  BY_ID: (id) => `/party/${id}`,
};

// Quality & Rebate Endpoints
export const QUALITY_REBATE_ENDPOINTS = {
  ALL: '/quality-rebate',
  CREATE: '/quality-rebate',
  UPDATE: (id) => `/quality-rebate/${id}`,
  DELETE: (id) => `/quality-rebate/${id}`,
  BY_ID: (id) => `/quality-rebate/${id}`,
};

/**
 * Generic API functions
 */

// GET all items
export const getAllItemsApi = (endpoint) => {
  return axiosInstance.get(endpoint);
};

// GET item by ID
export const getItemByIdApi = (endpoint) => {
  return axiosInstance.get(endpoint);
};

// POST create item
export const createItemApi = (endpoint, data) => {
  return axiosInstance.post(endpoint, data);
};

// PUT update item
export const updateItemApi = (endpoint, data) => {
  return axiosInstance.put(endpoint, data);
};

// DELETE item
export const deleteItemApi = (endpoint) => {
  return axiosInstance.delete(endpoint);
};

// POST with custom action (amend, cancel, etc.)
export const customActionApi = (endpoint, data) => {
  return axiosInstance.post(endpoint, data);
};
