import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { SharedModule } from 'src/app/shared/shared.module';

import { TransactionFeatureFormComponent } from './transaction-feature-form/transaction-feature-form.component';
import { TransactionFeatureListComponent } from './transaction-feature-list/transaction-feature-list.component';
import { TransactionFeatureRoutingModule } from './transaction-feature-routing.module';

@NgModule({
  declarations: [TransactionFeatureListComponent, TransactionFeatureFormComponent],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TransactionFeatureRoutingModule, SharedModule],
  providers: [ConfirmationService],
})
export class TransactionFeatureModule {}
