import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { TransactionMonitorDashboardComponent } from './transaction-monitor-dashboard/transaction-monitor-dashboard.component';
import { TransactionListComponent } from './transaction-list/transaction-list.component';
import { TransactionDetailsComponent } from './transaction-details/transaction-details.component';

const routes: Routes = [
  {
    path: 'users/transaction-history',
    component: TransactionListComponent,
    data: {
      breadcrumb: 'Transaction History',
      breadcrumbParent: 'Transaction Configuration',
    },
  },
  {
    path: 'dashboard',
    component: TransactionMonitorDashboardComponent,
    data: {
      breadcrumb: 'Transaction Dashboard',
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
