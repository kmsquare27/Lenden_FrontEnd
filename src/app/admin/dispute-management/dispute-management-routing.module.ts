import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DisputeListComponent } from './disputelist/disputelist.component';
import { DisputeDetailsComponent } from './dispute-details/dispute-details.component';
import { ComplainformComponent } from './complainform/complainform.component';

const routes: Routes = [
  {
    path: 'list',
    component: DisputeListComponent,
    data: { breadcrumb: 'All Complain' },
  },
  { path: 'create', component: ComplainformComponent },
  { path: 'dispute-details/:id', component: DisputeDetailsComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DisputeManagementRoutingModule {}
