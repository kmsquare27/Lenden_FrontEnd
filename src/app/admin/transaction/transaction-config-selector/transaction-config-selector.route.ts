import { TransactionConfigSelectorFormComponent } from "./transaction-config-selector-form/transaction-config-selector-form.component";
import { TransactionConfigSelectorListComponent } from "./transaction-config-selector-list/transaction-config-selector-list.component";

export const TRANSACTION_CONFIG_SELECTOR_ROUTES = [
  {
    path: '',
    component: TransactionConfigSelectorListComponent
  },
  {
    path: 'create',
    component: TransactionConfigSelectorFormComponent
  },
  {
    path: 'edit/:id',
    component: TransactionConfigSelectorFormComponent
  },
]
