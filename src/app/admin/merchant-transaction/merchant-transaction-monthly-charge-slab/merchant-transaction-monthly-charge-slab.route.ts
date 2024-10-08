import { MerchantTransactionMonthlyChargeSlabFormComponent } from "./merchant-transaction-monthly-charge-slab-form/merchant-transaction-monthly-charge-slab-form.component";
import { MerchantTransactionMonthlyChargeSlabListComponent } from "./merchant-transaction-monthly-charge-slab-list/merchant-transaction-monthly-charge-slab-list.component";

export const TRANSACTION_MONTHLY_CHARGE_SLAB_ROUTES = [
  {
    path: '',
    component: MerchantTransactionMonthlyChargeSlabListComponent
  },
  {
    path: 'create',
    component: MerchantTransactionMonthlyChargeSlabFormComponent
  },
  {
    path: 'edit/:id',
    component: MerchantTransactionMonthlyChargeSlabFormComponent
  },
]
