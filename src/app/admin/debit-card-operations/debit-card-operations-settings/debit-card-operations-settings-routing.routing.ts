import { DebitCardOperationsSettingsBankConfigFormComponent } from './debit-card-operations-settings-bank-config-form/debit-card-operations-settings-bank-config-form.component';
import { DebitCardOperationsSettingsActiveBankListComponent } from './debit-card-operations-settings-active-bank-list/debit-card-operations-settings-active-bank-list.component';
import { DebitCardOperationsBankConfigEditFormComponent } from './debit-card-operations-bank-config-edit-form/debit-card-operations-bank-config-edit-form.component';

export const DEBIT_CARD_SETTINGS_ROUTES = [
  {
    path: 'settings/create-bank-config',
    component: DebitCardOperationsSettingsBankConfigFormComponent,
  },
  {
    path: 'settings/active-bank-list',
    component: DebitCardOperationsSettingsActiveBankListComponent,
  },
  {
    path: 'settings/active-bank-list/:id',
    component: DebitCardOperationsBankConfigEditFormComponent,
  },
];
