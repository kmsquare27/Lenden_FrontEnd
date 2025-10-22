import { MultiWalletChargeConfigCreateComponent } from '../multi-wallet-charge-config/multi-wallet-charge-config-create/multi-wallet-charge-config-create.component';
import { MultiWalletFeatureConfigCreateComponent } from './multi-wallet-feature-config-create/multi-wallet-feature-config-create.component';
import { MultiWalletFeatureConfigDetailsComponent } from './multi-wallet-feature-config-details/multi-wallet-feature-config-details.component';
import { MultiWalletFeatureConfigListComponent } from './multi-wallet-feature-config-list/multi-wallet-feature-config-list.component';

export const MULTI_WALLET_FEATURE_CONFIG_ROUTES = [
  {
    path: 'feature-config',
    component: MultiWalletFeatureConfigListComponent,
    data: { breadcrumb: 'Feature Config' },
  },
  {
    path: 'feature-config/create',
    component: MultiWalletFeatureConfigCreateComponent,
  },
  // {
  //   path: 'feature-config/details/:id',
  //   component: MultiWalletFeatureConfigDetailsComponent,
  // },
  {
    path: 'feature-config/details/:id',
    component: MultiWalletFeatureConfigCreateComponent,
  },
];
