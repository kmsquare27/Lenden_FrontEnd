import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SettlementAggregatorListComponent } from './aggregator/settlement-aggregator-list/settlement-aggregator-list.component';
import { DisputeDetailsComponent } from './dispute-details/dispute-details.component';
import { DisputeTransactionComponent } from './dispute-transaction/dispute-transaction.component';
import { SettlementMerchantListComponent } from './merchant/settlement-merchant-list/settlement-merchant-list.component';
// import { RefundableComponent } from './refundable/refundable.component';
import { PendingSettlementComponent } from './pending-settlement/pending-settlement.component';

const routes: Routes = [
  {
    path: 'merchant',
    component: SettlementMerchantListComponent,
    data: {
      breadcrumb: 'Merchant Settlement',
      breadcrumbParent: 'Transaction Configuration',
    },
  },
  {
    path: 'merchant/:settlementApprovedStatus',
    component: SettlementMerchantListComponent,
    data: {
      breadcrumb: 'Settlement',
      breadcrumbParent: 'Developer Settings',
    },
  },
  {
    path: 'aggregator',
    component: SettlementAggregatorListComponent,
    data: {
      breadcrumb: 'Aggregator Settlement',
      breadcrumbParent: 'Transaction Configuration',
    },
  },
  {
    path: 'refundable',
    component: DisputeTransactionComponent,
    data: {
      breadcrumb: 'Disputes Transactions',
      breadcrumbParent: 'Transaction Configuration',
    },
  },
  {
    path: 'pendingSettlement',
    component: PendingSettlementComponent,
    data: {
      breadcrumb: 'Reverse Transactions',
      breadcrumbParent: 'Transaction Configuration',
    },
  },
  {
    path: 'dispute-details/:id',
    component: DisputeDetailsComponent,
    data: {
      breadcrumb: null,
      breadcrumbParent: 'Transaction Configuration',
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SettlementRoutingModule {}
