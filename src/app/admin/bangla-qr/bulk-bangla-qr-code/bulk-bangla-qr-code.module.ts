import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// import { BulkBanglaQrCodeFormComponent } from './bulk-bangla-qr-code-form/bulk-bangla-qr-code-form.component';
// import { BulkBanglaQrCodeListComponent } from './bulk-bangla-qr-code-list/bulk-bangla-qr-code-list.component';
import { BulkBanglaQrCodeRoutingModule } from './bulk-bangla-qr-code-routing.module';
import { BulkQrListComponent } from './bulk-qr-list/bulk-qr-list.component';
import { SharedModule } from '../../../shared/shared.module';

@NgModule({
  declarations: [BulkQrListComponent],
  imports: [CommonModule, BulkBanglaQrCodeRoutingModule, ReactiveFormsModule, FormsModule, SharedModule],
})
export class BulkBanglaQrCodeModule {}
