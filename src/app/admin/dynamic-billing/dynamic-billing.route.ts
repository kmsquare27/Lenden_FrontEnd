import { DynamicBillingFormComponent } from "./dynamic-billing-form/dynamic-billing-form.component";
import { DynamicBillingListComponent } from "./dynamic-billing-list/dynamic-billing-list.component";
import { ASC } from "src/app/config/navigation.constants";


export const DYNAMIC_BILLING_ROUTES = [
  {
    path: '',
    component: DynamicBillingListComponent,
    data: {
      defaultSort: 'id,' + ASC,
    },
  },
  {
    path: 'create',
    component: DynamicBillingFormComponent,
  },
  {
    path: 'edit/:id',
    component: DynamicBillingFormComponent,
  },
];