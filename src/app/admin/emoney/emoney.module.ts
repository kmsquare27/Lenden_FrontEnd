import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmoneyRoutingModule } from './emoney-routing.module';
import { EmoneyRequestListComponent } from './emoney-first-level-request-list/emoney-request-list.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { ImageModule } from 'primeng/image';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { EmoneyRequestPendingListComponent } from './emoney-request-pending-list/emoney-request-pending-list.component';
import { EmoneyRequestAllListComponent } from './emoney-request-all-list/emoney-request-all-list.component';
import { EmoneyFormComponent } from './emoney-form/emoney-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FileUploadModule } from 'primeng/fileupload';
import { EmoneyUploadedDocumentDetailsComponent } from './emoney-uploaded-document-details/emoney-uploaded-document-details.component';
import { DialogModule } from 'primeng/dialog';
import { ConfirmationService } from 'primeng/api';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
import { InputTextareaModule } from 'primeng/inputtextarea';

@NgModule({
  declarations: [
    EmoneyRequestListComponent,
    EmoneyRequestPendingListComponent,
    EmoneyRequestAllListComponent,
    EmoneyFormComponent,
    EmoneyUploadedDocumentDetailsComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    SharedModule,
    ImageModule,
    EmoneyRoutingModule,
    FileUploadModule,
    DialogModule,
    DynamicDialogModule,
    InputTextareaModule,
  ],
  providers: [ConfirmationService, DialogService],
})
export class EmoneyModule {}
