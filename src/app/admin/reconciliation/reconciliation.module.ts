import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReconciliationRoutingModule } from './reconciliation-routing.module';
import { ReconciliationMerchantListComponent } from './merchant/reconciliation-merchant-list/reconciliation-merchant-list.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ReconciliationAggregatorListComponent } from './aggregator/reconciliation-aggregator-list/reconciliation-aggregator-list.component';
import { ReconciliationAggregatorDetailsComponent } from './aggregator/reconciliation-aggregator-details/reconciliation-aggregator-details.component';
import { ReconciliationMerchantDetailsComponent } from './merchant/reconciliation-merchant-details/reconciliation-merchant-details.component';
import { TcsReconciliationComponent } from './tcs-reconciliation/tcs-reconciliation.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { AggregatorTransactionReportComponent } from './aggregator-transaction-report/aggregator-transaction-report.component';
import { AggregatorTransactionReportDetailsComponent } from './aggregator-transaction-report-details/aggregator-transaction-report-details.component';
import { SettlementComponent } from './settlement/settlement.component';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { SettelementCreateComponent } from './settlement/settelement-create/settelement-create.component';
import { SettlementRateCardDetailsComponent } from './settlement/settlement-rate-card-details/settlement-rate-card-details.component';
import { AggregatorTransactionSummaryComponent } from './aggregator-transaction-summary/aggregator-transaction-summary.component';
import { ChartModule } from 'primeng/chart';
import { ClipboardModule } from 'ngx-clipboard';
import { AccordionModule } from 'primeng/accordion';
import { PanelModule } from 'primeng/panel';
import { AggregatorTransactionMismatchComponent } from './aggregator-transaction-mismatch/aggregator-transaction-mismatch.component';
import { AggregatorTransactionMismatchDetailsComponent } from './aggregator-transaction-mismatch-details/aggregator-transaction-mismatch-details.component';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@NgModule({
  declarations: [
    ReconciliationMerchantListComponent,
    ReconciliationAggregatorListComponent,
    ReconciliationAggregatorDetailsComponent,
    ReconciliationMerchantDetailsComponent,
    TcsReconciliationComponent,
    AggregatorTransactionReportComponent,
    AggregatorTransactionReportDetailsComponent,
    AggregatorTransactionSummaryComponent,
    AggregatorTransactionMismatchComponent,
    SettlementComponent,
    SettelementCreateComponent,
    SettlementRateCardDetailsComponent,
    AggregatorTransactionMismatchDetailsComponent,
  ],
  imports: [
    CheckboxModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    AccordionModule,
    PanelModule,
    TagModule,
    UIComponentModule,
    ChartModule,
    ClipboardModule,
    ReconciliationRoutingModule,
    SharedModule,
    DialogModule,
    ConfirmDialogModule
  ],
})
export class ReconciliationModule {}
