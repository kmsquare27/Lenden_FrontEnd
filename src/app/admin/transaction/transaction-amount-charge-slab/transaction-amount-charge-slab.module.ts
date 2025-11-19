import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TransactionAmountChargeSlabRoutingModule } from './transaction-amount-charge-slab-routing.module';
import { TransactionAmountChargeSlabListComponent } from './transaction-amount-charge-slab-list/transaction-amount-charge-slab-list.component';
import { TransactionAmountChargeSlabFormComponent } from './transaction-amount-charge-slab-form/transaction-amount-charge-slab-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    TransactionAmountChargeSlabListComponent,
    TransactionAmountChargeSlabFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    TransactionAmountChargeSlabRoutingModule,
    SharedModule
  ]
})
export class TransactionAmountChargeSlabModule { }
