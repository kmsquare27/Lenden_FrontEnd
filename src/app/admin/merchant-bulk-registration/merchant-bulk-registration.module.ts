import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

import { MerchantBulkRegistrationRoutingModule } from './merchant-bulk-registration-routing.module';
import { BulkRegistrationComponent } from './bulk-registration/bulk-registration.component';
import { BulkRegistrationDetailsComponent } from './bulk-registration-details/bulk-registration-details.component';
import { BulkRegistrationEkycDetailsComponent } from './bulk-registration-ekyc-details/bulk-registration-ekyc-details.component';
import { BulkRegistrationPendingActionComponent } from './bulk-registration-pending-action/bulk-registration-pending-action.component';
import { BulkRegistrationPendingActionDetailsComponent } from './bulk-registration-pending-action-details/bulk-registration-pending-action-details.component';
import { BulkApprovedActionsComponent } from './bulk-approved-actions/bulk-approved-actions.component';
import { BulkRejectedActionsComponent } from './bulk-rejected-actions/bulk-rejected-actions.component';
import { BulkRejectedActionsDetailsComponent } from './bulk-rejected-actions-details/bulk-rejected-actions-details.component';
import { BulkApprovedActionsDetailsComponent } from './bulk-approved-actions-details/bulk-approved-actions-details.component';
import { BulkRegistrationDocumentComponent } from './bulk-registration-document/bulk-registration-document.component';
import { BulkRegistrationDocumentDetailsComponent } from './bulk-registration-document-details/bulk-registration-document-details.component';
import { BulkRegustrationEditFormComponent } from './bulk-regustration-edit-form/bulk-regustration-edit-form.component';


@NgModule({
  declarations: [
    BulkRegistrationComponent,
    BulkRegistrationDetailsComponent,
    BulkRegistrationEkycDetailsComponent,
    BulkRegistrationPendingActionComponent,
    BulkRegistrationPendingActionDetailsComponent,
    BulkApprovedActionsComponent,
    BulkRejectedActionsComponent,
    BulkRejectedActionsDetailsComponent,
    BulkApprovedActionsDetailsComponent,
    BulkRegistrationDocumentComponent,
    BulkRegistrationDocumentDetailsComponent,
    BulkRegustrationEditFormComponent,
  ],
  imports: [
    CommonModule,
    MerchantBulkRegistrationRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
    UIComponentModule
  ],
  providers: [DatePipe]
})
export class MerchantBulkRegistrationModule { }
