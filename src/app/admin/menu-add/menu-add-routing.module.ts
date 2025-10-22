import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AddMenuComponent } from './add-menu/add-menu.component';
import { SubMenuAddComponent } from './sub-menu-add/sub-menu-add.component';
import { ApiPermissionAddComponent } from './api-permission-add/api-permission-add.component';
import { MenuListComponent } from './menu-list/menu-list.component';
import { MenudetailsComponent } from './menudetails/menudetails.component';

const routes: Routes = [
  { path: 'add', component: AddMenuComponent },
  {
    path: 'add/sub-menu',
    component: SubMenuAddComponent,
    data: {
      breadcrumb: 'Add Sub-menu',
      breadcrumbParent: 'Developer Settings',
    },
  },
  { path: 'add/api-permission', component: ApiPermissionAddComponent },
  {
    path: '',
    redirectTo: 'menu-list',
    pathMatch: 'full',
  },
  {
    path: 'menu-list',
    component: MenuListComponent,
    data: {
      breadcrumb: 'Menu/Submenu Manage',
      breadcrumbParent: 'Developer Settings',
    },
  },
  { path: 'details/:id', component: MenudetailsComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MenuAddRoutingModule {}
