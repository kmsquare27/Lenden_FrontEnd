import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSACTION_AMOUNT_CHARGE_SLAB_ROUTES } from './merchant-transaction-amount-charge-slab.route';

const routes: Routes = [
  ...TRANSACTION_AMOUNT_CHARGE_SLAB_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MerchantTransactionAmountChargeSlabRoutingModule { }
