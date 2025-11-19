import { AutoPayPolicyFormComponent } from './auto-pay-policy-form/auto-pay-policy-form.component';
import { AutoPayPolicyListComponent } from './auto-pay-policy-list/auto-pay-policy-list.component';
import { ASC } from 'src/app/config/navigation.constants';

export const AUTO_PAY_POLICY_ROUTES = [
  {
    path: '',
    component: AutoPayPolicyListComponent,
    data: {
      defaultSort: 'code,' + ASC,
      breadcrumb: 'Auto Pay Policies',
      breadcrumbParent: 'Transaction Configuration',
    },
  },
  {
    path: 'create',
    component: AutoPayPolicyFormComponent,
  },
  {
    path: 'edit/:code',
    component: AutoPayPolicyFormComponent,
  },
];
