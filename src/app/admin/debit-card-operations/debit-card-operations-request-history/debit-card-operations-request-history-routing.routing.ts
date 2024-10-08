import { DebitCardOperationsRequestHistoryDetailsComponent } from "./debit-card-operations-request-history-details/debit-card-operations-request-history-details.component";
import { DebitCardOperationsRequestHistoryEditComponent } from "./debit-card-operations-request-history-edit/debit-card-operations-request-history-edit.component";
import { DebitCardOperationsRequestHistoryListComponent } from "./debit-card-operations-request-history-list/debit-card-operations-request-history-list.component";

export const DEBIT_CARD_REQUEST_HISTORY_ROUTES = [
  {
    path: 'request-history-list',
    component: DebitCardOperationsRequestHistoryListComponent
  },
  {
    path: 'request-history-list/:id',
    component: DebitCardOperationsRequestHistoryDetailsComponent,
  },
  {
    path: 'request-history-list/:id/update',
    component: DebitCardOperationsRequestHistoryEditComponent,
  },
];