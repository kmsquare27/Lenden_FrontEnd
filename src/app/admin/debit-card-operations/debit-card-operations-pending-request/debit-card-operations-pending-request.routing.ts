import { DebitCardOpeartionsPendingRequestListComponent } from "./debit-card-opeartions-pending-request-list/debit-card-opeartions-pending-request-list.component";
import { DebitCardOperationsPendingRequestDetailsComponent } from "./debit-card-operations-pending-request-details/debit-card-operations-pending-request-details.component";

export const DEBIT_CARD_PENDING_REQUEST_ROUTES = [
  {
    path: 'pending-request-list',
    component: DebitCardOpeartionsPendingRequestListComponent
  },
  {
    path: 'pending-request-list/:id',
    component: DebitCardOperationsPendingRequestDetailsComponent,
  },
];