import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSACTION_MONTHLY_CHARGE_SLAB_ROUTES } from './transaction-monthly-charge-slab.route';

const routes: Routes = [
  ...TRANSACTION_MONTHLY_CHARGE_SLAB_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TransactionMonthlyChargeSlabRoutingModule { }
