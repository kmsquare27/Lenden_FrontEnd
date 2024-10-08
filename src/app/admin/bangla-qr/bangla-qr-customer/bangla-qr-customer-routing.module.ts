import { NgModule } from '@angular/core';
import {RouterModule, Routes} from "@angular/router";
import {
  BanglaQrCustomerTransactionListComponent
} from "./bangla-qr-customer-transaction-list/bangla-qr-customer-transaction-list.component";
import {
  BanglaQrCustomerTransactionDetailsComponent
} from "./bangla-qr-customer-transaction-details/bangla-qr-customer-transaction-details.component";


const routes: Routes = [
  { path: '', component: BanglaQrCustomerTransactionListComponent },
  //{ path: 'dashboard', component: TransactionMonitorDashboardComponent, data: { breadcrumb: 'Dashboard' } },
  { path: 'details/:id', component: BanglaQrCustomerTransactionDetailsComponent },
]
@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class BanglaQrCustomerRoutingModule { }
