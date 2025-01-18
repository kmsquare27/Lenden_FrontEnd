import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { DsrListComponent } from './dsr-list/dsr-list.component';
import { DSRRegistrationComponent } from './dsr-registration/dsr-registration.component';
import { DsrRoutingModule } from './dsr-routing.module';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
import { DsrDetailsComponent } from './dsr-details/dsr-details.component';
@NgModule({
  declarations: [DsrListComponent, DsrDetailsComponent],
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
