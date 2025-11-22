import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorModule } from 'primeng/paginator';
import { ConfirmationDialogService } from 'src/app/shared/services/confirmation-dialog.service';
import { SharedModule } from 'src/app/shared/shared.module';

import { SettlementAggregatorListComponent } from './aggregator/settlement-aggregator-list/settlement-aggregator-list.component';
import { DisputeDetailsComponent } from './dispute-details/dispute-details.component';
import { DisputeDetailsListDialogueComponent } from './dispute-details-list-dialogue/dispute-details-list-dialogue.component';
import { DisputeTransactionComponent } from './dispute-transaction/dispute-transaction.component';
import { SettlementMerchantListComponent } from './merchant/settlement-merchant-list/settlement-merchant-list.component';
import { PendingSettlementComponent } from './pending-settlement/pending-settlement.component';
import { RefundableComponent } from './refundable/refundable.component';
import { SettlementRoutingModule } from './settlement-routing.module';

@NgModule({
  declarations: [
    SettlementMerchantListComponent,
    SettlementAggregatorListComponent,
    RefundableComponent,
    PendingSettlementComponent,
    DisputeTransactionComponent,
    DisputeDetailsListDialogueComponent,
    DisputeDetailsComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SettlementRoutingModule,
    SharedModule,
    PaginatorModule,
    ConfirmDialogModule,
  ],
  providers: [ConfirmationDialogService, DialogService],
})
export class SettlementModule {}
