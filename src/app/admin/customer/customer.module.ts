import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { CustomerRoutingModule } from './customer-routing.module';
import { CustomerListComponent } from './customer-list/customer-list.component';
import { CustomerDetailsComponent } from './customer-details/customer-details.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CustomerFilterComponent } from './customer-filter/customer-filter.component';
import { ImageModule } from 'primeng/image';
import { CustomerPinResetComponent } from './customer-pin-reset/customer-pin-reset.component';
import { StepsModule } from 'primeng/steps';
import { CustomerPinResetStepOneComponent } from './customer-pin-reset/customer-pin-reset-step-one/customer-pin-reset-step-one.component';
import { CustomerPinResetStepTwoComponent } from './customer-pin-reset/customer-pin-reset-step-two/customer-pin-reset-step-two.component';
import { CustomerPinResetStepThreeComponent } from './customer-pin-reset/customer-pin-reset-step-three/customer-pin-reset-step-three.component';
import { AccordionModule } from 'primeng/accordion';
import { RatingModule } from 'primeng/rating';
import { CustomerStatusFormComponent } from './customer-status-form/customer-status-form.component';
import { CustomerFeedbackListComponent } from './customer-feedback-list/customer-feedback-list.component';
import { CustomerActivityLogComponent } from './customer-activity-log/customer-activity-log.component';
import { CustomerFormComponent } from './customer-form/customer-form.component';
import { CustomerOnboardComponent } from './customer-onboard/customer-onboard.component';
import { CustomerOnboardStepOneComponent } from './customer-onboard/customer-onboard-step-one/customer-onboard-step-one.component';
import { CustomerOnboardStepTwoComponent } from './customer-onboard/customer-onboard-step-two/customer-onboard-step-two.component';
import { CustomerOnboardStepThreeComponent } from './customer-onboard/customer-onboard-step-three/customer-onboard-step-three.component';
import { CustomerOnboardStepFourComponent } from './customer-onboard/customer-onboard-step-four/customer-onboard-step-four.component';
import { DialogModule } from 'primeng/dialog';
import { CustomerRegistrationComponent } from './customer-registration/customer-registration.component';
import { CustomerPendingListComponent } from './customer-pending-list/customer-pending-list.component';
import { ConfirmationService } from 'primeng/api';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
@NgModule({
  declarations: [
    CustomerListComponent,
    CustomerDetailsComponent,
    CustomerFilterComponent,
    CustomerPinResetComponent,
    CustomerPinResetStepOneComponent,
    CustomerPinResetStepTwoComponent,
    CustomerPinResetStepThreeComponent,
    CustomerStatusFormComponent,
    CustomerFeedbackListComponent,
    CustomerActivityLogComponent,
    CustomerFormComponent,
    CustomerOnboardComponent,
    CustomerOnboardStepOneComponent,
    CustomerOnboardStepTwoComponent,
    CustomerOnboardStepThreeComponent,
    CustomerOnboardStepFourComponent,
    CustomerPendingListComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    UIComponentModule,
    ImageModule,
    StepsModule,
    AccordionModule,
    RatingModule,
    CustomerRoutingModule,
    DialogModule,
    CustomerRegistrationComponent,
    ConfirmDialogModule,
    TableModule,
    InputTextareaModule,
    DynamicDialogModule,
  ],
  providers: [ConfirmationService, DialogService],
})
export class CustomerModule {}
