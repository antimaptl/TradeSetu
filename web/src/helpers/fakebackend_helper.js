import axios from "axios";
import { del, get, post, put, postWithoutSpread } from "./api_helper";
import * as url from "./url_helper";

// Gets the logged in user data from local session
const getLoggedInUser = () => {
  const user = localStorage.getItem("user");
  if (user) return JSON.parse(user);
  return null;
};

//is user is logged in
const isUserAuthenticated = () => {
  return getLoggedInUser() !== null;
};

// Register Method
const postFakeRegister = data => {
  return axios
    .post(url.POST_FAKE_REGISTER, data)
    .then(response => {
      if (response.status >= 200 || response.status <= 299) return response.data;
      throw response.data;
    })
    .catch(err => {
      let message;
      if (err.response && err.response.status) {
        switch (err.response.status) {
          case 404:
            message = "Sorry! the page you are looking for could not be found";
            break;
          case 500:
            message =
              "Sorry! something went wrong, please contact our support team";
            break;
          case 401:
            message = "Invalid credentials";
            break;
          default:
            message = err[1];
            break;
        }
      }
      throw message;
    });
};

// Login Method
const postFakeLogin = data => post(url.POST_FAKE_LOGIN, data);

// postForgetPwd
const postFakeForgetPwd = data => post(url.POST_FAKE_PASSWORD_FORGET, data);

// Edit profile
const postJwtProfile = data => post(url.POST_EDIT_JWT_PROFILE, data);

const postFakeProfile = data => post(url.POST_EDIT_PROFILE, data);

// Register Method

/*
const postJwtRegister = (url, data) => {
  return axios
    .post(url, data)
    .then(response => {
      if (response.status >= 200 || response.status <= 299) return response.data;
      throw response.data;
    })
    .catch(err => {
      var message;
      if (err.response && err.response.status) {
        switch (err.response.status) {
          case 404:
            message = "Sorry! the page you are looking for could not be found";
            break;
          case 500:
            message =
              "Sorry! something went wrong, please contact our support team";
            break;
          case 401:
            message = "Invalid credentials";
            break;
          default:
            message = err[1];
            break;
        }
      }
      throw message;
    });
};

*/

// JWT Register Method
const postJwtRegister = data => post(url.POST_JWT_REGISTER, data);

// JWT Login Method (with HttpOnly cookie support)
const postJwtLogin = async data => {
  const response = await axios.post(url.POST_JWT_LOGIN, data, {
    withCredentials: true, // IMPORTANT: Send and receive HttpOnly cookies
  });
  return response.data;
};

// JWT Refresh Token (uses HttpOnly cookie)
const postJwtRefreshToken = async () => {
  const response = await axios.post(url.POST_JWT_REFRESH_TOKEN, {}, {
    withCredentials: true, // IMPORTANT: Send HttpOnly cookie
  });
  return response.data;
};

// JWT Logout (clears HttpOnly cookie)
const postJwtLogout = async () => {
  const response = await axios.post(url.POST_JWT_LOGOUT, {}, {
    withCredentials: true, // IMPORTANT: Send HttpOnly cookie
  });
  return response.data;
};

// JWT Get Active Sessions
const getJwtActiveSessions = () => get(url.GET_JWT_SESSIONS);

// JWT Revoke All Sessions (logout from all devices)
const postJwtRevokeAllSessions = () => post(url.POST_JWT_REVOKE_ALL_SESSIONS, {});

// JWT Add Company User
const postJwtAddCompanyUser = data => post(url.POST_JWT_ADD_COMPANY_USER, data);

// JWT Get Company Users
const getJwtCompanyUsers = () => get(url.GET_JWT_COMPANY_USERS);

// JWT Update Company User
const putJwtUpdateCompanyUser = (userId, data) => put(`${url.PUT_JWT_UPDATE_COMPANY_USER}/${userId}`, data);

// JWT Delete Company User
const deleteJwtCompanyUser = userId => del(`${url.DELETE_JWT_COMPANY_USER}/${userId}`);

// JWT Add Entity
const postJwtAddEntity = data => post(url.POST_ADD_ENTITY, data);

// JWT Get All Entities
const getJwtAllEntities = () => get(url.GET_ALL_ENTITIES);

// JWT Update Entity
const putJwtUpdateEntity = (id, data) => put(`${url.PUT_UPDATE_ENTITY}/${id}`, data);

// JWT Delete Entity
const deleteJwtEntity = id => del(`${url.DELETE_ENTITY}/${id}`);

// JWT Get Generic Commodity List
const getJwtGenericCommodityList = () => get(url.GET_GENERIC_COMMODITY_LIST);

// JWT Add User Commodity
const postJwtUserCommodity = data => post(url.POST_USER_COMMODITY, data);

// JWT Get All User Commodities
const getJwtAllUserCommodities = () => get(url.GET_ALL_USER_COMMODITIES);

// JWT Update User Commodity
const putJwtUpdateUserCommodity = commodity => put(`${url.PUT_UPDATE_USER_COMMODITY}/${commodity.id}`, commodity);

// JWT Delete User Commodity
const deleteJwtUserCommodity = id => del(`${url.DELETE_USER_COMMODITY}/${id}`);

// JWT Party Search (use entity search with all=true)
const getJwtSearchParty = query => get(`${url.GET_PARTY_SEARCH}?all=true&q=${encodeURIComponent(query)}`);

// JWT Add Party
const postJwtAddParty = data => post(url.POST_ADD_PARTY, data);

// JWT Get All Parties
const getJwtAllParties = () => get(url.GET_ALL_PARTIES);

// JWT Update Party
const putJwtUpdateParty = (partyId, data) => put(`${url.UPDATE_PARTY}/${partyId}`, data);

// JWT Delete Party
const deleteJwtParty = partyId => del(`${url.DELETE_PARTY}/${partyId}`);

// JWT Update Party Status
const putJwtUpdatePartyStatus = (partyId, status) => put(`${url.UPDATE_PARTY_STATUS}/${partyId}`, { status });

// JWT Approve Party
const putJwtApproveParty = partyId => put(`${url.APPROVE_PARTY}/${partyId}/approve`, {});

// JWT Deny Party
const putJwtDenyParty = partyId => put(`${url.DENY_PARTY}/${partyId}/deny`, {});

// JWT Create Contract
const postJwtCreateContract = data => post(url.POST_CREATE_CONTRACT, data);

// JWT Get All Contracts
const getJwtAllContracts = () => get(url.GET_ALL_CONTRACTS);

// JWT Get All Contracts With Invoices
const getJwtAllContractsWithInvoices = () => get(url.GET_ALL_CONTRACTS_WITH_INVOICES);
const getJwtAllContractsWithInvoicesLoading = () => get(url.GET_ALL_CONTRACTS_WITH_INVOICES_LOADING);

// JWT Search Contracts
const getJwtSearchContracts = queryString => get(`${url.GET_CONTRACT_SEARCH}?${queryString}`);

// JWT Add Invoice
const postJwtAddInvoice = invoiceData => post(url.POST_ADD_INVOICE, invoiceData);

// JWT Update Invoice
const putJwtUpdateInvoice = (invoiceId, invoiceData) => put(`${url.PUT_UPDATE_INVOICE}/${invoiceId}`, invoiceData);

// JWT Delete Invoice
const deleteJwtInvoice = (invoiceId) => del(`${url.DELETE_INVOICE}/${invoiceId}`);

// JWT Add Contract Loading
const postJwtAddContractLoading = loadingData => post(url.POST_ADD_CONTRACT_LOADING, loadingData);

// JWT Get Users By Entity IDs
const getJwtUsersByEntityIds = entityIds => get(`${url.GET_USERS_BY_ENTITY_IDS}?entity_ids=${entityIds}`);

// JWT Get Categories (Quality and Rebate)
const getJwtCategories = companyId => get(`${url.GET_CATEGORIES}?company_id=${companyId}`);

// JWT Get Subcategories (Quality and Rebate)
const getJwtSubcategories = categoryId => {
  const endpoint = url.GET_SUBCATEGORIES.replace(':category_id', categoryId);
  return get(endpoint);
};

// JWT Get Varieties (Quality and Rebate)
const getJwtVarieties = subcategoryId => {
  const endpoint = url.GET_VARIETIES.replace(':subcategory_id', subcategoryId);
  return get(endpoint);
};

// JWT Add Quality Rebate Schedule
const postJwtQualityRebateSchedule = schedule => {
  // Use postWithoutSpread to preserve nested array structure in details field
  return postWithoutSpread(url.POST_QUALITY_REBATE_SCHEDULE, schedule);
};

// JWT Get All Quality Rebate Schedules
const getJwtAllQualityRebateSchedules = () => get(url.GET_ALL_QUALITY_REBATE_SCHEDULES);

// JWT Delete Quality Rebate Schedule
const deleteJwtQualityRebateSchedule = scheduleId => del(`${url.DELETE_QUALITY_REBATE_SCHEDULE}/${scheduleId}`);

// postForgetPwd
const postJwtForgetPwd = data => post(url.POST_FAKE_JWT_PASSWORD_FORGET, data);

// postSocialLogin
export const postSocialLogin = data => post(url.SOCIAL_LOGIN, data);

export {
  getLoggedInUser,
  isUserAuthenticated,
  postFakeRegister,
  postFakeLogin,
  postFakeProfile,
  postFakeForgetPwd,
  postJwtRegister,
  postJwtLogin,
  postJwtRefreshToken,
  postJwtLogout,
  getJwtActiveSessions,
  postJwtRevokeAllSessions,
  postJwtAddCompanyUser,
  getJwtCompanyUsers,
  putJwtUpdateCompanyUser,
  deleteJwtCompanyUser,
  postJwtAddEntity,
  getJwtAllEntities,
  putJwtUpdateEntity,
  deleteJwtEntity,
  getJwtGenericCommodityList,
  postJwtUserCommodity,
  getJwtAllUserCommodities,
  putJwtUpdateUserCommodity,
  deleteJwtUserCommodity,
  getJwtSearchParty,
  postJwtAddParty,
  getJwtAllParties,
  putJwtUpdateParty,
  deleteJwtParty,
  putJwtUpdatePartyStatus,
  putJwtApproveParty,
  putJwtDenyParty,
  postJwtCreateContract,
  getJwtAllContracts,
  getJwtAllContractsWithInvoices,
  getJwtAllContractsWithInvoicesLoading,
  getJwtSearchContracts,
  postJwtAddInvoice,
  putJwtUpdateInvoice,
  deleteJwtInvoice,
  postJwtAddContractLoading,
  getJwtUsersByEntityIds,
  getJwtCategories,
  getJwtSubcategories,
  getJwtVarieties,
  postJwtQualityRebateSchedule,
  getJwtAllQualityRebateSchedules,
  deleteJwtQualityRebateSchedule,
  postJwtForgetPwd,
  postJwtProfile,
};
