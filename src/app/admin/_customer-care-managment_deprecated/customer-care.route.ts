
import { CustomerCareMerchantResetPinComponent } from "./customer-care-merchant-reset-pin/customer-care-merchant-reset-pin.component";
import { MerchantPinResetStepThreeComponent } from "./customer-care-merchant-reset-pin/merchant-pin-reset-step-three/merchant-pin-reset-step-three.component";
import { CustomerCarePinResetComponent } from "./customer-care-pin-reset/customer-care-pin-reset.component";
import { CustomerPinResetStepThreeComponent } from "./customer-care-pin-reset/customer-pin-reset-step-three/customer-pin-reset-step-three.component";
import { CustomerCareResetPinChangeHistoryComponent } from "./customer-care-reset-pin-change-history/customer-care-reset-pin-change-history.component";
import { CustomerResetPinComponent } from "./customer-reset-pin/customer-reset-pin.component";
import { MerchantResetPinComponent } from "./merchant-reset-pin/merchant-reset-pin.component";
import { DepositAddMoneyComponent } from "./deposit-add-money/deposit-add-money.component";
import { TransactionRollbackComponent } from "./transaction-rollback/transaction-rollback.component";


export const CUSTOMER_RESET_PIN_ROUTES = [
  {path: '', redirectTo: 'step-3', pathMatch: 'full'},
  { path: 'step-3', queryParams: { level: ':level', sessionId: ':sessionId' }, component: CustomerPinResetStepThreeComponent},
];

export const MERCHANT_RESET_PIN_ROUTES = [
  {path: '', redirectTo: 'merchant-step-3', pathMatch: 'full'},
  { path: 'merchant-step-3', queryParams: { level: ':level', sessionId: ':sessionId' }, component: MerchantPinResetStepThreeComponent},
];

export const Customer_Care_ROUTES = [
  { path: '', component: CustomerCarePinResetComponent},
  { path: 'transaction/rollback', component: TransactionRollbackComponent},
  { path: 'customer/resetpin',component: CustomerResetPinComponent},
  { path: 'merchant/resetpin', component: MerchantResetPinComponent},
  { path:'transaction-rollback', component: TransactionRollbackComponent},
  { path: ':userIdentity/reset-pin', component: CustomerCarePinResetComponent, children: [...CUSTOMER_RESET_PIN_ROUTES]},
  { path: ':userIdentity/merchant', component: CustomerCareMerchantResetPinComponent, children: [...MERCHANT_RESET_PIN_ROUTES]},
  { path:'reset-pin-change-history', component: CustomerCareResetPinChangeHistoryComponent},
  { path:'deposit-add-money', component: DepositAddMoneyComponent},


]
