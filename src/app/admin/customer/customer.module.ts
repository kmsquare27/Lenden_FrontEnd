import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AccordionModule } from 'primeng/accordion';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { ImageModule } from 'primeng/image';
import { RatingModule } from 'primeng/rating';
import { StepsModule } from 'primeng/steps';
import { TableModule } from 'primeng/table';
import { SharedModule } from 'src/app/shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { CustomerActivityLogComponent } from './customer-activity-log/customer-activity-log.component';
import { CustomerDetailsComponent } from './customer-details/customer-details.component';
import { CustomerFeedbackListComponent } from './customer-feedback-list/customer-feedback-list.component';
import { CustomerFilterComponent } from './customer-filter/customer-filter.component';
import { CustomerFormComponent } from './customer-form/customer-form.component';
import { CustomerListComponent } from './customer-list/customer-list.component';
import { CustomerOnboardStepFourComponent } from './customer-onboard/customer-onboard-step-four/customer-onboard-step-four.component';
import { CustomerOnboardStepOneComponent } from './customer-onboard/customer-onboard-step-one/customer-onboard-step-one.component';
import { CustomerOnboardStepThreeComponent } from './customer-onboard/customer-onboard-step-three/customer-onboard-step-three.component';
import { CustomerOnboardStepTwoComponent } from './customer-onboard/customer-onboard-step-two/customer-onboard-step-two.component';
import { CustomerOnboardComponent } from './customer-onboard/customer-onboard.component';
import { CustomerPinResetStepOneComponent } from './customer-pin-reset/customer-pin-reset-step-one/customer-pin-reset-step-one.component';
import { CustomerPinResetStepThreeComponent } from './customer-pin-reset/customer-pin-reset-step-three/customer-pin-reset-step-three.component';
import { CustomerPinResetStepTwoComponent } from './customer-pin-reset/customer-pin-reset-step-two/customer-pin-reset-step-two.component';
import { CustomerPinResetComponent } from './customer-pin-reset/customer-pin-reset.component';
import { CustomerRegistrationComponent } from './customer-registration/customer-registration.component';
import { CustomerRoutingModule } from './customer-routing.module';
import { CustomerStatusFormComponent } from './customer-status-form/customer-status-form.component';
// import { CustomerPendingListComponent } from './customer-pending-list/customer-pending-list.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { CustomerListBaseComponent } from './shared/customer-list-base/customer-list-base.component';
import { AllCustomerComponent } from './all-customer/all-customer.component';
// import { ApprovedCustomerComponent } from './approved-customer/approved-customer.component';
// import { PendingCustomerComponent } from './pending-customer/pending-customer.component';
import { FileUploadModule } from 'primeng/fileupload';
import { CustomerDetailsComponent as CustomerAccessDetailsComponent } from './customer-access-details/customer-details.component';
@NgModule({
  declarations: [
    CustomerListComponent,
    CustomerDetailsComponent,
    CustomerAccessDetailsComponent,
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
    CustomerListBaseComponent,
    AllCustomerComponent,
      // ApprovedCustomerComponent,
      // PendingCustomerComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    UIComponentModule,
    ImageModule,
    FileUploadModule,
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
