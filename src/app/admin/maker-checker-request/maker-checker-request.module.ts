import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import { MakerCheckerRequestRoutingModule } from './maker-checker-request-routing.module';
import { MakerCheckerRequestListComponent } from './maker-checker-request-list/maker-checker-request-list.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { MakerCheckerRequestDetailsComponent } from './maker-checker-request-details/maker-checker-request-details.component';
import { MakerCheckerRejectListComponent } from './maker-checker-reject-list/maker-checker-reject-list.component';
import { MakerCheckerApprovedListComponent } from './maker-checker-approved-list/maker-checker-approved-list.component';
import { RemarksDetailsComponent } from './remarks-details/remarks-details.component';
import { DynamicDialogService } from 'src/app/shared/services/dynamic-dialog.service';
import { SharedModule } from "../../shared/shared.module";
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';

@NgModule({
    declarations: [
        MakerCheckerRequestListComponent,
        MakerCheckerRequestDetailsComponent,
        MakerCheckerRejectListComponent,
        MakerCheckerApprovedListComponent,
        RemarksDetailsComponent
    ],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        MakerCheckerRequestRoutingModule,
        SharedModule
    ],
    providers: [ConfirmationService, DialogService, DynamicDialogService, DynamicDialogRef, TempRequestService, DatePipe],
})
export class MakerCheckerRequestModule { }
