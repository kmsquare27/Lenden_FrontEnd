import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PayoutRoutingModule } from './payout-routing.module';
import { PayoutMerchantListComponent } from './merchant/payout-merchant-list/payout-merchant-list.component';
import { PayoutRejectedListComponent } from './rejected/payout-rejected-list/payout-rejected-list.component';
import { PayoutMerchantDetailsComponent } from './merchant/payout-merchant-details/payout-merchant-details.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PayoutAggregatorListComponent } from './aggregator/payout-aggregator-list/payout-aggregator-list.component';
import { PayoutAggregatorDetailsComponent } from './aggregator/payout-aggregator-details/payout-aggregator-details.component';
import { PayoutMerchantReportComponent } from './merchant/payout-merchant-report/payout-merchant-report.component';
import { PayoutPendingListComponent } from './pending/payout-pending-list/payout-pending-list.component';
import { DialogModule } from 'primeng/dialog';
import { SharedModule } from '../../shared/shared.module';
import { CreatePayoutRequestComponent } from './create-payout-request/create-payout-request.component';
import { PayoutAllRequestListComponent } from './payout-all-request-list/payout-all-request-list.component';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { PayoutDetailsComponent } from './payout-details/payout-details.component';
import { PayoutFirstLevelListComponent } from './payout-first-level-list/payout-first-level-list.component';

@NgModule({
  declarations: [
    PayoutMerchantListComponent,
    PayoutRejectedListComponent,
    PayoutMerchantDetailsComponent,
    PayoutAggregatorListComponent,
    PayoutAggregatorDetailsComponent,
    PayoutMerchantReportComponent,
    PayoutPendingListComponent,
    CreatePayoutRequestComponent,
    PayoutAllRequestListComponent,
    PayoutFirstLevelListComponent,
    PayoutDetailsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    InputTextareaModule,
    DialogModule,
    PayoutRoutingModule,
    SharedModule,
    DynamicDialogModule,
  ],
})
export class PayoutModule {}
