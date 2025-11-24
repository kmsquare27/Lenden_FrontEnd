import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { TransactionDetailsComponent } from './transaction-details/transaction-details.component';
import { TransactionListComponent } from './transaction-list/transaction-list.component';
import { TransactionMonitorDashboardComponent } from './transaction-monitor-dashboard/transaction-monitor-dashboard.component';

const routes: Routes = [
  {
    path: 'users/transaction-history',
    component: TransactionListComponent,
    data: { breadcrumb: 'History' },
  },
  {
    path: 'dashboard',
    component: TransactionMonitorDashboardComponent,
    data: { breadcrumb: 'Dashboard' },
  },
  {
    path: 'details/:id',
    component: TransactionDetailsComponent,
    data: { breadcrumb: 'Details' },
  },
];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TransactionMonitorRoutingModule {}
