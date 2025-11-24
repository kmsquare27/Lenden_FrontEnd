import { CommonModule, DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ConfirmationDialogService } from 'src/app/shared/services/confirmation-dialog.service';
import { DynamicDialogService } from 'src/app/shared/services/dynamic-dialog.service';

import { MakerCheckerApprovedListComponent } from './maker-checker-approved-list/maker-checker-approved-list.component';
import { MakerCheckerRejectListComponent } from './maker-checker-reject-list/maker-checker-reject-list.component';
import { MakerCheckerRequestDetailsComponent } from './maker-checker-request-details/maker-checker-request-details.component';
import { MakerCheckerRequestListComponent } from './maker-checker-request-list/maker-checker-request-list.component';
import { MakerCheckerRequestRoutingModule } from './maker-checker-request-routing.module';
import { RemarksDetailsComponent } from './remarks-details/remarks-details.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [
    MakerCheckerRequestListComponent,
    MakerCheckerRequestDetailsComponent,
    MakerCheckerRejectListComponent,
    MakerCheckerApprovedListComponent,
    RemarksDetailsComponent,
  ],
  imports: [CommonModule, ReactiveFormsModule, FormsModule, MakerCheckerRequestRoutingModule, SharedModule],
  providers: [
    ConfirmationDialogService,
    DatePipe,
    DialogService,
    DynamicDialogRef,
    DynamicDialogService,
    TempRequestService,
  ],
})
export class MakerCheckerRequestModule {}
