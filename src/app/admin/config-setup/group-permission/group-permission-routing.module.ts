import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GroupPermissionListComponent } from './group-permission-list/group-permission-list.component';
import { GroupPermissionFormComponent } from './group-permission-form/group-permission-form.component';

const routes: Routes = [
  {
    path: '',
    component: GroupPermissionListComponent,
  },
  {
    path: 'edit/:group/:userType',
    component: GroupPermissionFormComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GroupPermissionRoutingModule {}
