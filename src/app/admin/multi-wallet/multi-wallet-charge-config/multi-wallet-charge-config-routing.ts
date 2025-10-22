import { MultiWalletChargeConfigListComponent } from './multi-wallet-charge-config-list/multi-wallet-charge-config-list.component';
import { MultiWalletChargeConfigCreateComponent } from './multi-wallet-charge-config-create/multi-wallet-charge-config-create.component';
import { MultiWalletChargeConfigDetailsComponent } from './multi-wallet-charge-config-details/multi-wallet-charge-config-details.component';

export const MULTI_WALLET_CHARGE_CONFIG_ROUTES = [
  {
    path: 'charge-config',
    component: MultiWalletChargeConfigListComponent,
    data: { breadcrumb: 'Charge Config' },
  },
  {
    path: 'charge-config/create',
    component: MultiWalletChargeConfigCreateComponent,
  },
  {
    path: 'charge-config/details/:featureCode',
    component: MultiWalletChargeConfigDetailsComponent,
  },
];
