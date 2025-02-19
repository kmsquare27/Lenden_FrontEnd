import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PasswordPolicyComponent } from './password-policy/password-policy.component';
import { PasswordRestrictionComponent } from './password-restriction/password-restriction.component';
import { RestrictedPasswordListComponent } from './restricted-password-list/restricted-password-list.component';

const routes: Routes = [
  {
    path: '',
    component: PasswordPolicyComponent,
  },
  {
    path: 'restriction',
    component: PasswordRestrictionComponent,
  },
  {
    path: 'restriction/list',
    component: RestrictedPasswordListComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PasswordRoutingModule {}
