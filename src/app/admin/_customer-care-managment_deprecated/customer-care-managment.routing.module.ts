import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TransactionRollbackComponent } from './transaction-rollback/transaction-rollback.component';
import { CustomerResetPinComponent } from './customer-reset-pin/customer-reset-pin.component';
import { Customer_Care_ROUTES } from './customer-care.route';

// const routes: Routes | any = [
//   { path: 'transaction/rollback', component: TransactionRollbackComponent},
//   { path: 'resetpin',component: CustomerResetPinComponent,},
// ];
const routes: Routes | any = [
  ...Customer_Care_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CustomerCareManagmentRoutingModule {}
