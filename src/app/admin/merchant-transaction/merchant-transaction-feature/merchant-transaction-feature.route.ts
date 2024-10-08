import { ASC } from "src/app/config/navigation.constants";
import { MerchantTransactionFeatureFormComponent } from "./merchant-transaction-feature-form/merchant-transaction-feature-form.component";
import { MerchantTransactionFeatureListComponent } from "./merchant-transaction-feature-list/merchant-transaction-feature-list.component";

export const TRANSACTION_FEATURE_ROUTES = [
  {
    path: '',
    component: MerchantTransactionFeatureListComponent,
    data: {
      defaultSort: 'id,' + ASC,
    },
  },
  {
    path: 'create',
    component: MerchantTransactionFeatureFormComponent,
  },
  {
    path: 'edit/:code',
    component: MerchantTransactionFeatureFormComponent,
  },
]