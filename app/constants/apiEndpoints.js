/**
 * API Configuration
 * Central configuration for all API endpoints
 */

// Base URLs
export const API_CONFIG = {
  //DEV_BASE_URL: 'http://localhost:5000/api',
  DEV_BASE_URL: 'https://tradesetu.com/apiv3/api',
  PROD_BASE_URL: 'https://tradesetu.com/apiv3/api',
  TIMEOUT: 30000,
};

// Authentication Endpoints
export const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/company/register',
  LOGOUT: '/auth/logout',
  REFRESH_TOKEN: '/auth/refresh-token',
  SESSIONS: '/auth/sessions',
  REVOKE_ALL_SESSIONS: '/auth/revoke-all-sessions',
};

// User Endpoints
export const USER_ENDPOINTS = {
  PROFILE: '/user/profile',
  UPDATE_PROFILE: '/user/profile',
  CHANGE_PASSWORD: '/user/change-password',
  USERS: '/user/users',
};

// Company User Endpoints
export const COMPANY_USER_ENDPOINTS = {
  ADD_USER: '/auth/company/user/register',
  GET_COMPANY_USERS: '/auth/company/users',
  UPDATE_COMPANY_USER: '/auth/company/user',
  DELETE_COMPANY_USER: '/auth/company/user',
};

// Entity Endpoints
export const ENTITY_ENDPOINTS = {
  ALL: '/entity',
  ADD_ENTITY: '/entity/addentity',
  GET_ALL_ENTITIES: '/entity/allentity',
  UPDATE_ENTITY: '/entity/updateentity',
  DELETE_ENTITY: '/entity/deleteentity',
};

// Commodity Endpoints
export const COMMODITY_ENDPOINTS = {
  ALL: '/commodity',
  CREATE: '/commodity',
  UPDATE: (id) => `/commodity/${id}`,
  DELETE: (id) => `/commodity/${id}`,
  BY_ID: (id) => `/commodity/${id}`,
  POST_USER_COMMODITY: '/usercommodity/add',
  GET_GENERIC_COMMODITY_LIST: '/genriccomoditylist',
  GET_ALL_USER_COMMODITIES: '/usercommodity/view',
  GET_USER_COMMODITY_LIST: '/usercommodity',
  PUT_UPDATE_USER_COMMODITY: '/usercommodity',
  DELETE_USER_COMMODITY: '/usercommodity',
};

// Contract Endpoints
export const CONTRACT_ENDPOINTS = {
  ALL: '/contract',
  CREATE: '/contract/createcontract',
  UPDATE: (id) => `/contract/${id}`,
  DELETE: (id) => `/contract/${id}`,
  BY_ID: (id) => `/contract/${id}`,
  AMEND: (id) => `/contract/${id}/amend`,
  CANCEL: (id) => `/contract/${id}/cancel`,
  DETAILS: (id) => `/contract/details/${id}`,
  GET_USERS_BY_ENTITY_IDS: '/auth/company/users/search',
  GET_ALL_CONTRACTS: '/contract/details/all',
  GET_ALL_CONTRACTS_WITH_INVOICES: '/contract/details-with-invoices/all',
  GET_ALL_CONTRACTS_WITH_INVOICES_LOADING: '/contract/details-with-invoices-loading/all',
  POST_ADD_CONTRACT_LOADING: '/contract-loading/add',
  SEARCH: '/contract/search',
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
  SEND: '/invoice/send',
  POST_ADD_INVOICE: '/invoice/add',
};

// Party Endpoints
export const PARTY_ENDPOINTS = {
  ALL: '/party',
  CREATE: '/party',
  UPDATE: (id) => `/party/${id}`,
  DELETE: (id) => `/party/${id}`,
  BY_ID: (id) => `/party/${id}`,
  GET_PARTY_SEARCH: '/entity/search',
  POST_ADD_PARTY: '/party/create',
  GET_ALL_PARTIES: '/party',
  UPDATE_PARTY: '/party/:id',
  DELETE_PARTY: '/party/:id',
};

// Quality & Rebate Endpoints
export const QUALITY_REBATE_ENDPOINTS = {
  ALL: '/quality-rebate',
  CREATE: '/quality-rebate',
  UPDATE: (id) => `/quality-rebate/${id}`,
  DELETE: (id) => `/quality-rebate/${id}`,
  BY_ID: (id) => `/quality-rebate/${id}`,
  GET_CATEGORIES: '/usercommodity/categories',
  GET_SUBCATEGORIES: '/usercommodity/categories/:category_id/subcategories',
  GET_VARIETIES: '/usercommodity/subcategories/:subcategory_id/varieties',
  POST_QUALITY_REBATE_SCHEDULE: '/quality-rebate-schedule',
  GET_ALL_QUALITY_REBATE_SCHEDULES: '/quality-rebate-schedule',
  PUT_QUALITY_REBATE_SCHEDULE: '/quality-rebate-schedule/:id',
  DELETE_QUALITY_REBATE_SCHEDULE: '/quality-rebate-schedule/:id',
};

// Loading & Unloading Endpoints
export const LOADING_ENDPOINTS = {
  ALL: '/loading',
  CREATE: '/loading',
  UPDATE: (id) => `/loading/${id}`,
  DELETE: (id) => `/loading/${id}`,
  BY_ID: (id) => `/loading/${id}`,
  UPDATE_NEW_LOADING: (id) => `/loading/${id}/update`,
  ADD_DOCUMENTS: (id) => `/loading/${id}/documents`,
  CHANGE_TRUCK: (id) => `/loading/${id}/change-truck`,
};

// Export all endpoints
export default {
  API_CONFIG,
  AUTH_ENDPOINTS,
  USER_ENDPOINTS,
  COMPANY_USER_ENDPOINTS,
  ENTITY_ENDPOINTS,
  COMMODITY_ENDPOINTS,
  CONTRACT_ENDPOINTS,
  INVOICE_ENDPOINTS,
  PARTY_ENDPOINTS,
  QUALITY_REBATE_ENDPOINTS,
  LOADING_ENDPOINTS,
};
