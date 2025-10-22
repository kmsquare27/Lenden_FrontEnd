import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ActvityListComponent } from './actvity-list/actvity-list.component';

const routes: Routes = [
  {
    path: '',
    component: ActvityListComponent,
    data: { breadcrumb: 'Admin Activity Log' },
  },
];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ActvityRoutingModule {}
