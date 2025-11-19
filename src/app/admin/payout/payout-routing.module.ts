import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PayoutMerchantListComponent } from './merchant/payout-merchant-list/payout-merchant-list.component';
import { PayoutMerchantDetailsComponent } from './merchant/payout-merchant-details/payout-merchant-details.component';
import { PayoutAggregatorListComponent } from './aggregator/payout-aggregator-list/payout-aggregator-list.component';
import { PayoutAggregatorDetailsComponent } from './aggregator/payout-aggregator-details/payout-aggregator-details.component';
import { PayoutMerchantReportComponent } from './merchant/payout-merchant-report/payout-merchant-report.component';
import { PayoutRejectedListComponent } from './rejected/payout-rejected-list/payout-rejected-list.component';
import { PayoutPendingListComponent } from './pending/payout-pending-list/payout-pending-list.component';
import { CreatePayoutRequestComponent } from './create-payout-request/create-payout-request.component';
import { PayoutAllRequestListComponent } from './payout-all-request-list/payout-all-request-list.component';
import { PayoutDetailsComponent } from './payout-details/payout-details.component';
import { PayoutFirstLevelListComponent } from './payout-first-level-list/payout-first-level-list.component';
import { UserType } from '../transaction/settlement-configuration/settlement-configuration.model';

const routes: Routes = [
  {
    path: 'merchant',
    component: PayoutMerchantListComponent,
  },
  {
    path: 'merchant/report',
    component: PayoutMerchantReportComponent,
  },
  {
    path: 'merchant/details/:id',
    component: PayoutMerchantDetailsComponent,
  },
  {
    path: 'aggregator',
    component: PayoutAggregatorListComponent,
  },
  {
    path: 'aggregator/details/:id',
    component: PayoutAggregatorDetailsComponent,
  },
  {
    path: 'rejected',
    component: PayoutRejectedListComponent,
  },
  {
    path: 'pending',
    component: PayoutPendingListComponent,
    data: { breadcrumb: 'Pending Merchant Refund Request' },
  },
  {
    path: 'create-merchant-payout-request',
    component: CreatePayoutRequestComponent,
    data: { breadcrumb: 'Create Merchant Refund' },
  },
  {
    path: 'merchant-all-payout-request',
    component: PayoutAllRequestListComponent,
    data: { breadcrumb: 'Merchant All Refund Request' },
  },
  {
    path: 'merchant-payout-level-1-pending',
    component: PayoutFirstLevelListComponent,
    data: { breadcrumb: 'Merchant L-1 Pending Refunds', userType: UserType.Merchant },
  },
  {
    path: 'distributor-payout-level-1-pending',
    component: PayoutFirstLevelListComponent,
    data: { breadcrumb: 'Distributor L-1 Pending Refunds', userType: UserType.Distributor },
  },
  {
    path: 'details',
    component: PayoutDetailsComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PayoutRoutingModule {}
