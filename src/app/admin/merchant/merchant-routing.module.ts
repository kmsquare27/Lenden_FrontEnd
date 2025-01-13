import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MerchantActivityLogComponent } from './merchant-activity-log/merchant-activity-log.component';
import { MerchantBankPendingApprovalComponent } from './merchant-bank-pending-approval/merchant-bank-pending-approval.component';
import { MerchantPendingListComponent } from './merchant-pending-list/merchant-pending-list.component';
import { MerchantProfileMakerCheckerComponent } from './merchant-profile-maker-checker/merchant-profile-maker-checker.component';
import { MerchantRegisteredFormComponent } from './merchant-registered/merchant-registered-form/merchant-registered-form.component';
import { MERCHANT_REGISTERED_ROUTES } from './merchant-registered/merchant-registered.route';
import { MerchantRegistrationComponent } from './merchant-registration/merchant-registration.component';
import { MERCHANT_REQUEST_ROUTES } from './merchant-request/merchant-request.route';
import { MerchantSettlementComponent } from './merchant-settlement/merchant-settlement.component';
import { MerchantDetailsComponent } from './merchant-details/merchant-details.component';

const routes: Routes | any = [
  ...MERCHANT_REQUEST_ROUTES,
  ...MERCHANT_REGISTERED_ROUTES,
  {
    path: 'details/:mobile',
    component: MerchantDetailsComponent,
  },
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
  {
    path: 'pending-list',
    component: MerchantPendingListComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MerchantRoutingModule {}
