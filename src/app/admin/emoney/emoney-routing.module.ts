import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EmoneyRequestListComponent } from './emoney-first-level-request-list/emoney-request-list.component';
import { EmoneyRequestPendingListComponent } from './emoney-request-pending-list/emoney-request-pending-list.component';
import { EmoneyRequestAllListComponent } from './emoney-request-all-list/emoney-request-all-list.component';
import { EmoneyFormComponent } from './emoney-form/emoney-form.component';

const routes: Routes = [
  { path: '', redirectTo: 'request/all', pathMatch: 'full' },
  // {
  //   path: 'request/create',
  //   component: EmoneyFormComponent,
  //   data: { breadcrumb: null },
  // },
  {
    path: 'request/details/:id',
    component: EmoneyFormComponent,
    data: { breadcrumb: null },
  },
  {
    path: 'request/all',
    component: EmoneyRequestAllListComponent,
    data: { breadcrumb: null },
  },
  {
    path: 'first-level/request/list',
    component: EmoneyRequestListComponent,
    data: { breadcrumb: null },
  },
  {
    path: 'request-pending',
    component: EmoneyRequestPendingListComponent,
    data: { breadcrumb: null },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EmoneyRoutingModule {}
