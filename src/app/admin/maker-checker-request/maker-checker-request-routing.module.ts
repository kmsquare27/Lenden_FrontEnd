import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MakerCheckerRequestListComponent } from './maker-checker-request-list/maker-checker-request-list.component';
import { MakerCheckerRejectListComponent } from './maker-checker-reject-list/maker-checker-reject-list.component';
import { MakerCheckerApprovedListComponent } from './maker-checker-approved-list/maker-checker-approved-list.component';

const routes: Routes = [
  {
    path: 'pending',
    component: MakerCheckerRequestListComponent,
    data: { breadcrumb: 'Pending Actions' },
  },
  {
    path: 'rejected',
    component: MakerCheckerRejectListComponent,
    data: { breadcrumb: 'Rejected Actions' },
  },
  {
    path: 'approved',
    component: MakerCheckerApprovedListComponent,
    data: { breadcrumb: 'Approved Actions' },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MakerCheckerRequestRoutingModule {}
