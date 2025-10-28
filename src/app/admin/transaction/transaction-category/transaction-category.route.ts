import { TransactionCategoryFormComponent } from './transaction-category-form/transaction-category-form.component';
import { TransactionCategoryListComponent } from './transaction-category-list/transaction-category-list.component';
import { ASC } from 'src/app/config/navigation.constants';

export const TRANSACTION_CATEGORY_ROUTES = [
  {
    path: '',
    component: TransactionCategoryListComponent,
    data: {
      defaultSort: 'code,' + ASC,
      breadcrumb: 'Transaction Categories',
      breadcrumbParent: 'Transaction Configuration',
    },
  },
  {
    path: 'create',
    component: TransactionCategoryFormComponent,
  },
  {
    path: 'edit/:code',
    component: TransactionCategoryFormComponent,
  },
];
