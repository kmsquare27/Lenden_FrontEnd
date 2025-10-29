import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BulkBanglaQrCodeRoutingModule } from './bulk-bangla-qr-code-routing.module';
import { UIComponentModule } from '../../../uicomponent/uicomponent.module';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';
import { BulkQrListComponent } from './bulk-qr-list/bulk-qr-list.component';

@NgModule({
  declarations: [BulkQrListComponent],
  imports: [
    CommonModule,
    BulkBanglaQrCodeRoutingModule,
    UIComponentModule,
    DynamicDialogModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
  ],
})
export class BulkBanglaQrCodeModule {}
