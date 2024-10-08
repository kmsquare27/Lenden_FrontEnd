import { NgModule } from '@angular/core';
import {RouterModule, Routes} from "@angular/router";
import {
  BanglaQrMerchantTransactionListComponent
} from "./bangla-qr-merchant-transaction-list/bangla-qr-merchant-transaction-list.component";
import {
  BanglaQrMerchantTransactionDetailsComponent
} from "./bangla-qr-merchant-transaction-details/bangla-qr-merchant-transaction-details.component";


const routes: Routes = [
  { path: '', component: BanglaQrMerchantTransactionListComponent },
  //{ path: 'dashboard', component: TransactionMonitorDashboardComponent, data: { breadcrumb: 'Dashboard' } },
  { path: 'details/:id', component: BanglaQrMerchantTransactionDetailsComponent },
]
@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class BanglaQrMerchantRoutingModule { }
