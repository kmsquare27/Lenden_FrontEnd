import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GroupAssignListComponent } from './group-assign-list/group-assign-list.component';

const routes: Routes = [
  {
    path: '',
    component: GroupAssignListComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GroupAssignRoutingModule {}
