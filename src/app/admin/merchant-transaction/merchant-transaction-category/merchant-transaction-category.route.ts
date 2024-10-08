
import { ASC } from "src/app/config/navigation.constants";
import { MerchantTransactionCategoryFormComponent } from "./merchant-transaction-category-form/merchant-transaction-category-form.component";
import { MerchantTransactionCategoryListComponent } from "./merchant-transaction-category-list/merchant-transaction-category-list.component";

export const TRANSACTION_CATEGORY_ROUTES = [
  {
    path: '',
    component: MerchantTransactionCategoryListComponent,
    data: {
      defaultSort: 'code,' + ASC,
    },
  },
  {
    path: 'create',
    component: MerchantTransactionCategoryFormComponent,
  },
  {
    path: 'edit/:code',
    component: MerchantTransactionCategoryFormComponent,
  },
]