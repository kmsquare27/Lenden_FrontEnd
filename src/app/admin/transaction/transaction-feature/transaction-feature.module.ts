import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TransactionFeatureRoutingModule } from './transaction-feature-routing.module';
import { TransactionFeatureListComponent } from './transaction-feature-list/transaction-feature-list.component';
import { TransactionFeatureFormComponent } from './transaction-feature-form/transaction-feature-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    TransactionFeatureListComponent,
    TransactionFeatureFormComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    TransactionFeatureRoutingModule,
    SharedModule,
  ],
  providers: [ConfirmationService],
})
export class TransactionFeatureModule {}
