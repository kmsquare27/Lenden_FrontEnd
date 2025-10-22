import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CustomerGroupListComponent } from './customer-group-list/customer-group-list.component';
import { CustomerGroupFormComponent } from './customer-group-form/customer-group-form.component';

const routes: Routes = [
  {
    path: '',
    component: CustomerGroupListComponent,
    data: { breadcrumb: 'Group' },
  },
  {
    path: 'create',
    component: CustomerGroupFormComponent,
  },
  {
    path: 'edit/:groupCode',
    component: CustomerGroupFormComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CustomerGroupRoutingModule {}
