import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DynamicDialogModule } from 'primeng/dynamicdialog';

import { GenerateQrListComponent } from './generate-qr-list/generate-qr-list.component';
import { GenerateQrRoutingModule } from './generate-qr-routing.module';
import { SharedModule } from '../../../shared/shared.module';

@NgModule({
  declarations: [GenerateQrListComponent],
  imports: [CommonModule, GenerateQrRoutingModule, DynamicDialogModule, ReactiveFormsModule, FormsModule, SharedModule],
})
export class GenerateQrModule {}
