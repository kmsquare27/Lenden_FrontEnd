import { Routes, RouterModule } from '@angular/router';
import { DEBIT_CARD_SETTINGS_ROUTES } from './debit-card-operations-settings/debit-card-operations-settings-routing.routing';
import { DEBIT_CARD_PENDING_REQUEST_ROUTES } from './debit-card-operations-pending-request/debit-card-operations-pending-request.routing';
import { DEBIT_CARD_REQUEST_HISTORY_ROUTES } from './debit-card-operations-request-history/debit-card-operations-request-history-routing.routing';
import { DEBIT_CARD_ACTIVE_CARD_USERS_ROUTES } from './debit-card-operations-active-card-users/debit-card-operations-active-card-users-routing.routing';
import { DEBIT_CARD_TRANSACTION_HISTORY_ROUTES } from './debit-card-operations-transaction-history/debit-card-operations-transaction-history-routing.routing';
import { DEBIT_CARD_OPERATIONS_CARD_CHARGE_FEE_HISTORY_ROUTES } from './debit-card-operations-card-charge-history/debit-card-operations-card-charge-fee-history-routing.routing';
import { DEBIT_CARD_REQUEST_STATUS_ROUTES } from './debit-card-operations-request-status/debit-card-operations-request-status-rotuing.routing';
import { DEBIT_CARD_DASHBOARD_ROUTES } from './debit-card-operations-dashboard/dashboard-routing.routing';
import { DEBIT_CARD_MAKER_CHECKER_ROUTES } from './debit-card-operations-maker-checker-request/debit-card-operations-maker-checker-request-routing.module';

const routes: Routes | any = [
  ...DEBIT_CARD_PENDING_REQUEST_ROUTES,
  ...DEBIT_CARD_SETTINGS_ROUTES,
  ...DEBIT_CARD_REQUEST_HISTORY_ROUTES,
  ...DEBIT_CARD_ACTIVE_CARD_USERS_ROUTES,
  ...DEBIT_CARD_TRANSACTION_HISTORY_ROUTES,
  ...DEBIT_CARD_OPERATIONS_CARD_CHARGE_FEE_HISTORY_ROUTES,
  ...DEBIT_CARD_REQUEST_STATUS_ROUTES,
  ...DEBIT_CARD_DASHBOARD_ROUTES,
  ...DEBIT_CARD_MAKER_CHECKER_ROUTES,
];

export const DebitCardOperationsRoutes = RouterModule.forChild(routes);
