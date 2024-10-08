import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MerchantTransactionLimitConfigDetailsComponent } from './merchant-transaction-limit-config-details/merchant-transaction-limit-config-details.component';
import { MerchantTransactionLimitConfigFormComponent } from './merchant-transaction-limit-config-form/merchant-transaction-limit-config-form.component';
import { MerchantTransactionLimitConfigRoutingModule } from './merchant-transaction-limit-config-routing.module';
import { MerchantTransactionLimitConfigComponent } from './merchant-transaction-limit-config.component';

@NgModule({
  declarations: [
    MerchantTransactionLimitConfigComponent,
    MerchantTransactionLimitConfigFormComponent,
    MerchantTransactionLimitConfigDetailsComponent
  ],
  imports: [
    CommonModule,
    MerchantTransactionLimitConfigRoutingModule,
    UIComponentModule,
    ReactiveFormsModule,
    FormsModule
  ]
})
export class MerchantTransactionLimitConfigurationModule { }
