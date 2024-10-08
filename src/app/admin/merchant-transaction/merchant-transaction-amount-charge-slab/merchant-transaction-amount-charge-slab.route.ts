import { MerchantTransactionAmountChargeSlabFormComponent } from "./merchant-transaction-amount-charge-slab-form/merchant-transaction-amount-charge-slab-form.component";
import { MerchantTransactionAmountChargeSlabListComponent } from "./merchant-transaction-amount-charge-slab-list/merchant-transaction-amount-charge-slab-list.component";

export const TRANSACTION_AMOUNT_CHARGE_SLAB_ROUTES = [
  {
    path: '',
    component: MerchantTransactionAmountChargeSlabListComponent
  },
  {
    path: 'create',
    component: MerchantTransactionAmountChargeSlabFormComponent
  },
  {
    path: 'edit/:id',
    component: MerchantTransactionAmountChargeSlabFormComponent
  },
]