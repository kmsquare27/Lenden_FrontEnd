import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ASC } from 'src/app/config/navigation.constants';

import { RoleFormComponent } from './role-form/role-form.component';
import { RoleListComponent } from './role-list/role-list.component';

const routes: Routes = [
  {
    path: '',
    component: RoleListComponent,
    data: {
      defaultSort: 'id,' + ASC,
      breadcrumb: 'Role Management',
    },
  },
  {
    path: 'create',
    component: RoleFormComponent,
  },
  {
    path: 'edit/:id',
    component: RoleFormComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RoleRoutingModule {}
