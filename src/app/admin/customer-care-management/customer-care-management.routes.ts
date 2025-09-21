import { Routes } from '@angular/router';
import { CustomerCareManagementComponent } from './customer-care-management.component';
import { UserDetailsComponent } from './user-details/user-details.component';

export const CustomerCareManagementRoutes: Routes = [
  {
    path: '',
    component: CustomerCareManagementComponent,
  },
  {
    path: 'user/:userIdentity/:type',
    component: UserDetailsComponent,
  },
];
