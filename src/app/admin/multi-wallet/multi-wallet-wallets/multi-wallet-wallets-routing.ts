import { MultiWalletWalletsCreateComponent } from './multi-wallet-wallets-create/multi-wallet-wallets-create.component';
import { MultiWalletWalletsDetailsComponent } from './multi-wallet-wallets-details/multi-wallet-wallets-details.component';
import { MultiWalletWalletsListComponent } from './multi-wallet-wallets-list/multi-wallet-wallets-list.component';

export const MULTI_WALLET_WALLETS_ROUTES = [
  {
    path: 'wallets',
    component: MultiWalletWalletsListComponent,
    data: { breadcrumb: 'Wallets' },
  },
  {
    path: 'wallets/create',
    component: MultiWalletWalletsCreateComponent,
  },
  {
    path: 'wallets/details/:id',
    component: MultiWalletWalletsDetailsComponent,
  },
];
