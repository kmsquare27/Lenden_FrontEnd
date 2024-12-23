import { RouterModule, Routes } from '@angular/router';
import { MULTI_WALLET_CHARGE_CONFIG_ROUTES } from './multi-wallet-charge-config/multi-wallet-charge-config-routing';
import { MULTI_WALLET_FEATURE_CONFIG_ROUTES } from './multi-wallet-feature-config/multi-wallet-feature-config-routing';
import { MULTI_WALLET_WALLETS_ROUTES } from './multi-wallet-wallets/multi-wallet-wallets-routing';

const routes: Routes | any = [
  ...MULTI_WALLET_CHARGE_CONFIG_ROUTES,
  ...MULTI_WALLET_FEATURE_CONFIG_ROUTES,
  ...MULTI_WALLET_WALLETS_ROUTES,
];

export const MultiWalletRoutes = RouterModule.forChild(routes);
