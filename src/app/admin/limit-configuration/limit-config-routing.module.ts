import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { LimitConfigComponent } from './limit-config.component';
import { LimitConfigDetailsComponent } from './limit-config-details/limit-config-details.component';
import { LimitConfigFormComponent } from './limit-config-form/limit-config-form.component';

const routes: Routes = [
  {
    path: '',
    component: LimitConfigComponent,
    data: {
      breadcrumb: 'Limit Configuration',
      breadcrumbParent: 'Transaction Configuration',
    },
  },
  {
    path: 'create',
    component: LimitConfigFormComponent,
  },
  {
    path: 'edit/:id',
    component: LimitConfigFormComponent,
  },
  // {
  //   path: 'details/:id',
  //   component: LimitConfigDetailsComponent,
  // },
];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LimitConfigRoutingModule {}
