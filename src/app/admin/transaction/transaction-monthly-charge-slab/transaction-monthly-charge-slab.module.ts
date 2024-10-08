import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TransactionMonthlyChargeSlabRoutingModule } from './transaction-monthly-charge-slab-routing.module';
import { TransactionMonthlyChargeSlabListComponent } from './transaction-monthly-charge-slab-list/transaction-monthly-charge-slab-list.component';
import { TransactionMonthlyChargeSlabFormComponent } from './transaction-monthly-charge-slab-form/transaction-monthly-charge-slab-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';


@NgModule({
  declarations: [
    TransactionMonthlyChargeSlabListComponent,
    TransactionMonthlyChargeSlabFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    TransactionMonthlyChargeSlabRoutingModule
  ]
})
export class TransactionMonthlyChargeSlabModule { }
