import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AddMenuComponent } from './add-menu/add-menu.component';
import { SubMenuAddComponent } from './sub-menu-add/sub-menu-add.component';
import { ApiPermissionAddComponent } from './api-permission-add/api-permission-add.component';

const routes: Routes = [
  { path: 'add', component: AddMenuComponent },
  { path: 'add/sub-menu', component: SubMenuAddComponent },
  { path: 'add/api-permission', component: ApiPermissionAddComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MenuAddRoutingModule {}
