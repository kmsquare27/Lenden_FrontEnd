import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { MakerCheckerApprovedListComponent } from './maker-checker-approved-list/maker-checker-approved-list.component';
import { MakerCheckerRejectListComponent } from './maker-checker-reject-list/maker-checker-reject-list.component';
import { MakerCheckerRequestDetailsComponent } from './maker-checker-request-details/maker-checker-request-details.component';
import { MakerCheckerRequestListComponent } from './maker-checker-request-list/maker-checker-request-list.component';

const routes: Routes = [
  {
    path: 'pending/details',
    component: MakerCheckerRequestDetailsComponent,
    data: { breadcrumb: null },
  },
  {
    path: 'pending',
    component: MakerCheckerRequestListComponent,
    data: { breadcrumb: null },
  },
  {
    path: 'rejected',
    component: MakerCheckerRejectListComponent,
    data: { breadcrumb: null },
  },
  { path: 'approved', component: MakerCheckerApprovedListComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MakerCheckerRequestRoutingModule {}
