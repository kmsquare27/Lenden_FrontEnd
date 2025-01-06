import { Component, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MERCHANT_REGISTERED_ROUTES } from './merchant-registered/merchant-registered.route';
import { MERCHANT_REQUEST_ROUTES } from './merchant-request/merchant-request.route';
import { MerchantSettlementComponent } from './merchant-settlement/merchant-settlement.component';
import { MerchantRegisteredFormComponent } from './merchant-registered/merchant-registered-form/merchant-registered-form.component';
import { MerchantProfileMakerCheckerComponent } from './merchant-profile-maker-checker/merchant-profile-maker-checker.component';
import { MerchantActivityLogComponent } from './merchant-activity-log/merchant-activity-log.component';
import { MerchantBankPendingApprovalComponent } from './merchant-bank-pending-approval/merchant-bank-pending-approval.component';
import { MerchantRegistrationComponent } from './merchant-registration/merchant-registration.component';

const routes: Routes | any = [
  ...MERCHANT_REQUEST_ROUTES,
  ...MERCHANT_REGISTERED_ROUTES,
  {
    path: 'details/:userIdentity/edit',
    component: MerchantRegisteredFormComponent,
  },
  {
    path: 'settlement',
    component: MerchantSettlementComponent,
  },
  {
    path: 'pending-profile-update',
    component: MerchantProfileMakerCheckerComponent,
  },
  {
    path: 'activity-log',
    component: MerchantActivityLogComponent,
  },
  {
    path: 'bank-pending-request',
    component: MerchantBankPendingApprovalComponent,
  },
  {
    path: 'registration',
    component: MerchantRegistrationComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MerchantRoutingModule {}
