import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenerateQrRoutingModule } from './generate-qr-routing.module';
import { UIComponentModule } from '../../../uicomponent/uicomponent.module';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';
import { GenerateQrListComponent } from './generate-qr-list/generate-qr-list.component';

@NgModule({
  declarations: [GenerateQrListComponent],
  imports: [
    CommonModule,
    GenerateQrRoutingModule,
    UIComponentModule,
    DynamicDialogModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
  ],
})
export class GenerateQrModule {}
