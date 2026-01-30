import { call, put, takeLatest } from 'redux-saga/effects';
import {
  loginRequest,
  loginSuccess,
  loginFailure,
} from './loginSlice';
import { loginApi } from '../../../../services/api/authApi';
import { tokenStorage } from '../../../../services/storage/tokenStorage';
import { userStorage } from '../../../../services/storage/userStorage';
import { loginSuccess as authLoginSuccess } from '../authSlice';

/**
 * Login Saga
 * Handles user login and token management
 */
function* loginSaga(action) {
  try {
    const response = yield call(loginApi, action.payload);
    const { accessToken, sessionId, user } = response.data;

    // Save tokens to AsyncStorage
    yield call(tokenStorage.saveToken, accessToken);
    yield call(tokenStorage.saveSessionId, sessionId);
    
    // Save user data to AsyncStorage
    yield call(userStorage.saveUser, user);

    // Dispatch success action to login slice
    yield put(loginSuccess());

    // Update auth slice to mark user as logged in
    yield put(authLoginSuccess({ accessToken, sessionId, user }));
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Login failed';
    yield put(loginFailure(errorMessage));
  }
}

/**
 * Root Login Saga
 */
export default function* loginRootSaga() {
  yield takeLatest(loginRequest.type, loginSaga);
}
