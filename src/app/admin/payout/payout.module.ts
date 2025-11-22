import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';

import { PayoutAggregatorDetailsComponent } from './aggregator/payout-aggregator-details/payout-aggregator-details.component';
import { PayoutAggregatorListComponent } from './aggregator/payout-aggregator-list/payout-aggregator-list.component';
import { CreatePayoutRequestComponent } from './create-payout-request/create-payout-request.component';
import { PayoutMerchantDetailsComponent } from './merchant/payout-merchant-details/payout-merchant-details.component';
import { PayoutMerchantListComponent } from './merchant/payout-merchant-list/payout-merchant-list.component';
import { PayoutMerchantReportComponent } from './merchant/payout-merchant-report/payout-merchant-report.component';
import { PayoutAllRequestListComponent } from './payout-all-request-list/payout-all-request-list.component';
import { PayoutDetailsComponent } from './payout-details/payout-details.component';
import { PayoutFirstLevelListComponent } from './payout-first-level-list/payout-first-level-list.component';
import { PayoutRoutingModule } from './payout-routing.module';
import { PayoutPendingListComponent } from './pending/payout-pending-list/payout-pending-list.component';
import { PayoutRejectedListComponent } from './rejected/payout-rejected-list/payout-rejected-list.component';
import { SharedModule } from '../../shared/shared.module';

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
    PayoutDetailsComponent,
  ],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, DialogModule, PayoutRoutingModule, SharedModule],
})
export class PayoutModule {}
