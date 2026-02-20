import { all, fork } from "redux-saga/effects";

//public
import AccountSaga from "./auth/register/saga";
import AuthSaga from "./auth/login/saga";
import ForgetSaga from "./auth/forgetpwd/saga";
import ProfileSaga from "./auth/profile/saga";
import LayoutSaga from "./layout/saga";

// Add User Module Saga
import AddUserSaga from "./User/addUser/saga";
// All Users Module Saga
import AllUsersSaga from "./User/allUser/saga";
// Add Entity Module Saga
import AddEntitySaga from "./Entities/addEntity/saga";
// All Entities Module Saga
import AllEntitiesSaga from "./Entities/allEntity/saga";
// Add Commodity Module Saga
import CommoditySaga from "./Commodity/saga";
// All Commodities Module Saga
import AllCommoditiesSaga from "./Commodity/allCommodity/saga";
// Party Module Saga
import PartySaga from "./Party/addParty/saga";
// All Parties Module Saga
import AllPartiesSaga from "./Party/allParty/saga";
// Create New Contract Module Saga
import CreateNewContractSaga from "./Contract/createNewContract/saga";
// All Contracts Module Saga
import AllContractsSaga from "./Contract/allContracts/saga";
// Cancel Contract Module Saga
import CancelContractSaga from "./Contract/cancelContract/saga";
// Amend Contract Module Saga
import AmendContractSaga from "./Contract/amendContract/saga";
// Send New Invoice Module Saga
import SendNewInvoiceSaga from "./Invoice/SendNewInvoice/saga";
// Amend Invoice Module Saga
import AmendInvoiceSaga from "./Invoice/AmendInvoice/saga";
// Cancel Invoice Module Saga
import CancelInvoiceSaga from "./Invoice/CancelInvoice/saga";
// Quality and Rebate Module Saga
import QualityRebateSaga from "./QualityAndRebate/AddQualityAndRebate/saga";
import AllQualityRebateSchedulesSaga from "./QualityAndRebate/AllQualityAndRebate/saga";
// Update New Loading Module Saga
import UpdateNewLoadingSaga from "./LoadingAndUnloading/Loading/UpdateNewLoading/saga";

export default function* rootSaga() {
  yield all([
    //public
    fork(AccountSaga),
    fork(AuthSaga),
    fork(ForgetSaga),
    fork(ProfileSaga),
    fork(LayoutSaga),
    fork(AddUserSaga),
    fork(AllUsersSaga),
    fork(AddEntitySaga),
    fork(AllEntitiesSaga),
    fork(CommoditySaga),
    fork(AllCommoditiesSaga),
    fork(PartySaga),
    fork(AllPartiesSaga),
    fork(CreateNewContractSaga),
    fork(AllContractsSaga),
    fork(CancelContractSaga),
    fork(AmendContractSaga),
    fork(SendNewInvoiceSaga),
    fork(AmendInvoiceSaga),
    fork(CancelInvoiceSaga),
    fork(QualityRebateSaga),
    fork(AllQualityRebateSchedulesSaga),
    fork(UpdateNewLoadingSaga),
  ]);
}
