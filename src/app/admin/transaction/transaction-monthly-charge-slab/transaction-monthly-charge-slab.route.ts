import { TransactionMonthlyChargeSlabFormComponent } from './transaction-monthly-charge-slab-form/transaction-monthly-charge-slab-form.component';
import { TransactionMonthlyChargeSlabListComponent } from './transaction-monthly-charge-slab-list/transaction-monthly-charge-slab-list.component';

export const TRANSACTION_MONTHLY_CHARGE_SLAB_ROUTES = [
  {
    path: '',
    component: TransactionMonthlyChargeSlabListComponent,
    data: {
      breadcrumb: 'Monthly Charge Slab',
      breadcrumbParent: 'Transaction Configuration',
    },
  },
  {
    path: 'create',
    component: TransactionMonthlyChargeSlabFormComponent,
  },
  {
    path: 'edit/:id',
    component: TransactionMonthlyChargeSlabFormComponent,
  },
];
