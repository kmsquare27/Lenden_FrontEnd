import { MerchantFileComponent } from "./merchant-file/merchant-file.component";
import { MerchantRequestDetailsComponent } from "./merchant-request-details/merchant-request-details.component";
import { MerchantRequestListComponent } from "./merchant-request-list/merchant-request-list.component";
import { MerchantRequestStatusFormComponent } from "./merchant-request-status-form/merchant-request-status-form.component";
import { MerchantBankAccountFormComponent } from "./merchant-bank-account-form/merchant-bank-account-form.component";

export const MERCHANT_REQUEST_ROUTES = [
  {
    path: 'requests',
    component: MerchantRequestListComponent
  },
  {
    path: 'approval-pendings/:checkerStatus',
    // queryParams: { checkerStatus: ':checkerStatus' },
    component: MerchantRequestListComponent
  },
  {
    path: 'requests/:userIdentity',
    component: MerchantRequestDetailsComponent
  },
  {
    path: 'requests/:userIdentity/update-status',
    component: MerchantRequestStatusFormComponent
  },
  {
    path: 'requests/:userIdentity/docs',
    component: MerchantFileComponent
  },
  {
    path: 'requests/:userIdentity/create',
    component: MerchantBankAccountFormComponent
  },
  {
    path: 'requests/:id/edit',
    component: MerchantBankAccountFormComponent
  },
];