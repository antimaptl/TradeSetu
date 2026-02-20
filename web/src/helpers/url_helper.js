//REGISTER
export const POST_FAKE_REGISTER = "/post-fake-register";

//LOGIN
export const POST_FAKE_LOGIN = "/post-fake-login";

// JWT AUTHENTICATION
export const POST_JWT_LOGIN = "/auth/login";
export const POST_JWT_REFRESH_TOKEN = "/auth/refresh-token";
export const POST_JWT_LOGOUT = "/auth/logout";
export const GET_JWT_SESSIONS = "/auth/sessions";
export const POST_JWT_REVOKE_ALL_SESSIONS = "/auth/revoke-all-sessions";
// JWT REGISTER
export const POST_JWT_REGISTER = "/auth/company/register";
// JWT ADD COMPANY USER
export const POST_JWT_ADD_COMPANY_USER = "/auth/company/user/register";
// JWT GET COMPANY USERS
export const GET_JWT_COMPANY_USERS = "/auth/company/users";
// JWT UPDATE COMPANY USER
export const PUT_JWT_UPDATE_COMPANY_USER = "/auth/company/user";
// JWT DELETE COMPANY USER
export const DELETE_JWT_COMPANY_USER = "/auth/company/user";

// JWT ADD ENTITY
export const POST_ADD_ENTITY = "/entity/addentity";
// JWT GET ALL ENTITIES
export const GET_ALL_ENTITIES = "/entity/allentity";
// JWT UPDATE ENTITY
export const PUT_UPDATE_ENTITY = "/entity/updateentity";
// JWT DELETE ENTITY
export const DELETE_ENTITY = "/entity/deleteentity";

// JWT USER COMMODITY
export const GET_GENERIC_COMMODITY_LIST = "/genriccomoditylist";
export const POST_USER_COMMODITY = "/usercommodity/add";
export const GET_ALL_USER_COMMODITIES = "/usercommodity/view";
export const PUT_UPDATE_USER_COMMODITY = "/usercommodity";
export const DELETE_USER_COMMODITY = "/usercommodity";

// JWT PARTY endpoints (party search reuses entity search endpoint)
export const GET_PARTY_SEARCH = "/entity/search";
export const POST_ADD_PARTY = "/party/create";
export const GET_ALL_PARTIES = "/party";
export const UPDATE_PARTY = "/party";
export const DELETE_PARTY = "/party";
export const UPDATE_PARTY_STATUS = "/party";
export const APPROVE_PARTY = "/party";
export const DENY_PARTY = "/party";

// CONTRACT endpoints
export const POST_CREATE_CONTRACT = "/contract/createcontract";
export const GET_ALL_CONTRACTS = "/contract/details/all";
export const GET_ALL_CONTRACTS_WITH_INVOICES = "/contract/details-with-invoices/all";
export const GET_ALL_CONTRACTS_WITH_INVOICES_LOADING = "/contract/details-with-invoices-loading/all";
export const GET_USERS_BY_ENTITY_IDS = "/auth/company/users/search";
export const GET_CONTRACT_SEARCH = "/contract/search";

// INVOICE endpoints
export const POST_ADD_INVOICE = "/invoice/add";
export const PUT_UPDATE_INVOICE = "/invoice";
export const DELETE_INVOICE = "/invoice";

// CONTRACT LOADING endpoints
export const POST_ADD_CONTRACT_LOADING = "/contract-loading/add";

// QUALITY AND REBATE endpoints
export const GET_CATEGORIES = "/usercommodity/categories";
export const GET_SUBCATEGORIES = "/usercommodity/categories/:category_id/subcategories";
export const GET_VARIETIES = "/usercommodity/subcategories/:subcategory_id/varieties";
export const POST_QUALITY_REBATE_SCHEDULE = "/quality-rebate-schedule";
export const GET_ALL_QUALITY_REBATE_SCHEDULES = "/quality-rebate-schedule";
export const DELETE_QUALITY_REBATE_SCHEDULE = "/quality-rebate-schedule";

export const POST_FAKE_PASSWORD_FORGET = "/fake-forget-pwd";
export const POST_FAKE_JWT_PASSWORD_FORGET = "/jwt-forget-pwd";
export const SOCIAL_LOGIN = "/social-login";

//PROFILE
export const POST_EDIT_JWT_PROFILE = "/post-jwt-profile";
export const POST_EDIT_PROFILE = "/post-fake-profile";