import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GroupPermissionListComponent } from './group-permission-list/group-permission-list.component';

const routes: Routes = [
  {
    path: '',
    component: GroupPermissionListComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GroupPermissionRoutingModule {}
