import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { FeatureManagementRoutingModule } from './feature-management-routing.module'
import { ConfirmationService } from 'primeng/api';
import { FeatureManagementListComponent } from './feature-management-list/feature-management-list.component';
import { FeatureManagementDetailsComponent } from './feature-management-details/feature-management-details.component';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
import { RadioButtonModule } from 'primeng/radiobutton';
import { InputTextareaModule } from 'primeng/inputtextarea';


@NgModule({
  declarations: [
    FeatureManagementListComponent,
    FeatureManagementDetailsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    UIComponentModule,
    DynamicDialogModule,
    FeatureManagementRoutingModule,
    SharedModule,
    ReactiveFormsModule,
    RadioButtonModule,
    InputTextareaModule
    
  ],
  providers: [ConfirmationService, TempRequestService, DialogService]
})
export class FeatureManagementModule { }
