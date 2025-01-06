import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { DsrListComponent } from './dsr-list/dsr-list.component';
import { DSRRegistrationComponent } from './dsr-registration/dsr-registration.component';
import { DsrRoutingModule } from './dsr-routing.module';

@NgModule({
  declarations: [DsrListComponent],
  imports: [
    CommonModule,
    DsrRoutingModule,
    DSRRegistrationComponent,
    TableModule,
    UIComponentModule,
    ConfirmDialogModule,
  ],
  providers: [ConfirmationService],
})
export class DsrModule {}
