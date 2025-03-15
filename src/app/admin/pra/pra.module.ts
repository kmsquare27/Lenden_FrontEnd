import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PRARoutingModule } from './pra-routing.module';
import { OnboardingComponent } from './onboarding/onboarding.component';

import { ReactiveFormsModule } from '@angular/forms';
import { NgIf, NgClass, NgFor } from '@angular/common';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FileUpload, FileUploadModule } from 'primeng/fileupload';
import { ImageModule } from 'primeng/image';
import { AllPraComponent } from './all-pra/all-pra.component';
import { PraListBaseComponent } from './shared/pra-list-base/pra-list-base.component';
import { saveAs } from 'file-saver';
import { Overlay } from 'primeng/overlay';
import { DialogModule } from 'primeng/dialog';
import { DialogService } from 'primeng/dynamicdialog';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { PendingListComponent } from './pending-list/pending-list.component';
import { ApprovedListComponent } from './approved-list/approved-list.component';

@NgModule({
  declarations: [OnboardingComponent, AllPraComponent, PraListBaseComponent, PendingListComponent, ApprovedListComponent],
  imports: [
    CommonModule,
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
  ],
})
export class PRAModule {}
