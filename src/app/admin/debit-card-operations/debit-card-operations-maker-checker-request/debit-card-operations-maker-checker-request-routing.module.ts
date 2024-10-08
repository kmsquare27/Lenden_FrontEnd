import { DebitCardOperationsMakerCheckerRequestListComponent } from "./debit-card-operations-maker-checker-request-list/debit-card-operations-maker-checker-request-list.component";

export const DEBIT_CARD_MAKER_CHECKER_ROUTES = [
  {
    path: 'maker-checker-list',
    component:  DebitCardOperationsMakerCheckerRequestListComponent,
    data: { breadcrumb: null }
  },
];
