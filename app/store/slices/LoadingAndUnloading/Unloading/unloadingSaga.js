import { call, put, takeLatest, all } from 'redux-saga/effects';
import {
    searchLoadingRecordsRequest,
    searchLoadingRecordsSuccess,
    searchLoadingRecordsFailure,
    createContractUnloadingRequest,
    createContractUnloadingSuccess,
    createContractUnloadingFailure,
    submitPreUnloadingDataRequest,
    submitPreUnloadingDataSuccess,
    submitPreUnloadingDataFailure,
    addPreUnloadingDetailRequest,
    addPreUnloadingDetailSuccess,
    addPreUnloadingDetailFailure,
    addInterimReportRequest,
    addInterimReportSuccess,
    addInterimReportFailure,
    addPostUnloadingDetailRequest,
    addPostUnloadingDetailSuccess,
    addPostUnloadingDetailFailure,
    addRejectedConsignmentRequest,
    addRejectedConsignmentSuccess,
    addRejectedConsignmentFailure,
} from './unloadingSlice';
import {
    searchLoadingApi,
    addContractUnloadingApi,
    addPreUnloadingDetailApi,
    addInterimReportApi,
    addPostUnloadingDetailApi,
    addRejectedConsignmentApi,
} from '../../../../services/api/LoadingAndUnloading/unloadingApi';

// Search Records
function* searchLoadingRecordsSaga(action) {
    try {
        const response = yield call(searchLoadingApi, action.payload);
        yield put(searchLoadingRecordsSuccess(response));
    } catch (error) {
        console.error('Search Loading Error:', error);
        yield put(searchLoadingRecordsFailure(error));
    }
}

// Create Unloading (Main)
function* createContractUnloadingSaga(action) {
    try {
        const response = yield call(addContractUnloadingApi, action.payload);
        yield put(createContractUnloadingSuccess(response));
    } catch (error) {
        yield put(createContractUnloadingFailure(error));
    }
}

// Sequential Submission: Main Record + Pre-Unloading Detail
function* submitPreUnloadingDataSaga(action) {
    try {
        const { mainData, detailData } = action.payload;

        // Step 1: Add/Get Unloading Main Record
        console.log('Saga Step 1: addContractUnloadingApi');
        const addResponse = yield call(addContractUnloadingApi, mainData);
        const unloadingId = addResponse.contractUnloading.id;

        // Step 2: Add Pre-Unloading Detail
        console.log('Saga Step 2: addPreUnloadingDetailApi for ID:', unloadingId);
        const detailResponse = yield call(addPreUnloadingDetailApi, unloadingId, detailData);

        yield put(submitPreUnloadingDataSuccess({
            unloading: addResponse.contractUnloading,
            detail: detailResponse.preUnloadingDetail,
            message: detailResponse.message
        }));
    } catch (error) {
        console.error('Submit Pre-Unloading Saga Error:', error);
        yield put(submitPreUnloadingDataFailure(error));
    }
}

// Individual Detail Sagas
function* addPreUnloadingDetailSaga(action) {
    try {
        const { id, data } = action.payload;
        const response = yield call(addPreUnloadingDetailApi, id, data);
        yield put(addPreUnloadingDetailSuccess(response));
    } catch (error) {
        yield put(addPreUnloadingDetailFailure(error));
    }
}

function* addInterimReportSaga(action) {
    try {
        const { id, data } = action.payload;
        const response = yield call(addInterimReportApi, id, data);
        yield put(addInterimReportSuccess(response));
    } catch (error) {
        yield put(addInterimReportFailure(error));
    }
}

function* addPostUnloadingDetailSaga(action) {
    try {
        const { id, data } = action.payload;
        const response = yield call(addPostUnloadingDetailApi, id, data);
        yield put(addPostUnloadingDetailSuccess(response));
    } catch (error) {
        yield put(addPostUnloadingDetailFailure(error));
    }
}

function* addRejectedConsignmentSaga(action) {
    try {
        const { id, data } = action.payload;
        const response = yield call(addRejectedConsignmentApi, id, data);
        yield put(addRejectedConsignmentSuccess(response));
    } catch (error) {
        yield put(addRejectedConsignmentFailure(error));
    }
}

export default function* unloadingSaga() {
    yield all([
        takeLatest(searchLoadingRecordsRequest.type, searchLoadingRecordsSaga),
        takeLatest(createContractUnloadingRequest.type, createContractUnloadingSaga),
        takeLatest(submitPreUnloadingDataRequest.type, submitPreUnloadingDataSaga),
        takeLatest(addPreUnloadingDetailRequest.type, addPreUnloadingDetailSaga),
        takeLatest(addInterimReportRequest.type, addInterimReportSaga),
        takeLatest(addPostUnloadingDetailRequest.type, addPostUnloadingDetailSaga),
        takeLatest(addRejectedConsignmentRequest.type, addRejectedConsignmentSaga),
    ]);
}
