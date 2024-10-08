import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSACTION_CONFIG_SELECTOR_ROUTES } from './merchant-transaction-config-selector.route';

const routes: Routes = [
 ...TRANSACTION_CONFIG_SELECTOR_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MerchantTransactionConfigSelectorRoutingModule { }
