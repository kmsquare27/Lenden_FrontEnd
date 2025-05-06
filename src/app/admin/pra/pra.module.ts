import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { OnboardingComponent } from './onboarding/onboarding.component';
import { PRARoutingModule } from './pra-routing.module';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { FileUploadModule } from 'primeng/fileupload';;
import { InputTextareaModule } from 'primeng/inputtextarea';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { AllPraComponent } from './all-pra/all-pra.component';
// import { ApprovedListComponent } from './approved-list/approved-list.component';
import { PendingListComponent } from './pending-list/pending-list.component';
import { PraListBaseComponent } from './shared/pra-list-base/pra-list-base.component';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
import { SharedModule } from '../../shared/shared.module';
import { TableModule } from 'primeng/table'
import { ImageModule } from 'primeng/image';

@NgModule({
  declarations: [
    AllPraComponent,
    PraListBaseComponent,
    PendingListComponent,
    // ApprovedListComponent,
  ],
  imports: [
    CommonModule,
    ConfirmDialogModule,
    PRARoutingModule,
    ReactiveFormsModule,
    NgIf,
    NgClass,
    NgFor,
    UIComponentModule,
    FileUploadModule,
    ImageModule,
    DialogModule,
    InputTextareaModule,
    DynamicDialogModule,
    OnboardingComponent,
    TableModule,
    FormsModule,
    SharedModule,
  ],
   providers: [ConfirmationService, DialogService],
})
export class PRAModule {}
