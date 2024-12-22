import { CommissionConfigFormComponent } from './commission-config-form/commission-config-form.component';
import { CommissionConfigListComponent } from './commission-config-list/commission-config-list.component';

export const COMMISION_CONFIG_ROUTES = [
  {
    path: '',
    component: CommissionConfigListComponent,
  },
  {
    path: 'create',
    component: CommissionConfigFormComponent,
  },
  {
    path: 'edit/:id',
    component: CommissionConfigFormComponent,
  },
];
