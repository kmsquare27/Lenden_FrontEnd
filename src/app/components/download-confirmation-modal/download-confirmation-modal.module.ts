import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { DownloadConfirmationModalComponent } from './download-confirmation-modal.component';

@NgModule({
  declarations: [DownloadConfirmationModalComponent],
  imports: [
    CommonModule,
    DialogModule,
    ButtonModule
  ],
  exports: [DownloadConfirmationModalComponent]
})
export class DownloadConfirmationModalModule { }
