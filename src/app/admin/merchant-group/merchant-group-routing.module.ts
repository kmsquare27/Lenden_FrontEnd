import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MerchantGroupListComponent } from './merchant-group-list/merchant-group-list.component';
import { MerchantGroupFormComponent } from './merchant-group-form/merchant-group-form.component';

const routes: Routes = [
  {
    path: 'list',
    component: MerchantGroupListComponent,
    data: { breadcrumb: 'Merchant Portal User Groups' },
  },
  {
    path: 'create',
    component: MerchantGroupFormComponent,
    data: { breadcrumb: 'Create Merchant Portal User Group' },
  },
  {
    path: 'edit/:groupCode',
    component: MerchantGroupFormComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MerchantGroupRoutingModule {}
