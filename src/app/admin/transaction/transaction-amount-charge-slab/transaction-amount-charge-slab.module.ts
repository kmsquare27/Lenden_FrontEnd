import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';

import { TransactionAmountChargeSlabFormComponent } from './transaction-amount-charge-slab-form/transaction-amount-charge-slab-form.component';
import { TransactionAmountChargeSlabListComponent } from './transaction-amount-charge-slab-list/transaction-amount-charge-slab-list.component';
import { TransactionAmountChargeSlabRoutingModule } from './transaction-amount-charge-slab-routing.module';

@NgModule({
  declarations: [TransactionAmountChargeSlabListComponent, TransactionAmountChargeSlabFormComponent],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TransactionAmountChargeSlabRoutingModule, SharedModule],
})
export class TransactionAmountChargeSlabModule {}
