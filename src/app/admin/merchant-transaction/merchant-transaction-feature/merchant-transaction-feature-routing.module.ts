import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSACTION_FEATURE_ROUTES } from './merchant-transaction-feature.route';

const routes: Routes = [
  ...TRANSACTION_FEATURE_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MerchantTransactionFeatureRoutingModule { }
