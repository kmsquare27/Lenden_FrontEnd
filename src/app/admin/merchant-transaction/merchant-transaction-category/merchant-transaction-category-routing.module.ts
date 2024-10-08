import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSACTION_CATEGORY_ROUTES } from './merchant-transaction-category.route';

const routes: Routes = [
  ...TRANSACTION_CATEGORY_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MerchantTransactionCategoryRoutingModule { }
