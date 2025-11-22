import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { Button } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { DialogService } from 'primeng/dynamicdialog';
import { TableModule } from 'primeng/table';
import { TextareaModule } from 'primeng/textarea';
import { SharedModule } from 'src/app/shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

import { AllDsrListComponent } from './all-dsr-list/all-dsr-list.component';
import { ApprovedDsrListComponent } from './approved-dsr-list/approved-dsr-list.component';
import { DsrDetailsComponent } from './dsr-details/dsr-details.component';
import { DSRRegistrationComponent } from './dsr-registration/dsr-registration.component';
import { DsrRoutingModule } from './dsr-routing.module';
import { PendingDsrListComponent } from './pending-dsr-list/pending-dsr-list.component';
import { DsrListBaseComponent } from './shared/dsr-list-base/dsr-list-base.component';

@NgModule({
  declarations: [
    DSRRegistrationComponent,
    DsrDetailsComponent,
    DsrListBaseComponent,
    AllDsrListComponent,
    PendingDsrListComponent,
    ApprovedDsrListComponent,
  ],
  imports: [
    Button,
    CommonModule,
    DsrRoutingModule,
    TableModule,
    UIComponentModule,
    SharedModule,
    ConfirmDialogModule,
    TextareaModule,
    DialogModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  providers: [ConfirmationService, DialogService],
})
export class DsrModule {}
