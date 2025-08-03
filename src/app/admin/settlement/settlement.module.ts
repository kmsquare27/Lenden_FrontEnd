import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SettlementRoutingModule } from './settlement-routing.module';
import { SettlementAggregatorListComponent } from './aggregator/settlement-aggregator-list/settlement-aggregator-list.component';
import { SettlementMerchantListComponent } from './merchant/settlement-merchant-list/settlement-merchant-list.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';
import { RefundableComponent } from './refundable/refundable.component';
import { PendingSettlementComponent } from './pending-settlement/pending-settlement.component';
import { PaginatorModule } from 'primeng/paginator';
import { DisputeTransactionComponent } from './dispute-transaction/dispute-transaction.component';
import { DisputeDetailsListDialogueComponent } from './dispute-details-list-dialogue/dispute-details-list-dialogue.component';
import { DisputeDetailsComponent } from './dispute-details/dispute-details.component';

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
    UIComponentModule,
    SettlementRoutingModule,
    SharedModule,
    PaginatorModule,
  ],
})
export class SettlementModule {}
