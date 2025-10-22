import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReconciliationMerchantListComponent } from './merchant/reconciliation-merchant-list/reconciliation-merchant-list.component';
import { ReconciliationAggregatorListComponent } from './aggregator/reconciliation-aggregator-list/reconciliation-aggregator-list.component';
import { ReconciliationMerchantDetailsComponent } from './merchant/reconciliation-merchant-details/reconciliation-merchant-details.component';
import { ReconciliationAggregatorDetailsComponent } from './aggregator/reconciliation-aggregator-details/reconciliation-aggregator-details.component';
import { TcsReconciliationComponent } from './tcs-reconciliation/tcs-reconciliation.component';
import { AggregatorTransactionReportComponent } from './aggregator-transaction-report/aggregator-transaction-report.component';
import { SettlementComponent } from './settlement/settlement.component';
import { SettelementCreateComponent } from './settlement/settelement-create/settelement-create.component';
import { AggregatorTransactionSummaryComponent } from './aggregator-transaction-summary/aggregator-transaction-summary.component';
import { AggregatorTransactionMismatchComponent } from './aggregator-transaction-mismatch/aggregator-transaction-mismatch.component';

const routes: Routes = [
  {
    path: 'tcs',
    component: TcsReconciliationComponent,
  },
  {
    path: 'merchant',
    component: ReconciliationMerchantListComponent,
  },
  {
    path: 'aggregator',
    component: ReconciliationAggregatorListComponent,
  },
  {
    path: 'merchant/details/:id',
    component: ReconciliationMerchantDetailsComponent,
  },
  {
    path: 'aggregator/details/:id',
    component: ReconciliationAggregatorDetailsComponent,
  },
  {
    path: 'aggregator-transaction',
    component: AggregatorTransactionReportComponent,
    data: { breadcrumb: 'Aggregator Transaction' },
  },
  {
    path: 'aggregator-transaction-summary',
    component: AggregatorTransactionSummaryComponent,
  },
  {
    path: 'aggregator-transaction-mismatch',
    component: AggregatorTransactionMismatchComponent,
  },
  {
    path: 'settlement',
    component: SettlementComponent,
    data: { breadcrumb: 'Settlement' },
  },
  {
    path: 'settlement/create',
    component: SettelementCreateComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReconciliationRoutingModule {}
