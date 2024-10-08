import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DynamicMenuFormComponent } from './dynamic-menu-form/dynamic-menu-form.component';
import { DynamicMenuListComponent } from './dynamic-menu-list/dynamic-menu-list.component';
import { RoleListComponent } from '../role/role-list/role-list.component';

const routes: Routes = [
  // {
  //   path: '',
  //   redirectTo: 'role/:roleId',
  //   pathMatch: 'full'
  // },
  {
    path: 'role/:roleId',
    component: DynamicMenuListComponent
  },
  {
    path: 'create',
    component: DynamicMenuFormComponent
  },
  {
    path: 'role/:roleId/edit/:id',
    component: DynamicMenuFormComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DynamicMenuRoutingModule { }
