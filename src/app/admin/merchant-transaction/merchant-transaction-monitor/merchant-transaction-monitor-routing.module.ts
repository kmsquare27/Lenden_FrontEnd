import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MerchantTransactionMonitorListComponent } from './merchant-transaction-monitor-list/merchant-transaction-monitor-list.component';
import { MerchantTransactionMonitorDetailsComponent } from './merchant-transaction-monitor-details/merchant-transaction-monitor-details.component';

const routes: Routes = [
  { path: '', component: MerchantTransactionMonitorListComponent },
  { path: 'details/:id', component: MerchantTransactionMonitorDetailsComponent },
  // {path:'dashboard', component:TransactionMonitorDashboardComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MerchantTransactionMonitorRoutingModule { }
