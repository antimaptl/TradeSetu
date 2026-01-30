import { call, put, takeLatest, select } from 'redux-saga/effects';
import {
  getCategoriesRequest,
  getCategoriesSuccess,
  getCategoriesFailure,
  getSubcategoriesRequest,
  getSubcategoriesSuccess,
  getSubcategoriesFailure,
  getVarietiesRequest,
  getVarietiesSuccess,
  getVarietiesFailure,
  addQualityRebateScheduleRequest,
  addQualityRebateScheduleSuccess,
  addQualityRebateScheduleFailure,
} from './addQualityandRebateSlice';
import {
  getCategoriesApi,
  getSubcategoriesApi,
  getVarietiesApi,
  addQualityRebateScheduleApi,
} from '../../../../services/api/QualityandRebate/addQualityandRebate';

/**
 * Get Categories Saga
 * Handles fetching user commodity categories
 */
function* getCategoriesSaga() {
  try {
    // Get company_id from auth state
    const authState = yield select(state => state.auth);
    const companyId = authState.user?.company_id;

    if (!companyId) {
      throw new Error('Company ID not found');
    }

    const response = yield call(getCategoriesApi, companyId);
    
    console.log('Get Categories API Response:', JSON.stringify(response.data, null, 2));
    
    const categories = response.data.categories || response.data || [];

    yield put(getCategoriesSuccess(categories));
  } catch (error) {
    console.error('Get Categories API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch categories';
    yield put(getCategoriesFailure(errorMessage));
  }
}

/**
 * Get Subcategories Saga
 * Handles fetching subcategories for a specific category
 */
function* getSubcategoriesSaga(action) {
  try {
    const categoryId = action.payload;
    const response = yield call(getSubcategoriesApi, categoryId);
    
    console.log('Get Subcategories API Response:', JSON.stringify(response.data, null, 2));
    
    const subcategories = response.data.subcategories || response.data || [];

    yield put(getSubcategoriesSuccess(subcategories));
  } catch (error) {
    console.error('Get Subcategories API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch subcategories';
    yield put(getSubcategoriesFailure(errorMessage));
  }
}

/**
 * Get Varieties Saga
 * Handles fetching varieties for a specific subcategory
 */
function* getVarietiesSaga(action) {
  try {
    const subcategoryId = action.payload;
    const response = yield call(getVarietiesApi, subcategoryId);
    
    console.log('Get Varieties API Response:', JSON.stringify(response.data, null, 2));
    
    const varieties = response.data.varieties || response.data || [];

    yield put(getVarietiesSuccess(varieties));
  } catch (error) {
    console.error('Get Varieties API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch varieties';
    yield put(getVarietiesFailure(errorMessage));
  }
}

/**
 * Add Quality Rebate Schedule Saga
 * Handles adding new quality and rebate schedule
 */
function* addQualityRebateScheduleSaga(action) {
  try {
    const response = yield call(addQualityRebateScheduleApi, action.payload);
    
    console.log('Add Quality Rebate Schedule API Response:', JSON.stringify(response.data, null, 2));

    yield put(addQualityRebateScheduleSuccess());
  } catch (error) {
    console.error('Add Quality Rebate Schedule API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to add quality rebate schedule';
    yield put(addQualityRebateScheduleFailure(errorMessage));
  }
}

/**
 * Root Add Quality and Rebate Saga
 */
export default function* addQualityandRebateRootSaga() {
  yield takeLatest(getCategoriesRequest.type, getCategoriesSaga);
  yield takeLatest(getSubcategoriesRequest.type, getSubcategoriesSaga);
  yield takeLatest(getVarietiesRequest.type, getVarietiesSaga);
  yield takeLatest(addQualityRebateScheduleRequest.type, addQualityRebateScheduleSaga);
}
