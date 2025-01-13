import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextareaModule } from 'primeng/inputtextarea';

import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
import { TableModule } from 'primeng/table';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { DistributorListComponent } from './distributor-list/distributor-list.component';
import { DistributorRegistrationComponent } from './distributor-registration/distributor-registration.component';
import { DistributorRoutingModule } from './distributor-routing.module';
import { DistributorDetailsComponent } from './distributor-details/distributor-details.component';

@NgModule({
  declarations: [DistributorListComponent, DistributorDetailsComponent],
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
  ],
  providers: [ConfirmationService, DialogService],
})
export class DistributorModule {}
