import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { MerchantTransactionAmountChargeSlabFormComponent } from './merchant-transaction-amount-charge-slab-form/merchant-transaction-amount-charge-slab-form.component';
import { MerchantTransactionAmountChargeSlabListComponent } from './merchant-transaction-amount-charge-slab-list/merchant-transaction-amount-charge-slab-list.component';
import { MerchantTransactionAmountChargeSlabRoutingModule } from './merchant-transaction-amount-charge-slab-routing.module';


@NgModule({
  declarations: [
    MerchantTransactionAmountChargeSlabListComponent,
    MerchantTransactionAmountChargeSlabFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    MerchantTransactionAmountChargeSlabRoutingModule
  ]
})
export class MerchantTransactionAmountChargeSlabModule { }
