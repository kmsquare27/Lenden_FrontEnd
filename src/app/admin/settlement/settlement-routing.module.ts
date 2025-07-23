import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SettlementMerchantListComponent } from './merchant/settlement-merchant-list/settlement-merchant-list.component';
import { SettlementAggregatorListComponent } from './aggregator/settlement-aggregator-list/settlement-aggregator-list.component';
// import { RefundableComponent } from './refundable/refundable.component';
import { PendingSettlementComponent } from './pending-settlement/pending-settlement.component';
import { DisputeTransactionComponent } from './dispute-transaction/dispute-transaction.component';

const routes: Routes = [
  {
    path: 'merchant',
    component: SettlementMerchantListComponent,
  },
  {
    path: 'merchant/:settlementApprovedStatus',
    component: SettlementMerchantListComponent,
  },
  {
    path: 'aggregator',
    component: SettlementAggregatorListComponent,
  },
  {
    path: 'refundable',
    component: DisputeTransactionComponent,
  },
  { path: 'pendingSettlement', component: PendingSettlementComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SettlementRoutingModule {}
