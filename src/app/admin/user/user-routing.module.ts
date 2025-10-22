import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UserManagementComponent } from './user-management.component';
import { UserFormComponent } from './user-form/user-form.component';
import { UserDetailsComponent } from './user-details/user-details.component';
import { UserProfileComponent } from '../account/user-profile/user-profile.component';
import { UserRoleFormComponent } from './user-role-form/user-role-form.component';
import { DevicelistComponent } from './devicelist/devicelist.component';
import { CustomerActivityLogComponent } from '../customer/customer-activity-log/customer-activity-log.component';

const routes: Routes = [
  {
    path: 'list',
    component: UserManagementComponent,
    data: { breadcrumb: 'Admin User Management' },
  },
  {
    path: 'activity-log/list',
    component: CustomerActivityLogComponent,
    data: {
      breadcrumb: 'User Activity Log',
      breadcrumbParent: 'System Settings',
    },
  },
  {
    path: 'create',
    component: UserFormComponent,
  },
  {
    path: 'edit/:id',
    component: UserFormComponent,
  },
  {
    path: 'edit/:id/role',
    component: UserRoleFormComponent,
  },
  {
    path: 'details/:id',
    component: UserDetailsComponent,
  },
  {
    path: 'device/list',
    component: DevicelistComponent,
    data: { breadcrumb: 'Device Control', breadcrumbParent: 'System Settings' },
  },
  {
    path: 'profile',
    component: UserProfileComponent,
  },
  { path: '**', redirectTo: '' },
];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UserRoutingModule {}
