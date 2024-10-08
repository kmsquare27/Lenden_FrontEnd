import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';
import { TransactionRollbackComponent } from './transaction-rollback/transaction-rollback.component';
import { ImageModule } from 'primeng/image';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { AccordionModule } from 'primeng/accordion';
import { DialogModule } from 'primeng/dialog';
import { CustomerResetPinComponent } from './customer-reset-pin/customer-reset-pin.component';
import { StepsModule } from 'primeng/steps';
import { RatingModule } from 'primeng/rating';
import { CustomerPinResetStepOneComponent } from './customer-care-pin-reset/customer-care-pin-reset-step-one/customer-pin-reset-step-one.component';
import { CustomerPinResetStepTwoComponent } from './customer-care-pin-reset/customer-pin-reset-step-two/customer-pin-reset-step-two.component';
import { CustomerCareManagmentRoutingModule } from './customer-care-managment.routing.module';
import { MerchantResetPinComponent } from './merchant-reset-pin/merchant-reset-pin.component';
import { MerchantPinResetStepThreeComponent } from './customer-care-merchant-reset-pin/merchant-pin-reset-step-three/merchant-pin-reset-step-three.component';
import { CustomerCareMerchantResetPinComponent } from './customer-care-merchant-reset-pin/customer-care-merchant-reset-pin.component';
import { CustomerPinResetStepThreeComponent } from './customer-care-pin-reset/customer-pin-reset-step-three/customer-pin-reset-step-three.component';
import { CustomerCarePinResetComponent } from './customer-care-pin-reset/customer-care-pin-reset.component';
import { CustomerCareResetPinChangeHistoryComponent } from './customer-care-reset-pin-change-history/customer-care-reset-pin-change-history.component';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DepositAddMoneyComponent } from './deposit-add-money/deposit-add-money.component';
@NgModule({
  declarations: [
    TransactionRollbackComponent,
    CustomerResetPinComponent,
    CustomerPinResetStepThreeComponent,
    CustomerPinResetStepOneComponent,
    CustomerPinResetStepTwoComponent,
    CustomerCarePinResetComponent,
    MerchantResetPinComponent,
    MerchantPinResetStepThreeComponent,
    CustomerCareMerchantResetPinComponent,
    CustomerCareResetPinChangeHistoryComponent,
    DepositAddMoneyComponent,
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
    CustomerCareManagmentRoutingModule,
    DialogModule,
    ConfirmDialogModule,
  ],
})
export class CustomerCareManagmentModule {}
