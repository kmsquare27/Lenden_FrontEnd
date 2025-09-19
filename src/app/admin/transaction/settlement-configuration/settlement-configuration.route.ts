import { SettlementComponentFormComponent } from './settlement-component-form/settlement-component-form.component';
import { SettlementConfigurationListComponent } from './settlement-configuration-list/settlement-configuration-list.component';

export const SETTLEMENT_CONFIGURATION_ROUTES = [
  {
    path: '',
    component: SettlementConfigurationListComponent,
  },
  {
    path: 'create',
    component: SettlementComponentFormComponent,
  },
  {
    path: 'edit/:id',
    component: SettlementComponentFormComponent,
  },
];
