import { NgModule } from '@angular/core';
import { RouterModule, type Routes } from '@angular/router';
import { UserChangePassswordComponent } from './user-change-passsword/user-change-passsword.component';
import { UserProfileComponent } from './user-profile/user-profile.component';

const routes: Routes = [
  {
    path: 'me',
    component: UserProfileComponent,
    data: { breadcrumb: 'Me' },
  },
  {
    path: 'change-password',
    component: UserChangePassswordComponent,
    data: { breadcrumb: 'Change Password' },
  },
  {
    path: '',
    redirectTo: 'me',
    pathMatch: 'full',
  },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AccountRoutingModule {}
