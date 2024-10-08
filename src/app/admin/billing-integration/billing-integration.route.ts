import { ASC } from "src/app/config/navigation.constants";
import { BillingIntegrationFormComponent } from "./billing-integration-form/billing-integration-form.component";
import { BillingIntegrationListComponent } from "./billing-integration-list/billing-integration-list.component";

export const BILLING_INTEGRATION_ROUTES = [
  {
    path: '',
    component: BillingIntegrationListComponent,
    data: {
      defaultSort: 'id,' + ASC,
    },
  },
  {
    path: 'create',
    component: BillingIntegrationFormComponent,
  },
  {
    path: 'edit/:aggregatorCode/:featureCode',
    component: BillingIntegrationFormComponent,
  },
];