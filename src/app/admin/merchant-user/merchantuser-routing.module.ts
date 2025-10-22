import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { MerchantListComponent } from './merchant-list/merchant-list.component';
import { MerchantFormComponent } from './merchant-form/merchant-form.component';
import { MerchantDetailsComponent } from './merchant-details/merchant-details.component';
import { MerchantMenuPermissionComponent } from './merchant-menu-permission/merchant-menu-permission.component';

const routes: Routes = [
  { path: 'list', component: MerchantListComponent },
  { path: 'create', component: MerchantFormComponent },
  { path: 'edit/:id', component: MerchantFormComponent },
  { path: 'details/:id', component: MerchantDetailsComponent },
  {
    path: 'menu-permission/:username',
    component: MerchantMenuPermissionComponent,
  },
];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MerchantUserRoutingModule {}
