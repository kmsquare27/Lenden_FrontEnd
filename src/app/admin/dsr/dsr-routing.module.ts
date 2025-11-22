import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AllDsrListComponent } from './all-dsr-list/all-dsr-list.component';
// import { ApprovedDsrListComponent } from './approved-dsr-list/approved-dsr-list.component';
import { DsrDetailsComponent } from './dsr-details/dsr-details.component';
import { DSRRegistrationComponent } from './dsr-registration/dsr-registration.component';
import { PendingDsrListComponent } from './pending-dsr-list/pending-dsr-list.component';

const routes: Routes = [
  {
    path: 'all',
    component: AllDsrListComponent,
    data: { breadcrumb: 'All DSO' },
  },
  {
    path: 'pending',
    component: PendingDsrListComponent,
    data: { breadcrumb: 'Pending DSO list' },
  },
  // { path: 'approved', component: ApprovedDsrListComponent },
  {
    path: 'registration',
    component: DSRRegistrationComponent,
    data: { breadcrumb: 'DSO Onboarding' },
  },
  {
    path: 'details/:mobile',
    component: DsrDetailsComponent,
  },
  {
    path: 'edit/:mobile',
    component: DSRRegistrationComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DsrRoutingModule {}
