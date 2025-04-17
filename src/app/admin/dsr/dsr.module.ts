import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { TableModule } from 'primeng/table';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { AllDsrListComponent } from './all-dsr-list/all-dsr-list.component';
import { DsrDetailsComponent } from './dsr-details/dsr-details.component';
import { DSRRegistrationComponent } from './dsr-registration/dsr-registration.component';
import { DsrRoutingModule } from './dsr-routing.module';
// import { PendingDsrListComponent } from './pending-dsr-list/pending-dsr-list.component';
import { DsrListBaseComponent } from './shared/dsr-list-base/dsr-list-base.component';
// import { ApprovedDsrListComponent } from './approved-dsr-list/approved-dsr-list.component';

@NgModule({
  declarations: [
    DsrDetailsComponent,
    DsrListBaseComponent,
    AllDsrListComponent,
    // PendingDsrListComponent,
    // ApprovedDsrListComponent,
  ],
  imports: [
    CommonModule,
    DsrRoutingModule,
    DSRRegistrationComponent,
    TableModule,
    UIComponentModule,
    ConfirmDialogModule,
    DynamicDialogModule,
    InputTextareaModule,
    DialogModule,
    FormsModule,
  ],
  providers: [ConfirmationService, DialogService],
})
export class DsrModule {}
