import { ASC } from 'src/app/config/navigation.constants';
import { TransactionFeatureFormComponent } from './transaction-feature-form/transaction-feature-form.component';
import { TransactionFeatureListComponent } from './transaction-feature-list/transaction-feature-list.component';

export const TRANSACTION_FEATURE_ROUTES = [
  {
    path: '',
    component: TransactionFeatureListComponent,
    data: {
      defaultSort: 'id,' + ASC,
      breadcrumb: 'Transaction Features',
      breadcrumbParent: 'Transaction Configuration',
    },
  },
  {
    path: 'create',
    component: TransactionFeatureFormComponent,
  },
  {
    path: 'edit/:code',
    component: TransactionFeatureFormComponent,
  },
];
