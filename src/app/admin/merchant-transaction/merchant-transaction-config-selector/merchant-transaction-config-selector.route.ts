import { MerchantTransactionConfigSelectorFormComponent } from "./merchant-transaction-config-selector-form/merchant-transaction-config-selector-form.component";
import { MerchantTransactionConfigSelectorListComponent } from "./merchant-transaction-config-selector-list/merchant-transaction-config-selector-list.component";

export const TRANSACTION_CONFIG_SELECTOR_ROUTES = [
  {
    path: '',
    component: MerchantTransactionConfigSelectorListComponent
  },
  {
    path: 'create',
    component: MerchantTransactionConfigSelectorFormComponent
  },
  {
    path: 'edit/:id',
    component: MerchantTransactionConfigSelectorFormComponent
  },
]
