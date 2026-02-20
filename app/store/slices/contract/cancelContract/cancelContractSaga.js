import { call, put, takeLatest } from 'redux-saga/effects';
import {
    cancelContractRequest,
    cancelContractSuccess,
    cancelContractFailure,
} from './cancelContractSlice';
import { cancelContractApi } from '../../../../services/api/contract/cancelContract/cancelContractApi';

function* cancelContractSagaHandler(action) {
    try {
        const payload = action.payload;
        // Support both direct ID (legacy) and object with { id, data }
        const id = (typeof payload === 'object' && payload.id) ? payload.id : payload;
        const data = (typeof payload === 'object' && payload.data) ? payload.data : {};

        const response = yield call(cancelContractApi, id, data);
        console.log('Cancel Contract API Response:', response.data);

        const cancelledContract = response.data.contract || response.data;
        yield put(cancelContractSuccess(cancelledContract));
    } catch (error) {
        console.error('Cancel Contract Error:', error.response?.data || error.message);
        const errorMessage = error.response?.data?.message || (error.response?.data?.error || error.message || 'Failed to cancel contract');
        yield put(cancelContractFailure(errorMessage));
    }
}

export default function* cancelContractSaga() {
    yield takeLatest(cancelContractRequest.type, cancelContractSagaHandler);
}
