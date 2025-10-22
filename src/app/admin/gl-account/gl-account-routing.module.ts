import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GlAccountListComponent } from './gl-account-list/gl-account-list.component';
import { GlAccountFormComponent } from './gl-account-form/gl-account-form.component';
import { GlAccountDetailsComponent } from './gl-account-details/gl-account-details.component';

const routes: Routes = [
  {
    path: '',
    component: GlAccountListComponent,
    data: { breadcrumb: 'GL Accounts' },
  },
  {
    path: 'create',
    component: GlAccountFormComponent,
  },
  {
    path: 'edit/:id',
    component: GlAccountFormComponent,
  },
  {
    path: 'details/:id',
    component: GlAccountDetailsComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GlAccountRoutingModule {}
