import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// import { LimitConfigDetailsComponent } from './limit-config-details/limit-config-details.component';
import { LimitConfigFormComponent } from './limit-config-form/limit-config-form.component';
import { LimitConfigComponent } from './limit-config.component';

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
