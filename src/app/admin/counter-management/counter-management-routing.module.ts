import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CounterFormComponent } from './counter-form/counter-form.component';
import { CounterManagementComponent } from './counter-management-list/counter-management.component';
import { CounterChangePasswordComponent } from './counter-change-password/counter-change-password.component';
import { CounterDetailsComponent } from './counter-details/counter-details.component';
import { PendingCounterListComponent } from './pending-counter-list/pending-counter-list.component';

const routes: Routes = [
  {
    path: 'list',
    component: CounterManagementComponent,
    data: { breadcrumb: 'Counter Management' },
  },
  { path: 'create', component: CounterFormComponent },
  { path: 'edit/:userName', component: CounterFormComponent },
  { path: 'details/:userName', component: CounterDetailsComponent },
  {
    path: 'counter-change-password/:userName',
    component: CounterChangePasswordComponent,
  },
  {
    path: 'pending',
    component: PendingCounterListComponent,
    data: { breadcrumb: 'Counter Needs Approval' },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CounterRoutingModule {}
