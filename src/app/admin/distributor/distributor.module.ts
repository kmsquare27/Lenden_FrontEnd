import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { TableModule } from 'primeng/table';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from '../../shared/shared.module';
import { ImageModule } from 'primeng/image';

// Components
import { AllDistributorComponent } from './all-distributor/all-distributor.component';
import { CreateEMoneyRequestComponent } from './create-e-money-request/create-e-money-request.component';
import { CreatePayoutRequestComponent } from './create-payout-request/create-payout-request.component';
import { DistributorDetailsComponent } from './distributor-details/distributor-details.component';
import { DistributorEmoneyRequestPendingListComponent } from './distributor-emoney-request-pending-list/emoney-pending-request-list.component';
import { DistributorPayoutRequestPendingListComponent } from './distributor-payout-request-pending-list/payout-pending-request-list.component';
import { DistributorRegistrationComponent } from './distributor-registration/distributor-registration.component';
import { DistributorRoutingModule } from './distributor-routing.module';
import { EmoneyAllRequestListComponent } from './emoney-all-request-list/emoney-all-request-list.component';
import { PayoutAllRequestListComponent } from './payout-all-request-list/payout-all-request-list.component';
import { DistributorListBaseComponent } from './shared/distributor-list-base/distributor-list-base.component';
// import { ApprovedDistributorComponent } from './approved-distributor/approved-distributor.component';
import { PendingDistributorComponent } from './pending-distributor/pending-distributor.component';
import { EMoneyDetailsComponent } from './e-money-details/e-money-details.component';
import { PayoutDetailsComponent } from './payout-details/payout-details.component';
import { DistributorEmoneyTableDetailsComponent } from './distributor-emoney-table-details/distributor-emoney-table-details.component';
import { FirstLevelEmoneyListComponent } from './first-level-emoney-list/first-level-emoney-list.component';
import { KeyFilterModule } from 'primeng/keyfilter';

@NgModule({
  declarations: [
    AllDistributorComponent,
    DistributorDetailsComponent,
    CreateEMoneyRequestComponent,
    EmoneyAllRequestListComponent,
    DistributorEmoneyRequestPendingListComponent,
    CreatePayoutRequestComponent,
    PayoutAllRequestListComponent,
    DistributorPayoutRequestPendingListComponent,
    CreatePayoutRequestComponent,
    PayoutAllRequestListComponent,
    DistributorPayoutRequestPendingListComponent,
    DistributorListBaseComponent,
    // ApprovedDistributorComponent,
    PendingDistributorComponent,
    EMoneyDetailsComponent,
    PayoutDetailsComponent,
    DistributorEmoneyTableDetailsComponent,
    FirstLevelEmoneyListComponent,
  ],
  imports: [
    CommonModule,
    DistributorRoutingModule,
    DistributorRegistrationComponent,
    ConfirmDialogModule,
    TableModule,
    UIComponentModule,
    DynamicDialogModule,
    InputTextareaModule,
    DialogModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    ImageModule,
    KeyFilterModule
  ],
  providers: [ConfirmationService, DialogService],
})
export class DistributorModule {}
