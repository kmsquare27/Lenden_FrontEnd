import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { DistributorListComponent } from './distributor-list/distributor-list.component';
import { DistributorRegistrationComponent } from './distributor-registration/distributor-registration.component';
import { DistributorRoutingModule } from './distributor-routing.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { CreateEMoneyRequestComponent } from './create-e-money-request/create-e-money-request.component';
import { ReactiveFormsModule } from '@angular/forms';
import { EmoneyAllRequestListComponent } from './emoney-all-request-list/emoney-all-request-list.component';
import {
  DistributorEmoneyRequestPendingListComponent
} from "./distributor-emoney-request-pending-list/emoney-pending-request-list.component";
import {SharedModule} from "../../shared/shared.module";

@NgModule({
  declarations: [DistributorListComponent, CreateEMoneyRequestComponent, EmoneyAllRequestListComponent, DistributorEmoneyRequestPendingListComponent],
  imports: [
    CommonModule,
    DistributorRoutingModule,
    DistributorRegistrationComponent,
    ConfirmDialogModule,
    TableModule,
    UIComponentModule,
    ReactiveFormsModule,
    SharedModule,
  ],
  providers: [ConfirmationService],
})
export class DistributorModule {}
