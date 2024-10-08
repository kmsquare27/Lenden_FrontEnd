import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SettlementRoutingModule } from './settlement-routing.module';
import { SettlementAggregatorListComponent } from './aggregator/settlement-aggregator-list/settlement-aggregator-list.component';
import { SettlementMerchantListComponent } from './merchant/settlement-merchant-list/settlement-merchant-list.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    SettlementMerchantListComponent,
    SettlementAggregatorListComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    SettlementRoutingModule,
    SharedModule,
  ],
})
export class SettlementModule {}
