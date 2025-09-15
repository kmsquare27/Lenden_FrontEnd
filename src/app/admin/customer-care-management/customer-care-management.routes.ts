import { Routes } from '@angular/router';
import { CustomerCareManagementComponent } from './customer-care-management.component';

export const CustomerCareManagementRoutes: Routes = [
  {
    path: '',
    component: CustomerCareManagementComponent,
    // children: [
      // { path: '', component: DashboardComponent, data: { breadcrumb: '' } },
      // { path: 'error/:code', component: ServerErrorComponent },
      // {
      //   path: 'settlement-configuration',
      //   loadChildren: () =>
      //     import(
      //       './transaction/settlement-configuration/settlement-configuration.module'
      //     ).then((m) => m.SettlementConfigurationModule),
      //   data: { breadcrumb: 'Settlement Configuration' },
      // },
    // ],
  },
];
