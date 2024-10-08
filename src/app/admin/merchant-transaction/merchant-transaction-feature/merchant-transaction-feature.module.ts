import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { MerchantTransactionFeatureFormComponent } from './merchant-transaction-feature-form/merchant-transaction-feature-form.component';
import { MerchantTransactionFeatureListComponent } from './merchant-transaction-feature-list/merchant-transaction-feature-list.component';
import { MerchantTransactionFeatureRoutingModule } from './merchant-transaction-feature-routing.module';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    MerchantTransactionFeatureListComponent,
    MerchantTransactionFeatureFormComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    MerchantTransactionFeatureRoutingModule,
    SharedModule,
  ],
  providers: [ConfirmationService],
})
export class MerchantTransactionFeatureModule {}
