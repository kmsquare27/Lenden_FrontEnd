import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { MerchantTransactionMonthlyChargeSlabFormComponent } from './merchant-transaction-monthly-charge-slab-form/merchant-transaction-monthly-charge-slab-form.component';
import { MerchantTransactionMonthlyChargeSlabListComponent } from './merchant-transaction-monthly-charge-slab-list/merchant-transaction-monthly-charge-slab-list.component';
import { MerchantTransactionMonthlyChargeSlabRoutingModule } from './merchant-transaction-monthly-charge-slab-routing.module';


@NgModule({
  declarations: [
    MerchantTransactionMonthlyChargeSlabListComponent,
    MerchantTransactionMonthlyChargeSlabFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    MerchantTransactionMonthlyChargeSlabRoutingModule
  ]
})
export class MerchantTransactionMonthlyChargeSlabModule { }
