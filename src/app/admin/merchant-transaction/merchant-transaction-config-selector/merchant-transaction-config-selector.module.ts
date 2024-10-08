import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { MerchantTransactionConfigSelectorFormComponent } from './merchant-transaction-config-selector-form/merchant-transaction-config-selector-form.component';
import { MerchantTransactionConfigSelectorListComponent } from './merchant-transaction-config-selector-list/merchant-transaction-config-selector-list.component';
import { MerchantTransactionConfigSelectorRoutingModule } from './merchant-transaction-config-selector-routing.module';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    MerchantTransactionConfigSelectorListComponent,
    MerchantTransactionConfigSelectorFormComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    MerchantTransactionConfigSelectorRoutingModule,
    SharedModule,
  ],
})
export class MerchantTransactionConfigSelectorModule {}
