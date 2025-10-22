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
    data: { breadcrumb: 'List' },
  },
  {
    path: 'activity-log/list',
    component: CustomerActivityLogComponent,
  },
  {
    path: 'create',
    component: UserFormComponent,
    data: { breadcrumb: 'Create' },
  },
  {
    path: 'edit/:id',
    component: UserFormComponent,
    data: { breadcrumb: 'Edit' },
  },
  {
    path: 'edit/:id/role',
    component: UserRoleFormComponent,
    data: { breadcrumb: 'Roles' },
  },
  {
    path: 'details/:id',
    component: UserDetailsComponent,
    data: { breadcrumb: 'Details' },
  },
  { path: 'device/list', component: DevicelistComponent },
  {
    path: 'profile',
    component: UserProfileComponent,
    data: { breadcrumb: 'Profile' },
  },
  { path: '**', redirectTo: '' },
];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UserRoutingModule {}
