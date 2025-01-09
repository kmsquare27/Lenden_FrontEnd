import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DistributorListComponent } from './distributor-list/distributor-list.component';
import { DistributorRegistrationComponent } from './distributor-registration/distributor-registration.component';

const routes: Routes = [
  { path: 'registration', component: DistributorRegistrationComponent },
  { path: 'pending-list', component: DistributorListComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DistributorRoutingModule {}
