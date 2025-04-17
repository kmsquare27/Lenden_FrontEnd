import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { OnboardingComponent } from './onboarding/onboarding.component';
import { PRARoutingModule } from './pra-routing.module';

import { NgClass, NgFor, NgIf } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { FileUploadModule } from 'primeng/fileupload';
import { ImageModule } from 'primeng/image';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { AllPraComponent } from './all-pra/all-pra.component';
// import { ApprovedListComponent } from './approved-list/approved-list.component';
// import { PendingListComponent } from './pending-list/pending-list.component';
import { PraListBaseComponent } from './shared/pra-list-base/pra-list-base.component';

@NgModule({
  declarations: [
    OnboardingComponent,
    AllPraComponent,
    PraListBaseComponent,
    // PendingListComponent,
    // ApprovedListComponent,
  ],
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
