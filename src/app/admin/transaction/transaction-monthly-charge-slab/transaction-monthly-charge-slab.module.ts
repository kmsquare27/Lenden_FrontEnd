import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';

import { TransactionMonthlyChargeSlabFormComponent } from './transaction-monthly-charge-slab-form/transaction-monthly-charge-slab-form.component';
import { TransactionMonthlyChargeSlabListComponent } from './transaction-monthly-charge-slab-list/transaction-monthly-charge-slab-list.component';
import { TransactionMonthlyChargeSlabRoutingModule } from './transaction-monthly-charge-slab-routing.module';

@NgModule({
  declarations: [TransactionMonthlyChargeSlabListComponent, TransactionMonthlyChargeSlabFormComponent],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TransactionMonthlyChargeSlabRoutingModule, SharedModule],
})
export class TransactionMonthlyChargeSlabModule {}
