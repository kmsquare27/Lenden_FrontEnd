import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { DistributorListComponent } from './distributor-list/distributor-list.component';
import { DistributorRegistrationComponent } from './distributor-registration/distributor-registration.component';
import { DistributorRoutingModule } from './distributor-routing.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

@NgModule({
  declarations: [DistributorListComponent],
  imports: [
    CommonModule,
    DistributorRoutingModule,
    DistributorRegistrationComponent,
    ConfirmDialogModule,
    TableModule,
    UIComponentModule,
  ],
  providers: [ConfirmationService],
})
export class DistributorModule {}
