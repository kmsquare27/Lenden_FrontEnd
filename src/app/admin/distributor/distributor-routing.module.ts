import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DistributorListComponent } from './distributor-list/distributor-list.component';
import { DistributorRegistrationComponent } from './distributor-registration/distributor-registration.component';
import { DistributorDetailsComponent } from './distributor-details/distributor-details.component';

const routes: Routes = [
  { path: 'registration', component: DistributorRegistrationComponent },
  { path: 'pending-list', component: DistributorListComponent },
  { path: 'details/:mobile', component: DistributorDetailsComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DistributorRoutingModule {}
