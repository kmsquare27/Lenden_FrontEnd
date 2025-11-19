import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OperatorConfigurationListComponent } from './operator-configuration-list/operator-configuration-list.component';
import { OperatorConfigurationFormComponent } from './operator-configuration-form/operator-configuration-form.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'all',
    pathMatch: 'full',
  },
  {
    path: 'all',
    component: OperatorConfigurationListComponent,
    data: { breadcrumb: 'Operator Configuration' },
  },
  {
    path: 'create',
    component: OperatorConfigurationFormComponent,
  },
  {
    path: 'edit/:id',
    component: OperatorConfigurationFormComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OperatorConfigurationRoutingModule {}
