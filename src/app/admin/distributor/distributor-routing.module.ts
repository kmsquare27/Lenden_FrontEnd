import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AllDistributorComponent } from './all-distributor/all-distributor.component';
// import { ApprovedDistributorComponent } from './approved-distributor/approved-distributor.component';
import { CreateEMoneyRequestComponent } from './create-e-money-request/create-e-money-request.component';
import { CreatePayoutRequestComponent } from './create-payout-request/create-payout-request.component';
import { DistributorDetailsComponent } from './distributor-details/distributor-details.component';
import { DistributorEmoneyRequestPendingListComponent } from './distributor-emoney-request-pending-list/emoney-pending-request-list.component';
import { DistributorPayoutRequestPendingListComponent } from './distributor-payout-request-pending-list/payout-pending-request-list.component';
import { DistributorRegistrationComponent } from './distributor-registration/distributor-registration.component';
import { EMoneyDetailsComponent } from './e-money-details/e-money-details.component';
import { EmoneyAllRequestListComponent } from './emoney-all-request-list/emoney-all-request-list.component';
import { FirstLevelEmoneyListComponent } from './first-level-emoney-list/first-level-emoney-list.component';
import { PayoutAllRequestListComponent } from './payout-all-request-list/payout-all-request-list.component';
import { PayoutDetailsComponent } from './payout-details/payout-details.component';
import { PendingDistributorComponent } from './pending-distributor/pending-distributor.component';

const routes: Routes = [
  {
    path: 'registration',
    component: DistributorRegistrationComponent,
    data: { breadcrumb: 'Distributor Onboarding' },
  },
  {
    path: 'edit/:mobile',
    component: DistributorRegistrationComponent,
  },
  {
    path: 'details/:mobile',
    component: DistributorDetailsComponent,
  },
  {
    path: 'all',
    component: AllDistributorComponent,
    data: { breadcrumb: 'All Distributor' },
  },
  // { path: 'approved', component: ApprovedDistributorComponent },
  {
    path: 'pending',
    component: PendingDistributorComponent,
    data: { breadcrumb: 'Pending Distributors' },
  },
  {
    path: 'e-money/request',
    component: CreateEMoneyRequestComponent,
    data: { breadcrumb: 'Create E-Money Request' },
  },
  {
    path: 'e-money/all-request-list',
    component: EmoneyAllRequestListComponent,
    data: { breadcrumb: 'Distributor All lifting Requests' },
  },
  {
    path: 'e-money/first-level/request-list',
    component: FirstLevelEmoneyListComponent,
    data: { breadcrumb: 'Distributor First Level lifting Request' },
  },
  {
    path: 'e-money/request-pending',
    component: DistributorEmoneyRequestPendingListComponent,
    data: { breadcrumb: 'Distributor Pending lifting Requests' },
  },
  {
    path: 'payout/request',
    component: CreatePayoutRequestComponent,
    data: {
      breadcrumb: 'Create Distributor Refund',
      breadcrumbParent: 'Refund Management',
    },
  },
  {
    path: 'payout/all-request-list',
    component: PayoutAllRequestListComponent,
    data: {
      breadcrumb: 'Distributor All Refund Request',
      breadcrumbParent: 'Refund Management',
    },
  },
  {
    path: 'payout/request-pending',
    component: DistributorPayoutRequestPendingListComponent,
    data: {
      breadcrumb: 'Pending Distributor Refund request',
      breadcrumbParent: 'Refund Management',
    },
  },
  {
    path: 'e-money/details',
    component: EMoneyDetailsComponent,
  },
  {
    path: 'payout/details',
    component: PayoutDetailsComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DistributorRoutingModule {}
