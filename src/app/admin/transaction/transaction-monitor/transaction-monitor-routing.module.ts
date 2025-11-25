import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { TransactionDetailsComponent } from './transaction-details/transaction-details.component';
import { TransactionListComponent } from './transaction-list/transaction-list.component';
import { TransactionMonitorDashboardComponent } from './transaction-monitor-dashboard/transaction-monitor-dashboard.component';

const routes: Routes = [
  {
    path: '',
    component: TransactionListComponent,
    data: {
      breadcrumb: 'Transaction History',
      breadcrumbParent: 'Transaction Configuration',
    },
  },
  {
    path: 'details/:id',
    component: TransactionDetailsComponent,
    data: { breadcrumb: null },
  },
];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TransactionMonitorRoutingModule {}
