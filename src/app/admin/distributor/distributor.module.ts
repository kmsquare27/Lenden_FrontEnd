import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
import { TableModule } from 'primeng/table';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from '../../shared/shared.module';
import { AllDistributorComponent } from './all-distributor/all-distributor.component';
import { ApprovedDistributorComponent } from './approved-distributor/approved-distributor.component';
import { CreateEMoneyRequestComponent } from './create-e-money-request/create-e-money-request.component';
import { DistributorDetailsComponent } from './distributor-details/distributor-details.component';
import { DistributorEmoneyRequestPendingListComponent } from './distributor-emoney-request-pending-list/emoney-pending-request-list.component';
import { DistributorRegistrationComponent } from './distributor-registration/distributor-registration.component';
import { DistributorRoutingModule } from './distributor-routing.module';
import { EmoneyAllRequestListComponent } from './emoney-all-request-list/emoney-all-request-list.component';
import { PendingDistributorComponent } from './pending-distributor/pending-distributor.component';
import { DistributorListBaseComponent } from './shared/distributor-list-base/distributor-list-base.component';

@NgModule({
  declarations: [
    DistributorDetailsComponent,
    CreateEMoneyRequestComponent,
    EmoneyAllRequestListComponent,
    DistributorEmoneyRequestPendingListComponent,
    AllDistributorComponent,
    ApprovedDistributorComponent,
    PendingDistributorComponent,
    DistributorListBaseComponent,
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
  ],
  providers: [ConfirmationService, DialogService],
})
export class DistributorModule {}
