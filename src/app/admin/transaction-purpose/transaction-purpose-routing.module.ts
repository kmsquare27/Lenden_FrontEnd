import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSACTION_PURPOSE_ROUTES } from './transaction-purpose.route';

const routes: Routes = [
  ...TRANSACTION_PURPOSE_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TransactionPurposeRoutingModule { }
