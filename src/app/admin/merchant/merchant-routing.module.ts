import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
// import { BulkQrListComponent } from '../bangla-qr/bulk-bangla-qr-code/bulk-qr-list/bulk-qr-list.component';
import { AllMerchantComponent } from './all-merchant/all-merchant.component';
// import { ApprovedMerchantComponent } from './approved-merchant/approved-merchant.component';
import { MerchantActivityLogComponent } from './merchant-activity-log/merchant-activity-log.component';
import { MerchantBankPendingApprovalComponent } from './merchant-bank-pending-approval/merchant-bank-pending-approval.component';
import { MerchantChargeConfigComponent } from './merchant-charge-config/merchant-charge-config.component';
import { MerchantDetailsComponent } from './merchant-details/merchant-details.component';
import { MerchantProfileMakerCheckerComponent } from './merchant-profile-maker-checker/merchant-profile-maker-checker.component';
import { MerchantRegisteredFormComponent } from './merchant-registered/merchant-registered-form/merchant-registered-form.component';
import { MERCHANT_REGISTERED_ROUTES } from './merchant-registered/merchant-registered.route';
import { MerchantRegistrationComponent } from './merchant-registration/merchant-registration.component';
import { MERCHANT_REQUEST_ROUTES } from './merchant-request/merchant-request.route';
import { MerchantSettlementComponent } from './merchant-settlement/merchant-settlement.component';
import { PgwFormComponent } from './payment-gateway/pgw-form/pgw-form.component';
import { PgwListComponent } from './payment-gateway/pgw-list/pgw-list.component';
import { PendingMerchantComponent } from './pending-merchant/pending-merchant.component';

const routes: Routes | any = [
  ...MERCHANT_REQUEST_ROUTES,
  ...MERCHANT_REGISTERED_ROUTES,
  {
    path: 'details/:mobile',
    component: MerchantDetailsComponent,
  },
  {
    path: 'charge-config/:mobile',
    component: MerchantChargeConfigComponent,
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
    data: {
      breadcrumb: 'Profile Update Request',
      breadcrumbParent: 'Developer Settings',
    },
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
    data: { breadcrumb: 'Merchant Onboarding' },
  },
  {
    path: 'edit/:mobile',
    component: MerchantRegistrationComponent,
  },
  {
    path: 'pending',
    component: PendingMerchantComponent,
    data: { breadcrumb: 'Pending Merchants' },
  },
  {
    path: 'all',
    component: AllMerchantComponent,
    data: { breadcrumb: 'All Merchant' },
  },
  // {
  //   path: 'approved',
  //   component: ApprovedMerchantComponent,
  // },
  // {
  //   path: 'bangla-qr',
  //   component: BulkQrListComponent,
  // },
  {
    path: 'payment-gateway',
    children: [
      {
        path: '',
        component: PgwListComponent,
        data: { breadcrumb: 'E-com Gateway' },
      },
      {
        path: 'create',
        component: PgwFormComponent,
      },
      {
        path: 'edit/:merchantWalletNo',
        component: PgwFormComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MerchantRoutingModule {}
