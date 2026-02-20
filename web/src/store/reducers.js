import { combineReducers } from "redux";

// Front
import Layout from "./layout/reducer";

// Authentication
import Login from "./auth/login/reducer";
import Account from "./auth/register/reducer";
import ForgetPassword from "./auth/forgetpwd/reducer";
import Profile from "./auth/profile/reducer";

// Add User Module
import CompanyUser from "./User/addUser/reducer";
// All Users Module
import AllUsers from "./User/allUser/reducer";
// Add Entity Module
import AddEntity from "./Entities/addEntity/reducer";
// All Entities Module
import AllEntities from "./Entities/allEntity/reducer";
// Add Commodity Module
import Commodity from "./Commodity/addCommodity/reducer";
// All Commodities Module
import AllCommodities from "./Commodity/allCommodity/reducer";
// Party Module
import Party from "./Party/addParty/reducer";
// All Parties Module
import AllParties from "./Party/allParty/reducer";
// Create New Contract Module
import CreateNewContract from "./Contract/createNewContract/reducer";
// All Contracts Module
import AllContracts from "./Contract/allContracts/reducer";
// Cancel Contract Module
import CancelContract from "./Contract/cancelContract/reducer";
// Amend Contract Module
import AmendContract from "./Contract/amendContract/reducer";
// Send New Invoice Module
import SendNewInvoice from "./Invoice/SendNewInvoice/reducer";
// Amend Invoice Module
import AmendInvoice from "./Invoice/AmendInvoice/reducer";
// Cancel Invoice Module
import CancelInvoice from "./Invoice/CancelInvoice/reducer";
// Quality and Rebate Module
import QualityRebate from "./QualityAndRebate/AddQualityAndRebate/reducer";
import AllQualityRebateSchedules from "./QualityAndRebate/AllQualityAndRebate/reducer";
// Update New Loading Module
import UpdateNewLoading from "./LoadingAndUnloading/Loading/UpdateNewLoading/reducer";

const rootReducer = combineReducers({
  // public
  Layout,
  Login,
  Account,
  ForgetPassword,
  Profile,
  CompanyUser,
  AllUsers,
  AddEntity,
  AllEntities,
  Commodity,
  AllCommodities,
  Party,
  AllParties,
  CreateNewContract,
  AllContracts,
  CancelContract,
  AmendContract,
  SendNewInvoice,
  AmendInvoice,
  CancelInvoice,
  QualityRebate,
  AllQualityRebateSchedules,
  UpdateNewLoading,
});

export default rootReducer;
