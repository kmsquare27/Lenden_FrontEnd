import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import { MakerCheckerRequestRoutingModule } from './maker-checker-request-routing.module';
import { MakerCheckerRequestListComponent } from './maker-checker-request-list/maker-checker-request-list.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { MakerCheckerRequestDetailsComponent } from './maker-checker-request-details/maker-checker-request-details.component';
import { SharedModule } from "../../shared/shared.module";
import { MakerCheckerRejectListComponent } from './maker-checker-reject-list/maker-checker-reject-list.component';
import { MakerCheckerApprovedListComponent } from './maker-checker-approved-list/maker-checker-approved-list.component';
import { RemarksDetailsComponent } from './remarks-details/remarks-details.component';

@NgModule({
    declarations: [
        MakerCheckerRequestListComponent,
        MakerCheckerRequestDetailsComponent,
        MakerCheckerRejectListComponent,
        MakerCheckerApprovedListComponent,
        RemarksDetailsComponent
    ],
    providers: [ConfirmationService, TempRequestService, DatePipe],
    entryComponents: [
    // MakerCheckerRequestDetailsComponent
    ],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        UIComponentModule,
        DynamicDialogModule,
        MakerCheckerRequestRoutingModule,
        SharedModule
    ]
})
export class MakerCheckerRequestModule { }
