import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AccordionModule } from 'primeng/accordion';
import { ConfirmationService, SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { DialogService } from 'primeng/dynamicdialog';
import { FileUploadModule } from 'primeng/fileupload';
import { ImageModule } from 'primeng/image';
import { InplaceModule } from 'primeng/inplace';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { StepsModule } from 'primeng/steps';
import { SharedModule as CustomSharedModule } from 'src/app/shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
// import { BulkQrListComponent } from '../bangla-qr/bulk-bangla-qr-code/bulk-qr-list/bulk-qr-list.component';
import { AllMerchantComponent } from './all-merchant/all-merchant.component';
// import { ApprovedMerchantComponent } from './approved-merchant/approved-merchant.component';
import { MerchantActivityLogComponent } from './merchant-activity-log/merchant-activity-log.component';
import { MerchantBankPendingApprovalComponent } from './merchant-bank-pending-approval/merchant-bank-pending-approval.component';
import { MerchantDetailsComponent } from './merchant-details/merchant-details.component';
import { MerchantPinResetStepOneComponent } from './merchant-pin-reset/merchant-pin-reset-step-one/merchant-pin-reset-step-one.component';
import { MerchantPinResetStepThreeComponent } from './merchant-pin-reset/merchant-pin-reset-step-three/merchant-pin-reset-step-three.component';
import { MerchantPinResetStepTwoComponent } from './merchant-pin-reset/merchant-pin-reset-step-two/merchant-pin-reset-step-two.component';
import { MerchantPinResetComponent } from './merchant-pin-reset/merchant-pin-reset.component';
import { MerchantProfileMakerCheckerComponent } from './merchant-profile-maker-checker/merchant-profile-maker-checker.component';
import { MerchantRegisteredBankFormComponent } from './merchant-registered/merchant-registered-bank-form/merchant-registered-bank-form.component';
import { MerchantRegisteredDetailsComponent } from './merchant-registered/merchant-registered-details/merchant-registered-details.component';
import { MerchantRegisteredFormComponent } from './merchant-registered/merchant-registered-form/merchant-registered-form.component';
import { MerchantRegisteredListComponent } from './merchant-registered/merchant-registered-list/merchant-registered-list.component';
import { SignatoryHierarchySetComponent } from './merchant-registered/signatory-hierarchy/signatory-hierarchy-add/signatory-hierarcy-set.component';
import { SignatoryHierarchyComponent } from './merchant-registered/signatory-hierarchy/signatory-hierarchy/signatory-hierarchy.component';
import { MerchantRegistrationComponent } from './merchant-registration/merchant-registration.component';
import { MerchantBankAccountFormComponent } from './merchant-request/merchant-bank-account-form/merchant-bank-account-form.component';
import { MerchantFileComponent } from './merchant-request/merchant-file/merchant-file.component';
import { MerchantRequestDetailsComponent } from './merchant-request/merchant-request-details/merchant-request-details.component';
import { MerchantRequestListComponent } from './merchant-request/merchant-request-list/merchant-request-list.component';
import { MerchantRequestStatusFormComponent } from './merchant-request/merchant-request-status-form/merchant-request-status-form.component';
import { MerchantRoutingModule } from './merchant-routing.module';
import { MerchantSettlementComponent } from './merchant-settlement/merchant-settlement.component';
import { PendingMerchantComponent } from './pending-merchant/pending-merchant.component';
import { ProfileCheckerDetailsComponent } from './profile-checker-details/profile-checker-details.component';
import { MerchantListBaseComponent } from './shared/merchant-list-base/merchant-list-base.component';
import { MerchantChargeConfigComponent } from './merchant-charge-config/merchant-charge-config.component';
import { PgwListComponent } from './payment-gateway/pgw-list/pgw-list.component';
import { PgwDetailsComponent } from './payment-gateway/pgw-details/pgw-details.component';
import { PgwFormComponent } from './payment-gateway/pgw-form/pgw-form.component';
@NgModule({
  declarations: [
    MerchantRequestListComponent,
    MerchantRequestDetailsComponent,
    MerchantFileComponent,
    MerchantRegisteredListComponent,
    MerchantRegisteredDetailsComponent,
    MerchantRegisteredFormComponent,
    MerchantRequestStatusFormComponent,
    MerchantPinResetComponent,
    MerchantPinResetStepOneComponent,
    MerchantPinResetStepTwoComponent,
    MerchantPinResetStepThreeComponent,
    MerchantSettlementComponent,
    SignatoryHierarchyComponent,
    MerchantBankAccountFormComponent,
    MerchantRegisteredBankFormComponent,
    MerchantProfileMakerCheckerComponent,
    ProfileCheckerDetailsComponent,
    MerchantActivityLogComponent,
    MerchantBankPendingApprovalComponent,
    MerchantDetailsComponent,
    // ApprovedMerchantComponent,
    PendingMerchantComponent,
    AllMerchantComponent,
    MerchantListBaseComponent,
    SignatoryHierarchySetComponent,
    MerchantChargeConfigComponent,
    PgwListComponent,
    PgwDetailsComponent,
    PgwFormComponent,
    // BulkQrListComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    UIComponentModule,
    ImageModule,
    FileUploadModule,
    InplaceModule,
    StepsModule,
    AccordionModule,
    MerchantRoutingModule,
    CustomSharedModule,
    DialogModule,
    MerchantRegistrationComponent,
    InputTextareaModule,
  ],
  providers: [ConfirmationService, DialogService],
})
export class MerchantModule {}
