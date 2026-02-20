/**
 * API Configuration
 * Central configuration for all API endpoints
 */

// Base URLs
export const API_CONFIG = {
  //DEV_BASE_URL: 'http://localhost:5000/api',
  DEV_BASE_URL: 'https://tradesetu.com/apiv4/api',
  PROD_BASE_URL: 'https://tradesetu.com/apiv4/api',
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
  GET_COMPANY_USER_PROFILE: '/auth/company/userprofile',
  CHANGE_PASSWORD: '/auth/company/userprofile/change-password',
  UPDATE_COMPANY_USER: (id) => `/auth/company/user/${id}`,
  DELETE_COMPANY_USER: (id) => `/auth/company/user/${id}`,
};

// Entity Endpoints
export const ENTITY_ENDPOINTS = {
  ALL: '/entity',
  ADD_ENTITY: '/entity/addentity',
  GET_ALL_ENTITIES: '/entity/allentity',

  UPDATE_ENTITY: (id) => `/entity/updateentity/${id}`,
  DELETE_ENTITY: (id) => `/entity/deleteentity/${id}`,
  SEARCH: '/entity/search',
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
  UPDATE_VARIETY: (id) => `/usercommodity/varieties/${id}`,
};

// Contract Endpoints
export const CONTRACT_ENDPOINTS = {
  ALL: '/contract',
  CREATE: '/contract/createcontract',
  UPDATE: (id) => `/contract/${id}`,
  DELETE: (id) => `/contract/${id}`,
  BY_ID: (id) => `/contract/${id}`,
  AMEND: (id) => `/contract/amendcontract/${id}`,
  CANCEL: (id) => `/contract/cancelcontract/${id}`,
  DETAILS: (id) => `/contract/details/${id}`,
  GET_USERS_BY_ENTITY_IDS: '/auth/company/users/search',
  GET_ALL_CONTRACTS: '/contract/details/all',
  GET_ALL_CONTRACTS_WITH_INVOICES: '/contract/details-with-invoices/all',
  GET_ALL_CONTRACTS_WITH_INVOICES_LOADING: '/contract/details-with-invoices-loading/all',
  POST_ADD_CONTRACT_LOADING: '/contract-loading/add',
  PUT_UPDATE_CONTRACT_LOADING: (id) => `/contract-loading/${id}`,
  DELETE_CONTRACT_LOADING: (id) => `/contract-loading/${id}`,
  SEARCH: '/contract/search',
  ADD_VEHICLE_CHANGE: (id) => `/contract-loading/${id}/vehicle-change`,
  DELETE_VEHICLE_CHANGE: (id, changeId) => `/contract-loading/${id}/vehicle-change/${changeId}`,
  GET_VEHICLE_CHANGES: (id) => `/contract-loading/${id}/vehicle-changes`,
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

// Dashboard Endpoints
export const DASHBOARD_ENDPOINTS = {
  GET_STATS: '/dashboard/stats',
  GET_CONTRACT_STATS: '/dashboard/contracts',
  GET_PARTY_STATS: '/dashboard/parties',
};

// Loading & Unloading Endpoints
export const LOADING_ENDPOINTS = {
  ALL: '/loading',
  CREATE: '/loading',
  UPDATE: (id) => `/loading/${id}`,
  DELETE: (id) => `/loading/${id}`,
  BY_ID: (id) => `/loading/${id}`,
  ADD_LOADING: `/contract-loading/add`,
  ADD_DOCUMENTS: (id) => `/loading/${id}/documents`,
  CHANGE_TRUCK: (id) => `/loading/${id}/change-truck`,
};

// Contract Unloading Endpoints
export const CONTRACT_UNLOADING_ENDPOINTS = {
  ADD_UNLOADING: '/contract-unloading/add',
  GET_ALL: '/contract-unloading',
  GET_BY_ID: (id) => `/contract-unloading/${id}`,
  UPDATE: (id) => `/contract-unloading/${id}`,
  DELETE: (id) => `/contract-unloading/${id}`,
  SEARCH: '/contract-unloading/search',
  SEARCH_LOADING: '/contract-loading/search',

  // Details
  ADD_PRE_UNLOADING: (id) => `/contract-unloading/${id}/pre-unloading`,
  GET_PRE_UNLOADING: (id) => `/contract-unloading/${id}/pre-unloading`,

  ADD_INTERIM_REPORT: (id) => `/contract-unloading/${id}/interim-report`,
  GET_INTERIM_REPORTS: (id) => `/contract-unloading/${id}/interim-reports`,
  UPDATE_INTERIM_REPORT: (id, reportId) => `/contract-unloading/${id}/interim-report/${reportId}`,
  DELETE_INTERIM_REPORT: (id, reportId) => `/contract-unloading/${id}/interim-report/${reportId}`,

  ADD_POST_UNLOADING: (id) => `/contract-unloading/${id}/post-unloading`,
  GET_POST_UNLOADING: (id) => `/contract-unloading/${id}/post-unloading`,

  ADD_REJECTED_CONSIGNMENT: (id) => `/contract-unloading/${id}/rejected-consignment`,
  GET_REJECTED_CONSIGNMENTS: (id) => `/contract-unloading/${id}/rejected-consignments`,
  UPDATE_REJECTED_CONSIGNMENT: (id, rejectionId) => `/contract-unloading/${id}/rejected-consignment/${rejectionId}`,
  DELETE_REJECTED_CONSIGNMENT: (id, rejectionId) => `/contract-unloading/${id}/rejected-consignment/${rejectionId}`,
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
  CONTRACT_UNLOADING_ENDPOINTS,
  DASHBOARD_ENDPOINTS,

};
