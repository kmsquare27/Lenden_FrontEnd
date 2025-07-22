import { TransactionAmountChargeSlabFormComponent } from './transaction-amount-charge-slab-form/transaction-amount-charge-slab-form.component';
import { TransactionAmountChargeSlabListComponent } from './transaction-amount-charge-slab-list/transaction-amount-charge-slab-list.component';

export const TRANSACTION_AMOUNT_CHARGE_SLAB_ROUTES = [
  {
    path: '',
    component: TransactionAmountChargeSlabListComponent,
  },
  {
    path: 'create',
    component: TransactionAmountChargeSlabFormComponent,
  },
  {
    path: 'edit/:transactionFeatureCode',
    component: TransactionAmountChargeSlabFormComponent,
  },
];
