import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PasswordPolicyComponent } from './password-policy/password-policy.component';
import { PasswordRestrictionComponent } from './password-restriction/password-restriction.component';
import { RestrictedPasswordListComponent } from './restricted-password-list/restricted-password-list.component';
import { PasswordPolicyListComponent } from './password-policy-list/password-policy-list.component';

const routes: Routes = [
  {
    path: 'create',
    component: PasswordPolicyComponent,
    data: { breadcrumb: 'Password Policy' },
  },
  {
    path: 'list',
    component: PasswordPolicyListComponent,
    data: { breadcrumb: 'Password Policies' },
  },
  {
    path: 'restriction/create',
    component: PasswordRestrictionComponent,
    data: { breadcrumb: 'Password Restriction' },
  },
  {
    path: 'restriction/list',
    component: RestrictedPasswordListComponent,
    data: { breadcrumb: 'Restricted Passwords' },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PasswordRoutingModule {}
