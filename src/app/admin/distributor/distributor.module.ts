import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { DialogService } from 'primeng/dynamicdialog';
import { ImageModule } from 'primeng/image';
import { KeyFilterModule } from 'primeng/keyfilter';
import { TableModule } from 'primeng/table';
import { TextareaModule } from 'primeng/textarea';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

import { AllDistributorComponent } from './all-distributor/all-distributor.component';
import { CreateEMoneyRequestComponent } from './create-e-money-request/create-e-money-request.component';
import { CreatePayoutRequestComponent } from './create-payout-request/create-payout-request.component';
import { DistributorDetailsComponent } from './distributor-details/distributor-details.component';
import { DistributorEmoneyRequestPendingListComponent } from './distributor-emoney-request-pending-list/emoney-pending-request-list.component';
import { DistributorEmoneyTableDetailsComponent } from './distributor-emoney-table-details/distributor-emoney-table-details.component';
import { DistributorPayoutRequestPendingListComponent } from './distributor-payout-request-pending-list/payout-pending-request-list.component';
import { DistributorRegistrationComponent } from './distributor-registration/distributor-registration.component';
import { DistributorRoutingModule } from './distributor-routing.module';
import { EMoneyDetailsComponent } from './e-money-details/e-money-details.component';
import { EmoneyAllRequestListComponent } from './emoney-all-request-list/emoney-all-request-list.component';
import { FirstLevelEmoneyListComponent } from './first-level-emoney-list/first-level-emoney-list.component';
import { PayoutAllRequestListComponent } from './payout-all-request-list/payout-all-request-list.component';
import { PayoutDetailsComponent } from './payout-details/payout-details.component';
import { PendingDistributorComponent } from './pending-distributor/pending-distributor.component';
import { DistributorListBaseComponent } from './shared/distributor-list-base/distributor-list-base.component';
// import { ApprovedDistributorComponent } from './approved-distributor/approved-distributor.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [
    // ApprovedDistributorComponent,
    AllDistributorComponent,
    CreateEMoneyRequestComponent,
    CreatePayoutRequestComponent,
    CreatePayoutRequestComponent,
    DistributorDetailsComponent,
    DistributorEmoneyRequestPendingListComponent,
    DistributorEmoneyTableDetailsComponent,
    DistributorListBaseComponent,
    DistributorPayoutRequestPendingListComponent,
    DistributorPayoutRequestPendingListComponent,
    DistributorRegistrationComponent,
    EmoneyAllRequestListComponent,
    EMoneyDetailsComponent,
    FirstLevelEmoneyListComponent,
    PayoutAllRequestListComponent,
    PayoutAllRequestListComponent,
    PayoutDetailsComponent,
    PendingDistributorComponent,
  ],
  imports: [
    CommonModule,
    ConfirmDialogModule,
    DialogModule,
    DistributorRoutingModule,
    FormsModule,
    ImageModule,
    KeyFilterModule,
    ReactiveFormsModule,
    SharedModule,
    TableModule,
    TextareaModule,
    UIComponentModule,
  ],
  providers: [ConfirmationService, DialogService],
})
export class DistributorModule {}
