import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CreatePrefundComponent } from './create-prefund/create-prefund.component';
import { PrefundListComponent } from './prefund-list/prefund-list.component';
import { PrefundDetailsComponent } from './prefund-details/prefund-details.component';

const routes: Routes = [
  {
    path: 'create',
    component: CreatePrefundComponent,
    data: { title: 'Create Prefund Request' },
  },
  {
    path: 'all-requests',
    component: PrefundListComponent,
    data: {
      title: 'All Prefund Requests',
      routeType: 'all',
    },
  },
  {
    path: 'first-level',
    component: PrefundListComponent,
    data: {
      title: 'First Level Approvals',
      routeType: 'first-level',
    },
  },
  {
    path: 'second-level',
    component: PrefundListComponent,
    data: {
      title: 'Second Level Approvals',
      routeType: 'second-level',
    },
  },
  {
    path: 'details',
    component: PrefundDetailsComponent,
    data: { title: 'Prefund Details' },
  },
  {
    path: '',
    redirectTo: 'all-requests',
    pathMatch: 'full',
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PrefundRoutingModule {}
