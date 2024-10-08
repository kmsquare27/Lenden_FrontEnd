import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TransactionConfigSelectorRoutingModule } from './transaction-config-selector-routing.module';
import { TransactionConfigSelectorFormComponent } from './transaction-config-selector-form/transaction-config-selector-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { TransactionConfigSelectorListComponent } from './transaction-config-selector-list/transaction-config-selector-list.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    TransactionConfigSelectorListComponent,
    TransactionConfigSelectorFormComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    TransactionConfigSelectorRoutingModule,
    SharedModule,
  ],
})
export class TransactionConfigSelectorModule {}
